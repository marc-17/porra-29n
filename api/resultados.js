// Panel de admin: metes el resultado real, calcula el ranking y lo publica
import { db, claveCorrecta } from '../lib/firebase.js';
import { puntuar, ordenValido, bloqueValido, MAX_PUNTOS } from '../lib/config.js';

const TOP = 100;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  const { clave, orden, bloque, ocultar = '', publicar = false } = req.body || {};

  if (!claveCorrecta(clave)) return res.status(401).json({ error: 'Clave incorrecta.' });
  if (!ordenValido(orden) || !bloqueValido(bloque)) return res.status(400).json({ error: 'Resultado incompleto.' });

  const ocultos = new Set(
    String(ocultar).split('\n').map((s) => s.trim().toLowerCase()).filter(Boolean)
  );

  try {
    // Lee todas las predicciones una vez (cada ejecución gasta 1 lectura por predicción)
    const snap = await db.collection('predicciones').select('nombre', 'orden', 'bloque', 't').get();
    const real = { orden, bloque };
    const histograma = {};
    const todos = [];

    snap.forEach((d) => {
      const p = d.data();
      const puntos = puntuar(p, real);
      histograma[puntos] = (histograma[puntos] || 0) + 1;
      todos.push({ nombre: p.nombre, puntos, t: p.t || 0 });
    });

    todos.sort((a, b) => b.puntos - a.puntos || a.t - b.t);
    const ranking = todos
      .filter((x) => !ocultos.has(x.nombre.toLowerCase()))
      .slice(0, TOP)
      .map(({ nombre, puntos }) => ({ nombre, puntos }));

    const datos = { orden, bloque, ranking, histograma, total: todos.length, max: MAX_PUNTOS, actualizado: Date.now() };
    if (publicar) await db.doc('publico/resultados').set(datos);

    return res.status(200).json({ ok: true, publicado: !!publicar, ...datos });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Error calculando el ranking.' });
  }
}
