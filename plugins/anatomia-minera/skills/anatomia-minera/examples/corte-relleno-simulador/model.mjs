// Modelo puro del simulador de corte y relleno ascendente (overhand cut and fill) mecanizado,
// con perforación horizontal (breasting), scoop al echadero y relleno hidráulico.
// No dibuja nada: recibe parámetros y devuelve la geometría, el ciclo de minado con tiempos y los totales.
// La página lo ejecuta en el navegador cada vez que cambia un control, así que todo sale de aquí.
// Las cifras son valores típicos de manual (Exsa, Hamrin, fichas de equipos), útiles para enseñar, no para diseñar.

export const PARAMS = [
  { id: "L", group: "Geometría", label: "Largo del tajeo", unit: "m", min: 20, max: 80, step: 1, value: 40 },
  { id: "W", group: "Geometría", label: "Potencia de la veta", unit: "m", min: 3, max: 12, step: 0.5, value: 6 },
  { id: "h", group: "Geometría", label: "Altura de tajada", unit: "m", min: 2.5, max: 4.5, step: 0.1, value: 3.5 },
  { id: "nz", group: "Geometría", label: "Tajadas", unit: "", min: 3, max: 7, step: 1, value: 5 },
  { id: "rock", group: "Roca y mineral", label: "Calidad de la roca", options: [["dura", "Dura"], ["intermedia", "Intermedia"], ["suave", "Suave"]], value: "intermedia" },
  { id: "rho", group: "Roca y mineral", label: "Densidad del mineral", unit: "t/m³", min: 2.4, max: 3.6, step: 0.05, value: 2.8 },
  { id: "bar", group: "Perforación y limpieza", label: "Longitud de barra", unit: "m", min: 2.4, max: 4.3, step: 0.1, value: 3.7 },
  { id: "scoop", group: "Perforación y limpieza", label: "Scoop (LHD)", options: [["2.2", "2,2 yd³"], ["3.5", "3,5 yd³"], ["4.1", "4,1 yd³"], ["6", "6,0 yd³"]], value: "4.1" },
  { id: "fillRate", group: "Relleno y turnos", label: "Caudal de relleno", unit: "m³/h", min: 30, max: 150, step: 5, value: 80 },
  { id: "drain", group: "Relleno y turnos", label: "Drenaje del relleno", unit: "h", min: 12, max: 72, step: 2, value: 24 },
  { id: "hoursDay", group: "Relleno y turnos", label: "Horas efectivas por día", unit: "h", min: 8, max: 20, step: 1, value: 16 },
];

export const DEFAULTS = Object.fromEntries(PARAMS.map((p) => [p.id, p.value]));

// Por calidad de roca: dt y C de la fórmula de Exsa para el número de taladros, penetración del jumbo,
// eficiencia del disparo, factor de carga, espaciamiento de pernos y si lleva malla en la caja techo.
export const ROCKS = {
  dura: { name: "dura", dt: 0.5, C: 2.0, drill: 1.2, eff: 0.88, pf: 1.05, bolt: 1.5, mesh: false },
  intermedia: { name: "intermedia", dt: 0.6, C: 1.5, drill: 1.8, eff: 0.9, pf: 0.85, bolt: 1.2, mesh: false },
  suave: { name: "suave", dt: 0.7, C: 1.0, drill: 2.4, eff: 0.92, pf: 0.7, bolt: 1.0, mesh: true },
};

export const PHASES = [
  { id: "perf", name: "perforación", long: "Perforación del frente con jumbo" },
  { id: "blast", name: "voladura", long: "Carguío de explosivos y voladura" },
  { id: "vent", name: "ventilación", long: "Ventilación y espera de gases" },
  { id: "muck", name: "limpieza", long: "Limpieza con scoop al echadero" },
  { id: "bolt", name: "sostenimiento", long: "Desatado y sostenimiento con pernos" },
  { id: "fill", name: "relleno", long: "Relleno hidráulico de la tajada" },
];

export const YD3 = 0.7646; // m³ por yarda cúbica
export const SWELL = 1.5; // esponjamiento del mineral disparado
export const BUCKET_FILL = 0.85; // factor de llenado del cucharón
export const SCOOP_SPEED = 100; // m/min, promedio cargado y vacío
export const SCOOP_FIXED = 2.5; // min por ciclo: carga, maniobras y descarga en la parrilla
export const FILL_SHARE = 0.95; // fracción del hueco que ocupa el relleno drenado
export const RAISE = 1.6; // m, lado del echadero y del camino que suben dentro del relleno
export const CROWN = 2; // m, puente de mineral bajo el nivel superior
export const ACCESS = 5; // m, largo del acceso desde la rampa en el extremo del tajeo

const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;

export function simulate(input = {}) {
  const p = { ...DEFAULTS, ...input };
  const rock = ROCKS[p.rock] || ROCKS.intermedia;
  const scoopM3 = Number(p.scoop) * YD3;

  // El tajeo se divide en disparos iguales; el avance real queda cerca de barra × eficiencia.
  const target = p.bar * rock.eff;
  const NX = Math.max(3, Math.round(p.L / target));
  const adv = p.L / NX;
  const hole = adv / rock.eff;

  // Frente de perforación horizontal: toda la potencia por toda la altura de la tajada.
  const S = p.W * p.h;
  const holes = Math.ceil((4 * Math.sqrt(S)) / rock.dt + rock.C * S);
  const drilled = holes * hole;
  const volume = S * adv;
  const tonnes = volume * p.rho;
  const explosive = volume * rock.pf;

  // Pernos en el techo y en la caja techo del disparo; malla en roca suave.
  const along = Math.max(1, Math.round(adv / rock.bolt));
  const boltsBack = Math.max(1, Math.round(p.W / rock.bolt)) * along;
  const boltsWall = Math.max(1, Math.floor(p.h / rock.bolt)) * along;
  const bolts = boltsBack + boltsWall;
  const mesh = rock.mesh ? (p.W + p.h) * adv : 0;

  const bucket = (scoopM3 * BUCKET_FILL * p.rho) / SWELL;
  const cycles = Math.ceil(tonnes / bucket);

  // Paneles numerados de −x (camino) a +x (echadero y acceso); el minado avanza desde el acceso hacia −x.
  const panels = Array.from({ length: NX }, (_, i) => ({ i, x0: i * adv, x1: (i + 1) * adv }));
  const orePass = { x: p.L - RAISE, y: p.W - RAISE, w: RAISE, d: RAISE };
  const manway = { x: 0, y: 0, w: RAISE, d: RAISE };

  const roundHours = (i) => {
    const haul = Math.max(4, orePass.x + RAISE / 2 - (panels[i].x0 + panels[i].x1) / 2) + 6;
    const cycle = SCOOP_FIXED + (2 * haul) / SCOOP_SPEED;
    return [
      (drilled / rock.drill + holes * 0.75) / 60 + 0.5,
      (holes * 1.2) / 60 + 0.5,
      0.75,
      (cycles * cycle) / 60,
      0.5 + (bolts * 3 + mesh * 0.15) / 60,
    ];
  };

  const sliceFill = p.W * p.L * p.h * FILL_SHARE - 2 * RAISE * RAISE * p.h;
  const fillHours = sliceFill / p.fillRate + p.drain + 4;

  // La secuencia: cada tajada se arranca disparo por disparo desde el acceso hacia −x y luego se rellena.
  const steps = [];
  let t = 0;
  for (let s = 0; s < p.nz; s++) {
    for (let r = 0; r < NX; r++) {
      const x = NX - 1 - r;
      roundHours(x).forEach((hours, ph) => {
        steps.push({ s, r, x, ph, start: t, hours });
        t += hours;
      });
    }
    steps.push({ s, r: NX - 1, x: 0, ph: 5, start: t, hours: fillHours });
    t += fillHours;
  }

  const sliceTonnes = tonnes * NX;
  const total = { tonnes: sliceTonnes * p.nz, fill: sliceFill * p.nz, hours: t, days: t / p.hoursDay };
  total.perDay = total.tonnes / total.days;
  total.fillPerTonne = total.fill / total.tonnes;

  return {
    p, rock, NX, adv, hole, S, holes, drilled, volume, tonnes, explosive, bolts, boltsBack, boltsWall, mesh,
    bucket, cycles, panels, orePass, manway, sliceTonnes, sliceFill, fillHours, steps, total,
    roundHours: roundHours(Math.floor(NX / 2)),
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

// Lo que se ve en un paso: lo arrancado, lo rellenado y lo que está pasando en el frente.
export function progress(sim, index) {
  const step = sim.steps[index];
  const { s, r, x, ph } = step;
  const roundsDone = s * sim.NX + r + (ph >= 3 ? 1 : 0);
  const filledSlices = s + (ph === 5 ? 1 : 0);
  return {
    step,
    phase: PHASES[ph],
    tonnes: roundsDone * sim.tonnes,
    fill: filledSlices * sim.sliceFill,
    height: (s + (ph === 5 ? 1 : 0)) * sim.p.h,
    day: (step.start + step.hours) / sim.p.hoursDay,
    x,
  };
}

export const fmt = (v, d = 0) => round(v, d).toLocaleString("es", { minimumFractionDigits: d, maximumFractionDigits: d });
