// Modelo puro del ciclo de square set stoping (conjuntos cuadrados de madera).
// Todo lo que la figura muestra (secuencia, toneladas, relleno) sale de aquí.
// Los valores son típicos e ilustrativos: reemplázalos por los de tu mina.

export const SET = { x: 1.8, y: 1.8, z: 2.4 }; // m entre ejes de los marcos
export const TIMBER = 0.3; // m, escuadría de postes, sombreros y tirantes
export const DENSITY = 2.8; // t/m³, mineral in situ (ejemplo: sulfuros)

export const NX = 4; // conjuntos a lo largo del rumbo
export const NY = 2; // conjuntos a lo ancho de la veta
export const NZ = 4; // pisos dibujados; el último queda como mineral sin explotar
export const MINED_FLOORS = 3;

// Una columna de conjuntos queda como chimenea de traspaso (buzón) y otra como camino (escalera).
export const CHUTE = { x: 1, y: 1 };
export const MANWAY = { x: 3, y: 1 };

export const SET_VOLUME = SET.x * SET.y * SET.z;
export const SET_TONNES = SET_VOLUME * DENSITY;

export const cellId = (x, y, f) => f * NX * NY + y * NX + x;
export const isChute = (x, y) => x === CHUTE.x && y === CHUTE.y;
export const isManway = (x, y) => x === MANWAY.x && y === MANWAY.y;
export const keptOpen = (x, y) => isChute(x, y) || isManway(x, y);

// Explotación ascendente (overhand): piso a piso, avanzando a lo largo del rumbo.
export const ORDER = [];
for (let f = 0; f < MINED_FLOORS; f++) for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) ORDER.push(cellId(x, y, f));
export const STEPS = ORDER.length;

// Estado de cada conjunto tras `step` avances: 0 mineral, 1 abierto con marco, 2 relleno.
// Un conjunto se rellena cuando ya se abrió el que tiene encima (el relleno va un piso atrás),
// salvo el buzón y el camino, que quedan abiertos.
export function statesAt(step) {
  const state = new Array(NX * NY * NZ).fill(0);
  for (const id of ORDER.slice(0, step)) state[id] = 1;
  for (let f = 0; f < NZ - 1; f++)
    for (let y = 0; y < NY; y++)
      for (let x = 0; x < NX; x++)
        if (state[cellId(x, y, f)] && state[cellId(x, y, f + 1)] && !keptOpen(x, y)) state[cellId(x, y, f)] = 2;
  return state;
}

export function summary(step) {
  const state = statesAt(step);
  const mined = state.filter((s) => s > 0).length;
  const filled = state.filter((s) => s === 2).length;
  const active = step ? ORDER[step - 1] : -1;
  const floor = active < 0 ? 0 : Math.floor(active / (NX * NY)) + 1;
  return { mined, filled, floor, active, tonnes: mined * SET_TONNES, fillVolume: filled * SET_VOLUME };
}
