import { list } from "@vercel/blob";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const token = process.env.BLOB_READ_WRITE_TOKEN;

if (!token) {
  console.error(
    "Falta la variable de entorno BLOB_READ_WRITE_TOKEN.\n" +
      "1. En tu proyecto de Vercel: Storage -> (tu Blob store) -> pestaña .env.local,\n" +
      "   o: vercel link && vercel env pull .env.local\n" +
      "2. npm run sync-photos"
  );
  process.exit(1);
}

const PREFIX = "photos-to-upload/";
const daysPath = fileURLToPath(new URL("../src/data/days.json", import.meta.url));
const days = JSON.parse(readFileSync(daysPath, "utf8"));

async function main() {
  const { blobs } = await list({ prefix: PREFIX, token, limit: 1000 });

  if (blobs.length === 0) {
    console.error(
      `No encontré archivos bajo "${PREFIX}" en tu Blob store.\n` +
        "Revisa el nombre de la carpeta en el dashboard de Vercel (Storage -> tu store -> Browser)."
    );
    process.exit(1);
  }

  let updated = 0;
  for (const blob of blobs) {
    const filename = blob.pathname.slice(PREFIX.length);
    const match = filename.match(/\d{1,2}/);
    if (!match) {
      console.warn(`Saltando "${blob.pathname}": no encontré un número de día en el nombre.`);
      continue;
    }

    const day = Number(match[0]);
    const entry = days.find((d) => d.day === day);
    if (!entry) {
      console.warn(`Saltando "${blob.pathname}": el día ${day} no es válido (debe ser 1-31).`);
      continue;
    }

    entry.imageUrl = blob.url;
    updated += 1;
    console.log(`Día ${day}: ${blob.url}`);
  }

  writeFileSync(daysPath, JSON.stringify(days, null, 2) + "\n");
  console.log(`\nListo: ${updated} foto(s) sincronizadas en src/data/days.json.`);
  console.log("Si tienes base de datos conectada, corre también: npm run seed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
