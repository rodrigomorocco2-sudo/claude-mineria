import os
"""Genera un círculo de Mohr en SVG (texto legible, sin dependencias).

Uso básico (esfuerzos principales y ángulo del plano):
  python mohr.py --s1 10 --s3 2 --theta 30

Con envolvente de Mohr-Coulomb (cohesión c en MPa, fricción phi en grados):
  python mohr.py --s1 10 --s3 2 --theta 30 --c 1.5 --phi 30

Estados de esfuerzo típicos (--tipo):
  corte-puro            --tau 3            σ1 = +3, σ3 = -3 (círculo centrado en el origen)
  compresion-uniaxial   --s1 10            σ3 = 0
  traccion-uniaxial     --s3 -4            σ1 = 0 (círculo a la izquierda)
  hidrostatico          --s1 5             σ1 = σ3 (el círculo es un punto)

Punto de falla (círculo tangente a la envolvente; calcula σ1 y el plano de falla):
  python mohr.py --falla --s3 2 --c 1.5 --phi 30

Si no pones --theta no se dibuja el punto del plano. Las compresiones son positivas.
El SVG se guarda en la carpeta Figuras del vault. Los datos quedan escritos dentro
del archivo (<title> y <desc>), así se pueden leer sin ver la imagen.
"""
import argparse
import math
from pathlib import Path

VAULT = Path(os.environ.get("OBSIDIAN_VAULT", Path.home() / "OBSIDIAN" / "BASE DE DATOS"))
FIG = VAULT / "Figuras"
FONT = "Cambria, Georgia, 'Times New Roman', serif"


def n(v):
    """Número con coma decimal, como en los apuntes."""
    return f"{v:.2f}".rstrip("0").rstrip(".").replace(".", ",") or "0"


def sub(base, s):
    return f'{base}<tspan baseline-shift="sub" font-size="70%">{s}</tspan>'


def mohr_svg(s1, s3, theta=None, c=None, phi=None, nota=""):
    if s1 < s3:
        raise SystemExit("Se necesita σ1 ≥ σ3.")
    env = c is not None and phi is not None
    W, H = 480, 400
    left, right, top, bottom = 56, 24, 28, 56
    pw, ph = W - left - right, H - top - bottom
    rad, cen = (s1 - s3) / 2, (s1 + s3) / 2

    # Rango horizontal: siempre incluye el origen (para ver el eje τ) y el círculo entero
    xlow, xhigh = min(0.0, s3), max(0.0, s1)
    span = xhigh - xlow
    if span == 0:
        raise SystemExit("Los esfuerzos no pueden ser todos cero.")
    xmin, xmax = xlow - 0.12 * span, xhigh + 0.12 * span
    ymax = max(rad * 1.35, 0.35 * span)
    sc = min(pw / (xmax - xmin), ph / (2 * ymax))  # misma escala en ambos ejes
    ox = left + (pw - sc * (xmax - xmin)) / 2
    y0 = top + ph / 2

    def X(s):
        return ox + (s - xmin) * sc

    def Y(t):
        return y0 - t * sc

    cx = X(cen)
    out = []
    add = out.append
    data = f"σ1={n(s1)} MPa, σ3={n(s3)} MPa"
    desc = f"Círculo de Mohr. Centro (σ1+σ3)/2 = {n(cen)} MPa, radio (σ1−σ3)/2 = {n(rad)} MPa."
    sn = tau = None
    if theta is not None:
        a = math.radians(2 * theta)
        sn, tau = cen + rad * math.cos(a), rad * math.sin(a)
        data += f", θ={n(theta)}°"
        desc += f" Plano a θ={n(theta)}°: σn = {n(sn)} MPa, τ = {n(tau)} MPa."
    if env:
        data += f", c={n(c)} MPa, φ={n(phi)}°"
    if nota:
        data += f" ({nota})"

    add(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
        f'font-family="{FONT}" font-size="14" data-sigma1="{s1:g}" data-sigma3="{s3:g}"'
        + (f' data-theta="{theta:g}"' if theta is not None else "") + ">")
    add(f"<title>Círculo de Mohr: {data}</title>")
    add(f"<desc>{desc}</desc>")
    add('<defs><marker id="f" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">'
        '<path d="M0,0 L8,4 L0,8 z" fill="#000"/></marker>'
        f'<clipPath id="area"><rect x="{X(xmin):.1f}" y="{Y(ymax):.1f}" '
        f'width="{X(xmax) - X(xmin):.1f}" height="{Y(-ymax) - Y(ymax):.1f}"/></clipPath></defs>')
    add(f'<rect width="{W}" height="{H}" fill="#fff"/>')

    # ejes
    add(f'<line x1="{X(xmin):.1f}" y1="{y0:.1f}" x2="{X(xmax):.1f}" y2="{y0:.1f}" '
        f'stroke="#000" stroke-width="1.2" marker-end="url(#f)"/>')
    add(f'<line x1="{X(0):.1f}" y1="{Y(-ymax):.1f}" x2="{X(0):.1f}" y2="{Y(ymax):.1f}" '
        f'stroke="#000" stroke-width="1.2" marker-end="url(#f)"/>')
    add(f'<text x="{X(xmax):.1f}" y="{y0 - 8:.1f}" text-anchor="end">σ (MPa)</text>')
    add(f'<text x="{X(0) + 8:.1f}" y="{Y(ymax) + 6:.1f}">τ (MPa)</text>')

    # envolvente de Mohr-Coulomb (|τ| = c + σ tan φ), solo donde |τ| ≥ 0
    if env:
        k = math.tan(math.radians(phi))
        s_ini = max(xmin, -c / k) if k > 0 else xmin
        for sgn in (1, -1):
            add(f'<line clip-path="url(#area)" x1="{X(s_ini):.1f}" y1="{Y(sgn * (c + s_ini * k)):.1f}" '
                f'x2="{X(xmax):.1f}" y2="{Y(sgn * (c + xmax * k)):.1f}" stroke="#000" '
                f'stroke-width="1.4" stroke-dasharray="7 4"/>')
        ex = xmax - 0.02 * span
        if k > 0:
            ex = min(ex, (ymax * 0.92 - c) / k)
        # rótulo bajo la rama inferior (arriba a la izquierda ya está el rótulo del eje τ)
        add(f'<text x="{X(ex):.1f}" y="{Y(-(c + ex * k)) + 18:.1f}" text-anchor="end">'
            f'|τ| = c + σ tan φ</text>')

    # círculo (o un punto si σ1 = σ3)
    if rad > 0:
        add(f'<circle cx="{cx:.1f}" cy="{y0:.1f}" r="{rad * sc:.1f}" fill="none" '
            f'stroke="#000" stroke-width="1.6"/>')

    # punto del plano, proyecciones, radio y arco 2θ
    if theta is not None and rad > 0:
        a = math.radians(2 * theta)
        px, py = X(sn), Y(tau)
        add(f'<line x1="{px:.1f}" y1="{py:.1f}" x2="{px:.1f}" y2="{y0 + 26:.1f}" stroke="#666" '
            f'stroke-width="1" stroke-dasharray="4 3"/>')
        add(f'<line x1="{px:.1f}" y1="{py:.1f}" x2="{X(0):.1f}" y2="{py:.1f}" stroke="#666" '
            f'stroke-width="1" stroke-dasharray="4 3"/>')
        add(f'<line x1="{cx:.1f}" y1="{y0:.1f}" x2="{px:.1f}" y2="{py:.1f}" stroke="#000" stroke-width="1.4"/>')
        ra = min(rad * sc * 0.38, 40)
        ex_, ey_ = cx + ra * math.cos(a), y0 - ra * math.sin(a)
        large = 1 if 2 * theta > 180 else 0
        add(f'<path d="M {cx + ra:.1f} {y0:.1f} A {ra:.1f} {ra:.1f} 0 {large} 0 {ex_:.1f} {ey_:.1f}" '
            f'fill="none" stroke="#000" stroke-width="1"/>')
        mid = a / 2
        add(f'<text x="{cx + (ra + 12) * math.cos(mid):.1f}" y="{y0 - (ra + 12) * math.sin(mid) + 5:.1f}" '
            f'text-anchor="middle">2θ</text>')
        add(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="3.5" fill="#000"/>')
        add(f'<text x="{px:.1f}" y="{y0 + 40:.1f}" text-anchor="middle">{sub("σ", "n")}</text>')
        add(f'<text x="{X(0) - 7:.1f}" y="{py + 5:.1f}" text-anchor="end">τ</text>')
        lab_x, anchor = (px + 8, "start") if px < X(xmax) - 90 else (px - 8, "end")
        add(f'<text x="{lab_x:.1f}" y="{py - 8:.1f}" text-anchor="{anchor}">({n(sn)}; {n(tau)})</text>')

    # marcas en el eje σ
    add(f'<circle cx="{cx:.1f}" cy="{y0:.1f}" r="2.5" fill="#000"/>')
    marks = [(s3, sub("σ", "3")), (s1, sub("σ", "1"))] if rad > 0 else [(s1, sub("σ", "1") + " = " + sub("σ", "3"))]
    for val, label in marks:
        add(f'<line x1="{X(val):.1f}" y1="{y0 - 4:.1f}" x2="{X(val):.1f}" y2="{y0 + 4:.1f}" stroke="#000" stroke-width="1.2"/>')
        add(f'<text x="{X(val):.1f}" y="{y0 + 20:.1f}" text-anchor="middle">{label}</text>')
    if rad > 0 and abs(cen) > 1e-9:
        add(f'<text x="{cx:.1f}" y="{y0 + 20:.1f}" text-anchor="middle">C</text>')
    add("</svg>")
    return "\n".join(out), data, sn, tau


def main():
    p = argparse.ArgumentParser(description="Círculo de Mohr en SVG",
                                formatter_class=argparse.RawDescriptionHelpFormatter, epilog=__doc__)
    p.add_argument("--s1", type=float, help="esfuerzo principal mayor σ1 (MPa)")
    p.add_argument("--s3", type=float, help="esfuerzo principal menor σ3 (MPa)")
    p.add_argument("--theta", type=float, help="ángulo del plano θ (grados); sin él no se dibuja el punto")
    p.add_argument("--c", type=float, help="cohesión (MPa); con --phi dibuja la envolvente")
    p.add_argument("--phi", type=float, help="ángulo de fricción interna φ (grados)")
    p.add_argument("--tipo", choices=["corte-puro", "compresion-uniaxial", "traccion-uniaxial", "hidrostatico"],
                   help="estado de esfuerzo típico")
    p.add_argument("--tau", type=float, help="con --tipo corte-puro: valor de τ (MPa)")
    p.add_argument("--falla", action="store_true",
                   help="calcula σ1 de falla (círculo tangente a la envolvente) con --s3 --c --phi")
    p.add_argument("--salida", help="nombre del archivo (sin ruta)")
    a = p.parse_args()

    s1, s3, theta, nota = a.s1, a.s3, a.theta, ""
    if a.tipo == "corte-puro":
        if a.tau is None:
            p.error("corte-puro necesita --tau")
        s1, s3, nota = abs(a.tau), -abs(a.tau), "corte puro"
    elif a.tipo == "compresion-uniaxial":
        if s1 is None:
            p.error("compresion-uniaxial necesita --s1")
        s3, nota = 0.0, "compresión uniaxial"
    elif a.tipo == "traccion-uniaxial":
        if s3 is None:
            p.error("traccion-uniaxial necesita --s3 (negativo)")
        s1, s3, nota = 0.0, -abs(s3), "tracción uniaxial"
    elif a.tipo == "hidrostatico":
        if s1 is None:
            p.error("hidrostatico necesita --s1")
        s3, nota = s1, "hidrostático"
    if a.falla:
        if s3 is None or a.c is None or a.phi is None:
            p.error("--falla necesita --s3 --c --phi")
        sp = math.sin(math.radians(a.phi))
        s1 = s3 * (1 + sp) / (1 - sp) + 2 * a.c * math.cos(math.radians(a.phi)) / (1 - sp)
        theta, nota = 45 + a.phi / 2, "falla"
    if s1 is None or s3 is None:
        p.error("faltan --s1 y --s3 (o usa --tipo / --falla)")

    svg, data, sn, tau = mohr_svg(s1, s3, theta, a.c, a.phi, nota)
    name = a.salida or "mohr_" + (f"{a.tipo}_" if a.tipo else "") + ("falla_" if a.falla else "") + \
        f"s1-{s1:g}_s3-{s3:g}" + (f"_t{theta:g}" if theta is not None else "") + \
        (f"_c{a.c:g}_phi{a.phi:g}" if a.c is not None and a.phi is not None else "") + ".svg"
    FIG.mkdir(exist_ok=True)
    path = FIG / name
    path.write_text(svg, encoding="utf-8")
    print("Figura:", path)
    print("Datos:", data)
    if sn is not None:
        print(f"σn = {n(sn)} MPa, τ = {n(tau)} MPa")
    if a.falla:
        print(f"σ1 de falla = {n(s1)} MPa; plano de falla θ = {n(theta)}°")


if __name__ == "__main__":
    main()
