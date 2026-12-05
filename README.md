# front-generic-advent-calendar

Calendario de Adviento interactivo (Next.js). Cada día de diciembre desbloquea
una cajita con una foto y una canción secreta (YouTube sin video o Spotify).
Solo puede abrirse la cajita del día correspondiente o anteriores — el
bloqueo se valida en el servidor con la fecha real, no con el reloj del
navegador.

## Stack

- Next.js 16 (App Router, Cache Components) + TypeScript + Tailwind CSS
- Framer Motion para las animaciones (corazones, apertura de cajitas)
- Postgres vía `@neondatabase/serverless` (funciona con la integración
  Postgres/Neon de Vercel) — con datos de ejemplo locales si no hay DB

## Ejecutar en local

```bash
npm install
npm run dev
```

Abre http://localhost:3000. Sin ninguna base de datos configurada, la app
usa automáticamente el contenido genérico de `src/data/days.json` (fotos de
ejemplo + una canción placeholder), así que funciona desde el primer momento.

## Conectar una base de datos real (Vercel Postgres / Neon)

1. En tu proyecto de Vercel: **Storage → Create Database → Postgres**
   (Neon). Esto crea la base y la variable `DATABASE_URL`.
2. Trae las variables a tu máquina:
   ```bash
   vercel link
   vercel env pull .env.local
   ```
   O copia manualmente `DATABASE_URL` a un archivo `.env.local` (mira
   `.env.example`).
3. Siembra la tabla `calendar_days` con el contenido de `src/data/days.json`:
   ```bash
   npm run seed
   ```
   A partir de aquí la app lee directamente de la base en cada request
   (`src/lib/db.ts`).

## Cargar tus 31 fotos y canciones reales

Todo el contenido vive en **`src/data/days.json`** (un objeto por día, del 1
al 31) — ahí es donde se configuran tanto las fotos como las canciones:

```json
{
  "day": 1,
  "title": "Día 1",
  "imageUrl": "https://.../tu-foto.jpg",
  "song": { "type": "youtube", "id": "VIDEO_ID" }
}
```

- `song.type` puede ser `"youtube"` o `"spotify"`.
  - YouTube: `id` es el ID del video (lo que sigue a `v=` en la URL, ej. en
    `youtube.com/watch?v=dQw4w9WgXcQ` el id es `dQw4w9WgXcQ`). Se reproduce
    solo el audio, sin mostrar el video, y arranca automáticamente al abrir
    la cajita.
  - Spotify: `id` es el ID de la canción (lo que sigue a
    `open.spotify.com/track/`). Se muestra el reproductor compacto de
    Spotify — Spotify no garantiza autoplay para oyentes sin sesión
    iniciada, así que puede pedir un toque extra en su propio botón de play.
- `imageUrl` puede ser cualquier URL pública.

Después de editar, vuelve a correr `npm run seed` para actualizar la base de
datos (si tienes una conectada). Sin base de datos, los cambios se reflejan
igual porque la app lee este archivo como respaldo.

### Opción A: fotos locales (sin servicios externos)

Copia tus fotos a `public/photos/` (ej. `public/photos/dia-1.jpg`) y usa esa
ruta como `imageUrl`:

```json
"imageUrl": "/photos/dia-1.jpg"
```

### Opción B: subirlas a Vercel Blob

Si prefieres no meter las fotos al repositorio de git:

1. En tu proyecto de Vercel: **Storage → Create Database → Blob**.
2. `vercel link && vercel env pull .env.local` (trae `BLOB_READ_WRITE_TOKEN`).
3. Crea la carpeta `photos-to-upload/` en la raíz del proyecto (está en
   `.gitignore`, no se sube a git) y pon ahí tus fotos con el número de día
   en el nombre: `dia-1.jpg`, `dia-2.png`, etc.
4. Corre:
   ```bash
   npm run upload-photos
   ```
   Esto sube cada foto a Vercel Blob y actualiza automáticamente el
   `imageUrl` correspondiente en `src/data/days.json`. Si tienes base de
   datos conectada, corre después `npm run seed`.

Puedes volver a correr `npm run upload-photos` cuando quieras reemplazar una
foto (sobrescribe la del mismo día).

### Ya subiste las fotos directo desde el dashboard de Vercel

Si subiste los archivos a mano en Vercel (Storage → tu Blob store →
Browser/Upload) en vez de usar `npm run upload-photos`, la app todavía no
sabe qué URL le corresponde a cada día — hay que sincronizar:

1. Consigue el token: **Storage → tu Blob store → pestaña `.env.local`**
   (o `vercel link && vercel env pull .env.local`), y pégalo como
   `BLOB_READ_WRITE_TOKEN` en tu `.env.local`.
2. Corre:
   ```bash
   npm run sync-photos
   ```
   Este script busca todo lo que subiste bajo la carpeta `photos-to-upload/`
   en tu Blob store, detecta el número de día por el nombre del archivo
   (`1.png`, `2.png`, ...) y actualiza `imageUrl` en `src/data/days.json`
   con la URL pública real de cada foto.
3. Si tienes base de datos conectada, corre después `npm run seed`.

Puedes volver a correr `npm run sync-photos` cada vez que subas o reemplaces
fotos desde el dashboard.

#### ⚠️ Tu store de Blob es "privado"

Si al correr `npm run sync-photos` las URLs resultantes empiezan con
`...private.blob.vercel-storage.com` (en vez de `public.blob...`), ese store
se creó con acceso **privado** — las fotos van a dar `403` para cualquiera
que abra la app, incluida la persona a quien le regalas el calendario.
Vercel Blob no permite mezclar accesos dentro del mismo store, así que la
solución es tener un store público:

1. Crea un store **nuevo** en Vercel: Storage → Create Database → Blob
   (elige acceso **Público** si te lo pregunta).
2. Copia su token desde la pestaña `.env.local` de ESE store nuevo y
   agrégalo a tu `.env.local` como `BLOB_PUBLIC_READ_WRITE_TOKEN` (además
   del `BLOB_READ_WRITE_TOKEN` que ya tienes, del store privado).
3. Corre:
   ```bash
   npm run migrate-photos
   ```
   Esto lee cada foto del store privado y la vuelve a subir al store
   público, actualizando `imageUrl` en `src/data/days.json` con la URL
   pública real. No necesitas volver a subir los archivos desde tu
   computadora.
4. Si tienes base de datos conectada, corre después `npm run seed`.

## Cómo funciona el bloqueo por día

`src/lib/calendar.ts` calcula, en cada request y con la hora real del
servidor, cuál es el último día desbloqueado (`CALENDAR_TIMEZONE`, por
defecto `America/Mexico_City`). El endpoint `/api/calendar` solo incluye la
foto y canción de los días ya desbloqueados — los días futuros llegan al
cliente sin contenido, así que no hay forma de "verlos" antes de tiempo
adelantando el reloj del dispositivo.

El progreso de qué cajitas ya se abrieron se guarda en `localStorage` del
navegador (no requiere cuentas de usuario).

## Autoplay de la canción

Al abrir una cajita, la canción intenta sonar sola de inmediato (el clic que
abre la cajita cuenta como el gesto del usuario que los navegadores exigen
para reproducir audio). Esto funciona de forma confiable en Chrome/Edge/
Firefox de escritorio y Android. **iOS Safari es más estricto** y a veces
igual bloquea el autoplay con sonido dentro de iframes aunque haya habido un
clic — en ese caso el botón "▶ Reproducir canción" queda visible para
arrancarla con un toque. El botón siempre refleja el estado real (si el
autoplay sí funcionó, cambia solo a "⏸ Pausar canción").

## Desplegar en Vercel

```bash
vercel
```

Agrega `DATABASE_URL` y `CALENDAR_TIMEZONE` como variables de entorno del
proyecto en Vercel (Settings → Environment Variables) si usas base de datos.
