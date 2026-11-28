import { ArrowRight, Image as ImageIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ApiError, fetchGame } from './api';
import { Figure } from './components/Figure';
import { GameResultScreen } from './components/GameResultScreen';
import { GameScreen, type PlayWord } from './components/GameScreen';
import { Scenery } from './components/Scenery';
import './components/screens.css';
import { words as wordsText } from './logic/slovak';
import { playSound } from './logic/sounds';
import { THEMES } from './logic/themes';
import type { Score } from './logic/types';
import { imageUrl, type GameData } from './shared/api';

type Screen = { name: 'start' } | { name: 'game'; round: number; words: PlayWord[] } | { name: 'result'; score: Score };

function shuffled<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Hra pripravená v editore – adresa /hra/<id>. */
export function InstanceApp({ id }: { id: string }) {
  const [game, setGame] = useState<GameData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [screen, setScreen] = useState<Screen>({ name: 'start' });

  useEffect(() => {
    fetchGame(id)
      .then((g) => {
        setGame(g);
        document.title = `${g.title} – Šibenica`;
      })
      .catch((e: unknown) =>
        setError(e instanceof ApiError && e.status === 404 ? 'Táto hra neexistuje. Skontroluj odkaz od pani učiteľky alebo pána učiteľa.' : String((e as Error).message)),
      );
  }, [id]);

  const go = useCallback((next: Screen) => {
    setScreen(next);
    window.scrollTo({ top: 0 });
  }, []);

  const start = useCallback(() => {
    if (!game) return;
    playSound('start');
    const list = game.words.map((w) => ({ word: w.word, hint: w.hint, imageUrl: w.imageId ? imageUrl(w.imageId) : null }));
    go({ name: 'game', round: Date.now(), words: game.shuffle ? shuffled(list) : list });
  }, [game, go]);

  if (error || !game) {
    return (
      <main className="screen start">
        <section className="hero start__hero">
          <Scenery />
          <div className="page start__top">
            <div className="start__titles">
              <h1 className="start__title">Šibenica</h1>
              <p className="start__subtitle" role={error ? 'alert' : 'status'}>
                {error ?? 'Načítavam hru…'}
              </p>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const t = THEMES[game.theme];
  const toStart = () => {
    playSound('tap');
    go({ name: 'start' });
  };

  switch (screen.name) {
    case 'start': {
      const pictures = game.words.filter((w) => w.imageId).length;
      return (
        <main className="screen start">
          <section className="hero start__hero">
            <Scenery />
            <div className="page start__top">
              <div className="start__titles">
                <div className="start__badges">
                  <span className="badge badge--sky">Šibenica</span>
                  <span className="badge badge--primary">{wordsText(game.words.length)}</span>
                  {pictures > 0 && (
                    <span className="badge badge--sun">
                      <ImageIcon size={16} strokeWidth={2.6} aria-hidden="true" /> s obrázkami
                    </span>
                  )}
                </div>
                <h1 className="start__title">{game.title}</h1>
                <p className="start__subtitle">{t.tagline}</p>
              </div>
              <div className="start__figure">
                <Figure theme={game.theme} hop={1} label={`${t.name} – hlavná postavička hry`} />
              </div>
            </div>
          </section>
          <section className="page instance__cta">
            <button type="button" className="btn btn--primary btn--xl" onClick={start} autoFocus>
              Začať hru
              <ArrowRight size={28} strokeWidth={2.8} aria-hidden="true" />
            </button>
          </section>
        </main>
      );
    }
    case 'game':
      return <GameScreen key={screen.round} theme={game.theme} strict={game.strict} words={screen.words} onBack={toStart} onFinish={(score) => go({ name: 'result', score })} />;
    case 'result':
      return <GameResultScreen theme={game.theme} score={screen.score} info={{ value: t.name, label: game.title }} onPlayAgain={start} />;
  }
}
