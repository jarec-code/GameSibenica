import { keyboard, stripDiacritics } from './game';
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

/**
 * Vstavané slová pre voľnú hru – každé má obrázok (vizuálnu nápovedu).
 * Obrázky sú Twemoji (CC-BY 4.0) uložené v public/emoji/<kód>.svg; kód vznikne z emoji cez `emojiFile`.
 * Do zoznamu patria len slová, ktoré obrázok jednoznačne ukazuje.
 */
export interface BuiltinWord {
  word: string;
  emoji: string;
}

const w = (list: string): BuiltinWord[] =>
  list
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [word, emoji] = pair.split(':');
      return { word, emoji };
    });

export const WORDS: Record<DifficultyId, BuiltinWord[]> = {
  easy: w(`
    pes:🐶 lev:🦁 vlk:🐺 jež:🦔 dom:🏠 syr:🧀 kôň:🐴 myš:🐭 loď:🚢 auto:🚗 ryba:🐟 slon:🐘 koza:🐐
    ovca:🐑 sova:🦉 vlak:🚂 stan:⛺ dúha:🌈 kľúč:🔑 žaba:🐸 kvet:🌸 lopta:⚽ kniha:📕 líška:🦊 motýľ:🦋
    zajac:🐰 banán:🍌 opica:🐒 včela:🐝 zebra:🦓 tiger:🐯 kačka:🦆 krava:🐄 torta:🎂 balón:🎈 kufor:🧳
    labuť:🦢 sopka:🌋 husle:🎻 strom:🌳
    oči:👀 ucho:👂 nos:👃 ústa:👄 zub:🦷 med:🍯 soľ:🧂 pero:🪶 páv:🦚 lama:🦙 lupa:🔍 píla:🪚 jojo:🪀
    mapa:🗺️ osol:🫏 huba:🍄 lyže:🎿 sane:🛷 kiwi:🥝 metla:🧹 oliva:🫒 mamut:🦣 palma:🌴 maslo:🧈
    vajce:🥚 melón:🍉 pavúk:🕷️ jeleň:🦌 mrkva:🥕
  `),
  medium: w(`
    jablko:🍎 medveď:🐻 hruška:🍐 raketa:🚀 cukrík:🍬 jahoda:🍓 lienka:🐞 citrón:🍋 ananás:🍍 hrozno:🍇
    klobúk:🎩 gitara:🎸 delfín:🐬 žirafa:🦒 uhorka:🥒 mravec:🐜 ostrov:🏝️ darček:🎁 trúbka:🎺 papagáj:🦜
    ceruzka:✏️ bicykel:🚲 dáždnik:☂️ ponožky:🧦 tučniak:🐧 traktor:🚜 sanitka:🚑 sliepka:🐔 hviezda:⭐
    telefón:📱 hodinky:⌚ slnečko:☀️ počítač:💻 mesiac:🌙 slimák:🐌 cibuľa:🧅 lopata:🪏 kytica:💐
    koleso:🛞 tulipán:🌷 autobus:🚌 motorka:🏍️ mlieko:🥛
  `),
  hard: w(`
    lietadlo:✈️ čokoláda:🍫 húsenica:🐛 zmrzlina:🍦 krokodíl:🐊 kukurica:🌽 okuliare:👓 pomaranč:🍊
    vrtuľník:🚁 snehuliak:⛄ palacinka:🥞 veverička:🐿️ paradajka:🍅 brokolica:🥦 plameniak:🦩
    korytnačka:🐢 chobotnica:🐙 dinosaurus:🦕 jednorožec:🦄 teplomer:🌡️
  `),
};

/** Názov súboru Twemoji pre emoji: kódy znakov v hex, bez variačného selektora FE0F. */
export function emojiFile(emoji: string): string {
  return [...emoji]
    .map((ch) => ch.codePointAt(0)!.toString(16))
    .filter((h) => h !== 'fe0f')
    .join('-');
}

export const emojiUrl = (emoji: string) => `/emoji/${emojiFile(emoji)}.svg`;

/* ---------- Známe písmená (pre deti, ktoré ešte nepoznajú celú abecedu) ---------- */

/** Písmená na výber „ktoré už poznáš“. Dĺžne (á, í, ú …) patria k svojmu písmenu, mäkčene sú samostatné. */
export const KNOWN_LETTERS = 'aäbcčdďefghijklľmnňoôpqrsštťuvwxyzž'.split('');
export const MIN_KNOWN = 5;
export const VOWELS = ['a', 'e', 'i', 'o', 'u', 'y'];

const LONG: Record<string, string> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ý: 'y', ĺ: 'l', ŕ: 'r' };

/** Ku ktorému písmenu z výberu patrí znak („á“ → „a“, „š“ ostane „š“). */
export function knownKey(ch: string): string {
  const l = ch.toLocaleLowerCase('sk');
  return LONG[l] ?? l;
}

export function usesOnly(word: string, known: readonly string[]): boolean {
  const set = new Set(known);
  return [...word].every((ch) => set.has(knownKey(ch)));
}

/** Slová danej náročnosti, ktoré sa dajú zložiť zo známych písmen (null = všetky písmená). */
export function availableWords(difficulty: DifficultyId, known: readonly string[] | null): BuiltinWord[] {
  return known ? WORDS[difficulty].filter((w) => usesOnly(w.word, known)) : WORDS[difficulty];
}

/** Tlačidlá klávesnice pre známe písmená (v jednoduchom režime napr. „c“, ak dieťa pozná „č“). */
export function allowedKeys(known: readonly string[], strict: boolean): string[] {
  const set = new Set(known);
  return keyboard(strict).filter((k) =>
    strict ? set.has(knownKey(k)) : KNOWN_LETTERS.some((l) => set.has(l) && stripDiacritics(l) === k),
  );
}

/** Vyberie `count` rôznych náhodných slov danej náročnosti (voliteľne len zo známych písmen). */
export function pickWords(
  difficulty: DifficultyId,
  count = WORDS_PER_GAME,
  random = Math.random,
  known: readonly string[] | null = null,
): BuiltinWord[] {
  const pool = [...availableWords(difficulty, known)];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}
