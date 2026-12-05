"""Exporta una nota de Obsidian a PDF en dos columnas, estilo artículo científico.

Uso:  python exportar_pdf.py "Mecánica de Rocas\\Círculo de Mohr.md"
      (la ruta es relativa al vault, o absoluta)
El PDF se guarda en la carpeta PDFs, junto al vault.
"""
import html
import json
import re
import subprocess
import sys
import tempfile
import urllib.parse
from pathlib import Path

VAULT = Path(os.environ.get("OBSIDIAN_VAULT", Path.home() / "OBSIDIAN" / "BASE DE DATOS"))
OUT_DIR = VAULT.parent / "PDFs"
BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]

CSS = """
@page { size: A4; margin: 16mm 14mm; }
html { lang: es; }
body { font-family: Cambria, Georgia, 'Times New Roman', serif; font-size: 10pt;
       line-height: 1.38; color: #000; margin: 0; }
article { column-count: 2; column-gap: 9mm; column-rule: 0.5pt solid #999;
          text-align: justify; hyphens: auto; }
h1 { column-span: all; color: #c0242f; border-bottom: 1.5pt solid #c0242f;
     font-size: 18pt; margin: 0 0 4mm; padding-bottom: 1mm; }
h2 { font-size: 11.5pt; margin: 5mm 0 2mm; border-bottom: 0.5pt solid #bbb;
     break-after: avoid; }
h3 { font-size: 10.5pt; margin: 4mm 0 1.5mm; break-after: avoid; }
p { margin: 0 0 2mm; }
ul, ol { margin: 0 0 2mm; padding-left: 5mm; }
.callout { border: 0.6pt solid #888; background: #f4f4f4; padding: 1.5mm 3mm;
           margin: 2.5mm 0; break-inside: avoid; text-align: left; }
p.abstract { column-span: all; margin-bottom: 3mm; }
.callout-title { font-weight: 700; margin-bottom: 1mm; }
.callout-body p:last-child { margin-bottom: 0; }
table { border-collapse: collapse; width: 100%; margin: 2mm 0; break-inside: avoid; }
td, th { border: 0.5pt solid #777; padding: 0.8mm 2mm; text-align: left; }
th { background: #eee; }
img { max-width: 100%; }
em { font-size: 0.95em; }
.katex { font-size: 1em; }
.katex-display { margin: 1.5mm 0; break-inside: avoid; }
code { font-size: 9pt; }
pre { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 8.5pt; margin: 1.5mm 0; }
"""

PAGE = """<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>{title}</title>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/marked/12.0.2/marked.min.js"></script>
<style>{css}</style></head>
<body><article id="doc"></article>
<script>
const RAW = {raw};
const store = [];
const codes = [];
const keep = m => {{ codes.push(m); return '@@C' + (codes.length - 1) + '@@'; }};
let src = RAW
  .replace(/^(`{{3,}})[^\\n]*\\n[\\s\\S]*?^\\1`*[ \\t]*$/gm, keep)
  .replace(/`[^`\\n]+`/g, keep)
  .replace(/\\$\\$([\\s\\S]+?)\\$\\$/g, (m, x) => {{ store.push({{x, d: true}}); return '@@M' + (store.length - 1) + '@@'; }})
  .replace(/\\$([^$\\n]+?)\\$/g, (m, x) => {{ store.push({{x, d: false}}); return '@@M' + (store.length - 1) + '@@'; }});
src = src.replace(/@@C(\\d+)@@/g, (m, i) => codes[i]);
marked.setOptions({{breaks: true, gfm: true}});
let out = marked.parse(src).replace(/@@M(\\d+)@@/g, (m, i) =>
  katex.renderToString(store[i].x, {{displayMode: store[i].d, throwOnError: false}}));
document.getElementById('doc').innerHTML = out;
document.querySelectorAll('#doc p').forEach(p => {{
  const s = p.firstElementChild;
  if (s && s.tagName === 'STRONG' && /^Resumen/i.test(s.textContent)) p.classList.add('abstract');
}});
</script></body></html>
"""


FENCE = re.compile(r"^(`{3,}|~{3,})[^\n]*\n.*?^\1[`~]*[ \t]*$", re.S | re.M)
INLINE = re.compile(r"`[^`\n]+`")


def protect_code(text):
    saved = []

    def keep(m):
        saved.append(m.group(0))
        return f"@@K{len(saved) - 1}@@"

    text = FENCE.sub(keep, text)
    return INLINE.sub(keep, text), saved


def restore_code(text, saved):
    return re.sub(r"@@K(\d+)@@", lambda m: saved[int(m.group(1))], text)


def strip_frontmatter(text):
    return re.sub(r"\A---\n.*?\n---\n", "", text, count=1, flags=re.S)


def convert_callouts(text):
    lines, out, i = text.split("\n"), [], 0
    while i < len(lines):
        m = re.match(r"^>\s*\[!(\w+)\][+-]?\s*(.*)$", lines[i])
        if not m:
            out.append(lines[i])
            i += 1
            continue
        kind, title = m.group(1).lower(), m.group(2).strip() or m.group(1).capitalize()
        body = []
        i += 1
        while i < len(lines) and lines[i].startswith(">"):
            body.append(re.sub(r"^>\s?", "", lines[i]))
            i += 1
        out += ["", f'<div class="callout {kind}">',
                f'<div class="callout-title">{html.escape(title)}</div>',
                '<div class="callout-body">', "", *body, "", "</div></div>", ""]
    return "\n".join(out)


def resolve_embeds(text):
    def embed(m):
        name = m.group(1).split("|")[0].strip()
        found = next(VAULT.rglob(name), None)
        if not found:
            return f"*(falta la imagen {name})*"
        return f"![]({found.as_uri()})"
    text = re.sub(r"!\[\[([^\]]+)\]\]", embed, text)
    text = re.sub(r"\[\[([^\]|]+)\|([^\]]+)\]\]", r"\2", text)
    text = re.sub(r"\[\[\s*\]\]", "", text)
    return re.sub(r"\[\[([^\]]+)\]\]", r"\1", text)


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    arg = " ".join(sys.argv[1:]).strip().strip('"')
    note = Path(arg)
    if not note.is_absolute():
        note = VAULT / note
    if not note.exists():
        # Acepta solo el nombre de la nota (con o sin .md) y la busca en el vault
        stem = arg[:-3] if arg.lower().endswith(".md") else arg
        found = list(VAULT.rglob(Path(stem).name + ".md"))
        if not found:
            sys.exit(f"No encontré la nota: {arg}")
        note = found[0]
    browser = next((b for b in BROWSERS if Path(b).exists()), None)
    if not browser:
        sys.exit("No encontré Edge ni Chrome.")

    text = note.read_text(encoding="utf-8")
    # El código (``` y `...`) se guarda aparte para no convertir lo que hay dentro
    text, saved = protect_code(strip_frontmatter(text))
    text = resolve_embeds(convert_callouts(text))
    text = restore_code(text, saved)
    raw = json.dumps(text, ensure_ascii=False).replace("</", "<\\/")

    OUT_DIR.mkdir(exist_ok=True)
    pdf = OUT_DIR / (note.stem + ".pdf")
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "nota.html"
        page.write_text(PAGE.format(title=html.escape(note.stem), css=CSS, raw=raw),
                        encoding="utf-8")
        subprocess.run([
            browser, "--headless", "--disable-gpu", "--no-pdf-header-footer",
            f"--user-data-dir={Path(tmp) / 'perfil'}",
            "--virtual-time-budget=20000",
            f"--print-to-pdf={pdf}", page.as_uri(),
        ], check=True, capture_output=True, timeout=120)
    print("PDF listo:", pdf)
    try:
        import os
        os.startfile(pdf)  # lo abre al terminar
    except Exception:
        pass


if __name__ == "__main__":
    main()
