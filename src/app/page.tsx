import { Suspense } from "react";
import FloatingHearts from "@/components/FloatingHearts";
import CalendarGrid from "@/components/CalendarGrid";
import CalendarSkeleton from "@/components/CalendarSkeleton";
import { getCalendarPayload } from "@/lib/calendar";

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col items-center bg-gradient-to-b from-sky-100 via-blue-50 to-sky-100 px-4 py-10 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 sm:py-16">
      <FloatingHearts />

      <main className="relative z-10 flex w-full max-w-3xl flex-col items-center gap-8">
        <header className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-3xl font-bold text-rose-600 dark:text-rose-300 sm:text-4xl">
            Calendario de Adviento 💕
          </h1>
          <p className="max-w-md text-zinc-600 dark:text-zinc-400">
            Abre la cajita del día para descubrir una foto y una canción
            secreta. Cada día desbloquea una nueva sorpresa.
          </p>
        </header>

        <Suspense fallback={<CalendarSkeleton />}>
          <CalendarSection />
        </Suspense>
      </main>
    </div>
  );
}

async function CalendarSection() {
  const payload = await getCalendarPayload();
  return <CalendarGrid initialPayload={payload} />;
}
