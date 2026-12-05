"""Prepara archivos grandes para delegarlos a Gemini (agy): divide PDF en tramos o recorta un clip de video liviano.
Uso:
  python -I preparar_para_gemini.py pdf  ARCHIVO.pdf  SALIDA_DIR [--paginas 30]
  python -I preparar_para_gemini.py video ARCHIVO.mp4 SALIDA_DIR [--inicio 0] [--duracion 120] [--alto 480]
Nunca modifica el original; solo escribe copias en SALIDA_DIR (que debe ser la carpeta de trabajo de agy)."""
import argparse, glob, os, shutil, subprocess, sys
from pathlib import Path


def buscar_ffmpeg():
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    base = Path.home() / "AppData/Local/Microsoft/WinGet/Packages"
    for p in glob.glob(str(base / "Gyan.FFmpeg*" / "ffmpeg-*" / "bin" / "ffmpeg.exe")):
        return p
    sys.exit("No encuentro ffmpeg. Instalarlo (con permiso del usuario): winget install --id Gyan.FFmpeg -e")


def dividir_pdf(origen, salida, paginas):
    import pymupdf
    d = pymupdf.open(origen)
    n = len(d)
    print(f"{origen.name}: {n} paginas; tramos de {paginas}")
    for a in range(0, n, paginas):
        b = min(a + paginas, n)
        nom = salida / f"{origen.stem}_pags_{a+1:03d}-{b:03d}.pdf"
        t = pymupdf.open()
        t.insert_pdf(d, from_page=a, to_page=b - 1)
        t.save(str(nom), garbage=4, deflate=True)
        print(f"  {nom.name}  {nom.stat().st_size/1e6:.1f} MB  (paginas {a+1}-{b} del original)")


def clip_video(origen, salida, inicio, duracion, alto):
    ff = buscar_ffmpeg()
    nom = salida / f"{origen.stem}_clip_{int(inicio)}s_{int(duracion)}s_{alto}p.mp4"
    cmd = [ff, "-v", "error", "-y", "-ss", str(inicio), "-t", str(duracion), "-i", str(origen),
           "-vf", f"scale=-2:{alto}", "-r", "5", "-c:v", "libx264", "-crf", "32", "-c:a", "aac", "-b:a", "48k", str(nom)]
    subprocess.run(cmd, check=True)
    print(f"{nom.name}  {nom.stat().st_size/1e6:.1f} MB  (minuto {inicio/60:.1f} del original; las marcas de Gemini se cuentan desde 0:00 del clip)")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="modo", required=True)
    p = sub.add_parser("pdf"); p.add_argument("archivo"); p.add_argument("salida"); p.add_argument("--paginas", type=int, default=30)
    v = sub.add_parser("video"); v.add_argument("archivo"); v.add_argument("salida")
    v.add_argument("--inicio", type=float, default=0); v.add_argument("--duracion", type=float, default=120); v.add_argument("--alto", type=int, default=480)
    a = ap.parse_args()
    origen, salida = Path(a.archivo), Path(a.salida)
    salida.mkdir(parents=True, exist_ok=True)
    if salida.resolve() == origen.resolve().parent:
        sys.exit("La salida no puede ser la carpeta del original.")
    dividir_pdf(origen, salida, a.paginas) if a.modo == "pdf" else clip_video(origen, salida, a.inicio, a.duracion, a.alto)
