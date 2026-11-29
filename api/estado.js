import { db } from '../lib/firebase.js';
import { CIERRE, PARTIDOS, FACIL, MAX_FACIL, TOTAL_ESCANOS, MAYORIA } from '../lib/config.js';

export default async function handler(req, res) {
  try {
    const [snapRes, cFacil, cExperto] = await Promise.all([
      db.doc('publico/resultados').get(),
      db.collection('facil').count().get(),
      db.collection('experto').count().get(),
    ]);
    const r = snapRes.exists ? snapRes.data() : null;
    // Caché de 30 s en Vercel: con mucha gente apenas gasta lecturas de Firebase
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
    return res.status(200).json({
      cierre: CIERRE,
      ahora: Date.now(),
      partidos: PARTIDOS,
      facil: FACIL,
      maxFacil: MAX_FACIL,
      totalEscanos: TOTAL_ESCANOS,
      mayoria: MAYORIA,
      participantes: { facil: cFacil.data().count, experto: cExperto.data().count },
      resultados: r
        ? {
            orden: r.orden,
            bloque: r.bloque,
            escanos: r.escanos || null,
            rankingFacil: r.rankingFacil || [],
            rankingExperto: r.rankingExperto || [],
            totalFacil: r.totalFacil || 0,
            totalExperto: r.totalExperto || 0,
          }
        : null,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'No se ha podido cargar la porra.' });
  }
}
