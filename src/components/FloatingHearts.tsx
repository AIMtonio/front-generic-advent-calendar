const HEARTS = [
  { left: "4%", size: 18, duration: 14, delay: 0 },
  { left: "12%", size: 24, duration: 18, delay: 2 },
  { left: "20%", size: 14, duration: 12, delay: 4 },
  { left: "28%", size: 20, duration: 16, delay: 1 },
  { left: "36%", size: 16, duration: 20, delay: 6 },
  { left: "44%", size: 26, duration: 13, delay: 3 },
  { left: "52%", size: 18, duration: 17, delay: 5 },
  { left: "60%", size: 22, duration: 15, delay: 8 },
  { left: "68%", size: 14, duration: 19, delay: 2 },
  { left: "76%", size: 24, duration: 14, delay: 7 },
  { left: "84%", size: 16, duration: 21, delay: 1 },
  { left: "92%", size: 20, duration: 16, delay: 9 },
];

/** Fondo decorativo de corazones flotando. Puramente estático/CSS, sin estado. */
export default function FloatingHearts() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {HEARTS.map((heart, i) => (
        <span
          key={i}
          className="heart-float absolute bottom-[-10%] text-rose-400/40 dark:text-rose-300/25"
          style={{
            left: heart.left,
            fontSize: heart.size,
            animationDuration: `${heart.duration}s`,
            animationDelay: `${heart.delay}s`,
          }}
        >
          ♥
        </span>
      ))}
    </div>
  );
}
