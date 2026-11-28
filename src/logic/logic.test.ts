/// <reference types="node" />
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MAX_MISTAKES, guess, keyOf, newRound, partsLeft, status, toKey, type Round } from './game';
import { form, triesLeft } from './slovak';
import { DIFFICULTY_ORDER, WORDS, allowedKeys, availableWords, emojiFile, knownKey, pickWords, usesOnly } from './words';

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
    expect(WORDS.easy.filter((w) => len(w.word) < 3 || len(w.word) > 5)).toEqual([]);
    expect(WORDS.medium.filter((w) => len(w.word) < 6 || len(w.word) > 7)).toEqual([]);
    expect(WORDS.hard.filter((w) => len(w.word) < 8)).toEqual([]);
  });
  it('slová obsahujú len písmená slovenskej abecedy a neopakujú sa', () => {
    for (const d of DIFFICULTY_ORDER) {
      expect(WORDS[d].filter((w) => !/^[a-záäčďéíĺľňóôŕšťúýž]+$/.test(w.word))).toEqual([]);
      expect(new Set(WORDS[d].map((w) => w.word)).size).toBe(WORDS[d].length);
    }
  });
  it('každé slovo má obrázok uložený v projekte', () => {
    const missing = DIFFICULTY_ORDER.flatMap((d) => WORDS[d]).filter((w) => !existsSync(`public/emoji/${emojiFile(w.emoji)}.svg`));
    expect(missing).toEqual([]);
  });
  it('emojiFile vynechá variačný selektor', () => {
    expect(emojiFile('☂️')).toBe('2602');
    expect(emojiFile('🐶')).toBe('1f436');
  });
  it('pickWords vyberie rôzne slová', () => {
    const picked = pickWords('easy', 5);
    expect(picked).toHaveLength(5);
    expect(new Set(picked.map((w) => w.word)).size).toBe(5);
  });
});

describe('známe písmená', () => {
  it('dĺžne patria k svojmu písmenu, mäkčene nie', () => {
    expect(knownKey('Á')).toBe('a');
    expect(knownKey('ĺ')).toBe('l');
    expect(knownKey('š')).toBe('š');
    expect(knownKey('ô')).toBe('ô');
  });
  it('slovo prejde len ak má všetky písmená zo známych', () => {
    expect(usesOnly('líška', ['l', 'i', 's', 'k', 'a'])).toBe(false); // chýba š
    expect(usesOnly('líška', ['l', 'i', 'š', 'k', 'a'])).toBe(true);
    expect(usesOnly('pes', ['p', 'e', 's', 'a', 'o'])).toBe(true);
  });
  it('vyberie len slová zo známych písmen', () => {
    const known = ['p', 'e', 's', 'o', 'v', 'c', 'a', 'l'];
    const picked = pickWords('easy', 5, Math.random, known);
    expect(picked.length).toBeGreaterThan(0);
    expect(picked.every((w) => usesOnly(w.word, known))).toBe(true);
    expect(availableWords('easy', null)).toHaveLength(WORDS.easy.length);
  });
  it('klávesnica ukáže len známe písmená', () => {
    expect(allowedKeys(['a', 'č', 'm'], false)).toEqual(['a', 'c', 'm']);
    expect(allowedKeys(['a', 'č', 'm'], true)).toEqual(['a', 'á', 'č', 'm']);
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
