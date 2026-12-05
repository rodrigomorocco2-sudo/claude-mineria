// Modelo puro del simulador de almacenamiento provisional (shrinkage stoping) convencional:
// cortes horizontales que suben desde un corte de base, perforación hacia arriba con stoper desde la carga,
// jalado parcial del esponjamiento por los buzones después de cada disparo y vaciado final del tajeo.
// No dibuja nada: recibe parámetros y devuelve la geometría, los pasos con su hora y duración, y los totales.
// Cifras típicas de manual para minería convencional en vetas angostas: útiles para enseñar, no para diseñar.

export const PARAMS = [
  { id: "L", group: "Geometría", label: "Largo del tajeo", unit: "m", min: 30, max: 80, step: 1, value: 45 },
  { id: "W", group: "Geometría", label: "Potencia de la veta", unit: "m", min: 1.2, max: 6, step: 0.1, value: 2.4 },
  { id: "Hs", group: "Geometría", label: "Altura entre niveles", unit: "m", min: 30, max: 60, step: 1, value: 40 },
  { id: "hc", group: "Geometría", label: "Altura de corte", unit: "m", min: 1.5, max: 3, step: 0.1, value: 2.2 },
  { id: "sec", group: "Geometría", label: "Largo por disparo", unit: "m", min: 5, max: 12, step: 0.5, value: 7.5 },
  { id: "rock", group: "Roca y mineral", label: "Calidad de la roca", options: [["dura", "Dura"], ["intermedia", "Intermedia"], ["suave", "Suave"]], value: "dura" },
  { id: "rho", group: "Roca y mineral", label: "Densidad del mineral", unit: "t/m³", min: 2.5, max: 4, step: 0.05, value: 2.9 },
  { id: "swell", group: "Roca y mineral", label: "Esponjamiento", unit: "%", min: 30, max: 60, step: 1, value: 40 },
  { id: "drill", group: "Perforación y extracción", label: "Perforadora", options: [["stoper", "Stoper"], ["jackleg", "Jackleg"]], value: "stoper" },
  { id: "machines", group: "Perforación y extracción", label: "Perforadoras en el tajeo", unit: "", min: 1, max: 3, step: 1, value: 2 },
  { id: "chute", group: "Perforación y extracción", label: "Distancia entre buzones", unit: "m", min: 5, max: 12, step: 0.5, value: 7.5 },
  { id: "draw", group: "Perforación y extracción", label: "Capacidad de extracción", unit: "t/h", min: 10, max: 80, step: 1, value: 30 },
  { id: "hoursDay", group: "Turnos", label: "Horas efectivas por día", unit: "h", min: 8, max: 20, step: 1, value: 16 },
];

export const DEFAULTS = Object.fromEntries(PARAMS.map((p) => [p.id, p.value]));

// Por calidad de roca: malla de perforación (burden × espaciamiento), penetración de una jackleg (m/min),
// factor de carga (kg/t) y si las cajas se sostienen solas mientras el tajeo queda abierto y lleno de carga.
export const ROCKS = {
  dura: { name: "dura", B: 0.6, Sp: 0.7, rate: 0.25, pf: 0.45, stable: true },
  intermedia: { name: "intermedia", B: 0.7, Sp: 0.8, rate: 0.35, pf: 0.36, stable: true },
  suave: { name: "suave", B: 0.8, Sp: 0.9, rate: 0.45, pf: 0.28, stable: false },
};

export const DRILLS = {
  stoper: { name: "stoper", factor: 1.15, angle: 75 },
  jackleg: { name: "jackleg", factor: 1, angle: 65 },
};

export const PHASES = [
  { id: "perf", name: "perforación", long: "Perforación de taladros hacia arriba desde la carga" },
  { id: "blast", name: "voladura", long: "Carguío de explosivos y voladura del corte" },
  { id: "vent", name: "ventilación", long: "Ventilación por las chimeneas y espera de gases" },
  { id: "scale", name: "desatado", long: "Desatado del techo y nivelación de la carga" },
  { id: "pull", name: "jalado", long: "Jalado del esponjamiento por los buzones" },
  { id: "empty", name: "vaciado", long: "Vaciado final del mineral almacenado" },
];

export const SILL = 4; // m, puente de base entre la galería de transporte y el tajeo
export const CROWN = 3; // m, pilar de corona bajo el nivel superior
export const EFF = 0.9; // eficiencia del disparo
export const SETUP = 2; // min por taladro: emboquillado, cambio de barra y reposición de la pierna

const roundTo = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;

export function simulate(input = {}) {
  const p = { ...DEFAULTS, ...input };
  const rock = ROCKS[p.rock] || ROCKS.dura;
  const drill = DRILLS[p.drill] || DRILLS.stoper;
  const sw = p.swell / 100;

  // Espacio de trabajo entre la carga y el techo: debe alcanzar para perforar y para recibir el esponjamiento del disparo.
  const head = Math.max(2, p.hc * sw + 0.9);
  const nz = Math.max(3, Math.floor((p.Hs - SILL - CROWN - head) / p.hc));
  const NX = Math.max(3, Math.round(p.L / p.sec));
  const sec = p.L / NX;
  const sections = Array.from({ length: NX }, (_, i) => ({ i, x0: i * sec, x1: (i + 1) * sec }));
  const nChutes = Math.max(2, Math.round(p.L / p.chute));
  const chutes = Array.from({ length: nChutes }, (_, i) => ((i + 0.5) * p.L) / nChutes);

  // Un disparo: un tramo del techo de largo `sec`, toda la potencia, una altura de corte.
  const area = sec * p.W;
  const rows = Math.max(1, Math.ceil(p.W / rock.B));
  const cols = Math.max(1, Math.ceil(sec / rock.Sp));
  const holes = rows * cols;
  const hole = p.hc / (EFF * Math.sin((drill.angle * Math.PI) / 180));
  const drilled = holes * hole;
  const tonnes = area * p.hc * p.rho;
  const explosive = tonnes * rock.pf;
  const pull = (tonnes * sw) / (1 + sw);
  const rate = rock.rate * drill.factor;

  const hours = [
    (drilled / rate + holes * SETUP) / 60 / p.machines + 0.5,
    (holes * 2) / 60 + 0.5,
    1,
    0.5 + area / 60 + 0.5,
    pull / p.draw,
  ];
  const cycle = hours.reduce((a, b) => a + b, 0);

  // Secuencia: corte por corte desde abajo; en cada corte, tramo por tramo desde el extremo +x hacia −x.
  // Al terminar el último corte se vacía el tajeo, un corte de carga a la vez desde arriba.
  const steps = [];
  let t = 0;
  for (let s = 0; s < nz; s++) {
    for (let r = 0; r < NX; r++) {
      const x = NX - 1 - r;
      hours.forEach((h, ph) => {
        steps.push({ s, r, x, ph, start: t, hours: h });
        t += h;
      });
    }
  }
  const sliceStored = (tonnes * NX) / (1 + sw);
  const emptyHours = sliceStored / p.draw;
  for (let k = 0; k < nz; k++) {
    steps.push({ s: nz - 1, r: k, x: 0, ph: 5, start: t, hours: emptyHours });
    t += emptyHours;
  }

  const sliceTonnes = tonnes * NX;
  const total = { tonnes: sliceTonnes * nz, hours: t, days: t / p.hoursDay };
  total.pulled = pull * NX * nz;
  total.stored = total.tonnes - total.pulled;
  total.pulledShare = total.pulled / total.tonnes;
  total.miningDays = (t - nz * emptyHours) / p.hoursDay;
  total.emptyDays = (nz * emptyHours) / p.hoursDay;
  total.perDay = total.tonnes / total.days;
  total.drilled = drilled * NX * nz;

  return {
    p, rock, drill, sw, head, nz, NX, sec, sections, nChutes, chutes,
    area, rows, cols, holes, hole, drilled, tonnes, explosive, pull, hours, cycle,
    sliceTonnes, sliceStored, emptyHours, steps, total,
    stopeTop: head + nz * p.hc,
  };
}

// El paso que corre en la hora t.
export function stepAt(sim, t) {
  const { steps } = sim;
  if (t <= 0) return 0;
  let lo = 0, hi = steps.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (steps[mid].start <= t) lo = mid; else hi = mid - 1;
  }
  return lo;
}

// Nivel del techo y de la carga en cada tramo durante un paso. El tajeo empieza con el corte de base abierto
// (altura `head`, sin carga). Antes del corte s el techo está en head + s·hc y la carga en s·hc; al disparar,
// el techo sube un corte y la carga crece con el esponjamiento; el jalado la devuelve a (s + 1)·hc.
export function levels(sim, index) {
  const { NX, head, sw, nz } = sim;
  const hc = sim.p.hc;
  const st = sim.steps[index];
  const back = new Array(NX), muck = new Array(NX);
  if (st.ph === 5) {
    const top = Math.max(0, (nz - st.r - 1) * hc);
    for (let x = 0; x < NX; x++) { back[x] = head + nz * hc; muck[x] = top; }
    return { back, muck, st };
  }
  for (let x = 0; x < NX; x++) {
    const done = x > st.x;
    const s = st.s + (done ? 1 : 0);
    back[x] = head + s * hc;
    muck[x] = s * hc;
    if (x === st.x && st.ph >= 1) {
      back[x] = head + (st.s + 1) * hc;
      muck[x] = st.ph === 4 ? (st.s + 1) * hc : st.s * hc + hc * (1 + sw);
    }
  }
  return { back, muck, st };
}

// Toneladas quebradas, extraídas y guardadas en el tajeo al terminar un paso.
export function progress(sim, index) {
  const st = sim.steps[index];
  const rounds = st.ph === 5 ? sim.nz * sim.NX : st.s * sim.NX + st.r + (st.ph >= 1 ? 1 : 0);
  const pulls = st.ph === 5 ? sim.nz * sim.NX : st.s * sim.NX + st.r + (st.ph >= 4 ? 1 : 0);
  const broken = rounds * sim.tonnes;
  let out = pulls * sim.pull;
  if (st.ph === 5) out += (st.r + 1) * sim.sliceStored;
  return { st, phase: PHASES[st.ph], broken, out, stored: broken - out, day: (st.start + st.hours) / sim.p.hoursDay };
}

export const fmt = (v, d = 0) => roundTo(v, d).toLocaleString("es", { minimumFractionDigits: d, maximumFractionDigits: d });
