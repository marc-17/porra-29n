import { db } from '../lib/firebase.js';
import { CIERRE, PARTIDOS, MAX_PUNTOS } from '../lib/config.js';

export default async function handler(req, res) {
  try {
    const [snapRes, snapCount] = await Promise.all([
      db.doc('publico/resultados').get(),
      db.collection('predicciones').count().get(),
    ]);
    const r = snapRes.exists ? snapRes.data() : null;
    // Caché en Vercel 30 s: con mucha gente apenas gasta lecturas de Firebase
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
    return res.status(200).json({
      cierre: CIERRE,
      ahora: Date.now(),
      partidos: PARTIDOS,
      max: MAX_PUNTOS,
      total: snapCount.data().count,
      resultados: r ? { orden: r.orden, bloque: r.bloque, ranking: r.ranking, total: r.total } : null,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'No se pudo cargar el estado.' });
  }
}
