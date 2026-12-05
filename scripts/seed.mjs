import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error(
    "Falta la variable de entorno DATABASE_URL.\n" +
      "Crea un .env.local con la cadena de conexión de tu base (Vercel Postgres / Neon)\n" +
      "y corre: node --env-file=.env.local scripts/seed.mjs"
  );
  process.exit(1);
}

const daysPath = fileURLToPath(new URL("../src/data/days.json", import.meta.url));
const days = JSON.parse(readFileSync(daysPath, "utf8"));

const sql = neon(connectionString);

async function main() {
  await sql`
    CREATE TABLE IF NOT EXISTS calendar_days (
      day SMALLINT PRIMARY KEY CHECK (day BETWEEN 1 AND 31),
      title TEXT NOT NULL,
      image_url TEXT NOT NULL,
      song_type TEXT NOT NULL CHECK (song_type IN ('youtube', 'spotify')),
      song_id TEXT NOT NULL
    )
  `;

  for (const entry of days) {
    await sql`
      INSERT INTO calendar_days (day, title, image_url, song_type, song_id)
      VALUES (${entry.day}, ${entry.title}, ${entry.imageUrl}, ${entry.song.type}, ${entry.song.id})
      ON CONFLICT (day) DO UPDATE SET
        title = EXCLUDED.title,
        image_url = EXCLUDED.image_url,
        song_type = EXCLUDED.song_type,
        song_id = EXCLUDED.song_id
    `;
  }

  console.log(`Listo: ${days.length} días sembrados en calendar_days.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
