// Modelo puro del simulador de tajeo abierto por subniveles (sublevel stoping) con taladros largos en abanico.
// No dibuja nada: recibe parámetros y devuelve la geometría, el ciclo de minado con tiempos y los totales.
// La página lo ejecuta en el navegador cada vez que cambia un control, así que todo número sale de aquí.
// Las cifras son valores ilustrativos de manual ( referencias/mineria.md, Exsa, Hamrin ), útiles para enseñar.

export const PARAMS = [
  { id: "L", group: "Geometría del tajeo", label: "Largo del tajeo", unit: "m", min: 25, max: 75, step: 1, value: 45 },
  { id: "W", group: "Geometría del tajeo", label: "Ancho del tajeo (potencia)", unit: "m", min: 6, max: 20, step: 0.5, value: 12 },
  { id: "hs", group: "Geometría del tajeo", label: "Separación entre subniveles", unit: "m", min: 15, max: 30, step: 1, value: 20 },
  { id: "ns", group: "Geometría del tajeo", label: "Subniveles de perforación", unit: "", min: 1, max: 3, step: 1, value: 2 },
  { id: "diam", group: "Perforación y voladura", label: "Diámetro de taladro", options: [["64", "64 mm (2,5\")"], ["76", "76 mm (3,0\")"], ["89", "89 mm (3,5\")"], ["102", "102 mm (4,0\")"]], value: "76" },
  { id: "burden", group: "Perforación y voladura", label: "Burden entre abanicos", unit: "m", min: 1.5, max: 3.2, step: 0.1, value: 2.2 },
  { id: "toe", group: "Perforación y voladura", label: "Espaciamiento de fondo", unit: "m", min: 1.8, max: 4.0, step: 0.1, value: 2.8 },
  { id: "rock", group: "Roca y mineral", label: "Calidad de la roca", options: [["dura", "Dura"], ["intermedia", "Intermedia"], ["suave", "Suave"]], value: "intermedia" },
  { id: "rho", group: "Roca y mineral", label: "Densidad del mineral", unit: "t/m³", min: 2.4, max: 3.6, step: 0.05, value: 2.9 },
  { id: "scoop", group: "Carguío, relleno y turnos", label: "Scoop (LHD) en extracción", options: [["4.1", "4,1 yd³"], ["6", "6,0 yd³"], ["8", "8,0 yd³"], ["10", "10,0 yd³"]], value: "6" },
  { id: "backfill", group: "Carguío, relleno y turnos", label: "Relleno final del tajeo", options: [["pasta", "Relleno en pasta"], ["roca", "Relleno detrítico (roca)"], ["vacio", "Sin relleno (abierto)"]], value: "pasta" },
  { id: "hoursDay", group: "Carguío, relleno y turnos", label: "Horas efectivas por día", unit: "h", min: 8, max: 20, step: 1, value: 16 },
];

export const DEFAULTS = Object.fromEntries(PARAMS.map((p) => [p.id, p.value]));

// Por calidad de roca: velocidad neta de perforación de taladros largos (m/min a 76 mm),
// factor de carga base (kg/m³ con burden 2,2 m, espaciamiento 2,8 m y 76 mm) y espaciamiento de cables en caja techo.
// En taladros largos el factor de carga típico es 0,25–0,45 kg/t; con 2,9 t/m³ estos valores dan 0,29–0,45 kg/t.
export const ROCKS = {
  dura: { name: "dura", drill: 0.55, pf: 1.3, cable: 2.4 },
  intermedia: { name: "intermedia", drill: 0.72, pf: 1.05, cable: 2.0 },
  suave: { name: "suave", drill: 0.90, pf: 0.85, cable: 1.6 },
};

export const PHASES = [
  { id: "slot", name: "slot / cara libre", long: "Apertura de chimenea y slot (cara libre)" },
  { id: "perf", name: "perforación", long: "Perforación adelantada (lo que excede la limpieza)" },
  { id: "blast", name: "voladura", long: "Carguío y disparo del anillo en todos los subniveles" },
  { id: "vent", name: "ventilación", long: "Ventilación y caída de mineral a la zanja" },
  { id: "muck", name: "carguío", long: "Extracción con scoop por estocadas de carguío" },
  { id: "fill", name: "relleno", long: "Relleno posterior de la cámara abierta" },
];

export const YD3 = 0.7646; // m³ por yarda cúbica
export const SWELL = 1.45; // esponjamiento del mineral quebrado en la zanja
export const BUCKET_FILL = 0.85; // factor de llenado del cucharón del LHD
export const SCOOP_SPEED = 110; // m/min, velocidad media del scoop en nivel de extracción
export const SCOOP_FIXED = 2.5; // min por ciclo: carga en la estocada, maniobras y descarga en la parrilla
export const FILL_SHARE = 0.94; // fracción del vacío ocupada por el relleno
export const SLOT_RAISE = 1.8; // m, lado de la chimenea de cara libre (slot raise)
export const CROWN = 4.0; // m, espesor del pilar de corona superior
export const RIB = 3.5; // m, espesor del pilar lateral (rib pillar)
export const TROUGH_H = 4.2; // m, altura de la zanja recolectora y nivel de extracción

const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;

export function simulate(input = {}) {
  const p = { ...DEFAULTS, ...input };
  const rock = ROCKS[p.rock] || ROCKS.intermedia;
  const diamMm = Number(p.diam) || 76;
  const scoopM3 = Number(p.scoop) * YD3;

  // Galería de perforación en cada subnivel (centrada en la potencia).
  const wDrift = Math.min(4.2, round(p.W * 0.42, 1));
  const hDrift = 3.6;

  // El extremo +x aloja la chimenea y el corte de arranque (slot); el resto se divide en abanicos en retirada.
  const slotW = round(Math.min(4.5, Math.max(3.0, p.burden * 1.6)), 2);
  const NR = Math.max(4, Math.round((p.L - slotW) / p.burden));
  const adv = (p.L - slotW) / NR;
  const NX = NR + 1; // NR abanicos de producción + 1 bloque de slot en x = NX - 1

  // Geometría del abanico de taladros largos en un subnivel (sección W × hs menos la galería de perforación).
  const S = p.W * p.hs - wDrift * hDrift;
  const fanArc = p.W + 2 * (p.hs - hDrift);
  const holes = Math.max(7, Math.ceil(fanArc / p.toe) + 2);
  const avgHole = 0.58 * (p.hs - hDrift) + 0.42 * Math.hypot(p.W / 2, p.hs - hDrift);
  const drilled = holes * avgHole;

  // Velocidad efectiva de perforación y factor de carga ajustados por diámetro, burden y espaciamiento.
  const drillRate = rock.drill * (76 / diamMm) ** 0.35;
  const pf = rock.pf * (2.2 / p.burden) ** 0.3 * (2.8 / p.toe) ** 0.25 * (diamMm / 76) ** 0.18;
  const pfTonne = pf / p.rho;

  // Volumen, tonelaje y explosivo por abanico disparado.
  const volume = S * adv;
  const tonnes = volume * p.rho;
  const explosive = volume * pf;

  // Cables de sostenimiento en la caja techo por fila.
  const cables = Math.max(2, Math.round(p.hs / rock.cable)) * Math.max(1, Math.round(adv / rock.cable));

  // Apertura del slot: una sola chimenea de cara libre en toda la altura del tajeo y su ensanche con taladros
  // paralelos desde cada subnivel, a todo el ancho W.
  const slotVol = S * slotW * p.ns;
  const slotTonnes = slotVol * p.rho;
  const slotHoles = Math.max(14, Math.ceil((p.W * 2.4) / Math.min(1.4, p.burden * 0.65)));
  const slotDrilledLevel = slotHoles * (p.hs - hDrift * 0.5);
  const slotDrilled = slotDrilledLevel * p.ns;

  // Un anillo de retirada son los abanicos de todos los subniveles en el mismo x, disparados juntos.
  const ringTonnes = tonnes * p.ns;
  const ringDrilled = drilled * p.ns;
  const ringExplosive = explosive * p.ns;

  // Estocadas de carguío (drawpoints) en el nivel de extracción (espaciadas cada ~10 a 12 m).
  const nDraw = Math.max(3, Math.round(p.L / 11));
  const drawStep = p.L / nDraw;
  const drawpoints = Array.from({ length: nDraw }, (_, i) => ({
    i,
    x: (i + 0.5) * drawStep,
    w: Math.min(3.6, drawStep * 0.42),
  }));

  // Paneles a lo largo del rumbo: 0 .. NR-1 son abanicos de producción, NX-1 es el slot en el extremo +x.
  const panels = Array.from({ length: NX }, (_, i) => {
    const isSlot = i === NX - 1;
    const x0 = isSlot ? p.L - slotW : i * adv;
    const x1 = isSlot ? p.L : (i + 1) * adv;
    const xm = (x0 + x1) / 2;
    const dp = Math.min(nDraw - 1, Math.max(0, Math.floor((xm / p.L) * nDraw)));
    return { i, isSlot, x0, x1, xm, dp };
  });

  const orePass = { x: p.L + 3.2, y: p.W + 3.8, w: 1.8, d: 1.8 };
  const slotRaise = { x: p.L - slotW * 0.65, y: 0.35, w: SLOT_RAISE, d: SLOT_RAISE };

  const bucket = (scoopM3 * BUCKET_FILL * p.rho) / SWELL;
  const cycles = Math.ceil(ringTonnes / bucket);
  const slotCycles = Math.ceil(slotTonnes / bucket);

  const haulDist = (i) => {
    const dp = drawpoints[panels[i].dp];
    return Math.max(10, orePass.x - dp.x) + 8;
  };

  // Un jumbo radial por subnivel perfora en paralelo y por adelantado: mientras el scoop limpia un anillo ya se
  // perforan los siguientes, así que en el ciclo solo cuenta la parte de la perforación que excede la limpieza anterior.
  const drillAll = (drilled / drillRate + holes * 1.1) / 60 + 0.75;
  const fanHours = (i, before) => {
    const cycle = SCOOP_FIXED + (2 * haulDist(i)) / SCOOP_SPEED;
    return [
      0,
      Math.max(0.5, drillAll - before),
      (ringDrilled * 0.42) / 60 + 1.0,
      1.0,
      (cycles * cycle) / 60,
    ];
  };

  const slotHours = (i) => {
    const cycle = SCOOP_FIXED + (2 * haulDist(i)) / SCOOP_SPEED;
    const openH = slotDrilledLevel / drillRate / 60 + 5.5;
    return [openH, 0, 0, 1.2, (slotCycles * cycle) / 60];
  };

  // Relleno posterior de todo el tajeo al terminar los subniveles (o cierre con tapones si queda vacío).
  const voidVol = p.L * p.W * (p.ns * p.hs) * FILL_SHARE;
  const totalFill = p.backfill === "vacio" ? 0 : p.backfill === "roca" ? voidVol * 0.9 : voidVol;
  const fillRate = p.backfill === "pasta" ? 110 : p.backfill === "roca" ? 75 : 0;
  const fillDrain = p.backfill === "pasta" ? 28 : p.backfill === "roca" ? 8 : 6;
  const fillHours = fillRate > 0 ? totalFill / fillRate + fillDrain : fillDrain;

  // Secuencia: se abre y limpia el slot en toda la altura (r = 0, x = NX - 1) y luego se disparan los NR anillos
  // en retirada hacia −x (r = 1 .. NR), cada uno con los abanicos de todos los subniveles a la vez.
  // s = ns − 1 en todos los pasos: los equipos de todos los subniveles se dibujan sobre el subnivel más alto.
  const steps = [];
  let t = 0;
  const s = p.ns - 1;
  const sh = slotHours(NX - 1);
  for (const ph of [0, 3, 4]) {
    steps.push({ s, r: 0, x: NX - 1, ph, start: t, hours: sh[ph], tonnes: ph === 4 ? slotTonnes : 0 });
    t += sh[ph];
  }
  let before = sh[4];
  for (let r = 1; r <= NR; r++) {
    const x = NX - 1 - r;
    const fh = fanHours(x, before);
    for (const ph of [1, 2, 3, 4]) {
      steps.push({ s, r, x, ph, start: t, hours: fh[ph], tonnes: ph === 4 ? ringTonnes : 0 });
      t += fh[ph];
    }
    before = fh[4];
  }
  steps.push({ s, r: NR, x: 0, ph: 5, start: t, hours: fillHours, tonnes: 0 });
  t += fillHours;

  const sublevelTonnes = slotTonnes / p.ns + tonnes * NR;
  const sublevelDrilled = slotDrilledLevel + drilled * NR;
  const mid = Math.max(1, Math.floor(NR / 2));
  const total = {
    tonnes: slotTonnes + ringTonnes * NR,
    drilled: slotDrilled + ringDrilled * NR,
    fill: totalFill,
    hours: t,
    days: t / p.hoursDay,
  };
  total.perDay = total.tonnes / total.days;
  total.tPerMeter = total.tonnes / total.drilled;
  total.fillPerTonne = total.fill / total.tonnes;

  return {
    p, rock, diamMm, wDrift, hDrift, slotW, NR, NX, adv, S, holes, avgHole, drilled, drillRate,
    pf, pfTonne, volume, tonnes, explosive, cables, slotVol, slotTonnes, slotHoles, slotDrilled,
    nDraw, drawpoints, panels, orePass, slotRaise, bucket, cycles, slotCycles, drillAll,
    ringTonnes, ringDrilled, ringExplosive, sublevelTonnes, sublevelDrilled, fillHours, steps, total,
    roundHours: [0, 1, 2, 3, 4].map((ph) => (steps.find((st) => st.r === mid && st.ph === ph) || { hours: 0 }).hours),
  };
}

// El paso del ciclo que corre en la hora t.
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

// Lo que se ve en un paso: anillos disparados, mineral quebrado/extraído y estado del tajeo.
export function progress(sim, index) {
  const step = sim.steps[index];
  const { s, r, x, ph } = step;
  let extracted = 0;
  let broken = 0;
  for (let i = 0; i <= index; i++) {
    const st = sim.steps[i];
    if (st.ph === 4) extracted += st.tonnes;
    if (st.ph === 0 || st.ph === 2) broken += st.r === 0 ? sim.slotTonnes : sim.ringTonnes;
  }
  const fansDone = (Math.max(0, r - 1) + (r > 0 && ph >= 2 ? 1 : 0)) * sim.p.ns;
  const fill = ph === 5 ? sim.total.fill : 0;
  return {
    step,
    phase: PHASES[ph],
    fansDone,
    broken: Math.max(broken, extracted),
    tonnes: extracted,
    fill,
    day: (step.start + step.hours) / sim.p.hoursDay,
    x,
  };
}

export const fmt = (v, d = 0) => round(v, d).toLocaleString("es", { minimumFractionDigits: d, maximumFractionDigits: d });
