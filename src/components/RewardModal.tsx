"use client";

import { AnimatePresence, motion } from "framer-motion";
import SongPlayer from "./SongPlayer";
import type { CalendarDayPublic } from "@/types/calendar";

type UnlockedDay = Extract<CalendarDayPublic, { locked: false }>;

export default function RewardModal({
  day,
  onClose,
}: {
  day: UnlockedDay;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-zinc-900 sm:max-w-xl"
          initial={{ scale: 0.7, opacity: 0, rotate: -4 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          onClick={(event) => event.stopPropagation()}
        >
          <HeartBurst />

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white transition-colors hover:bg-black/60"
          >
            ✕
          </button>

          {/* <img> a propósito: las URLs de foto son externas y variarán por día */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={day.imageUrl}
            alt={day.title}
            className="aspect-square w-full object-cover"
            loading="lazy"
          />

          <div className="space-y-3 p-5">
            <h2 className="text-lg font-semibold text-rose-600 dark:text-rose-300">
              {day.title}
            </h2>
            <SongPlayer song={day.song} />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function HeartBurst() {
  const hearts = Array.from({ length: 8 });
  return (
    <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
      {hearts.map((_, i) => {
        const angle = (i / hearts.length) * Math.PI * 2;
        const x = Math.cos(angle) * 90;
        const y = Math.sin(angle) * 90;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 text-rose-400"
            initial={{ x: 0, y: 0, opacity: 1, scale: 0.5 }}
            animate={{ x, y, opacity: 0, scale: 1.2 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            ♥
          </motion.span>
        );
      })}
    </div>
  );
}
