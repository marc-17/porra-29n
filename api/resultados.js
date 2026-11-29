// Panel de admin: metes el resultado real, calcula las clasificaciones y las publica
import { db, claveCorrecta } from '../lib/firebase.js';
import {
  puntosFacil, desvioExperto, ordenValido, bloqueValido, escanosValidos, MAYORIA,
} from '../lib/config.js';

const TOP = 100;

async function clasificar(coleccion, calcular, mejorMayor, ocultos) {
  // Cada ejecución gasta 1 lectura por porra guardada
  const snap = await db.collection(coleccion).get();
  const hist = {};
  const todos = [];
  snap.forEach((d) => {
    const p = d.data();
    const valor = calcular(p);
    hist[valor] = (hist[valor] || 0) + 1;
    todos.push({ nombre: p.nombre, valor, t: p.t || 0 });
  });
  todos.sort((a, b) => (mejorMayor ? b.valor - a.valor : a.valor - b.valor) || a.t - b.t);
  const ranking = todos
    .filter((x) => !ocultos.has(x.nombre.toLowerCase()))
    .slice(0, TOP)
    .map(({ nombre, valor }) => ({ nombre, valor }));
  return { ranking, hist, total: todos.length };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido.' });
  const { clave, orden, ocultar = '', publicar = false } = req.body || {};
  let { bloque } = req.body || {};

  if (!claveCorrecta(clave)) return res.status(401).json({ error: 'Clave incorrecta.' });
  if (!ordenValido(orden)) return res.status(400).json({ error: 'Falta el orden real de los cinco partidos.' });

  const escanos = req.body.escanos ? escanosValidos(req.body.escanos) : null;
  if (req.body.escanos && !escanos) return res.status(400).json({ error: 'Los escaños reales tienen que sumar 350.' });
  if (escanos) bloque = escanos.pp + escanos.vox >= MAYORIA ? 'si' : 'no';
  if (!bloqueValido(bloque)) return res.status(400).json({ error: 'Falta saber si PP y Vox llegan a 176.' });

  const ocultos = new Set(String(ocultar).split('\n').map((s) => s.trim().toLowerCase()).filter(Boolean));

  try {
    const real = { orden, bloque };
    const f = await clasificar('facil', (p) => puntosFacil(p, real), true, ocultos);
    const e = escanos
      ? await clasificar('experto', (p) => desvioExperto(p.escanos, escanos), false, ocultos)
      : { ranking: [], hist: {}, total: 0 };

    const datos = {
      orden, bloque, escanos,
      rankingFacil: f.ranking, histFacil: f.hist, totalFacil: f.total,
      rankingExperto: e.ranking, histExperto: e.hist, totalExperto: e.total,
      actualizado: Date.now(),
    };
    if (publicar) await db.doc('publico/resultados').set(datos);
    return res.status(200).json({ ok: true, publicado: !!publicar, ...datos });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'No se ha podido calcular la clasificación.' });
  }
}
