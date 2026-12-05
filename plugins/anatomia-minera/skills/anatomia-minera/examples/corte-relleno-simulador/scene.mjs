// La escena del simulador: dibuja el tajeo a partir de lo que devuelve simulate().
// No importa nada. Recibe el kit como `k`, así el mismo código corre en Node (para la primera imagen)
// y en el navegador (cada vez que cambia un parámetro o una fase).
//
// Orden de pintura: rocas de fondo, luego tajada por tajada de abajo hacia arriba, y dentro de cada tajada
// de −y a +y y de −x a +x. Las tajadas son losas de toda la planta: lo que hay en una no puede tapar a una de
// más arriba, y la de arriba siempre tapa correctamente a la de abajo. Los equipos van al final de su tajada.

export const SCENE = { U: 10, WALL: 1.5, BASE: 4, DRIFT: 3.2, ACCESS: 11, WIDTH: 760, HEIGHT: 600 };

// Qué pieza se ve en el momento c = { s, x, ph }: 0 oculta, 1 visible, 2 visible y resaltada.
export function shown(kind, s, x, c) {
  const here = s === c.s;
  const open = here && c.ph < 5;
  const floor = c.ph === 5 ? c.s + 1 : c.s;
  switch (kind) {
    case "o": return open && (x < c.x || (x === c.x && c.ph === 0)) ? (x === c.x ? 2 : 1) : 0;
    case "f": return s < c.s ? 1 : here && c.ph === 5 ? 2 : 0;
    case "P": case "M": return s < c.s || (here && c.ph === 5) ? 1 : 0;
    case "g": return s === floor ? 1 : 0;
    case "A": return here ? 1 : 0;
    case "b": return open && (x > c.x || (x === c.x && c.ph === 4)) ? (x === c.x ? 2 : 1) : 0;
    case "v": return open && (x > c.x || (x === c.x && c.ph >= 1)) ? 1 : 0;
    case "va": return open ? 1 : 0;
    case "w": return open && c.ph === 2 && x >= c.x ? 1 : 0;
    case "wa": return open && c.ph === 2 ? 1 : 0;
    case "h": return open && x === c.x && c.ph === 0 ? 2 : 0;
    case "m": return open && x === c.x && (c.ph === 1 || c.ph === 2) ? 2 : 0;
    case "n": return open && x === c.x && c.ph === 3 ? 2 : 0;
    default: return 1;
  }
}

function sceneTools(k, sim) {
  const { U, WALL, BASE, DRIFT, ACCESS, WIDTH, HEIGHT } = SCENE;
  const { p } = sim;
  const L = p.L, W = p.W, h = p.h, top = p.nz * p.h + 2;
  const acw = Math.min(W, 4.5);
  const P = k.fitProjection(
    k.boxCorners({ x: -WALL * U, y: -WALL * U, w: (L + ACCESS + WALL) * U, d: (W + DRIFT + WALL) * U }, (-BASE - 0.4) * U, top * U),
    WIDTH, HEIGHT, { pad: 22, azimuth: 38, elevation: 38 },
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
  return { U, WALL, BASE, DRIFT, ACCESS, WIDTH, HEIGHT, L, W, h, top, acw, P, at, box, seg, flat, path, S, Ln, D, hash };
}

export function buildScene(k, sim) {
  const T = sceneTools(k, sim);
  const { WALL, BASE, DRIFT, ACCESS, L, W, h, top, acw, at, box, seg, flat, path, S, Ln, D, hash } = T;
  const { p, panels, NX, orePass: op, manway: mw, rock } = sim;
  const R = op.w;

  const parts = [];
  const meta = [];
  const put = (kind, s, x, svg) => {
    if (!svg) return;
    meta.push([kind, s, x]);
    parts.push(`<g data-e="${meta.length - 1}">${svg}</g>`);
  };
  const fixed = (svg) => parts.push(svg);

  const ore = (x0, x1, z0, z1, salt, front = true) => {
    const out = [S(box(x0, x1, 0, W, z0, z1), { tone: "faint", crease: "none", className: "mat mat-ore" })];
    const veins = [];
    if (front) {
      const a = hash(salt, 1), b = hash(salt, 2);
      veins.push(seg([x0, W, z0 + (0.25 + 0.5 * a) * (z1 - z0)], [x1, W, z0 + (0.3 + 0.45 * b) * (z1 - z0)]));
    }
    const c = hash(salt, 3), d = hash(salt, 4);
    veins.push(seg([x1, 0, z0 + (0.2 + 0.5 * c) * (z1 - z0)], [x1, W, z0 + (0.3 + 0.5 * d) * (z1 - z0)]));
    return out.concat(Ln(veins.join(""), { tone: "mid" })).join("");
  };

  const fillBox = (x0, x1, y0, y1, z0, z1, salt) => {
    const grains = [];
    const n = Math.max(6, Math.round((x1 - x0) * (z1 - z0) * 1.6));
    for (let i = 0; i < n; i++) grains.push(at(x0 + 0.15 + hash(salt, i, 1) * (x1 - x0 - 0.3), y1, z0 + 0.15 + hash(salt, i, 2) * (z1 - z0 - 0.3)));
    for (let i = 0; i < n; i++) grains.push(at(x0 + 0.15 + hash(salt, i, 3) * (x1 - x0 - 0.3), y0 + 0.15 + hash(salt, i, 4) * (y1 - y0 - 0.3), z1));
    return S(box(x0, x1, y0, y1, z0, z1), { tone: "lo", crease: "none", className: "mat mat-fill" }) + D(grains, { size: 0.45, tone: "lo" });
  };

  const raise = (q, z0, z1, wood) => {
    const out = [S(box(q.x, q.x + q.w, q.y, q.y + q.d, z0, z1, 0.08, 2, 0.3), { tone: "mid", className: wood ? "mat mat-wood" : "mat mat-steel" })];
    const lines = [];
    // Anillos del revestimiento del echadero o travesaños del camino, de canto a canto en las dos caras visibles.
    for (let z = z0 + 0.6; z < z1 - 0.2; z += wood ? 0.45 : 0.9) {
      lines.push(seg([q.x + q.w, q.y, z], [q.x + q.w, q.y + q.d, z]), seg([q.x, q.y + q.d, z], [q.x + q.w, q.y + q.d, z]));
    }
    out.push(Ln(lines.join(""), { tone: wood ? "faint" : "lo" }));
    return out.join("");
  };

  // Rocas de fondo: caja techo (−y), fondo (−x) y el pilar sobre el nivel de transporte.
  fixed(`<path class="iso-halo" d="${k.haloOf({ x: -WALL * T.U, y: -WALL * T.U, w: (L + ACCESS + WALL) * T.U, d: (W + DRIFT + WALL) * T.U, r: 0 }, (-BASE - 0.4) * T.U, 0.1, T.P)}" style="filter:blur(6px)"/>`);
  fixed(S(box(-WALL, L + ACCESS, -WALL, 0, -BASE - 0.4, top), { tone: "lo" }));
  fixed(S(box(-WALL, 0, 0, W, -BASE - 0.4, top), { tone: "lo" }));
  fixed(S(box(0, L + ACCESS, 0, W, -BASE, 0), { tone: "lo" }));
  const holes = [];
  for (let i = 0; i < 40; i++) holes.push(at(-WALL + 0.2 + hash(i, 11) * (L + ACCESS + WALL - 0.4), -WALL + 0.2 + hash(i, 12) * (WALL - 0.4), top));
  for (let i = 0; i < 24; i++) holes.push(at(L + 0.3 + hash(i, 13) * (ACCESS - 0.6), W, -BASE + 0.3 + hash(i, 14) * (BASE - 0.6)));
  for (let i = 0; i < 30; i++) holes.push(at(0.3 + hash(i, 15) * (L - 0.6), W, -BASE + 0.3 + hash(i, 16) * (BASE - 0.6)));
  fixed(D(holes, { size: 0.45, tone: "lo" }));
  // El echadero baja por el pilar hasta el buzón del nivel de transporte: su traza en el corte.
  fixed(Ln(seg([op.x, W, -BASE + 2.2], [op.x, W, 0]) + seg([op.x + R, W, -BASE + 2.2], [op.x + R, W, 0]), { tone: "mid", dashed: true }));

  const bolts = (pn, z0, z1) => {
    const rows = Math.max(1, Math.floor(h / rock.bolt));
    const cols = Math.max(1, Math.round((pn.x1 - pn.x0) / rock.bolt));
    const out = [];
    if (rock.mesh) {
      const mesh = [];
      for (let z = z0 + 0.5; z < z1; z += 0.5) mesh.push(seg([pn.x0, 0.01, z], [pn.x1, 0.01, z]));
      for (let x = pn.x0 + 0.5; x < pn.x1; x += 0.5) mesh.push(seg([x, 0.01, z0], [x, 0.01, z1]));
      out.push(Ln(mesh.join(""), { tone: "faint" }));
    }
    const plates = [];
    for (let j = 0; j < cols; j++) for (let i = 0; i < rows; i++) plates.push(at(pn.x0 + ((j + 0.5) * (pn.x1 - pn.x0)) / cols, 0.02, z0 + 0.4 + ((i + 0.5) * (h - 1.4)) / rows));
    // Las placas quedan bajo la manga de ventilación, que corre pegada a la caja techo cerca del techo.
    out.push(D(plates, { size: 1.15, tone: "hi" }));
    return out.join("");
  };

  const duct = (x0, x1, z1) => S(box(x0, x1, 0.15, 0.75, z1 - 0.85, z1 - 0.25, 0.08, 2), { tone: "mid", crease: "none", className: "mat mat-duct" });
  const ductFlow = (x0, x1, z1) => Ln(seg([x1, 0.75, z1 - 0.55], [x0, 0.75, z1 - 0.55]), { tone: "blue", flow: true });

  const drillHoles = (pn, z0, z1) => {
    const n = sim.holes;
    const rows = Math.max(2, Math.round(Math.sqrt((n * h) / W)));
    const cols = Math.ceil(n / rows);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols), c = i % cols;
      pts.push(at(pn.x1, 0.35 + ((c + 0.5) * (W - 0.7)) / cols, z0 + 0.3 + ((r + 0.5) * (h - 0.6)) / rows));
    }
    return D(pts, { size: 0.8, tone: "hi" });
  };

  const muck = (pn, z0, big, salt) => {
    const x1 = big ? Math.min(pn.x1 + 1.5, L + ACCESS - 0.2) : pn.x1 - 0.6;
    const z1 = z0 + h * (big ? 0.55 : 0.28);
    const lumps = [];
    for (let i = 0; i < (big ? 40 : 18); i++) lumps.push(at(pn.x0 + 0.3 + hash(salt, i, 5) * (x1 - pn.x0 - 0.6), 0.5 + hash(salt, i, 6) * (W - 1), z1));
    for (let i = 0; i < (big ? 24 : 10); i++) lumps.push(at(pn.x0 + 0.3 + hash(salt, i, 7) * (x1 - pn.x0 - 0.6), W - 0.3, z0 + 0.15 + hash(salt, i, 8) * (z1 - z0 - 0.3)));
    return S(box(pn.x0 + 0.05, x1, 0.3, W - 0.3, z0, z1, 0.6, 4, 0.5), { tone: "mid", crease: "none", className: "mat mat-ore" }) + D(lumps, { size: 0.6, tone: "hi" });
  };

  const grizzly = (z) => {
    const bars = [];
    for (let i = 1; i < 5; i++) bars.push(flat([op.x + (i * R) / 5, op.y], [op.x + (i * R) / 5, op.y + R], z));
    bars.push(flat([op.x, op.y + R / 2], [op.x + R, op.y + R / 2], z));
    return Ln(k.planOutline({ x: op.x * T.U, y: op.y * T.U, w: R * T.U, d: R * T.U, r: 0 }, z * T.U, T.P, 1), { tone: "hi" }) + Ln(bars.join(""), { tone: "mid" });
  };

  for (let s = 0; s <= p.nz; s++) {
    const z0 = s * h, z1 = (s + 1) * h, last = s === p.nz;
    put("g", s, -1, grizzly(z0));
    if (last) break;
    for (const pn of panels) put("b", s, pn.i, bolts(pn, z0, z1));
    for (const pn of panels) put("v", s, pn.i, duct(pn.x0, pn.x1, z1));
    put("va", s, -1, duct(L, L + ACCESS, z1));
    for (const pn of panels) put("w", s, pn.i, ductFlow(pn.x0, pn.x1, z1));
    put("wa", s, -1, ductFlow(L, L + ACCESS, z1));
    put("M", s, -1, raise(mw, z0, z1, true));
    for (const pn of panels) {
      const salt = s * 97 + pn.i * 7;
      put("o", s, pn.i, ore(pn.x0, pn.x1, z0, z1, salt));
      let fill;
      if (pn.i === 0) fill = fillBox(0, mw.w, mw.d, W, z0, z1, salt) + fillBox(mw.w, pn.x1, 0, W, z0, z1, salt + 1);
      else if (pn.i === NX - 1) fill = fillBox(pn.x0, op.x, 0, W, z0, z1, salt) + fillBox(op.x, L, 0, op.y, z0, z1, salt + 1);
      else fill = fillBox(pn.x0, pn.x1, 0, W, z0, z1, salt);
      put("f", s, pn.i, fill);
      put("h", s, pn.i, drillHoles(pn, z0, z1));
      put("m", s, pn.i, muck(pn, z0, true, salt));
      put("n", s, pn.i, muck(pn, z0, false, salt));
    }
    put("P", s, -1, raise(op, z0, z1, false));
    if (s > 0) {
      const lines = Ln(seg([L + ACCESS, acw, z0], [L + ACCESS, acw, 0]) + flat([L + ACCESS, 0.2], [L + ACCESS, acw - 0.2], z0), { tone: "faint" });
      put("A", s, -1, S(box(L, L + ACCESS, 0, acw, 0, z0), { tone: "lo" }) + lines);
    }
    fixed(`<g data-slot="${s}"></g>`);
  }

  // El mineral que falta arrancar y el puente se dibujan transparentes encima de todo, para ver la tajada activa.
  fixed(`<g data-slot="ghost"></g>`);

  // Nivel de transporte: piso, durmientes, rieles, buzón al pie del echadero y un carro.
  const zf = -BASE;
  const drift = [S(box(-WALL, L + ACCESS, W, W + DRIFT, zf - 0.4, zf), { tone: "lo" })];
  for (let x = -WALL + 0.4; x + 0.25 < L + ACCESS; x += 0.9) drift.push(S(box(x, x + 0.22, W + 0.5, W + DRIFT - 0.5, zf, zf + 0.12), { tone: "lo", crease: "none" }));
  for (const y of [W + 0.95, W + DRIFT - 0.95]) drift.push(S(box(-WALL, L + ACCESS, y - 0.05, y + 0.05, zf + 0.12, zf + 0.26), { tone: "mid", crease: "none" }));
  fixed(drift.join(""));
  const cx = op.x + R / 2;
  fixed(S(box(cx - 0.55, cx + 0.55, W, W + 0.7, zf + 2.0, zf + 2.15, 0.05), { tone: "mid" }) + S(box(cx - 0.5, cx + 0.5, W + 0.62, W + 0.7, zf + 2.15, zf + 2.6), { tone: "hi", lit: true }));
  const car = [];
  for (const y of [W + 0.95, W + DRIFT - 0.95]) for (const x of [cx - 0.55, cx + 0.55]) car.push(S(k.cylinder(x * T.U, y * T.U, 0.22 * T.U, (zf + 0.26) * T.U, 0.18 * T.U, T.P, 18), { tone: "lo" }));
  car.push(S(box(cx - 0.85, cx + 0.85, W + 0.75, W + DRIFT - 0.75, zf + 0.45, zf + 1.75, 0.08, 2, 0.6), { tone: "mid" }));
  car.push(Ln(path([[cx - 0.75, W + 0.85], [cx + 0.75, W + 0.85], [cx + 0.75, W + DRIFT - 0.85], [cx - 0.75, W + DRIFT - 0.85]], zf + 1.75), { tone: "lo" }));
  fixed(car.join(""));

  const body = `<defs data-slot="defs">${jumboDefs(k, sim)}${scoopDefs(k, sim)}</defs>` + parts.join("");
  return { P: T.P, meta, body };
}

// Mineral por arrancar sobre la tajada activa y puente superior, como un volumen transparente con
// las juntas de las tajadas que vienen marcadas en sus caras visibles.
export function ghostSvg(k, sim, c) {
  const T = sceneTools(k, sim);
  const { L, W, h, top, box, seg, flat, S, Ln, D, at, hash } = T;
  const z0 = (c.s + 1) * h;
  const roof = sim.p.nz * h;
  const out = [S(box(0, L, 0, W, z0, top), { tone: "mid", crease: "none", className: "mat mat-ore ghost" })];
  const joints = [];
  for (let z = z0 + h; z <= roof + 0.01; z += h) joints.push(seg([0, W, z], [L, W, z]), seg([L, 0, z], [L, W, z]));
  out.push(Ln(joints.join(""), { tone: "lo", dashed: true }));
  const veins = [];
  for (let z = z0; z < roof - 0.01; z += h) {
    const a = hash(z, 1), b = hash(z, 2);
    veins.push(seg([0, W, z + (0.3 + 0.4 * a) * h], [L, W, z + (0.3 + 0.4 * b) * h]));
  }
  out.push(Ln(veins.join(""), { tone: "faint" }));
  const grains = [];
  for (let i = 0; i < 36; i++) grains.push(at(0.4 + hash(i, 21) * (L - 0.8), 0.4 + hash(i, 22) * (W - 0.8), top));
  out.push(D(grains, { size: 0.5, tone: "mid" }));
  return out.join("");
}

// La malla del jumbo en el origen, mirando hacia −x, escalada para que quepa en la altura de la tajada.
// Va dentro de <defs> y la usa equipSvg; se vuelve a dibujar cuando cambian los parámetros (cambia la cámara).
export function jumboDefs(k, sim) {
  const T = sceneTools(k, sim);
  const scale = Math.min(1, (sim.p.h - 0.15) / k.JUMBO.medidas.alto);
  const body = k.meshSvg(k.JUMBO, { P: T.P, U: T.U, at: [0, 0, 0], heading: "-x" }, {
    paint: { pintura: "mat mat-equip", negro: "mat mat-dark", azul: "mat mat-blue", acero: "" },
    twoSided: true,
    scale,
  });
  return `<g id="jumbo-malla">${body}</g>`;
}

// El scoop es la malla de modelos/scoop.json (tipo R1700, 11,3 m), escalada al largo que corresponde al tamaño
// del cucharón elegido (7,5 m + 0,35 m por yd³: 8,9 m con 4,1 yd³).
export function scoopDefs(k, sim) {
  const T = sceneTools(k, sim);
  const length = 7.5 + 0.35 * Number(sim.p.scoop);
  const scale = Math.min(length / k.SCOOP.medidas.largo, (sim.p.h - 0.15) / k.SCOOP.medidas.alto);
  const body = k.meshSvg(k.SCOOP, { P: T.P, U: T.U, at: [0, 0, 0], heading: "-x" }, {
    paint: { pintura: "mat mat-equip", negro: "mat mat-dark", vidrio: "mat mat-blue", acero: "" },
    scale,
  });
  return `<g id="scoop-malla">${body}</g>`;
}

// Equipos y extras de la fase en curso, que se dibujan en el hueco de la tajada activa.
export function equipSvg(k, sim, c) {
  const T = sceneTools(k, sim);
  const { L, W, h, top, acw, box, seg, flat, path, S, Ln } = T;
  const pn = sim.panels[c.x];
  const z0 = c.s * h, z1 = z0 + h;
  const yc = Math.min(W, acw) / 2;
  const out = [];

  // Equipos de kit/equipos.mjs (k.EQ), mirando hacia −x, el frente de la tajada.
  // Con heading −x la coordenada local f crece hacia −x y l hacia −y: f = x_origen − x, l = yc − y.
  const place = (x) => ({ P: T.P, U: T.U, at: [x, yc, z0], heading: "-x" });
  // El jumbo es la malla de modelos/jumbo.json, dibujada una vez en <defs> (jumboDefs) y colocada con <use>:
  // en isométrico mover la máquina es solo correr el dibujo. Perforando, la punta de la viga toca el frente;
  // empernando, la viga queda bajo el techo recién disparado (la malla es una sola pieza y no se dobla).
  const jumbo = (bolting) => {
    const x = bolting ? pn.x0 + 0.3 : pn.x1 + 0.05;
    const o = k.iso([0, 0, 0], T.P), p = k.iso([x * T.U, yc * T.U, z0 * T.U], T.P);
    return `<use href="#jumbo-malla" transform="translate(${(p[0] - o[0]).toFixed(1)} ${(p[1] - o[1]).toFixed(1)})"/>`;
  };
  const scoop = () => {
    const route = path([[pn.x1 + 2, yc], [sim.orePass.x - 0.6, yc], [sim.orePass.x + 0.8, sim.orePass.y + 0.8]], z0 + 0.02);
    // La cuchilla del cucharón entra en la pila, que termina 0,6 m antes del frente.
    const o = k.iso([0, 0, 0], T.P), p = k.iso([(pn.x1 - 0.7) * T.U, yc * T.U, z0 * T.U], T.P);
    return Ln(route, { tone: "green", flow: true }) + `<use href="#scoop-malla" transform="translate(${(p[0] - o[0]).toFixed(1)} ${(p[1] - o[1]).toFixed(1)})"/>`;
  };

  if (c.ph === 0) out.push(jumbo(false));
  if (c.ph === 1) {
    // Voladura: la secuencia de salida dibujada como líneas de detonación sobre la pila.
    const rays = [];
    for (let i = 0; i < 6; i++) rays.push(seg([pn.x1 + 0.2, W * (0.2 + 0.12 * i), z0 + h * 0.6], [pn.x1 + 1.4 + 0.25 * (i % 3), W * (0.15 + 0.13 * i), z0 + h * (0.75 + 0.05 * (i % 2))]));
    out.push(Ln(rays.join(""), { tone: "red" }));
  }
  if (c.ph === 3) out.push(scoop());
  if (c.ph === 4) out.push(jumbo(true));
  if (c.ph === 5) {
    // Relleno: tubería que baja por el camino, pulpa que corre sobre la tajada y tabique en el acceso.
    out.push(Ln(seg([0.8, 0.8, top], [0.8, 0.8, z1]), { tone: "blue" }));
    out.push(Ln(flat([1.2, 1.2], [L * 0.55, W * 0.6], z1) + flat([L * 0.55, W * 0.6], [L - 2.5, W * 0.4], z1), { tone: "blue", flow: true }));
    out.push(S(box(L, L + 0.3, 0, Math.min(W, acw), z0, z1, 0.02, 1, 0.3), { tone: "mid", className: "mat mat-wood" }));
  }
  return out.join("");
}
