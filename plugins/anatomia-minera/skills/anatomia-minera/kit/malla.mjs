// Dibuja una malla 3D real (exportada desde Blender con scripts/blender_malla.py) con el estilo del kit:
// cada cara visible en uno de los cuatro tonos (o el tono de arriba), ordenadas de atrás hacia adelante,
// y encima de cada cara sus aristas marcadas (pliegues de más de 30°, bordes y cambios de pieza) y las de
// silueta (las que la separan de una cara de espaldas). Lo que queda detrás lo tapan las caras de adelante.
//
//   meshSvg(malla, place, { paint: { "cuerpo": "mat mat-equip", "llanta": "" }, tone: "mid", lit: ["llanta"] })
//
// `place` es el mismo de kit/equipos.mjs: { P, U, at: [x, y, z] en metros, heading }. La malla mira hacia +x
// en sus coordenadas, con el frente en x = 0, apoyada en z = 0 y centrada a lo ancho.
// `paint` asigna una clase a cada pieza (por nombre o por prefijo antes de "/"); `lit` resalta piezas.
// Agrega MALLA_CSS a la página (los tonos con relleno y trazo iguales, para que no se vean costuras).
import { iso } from "./iso-kit.mjs";
import * as G from "./lathe.mjs";

const HEADING = { "+x": 0, "+y": Math.PI / 2, "-x": Math.PI, "-y": -Math.PI / 2 };

export function meshSvg(mesh, place, { paint = {}, tone = "mid", crease = "lo", lit = [], scale = 1, twoSided = false } = {}) {
  const { P, U } = place;
  const h = typeof place.heading === "string" ? HEADING[place.heading] : place.heading || 0;
  const c = Math.cos(h), s = Math.sin(h);
  const [ox, oy, oz] = place.at;
  const V = G.viewOf(P);
  const W = mesh.v.map(([x, y, z]) => [(ox + (c * x - s * y) * scale) * U, (oy + (s * x + c * y) * scale) * U, (oz + z * scale) * U]);
  const S = W.map((p) => iso(p, P));

  const partClass = mesh.partes.map((name) => {
    if (name in paint) return paint[name];
    const base = name.split("/")[0];
    if (base in paint) return paint[base];
    return paint["*"] ?? "";
  });
  const partLit = mesh.partes.map((name) => lit.includes(name) || lit.includes(name.split("/")[0]));

  // Normal (Newell), visibilidad y tono de cada cara.
  const info = mesh.f.map((face) => {
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < face.length; i++) {
      const a = W[face[i]], b = W[face[(i + 1) % face.length]];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    let n = G.unit3([nx, ny, nz]);
    let front = G.dot3(n, V) > 1e-6;
    // Mallas con normales mezcladas (escaneos, modelos hechos con IA): cada cara se dibuja por su lado visible.
    if (twoSided && !front) {
      n = G.mul3(n, -1);
      front = true;
    }
    let depth = 0;
    for (const i of face) depth += G.dot3(W[i], V);
    return { front, facing: G.dot3(n, V), tone: front ? G.bandOf(G.dot3(n, G.lightOf(P))) : 0, depth: depth / face.length };
  });

  // Aristas: las marcadas en el archivo y las de silueta, cada una con las caras que la tocan.
  const key = (a, b) => (a < b ? a + "," + b : b + "," + a);
  const owners = new Map();
  mesh.f.forEach((face, fi) => {
    for (let i = 0; i < face.length; i++) {
      const k = key(face[i], face[(i + 1) % face.length]);
      if (!owners.has(k)) owners.set(k, []);
      owners.get(k).push(fi);
    }
  });
  const marked = new Set(mesh.e.map(([a, b]) => key(a, b)));

  const order = mesh.f.map((_, i) => i).filter((i) => info[i].front).sort((a, b) => info[a].depth - info[b].depth);
  // Las caras seguidas en el orden de pintura con la misma pieza y el mismo tono van en un solo <path>, y sus
  // aristas en otro justo después: el archivo pesa mucho menos y el orden de atrás hacia adelante se mantiene.
  const out = [];
  let open = null, runTone = -1, fills = [], lines = [], runLit = false;
  const flush = () => {
    if (fills.length) out.push(`<path class="m-t${runTone}" d="${fills.join("")}"/>`);
    if (lines.length) out.push(`<path class="iso-line" data-tone="${runLit ? "lit" : crease}" d="${lines.join("")}"/>`);
    fills = [];
    lines = [];
  };
  const pt = (i) => S[i][0].toFixed(1) + " " + S[i][1].toFixed(1);
  for (const fi of order) {
    const face = mesh.f[fi];
    const part = mesh.p[fi] ?? 0;
    const cls = (partClass[part] || "") + (partLit[part] ? " m-lit" : "");
    if (cls !== open || info[fi].tone !== runTone) {
      flush();
      if (cls !== open) {
        if (open !== null) out.push("</g>");
        out.push(`<g class="iso-mesh${cls ? " " + cls : ""}">`);
        open = cls;
      }
      runTone = info[fi].tone;
      runLit = partLit[part];
    }
    fills.push("M" + face.map(pt).join("L") + "Z");
    for (let i = 0; i < face.length; i++) {
      const a = face[i], b = face[(i + 1) % face.length];
      const k = key(a, b);
      const others = owners.get(k).filter((o) => o !== fi);
      // Con dos caras visibles no hay "caras de espaldas": la silueta queda en los bordes y las aristas marcadas.
      const silhouette = others.length === 0 || (!twoSided && others.some((o) => !info[o].front));
      if (silhouette || marked.has(k)) lines.push(`M${pt(a)}L${pt(b)}`);
    }
  }
  flush();
  if (open !== null) out.push("</g>");
  return out.join("");
}

const tones = [
  ["0", "var(--anatomy-shade-0)"],
  ["1", "var(--anatomy-shade-1)"],
  ["2", "var(--anatomy-shade-2)"],
  ["3", "var(--anatomy-shade-3)"],
  ["4", "var(--anatomy-top)"],
];
export const MALLA_CSS =
  tones.map(([t, v]) => `.iso-mesh .m-t${t}{fill:${v};stroke:${v};stroke-width:.5;stroke-linejoin:round}`).join("") +
  tones.map(([t, v]) => `.iso-mesh.mat .m-t${t}{fill:color-mix(in srgb,var(--mat) var(--mix),${v});stroke:color-mix(in srgb,var(--mat) var(--mix),${v})}`).join("") +
  `.iso-mesh.m-lit{--mix:calc(var(--equip-mix,30%) * 1.5)}`;
