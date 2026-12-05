import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/iso-kit.mjs";
import { kitScript } from "../../scripts/inline-kit.mjs";
import * as M from "./model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--light") ? "light" : "dark";

const WIDTH = 640;
const HEIGHT = 560;

// 1 unidad = 2 cm. El conjunto mide 1,8 × 1,8 × 2,4 m entre ejes y la madera 30 cm.
const U = 50;
const PX = M.SET.x * U;
const PY = M.SET.y * U;
const PZ = M.SET.z * U;
const T = M.TIMBER * U;
const H = T / 2;
const GAP = 8; // holgura entre el marco exterior y la roca, tomada con encastillado
const WALL = 30;
const BASE = 30;
const DRIFT = 110; // galería de transporte de 2,2 m junto al piso de base
const { NX, NY, NZ } = M;
const X_END = NX * PX + H;
const Y_END = NY * PY + H;
const ROCK = -H - GAP;
const DRIFT_RY = 2 * NY + 1;
const START = 18;

const P = k.fitProjection(
  [...k.boxCorners({ x: ROCK - WALL, y: ROCK - WALL, w: X_END - ROCK + WALL, d: Y_END + DRIFT - ROCK + WALL }, -BASE, NZ * PZ)],
  WIDTH,
  HEIGHT,
  { pad: 26, azimuth: 40, elevation: 36 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const box = (x0, x1, y0, y1, z0, z1, steps = 1, bevel = 0, r = 0) => k.slabOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r }, z0, z1 - z0, P, steps, bevel);
const hash = (...n) => {
  let h = 2166136261;
  for (const v of n) h = Math.imul(h ^ (v + 97), 16777619);
  return ((h >>> 0) % 1000) / 1000;
};

// Rejilla refinada: índice par = línea de madera, impar = vano del conjunto; -1 = holgura contra la roca.
const lineSpan = (r, pitch) => (r % 2 === 0 ? [(r / 2) * pitch - H, (r / 2) * pitch + H] : [((r - 1) / 2) * pitch + H, ((r + 1) / 2) * pitch - H]);
const xRange = (rx) => (rx < 0 ? [ROCK, -H] : lineSpan(rx, PX));
const yRange = (ry) => (ry < 0 ? [ROCK, -H] : lineSpan(ry, PY));
const zRange = (rz) => {
  const f = Math.floor(rz / 2);
  return rz % 2 === 0 ? [f * PZ, f * PZ + T] : [f * PZ + T, (f + 1) * PZ];
};
const near = (r, n) => (r < 0 ? [0] : r % 2 === 0 ? [r / 2 - 1, r / 2].filter((i) => i >= 0 && i < n) : [(r - 1) / 2]);
const cellsOf = (rx, ry, rz) => near(rx, NX).flatMap((x) => near(ry, NY).flatMap((y) => near(rz, NZ).map((f) => M.cellId(x, y, f))));

const items = [];
const add = (key, kind, cells, svg) => svg && items.push({ key, kind, cells, svg });

function oreBox(rx, ry, rz) {
  const [x0, x1] = xRange(rx);
  const [y0, y1] = yRange(ry);
  const [z0, z1] = zRange(rz);
  const out = [S(box(x0, x1, y0, y1, z0, z1), { tone: "faint", crease: "none", className: "mat mat-ore" })];
  const veins = [];
  if (rx % 2 && rz % 2) {
    const a = hash(rx, ry, rz, 1), b = hash(rx, ry, rz, 2);
    veins.push(k.segment([x0, y1, z0 + (0.2 + 0.5 * a) * (z1 - z0)], [x1, y1, z0 + (0.3 + 0.5 * b) * (z1 - z0)], P));
  }
  if (ry % 2 && rz % 2) {
    const a = hash(rx, ry, rz, 3), b = hash(rx, ry, rz, 4);
    veins.push(k.segment([x1, y0, z0 + (0.25 + 0.5 * a) * (z1 - z0)], [x1, y1, z0 + (0.2 + 0.5 * b) * (z1 - z0)], P));
  }
  if (rx % 2 && ry % 2 && rz === 2 * NZ - 1) {
    const a = hash(rx, ry, 5);
    veins.push(k.lineOnTop([x0, y0 + (0.2 + 0.6 * a) * (y1 - y0)], [x1, y0 + (0.6 - 0.4 * a) * (y1 - y0)], z1, P));
  }
  if (veins.length) out.push(L(veins.join(""), { tone: "mid" }));
  if (rx % 2 && ry % 2 && rz === 2 * NZ - 1) {
    const grains = [0, 1, 2, 3].map((i) => at([x0 + 8 + hash(rx, ry, i) * (x1 - x0 - 16), y0 + 8 + hash(ry, rx, i) * (y1 - y0 - 16), z1]));
    out.push(D(grains, { size: 0.5, tone: "hi" }));
  }
  return out.join("");
}

function fillBox(rx, ry, rz) {
  const [x0, x1] = xRange(rx);
  const [y0, y1] = yRange(ry);
  const [z0, z1] = zRange(rz);
  const out = [S(box(x0, x1, y0, y1, z0, z1), { tone: "lo", crease: "none", className: "mat mat-fill" })];
  if (rx % 2 && ry % 2) {
    const grains = [];
    for (let i = 0; i < 26; i++) grains.push(at([x0 + 4 + hash(rx, ry, rz, i) * (x1 - x0 - 8), y0 + 4 + hash(ry, rz, rx, i) * (y1 - y0 - 8), z1]));
    for (let i = 0; i < 22; i++) grains.push(at([x0 + 4 + hash(rx, rz, i) * (x1 - x0 - 8), y1, z0 + 4 + hash(rz, rx, i) * (z1 - z0 - 8)]));
    out.push(D(grains, { size: 0.45, tone: "lo" }));
  }
  return out.join("");
}

function timber(rx, ry, rz) {
  const [x0, x1] = xRange(rx);
  const [y0, y1] = yRange(ry);
  const [z0, z1] = zRange(rz);
  if (rx < 0 || ry < 0) {
    // Encastillado: un taco y su cuña contra la roca, a la altura del sombrero.
    const along = rx < 0 ? [ry / 2 * PY - 6, ry / 2 * PY + 6] : [rx / 2 * PX - 6, rx / 2 * PX + 6];
    const b = rx < 0 ? box(x0, x1, along[0], along[1], z0 + 2, z1 - 2, 1, 0.4, 0.6) : box(along[0], along[1], y0, y1, z0 + 2, z1 - 2, 1, 0.4, 0.6);
    const mid = rx < 0 ? [(x0 + x1) / 2, ry / 2 * PY, z1 - 2] : [rx / 2 * PX, (y0 + y1) / 2, z1 - 2];
    return S(b, { tone: "mid", className: "mat mat-wood" }) + D([at(mid)], { size: 0.45, tone: "lo" });
  }
  const out = [S(box(x0, x1, y0, y1, z0, z1, 2, 0.6, 1), { tone: "mid", className: "mat mat-wood" })];
  const grain = [];
  const xl = rx % 2 === 0, yl = ry % 2 === 0, band = rz % 2 === 0;
  if (xl && yl && !band) {
    // Poste: veta de la madera en sus dos caras visibles, de canto a canto.
    grain.push(k.segment([x1, y0 + 5, z0], [x1, y0 + 5, z1], P), k.segment([x0 + 5, y1, z0], [x0 + 5, y1, z1], P));
  } else if (band && (xl !== yl)) {
    // Sombrero (a lo ancho) o tirante (a lo largo): veta en la cara de arriba.
    grain.push(xl ? k.lineOnTop([x0 + 5, y0], [x0 + 5, y1], z1, P) : k.lineOnTop([x0, y0 + 5], [x1, y0 + 5], z1, P));
  } else if (xl && yl && band) {
    // Nudo del marco: cuatro clavos de las uniones de caja y espiga.
    out.push(D([[x0 + 3, y0 + 3], [x1 - 3, y0 + 3], [x0 + 3, y1 - 3], [x1 - 3, y1 - 3]].map(([x, y]) => at([x, y, z1])), { size: 0.45, tone: "lo" }));
  }
  if (grain.length) out.push(L(grain.join(""), { tone: "faint" }));
  return out.join("");
}

function planks(rx, ry, rz) {
  const [x0, x1] = xRange(rx);
  const [y0, y1] = yRange(ry);
  const [, z1] = zRange(rz);
  const out = [S(box(x0, x1, y0, y1, z1 - 3.5, z1, 1, 0.3), { tone: "mid", className: "mat mat-wood" })];
  const seams = [];
  for (let i = 1; i < 6; i++) seams.push(k.lineOnTop([x0, y0 + (i * (y1 - y0)) / 6], [x1, y0 + (i * (y1 - y0)) / 6], z1, P));
  out.push(L(seams.join(""), { tone: "lo" }));
  return out.join("");
}

function chuteLining(rx, ry, rz) {
  const [x0, x1] = xRange(rx);
  const [y0, y1] = yRange(ry);
  const [z0, z1] = zRange(rz);
  const low = z0 + (z1 - z0) * 0.38;
  const out = [
    S(box(x0, x0 + 2.5, y0, y1, z0, z1, 1, 0.3), { tone: "mid", className: "mat mat-wood" }),
    S(box(x0 + 2.5, x1, y0, y0 + 2.5, z0, z1, 1, 0.3), { tone: "mid", className: "mat mat-wood" }),
    S(box(x1 - 2.5, x1, y0 + 2.5, y1, z0, low, 1, 0.3), { tone: "mid", className: "mat mat-wood" }),
    S(box(x0 + 2.5, x1 - 2.5, y1 - 2.5, y1, z0, low, 1, 0.3), { tone: "mid", className: "mat mat-wood" }),
  ];
  const boards = [];
  for (let z = z0 + 16; z < z1 - 4; z += 16) boards.push(k.segment([x0 + 2.5, y0 + 2.5, z], [x1, y0 + 2.5, z], P));
  out.splice(2, 0, L(boards.join(""), { tone: "faint" }));
  return out.join("");
}

function ladder(rx, ry, rz) {
  const [x0, x1] = xRange(rx);
  const [y0] = yRange(ry);
  const [z0, z1] = zRange(rz);
  const cx = (x0 + x1) / 2;
  const out = [S(box(cx - 14, cx - 11, y0 + 3, y0 + 6, z0, z1, 1, 0.3), { tone: "hi", crease: "none", className: "mat mat-wood" })];
  const rungs = [];
  for (let z = z0 + 10; z < z1 - 4; z += 14) rungs.push(k.segment([cx - 11, y0 + 4.5, z], [cx + 11, y0 + 4.5, z], P));
  out.push(L(rungs.join(""), { tone: "hi" }));
  out.push(S(box(cx + 11, cx + 14, y0 + 3, y0 + 6, z0, z1, 1, 0.3), { tone: "hi", crease: "none", className: "mat mat-wood" }));
  return out.join("");
}

// Buzón al pie de la chimenea de traspaso: canaleta y compuerta que descargan al carro.
function chuteLip(rx, ry) {
  const [x0, x1] = xRange(rx);
  const [y0, y1] = yRange(ry);
  const cx = (x0 + x1) / 2;
  return (
    S(box(cx - 20, cx + 20, y0, y1, 66, 72, 1, 0.4, 0.6), { tone: "mid" }) +
    S(box(cx - 18, cx + 18, y1 - 2.5, y1, 72, 94, 1, 0.3), { tone: "hi", lit: true }) +
    D([at([cx - 15, y1, 90]), at([cx + 15, y1, 90])], { size: 0.5, tone: "lo" })
  );
}

function driftCell(rx) {
  const [x0, x1] = xRange(rx);
  const y = Y_END;
  const out = [];
  for (let s = Math.ceil(x0 / 30) * 30; s + 8 <= x1; s += 30) out.push(S(box(s, s + 8, y + 18, y + 92, 0, 3, 1, 0.3), { tone: "lo" }));
  for (const ry of [y + 30, y + 80]) out.push(S(box(x0, x1, ry - 1.5, ry + 1.5, 3, 7, 1, 0.3), { tone: "mid", crease: "none" }));
  return out.join("");
}

function car(rx) {
  const [x0, x1] = xRange(rx);
  const cx = (x0 + x1) / 2;
  const y = Y_END;
  const out = [];
  for (const wy of [y + 30, y + 80]) for (const wx of [cx - 20, cx + 20]) out.push(S(k.cylinder(wx, wy, 4.5, 7, 4, P, 20), { tone: "lo" }));
  out.push(S(box(cx - 30, cx + 30, y + 24, y + 86, 11, 58, 2, 0.8, 2), { tone: "mid" }));
  const ribs = [24, 40].map((z) => k.segment([cx - 30, y + 86, z], [cx + 30, y + 86, z], P)).join("");
  out.push(L(ribs, { tone: "lo" }));
  out.push(L(k.planOutline({ x: cx - 27, y: y + 27, w: 54, d: 56, r: 1.5 }, 58, P, 2), { tone: "lo" }));
  return out.join("");
}

function load(rx) {
  const [x0, x1] = xRange(rx);
  const cx = (x0 + x1) / 2;
  const y = Y_END;
  const lumps = [];
  for (let i = 0; i < 16; i++) lumps.push(at([cx - 24 + hash(i, 7) * 48, y + 30 + hash(7, i) * 50, 62]));
  return S(box(cx - 26, cx + 26, y + 28, y + 82, 54, 62, 2, 0.8, 4), { tone: "lo", crease: "none", className: "mat mat-ore" }) + D(lumps, { size: 0.55, tone: "hi" });
}

// Recorre la rejilla. El orden de pintura es rx + ry + rz: dos celdas que se tapan
// siempre están separadas por un plano de la rejilla, y la de adelante tiene la suma mayor.
for (let rx = -1; rx <= 2 * NX; rx++)
  for (let ry = -1; ry <= 2 * NY; ry++) {
    if (rx < 0 && ry < 0) continue;
    for (let rz = 0; rz < 2 * NZ; rz++) {
      const key = rx + ry + rz;
      const cells = cellsOf(rx, ry, rz);
      const xl = rx >= 0 && rx % 2 === 0, yl = ry >= 0 && ry % 2 === 0, band = rz % 2 === 0;
      const pad = rx < 0 || ry < 0;
      const isTimber = pad ? band && (rx < 0 ? yl : xl) : (xl && yl) || (band && (xl || yl));
      add(key, "o", cells, oreBox(rx, ry, rz));
      if (isTimber) add(key, "t", cells, timber(rx, ry, rz));
      else add(key, "f", cells, fillBox(rx, ry, rz));
      const cx = (rx - 1) / 2, cy = (ry - 1) / 2, f = rz / 2;
      if (!pad && band && !xl && !yl && f < NZ && !M.keptOpen(cx, cy)) add(key, "p", [M.cellId(cx, cy, f)], planks(rx, ry, rz));
      if (!pad && !band && !xl && !yl) {
        const cell = M.cellId(cx, cy, (rz - 1) / 2);
        if (M.isChute(cx, cy)) add(key, "c", [cell], chuteLining(rx, ry, rz));
        if (M.isManway(cx, cy)) add(key, "c", [cell], ladder(rx, ry, rz));
      }
      if (rz === 1 && ry === 2 * NY && rx === 2 * M.CHUTE.x + 1) add(key + 0.5, "c", [M.cellId(M.CHUTE.x, M.CHUTE.y, 0)], chuteLip(rx, ry));
    }
  }
for (let rx = 0; rx <= 2 * NX; rx++) {
  add(rx + DRIFT_RY + 1, "s", [], driftCell(rx));
  if (rx === 2 * M.CHUTE.x + 1) {
    add(rx + DRIFT_RY + 1.1, "s", [], car(rx));
    add(rx + DRIFT_RY + 1.2, "l", [], load(rx));
  }
}
items.sort((a, b) => a.key - b.key);

function rock() {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: ROCK - WALL, y: ROCK - WALL, w: X_END - ROCK + WALL, d: Y_END + DRIFT - ROCK + WALL, r: 0 }, -BASE, 0.1, P)}" style="filter:blur(6px)"/>`];
  out.push(S(box(ROCK - WALL, ROCK, ROCK - WALL, Y_END + DRIFT, -BASE, NZ * PZ), { tone: "lo" }));
  out.push(S(box(ROCK, X_END, ROCK - WALL, ROCK, -BASE, NZ * PZ), { tone: "lo" }));
  out.push(S(box(ROCK, X_END, ROCK, Y_END + DRIFT, -BASE, 0), { tone: "lo" }));
  // Barrenos en la roca de caja.
  const holes = [];
  for (let i = 0; i < 18; i++) holes.push(at([ROCK - WALL + 4 + hash(i, 1) * (WALL - 8), ROCK - WALL + 6 + hash(1, i) * (Y_END + DRIFT - ROCK + WALL - 12), NZ * PZ]));
  for (let i = 0; i < 26; i++) holes.push(at([ROCK + 6 + hash(i, 2) * (X_END - ROCK - 12), ROCK - WALL + 4 + hash(2, i) * (WALL - 8), NZ * PZ]));
  for (let i = 0; i < 30; i++) holes.push(at([ROCK + 6 + hash(i, 3) * (X_END - ROCK - 12), Y_END + DRIFT, -BASE + 4 + hash(3, i) * (BASE - 8)]));
  out.push(D(holes, { size: 0.45, tone: "lo" }));
  return out.join("");
}

const meta = items.map(({ kind, cells }) => [kind, cells]);
const initial = M.statesAt(START);
const activeAt = (step) => (step ? M.ORDER[step - 1] : -1);
const shown = (kind, cells, state, step) =>
  kind === "s" ||
  (kind === "o" && cells.every((c) => state[c] === 0)) ||
  (kind === "t" && cells.some((c) => state[c] > 0)) ||
  (kind === "f" && cells.length > 0 && cells.every((c) => state[c] === 2)) ||
  ((kind === "p" || kind === "c") && state[cells[0]] > 0) ||
  (kind === "l" && step > 0);

const body = items.map(({ kind, cells, svg }, index) => {
  const on = shown(kind, cells, initial, START);
  const lit = kind === "t" && cells.includes(activeAt(START));
  const inner = lit ? svg.replace(/class="iso-solid([^"]*)"/g, 'class="iso-solid$1" data-lit=""').replace(/(iso-edge" data-tone=)"mid"/g, '$1"hi"') : svg;
  return kind === "s" ? svg : `<g data-e="${index}"${on ? " data-on" : ""}>${inner}</g>`;
});

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "Corte isométrico de un tajeo por conjuntos cuadrados. Una rejilla de marcos de madera de 1,8 por 1,8 por 2,4 metros sostiene el hueco a medida que se arranca el mineral, piso por piso, de abajo hacia arriba. Los pisos inferiores se rellenan con estéril, salvo una chimenea de traspaso que descarga a un carro en la galería y un camino con escalera.",
  body: [rock(), ...body],
});

const live = `
const META = ${JSON.stringify(meta)};
const ORDER = ${JSON.stringify(M.ORDER)};
const NX = ${NX}, NY = ${NY}, NZ = ${NZ}, STEPS = ${M.STEPS};
const CHUTE = ${JSON.stringify(M.CHUTE)}, MANWAY = ${JSON.stringify(M.MANWAY)};
const SET_TONNES = ${M.SET_TONNES}, SET_VOLUME = ${M.SET_VOLUME};
const cellId = (x, y, f) => f * NX * NY + y * NX + x;
const keptOpen = (x, y) => (x === CHUTE.x && y === CHUTE.y) || (x === MANWAY.x && y === MANWAY.y);
${M.statesAt.toString().replace("export ", "").replace(/M\./g, "")}
const stage = document.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const nodes = [...svg.querySelectorAll("[data-e]")].map((node) => [Number(node.dataset.e), node]);
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const fmt = (n) => n.toLocaleString("es", { maximumFractionDigits: 0 });
let step = ${START}, shownStep = -1, touring = !still.matches, timer = 0, idle = 0, visible = false;
function draw() {
  if (step === shownStep) return;
  shownStep = step;
  const state = statesAt(step);
  const active = step ? ORDER[step - 1] : -1;
  for (const [index, node] of nodes) {
    const [kind, cells] = META[index];
    const on =
      (kind === "o" && cells.every((c) => state[c] === 0)) ||
      (kind === "t" && cells.some((c) => state[c] > 0)) ||
      (kind === "f" && cells.length > 0 && cells.every((c) => state[c] === 2)) ||
      ((kind === "p" || kind === "c") && state[cells[0]] > 0) ||
      (kind === "l" && step > 0);
    node.toggleAttribute("data-on", on);
    if (kind === "t") {
      const lit = cells.includes(active);
      if (node.hasAttribute("data-lit-set") !== lit) {
        node.toggleAttribute("data-lit-set", lit);
        for (const solid of node.querySelectorAll(".iso-solid")) solid.toggleAttribute("data-lit", lit);
        for (const edge of node.querySelectorAll(".iso-edge")) edge.setAttribute("data-tone", lit ? "hi" : "mid");
      }
    }
  }
  const mined = state.filter((s) => s > 0).length, filled = state.filter((s) => s === 2).length;
  const floor = active < 0 ? 0 : Math.floor(active / (NX * NY)) + 1;
  const text = step === 0 ? "bloque sin explotar" : "piso " + floor + " · " + mined + " conjuntos · " + fmt(mined * SET_TONNES) + " t · relleno " + fmt(filled * SET_VOLUME) + " m³";
  readout.textContent = text;
  stage.setAttribute("aria-valuenow", String(step));
  stage.setAttribute("aria-valuetext", text);
}
function tour() {
  clearTimeout(timer);
  if (!touring || !visible) return;
  timer = setTimeout(() => {
    step = step >= STEPS ? 0 : step + 1;
    draw();
    tour();
  }, step >= STEPS ? 3200 : 1100);
}
const steer = (next) => {
  touring = false;
  clearTimeout(timer);
  step = Math.max(0, Math.min(STEPS, next));
  draw();
  clearTimeout(idle);
  idle = setTimeout(() => { touring = !still.matches; tour(); }, 5000);
};
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; tour(); }, { rootMargin: "120px 0px" }).observe(stage);
stage.addEventListener("pointermove", (event) => {
  const b = svg.getBoundingClientRect();
  const share = Math.min(1, Math.max(0, ((event.clientX - b.left) / b.width - 0.1) / 0.8));
  const next = Math.round(share * STEPS);
  if (next !== step || touring) steer(next);
});
stage.addEventListener("keydown", (event) => {
  const moves = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
  let next = null;
  if (event.key in moves) next = step + moves[event.key];
  if (event.key === "Home") next = 0;
  if (event.key === "End") next = STEPS;
  if (next === null) return;
  event.preventDefault();
  steer(next);
});
draw();
`;

const css = `<style>
.iso-stage [data-e]{transition:opacity .45s var(--anatomy-ease)}
.iso-stage [data-e]:not([data-on]){opacity:0}
.iso{--ore:#d39a45;--wood:#a8754a;--waste:#b5ad9c;--ore-mix:20%;--wood-mix:16%;--waste-mix:16%}
.iso[data-theme="light"]{--ore:#c9852a;--wood:#9c6a3e;--waste:#8f8778;--ore-mix:26%;--wood-mix:20%;--waste-mix:20%}
.mat-ore{--mat:var(--ore);--mix:var(--ore-mix)}
.mat-wood{--mat:var(--wood);--mix:var(--wood-mix)}
.mat-fill{--mat:var(--waste);--mix:var(--waste-mix)}
.mat[data-lit]{--mix:calc(var(--wood-mix) * 2.4)}
.mat>.iso-fill{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-paper))}
.mat>.iso-top{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-top))}
.mat[data-lit]>.iso-top{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-lit-top))}
.mat>.iso-shade[data-shade="0"]{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-shade-0))}
.mat>.iso-shade[data-shade="1"]{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-shade-1))}
.mat>.iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-shade-2))}
.mat>.iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-shade-3))}
@media (prefers-reduced-motion: reduce){.iso-stage [data-e]{transition:none}}
</style>`;

const first = M.summary(START);
const plate = k.plateHtml({
  fig: "Fig 1",
  title: "Square set stoping",
  hint: "Mueve el puntero o usa ← → para avanzar",
  readout: `piso ${first.floor} · ${first.mined} conjuntos · ${Math.round(first.tonnes)} t · relleno ${Math.round(first.fillVolume)} m³`,
  keys: [
    { mark: "lit", label: "El conjunto recién armado: lo que se mueve en cada avance" },
    { mark: "raised", label: "Postes, sombreros y tirantes de 30 cm sobre un entablado" },
    { mark: "flat", label: "Relleno de estéril, un piso por detrás del frente" },
  ],
  caption: `Tajeo ascendente por conjuntos cuadrados. Se arranca un bloque del tamaño de un conjunto (${M.SET.x} × ${M.SET.y} × ${M.SET.z} m entre ejes), se arma el marco de inmediato y se acuña contra la roca; cada conjunto rinde unas ${M.SET_TONNES.toFixed(1)} t a ${M.DENSITY} t/m³. Cuando el piso de arriba avanza, el de abajo se rellena, salvo la chimenea de traspaso, que descarga al carro por el buzón, y el camino con escalera. Valores ilustrativos.`,
  body: `${css}<div class="iso-stage" tabindex="0" role="slider" aria-label="Ciclo de explotación: las flechas avanzan o retroceden un conjunto" aria-valuemin="0" aria-valuemax="${M.STEPS}" aria-valuenow="${START}">${svg}</div>`,
});

const file = theme === "light" ? "square-set-stoping-light.html" : "square-set-stoping.html";
writeFileSync(join(HERE, file), k.pageHtml({ title: "Square set stoping", theme, body: plate, script: kitScript() + live }).replace('<html lang="en">', '<html lang="es">'));
console.log("wrote", file, "·", items.length, "piezas");
