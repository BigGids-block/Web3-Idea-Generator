import test, { after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { ROLES, SKILLS, USES, quizFor, score } from '../public/questions.js';
import { getPlatformProxy } from 'wrangler';
import worker, { cleanName } from '../src/worker.js';

// A real D1 database, running locally and emptied before each test.
const { env, dispose } = await getPlatformProxy({ persist: false });
const open = { ...env, LIMIT: { limit: async () => ({ success: true }) } };
after(dispose);
beforeEach(async () => {
  await worker.fetch(new Request('http://x/api/board'), open); // creates the tables
  await env.DB.batch(['players', 'tally'].map((t) => env.DB.prepare(`DELETE FROM ${t}`)));
});

const all = (n) => Array(12).fill(n);
const call = async (action, body) => {
  const r = await worker.fetch(new Request('http://x/api/' + action, body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }), open);
  return { status: r.status, ...(await r.json()) };
};

test('every role gets 12 sound questions, 3 per skill', () => {
  for (const id of Object.keys(ROLES)) {
    const quiz = quizFor(id);
    assert.equal(quiz.length, 12);
    for (const s of Object.keys(SKILLS)) assert.equal(quiz.filter((x) => x.skill === s).length, 3, `${id} ${s}`);
    for (const x of quiz) assert.equal(new Set(x.options).size, 4, x.id);
    for (const u of ROLES[id].next) assert.ok(USES[u]);
  }
});

test('the best answer is not given away by being the longest', () => {
  const qs = new Set(Object.keys(ROLES).flatMap(quizFor));
  const longest = [...qs].filter((x) => x.options[0].length > Math.max(...x.options.slice(1).map((o) => o.length)));
  assert.ok(longest.length / qs.size < 0.4, `${longest.length} of ${qs.size}: ${longest.map((x) => x.id)}`);
});

test('scoring', () => {
  assert.equal(score('student', all(0)).total, 100);
  assert.equal(score('student', all(1)).total, 40);
  assert.equal(score('student', all(2)).total, 0);
  for (const bad of [null, [], all(4), all(-1), all('0')]) assert.throws(() => score('student', bad), RangeError);
  assert.throws(() => score('constructor', all(0)), RangeError);
});

test('ranks people, and counts only the first try', async () => {
  const [a, b, c] = [randomUUID(), randomUUID(), randomUUID()];
  await call('submit', { id: a, role: 'student', answers: all(0) });
  await call('submit', { id: b, role: 'other', answers: all(2) });
  const mid = await call('submit', { id: c, role: 'health', answers: all(1), score: 100 });
  assert.deepEqual([mid.score, mid.rank, mid.total, mid.below, mid.counted], [40, 2, 3, 1, true]);
  const again = await call('submit', { id: c, role: 'health', answers: all(0) });
  assert.deepEqual([again.score, again.total, again.counted], [40, 3, false]);
});

test('two sends at once count once', async () => {
  const body = { id: randomUUID(), role: 'other', answers: all(0) };
  await Promise.all([call('submit', body), call('submit', body)]);
  const { total, rank, below } = await call('submit', body);
  assert.deepEqual([total, rank, below], [1, 1, 0]);
});

test('too many tries are turned away', async () => {
  const shut = { ...env, LIMIT: { limit: async () => ({ success: false }) } };
  assert.equal((await worker.fetch(new Request('http://x/api/board'), shut)).status, 429);
});

test('names are opt-in, removable, sorted, and never expose ids', async () => {
  const [a, b] = [randomUUID(), randomUUID()];
  await call('submit', { id: a, role: 'other', answers: all(1) });
  await call('submit', { id: b, role: 'other', answers: all(0) });
  assert.deepEqual((await call('board')).top, []);
  await call('name', { id: a, role: 'other', name: ' Ada ' });
  const { top } = await call('name', { id: b, role: 'student', name: 'Bo' });
  assert.deepEqual(top, [{ name: 'Bo', role: 'student', score: 100 }, { name: 'Ada', role: 'other', score: 40 }]);
  assert.equal((await call('name', { id: b, role: 'student', name: null })).top.length, 1);
});

test('bad input is refused', async () => {
  const id = randomUUID();
  assert.equal((await call('submit', { id: 'x', role: 'other', answers: all(0) })).status, 400);
  assert.equal((await call('submit', null)).status, 400);
  assert.equal((await call('name', { id, role: 'other', name: 'Ada' })).status, 404);
  assert.equal((await call('nope')).status, 404);
  for (const n of ['', '  ', 'x'.repeat(25), 'buy at foo.com', 'a@b']) assert.throws(() => cleanName(n), RangeError);
});
