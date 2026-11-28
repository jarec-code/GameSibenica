import type { CSSProperties } from 'react';
import { isRevealed, keyOf, type Round, type RoundStatus } from '../logic/game';
import type { Fx } from './StageFx';

interface WordSlotsProps {
  round: Round;
  status: RoundStatus;
  /** posledný pokus – novoodkryté písmená sa otočia a zaiskria, pri chybe sa slovo zatrasie */
  fx: Fx | null;
}

/** Hľadané slovo: odkryté písmená, prázdne políčka; po prehre sa chýbajúce dopíšu inou farbou. */
export function WordSlots({ round, status, fx }: WordSlotsProps) {
  const letters = [...round.word];
  const shown = letters.map((ch) => (isRevealed(round, ch) || status === 'lost' ? ch.toLocaleUpperCase('sk') : ''));
  const spoken = shown.map((s) => s || 'prázdne').join(', ');
  const fresh = fx && fx.kind !== 'miss' ? fx.key : null;
  let order = 0;

  return (
    <div
      // striedanie tried is-wrong-0 / -1 reštartuje zatrasenie pri každej chybe bez prekreslenia políčok
      className={`word word--${status}${letters.length > 8 ? ' word--long' : ''}${fx?.kind === 'miss' ? ` is-wrong-${fx.id % 2}` : ''}`}
      role="img"
      aria-label={`Slovo má ${letters.length} písmen: ${spoken}`}
    >
      {letters.map((ch, i) => {
        const isNew = fresh !== null && keyOf(ch, round.strict) === fresh;
        const missed = !isRevealed(round, ch) && status === 'lost';
        const style = { '--i': i, '--o': isNew || missed ? order++ : 0 } as CSSProperties;
        return (
          <span
            key={i}
            className={`slot${shown[i] ? ' is-open' : ''}${isNew ? ' is-new' : ''}${missed ? ' is-missed' : ''}`}
            style={style}
          >
            {shown[i]}
            {isNew && status === 'playing' && (
              <span className="slot__sparks" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5].map((k) => (
                  <span key={k} style={{ '--a': `${k * 60}deg` } as CSSProperties} />
                ))}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
