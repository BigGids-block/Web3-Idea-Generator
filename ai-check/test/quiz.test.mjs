import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { ROLES, SKILLS, USES, quizFor, score } from '../public/questions.js';
import { handle, cleanName } from '../netlify/board.mjs';
import { memoryStore } from '../scripts/memory-store.mjs';

const all = (n) => Array(12).fill(n);
const call = async (store, action, body) => {
  const r = await handle(new Request('http://x/api/' + action, body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }), store);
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
  const store = memoryStore();
  const [a, b, c] = [randomUUID(), randomUUID(), randomUUID()];
  await call(store, 'submit', { id: a, role: 'student', answers: all(0) });
  await call(store, 'submit', { id: b, role: 'other', answers: all(2) });
  const mid = await call(store, 'submit', { id: c, role: 'health', answers: all(1), score: 100 });
  assert.deepEqual([mid.score, mid.rank, mid.total, mid.below, mid.counted], [40, 2, 3, 1, true]);
  const again = await call(store, 'submit', { id: c, role: 'health', answers: all(0) });
  assert.deepEqual([again.score, again.total, again.counted], [40, 3, false]);
});

test('two sends at once count once', async () => {
  const store = memoryStore();
  const body = { id: randomUUID(), role: 'other', answers: all(0) };
  await Promise.all([call(store, 'submit', body), call(store, 'submit', body)]);
  assert.equal((await call(store, 'submit', body)).total, 1);
});

test('names are opt-in, removable, sorted, and never expose ids', async () => {
  const store = memoryStore();
  const [a, b] = [randomUUID(), randomUUID()];
  await call(store, 'submit', { id: a, role: 'other', answers: all(1) });
  await call(store, 'submit', { id: b, role: 'other', answers: all(0) });
  assert.deepEqual((await call(store, 'board')).top, []);
  await call(store, 'name', { id: a, role: 'other', name: ' Ada ' });
  const { top } = await call(store, 'name', { id: b, role: 'student', name: 'Bo' });
  assert.deepEqual(top, [{ name: 'Bo', role: 'student', score: 100 }, { name: 'Ada', role: 'other', score: 40 }]);
  assert.equal((await call(store, 'name', { id: b, role: 'student', name: null })).top.length, 1);
});

test('bad input is refused', async () => {
  const store = memoryStore();
  const id = randomUUID();
  assert.equal((await call(store, 'submit', { id: 'x', role: 'other', answers: all(0) })).status, 400);
  assert.equal((await call(store, 'submit', null)).status, 400);
  assert.equal((await call(store, 'name', { id, role: 'other', name: 'Ada' })).status, 404);
  assert.equal((await call(store, 'nope')).status, 404);
  for (const n of ['', '  ', 'x'.repeat(25), 'buy at foo.com', 'a@b']) assert.throws(() => cleanName(n), RangeError);
});
