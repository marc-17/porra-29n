// Configuración común de la porra
export const PARTIDOS = [
  { id: 'pp', nombre: 'PP', color: '#1D84CE' },
  { id: 'psoe', nombre: 'PSOE', color: '#E1211B' },
  { id: 'vox', nombre: 'Vox', color: '#5AC035' },
  { id: 'fa', nombre: 'Frente Amplio', color: '#D6246E' },
  { id: 'salf', nombre: 'SALF', color: '#F2A900' },
];

// Cierre de predicciones: 20:00 hora peninsular (19:00 UTC)
export const CIERRE = Date.parse('2026-11-29T19:00:00Z');

// Puntos: posición exacta = 3, a una posición = 1. Bloque acertado = 5.
export const MAX_PUNTOS = PARTIDOS.length * 3 + 5;

export function puntuar(pred, real) {
  let p = 0;
  for (const id of real.orden) {
    const d = Math.abs(pred.orden.indexOf(id) - real.orden.indexOf(id));
    if (d === 0) p += 3;
    else if (d === 1) p += 1;
  }
  if (pred.bloque === real.bloque) p += 5;
  return p;
}

export function ordenValido(orden) {
  if (!Array.isArray(orden) || orden.length !== PARTIDOS.length) return false;
  const ids = new Set(PARTIDOS.map((x) => x.id));
  return new Set(orden).size === orden.length && orden.every((x) => ids.has(x));
}

export const bloqueValido = (b) => b === 'si' || b === 'no';
