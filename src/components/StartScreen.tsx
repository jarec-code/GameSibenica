import { ArrowRight } from 'lucide-react';
import { playSound } from '../logic/sounds';
import { THEME_ORDER, THEMES } from '../logic/themes';
import type { GameSettings } from '../logic/types';
import { DIFFICULTIES, DIFFICULTY_ORDER, MIN_KNOWN, WORDS_PER_GAME, availableWords } from '../logic/words';
import { words } from '../logic/slovak';
import { LetterPicker } from './LetterPicker';
import { ChoiceCards } from './ChoiceCards';
import { Figure } from './Figure';
import { Scenery } from './Scenery';
import { StarIcon } from './StarIcon';
import './screens.css';

interface StartScreenProps {
  settings: GameSettings;
  onSettingsChange: (settings: GameSettings) => void;
  onStart: () => void;
}

export function StartScreen({ settings, onSettingsChange, onStart }: StartScreenProps) {
  const { theme, difficulty, strict, limitLetters, known } = settings;
  const set = (patch: Partial<GameSettings>) => onSettingsChange({ ...settings, ...patch });
  const t = THEMES[theme];
  const knownOrAll = limitLetters ? known : null;
  const count = (d: typeof difficulty) => availableWords(d, knownOrAll).length;
  const available = count(difficulty);
  const ready = !limitLetters || (known.length >= MIN_KNOWN && available > 0);
  const startIfReady = () => {
    if (ready) onStart();
  };

  return (
    <main className="screen start">
      <section className="hero start__hero">
        <Scenery />
        <div className="page start__top">
          <div className="start__titles">
            <div className="start__badges">
              <span className="badge badge--sky">Slovná hra</span>
              <span className="badge badge--primary">Hádaj písmená</span>
            </div>
            <h1 className="start__title">Písmenková výzva</h1>
            <p className="start__subtitle">{t.tagline}</p>
          </div>
          <div className="start__figure">
            <Figure key={theme} theme={theme} hop={1} label={`${t.name} – hlavná postavička hry`} />
          </div>
        </div>
      </section>

      <section className="page start__choose" aria-label="Nastavenie hry">
        <div className="start__group">
          <h2 className="section-title">Koho zachrániš?</h2>
          <ChoiceCards
            label="Výber témy"
            value={theme}
            onConfirm={startIfReady}
            onChange={(id) => {
              if (id !== theme) playSound('select');
              set({ theme: id });
            }}
            choices={THEME_ORDER.map((id) => ({
              id,
              tone: THEMES[id].tone,
              content: (
                <>
                  <span className="theme-card__pic">
                    <Figure theme={id} />
                  </span>
                  <span className="choice-card__title">{THEMES[id].name}</span>
                </>
              ),
            }))}
          />
        </div>

        <div className="start__group">
          <h2 className="section-title">Aké dlhé slová?</h2>
          <ChoiceCards
            label="Výber náročnosti"
            value={difficulty}
            onConfirm={startIfReady}
            onChange={(id) => {
              if (id !== difficulty) playSound('select');
              set({ difficulty: id });
            }}
            choices={DIFFICULTY_ORDER.map((id) => {
              const d = DIFFICULTIES[id];
              return {
                id,
                tone: d.tone,
                content: (
                  <>
                    <span className="level-card__stars" aria-label={`${d.stars} z 3 hviezdičiek`}>
                      {[0, 1, 2].map((s) => (
                        <StarIcon key={s} size={22} filled={s < d.stars} />
                      ))}
                    </span>
                    <span className="choice-card__title">{d.title}</span>
                    <span className="choice-card__detail">
                      {limitLetters ? `${d.detail} · ${words(count(id))}` : d.detail}
                    </span>
                  </>
                ),
              };
            })}
          />
        </div>

        <LetterPicker
          enabled={limitLetters}
          onEnabledChange={(on) => set({ limitLetters: on })}
          known={known}
          onKnownChange={(k) => set({ known: k })}
          available={available}
        />

        <div className="start__cta">
          <label className="switch">
            <input
              type="checkbox"
              checked={strict}
              onChange={(e) => {
                playSound(e.target.checked ? 'on' : 'off');
                set({ strict: e.target.checked });
              }}
            />
            <span className="switch__track" aria-hidden="true">
              <span className="switch__thumb" />
            </span>
            <span className="switch__text">
              <span className="switch__label">Hádať aj dĺžne a mäkčene</span>
              <span className="switch__hint">{strict ? 'Á, Č, Š … sú samostatné písmená' : '„A“ odkryje aj Á a Ä'}</span>
            </span>
          </label>
          <p className="start__selected" aria-live="polite">
            {t.name} · {DIFFICULTIES[difficulty].title.toLowerCase()} · {words(Math.min(WORDS_PER_GAME, available))}
            {limitLetters && ready && ` · ${known.length} známych písmen`}
          </p>
          <button type="button" className="btn btn--primary btn--xl start__go" onClick={startIfReady} disabled={!ready}>
            Začať hru
            <ArrowRight size={28} strokeWidth={2.8} aria-hidden="true" />
          </button>
        </div>
      </section>
      <footer className="page start__credits">
        Obrázky slov:{' '}
        <a href="https://github.com/jdecked/twemoji" target="_blank" rel="noopener">
          Twemoji
        </a>{' '}
        (CC-BY 4.0)
      </footer>
    </main>
  );
}
