import { describe, expect, it } from 'vitest';
import { MAX_MISTAKES, guess, keyOf, newRound, partsLeft, status, toKey, type Round } from './game';
import { form, triesLeft } from './slovak';
import { DIFFICULTY_ORDER, WORDS, pickWords } from './words';

function play(round: Round, letters: string): Round {
  for (const l of letters) round = guess(round, l).round;
  return round;
}

describe('keyOf / toKey', () => {
  it('v jednoduchom režime ignoruje diakritiku', () => {
    expect(keyOf('Á', false)).toBe('a');
    expect(keyOf('ľ', false)).toBe('l');
    expect(keyOf('ô', false)).toBe('o');
    expect(toKey('Š', false)).toBe('s');
  });
  it('v prísnom režime zachová diakritiku', () => {
    expect(keyOf('Á', true)).toBe('á');
    expect(toKey('ä', true)).toBe('ä');
  });
  it('odmietne neplatné klávesy', () => {
    expect(toKey('1', false)).toBeNull();
    expect(toKey('Enter', false)).toBeNull();
    expect(toKey('ö', true)).toBeNull();
  });
});

describe('kolo', () => {
  it('správne písmeno odkryje všetky výskyty aj s diakritikou', () => {
    const r = guess(newRound('líška', false), 'i');
    expect(r.result).toBe('hit');
    expect(r.round.mistakes).toBe(0);
    expect(status(play(r.round, 'lška'))).toBe('won');
  });
  it('v prísnom režime „i“ neodkryje „í“', () => {
    const r = guess(newRound('líška', true), 'i');
    expect(r.result).toBe('miss');
    expect(guess(r.round, 'í').result).toBe('hit');
  });
  it('nesprávne písmeno uberie časť postavičky', () => {
    const r = guess(newRound('pes', false), 'x');
    expect(r.result).toBe('miss');
    expect(partsLeft(r.round)).toBe(MAX_MISTAKES - 1);
  });
  it('opakované písmeno sa nepočíta ako chyba', () => {
    const r1 = guess(newRound('pes', false), 'x').round;
    const r2 = guess(r1, 'X');
    expect(r2.result).toBe('repeat');
    expect(r2.round.mistakes).toBe(1);
  });
  it('po 6 chybách je kolo prehraté a ďalšie hádanie sa ignoruje', () => {
    const r = play(newRound('pes', false), 'abcdfg');
    expect(status(r)).toBe('lost');
    expect(partsLeft(r)).toBe(0);
    expect(guess(r, 'p').result).toBe('over');
  });
});

describe('slová', () => {
  it('dĺžky zodpovedajú náročnosti', () => {
    const len = (w: string) => [...w].length;
    expect(WORDS.easy.every((w) => len(w) >= 3 && len(w) <= 5)).toBe(true);
    expect(WORDS.medium.every((w) => len(w) >= 6 && len(w) <= 7)).toBe(true);
    expect(WORDS.hard.every((w) => len(w) >= 8)).toBe(true);
  });
  it('slová obsahujú len písmená slovenskej abecedy a neopakujú sa', () => {
    for (const d of DIFFICULTY_ORDER) {
      expect(WORDS[d].every((w) => /^[a-záäčďéíĺľňóôŕšťúýž]+$/.test(w))).toBe(true);
      expect(new Set(WORDS[d]).size).toBe(WORDS[d].length);
    }
  });
  it('pickWords vyberie rôzne slová', () => {
    const picked = pickWords('easy', 5);
    expect(picked).toHaveLength(5);
    expect(new Set(picked).size).toBe(5);
  });
});

describe('slovenčina', () => {
  it('skloňuje podľa čísla', () => {
    expect(form(1, 'a', 'b', 'c')).toBe('a');
    expect(form(3, 'a', 'b', 'c')).toBe('b');
    expect(form(0, 'a', 'b', 'c')).toBe('c');
    expect(triesLeft(1)).toBe('Zostáva 1 pokus');
    expect(triesLeft(4)).toBe('Zostávajú 4 pokusy');
    expect(triesLeft(6)).toBe('Zostáva 6 pokusov');
  });
});
