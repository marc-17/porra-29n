import { db, huella } from '../lib/firebase.js';
import { puntuar, MAX_PUNTOS } from '../lib/config.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  const email = String((req.body || {}).email || '');
  try {
    const [rSnap, pSnap] = await Promise.all([
      db.doc('publico/resultados').get(),
      db.collection('predicciones').doc(huella(email)).get(),
    ]);
    if (!rSnap.exists) return res.status(404).json({ error: 'Aún no hay resultados.' });
    if (!pSnap.exists) return res.status(404).json({ error: 'No hay ninguna predicción con ese correo.' });

    const r = rSnap.data();
    const p = pSnap.data();
    const puntos = puntuar(p, r);
    // Posición a partir del histograma guardado (empates comparten puesto)
    let mejores = 0;
    for (const [pts, n] of Object.entries(r.histograma || {})) if (Number(pts) > puntos) mejores += n;

    return res.status(200).json({
      nombre: p.nombre,
      orden: p.orden,
      bloque: p.bloque,
      puntos,
      max: MAX_PUNTOS,
      puesto: mejores + 1,
      total: r.total,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Error buscando tu predicción.' });
  }
}
