import { list, get, put } from "@vercel/blob";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Store viejo (privado), donde ya subiste las fotos a mano.
const sourceToken = process.env.BLOB_READ_WRITE_TOKEN;
// Store nuevo, creado con acceso público.
const destToken = process.env.BLOB_PUBLIC_READ_WRITE_TOKEN;

if (!sourceToken || !destToken) {
  console.error(
    "Necesito dos tokens en .env.local:\n" +
      "  BLOB_READ_WRITE_TOKEN        -> el store privado donde ya subiste las fotos (el que ya tienes)\n" +
      "  BLOB_PUBLIC_READ_WRITE_TOKEN -> un store NUEVO creado con acceso público\n\n" +
      "Crea el store público en Vercel: Storage -> Create Database -> Blob\n" +
      "(elige acceso Público si te lo pregunta). Luego copia su token desde la\n" +
      "pestaña .env.local de ESE store y agrégalo a tu .env.local local."
  );
  process.exit(1);
}

const PREFIX = "photos-to-upload/";
const daysPath = fileURLToPath(new URL("../src/data/days.json", import.meta.url));
const days = JSON.parse(readFileSync(daysPath, "utf8"));

async function main() {
  const { blobs } = await list({ prefix: PREFIX, token: sourceToken, limit: 1000 });

  let migrated = 0;
  for (const blob of blobs) {
    const filename = blob.pathname.slice(PREFIX.length);
    if (!filename) continue; // marcador de carpeta vacía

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

    const result = await get(blob.url, { access: "private", token: sourceToken });
    if (!result || result.statusCode !== 200) {
      console.warn(`No pude leer "${blob.pathname}" del store privado.`);
      continue;
    }

    const ext = filename.includes(".") ? filename.slice(filename.lastIndexOf(".")) : "";
    const uploaded = await put(`advent-photos/dia-${day}${ext}`, result.stream, {
      access: "public",
      token: destToken,
      allowOverwrite: true,
      contentType: result.blob.contentType,
    });

    entry.imageUrl = uploaded.url;
    migrated += 1;
    console.log(`Día ${day}: ${uploaded.url}`);
  }

  writeFileSync(daysPath, JSON.stringify(days, null, 2) + "\n");
  console.log(`\nListo: ${migrated} foto(s) migradas a un store público.`);
  console.log("Si tienes base de datos conectada, corre también: npm run seed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
