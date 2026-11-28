import type { Round } from '../logic/game';
import { countIn, keyboard } from '../logic/game';

interface KeyboardProps {
  round: Round;
  disabled: boolean;
  /** len tieto tlačidlá (známe písmená) */
  keys?: string[];
  onGuess: (key: string) => void;
}

/** Klávesnica s písmenami v abecednom poradí (deťom sa v nej hľadá ľahšie ako v QWERTZ). */
export function Keyboard({ round, disabled, keys, onGuess }: KeyboardProps) {
  return (
    <div className={`keys${round.strict && !keys ? ' keys--strict' : ''}${keys && keys.length <= 12 ? ' keys--few' : ''}`} role="group" aria-label="Písmená">
      {(keys ?? keyboard(round.strict)).map((k) => {
        const used = round.guessed.includes(k);
        const hit = used && countIn(round, k) > 0;
        const state = used ? (hit ? ' is-hit' : ' is-miss') : '';
        const L = k.toLocaleUpperCase('sk');
        return (
          <button
            key={k}
            type="button"
            className={`key${state}`}
            disabled={disabled || used}
            aria-label={used ? `${L} – ${hit ? 'je v slove' : 'nie je v slove'}` : `Písmeno ${L}`}
            onClick={() => onGuess(k)}
          >
            {L}
          </button>
        );
      })}
    </div>
  );
}
