// Configuración común de la porra

// Orden en el hemiciclo (de izquierda a derecha)
export const PARTIDOS = [
  { id: 'podemos', nombre: 'Podemos', nota: 'Fuera de Cataluña', color: '#6B2E8A' },
  { id: 'fa', nombre: 'Frente Amplio', color: '#D6246E' },
  { id: 'ercp', nombre: 'ERC–Podemos', nota: 'Cataluña', color: '#F0A500' },
  { id: 'bildu', nombre: 'EH Bildu', color: '#9DB82A' },
  { id: 'bng', nombre: 'BNG', color: '#7DB7E6' },
  { id: 'psoe', nombre: 'PSOE', color: '#E1211B' },
  { id: 'pnv', nombre: 'PNV', color: '#1F6B3B' },
  { id: 'junts', nombre: 'Junts', color: '#1BB9A9' },
  { id: 'otros', nombre: 'Otros', nota: 'CC, UPN, Adelante Andalucía…', color: '#A3ABBA' },
  { id: 'pp', nombre: 'PP', color: '#1D84CE' },
  { id: 'vox', nombre: 'Vox', color: '#5AC035' },
  { id: 'salf', nombre: 'SALF', color: '#4A4F5C' },
];

// Modo fácil: ordenar estos 5 por votos
export const FACIL = ['pp', 'psoe', 'vox', 'fa', 'salf'];

export const TOTAL_ESCANOS = 350;
export const MAYORIA = 176;

// Cierre de predicciones: 20:00 hora peninsular (19:00 UTC)
export const CIERRE = Date.parse('2026-11-29T19:00:00Z');

// Fácil: posición exacta = 3, a un puesto = 1, bloque acertado = 5
export const MAX_FACIL = FACIL.length * 3 + 5;

export function puntosFacil(pred, real) {
  let p = 0;
  for (const id of real.orden) {
    const d = Math.abs(pred.orden.indexOf(id) - real.orden.indexOf(id));
    if (d === 0) p += 3;
    else if (d === 1) p += 1;
  }
  if (pred.bloque === real.bloque) p += 5;
  return p;
}

// Experto: suma de escaños de diferencia (cuanto menos, mejor)
export function desvioExperto(pred, real) {
  return PARTIDOS.reduce((s, { id }) => s + Math.abs((pred[id] || 0) - (real[id] || 0)), 0);
}

export function ordenValido(orden) {
  return Array.isArray(orden) && orden.length === FACIL.length &&
    new Set(orden).size === orden.length && orden.every((x) => FACIL.includes(x));
}

export const bloqueValido = (b) => b === 'si' || b === 'no';

export function escanosValidos(e) {
  if (!e || typeof e !== 'object') return null;
  const limpio = {};
  let total = 0;
  for (const { id } of PARTIDOS) {
    const n = Number(e[id] ?? 0);
    if (!Number.isInteger(n) || n < 0 || n > TOTAL_ESCANOS) return null;
    limpio[id] = n;
    total += n;
  }
  return total === TOTAL_ESCANOS ? limpio : null;
}
