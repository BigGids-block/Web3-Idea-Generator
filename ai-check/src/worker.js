// Leaderboard API, on Cloudflare D1. Everything else is served straight from public/.
import { score, ROLES } from '../public/questions.js';

const TOP = 20;

// Created on first use, so there is no database step when putting the site online.
//   players  one row per browser. `name` is null unless they chose to be listed.
//   tally    how many people got each score, so ranking reads about 100 rows, not everyone.
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, score INTEGER NOT NULL, role TEXT NOT NULL, name TEXT, created INTEGER NOT NULL) WITHOUT ROWID',
  'CREATE INDEX IF NOT EXISTS listed ON players (score DESC, created) WHERE name IS NOT NULL',
  'CREATE TABLE IF NOT EXISTS tally (score INTEGER PRIMARY KEY, n INTEGER NOT NULL)',
];
let ready;
const prepare = (db) => (ready ??= db.batch(SCHEMA.map((s) => db.prepare(s))).catch((e) => { ready = undefined; throw e; }));

const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

async function playerId(id) {
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/.test(id)) throw new RangeError('Bad id');
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function cleanName(raw) {
  const name = String(raw ?? '').normalize('NFKC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim();
  if (!name || [...name].length > 24) throw new RangeError('Use a name of 1 to 24 characters.');
  if (/https?:|www\.|\.(com|net|org|io|xyz)\b|@/i.test(name)) throw new RangeError('Use a name, not a link or an address.');
  return name;
}

async function submit(db, { id, role, answers }) {
  const player = await playerId(id);
  const { total } = score(role, answers); // worked out here; the page can't send a score
  // A batch is one transaction. The tally only moves if the first statement added a row.
  const [added] = await db.batch([
    db.prepare('INSERT INTO players (id, score, role, created) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING').bind(player, total, role, Date.now()),
    db.prepare('INSERT INTO tally (score, n) SELECT ?, 1 WHERE changes() = 1 ON CONFLICT (score) DO UPDATE SET n = n + 1').bind(total),
  ]);
  const me = await db.prepare('SELECT score, name FROM players WHERE id = ?').bind(player).first();
  const all = await db.prepare('SELECT SUM(n) AS total, SUM(CASE WHEN score > ?1 THEN n ELSE 0 END) AS better, SUM(CASE WHEN score < ?1 THEN n ELSE 0 END) AS below FROM tally').bind(me.score).first();
  return json({ score: me.score, rank: all.better + 1, total: all.total, below: all.below, listed: me.name, counted: added.meta.changes === 1 });
}

async function setName(db, { id, role, name }) {
  const player = await playerId(id);
  const clean = name === null ? null : cleanName(name);
  if (!Object.hasOwn(ROLES, role)) throw new RangeError('Unknown role');
  const { meta } = await db.prepare('UPDATE players SET name = ?, role = ? WHERE id = ?').bind(clean, role, player).run();
  return meta.changes ? board(db) : json({ error: 'Finish the check first.' }, 404);
}

async function board(db) {
  const { results } = await db.prepare('SELECT name, role, score FROM players WHERE name IS NOT NULL ORDER BY score DESC, created LIMIT ?').bind(TOP).all();
  return json({ top: results });
}

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (!path.startsWith('/api/')) return env.ASSETS.fetch(req);
    const action = path.slice(5);
    try {
      const reading = req.method === 'GET' && action === 'board';
      if (!reading && (req.method !== 'POST' || !['submit', 'name'].includes(action))) return json({ error: 'Not found' }, 404);
      const { success } = await env.LIMIT.limit({ key: req.headers.get('cf-connecting-ip') ?? 'local' });
      if (!success) return json({ error: 'Too many tries. Wait a minute, then try again.' }, 429);

      let body;
      if (!reading) {
        const text = await req.text();
        if (text.length > 2000) return json({ error: 'Too much data' }, 413);
        try { body = JSON.parse(text); } catch {}
        if (!body || typeof body !== 'object') return json({ error: 'Bad request' }, 400);
      }
      await prepare(env.DB);
      return await (reading ? board(env.DB) : action === 'submit' ? submit(env.DB, body) : setName(env.DB, body));
    } catch (e) {
      if (e instanceof RangeError) return json({ error: e.message }, 400);
      console.error(e);
      return json({ error: 'Something went wrong. Try again.' }, 500);
    }
  },
};
