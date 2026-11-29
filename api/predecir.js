import { FieldValue } from 'firebase-admin/firestore';
import { db, huella } from '../lib/firebase.js';
import { CIERRE, ordenValido, bloqueValido, escanosValidos } from '../lib/config.js';

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i;
const NOMBRE = /^[\p{L}\p{N} ._-]{2,24}$/u;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido.' });
  if (Date.now() >= CIERRE) return res.status(403).json({ error: 'La porra cerró a las 20:00.' });

  const { modo, nombre, email, acepto } = req.body || {};
  const n = String(nombre || '').trim().replace(/\s+/g, ' ');

  if (!NOMBRE.test(n)) return res.status(400).json({ error: 'El nombre tiene que tener entre 2 y 24 letras o números.' });
  if (!EMAIL.test(String(email || '').trim())) return res.status(400).json({ error: 'Revisa el correo: no tiene un formato válido.' });
  if (acepto !== true) return res.status(400).json({ error: 'Marca la casilla para participar.' });

  let datos;
  if (modo === 'facil') {
    const { orden, bloque } = req.body;
    if (!ordenValido(orden)) return res.status(400).json({ error: 'Ordena los cinco partidos.' });
    if (!bloqueValido(bloque)) return res.status(400).json({ error: 'Elige si PP y Vox llegan a 176.' });
    datos = { orden, bloque };
  } else if (modo === 'experto') {
    const escanos = escanosValidos(req.body.escanos);
    if (!escanos) return res.status(400).json({ error: 'El reparto tiene que sumar exactamente 350 escaños.' });
    datos = { escanos };
  } else {
    return res.status(400).json({ error: 'Modo no válido.' });
  }

  try {
    await db.collection(modo).doc(huella(email)).create({
      nombre: n,
      ...datos,
      t: Date.now(),
      creado: FieldValue.serverTimestamp(),
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    if (e.code === 6) return res.status(409).json({ error: 'Ya hay una porra en este modo con ese correo.' });
    console.error(e);
    return res.status(500).json({ error: 'No se ha podido guardar. Inténtalo otra vez en unos segundos.' });
  }
}
