// La escena del simulador de sublevel stoping: dibuja el tajeo abierto por subniveles a partir de simulate().
// No importa nada. Recibe el kit como `k`, así el mismo código corre en Node (para la primera imagen)
// y en el navegador (cada vez que cambia un parámetro o una fase).
//
// Orden de pintura: roca de caja y pilar izquierdo (−y, −x), zanja recolectora en la base con el mineral quebrado,
// nivel de extracción con estocadas de carguío (drawpoints) y echadero al frente (+y), luego cada subnivel de
// abajo hacia arriba (con su galería de perforación, abanicos de taladros largos y acceso) y finalmente el
// volumen fantasma (.ghost) de los subniveles superiores y el pilar de corona.

export const SCENE = { U: 10, WALL: 2.0, RIB: 3.5, BASE: 4.2, PILLAR: 2.8, DRIFT: 4.2, ACCESS: 9.0, WIDTH: 760, HEIGHT: 600 };

// Qué pieza se ve en el momento c = { s, r, x, ph }: 0 oculta, 1 visible, 2 visible y resaltada.
// Todos los subniveles avanzan juntos: el anillo x se dispara a la vez en todos, así que el estado no depende de s.
export function shown(kind, s, x, c) {
  const filled = c.ph === 5;
  const subDone = filled;
  const here = !filled;
  const panelBlasted = subDone || (here && (x > c.x || (x === c.x && c.ph >= 3)));
  const anyAboveBlasted = x > c.x || (x === c.x && c.ph >= 2);
  switch (kind) {
    // Mineral intacto del subnivel (con galería de perforación labrada): se resalta en el anillo activo.
    case "o":
      if (subDone) return 0;
      if (x < c.x) return 1;
      if (x === c.x && c.ph <= 2) return 2;
      return 0;
    // Chimenea de cara libre (slot raise) en el extremo +x del subnivel activo.
    case "R":
      if (filled) return 0;
      return c.r === 0 && c.ph === 0 ? 2 : 0;
    // Abanico de taladros largos en la cara +x del anillo activo.
    case "h":
      return here && x === c.x && (c.ph === 1 || c.ph === 2) ? 2 : 0;
    // Trazas de medias cañas de anillos ya disparados en la caja piso.
    case "t":
      return panelBlasted && !filled ? 1 : 0;
    // Cables de sostenimiento en la caja techo de la cámara abierta.
    case "b":
      if (filled) return 0;
      return subDone || (here && x >= c.x) ? (here && x === c.x && c.ph === 1 ? 2 : 1) : 0;
    // Manga de ventilación del subnivel activo y flujo de aire.
    case "v":
      return here && x <= c.x ? 1 : 0;
    case "va":
      return here ? 1 : 0;
    case "w":
      return here && c.ph === 3 && x >= c.x ? 1 : 0;
    case "wa":
      return here && c.ph === 3 ? 1 : 0;
    // Acceso del subnivel en el pilar derecho (+x).
    case "A":
      return 1;
    // Mineral quebrado que cae al fondo del tajeo (zanja recolectora, s = 0):
    // "m" = pila recién caída (voladura/ventilación), "n" = pila en carguío con scoop, "p" = lecho remanente en la zanja.
    case "m":
      return !filled && x === c.x && (c.ph === 2 || c.ph === 3 || (c.r === 0 && c.ph === 0)) ? 2 : 0;
    case "n":
      return !filled && x === c.x && c.ph === 4 ? 2 : 0;
    case "p":
      return !filled && anyAboveBlasted && x > c.x ? 1 : 0;
    // Relleno posterior del tajeo abierto y tapones en las estocadas.
    case "f":
      return filled ? 2 : 0;
    case "B":
      return filled ? 2 : 0;
    default:
      return 1;
  }
}

function sceneTools(k, sim) {
  const { U, WALL, RIB, BASE, PILLAR, DRIFT, ACCESS, WIDTH, HEIGHT } = SCENE;
  const { p } = sim;
  const L = p.L, W = p.W, hs = p.hs, H = p.ns * p.hs, top = H + 3.6;
  const P = k.fitProjection(
    k.boxCorners(
      { x: -RIB * U, y: -WALL * U, w: (L + ACCESS + RIB) * U, d: (W + PILLAR + DRIFT + WALL) * U },
      (-BASE - 0.5) * U,
      top * U,
    ),
    WIDTH,
    HEIGHT,
    { pad: 20, azimuth: 38, elevation: 34 },
  );
  const at = (x, y, z) => k.iso([x * U, y * U, z * U], P);
  const box = (x0, x1, y0, y1, z0, z1, r = 0, steps = 1, bevel = 0) =>
    k.slabOf({ x: x0 * U, y: y0 * U, w: (x1 - x0) * U, d: (y1 - y0) * U, r: r * U }, z0 * U, (z1 - z0) * U, P, steps, bevel);
  const seg = (a, b) => k.segment(a.map((v) => v * U), b.map((v) => v * U), P);
  const flat = (a, b, z) => k.lineOnTop([a[0] * U, a[1] * U], [b[0] * U, b[1] * U], z * U, P);
  const path = (points, z) => k.onTop(points.map(([x, y]) => [x * U, y * U]), z * U, P);
  const S = (paths, style) => k.solidSvg(paths, style);
  const Ln = (d, style) => k.lineSvg(d, style);
  const D = (points, style) => k.dotsSvg(points, style);
  const hash = (...n) => {
    let v = 2166136261;
    for (const m of n) v = Math.imul(v ^ Math.round(m * 1000 + 97), 16777619);
    return ((v >>> 0) % 1000) / 1000;
  };
  return { U, WALL, RIB, BASE, PILLAR, DRIFT, ACCESS, WIDTH, HEIGHT, L, W, hs, H, top, P, at, box, seg, flat, path, S, Ln, D, hash };
}

export function buildScene(k, sim) {
  const T = sceneTools(k, sim);
  const { WALL, RIB, BASE, PILLAR, DRIFT, ACCESS, L, W, hs, H, top, at, box, seg, flat, path, S, Ln, D, hash } = T;
  const { p, panels, drawpoints, orePass: op, slotRaise: sr, wDrift, hDrift, rock } = sim;
  const yd0 = (W - wDrift) / 2, yd1 = (W + wDrift) / 2;

  const parts = [];
  const meta = [];
  const put = (kind, s, x, svg) => {
    if (!svg) return;
    meta.push([kind, s, x]);
    parts.push(`<g data-e="${meta.length - 1}">${svg}</g>`);
  };
  const fixed = (svg) => parts.push(svg);

  // Bloque de mineral de un anillo con su galería de perforación centrada (yd0..yd1, z0..z0+hDrift).
  const oreRing = (pn, z0, z1, salt) => {
    const { x0, x1 } = pn;
    const zf = z0 + hDrift;
    const out = [
      S(box(x0, x1, 0, yd0, z0, zf), { tone: "faint", crease: "none", className: "mat mat-ore" }),
      S(box(x0, x1, yd1, W, z0, zf), { tone: "faint", crease: "none", className: "mat mat-ore" }),
      S(box(x0, x1, 0, W, zf, z1), { tone: "faint", crease: "none", className: "mat mat-ore" }),
    ];
    // Contorno del frente de la galería de perforación y vetas de canto a canto.
    const arch = [
      seg([x1, yd0, z0], [x1, yd0, zf]),
      seg([x1, yd0, zf], [x1, yd1, zf]),
      seg([x1, yd1, zf], [x1, yd1, z0]),
    ];
    // Dos vetas por subnivel: z = f(x) en la cara +y y la misma superficie, que buza hacia la caja techo, en la cara +x.
    // Cada anillo dibuja su tramo y los tramos vecinos se tocan, así la veta cruza todo el bloque de canto a canto.
    const sub = Math.round(z0 / hs);
    const vein = (x, y, j) => zf + (z1 - zf) * (0.3 + 0.32 * j + 0.1 * Math.sin(x * 0.19 + sub * 1.7 + j * 2.3) + (0.12 * (W - y)) / W);
    for (const j of [0, 1]) {
      arch.push(seg([x0, W, vein(x0, W, j)], [x1, W, vein(x1, W, j)]), seg([x1, 0, vein(x1, 0, j)], [x1, W, vein(x1, W, j)]));
    }
    out.push(Ln(arch.join(""), { tone: "mid" }));
    return out.join("");
  };

  // Chimenea de cara libre (slot raise) en el extremo +x antes de ensanchar el slot.
  const slotRaiseSvg = (z0, z1) => {
    const out = [S(box(sr.x, sr.x + sr.w, sr.y, sr.y + sr.d, z0, z1, 0.08, 2, 0.3), { tone: "hi", lit: true, className: "mat mat-wood" })];
    const rungs = [];
    for (let z = z0 + 1.2; z < z1 - 0.4; z += 1.6) {
      rungs.push(seg([sr.x + sr.w, sr.y, z], [sr.x + sr.w, sr.y + sr.d, z]), seg([sr.x, sr.y + sr.d, z], [sr.x + sr.w, sr.y + sr.d, z]));
    }
    out.push(Ln(rungs.join(""), { tone: "hi" }));
    return out.join("");
  };

  // Abanico radial de taladros largos en el plano x = pn.x1 desde la galería de perforación hacia el techo y las cajas.
  const fanHoles = (pn, z0, z1) => {
    const x = pn.x1;
    const zc = z0 + hDrift * 0.65;
    const n = sim.holes;
    const lines = [];
    const toes = [];
    const collars = [];
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0.5 : i / (n - 1); // 0 en caja techo (y=0) .. 1 en caja piso (y=W)
      let yt, zt;
      if (u < 0.2) {
        const k0 = u / 0.2;
        yt = 0.25;
        zt = z0 + hDrift + k0 * (z1 - z0 - hDrift - 0.3);
      } else if (u <= 0.8) {
        const k0 = (u - 0.2) / 0.6;
        yt = 0.25 + k0 * (W - 0.5);
        zt = z1 - 0.25;
      } else {
        const k0 = (u - 0.8) / 0.2;
        yt = W - 0.25;
        zt = z1 - 0.3 - k0 * (z1 - z0 - hDrift - 0.3);
      }
      const yc = yd0 + 0.3 + u * (wDrift - 0.6);
      const zCol = u > 0.18 && u < 0.82 ? z0 + hDrift : zc;
      lines.push(seg([x, yc, zCol], [x, yt, zt]));
      collars.push(at(x, yc, zCol));
      toes.push(at(x, yt, zt));
    }
    return Ln(lines.join(""), { tone: "hi", dashed: true }) + D(collars, { size: 0.7, tone: "mid" }) + D(toes, { size: 0.9, tone: "hi" });
  };

  // Trazas de medias cañas en la caja techo (y = 0) y cables de sostenimiento.
  const blastedTrace = (pn, z0, z1) =>
    Ln(seg([pn.x1, 0.02, z0 + 0.4], [pn.x1, 0.02, z1 - 0.3]) + seg([pn.x0, 0.02, z1 - 0.15], [pn.x1, 0.02, z1 - 0.15]), { tone: "faint", dashed: true });

  const cableBolts = (pn, z0, z1) => {
    const rows = Math.max(2, Math.floor((z1 - z0) / (rock.cable * 1.6)));
    const pts = [];
    const xm = (pn.x0 + pn.x1) / 2;
    for (let i = 0; i < rows; i++) {
      pts.push(at(xm, 0.03, z0 + 1.5 + ((i + 0.5) * (z1 - z0 - 2.5)) / rows));
    }
    return D(pts, { size: 1.1, tone: "hi" });
  };

  // Pila de mineral quebrado en el fondo del tajeo (zanja recolectora, z = -BASE .. 0).
  const troughMuck = (pn, mode, salt) => {
    const x0 = Math.max(0.15, pn.x0 - (mode === "m" ? 0.6 : 0));
    const x1 = Math.min(L - 0.15, pn.x1 + (mode === "m" ? 0.9 : 0));
    const zTop = mode === "m" ? 2.4 : mode === "n" ? 0.7 : -BASE * 0.42;
    const yMax = mode === "p" ? W - 0.25 : W + PILLAR * 0.48;
    const lumps = [];
    const count = mode === "m" ? 34 : mode === "n" ? 20 : 10;
    for (let i = 0; i < count; i++) {
      lumps.push(at(x0 + 0.2 + hash(salt, i, 5) * (x1 - x0 - 0.4), 0.8 + hash(salt, i, 6) * (yMax - 1.2), zTop));
    }
    for (let i = 0; i < Math.round(count * 0.6); i++) {
      lumps.push(at(x0 + 0.2 + hash(salt, i, 7) * (x1 - x0 - 0.4), yMax - 0.2, -BASE + 0.3 + hash(salt, i, 8) * (zTop + BASE - 0.4)));
    }
    return (
      S(box(x0, x1, 0.6, yMax, -BASE + 0.15, zTop, 0.45, 3, 0.5), { tone: "mid", crease: "none", className: "mat mat-ore" }) +
      D(lumps, { size: 0.65, tone: "hi" })
    );
  };

  const fillBlock = (pn, z0, z1, salt) => {
    const { x0, x1 } = pn;
    const grains = [];
    const n = Math.max(8, Math.round((x1 - x0) * (z1 - z0) * 0.45));
    for (let i = 0; i < n; i++) grains.push(at(x0 + 0.15 + hash(salt, i, 1) * (x1 - x0 - 0.3), W, z0 + 0.2 + hash(salt, i, 2) * (z1 - z0 - 0.4)));
    for (let i = 0; i < n; i++) grains.push(at(x0 + 0.15 + hash(salt, i, 3) * (x1 - x0 - 0.3), 0.2 + hash(salt, i, 4) * (W - 0.4), z1));
    return S(box(x0, x1, 0, W, z0, z1), { tone: "lo", crease: "none", className: "mat mat-fill" }) + D(grains, { size: 0.45, tone: "lo" });
  };

  // 1. Roca de caja (−y), pilar lateral izquierdo (−x) y losa de piso bajo el nivel de extracción.
  fixed(`<path class="iso-halo" d="${k.haloOf({ x: -RIB * T.U, y: -WALL * T.U, w: (L + ACCESS + RIB) * T.U, d: (W + PILLAR + DRIFT + WALL) * T.U, r: 0 }, (-BASE - 0.5) * T.U, 0.1, T.P)}" style="filter:blur(6px)"/>`);
  fixed(S(box(-RIB, L + ACCESS, -WALL, 0, -BASE - 0.5, top), { tone: "lo" }));
  fixed(S(box(-RIB, 0, 0, W + PILLAR, -BASE - 0.5, top), { tone: "lo" }));
  fixed(S(box(-RIB, L + ACCESS, 0, W + PILLAR + DRIFT, -BASE - 0.5, -BASE), { tone: "lo" }));

  // Textura de estratos y puntos en la roca de caja y en el pilar lateral (−x).
  const rockDots = [];
  for (let i = 0; i < 42; i++) rockDots.push(at(-RIB + 0.3 + hash(i, 11) * (L + ACCESS + RIB - 0.6), -WALL + 0.25 + hash(i, 12) * (WALL - 0.5), top));
  for (let i = 0; i < 28; i++) rockDots.push(at(-RIB + 0.3 + hash(i, 13) * (RIB - 0.6), W + PILLAR, -BASE + 0.5 + hash(i, 14) * (top + BASE - 1)));
  fixed(D(rockDots, { size: 0.45, tone: "lo" }));

  // 2. Zanja recolectora en la base del tajeo (z = -BASE .. 0): talud de fondo y pilas de mineral quebrado.
  fixed(S(box(0, L, 0, 1.3, -BASE, 0, 0.05, 1, 0.4), { tone: "lo" }));
  for (const pn of panels) {
    const salt = 400 + pn.i * 13;
    if (p.backfill !== "vacio") put("f", 0, pn.i, fillBlock(pn, -BASE, 0, salt));
    put("p", 0, pn.i, troughMuck(pn, "p", salt));
    put("m", 0, pn.i, troughMuck(pn, "m", salt + 1));
    put("n", 0, pn.i, troughMuck(pn, "n", salt + 2));
  }

  // 3. Nivel de extracción en el frente (+y, z = -BASE .. 0): pilares entre estocadas de carguío (drawpoints) y echadero.
  const yP0 = W, yP1 = W + PILLAR, yD1 = W + PILLAR + DRIFT;
  let xCursor = 0;
  for (const dp of drawpoints) {
    const xOpen0 = Math.max(0.4, dp.x - dp.w / 2);
    const xOpen1 = Math.min(L - 0.4, dp.x + dp.w / 2);
    if (xOpen0 > xCursor + 0.2) {
      fixed(S(box(xCursor, xOpen0, yP0, yP1, -BASE, 0, 0.12, 2, 0.2), { tone: "lo" }));
    }
    // Visera superior sobre la estocada de carguío (brow) y tapón de relleno al final.
    fixed(S(box(xOpen0, xOpen1, yP0, yP1, -0.85, 0, 0.04), { tone: "lo" }));
    fixed(Ln(flat([xOpen0, yP0 + 0.2], [xOpen0, yP1], -BASE + 0.02) + flat([xOpen1, yP0 + 0.2], [xOpen1, yP1], -BASE + 0.02), { tone: "faint", dashed: true }));
    put("B", 0, dp.i, S(box(xOpen0 + 0.05, xOpen1 - 0.05, yP0 + 0.4, yP0 + 0.9, -BASE, -0.85, 0.03), { tone: "mid", className: "mat mat-wood" }));
    xCursor = xOpen1;
  }
  if (xCursor < L) {
    fixed(S(box(xCursor, L, yP0, yP1, -BASE, 0, 0.12, 2, 0.2), { tone: "lo" }));
  }
  // Pilar derecho en el nivel de extracción (con acceso hacia el echadero).
  fixed(S(box(L, L + ACCESS, 0, yP0, -BASE, 0), { tone: "lo" }));

  // Echadero (ore pass) con parrilla (grizzly) en la galería de extracción (+x, +y).
  const R = op.w;
  const gBars = [];
  for (let i = 1; i < 5; i++) gBars.push(flat([op.x + (i * R) / 5, op.y], [op.x + (i * R) / 5, op.y + R], -BASE + 0.04));
  gBars.push(flat([op.x, op.y + R / 2], [op.x + R, op.y + R / 2], -BASE + 0.04));
  fixed(
    S(box(op.x - 0.15, op.x + R + 0.15, op.y - 0.15, op.y + R + 0.15, -BASE, -BASE + 0.14, 0.04), { tone: "mid", className: "mat mat-steel" }) +
      Ln(k.planOutline({ x: op.x * T.U, y: op.y * T.U, w: R * T.U, d: R * T.U, r: 0 }, (-BASE + 0.15) * T.U, T.P, 1), { tone: "hi" }) +
      Ln(gBars.join(""), { tone: "mid" }),
  );
  // Cuneta y borde de vía en la galería de extracción.
  fixed(Ln(flat([-RIB + 0.4, yD1 - 0.25], [L + ACCESS - 0.4, yD1 - 0.25], -BASE + 0.02), { tone: "faint" }));

  // 4. Subniveles de perforación (s = 0 .. ns - 1), pintados de abajo hacia arriba.
  const duct = (x0, x1, z0) => S(box(x0, x1, yd0 + 0.15, yd0 + 0.65, z0 + hDrift - 0.65, z0 + hDrift - 0.15, 0.06, 2), { tone: "mid", crease: "none", className: "mat mat-duct" });
  const ductFlow = (x0, x1, z0) => Ln(seg([x0, yd0 + 0.4, z0 + hDrift - 0.4], [x1, yd0 + 0.4, z0 + hDrift - 0.4]), { tone: "blue", flow: true });

  for (let s = 0; s < p.ns; s++) {
    const z0 = s * hs, z1 = (s + 1) * hs;
    for (const pn of panels) {
      put("b", s, pn.i, cableBolts(pn, z0, z1));
      put("t", s, pn.i, blastedTrace(pn, z0, z1));
      put("v", s, pn.i, duct(pn.x0, pn.x1, z0));
      put("w", s, pn.i, ductFlow(pn.x0, pn.x1, z0));
    }
    put("va", s, -1, duct(L, L + ACCESS, z0));
    put("wa", s, -1, ductFlow(L, L + ACCESS, z0));

    for (const pn of panels) {
      const salt = s * 101 + pn.i * 9;
      put("o", s, pn.i, oreRing(pn, z0, z1, salt));
      if (pn.isSlot) put("R", s, pn.i, slotRaiseSvg(z0, z1));
      if (p.backfill !== "vacio") put("f", s, pn.i, fillBlock(pn, z0, z1, salt));
      if (!pn.isSlot) put("h", s, pn.i, fanHoles(pn, z0, z1));
    }

    // Pilar de acceso derecho (+x) con la galería de acceso al subnivel.
    const zf = z0 + hDrift;
    const accRock =
      S(box(L, L + ACCESS, 0, yd0, z0, zf), { tone: "lo" }) +
      S(box(L, L + ACCESS, yd1, W, z0, zf), { tone: "lo" }) +
      Ln(seg([L + ACCESS, yd0, z0], [L + ACCESS, yd0, zf]) + seg([L + ACCESS, yd1, z0], [L + ACCESS, yd1, zf]) + flat([L, yd0 + 0.2], [L + ACCESS, yd0 + 0.2], z0 + 0.02), { tone: "faint" });
    put("A", s, -1, accRock);
    fixed(`<g data-slot="${s}"></g>`);
  }

  // 5. Subniveles pendientes y pilar de corona superior (.ghost), transparentes para ver el interior del tajeo.
  fixed(`<g data-slot="ghost"></g>`);

  const body = parts.join("");
  return { P: T.P, meta, body };
}

// Subniveles aún sin explotar sobre el subnivel activo y el pilar de corona superior (crown pillar),
// dibujados como volumen transparente (.ghost) con las juntas de los subniveles y abanicos.
export function ghostSvg(k, sim, c) {
  const T = sceneTools(k, sim);
  const { L, W, hs, H, top, box, seg, S, Ln, D, at, hash } = T;
  const z0 = H;
  const out = [S(box(0, L, 0, W, z0, top), { tone: "mid", crease: "none", className: "mat mat-ore ghost" })];
  const joints = [];
  for (let z = z0; z <= H + 0.01; z += hs) {
    joints.push(seg([0, W, z], [L, W, z]), seg([L, 0, z], [L, W, z]));
  }
  // Trazas punteadas de algunos abanicos futuros en el techo del pilar de corona.
  for (let i = 1; i < sim.panels.length; i += 2) {
    const x = sim.panels[i].x1;
    joints.push(seg([x, 0, top], [x, W, top]));
  }
  out.push(Ln(joints.join(""), { tone: "lo", dashed: true }));
  const grains = [];
  for (let i = 0; i < 32; i++) grains.push(at(0.5 + hash(i, 21) * (L - 1), 0.5 + hash(i, 22) * (W - 1), top));
  out.push(D(grains, { size: 0.5, tone: "mid" }));
  return out.join("");
}

// Equipos de la fase en curso: jumbo radial (Simba) en la galería de perforación del subnivel activo,
// abanico de detonación y caída de mineral a la zanja, y scoop (LHD) en las estocadas del nivel de extracción.
export function equipSvg(k, sim, c) {
  const T = sceneTools(k, sim);
  const { L, W, hs, H, top, BASE, PILLAR, DRIFT, box, seg, flat, path, S, Ln } = T;
  const pn = sim.panels[c.x] || sim.panels[0];
  let z0 = 0, z1 = hs;
  const yc = W / 2;
  // Lo que pasa en cada subnivel a la vez: el mismo dibujo repetido a la altura de cada galería de perforación.
  const perLevel = (draw) => {
    const all = [];
    for (let s = 0; s < sim.p.ns; s++) {
      z0 = s * hs;
      z1 = z0 + hs;
      all.push(draw());
    }
    return all.join("");
  };
  const EQ = { tone: "mid", className: "mat mat-equip" };
  const out = [];

  const tires = (xs, y0, y1, zb, r) =>
    xs.map((x) => S(box(x - r, x + r, y0, y1, zb, zb + 2 * r, 0.12, 3), { tone: "lo", crease: "none" })).join("");

  const cab = (xa, xb, ya, yb, zb, zt) => {
    const posts = [];
    for (const x of [xa + 0.08, xb - 0.08]) for (const y of [ya + 0.08, yb - 0.08]) posts.push(seg([x, y, zb + 1.35], [x, y, zt]));
    return Ln(posts.join(""), { tone: "hi" }) + S(box(xa, xb, ya, yb, zt, zt + 0.12, 0.03, 1, 0.2), EQ);
  };

  // Jumbo de taladros largos (Simba) en la galería del subnivel c.s, frente al abanico pn.x1.
  const simbaRig = (frontX) => {
    const x0 = Math.max(0.4, frontX - 5.2);
    const x1 = Math.max(x0 + 3.8, frontX - 0.4);
    const wRig = Math.min(1.8, sim.wDrift * 0.45);
    const zt = z0 + Math.min(2.6, sim.hDrift - 0.35);
    const near = tires([x0 + 0.85, x1 - 0.85], yc - wRig, yc - wRig * 0.55, z0, 0.45);
    const far = tires([x0 + 0.85, x1 - 0.85], yc + wRig * 0.55, yc + wRig, z0, 0.45);
    // Bastidor y viga de perforación en abanico (ring boom) en el plano frontX.
    const mast =
      S(box(frontX - 0.22, frontX + 0.18, yc - 0.22, yc + 0.22, z0 + 0.4, z0 + sim.hDrift + 0.4, 0.04), { tone: "hi", lit: true }) +
      Ln(
        seg([frontX, yc, z0 + 1.5], [frontX, 0.4, z1 - 0.4]) +
          seg([frontX, yc, z0 + 1.5], [frontX, W - 0.4, z1 - 0.4]) +
          seg([frontX, yc, z0 + 1.5], [frontX, yc, z1 - 0.25]),
        { tone: "hi" },
      );
    return [
      near,
      S(box(x0, x1, yc - wRig * 0.85, yc + wRig * 0.85, z0 + 0.45, z0 + 1.4, 0.1, 2, 0.5), EQ),
      cab(x0 + 0.5, x0 + 2.1, yc - wRig * 0.8, yc + wRig * 0.8, z0, zt),
      far,
      mast,
    ].join("");
  };

  // Scoop (LHD) en el nivel de extracción (z = -BASE): entra a la estocada activa en ph === 4 o espera en la galería.
  const scoopLhd = (active) => {
    const dp = sim.drawpoints[pn.dp] || sim.drawpoints[0];
    const yDrift = W + PILLAR + DRIFT * 0.52;
    if (active) {
      const xd = dp.x;
      const y0 = W + 0.25;
      const y1 = y0 + 6.4;
      const near = S(box(xd - 1.05, xd - 0.6, y0 + 1.4, y0 + 2.6, -BASE, -BASE + 1.2, 0.12, 3), { tone: "lo", crease: "none" }) +
        S(box(xd - 1.05, xd - 0.6, y1 - 2.0, y1 - 0.8, -BASE, -BASE + 1.2, 0.12, 3), { tone: "lo", crease: "none" });
      const far = S(box(xd + 0.6, xd + 1.05, y0 + 1.4, y0 + 2.6, -BASE, -BASE + 1.2, 0.12, 3), { tone: "lo", crease: "none" }) +
        S(box(xd + 0.6, xd + 1.05, y1 - 2.0, y1 - 0.8, -BASE, -BASE + 1.2, 0.12, 3), { tone: "lo", crease: "none" });
      const route = path(
        [
          [xd, y0 + 0.8],
          [xd, yDrift],
          [sim.orePass.x - 0.6, yDrift],
          [sim.orePass.x + 0.9, sim.orePass.y + 0.9],
        ],
        -BASE + 0.05,
      );
      return [
        Ln(route, { tone: "green", flow: true }),
        near,
        // Cucharón del scoop cargando en la estocada (resaltado).
        S(box(xd - 1.15, xd + 1.15, y0 - 0.5, y0 + 0.9, -BASE + 0.1, -BASE + 1.05, 0.1, 2, 0.4), { tone: "hi", lit: true }),
        S(box(xd - 0.95, xd + 0.95, y0 + 0.9, y0 + 3.5, -BASE + 0.55, -BASE + 1.6, 0.1, 2, 0.5), EQ),
        S(box(xd - 1.0, xd + 1.0, y0 + 3.6, y1, -BASE + 0.55, -BASE + 1.75, 0.14, 2, 0.5), EQ),
        cab(xd - 0.85, xd + 0.85, y0 + 3.2, y0 + 4.5, -BASE, -BASE + 2.35),
        far,
      ].join("");
    }
    // Scoop estacionado en la galería de extracción cerca del echadero cuando no está en fase de carguío.
    const xp = Math.max(2, L - 8.5);
    return [
      tires([xp + 1.4, xp + 4.8], yDrift - 0.95, yDrift - 0.55, -BASE, 0.55),
      S(box(xp, xp + 1.1, yDrift - 0.95, yDrift + 0.95, -BASE + 0.1, -BASE + 0.9, 0.08, 2, 0.4), { tone: "mid" }),
      S(box(xp + 1.1, xp + 6.0, yDrift - 0.85, yDrift + 0.85, -BASE + 0.5, -BASE + 1.6, 0.12, 2, 0.5), EQ),
      cab(xp + 2.8, xp + 4.1, yDrift - 0.75, yDrift + 0.75, -BASE, -BASE + 2.25),
      tires([xp + 1.4, xp + 4.8], yDrift + 0.55, yDrift + 0.95, -BASE, 0.55),
    ].join("");
  };

  if (c.ph === 0) {
    // Apertura del slot desde la chimenea de cara libre.
    out.push(perLevel(() => {
      const slotRays = [];
      for (let z = z0 + 2; z < z1 - 1; z += 3.5) slotRays.push(seg([pn.x0 + 0.6, 0.5, z], [pn.x1 - 0.3, W - 0.5, z - 1.2]));
      return simbaRig(pn.x0 + 0.4) + Ln(slotRays.join(""), { tone: "red" });
    }));
    out.push(scoopLhd(false));
  } else if (c.ph === 1) {
    // Perforación del abanico de taladros largos en el subnivel activo.
    out.push(perLevel(() => simbaRig(pn.x1)));
    out.push(scoopLhd(false));
  } else if (c.ph === 2) {
    // Voladura en retirada: abanico de detonación y caída del mineral quebrado hacia la zanja recolectora.
    out.push(perLevel(() => {
      const rays = [];
      for (let i = 0; i < 7; i++) {
        const y = 0.8 + (i * (W - 1.6)) / 6;
        rays.push(seg([pn.x1, yc, z0 + sim.hDrift], [pn.x1 + 0.9, y, z1 - 0.6]));
        if (z0 === 0) rays.push(seg([pn.x1 + 0.4, y, H * 0.45], [pn.x1 + 0.9, y, -BASE + 2.2]));
      }
      return Ln(rays.join(""), { tone: "red" });
    }));
    out.push(scoopLhd(false));
  } else if (c.ph === 3) {
    // Ventilación de la cámara abierta: ascenso y barrido de gases.
    const air = [];
    for (const y of [W * 0.25, W * 0.55, W * 0.82]) {
      air.push(seg([pn.x1 + 0.8, y, -BASE + 2.5], [pn.x1 + 0.8, y, H - 0.8]));
    }
    out.push(Ln(air.join(""), { tone: "blue", flow: true }));
    out.push(scoopLhd(false));
  } else if (c.ph === 4) {
    // Carguío en el nivel de extracción con el scoop entrando a la estocada activa.
    out.push(scoopLhd(true));
  } else if (c.ph === 5 && sim.p.backfill !== "vacio") {
    // Tubería de relleno descargando desde el nivel superior hacia el tajeo.
    out.push(Ln(seg([L * 0.5, yc, top], [L * 0.5, yc, H]), { tone: "blue" }));
    out.push(Ln(flat([L * 0.5, yc], [L * 0.2, W * 0.35], H) + flat([L * 0.5, yc], [L * 0.8, W * 0.68], H), { tone: "blue", flow: true }));
  }

  return out.join("");
}
