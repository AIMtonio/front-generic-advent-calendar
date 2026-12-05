import { neon } from "@neondatabase/serverless";
import type { CalendarDayContent } from "@/types/calendar";
import { FALLBACK_DAYS } from "./calendar-data";

const connectionString = process.env.DATABASE_URL;

const sql = connectionString ? neon(connectionString) : null;

export function hasDatabase(): boolean {
  return sql !== null;
}

type CalendarDayRow = {
  day: number;
  title: string;
  image_url: string;
  song_type: "youtube" | "spotify";
  song_id: string;
};

/**
 * Lee el contenido del calendario directamente de la base de datos (Postgres/Neon
 * en Vercel). Si no hay DATABASE_URL configurada, o la tabla todavía está vacía,
 * usa el contenido genérico de ejemplo para que la app funcione desde el día uno.
 */
export async function fetchDays(): Promise<CalendarDayContent[]> {
  if (!sql) {
    return FALLBACK_DAYS;
  }

  let rows: CalendarDayRow[];
  try {
    rows = (await sql`
      SELECT day, title, image_url, song_type, song_id
      FROM calendar_days
      ORDER BY day
    `) as CalendarDayRow[];
  } catch (error) {
    // Lo más probable es que la tabla aún no exista (falta correr `npm run seed`).
    console.warn("No se pudo leer calendar_days, usando datos de ejemplo:", error);
    return FALLBACK_DAYS;
  }

  if (rows.length === 0) {
    return FALLBACK_DAYS;
  }

  return rows.map((row) => ({
    day: Number(row.day),
    title: row.title,
    imageUrl: row.image_url,
    song: { type: row.song_type, id: row.song_id },
  }));
}
