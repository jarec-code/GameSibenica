/**
 * Server hry Šibenica: servíruje hotovú React aplikáciu (dist/), verejné API pre hru
 * a API editora chránené tajným kľúčom (EDITOR_KEY) z odkazu /editor/<kľúč>.
 */
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono, type MiddlewareHandler } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { IMAGE_TYPES, LIMITS, validateGame, type GameData, type GameSummary, type WordItem } from '../src/shared/api.ts';
import { deleteUnusedImages, migrate, pool } from './db.ts';

const PORT = Number(process.env.PORT ?? 3000);
const EDITOR_KEY = process.env.EDITOR_KEY ?? '';
const DIST = process.env.DIST_DIR ?? './dist';

if (EDITOR_KEY.length < 16) console.warn('EDITOR_KEY chýba alebo je kratší ako 16 znakov – editor je vypnutý.');

/** Krátke id hry do odkazu – bez znakov, ktoré si deti pomýlia (0/o, 1/l/i). */
const ID_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
function newGameId(): string {
  return Array.from({ length: 8 }, () => ID_ALPHABET[randomInt(ID_ALPHABET.length)]).join('');
}

interface GameRow {
  id: string;
  title: string;
  theme: GameData['theme'];
  strict: boolean;
  shuffle: boolean;
  words: WordItem[];
  updated_at: Date;
}

const toGame = (r: GameRow): GameData => ({
  id: r.id,
  title: r.title,
  theme: r.theme,
  strict: r.strict,
  shuffle: r.shuffle,
  words: r.words,
  updatedAt: r.updated_at.toISOString(),
});

async function loadGame(id: string): Promise<GameData | null> {
  const { rows } = await pool.query<GameRow>('SELECT * FROM games WHERE id = $1', [id]);
  return rows[0] ? toGame(rows[0]) : null;
}

const app = new Hono();

// Odkaz editora obsahuje tajný kľúč – nesmie uniknúť cez Referer ani do vyhľadávačov.
app.use('*', async (c, next) => {
  await next();
  c.header('Referrer-Policy', 'no-referrer');
  c.header('X-Content-Type-Options', 'nosniff');
  if (c.req.path.startsWith('/editor') || c.req.path.startsWith('/api/admin')) c.header('X-Robots-Tag', 'noindex, nofollow');
});

app.get('/api/health', async (c) => {
  await pool.query('SELECT 1');
  return c.json({ ok: true });
});

/* ---------- Verejné API (hra) ---------- */

app.get('/api/games/:id', async (c) => {
  const game = await loadGame(c.req.param('id'));
  if (!game) return c.json({ error: 'Hra neexistuje.' }, 404);
  c.header('Cache-Control', 'no-cache');
  return c.json(game);
});

app.get('/api/images/:id', async (c) => {
  const id = c.req.param('id');
  if (!/^[0-9a-f-]{36}$/.test(id)) return c.notFound();
  const { rows } = await pool.query<{ mime: string; data: Buffer }>('SELECT mime, data FROM images WHERE id = $1', [id]);
  if (!rows[0]) return c.notFound();
  // obrázok sa pod rovnakým id nikdy nemení
  return c.body(new Uint8Array(rows[0].data), 200, {
    'Content-Type': rows[0].mime,
    'Cache-Control': 'public, max-age=31536000, immutable',
  });
});

/* ---------- API editora ---------- */

const requireEditor: MiddlewareHandler = async (c, next) => {
  const given = Buffer.from(c.req.header('x-editor-key') ?? '');
  const expected = Buffer.from(EDITOR_KEY);
  if (EDITOR_KEY.length < 16 || given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return c.json({ error: 'Neplatný odkaz na editor.' }, 401);
  }
  await next();
};

const admin = new Hono();
admin.use('*', requireEditor);

admin.get('/games', async (c) => {
  const { rows } = await pool.query<GameRow>('SELECT * FROM games ORDER BY updated_at DESC');
  const list: GameSummary[] = rows.map((r) => ({
    id: r.id,
    title: r.title,
    theme: r.theme,
    wordCount: r.words.length,
    imageCount: r.words.filter((w) => w.imageId).length,
    updatedAt: r.updated_at.toISOString(),
  }));
  return c.json(list);
});

admin.get('/games/:id', async (c) => {
  const game = await loadGame(c.req.param('id'));
  return game ? c.json(game) : c.json({ error: 'Hra neexistuje.' }, 404);
});

admin.post('/games', bodyLimit({ maxSize: 200_000 }), async (c) => {
  const v = validateGame(await c.req.json().catch(() => null));
  if (!v.ok) return c.json({ error: v.error }, 400);
  const g = v.value;
  const { rows } = await pool.query<GameRow>(
    `INSERT INTO games (id, title, theme, strict, shuffle, words) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [newGameId(), g.title, g.theme, g.strict, g.shuffle, JSON.stringify(g.words)],
  );
  return c.json(toGame(rows[0]), 201);
});

admin.put('/games/:id', bodyLimit({ maxSize: 200_000 }), async (c) => {
  const v = validateGame(await c.req.json().catch(() => null));
  if (!v.ok) return c.json({ error: v.error }, 400);
  const g = v.value;
  const { rows } = await pool.query<GameRow>(
    `UPDATE games SET title = $2, theme = $3, strict = $4, shuffle = $5, words = $6, updated_at = now()
     WHERE id = $1 RETURNING *`,
    [c.req.param('id'), g.title, g.theme, g.strict, g.shuffle, JSON.stringify(g.words)],
  );
  return rows[0] ? c.json(toGame(rows[0])) : c.json({ error: 'Hra neexistuje.' }, 404);
});

admin.delete('/games/:id', async (c) => {
  const res = await pool.query('DELETE FROM games WHERE id = $1', [c.req.param('id')]);
  void deleteUnusedImages().catch(() => {});
  return res.rowCount ? c.body(null, 204) : c.json({ error: 'Hra neexistuje.' }, 404);
});

admin.post('/images', bodyLimit({ maxSize: LIMITS.imageBytesMax, onError: (c) => c.json({ error: 'Obrázok je príliš veľký.' }, 413) }), async (c) => {
  const mime = (c.req.header('content-type') ?? '').split(';')[0].trim();
  if (!(IMAGE_TYPES as readonly string[]).includes(mime)) return c.json({ error: 'Podporované sú obrázky WebP, JPEG a PNG.' }, 415);
  const data = Buffer.from(await c.req.arrayBuffer());
  if (data.length === 0) return c.json({ error: 'Obrázok je prázdny.' }, 400);
  const id = randomUUID();
  await pool.query('INSERT INTO images (id, mime, data) VALUES ($1, $2, $3)', [id, mime, data]);
  return c.json({ id }, 201);
});

app.route('/api/admin', admin);
app.all('/api/*', (c) => c.json({ error: 'Neznáma adresa API.' }, 404));

/* ---------- React aplikácia ---------- */

app.use(
  '/assets/*',
  serveStatic({
    root: DIST,
    onFound: (_path, c) => {
      c.header('Cache-Control', 'public, max-age=31536000, immutable'); // názvy súborov obsahujú hash
    },
  }),
);
app.use('*', serveStatic({ root: DIST }));

// /, /hra/<id>, /editor/<kľúč> … – o zobrazení rozhoduje aplikácia v prehliadači
let indexHtml: string | null = null;
app.get('*', async (c) => {
  indexHtml ??= await readFile(`${DIST}/index.html`, 'utf8');
  c.header('Cache-Control', 'no-cache');
  return c.html(indexHtml);
});

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: 'Chyba servera. Skús to znova.' }, 500);
});

await migrate();
void deleteUnusedImages()
  .then((n) => n && console.log(`Zmazané nepoužívané obrázky: ${n}`))
  .catch((e) => console.error('Upratovanie obrázkov zlyhalo', e));

serve({ fetch: app.fetch, port: PORT, hostname: '0.0.0.0' }, (info) => {
  console.log(`Šibenica beží na porte ${info.port}`);
});
