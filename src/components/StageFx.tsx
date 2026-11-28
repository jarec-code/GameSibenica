import type { CSSProperties } from 'react';
import { StarIcon } from './StarIcon';

export interface Fx {
  /** rastúce číslo – nový kľúč reštartuje animácie */
  id: number;
  kind: 'hit' | 'miss' | 'won' | 'lost';
  /** tlačidlo klávesnice, ktoré udalosť spustilo */
  key: string;
}

const PRAISE = ['Super!', 'Áno!', 'Výborne!', 'Bravo!', 'Paráda!', 'Trefa!'];
const OOPS = ['Ups!', 'Vedľa!', 'Ojoj!', 'Skús iné!'];
const COLORS = ['#ffc93c', '#4cb8f0', '#6c4fe0', '#ff7a6b', '#1a7f53'];

/** Lúče iskier rozložené po kruhu (uhol, vzdialenosť, oneskorenie). */
function ring(count: number, dist: number) {
  return Array.from({ length: count }, (_, i) => ({
    angle: (360 / count) * i + (i % 2 ? 12 : -6),
    dist: dist * (i % 3 === 0 ? 1.15 : 0.9),
    delay: (i % 4) * 0.03,
    color: COLORS[i % COLORS.length],
  }));
}

const HIT_SPARKS = ring(10, 150);
const WON_STARS = ring(12, 210);

/** Efekty nad pódiom s postavičkou – vznikajú pri každom pokuse a samy zmiznú. */
export function StageFx({ fx }: { fx: Fx }) {
  const pick = (list: string[]) => list[fx.id % list.length];
  return (
    <div className={`stage-fx stage-fx--${fx.kind}`} aria-hidden="true">
      {fx.kind === 'hit' && (
        <>
          <span className="stage-fx__ring" />
          {HIT_SPARKS.map((p, i) => (
            <span
              key={i}
              className="stage-fx__spark"
              style={{ '--a': `${p.angle}deg`, '--d': `${p.dist}px`, animationDelay: `${p.delay}s`, background: p.color } as CSSProperties}
            />
          ))}
          <span className="stage-fx__word stage-fx__word--hit">{pick(PRAISE)}</span>
        </>
      )}
      {fx.kind === 'miss' && (
        <>
          <span className="stage-fx__flash" />
          <span className="stage-fx__word stage-fx__word--miss">{pick(OOPS)}</span>
        </>
      )}
      {fx.kind === 'won' && (
        <>
          <span className="stage-fx__glow" />
          {WON_STARS.map((p, i) => (
            <span
              key={i}
              className="stage-fx__star"
              style={{ '--a': `${p.angle}deg`, '--d': `${p.dist}px`, animationDelay: `${0.1 + p.delay * 2}s` } as CSSProperties}
            >
              <StarIcon size={i % 3 === 0 ? 40 : 28} />
            </span>
          ))}
          <span className="stage-fx__banner">Výborne!</span>
        </>
      )}
      {fx.kind === 'lost' && <span className="stage-fx__flash stage-fx__flash--long" />}
    </div>
  );
}
