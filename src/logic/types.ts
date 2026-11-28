export type ThemeId = 'snowman' | 'robot' | 'rocket';
export type DifficultyId = 'easy' | 'medium' | 'hard';
export type Tone = 'sky' | 'sun' | 'primary';

export interface GameSettings {
  theme: ThemeId;
  difficulty: DifficultyId;
  /** true = Á, Ä, Č … sú samostatné písmená; false = „A“ odkryje aj Á a Ä */
  strict: boolean;
  /** hrať len so slovami zo známych písmen */
  limitLetters: boolean;
  /** písmená, ktoré dieťa pozná (pozri KNOWN_LETTERS) */
  known: string[];
}

export interface Score {
  /** počet uhádnutých slov */
  solved: number;
  total: number;
  /** slová uhádnuté bez jedinej chyby */
  perfect: number;
  /** nesprávne písmená spolu za celú hru */
  mistakes: number;
}
