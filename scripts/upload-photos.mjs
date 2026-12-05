import { put } from "@vercel/blob";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const token = process.env.BLOB_READ_WRITE_TOKEN;

if (!token) {
  console.error(
    "Falta la variable de entorno BLOB_READ_WRITE_TOKEN.\n" +
      "1. En tu proyecto de Vercel: Storage -> Create Database -> Blob.\n" +
      "2. vercel link\n" +
      "3. vercel env pull .env.local\n" +
      "4. npm run upload-photos"
  );
  process.exit(1);
}

const stagingDir = fileURLToPath(new URL("../photos-to-upload", import.meta.url));
const daysPath = fileURLToPath(new URL("../src/data/days.json", import.meta.url));

let files;
try {
  files = readdirSync(stagingDir).filter((f) => /\.(jpe?g|png|webp|gif)$/i.test(f));
} catch {
  console.error(
    `No existe la carpeta photos-to-upload/.\n` +
      `Créala en la raíz del proyecto y pon ahí tus fotos, nombradas con el\n` +
      `número de día en cualquier parte del nombre (dia-1.jpg, 2.png, foto-03.webp, ...).`
  );
  process.exit(1);
}

if (files.length === 0) {
  console.error("photos-to-upload/ está vacía. Agrega tus fotos ahí y vuelve a correr este script.");
  process.exit(1);
}

const days = JSON.parse(readFileSync(daysPath, "utf8"));

async function main() {
  let updated = 0;

  for (const file of files) {
    const match = file.match(/\d{1,2}/);
    if (!match) {
      console.warn(`Saltando "${file}": no encontré un número de día en el nombre.`);
      continue;
    }

    const day = Number(match[0]);
    const entry = days.find((d) => d.day === day);
    if (!entry) {
      console.warn(`Saltando "${file}": el día ${day} no es válido (debe ser 1-31).`);
      continue;
    }

    const buffer = readFileSync(path.join(stagingDir, file));
    const blob = await put(`advent-photos/dia-${day}${path.extname(file)}`, buffer, {
      access: "public",
      token,
      allowOverwrite: true,
    });

    entry.imageUrl = blob.url;
    updated += 1;
    console.log(`Día ${day}: ${blob.url}`);
  }

  writeFileSync(daysPath, JSON.stringify(days, null, 2) + "\n");
  console.log(`\nListo: ${updated} foto(s) subidas y actualizadas en src/data/days.json.`);
  console.log("Si tienes base de datos conectada, corre también: npm run seed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
