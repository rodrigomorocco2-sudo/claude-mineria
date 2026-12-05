#!/usr/bin/env python
"""Crea la carpeta de un proyecto grande a partir de las plantillas.

Uso: python crear_proyecto.py "Nombre del proyecto" [--destino CARPETA]

Crea: PLAN.md, CLAUDE.md, registro_consultas_externas.md y las subcarpetas
fuentes, datos, figuras, borradores y entregables. No sobrescribe nada.
"""
import argparse
import re
import sys
import unicodedata
from datetime import date
from pathlib import Path

DESTINO_POR_DEFECTO = Path.home() / "Documents" / "proyectos"
PLANTILLAS = Path(__file__).resolve().parent.parent / "plantillas"
SUBCARPETAS = ["fuentes", "datos", "figuras", "borradores", "entregables"]


def nombre_de_carpeta(nombre):
    s = unicodedata.normalize("NFKD", nombre).encode("ascii", "ignore").decode()
    s = re.sub(r"[^A-Za-z0-9]+", "_", s).strip("_")
    return s or "proyecto"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("nombre")
    ap.add_argument("--destino", default=str(DESTINO_POR_DEFECTO))
    a = ap.parse_args()

    carpeta = Path(a.destino) / nombre_de_carpeta(a.nombre)
    if carpeta.exists():
        print(f"ERROR: ya existe {carpeta}. No se sobrescribe.", file=sys.stderr)
        sys.exit(1)
    carpeta.mkdir(parents=True)
    for s in SUBCARPETAS:
        (carpeta / s).mkdir()
        (carpeta / s / ".gitkeep").write_text("", encoding="utf-8")

    hoy = date.today().isoformat()
    for archivo in PLANTILLAS.glob("*.md"):
        texto = archivo.read_text(encoding="utf-8").replace("{{NOMBRE}}", a.nombre).replace("{{FECHA}}", hoy)
        (carpeta / archivo.name).write_text(texto, encoding="utf-8")

    print(f"Proyecto creado: {carpeta}")
    for p in sorted(carpeta.iterdir()):
        print(" -", p.name + ("/" if p.is_dir() else ""))


if __name__ == "__main__":
    main()
