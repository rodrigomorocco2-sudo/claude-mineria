#!/usr/bin/env python
"""Prepara un PDF escaneado (por ejemplo, diapositivas de clase) para armar un informe.

Pasos: renderiza las páginas, endereza el escaneo, separa las diapositivas, detecta
y recorta las figuras, y hace OCR en español de cada diapositiva.

Uso:
  python preparar_pdf.py archivo.pdf carpeta_salida [--dpi 200] [--paginas 1-5,9]
                         [--por-pagina 2] [--aspecto 16:9] [--sin-ocr]

Salida en carpeta_salida:
  transcripcion.md   texto OCR por diapositiva con enlaces a las figuras
  manifiesto.json    datos de cada diapositiva y figura
  diapositivas/      una imagen por diapositiva
  figuras/           figuras recortadas
  paginas/           páginas enderezadas
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pymupdf as fitz  # PyMuPDF
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

TESSDATA = Path.home() / ".mineria" / "tessdata"


def buscar_tesseract():
    exe = shutil.which("tesseract")
    if exe:
        return exe
    for c in (r"C:\Program Files\Tesseract-OCR\tesseract.exe",
              r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe"):
        if Path(c).exists():
            return c
    return None


def parsear_paginas(txt, total):
    if not txt:
        return list(range(1, total + 1))
    paginas = []
    for parte in txt.split(","):
        if "-" in parte:
            a, b = parte.split("-")
            paginas += list(range(int(a), int(b) + 1))
        else:
            paginas.append(int(parte))
    return [p for p in paginas if 1 <= p <= total]


def a_gris(im):
    return np.asarray(im.convert("L"))


def estimar_angulo(gris):
    """Ángulo (grados, antihorario) que endereza la página: maximiza la nitidez de las filas."""
    h, w = gris.shape
    ancho = 700
    chico = Image.fromarray(gris).resize((ancho, max(1, int(h * ancho / w))))
    bn = ((np.asarray(chico) < 150) * 255).astype("uint8")
    base = Image.fromarray(bn)

    def puntaje(ang):
        r = np.asarray(base.rotate(ang, resample=Image.BILINEAR, fillcolor=0)).astype(float)
        proy = r.sum(axis=1) / 255.0
        return float(np.sum(np.diff(proy) ** 2))

    grueso = max(np.arange(-8, 8.01, 0.5), key=puntaje)
    fino = max(np.arange(grueso - 0.5, grueso + 0.51, 0.1), key=puntaje)
    return round(float(fino), 2)


def bandas(mascara_filas, min_grosor, hueco=3):
    res, ini, ult = [], None, None
    for i, v in enumerate(mascara_filas):
        if v:
            if ini is None:
                ini = i
            ult = i
        elif ini is not None and i - ult > hueco:
            if ult - ini + 1 >= min_grosor:
                res.append((ini, ult))
            ini = None
    if ini is not None and ult - ini + 1 >= min_grosor:
        res.append((ini, ult))
    return res


def detectar_diapositivas(gris, aspecto, por_pagina):
    """Devuelve rectángulos (x0, y0, x1, y1) de las diapositivas, sin el pie oscuro."""
    h, w = gris.shape
    oscuro = gris < 130
    # El pie es una banda oscura que cruza todo el ancho de la diapositiva (fotos y paneles oscuros no).
    filas = oscuro.mean(axis=1) > 0.60
    bs = bandas(filas, min_grosor=max(8, int(h * 0.01)))
    rects = []
    for (a, b) in bs:
        if b - a + 1 > 0.05 * h:
            continue
        cols = oscuro[a:b + 1].mean(axis=0) > 0.5
        xs = np.where(cols)[0]
        if len(xs) == 0:
            continue
        extension = xs[-1] - xs[0] + 1
        # barra sólida (sin huecos) que cruza al menos el 60 % de la página
        if extension < w * 0.6 or len(xs) < 0.9 * extension:
            continue
        x0, x1 = int(xs[0]), int(xs[-1])
        top = max(0, int(a - (x1 - x0) * aspecto))
        rects.append((x0, top, x1, a))  # el pie queda fuera (termina donde empieza la banda)
    if rects:
        return rects, "pie-oscuro"
    # Respaldo: partir la página en partes iguales
    n = max(1, por_pagina)
    mx, my = int(w * 0.05), int(h * 0.04)
    alto = (h - 2 * my) // n
    return [(mx, my + i * alto, w - mx, my + (i + 1) * alto) for i in range(n)], "partes-iguales"


def detectar_figuras(gris):
    """Cajas (x0, y0, x1, y1) de las figuras dentro de una diapositiva, en coordenadas de la diapositiva."""
    H, W = gris.shape
    mx, my = int(W * 0.035), int(H * 0.02)
    zona = gris[my:H - my, mx:W - mx]
    h, w = zona.shape
    tinta = zona < 205
    etiquetas, n = ndi.label(tinta, structure=np.ones((3, 3)))
    if n == 0:
        return []
    cajas = ndi.find_objects(etiquetas)
    grande = np.zeros(n + 1, dtype=bool)
    for i, sl in enumerate(cajas, start=1):
        hh = sl[0].stop - sl[0].start
        ww = sl[1].stop - sl[1].start
        linea_marco = (ww > 0.6 * w and hh < 0.02 * h) or (hh > 0.6 * h and ww < 0.02 * w)
        if linea_marco:
            continue
        if max(hh, ww) > 0.09 * h:
            grande[i] = True
    mascara = grande[etiquetas]
    if not mascara.any():
        return []
    k = max(3, int(0.04 * w))
    union = ndi.binary_dilation(mascara, structure=np.ones((k, k)))
    bl, nb = ndi.label(union)
    resultado = []
    for sl in ndi.find_objects(bl):
        y0, y1 = sl[0].start, sl[0].stop
        x0, x1 = sl[1].start, sl[1].stop
        # quitar el relleno de la dilatación ajustando a la tinta grande
        sub = mascara[y0:y1, x0:x1]
        ys, xs = np.where(sub)
        if len(ys) == 0:
            continue
        y0, y1 = y0 + ys.min(), y0 + ys.max() + 1
        x0, x1 = x0 + xs.min(), x0 + xs.max() + 1
        if (x1 - x0) < 0.12 * w or (y1 - y0) < 0.10 * h:
            continue
        if (x1 - x0) * (y1 - y0) < 0.025 * w * h:
            continue
        resultado.append([x0, y0, x1, y1])
    # fusionar cajas que se solapan
    cambiado = True
    while cambiado:
        cambiado = False
        for i in range(len(resultado)):
            for j in range(i + 1, len(resultado)):
                a, b = resultado[i], resultado[j]
                if a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]:
                    resultado[i] = [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]
                    del resultado[j]
                    cambiado = True
                    break
            if cambiado:
                break
    pad = int(0.025 * W)
    final = []
    for x0, y0, x1, y1 in sorted(resultado, key=lambda c: (c[1], c[0])):
        final.append([max(0, x0 + mx - pad), max(0, y0 + my - pad),
                      min(W, x1 + mx + pad), min(H, y1 + my + pad)])
    return final


def ocr(imagen, dpi, tesseract):
    if not tesseract:
        return ""
    tessdata = str(TESSDATA) if (TESSDATA / "spa.traineddata").exists() else None
    cmd = [tesseract, str(imagen), "stdout", "-l", "spa", "--psm", "3", "--dpi", str(dpi)]
    if tessdata:
        cmd += ["--tessdata-dir", tessdata]
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    txt = r.stdout
    txt = re.sub(r"[ \t]+\n", "\n", txt)
    txt = re.sub(r"\n{3,}", "\n\n", txt)
    return txt.strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("salida")
    ap.add_argument("--dpi", type=int, default=200)
    ap.add_argument("--paginas", default="")
    ap.add_argument("--por-pagina", type=int, default=2)
    ap.add_argument("--aspecto", default="16:9")
    ap.add_argument("--sin-ocr", action="store_true")
    a = ap.parse_args()

    num, den = a.aspecto.split(":")
    aspecto = float(den) / float(num)
    out = Path(a.salida)
    for sub in ("paginas", "diapositivas", "figuras"):
        (out / sub).mkdir(parents=True, exist_ok=True)

    tesseract = None if a.sin_ocr else buscar_tesseract()
    if not a.sin_ocr and not tesseract:
        print("AVISO: no se encontró Tesseract; se omite el OCR.", file=sys.stderr)

    doc = fitz.open(a.pdf)
    paginas = parsear_paginas(a.paginas, doc.page_count)
    diapos = []
    n = 0
    for p in paginas:
        pix = doc[p - 1].get_pixmap(dpi=a.dpi)
        im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        ang = estimar_angulo(a_gris(im))
        if abs(ang) > 0.05:
            im = im.rotate(ang, resample=Image.BICUBIC, fillcolor=(255, 255, 255))
        im.save(out / "paginas" / f"pag_{p:02d}.png")
        gris = a_gris(im)
        rects, metodo = detectar_diapositivas(gris, aspecto, a.por_pagina)
        for (x0, y0, x1, y1) in rects:
            n += 1
            recorte = im.crop((x0, y0, x1, y1))
            ruta = out / "diapositivas" / f"diap_{n:02d}.png"
            recorte.save(ruta)
            figs = []
            for k, (fx0, fy0, fx1, fy1) in enumerate(detectar_figuras(a_gris(recorte)), start=1):
                f = recorte.crop((fx0, fy0, fx1, fy1))
                fr = out / "figuras" / f"diap_{n:02d}_fig{k}.png"
                f.save(fr)
                figs.append({"archivo": f"figuras/{fr.name}", "caja_en_diapositiva": [fx0, fy0, fx1, fy1],
                             "caja_en_pagina": [x0 + fx0, y0 + fy0, x0 + fx1, y0 + fy1]})
            diapos.append({"n": n, "pagina": p, "metodo": metodo, "angulo": ang,
                           "imagen": f"diapositivas/{ruta.name}", "figuras": figs, "texto": ""})
        print(f"página {p}: ángulo {ang}°, {len(rects)} diapositiva(s) ({metodo})", flush=True)

    if tesseract:
        with ThreadPoolExecutor(max_workers=4) as pool:
            textos = list(pool.map(lambda d: ocr(out / d["imagen"], a.dpi, tesseract), diapos))
        for d, t in zip(diapos, textos):
            d["texto"] = t

    lineas = [f"# Transcripción de {Path(a.pdf).name}", "",
              "Texto por OCR (revisar antes de usar). Las figuras están recortadas en la carpeta figuras/.", ""]
    for d in diapos:
        lineas += [f"### Diapositiva {d['n']} (página {d['pagina']})", ""]
        lineas += [d["texto"] or "(sin texto)", ""]
        for f in d["figuras"]:
            lineas += [f"[FIGURA: {f['archivo']}]", ""]
        lineas += ["---", ""]
    (out / "transcripcion.md").write_text("\n".join(lineas), encoding="utf-8")
    (out / "manifiesto.json").write_text(json.dumps(
        {"pdf": str(a.pdf), "dpi": a.dpi, "diapositivas": diapos}, ensure_ascii=False, indent=1,
        default=lambda o: int(o) if isinstance(o, np.integer) else float(o)), encoding="utf-8")
    total_f = sum(len(d["figuras"]) for d in diapos)
    print(f"LISTO: {len(diapos)} diapositivas, {total_f} figuras -> {out}")


if __name__ == "__main__":
    main()
