export type SongRef = {
  type: "youtube" | "spotify";
  id: string;
};

export type CalendarDayContent = {
  day: number;
  title: string;
  imageUrl: string;
  song: SongRef;
};

export type CalendarDayPublic =
  | { day: number; locked: true }
  | { day: number; locked: false; title: string; imageUrl: string; song: SongRef };

export type CalendarPayload = {
  /** Día (1-31) hasta el cual hay cajitas desbloqueadas. 0 si diciembre no ha comenzado. */
  unlockedDay: number;
  /** Fecha de hoy en la zona horaria configurada, formato YYYY-MM-DD. */
  today: string;
  days: CalendarDayPublic[];
};
