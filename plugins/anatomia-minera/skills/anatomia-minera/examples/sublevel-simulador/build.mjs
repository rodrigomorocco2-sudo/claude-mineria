import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/iso-kit.mjs";
import { kitScript } from "../../scripts/inline-kit.mjs";
import * as M from "./model.mjs";
import { SCENE, buildScene, equipSvg, ghostSvg, shown } from "./scene.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

// El modelo y la escena se insertan sin imports ni exports para que el mismo código corra en Node y en el navegador.
const inline = (file) => readFileSync(join(HERE, file), "utf8").replace(/^import .*$/gm, "").replace(/^export /gm, "");

const sim = M.simulate();
const scene = buildScene(k, sim);
const START = Math.max(0, sim.steps.findIndex((st) => st.r === 4 && st.ph === 1));
const c0 = sim.steps[START];

// Primera imagen ya resuelta para que la página se muestre completa desde el primer instante.
const body = scene.body
  .replace(/<g data-e="(\d+)">/g, (all, i) => {
    const [kind, s, x] = scene.meta[i];
    const v = shown(kind, s, x, c0);
    return v ? `<g data-e="${i}" data-on${v === 2 ? " data-hot" : ""}>` : all;
  })
  .replace(`<g data-slot="${c0.s}"></g>`, `<g data-slot="${c0.s}">${equipSvg(k, sim, c0)}</g>`)
  .replace(`<g data-slot="ghost"></g>`, `<g data-slot="ghost">${ghostSvg(k, sim, c0)}</g>`);

const svg = k.figureSvg({
  width: SCENE.WIDTH,
  height: SCENE.HEIGHT,
  label:
    "Corte isométrico de un tajeo abierto por subniveles (sublevel stoping) con taladros largos en abanico. En cada subnivel una galería de perforación recorre el cuerpo mineralizado; en el extremo derecho se abre una chimenea y el corte de cara libre (slot), y las filas de taladros largos en abanico se disparan en retirada. El mineral quebrado cae a la zanja recolectora inferior, de donde un scoop (LHD) lo extrae por las estocadas de carguío hacia el echadero.",
  body,
});

const controls = (() => {
  const groups = [...new Set(M.PARAMS.map((q) => q.group))];
  return groups
    .map((g) => {
      const fields = M.PARAMS.filter((q) => q.group === g)
        .map((q) => {
          if (q.options) {
            const opts = q.options.map(([v, label]) => `<option value="${v}"${v === q.value ? " selected" : ""}>${label}</option>`).join("");
            return `<label class="sim-field"><span>${q.label}</span><select name="${q.id}">${opts}</select></label>`;
          }
          return `<label class="sim-field"><span>${q.label}</span><output data-for="${q.id}">${M.fmt(q.value, q.step < 1 ? (q.step < 0.1 ? 2 : 1) : 0)} ${q.unit}</output><input type="range" name="${q.id}" min="${q.min}" max="${q.max}" step="${q.step}" value="${q.value}"></label>`;
        })
        .join("");
      return `<fieldset><legend>${g}</legend>${fields}</fieldset>`;
    })
    .join("");
})();

const row = (key, label, unit = "") => `<tr data-row="${key}"><th>${label}</th><td data-v="${key}"></td><td>${unit}</td></tr>`;
const results = `
<div class="sim-results">
  <table><caption>Abanico típico (disparo)</caption><tbody>
    ${row("adv", "Burden real (avance)", "m")}${row("S", "Área del abanico", "m²")}${row("holes", "Taladros largos", "")}${row("avgHole", "Longitud media", "m")}
    ${row("drilled", "Metros perforados", "m")}${row("pf", "Factor de carga", "kg/m³")}${row("explosive", "Explosivo por disparo", "kg")}${row("tonnes", "Mineral por disparo", "t")}${row("cycles", "Ciclos de scoop", "")}
  </tbody></table>
  <table><caption>Tiempos por fase</caption><tbody>
    ${row("ph0", M.PHASES[0].long, "h")}
    ${M.PHASES.slice(1, 5).map((ph, i) => row("ph" + (i + 1), ph.long, "h")).join("")}${row("cycle", "Ciclo por abanico", "h")}
  </tbody></table>
  <table><caption>Anillo de retirada (todos los subniveles)</caption><tbody>
    ${row("NR", "Anillos en retirada", "")}${row("slotTonnes", "Mineral del slot (toda la altura)", "t")}${row("ringDrilled", "Metros perforados por anillo", "m")}${row("ringExplosive", "Explosivo por anillo", "kg")}${row("ringTonnes", "Mineral por anillo", "t")}${row("drillAll", "Perforar un abanico (un jumbo por subnivel)", "h")}${row("nDraw", "Estocadas de carguío", "")}
  </tbody></table>
  <table><caption>Tajeo completo</caption><tbody>
    ${row("totalDrilled", "Perforación total", "m")}${row("tPerMeter", "Rendimiento perforación", "t/m")}${row("totalTonnes", "Mineral total", "t")}${row("totalFill", "Relleno final", "m³")}${row("ph5", "Relleno / cierre", "h")}${row("days", "Duración total", "días")}${row("perDay", "Producción media", "t/día")}
  </tbody></table>
</div>`;

const panel = `
<section class="sim" aria-label="Controles del simulador">
  <div class="sim-bar">
    <button type="button" data-act="reset" aria-label="Volver al inicio">⏮</button>
    <button type="button" data-act="back" aria-label="Fase anterior">◀</button>
    <button type="button" data-act="play" aria-label="Reproducir">▶</button>
    <button type="button" data-act="next" aria-label="Fase siguiente">▶︎|</button>
    <input type="range" class="sim-time" min="0" max="${sim.total.hours.toFixed(1)}" step="0.1" value="${c0.start.toFixed(1)}" aria-label="Tiempo simulado en horas">
    <label class="sim-speed"><span>Velocidad</span><select data-act="speed"><option value="4">4 h/s</option><option value="12" selected>12 h/s</option><option value="24">24 h/s</option><option value="60">60 h/s</option></select></label>
  </div>
  <ol class="sim-phases">${M.PHASES.map((ph, i) => `<li data-ph="${i}">${ph.name}</li>`).join("")}</ol>
  <p class="sim-now" aria-live="polite"></p>
  <div class="sim-grid">
    <form class="sim-params">${controls}<button type="reset">Valores por defecto</button></form>
    ${results}
  </div>
</section>`;

const css = `<style>
.iso-stage{cursor:grab;touch-action:pan-y}
.iso-stage:active{cursor:grabbing}
.iso-stage [data-e]{transition:opacity .35s var(--anatomy-ease)}
.iso-stage [data-e]:not([data-on]){opacity:0;pointer-events:none}
.iso{--ore:#d39a45;--wood:#a8754a;--waste:#b5ad9c;--steel:#8fa3b8;--duct:#e2c25a;--equip:#f0b323;--equip-mix:30%;--ore-mix:20%;--wood-mix:16%;--waste-mix:16%;--steel-mix:14%;--duct-mix:22%}
.iso[data-theme="light"]{--ore:#c9852a;--wood:#9c6a3e;--waste:#8f8778;--steel:#5b7088;--duct:#c49a12;--equip:#d99a00;--equip-mix:42%;--ore-mix:26%;--wood-mix:20%;--waste-mix:20%;--steel-mix:18%;--duct-mix:30%}
.mat-ore{--mat:var(--ore);--mix:var(--ore-mix)}
.mat-wood{--mat:var(--wood);--mix:var(--wood-mix)}
.mat-fill{--mat:var(--waste);--mix:var(--waste-mix)}
.mat-steel{--mat:var(--steel);--mix:var(--steel-mix)}
.mat-duct{--mat:var(--duct);--mix:var(--duct-mix)}
.mat-equip{--mat:var(--equip);--mix:var(--equip-mix)}
[data-hot] .mat{--mix:calc(var(--ore-mix) * 2.2)}
[data-hot] .iso-edge{stroke:var(--anatomy-lit)}
.ghost>.iso-fill,.ghost>.iso-shade,.ghost>.iso-top{fill-opacity:.15}
.ghost>.iso-edge{stroke-dasharray:4 3}
.mat>.iso-fill{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-paper))}
.mat>.iso-top{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-top))}
[data-hot] .mat>.iso-top{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-lit-top))}
.mat>.iso-shade[data-shade="0"]{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-shade-0))}
.mat>.iso-shade[data-shade="1"]{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-shade-1))}
.mat>.iso-shade[data-shade="2"]{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-shade-2))}
.mat>.iso-shade[data-shade="3"]{fill:color-mix(in srgb,var(--mat) var(--mix),var(--anatomy-shade-3))}
.sim{margin-top:28px;display:grid;gap:14px;font-size:13px}
.sim button,.sim select,.sim input{font:inherit;color:var(--anatomy-strong)}
.sim button,.sim select{background:var(--anatomy-card);border:1px solid var(--anatomy-lo);border-radius:6px;padding:5px 10px;cursor:pointer}
.sim button:hover,.sim select:hover{border-color:var(--anatomy-mid)}
.sim button:focus-visible,.sim select:focus-visible,.sim input:focus-visible{outline:2px solid var(--anatomy-hi);outline-offset:2px}
.iso-stage:focus-visible{outline:1px dashed var(--anatomy-mid);outline-offset:4px}
.sim input[type=range]{accent-color:var(--anatomy-hi);width:100%;margin:0}
.sim-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.sim-bar .sim-time{flex:1 1 200px}
.sim-speed{display:flex;align-items:center;gap:6px;color:var(--anatomy-muted)}
.sim-phases{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none;font-family:var(--anatomy-mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase}
.sim-phases li{padding:3px 8px;border:1px solid var(--anatomy-faint);border-radius:999px;color:var(--anatomy-muted)}
.sim-phases li[data-on]{border-color:var(--anatomy-hi);color:var(--anatomy-strong)}
.sim-now{margin:0;color:var(--anatomy-strong);min-height:1.6em}
.sim-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:18px}
@media (min-width:760px){.sim-grid{grid-template-columns:minmax(0,5fr) minmax(0,6fr)}}
.sim-params{display:grid;gap:12px;align-content:start}
.sim-params fieldset{border:1px solid var(--anatomy-faint);border-radius:8px;margin:0;padding:8px 12px 12px;display:grid;gap:10px}
.sim-params legend{padding:0 6px;color:var(--anatomy-muted);font-family:var(--anatomy-mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase}
.sim-field{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center}
.sim-field input,.sim-field select{grid-column:1/-1}
.sim-field output{font-variant-numeric:tabular-nums;color:var(--anatomy-strong)}
.sim-params button[type=reset]{justify-self:start}
.sim-results{display:grid;gap:14px;align-content:start}
.sim-results table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.sim-results caption{text-align:left;padding-bottom:4px;color:var(--anatomy-muted);font-family:var(--anatomy-mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase}
.sim-results th{text-align:left;font-weight:400;padding:3px 0;border-top:1px solid var(--anatomy-faint)}
.sim-results td{text-align:right;padding:3px 0 3px 10px;border-top:1px solid var(--anatomy-faint);color:var(--anatomy-strong);white-space:nowrap}
.sim-results td:last-child{text-align:left;color:var(--anatomy-muted);width:3.4em}
.sim-results tr[data-on] th,.sim-results tr[data-on] td{color:var(--anatomy-lit);font-weight:600}
@media (prefers-reduced-motion: reduce){.iso-stage [data-e]{transition:none}}
</style>`;

const live = `
${inline("model.mjs")}
${inline("scene.mjs")}
const k = { iso, slabOf, cylinder, onTop, lineOnTop, segment, solidSvg, lineSvg, dotsSvg, fitProjection, boxCorners, haloOf, planOutline };
const stage = document.querySelector(".iso-stage");
const figure = stage.querySelector("svg");
const readout = document.querySelector("[data-readout]");
const form = document.querySelector(".sim-params");
const scrub = document.querySelector(".sim-time");
const playButton = document.querySelector('[data-act="play"]');
const speedSelect = document.querySelector('[data-act="speed"]');
const now = document.querySelector(".sim-now");
const phaseChips = [...document.querySelectorAll(".sim-phases li")];
const still = matchMedia("(prefers-reduced-motion: reduce)");
let sim, meta = [], nodes = [], slots = [], ghost = null, last = -1, t = ${c0.start + 0.01}, playing = false, visible = false, frame = 0, before = 0, touched = false;

function params() {
  const data = new FormData(form);
  const out = {};
  for (const q of PARAMS) out[q.id] = q.options ? data.get(q.id) : Number(data.get(q.id));
  return out;
}
const decimals = (q) => (q.step < 0.1 ? 2 : q.step < 1 ? 1 : 0);
function showParams() {
  for (const q of PARAMS) {
    if (q.options) continue;
    const out = form.querySelector('output[data-for="' + q.id + '"]');
    out.textContent = fmt(Number(form.elements[q.id].value), decimals(q)) + " " + q.unit;
  }
}
function setCell(key, value) {
  const cell = document.querySelector('[data-v="' + key + '"]');
  if (cell) cell.textContent = value;
}
function showResults() {
  setCell("adv", fmt(sim.adv, 2));
  setCell("S", fmt(sim.S, 1));
  setCell("holes", fmt(sim.holes));
  setCell("avgHole", fmt(sim.avgHole, 1));
  setCell("drilled", fmt(sim.drilled));
  setCell("pf", fmt(sim.pf, 2) + " (" + fmt(sim.pfTonne, 2) + " kg/t)");
  setCell("explosive", fmt(sim.explosive));
  setCell("tonnes", fmt(sim.tonnes));
  setCell("cycles", fmt(sim.cycles) + " × " + fmt(sim.bucket, 1) + " t");
  const slotOpenH = sim.steps[0].hours;
  setCell("ph0", fmt(slotOpenH, 1));
  for (let i = 1; i <= 4; i++) setCell("ph" + i, fmt(sim.roundHours[i], 1));
  setCell("cycle", fmt(sim.roundHours.slice(1).reduce((a, b) => a + b, 0), 1));
  setCell("NR", fmt(sim.NR));
  setCell("slotTonnes", fmt(sim.slotTonnes));
  setCell("ringDrilled", fmt(sim.ringDrilled));
  setCell("ringExplosive", fmt(sim.ringExplosive));
  setCell("ringTonnes", fmt(sim.ringTonnes));
  setCell("drillAll", fmt(sim.drillAll, 1));
  setCell("nDraw", fmt(sim.nDraw));
  setCell("totalDrilled", fmt(sim.total.drilled));
  setCell("tPerMeter", fmt(sim.total.tPerMeter, 1));
  setCell("totalTonnes", fmt(sim.total.tonnes));
  setCell("totalFill", fmt(sim.total.fill));
  setCell("ph5", fmt(sim.fillHours, 1));
  setCell("days", fmt(sim.total.days, 1));
  setCell("perDay", fmt(sim.total.perDay));
}
function rebuild() {
  const share = sim ? t / sim.total.hours : t;
  sim = simulate(params());
  const scene = buildScene(k, sim);
  figure.innerHTML = scene.body;
  meta = scene.meta;
  nodes = [...figure.querySelectorAll("[data-e]")];
  slots = [...figure.querySelectorAll("[data-slot]:not([data-slot=ghost])")];
  ghost = figure.querySelector('[data-slot="ghost"]');
  scrub.max = sim.total.hours.toFixed(1);
  if (sim && share <= 1) t = share * sim.total.hours;
  last = -1;
  showParams();
  showResults();
  draw();
}
function draw() {
  scrub.value = t.toFixed(1);
  const index = stepAt(sim, t);
  const info = progress(sim, index);
  const day = t / sim.p.hoursDay;
  const st = info.step;
  readout.textContent = st.ph === 5
    ? "relleno · día " + fmt(day, 1)
    : st.r === 0
      ? "slot · " + info.phase.name + " · día " + fmt(day, 1)
      : "anillo " + st.r + "/" + sim.NR + " · " + info.phase.name + " · día " + fmt(day, 1);
  stage.setAttribute("aria-valuenow", t.toFixed(1));
  stage.setAttribute("aria-valuetext", readout.textContent);
  if (index === last) return;
  last = index;
  const c = { s: st.s, r: st.r, x: st.x, ph: st.ph };
  nodes.forEach((node, i) => {
    const v = shown(meta[i][0], meta[i][1], meta[i][2], c);
    node.toggleAttribute("data-on", v > 0);
    node.toggleAttribute("data-hot", v === 2);
  });
  slots.forEach((slot, s) => { slot.innerHTML = s === st.s ? equipSvg(k, sim, c) : ""; });
  ghost.innerHTML = ghostSvg(k, sim, c);
  phaseChips.forEach((chip, i) => chip.toggleAttribute("data-on", i === st.ph));
  document.querySelectorAll(".sim-results tr[data-row]").forEach((tr) => tr.toggleAttribute("data-on", tr.dataset.row === "ph" + st.ph));
  const where = st.ph === 5
    ? " del tajeo abierto"
    : st.r === 0
      ? " del slot (cara libre) en toda la altura del tajeo"
      : " del anillo " + st.r + " de " + sim.NR + " (" + sim.p.ns + (sim.p.ns === 1 ? " subnivel)" : " subniveles a la vez)");
  now.textContent = info.phase.long + where + " · " + fmt(st.hours, 1) + " h · "
    + fmt(info.broken) + " t quebradas y " + fmt(info.tonnes) + " t extraídas por las estocadas.";
}
function tick(time) {
  frame = 0;
  if (!playing || !visible) return;
  const dt = before ? Math.min((time - before) / 1000, 0.1) : 0;
  before = time;
  t = Math.min(sim.total.hours, t + dt * Number(speedSelect.value));
  draw();
  if (t >= sim.total.hours) { setPlaying(false); return; }
  frame = requestAnimationFrame(tick);
}
function setPlaying(on) {
  playing = on;
  playButton.textContent = on ? "❚❚" : "▶";
  playButton.setAttribute("aria-label", on ? "Pausar" : "Reproducir");
  before = 0;
  if (on && t >= sim.total.hours) t = 0;
  if (on && !frame) frame = requestAnimationFrame(tick);
}
const jump = (delta) => {
  const index = Math.max(0, Math.min(sim.steps.length - 1, stepAt(sim, t) + delta));
  t = sim.steps[index].start + 0.01;
  draw();
};
const hold = () => { touched = true; setPlaying(false); };
document.querySelector(".sim-bar").addEventListener("click", (event) => {
  const act = event.target.closest("button")?.dataset.act;
  if (!act) return;
  if (act === "play") { touched = true; setPlaying(!playing); return; }
  hold();
  if (act === "reset") { t = 0; draw(); }
  if (act === "back") jump(-1);
  if (act === "next") jump(1);
});
scrub.addEventListener("input", () => { hold(); t = Number(scrub.value); draw(); });
let timer = 0;
form.addEventListener("input", () => { showParams(); clearTimeout(timer); timer = setTimeout(rebuild, 120); });
form.addEventListener("reset", () => setTimeout(rebuild, 0));
const fromPointer = (event) => {
  const b = figure.getBoundingClientRect();
  const share = Math.min(1, Math.max(0, ((event.clientX - b.left) / b.width - 0.08) / 0.84));
  t = share * sim.total.hours;
  draw();
};
stage.addEventListener("pointerdown", (event) => { hold(); stage.setPointerCapture(event.pointerId); fromPointer(event); });
stage.addEventListener("pointermove", (event) => { if (stage.hasPointerCapture(event.pointerId)) fromPointer(event); });
stage.addEventListener("keydown", (event) => {
  const moves = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
  if (event.key in moves) { event.preventDefault(); hold(); jump(moves[event.key]); }
  else if (event.key === "Home") { event.preventDefault(); hold(); t = 0; draw(); }
  else if (event.key === "End") { event.preventDefault(); hold(); t = sim.total.hours; draw(); }
  else if (event.key === " ") { event.preventDefault(); touched = true; setPlaying(!playing); }
});
new IntersectionObserver((entries) => {
  visible = entries[entries.length - 1].isIntersecting;
  if (visible && !touched && !still.matches && !playing) setPlaying(true);
  if (visible && playing && !frame) { before = 0; frame = requestAnimationFrame(tick); }
}, { rootMargin: "120px 0px" }).observe(stage);
sim = simulate(params());
meta = ${JSON.stringify(scene.meta)};
nodes = [...figure.querySelectorAll("[data-e]")];
slots = [...figure.querySelectorAll("[data-slot]:not([data-slot=ghost])")];
ghost = figure.querySelector('[data-slot="ghost"]');
last = -1;
showParams();
showResults();
draw();
`;

const plate = k.plateHtml({
  fig: "Fig 1",
  title: "Sublevel stoping (taladros largos)",
  hint: "Arrastra o usa ← →",
  readout: `anillo ${c0.r}/${sim.NR} · ${M.PHASES[c0.ph].name} · día ${M.fmt((c0.start + 0.01) / sim.p.hoursDay, 1)}`,
  keys: [
    { mark: "lit", label: "Elemento activo en la fase actual (abanico, pila o equipo)" },
    { mark: "raised", label: "Mineral por subnivel y mineral quebrado en la zanja" },
    { mark: "flat", label: "Pilares de roca, estocadas de carguío y relleno posterior" },
    { mark: "blue", label: "Ventilación del subnivel y tubería de relleno" },
    { mark: "green", label: "Ruta de acarreo del scoop (LHD) hacia el echadero" },
    { mark: "dashed", label: "Subniveles superiores y pilar de corona transparentes" },
  ],
  caption:
    "Simulador de un tajeo abierto por subniveles (sublevel stoping) con perforación de taladros largos en abanico. En cada subnivel se labra una galería de perforación a lo largo del rumbo y se abre una chimenea de cara libre (slot raise) en el extremo para formar el corte de arranque (slot). Primero se abre el slot en toda la altura desde una sola chimenea; luego un jumbo radial por subnivel perfora los abanicos por adelantado, mientras el scoop limpia el disparo anterior, y cada anillo se dispara a la vez en todos los subniveles, en retirada hacia el acceso; el mineral quebrado cae por gravedad al fondo de la zanja recolectora y un scoop (LHD) lo carga de forma segura desde las estocadas del nivel de extracción hacia el echadero con parrilla. Flanquean el tajeo los pilares laterales y el pilar de corona superior, y al terminar puede rellenarse con pasta o roca para recuperar pilares. Valores ilustrativos: mueve los controles para explorar el ciclo.",
  body: `${css}<div class="iso-stage" tabindex="0" role="slider" aria-label="Tiempo del ciclo de minado: las flechas pasan de una fase a otra y la barra espaciadora reproduce o pausa" aria-valuemin="0" aria-valuemax="${sim.total.hours.toFixed(1)}" aria-valuenow="${c0.start.toFixed(1)}">${svg}</div>`,
});

// Los simuladores se publican solo en tema claro.
const themes = ["light"];
for (const theme of themes) {
  const file = "sublevel-simulador.html";
  const html = k
    .pageHtml({ title: "Simulador de sublevel stoping", theme, body: plate + panel, script: kitScript() + live, width: 880 })
    .replace('<html lang="en">', '<html lang="es">');
  writeFileSync(join(HERE, file), html);
  console.log("wrote", file, "·", scene.meta.length, "piezas ·", sim.steps.length, "pasos ·", M.fmt(sim.total.days, 1), "días ·", M.fmt(sim.total.tonnes), "t");
}
