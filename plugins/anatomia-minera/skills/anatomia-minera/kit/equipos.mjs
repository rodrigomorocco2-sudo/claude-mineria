// Biblioteca de equipos mineros para las figuras isométricas: scoop (LHD), jumbo de frentes y empernador,
// jumbo de taladros largos (Simba), perforadora stoper o jackleg, locomotora y carro minero.
//
// Cada equipo se arma en coordenadas locales en metros: f hacia adelante (hacia donde mira el cucharón o la
// pluma), l hacia la izquierda y z hacia arriba, con el origen en el suelo, en el eje del equipo y en su
// extremo delantero (sin contar pluma ni cucharón cuando se indica). `place` lo ubica en la figura:
//   { P, U, at: [x, y, z] en metros, heading: ángulo en radianes (0 = mira hacia +x, π = hacia −x) }
// Las piezas son perfiles laterales convexos extruidos a lo ancho (prismOf), bloques, cilindros en cualquier eje
// (llantas, cilindros hidráulicos, carretes) y líneas; se ordenan por la profundidad de su centro.
// Devuelven una cadena SVG. Las clases `mat mat-equip` (pintura del equipo) y `mat mat-muck` (carga) las
// define la página; sin ellas los equipos quedan en los grises del kit.
import { iso, solidSvg, lineSvg, dotsSvg } from "./iso-kit.mjs";
import * as G from "./lathe.mjs";

export const HEADING = { "+x": 0, "+y": Math.PI / 2, "-x": Math.PI, "-y": -Math.PI / 2 };

function rig(place) {
  const { P, U } = place;
  const h = typeof place.heading === "string" ? HEADING[place.heading] : place.heading || 0;
  const fw = [Math.cos(h), Math.sin(h), 0];
  const lf = [-Math.sin(h), Math.cos(h), 0];
  const up = [0, 0, 1];
  const [ox, oy, oz] = place.at;
  const world = ([f, l, z]) => [(ox + fw[0] * f + lf[0] * l) * U, (oy + fw[1] * f + lf[1] * l) * U, (oz + z) * U];
  const dir = ([f, l, z]) => G.unit3([fw[0] * f + lf[0] * l, fw[1] * f + lf[1] * l, z]);
  const V = G.viewOf(P);
  const parts = [];
  const push = (centre, svg, bias = 0) => parts.push({ key: G.dot3(world(centre), V) + bias * U, svg });
  const paint = (style = {}) => ({
    tone: style.tone || "mid",
    crease: style.crease || "faint",
    lit: Boolean(style.lit),
    className: style.paint === false ? undefined : style.className || "mat mat-equip",
  });

  // Perfil lateral convexo [[f, z], ...] extruido entre l0 y l1.
  const profile = (poly, l0, l1, style = {}, bias = 0) => {
    const F = G.frameOf(world([0, l0, 0]), lf, fw, up);
    const paths = G.prismOf(F, poly.map(([f, z]) => [f * U, z * U]), 0, (l1 - l0) * U, P);
    const cf = poly.reduce((a, p) => a + p[0], 0) / poly.length, cz = poly.reduce((a, p) => a + p[1], 0) / poly.length;
    push([cf, (l0 + l1) / 2, cz], solidSvg(paths, paint(style)), bias);
  };
  const block = (f0, f1, l0, l1, z0, z1, style, bias) => profile([[f0, z0], [f1, z0], [f1, z1], [f0, z1]], l0, l1, style, bias);
  // Prisma de sección rectangular (ancho × alto) a lo largo de una dirección cualquiera: vigas, pluma, viga de avance.
  const beam = (from, along, length, w, t, style = {}, bias = 0) => {
    const a = dir(along);
    const c = G.cross3([0, 0, 1], a);
    const side = G.len3(c) < 1e-6 ? lf : G.unit3(c);
    const vert = G.cross3(a, side);
    const F = G.frameOf(world(from), a, side, vert);
    const paths = G.prismOf(F, [[-w / 2 * U, -t / 2 * U], [w / 2 * U, -t / 2 * U], [w / 2 * U, t / 2 * U], [-w / 2 * U, t / 2 * U]], 0, length * U, P);
    const d = G.unit3(along.map((v) => v));
    push([from[0] + d[0] * length / 2, from[1] + d[1] * length / 2, from[2] + d[2] * length / 2], solidSvg(paths, paint(style)), bias);
  };
  // Cilindro entre dos puntos locales: vástagos, cilindros hidráulicos, patas, tubos de escape.
  const rod = (p0, p1, r, style = {}, bias = 0) => {
    const a = G.sub3(world(p1), world(p0));
    const len = G.len3(a);
    const F = G.frameAlong(world(p0), a);
    push(p0.map((v, i) => (v + p1[i]) / 2), solidSvg(G.disc(0, len, r * U, F, P), paint({ paint: false, ...style })), bias);
  };
  // Rueda con eje lateral: llanta, aro y pernos del cubo en la cara que mira hacia afuera.
  const wheel = (f, l, r, width, z = r, style = {}) => {
    const outward = l >= 0 ? 1 : -1;
    const F = G.frameAlong(world([f, l, z]), G.mul3(lf, outward));
    const tread = lineSvg(G.ribsOf(F, -width / 2 * U, width / 2 * U, r * U, 14, P, { least: 0.25 }), { tone: "faint" });
    const tire = solidSvg(G.disc(-width / 2 * U, width / 2 * U, r * U, F, P), { tone: "mid", crease: "none", inner: tread });
    const rim = solidSvg(G.disc(width / 2 * U - 0.5, width / 2 * U + 0.4, r * 0.58 * U, F, P), paint(style));
    const studs = dotsSvg(G.dotsOf(F, width / 2 * U + 0.4, r * 0.32 * U, 6, P, { least: 0.15 }), { size: 0.45, tone: "lo" });
    push([f, l, z], tire + rim + studs);
  };
  const line = (points, style = {}, bias = 0) => {
    const d = points.map((p, i) => `${i ? "L" : "M"}${iso(world(p), P).map((v) => v.toFixed(1)).join(" ")}`).join("");
    const mid = points[Math.floor(points.length / 2)];
    push(mid, lineSvg(d, { tone: style.tone || "lo", dashed: style.dashed, flow: style.flow }), bias);
  };
  const dots = (points, style = {}, bias = 0) => {
    const mid = points[Math.floor(points.length / 2)];
    push(mid, dotsSvg(points.map((p) => iso(world(p), P)), { size: style.size || 0.5, tone: style.tone || "lo" }), bias);
  };
  // Techo de protección (FOPS): cuatro postes y una plancha.
  const canopy = (f0, f1, l0, l1, zBase, zTop, style = {}) => {
    for (const f of [f0 + 0.06, f1 - 0.06]) for (const l of [l0 + 0.06, l1 - 0.06]) rod([f, l, zBase], [f, l, zTop], 0.045, { tone: "mid" });
    block(f0, f1, l0, l1, zTop, zTop + 0.09, style, 0.05);
  };
  const svg = () => parts.sort((a, b) => a.key - b.key).map((p) => p.svg).join("");
  return { world, dir, profile, block, beam, rod, wheel, line, dots, canopy, svg, U };
}

// Scoop (cargador de bajo perfil) articulado. `size` en yd³ fija el largo y el ancho. `bucket`: "low" (cargando,
// al ras del piso) o "high" (cucharón levantado para descargar). La parte delantera del cucharón está en f = 0.
export function scoop(place, { size = 4.1, bucket = "low", lit = false, load = false } = {}) {
  const R = rig(place);
  const W = 1.5 + 0.17 * size, L = 7.5 + 0.35 * size, half = W / 2;
  const tr = 0.62 + 0.04 * size, tw = 0.42 + 0.03 * size;
  const up = bucket === "high" ? 1.2 : 0;
  const fA = -2.25, fR = -L + 1.9;
  // Cucharón: piso plano con la cuchilla adelante, plancha trasera inclinada y boca abierta arriba.
  R.profile([[0, 0.06 + up], [-0.2, 0 + up], [-1.35, 0.02 + up], [-1.6, 0.4 + up], [-1.5, 1.05 + up], [-1.05, 1.12 + up], [-0.05, 0.3 + up]], -half, half, { lit, tone: lit ? "hi" : "mid" });
  if (load) R.dots(Array.from({ length: 14 }, (_, i) => [-0.25 - (i % 7) * 0.17, -half + 0.25 + (i % 5) * (W - 0.5) / 4, 0.95 + up]), { size: 0.55, tone: "hi" }, 0.3);
  // Brazos de levante a ambos lados y el cilindro de volteo al centro.
  // Los brazos van por dentro de las llantas delanteras, del pasador del cucharón al bastidor delantero.
  const arm = half - tw - 0.12;
  for (const l of [arm - 0.16, -arm]) R.profile([[-1.25, 0.55 + up], [-1.0, 0.78 + up], [-3.05, 1.45], [-3.3, 1.2]], l, l + 0.16, {}, 0.1);
  R.rod([-3.3, 0, 1.05], [-1.45, 0, 0.95 + up * 0.9], 0.09, { tone: "mid" });
  // Bastidor delantero, articulación y bastidor trasero con el capó del motor.
  R.block(-3.7, -1.55, -0.7, 0.7, 0.45, 1.2);
  R.rod([-3.95, 0, 0.5], [-3.95, 0, 1.25], 0.16, { tone: "mid" });
  R.profile([[-4.1, 0.45], [-4.1, 1.5], [-L + 0.75, 1.72], [-L, 1.45], [-L, 0.5], [-L + 0.4, 0.45]], -half + 0.08, half - 0.08);
  const grille = [];
  for (let z = 0.75; z < 1.4; z += 0.16) grille.push([[-L + 0.01, -half + 0.35, z], [-L + 0.01, half - 0.35, z]]);
  grille.forEach((pts) => R.line(pts, { tone: "lo" }, 0.2));
  R.rod([-L + 1.6, half - 0.35, 1.7], [-L + 1.6, half - 0.35, 2.1], 0.06, { tone: "lo" });
  // Puesto del operador de costado, bajo el techo de protección.
  R.block(-5.0, -3.95, 0.15, half, 1.2, 1.55, { tone: "mid" });
  R.canopy(-5.1, -3.85, 0.1, half + 0.02, 1.55, 2.08);
  R.wheel(fA, half - tw / 2, tr, tw);
  R.wheel(fA, -half + tw / 2, tr, tw);
  R.wheel(fR, half - tw / 2, tr, tw);
  R.wheel(fR, -half + tw / 2, tr, tw);
  return R.svg();
}

// Jumbo electrohidráulico de un brazo. mode "drill": la viga de avance horizontal hacia adelante, con su punta en
// `tip` (local, por defecto 0,4 m delante del bastidor a media altura); mode "bolt": la viga apunta hacia arriba
// para colocar un perno en `tip`. El bastidor delantero termina en f = 0.
export function jumbo(place, { mode = "drill", tip = null, feed = 3.7, lit = true, height = 3.5 } = {}) {
  const R = rig(place);
  const half = 0.68;
  const zTop = Math.min(2.2, height - 0.2);
  // Patas estabilizadoras delanteras y traseras apoyadas en el piso.
  for (const l of [half + 0.05, -half - 0.05]) {
    R.rod([-0.25, l, 0.05], [-0.25, l, 0.7], 0.07, { tone: "mid" });
    R.block(-0.4, -0.1, l - 0.15, l + 0.15, 0, 0.06, { tone: "lo", paint: false });
    R.rod([-6.3, l, 0.05], [-6.3, l, 0.7], 0.07, { tone: "mid" });
  }
  R.block(-2.7, 0, -half, half, 0.42, 1.15);
  R.block(-0.35, 0, -0.35, 0.35, 1.15, 1.45, { tone: "mid" });
  R.rod([-2.95, 0, 0.45], [-2.95, 0, 1.2], 0.15, { tone: "mid" });
  R.profile([[-3.15, 0.42], [-3.15, 1.3], [-6.3, 1.42], [-6.6, 1.15], [-6.6, 0.45]], -half, half);
  // Carrete del cable eléctrico sobre la parte trasera.
  R.block(-5.75, -5.25, -0.5, 0.5, 1.42, 1.5, { tone: "mid" });
  R.rod([-5.5, -0.48, 1.95], [-5.5, 0.48, 1.95], 0.5, { tone: "mid" });
  R.rod([-5.5, -0.52, 1.95], [-5.5, -0.44, 1.95], 0.58, { className: "mat mat-equip" });
  R.rod([-5.5, 0.44, 1.95], [-5.5, 0.52, 1.95], 0.58, { className: "mat mat-equip" });
  R.canopy(-4.5, -3.05, -half - 0.05, half + 0.05, 1.3, zTop);
  R.block(-4.2, -3.5, -0.4, 0.3, 1.3, 1.65, { tone: "mid" });
  R.wheel(-1.35, half - 0.2, 0.55, 0.4);
  R.wheel(-1.35, -half + 0.2, 0.55, 0.4);
  R.wheel(-5.1, half - 0.2, 0.55, 0.4);
  R.wheel(-5.1, -half + 0.2, 0.55, 0.4);
  // Pluma (unos 4 m, como un Boomer de un brazo) y viga de avance con la perforadora; el barreno sale de la punta.
  // En modo "drill" la punta por defecto queda a pluma + viga delante del bastidor; en "bolt", sobre la pluma.
  const t = tip || (mode === "bolt" ? [2.4, 0.4, height - 0.15] : [3.2 + feed + 0.6, 0, Math.min(1.6, height * 0.5)]);
  const along = mode === "bolt" ? [0, 0, 1] : [1, 0, 0];
  const len = mode === "bolt" ? Math.max(1.2, t[2] - 1.0) : feed + 0.6;
  const start = mode === "bolt" ? [t[0], t[1], t[2] - len] : [t[0] - len, t[1], t[2]];
  const pivot = [-0.15, 0, 1.3];
  const mount = mode === "bolt" ? [start[0] - 0.2, start[1], start[2] + len * 0.25] : [start[0] + len * 0.3, start[1], start[2] - 0.2];
  const boom = G.sub3(mount, pivot);
  R.beam(pivot, boom, G.len3(boom), 0.3, 0.3, {}, 0.1);
  const cyl = [pivot[0] + boom[0] * 0.55, pivot[1] + 0.25, pivot[2] + boom[2] * 0.55 - 0.25];
  R.rod([pivot[0] - 0.05, 0.25, pivot[2] - 0.3], cyl, 0.07, { tone: "mid" }, 0.15);
  R.line([[-1.5, 0.45, 1.2], [pivot[0] + boom[0] * 0.5, 0.35, pivot[2] + boom[2] * 0.5 + 0.2], [mount[0], 0.2, mount[2] + 0.25]], { tone: "lo" }, 0.2);
  R.beam(start, along, len, 0.2, 0.16, { tone: "hi", lit, className: "mat mat-steel" }, 0.2);
  const drill = mode === "bolt" ? [start[0], start[1], start[2] + 0.15] : [start[0] + 0.15, start[1], start[2]];
  R.beam(drill, along, 0.65, 0.3, 0.3, { lit }, 0.25);
  R.line([start, t], { tone: "hi" }, 0.3);
  return R.svg();
}

// Jumbo de taladros largos, con las medidas de una Atlas Copco Simba M4 C-ITH: 9,84 m de largo, 2,35 m de ancho,
// 3,0 m de alto y el pivote del mástil a 1,825 m. El origen está en el eje del pivote (f = 0), en el piso.
// Atrás el carrete del cable y el motor, la cabina cerrada sobre el bastidor trasero, la articulación, el bastidor
// delantero y un brazo bajo que lleva el mástil, con una gata de apoyo debajo. El mástil gira alrededor del pivote
// en el plano del abanico (`angle`, en grados: 0 vertical, positivo hacia la izquierda de la máquina) y se inclina
// hacia adelante o atrás (`dump`, ±30°). `height` limita la altura disponible en la galería.
export function simba(place, { angle = 0, dump = 0, lit = true, height = 3.6 } = {}) {
  const R = rig(place);
  const half = 1.175, body = 0.95, tr = 0.62, tw = 0.45;
  const pz = 1.825;
  // Carrete del cable, capó del motor y contrapeso.
  R.rod([-9.0, -0.85, 1.3], [-9.0, 0.85, 1.3], 0.72, { tone: "mid" });
  R.rod([-9.0, -0.92, 1.3], [-9.0, -0.85, 1.3], 0.8, { className: "mat mat-equip" });
  R.rod([-9.0, 0.85, 1.3], [-9.0, 0.92, 1.3], 0.8, { className: "mat mat-equip" });
  R.profile([[-8.3, 0.5], [-8.3, 1.7], [-6.0, 1.9], [-5.6, 1.75], [-5.6, 0.5]], -body, body);
  for (let f = -8.0; f < -6.2; f += 0.22) R.line([[f, body + 0.01, 0.9], [f, body + 0.01, 1.55]], { tone: "lo" }, 0.2);
  // Cabina cerrada con sus ventanas.
  const zc = Math.min(3.0, height - 0.15);
  R.block(-5.75, -4.3, -body, 0.35, 1.5, zc, { tone: "mid" });
  R.line([[-4.29, -body + 0.15, 2.0], [-4.29, 0.2, 2.0], [-4.29, 0.2, zc - 0.15], [-4.29, -body + 0.15, zc - 0.15], [-4.29, -body + 0.15, 2.0]], { tone: "hi" }, 0.3);
  R.line([[-5.6, 0.36, 2.0], [-4.45, 0.36, 2.0], [-4.45, 0.36, zc - 0.15], [-5.6, 0.36, zc - 0.15], [-5.6, 0.36, 2.0]], { tone: "hi" }, 0.3);
  // Articulación y bastidor delantero.
  R.rod([-4.25, 0, 0.55], [-4.25, 0, 1.3], 0.18, { tone: "mid" });
  R.profile([[-4.1, 0.5], [-4.1, 1.35], [-2.5, 1.35], [-2.3, 1.1], [-2.3, 0.5]], -body, body);
  R.wheel(-3.1, half - tw / 2, tr, tw);
  R.wheel(-3.1, -half + tw / 2, tr, tw);
  R.wheel(-6.8, half - tw / 2, tr, tw);
  R.wheel(-6.8, -half + tw / 2, tr, tw);
  // Brazo bajo que baja del bastidor delantero y lleva el mástil, y la gata de apoyo bajo el pivote.
  R.beam([-2.4, 0, 0.85], [1.6, 0, -0.42], 1.66, 0.42, 0.3, {}, 0.05);
  R.beam([-0.8, 0, 0.42], [1, 0, 0], 0.95, 0.42, 0.3, {}, 0.05);
  R.beam([-0.25, 0, 0.42], [0, 0, 1], pz - 0.6, 0.3, 0.3, {}, 0.05);
  R.rod([0.1, 0, 0.05], [0.1, 0, 0.42], 0.08, { tone: "mid" });
  R.block(-0.1, 0.3, -0.2, 0.2, 0, 0.05, { paint: false, tone: "lo" });
  // Unidad de giro en el pivote (eje a lo largo de la máquina) y el mástil, girado `angle` e inclinado `dump`.
  R.rod([-0.25, 0, pz], [0.15, 0, pz], 0.32, { className: "mat mat-equip" }, 0.1);
  const a = (angle * Math.PI) / 180, d = (dump * Math.PI) / 180;
  const along = G.unit3([Math.sin(d), Math.sin(a) * Math.cos(d), Math.cos(a) * Math.cos(d)]);
  const reach = Math.max(0.6, Math.min(1.2, (height - 0.25 - pz) / Math.max(0.2, along[2])));
  const below = Math.min(1.2, pz - 0.35);
  const base = [0.3 - along[0] * below, -along[1] * below, pz - along[2] * below];
  const mast = below + reach;
  // Torre del mástil (atrás, pintada) y viga de avance de acero adelante, con el carro de la perforadora.
  R.beam([base[0] - 0.1, base[1], base[2]], along, mast, 0.42, 0.34, {}, 0.15);
  R.beam([base[0] + 0.2, base[1], base[2]], along, mast, 0.22, 0.24, { lit, tone: lit ? "hi" : "mid", className: "mat mat-steel" }, 0.2);
  const carriage = mast * 0.35;
  R.beam([base[0] + 0.3 + along[0] * carriage, base[1] + along[1] * carriage, base[2] + along[2] * carriage], along, 0.55, 0.36, 0.38, { lit }, 0.25);
  const top = [base[0] + 0.12 + along[0] * mast, base[1] + along[1] * mast, base[2] + along[2] * mast];
  R.line([[top[0] - along[0] * mast * 0.6, top[1] - along[1] * mast * 0.6, top[2] - along[2] * mast * 0.6], top], { tone: "hi" }, 0.3);
  // Mangueras del mástil al bastidor.
  R.line([[-2.3, 0.5, 1.2], [-1.2, 0.6, 1.5], [-0.2, 0.3, pz - 0.2]], { tone: "lo" }, -0.05);
  return R.svg();
}

// Perforadora neumática manual. "stoper": perfora hacia arriba con su pata integrada; "jackleg": pata de empuje
// apoyada en el piso y la máquina inclinada. `angle` en grados sobre la horizontal, `reach` hasta el techo.
export function rockDrill(place, { kind = "stoper", angle = 75, reach = 2, lit = true } = {}) {
  const R = rig(place);
  const a = (angle * Math.PI) / 180;
  const along = [Math.cos(a), 0, Math.sin(a)];
  const body = kind === "stoper" ? [0, 0, 0.55] : [-0.35, 0, 0.95];
  // Pata de empuje.
  if (kind === "stoper") R.rod([0, 0, 0.02], body, 0.05, { tone: "mid" });
  else R.rod([-0.95, 0, 0.02], [body[0] + 0.1, 0, body[2] - 0.05], 0.05, { tone: "mid" });
  R.beam(body, along, 0.62, 0.18, 0.2, { lit }, 0.1);
  R.rod([body[0] + along[0] * 0.2, 0.12, body[2] + along[2] * 0.2], [body[0] + along[0] * 0.2, 0.3, body[2] + along[2] * 0.2 - 0.05], 0.03, { tone: "lo" }, 0.12);
  const from = [body[0] + along[0] * 0.62, 0, body[2] + along[2] * 0.62];
  const to = [from[0] + along[0] * reach, 0, from[2] + along[2] * reach];
  R.line([from, to], { tone: "hi" }, 0.2);
  // Manguera de aire que baja a la carga.
  R.line([[body[0], 0, body[2]], [body[0] - 0.4, 0.3, body[2] - 0.3], [body[0] - 0.9, 0.45, 0.05]], { tone: "lo" }, -0.1);
  return R.svg();
}

// Carro minero de volteo lateral (tipo U) sobre rieles de trocha 0,6 m. La caja mide 1,7 × 1,1 m.
export function mineCar(place, { load = false, lit = false } = {}) {
  const R = rig(place);
  for (const f of [-0.45, 0.45]) for (const l of [-0.42, 0.42]) R.wheel(f, l, 0.2, 0.1, 0.2, { tone: "mid" });
  R.block(-0.75, 0.75, -0.38, 0.38, 0.22, 0.38, { tone: "lo", paint: false });
  R.profile([[-0.8, 0.38], [0.8, 0.38], [0.88, 1.32], [-0.88, 1.32]], -0.55, 0.55, { lit, paint: false, tone: lit ? "hi" : "mid" });
  if (load) {
    R.profile([[-0.82, 1.3], [0.82, 1.3], [0.5, 1.5], [-0.5, 1.5]], -0.5, 0.5, { className: "mat mat-muck", crease: "none" }, 0.1);
    R.dots(Array.from({ length: 10 }, (_, i) => [-0.6 + (i % 5) * 0.3, -0.3 + Math.floor(i / 5) * 0.6, 1.5]), { size: 0.5, tone: "hi" }, 0.2);
  }
  R.rod([0.75, 0, 0.3], [1.0, 0, 0.3], 0.05, { tone: "lo" });
  return R.svg();
}

// Locomotora a baterías de trocha 0,6 m, con la cabina en un extremo.
export function locomotive(place, { lit = false } = {}) {
  const R = rig(place);
  for (const f of [-0.6, 0.6]) for (const l of [-0.42, 0.42]) R.wheel(f, l, 0.22, 0.1, 0.22, { tone: "mid" });
  R.block(-1.25, 1.25, -0.5, 0.5, 0.25, 0.55, { tone: "lo", paint: false });
  R.profile([[-0.2, 0.55], [1.2, 0.55], [1.25, 1.05], [-0.2, 1.15]], -0.48, 0.48, { lit });
  R.profile([[-1.25, 0.55], [-0.25, 0.55], [-0.25, 1.75], [-1.2, 1.75]], -0.5, 0.5, { lit });
  R.block(-1.3, -0.2, -0.55, 0.55, 1.75, 1.82, { tone: "mid" });
  for (const z of [0.7, 0.85, 1.0]) R.line([[1.24, -0.38, z], [1.24, 0.38, z]], { tone: "lo" }, 0.2);
  R.rod([1.25, 0, 0.35], [1.5, 0, 0.35], 0.05, { tone: "lo" });
  return R.svg();
}
