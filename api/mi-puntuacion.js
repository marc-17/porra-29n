import { db, huella } from '../lib/firebase.js';
import { puntosFacil, desvioExperto, MAX_FACIL } from '../lib/config.js';

// Puesto a partir de un histograma { valor: cuántos }. mejorMayor = true si más es mejor.
function puesto(hist, valor, mejorMayor) {
  let delante = 0;
  for (const [v, n] of Object.entries(hist || {})) {
    if (mejorMayor ? Number(v) > valor : Number(v) < valor) delante += n;
  }
  return delante + 1;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido.' });
  const id = huella((req.body || {}).email || '');
  try {
    const [rSnap, fSnap, eSnap] = await Promise.all([
      db.doc('publico/resultados').get(),
      db.collection('facil').doc(id).get(),
      db.collection('experto').doc(id).get(),
    ]);
    if (!rSnap.exists) return res.status(404).json({ error: 'Todavía no hay resultados publicados.' });
    if (!fSnap.exists && !eSnap.exists) return res.status(404).json({ error: 'No hay ninguna porra con ese correo.' });

    const r = rSnap.data();
    const out = {};
    if (fSnap.exists) {
      const p = fSnap.data();
      const puntos = puntosFacil(p, r);
      out.facil = { nombre: p.nombre, puntos, max: MAX_FACIL, puesto: puesto(r.histFacil, puntos, true), total: r.totalFacil };
    }
    if (eSnap.exists && r.escanos) {
      const p = eSnap.data();
      const desvio = desvioExperto(p.escanos, r.escanos);
      out.experto = { nombre: p.nombre, desvio, puesto: puesto(r.histExperto, desvio, false), total: r.totalExperto };
    }
    return res.status(200).json(out);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'No se ha podido buscar tu porra.' });
  }
}
