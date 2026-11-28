/** Výber tvaru podľa čísla: 1 / 2–4 / 0 a 5+. */
export function form(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n >= 2 && n <= 4) return few;
  return many;
}

export function triesLeft(n: number): string {
  return `${form(n, 'Zostáva', 'Zostávajú', 'Zostáva')} ${n} ${form(n, 'pokus', 'pokusy', 'pokusov')}`;
}

export function words(n: number): string {
  return `${n} ${form(n, 'slovo', 'slová', 'slov')}`;
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
