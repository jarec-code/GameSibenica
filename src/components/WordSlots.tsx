import { isRevealed, type Round, type RoundStatus } from '../logic/game';

/** Hľadané slovo: odkryté písmená, prázdne políčka; po prehre sa chýbajúce dopíšu inou farbou. */
export function WordSlots({ round, status }: { round: Round; status: RoundStatus }) {
  const letters = [...round.word];
  const shown = letters.map((ch) => (isRevealed(round, ch) || status === 'lost' ? ch.toLocaleUpperCase('sk') : ''));
  const spoken = shown.map((s) => s || 'prázdne').join(', ');
  return (
    <div
      className={`word word--${status}${letters.length > 8 ? ' word--long' : ''}`}
      role="img"
      aria-label={`Slovo má ${letters.length} písmen: ${spoken}`}
    >
      {letters.map((ch, i) => (
        <span key={i} className={`slot${shown[i] ? ' is-open' : ''}${!isRevealed(round, ch) && status === 'lost' ? ' is-missed' : ''}`}>
          {shown[i]}
        </span>
      ))}
    </div>
  );
}
