import { ArrowRight, Heart, Image as ImageIcon, Keyboard, LayoutGrid } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { MAX_MISTAKES } from '../logic/game';
import { words as wordsText } from '../logic/slovak';
import { playSound } from '../logic/sounds';
import { THEMES } from '../logic/themes';
import type { GameData } from '../shared/api';
import { Figure } from './Figure';
import { Scenery } from './Scenery';
import './screens.css';
import './instance.css';

/** Písmenká, ktoré poletujú okolo postavičky (pozícia v %, veľkosť, farba, oneskorenie). */
const TILES: Array<{ ch: string; x: number; y: number; size: number; tone: string; delay: number; rot: number }> = [
  { ch: 'A', x: 6, y: 14, size: 64, tone: 'sun', delay: 0, rot: -10 },
  { ch: 'Š', x: 80, y: 8, size: 72, tone: 'primary', delay: -1.2, rot: 8 },
  { ch: 'K', x: 88, y: 52, size: 56, tone: 'sky', delay: -2.1, rot: 12 },
  { ch: 'O', x: 2, y: 58, size: 56, tone: 'coral', delay: -0.6, rot: 6 },
  { ch: 'E', x: 18, y: 84, size: 48, tone: 'leaf', delay: -1.7, rot: -6 },
  { ch: 'Ž', x: 74, y: 86, size: 50, tone: 'sun', delay: -2.6, rot: -12 },
];

interface InstanceStartProps {
  game: GameData;
  onStart: () => void;
}

/** Úvodná obrazovka hry z odkazu – vyplní celú obrazovku: postavička na pódiu, návod v 3 krokoch, štart. */
export function InstanceStart({ game, onStart }: InstanceStartProps) {
  const t = THEMES[game.theme];
  const pictures = game.words.filter((w) => w.imageId).length;
  const [hop, setHop] = useState(1);

  const steps = [
    pictures > 0
      ? { icon: <ImageIcon strokeWidth={2.6} />, title: 'Pozri sa na obrázok', text: 'Napovie ti, aké slovo hľadáš.' }
      : { icon: <LayoutGrid strokeWidth={2.6} />, title: 'Spočítaj políčka', text: 'Každé políčko je jedno písmeno.' },
    { icon: <Keyboard strokeWidth={2.6} />, title: 'Hádaj písmená', text: 'Ťukni na písmeno alebo ho napíš.' },
    { icon: <Heart strokeWidth={2.6} />, title: t.rescue, text: `${t.rescueHint} Máš ${MAX_MISTAKES} pokusov.` },
  ];

  return (
    <main className={`screen istart istart--${t.tone}`}>
      <Scenery />
      <div className="page istart__page">
        <div className="istart__text">
          <div className="start__badges">
            <span className="badge badge--sky">Písmenková výzva</span>
            <span className="badge badge--primary">{wordsText(game.words.length)}</span>
            {pictures > 0 && (
              <span className="badge badge--sun">
                <ImageIcon size={16} strokeWidth={2.6} aria-hidden="true" /> s obrázkami
              </span>
            )}
          </div>
          <h1 className="istart__title">{game.title}</h1>
          <p className="istart__tagline">{t.tagline}</p>

          <ol className="istart__steps" aria-label="Ako sa hrá">
            {steps.map((s, i) => (
              <li key={i} className={`istart__step istart__step--${i}`}>
                <span className="istart__step-icon" aria-hidden="true">
                  {s.icon}
                  <span className="istart__step-num">{i + 1}</span>
                </span>
                <span className="istart__step-text">
                  <strong>{s.title}</strong>
                  <span>{s.text}</span>
                </span>
              </li>
            ))}
          </ol>

          <button type="button" className="btn btn--primary btn--xl istart__go" onClick={onStart} autoFocus>
            Začať hru
            <ArrowRight size={30} strokeWidth={2.8} aria-hidden="true" />
          </button>
        </div>

        <div className="istart__stage">
          <span className="istart__disc" aria-hidden="true" />
          {TILES.map((tile, i) => (
            <span
              key={i}
              className={`istart__tile istart__tile--${tile.tone}`}
              aria-hidden="true"
              style={
                {
                  left: `${tile.x}%`,
                  top: `${tile.y}%`,
                  '--size': `${tile.size}px`,
                  '--rot': `${tile.rot}deg`,
                  animationDelay: `${tile.delay}s`,
                } as CSSProperties
              }
            >
              {tile.ch}
            </span>
          ))}
          <button
            type="button"
            className="istart__figure"
            aria-label={t.poke}
            onClick={() => {
              playSound('poke');
              setHop((n) => n + 1);
            }}
          >
            <Figure theme={game.theme} hop={hop} />
          </button>
          <span className="istart__shadow" aria-hidden="true" />
        </div>
      </div>
    </main>
  );
}
