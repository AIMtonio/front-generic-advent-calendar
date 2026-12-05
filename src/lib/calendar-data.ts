import type { CalendarDayContent } from "@/types/calendar";
import rawDays from "@/data/days.json";

/**
 * Contenido de ejemplo usado mientras no hay base de datos conectada
 * (o mientras una fila de un día específico no existe todavía).
 * Edita src/data/days.json y corre `npm run seed` para reemplazarlo.
 */
export const FALLBACK_DAYS: CalendarDayContent[] = rawDays as CalendarDayContent[];
