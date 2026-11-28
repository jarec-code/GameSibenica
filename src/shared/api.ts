/**
 * Dátové typy a validácia zdieľané medzi prehliadačom a serverom.
 * Server ich spúšťa priamo cez Node (type stripping), preto importy s príponou .ts.
 */
import { STRICT_LETTERS } from '../logic/game.ts';
import { THEME_ORDER } from '../logic/themes.ts';
import type { ThemeId } from '../logic/types.ts';

export interface WordItem {
  /** malými písmenami, len písmená slovenskej abecedy */
  word: string;
  /** voliteľná textová nápoveda (môže byť prázdna) */
  hint: string;
  /** id obrázka (vizuálna nápoveda) alebo null */
  imageId: string | null;
}

export interface GameInput {
  title: string;
  theme: ThemeId;
  /** true = Á, Č, Š … sú samostatné písmená */
  strict: boolean;
  /** true = slová v náhodnom poradí */
  shuffle: boolean;
  words: WordItem[];
}

export interface GameData extends GameInput {
  id: string;
  updatedAt: string;
}

export interface GameSummary {
  id: string;
  title: string;
  theme: ThemeId;
  wordCount: number;
  imageCount: number;
  updatedAt: string;
}

export const LIMITS = {
  titleMax: 80,
  hintMax: 80,
  wordMin: 2,
  wordMax: 16,
  wordsMax: 30,
  imageBytesMax: 1_500_000,
} as const;

export const IMAGE_TYPES = ['image/webp', 'image/jpeg', 'image/png'] as const;

export const imageUrl = (id: string) => `/api/images/${id}`;
export const gamePath = (id: string) => `/hra/${id}`;

const LETTERS = new Set(STRICT_LETTERS);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Upraví zápis slova (medzery, veľké písmená) – kontrolu robí `wordProblem`. */
export function normalizeWord(raw: string): string {
  return raw.trim().normalize('NFC').toLocaleLowerCase('sk');
}

/** Vráti popis problému so slovom, alebo null, ak je v poriadku. */
export function wordProblem(word: string): string | null {
  const letters = [...word];
  if (letters.length === 0) return 'Slovo je prázdne.';
  const bad = letters.filter((ch) => !LETTERS.has(ch));
  if (bad.length) {
    const shown = [...new Set(bad)].map((ch) => (ch === ' ' ? 'medzera' : `„${ch}“`)).join(', ');
    return `Slovo môže obsahovať len písmená (nesmie: ${shown}).`;
  }
  if (letters.length < LIMITS.wordMin) return `Slovo musí mať aspoň ${LIMITS.wordMin} písmená.`;
  if (letters.length > LIMITS.wordMax) return `Slovo môže mať najviac ${LIMITS.wordMax} písmen.`;
  return null;
}

type Result<T> = { ok: true; value: T } | { ok: false; error: string };

/** Overí a upraví hru prijatú z editora (na serveri aj pred uložením v prehliadači). */
export function validateGame(raw: unknown): Result<GameInput> {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'Chýbajú údaje hry.' };
  const r = raw as Record<string, unknown>;
  const title = typeof r.title === 'string' ? r.title.trim() : '';
  if (!title) return { ok: false, error: 'Zadaj názov hry.' };
  if (title.length > LIMITS.titleMax) return { ok: false, error: `Názov môže mať najviac ${LIMITS.titleMax} znakov.` };
  if (typeof r.theme !== 'string' || !THEME_ORDER.includes(r.theme as ThemeId)) return { ok: false, error: 'Neznáma téma.' };
  if (!Array.isArray(r.words) || r.words.length === 0) return { ok: false, error: 'Pridaj aspoň jedno slovo.' };
  if (r.words.length > LIMITS.wordsMax) return { ok: false, error: `Hra môže mať najviac ${LIMITS.wordsMax} slov.` };

  const words: WordItem[] = [];
  for (const [i, w] of r.words.entries()) {
    const item = (w ?? {}) as Record<string, unknown>;
    const word = normalizeWord(typeof item.word === 'string' ? item.word : '');
    const problem = wordProblem(word);
    if (problem) return { ok: false, error: `Slovo č. ${i + 1}: ${problem}` };
    const hint = typeof item.hint === 'string' ? item.hint.trim() : '';
    if (hint.length > LIMITS.hintMax) return { ok: false, error: `Slovo č. ${i + 1}: nápoveda môže mať najviac ${LIMITS.hintMax} znakov.` };
    const imageId = item.imageId ?? null;
    if (imageId !== null && (typeof imageId !== 'string' || !UUID.test(imageId)))
      return { ok: false, error: `Slovo č. ${i + 1}: neplatný obrázok.` };
    words.push({ word, hint, imageId });
  }
  return {
    ok: true,
    value: { title, theme: r.theme as ThemeId, strict: r.strict === true, shuffle: r.shuffle !== false, words },
  };
}
