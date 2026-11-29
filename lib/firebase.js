import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { createHmac, timingSafeEqual } from 'node:crypto';

if (!getApps().length) {
  initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
}

export const db = getFirestore();

// No guardamos el correo: solo una huella (HMAC) para evitar duplicados
export function huella(email) {
  return createHmac('sha256', process.env.HASH_SALT || 'cambia-esto')
    .update(String(email).trim().toLowerCase())
    .digest('hex');
}

export function claveCorrecta(clave) {
  const a = Buffer.from(String(clave || ''));
  const b = Buffer.from(String(process.env.ADMIN_KEY || ''));
  return b.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}
