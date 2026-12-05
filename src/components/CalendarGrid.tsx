"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import DayBox, { type DayBoxStatus } from "./DayBox";
import RewardModal from "./RewardModal";
import type { CalendarDayPublic, CalendarPayload } from "@/types/calendar";

const STORAGE_KEY = "advent-calendar-opened-days";
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export default function CalendarGrid({
  initialPayload,
}: {
  initialPayload: CalendarPayload;
}) {
  const [payload, setPayload] = useState(initialPayload);
  const [openedDays, setOpenedDays] = useState<Set<number>>(new Set());
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // Sincroniza con localStorage (sistema externo, no disponible en SSR)
      // una sola vez al montar; no hay forma de leerlo durante el render.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setOpenedDays(new Set(JSON.parse(raw)));
    } catch (error) {
      console.warn("No se pudo leer el progreso guardado:", error);
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/calendar", { cache: "no-store" });
        if (res.ok) setPayload(await res.json());
      } catch (error) {
        console.warn("No se pudo actualizar el calendario:", error);
      }
    }, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timeout = setTimeout(() => setMessage(null), 3000);
    return () => clearTimeout(timeout);
  }, [message]);

  const markOpened = (day: number) => {
    setOpenedDays((prev) => {
      const next = new Set(prev);
      next.add(day);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch (error) {
        console.warn("No se pudo guardar el progreso:", error);
      }
      return next;
    });
  };

  const handleBoxClick = (entry: CalendarDayPublic) => {
    if (entry.locked) {
      setMessage(
        payload.unlockedDay === 0
          ? "Diciembre todavía no empieza. ¡Vuelve el 1! 💛"
          : "Vuelve mañana por otra recompensa 💛"
      );
      return;
    }
    markOpened(entry.day);
    setActiveDay(entry.day);
  };

  const activeEntry = useMemo(() => {
    const found = payload.days.find((d) => d.day === activeDay);
    return found && !found.locked ? found : undefined;
  }, [payload, activeDay]);

  return (
    <div className="w-full">
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7">
        {payload.days.map((entry) => (
          <DayBox
            key={entry.day}
            day={entry.day}
            status={getStatus(entry, payload.unlockedDay, openedDays)}
            onClick={() => handleBoxClick(entry)}
          />
        ))}
      </div>

      {activeEntry && (
        <RewardModal day={activeEntry} onClose={() => setActiveDay(null)} />
      )}

      <AnimatePresence>
        {message && (
          <motion.div
            className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            <div className="rounded-full bg-rose-600 px-5 py-3 text-sm font-medium text-white shadow-lg">
              {message}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function getStatus(
  entry: CalendarDayPublic,
  unlockedDay: number,
  openedDays: Set<number>
): DayBoxStatus {
  if (entry.locked) return "locked";
  if (openedDays.has(entry.day)) return "opened";
  if (entry.day === unlockedDay) return "today";
  return "unlocked";
}
