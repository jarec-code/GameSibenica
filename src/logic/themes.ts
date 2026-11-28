import type { ThemeId, Tone } from './types';

export interface Theme {
  id: ThemeId;
  name: string;
  tone: Tone;
  /** veta na úvodnej obrazovke */
  tagline: string;
  /** názvy 6 častí v poradí, v akom sa postavička skladá (pri chybe zmizne posledná) */
  parts: [string, string, string, string, string, string];
  won: string;
  lost: string;
  /** text tlačidla s postavičkou (ťuknutie = malá animácia) */
  poke: string;
}

export const THEMES: Record<ThemeId, Theme> = {
  snowman: {
    id: 'snowman',
    name: 'Snehuliak',
    tone: 'sky',
    tagline: 'Uhádni slovo skôr, než sa snehuliak roztopí!',
    parts: ['spodná guľa', 'stredná guľa', 'hlava', 'oči a mrkva', 'ruky a šál', 'klobúk'],
    won: 'Snehuliak je zachránený!',
    lost: 'Ojoj, snehuliak sa roztopil.',
    poke: 'Pošteklíš snehuliaka',
  },
  robot: {
    id: 'robot',
    name: 'Robot',
    tone: 'primary',
    tagline: 'Uhádni slovo skôr, než sa robot rozpadne!',
    parts: ['nohy', 'telo', 'hlava', 'oči a ústa', 'ruky', 'anténa'],
    won: 'Robot ti ďakuje: píp-píp!',
    lost: 'Ojoj, robot sa rozpadol.',
    poke: 'Zapípaš s robotom',
  },
  rocket: {
    id: 'rocket',
    name: 'Raketa',
    tone: 'sun',
    tagline: 'Uhádni slovo a pošli raketu do vesmíru!',
    parts: ['telo', 'okienko', 'krídla', 'špička', 'tryska', 'plameň'],
    won: 'Raketa letí do vesmíru!',
    lost: 'Ojoj, raketa sa rozobrala.',
    poke: 'Zatrasieš raketou',
  },
};

export const THEME_ORDER: ThemeId[] = ['snowman', 'robot', 'rocket'];
