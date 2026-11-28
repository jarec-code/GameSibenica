import { Check } from 'lucide-react';
import { form } from '../logic/slovak';
import { playSound } from '../logic/sounds';
import { KNOWN_LETTERS, MIN_KNOWN, VOWELS } from '../logic/words';

interface LetterPickerProps {
  enabled: boolean;
  onEnabledChange: (on: boolean) => void;
  known: string[];
  onKnownChange: (known: string[]) => void;
  /** koľko slov sa dá zo známych písmen zložiť pri zvolenej dĺžke slov */
  available: number;
}

/** „Ktoré písmená už poznáš?“ – pre deti, ktoré sa abecedu ešte len učia. */
export function LetterPicker({ enabled, onEnabledChange, known, onKnownChange, available }: LetterPickerProps) {
  const set = new Set(known);
  const missing = Math.max(0, MIN_KNOWN - known.length);
  const toggle = (l: string) => {
    const on = !set.has(l);
    playSound(on ? 'on' : 'off');
    onKnownChange(on ? KNOWN_LETTERS.filter((x) => x === l || set.has(x)) : known.filter((x) => x !== l));
  };

  let status: { text: string; warn: boolean };
  if (missing > 0) status = { text: `Vyber ešte ${missing} ${form(missing, 'písmeno', 'písmená', 'písmen')} (aspoň ${MIN_KNOWN}).`, warn: true };
  else if (available === 0)
    status = { text: 'Z týchto písmen sa nedá zložiť žiadne slovo. Pridaj písmená alebo zvoľ kratšie slová.', warn: true };
  else status = { text: `Z týchto písmen vieme zložiť ${available} ${form(available, 'slovo', 'slová', 'slov')}.`, warn: false };

  return (
    <section className={`letters${enabled ? ' is-on' : ''}`} aria-labelledby="letters-title">
      <div className="letters__head">
        <h2 id="letters-title" className="section-title">
          Ktoré písmená už poznáš?
        </h2>
        <label className="switch letters__switch">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => {
              playSound(e.target.checked ? 'on' : 'off');
              onEnabledChange(e.target.checked);
            }}
          />
          <span className="switch__track" aria-hidden="true">
            <span className="switch__thumb" />
          </span>
          <span className="switch__text">
            <span className="switch__label">Hrať len so známymi písmenami</span>
            <span className="switch__hint">{enabled ? 'Slová budú len z vybraných písmen.' : 'Teraz sa hrá s celou abecedou.'}</span>
          </span>
        </label>
      </div>

      {enabled && (
        <>
          <div className="letters__grid" role="group" aria-label="Známe písmená">
            {KNOWN_LETTERS.map((l) => {
              const on = set.has(l);
              return (
                <button
                  key={l}
                  type="button"
                  className={`letter${on ? ' is-on' : ''}${VOWELS.includes(l) ? ' letter--vowel' : ''}`}
                  aria-pressed={on}
                  aria-label={`Písmeno ${l.toLocaleUpperCase('sk')}`}
                  onClick={() => toggle(l)}
                >
                  {l.toLocaleUpperCase('sk')}
                  {on && (
                    <span className="letter__check" aria-hidden="true">
                      <Check strokeWidth={3.6} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="letters__foot">
            <div className="letters__presets">
              <button type="button" className="btn btn--secondary letters__preset" onClick={() => onKnownChange(KNOWN_LETTERS.filter((l) => VOWELS.includes(l) || set.has(l)))}>
                + Samohlásky
              </button>
              <button type="button" className="btn btn--secondary letters__preset" onClick={() => onKnownChange([...KNOWN_LETTERS])}>
                Všetky
              </button>
              <button type="button" className="btn btn--secondary letters__preset" onClick={() => onKnownChange([])}>
                Zrušiť výber
              </button>
            </div>
            <p className={`letters__status${status.warn ? ' is-warn' : ''}`} aria-live="polite">
              {status.text}
            </p>
          </div>
          <p className="letters__note">Dĺžne (Á, Í, Ú …) patria k svojmu písmenu. Písmená s mäkčeňom sa vyberajú zvlášť.</p>
        </>
      )}
    </section>
  );
}
