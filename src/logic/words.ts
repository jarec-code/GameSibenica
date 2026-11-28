import type { DifficultyId, Tone } from './types';

export interface Difficulty {
  id: DifficultyId;
  title: string;
  detail: string;
  stars: number;
  tone: Tone;
}

export const DIFFICULTIES: Record<DifficultyId, Difficulty> = {
  easy: { id: 'easy', title: 'Krátke slová', detail: '3–5 písmen', stars: 1, tone: 'sky' },
  medium: { id: 'medium', title: 'Stredné slová', detail: '6–7 písmen', stars: 2, tone: 'sun' },
  hard: { id: 'hard', title: 'Dlhé slová', detail: '8 a viac písmen', stars: 3, tone: 'primary' },
};

export const DIFFICULTY_ORDER: DifficultyId[] = ['easy', 'medium', 'hard'];

/** Počet slov v jednej hre. */
export const WORDS_PER_GAME = 5;

/** Slová známe deťom 6–11 rokov (podstatné mená, malými písmenami). */
export const WORDS: Record<DifficultyId, string[]> = {
  easy: [
    'pes', 'dom', 'les', 'syr', 'kôň', 'myš', 'auto', 'ryba', 'slon', 'koza', 'okno', 'vlak', 'more', 'zima',
    'sneh', 'ruka', 'noha', 'hora', 'žaba', 'kvet', 'lopta', 'kniha', 'líška', 'motýľ', 'zajac', 'tráva',
  ],
  medium: [
    'jablko', 'medveď', 'hruška', 'tanier', 'oblaky', 'raketa', 'cukrík', 'jahoda', 'ovocie', 'lienka',
    'papagáj', 'ceruzka', 'kamarát', 'bicykel', 'záhrada', 'slnečko', 'kapusta', 'kocúrik', 'dáždnik', 'ponožky',
  ],
  hard: [
    'lietadlo', 'čokoláda', 'zelenina', 'húsenica', 'zmrzlina', 'krokodíl', 'snehuliak', 'rozprávka', 'palacinka',
    'kamarátka', 'prázdniny', 'knižnica', 'veverička', 'korytnačka', 'chobotnica', 'dinosaurus',
  ],
};

/** Vyberie `count` rôznych náhodných slov danej náročnosti. */
export function pickWords(difficulty: DifficultyId, count = WORDS_PER_GAME, random = Math.random): string[] {
  const pool = [...WORDS[difficulty]];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}
