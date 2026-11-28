import { ArrowLeft, ArrowRight, Trophy } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { MAX_MISTAKES, countIn, guess, newRound, partsLeft, status, toKey, type Round } from '../logic/game';
import { form, triesLeft } from '../logic/slovak';
import { playSound } from '../logic/sounds';
import { THEMES } from '../logic/themes';
import type { Score, ThemeId } from '../logic/types';
import { Confetti } from './Confetti';
import { Figure } from './Figure';
import { StageFx, type Fx } from './StageFx';
import { Keyboard } from './Keyboard';
import { ProgressBar } from './ProgressBar';
import { StarIcon } from './StarIcon';
import { WordSlots } from './WordSlots';
import './screens.css';
import './effects.css';

/** Jedno hádané slovo – voliteľne s obrázkom a textom ako nápovedou. */
export interface PlayWord {
  word: string;
  hint?: string;
  imageUrl?: string | null;
}

interface GameScreenProps {
  theme: ThemeId;
  strict: boolean;
  words: PlayWord[];
  /** len tieto tlačidlá klávesnice (známe písmená); bez nich celá abeceda */
  keys?: string[];
  onBack: () => void;
  onFinish: (score: Score) => void;
}

export function GameScreen({ theme, strict, words, keys, onBack, onFinish }: GameScreenProps) {
  const t = THEMES[theme];
  const list = words.map((w) => w.word);
  const [index, setIndex] = useState(0);
  const [round, setRound] = useState<Round>(() => newRound(list[0], strict));
  const [score, setScore] = useState<Score>({ solved: 0, total: list.length, perfect: 0, mistakes: 0 });
  const [message, setMessage] = useState('Vyber písmeno.');
  const [shake, setShake] = useState(0);
  const [hop, setHop] = useState(0);
  /** posledná udalosť (správne / zle / výhra / prehra) – spúšťa animácie; id ich reštartuje */
  const [fx, setFx] = useState<Fx | null>(null);
  const fxId = useRef(0);
  const nextRef = useRef<HTMLButtonElement>(null);

  const st = status(round);
  const over = st !== 'playing';
  const last = index === list.length - 1;

  const onGuess = useCallback(
    (input: string) => {
      if (status(round) !== 'playing') return;
      const k = toKey(input, round.strict);
      if (keys && (!k || !keys.includes(k))) return; // písmeno, ktoré dieťa ešte nepozná
      const { round: next, result } = guess(round, input);
      const L = (toKey(input, round.strict) ?? input).toLocaleUpperCase('sk');
      if (result === 'repeat') {
        playSound('repeat');
        setMessage(`Písmeno ${L} už bolo.`);
        return;
      }
      if (result !== 'hit' && result !== 'miss') return;
      setRound(next);
      const s = status(next);
      const key = toKey(input, round.strict)!;
      setFx({ id: ++fxId.current, kind: s === 'playing' ? result : s, key });
      if (s === 'won') {
        playSound('win');
        setMessage(`${t.won} Slovo je ${next.word.toLocaleUpperCase('sk')}.`);
        setScore((sc) => ({ ...sc, solved: sc.solved + 1, perfect: sc.perfect + (next.mistakes === 0 ? 1 : 0), mistakes: sc.mistakes + next.mistakes }));
      } else if (s === 'lost') {
        playSound('lose');
        setShake((n) => n + 1);
        setMessage(`${t.lost} Hľadané slovo bolo ${next.word.toLocaleUpperCase('sk')}.`);
        setScore((sc) => ({ ...sc, mistakes: sc.mistakes + next.mistakes }));
      } else if (result === 'hit') {
        playSound('hit');
        setHop((n) => n + 1);
        const n = countIn(next, toKey(input, next.strict)!);
        setMessage(`Výborne! ${L} je v slove${n > 1 ? ` ${n}-krát` : ''}.`);
      } else {
        playSound('miss');
        setShake((n) => n + 1);
        setMessage(`${L} v slove nie je. ${triesLeft(partsLeft(next))}.`);
      }
    },
    [round, t, keys],
  );

  const goNext = useCallback(() => {
    if (last) {
      onFinish(score);
      return;
    }
    playSound('tap');
    const i = index + 1;
    setIndex(i);
    setRound(newRound(list[i], strict));
    setFx(null);
    setMessage('Nové slovo. Vyber písmeno.');
  }, [index, last, list, onFinish, score, strict]);

  // po skončení kola presunieme fokus na „Ďalšie slovo“ (Enter pokračuje)
  useEffect(() => {
    if (over) nextRef.current?.focus({ preventScroll: true });
  }, [over]);

  // fyzická klávesnica
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (over) return; // Enter na zameranom tlačidle „Ďalšie slovo“ rieši prehliadač
      if (toKey(e.key, strict)) {
        e.preventDefault();
        onGuess(e.key);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onGuess, over, strict]);

  const left = partsLeft(round);
  const mood = st === 'won' ? 'won' : st === 'lost' ? 'lost' : 'idle';

  return (
    <main className={`screen game game--${theme}`}>
      {fx?.kind === 'won' && <Confetti key={fx.id} count={80} />}
      <header className="page game__head">
        <button type="button" className="btn btn--secondary game__back" onClick={onBack}>
          <ArrowLeft size={22} strokeWidth={2.8} aria-hidden="true" />
          Späť
        </button>
        <div className="game__progress">
          <ProgressBar value={index + (over ? 1 : 0)} max={list.length} label="Postup hrou" />
          <span className="game__progress-label">
            Slovo {index + 1} z {list.length}
          </span>
        </div>
        <span key={score.solved} className={`badge badge--sun game__stars${score.solved ? ' is-bump' : ''}`} aria-label={`${score.solved} ${form(score.solved, 'uhádnuté slovo', 'uhádnuté slová', 'uhádnutých slov')}`}>
          <StarIcon variant="ink" size={18} /> {score.solved}
        </span>
      </header>

      <div className="page game__body">
        <section className={`stage stage--${t.tone}`} aria-label={t.name}>
          <button
            type="button"
            className="stage__figure"
            aria-label={`${t.poke}. ${left} zo ${MAX_MISTAKES} častí ešte stojí.`}
            onClick={() => {
              playSound('poke');
              setHop((n) => n + 1);
            }}
          >
            <Figure theme={theme} parts={left} mood={mood} shake={shake} hop={hop} />
          </button>
          <div className="stage__ground" aria-hidden="true" />
          {fx && <StageFx key={fx.id} fx={fx} />}
          <div className="lives" aria-hidden="true">
            {Array.from({ length: MAX_MISTAKES }, (_, i) => (
              <span key={i} className={`lives__pip ${i < left ? 'is-on' : 'is-off'}`} />
            ))}
          </div>
        </section>

        <section className="play" aria-label="Hádanie slova">
          {(words[index].imageUrl || words[index].hint) && (
            <figure className="clue" key={index}>
              {words[index].imageUrl && (
                <img className="clue__img" src={words[index].imageUrl!} alt={words[index].hint || 'Obrázok – nápoveda k hľadanému slovu'} />
              )}
              {words[index].hint && <figcaption className="clue__text">{words[index].hint}</figcaption>}
            </figure>
          )}
          <WordSlots round={round} status={st} fx={fx} />
          <p className={`play__msg play__msg--${st}`} role="status" aria-live="polite">
            {message}
          </p>
          {over ? (
            <div className="play__next">
              <button ref={nextRef} type="button" className="btn btn--primary btn--xl" onClick={goNext}>
                {last ? (
                  <>
                    <Trophy size={26} strokeWidth={2.6} aria-hidden="true" /> Pozrieť výsledky
                  </>
                ) : (
                  <>
                    Ďalšie slovo <ArrowRight size={26} strokeWidth={2.8} aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          ) : (
            <Keyboard round={round} disabled={over} keys={keys} onGuess={onGuess} />
          )}
        </section>
      </div>
    </main>
  );
}
