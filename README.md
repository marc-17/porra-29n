# La Porra del 29N

Porra de las generales del 29N con dos modos:

- **Fácil**: ordenar 5 partidos por votos y decir si PP + Vox llegan a 176.
- **Experto**: repartir los 350 escaños entre 12 candidaturas.

Hace falta nombre + correo (una porra por correo y por modo). Cierra a las 20:00 y, cuando publiques el resultado, salen las dos clasificaciones.

## Estructura

```
index.html        la web
admin.html        tu panel para meter el resultado real (/admin.html)
api/predecir.js   guarda una predicción (valida y bloquea correos repetidos)
api/estado.js     estado + ranking (con caché de 30 s)
api/mi-puntuacion.js  cada uno busca su puntuación con su correo
api/resultados.js calcula y publica el ranking (pide ADMIN_KEY)
lib/              configuración, puntos y conexión a Firebase
firestore.rules   reglas (todo cerrado, solo entra la API)
```

El correo **no se guarda**: se guarda una huella HMAC para detectar duplicados.

## Montarlo (unos 15 min)

1. **Firebase**: crea un proyecto en console.firebase.google.com → Firestore Database → Crear (modo producción, región `europe-southwest1` Madrid).
2. En Firestore → Reglas, pega el contenido de `firestore.rules` y publica.
3. Configuración del proyecto → Cuentas de servicio → **Generar nueva clave privada**. Se descarga un JSON. No lo subas a GitHub.
4. Sube esta carpeta a un repo de GitHub e impórtalo en Vercel (Framework: Other, sin build).
5. En Vercel → Settings → Environment Variables añade:
   - `FIREBASE_SERVICE_ACCOUNT` = el JSON entero de la clave, pegado tal cual
   - `ADMIN_KEY` = una contraseña larga para tu panel
   - `HASH_SALT` = cualquier texto largo aleatorio (no lo cambies después o se rompe lo de duplicados)
6. Redeploy. Prueba a hacer una predicción.

## Esta noche

1. Cuando el escrutinio esté claro, entra en `tu-web.vercel.app/admin.html`.
2. Pon la clave, toca los 5 partidos en el orden real de votos y rellena los escaños reales (lo de los 176 sale solo). Si aún no están los escaños, marca lo de los 176 a mano y se publica solo el modo fácil; luego vuelves a publicar con los escaños.
3. **Vista previa** para ver el ranking y quitar nombres feos (van en el cuadro de ocultar).
4. **Publicar**. La web ya enseña el ranking a todo el mundo.

Cada cálculo lee todas las predicciones una vez (1 lectura por predicción), así que no le des 50 veces.

## Puntos

- Fácil: 3 puntos por partido en su puesto exacto, 1 si fallas por un puesto, 5 por acertar lo de los 176. Máximo 20.
- Experto: suma de escaños de diferencia con el resultado real. Cuantos menos, mejor.
- Empates: gana quien jugó antes.

## Límites

- Un correo inventado cuela (no se verifica). Para frenar spam serio haría falta verificar por correo o un captcha.
- Plan gratis de Firebase: ~20.000 escrituras y ~50.000 lecturas al día. Con la caché de Vercel aguanta bastante gente.
- El cierre de las 20:00 está en `lib/config.js` (`CIERRE`, en UTC).
