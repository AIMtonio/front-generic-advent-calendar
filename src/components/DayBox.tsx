"use client";

import { motion } from "framer-motion";

export type DayBoxStatus = "locked" | "today" | "unlocked" | "opened";

const STYLES: Record<DayBoxStatus, string> = {
  locked:
    "bg-zinc-200/70 text-zinc-400 dark:bg-zinc-800/60 dark:text-zinc-500 cursor-pointer",
  today:
    "bg-rose-500 text-white ring-4 ring-rose-300/70 dark:ring-rose-400/40 cursor-pointer",
  unlocked:
    "bg-rose-100 text-rose-600 hover:bg-rose-200/80 dark:bg-rose-900/40 dark:text-rose-200 cursor-pointer",
  opened:
    "bg-white text-rose-500 border-2 border-rose-200 dark:bg-zinc-900 dark:border-rose-800 cursor-pointer",
};

export default function DayBox({
  day,
  status,
  onClick,
}: {
  day: number;
  status: DayBoxStatus;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.9, rotate: -3 }}
      whileHover={{ scale: 1.06 }}
      animate={status === "today" ? { scale: [1, 1.06, 1] } : { scale: 1 }}
      transition={
        status === "today"
          ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
          : { type: "spring", stiffness: 300, damping: 20 }
      }
      aria-label={
        status === "locked"
          ? `Día ${day}, todavía bloqueado`
          : `Día ${day}, abrir recompensa`
      }
      className={`relative flex aspect-square select-none flex-col items-center justify-center gap-0.5 rounded-2xl text-lg font-semibold shadow-md ${STYLES[status]}`}
    >
      {status === "locked" ? <LockIcon /> : <HeartIcon filled={status !== "unlocked"} />}
      <span className="text-xs">{day}</span>
    </motion.button>
  );
}

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className="h-5 w-5"
    >
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function HeartIcon({ filled }: { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={2}
      className="h-5 w-5"
    >
      <path d="M12 20s-7-4.35-9.5-8.5C1 8.5 2.5 5 6 5c2 0 3.2 1.1 4 2.4C10.8 6.1 12 5 14 5c3.5 0 5 3.5 3.5 6.5C19 15.65 12 20 12 20Z" />
    </svg>
  );
}
