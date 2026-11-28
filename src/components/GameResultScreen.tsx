import { Check, LayoutGrid, RotateCcw, Sparkles, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { form } from '../logic/slovak';
import { THEMES } from '../logic/themes';
import type { Score, ThemeId } from '../logic/types';
import { Confetti } from './Confetti';
import { Figure } from './Figure';
import { Scenery } from './Scenery';
import { ScoreCard } from './ScoreCard';
import { StarIcon } from './StarIcon';
import './screens.css';

interface GameResultScreenProps {
  theme: ThemeId;
  score: Score;
  /** tretia karta štatistík (napr. náročnosť alebo názov hry) */
  info: { value: string; label: string };
  onPlayAgain: () => void;
  /** druhé tlačidlo (napr. „Zmeniť tému“); bez neho sa nezobrazí */
  secondary?: { label: string; onClick: () => void };
}

function headline(score: Score): [string, string] {
  if (score.solved === score.total) return ['Výborne! Všetky slová!', 'Ani jedno slovo ti neuniklo.'];
  if (score.solved * 2 >= score.total) return ['Skvelá práca!', 'Väčšina slov je uhádnutá.'];
  if (score.solved > 0) return ['Dobrý začiatok!', 'Skús to ešte raz, pôjde to lepšie.'];
  return ['Nevadí, skús to znova!', 'Začni písmenami A, E, O – bývajú v mnohých slovách.'];
}

export function GameResultScreen({ theme, score, info, onPlayAgain, secondary }: GameResultScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const t = THEMES[theme];
  const [title, subtitle] = headline(score);
  const good = score.solved * 2 >= score.total;

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="screen result">
      <section className="hero result__hero">
        <Scenery clouds={false} />
        {good && <Confetti />}
        <div className="page result__page">
          <div className="result__figure">
            <Figure theme={theme} mood={good && theme !== 'rocket' ? 'won' : 'idle'} label={t.name} />
          </div>

          <div className="result__stars" role="img" aria-label={`Uhádnuté ${score.solved} z ${score.total} slov`}>
            {Array.from({ length: score.total }, (_, i) => (
              <StarIcon key={i} filled={i < score.solved} size={i === Math.floor(score.total / 2) ? 84 : 64} className="result__star" style={{ animationDelay: `${0.25 + i * 0.15}s` }} />
            ))}
          </div>

          <div className="result__titles">
            <h1 className="result__title" ref={headingRef} tabIndex={-1}>
              {title}
            </h1>
            <p className="result__subtitle">{subtitle}</p>
          </div>

          <section className="result__stats" aria-label="Výsledky hry">
            <ScoreCard tone="leaf" icon={<Check size={28} strokeWidth={3} />} value={`${score.solved} z ${score.total}`} label="uhádnuté slová" />
            <ScoreCard
              tone="sun"
              icon={<X size={28} strokeWidth={3} />}
              value={score.mistakes}
              label={form(score.mistakes, 'nesprávne písmeno', 'nesprávne písmená', 'nesprávnych písmen')}
            />
            <ScoreCard
              tone="sky"
              icon={<StarIcon variant="ink" size={30} />}
              value={info.value}
              label={info.label}
            />
          </section>

          {score.perfect > 0 && (
            <p className="result__bonus">
              <Sparkles size={20} aria-hidden="true" /> Bez jedinej chyby: {score.perfect}{' '}
              {form(score.perfect, 'slovo', 'slová', 'slov')}!
            </p>
          )}

          <div className="result__actions">
            <button type="button" className="btn btn--primary btn--xl" onClick={onPlayAgain}>
              <RotateCcw size={26} strokeWidth={2.8} aria-hidden="true" />
              Hrať znova
            </button>
            {secondary && (
              <button type="button" className="btn btn--secondary btn--xl" onClick={secondary.onClick}>
                <LayoutGrid size={26} strokeWidth={2.6} aria-hidden="true" />
                {secondary.label}
              </button>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
