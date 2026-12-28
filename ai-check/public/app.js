import { SKILLS, USES, FREQUENCY, TIPS, ROLES, quizFor, score, level } from './questions.js';

const PREVIEW = false;
const ENOUGH = 30; // a percentage of a handful of people means nothing, so show a place until then
const KEY = 'ai-check';
const app = document.getElementById('app');
const $ = (s) => app.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const entries = Object.entries;

const fresh = () => ({ step: 'start', role: '', often: '', uses: [], answers: [], order: [] });
let state = load();

function load() {
  try {
    const s = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY)) };
    if (['quiz', 'result'].includes(s.step)) {
      const n = quizFor(s.role).length;
      if (s.order.length !== n || (s.step === 'result' && s.answers.length !== n)) return fresh();
    }
    return s;
  } catch { return fresh(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }

let memoryId;
function browserId() {
  try {
    let id = localStorage.getItem(KEY + '-id');
    if (!id) localStorage.setItem(KEY + '-id', (id = crypto.randomUUID()));
    return id;
  } catch { return (memoryId ??= crypto.randomUUID()); }
}

const shuffled = () => {
  const a = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

function show(html) {
  app.innerHTML = html;
  scrollTo(0, 0);
  app.focus({ preventScroll: true });
}
function go(step) { state.step = step; save(); render(); }
function render() { ({ start, about, quiz, result })[state.step](); }

async function api(action, body) {
  if (PREVIEW) throw new Error('preview');
  const r = await fetch('/api/' + action, body && { method: 'POST', body: JSON.stringify(body) });
  if (r.status === 429) throw new Error('Too many tries. Wait a minute, then try again.');
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Something went wrong. Try again.');
  return data;
}

async function copy(btn, text) {
  const was = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; } catch { btn.textContent = 'Couldn’t copy'; }
  setTimeout(() => (btn.textContent = was), 1600);
}

/* Start */
function start() {
  const stop = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--bg)" stroke="var(--ink)" stroke-width="5"/>`;
  const line = (c, d) => `<path d="${d}" fill="none" stroke="var(--${c})" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>`;
  show(`<div class="hero"><div class="stack">
    <h1>Am I using AI right?</h1>
    <p>Everyone says to use AI. Few people say what doing it well looks like. Tell us what you do, work through 12 everyday situations, and see where you stand.</p>
    <button class="main" id="begin">Start the check</button>
    <p class="soft">Free, about 10 minutes, no sign-up.</p></div>
    <svg viewBox="0 0 520 440" role="img" aria-label="A metro map. Four lines called Asking, Checking, Choosing and Protecting meet at one station marked You.">
      ${line('asking', 'M30 60H210L330 180V220')}${line('checking', 'M30 170H250L300 220H330')}
      ${line('choosing', 'M30 280H250L300 230H330')}${line('protecting', 'M30 390H210L330 270V230')}
      ${line('checking', 'M340 225H500')}
      ${[[50, 60], [130, 60], [210, 60], [50, 170], [130, 170], [210, 170], [50, 280], [130, 280], [210, 280], [50, 390], [130, 390], [210, 390]].map(([x, y]) => stop(x, y)).join('')}
      ${stop(330, 225, 30)}
      <text x="42" y="36">Asking</text><text x="42" y="146">Checking</text><text x="42" y="256">Choosing</text><text x="42" y="366">Protecting</text>
      <text class="you" x="378" y="202">You</text></svg></div>
    <section><h2>Top scores</h2><div id="board" style="margin-top:12px"></div></section>`);
  $('#begin').onclick = () => go('about');
  loadBoard();
}

/* About you */
function about() {
  const picks = (type, name, list, on) => list.map(([id, label]) => `<label><input type="${type}" name="${name}" id="${name}-${id}" value="${id}" ${on(id) ? 'checked' : ''}><span>${label}</span></label>`).join('');
  show(`<form id="you"><h1 style="margin-bottom:32px">First, about you</h1>
    <fieldset><legend>What do you do?</legend><div class="picks">${picks('radio', 'role', entries(ROLES).map(([k, v]) => [k, v.name]), (k) => state.role === k)}</div></fieldset>
    <fieldset><legend>How often do you use AI?</legend><div class="picks">${picks('radio', 'often', entries(FREQUENCY), (k) => state.often === k)}</div></fieldset>
    <fieldset><legend>What have you used it for? Pick any, or none.</legend><div class="picks">${picks('checkbox', 'uses', entries(USES).map(([k, v]) => [k, v.name]), (k) => state.uses.includes(k))}</div></fieldset>
    <p class="soft" style="margin-bottom:16px">Your job shapes the questions. The other two shape your next steps, and don’t change your score.</p>
    <button class="main" id="next">Go to the questions</button></form>`);
  const form = $('#you');
  const read = () => {
    const d = new FormData(form);
    Object.assign(state, { role: d.get('role') ?? '', often: d.get('often') ?? '', uses: d.getAll('uses') });
    $('#next').disabled = !state.role || !state.often;
    save();
  };
  form.onchange = read;
  read();
  form.onsubmit = (e) => {
    e.preventDefault();
    state.answers = [];
    state.order = quizFor(state.role).map(shuffled);
    go('quiz');
  };
}

/* Questions */
function quiz() {
  const list = quizFor(state.role);
  const i = state.answers.length;
  if (i >= list.length) return go('result');
  const x = list[i];
  show(`<div class="quiz"><ol class="line" aria-hidden="true">${list.map((y, n) => `<li style="--c:var(--${y.skill})" class="${n < i ? 'done' : n === i ? 'now' : ''}"></li>`).join('')}</ol>
    <div class="tag" style="--c:var(--${x.skill})"><i></i>${SKILLS[x.skill].name}<span class="soft">Question ${i + 1} of ${list.length}</span></div>
    <h2>${x.ask}</h2>
    <div class="options">${state.order[i].map((o) => `<button data-o="${o}"><span>${x.options[o]}</span></button>`).join('')}</div>
    <div id="after" aria-live="polite"></div></div>`);
  $('.options').onclick = (e) => {
    const btn = e.target.closest('button');
    if (!btn || btn.disabled) return;
    const pick = Number(btn.dataset.o);
    state.answers.push(pick);
    save();
    for (const b of app.querySelectorAll('.options button')) {
      b.disabled = true;
      const best = b.dataset.o === '0';
      if (best) b.classList.add('best');
      if (b === btn) b.classList.add('picked');
      const note = best ? (b === btn ? 'Your answer, and the best one' : 'Best answer') : b === btn ? 'Your answer' : '';
      if (note) b.insertAdjacentHTML('beforeend', `<b>${note}</b>`);
    }
    $('#after').innerHTML = `<div class="why"><h3>${['That’s the best move', 'Partly right', 'There’s a better move', 'There’s a better move'][pick]}</h3><p>${x.why}</p></div>
      <button class="main" id="next">${i + 1 < list.length ? 'Next question' : 'See my result'}</button>`;
    $('#next').onclick = render;
    $('#next').focus({ preventScroll: true });
    $('#next').scrollIntoView({ block: 'nearest' });
  };
}

/* Result */
function nextSteps(skills) {
  const weakest = Object.keys(SKILLS).sort((a, b) => skills[a] - skills[b]).slice(0, 2);
  const steps = weakest.map((s) => { const [title, text] = TIPS[s][skills[s] < 100 ? 'fix' : 'stretch']; return { title, text }; });
  const role = ROLES[state.role];
  const order = [...role.next, ...Object.keys(USES)];
  const use = order.find((u) => !state.uses.includes(u)) ?? role.next[0];
  const isNew = !state.uses.includes(use);
  const lead = state.often === 'never' ? 'Start with one small go this week.' : state.often === 'weekly' ? 'Swap it in for one of your usual uses this week.' : 'You use AI most days, so this should slot in easily.';
  steps.push({ title: `${isNew ? 'Try something new' : 'Go deeper'}: ${USES[use].name.toLowerCase()}`, text: `${lead} Copy this, then add your own details after it.`, prompt: USES[use].prompt });
  return steps;
}

function result() {
  const mine = score(state.role, state.answers);
  const [title, text] = level(mine.total);
  show(`<div class="top"><div class="stack"><p class="score">${mine.total}<small>out of 100</small></p><h1 style="font-size:clamp(30px,5vw,42px)">${title}</h1><p>${text}</p>
      <p id="place" role="status"></p></div>
    <ul class="skills">${entries(SKILLS).map(([k, s]) => `<li style="--c:var(--${k})"><div><span>${s.name}</span><span>${mine.skills[k]}</span></div><div class="bar"><i style="width:${mine.skills[k]}%"></i></div><p class="soft">${s.about}</p></li>`).join('')}</ul></div>
    <section><h2>Your next three steps</h2><div class="steps">${nextSteps(mine.skills).map((s) => `<div><h3>${s.title}</h3><p>${s.text}</p>${s.prompt ? `<q>${s.prompt}</q><button id="copy-prompt">Copy</button>` : ''}</div>`).join('')}</div></section>
    <section><h2>Share your badge</h2><div class="two"><img class="badge" id="badge" width="1200" height="630" alt="Badge: ${mine.total} out of 100 on Am I using AI right?">
      <div class="stack"><p>Post it, and see how your friends or your team compare.</p><div class="row" id="share"></div></div></div></section>
    <section><h2>Leaderboard</h2><div class="two"><div id="board"></div><div id="join"></div></div></section>
    <section><div class="row"><button id="again">Take it again</button></div><p class="soft" style="margin-top:12px">Practise as often as you like. Only your first try counts on the leaderboard.</p></section>`);
  $('#copy-prompt').onclick = (e) => copy(e.target, $('.steps q').textContent);
  $('#again').onclick = () => { state = { ...fresh(), role: state.role, often: state.often, uses: state.uses }; go('about'); };
  shareTools(mine, '');
  loadBoard();
  submit(mine);
}

function placeText(r) {
  if (r.total < ENOUGH) return r.total === 1 ? 'You’re the first person on the board.' : `You’re number ${r.rank} of ${r.total} people so far.`;
  // Ties count against you, so “top 10%” is never a stretch.
  const top = Math.max(1, Math.ceil((100 * (r.total - r.below)) / r.total));
  return top <= 50 ? `You’re in the top ${top}% of ${r.total.toLocaleString()} people.` : `You’re ahead of ${Math.floor((100 * r.below) / r.total)}% of ${r.total.toLocaleString()} people.`;
}

async function submit(mine) {
  const place = $('#place');
  if (PREVIEW) { place.textContent = 'In this preview your score isn’t saved or ranked.'; return; }
  try {
    const r = await api('submit', { id: browserId(), role: state.role, answers: state.answers });
    if (!place.isConnected) return;
    const text = placeText(r);
    place.textContent = r.counted || r.score === mine.total ? text : `Your first try scored ${r.score}, and that’s the one that counts. ${text}`;
    place.style.fontWeight = 600;
    if (r.score === mine.total && r.total >= ENOUGH) shareTools(mine, text.replace('You’re', 'I’m').replace(/ of [\d.,\s]+ people/, (m) => (text.includes('top') ? '' : m)));
    joinForm(r.listed);
  } catch (e) {
    if (!place.isConnected) return;
    place.innerHTML = `We couldn’t save your score. <button class="plain" id="retry">Try again</button>`;
    $('#retry').onclick = () => submit(mine);
  }
}

function joinForm(listed) {
  const box = $('#join');
  box.innerHTML = listed
    ? `<div class="stack"><p>You’re on the leaderboard as <b>${esc(listed)}</b>.</p><button id="leave">Remove my name</button><p role="status" id="note"></p></div>`
    : `<form class="stack" id="add"><label for="name"><h3>Add your name</h3><span class="soft">Everyone can see it. A nickname is fine.</span></label><input type="text" id="name" maxlength="24" autocomplete="nickname" required><button class="main">Add me</button><p role="status" id="note"></p></form>`;
  const send = async (name) => {
    try {
      const { top } = await api('name', { id: browserId(), role: state.role, name });
      if (!box.isConnected) return;
      drawBoard(top);
      joinForm(name);
    } catch (e) { if (box.isConnected) $('#note').textContent = e.message; }
  };
  if (listed) $('#leave').onclick = () => send(null);
  else $('#add').onsubmit = (e) => { e.preventDefault(); send($('#name').value.trim()); };
}

async function loadBoard() {
  const box = $('#board');
  try {
    const { top } = await api('board');
    if (box.isConnected) drawBoard(top);
  } catch (e) {
    if (box.isConnected) box.innerHTML = `<p class="soft">${PREVIEW ? 'The leaderboard switches on when the site is live.' : 'The leaderboard didn’t load. Refresh the page to try again.'}</p>`;
  }
}

function drawBoard(top) {
  $('#board').innerHTML = top.length
    ? `<ol class="board">${top.map((p, i) => `<li><span class="soft">${i + 1}</span><span><b>${esc(p.name)}</b><small>${ROLES[p.role]?.name ?? ''}</small></span><strong>${p.score}</strong></li>`).join('')}</ol>`
    : '<p class="soft">Nobody has added their name yet. You could be first.</p>';
}

/* Badge */
let drawing = 0;
async function shareTools(mine, place) {
  const turn = ++drawing;
  const url = PREVIEW ? '' : location.origin;
  const text = `I scored ${mine.total} out of 100 on “Am I using AI right?”${place ? ` ${place}` : ''} How do you do?`;
  $('#share').innerHTML = `<button id="copy-text" class="main">Copy a post</button>${PREVIEW ? '' : `<a class="btn" id="save" download="am-i-using-ai-right.png">Save the image</a>
    <a class="btn" target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}">LinkedIn</a>
    <a class="btn" target="_blank" rel="noopener" href="https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}">X</a>`}`;
  $('#copy-text').onclick = (e) => copy(e.target, `${text} ${url}`.trim());
  const img = $('#badge');
  try { await Promise.all(['800 40px Figtree', '600 40px Figtree'].map((f) => document.fonts.load(f))); } catch {}
  if (turn !== drawing || !img.isConnected) return;
  img.src = drawBadge(mine, place);
  if ($('#save')) $('#save').href = img.src;
}

function drawBadge(mine, place) {
  const c = document.createElement('canvas');
  c.width = 1200; c.height = 630;
  const g = c.getContext('2d');
  const font = (w, s) => (g.font = `${w} ${s}px Figtree, system-ui, sans-serif`);
  g.fillStyle = '#fff'; g.fillRect(0, 0, 1200, 630);
  g.fillStyle = '#111';
  font(800, 46); g.fillText('Am I using AI right?', 70, 110);
  font(800, 250); g.fillText(mine.total, 58, 375);
  const w = g.measureText(mine.total).width;
  font(600, 38); g.fillText('out of 100', 80 + w, 370);
  font(600, 38); g.fillText(place || level(mine.total)[0], 70, 460);
  const css = getComputedStyle(document.documentElement);
  let x = 0;
  for (const [k, s] of entries(SKILLS)) {
    g.fillStyle = css.getPropertyValue('--' + k).trim();
    g.fillRect(x, 520, 300, 18);
    g.beginPath(); g.arc(x + 70, 529, 17, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#111'; g.stroke();
    g.fillStyle = '#111'; font(600, 28); g.fillText(`${s.name} ${mine.skills[k]}`, x + 50, 590);
    x += 300;
  }
  return c.toDataURL('image/png');
}

render();
