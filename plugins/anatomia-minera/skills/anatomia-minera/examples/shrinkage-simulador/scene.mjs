// La escena del simulador de shrinkage. No importa nada: recibe el kit como `k`, así corre en Node y en la página.
//
// A diferencia de los otros simuladores, aquí casi todo cambia de altura en cada fase (el techo sube un corte y
// la carga sube y baja), así que el tajeo no se arma con piezas que se encienden y apagan: `stopeSvg` lo dibuja
// entero en cada paso, tramo por tramo, y `driftSvg` dibuja el tren y el mineral que cae por los buzones.
// `buildScene` dibuja una sola vez lo que no cambia (roca, puente, chimenea, galería) y deja dos huecos.
//
// Orden de pintura: roca de caja (−y) y pilar del fondo (−x), puente de base, hueco del tajeo (tramos de −x a +x,
// en cada uno la carga y después el mineral por arrancar, transparente), pilar de corona transparente,
// chimenea del extremo +x, galería de transporte con rieles y buzones, y al final el hueco del tren.

export const SCENE = { U: 10, WALL: 1.2, RIB: 3, DRIFT: 3, WIDTH: 760, HEIGHT: 620 };

function sceneTools(k, sim) {
  const { U, WALL, RIB, DRIFT, WIDTH, HEIGHT } = SCENE;
  const { p } = sim;
  const L = p.L, W = p.W, SILL = 4, top = p.Hs - SILL;
  const P = k.fitProjection(
    k.boxCorners({ x: -RIB * U, y: -WALL * U, w: (L + RIB + 2) * U, d: (W + DRIFT + WALL) * U }, (-SILL - 0.4) * U, top * U),
    WIDTH, HEIGHT, { pad: 22, azimuth: 58, elevation: 30 },
  );
  const at = (x, y, z) => k.iso([x * U, y * U, z * U], P);
  const box = (x0, x1, y0, y1, z0, z1, r = 0, steps = 1, bevel = 0) =>
    k.slabOf({ x: x0 * U, y: y0 * U, w: (x1 - x0) * U, d: (y1 - y0) * U, r: r * U }, z0 * U, (z1 - z0) * U, P, steps, bevel);
  const seg = (a, b) => k.segment(a.map((v) => v * U), b.map((v) => v * U), P);
  const flat = (a, b, z) => k.lineOnTop([a[0] * U, a[1] * U], [b[0] * U, b[1] * U], z * U, P);
  const S = (paths, style) => k.solidSvg(paths, style);
  const Ln = (d, style) => k.lineSvg(d, style);
  const D = (points, style) => k.dotsSvg(points, style);
  const hash = (...n) => {
    let v = 2166136261;
    for (const m of n) v = Math.imul(v ^ Math.round(m * 1000 + 97), 16777619);
    return ((v >>> 0) % 1000) / 1000;
  };
  // Dos vetas de mineral como superficies fijas z = f(x): no se mueven cuando el techo sube, y los tramos se tocan.
  const vein = (x, j) => sim.stopeTop * (0.3 + 0.38 * j) + 1.6 * Math.sin(x * 0.13 + j * 2.1);
  return { U, WALL, RIB, DRIFT, WIDTH, HEIGHT, L, W, SILL, top, P, at, box, seg, flat, S, Ln, D, hash, vein };
}

export function buildScene(k, sim) {
  const T = sceneTools(k, sim);
  const { WALL, RIB, DRIFT, L, W, SILL, top, at, box, seg, flat, S, Ln, D, hash } = T;
  const parts = [];
  const add = (svg) => parts.push(svg);

  add(`<path class="iso-halo" d="${k.haloOf({ x: -RIB * T.U, y: -WALL * T.U, w: (L + RIB + 2) * T.U, d: (W + DRIFT + WALL) * T.U, r: 0 }, (-SILL - 0.4) * T.U, 0.1, T.P)}" style="filter:blur(6px)"/>`);
  // Caja techo (−y), pilar del fondo (−x) con su chimenea y el puente de base sobre la galería.
  add(S(box(-RIB, L + 2, -WALL, 0, -SILL - 0.4, top), { tone: "lo" }));
  add(S(box(-RIB, 0, 0, W, -SILL - 0.4, top), { tone: "lo" }));
  add(Ln(k.planOutline({ x: -RIB * 0.75 * T.U, y: 0.15 * T.U, w: 1.4 * T.U, d: Math.min(1.4, W - 0.3) * T.U, r: 0 }, top * T.U, T.P, 1), { tone: "mid", dashed: true }));
  add(S(box(0, L + 2, 0, W, -SILL, 0), { tone: "lo" }));
  const dots = [];
  for (let i = 0; i < 46; i++) dots.push(at(-RIB + 0.2 + hash(i, 1) * (L + RIB + 1.6), -WALL + 0.15 + hash(i, 2) * (WALL - 0.3), top));
  for (let i = 0; i < 30; i++) dots.push(at(0.3 + hash(i, 3) * (L + 1.4), W, -SILL + 0.3 + hash(i, 4) * (SILL - 0.6)));
  add(D(dots, { size: 0.45, tone: "lo" }));
  // Las chimeneas de buzón atraviesan el puente: su traza en el corte.
  const traces = [];
  for (const cx of sim.chutes) traces.push(seg([cx - 0.5, W, -SILL + 2.4], [cx - 0.5, W, 0]), seg([cx + 0.5, W, -SILL + 2.4], [cx + 0.5, W, 0]));
  add(Ln(traces.join(""), { tone: "mid", dashed: true }));

  add(`<g data-slot="stope"></g>`);

  // Pilar de corona bajo el nivel superior, transparente como el mineral por arrancar.
  add(S(box(0, L, 0, W, sim.stopeTop, top), { tone: "mid", crease: "none", className: "mat mat-ore ghost" }));

  // Chimenea camino del extremo +x, encribada con madera, con escalera, desde la galería hasta el nivel superior.
  const mw = { x0: L, x1: L + 1.5, y0: 0, y1: Math.min(W, 1.5) };
  add(S(box(mw.x0, mw.x1, mw.y0, mw.y1, -SILL, top, 0.05, 2, 0.3), { tone: "mid", className: "mat mat-wood" }));
  const cribs = [];
  for (let z = -SILL + 0.6; z < top - 0.2; z += 0.6) cribs.push(seg([mw.x1, mw.y0, z], [mw.x1, mw.y1, z]), seg([mw.x0, mw.y1, z], [mw.x1, mw.y1, z]));
  add(Ln(cribs.join(""), { tone: "faint" }));

  // Galería de transporte: piso, durmientes, rieles y los buzones con su compuerta.
  const zf = -SILL;
  const drift = [S(box(-RIB, L + 2, W, W + DRIFT, zf - 0.4, zf), { tone: "lo" })];
  for (let x = -RIB + 0.3; x + 0.2 < L + 2; x += 0.8) drift.push(S(box(x, x + 0.18, W + 0.45, W + DRIFT - 0.45, zf, zf + 0.1), { tone: "lo", crease: "none" }));
  for (const y of [W + 0.95, W + DRIFT - 0.95]) drift.push(S(box(-RIB, L + 2, y - 0.04, y + 0.04, zf + 0.1, zf + 0.22), { tone: "mid", crease: "none" }));
  add(drift.join(""));
  for (const cx of sim.chutes) {
    add(S(box(cx - 0.55, cx + 0.55, W, W + 0.75, zf + 2.0, zf + 2.12, 0.04), { tone: "mid", className: "mat mat-wood" }) +
      S(box(cx - 0.5, cx + 0.5, W + 0.68, W + 0.75, zf + 2.12, zf + 2.55), { tone: "mid", className: "mat mat-wood" }) +
      D([at(cx - 0.35, W + 0.75, zf + 2.4), at(cx + 0.35, W + 0.75, zf + 2.4)], { size: 0.5, tone: "lo" }));
  }
  add(`<g data-slot="drift"></g>`);
  return { P: T.P, body: parts.join("") };
}

// El tajeo en el paso `index`: carga y mineral por arrancar de cada tramo, y los equipos del tramo activo.
export function stopeSvg(k, sim, lv) {
  const T = sceneTools(k, sim);
  const { W, at, box, seg, S, Ln, D, hash, vein } = T;
  const { back, muck, st } = lv;
  const hot = (svg) => `<g data-hot>${svg}</g>`;
  const out = [];
  // Tramos vecinos con la misma carga y el mismo techo se dibujan como un solo bloque; el tramo activo va solo,
  // para que sus equipos queden pintados entre los bloques de atrás y los de adelante.
  const runs = [];
  for (const sc of sim.sections) {
    const prev = runs[runs.length - 1];
    const solo = sc.i === st.x && st.ph < 5;
    if (prev && !solo && !prev.solo && Math.abs(muck[prev.i] - muck[sc.i]) < 1e-6 && Math.abs(back[prev.i] - back[sc.i]) < 1e-6) prev.x1 = sc.x1;
    else runs.push({ i: sc.i, x0: sc.x0, x1: sc.x1, solo });
  }
  for (const sc of runs) {
    const { i, x0, x1 } = sc;
    const active = sc.solo;
    const m = muck[i], b = back[i];
    if (m > 0.02) {
      const lumps = [];
      const n = Math.round((x1 - x0) * 3);
      for (let j = 0; j < n; j++) lumps.push(at(x0 + 0.15 + hash(i, j, 1) * (x1 - x0 - 0.3), 0.15 + hash(i, j, 2) * (W - 0.3), m));
      for (let j = 0; j < n; j++) lumps.push(at(x0 + 0.15 + hash(i, j, 3) * (x1 - x0 - 0.3), W, 0.1 + hash(i, j, 4) * (m - 0.2)));
      const pile = S(box(x0, x1, 0, W, 0, m), { tone: "mid", crease: "none", className: "mat mat-muck" }) + D(lumps, { size: 0.55, tone: "hi" });
      // Resaltada cuando cambia: la pila que crece al disparar, la que baja al jalar y toda la carga en el vaciado.
      const lit = (active && (st.ph === 1 || st.ph === 4)) || st.ph === 5;
      out.push(lit ? hot(pile) : pile);
    }
    const ore = [S(box(x0, x1, 0, W, b, sim.stopeTop), { tone: "mid", crease: "none", className: "mat mat-ore ghost" })];
    const veins = [];
    const n = Math.max(1, Math.ceil((x1 - x0) / 2));
    for (const j of [0, 1]) {
      for (let q = 0; q < n; q++) {
        const xa = x0 + ((x1 - x0) * q) / n, xb = x0 + ((x1 - x0) * (q + 1)) / n;
        if (vein(xa, j) > b && vein(xb, j) > b) veins.push(seg([xa, W, vein(xa, j)], [xb, W, vein(xb, j)]));
      }
    }
    if (veins.length) ore.push(Ln(veins.join(""), { tone: "mid" }));
    out.push(ore.join(""));
    if (active) out.push(equipment(sc, m, b));
  }
  if (st.ph === 2) {
    // Ventilación: el aire entra por la chimenea del fondo y sale por la del extremo +x, barriendo el espacio de trabajo.
    const z = Math.max(...back) - 0.6;
    const path = [];
    for (const sc of sim.sections) path.push(seg([sc.x0, W * 0.5, back[sc.i] - 0.6], [sc.x1, W * 0.5, back[sc.i] - 0.6]));
    out.push(Ln(path.join("") + seg([T.L + 0.75, 0.75, z], [T.L + 0.75, 0.75, T.top]), { tone: "blue", flow: true }));
  }
  return out.join("");

  function equipment(sc, m, b) {
    const { x0, x1 } = sc;
    const parts = [];
    if (st.ph === 0) {
      // Taladros hacia arriba desde la carga: toda la malla del disparo, y una perforadora por máquina en el tajeo.
      const ang = (sim.drill.angle * Math.PI) / 180;
      const holes = [];
      for (let c = 0; c < sim.cols; c++) {
        for (let r = 0; r < sim.rows; r++) {
          const x = x0 + ((c + 0.5) * (x1 - x0)) / sim.cols;
          const y = ((r + 0.5) * W) / sim.rows;
          holes.push(seg([x, y, b], [x - Math.cos(ang) * sim.hole, y, b + Math.sin(ang) * sim.hole]));
        }
      }
      parts.push(Ln(holes.join(""), { tone: "hi", dashed: true }));
      for (let q = 0; q < sim.p.machines; q++) {
        const x = x0 + ((q + 0.5) * (x1 - x0)) / sim.p.machines;
        const y = W * 0.55;
        parts.push(S(box(x - 0.08, x + 0.08, y - 0.08, y + 0.08, m + 0.15, b - 0.05, 0.02), { tone: "hi", lit: true }));
        parts.push(S(box(x - 0.22, x + 0.22, y - 0.14, y + 0.14, m + 1.1, m + 1.5, 0.05, 2), { tone: "mid", className: "mat mat-equip" }));
        parts.push(Ln(seg([x, y, m + 1.3], [x + 0.7, y, m + 0.05]), { tone: "mid" }));
      }
    }
    if (st.ph === 1) {
      const rays = [];
      for (let j = 0; j < 7; j++) rays.push(seg([(x0 + x1) / 2, W / 2, b - 0.8], [x0 + (j / 6) * (x1 - x0), W * (0.2 + 0.1 * (j % 4)), b - 0.1]));
      parts.push(Ln(rays.join(""), { tone: "red" }));
    }
    if (st.ph === 3) {
      // Desatado: el borde del techo resaltado y la barretilla desde la carga.
      parts.push(Ln(seg([x0, W, b], [x1, W, b]) + seg([x1, 0, b], [x1, W, b]), { tone: "lit" }));
      parts.push(Ln(seg([(x0 + x1) / 2, W * 0.6, m + 0.9], [(x0 + x1) / 2 - 0.9, W * 0.5, b]), { tone: "hi" }));
    }
    return parts.join("");
  }
}

// Lo que pasa bajo el tajeo: el mineral que baja por los buzones y el tren de carros.
export function driftSvg(k, sim, lv) {
  const T = sceneTools(k, sim);
  const { W, SILL, box, seg, S, Ln, D, at, hash } = T;
  const { st } = lv;
  const zf = -SILL;
  const pulling = st.ph === 4 || st.ph === 5;
  const sc = sim.sections[st.x];
  const active = st.ph === 5 ? sim.chutes : sim.chutes.filter((cx) => cx >= sc.x0 - 0.01 && cx <= sc.x1 + 0.01);
  const near = active.length ? active : [sim.chutes.reduce((a, c) => (Math.abs(c - (sc.x0 + sc.x1) / 2) < Math.abs(a - (sc.x0 + sc.x1) / 2) ? c : a))];
  const out = [];
  if (pulling) {
    const flows = [];
    for (const cx of near) flows.push(seg([cx, W, 0], [cx, W, zf + 2.4]), seg([cx, W + 0.7, zf + 2.3], [cx, W + 1.5, zf + 1.5]));
    out.push(Ln(flows.join(""), { tone: "green", flow: true }));
  }
  // Tren: locomotora y tres carros, con el carro del medio bajo el buzón que se está jalando.
  const cx = near[0];
  const car = (x, loaded, lit) => {
    const parts = [];
    for (const y of [W + 0.95, W + T.DRIFT - 0.95]) for (const wx of [x - 0.45, x + 0.45]) parts.push(S(k.cylinder(wx * T.U, y * T.U, 0.2 * T.U, (zf + 0.22) * T.U, 0.15 * T.U, T.P, 16), { tone: "lo" }));
    parts.push(S(box(x - 0.7, x + 0.7, W + 0.75, W + T.DRIFT - 0.75, zf + 0.4, zf + 1.45, 0.06, 2, 0.5), { tone: "mid", lit }));
    if (loaded) {
      const lumps = [];
      for (let i = 0; i < 10; i++) lumps.push(at(x - 0.55 + hash(x, i, 1) * 1.1, W + 0.85 + hash(x, i, 2) * (T.DRIFT - 1.7), zf + 1.5));
      parts.push(S(box(x - 0.6, x + 0.6, W + 0.8, W + T.DRIFT - 0.8, zf + 1.3, zf + 1.5, 0.05, 2), { tone: "mid", crease: "none", className: "mat mat-muck" }) + D(lumps, { size: 0.5, tone: "hi" }));
    }
    return parts.join("");
  };
  const xs = [cx - 3.2, cx - 1.6, cx];
  xs.forEach((x, i) => out.push(car(x, pulling ? i < 2 || st.ph === 5 : false, pulling && i === 2)));
  const lx = cx + 1.8;
  out.push(S(box(lx - 0.8, lx + 0.8, W + 0.8, W + T.DRIFT - 0.8, zf + 0.25, zf + 1.3, 0.1, 2, 0.5), { tone: "mid", className: "mat mat-equip" }));
  out.push(S(box(lx + 0.1, lx + 0.75, W + 0.85, W + T.DRIFT - 0.85, zf + 1.3, zf + 1.9, 0.05, 2), { tone: "mid", className: "mat mat-equip" }));
  return out.join("");
}
