"use client";

import { useEffect, useRef, useState } from "react";
import type { SongRef } from "@/types/calendar";

export default function SongPlayer({ song }: { song: SongRef }) {
  if (song.type === "spotify") {
    return (
      <div className="space-y-1">
        <iframe
          title="Reproductor de Spotify"
          src={`https://open.spotify.com/embed/track/${song.id}?utm_source=generator&autoplay=1`}
          width="100%"
          height="152"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          className="rounded-xl"
        />
        <p className="text-xs text-zinc-400 dark:text-zinc-500">
          Si no suena sola, dale play dentro del reproductor de Spotify.
        </p>
      </div>
    );
  }

  return <YoutubeAudioPlayer videoId={song.id} />;
}

const YOUTUBE_ORIGIN = "https://www.youtube-nocookie.com";

const SKIP_SECONDS = 10;

function YoutubeAudioPlayer({ videoId }: { videoId: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  // Arranca en false (honesto): se pone en true solo cuando el reproductor
  // confirma, vía postMessage, que el autoplay realmente empezó a sonar.
  const [playing, setPlaying] = useState(false);
  // El tiempo actual llega por el mismo canal de infoDelivery; se guarda en
  // un ref (no state) porque se actualiza varias veces por segundo.
  const currentTimeRef = useRef(0);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.origin !== YOUTUBE_ORIGIN) return;
      let data: unknown;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      const info = (data as {
        event?: string;
        info?: { playerState?: number; currentTime?: number };
      })?.info;
      if ((data as { event?: string })?.event !== "infoDelivery" || !info) return;
      if (info.playerState !== undefined) setPlaying(info.playerState === 1);
      if (info.currentTime !== undefined) currentTimeRef.current = info.currentTime;
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const sendCommand = (func: string, args: unknown[] = []) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args }),
      YOUTUBE_ORIGIN
    );
  };

  const toggle = () => {
    sendCommand(playing ? "pauseVideo" : "playVideo");
    setPlaying((prev) => !prev);
  };

  const skipForward = () => {
    sendCommand("seekTo", [currentTimeRef.current + SKIP_SECONDS, true]);
  };

  const handleIframeLoad = () => {
    // El reproductor solo manda infoDelivery (estado real) a quien se
    // "suscribe" primero con este mensaje.
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "listening", id: videoId, channel: "widget" }),
      YOUTUBE_ORIGIN
    );
  };

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={toggle}
        className="flex items-center gap-2 rounded-full bg-rose-500 px-4 py-2 text-sm font-medium text-white shadow transition-colors hover:bg-rose-600"
      >
        {playing ? "⏸ Pausar canción" : "▶ Reproducir canción"}
      </button>
      <button
        type="button"
        onClick={skipForward}
        aria-label={`Adelantar ${SKIP_SECONDS} segundos`}
        title={`Adelantar ${SKIP_SECONDS}s`}
        className="flex items-center justify-center rounded-full bg-rose-100 p-2.5 text-rose-600 shadow transition-colors hover:bg-rose-200 dark:bg-rose-900/40 dark:text-rose-200 dark:hover:bg-rose-900/70"
      >
        ⏩
      </button>
      {/* Audio sin video: autoplay=1 arranca la canción al abrir la cajita
          (el clic que la abrió cuenta como el gesto del usuario). El iframe
          se mantiene mínimo y oculto visualmente. */}
      <iframe
        ref={iframeRef}
        title="Canción secreta"
        src={`${YOUTUBE_ORIGIN}/embed/${videoId}?enablejsapi=1&playsinline=1&autoplay=1`}
        allow="autoplay; encrypted-media"
        onLoad={handleIframeLoad}
        style={{
          position: "absolute",
          width: 2,
          height: 2,
          opacity: 0,
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
