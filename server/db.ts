import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Chýba premenná DATABASE_URL (pripojenie k PostgreSQL).');
  process.exit(1);
}

export const pool = new pg.Pool({ connectionString: url, max: 5 });

/** Schéma je jednoduchá – vytvorí sa pri štarte, ak ešte neexistuje. */
const SCHEMA = `
CREATE TABLE IF NOT EXISTS games (
  id          text PRIMARY KEY,
  title       text NOT NULL,
  theme       text NOT NULL,
  strict      boolean NOT NULL DEFAULT false,
  shuffle     boolean NOT NULL DEFAULT true,
  words       jsonb NOT NULL DEFAULT '[]',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS images (
  id          uuid PRIMARY KEY,
  mime        text NOT NULL,
  data        bytea NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
`;

export async function migrate() {
  await pool.query(SCHEMA);
}

/**
 * Zmaže obrázky, ktoré žiadna hra nepoužíva. Obrázky mladšie ako 1 deň ostanú –
 * mohli byť práve nahraté v editore, ktorý hru ešte neuložil.
 */
export async function deleteUnusedImages(): Promise<number> {
  const res = await pool.query(`
    DELETE FROM images i
    WHERE i.created_at < now() - interval '1 day'
      AND NOT EXISTS (
        SELECT 1 FROM games g, jsonb_array_elements(g.words) w
        WHERE w->>'imageId' = i.id::text
      )`);
  return res.rowCount ?? 0;
}
