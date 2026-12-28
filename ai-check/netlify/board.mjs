// Leaderboard logic. `store` is a Netlify Blobs store, or the in-memory one in scripts/memory-store.mjs.
//
//   s/<100-score>-<time>-<token>   one per person, empty. Sorting the keys sorts the scores.
//   n/<same>                       { name, role }, only for people who chose to be listed.
//   p/<hash of browser id>         { key }, so that only a first try counts.
import { createHash, randomUUID } from 'node:crypto';
import { score, ROLES } from '../public/questions.js';

const TOP = 20;
const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const pad = (n, w) => String(n).padStart(w, '0');
const lost = (key) => Number(key.slice(2, 5));

const playerKey = (id) => {
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/.test(id)) throw new RangeError('Bad id');
  return 'p/' + createHash('sha256').update(id).digest('hex');
};

export function cleanName(raw) {
  const name = String(raw ?? '').normalize('NFKC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim();
  if (!name || [...name].length > 24) throw new RangeError('Use a name of 1 to 24 characters.');
  if (/https?:|www\.|\.(com|net|org|io|xyz)\b|@/i.test(name)) throw new RangeError('Use a name, not a link or an address.');
  return name;
}

async function standing(store, key) {
  const { blobs } = await store.list({ prefix: 's/' });
  const mine = lost(key);
  const total = blobs.length;
  const better = blobs.filter((b) => lost(b.key) < mine).length;
  const below = blobs.filter((b) => lost(b.key) > mine).length;
  return { score: 100 - mine, rank: better + 1, total, below, listed: (await store.get('n/' + key.slice(2), { type: 'json' }))?.name ?? null };
}

async function submit(store, { id, role, answers }) {
  const player = playerKey(id);
  const { total } = score(role, answers); // the server works out the score; the page can't send one
  const before = await store.get(player, { type: 'json' });
  if (before) return json({ ...(await standing(store, before.key)), counted: false });

  const key = `s/${pad(100 - total, 3)}-${pad(Date.now(), 14)}-${randomUUID().slice(0, 8)}`;
  await store.set(key, '1');
  const { modified } = await store.setJSON(player, { key }, { onlyIfNew: true });
  if (!modified) { // the same browser sent two at once
    await store.delete(key);
    return json({ ...(await standing(store, (await store.get(player, { type: 'json' })).key)), counted: false });
  }
  return json({ ...(await standing(store, key)), counted: true });
}

async function setName(store, { id, role, name }) {
  const mine = await store.get(playerKey(id), { type: 'json' });
  if (!mine) return json({ error: 'Finish the check first.' }, 404);
  const key = 'n/' + mine.key.slice(2);
  if (name === null) await store.delete(key);
  else {
    if (!Object.hasOwn(ROLES, role)) throw new RangeError('Unknown role');
    await store.setJSON(key, { name: cleanName(name), role });
  }
  return board(store);
}

async function board(store) {
  const { blobs } = await store.list({ prefix: 'n/' });
  const keys = blobs.map((b) => b.key).sort().slice(0, TOP);
  const people = await Promise.all(keys.map((k) => store.get(k, { type: 'json' })));
  return json({ top: people.flatMap((p, i) => (p ? [{ name: p.name, role: p.role, score: 100 - lost(keys[i]) }] : [])) });
}

export async function handle(req, store) {
  const action = new URL(req.url).pathname.split('/').pop();
  try {
    if (req.method === 'GET' && action === 'board') return await board(store);
    if (req.method !== 'POST' || !['submit', 'name'].includes(action)) return json({ error: 'Not found' }, 404);
    const text = await req.text();
    if (text.length > 2000) return json({ error: 'Too much data' }, 413);
    let body;
    try { body = JSON.parse(text); } catch { body = null; }
    if (!body || typeof body !== 'object') return json({ error: 'Bad request' }, 400);
    return await (action === 'submit' ? submit : setName)(store, body);
  } catch (e) {
    if (e instanceof RangeError) return json({ error: e.message }, 400);
    console.error(e);
    return json({ error: 'Something went wrong. Try again.' }, 500);
  }
}
