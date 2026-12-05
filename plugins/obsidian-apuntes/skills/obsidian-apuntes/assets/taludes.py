"""Figuras SVG de estabilidad de taludes (blanco, negro y gris).

Uso:  python taludes.py [carpeta_salida]
Genera en BASE DE DATOS\\Figuras (o en la carpeta indicada):
  mr_geometria_talud.svg     banco, berma, interrampa y talud global
  mr_planar_casos.svg        rotura planar caso a y caso b con W, U, V
  mr_fs_zw.svg               FS en función del agua en la grieta (ejemplo H = 30 m)
  mr_dovelas.svg             superficie circular dividida en dovelas + fuerzas en una dovela
  mr_volcamiento.svg         bloque sobre plano inclinado: condiciones de deslizamiento y vuelco
Cada SVG lleva <title>, <desc> y atributos data-* con sus datos.
"""
import os, sys
from math import sin, cos, tan, radians as r, atan2, degrees

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
    os.path.dirname(os.path.abspath(__file__)), "..", "BASE DE DATOS", "Figuras")
FONT = "font-family=\"Cambria, Georgia, 'Times New Roman', serif\" font-size=\"14\""
DEFS = ('<defs><marker id="f" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">'
        '<path d="M0,0 L8,4 L0,8 z" fill="#000"/></marker>'
        '<marker id="fi" markerWidth="8" markerHeight="8" refX="1" refY="4" orient="auto">'
        '<path d="M8,0 L0,4 L8,8 z" fill="#000"/></marker>'
        '<pattern id="h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
        '<line x1="0" y1="0" x2="0" y2="7" stroke="#999" stroke-width="1"/></pattern></defs>')


def svg(name, w, h, title, desc, data, body):
    attrs = " ".join(f'data-{k}="{v}"' for k, v in data.items())
    txt = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" {FONT} {attrs}>\n'
           f'<title>{title}</title>\n<desc>{desc}</desc>\n{DEFS}\n<rect width="{w}" height="{h}" fill="#fff"/>\n'
           + "\n".join(body) + "\n</svg>\n")
    path = os.path.join(OUT, name)
    with open(path, "w", encoding="utf-8") as f:
        f.write(txt)
    print("ok", path)


def line(x1, y1, x2, y2, w=1.5, dash=None, arrow=None, color="#000"):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    a = ""
    if arrow == "end": a = ' marker-end="url(#f)"'
    if arrow == "both": a = ' marker-end="url(#f)" marker-start="url(#fi)"'
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{color}" stroke-width="{w}"{d}{a}/>'


def text(x, y, s, anchor="start", size=None, italic=False, rot=None):
    st = f' font-size="{size}"' if size else ""
    it = ' font-style="italic"' if italic else ""
    tr = f' transform="rotate({rot:.1f} {x:.1f} {y:.1f})"' if rot is not None else ""
    return f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}"{st}{it}{tr}>{s}</text>'


def poly(pts, fill="none", stroke="#000", w=1.5):
    p = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    return f'<polygon points="{p}" fill="{fill}" stroke="{stroke}" stroke-width="{w}"/>'


def arc(cx, cy, rad, a0, a1, w=1.2):
    """Arco en grados matemáticos (antihorario, y hacia arriba)."""
    x0, y0 = cx + rad * cos(r(a0)), cy - rad * sin(r(a0))
    x1, y1 = cx + rad * cos(r(a1)), cy - rad * sin(r(a1))
    large = 1 if (a1 - a0) % 360 > 180 else 0
    return f'<path d="M{x0:.1f},{y0:.1f} A{rad},{rad} 0 {large} 0 {x1:.1f},{y1:.1f}" fill="none" stroke="#000" stroke-width="{w}"/>'


# ---------------------------------------------------------------- 1. geometría
def geometria():
    b = []
    hb, bw, ab = 34, 22, 70          # alto de banco (px), ancho de berma, ángulo de cara
    run = hb / tan(r(ab))
    x, y = 60, 330
    pts = [(20, y), (x, y)]
    ramp_after = 3                     # rampa tras el 3.er banco
    crest = []
    for i in range(6):
        x += run; y -= hb
        pts.append((x, y)); crest.append((x, y))
        x += bw * (3.2 if i == ramp_after - 1 else 1)
        pts.append((x, y))
    pts.append((600, y))
    ground = pts + [(600, 360), (20, 360)]
    b.append(poly(ground, fill="url(#h)", stroke="none"))
    b.append('<polyline points="' + " ".join(f"{px:.1f},{py:.1f}" for px, py in pts) + '" fill="none" stroke="#000" stroke-width="2"/>')
    toe = (60, 330); top = crest[-1]
    # global
    b.append(line(toe[0], toe[1], top[0] + 4, top[1] - 4, 1.2, "6 4"))
    ang_g = degrees(atan2(toe[1] - top[1], top[0] - toe[0]))
    b.append(arc(toe[0], toe[1], 70, 0, ang_g))
    b.append(text(toe[0] + 78, toe[1] - 12, "α global", size=13))
    # interrampa (bancos 1-3)
    p0 = (60, 330); p1 = crest[2]
    b.append(line(p0[0] + 2, p0[1] - 1, p1[0], p1[1], 1.2, "2 3"))
    # cara de banco
    c0 = pts[1]; c1 = crest[0]
    b.append(arc(c0[0], c0[1], 26, 0, ab))
    b.append(text(c0[0] + 22, c0[1] + 18, "α cara de banco", size=12))
    b.append(line(c0[0], c0[1], c0[0] + 60, c0[1], 0.8, "2 2"))
    # alto de banco
    xb = crest[3][0] + 32
    b.append(line(xb, crest[3][1], xb, crest[3][1] + hb, 1, arrow="both"))
    b.append(text(xb + 6, crest[3][1] + hb / 2 + 5, "h banco", size=12))
    # berma
    yb = crest[3][1] - 10
    b.append(line(crest[3][0], yb, crest[3][0] + bw, yb, 1, arrow="both"))
    b.append(text(crest[3][0] + bw / 2, yb - 6, "berma", "middle", 12))
    # rampa
    rr = crest[2]
    b.append(line(rr[0], rr[1] - 10, rr[0] + bw * 3.2, rr[1] - 10, 1, arrow="both"))
    b.append(text(rr[0] + bw * 1.6, rr[1] - 16, "rampa", "middle", 12))
    ang_r = degrees(atan2(p0[1] - p1[1], p1[0] - p0[0]))
    mx, my = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
    b.append(text(22, my - 66, "α interrampa", "start", 12))
    b.append(line(70, my - 60, mx - 4, my - 3, 0.8))
    # altura global
    b.append(line(585, top[1], 585, 330, 1, arrow="both"))
    b.append(text(578, (top[1] + 330) / 2, "H global", "end", 12))
    b.append(text(toe[0] - 6, toe[1] + 18, "pie", "middle", 12))
    b.append(text(top[0], top[1] - 12, "cresta", "middle", 12))
    svg("mr_geometria_talud.svg", 620, 370, "Geometría de un talud de tajo abierto",
        "Esquema sin escala: bancos con cara a 70°, bermas, una rampa ancha tras el tercer banco. "
        "Línea a trazos: ángulo global (pie a cresta). Línea punteada: ángulo interrampa (entre rampas). "
        "El ángulo global es menor que el interrampa y este menor que el de cara de banco.",
        {"angulo-cara": ab, "bancos": 6}, b)


# ---------------------------------------------------------------- 2. planar
def planar():
    b = []
    S = 6.2   # px por metro

    def panel(ox, oy, case):
        H, pt, pp, z, zw = 30, 60, 30, 15, 7.5
        if case == "b":
            H, pt, pp, z, zw = 30, 60, 35, 20, 5
        X = lambda m: ox + m * S
        Y = lambda m: oy - m * S
        xc = H / tan(r(pt))
        # z se mide siempre desde el nivel de la cresta (H) hasta el fondo de la grieta
        yg_bot = H - z
        xg = yg_bot / tan(r(pp))
        # caso a: la grieta sale en la superficie superior; caso b: sale en la cara
        yg_top = H if case == "a" else xg * tan(r(pt))
        far = 44
        ground = [(X(-6), Y(0)), (X(0), Y(0)), (X(xc), Y(H)), (X(far), Y(H)), (X(far), Y(-5)), (X(-6), Y(-5))]
        b.append(poly(ground, fill="url(#h)", stroke="none"))
        block = [(X(0), Y(0)), (X(xg), Y(yg_bot)), (X(xg), Y(yg_top))]
        if case == "a":
            block = [(X(0), Y(0)), (X(xc), Y(H)), (X(xg), Y(H)), (X(xg), Y(yg_bot))]
        b.append(poly(block, fill="#e6e6e6", stroke="none"))
        b.append(f'<polyline points="{X(-6):.1f},{Y(0):.1f} {X(0):.1f},{Y(0):.1f} {X(xc):.1f},{Y(H):.1f} {X(far):.1f},{Y(H):.1f}" fill="none" stroke="#000" stroke-width="2"/>')
        b.append(line(X(0), Y(0), X(xg), Y(yg_bot), 2.2))
        b.append(line(X(xg), Y(yg_bot), X(xg + 10), Y(yg_bot + 10 * tan(r(pp)) ), 1.2, "6 4"))
        b.append(line(X(xg), Y(yg_top), X(xg), Y(yg_bot), 2.4))
        # agua en la grieta
        b.append(f'<rect x="{X(xg) - 3:.1f}" y="{Y(yg_bot + zw):.1f}" width="6" height="{zw * S:.1f}" fill="#555"/>')
        # V: triángulo horizontal
        b.append(poly([(X(xg), Y(yg_bot + zw)), (X(xg), Y(yg_bot)), (X(xg) + 28, Y(yg_bot))], fill="none", w=1))
        b.append(line(X(xg) + 26, Y(yg_bot + zw / 3), X(xg) + 4, Y(yg_bot + zw / 3), 1.4, arrow="end"))
        b.append(text(X(xg) - 8, Y(yg_bot + zw / 3) + 5, "V", "end"))
        # U: triángulo sobre el plano (normal hacia afuera del bloque, dibujado bajo el plano)
        nx, ny = sin(r(pp)), -cos(r(pp))     # normal hacia abajo-derecha (en metros, y arriba)
        Lm = 4.5
        tip = (xg + nx * Lm, yg_bot + ny * Lm)
        b.append(poly([(X(0), Y(0)), (X(xg), Y(yg_bot)), (X(tip[0]), Y(tip[1]))], fill="none", w=1))
        mid = 0.62
        mx, my = xg * mid, yg_bot * mid
        L2 = Lm * mid
        b.append(line(X(mx + nx * L2), Y(my + ny * L2), X(mx + nx * 0.4), Y(my + ny * 0.4), 1.4, arrow="end"))
        b.append(text(X(mx + nx * L2) + 4, Y(my + ny * L2) + 14, "U"))
        # W en el centroide aproximado
        cx = sum(p[0] for p in block) / len(block); cy = sum(p[1] for p in block) / len(block)
        lw = 30 if case == "a" else 22
        b.append(line(cx, cy - 8, cx, cy + lw, 1.6, arrow="end"))
        b.append(text(cx - 6, cy + lw - 4, "W", "end"))
        # ángulos (etiquetas dentro de cada abertura, lejos de las líneas)
        b.append(arc(X(0), Y(0), 46, 0, pt))
        b.append(text(X(0) + 52 * cos(r(46)), Y(0) - 52 * sin(r(46)), "ψf", size=13))
        b.append(arc(X(0), Y(0), 78, 0, pp))
        b.append(text(X(0) + 84 * cos(r(13)), Y(0) - 84 * sin(r(13)) + 5, "ψp", size=13))
        b.append(line(X(0), Y(0), X(0) + 95, Y(0), 0.8, "2 2"))
        # cotas H, z (desde el nivel de la cresta), zw
        b.append(line(X(-4), Y(0), X(-4), Y(H), 1, arrow="both"))
        b.append(text(X(-4) - 6, Y(H / 2), "H", "end"))
        b.append(line(X(far - 3), Y(H), X(far - 3), Y(yg_bot), 1, arrow="both"))
        b.append(line(X(xg), Y(yg_bot), X(far - 2), Y(yg_bot), 0.7, "2 2"))
        b.append(text(X(far - 3) + 6, Y((yg_bot + H) / 2) + 5, "z"))
        b.append(line(X(far - 9), Y(yg_bot + zw), X(far - 9), Y(yg_bot), 1, arrow="both"))
        b.append(line(X(xg) + 3, Y(yg_bot + zw), X(far - 8), Y(yg_bot + zw), 0.7, "2 2"))
        b.append(text(X(far - 9) + 5, Y(yg_bot + zw / 2) + 5, "zw"))
        # A: longitud del plano, rotulada sobre el plano (lado del bloque)
        if case == "a":
            ax, ay = xg * 0.42 - sin(r(pp)) * 2.2, yg_bot * 0.42 + cos(r(pp)) * 2.2
            b.append(text(X(ax), Y(ay), "A", italic=True))
        titulo = "Caso a: grieta detrás de la cresta" if case == "a" else "Caso b: grieta en la cara del talud"
        b.append(text(X(14), oy + 52, titulo, "middle", 14))

    panel(60, 250, "a")
    panel(400, 250, "b")
    svg("mr_planar_casos.svg", 720, 320, "Rotura planar: caso a y caso b",
        "Esquemas sin escala. Bloque gris claro que desliza sobre un plano a ψp que aflora en el pie. "
        "Grieta de tracción vertical de profundidad z con agua hasta zw (negro). V: empuje horizontal del agua en la grieta "
        "(triángulo). U: empuje del agua sobre el plano (triángulo, máximo al pie de la grieta y nulo en el pie del talud). "
        "W: peso. Caso a: la grieta está en la superficie superior, detrás de la cresta. Caso b: la grieta corta la cara del talud.",
        {"psi-f": 60, "psi-p": 30}, b)


# ---------------------------------------------------------------- 3. FS vs zw
def fs_zw():
    H, pt, pp, z, c, phi, g, gw = 30, 60, 30, 15, 47.88, 30, 25.14, 9.81

    def fs(zw):
        A = (H - z) / sin(r(pp)); U = .5 * gw * zw * A; V = .5 * gw * zw ** 2
        W = .5 * g * H ** 2 * ((1 - (z / H) ** 2) / tan(r(pp)) - 1 / tan(r(pt)))
        return (c * A + (W * cos(r(pp)) - U - V * sin(r(pp))) * tan(r(phi))) / (W * sin(r(pp)) + V * cos(r(pp)))

    x0, y0, w, h = 70, 270, 400, 220
    X = lambda v: x0 + v / 15 * w
    Y = lambda v: y0 - (v - 0.7) / 0.7 * h
    b = [line(x0, y0, x0 + w + 10, y0, 1.2, arrow="end"), line(x0, y0, x0, y0 - h - 10, 1.2, arrow="end")]
    for v in range(0, 16, 3):
        b.append(line(X(v), y0, X(v), y0 + 5, 1)); b.append(text(X(v), y0 + 20, str(v), "middle", 12))
    for v in (0.8, 1.0, 1.2, 1.4):
        b.append(line(x0 - 5, Y(v), x0, Y(v), 1)); b.append(text(x0 - 8, Y(v) + 4, f"{v:.1f}".replace(".", ","), "end", 12))
    b.append(line(x0, Y(1.0), x0 + w, Y(1.0), 1, "6 4"))
    b.append(text(x0 + w, Y(1.0) - 6, "FS = 1", "end", 12))
    pts = [(X(i * 0.25), Y(fs(i * 0.25))) for i in range(61)]
    b.append('<polyline points="' + " ".join(f"{px:.1f},{py:.1f}" for px, py in pts) + '" fill="none" stroke="#000" stroke-width="2"/>')
    b.append(f'<circle cx="{X(7.5):.1f}" cy="{Y(fs(7.5)):.1f}" r="4" fill="#000"/>')
    b.append(text(X(7.5) + 8, Y(fs(7.5)) - 8, "zw = 7,5 m → FS = 1,11", size=12))
    lo, hi = 0, 15
    for _ in range(50):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if fs(m) > 1 else (lo, m)
    b.append(line(X(lo), Y(1.0), X(lo), y0, 1, "2 2"))
    b.append(text(X(lo) + 4, y0 - 8, f"≈ {lo:.1f} m".replace(".", ","), size=12))
    b.append(text(x0 + w / 2, y0 + 42, "altura del agua en la grieta, zw (m)", "middle", 13))
    b.append(text(24, y0 - h / 2, "factor de seguridad", "middle", 13, rot=-90))
    svg("mr_fs_zw.svg", 520, 330, "FS frente al agua en la grieta (ejemplo de rotura planar)",
        f"Ejemplo H=30 m, ψf=60°, ψp=30°, z=15 m, c'=47,88 kPa, φ'=30°, γ=25,14 kN/m3. FS(0)={fs(0):.2f}, "
        f"FS(7,5)={fs(7.5):.2f}, FS(15)={fs(15):.2f}. FS=1 cuando zw≈{lo:.1f} m.",
        {"fs0": f"{fs(0):.3f}", "fs75": f"{fs(7.5):.3f}", "zw-critico": f"{lo:.2f}"}, b)


# ---------------------------------------------------------------- 4. dovelas
def dovelas():
    b = []
    # talud
    toe, crest = (60, 300), (240, 130)
    ground = [(20, 300), toe, crest, (420, 130), (420, 340), (20, 340)]
    b.append(poly(ground, fill="url(#h)", stroke="none"))
    b.append(f'<polyline points="20,300 {toe[0]},{toe[1]} {crest[0]},{crest[1]} 420,130" fill="none" stroke="#000" stroke-width="2"/>')
    # círculo de falla: centro O, pasa por el pie y por un punto detrás de la cresta
    O = (140, 20)
    R = ((toe[0] - O[0]) ** 2 + (toe[1] - O[1]) ** 2) ** 0.5
    xe = O[0] + (R ** 2 - (130 - O[1]) ** 2) ** 0.5
    path = f'M{toe[0]},{toe[1]} A{R:.1f},{R:.1f} 0 0 0 {xe:.1f},130'
    b.append(f'<path d="{path}" fill="none" stroke="#000" stroke-width="2.2" stroke-dasharray="7 4"/>')
    b.append(f'<circle cx="{O[0]}" cy="{O[1]}" r="3" fill="#000"/>')
    b.append(text(O[0] - 8, O[1] + 4, "O", "end"))
    b.append(line(O[0], O[1], toe[0], toe[1], 0.8, "3 3"))
    b.append(text((O[0] + toe[0]) / 2 - 8, (O[1] + toe[1]) / 2, "R", "end"))
    # dovelas (líneas verticales)
    n = 8
    xs = [toe[0] + i * (xe - toe[0]) / n for i in range(n + 1)]
    yc = lambda x: O[1] + (R ** 2 - (x - O[0]) ** 2) ** 0.5
    ys = lambda x: toe[1] - (x - toe[0]) * (toe[1] - crest[1]) / (crest[0] - toe[0]) if x <= crest[0] else 130
    for x in xs[1:-1]:
        b.append(line(x, ys(x), x, yc(x), 1))
    k = 5
    b.append(poly([(xs[k], ys(xs[k])), (xs[k + 1], ys(xs[k + 1])), (xs[k + 1], yc(xs[k + 1])), (xs[k], yc(xs[k]))], fill="#d9d9d9", stroke="#000", w=1.2))
    b.append(text(xs[k] + 2, ys(xs[k]) - 6, "dovela i", size=12))
    b.append(text(150, 330, "superficie de rotura circular", "middle", 12))
    # dovela ampliada
    ox, oy, bw, h1, h2, a = 470, 110, 90, 150, 110, 28
    p = [(ox, oy + 20), (ox + bw, oy), (ox + bw, oy + h2 + 20 + 0), (ox, oy + 20 + h1)]
    p[2] = (ox + bw, p[3][1] - bw * tan(r(a)))
    b.append(poly(p, fill="#d9d9d9", w=1.5))
    cx, cy = ox + bw / 2, (p[0][1] + p[3][1]) / 2
    b.append(line(cx, cy - 20, cx, cy + 20, 1.8, arrow="end")); b.append(text(cx + 6, cy + 4, "Wi"))
    # puntos de la base: Ni al 75 % y Si al 20 % del ancho
    base = lambda t_: (p[3][0] + t_ * (p[2][0] - p[3][0]), p[3][1] + t_ * (p[2][1] - p[3][1]))
    nx, ny = -sin(r(a)), -cos(r(a))      # normal a la base hacia dentro de la dovela (pantalla)
    bx, by = base(0.75)
    b.append(line(bx - nx * 45, by - ny * 45, bx, by, 1.8, arrow="end")); b.append(text(bx - nx * 45 + 4, by - ny * 45 + 4, "Ni"))
    tx, ty = cos(r(a)), -sin(r(a))
    sx, sy = base(0.12)
    b.append(line(sx, sy, sx + tx * 40, sy + ty * 40, 1.8, arrow="end")); b.append(text(sx + tx * 40 - 6, sy + ty * 40 - 8, "Si", "end"))
    b.append(line(ox - 40, p[0][1] + h1 * 0.55, ox - 2, p[0][1] + h1 * 0.55, 1.4, arrow="end")); b.append(text(ox - 42, p[0][1] + h1 * 0.55 - 6, "Ei", "end"))
    b.append(line(ox + bw + 40, oy + 75, ox + bw + 2, oy + 75, 1.4, arrow="end")); b.append(text(ox + bw + 42, oy + 70, "Ei+1"))
    b.append(line(ox - 10, p[0][1] + h1 * 0.25, ox - 10, p[0][1] + h1 * 0.25 + 30, 1.2, arrow="end")); b.append(text(ox - 14, p[0][1] + h1 * 0.25 + 18, "Xi", "end"))
    b.append(line(ox + bw + 10, oy + 55, ox + bw + 10, oy + 25, 1.2, arrow="end")); b.append(text(ox + bw + 14, oy + 40, "Xi+1"))
    # ángulo alfa y ancho b
    b.append(line(p[3][0], p[3][1], p[3][0] + bw + 15, p[3][1], 0.8, "2 2"))
    b.append(arc(p[3][0], p[3][1], 40, 0, a)); b.append(text(p[3][0] + 48, p[3][1] - 5, "αi", size=13))
    b.append(line(ox, oy - 14, ox + bw, oy - 14, 1, arrow="both")); b.append(text(ox + bw / 2, oy - 20, "bi", "middle"))
    b.append(text(ox + bw / 2, 330, "fuerzas en la dovela i", "middle", 12))
    svg("mr_dovelas.svg", 680, 345, "Método de dovelas",
        "Izquierda: talud con superficie de rotura circular de centro O y radio R, dividida en 8 dovelas verticales. "
        "Derecha: dovela i con peso Wi, normal Ni y corte Si en la base (inclinada αi), empujes normales Ei y Ei+1 y "
        "tangenciales Xi y Xi+1 en las caras laterales, ancho bi. Fellenius ignora E y X; Bishop toma X = 0.",
        {"dovelas": 8}, b)


# ---------------------------------------------------------------- 5. volcamiento
def volcamiento():
    b = []
    ox, oy, L, pb = 60, 250, 340, 20
    end = (ox + L * cos(r(pb)), oy - L * sin(r(pb)))
    b.append(poly([(ox, oy), end, (end[0], oy + 25), (ox, oy + 25)], fill="url(#h)", stroke="none"))
    b.append(line(ox, oy, end[0], end[1], 2))
    b.append(line(ox, oy, ox + 300, oy, 0.8, "2 2"))
    b.append(arc(ox, oy, 120, 0, pb)); b.append(text(ox + 126, oy - 12, "ψb"))
    t, h = 70, 150
    ux, uy = cos(r(pb)), -sin(r(pb)); nx, ny = -sin(r(pb)), -cos(r(pb))
    s = 175
    A = (ox + ux * s, oy + uy * s); B = (A[0] + ux * t, A[1] + uy * t)
    C = (B[0] + nx * h, B[1] + ny * h); D = (A[0] + nx * h, A[1] + ny * h)
    b.append(poly([A, B, C, D], fill="#d9d9d9", w=1.6))
    G = ((A[0] + C[0]) / 2, (A[1] + C[1]) / 2)
    b.append(f'<circle cx="{G[0]:.1f}" cy="{G[1]:.1f}" r="3" fill="#000"/>')
    b.append(line(G[0], G[1], G[0], G[1] + 70, 1.8, arrow="end")); b.append(text(G[0] + 6, G[1] + 64, "W"))
    b.append(f'<circle cx="{A[0]:.1f}" cy="{A[1]:.1f}" r="3.5" fill="#fff" stroke="#000"/>')
    b.append(text(A[0] - 8, A[1] + 4, "pivote", "end", 12))
    off = 14
    b.append(line(D[0] + nx * off, D[1] + ny * off, C[0] + nx * off, C[1] + ny * off, 1, arrow="both"))
    b.append(text((D[0] + C[0]) / 2 + nx * (off + 8), (D[1] + C[1]) / 2 + ny * (off + 8), "t", "middle"))
    b.append(line(B[0] + ux * off, B[1] + uy * off, C[0] + ux * off, C[1] + uy * off, 1, arrow="both"))
    b.append(text((B[0] + C[0]) / 2 + ux * (off + 10), (B[1] + C[1]) / 2 + uy * (off + 10), "h"))
    b.append(text(250, 300, "Vuelca si la vertical de W cae fuera de la base: tan ψb &gt; t/h", "middle", 13))
    svg("mr_volcamiento.svg", 500, 315, "Bloque sobre plano inclinado: deslizamiento y vuelco",
        "Bloque de ancho t (paralelo al plano) y altura h sobre un plano inclinado ψb. W actúa en el centro del bloque. "
        "Desliza si ψb > φ. Vuelca alrededor del pivote (esquina inferior de aguas abajo) si tan ψb > t/h. "
        "En la figura ψb=20° y t/h≈0,47: no vuelca.",
        {"psi-b": pb, "t-h": round(t / h, 2)}, b)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    geometria(); planar(); fs_zw(); dovelas(); volcamiento()
