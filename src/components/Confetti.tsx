import { useMemo } from 'react';

const COLORS = ['#ffc93c', '#4cb8f0', '#6c4fe0', '#ff7a6b', '#1a7f53'];

/** Konfety – čisto CSS animácia, vygenerovaná raz pri zobrazení. */
export function Confetti({ count = 60 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 1.6,
        duration: 2.4 + Math.random() * 2.2,
        rotate: Math.random() * 360,
        w: 8 + Math.random() * 8,
        h: Math.random() < 0.3 ? 8 + Math.random() * 6 : 16 + Math.random() * 8,
        round: Math.random() < 0.25,
        color: COLORS[i % COLORS.length],
        drift: (Math.random() - 0.5) * 120,
      })),
    [count],
  );
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti__piece"
          style={
            {
              left: `${p.left}%`,
              width: p.w,
              height: p.round ? p.w : p.h,
              borderRadius: p.round ? '50%' : 3,
              background: p.color,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              '--rot': `${p.rotate}deg`,
              '--drift': `${p.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
