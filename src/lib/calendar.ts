import { connection } from "next/server";
import { fetchDays } from "./db";
import type { CalendarDayPublic, CalendarPayload } from "@/types/calendar";

const TIMEZONE = process.env.CALENDAR_TIMEZONE || "America/Mexico_City";
const TOTAL_DAYS = 31;

function getDateParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

/** 0 si diciembre todavía no empieza; si no, el día del mes (1-31) ya alcanzado. */
function getUnlockedDay(date: Date, timeZone: string): number {
  const { month, day } = getDateParts(date, timeZone);
  if (month !== 12) return 0;
  return Math.min(day, TOTAL_DAYS);
}

/**
 * Punto único de verdad para qué cajitas pueden abrirse hoy. Se apoya en la
 * hora real del servidor (no en la del navegador) para que nadie pueda
 * adelantar el calendario cambiando la fecha de su dispositivo.
 */
export async function getCalendarPayload(): Promise<CalendarPayload> {
  await connection(); // fuerza a que esto se evalúe en cada request, no en build time

  const now = new Date();
  const unlockedDay = getUnlockedDay(now, TIMEZONE);
  const { year, month, day } = getDateParts(now, TIMEZONE);
  const today = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const content = await fetchDays();
  const byDay = new Map(content.map((entry) => [entry.day, entry]));

  const days: CalendarDayPublic[] = Array.from({ length: TOTAL_DAYS }, (_, i) => {
    const dayNumber = i + 1;
    if (dayNumber > unlockedDay) {
      return { day: dayNumber, locked: true };
    }
    const entry = byDay.get(dayNumber);
    if (!entry) {
      return { day: dayNumber, locked: true };
    }
    return {
      day: dayNumber,
      locked: false,
      title: entry.title,
      imageUrl: entry.imageUrl,
      song: entry.song,
    };
  });

  return { unlockedDay, today, days };
}
