import { useCallback, useEffect, useState } from 'react';
import { GameResultScreen } from './components/GameResultScreen';
import { GameScreen, type PlayWord } from './components/GameScreen';
import { StartScreen } from './components/StartScreen';
import { playSound } from './logic/sounds';
import { THEMES } from './logic/themes';
import type { GameSettings, Score } from './logic/types';
import { DIFFICULTIES, KNOWN_LETTERS, VOWELS, allowedKeys, emojiUrl, pickWords } from './logic/words';

type Screen = { name: 'start' } | { name: 'game'; round: number; words: PlayWord[]; keys?: string[] } | { name: 'result'; score: Score };

const SETTINGS_KEY = 'sibenica.settings';
const DEFAULTS: GameSettings = { theme: 'snowman', difficulty: 'easy', strict: false, limitLetters: false, known: [...VOWELS, 'm', 'l', 's', 'p'] };

/** Voľná hra na úvodnej adrese (vstavané slová). Nastavenia si prehliadač pamätá; neznáme hodnoty sa nahradia predvolenými. */
function loadSettings(): GameSettings {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null') as Partial<GameSettings> | null;
    return {
      theme: raw?.theme && raw.theme in THEMES ? raw.theme : DEFAULTS.theme,
      difficulty: raw?.difficulty && raw.difficulty in DIFFICULTIES ? raw.difficulty : DEFAULTS.difficulty,
      strict: typeof raw?.strict === 'boolean' ? raw.strict : DEFAULTS.strict,
      limitLetters: typeof raw?.limitLetters === 'boolean' ? raw.limitLetters : DEFAULTS.limitLetters,
      known: Array.isArray(raw?.known) ? raw.known.filter((l) => KNOWN_LETTERS.includes(l)) : DEFAULTS.known,
    };
  } catch {
    return DEFAULTS;
  }
}

export default function App() {
  const [settings, setSettings] = useState<GameSettings>(loadSettings);
  const [screen, setScreen] = useState<Screen>({ name: 'start' });

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      /* súkromné okno – nastavenia sa nezapamätajú */
    }
  }, [settings]);

  const go = useCallback((next: Screen) => {
    setScreen(next);
    window.scrollTo({ top: 0 });
  }, []);

  const startGame = useCallback(() => {
    playSound('start');
    const known = settings.limitLetters ? settings.known : null;
    const words = pickWords(settings.difficulty, undefined, Math.random, known).map((b) => ({ word: b.word, imageUrl: emojiUrl(b.emoji) }));
    if (!words.length) return;
    go({ name: 'game', round: Date.now(), words, keys: known ? allowedKeys(known, settings.strict) : undefined });
  }, [go, settings]);
  const finish = useCallback((score: Score) => go({ name: 'result', score }), [go]);
  const toStart = useCallback(() => {
    playSound('tap');
    go({ name: 'start' });
  }, [go]);

  switch (screen.name) {
    case 'start':
      return <StartScreen settings={settings} onSettingsChange={setSettings} onStart={startGame} />;
    case 'game':
      // nový „round“ = nová hra s novými slovami
      return (
        <GameScreen key={screen.round} theme={settings.theme} strict={settings.strict} words={screen.words} keys={screen.keys} onBack={toStart} onFinish={finish} />
      );
    case 'result':
      return (
        <GameResultScreen
          theme={settings.theme}
          score={screen.score}
          info={{ value: DIFFICULTIES[settings.difficulty].title, label: `téma: ${THEMES[settings.theme].name.toLowerCase()}` }}
          onPlayAgain={startGame}
          secondary={{ label: 'Zmeniť tému', onClick: toStart }}
        />
      );
  }
}
