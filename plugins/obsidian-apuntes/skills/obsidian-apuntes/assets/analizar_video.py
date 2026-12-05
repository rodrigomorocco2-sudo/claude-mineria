r"""
analizar_video.py  -  Prepara un video (clase grabada, examen resuelto, etc.)
para que Claude lo pueda "ver": capturas de pantalla + transcripcion del audio.

Todo se hace en esta PC (ffmpeg + faster-whisper). No se envia nada a internet,
salvo la primera vez, que faster-whisper descarga el modelo de voz.

Uso:
    python analizar_video.py "C:\\ruta\\video.mp4"
    python analizar_video.py "video.mp4" --desde 4:20 --hasta 22:00 --cada 10
    python analizar_video.py "video.mp4" --sin-audio        (solo capturas)
    python analizar_video.py "video.mp4" --sin-capturas     (solo transcripcion)
    python analizar_video.py "video.mp4" --recorte 15,135,1380,760   (x,y,ancho,alto)

Resultado: carpeta "<nombre del video>_analisis" junto al video, con:
    capturas\        una imagen cada N segundos (solo las que cambian)
    hojas\           hojas de contacto (12 miniaturas) para ver todo el video rapido
    transcripcion.txt   texto con marcas de tiempo [mm:ss]
    indice.txt       que captura corresponde a que minuto
"""
import argparse
import os
import shutil
import subprocess
import sys
import wave


def tiempo_a_seg(t):
    if t is None:
        return None
    partes = [float(p) for p in str(t).split(":")]
    s = 0.0
    for p in partes:
        s = s * 60 + p
    return s


def mmss(s):
    s = int(s)
    h, r = divmod(s, 3600)
    m, s = divmod(r, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"


def ffmpeg():
    exe = shutil.which("ffmpeg")
    if not exe:
        sys.exit("No encuentro ffmpeg. Instalalo con:  winget install Gyan.FFmpeg")
    return exe


def duracion(video):
    probe = shutil.which("ffprobe")
    out = subprocess.run([probe, "-v", "error", "-show_entries", "format=duration",
                          "-of", "default=nw=1:nk=1", video], capture_output=True, text=True)
    return float(out.stdout.strip() or 0)


def sacar_capturas(video, carpeta, desde, hasta, cada, recorte, umbral):
    from PIL import Image, ImageChops, ImageStat
    tmp = os.path.join(carpeta, "_tmp")
    os.makedirs(tmp, exist_ok=True)
    filtros = [f"fps=1/{cada}"]
    if recorte:
        x, y, w, h = recorte.split(",")
        filtros.append(f"crop={w}:{h}:{x}:{y}")
    cmd = [ffmpeg(), "-v", "error", "-y"]
    if desde:
        cmd += ["-ss", str(desde)]
    if hasta:
        cmd += ["-to", str(hasta)]
    cmd += ["-i", video, "-vf", ",".join(filtros), "-q:v", "2", os.path.join(tmp, "f_%04d.jpg")]
    print("Sacando capturas...", flush=True)
    subprocess.run(cmd, check=True)

    cap = os.path.join(carpeta, "capturas")
    os.makedirs(cap, exist_ok=True)
    fs = sorted(os.listdir(tmp))
    prev, guardadas, indice = None, [], []
    for i, f in enumerate(fs):
        t = (desde or 0) + i * cada
        im = Image.open(os.path.join(tmp, f))
        peq = im.convert("L").resize((320, 180))
        if prev is None or ImageStat.Stat(ImageChops.difference(peq, prev)).mean[0] > umbral:
            nombre = f"cap_{mmss(t).replace(':', '-')}.jpg"
            im.save(os.path.join(cap, nombre), quality=90)
            guardadas.append(nombre)
            indice.append(f"{mmss(t)}  {nombre}")
            prev = peq
    shutil.rmtree(tmp)
    with open(os.path.join(carpeta, "indice.txt"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(indice) + "\n")
    print(f"  {len(fs)} capturas tomadas, {len(guardadas)} distintas guardadas.")

    # Hojas de contacto: 12 miniaturas por hoja, con la hora escrita
    from PIL import ImageDraw
    hojas = os.path.join(carpeta, "hojas")
    os.makedirs(hojas, exist_ok=True)
    W, H = 480, 270
    for k in range(0, len(guardadas), 12):
        grupo = guardadas[k:k + 12]
        hoja = Image.new("RGB", (W * 4, H * 3), "white")
        d = ImageDraw.Draw(hoja)
        for j, n in enumerate(grupo):
            mini = Image.open(os.path.join(cap, n)).resize((W, H))
            px, py = (j % 4) * W, (j // 4) * H
            hoja.paste(mini, (px, py))
            d.rectangle([px, py, px + 70, py + 16], fill="black")
            d.text((px + 3, py + 2), n[4:-4], fill="yellow")
        hoja.save(os.path.join(hojas, f"hoja_{k // 12 + 1:02d}.jpg"), quality=80)
    print(f"  {(len(guardadas) + 11) // 12} hojas de contacto.")


def transcribir(video, carpeta, desde, hasta, modelo):
    wav = os.path.join(carpeta, "_audio.wav")
    cmd = [ffmpeg(), "-v", "error", "-y"]
    if desde:
        cmd += ["-ss", str(desde)]
    if hasta:
        cmd += ["-to", str(hasta)]
    cmd += ["-i", video, "-vn", "-ac", "1", "-ar", "16000", wav]
    print("Extrayendo audio...", flush=True)
    subprocess.run(cmd, check=True)

    import numpy as np
    from faster_whisper import WhisperModel
    # Se lee el WAV con numpy: la version de PyAV instalada falla dentro de faster-whisper.
    with wave.open(wav) as w:
        audio = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0

    segs = None
    try:
        print(f"Transcribiendo con GPU (modelo {modelo})...", flush=True)
        m = WhisperModel(modelo, device="cuda", compute_type="float16")
        segs = list(m.transcribe(audio, language="es", vad_filter=True, beam_size=5)[0])
    except Exception as e:
        print(f"  GPU no disponible ({str(e)[:80]}). Uso CPU, tarda mas (~1/3 de la duracion).", flush=True)
        m = WhisperModel("small" if modelo == "medium" else modelo, device="cpu", compute_type="int8")
        segs = list(m.transcribe(audio, language="es", vad_filter=True)[0])

    base = desde or 0
    with open(os.path.join(carpeta, "transcripcion.txt"), "w", encoding="utf-8") as fh:
        for s in segs:
            fh.write(f"[{mmss(base + s.start)}] {s.text.strip()}\n")
    os.remove(wav)
    print(f"  {len(segs)} frases transcritas.")


def main():
    ap = argparse.ArgumentParser(description="Capturas + transcripcion de un video para que Claude lo analice.")
    ap.add_argument("video")
    ap.add_argument("--desde", help="inicio, ej. 4:20 o 260")
    ap.add_argument("--hasta", help="fin, ej. 22:00")
    ap.add_argument("--cada", type=float, default=10, help="segundos entre capturas (por defecto 10)")
    ap.add_argument("--recorte", help="x,y,ancho,alto para recortar solo la pantalla compartida")
    ap.add_argument("--umbral", type=float, default=4, help="cuanto debe cambiar la imagen para guardarla (por defecto 4)")
    ap.add_argument("--modelo", default="medium", help="modelo de whisper: small, medium, large-v3")
    ap.add_argument("--sin-audio", action="store_true")
    ap.add_argument("--sin-capturas", action="store_true")
    ap.add_argument("--salida", help="carpeta de salida (por defecto, junto al video)")
    a = ap.parse_args()

    video = os.path.abspath(a.video)
    if not os.path.isfile(video):
        sys.exit(f"No existe el video: {video}")
    carpeta = a.salida or os.path.splitext(video)[0] + "_analisis"
    os.makedirs(carpeta, exist_ok=True)
    desde, hasta = tiempo_a_seg(a.desde), tiempo_a_seg(a.hasta)
    print(f"Video: {video}  ({mmss(duracion(video))})\nSalida: {carpeta}")

    if not a.sin_capturas:
        sacar_capturas(video, carpeta, desde, hasta, a.cada, a.recorte, a.umbral)
    if not a.sin_audio:
        transcribir(video, carpeta, desde, hasta, a.modelo)
    print("\nListo. Pidele a Claude que lea esa carpeta: primero hojas\\, luego capturas\\ y transcripcion.txt.")


if __name__ == "__main__":
    main()
