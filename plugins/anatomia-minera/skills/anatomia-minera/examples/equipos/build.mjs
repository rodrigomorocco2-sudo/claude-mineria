// Catálogo de kit/equipos.mjs: una ficha por equipo, cada uno encuadrado a su tamaño, en tema claro.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/iso-kit.mjs";
import * as EQ from "../../kit/equipos.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const U = 10, WIDTH = 420, HEIGHT = 300;

// Cada ficha: el equipo, la caja que lo contiene en metros (para encuadrarlo) y un texto con sus medidas.
const cards = [
  { name: "Scoop 4,1 yd³", note: "Cargador de bajo perfil articulado: 8,9 × 2,2 m. Cucharón al ras del piso, brazos de levante, cilindro de volteo, bastidores delantero y trasero, capó con rejilla, puesto lateral con techo de protección.", box: [-9.2, 0.3, -1.4, 1.4, 2.4], draw: (p) => EQ.scoop(p, { size: 4.1 }) },
  { name: "Scoop 6 yd³ descargando", note: "El mismo modelo escalado a 6 yd³ (9,6 × 2,5 m), con el cucharón levantado y cargado. El resaltado marca la pieza activa.", box: [-9.9, 0.3, -1.6, 1.6, 2.7], draw: (p) => EQ.scoop(p, { size: 6, bucket: "high", load: true, lit: true }) },
  { name: "Jumbo perforando", note: "Jumbo electrohidráulico de un brazo: carro articulado con carrete de cable, techo de protección, patas estabilizadoras, pluma de unos 4 m y viga de avance de 3,7 m con la perforadora.", box: [-6.8, 8.6, -1, 1, 2.4], draw: (p) => EQ.jumbo(p, { mode: "drill", feed: 3.7 }) },
  { name: "Jumbo empernando", note: "El mismo jumbo con la viga vertical para colocar pernos en el techo.", box: [-6.8, 3, -1, 1, 3.6], draw: (p) => EQ.jumbo(p, { mode: "bolt", height: 3.6 }) },
  { name: "Simba M4 (mástil vertical)", note: "Jumbo de taladros largos con las medidas de la Simba M4 C-ITH: 9,84 × 2,35 × 3,0 m y pivote del mástil a 1,825 m. Carrete, motor, cabina cerrada, articulación, brazo bajo con gata y mástil con torre, viga y carro.", box: [-9.9, 0.8, -1.3, 1.3, 3.1], draw: (p) => EQ.simba(p, { angle: 0, height: 3.2 }) },
  { name: "Simba M4 (girada 40°)", note: "El mástil girado 40° en el plano del abanico e inclinado 15° hacia adelante, como al perforar hacia una caja.", box: [-9.9, 1.6, -2.4, 1.3, 3.1], draw: (p) => EQ.simba(p, { angle: 40, dump: 15, height: 3.6 }) },
  { name: "Stoper y jackleg", note: "Perforadoras neumáticas manuales: stoper perforando hacia arriba (75°) y jackleg con su pata de empuje, con barreno y manguera de aire.", box: [-1.5, 3.4, -0.6, 1.6, 2.6], draw: (p) => EQ.rockDrill(p, { kind: "stoper", angle: 75, reach: 1.6 }) + EQ.rockDrill({ ...p, at: [p.at[0] + 2.4, p.at[1], 0] }, { kind: "jackleg", angle: 20, reach: 1.8 }) },
  { name: "Locomotora y carros", note: "Locomotora a baterías y carros mineros de volteo lateral sobre trocha de 0,6 m, uno cargado.", box: [-5.6, 1.6, -0.7, 0.7, 1.9], draw: (p) => EQ.mineCar({ ...p, at: [-4.6, 0, 0] }) + EQ.mineCar({ ...p, at: [-2.6, 0, 0] }, { load: true }) + EQ.locomotive(p) },
];

const css = `<style>
.iso{--equip:#d99a00;--equip-mix:42%;--steel:#5b7088;--steel-mix:18%;--muck:#a8732f;--muck-mix:40%}
.mat-equip{--mat:var(--equip);--mix:var(--equip-mix)}
.mat-steel{--mat:var(--steel);--mix:var(--steel-mix)}
.mat-muck{--mat:var(--muck);--mix:var(--muck-mix)}
.mat>.iso-fill{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-paper))}
.mat>.iso-top{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-top))}
.mat>.iso-shade[data-shade="0"]{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-shade-0))}
.mat>.iso-shade[data-shade="1"]{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-shade-1))}
.mat>.iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-shade-2))}
.mat>.iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-shade-3))}
.eq-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));gap:22px}
.eq-grid .iso-figure{margin:0}
.eq-grid .iso-plate{padding:40px 14px}
</style>`;

const plates = cards.map((c, i) => {
  const [f0, f1, l0, l1, z1] = c.box;
  // Los equipos miran hacia +x; la caja va en coordenadas locales (f a lo largo, l a lo ancho).
  const P = k.fitProjection(k.boxCorners({ x: f0 * U, y: l0 * U, w: (f1 - f0) * U, d: (l1 - l0) * U }, 0, z1 * U), WIDTH, HEIGHT, { pad: 16, azimuth: 52, elevation: 26 });
  const floor = k.solidSvg(k.slabOf({ x: (f0 - 0.4) * U, y: (l0 - 0.4) * U, w: (f1 - f0 + 0.8) * U, d: (l1 - l0 + 0.8) * U, r: 0 }, -0.15 * U, 0.15 * U, P, 1), { tone: "faint", crease: "none" });
  const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label: `${c.name}. ${c.note}`, body: floor + c.draw({ P, U, at: [0, 0, 0], heading: "+x" }) });
  return k.plateHtml({ fig: `Eq ${i + 1}`, title: c.name, readout: "", caption: c.note, body: svg });
});

const page = `${css}<h1 style="font-size:20px;color:var(--anatomy-strong);margin:0 0 18px">Equipos de kit/equipos.mjs</h1><div class="eq-grid">${plates.join("")}</div>`;
writeFileSync(join(HERE, "equipos.html"), k.pageHtml({ title: "Catálogo de equipos", theme: "light", body: page, width: 900 }).replace('<html lang="en">', '<html lang="es">'));
console.log("wrote equipos.html ·", cards.length, "fichas");
