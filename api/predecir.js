import { FieldValue } from 'firebase-admin/firestore';
import { db, huella } from '../lib/firebase.js';
import { CIERRE, ordenValido, bloqueValido } from '../lib/config.js';

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i;
const NOMBRE = /^[\p{L}\p{N} ._-]{2,24}$/u;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  if (Date.now() >= CIERRE) return res.status(403).json({ error: 'Las predicciones ya están cerradas.' });

  const { nombre, email, orden, bloque, acepto } = req.body || {};
  const n = String(nombre || '').trim().replace(/\s+/g, ' ');

  if (!NOMBRE.test(n)) return res.status(400).json({ error: 'Pon un nombre de 2 a 24 caracteres (letras y números).' });
  if (!EMAIL.test(String(email || '').trim())) return res.status(400).json({ error: 'Ese correo no parece válido.' });
  if (!ordenValido(orden)) return res.status(400).json({ error: 'Ordena los 5 partidos.' });
  if (!bloqueValido(bloque)) return res.status(400).json({ error: 'Responde lo de la mayoría absoluta.' });
  if (acepto !== true) return res.status(400).json({ error: 'Tienes que aceptar las condiciones.' });

  try {
    await db.collection('predicciones').doc(huella(email)).create({
      nombre: n,
      orden,
      bloque,
      t: Date.now(),
      creado: FieldValue.serverTimestamp(),
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    if (e.code === 6) return res.status(409).json({ error: 'Con este correo ya hay una predicción.' });
    console.error(e);
    return res.status(500).json({ error: 'Error guardando. Prueba otra vez.' });
  }
}
