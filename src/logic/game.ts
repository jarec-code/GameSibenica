/** Čistá logika jedného kola (jedného slova) – bez Reactu, ľahko testovateľná. */

export const MAX_MISTAKES = 6;

/** Písmená slovenskej abecedy (bez dvojhlások ch, dz, dž – tie sa hádajú ako dve písmená). */
export const BASIC_LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
export const STRICT_LETTERS = 'aáäbcčdďeéfghiíjklĺľmnňoóôpqrŕsštťuúvwxyýzž'.split('');

export type RoundStatus = 'playing' | 'won' | 'lost';
export type GuessResult = 'hit' | 'miss' | 'repeat' | 'invalid' | 'over';

export interface Round {
  word: string;
  strict: boolean;
  /** hádané klávesy v poradí (v jednoduchom režime bez diakritiky) */
  guessed: string[];
  mistakes: number;
}

/** „á“ → „a“, „ľ“ → „l“ … */
export function stripDiacritics(ch: string): string {
  return ch.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Ktorým tlačidlom klávesnice sa dané písmeno odkrýva. */
export function keyOf(ch: string, strict: boolean): string {
  const lower = ch.toLocaleLowerCase('sk');
  return strict ? lower : stripDiacritics(lower);
}

export function keyboard(strict: boolean): string[] {
  return strict ? STRICT_LETTERS : BASIC_LETTERS;
}

/** Prevedie stlačenú klávesu (fyzická klávesnica) na tlačidlo hry, alebo null. */
export function toKey(input: string, strict: boolean): string | null {
  if ([...input].length !== 1) return null;
  const k = keyOf(input, strict);
  return keyboard(strict).includes(k) ? k : null;
}

export function newRound(word: string, strict: boolean): Round {
  return { word: word.toLocaleLowerCase('sk'), strict, guessed: [], mistakes: 0 };
}

export function isRevealed(round: Round, ch: string): boolean {
  return round.guessed.includes(keyOf(ch, round.strict));
}

export function status(round: Round): RoundStatus {
  if (round.mistakes >= MAX_MISTAKES) return 'lost';
  return [...round.word].every((ch) => isRevealed(round, ch)) ? 'won' : 'playing';
}

/** Koľkokrát sa tlačidlo `key` v slove nachádza. */
export function countIn(round: Round, key: string): number {
  return [...round.word].filter((ch) => keyOf(ch, round.strict) === key).length;
}

export function guess(round: Round, input: string): { round: Round; result: GuessResult } {
  if (status(round) !== 'playing') return { round, result: 'over' };
  const key = toKey(input, round.strict);
  if (!key) return { round, result: 'invalid' };
  if (round.guessed.includes(key)) return { round, result: 'repeat' };
  const hit = countIn(round, key) > 0;
  return {
    round: { ...round, guessed: [...round.guessed, key], mistakes: round.mistakes + (hit ? 0 : 1) },
    result: hit ? 'hit' : 'miss',
  };
}

/** Koľko častí postavičky ešte stojí (6 → 0). */
export function partsLeft(round: Round): number {
  return Math.max(0, MAX_MISTAKES - round.mistakes);
}
