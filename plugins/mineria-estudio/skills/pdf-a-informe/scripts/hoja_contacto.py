#!/usr/bin/env python
"""Junta todas las figuras recortadas en una sola imagen numerada, para revisarlas de un vistazo.

Uso: python hoja_contacto.py carpeta_salida   (la que creó preparar_pdf.py)
Genera carpeta_salida/hoja_figuras_1.png, _2.png... (12 figuras por hoja).
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

out = Path(sys.argv[1])
figs = sorted((out / "figuras").glob("diap_*_fig*.png"))
por_hoja, cols, ancho, alto = 12, 4, 380, 270
for h in range(0, len(figs), por_hoja):
    grupo = figs[h:h + por_hoja]
    filas = (len(grupo) + cols - 1) // cols
    hoja = Image.new("RGB", (cols * (ancho + 8), filas * (alto + 28)), (235, 235, 235))
    d = ImageDraw.Draw(hoja)
    for i, p in enumerate(grupo):
        im = Image.open(p).convert("RGB")
        im.thumbnail((ancho, alto))
        x, y = (i % cols) * (ancho + 8), (i // cols) * (alto + 28)
        hoja.paste(im, (x, y + 18))
        d.text((x + 2, y + 2), p.stem.replace("diap_", "diap ").replace("_fig", " fig"), fill=(180, 0, 0))
    ruta = out / f"hoja_figuras_{h // por_hoja + 1}.png"
    hoja.save(ruta)
    print(ruta)
