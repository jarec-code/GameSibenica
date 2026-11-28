import type { CSSProperties } from 'react';

interface SceneryProps {
  clouds?: boolean;
}

/**
 * Obláčiky plávajú po oblohe zľava doprava (rôzna veľkosť, výška a rýchlosť)
 * a jemne sa pritom vznášajú. Záporné oneskorenie = mraky sú rozmiestnené hneď od začiatku.
 */
const CLOUDS: Array<{ top: string; size: number; duration: number; delay: number; bob: number; opacity?: number }> = [
  { top: '6%', size: 150, duration: 70, delay: -12, bob: 7 },
  { top: '22%', size: 96, duration: 52, delay: -40, bob: 5, opacity: 0.85 },
  { top: '10%', size: 120, duration: 85, delay: -58, bob: 6 },
  { top: '38%', size: 80, duration: 60, delay: -5, bob: 4, opacity: 0.8 },
  { top: '16%', size: 180, duration: 100, delay: -80, bob: 8, opacity: 0.95 },
];

function Cloud() {
  return (
    <svg viewBox="0 0 120 56" width="100%" height="100%" aria-hidden="true">
      <path
        d="M22 52 C8 52 2 44 4 36 C6 28 14 24 22 26 C22 14 34 6 46 10 C52 2 68 0 78 8 C88 4 102 10 102 22 C112 22 118 30 116 38 C114 47 106 52 96 52 Z"
        fill="#ffffff"
      />
      <path d="M14 46 C30 50 90 50 108 44" fill="none" stroke="#e8f4fb" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** Pozadie sekcie: svetlomodrá obloha, zelené kopce, plávajúce obláčiky. Vyplní rodičovský element. */
export function Scenery({ clouds = true }: SceneryProps) {
  return (
    <div className="scene" aria-hidden="true">
      <div className="scene__sky" />
      {clouds &&
        CLOUDS.map((c, i) => (
          <span
            key={i}
            className="cloud"
            style={
              {
                top: c.top,
                width: c.size,
                height: c.size * 0.47,
                opacity: c.opacity ?? 1,
                animationDuration: `${c.duration}s`,
                animationDelay: `${c.delay}s`,
                '--bob': `${c.bob}px`,
                // pri vypnutých animáciách stoja mraky rozmiestnené po oblohe
                '--rest': `${6 + i * 19}vw`,
              } as CSSProperties
            }
          >
            <span className="cloud__puff">
              <Cloud />
            </span>
          </span>
        ))}
      <span className="scene__hill scene__hill--1" />
      <span className="scene__hill scene__hill--2" />
    </div>
  );
}
