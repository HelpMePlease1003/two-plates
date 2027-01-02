'use strict';
/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : 0; };
const r0 = n => Math.round(n).toLocaleString();
const r1 = n => +(+n).toFixed(1);
const kcal = n => `${r0(n)}<i class="u">kcal</i>`;
const key = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const toDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const shift = (k, n) => { const d = toDate(k); d.setDate(d.getDate() + n); return key(d); };
const fmt = (k, o = { weekday: 'short', month: 'short', day: 'numeric' }) => toDate(k).toLocaleDateString(undefined, o);
const short = k => fmt(k, { month: 'short', day: 'numeric', ...(k.slice(0, 4) === key().slice(0, 4) ? {} : { year: 'numeric' }) });
const dayName = k => k === key() ? 'Today' : k === shift(key(), -1) ? 'Yesterday' : fmt(k);
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  food: svg('M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 1-4 5-4 9h4'), train: svg('M3 9v6M6.5 6v12M17.5 6v12M21 9v6M6.5 12h11'),
  scan: svg('M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8v8M12 8v8M16 8v8'), stats: svg('M4 20V11M10 20V4M16 20v-7M22 20H2'),
  pic: svg('M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01'), cup: svg('M7.5 4h9v6a4.5 4.5 0 0 1-9 0zM7.5 5.5H4c0 3.5 1.2 5.2 3.8 5.5M16.5 5.5H20c0 3.5-1.2 5.2-3.8 5.5M12 14.5V18M8.5 20h7M10 18h4'),
  friends: svg('M9 11a3.5 3.5 0 1 0-.01 0M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6.5 6.5 0 0 1 3.5 6'),
  dots: svg('M5 12h.01M12 12h.01M19 12h.01'), cal: svg('M4 6h16v14H4zM4 10h16M8 3v4M16 3v4'), saved: svg('M6 4h12v16l-6-4.5-6 4.5z'), fire: svg('M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.5 2.5-5 .5 1.5 1.5 2 2 2 .5-3-.5-5 1.5-8z'), find: svg('M11 4a7 7 0 1 0 .01 0M16 16l5 5'), plus: svg('M12 5v14M5 12h14'), drop: svg('M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z'), scale: svg('M4 4h16v16H4zM8 9a6 6 0 0 1 8 0M12 12l2-3'), copy: svg('M8 8h12v12H8zM4 16V4h12'), bolt: svg('M13 3L5 14h6l-1 7 8-11h-6z'), book: svg('M6 3h13v18H6zM10 8h5M10 12h5M3 7h3M3 12h3M3 17h3'), grid: svg('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6M14 17h6'), body: svg('M12 3a2 2 0 1 0 .01 0M5 9h14M12 9v6M8 21l4-6 4 6'),
  gear: svg('M4 7h10M18 7h2M4 17h2M10 17h10M16 4.5v5M8 14.5v5'), left: svg('M15 5l-7 7 7 7'), right: svg('M9 5l7 7-7 7'), x: svg('M6 6l12 12M18 6L6 18'), tick: svg('M5 13l4 4L19 7')
};

/* ---------- the menu, and what shows on each page ---------- */
const TABS = [['train', 'Train', I.train, 'Always on'], ['day', 'Food', I.food, 'Your food log, and Food and body in Progress'], ['prs', 'PRs', I.cup, 'Your best lifts'], ['stats', 'Progress', I.stats, 'Calendar, graphs and recap'], ['friends', 'Friends', I.friends, 'Your friends and groups, what you send each other, and the ranking in PRs']];
const PARTS = {
  train: [['fit', 'Fitness', 'Runs and swims, here and in Progress'], ['library', 'Exercise library', 'The list of exercises and their form'], ['builder', 'Workout builder', 'Your own workouts'], ['empty', 'Empty workout', 'Start with nothing planned']],
  day: [['water', 'Water', 'Count your glasses'], ['kg', 'Body weight', 'Weigh-ins, and the graph in Progress'], ['check', 'Weekly calorie check-in', 'Tells you if your target is working. Needs body weight']],
  prs: [['max', 'Suggested max', 'What you could lift for one rep'], ['rank', 'Friends ranking', 'Who lifts the most']],
  stats: [['cal', 'Training calendar', 'With your weekly streak'], ['fresh', 'Muscle freshness', 'What needs rest and what is ready'], ['recap', 'Recap', 'Your month or year'], ['lifted', 'Total weight lifted', 'With your latest workouts'], ['graphs', 'Exercise progress', 'A graph for each exercise'], ['sets', 'Sets per muscle', 'The last 7 days']]
};
const shown = k => k === 'train' || !S.set.hide?.includes(k); // everything shows until it is turned off. Nothing is deleted
const home = () => shown(S.set.first || 'train') ? S.set.first || 'train' : 'train';

/* ---------- saved data (this device only) ---------- */
// The copy in test/ runs the same code on its own copy of the data. Live starts by clearing that copy.
const TEST = location.pathname.includes('/test/'), KEY = TEST ? 'twoplates.test' : 'twoplates.v1', KB = TEST || KILBO_READY, APP = KB ? 'Kilbo' : 'Two Plates', FILE = KB ? 'kilbo' : 'two-plates'; // Live keeps the old name and logo until KILBO_READY in data.js
if (!TEST) try { localStorage.removeItem('twoplates.test'); localStorage.removeItem('twoplates.test.last'); } catch {}
else if (!localStorage.getItem(KEY)) { location.replace('../'); throw 'Test opens from Settings in the live app'; }
if (!TEST) { PROGRAMS.splice(NOTLIVE.from); for (const id of NOTLIVE.plans) PLANS.splice(PLANS.findIndex(p => p[0] === id), 1); }
const blank = () => ({ v: 1, days: {}, workouts: [], foods: [], meals: [], routines: [], exercises: [], cardio: [], move: null, active: null, plan: null, social: null, check: null, rests: {}, breaks: [], supers: [], set: { kcal: 2200, p: 150, c: 230, f: 75, unit: 'lb', rest: 90 } });
const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
function load(raw) {
  const o = JSON.parse(raw), b = blank();
  if (!isObj(o) || o.v !== 1 || !isObj(o.days) || !Array.isArray(o.workouts)) throw Error('Not a backup');
  const out = { ...b, ...o, set: { ...b.set, ...(isObj(o.set) ? o.set : {}) } };
  for (const k of ['workouts', 'foods', 'meals', 'routines', 'exercises', 'cardio']) if (!Array.isArray(out[k])) out[k] = [];
  out.meals = out.meals.filter(m => isObj(m) && Array.isArray(m.x));
  out.social = isObj(o.social) && isObj(o.social.sent) && typeof o.social.uid === 'string' ? o.social : null;
  out.plan = isObj(o.plan) && Array.isArray(o.plan.days) && o.plan.days.length === 7 && isObj(o.plan.done) ? o.plan : null;
  if (out.plan && !isObj(out.plan.edit)) out.plan.edit = {};
  const pre = PLANS.find(p => p[0] === out.plan?.id); if (pre) Object.assign(out.plan, { n: pre[1], days: [...pre[2]] }); // ready-made splits follow the current version
  if (!LEVELS.some(l => l[0] === out.set.lv)) delete out.set.lv; if (!Array.isArray(out.set.hide)) delete out.set.hide; if (!TABS.some(t => t[0] === out.set.first)) delete out.set.first;
  for (const k of ['rests']) if (!isObj(out[k])) out[k] = {}; out.breaks = Array.isArray(out.breaks) ? out.breaks.filter(b => Array.isArray(b) && typeof b[0] === 'string') : []; if (!isObj(out.check)) out.check = null; out.supers = Array.isArray(out.supers) ? out.supers.filter(p => Array.isArray(p) && p.length === 2) : [];
  for (const d of Object.values(out.days)) if (!Array.isArray(d.e)) d.e = [];
  return out;
}
let S = blank(), broken = false;
try { const raw = localStorage.getItem(KEY); if (raw) S = load(raw); } catch (e) { broken = true; try { const raw = localStorage.getItem(KEY); if (raw) localStorage.setItem(KEY + '.damaged', raw); } catch {} }
let friends = null, friendsErr = false; // friends.js, loaded only when it is needed
async function loadFriends() {
  friendsErr = false;
  try { friends = await import('./friends.js'); } catch (e) { console.warn(e); friendsErr = true; }
  if (view === 'friends') render(); else if (view === 'prs') paintPrs();
}
const viewFriends = () => friends ? friends.html() : head('Friends') + `<div class="wrap">${friendsErr ? '<div class="card"><p>Friends needs a connection to load.</p><button class="sec" data-a="frload">Try again</button></div>' : '<p class="dim">Loading…</p>'}</div>`;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); friends?.sync(); return true; }
  catch { toast('Not saved: this phone is out of space for the app. Make a backup in Settings.'); return false; }
}
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { S = load(e.newValue); render(); } catch {} } });
const day = k => S.days[k] || { e: [] };
const editDay = k => S.days[k] ||= { e: [] };
const sumOf = l => l.reduce((t, x) => ({ k: t.k + x.k, p: t.p + x.p, c: t.c + x.c, f: t.f + x.f }), { k: 0, p: 0, c: 0, f: 0 }), total = k => sumOf(day(k).e);

/* ---------- units and lifting maths. Weights are stored in kg ---------- */
const LB = 0.45359237;
const out = kg => S.set.unit === 'lb' ? r1(kg / LB) : r1(kg);
const into = v => S.set.unit === 'lb' ? num(v) * LB : num(v);
// Totals can also be shown in tonnes (1 t = 1,000 kg); single lifts stay in kg or lb.
const totalUnit = () => S.set.tonnes ? 't' : S.set.unit;
const tot = kg => S.set.tonnes ? (kg / 1000).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : r0(out(kg));
const e1 = s => s.w > 0 && s.r > 0 && s.t !== 'W' ? (s.r === 1 ? s.w : s.w * (1 + s.r / 30)) : 0;
const last = name => { const a = S.active; for (const w of S.workouts) { if (a?.edit && w.at >= a.at) continue; const x = w.x.find(x => x.n === name); if (x) return x.s; } return []; }; // workouts are newest first. While an old one is edited, only the ones before it count
const volume = w => w.x.reduce((t, x) => t + x.s.reduce((a, s) => a + (s.t === 'W' ? 0 : s.w * s.r), 0), 0);
const groupOf = m => ({ Core: 'Abs', Glutes: 'Legs' })[m] || m; // names used by older versions
const ownEx = n => S.exercises.find(x => x.n === n), myEx = () => S.exercises.filter(x => !x.off); // off: taken out of the library, kept so old logs still read right
const muscle = n => FORMS[n]?.m || groupOf(ownEx(n)?.m) || 'Other';
// What a set counts: r reps, s seconds, m minutes. Warm-up moves have no weight box.
const countOf = n => FORMS[n]?.u || ownEx(n)?.u || (muscle(n) === 'Cardio' ? 'm' : 'r'), COUNT = { r: ['Reps', 'reps', 10], s: ['Seconds', 'sec', 30], m: ['Minutes', 'min', 15] };
const restOf = n => S.rests[n] ?? S.set.rest; // seconds of rest after a set, 0 for none
const KIND = { W: 'warm-up', D: 'drop set', F: 'to failure' }, plain = s => !s.t || s.t === 'F'; // what a set can be marked as. Plain: a normal working set, also when taken to failure
const isWarm = x => !!x.s.length && x.s.every(s => s.t === 'W'), noLoad = n => muscle(n) === 'Warm-up';
const noBox = n => noLoad(n) || muscle(n) === 'Cardio' && countOf(n) !== 'm'; // no weight box
/* Cardio machines: what can be typed in besides the minutes. Speed is stored in km/h and distance in metres.
   Each one: label, number to screen, number from screen, text in a log, and 1 if it is a result, so it is never filled in from last time. */
const mile = () => S.set.miles ? 1.609344 : 1, erg = n => /^(rowing|ski) machine$/i.test(n), same = x => r1(x);
const CF = {
  v: [() => `Speed, ${S.set.miles ? 'mph' : 'km/h'}`, x => r1(x / mile()), x => x * mile(), x => `${r1(x / mile())} ${S.set.miles ? 'mph' : 'km/h'}`],
  g: [() => 'Incline, %', same, same, x => `${r1(x)}% incline`],
  l: [() => 'Level', same, same, x => `level ${r1(x)}`],
  q: [n => erg(n) ? 'Strokes/min' : 'RPM', same, same, (x, n) => `${r1(x)} ${erg(n) ? 'strokes/min' : 'rpm'}`],
  m: [n => `Distance, ${erg(n) ? 'm' : S.set.miles ? 'mi' : 'km'}`, (x, n) => erg(n) ? Math.round(x) : +(x / 1000 / mile()).toFixed(2), (x, n) => erg(n) ? x : x * 1000 * mile(), (x, n) => far(x, erg(n) ? 'swim' : 'run'), 1],
  f: [() => 'Floors', same, same, x => `${r1(x)} floors`, 1], k: [() => 'Skips', same, same, x => `${r0(x)} skips`, 1], c: [() => 'Calories', same, same, x => `${r0(x)} kcal`, 1]
};
const MACHINES = [[/treadmill/i, 'vgmc'], [/^stair master$/i, 'lfc'], [/^(exercise|spin) bike$/i, 'lqmc'], [/^air bike$/i, 'qmc'], [/^elliptical$/i, 'lgmc'], [/^(rowing|ski) machine$/i, 'lqmc'], [/^jump rope$/i, 'kc'], [/^boxing$/i, 'c']];
const cardioKeys = (n, sets = []) => { const l = [...(FORMS[n] ? MACHINES.find(m => m[0].test(n))?.[1] || 'lc' : 'vglmc')]; return [...l, ...Object.keys(CF).filter(k => !l.includes(k) && sets.some(s => s[k]))]; }; // plus anything an older log has
const setText = (n, s) => { const c = countOf(n), k = `${s.w ? `${out(s.w)} ${S.set.unit} × ` : ''}${s.r}${s.w && c === 'r' ? '' : ' ' + COUNT[c][1]}`; return k + (c === 'm' ? Object.keys(CF).filter(f => s[f]).map(f => ' · ' + CF[f][3](s[f], n)).join('') : ''); };
const setsText = (n, l, f = s => setText(n, s)) => countOf(n) === 'm' ? l.map(f).join(' | ') : l.map((s, i) => i && s.w && out(s.w) === out(l[i - 1].w) ? f(s).replace(`${out(s.w)} ${S.set.unit} × `, '') : f(s)).join(', '); // the weight is written once: 40 kg × 6, 6, 6
const asPlan = x => [x.n, x.s.length, x.s[0].r, ...(isWarm(x) ? ['W'] : [])]; // [name, sets, reps, W for a warm-up]
// How long the workout on screen has taken, in ms. rests: [start, end] of each rest, from ticking a set to starting the next one. No end: still resting
const timing = () => S.set.timed !== false, restMs = a => (a.rests || []).reduce((t, [s, e]) => t + Math.max(0, Math.min(e ?? Infinity, Date.now()) - s), 0);
const elapsed = a => Math.max(0, Date.now() - a.at - (S.set.restIn === false ? restMs(a) : 0));
const minsText = w => w.end - w.at > 3e4 ? `${Math.max(1, Math.round((w.end - w.at) / 6e4))} min · ` : '';
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* ---------- toast ---------- */
let undoFn, toastT;
function toast(msg, undo) {
  undoFn = undo; const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button data-a="undo">Undo</button>' : ''}`;
  ($('#sheet').open ? $('#sheet') : document.body).append(t); t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, undo ? 6000 : 3500);
}

/* ---------- views ---------- */
// Opens on the tab picked in Settings, or the lifting page. With a workout or run going, it opens where you were instead.
const busy = () => !!(S.active || S.move);
const [view0, area0] = (() => {
  if (!busy()) return [home(), 'lift'];
  try { const [v, a] = JSON.parse(localStorage.getItem(KEY + '.last')); if (['train', 'day', 'prs', 'stats', 'friends'].includes(v) && ['lift', 'fit'].includes(a)) return [v, a]; } catch {}
  return ['train', S.active ? 'lift' : 'fit'];
})();
let view = view0, date = key();
const head = (title, sub = '') => `<header class="top"><div class="bar"><h1>${title}</h1><button class="ic" data-a="settings" aria-label="Settings">${I.gear}</button></div>${sub}</header>`;
// Red when far from the goal, through orange and yellow to green at 95-105%, then slowly back to red by 160%.
// Protein stays green once it is reached.
const goalHue = (v, g, keep) => { const x = g ? v / g : 0, near = x < .95 ? x / .95 : x <= 1.05 || keep ? 1 : Math.max(0, 1 - (x - 1.05) / .55); return Math.round(near ** 1.5 * 135); };
const hueColor = h => `hsl(${h.toFixed(1)} 78% 52%)`;
const goalPct = (v, g) => Math.min(100, g ? v / g * 100 : 0);
const goalAttr = (id, v, g, keep) => `data-goal="${id}" data-h="${goalHue(v, g, keep)}" data-w="${goalPct(v, g).toFixed(2)}"`;
const ARC = 2 * Math.PI * 104, goalNow = {}; // goalNow: the colour and length each bar shows at this moment
function paintGoal(el, { h, w }) {
  const c = hueColor(h);
  if (el.tagName === 'circle') { el.style.stroke = c; el.style.strokeDashoffset = ARC * (1 - w / 100); el.style.opacity = w > .3 ? 1 : 0; }
  else if (el.tagName === 'I') { el.style.background = c; el.style.width = w + '%'; } else el.style.color = c;
}
function fadeGoals(root) { // glide from what was showing to the new value
  for (const el of root.querySelectorAll('[data-goal]')) {
    const id = el.dataset.goal, to = { h: +el.dataset.h, w: +el.dataset.w }, from = goalNow[id] || { h: 0, w: 0 };
    if (still.matches || (from.h === to.h && from.w === to.w)) { goalNow[id] = to; paintGoal(el, to); continue; }
    paintGoal(el, from); let t0;
    requestAnimationFrame(function step(t) {
      if (!el.isConnected) return; t0 ??= t; const p = Math.min(1, (t - t0) / 1100), k = p * p * (3 - 2 * p);
      goalNow[id] = p === 1 ? to : { h: from.h + (to.h - from.h) * k, w: from.w + (to.w - from.w) * k }; paintGoal(el, goalNow[id]); if (p < 1) requestAnimationFrame(step);
    });
  }
}
function plate(t) {
  const g = S.set.kcal, left = g - t.k;
  return `<svg class="plate" viewBox="0 0 280 280" role="img" aria-label="${r0(t.k)} of ${r0(g)} calories eaten">
  <circle cx="140" cy="146" r="132" fill="#0005"/><circle cx="140" cy="138" r="134" fill="#2c2c31"/><circle cx="140" cy="138" r="126" fill="none" stroke="#5c5c5c" stroke-width="2"/>
  <circle cx="140" cy="138" r="104" fill="none" stroke="#262626" stroke-width="20"/>
  <circle class="arc" ${goalAttr('plate', t.k, g)} cx="140" cy="138" r="104" fill="none" stroke-width="20" stroke-linecap="round" stroke-dasharray="${ARC}" stroke-dashoffset="${ARC}" transform="rotate(-90 140 138)"/>
  <circle cx="140" cy="138" r="84" fill="#2e2e2e"/><circle cx="140" cy="138" r="84" fill="none" stroke="#5c5c5c" stroke-width="2"/>
  <text x="140" y="148" text-anchor="middle" fill="#fff" class="num" font-size="58">${r0(Math.abs(left))}</text>
  <text x="140" y="174" text-anchor="middle" fill="#dcdcdc" font-size="17">${left < 0 ? 'kcal over' : 'kcal left'}</text></svg>`;
}
const hourName = h => new Date(2000, 0, 1, h).toLocaleTimeString(undefined, { hour: 'numeric' }).toUpperCase();
const hourOf = x => x.h ?? [8, 12, 18, 15][x.m] ?? 12; // entries saved before the timeline only know their meal
function viewDay() {
  const t = total(date), d = day(date), s = S.set, today = date === key(), now = new Date().getHours();
  const mon = shift(date, -((toDate(date).getDay() + 6) % 7)), left = s.kcal - t.k;
  const bars = [['Calories', t.k, s.kcal], ['Protein', t.p, s.p], ['Carbs', t.c, s.c], ['Fat', t.f, s.f]];
  const goals = s.done ? '' : `<div class="card"><h3>Set your own targets</h3><p>You're on starter numbers (${r0(s.kcal)} kcal). Work out yours in under a minute.</p><button class="pri" data-a="calc">Work out my targets</button></div>`; // today it sits just above the current hour, so the page can open there
  return `<header class="top foodtop"><h1 class="vh">Food</h1><div class="bar"><button class="ic" data-a="settings" aria-label="Settings">${I.gear}</button>
  <div class="dayp"><button class="ic" data-a="date" data-v="-1" aria-label="Day before">${I.left}</button><span class="pill">${date >= shift(key(), -1) ? dayName(date) : short(date)}<input type="date" id="pick" value="${date}" max="${key()}" aria-label="Choose a date"></span><button class="ic" data-a="date" data-v="1" ${today ? 'disabled' : ''} aria-label="Day after">${I.right}</button></div>
  <button class="pill" data-a="daysheet" aria-label="${r0(Math.abs(left))} calories ${left < 0 ? 'over' : 'left'}. Open day summary"><span ${goalAttr('fire', t.k, s.kcal)}>${I.fire}</span>${r0(Math.abs(left))} ${left < 0 ? 'over' : 'left'}</button></div>
  <div class="wk"><button class="ic" data-a="date" data-v="-7" aria-label="Week before">${I.left}</button><div class="days">${[...Array(7)].map((_, i) => { const k = shift(mon, i); return `<button data-a="pickday" data-v="${k}" aria-pressed="${k === date}" ${k > key() ? 'disabled' : ''} aria-label="${fmt(k)}">${fmt(k, { weekday: 'short' }).toUpperCase()}<b>${toDate(k).getDate()}</b><i class="${k === date ? 'on' : day(k).e.length ? 'log' : ''}"></i></button>`; }).join('')}</div><button class="ic" data-a="date" data-v="7" ${shift(mon, 7) > key() ? 'disabled' : ''} aria-label="Week after">${I.right}</button></div>
  <button class="bars" data-a="daysheet" aria-label="Day summary">${bars.map(([n, v, g], i) => `<div><em>${n}</em><span><b>${Math.round(v)}</b>/${g}</span><span class="track"><i ${goalAttr('bar' + i, v, g, i === 1)}></i></span></div>`).join('')}</button></header>
  <div class="wrap">${today ? '' : `<p class="dim past">Logging food for ${fmt(date, { weekday: 'long' })}. <button class="link" data-a="pickday" data-v="${key()}">Back to today</button></p>`}${broken ? '<div class="card"><b>Your saved data could not be read.</b><p>A copy was kept on this phone. If you have a backup, restore it in Settings.</p></div>' : ''}
  ${today ? checkCard() : goals}
  <div id="c-hours">${[...Array(24)].map((_, h) => {
    const l = d.e.filter(x => hourOf(x) === h); if (!l.length && !(today && h === now) && !wide.has('hours')) return ''; // only hours with food, and the current one
    return `${today && h === now ? goals : ''}<div class="hour ${today && h === now ? 'now' : ''}"><b>${hourName(h)}</b><button class="ic" data-a="add" data-v="${h}" aria-label="Add food at ${hourName(h)}">${I.plus}</button>
    ${l.length ? `<div class="list">${l.map(x => `<button class="row" data-a="entry" data-v="${esc(x.id)}"><span><b>${esc(x.n)}</b><small>${esc(x.d)} · ${r0(x.p)}P ${r0(x.c)}C ${r0(x.f)}F</small></span><b>${kcal(x.k)}</b></button>`).join('')}</div>` : ''}</div>`;
  }).join('')}${!today && !d.e.length && !wide.has('hours') ? '<p class="dim nofood">No food logged this day.</p>' : ''}${moreBtn('hours', 'Show all hours')}</div></div>
  <div class="quick chips" style="margin-inline:auto"><button class="chip" data-a="add" data-v="now">${I.find}Search</button><button class="chip" data-a="scan" data-v="day">${I.scan}Scan</button><button class="chip" data-a="meals" data-v="now">${I.saved}Saved meals</button><button class="chip" data-a="quick" data-v="now">${I.bolt}Quick add</button>
  ${!d.e.length && day(shift(date, -1)).e.length ? `<button class="chip" data-a="copy">${I.copy}Copy day before</button>` : ''}${shown('water') ? `<button class="chip" data-a="water" data-v="1" aria-label="Add a glass of water, ${d.water || 0} so far">${I.drop}Water ${d.water || 0}</button>` : ''}${shown('kg') ? `<button class="chip" data-a="weigh">${I.scale}${d.kg ? out(d.kg) + ' ' + s.unit : 'Weight'}</button>` : ''}</div>`;
}
function daySheet() {
  const t = total(date), d = day(date), s = S.set;
  openSheet(dayName(date), `${plate(t)}<div class="macros">${[['Protein', t.p, s.p], ['Carbs', t.c, s.c], ['Fat', t.f, s.f]].map(([n, v, g], i) => `<div><span>${n}</span><div><b class="num">${r0(v)}</b> <span>/ ${g} g</span></div><div class="track"><i ${goalAttr('mac' + i, v, g, i === 0)}></i></div></div>`).join('')}</div>
  ${shown('water') ? `<div class="row"><span><b>Water</b><small>${d.water || 0} glasses</small></span><button type="button" class="sec" data-a="water" data-v="-1" ${d.water ? '' : 'disabled'} aria-label="Remove a glass">−</button><button type="button" class="sec" data-a="water" data-v="1" aria-label="Add a glass">+</button></div>` : ''}
  ${shown('kg') ? `<div class="row"><span><b>Body weight</b><small>${d.kg ? out(d.kg) + ' ' + s.unit : 'Not logged'}</small></span><button type="button" class="sec" data-a="weigh">${d.kg ? 'Change' : 'Log'}</button></div>` : ''}
  <button type="button" class="sec" data-a="targets">Change my targets</button>`); fadeGoals(sheet);
}
/* ---------- weekly plan ---------- */
const allW = () => [...S.routines, ...PROGRAMS, ...SESSIONS.flatMap(c => c[1]), ...RETIRED], findW = id => allW().find(r => r.id === id);
const planW = id => { const r = findW(id), x = r?.built && S.plan?.edit?.[id]; return x ? { ...r, x, edited: 1 } : r; }; // with the changes saved for this split
const plan = () => S.plan || { id: 'ppl', n: PLANS[0][1], days: PLANS[0][2], done: {} };
const GO = ['go', 'Go as you go', Array(7).fill('')], going = () => S.plan?.id === 'go'; // no set days: you pick each time. Kept as seven empty days, so every saved plan has the same shape
const planDone = (w, i) => { const v = plan().done[`${w}.${i}`]; return v === 'rest' || !!v && S.workouts.some(x => x.id === v); };
let tday = null; // the past day workouts are being logged for, or null for today
const goDay = d => { tday = d < key() ? d : null; render(); };
const loggedOn = d => S.workouts.filter(w => w.d === d);
const weekNav = () => { if (!S.plan || going()) return ''; const [w] = at7 || nextDay(); return `<div class="weeknav"><button class="ic" data-a="planweek" data-v="${w - 1}" ${w ? '' : 'disabled'} aria-label="Week before">${I.left}</button><b>Week ${w + 1}</b><button class="ic" data-a="planweek" data-v="${w + 1}" aria-label="Week after">${I.right}</button></div>`; };
function dayStrip() {
  if (!S.plan || going()) return ''; const [w, i] = at7 || nextDay();
  return `<div class="days">${plan().days.map((_, j) => `<button data-a="planday" data-v="${w}.${j}" aria-pressed="${j === i}" aria-label="Day ${j + 1}${planDone(w, j) ? ', done' : ''}"><i class="${j === i ? 'on' : ''}"></i>DAY${planDone(w, j) ? `<span class="ok">${I.tick}</span>` : `<b>${j + 1}</b>`}</button>`).join('')}</div>`;
}
function dateRow() { // one row: the date workouts are logged for, and the week of the split
  const d = tday || key(), l = loggedOn(d);
  return `<div class="bar daybar"><span class="pill">${I.cal}${d >= shift(key(), -1) ? dayName(d) : short(d)}<input type="date" id="tpick" value="${d}" max="${key()}" aria-label="Choose the workout date"></span>${weekNav()}</div>${dayStrip()}
  ${tday ? `<p class="dim past">Logging for this day. <button class="link" data-a="tday" data-v="now">Back to today</button></p>` : ''}
  ${l.length ? `<section class="card"><h3>Done ${tday ? 'this day' : 'today'}</h3><div class="list">${l.map(logRow).join('')}</div></section>` : ''}`;
}
/* one small reminder at a time on Train, to keep logs safe. Each goes for good once it is closed */
const hushed = () => { try { return JSON.parse(localStorage.getItem(KEY + '.hush')) || []; } catch { return []; } };
const onHome = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches, PHONE = /iPhone|iPad|Android/.test(navigator.userAgent);
function safeTip() {
  const no = hushed(), c = cloud(), card = (k, t, d, a, b) => `<div class="tip nudge"><span><b>${t}</b><small>${d}</small></span><button class="sec" data-a="${a}">${b}</button><button class="ic" data-a="hush" data-v="${k}" aria-label="Don't show this again">${I.x}</button></div>`;
  if (PHONE && !onHome() && !no.includes('home')) return card('home', `Add ${APP} to your Home Screen`, /Android/.test(navigator.userAgent) ? 'It then opens like any other app.' : 'Safari can delete your logs if you stop opening the app.', 'homehelp', 'Show me');
  return !c.on && !c.hold && !no.includes('backup') && S.workouts.length + S.cardio.length + Object.values(S.days).filter(d => d.e.length).length >= 3 ? card('backup', 'Your logs are only on this phone', 'Automatic backup is off.', 'backups', 'Turn on') : '';
}
function homeHelp() {
  const ios = !/Android/.test(navigator.userAgent), any = S.workouts.length || S.cardio.length || Object.keys(S.days).length;
  openSheet('Add to your Home Screen', `<ol class="steps">${ios ? '<li>Tap the Share button in Safari.</li><li>Choose Add to Home Screen.</li>' : '<li>Open your browser’s menu.</li><li>Choose Add to Home screen, or Install app.</li>'}<li>From now on, open ${APP} from its icon.</li></ol>
  ${ios && any ? '<p><b>Back up first.</b> On iPhone the Home Screen app starts empty. Turn on automatic backup here, then turn it on in the new app with the same Google account to bring your logs over.</p><button type="button" class="pri" data-a="backups">Open Backup</button>' : '<button type="button" class="pri" data-a="close">Got it</button>'}`);
}
let at7 = null; // [week, day] being looked at, or null for the next one to do
function nextDay() { for (let w = 0; w < 520; w++) for (let i = 0; i < 7; i++) if (!planDone(w, i)) return [w, i]; return [0, 0]; }
const ONESIDE = /single-|split squat|lunge|step-up|^(dumbbell|kettlebell) row|concentration|side plank|suitcase/i;
function secsOf(r) { // real gym time: lifting, resting, changing weights, moving between machines and warming up
  let t = r.lv || r.x.some(x => x[3] || noLoad(x[0])) ? 0 : 300, heavy = 0;
  for (const [n, s, c, w] of r.x) {
    const u = countOf(n), side = ONESIDE.test(n) ? 2 : 1; if (u === 'm') { t += s * c * 60 + 60; continue; }
    t += (r.lv || w || noLoad(n) ? 45 : 150) + s * ((u === 's' ? +c : 40) * side + (w || noLoad(n) ? 15 : r.lv ? 35 : (restOf(n) || 60) + 20));
    if (!r.lv && !w && u === 'r' && !heavy && FORMS[n]?.gear === 'bar') { heavy = 1; t += 240; } // lighter sets before the first big lift
  }
  return t;
}
const setsOf = r => r.x.reduce((t, x) => t + +x[1], 0), minsOf = r => Math.max(5, Math.round(secsOf(r) / 300) * 5);
function worked(r) { // muscles over the whole workout: [hardest, helping]
  const n = {}; for (const [e, s, , warm] of r.x) { const w = FORMS[e]?.w; if (w && !warm) { w[0].forEach(m => n[m] = (n[m] || 0) + 2 * s); w[1].forEach(m => n[m] = (n[m] || 0) + s * .5); } }
  const l = Object.entries(n).sort((a, b) => b[1] - a[1]), max = l[0]?.[1] || 1; return [l.filter(x => x[1] >= max * .45).map(x => x[0]), l.filter(x => x[1] < max * .45).map(x => x[0])];
}
const groupName = k => HEAD[k][0] === 'Delts' ? 'Shoulders' : HEAD[k][0]; // the name the rest of the app uses
const art = w => `<svg class="art" viewBox="0 0 390 330" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2a2f"/><stop offset="1" stop-color="#111113"/></linearGradient><linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#111113" stop-opacity="0"/><stop offset="1" stop-color="#111113"/></linearGradient></defs><rect width="390" height="330" fill="url(#ga)"/>
  <g stroke="#fff" stroke-linecap="round"><path d="M-10 62L92 34M250 40L400 8" stroke-width="7" opacity=".85"/><path d="M-10 62L92 34M250 40L400 8" stroke-width="22" opacity=".08"/></g><path d="M0 262H390" stroke="#3a3a40" stroke-width="2"/><g fill="none" stroke="#3a3a40" stroke-width="5"><path d="M22 262V120H78V262M22 160H78M22 200H78M322 262V120H372V262M322 170H372"/></g>
  <g transform="translate(130 36) scale(1.28)">${bodyMap(w, 0)}</g><g transform="translate(258 36) scale(1.28)">${bodyMap(w, 1)}</g><rect width="390" height="330" fill="url(#gb)"/></svg>`;
function heroCard() {
  if (!S.plan) return `<section class="hero">${art([[], []])}<div class="over"><h2>Choose your split</h2><p class="dim">Pick how you want to train each week. You can change it any time.</p></div><button class="pri" style="min-height:54px" data-a="plan">Choose split</button></section>`;
  if (going()) return goCard();
  const p = plan(), [w, i] = at7 || nextDay(), id = p.days[i], r = id && planW(id), done = planDone(w, i);
  const other = t => `<button class="sec wide" style="min-height:48px;font-size:15px" data-a="instead" data-v="${w}.${i}">${t}</button>`;
  if (!r) return `<section class="hero"><div style="padding-top:22px;display:grid;gap:8px"><h2>Rest day</h2><p class="dim">${id ? 'The workout for this day was deleted. Pick another in your split.' : 'Nothing planned. Eat, sleep, recover.'}</p></div><div class="g2"><button class="sec" data-a="plan">Change split</button><button class="pri" data-a="restday" data-v="${w}.${i}">${done ? 'Undo' : 'Mark as done'}</button></div>${other('Train anyway')}</section>`;
  const m = worked(r);
  return `<section class="hero">${art(m)}<div class="over"><h2>${esc(r.n)}</h2><div class="tags">${[...new Set(m[0].map(groupName))].slice(0, 4).map(x => `<span class="tag">${x}</span>`).join('')}</div></div>
  <div class="nums"><div><b class="num">${r.x.length}</b><span>exercises</span></div><div><b class="num">${setsOf(r)}</b><span>sets</span></div><div><b class="num">${minsOf(r)}</b><span>minutes</span></div></div>
  <div class="g2"><button class="sec" data-a="view" data-v="${esc(r.id)}.${w}.${i}">View workout</button><button class="pri" data-a="start" data-v="${esc(r.id)}.${w}.${i}">${done ? 'Do it again' : `${tday ? 'Log' : 'Start'} Day ${i + 1}`}</button></div>${other('Custom or different workout')}</section>`;
}
/* the split with no set days: pick a type of workout, or a custom one */
const TYPES = [['Push', 'ppl'], ['Pull', 'ppl'], ['Legs', 'ppl', 'Legs'], ['Upper', 'ul'], ['Lower', 'ul', 'Legs'], ['Full body', 'fb'], ...['Chest', 'Back', 'Shoulders', 'Arms', 'Abs', 'Cardio'].map(g => [g, '', g])]; // name, split with ready-made ones, exercise group to open on
const goCard = () => `<section class="hero go"><h2>${tday ? 'What did you train?' : 'What are you training?'}</h2><div class="g3">${TYPES.map(([t]) => `<button class="sec" data-a="gotype" data-v="${t}">${t}</button>`).join('')}</div>
  <button class="pri" data-a="gostart" data-v="">Custom workout</button>${S.routines.length ? '<button class="sec wide" data-a="pick" data-v="own">My routines</button>' : ''}</section>`;
const readyOf = t => { const p = TYPES.find(x => x[0] === t)[1]; return p ? packOf(p).filter(r => r.n === t || r.n.startsWith(t + ' ')).map(r => planW(r.id)) : []; };
const lastOf = t => S.workouts.find(w => w.x.length && (w.n === t || readyOf(t).some(r => r.n === w.n)));
const again = w => w.x.map(({ n, s }) => { const l = s.filter(s => s.t !== 'W'), warm = !l.length, u = warm ? s : l; return [n, u.length, u[0].r, ...(warm ? ['W'] : [])]; }); // a finished workout as one to start
const redrop = w => { S.active.x.forEach((x, i) => { const l = w.x[i].s, work = l.filter(s => s.t !== 'W'); (x.s.length === l.length ? l : work).forEach((s, j) => { if (isDrop(s)) x.s[j].t = 'D'; }); }); changed(); }; // drop sets come back when a workout is repeated
function goType(t) {
  const ready = readyOf(t), w = lastOf(t), names = l => esc(l.map(x => x[0]).join(', ')); if (!ready.length && !w) return goStart(t);
  openSheet(t, `<button type="button" class="pri" data-a="gostart" data-v="${t}">Choose my own exercises</button><div class="list">${w ? `<button type="button" class="row" data-a="goagain" data-v="${t}"><span><b>Same as last time</b><small>${short(w.d)}: ${names(again(w))}</small></span>${I.right}</button>` : ''}${ready.map(r => `<button type="button" class="row" data-a="insteadgo" data-v="${r.id}"><span><b>${esc(r.n)}</b><small>${names(r.x)}</small></span>${I.right}</button>`).join('')}</div>`);
  sheet.onsub = () => {};
}
function goStart(t) { // starts empty, with the exercise list open on the right muscle
  if (sheet.open) closeSheet(); begin(t || 'Custom workout', []); A.addex();
  const g = TYPES.find(x => x[0] === t)?.[2]; if (g) { exMuscle = g; sheet.exShow(); $('#xc .on').scrollIntoView({ block: 'nearest', inline: 'center' }); }
}
const PLUS = (a, v = '') => `<div class="plusrow"><button type="button" class="ic plusb" data-a="${a}" data-v="${esc(v)}" aria-label="Add exercise">${I.plus}</button><small aria-hidden="true">Add exercise</small></div>`;
const WARMBAR = (a, v = '') => `<button type="button" class="warmbar" data-a="${a}" data-v="${esc(v)}">Add warm-up</button>`;
function viewWorkout(v) {
  const [id, w, i] = v.split('.'), r = i ? planW(id) : findW(id); if (!r) return; const can = S.routines.some(x => x.id === id) || i && S.plan; // ready-made ones outside the split stay as they are
  openSheet(r.n, `${can ? WARMBAR('daywarm', v) : ''}<p class="dim">${r.x.length} exercises · ${setsOf(r)} sets · about ${minsOf(r)} min</p><div class="list">${r.x.map(([n, s, k, warm]) => `<button type="button" class="row" data-a="form" data-v="${esc(n)}" data-back="${esc(v)}">${formSvg(n).replace('class="thumb"', 'class="thumb big"') || '<i class="thumb big"></i>'}<span><b>${esc(n)}</b><small>${warm ? 'Warm-up, ' : ''}${s} set${+s === 1 ? '' : 's'} of ${k} ${COUNT[countOf(n)][1]}</small></span></button>`).join('')}</div>${can ? PLUS('dayadd', v) : ''}
  <div class="foot"><button type="button" class="pri" data-a="start" data-v="${esc(v)}">${tday ? `Log for ${short(tday)}` : 'Start workout'}</button>${r.edited ? `<button type="button" class="link" data-a="resetday" data-v="${esc(v)}">Go back to the original exercises</button>` : ''}<button type="button" class="link" data-a="sendr" data-v="${esc(v)}">Send to a friend</button></div>`);
}
function addToDay(v, e) { // e: [name, sets, reps, W for a warm-up]. Warm-ups go after the other warm-ups, the rest at the end
  const [id, , d] = v.split('.'), r = d ? planW(id) : findW(id), own = S.routines.find(x => x.id === id), x = [...r.x], i = e[3] ? x.findIndex(o => !o[3]) : -1, was = own ? own.x : S.plan.edit?.[id];
  i < 0 ? x.push(e) : x.splice(i, 0, e); if (own) own.x = x; else S.plan.edit = { ...S.plan.edit, [id]: x };
  changed(); viewWorkout(v); toast(`${e[0]} added to your ${r.n} days`, () => { if (own) own.x = was; else if (was) S.plan.edit[id] = was; else delete S.plan.edit[id]; closeSheet(); });
}
let inst = null; // the planned day being replaced: { v: 'week.day', count: tick it off in the split }
const PICKS = [['ppl', 'Push, Pull, Legs'], ['ul', 'Upper, Lower'], ['fb', 'Full Body']];
const level = () => S.set.lv || 3; // people from before there were levels keep the workouts they had
const packOf = id => PACKS[level()][id].map(i => PROGRAMS[i]).filter(Boolean); // Push A, Push B, Pull A and so on
function insteadSheet(v) { // train something else on a planned day
  if (v) inst = { v, count: true }; const n = S.routines.length, tile = (id, t, d) => `<button type="button" class="split" data-a="pick" data-v="${id}"><span><b>${t}</b><small>${d}</small></span>${I.right}</button>`;
  openSheet('Custom or different workout', `<button type="button" class="pri" data-a="insteadgo" data-v="">Custom workout</button><p class="dim">Starts empty, so you can add any exercises you like.</p>
  <div class="splits picks">${PICKS.map(([id, t]) => tile(id, t, `${packOf(id).length} workouts to pick from`)).join('')}${tile('own', 'My routines', n ? `${n} saved routine${n === 1 ? '' : 's'}` : 'Routines you save go here')}</div>
  <label class="check"><input type="checkbox" id="cnt" ${inst.count ? 'checked' : ''}><span>Count it as Day ${at(inst.v)[1] + 1} of my split</span></label>`);
  $('#cnt').onchange = e => inst.count = e.target.checked; sheet.onsub = () => {};
}
function pickSheet(g) {
  const own = g === 'own', row = r => `<button type="button" class="row" data-a="insteadgo" data-v="${esc(r.id)}"><span><b>${esc(r.n)}</b><small>${esc(r.x.map(x => x[0]).join(', '))}</small></span>${I.right}</button>`;
  const used = own ? [...new Set(plan().days)].filter(id => id && !S.routines.some(r => r.id === id) && !PROGRAMS.some(r => r.id === id)).map(findW).filter(Boolean) : []; // short sessions someone put in their own split
  openSheet(own ? 'My routines' : PICKS.find(p => p[0] === g)[1], `${going() ? '' : `<button type="button" class="link back" data-a="instead" data-v="">${I.left}All options</button>`}${own && !S.routines.length ? '<p class="dim">No saved routines yet. Open a finished workout and tap Save as routine, or build one here.</p>' : ''}
  <div class="list">${own ? S.routines.map(r => swipe(r, row(r))).join('') + used.map(row).join('') : packOf(g).map(r => row(planW(r.id))).join('')}</div>${own ? `${S.routines.length ? '<p class="dim">Swipe left on a routine to delete it.</p>' : ''}<button type="button" class="sec" data-a="routine" data-v="">Build a new routine</button>` : ''}`);
  sheet.onsub = () => {};
}
/* swipe a saved routine to the left: a little shows the bin, past halfway asks to delete it */
const BIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg>';
const swipe = (r, row) => `<div class="swipe" data-id="${esc(r.id)}"><button type="button" class="bin" data-a="delask" data-v="${esc(r.id)}" aria-label="Delete ${esc(r.n)}">${BIN}</button><div class="slide">${row}</div></div>`;
let backTo = null; // the list to go back to after deleting
function askDelete(id, no = backTo, yes = no) {
  const r = S.routines.find(r => r.id === id); if (!r) return;
  openSheet('Delete routine?', `<p>Are you sure you want to delete <b>${esc(r.n)}</b>?</p>${S.plan?.days.includes(id) ? '<p class="dim">It is in your split, so those days will need another workout.</p>' : ''}<p class="dim">Workouts you already finished with it are kept.</p><button type="button" class="danger" data-a="delyes">Yes, delete it</button><button type="button" class="sec" data-a="delno">No, keep it</button>`);
  sheet.no = no; sheet.yes = () => { const i = S.routines.indexOf(r); S.routines.splice(i, 1); changed(); yes(); toast('Routine deleted', () => { S.routines.splice(i, 0, r); if (sheet.open) yes(); }); };
}
// Exercises swapped, added or removed in a planned workout are kept for that workout in the split.
/* supersets: two exercises next to each other that share a g, while the workout is on. Pairs you finish with are remembered in S.supers, and come back when the two are next to each other again */
const mate = x => x.g && S.active?.x.find(o => o !== x && o.g === x.g);
const samePair = (a, b) => p => p.includes(a) && p.includes(b);
const canPair = x => !isWarm(x) && !noLoad(x.n) && countOf(x.n) !== 'm';
function autoPair(l) { l.forEach((x, i) => { const b = l[i + 1]; if (b && !x.g && !b.g && x.n !== b.n && canPair(x) && canPair(b) && S.supers.some(samePair(x.n, b.n))) x.g = b.g = uid(); }); return l; }
function pairSheet(i) {
  const a = S.active.x, x = a[i], l = a.map((o, k) => [o, k]).filter(([o]) => o !== x && o.n !== x.n && canPair(o) && !mate(o));
  openSheet('Make a superset', `<p class="dim">Do ${esc(x.n)} and one more back to back. The rest timer waits until you have done both.</p>${l.length ? `<div class="list">${l.map(([o, k]) => `<button type="button" class="row" data-a="pairgo" data-v="${i}.${k}">${formSvg(o.n) || '<i class="thumb"></i>'}<span><b>${esc(o.n)}</b><small>${plural(o.s.length, 'set')}</small></span></button>`).join('')}</div>` : '<p>Add another exercise to this workout first, then pair them here.</p>'}`);
}
function typeSheet(i) {
  const x = S.active.x[i];
  openSheet('Set types', `<p class="dim">${esc(x.n)}</p>${x.s.map((s, j) => `<div class="stype" role="group" aria-label="Set ${j + 1}"><b>Set ${j + 1}</b><div class="seg">${[['', 'Normal'], ['W', 'Warm-up'], ['D', 'Drop'], ['F', 'Failure']].map(([t, n]) => `<button type="button" data-a="typepick" data-v="${i}.${j}.${t}" aria-pressed="${(s.t || '') === t}" ${t === 'D' && !j ? 'disabled' : ''}>${n}</button>`).join('')}</div></div>`).join('')}
  <p class="dim">Warm-up: not counted in your totals.<br>Drop: a lighter set straight after the one before, no rest.<br>Failure: you kept going until you couldn't do another rep.</p><button type="button" class="pri" data-a="close">Done</button>`);
}
function movePart(i, d) { // a superset moves as one, past a whole superset too. Inside it the two swap places
  const l = S.active.x, x = l[i], m = mate(x); if (m && l[i + d] === m) { [l[i], l[i + d]] = [m, x]; return; }
  const own = m ? l.filter(o => o === x || o === m) : [x], rest = l.filter(o => !own.includes(o)), edge = d < 0 ? l[l.indexOf(own[0]) - 1] : l[l.indexOf(own.at(-1)) + 1]; if (!edge) return;
  const em = mate(edge), at = em ? [rest.indexOf(edge), rest.indexOf(em)] : [rest.indexOf(edge)]; rest.splice(d < 0 ? Math.min(...at) : Math.max(...at) + 1, 0, ...own); S.active.x = rest;
}
const changedPlan = a => { const r = a?.src && planW(a.src); return !!r && !!a.x.length && a.x.map(x => x.n).join('|') !== r.x.map(x => x[0]).join('|'); };
function keepPlan(a) {
  const id = a.src, r = planW(id), x = a.x.map(x => { const o = r.x.find(o => o[0] === x.n); return o || [x.n, x.s.filter(s => !isDrop(s)).length || x.s.length, x.r || x.s.find(s => s.r)?.r || COUNT[countOf(x.n)][2], ...(isWarm(x) ? ['W'] : [])]; });
  const own = S.routines.find(r => r.id === id); if (own) { const was = own.x; own.x = x; return () => { own.x = was; }; }
  const was = S.plan.edit?.[id]; S.plan.edit = { ...S.plan.edit, [id]: x }; return () => { was ? S.plan.edit[id] = was : delete S.plan.edit[id]; };
}
const daysOf = d => d.filter(Boolean).length, dayNames = d => d.filter(Boolean).map(x => findW(x).n).join(', ');
const perWeek = d => { const l = d.filter(Boolean).map(x => minsOf(planW(x))); return `${l.length} days a week, about ${Math.round(l.reduce((a, b) => a + b) / l.length / 5) * 5} min each`; };
const levelSplits = lv => PLANS.filter(p => p[3] === lv).sort((a, b) => daysOf(a[2]) - daysOf(b[2]));
let planLv = 3; // the level being looked at. It becomes yours when you pick a split
const splitList = () => `<div class="seg" role="group" aria-label="Level">${LEVELS.map(([v, n]) => `<button type="button" data-a="planlv" data-v="${v}" aria-pressed="${v === planLv}">${n}</button>`).join('')}</div>
  <div class="splits">${levelSplits(planLv).map(([id, n, d]) => `<button type="button" class="split" data-a="setplan" data-v="${id}" aria-pressed="${S.plan?.id === id}"><span><b>${n}</b><small>${perWeek(d)}<br>${dayNames(d)}</small></span>${S.plan?.id === id ? '<span class="tag">Current</span>' : ''}</button>`).join('')}</div>`;
function planSheet() {
  planLv = PLANS.find(p => p[0] === S.plan?.id)?.[3] || S.set.lv || (S.plan || S.workouts.length ? 3 : 1);
  const p = plan(), opt = v => `<option value="">Rest</option>${RETIRED.filter(r => r.id === v).map(r => `<option value="${r.id}" selected>${r.n}</option>`).join('')}${[['My routines', S.routines], ...LEVELS.map(([v, n]) => [n, PROGRAMS.filter(r => r.level === v)]), ...SESSIONS.filter(c => c[1] !== PROGRAMS)].filter(g => g[1].length).map(([c, l]) => `<optgroup label="${esc(c)}">${l.map(r => `<option value="${esc(r.id)}" ${r.id === v ? 'selected' : ''}>${esc(r.n)}</option>`).join('')}</optgroup>`).join('')}`;
  const now = S.plan?.id;
  openSheet('Choose your split', `<div id="lvs" class="stack">${splitList()}</div><div class="splits"><button type="button" class="split" data-a="setplan" data-v="go" aria-pressed="${now === 'go'}"><span><b>${GO[1]}</b><small>No set days. Each time you train, pick the type of workout or start a custom one</small></span>${now === 'go' ? '<span class="tag">Current</span>' : ''}</button>
  <button type="button" class="split" data-a="custom" aria-expanded="${now === 'own'}" aria-controls="own" aria-pressed="${now === 'own'}"><span><b>Custom</b><small>Choose each day yourself</small></span>${now === 'own' ? '<span class="tag">Current</span>' : ''}<svg class="turn" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button></div>
  <div id="own" ${now === 'own' ? '' : 'hidden'}><div class="own"><div>${(now === 'own' ? p.days : Array(7).fill('')).map((v, i) => `<label class="oday"><b>Day ${i + 1}</b><select id="pd${i}">${opt(v)}</select></label>`).join('')}</div><button class="pri">Save my split</button></div></div>
  ${now ? '<p class="dim">Changing to a different split starts again at week 1. Your workout logs are kept.</p>' : ''}`);
  sheet.onsub = () => { if ($('#own').hidden) return; const d = p.days.map((_, i) => F('pd' + i)); if (!d.some(Boolean)) return toast('Choose at least one workout'); S.set.lv = planLv; S.plan = { id: 'own', n: 'Custom split', days: d, done: p.id === 'own' ? p.done : {}, edit: p.edit || {} }; at7 = null; closeSheet(); changed(); };
}
const logRow = w => `<button type="button" class="row" data-a="workout" data-v="${esc(w.id)}"><span><b>${esc(w.n)}</b><small>${short(w.d)} · ${minsText(w)}${(k => `${k} set${k === 1 ? '' : 's'}`)(w.x.reduce((t, x) => t + x.s.length, 0))}</small></span><b>${tot(volume(w))} ${totalUnit()}</b></button>`;
let logQ = '', logN = 50; // what is searched for, and how many are listed so far
function logList() {
  const words = logQ.toLowerCase().split(/\s+/).filter(Boolean), l = S.workouts.filter(w => { if (!words.length) return true; const t = `${w.n} ${w.x.map(x => x.n).join(' ')} ${fmt(w.d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`.toLowerCase(); return words.every(v => t.includes(v)); });
  return l.length ? `<div class="list">${l.slice(0, logN).map(logRow).join('')}</div>${l.length > logN ? `<button type="button" class="sec wide" data-a="logmore">Show older workouts</button>` : ''}` : '<p class="dim">No workout matches that.</p>';
}
function logs() {
  logQ = ''; logN = 50; if (!S.workouts.length) return openSheet('Workout logs', '<p class="dim">Finished workouts are listed here.</p>');
  openSheet('Workout logs', `${S.workouts.length > 8 ? '<input id="lq" type="search" placeholder="Search, like squat or December" aria-label="Search your workouts" autocomplete="off">' : ''}<div id="lr" class="stack" style="min-height:60dvh">${logList()}</div>`);
}
const builder = () => openSheet('Workout builder', `<button type="button" class="pri" data-a="routine" data-v="">Build a new routine</button><button type="button" class="sec" data-a="trypaste">Add a shared workout</button>${S.routines.length ? `<div class="list">${S.routines.map(r => swipe(r, `<div class="row"><span><b>${esc(r.n)}</b><small>${esc(r.x.map(x => x[0]).join(', '))}</small></span><button type="button" class="link" data-a="routine" data-v="${esc(r.id)}">Edit</button><button type="button" class="sec" data-a="view" data-v="${esc(r.id)}">Open</button></div>`)).join('')}</div><p class="dim">Swipe left on one to delete it.</p>` : '<p class="dim">Your own workouts will be listed here. You can also use them in a custom split.</p>'}`);
const MARK = ['M156 116h24a20 20 0 0 1 20 20v240a20 20 0 0 1-20 20h-24a20 20 0 0 1-20-20V136a20 20 0 0 1 20-20ZM224 244V116H376A152 128 0 0 1 224 244Z', 'M224 268V396H376A152 128 0 0 0 224 268Z']; // the K, 240 wide and 280 high from 136, 116: bar and top half, then the grey half
const LOGO = KB ? `<svg class="logo" viewBox="108 108 296 296" aria-hidden="true"><path d="${MARK[0]}" fill="#fafafa"/><path d="${MARK[1]}" fill="#8d8d8d"/></svg>`
  : '<svg class="logo" viewBox="0 0 34 34" aria-hidden="true"><circle cx="13" cy="17" r="12" fill="#fafafa"/><circle cx="21" cy="17" r="12" fill="#77777d" stroke="#0a0a0b" stroke-width="2"/><circle cx="21" cy="17" r="3.5" fill="#0a0a0b"/></svg>';
const drawOld = (x, px, py, h, ink, soft) => { // the two plates, for Live until Kilbo is released. The gaps are see-through
  const lg = document.createElement('canvas'), l = lg.getContext('2d'); lg.width = 76; lg.height = 52; const disc = (cx, q, c) => { l.globalCompositeOperation = c ? 'source-over' : 'destination-out'; l.fillStyle = c || '#000'; l.beginPath(); l.arc(cx, 26, q, 0, 7); l.fill(); };
  disc(26, 26, ink); disc(46, 30); disc(46, 26, soft || ink); disc(46, 8); x.drawImage(lg, px, py, h * 76 / 52, h);
};
const drawMark = (x, px, py, h, ink, soft) => { if (!KB) return drawOld(x, px, py, h, ink, soft); x.save(); x.translate(px, py); x.scale(h / 280, h / 280); x.translate(-136, -116); MARK.forEach((d, i) => { if (i && !soft) x.globalAlpha *= .55; x.fillStyle = i && soft || ink; x.fill(new Path2D(d)); }); x.restore(); }; // the K on a picture
const liveTotal = () => tot(volume({ x: S.active.x.map(x => ({ s: x.s.filter(s => S.active.edit || s.ok) })) }));
function cardioBox(x, i, s, j, p, cut) { // minutes, speed, incline and so on, instead of sets, reps and weight
  const ed = S.active.edit, many = x.s.length > 1, box = (k, label, v, ph) => `<label>${label}<input inputmode="decimal" autocomplete="off" data-s="${i}.${j}.${k}" value="${v ?? ''}" placeholder="${ph || '–'}"></label>`;
  return `<div class="cardio ${s.ok ? 'ok' : ''}">${many ? `<div class="bar"><b>Interval ${j + 1}</b>${ed ? cut(j) : ''}</div>` : ''}<div class="g3">${box('r', 'Minutes', s.r, ed ? '' : p?.r || x.r)}${cardioKeys(x.n, x.s).map(k => { const [label, show, , , result] = CF[k]; return box(k, label(x.n), s[k] == null ? '' : show(s[k], x.n), !ed && !result && p?.[k] ? show(p[k], x.n) : ''); }).join('')}</div>
  ${ed ? '' : `<button class="tick" data-a="tick" data-v="${i}.${j}" aria-pressed="${!!s.ok}">${I.tick}${s.ok ? 'Done' : 'Mark as done'}</button>`}</div>`;
}
let area = area0, part = 'lift'; // open subsection of Train and of Progress
const tabs = (act, now, l) => `<div class="seg tabs" role="group" aria-label="Section">${l.map(([v, n]) => `<button data-a="${act}" data-v="${v}" aria-pressed="${v === now}">${n}</button>`).join('')}</div>`;
const trainTabs = () => !shown('fit') && !S.move ? '' : tabs('area', area, [['lift', 'Weightlifting'], ['fit', 'Fitness']]);
function viewTrain() {
  const a = S.active;
  if (area === 'fit') return head('Train', trainTabs()) + `<div class="wrap">${a ? `<button class="sec" data-a="area" data-v="lift">Back to ${esc(a.n)}, still in progress</button>` : ''}${moveCard()}</div>`;
  const begun = a && (a.edit || a.x.some(x => x.s.some(s => s.ok))), lateWarm = begun ? '<button class="sec" data-a="addex" data-v="warm">Add warm-up</button>' : ''; // the button is at the top until the first set is done, then it moves down here
  if (a) return `<header class="top"><div class="bar"><h1>${a.edit ? 'Edit workout' : esc(a.n)}</h1>${a.d ? `<span class="tag">${short(a.d)}</span>` : timing() ? '<b class="num" id="el" style="font-size:26px"></b>' : ''}<button class="ic" data-a="settings" aria-label="Settings">${I.gear}</button></div><p>${a.edit ? '' : `${a.x.reduce((t, x) => t + x.s.filter(s => s.ok).length, 0)} of ${a.x.reduce((t, x) => t + x.s.length, 0)} sets done · `}<b id="live">${liveTotal()}</b> ${totalUnit()} lifted</p>${S.move ? trainTabs() : ''}</header>
  <div class="wrap cols">${begun ? '' : WARMBAR('addex', 'warm')}${a.edit ? `<div class="span edits"><label>Name<input id="en" maxlength="100" value="${esc(a.n)}" autocomplete="off"></label><div class="g2"><label>Date<input type="date" id="ed" max="${key()}" value="${a.d}"></label><label>Time spent, minutes<input id="pmin" inputmode="numeric" placeholder="Optional" value="${a.mins || ''}"></label></div></div>` : ''}${a.x.map((x, i) => {
    const pr = last(x.n), c = countOf(x.n), bare = noBox(x.n), warm = isWarm(x), cut = j => `<button class="ic" data-a="delset" data-v="${i}.${j}" aria-label="Remove ${c === 'm' ? 'interval' : 'set'} ${j + 1}">${I.x}</button>`;
    const m = mate(x), pairAt = m ? a.x[i + 1] === m ? 'pair1' : a.x[i - 1] === m ? 'pair2' : '' : '';
    return `<section class="card ${pairAt}" id="ex${i}"><div class="bar">${FORMS[x.n] ? `<button class="pic" data-a="form" data-v="${esc(x.n)}" aria-label="How to do ${esc(x.n)}">${formSvg(x.n)}</button>` : ''}<div class="exname"><h3>${esc(x.n)}</h3>${m ? `<small>Superset with ${esc(m.n)}</small>` : ''}</div>${warm ? '<span class="tag">Warm-up</span>' : ''}<button class="ic dots" data-a="exmenu" data-v="${i}" aria-label="Form, graph, rest and more for ${esc(x.n)}">${I.dots}</button></div>
    ${c === 'm' ? x.s.map((s, j) => cardioBox(x, i, s, j, pr[j], cut)).join('') : `${tipRow(x, i)}<div class="set head ${bare ? 'bare' : ''}"><span>Set</span>${bare ? '' : `<span>${S.set.unit}</span>`}<span>${COUNT[c][0]}</span><span>${a.edit ? 'Remove' : 'Done'}</span></div>
    ${x.s.map((s, j) => { const p = wasSet(x, j, pr); return `<div class="set ${s.ok ? 'ok' : ''} ${bare ? 'bare' : ''}"><button data-a="settype" data-v="${i}.${j}" aria-label="Set ${j + 1} type: ${KIND[s.t] || 'normal'}. Tap to change">${s.t || j + 1}</button>
    ${bare ? '' : `<input inputmode="decimal" data-s="${i}.${j}.w" aria-label="Weight, set ${j + 1}" value="${s.w == null ? '' : out(s.w)}" placeholder="${a.edit ? 0 : (g => g == null ? loaded(x.n) ? '–' : 0 : out(g))(greyW(x, j, pr))}">`}<input inputmode="numeric" data-s="${i}.${j}.r" aria-label="${COUNT[c][0]}, set ${j + 1}" value="${s.r ?? ''}" placeholder="${a.edit ? '–' : p?.r || x.r || 0}">
    ${a.edit ? cut(j) : `<button class="ic tick" data-a="tick" data-v="${i}.${j}" aria-pressed="${!!s.ok}" aria-label="Set ${j + 1} done">${I.tick}</button>`}</div>`; }).join('')}`}
    ${pr.length ? `<p class="dim">${a.edit ? 'The time before' : 'Last time'}: ${esc(setsText(x.n, pr))}</p>` : ''}
    <div class="btns"><button class="sec" data-a="addset" data-v="${i}">Add ${c === 'm' ? 'interval' : 'set'}</button>${x.s.length > 1 && !a.edit ? `<button class="sec" data-a="rmset" data-v="${i}">Remove last</button>` : ''}</div></section>`;
  }).join('')}
  ${PLUS('addex')}${a.edit ? `<div class="card span">${lateWarm}<button class="pri" data-a="finish">Save changes</button><button class="link" data-a="discard">Cancel editing</button><p class="dim">Tap a set number to mark it W (warm-up), D (drop set) or F (to failure).</p></div>` : `<div class="card span">${lateWarm}${changedPlan(a) ? `<label class="check"><input type="checkbox" id="keep" ${a.keep === false ? '' : 'checked'}><span>Keep these exercises for my next ${esc(planW(a.src).n)} days</span></label>` : ''}<label>Time spent, minutes<input id="pmin" inputmode="numeric" placeholder="Optional" value="${a.mins || ''}"></label>${a.d || !timing() ? '' : `<p class="dim" style="margin-top:-6px">Leave it empty to use the timer${S.set.restIn === false ? ', without rest' : ''}: <span id="elm"></span>&nbsp;min.</p>`}<button class="pri" data-a="finish">${a.d ? `Save to ${short(a.d)}` : 'Finish workout'}</button><button class="link del" data-a="discard">Discard workout</button>
  <p class="dim">Grey numbers are last time's. Tick a set without typing to repeat them. Tap a set number to mark it W (warm-up), D (drop set) or F (to failure).</p></div>`}</div>`;
  const item = (a, i, t, d) => `<button class="row" data-a="${a}">${i}<span><b>${t}</b><small>${d}</small></span>${I.right}</button>`, n = S.workouts.length;
  return `<header class="top"><div class="bar"><button class="plan" data-a="plan" aria-label="${S.plan ? `Split: ${esc(plan().n)}. Change split` : 'Choose split'}">${LOGO}<span>${S.plan ? esc(plan().n) : 'Choose split'} ${I.right.replace('<svg', '<svg class="go"')}<small>${going() ? 'No set days' : S.plan ? 'Weekly split' : 'Tap to pick your week'}</small></span></button><button class="ic" data-a="settings" aria-label="Settings">${I.gear}</button></div>${trainTabs()}</header>
  <div class="wrap">${S.move ? `<button class="sec" data-a="area" data-v="fit">Back to your ${MOVES[S.move.k][0].toLowerCase()}, still timing</button>` : ''}${dateRow()}${heroCard()}${safeTip()}
  <div class="list menu">${item('logs', I.book, 'Workout logs', n ? `${n} finished` : 'Your finished sessions')}${!shown('library') ? '' : item('library', I.body, 'Exercise library', `${Object.values(EXERCISES).flat().length} exercises and ${new Set(Object.values(WARM).flat()).size} warm-ups${myEx().length ? `, plus ${myEx().length} of yours` : ''}`)}${!shown('builder') ? '' : item('builder', I.grid, 'Workout builder', 'Make your own')}${!shown('empty') || going() ? '' : item('empty', I.plus, 'Empty workout', tday ? `For ${short(tday)}, add as you go` : 'Start now, add as you go')}</div></div>`;
}
/* ---------- next weight: compares the last sessions with the planned reps ---------- */
function stepOf(n) { // smallest sensible jump, in the unit on screen
  const g = FORMS[n]?.gear, lb = S.set.unit === 'lb', big = muscle(n) === 'Legs' || /deadlift/i.test(n);
  return g === 'bar' ? big ? lb ? 10 : 5 : lb ? 5 : 2.5 : g === 'db' || g === 'hammer' ? lb ? 5 : 2 : g === 'kb' ? lb ? 10 : 4 : lb ? 5 : 2.5;
}
function nextWeight(x) { // {w: weight in the unit on screen, up, t: headline, d: reason}, or null
  if (S.set.tips === false || S.active.d || !(x.r > 0) || isWarm(x) || noLoad(x.n) || countOf(x.n) !== 'r' || /assisted/i.test(x.n)) return null;
  const h = [], plan = x.s.filter(plain).length;
  for (const w of S.workouts) {
    const s = w.x.filter(y => y.n === x.n).flatMap(y => y.s).filter(s => plain(s) && s.w > 0 && s.r > 0); if (!s.length) continue;
    const top = Math.max(...s.map(s => s.w)); h.push({ d: w.d, top, hit: s.length >= Math.min(2, plan) && s.every(s => s.w < top || s.r >= x.r) }); if (h.length === 3) break;
  }
  if (!h.length) return null;
  const W = out(h[0].top), u = S.set.unit, st = stepOf(x.n), snap = v => r1(Math.round(v / (st / 2)) * (st / 2) * 100 / 100);
  if (h[0].d < shift(key(), -28)) return { w: W, t: `Last time was ${W} ${u}`, d: "It's been over 4 weeks. Start a bit lighter and see how it feels." };
  if (h[0].hit) return { w: Math.max(snap(W + st), r1(W + st / 2)), up: 1, t: 'Try', d: `You got ${x.r} reps or more with ${W} ${u} last time.` };
  if (h.length === 3 && h.every(y => !y.hit && y.top >= h[0].top - .01)) { const w = r1(Math.floor(W * .9 / st) * st); if (w > 0) return { w, up: 1, t: 'Ease back to', d: `Three sessions in a row short of ${x.r} reps. Build back up from here.` }; }
  return { w: W, t: `Stay on ${W} ${u}`, d: `Get ${x.r} reps on every set, then go up.` };
}
function tipRow(x, i) {
  if (x.s.some(s => s.ok && plain(s))) return ''; const t = nextWeight(x); if (!t) return '';
  const open = x.s.filter(s => !s.ok && plain(s)), set = open.length && open.every(s => s.w != null && Math.abs(out(s.w) - t.w) < .06);
  return `<div class="tip"><span><b>${t.up ? `${t.t} ${t.w} ${S.set.unit}${t.t === 'Try' ? ' today' : ''}` : t.t}</b><small>${t.d}</small></span>${t.up && open.length ? set ? '<span class="tag">Filled in</span>' : `<button class="sec" data-a="usew" data-v="${i}">Use it</button>` : ''}</div>`;
}
/* ---------- training calendar and weekly streak ---------- */
const monday = k => shift(k, -((toDate(k).getDay() + 6) % 7)), onBreak = m => S.breaks.some(([a, b]) => m >= a && (!b || m <= b));
let calm = 0; // months back from this one
function streak() { // weeks in a row with at least one workout, run or swim. Paused weeks are skipped, and this week can't break it yet.
  const t = new Set([...S.workouts, ...S.cardio].map(w => monday(w.d))), now = monday(key()), first = [...t].sort()[0]; let n = 0, best = 0;
  if (first) for (let m = first; m <= now; m = shift(m, 7)) { if (t.has(m)) best = Math.max(best, ++n); else if (m !== now && !onBreak(m)) n = 0; }
  return { n, best, now: t.has(now), missed: !!first && first < shift(now, -7) && !t.has(shift(now, -7)) && !onBreak(shift(now, -7)) };
}
const paused = () => S.breaks.some(b => !b[1]);
/* Progress cards start short. The button at the bottom of a card opens the rest of it, until the app is closed. */
const wide = new Set;
const moreBtn = (k, t) => `<button class="more1" data-a="more" data-v="${k}" aria-expanded="${wide.has(k)}">${wide.has(k) ? 'Show less' : t}<svg class="turn" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button>`;
function calCard() {
  const now = new Date(), a = new Date(now.getFullYear(), now.getMonth() - calm, 1), n = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate(), pad = (a.getDay() + 6) % 7, s = streak(), today = key();
  const lift = new Set(S.workouts.map(w => w.d)), move = new Set(S.cardio.map(c => c.d)), ds = [...Array(n)].map((_, i) => shift(key(a), i)), wk = k => `week${k === 1 ? '' : 's'}`, full = wide.has('cal');
  const dot = d => { const i = toDate(d).getDate(), l = lift.has(d), m = move.has(d), c = `${l ? 'lift' : m ? 'move' : ''} ${l && m ? 'both' : ''} ${d === today ? 'now' : ''} ${d > today ? 'soon' : ''}`; return l || m ? `<button class="${c}" data-a="calday" data-v="${d}" aria-label="${fmt(d)}: ${l ? 'workout' : ''}${l && m ? ' and ' : ''}${m ? 'run or swim' : ''}">${i}</button>` : `<span class="${c}">${i}</span>`; };
  return `<section class="card span" id="c-cal"><h2>Training calendar</h2><div class="nums strk"><div><b class="num">${s.n}</b><span>${wk(s.n)} in a row</span></div><div><b class="num">${s.best}</b><span>best streak</span></div><div><b class="num">${ds.filter(d => lift.has(d) || move.has(d)).length}</b><span>days this month</span></div></div>
  ${full ? `<div class="bar"><button class="ic" data-a="calm" data-v="1" aria-label="Month before">${I.left}</button><h3>${a.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h3><button class="ic" data-a="calm" data-v="-1" ${calm ? '' : 'disabled'} aria-label="Month after">${I.right}</button></div>` : ''}
  <div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<span class="dim">${d}</span>`).join('')}${full ? '<span></span>'.repeat(pad) + ds.map(dot).join('') : [...Array(7)].map((_, i) => dot(shift(monday(today), i))).join('')}</div>
  ${full ? '<p class="dim calkey"><i class="lift"></i>Workout<i class="move"></i>Run or swim</p>' : ''}
  ${paused() ? `<p class="dim">Your streak is paused, so missed weeks don't count against you.</p><button class="sec" data-a="unpause">Resume my streak</button>` : `<p class="dim">${!s.n ? 'Train once this week to start a streak.' : s.now ? "This week is done. One workout, run or swim a week keeps it going." : 'Train once before Sunday night to keep it going.'}</p>${s.best && full ? `<button class="link" style="justify-self:start" data-a="pause">Sick or away? Pause it</button>` : ''}`}${moreBtn('cal', 'Full calendar')}</section>`;
}
function pauseSheet() {
  const s = streak(), m = monday(key());
  openSheet('Pause your streak', `<p>Missed weeks won't break it. Weeks you do train still count.</p><button type="button" class="pri" data-a="pausego" data-v="${m}">Pause from this week</button>${s.missed ? `<button type="button" class="sec" data-a="pausego" data-v="${shift(m, -7)}">Include last week too</button>` : ''}<p class="dim">Tap Resume when you're back.</p>`);
}
function calDay(d) {
  const w = S.workouts.filter(w => w.d === d), c = S.cardio.filter(c => c.d === d);
  openSheet(fmt(d, { weekday: 'long', month: 'long', day: 'numeric' }), `<div class="list">${w.map(logRow).join('')}${c.map(moveRow).join('')}</div>`);
}
/* ---------- keep the screen on during a workout ---------- */
let lock = null, locking = false;
async function awake() {
  const a = S.active, want = a && !a.d && S.set.awake !== false && !document.hidden && Date.now() - a.at < 144e5; // a forgotten workout lets go after 4 hours
  if (!want) { const l = lock; lock = null; l?.release().catch(() => {}); return; }
  if (lock || locking || !navigator.wakeLock) return; locking = true;
  try { const l = await navigator.wakeLock.request('screen'); lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; }); } catch {} // low power mode can refuse
  locking = false; if (lock && !S.active) awake();
}
/* ---------- weekly calorie check-in: what you ate against how your weight moved ---------- */
const FAT = 7700, GOALS = [[.82, 'Lose fat'], [1, 'Maintain'], [1.1, 'Build muscle']]; // kcal in a kg of body weight, roughly
const goalOf = () => S.set.body?.g ?? S.set.goal;
function checkin() {
  const from = shift(key(), -21), kg = Object.keys(S.days).filter(d => d >= from && d <= key() && S.days[d].kg).sort(), ate = d => total(d).k;
  const eaten = [...Array(21)].map((_, i) => shift(key(), i - 21)).filter(d => ate(d) >= 800); // part-logged days would pull the average down
  const r = { kg: kg.length, food: eaten.length }; if (kg.length < 4 || eaten.length < 12) return r;
  const a = kg[0], b = kg.at(-1), n = d => Math.round((toDate(d) - toDate(a)) / 864e5), span = n(b), days = eaten.filter(d => d >= a && d < b);
  if (span < 12 || days.length < span * .7) return r;
  const x = kg.map(n), y = kg.map(d => S.days[d].kg), mx = x.reduce((p, c) => p + c) / x.length, my = y.reduce((p, c) => p + c) / y.length;
  const slope = x.reduce((t, v, i) => t + (v - mx) * (y[i] - my), 0) / x.reduce((t, v) => t + (v - mx) ** 2, 0);
  const avg = days.reduce((t, d) => t + ate(d), 0) / days.length, burn = avg - slope * FAT; Object.assign(r, { avg, week: slope * 7, burn }); if (burn < 1000 || burn > 6000) return { ...r, odd: 1 };
  let g = goalOf(); if (!g) return { ...r, ask: 1 };
  const o = S.set.body, low = g < 1 && o?.h && my / (o.h / 100) ** 2 < 18.5; if (low) g = 1;
  const floor = o?.s === 'f' ? 1200 : 1500, now = S.set.kcal, raw = Math.max(floor, burn * g);
  const next = Math.round(Math.max(floor, Math.min(now + 200, Math.max(now - 200, raw))) / 10) * 10; return { ...r, ready: 1, low, floor: next === floor, next: Math.abs(next - now) < 50 ? now : next };
}
const checkDue = () => !S.check || S.check.d <= shift(key(), -7);
function checkCard(always) { // on Food only when it is due and has an answer. On Progress it also shows how far along you are.
  if (!shown('check') || !shown('kg')) return '';
  const c = checkin(), h = '<h2>Weekly calorie check-in</h2>', now = S.set.kcal; if (!always && (!checkDue() || !(c.ready || c.ask))) return '';
  if (!c.avg) return `<section class="card">${h}<p class="dim">Log your food and weigh yourself, and after two to three weeks this tells you if your calorie target is working.</p><div class="g2"><div><b class="num">${Math.min(12, c.food)} of 12</b><br><span class="dim">days of food</span></div><div><b class="num">${Math.min(4, c.kg)} of 4</b><br><span class="dim">weigh-ins</span></div></div>${c.food >= 12 && c.kg >= 4 ? '<p class="dim">Nearly there. Keep logging for a few more days.</p>' : ''}</section>`;
  if (c.odd) return `<section class="card">${h}<p class="dim">Your food and weight don't add up yet. Some meals may be missing, or a weigh-in may be wrong. Keep logging and it will sort itself out.</p></section>`;
  const wk = out(Math.abs(c.week)), said = `You ate about <b>${r0(Math.round(c.avg / 10) * 10)} kcal</b> a day and your weight ${Math.abs(c.week) < .1 ? '<b>stayed about the same</b>' : `went ${c.week < 0 ? 'down' : 'up'} about <b>${wk} ${S.set.unit} a week</b>`}.`;
  if (c.ask) return `<section class="card">${h}<p>${said}</p><p>What are you aiming for?</p><div class="seg">${GOALS.map(([v, n]) => `<button data-a="goal" data-v="${v}">${n}</button>`).join('')}</div></section>`;
  const aim = c.low ? 'Your weight is already low for your height, so this aims to hold it steady.' : `Your goal: ${GOALS.find(x => x[0] === goalOf())?.[1].toLowerCase() || 'your own'}.`;
  const same = c.next === now, due = checkDue();
  return `<section class="card">${h}<p>${said}</p><p class="dim">${aim} ${same ? 'Your target is on track.' : `${c.next < now ? 'Eating a little less' : 'Eating a little more'} should fit better.`}${c.floor ? ' This is the lowest this app will suggest.' : ''}</p>
  ${!due ? `<p class="dim">Next check-in on ${fmt(shift(S.check.d, 7))}.</p>` : same ? `<button class="pri" data-a="checkin" data-v="keep">Keep ${r0(now)} kcal</button>` : `<div class="g2"><button class="sec" data-a="checkin" data-v="keep">Keep ${r0(now)}</button><button class="pri" data-a="checkin" data-v="${c.next}">Change to ${r0(c.next)}</button></div>`}
  <p class="dim">An estimate for adults. If you're pregnant, have a medical condition or a history of eating problems, ask a doctor or dietitian instead.</p></section>`;
}
function examples() { // only in Test: something to look at before there are weeks of real logs
  const kg = Object.keys(S.days).sort().reverse().map(d => S.days[d].kg).find(Boolean) || 80;
  for (let i = 21; i >= 0; i--) { const d = editDay(shift(key(), -i)); if (i % 3 === 0) d.kg = r1(kg + i * .02 + (i % 2 ? .2 : -.1)); else delete d.kg; if (i) d.e = [{ id: uid(), n: 'Example food', d: 'Example', k: 2150 + i * 37 % 200, p: 140, c: 230, f: 70, h: 12, m: 1 }]; }
  S.check = null; const days = going() ? PLANS[0][2] : plan().days, id = days[going() ? 0 : nextDay()[1]], r = id && planW(id);
  if (r) for (const ago of [21, 14, 7]) { const at = Date.now() - ago * 864e5; S.workouts.push({ id: uid(), n: 'Example ' + r.n, d: key(new Date(at)), at, end: at + 27e5, x: r.x.filter(x => !x[3] && countOf(x[0]) === 'r').map(([n, s, k], j) => ({ n, s: [...Array(+s)].map((_, q) => ({ w: into((S.set.unit === 'lb' ? 90 : 40) - (j % 3 === 1 && ago > 7 ? stepOf(n) : 0)), r: j % 3 && q ? k - 2 : +k })) })) }); }
  const used = new Set(r ? r.x.map(x => x[0]) : []), rest = [...new Set(days)].filter(d => d && d !== id).map(planW).filter(Boolean); // other days, so the freshness map has something to show
  if (rest.length) [1, 2, 34, 41, 48].forEach((ago, q) => { const o = rest[q % rest.length], at = Date.now() - ago * 864e5, x = o.x.filter(x => !x[3] && !used.has(x[0]) && countOf(x[0]) === 'r'); if (x.length) S.workouts.push({ id: uid(), n: 'Example ' + o.n, d: key(new Date(at)), at, end: at + 27e5, x: x.map(([n, s, k]) => ({ n, s: [...Array(+s)].map(() => ({ w: into((S.set.unit === 'lb' ? 80 : 35) + (ago < 9 ? 5 : 0)), r: +k })) })) }); });
  S.workouts.sort((a, b) => b.at - a.at); changed();
}
function line(pts, unit, f = x => x) {
  if (pts.length < 2) return `<p class="dim">${pts.length ? `${f(pts[0][1])} ${unit} so far. One more entry draws the line.` : 'Nothing logged yet.'}</p>`;
  const W = 360, H = 170, v = pts.map(p => p[1]), t = pts.map(p => +toDate(p[0])), lo = Math.min(...v), hi = Math.max(...v), sp = hi - lo || 1, ts = t.at(-1) - t[0] || 1;
  const xy = pts.map((p, i) => [12 + (t[i] - t[0]) / ts * (W - 24), 28 + (hi - p[1]) / sp * (H - 66)]);
  return `<p><b class="num" style="font-size:32px">${f(v.at(-1))} ${unit}</b> <span class="dim">${v.at(-1) > v[0] ? '+' : v.at(-1) < v[0] ? '−' : ''}${f(r1(Math.abs(v.at(-1) - v[0])))} since ${short(pts[0][0])}</span></p>
  <svg class="line" viewBox="0 0 ${W} ${H}" role="img" aria-label="From ${f(v[0])} to ${f(v.at(-1))} ${unit}"><path d="M12 28H348M12 ${H - 38}H348" stroke="var(--line)"/><text x="12" y="20">${f(hi)}</text><text x="12" y="${H - 22}">${lo === hi ? '' : f(lo)}</text>
  <polyline points="${xy.map(p => p.map(r1)).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>${xy.length < 40 ? xy.map(p => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="4" fill="var(--ink)"/>`).join('') : ''}
  <text x="12" y="${H - 4}">${short(pts[0][0])}</text><text x="348" y="${H - 4}" text-anchor="end">${short(pts.at(-1)[0])}</text></svg>`;
}
/* ---------- running and swimming. Distance is stored in metres, time in seconds ---------- */
const MOVES = { run: ['Run', 'Running', ['Easy', 'Long', 'Tempo', 'Intervals', 'Race', 'Treadmill']], swim: ['Swim', 'Swimming', ['Freestyle', 'Breaststroke', 'Backstroke', 'Butterfly', 'Mixed', 'Open water']] };
let sport = 'run';
const per = k => k === 'swim' ? 100 : S.set.miles ? 1609.344 : 1000; // metres in one pace unit
const paceUnit = k => k === 'swim' ? '/100 m' : S.set.miles ? '/mi' : '/km';
const pace = c => c.m > 0 && c.s > 0 ? c.s / c.m * per(c.k) : 0;
const long = s => { s = Math.round(s); return s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : clock(s); };
const far = (m, k) => k === 'swim' ? `${r0(m)} m` : `${+(m / per('run')).toFixed(2)} ${S.set.miles ? 'mi' : 'km'}`;
const moveRow = c => `<button class="row" data-a="cardio" data-v="${esc(c.id)}"><span><b>${MOVES[c.k][0]}: ${far(c.m, c.k)}</b><small>${short(c.d)} · ${esc(c.type)} · ${long(c.s)}${pace(c) ? ` · ${clock(Math.round(pace(c)))} ${paceUnit(c.k)}` : ''}</small></span></button>`;
const moveTime = () => S.move ? (S.move.held + (S.move.at ? Date.now() - S.move.at : 0)) / 1000 : 0;
function moveCard() {
  const m = S.move;
  return `<section class="card span"><h2>Running and swimming</h2>${m ? `<div class="bar"><b>${MOVES[m.k][0]}${m.at ? '' : ', paused'}</b><b class="num" id="mt" style="font-size:44px">${long(moveTime())}</b></div><div class="btns"><button class="sec" data-a="movehold">${m.at ? 'Pause' : 'Resume'}</button><button class="pri" data-a="movedone">Finish</button></div><button class="link del" data-a="movedrop">Discard</button>`
    : `<div class="g2"><button class="pri" data-a="movego" data-v="run">Start a run</button><button class="pri" data-a="movego" data-v="swim">Start a swim</button><button class="sec" data-a="movelog" data-v="run">Log a past run</button><button class="sec" data-a="movelog" data-v="swim">Log a past swim</button></div>`}
  ${S.cardio.length ? `<div class="list">${S.cardio.slice(0, 20).map(moveRow).join('')}</div>` : ''}</section>`;
}
function moveSheet(k, c = {}, timed) {
  const lastOne = S.cardio.find(x => x.k === k) || {}, t = Math.round(c.s || 0), pool = c.pool ?? (c.id ? 0 : lastOne.pool ?? 25);
  openSheet(`${c.id ? 'Edit' : 'Log a'} ${MOVES[k][0].toLowerCase()}`, `${k === 'run' ? field('cd', `Distance, ${S.set.miles ? 'miles' : 'km'}`, c.m ? +(c.m / per('run')).toFixed(2) : '')
    : `<label>Measure by<select id="cp"><option value="25">Laps of a 25 m pool</option><option value="50" ${pool === 50 ? 'selected' : ''}>Laps of a 50 m pool</option><option value="0" ${pool ? '' : 'selected'}>Metres</option></select></label>${field('cd', '<span id="cl">Laps</span>', c.m ? r1(c.m / (pool || 1)) : '')}`}
  <div class="g3">${field('ch', 'Hours', t ? Math.floor(t / 3600) : '', 'inputmode="numeric" placeholder="0"')}${field('cm', 'Minutes', t ? Math.floor(t % 3600 / 60) : '', 'inputmode="numeric" placeholder="0"')}${field('cs', 'Seconds', t ? t % 60 : '', 'inputmode="numeric" placeholder="0"')}</div>
  <div class="tot" style="grid-template-columns:1fr 1fr"><div><b class="num" id="cdist"></b><br><span>distance</span></div><div><b class="num" id="cpace"></b><br><span>pace ${paceUnit(k)}</span></div></div>
  <div class="g2"><label>${k === 'run' ? 'Type' : 'Stroke'}<select id="ct">${MOVES[k][2].map(x => `<option ${x === (c.type || lastOne.type) ? 'selected' : ''}>${x}</option>`).join('')}</select></label>${field('cday', 'Date', c.d || key(), `type="date" max="${key()}"`)}</div>
  ${field('cn', 'Notes (optional)', c.note, 'maxlength="300"')}<button class="pri">Save</button>${c.id ? `<button type="button" class="link del" data-a="movedel" data-v="${esc(c.id)}">Delete</button>` : ''}`);
  const read = () => { const p = k === 'swim' ? num(F('cp')) : 0; return { k, m: num(F('cd')) * (k === 'run' ? per('run') : p || 1), s: num(F('ch')) * 3600 + num(F('cm')) * 60 + num(F('cs')), ...(k === 'swim' ? { pool: p } : {}) }; };
  const show = () => { const x = read(); $('#cdist').textContent = far(x.m, k); $('#cpace').textContent = pace(x) ? clock(Math.round(pace(x))) : '–'; if ($('#cl')) $('#cl').textContent = x.pool ? 'Laps (one length each)' : 'Metres'; };
  show(); for (const id of ['cd', 'ch', 'cm', 'cs']) $('#' + id).oninput = show;
  if (k === 'swim') { let was = pool; $('#cp').onchange = () => { const m = num(F('cd')) * (was || 1); was = num(F('cp')); if (m) $('#cd').value = r1(m / (was || 1)); show(); }; }
  sheet.onsub = () => {
    const x = read(); if (!x.m) return toast('Enter the distance first'); if (!x.s) return toast('Enter the time first'); if (x.m > 5e5 || x.s > 172800) return toast('Check the distance and time');
    const d = /^\d{4}-\d\d-\d\d$/.test(F('cday')) && F('cday') <= key() ? F('cday') : key();
    const n = { id: c.id || uid(), ...x, d, at: c.id && c.d === d ? c.at : d === key() ? Date.now() : +toDate(d) + 432e5, type: F('ct'), note: F('cn').trim() };
    S.cardio = [n, ...S.cardio.filter(o => o.id !== n.id)].sort((a, b) => b.at - a.at); if (timed) S.move = null; sport = k; closeSheet(); changed(); toast(`${MOVES[k][0]} saved: ${far(n.m, k)}`);
  };
}
function cardioStats() {
  const l = S.cardio.filter(c => c.k === sport), name = MOVES[sport][1], sum = (a, f) => a.reduce((t, c) => t + c[f], 0);
  const now = toDate(key()), mon = shift(key(), -((now.getDay() + 6) % 7)), weeks = [...Array(8)].map((_, i) => { const a = shift(mon, (i - 7) * 7), b = shift(a, 7); return [a, sum(l.filter(c => c.d >= a && c.d < b), 'm')]; }), top = Math.max(1, ...weeks.map(w => w[1])), wk = l.filter(c => c.d >= mon);
  const pts = [...l].reverse().filter(pace).slice(-40).map(c => [c.d, Math.round(pace(c))]), longest = l.reduce((a, c) => !a || c.m > a.m ? c : a, null), quick = l.filter(pace).reduce((a, c) => !a || pace(c) < pace(a) ? c : a, null), u = m => sport === 'swim' ? r0(m) : r1(m / per('run'));
  return `<section class="card span"><h2>Running and swimming</h2><div class="seg" role="group" aria-label="Activity">${['run', 'swim'].map(k => `<button data-a="sport" data-v="${k}" aria-pressed="${k === sport}">${MOVES[k][1]}</button>`).join('')}</div>
  ${l.length ? `<div class="tot" style="grid-template-columns:repeat(3,1fr)"><div><b class="num">${far(sum(wk, 'm'), sport)}</b><br><span>this week</span></div><div><b class="num">${long(sum(wk, 's'))}</b><br><span>time this week</span></div><div><b class="num">${far(sum(l, 'm'), sport)}</b><br><span>all time</span></div></div>
  <div class="bar"><h3>Distance each week, ${sport === 'swim' ? 'm' : S.set.miles ? 'mi' : 'km'}</h3>${sport === 'run' ? `<button class="link" data-a="miles" data-v="${S.set.miles ? '' : '1'}">Show ${S.set.miles ? 'kilometres' : 'miles'}</button>` : ''}</div><div class="week" style="grid-template-columns:repeat(8,1fr);gap:6px">${weeks.map(([a, m]) => `<div><span>${m ? u(m) : ''}</span><i style="height:${m / top * 70}%"></i><span class="dim">${fmt(a, { day: 'numeric', month: 'numeric' })}</span></div>`).join('')}</div>
  <h3>Pace</h3><p class="dim">Lower is faster.</p><div>${line(pts, paceUnit(sport), clock)}</div>
  <p>Longest: <b>${far(longest.m, sport)}</b> on ${short(longest.d)}.${quick ? ` Fastest pace: <b>${clock(Math.round(pace(quick)))} ${paceUnit(sport)}</b> on ${short(quick.d)}.` : ''}</p>` : `<p class="dim">Your ${name.toLowerCase()} totals and pace graph start with the first one you log in Train.</p>`}</section>`;
}
let range = 'all';
function lifted() {
  const now = new Date(), from = { week: shift(key(), -6), month: key(new Date(now.getFullYear(), now.getMonth(), 1)), year: `${now.getFullYear()}-01-01`, all: '' }[range];
  const l = S.workouts.filter(w => w.d >= from), sum = l.reduce((t, w) => t + volume(w), 0), top = l.reduce((a, w) => !a || volume(w) > volume(a) ? w : a, null), max = top ? volume(top) : 0, u = totalUnit();
  return `<section class="card span" id="c-lifted"><h2>Total weight lifted</h2><div class="seg" role="group" aria-label="Time range">${[['week', '7 days'], ['month', 'Month'], ['year', 'Year'], ['all', 'All time']].map(([k, n]) => `<button data-a="range" data-v="${k}" aria-pressed="${k === range}">${n}</button>`).join('')}</div>
  <p><b class="num" id="sum" style="font-size:52px">${tot(sum)}</b> ${u}</p>
  ${l.length ? `<p class="dim">${l.length} session${l.length === 1 ? '' : 's'}, average ${tot(sum / l.length)} ${u}. Biggest: ${esc(top.n)}, ${tot(max)} ${u} on ${short(top.d)}.</p>${!wide.has('lifted') ? '' : `
  <div class="list">${l.slice(0, 10).map(w => `<button class="row vol" data-a="workout" data-v="${esc(w.id)}"><span>${esc(w.n)}<small> ${short(w.d)}</small><i style="width:${max ? volume(w) / max * 100 : 0}%"></i></span><b>${tot(volume(w))}</b></button>`).join('')}</div>${l.length > 10 ? `<p class="dim">Showing the latest 10. The total counts all ${l.length}.</p>` : ''}
  <p class="dim">Weight × reps for every working set. Warm-ups and bodyweight sets aren't counted. For dumbbells, log both together if you want both counted.</p>`}${moreBtn('lifted', 'Each workout')}` : '<p class="dim">No finished sessions in this range yet.</p>'}</section>`;
}
/* one point per day for an exercise, oldest first */
const METRICS = { top: ['Heaviest', x => out(Math.max(...x.map(s => s.w)))], one: ['Est. max', x => out(Math.max(...x.map(e1)))], vol: ['Total', x => Math.round(out(x.reduce((t, s) => t + s.w * s.r, 0)))], reps: ['Best reps', x => Math.max(...x.map(s => s.r))] };
const ABOUT = { one: 'The most you could probably lift once, worked out from your sets.', vol: 'Weight × reps, added up for the whole session.' };
function liftHistory(name) {
  const m = new Map;
  for (const w of [...S.workouts].reverse()) for (const x of w.x) if (x.n === name) { const l = x.s.filter(s => s.t !== 'W'); if (l.length) m.set(w.d, [...(m.get(w.d) || []), ...l]); }
  return [...m];
}
const points = (name, k) => liftHistory(name).map(([d, x]) => [d, METRICS[k][1](x)]);
const mainMetric = name => liftHistory(name).some(([, x]) => x.some(s => s.w > 0)) ? 'top' : 'reps';
const change = (a, b, u) => b == null ? 'First session' : a > b ? `▲ Up ${r1(a - b)} ${u}` : a < b ? `▼ Down ${r1(b - a)} ${u}` : 'Same as last time';
function spark(v) {
  if (v.length < 2) return ''; const l = v.slice(-12), lo = Math.min(...l), sp = Math.max(...l) - lo || 1, xy = l.map((y, i) => [4 + i / (l.length - 1) * 72, Math.max(...l) === lo ? 16 : 28 - (y - lo) / sp * 24].map(r1));
  return `<svg class="spark" viewBox="0 0 80 32" aria-hidden="true"><polyline points="${xy.map(p => p.join(' ')).join(' ')}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${xy.at(-1)[0]}" cy="${xy.at(-1)[1]}" r="3.5" fill="currentColor"/></svg>`;
}
function exerciseGraphs() {
  const names = [...new Set(S.workouts.flatMap(w => w.x.map(x => x.n)))].filter(n => liftHistory(n).length), few = wide.has('graphs') ? names : names.slice(0, 5); // latest workout first
  return `<section class="card span" id="c-graphs"><h2>Exercise progress</h2>${names.length ? `<p class="dim">Latest session against the one before. Tap an exercise for its graphs.</p><div class="list two">${few.map(n => { const k = mainMetric(n), v = points(n, k).map(p => p[1]), u = k === 'top' ? S.set.unit : COUNT[countOf(n)][1]; return `<button class="row" data-a="graph" data-v="${esc(n)}"><span><b>${esc(n)}</b><small>${change(v.at(-1), v.at(-2), u)}</small></span>${spark(v)}<b>${v.at(-1)} ${u}</b></button>`; }).join('')}</div>${names.length > 5 ? moreBtn('graphs', `See all ${names.length}`) : ''}` : '<p class="dim">Finish a workout and each exercise gets its own graph here.</p>'}</section>`;
}
function graph(name, k = mainMetric(name)) {
  const h = liftHistory(name), p = points(name, k), c = COUNT[countOf(name)], u = k === 'reps' ? c[1] : S.set.unit, show = Object.entries(METRICS).filter(([m]) => m === 'reps' || countOf(name) !== 'm');
  openSheet(name, h.length ? `<div class="seg" role="group" aria-label="What to show">${show.map(([m, [n]]) => `<button type="button" data-a="metric" data-v="${m}" aria-pressed="${m === k}">${m === 'reps' && u !== 'reps' && c[1] !== 'reps' ? 'Longest' : n}</button>`).join('')}</div>${ABOUT[k] ? `<p class="dim">${ABOUT[k]}</p>` : ''}
  <div>${line(p, u)}</div>${p.length > 1 ? `<p><b>${change(p.at(-1)[1], p.at(-2)[1], u)}</b> <span class="dim">since the session before. Best: ${Math.max(...p.map(x => x[1])).toLocaleString()} ${u}</span></p>` : ''}
  <h3>Sessions</h3><div class="list">${h.slice(-30).reverse().map(([d, x]) => `<div class="row"><span><b>${short(d)}</b><small>${setsText(name, x)}</small></span></div>`).join('')}</div>` : '<p>No finished sessions with this exercise yet. Its graph starts after your first one.</p>');
  sheet.graph = name;
}
/* ---------- muscle freshness: a rough guide from recent sets, not a measurement ---------- */
const FRESH = [['Chest', 'uchest mchest lchest'], ['Upper back', 'utrap mtrap ltrap rhom'], ['Lats', 'ulat llat'], ['Lower back', 'lback'], ['Shoulders', 'fdelt sdelt rdelt'], ['Biceps', 'bilong bishort brach'], ['Triceps', 'trilong trilat trimed'], ['Forearms', 'flex ext brad'], ['Abs', 'uabs labs obl hipf'],
  ['Quads', 'rf vl vm'], ['Hamstrings', 'hamout hamin'], ['Glutes', 'uglute lglute abd'], ['Calves', 'gastroc soleus'], ['Inner thighs', 'add'], ['Shins', 'shin']].map(([n, k]) => [n, k.split(' ')]);
const MOVED = { run: ['Quads', 'Hamstrings', 'Glutes', 'Calves'], swim: ['Lats', 'Shoulders'] }, HARD = 6, REST_H = 72; // 6 hard sets tire a muscle fully, and it takes 3 days to come back
function freshness(now = Date.now()) { // muscle -> 0 (just trained hard) to 1 (fresh)
  const left = Object.fromEntries(FRESH.map(([n]) => [n, 0]));
  const add = (n, sets, t) => { const h = (now - t) / 36e5; if (h < REST_H) left[n] += Math.min(1, sets / HARD) * Math.min(1, 1 - h / REST_H); };
  for (const w of S.workouts) {
    const end = Math.max(w.at, w.end || 0); if (now - end > REST_H * 36e5) continue; const sets = {};
    for (const x of w.x) {
      const f = FORMS[x.n]?.w; if (!f || noLoad(x.n)) continue; const n = x.s.filter(s => s.t !== 'W').reduce((t, s) => t + (countOf(x.n) === 'm' ? s.r / 10 : 1), 0);
      for (const [g, k] of FRESH) sets[g] = (sets[g] || 0) + n * (k.some(m => f[0].includes(m)) ? 1 : k.some(m => f[1].includes(m)) ? .5 : 0); // helping counts half
    }
    for (const g in sets) if (sets[g]) add(g, sets[g], end);
  }
  for (const c of S.cardio) for (const g of MOVED[c.k]) add(g, c.s / 600, c.at);
  return Object.fromEntries(Object.entries(left).map(([n, v]) => [n, Math.max(0, 1 - v)]));
}
const freshTone = v => v < .5 ? 'tired' : v < .85 ? 'nearly' : 'fresh';
function freshCard() {
  const h = '<h2>Muscle freshness</h2>'; if (!S.workouts.length && !S.cardio.length) return `<section class="card span">${h}<p class="dim">Finish a workout and this shows which muscles need rest and which are ready.</p></section>`;
  const f = freshness(), w = [[], []]; w.of = m => { const g = FRESH.find(x => x[1].includes(m)); return g ? freshTone(f[g[0]]) : 'mus'; };
  const l = Object.entries(f).filter(([n, v]) => v < .85).sort((a, b) => a[1] - b[1]), ok = FRESH.map(x => x[0]).filter(n => f[n] >= .85 && !['Inner thighs', 'Shins'].includes(n));
  const full = wide.has('fresh');
  return `<section class="card span" id="c-fresh">${h}<div class="maps">${[0, 1].map(b => `<figure><svg viewBox="-46 0 92 200" aria-hidden="true">${bodyMap(w, b)}</svg><figcaption>${b ? 'Back' : 'Front'}</figcaption></figure>`).join('')}</div>
  <p class="dim frkey"><i class="tired"></i>Needs rest<i class="nearly"></i>Nearly ready<i class="fresh"></i>Ready</p>
  ${!full ? '' : l.map(([n, v]) => `<div class="mus frow"><span>${n}</span><div><i class="${freshTone(v)}" style="width:${Math.max(3, v * 100)}%"></i></div><b>${Math.round(v * 100)}%</b></div>`).join('')}
  ${ok.length ? `<p><b>Ready to train:</b> ${l.length ? ok.join(', ').replace(/, (\w)/g, (_, c) => ', ' + c.toLowerCase()) : 'everything'}</p>` : ''}
  ${full || !l.length ? "<p class=\"dim\">A rough guess from your sets, runs and swims over the last 3 days. If something is still sore, trust your body.</p>" : ''}${l.length ? moreBtn('fresh', 'Each muscle') : ''}</section>`;
}
/* ---------- monthly and yearly recap ---------- */
let recBy = 'm', recAgo = 0; // m or y, and how many back from this one
const sumBy = (l, f) => l.reduce((t, x) => t + f(x), 0), plural = (n, t) => `${r0(n)} ${t}${n === 1 ? '' : 's'}`;
function recap(by = recBy, ago = recAgo) {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), year = by === 'y', a = year ? new Date(y - ago, 0, 1) : new Date(y, m - ago, 1), b = year ? new Date(y - ago + 1, 0, 1) : new Date(y, m - ago + 1, 1);
  const from = key(a), to = key(b), within = (f, t) => x => x.d >= f && x.d < t, l = S.workouts.filter(within(from, to)), c = S.cardio.filter(within(from, to));
  const was = records(S.workouts.filter(w => w.d < from)), prs = [...records(l)].filter(([n, r]) => { const o = was.get(n); return o && muscle(n) !== 'Warm-up' && (r.w > o.w || (r.w === o.w && r.r > o.r)); }).sort((p, q) => q[1].w - p[1].w);
  const times = {}; for (const w of l) for (const n of new Set(w.x.filter(x => !isWarm(x)).map(x => x.n))) times[n] = (times[n] || 0) + 1;
  const parts = []; // weeks of the month, or months of the year
  if (year) for (let i = 0; i < 12; i++) parts.push([new Date(2000, i, 1).toLocaleDateString(undefined, { month: 'narrow' }), key(new Date(y - ago, i, 1)), key(new Date(y - ago, i + 1, 1))]);
  else for (let d = from; d < to; d = shift(monday(d), 7)) { const e = shift(monday(d), 7) < to ? shift(monday(d), 7) : to; const p = toDate(d).getDate(), q = toDate(shift(e, -1)).getDate(); parts.push([p === q ? `${p}` : `${p}–${q}`, d, e]); }
  const kg = sumBy(l, volume), bars = parts.map(([n, f, t]) => { const p = within(f, t); return [n, kg ? sumBy(l.filter(p), volume) : l.filter(p).length + c.filter(p).length]; });
  const pf = key(year ? new Date(y - ago - 1, 0, 1) : new Date(y, m - ago - 1, 1)), before = S.workouts.filter(within(pf, from)), bkg = sumBy(before, volume);
  return { year, ago, title: year ? String(y - ago) : a.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }), l, c, kg, prs, bars, days: new Set([...l, ...c].map(x => x.d)).size,
    run: sumBy(c.filter(x => x.k === 'run'), x => x.m), swim: sumBy(c.filter(x => x.k === 'swim'), x => x.m), fav: Object.entries(times).sort((p, q) => q[1] - p[1])[0], big: l.reduce((p, w) => volume(w) > (p ? volume(p) : 0) ? w : p, null),
    more: ago && kg && bkg ? Math.round((kg / bkg - 1) * 100) : null, older: [...S.workouts, ...S.cardio].some(x => x.d < from) };
}
const recFacts = r => [
  ...(r.prs.length ? [[r.prs.length === 1 ? '1 new PR' : `${r.prs.length} new PRs`, r.prs.slice(0, 3).map(([n, b]) => `${n} ${prBig(n, b)}`).join(', ')]] : []),
  ...(r.fav ? [['Most trained', `${r.fav[0]}, ${plural(r.fav[1], 'workout')}`]] : []), ...(r.big ? [['Biggest workout', `${r.big.n}, ${tot(volume(r.big))} ${totalUnit()} on ${short(r.big.d)}`]] : []),
  ...(r.run ? [['Running', `${far(r.run, 'run')} over ${plural(r.c.filter(x => x.k === 'run').length, 'run')}`]] : []), ...(r.swim ? [['Swimming', `${far(r.swim, 'swim')} over ${plural(r.c.filter(x => x.k === 'swim').length, 'swim')}`]] : [])];
const recNums = r => [[r0(r.l.length), r.l.length === 1 ? 'workout' : 'workouts'], [r0(r.days), r.days === 1 ? 'day trained' : 'days trained'], [tot(r.kg), `${totalUnit()} lifted`]];
const recBarName = r => `${r.kg ? `Weight lifted, ${totalUnit()}` : 'Sessions'}, each ${r.year ? 'month' : 'week'}`;
function recapCard() {
  const r = recap(), max = Math.max(1, ...r.bars.map(b => b[1])), any = r.l.length || r.c.length, small = v => !v ? '' : !r.kg ? v : S.set.tonnes ? r1(v / 1000) : out(v) >= 1e4 ? Math.round(out(v) / 1000) + 'k' : out(v) >= 1000 ? r1(out(v) / 1000) + 'k' : r0(out(v));
  return `<section class="card span" id="c-recap"><h2>Recap</h2><div class="seg" role="group" aria-label="Recap length">${[['m', 'Month'], ['y', 'Year']].map(([v, n]) => `<button data-a="recby" data-v="${v}" aria-pressed="${v === recBy}">${n}</button>`).join('')}</div>
  <div class="bar"><button class="ic" data-a="recgo" data-v="1" ${r.older ? '' : 'disabled'} aria-label="${r.year ? 'Year' : 'Month'} before">${I.left}</button><h3>${r.title}${r.ago ? '' : ' so far'}</h3><button class="ic" data-a="recgo" data-v="-1" ${r.ago ? '' : 'disabled'} aria-label="${r.year ? 'Year' : 'Month'} after">${I.right}</button></div>
  ${!any ? '<p class="dim">Nothing logged here. Finished workouts, runs and swims show up in your recap.</p>' : `<div class="nums strk">${recNums(r).map(([v, n]) => `<div><b class="num">${v}</b><span>${n}</span></div>`).join('')}</div>
  <h3>${recBarName(r)}</h3><div class="week" style="grid-template-columns:repeat(${r.bars.length},1fr);gap:${r.year ? 4 : 8}px">${r.bars.map(([n, v]) => `<div><span>${small(v)}</span><i style="height:${v / max * 70}%"></i><span class="dim">${n}</span></div>`).join('')}</div>
  ${!wide.has('recap') ? '' : `${r.more == null ? '' : `<p class="dim">${r.more ? `${Math.abs(r.more)}% ${r.more > 0 ? 'more' : 'less'} weight lifted than` : 'The same weight lifted as'} the ${r.year ? 'year' : 'month'} before.</p>`}
  <div class="list">${recFacts(r).map(([t, d]) => `<div class="row"><span><b>${t}</b><small>${esc(d)}</small></span></div>`).join('')}</div><button class="pri" data-a="recpic">Make a picture to share</button>`}${moreBtn('recap', 'Highlights and picture')}`}</section>`;
}
async function recapPic() { // drawn on the phone. The picture is ready before Share is tapped, because iPhones only open sharing straight after a tap.
  const r = recap(), W = 1080, H = 1350, cv = document.createElement('canvas'), x = cv.getContext('2d'), P = 84; cv.width = W; cv.height = H;
  openSheet(`${r.title} recap`, '<div id="rp"><p class="dim">Making your picture…</p></div>'); const run = camRun;
  await Promise.all([400, 600].map(w => document.fonts.load(`${w} 40px Lexend`))).catch(() => {});
  const text = (t, px, py, size, o = {}) => { // shrinks, then cuts, to fit
    const w = o.w || W - P * 2, set = s => x.font = `${o.b ? 600 : 400} ${s}px Lexend, sans-serif`; let s = size; set(s); while (x.measureText(t).width > w && s > size * .7) set(--s);
    if (x.measureText(t).width > w) { while (t && x.measureText(t + '…').width > w) t = t.slice(0, -1); t = t.trimEnd() + '…'; } x.fillStyle = o.c || '#fafafa'; x.textAlign = o.a || 'left'; x.fillText(t, px, py); };
  x.fillStyle = '#0a0a0b'; x.fillRect(0, 0, W, H); drawMark(x, P, KB ? 82 : 84, KB ? 56 : 52, '#fafafa', KB ? '#8d8d8d' : '#77777d'); text(APP, P + (KB ? 66 : 92), 124, 40, { b: 1 });
  text(r.title, P, 262, 92, { b: 1 }); if (!r.ago) text('So far', P, 316, 34, { c: '#a0a0a6' });
  const cw = (W - P * 2) / 3; recNums(r).forEach(([v, n], i) => { text(v, P + cw * i, 440, 82, { b: 1, w: cw - 24 }); text(n, P + cw * i, 488, 32, { c: '#a0a0a6', w: cw - 24 }); });
  text(recBarName(r), P, 584, 32, { c: '#a0a0a6' }); const max = Math.max(1, ...r.bars.map(b => b[1])), n = r.bars.length, g = n > 6 ? 14 : 24, bw = (W - P * 2 - g * (n - 1)) / n;
  r.bars.forEach(([t, v], i) => { const h = Math.max(4, v / max * 220), bx = P + i * (bw + g); x.fillStyle = v ? '#fafafa' : '#2b2b30'; x.beginPath(); x.roundRect ? x.roundRect(bx, 840 - h, bw, h, Math.min(12, h / 2)) : x.rect(bx, 840 - h, bw, h); x.fill(); text(t, bx + bw / 2, 882, 26, { a: 'center', c: '#a0a0a6', w: bw + g }); });
  recFacts(r).slice(0, 4).forEach(([t, d], i) => { const y = 968 + i * 100; x.fillStyle = '#2b2b30'; x.fillRect(P, y - 44, W - P * 2, 2); text(t, P, y, 30, { c: '#a0a0a6' }); text(d, P, y + 40, 34, { b: 1 }); });
  showPic(cv, r.title, `${r.title} recap picture`, '<button type="button" class="pri" data-a="picshare">Share</button><p class="dim">Your food and body weight are never on it. You can also press and hold the picture to save it.</p>', run);
}
async function showPic(cv, name, alt, under, run) { // puts a finished picture in the open sheet, ready to share
  const blob = await new Promise(ok => cv.toBlob(ok, 'image/png')), box = $('#rp'); if (!blob || !box || run !== camRun) return;
  const file = new File([blob], `${FILE}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'workout'}.png`, { type: 'image/png' }), url = URL.createObjectURL(blob);
  const old = box.querySelector('img')?.src; box.innerHTML = `<img src="${url}" alt="${esc(alt)}">${under}`; if (old) URL.revokeObjectURL(old); sheet.pic = { file, url };
}
async function sharePic() {
  if (!sheet.pic) return; const { file, url } = sheet.pic; if (navigator.canShare?.({ files: [file] })) { try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = url; a.download = file.name; a.click();
}
function viewStats() {
  const days = [...Array(7)].map((_, i) => shift(key(), i - 6)), k = days.map(d => total(d).k), max = Math.max(S.set.kcal, ...k), logged = k.filter(Boolean);
  const since = shift(key(), -6), wk = S.workouts.filter(w => w.d >= since), mus = {};
  wk.forEach(w => w.x.forEach(x => ['Cardio', 'Warm-up'].includes(muscle(x.n)) || isWarm(x) || (mus[muscle(x.n)] = (mus[muscle(x.n)] || 0) + x.s.filter(s => s.t !== 'W').length)));
  const kg = Object.keys(S.days).filter(d => S.days[d].kg).sort().slice(-180).map(d => [d, out(S.days[d].kg)]);
  return head('Progress', `<p>Last 7 days: ${wk.length} workout${wk.length === 1 ? '' : 's'}${shown('day') ? `, ${logged.length} day${logged.length === 1 ? '' : 's'} of food` : ''}</p>${(l => l.length > 1 ? tabs('part', part, l) : '')([['lift', 'Weightlifting'], ...(shown('fit') ? [['fit', 'Fitness']] : []), ...(shown('day') ? [['body', 'Food and body']] : [])])}`) + `<div class="wrap cols">${{
    lift: () => [['cal', calCard], ['fresh', freshCard], ['recap', recapCard], ['lifted', lifted], ['graphs', exerciseGraphs], ['sets', () => `<section class="card span"><h2>Sets per muscle, last 7 days</h2>${Object.keys(mus).length ? Object.entries(mus).sort((a, b) => b[1] - a[1]).map(([m, n]) => `<div class="mus"><span>${esc(m)}</span><div><i style="width:${n / Math.max(...Object.values(mus)) * 100}%"></i></div><b>${n}</b></div>`).join('') : '<p class="dim">No sets this week yet.</p>'}</section>`]].map(([k, f]) => shown(k) ? f() : '').join('') || `<p class="dim span">Everything on this page is turned off.</p><button class="sec" data-a="parts1" data-v="stats">Choose what shows here</button>`,
    fit: cardioStats,
    body: () => `${checkCard(true)}<section class="card"><h2>Calories, last 7 days</h2><p class="dim">${logged.length ? `Average ${r0(logged.reduce((a, b) => a + b, 0) / logged.length)} on days you logged, target ${r0(S.set.kcal)}` : 'Nothing logged yet.'}</p>
  <div class="week">${days.map((d, i) => `<div><span>${k[i] ? r0(k[i]) : ''}</span><i style="height:${k[i] / max * 75}%"></i><span class="dim">${fmt(d, { weekday: 'short' })}</span></div>`).join('')}</div></section>${shown('kg') ? `<section class="card"><h2>Body weight</h2>${line(kg, S.set.unit)}</section>` : ''}`
  }[part]()}</div>`;
}
/* ---------- personal records: the most weight lifted for at least one rep ---------- */
const BIG3 = [['Bench press', 'Barbell bench press'], ['Squat', 'Back squat'], ['Deadlift', 'Deadlift']];
let prq = '';
function records(list = S.workouts) { // exercise -> its best set. Warm-up sets don't count. Without weight it is the most reps or the longest time.
  const m = new Map;
  for (const w of [...list].reverse()) for (const x of w.x) for (const s of x.s) {
    if (s.t === 'W' || !(s.r > 0)) continue; const b = m.get(x.n);
    if (!b || s.w > b.w || (s.w === b.w && s.r > b.r)) m.set(x.n, { w: s.w, r: s.r, d: w.d });
  }
  return m;
}
const beatsSet = (a, b) => a.w > b.w || (a.w === b.w && a.r > b.r);
const canBest = n => countOf(n) !== 'm' && muscle(n) !== 'Warm-up' && !/assisted/i.test(n); // on assisted machines more weight is easier
function bestNow(x, s) { // did this set just beat your record, and everything else ticked today? The first time doing an exercise is not a record
  if (s.t === 'W' || !canBest(x.n)) return false; const b = records(S.workouts.filter(w => w.x.some(e => e.n === x.n))).get(x.n);
  return !!b && beatsSet(s, b) && !S.active.x.some(e => e.n === x.n && e.s.some(o => o !== s && o.ok && o.t !== 'W' && !beatsSet(s, { w: o.w || 0, r: o.r })));
}
let rank = 0; // which of the three lifts the friends ranking shows
const paintPrs = () => { if ($('#prs')) $('#prs').innerHTML = prList(); };
const joinCard = t => `<section class="card"><h2>Friends ranking</h2><p class="dim">${t}</p><button class="sec" data-a="go" data-v="friends">Go to Friends</button></section>`;
const ranked = () => shown('friends') && shown('rank');
const rankCard = () => !ranked() ? '' : friends ? friends.board() : !S.social ? joinCard('Add your friends to see who lifts the most on bench press, squat and deadlift.')
  : `<section class="card"><h2>Friends ranking</h2>${friendsErr ? '<p class="dim">This needs a connection to load.</p><button class="sec" data-a="frload">Try again</button>' : '<p class="dim">Loading…</p>'}</section>`;
const prBig = (n, b) => b.w ? `${out(b.w)} ${S.set.unit}` : `${b.r} ${COUNT[countOf(n)][1]}`;
const prSub = (n, b) => `${b.w ? `for ${b.r} ${countOf(n) === 'r' ? `rep${b.r === 1 ? '' : 's'}` : COUNT[countOf(n)][1]} · ` : ''}${short(b.d)}`;
// A suggested one-rep max. Studies put 4 reps at about 90% of a true max, 6 at 85% and 9 at 80%, which w * (1 + (r - 1) / 30) follows. Past 10 reps the guess is too rough to show.
// The PR set itself decides. If that is a real single, only the next small jump is suggested, and only when another set backs it up.
const max1 = s => s.t !== 'W' && s.w > 0 && s.r > 0 && s.r <= 10 ? s.w * (1 + (s.r - 1) / 30) : 0;
function tryMax(n, b) {
  if (!b?.w || b.r > 10 || countOf(n) !== 'r' || /assisted/i.test(n)) return '';
  const g = FORMS[n]?.gear, step = g === 'db' || g === 'hammer' || g === 'kb' ? stepOf(n) : S.set.unit === 'lb' ? 5 : 2.5, w = out(b.w);
  let v = Math.round(out(max1(b)) / step) * step;
  if (b.r === 1) { v = (Math.floor(w / step + 1e-6) + 1) * step; if (!S.workouts.some(l => l.x.some(x => x.n === n && x.s.some(s => out(max1(s)) >= v)))) return ''; }
  return v > w ? `<small class="try">Try ${r1(v)} ${S.set.unit} × 1</small>` : '';
}
const prRow = (n, b) => b ? `<button class="row" data-a="graph" data-v="${esc(n)}">${formSvg(n) || '<i class="thumb"></i>'}<span><b>${esc(n)}</b><small>${prSub(n, b)}</small></span><span class="prs"><b class="num pr">${prBig(n, b)}</b>${tryMax(n, b)}</span></button>`
  : `<div class="row">${formSvg(n) || '<i class="thumb"></i>'}<span><b>${esc(n)}</b><small>You haven't logged this one yet</small></span></div>`;
function prList() {
  const all = records(), q = prq.trim();
  if (q) {
    exTab = 'main'; exMuscle = exHead = ''; const low = q.toLowerCase(), found = exSearch(q).map(x => x.n), names = [...found, ...[...all.keys()].filter(n => !found.includes(n) && muscle(n) !== 'Warm-up' && n.toLowerCase().includes(low))];
    const done = names.filter(n => all.has(n)), not = names.filter(n => !all.has(n)).slice(0, done.length ? 5 : 12);
    return names.length ? `<div class="list">${[...done, ...not].map(n => prRow(n, all.get(n))).join('')}</div>` : '<p class="dim">No exercise with that name.</p>';
  }
  const rest = [...all].filter(([n]) => !BIG3.some(b => b[1] === n)).sort((a, b) => b[1].w - a[1].w || b[1].r - a[1].r);
  return `<div class="big3">${BIG3.map(([t, n]) => { const b = all.get(n); return `<button class="card" data-a="graph" data-v="${n}" ${b ? '' : 'disabled'}>${formSvg(n)}<span><span class="dim">${t}</span><b class="num">${b ? prBig(n, b) : '–'}</b><small>${b ? prSub(n, b) : 'Not logged yet'}</small></span>${shown('max') ? tryMax(n, b) : ''}</button>`; }).join('')}</div>
  ${rankCard()}
  ${rest.length ? `<section class="card"><h2>All my PRs</h2><div class="list">${rest.map(([n, b]) => prRow(n, b)).join('')}</div></section>` : `<p class="dim">${all.size ? '' : 'Finish a workout and your heaviest set of each exercise shows up here.'}</p>`}`;
}
const viewPrs = () => head('Personal records', `<input id="pq" type="search" value="${esc(prq)}" placeholder="Search an exercise" aria-label="Search your personal records" autocomplete="off">`) + `<div class="wrap" id="prs">${prList()}</div>`;
function toNow() { const n = $('.hour.now'), c = n?.previousElementSibling; if (view !== 'day' || !n || n.offsetTop + n.offsetHeight < innerHeight - 150) scrollTo(0, 0); else scrollTo(0, Math.max(0, c?.matches('.card') ? c.offsetTop - $('.foodtop').offsetHeight - 12 : n.offsetTop - innerHeight * .4)); }
let workY = 0; // how far down the workout was when you left it
function goingBar() { // on other pages, the way back to what is still running
  const a = S.active, on = view !== 'train' && busy(); let b = $('#back'); if (!b) { b = document.createElement('div'); b.id = 'back'; $('#nav').before(b); }
  document.body.classList.toggle('going', on); b.hidden = !on;
  b.innerHTML = on ? `<button data-a="backto">${I.left}<span>${a ? `Back to ${a.edit ? 'editing ' : ''}${esc(a.n)}` : `Back to your ${MOVES[S.move.k][0].toLowerCase()}`}</span>${a && (a.d || a.edit || !timing()) ? '' : `<b class="num" id="${a ? 'el' : 'mt'}"></b>`}</button>` : '';
}
let lastSpot, lastTab = -1;
function render() {
  if (!shown(view)) view = 'train';
  if (area === 'fit' && !shown('fit') && !S.move) area = 'lift';
  if ((part === 'fit' && !shown('fit')) || (part === 'body' && !shown('day'))) part = 'lift';
  if (busy()) try { localStorage.setItem(KEY + '.last', JSON.stringify([view, area])); } catch {}
  const spot = [view, area, part].join(); $('#main').classList.toggle('enter', spot !== lastSpot); lastSpot = spot; // only a new page glides in, not every change on it
  $('#main').innerHTML = { day: viewDay, train: viewTrain, prs: viewPrs, stats: viewStats, friends: viewFriends }[view]();
  if ($('#pick')) $('#pick').onchange = e => { const v = e.target.value; if (/^\d{4}-\d\d-\d\d$/.test(v) && v <= key()) { date = v; render(); } };
  paintNav(); goingBar(); tick(); fadeGoals($('#main')); awake();
}
function paintNav() {
  const l = TABS.filter(t => shown(t[0])), i = l.findIndex(t => t[0] === view), nav = $('#nav'); // the highlight slides over from the tab you were on
  nav.classList.toggle('enter', lastTab >= 0 && i !== lastTab); nav.style.setProperty('--from', `${(lastTab - i) * 100}%`); lastTab = i;
  nav.innerHTML = l.map(([v, n, i]) => `<button data-a="go" data-v="${v}" ${v === view ? 'aria-current="page"' : ''}>${i}${v === 'friends' && friends?.unread() ? '<i class="new" role="img" aria-label="Something new"></i>' : ''}<span>${n}</span></button>`).join('');
}

/* ---------- sheets ---------- */
const sheet = $('#sheet');
function openSheet(title, html) {
  stopCam(); const t = $('#toast'); if (sheet.contains(t)) document.body.append(t); sheet.innerHTML = `<form class="sh" novalidate><div class="bar"><h2 tabindex="-1">${esc(title)}</h2><button type="button" class="ic" data-a="close" aria-label="Close">${I.x}</button></div>${html}</form>`;
  sheet.onsub = null; if (!sheet.open) sheet.showModal(); holdBack(); sheet.scrollTop = 0; sheet.querySelector('h2').focus({ preventScroll: true }); // screen readers say the title, and the close button is not ringed
}
const closeSheet = () => sheet.close();
/* the phone's Back button closes an open sheet instead of leaving the app. One spare step is added to the history, and used up by going back.
   Not in the iPhone home screen app: it has no Back button, and the spare step would only add a swipe that does nothing. */
let spare = !!history.state?.sheet;
function holdBack() { if (spare || navigator.standalone) return; history.pushState({ sheet: 1 }, ''); spare = true; }
addEventListener('popstate', () => { if (!spare || location.hash.startsWith('#try=')) return; spare = false; if (sheet.open) closeSheet(); else if (tourBox?.open) tourBox.close(); else history.back(); });
sheet.addEventListener('close', () => {
  if (wel) { const first = wel.first; wel = null; if (first) { S.set.met = 1; save(); if (!S.workouts.length && !busy()) tour(); } }
  stopCam(); if (sheet.contains($('#toast'))) document.body.append($('#toast'));
  if (mdraft) { const d = mdraft; mdraft = null; if (d.x.length) toast('Meal not saved', () => { mdraft = d; mealEdit(); }); }
});
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
let sw = null, swiped = 0; const BINW = 76;
const slideTo = (el, x) => { el.classList.toggle('open', x < 0); el.lastElementChild.style.transform = x ? `translateX(${x}px)` : ''; };
sheet.addEventListener('pointerdown', e => {
  const el = e.target.closest('.swipe'); sheet.querySelectorAll('.swipe.open').forEach(o => { if (o !== el) slideTo(o, 0); });
  sw = !el || e.button || e.target.closest('.bin') ? null : { el, x: e.clientX, y: e.clientY, from: el.classList.contains('open') ? -BINW : 0, at: 0, on: false };
});
sheet.addEventListener('pointermove', e => {
  if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
  if (!sw.on) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; if (Math.abs(dy) >= Math.abs(dx)) { sw = null; return; } sw.on = true; sw.el.classList.add('drag'); try { sw.el.setPointerCapture(e.pointerId); } catch {} }
  sw.at = Math.min(0, sw.from + dx); slideTo(sw.el, sw.at); sw.el.classList.toggle('far', -sw.at > sw.el.offsetWidth / 2);
});
const dropSwipe = ok => { if (!sw) return; const { el, on, at, from } = sw, far = el.classList.contains('far'); sw = null; el.classList.remove('drag', 'far'); if (on || from) swiped = Date.now(); slideTo(el, ok && on && at < -BINW / 2 ? -BINW : 0); if (ok && on && far) setTimeout(() => { if (el.isConnected) askDelete(el.dataset.id); }, 80); }; // after the finger is off, or the next tap can get lost
sheet.addEventListener('pointerup', () => dropSwipe(true)); sheet.addEventListener('pointercancel', () => dropSwipe(false));
sheet.addEventListener('click', e => { if (Date.now() - swiped < 350) { swiped = 0; e.stopPropagation(); e.preventDefault(); } }, true); // letting go after a swipe is not a tap
sheet.addEventListener('submit', e => { e.preventDefault(); sheet.onsub?.(); });
const F = id => $('#' + id)?.value ?? '';
const field = (id, label, v = '', x = 'inputmode="decimal"') => `<label>${label}<input id="${id}" value="${esc(v)}" autocomplete="off" ${x}></label>`;

/* food */
let hour = 12;
let mdraft = null; // the saved meal being made or edited: foods go into it instead of the day
const mealOf = h => h < 11 ? 0 : h < 15 ? 1 : h < 21 ? 2 : 3, nowHour = () => new Date().getHours();
const timePick = () => mdraft ? '' : `<div class="g2"><label>Day<input type="date" id="fday" value="${date}" max="${key()}"></label><label>Time<select id="hr">${[...Array(24)].map((_, h) => `<option value="${h}" ${h === hour ? 'selected' : ''}>${hourName(h)}</option>`).join('')}</select></label></div>`;
const pickedDay = () => { const d = F('fday'); if (/^\d{4}-\d\d-\d\d$/.test(d) && d <= key()) return d; toast('Choose a day up to today'); };
const onDay = d => d === key() ? '' : ` on ${short(d)}`;
function recents() {
  const seen = new Set, l = [];
  for (const d of Object.keys(S.days).sort().reverse()) { for (const x of [...S.days[d].e].reverse()) if (x.food && !seen.has(x.n)) { seen.add(x.n); l.push(x.food); } if (l.length > 24) break; }
  return l;
}
// Measures. Volume ones need the food's density in grams per ml (f.d).
const VOLUME = { ml: ['ml', 1], tsp: ['teaspoon (5 ml)', 5], tbsp: ['tablespoon (20 ml)', 20], cup: ['cup (250 ml)', 250] };
const density = f => f.d || DENSITY[f.n] || (f.code && /\d\s*ml\b/i.test(f.s) ? 1 : 0);
const gramsPer = (f, u) => u === 's' ? f.g : u === 'g' ? 1 : u === 'oz' ? 28.35 : VOLUME[u][1] * density(f);
const unitsFor = f => [['s', `${f.s || 'serving'}${f.ng || String(f.s).replace(/\s/g, '').includes(r1(f.g) + 'g') ? '' : ` (${r1(f.g)} g)`}`], ...(f.ng ? [] : [['g', 'grams'], ...(density(f) ? Object.entries(VOLUME).map(([k, v]) => [k, v[0]]) : []), ['oz', 'ounces']])];
const WORDS = { ml: 'ml', mls: 'ml', mil: 'ml', mils: 'ml', millilitres: 'ml', milliliters: 'ml', l: 'l', litre: 'l', litres: 'l', g: 'g', gm: 'g', gms: 'g', gram: 'g', grams: 'g', kg: 'kg', oz: 'oz', ounce: 'oz', ounces: 'oz', tsp: 'tsp', teaspoon: 'tsp', teaspoons: 'tsp', tbsp: 'tbsp', tablespoon: 'tbsp', tablespoons: 'tbsp', cup: 'cup', cups: 'cup' };
function parseAmount(q) { // "530 ml olive oil" -> 530, ml, "olive oil"
  const m = q.trim().match(/^(\d+(?:[.,]\d+)?|\d+\/\d+)\s*([a-z]+)\b\s*(?:of\s+)?(.*)$/i), u = m && Object.hasOwn(WORDS, m[2].toLowerCase()) && WORDS[m[2].toLowerCase()];
  if (!u) return { text: q };
  const n = m[1].includes('/') ? m[1].split('/').reduce((a, b) => a / b) : num(m[1]);
  return Number.isFinite(n) && n ? { text: m[3], q: u === 'l' || u === 'kg' ? n * 1000 : n, u: u === 'l' ? 'ml' : u === 'kg' ? 'g' : u } : { text: q };
}

/* the big food lists, loaded once */
let BIG = [], bigState = 'loading';
const low = f => ` ${f.n} ${f.b || ''}`.toLowerCase().replace(/[,()/"]/g, ' ');
async function loadBig() {
  bigState = 'loading';
  const get = async (u, fn) => { const x = await fetch(u); if (!x.ok) throw 0; return (await x.text()).split('\n').map(l => fn(l.split('|'))); };
  try {
    const [a, b] = await Promise.all([
      get('foods-au.txt', ([code, n, b, k, p, c, f, s, g, ml]) => ({ id: 'c' + code, code, n, b, k: +k, p: +p, c: +c, f: +f, s, g: +g, ...(ml ? { d: 1 } : {}) })),
      get('foods-usda.txt', ([id, n, k, p, c, f, s, g, d]) => ({ id: 'g' + id, n, k: +k, p: +p, c: +c, f: +f, s, g: +g, ...(d ? { d: +d } : {}) }))]);
    BIG = [...a, ...b].map(f => ({ f, t: low(f) })); bigState = 'ready';
  } catch { bigState = 'failed'; }
  if ($('#q')?.value.trim()) $('#res').innerHTML = foodRows(F('q'));
}
const SMALL = FOODS.map(f => ({ f, t: low(f) }));
function search(text) {
  const w = text.toLowerCase().replace(/[,()/"]/g, ' ').split(/\s+/).filter(Boolean).map(x => [x, ...(Object.hasOwn(ALIAS, x) ? [ALIAS[x]] : [])]);
  if (!w.length) return [];
  const hits = [], own = new Set(S.foods.map(f => f.id));
  const look = (list, weight) => { for (const { f, t } of list) {
    if (weight && own.has(f.id)) continue;
    let sc = weight + t.length / 30, ok = 1;
    for (const v of w) { // whole word beats start of word beats middle of word
      const one = Math.min(...v.map((x, i) => (t.includes(` ${x} `) || t.includes(` ${x}s `) ? 0 : t.includes(' ' + x) ? 1 : x.length > 2 && t.includes(x) ? 6 : 99) + i * .5));
      if (one === 99) { ok = 0; break; } sc += one;
    }
    if (ok) hits.push([sc + (want.u && want.u in VOLUME && !density(f) ? 5 : 0) + (/milk, whole|rice, cooked/i.test(f.n) ? -.5 : 0) + (w[0].some(x => t.startsWith(' ' + x)) ? 0 : 2), f]);
  } };
  look(S.foods.map(f => ({ f, t: low(f) })), 0); look(SMALL, 1); look(BIG, 4);
  return hits.sort((a, b) => a[0] - b[0]).slice(0, 60).map(h => h[1]);
}
let found = [], want = {};
const row = (f, i) => {
  const g = want.q && !f.ng ? want.q * gramsPer(f, want.u) : 0;
  return `<button type="button" class="row" data-a="food" data-v="${i}"><span><b>${esc(f.n)}</b><small>${esc([f.b, g ? `${r1(want.q)} ${want.u}` : f.s].filter(Boolean).join(' · '))}</small></span><b>${kcal(f.k * (g || f.g) / 100)}</b></button>`;
};
function foodRows(q) {
  want = parseAmount(q); const text = want.text.trim();
  found = text ? search(text) : recents().length ? recents() : FOODS.slice(0, 25);
  if (!text) return found.map(row).join('');
  const note = bigState === 'loading' ? '<p class="dim">Loading the full food list…</p>' : bigState === 'failed' ? '<p class="dim">The full food list did not load. Check your connection. <button type="button" class="link" data-a="reload">Try again</button></p>' : '';
  return note + (found.map(row).join('') || (note ? '' : '<p class="dim">Nothing by that name in the app.</p>')) + (text.length > 2 ? '<button type="button" class="sec" data-a="online" style="margin-top:10px">Search more packaged products online</button>' : '');
}
async function online() {
  const text = want.text.trim(), run = camRun, box = $('#res'); box.innerHTML = `<p class="dim">Searching online for “${esc(text)}”…</p>`;
  const ac = new AbortController, t = setTimeout(() => ac.abort(), 20000), current = () => run === camRun && sheet.open && $('#res') === box && want.text.trim() === text;
  try {
    const x = await fetch('https://world.openfoodfacts.org/cgi/search.pl?' + new URLSearchParams({ search_terms: text, search_simple: 1, action: 'process', json: 1, page_size: 40, tagtype_0: 'countries', tag_contains_0: 'contains', tag_0: 'australia', fields: 'code,product_name,brands,serving_size,serving_quantity,nutriments' }), { signal: ac.signal });
    if (!x.ok) throw 0; const l = (await x.json()).products.map(p => fromOFF(p, String(p.code))).filter(p => p.full && p.f.n).map(p => p.f);
    if (!current()) return; found = l;
    box.innerHTML = l.length ? l.map(row).join('') : '<p class="dim">No product with full nutrition numbers was found. Scan the package or add it with New food.</p>';
  } catch { if (current()) box.innerHTML = '<p class="dim">The online food database is busy or out of reach. Wait a minute and try again.</p><button type="button" class="sec" data-a="online">Try again</button>'; }
  finally { clearTimeout(t); }
}
function addSheet() {
  openSheet(mdraft ? 'Add to meal' : `Add food, ${hourName(hour)}`, `<input id="q" type="search" placeholder="Try: 30 ml olive oil" aria-label="Search foods" autocomplete="off">
  <div class="g3"><button type="button" class="pri" data-a="scan" data-v="keep">Scan</button><button type="button" class="sec" data-a="quick">Quick add</button><button type="button" class="sec" data-a="newfood">New food</button></div>${mdraft ? '' : `<button type="button" class="sec chip" style="justify-content:center" data-a="meals">${I.saved}Saved meals</button>`}
  <div class="list" id="res">${foodRows('')}</div>`);
}
function portion(f, entry, amt) {
  const us = unitsFor(f), ok = x => x && us.some(([k]) => k === x.u), init = entry && ok(entry) ? entry : ok(amt) ? amt : { q: 1, u: 's' };
  openSheet(f.n, `${f.b ? `<p class="dim">${esc(f.b)}</p>` : ''}<div class="g2">${field('qty', 'Amount', init.q)}<label>Unit<select id="unit">${us.map(([k, n]) => `<option value="${k}" ${k === init.u ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>${timePick()}
  <div class="tot" id="tot"></div>${f.code ? '<p class="dim">Check the numbers against the package. Volunteers enter them, so some are wrong.</p>' : ''}
  <button class="pri">${entry ? 'Save' : 'Add'}</button><button type="button" class="sec" data-a="fixfood">Correct this food</button>${entry ? '<button type="button" class="link del" data-a="delentry">Delete</button>' : ''}`);
  sheet.food = f; sheet.entry = entry;
  const calc = () => { const q = num(F('qty')), g = q * gramsPer(f, F('unit')) / 100; return { k: f.k * g, p: f.p * g, c: f.c * g, f: f.f * g, q, u: F('unit') }; };
  const show = () => { const t = calc(); $('#tot').innerHTML = [['kcal', t.k], ['protein', t.p], ['carbs', t.c], ['fat', t.f]].map(([n, v]) => `<div><b class="num">${n === 'kcal' ? r0(v) : r1(v)}</b><br><span>${n}</span></div>`).join(''); };
  show(); $('#qty').oninput = show; let was = init.u; $('#unit').onchange = () => { const g = num(F('qty')) * gramsPer(f, was); was = F('unit'); $('#qty').value = +(g / gramsPer(f, was)).toFixed(was === 'g' || was === 'ml' ? 0 : 2) || 1; show(); };
  sheet.onsub = () => {
    const t = calc(); if (!t.q) return toast('Enter an amount first');
    putEntry({ ...entry, n: f.n, ...t, d: t.u === 's' ? `${t.q} × ${f.s || 'serving'}` : `${t.q} ${t.u}`, food: f });
  };
}
function putEntry(x) {
  if (mdraft) { const i = mdraft.x.findIndex(e => e.id === x.id); if (i < 0) mdraft.x.push({ ...x, id: uid() }); else mdraft.x[i] = x; return mealEdit(); }
  const to = pickedDay(); if (!to) return; hour = +F('hr'); x.h = hour; x.m = mealOf(hour);
  if (x.id && to !== date) editDay(date).e = day(date).e.filter(e => e.id !== x.id); // moved to another day
  date = to; const d = editDay(to);
  if (x.id) { const i = d.e.findIndex(e => e.id === x.id); if (i < 0) d.e.push(x); else d.e[i] = x; } else { x.id = uid(); x.at = Date.now(); d.e.push(x); }
  if (save()) toast(`${x.n} added at ${hourName(hour)}${onDay(to)}`); closeSheet(); render();
}
function foodForm(f = {}, note = '', entry) {
  const m = f.g ? f.g / 100 : 1, v = n => f[n] == null ? '' : r1(f[n] * m);
  openSheet(f.n ? 'Edit food' : 'New food', `${note ? `<p>${esc(note)}</p>` : ''}${field('fn', 'Name', f.n, '')}<div class="g2">${field('fs', 'Serving', f.s || 'serving', '')}${field('fg', 'Grams per serving', f.ng ? '' : f.g || '', 'inputmode="decimal" placeholder="Optional"')}</div>
  <p class="dim">Numbers for one serving, from the label</p><div class="g4">${field('fk', 'kcal', f.k == null ? '' : r1(f.k * m))}${field('fp', 'Protein', v('p'))}${field('fc', 'Carbs', v('c'))}${field('ff', 'Fat', v('f'))}</div>${field('fj', 'Label only shows kJ? Type it here', '')}<button class="pri">Save and choose amount</button>`);
  $('#fj').oninput = () => { if (num(F('fj'))) $('#fk').value = r1(num(F('fj')) / 4.184); };
  sheet.onsub = () => {
    if (!F('fn').trim()) return toast('Give it a name first'); if (F('fk').trim() === '') return toast('Enter the calories first');
    const g = num(F('fg')), b = g || 100, x = n => num(F(n)) * 100 / b;
    const own = String(f.id || '').startsWith('u') || f.code;
    const n = { id: own && f.id ? f.id : 'u' + uid(), n: F('fn').trim(), b: f.b || '', s: F('fs').trim() || 'serving', g: b, ng: g ? 0 : 1, k: x('fk'), p: x('fp'), c: x('fc'), f: x('ff'), ...(f.code ? { code: f.code } : {}), ...(density(f) ? { d: density(f) } : {}) };
    keepFood(n); portion(n, entry);
  };
}
/* ---------- saved meals ---------- */
const macroLine = l => { const t = sumOf(l); return `${r0(t.k)} kcal · ${r0(t.p)}P ${r0(t.c)}C ${r0(t.f)}F`; };
const mealName = l => { const n = l.map(x => x.n.split(',')[0]); return n.length < 3 ? n.join(' and ') : `${n[0]}, ${n[1]} and ${n.length - 2} more`; };
function mealsSheet() {
  mdraft = null; const logged = Object.entries(Object.groupBy ? Object.groupBy(day(date).e, hourOf) : day(date).e.reduce((o, x) => ((o[hourOf(x)] ||= []).push(x), o), {}));
  openSheet('Saved meals', `${S.meals.length ? `<div class="list">${S.meals.map(m => `<button type="button" class="row" data-a="meal" data-v="${esc(m.id)}"><span><b>${esc(m.n)}</b><small>${m.x.length} food${m.x.length === 1 ? '' : 's'} · ${macroLine(m.x)}</small></span>${I.right}</button>`).join('')}</div>` : '<p class="dim">Save a meal you eat often, then add all of it in one go.</p>'}
  <button type="button" class="pri" data-a="mealnew">Make a meal</button>
  ${logged.length ? `<h3>Save something you logged</h3><div class="list">${logged.map(([h, l]) => `<button type="button" class="row" data-a="mealfrom" data-v="${h}"><span><b>${esc(mealName(l))}</b><small>${hourName(+h)} · ${macroLine(l)}</small></span>${I.plus}</button>`).join('')}</div>` : ''}`);
}
function mealSheet(id) {
  const m = S.meals.find(m => m.id === id); if (!m) return mealsSheet();
  const scaled = () => { const q = num(F('mq')); return m.x.map(x => { const y = { ...x, k: x.k * q, p: x.p * q, c: x.c * q, f: x.f * q }; if (x.food) { y.q = +(x.q * q).toFixed(2); y.d = y.u === 's' ? `${y.q} × ${x.food.s || 'serving'}` : `${y.q} ${y.u}`; } else if (q !== 1) y.d = `${q} × ${x.d}`; return y; }); };
  openSheet(m.n, `<div class="list">${m.x.map(x => `<div class="row"><span><b>${esc(x.n)}</b><small>${esc(x.d)}</small></span><b>${kcal(x.k)}</b></div>`).join('')}</div>
  ${field('mq', 'How many', 1)}${timePick()}<div class="tot" id="tot"></div><button class="pri">Add</button><div class="btns"><button type="button" class="sec" data-a="mealedit" data-v="${esc(id)}">Edit</button><button type="button" class="sec" data-a="sendm" data-v="${esc(id)}">Send to a friend</button></div><button type="button" class="link del" data-a="mealdel" data-v="${esc(id)}">Delete meal</button>`);
  const show = () => { const t = sumOf(scaled()); $('#tot').innerHTML = [['kcal', t.k], ['protein', t.p], ['carbs', t.c], ['fat', t.f]].map(([n, v]) => `<div><b class="num">${n === 'kcal' ? r0(v) : r1(v)}</b><br><span>${n}</span></div>`).join(''); };
  show(); $('#mq').oninput = show;
  sheet.onsub = () => {
    if (!num(F('mq'))) return toast('Enter how many first'); const d = pickedDay(); if (!d) return; hour = +F('hr'); date = d;
    const l = scaled().map(x => ({ ...x, id: uid(), at: Date.now(), h: hour, m: mealOf(hour) })), ids = l.map(x => x.id); editDay(d).e.push(...l);
    const ok = save(); closeSheet(); render(); if (ok) toast(`${m.n} added at ${hourName(hour)}${onDay(d)}`, () => { S.days[d].e = S.days[d].e.filter(x => !ids.includes(x.id)); });
  };
}
function mealEdit() {
  openSheet(mdraft.id ? 'Edit meal' : 'New meal', `${field('mn', 'Name', mdraft.n, 'placeholder="Like: my usual breakfast" maxlength="60"')}${mdraft.x.length ? `<div class="list">${mdraft.x.map(x => `<button type="button" class="row" data-a="mealitem" data-v="${esc(x.id)}"><span><b>${esc(x.n)}</b><small>${esc(x.d)}</small></span><b>${kcal(x.k)}</b></button>`).join('')}</div><p class="dim">${macroLine(mdraft.x)}. Tap a food to change or remove it.</p>` : ''}
  <button type="button" class="sec" data-a="mealadd">Add food</button><button class="pri">Save meal</button>`);
  $('#mn').oninput = () => mdraft.n = F('mn');
  sheet.onsub = () => {
    if (!mdraft.x.length) return toast('Add a food first'); const n = F('mn').trim() || mealName(mdraft.x), m = { id: mdraft.id || uid(), n, x: mdraft.x }, i = S.meals.findIndex(x => x.id === m.id);
    i < 0 ? S.meals.unshift(m) : S.meals[i] = m; const ok = save(); mealsSheet(); if (ok) toast(`${n} saved`);
  };
}
const mealCopy = l => l.map(({ at, h, m, ...x }) => ({ ...structuredClone(x), id: uid() }));
function keepFood(f) { S.foods = [f, ...S.foods.filter(x => x.id !== f.id)]; save(); }
function quick(entry) {
  openSheet(entry ? 'Edit quick add' : 'Quick add', `${field('qn', 'Name (optional)', entry?.n, '')}<div class="g4">${field('qk', 'kcal', entry ? r1(entry.k) : '')}${field('qp', 'Protein', entry ? r1(entry.p) : '')}${field('qc', 'Carbs', entry ? r1(entry.c) : '')}${field('qf', 'Fat', entry ? r1(entry.f) : '')}</div>${timePick()}<button class="pri">Save</button>${entry ? '<button type="button" class="link del" data-a="delentry">Delete</button>' : ''}`);
  sheet.entry = entry;
  sheet.onsub = () => { if (!num(F('qk'))) return toast('Enter the calories first'); putEntry({ ...entry, n: F('qn').trim() || 'Quick add', k: num(F('qk')), p: num(F('qp')), c: num(F('qc')), f: num(F('qf')), d: 'Quick add' }); };
}

/* ---------- barcode ---------- */
let cam = null, camRun = 0, zx = null;
function stopCam() { camRun++; cam?.getTracks().forEach(t => t.stop()); cam = null; }
const reader = () => zx ||= new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = 'vendor/zxing-reader.js'; s.onerror = no;
  s.onload = async () => { try { await ZXingWASM.prepareZXingModule({ overrides: { locateFile: (p, pre) => p.endsWith('.wasm') ? new URL('vendor/zxing_reader.wasm', document.baseURI).href : pre + p }, fireImmediately: true }); ok(ZXingWASM); } catch (e) { no(e); } };
  document.head.append(s);
}).catch(e => { zx = null; throw e; });
const FORMATS = ['EAN-13', 'EAN-8', 'UPC-A', 'UPC-E'];
function upcE(t) { // expand the short code on small packages to the full 12 digits
  const [n, a, b, c, d, e, f, k] = t; return n + ({ 0: a + b + f + '0000' + c + d + e, 1: a + b + f + '0000' + c + d + e, 2: a + b + f + '0000' + c + d + e, 3: a + b + c + '00000' + d + e, 4: a + b + c + d + '00000' + e }[f] ?? a + b + c + d + e + '0000' + f) + k;
}
async function decode(src) {
  const z = await reader(), r = (await z.readBarcodes(src, { formats: FORMATS, tryHarder: true, maxNumberOfSymbols: 1 })).find(x => x.isValid !== false && x.text);
  return r ? (r.format === 'UPC-E' && r.text.length === 8 ? upcE(r.text) : r.text) : '';
}
async function scan() {
  openSheet('Scan a barcode', `<div class="cam"><video id="vid" playsinline muted autoplay></video></div><p id="cmsg" role="status">Starting the camera…</p>
  <div class="btns"><button type="button" class="sec" data-a="torch" id="torch" hidden>Light</button><label class="sec" style="border-radius:16px;padding:10px 14px;text-align:center;color:var(--ink);font-size:16px;cursor:pointer">Use a photo<input id="photo" type="file" accept="image/*" style="position:absolute;width:1px;height:1px;min-height:0;opacity:0"></label></div>
  ${field('code', 'Or type the number under the bars', '', 'inputmode="numeric"')}<button class="sec">Look up number</button>`);
  const run = camRun, msg = t => { if (run === camRun && $('#cmsg')) $('#cmsg').textContent = t; };
  sheet.onsub = () => { const c = F('code').replace(/\D/g, ''); if (c.length < 7 || c.length > 14) return toast('Barcodes have 8 to 14 digits'); lookup(c); };
  $('#photo').onchange = async e => { const f = e.target.files[0]; if (!f) return; msg('Reading the photo…'); try { const c = await decode(f); if (run !== camRun) return; c ? lookup(c) : msg('No barcode found in that photo. Try closer and flat.'); } catch { msg('That photo could not be read. Type the number instead.'); } };
  if (!navigator.mediaDevices?.getUserMedia) return msg('The camera is not available here. Use a photo or type the number.');
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
    if (run !== camRun) return st.getTracks().forEach(t => t.stop());
    cam = st; const v = $('#vid'); v.srcObject = st; await v.play();
    if (st.getVideoTracks()[0].getCapabilities?.().torch) $('#torch').hidden = false;
    await reader(); msg('Hold the barcode inside the frame.');
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }); let prev = '';
    while (run === camRun) {
      if (v.videoWidth) {
        cv.width = v.videoWidth; cv.height = v.videoHeight; cx.drawImage(v, 0, 0);
        const c = await decode(cx.getImageData(0, 0, cv.width, cv.height)); if (run !== camRun) return;
        if (c && c === prev) { navigator.vibrate?.(60); return lookup(c); } // two matching reads avoid misreads
        prev = c || prev;
      }
      await new Promise(r => setTimeout(r, 120));
    }
  } catch (e) { msg(e.name === 'NotAllowedError' ? 'Camera access is off. Allow it for this site in your phone settings, or use a photo.' : 'The scanner could not start. Use a photo or type the number.'); }
}
function fromOFF(p, code) {
  const n = p.nutriments || {}, val = (k, s) => { const x = n[k + s]; return x == null || x === '' || !Number.isFinite(+x) ? null : Math.max(0, +x); };
  const get = s => ({ k: val('energy-kcal', s) ?? (val('energy', s) == null ? null : val('energy', s) / 4.184), p: val('proteins', s), c: val('carbohydrates', s), f: val('fat', s) });
  const g = num(p.serving_quantity); let v = get('_100g'), ng = 0; if (v.k == null) { v = get('_serving'); ng = 1; }
  if (v.k != null && ng && g) { for (const k in v) if (v[k] != null) v[k] *= 100 / g; ng = 0; }
  const full = [v.k, v.p, v.c, v.f].every(x => x != null);
  return { full, f: { id: 'c' + code, code, n: String(p.product_name || '').trim(), b: String(p.brands || '').split(',')[0].trim(), k: v.k, p: v.p, c: v.c, f: v.f, g: ng ? 100 : g || 100, ng, s: g || ng ? String(p.serving_size || 'serving').slice(0, 40) : '100 g' } };
}
async function lookup(code) {
  const bare = c => c.replace(/^0+/, ''), mine = S.foods.find(f => f.code && bare(f.code) === bare(code)); if (mine) return portion(mine);
  openSheet('Looking it up', `<p>Finding ${esc(code)}…</p>`); const run = camRun, ac = new AbortController, t = setTimeout(() => ac.abort(), 12000);
  let miss = 'That product is not in the food database yet. Copy the label once and the app will remember it.', got = null;
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}?fields=product_name,brands,serving_size,serving_quantity,nutriments`, { signal: ac.signal });
    if (r.status !== 404) { if (!r.ok) throw 0; const j = await r.json(); if (j.product) got = fromOFF(j.product, code); }
  } catch { miss = 'Could not reach the food database. Check your connection and scan again, or copy the label now.'; }
  clearTimeout(t); if (run !== camRun || !sheet.open) return;
  if (!got?.full) { const h = BIG.find(x => x.f.code && bare(x.f.code) === bare(code)); if (h) got = { full: true, f: h.f }; }
  if (got?.full && got.f.n) { keepFood(got.f); portion(got.f); }
  else foodForm(got ? got.f : { code, id: 'c' + code }, got ? 'Some numbers are missing for this product. Fill them in from the label.' : miss);
}

/* ---------- training ---------- */
let restEnd = 0, audio;
// Kept apart from the logs, so a countdown survives the app being closed by the phone
function setRest(t) { restEnd = t; try { t ? localStorage.setItem(KEY + '.rest', t) : localStorage.removeItem(KEY + '.rest'); } catch {} }
try { const t = +localStorage.getItem(KEY + '.rest'); if (S.active && !S.active.d && t > Date.now() && t < Date.now() + 36e5) restEnd = t; } catch {}
const sound = () => { try { audio ||= new (window.AudioContext || webkitAudioContext); audio.resume(); } catch {} }; // phones only allow sound after a tap
function beep() { // three beeps over a second and a half
  try { audio.resume(); for (let i = 0; i < 3; i++) { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .55; o.frequency.value = 880; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.9, t + .02); g.gain.setValueAtTime(.9, t + .34); g.gain.exponentialRampToValueAtTime(.0001, t + .4); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .42); } } catch {}
}
function tick() {
  const el = $('#el'); if (el && S.active) { const s = elapsed(S.active) / 1000, m = $('#elm'); if (m) m.textContent = Math.max(1, Math.round(s / 60)); el.textContent = s > 3600 ? `${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m` : clock(s); }
  if ($('#mt')) $('#mt').textContent = long(Math.floor(moveTime()));
  const b = $('#rest'), left = Math.ceil((restEnd - Date.now()) / 1000), stop = timing() && S.set.restIn === false && !S.active?.d && openRest();
  if (restEnd && left <= 0) { setRest(0); toast('Rest over. Next set.'); navigator.vibrate?.([200, 100, 200]); beep(); }
  const m = restEnd ? stop ? 'set' : 'skip' : stop && view === 'train' && area === 'lift' ? 'up' : ''; b.hidden = !m; document.body.classList.toggle('resting', !!m); if (!m) return; // up: the timer is over or off, but the next set has not started
  if (b.dataset.m !== m) { b.dataset.m = m; b.innerHTML = `<span>${m === 'up' ? 'Resting' : 'Rest'}</span>${m === 'up' ? '' : '<button data-a="rest" data-v="-15">−15</button>'}<b class="num" id="rl"></b>${m === 'up' ? '' : '<button data-a="rest" data-v="15">+15</button>'}<button data-a="rest" data-v="0">${m === 'skip' ? 'Skip' : 'Start set'}</button>`; }
  $('#rl').textContent = clock(restEnd ? left : (Date.now() - stop[0]) / 1000);
}
setInterval(tick, 500);
// Every ticked set starts a rest, with or without the timer. It ends at Start set or Skip. If neither was tapped, the next tick ends it, less the time that set takes
const openRest = () => { const o = S.active?.rests?.at(-1); return o && o[1] == null ? o : null; };
const setMs = (x, s) => s.r * 1000 * { m: 60, s: 1, r: 4 }[countOf(x.n)]; // about 4 seconds a rep
function restNow(ms, x, s, id) { const now = Date.now(), o = openRest(); if (o) o[1] = Math.max(o[0], now - setMs(x, s)); if (ms == null) return setRest(0); (S.active.rests ||= []).push([now, null, id]); if (ms) setRest(now + ms); } // no ms at all: straight on to the other half of a superset
function restMove(ms) { if (ms) return setRest(restEnd + ms); setRest(0); const o = openRest(); if (o) { o[1] = Date.now(); save(); } } // 0 ends the rest
function unrest(id) { if (openRest()?.[2] === id) { S.active.rests.pop(); setRest(0); } } // a set ticked by mistake
function begin(n, x, p, src) { // p: the plan day it ticks off. src: the workout it came from, if that is in the split
  const kept = src && S.plan?.days.includes(src); area = 'lift';
  const past = tday && { d: tday, at: +toDate(tday) + 432e5 + loggedOn(tday).length * 1e3, mins: 0 };
  S.active = { id: uid(), n, at: Date.now(), ...(p ? { p } : {}), ...(kept ? { src } : {}), ...past, x: (past ? l => l : autoPair)(x.map(([n, s, r, t]) => ({ n, r, s: [...Array(+s)].map(() => ({ w: null, r: null, ...(t ? { t } : {}) })) }))) }; view = 'train'; save(); render(); scrollTo(0, 0); }
let onPick;
let exMuscle = '', exHead = '', exTab = 'main', exOpen = false;
function exSearch(q) { // start of a word first, so "lat" finds lateral raises and lat pulldowns
  const mine = myEx().map(x => ({ n: x.n, m: groupOf(x.m), words: '' })), part = exHead && partsOf(exHead), hits = l => part.filter(h => l.includes(h)).length;
  const all = exTab === 'mine' ? mine : exTab === 'warm' ? [...(exMuscle ? WARM[exMuscle] : [...new Set(Object.values(WARM).flat())]).map(n => FORMS[n]), ...(exMuscle ? [] : mine.filter(x => x.m === 'Warm-up'))]
    : [...Object.values(EXERCISES).flat().map(n => FORMS[n]), ...mine.filter(x => x.m !== 'Warm-up')].filter(x => part ? x.w && hits(x.w.flat()) : !exMuscle || x.m === exMuscle);
  if (part) all.sort((a, b) => hits(b.w[0]) - hits(a.w[0]));
  const flat = t => ` ${t.toLowerCase().replace(/[-']/g, ' ')} `, w = flat(q).trim().split(/\s+/).filter(Boolean); if (!w.length) return all;
  return all.map(x => {
    const heads = x.w ? flat(x.w[0].map(k => headName(k) + ' , ' + HEAD[k][0]).join(' , ')) : '', n = flat(x.n), o = flat(`${x.words || ''} ${x.m} ${x.n.replace(/[- ]/g, '')}`); let sc = n.length / 100;
    for (const v of w) { const a = n.startsWith(' ' + v) ? 0 : n.includes(' ' + v) ? 1 : o.includes(' ' + v) ? 3 : v.length > 3 && heads.includes(' ' + v) ? 4 : v.length > 2 && n.includes(v) ? 5 : null; if (a == null) return null; sc += a; }
    return [w.length > 1 && heads.includes(` ${w.join(' ')} `) ? sc - 20 : sc, x];
  }).filter(Boolean).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
function exSheet(cb, title = 'Choose an exercise', tab = 'main') {
  onPick = cb; exMuscle = exHead = ''; exOpen = false; exTab = tab; openSheet(title, `<div class="seg tabs" id="xt" role="group" aria-label="Library"></div><input id="xq" type="search" aria-label="Search" autocomplete="off"><div class="chips groups" id="xc"></div><div class="chips heads" id="xh" role="group" aria-label="Smaller parts"></div><button type="button" class="row own1" data-a="newown"><i class="plusb">${I.plus}</i><span><b>Create your own exercise</b><small>It stays in your library</small></span></button><div id="xr"></div>`);
  const show = () => {
    const warm = exTab === 'warm', groups = Object.keys(warm ? WARM : EXERCISES), arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>';
    const q = F('xq').trim(), hit = exSearch(q), own = exTab === 'mine';
    $('#xt').innerHTML = [['main', 'Exercises'], ['mine', 'Mine'], ['warm', 'Warm-ups']].map(([v, n]) => `<button type="button" data-a="extab" data-v="${v}" aria-pressed="${v === exTab}">${n}</button>`).join(''); $('#xq').hidden = own && !myEx().length; $('#xc').hidden = own; $('#xq').placeholder = own ? 'Search your exercises' : warm ? 'Search, like hips or stretch' : 'Search, like lat or curl';
    $('#xc').innerHTML = ['', ...groups].map(m => `<span class="gchip ${m === exMuscle ? 'on' : ''}"><button type="button" data-a="muscle" data-v="${m}" aria-pressed="${m === exMuscle}">${m || 'All'}</button>${!warm && HEADS[m] ? `<button type="button" class="more" data-a="parts" data-v="${m}" aria-expanded="${exOpen && m === exMuscle}" aria-label="Smaller parts of ${m.toLowerCase()}">${arrow}</button>` : ''}</span>`).join('');
    const parts = !warm && exOpen && HEADS[exMuscle]; $('#xh').hidden = !parts; $('#xh').innerHTML = parts ? parts.split(' ').map(k => `<button type="button" data-a="headpart" data-v="${k}" aria-pressed="${k === exHead}">${partName(k)}</button>`).join('') : '';
    const hot = w => partsOf(exHead).some(h => w[0].includes(h));
    $('#xr').innerHTML = `<div class="list">${hit.map(({ n, m, w }) => `<button type="button" class="row" data-a="pickex" data-v="${esc(n)}">${formSvg(n) || '<i class="thumb"></i>'}<span><b>${esc(n)}</b><small>${exHead ? `<i class="dot ${hot(w) ? 'hot' : 'warm'}"></i>${hot(w) ? 'Works it hardest' : 'Also works it'}` : warm && w ? [...new Set(w[0].map(groupName))].join(', ') : esc(m)}</small></span></button>`).join('')}</div>` + (hit.length ? '' : `<p class="dim">${own && !q ? 'Exercises you create are listed here.' : `Nothing called “${esc(q)}”. You can create it above.`}</p>`);
  }; sheet.exShow = show; show(); $('#xq').oninput = show; sheet.onsub = () => {};
}
const isKnown = n => [...Object.keys(FORMS), ...myEx().map(x => x.n)].find(k => k.toLowerCase() === n.toLowerCase());
function newOwn(name = '') { // your own exercise: a name, a group and what to write down
  const pick = onPick, tab = exTab, groups = [...Object.keys(EXERCISES), 'Warm-up', 'Other'], first = tab === 'warm' ? 'Warm-up' : exMuscle || 'Chest';
  openSheet('New exercise', `${field('on', 'Name', name, 'maxlength="60" placeholder="Like: Landmine twist"')}<div class="g2"><label>Group<select id="om">${groups.map(m => `<option ${m === first ? 'selected' : ''}>${m}</option>`).join('')}</select></label><label>What you track<select id="ou"><option value="r">Weight and reps</option><option value="s">Weight and seconds</option><option value="m">Cardio: time, speed, incline</option></select></label></div><button class="pri">Save to my exercises</button>`);
  const fit = () => $('#ou').value = F('om') === 'Cardio' ? 'm' : 'r'; fit(); $('#om').onchange = fit;
  sheet.onsub = () => {
    const n = F('on').trim().replace(/\s+/g, ' '), had = isKnown(n); if (!n) return toast('Name the exercise first'); if (had) return toast(`${had} is already in the library`);
    const x = { n, m: F('om'), u: F('ou') }, i = S.exercises.findIndex(o => o.n.toLowerCase() === n.toLowerCase()); if (i < 0) S.exercises.push(x); else S.exercises[i] = Object.assign(x, { n: S.exercises[i].n }); // one you took out before comes back
    const ok = save(); onPick = pick; exTab = tab; pick(x.n); if (ok) toast(`${x.n} saved to your exercises`);
  };
  if (!name) $('#on').focus();
}
const isWarmPick = n => exTab === 'warm' || noLoad(n);
const formSheet = (n, back) => openSheet(n, (back ? `<button type="button" class="sec" data-a="view" data-v="${esc(back)}">Back to the workout</button>` : '') + ( FORMS[n] ? `${formCard(n)}<p class="dim">The colours show where the effort is greatest. You can shift it towards one part of a muscle, but the other parts still work. A general guide, not coaching. Start light, and stop if something hurts.</p><button type="button" class="sec" data-a="graph" data-v="${esc(n)}">My progress on this</button>` : `<p class="dim">One of your own. Group: ${esc(muscle(n))}.</p><button type="button" class="sec" data-a="graph" data-v="${esc(n)}">My progress on this</button>${ownEx(n) && !ownEx(n).off ? `<button type="button" class="link" data-a="delown" data-v="${esc(n)}">Take out of my exercises</button>` : ''}`));
let draft;
function planEx(n, day) { // day: a planned day to add it to, instead of the workout on screen
  const warm = isWarmPick(n), c = countOf(n), bare = noBox(n) || !!day, p = last(n).filter(s => warm || s.t !== 'W'), top = p[0], once = warm || c === 'm', keys = c === 'm' && !day ? cardioKeys(n).filter(k => !CF[k][4]) : [];
  const mins = field('er', COUNT[c][0], top?.r || COUNT[c][2], 'inputmode="decimal"');
  openSheet(n, `${formCard(n)}${c === 'm' ? `<div class="g3">${mins}${keys.map(k => field('f' + k, CF[k][0](n), top?.[k] ? CF[k][1](top[k], n) : '', 'inputmode="decimal" placeholder="–"')).join('')}</div>` : `<div class="${bare ? 'g2' : 'g3'}">${field('es', 'Sets', p.length || (once ? 1 : 3), 'inputmode="numeric"')}${mins}${bare ? '' : field('ew', `Weight, ${S.set.unit}`, top?.w ? out(top.w) : '', 'inputmode="decimal" placeholder="0"')}</div>`}
  ${p.length ? `<p class="dim">Last time: ${esc(setsText(n, p))}</p>` : ''}<button class="pri">${day ? 'Add to this day' : 'Add to workout'}</button><p class="dim">${warm ? "Warm-ups go at the top and don't count towards your totals." : c === 'm' && !day ? 'You can add distance and calories when you finish.' : 'You can still change any set as you go.'}</p>`);
  sheet.onsub = () => {
    const k = c === 'm' ? 1 : Math.round(num(F('es'))), r = c === 'm' ? r1(num(F('er'))) : Math.round(num(F('er'))), w = $('#ew') && F('ew').trim() ? into(F('ew')) : null;
    if (k < 1 || k > 20) return toast('Choose 1 to 20 sets'); if (!r) return toast(`Enter the ${COUNT[c][0].toLowerCase()} first`);
    if (day) return addToDay(day, [n, k, r, ...(warm ? ['W'] : [])]);
    const more = Object.fromEntries(keys.filter(f => num(F('f' + f))).map(f => [f, CF[f][2](num(F('f' + f)), n)]));
    const x = { n, r, s: [...Array(k)].map(() => ({ w, r, ...more, ...(warm ? { t: 'W' } : {}) })) }, a = S.active.x, i = warm ? a.findIndex(x => !isWarm(x)) : -1;
    i < 0 ? a.push(x) : a.splice(i, 0, x); closeSheet(); changed(); $('#ex' + (i < 0 ? a.length - 1 : i))?.scrollIntoView({ block: 'center' });
  };
}
function routineSheet() {
  openSheet(draft.id ? 'Edit routine' : 'New routine', `${field('rn', 'Name', draft.n, '')}<div class="list">${draft.x.map((x, i) => `<div class="row"><span><b>${esc(x[0])}</b><small>${x[3] ? 'Warm-up, ' : ''}sets × ${COUNT[countOf(x[0])][1]}</small></span><input style="width:58px" inputmode="numeric" data-r="${i}.1" aria-label="Sets of ${esc(x[0])}" value="${x[1]}"><small>×</small><input style="width:58px" inputmode="numeric" data-r="${i}.2" aria-label="${COUNT[countOf(x[0])][0]} of ${esc(x[0])}" value="${x[2]}"><button type="button" class="ic" data-a="rmr" data-v="${i}" aria-label="Remove ${esc(x[0])}">${I.x}</button></div>`).join('') || '<p class="dim">Add your first exercise. Each one gets sets × reps.</p>'}</div>
  <button type="button" class="sec" data-a="addr">Add exercise</button><button class="pri">Save routine</button>${draft.id ? '<button type="button" class="link del" data-a="delr">Delete routine</button>' : ''}`);
  $('#rn').oninput = () => draft.n = F('rn');
  sheet.onsub = () => {
    if (!draft.n.trim()) return toast('Name the routine first'); if (!draft.x.length) return toast('Add an exercise first');
    const r = { id: draft.id || uid(), n: draft.n.trim(), x: draft.x.map(([n, s, r, t]) => [n, Math.min(20, Math.max(1, Math.round(num(s)))), Math.round(num(r)), ...(t ? [t] : [])]) }, i = S.routines.findIndex(x => x.id === r.id);
    i < 0 ? S.routines.push(r) : S.routines[i] = r; const ok = save(); closeSheet(); render(); if (ok) toast(`${r.n} saved in My routines`);
  };
}
const cleanSet = s => ({ w: s.w || 0, r: s.r, ...(s.t ? { t: s.t } : {}), ...Object.fromEntries(Object.keys(CF).filter(k => s[k]).map(k => [k, s[k]])) });
function editWorkout(id) { // opens a finished workout on the workout screen. One in progress waits in held
  const w = S.workouts.find(w => w.id === id), a = S.active; if (!w) return;
  if (a?.edit && a.id !== id) return toast('Save or cancel the workout you are editing first');
  if (!a?.edit) { const mins = w.end - w.at > 3e4 ? Math.max(1, Math.round((w.end - w.at) / 6e4)) : 0; S.active = { id, edit: 1, n: w.n, at: w.at, d: w.d, d0: w.d, mins, mins0: mins, long: Math.max(0, w.end - w.at), held: a, x: w.x.map(x => ({ n: x.n, r: x.s[0]?.r, s: structuredClone(x.s) })) }; }
  if (sheet.open) closeSheet(); view = 'train'; area = 'lift'; changed(); scrollTo(0, 0);
}
function swapLog(n) { // put a changed copy of a finished workout in place of the old one
  S.workouts = [...S.workouts.filter(o => o.id !== n.id), n].sort((p, q) => q.at - p.at); if (S.social?.sent && n.id in S.social.sent) S.social.sent[n.id] = 0; // 0: friends get the new version
}
function renameLog(id) {
  const w = S.workouts.find(w => w.id === id); if (S.active?.edit) return toast('Save or cancel the workout you are editing first');
  openSheet('Rename workout', `${field('rnm', 'Name', w.n, 'maxlength="100"')}<button class="pri">Save name</button><p class="dim">Only this workout changes. Your split keeps its own names.</p>`);
  sheet.onsub = () => { const n = F('rnm').trim(); if (!n) return toast('Type a name first'); const x = { ...w, n }; swapLog(x); changed(); showWorkout(x); if (n !== w.n) toast('Renamed', () => { swapLog(w); closeSheet(); }); }; $('#rnm').select();
}
function saveEdit() {
  const a = S.active, gap = a.x.findIndex(x => !x.s.length || x.s.some(s => !(s.r > 0)));
  if (!a.x.length) return toast('Add an exercise first, or cancel and delete the workout');
  if (gap >= 0) { $('#ex' + gap)?.scrollIntoView({ block: 'center' }); return toast(`${a.x[gap].n}: enter the ${COUNT[countOf(a.x[gap].n)][0].toLowerCase()}, or remove the empty one`); }
  const at = a.d === a.d0 ? a.at : +toDate(a.d) + (a.at - +toDate(a.d0)), was = S.workouts.find(w => w.id === a.id);
  const w = { id: a.id, n: a.n.trim() || was?.n || 'Workout', d: a.d, at, end: at + (a.mins === a.mins0 ? a.long : (a.mins || 0) * 6e4), x: a.x.map(x => ({ n: x.n, s: x.s.map(cleanSet) })) };
  swapLog(w); S.active = a.held || null; const ok = save(); render(); scrollTo(0, 0); showWorkout(w); if (ok) toast('Changes saved', was && (() => { swapLog(was); closeSheet(); }));
}
// The grey weight in an empty box: last time's for that set, else the one from the set before it today. Null when there is nothing to go on
const loaded = n => countOf(n) !== 'm' && !noBox(n) && !!(FORMS[n]?.gear || /leg press|hack squat|pendulum|leg extension|leg curl|thigh machine|seated calf|sled/i.test(n)); // lifts that make no sense without a weight
const isDrop = s => s?.t === 'D', wasSet = (x, j, l = last(x.n)) => isDrop(l[j]) === isDrop(x.s[j]) ? l[j] : undefined; // the same set last time. A drop set is only compared with a drop set
function lighter(n, w) { // about 20% off, on a weight you can load. Null when there is nothing to take off
  if (!(w > 0) || /assisted/i.test(n)) return null; const st = stepOf(n), W = out(w), v = r1(Math.min(Math.round(W * .8 / st) * st, W - st)); return v > 0 ? into(v) : null;
}
function greyW(x, j, l = last(x.n)) {
  const p = wasSet(x, j, l)?.w, d = isDrop(x.s[j]); let k = j - 1; if (!d) while (isDrop(x.s[k])) k--; // a normal set looks past the drop sets before it
  const b = x.s[k], from = b && (d || (b.t === 'W') === (x.s[j].t === 'W')) ? b.w ?? greyW(x, k, l) : null;
  if (d) return p > 0 && p < from ? p : lighter(x.n, from) ?? (from === 0 ? 0 : p ?? null);
  const up = from;
  return p || (p === 0 && FORMS[x.n]?.gear !== 'bar') ? p : up ?? null; // a barbell never weighs 0
}
const noW = (x, s) => s.w == null && loaded(x.n);
const askW = x => { $('#ex' + S.active.x.indexOf(x))?.scrollIntoView({ block: 'center' }); toast(`${x.n}: enter the weight first, or 0 for none`); };
function fillSet(x, s, j) { // boxes left empty take the grey numbers
  const p = wasSet(x, j); s.w ??= greyW(x, j); s.r ??= p?.r ?? (x.r || null); if (countOf(x.n) === 'm') for (const k of cardioKeys(x.n)) if (!CF[k][4]) s[k] ??= p?.[k]; return s;
}
const unticked = () => S.active.x.flatMap(x => x.s.map((s, j) => [x, s, j]).filter(([, s]) => !s.ok && s.r > 0)); // typed in, but never ticked
function askUnticked(l) {
  const one = l.length === 1, by = new Map; for (const [x, s, j] of l) by.set(x, [...(by.get(x) || []), fillSet(x, { ...s }, j)]);
  openSheet(one ? '1 set is not ticked' : `${l.length} sets are not ticked`, `<p>You typed ${one ? 'this set' : 'these sets'} in but didn't tick ${one ? 'it' : 'them'}. Did you do ${one ? 'it' : 'them'}?</p>
  <div class="list">${[...by].map(([x, s]) => `<div class="row"><span><b>${esc(x.n)}</b><small>${esc(setsText(x.n, s))}</small></span></div>`).join('')}</div>
  <button type="button" class="pri" data-a="finishall">Yes, count ${one ? 'it' : 'them'}</button>${S.active.x.some(x => x.s.some(s => s.ok)) ? `<button type="button" class="sec" data-a="finishsome">No, finish without ${one ? 'it' : 'them'}</button>` : ''}`);
}
function finish(sure) {
  if (S.active.edit) return saveEdit();
  const open = unticked(); if (sure !== true && open.length) return askUnticked(open);
  const a = S.active, x = a.x.map(x => ({ n: x.n, s: x.s.filter(s => s.ok && s.r > 0).map(cleanSet) })).filter(x => x.s.length);
  if (!x.length) return toast('Tick at least one set first');
  const w = { id: a.id, n: a.n, d: a.d || key(new Date(a.at)), at: a.at, end: a.at + (a.mins ? a.mins * 6e4 : a.d || !timing() ? 0 : elapsed(a)), x }, undo = changedPlan(a) && a.keep !== false && keepPlan(a), src = undo && planW(a.src).n;
  const was = records(), got = records([{ d: w.d, x }]), pr = [...got.keys()].filter(n => canBest(n) && was.has(n) && beatsSet(got.get(n), was.get(n))); // the same rule as the PRs page
  for (const o of a.x) { const m = mate(o); if (m && !S.supers.some(samePair(o.n, m.n))) S.supers.push([o.n, m.n]); }
  S.workouts.unshift(w); S.workouts.sort((a, b) => b.at - a.at); if (a.p) { S.plan = { ...plan(), done: { ...plan().done, [a.p]: a.id } }; at7 = null; } S.active = null; setRest(0); save(); render(); scrollTo(0, 0); showWorkout(w, pr, !a.d); if (undo) toast(`Your next ${src} days will use these exercises`, undo);
}
const workoutLine = w => `${fmt(w.d)} · ${minsText(w)}${tot(volume(w))} ${totalUnit()} lifted`;
const workoutSets = x => setsText(x.n, x.s, s => `${setText(x.n, s)}${s.t ? ` (${s.t === 'D' ? 'drop' : KIND[s.t]})` : ''}`);
function showWorkout(w, pr = [], fresh) { // fresh: it was finished just now
  const b = (a, t) => `<button type="button" class="sec" data-a="${a}" data-v="${esc(w.id)}">${t}</button>`, sets = sumBy(w.x, x => x.s.length), mins = w.end - w.at > 3e4 ? Math.max(1, Math.round((w.end - w.at) / 6e4)) : 0;
  openSheet(fresh ? `${w.n} done` : w.n, `${fresh ? `<div class="nums strk done3"><div><b class="num">${sets}</b><span>set${sets === 1 ? '' : 's'}</span></div><div><b class="num">${tot(volume(w))}</b><span>${totalUnit()} lifted</span></div>${mins ? `<div><b class="num">${mins}</b><span>minute${mins === 1 ? '' : 's'}</span></div>` : ''}</div>` : `<p class="dim">${workoutLine(w)}</p>`}${friends?.cheersFor(w.id) || ''}${pr.length ? `<p class="best">${I.cup}<b>New best: ${esc(pr.join(', '))}</b></p>` : ''}
  <div class="list">${w.x.map(x => `<div class="row"><span><b>${esc(x.n)}</b><small>${esc(workoutSets(x))}</small></span></div>`).join('')}</div>
  ${fresh ? `<button type="button" class="pri" data-a="close">Done</button><div class="btns">${b('wshare', 'Share')}${b('sendw', 'Send to a friend')}${b('editw', 'Edit')}</div>` : `<button type="button" class="pri" data-a="repeat" data-v="${esc(w.id)}">Do it again</button><div class="btns">${b('editw', 'Edit')}${b('rename', 'Rename')}${b('wshare', 'Share')}${b('sendw', 'Send to a friend')}${b('wtor', 'Save as routine')}</div><button type="button" class="link del" data-a="delw" data-v="${esc(w.id)}">Delete workout</button>`}`); sheet.pr = pr; sheet.fresh = fresh;
}
/* how the shared picture looks. bg: the fade behind it, or none for see-through. ink: the words */
const LOOKS = { sunset: ['Sunset', ['#ff7a1a', '#f72d80', '#6f31f5']], ocean: ['Ocean', ['#12b5c9', '#1f6fe0', '#2a2a9c']], forest: ['Forest', ['#3c9a5f', '#17694f', '#0b3236']], berry: ['Berry', ['#c2447e', '#7a2a78', '#2b174f']], night: ['Night', ['#1b1b20', '#0a0a0b']], steel: ['Steel', ['#6d7682', '#3c434d', '#1f2329']],
  paper: ['Paper', ['#faf7f1', '#efe9df'], '#1a1720'], blush: ['Blush', ['#ffe3d6', '#f8cfe0', '#d9ccf7'], '#2b1a3a'], clear: ['Transparent, white words', null], clearink: ['Transparent, black words', null, '#111'] };
const LAYS = [['top', 'Top lift'], ['list', 'List'], ['simple', 'Simple']], SHAPES = [['fit', 'Fit'], ['square', 'Square'], ['story', 'Story']];
const PICS = { kg: () => S.set.picKg !== false, tot: () => S.set.picTot ?? PICS.kg(), date: () => S.set.picDate !== false, time: () => S.set.picTime !== false, rings: () => !!S.set.picRings, // what is on it. The total follows the weights until it is chosen itself
  look: () => LOOKS[S.set.picLook] ? S.set.picLook : S.set.picClear ? 'clear' : 'sunset', lay: () => LAYS.some(l => l[0] === S.set.picLay) ? S.set.picLay : 'top', shape: () => SHAPES.some(l => l[0] === S.set.picShape) ? S.set.picShape : 'fit' };
const PICKEY = { kg: 'picKg', tot: 'picTot', date: 'picDate', time: 'picTime', rings: 'picRings', look: 'picLook', lay: 'picLay', shape: 'picShape' };
let picTab = 'look', photo = null; // photo: one of your own behind the words. It is only kept while the app is open
function picOpts() { // one row of choices at a time, so the page stays calm
  const chip = (k, v, n, on) => `<button type="button" data-a="picset" data-v="${k}.${v}" aria-pressed="${on}">${n}</button>`, pick = (k, l) => l.map(([v, n]) => chip(k, v, n, PICS[k]() === v)).join('');
  $('#ptabs').innerHTML = [['look', 'Colour'], ['lay', 'Layout'], ['shape', 'Shape'], ['show', 'Details']].map(([v, n]) => `<button type="button" data-a="pictab" data-v="${v}" aria-pressed="${v === picTab}">${n}</button>`).join('');
  $('#popts').className = picTab === 'look' ? 'chips looks' : 'chips'; $('#popts').innerHTML = {
    look: () => `<button type="button" class="ph" data-a="picphoto" aria-pressed="${!!photo}" aria-label="Your own photo">${I.pic}</button>` + Object.entries(LOOKS).map(([k, [n, bg, ink]]) => `<button type="button" data-a="picset" data-v="look.${k}" aria-pressed="${!photo && PICS.look() === k}" aria-label="${n}"${bg ? ` style="background:linear-gradient(135deg,${bg})"` : ` class="see" style="color:${ink || '#fff'}"`}>${bg ? '' : 'A'}</button>`).join(''),
    lay: () => pick('lay', LAYS), shape: () => pick('shape', SHAPES),
    show: () => [['kg', 'Weights'], ['tot', 'Total lifted'], ['date', 'Date'], ['time', 'Time'], ['rings', 'Rings']].map(([k, n]) => chip(k, '', n, PICS[k]())).join('') }[picTab]();
}
function picSet(v) {
  const [k, c] = v.split('.'); if (k === 'look') photo = null; S.set[PICKEY[k]] = c || !PICS[k](); save(); const at = $('#popts').scrollLeft; picOpts(); $('#popts').scrollLeft = at; paintWorkout();
}
function picPhoto() {
  const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
  f.onchange = async () => { const own = sheet.w, l = f.files[0], url = l && URL.createObjectURL(l); if (!l) return; const im = new Image; im.src = url;
    try { await im.decode(); const k = Math.min(1, 2160 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); photo = c; if (sheet.w === own && $('#popts')) { picOpts(); paintWorkout(); } } catch { toast('That photo could not be opened'); } URL.revokeObjectURL(url); };
  f.hidden = true; $('.popt').append(f); f.click(); // iPhones can lose a file box that is not on the page
}
function workoutPic(w, pr = []) {
  openSheet('Share workout', `<div id="rp" class="fit"></div><div class="popt"><div class="seg tabs" id="ptabs" role="group" aria-label="What to change"></div><div id="popts"></div></div>
  <button type="button" class="pri" data-a="picshare">Share</button><div class="g2"><button type="button" class="sec" data-a="piccopy">Copy picture</button><button type="button" class="sec" data-a="trylink">Copy link</button></div>
  <p class="dim">The link lets friends try this workout, without your weights. Paste it in a message, or in your story with a Link sticker.</p><button type="button" class="link back" data-a="wback" data-v="${esc(w.id)}">${I.left}Back to the workout</button>`);
  sheet.pr = pr; sheet.w = w; picOpts(); paintWorkout();
}
async function copyPic() {
  if (!sheet.pic) return; try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': sheet.pic.file })]); toast('Picture copied'); } catch { toast('Press and hold the picture to copy it'); }
}
/* a link that carries a workout: its name, exercises, sets and reps. Never weights. It sits after the #, so it is not sent to any server */
const tryUrl = c => new URL(TEST ? '..' : '.', document.baseURI).href + '#try=' + c, tryLink = w => tryUrl(enc(bare(w)));
const enc = o => btoa(Array.from(new TextEncoder().encode(JSON.stringify(o)), c => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = t => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
const bare = w => [w.n, w.x.map(e => { // only the working sets, unless it is all warm-up, with the reps used most
  const warm = isWarm(e), l = warm ? e.s : e.s.filter(s => s.t !== 'W'), o = FORMS[e.n] ? null : ownEx(e.n); const c = q => l.filter(s => s.r === q).length, reps = l.map(s => s.r).sort((a, b) => c(b) - c(a))[0]; return [e.n, l.length, reps, warm ? 1 : 0, ...(o ? [o.m, countOf(e.n)] : [])]; })];
function readTry(t) { // anyone can write such a link, so everything in it is checked. Gives null if it is not a workout
  try { return tryOf(dec(t.match(/#try=([\w-]{4,20000})/)[1])); } catch { return null; }
}
const okName = (v, max) => { if (typeof v !== 'string' || !v.trim() || v in {}) throw 0; return v.trim().slice(0, max); };
const ownOf = (n, m, u) => ({ n, m: [...Object.keys(EXERCISES), 'Warm-up'].includes(m) ? m : 'Other', u: ['r', 's', 'm'].includes(u) ? u : 'r' });
function tryOf([n, l]) { // throws if it is not a workout
    const int = (v, max) => { if (!(v > 0)) throw 0; return Math.min(max, Math.max(1, Math.round(v))); }, own = [];
    if (!l.length || l.length > 60) throw 0;
    const x = l.map(([e, k, c, warm, m, u]) => { const q = okName(e, 100); if (!FORMS[q] && !ownEx(q) && !own.some(o => o.n === q)) own.push(ownOf(q, m, u)); return [q, int(k, 20), int(c, 9999), ...(warm ? ['W'] : [])]; });
    return { n: okName(n, 100), x, own };
}
function trySheet(t) { // someone else's workout, opened from their link
  const unit = n => COUNT[t.own.find(o => o.n === n)?.u || countOf(n)][1], k = t.x.reduce((a, e) => a + e[1], 0), app = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  openSheet(t.n, `<p class="dim">Shared workout · ${plural(t.x.length, 'exercise')} · ${plural(k, 'set')}</p><div class="list">${t.x.map(([n, s, c, warm]) => `<div class="row"><span><b>${esc(n)}</b><small>${warm ? 'Warm-up, ' : ''}${s} × ${c} ${unit(n)}</small></span></div>`).join('')}</div>
  <button type="button" class="pri" data-a="trystart">Try it now</button><button type="button" class="sec" data-a="trysave">Save to my routines</button><p class="dim">You choose your own weights.</p>${t.foot || ''}
  ${app || S.workouts.length ? '' : `<h3>Is ${APP} on your Home Screen?</h3><p class="dim">Copy this workout, open the app from your Home Screen, then go to Workout builder and tap Add a shared workout.</p><button type="button" class="sec" data-a="trycopy">Copy for the app</button>`}`); sheet.try = t;
}
async function sendSheet(g) { // to a friend or a group. Never your weights
  if (!g) return; if (!friends) await loadFriends(); if (!friends) return toast('This needs a connection'); friends.sendTo(g);
}
/* what friends can send each other. Packed as [kind, name, ...]. It comes from other people, so readGift checks everything */
const KINDS = { w: 'Workout', m: 'Meal', s: 'Split', e: 'Exercise' };
const asW = r => ({ n: r.n, x: r.x.map(([n, s, k, t]) => ({ n, s: [...Array(+s || 1)].map(() => ({ r: +k || 1, ...(t ? { t } : {}) })) })) });
const gift = { w: w => ['w', ...bare(w)], m: m => ['m', m.n, m.x.map(x => [x.n, x.d, r1(x.k), r1(x.p), r1(x.c), r1(x.f)])], e: n => { const o = FORMS[n] ? null : ownEx(n); return ['e', n, ...(o ? [o.m, o.u] : [])]; },
  s: p => { const ids = [...new Set(p.days)].filter(id => id && findW(id)); return ['s', p.n, p.days.map(id => ids.indexOf(id) + 1), ids.map(id => bare(asW(planW(id))))]; } };
function readGift(code) {
  try {
    const [k, n, a, b] = dec(code), g = { k, n: okName(n, 100) };
    if (k === 'w') return { k, ...tryOf([n, a]) };
    if (k === 'e') return FORMS[g.n] || ownEx(g.n) ? { ...g, own: [] } : { ...g, own: [ownOf(g.n, a, b)] };
    if (k === 'm') { if (!a.length || a.length > 60) throw 0; return { ...g, x: a.map(([n, d, ...v]) => { const [k, p, c, f] = v.slice(0, 4).map(v => Math.min(99999, Math.max(0, +v || 0))); return { n: okName(n, 100), d: String(d || '1 serving').slice(0, 60), k, p: p || 0, c: c || 0, f: f || 0 }; }) }; }
    if (k === 's') { const l = b.slice(0, 7).map(tryOf); if (a.length !== 7 || !a.some(Boolean)) throw 0; return { ...g, l, days: a.map(i => { if (i && !l[i - 1]) throw 0; return i ? i - 1 : -1; }) }; }
  } catch {} return null;
}
const giftSub = g => g.k === 'm' ? macroLine(g.x) : g.k === 's' ? `${g.days.filter(d => d >= 0).length} days a week: ${[...new Set(g.days)].filter(d => d >= 0).map(d => g.l[d].n).join(', ')}` : g.k === 'e' ? g.own[0]?.m || muscle(g.n) : `${plural(g.x.length, 'exercise')}: ${g.x.map(x => x[0]).join(', ')}`;
function giftSheet(g, foot = '') { // open something a friend sent
  if (g.k === 'w') { g.foot = foot; g.link = tryUrl(enc(bare(asW(g)))); return trySheet(g); }
  const new1 = g.k === 'e' && g.own.length;
  openSheet(g.n, (g.k === 'm' ? `<p class="dim">${macroLine(g.x)}</p><div class="list">${g.x.map(x => `<div class="row"><span><b>${esc(x.n)}</b><small>${esc(x.d)}</small></span><b>${kcal(x.k)}</b></div>`).join('')}</div><button type="button" class="pri" data-a="giftuse" data-v="add">Add to my food log</button><button type="button" class="sec" data-a="giftuse">Save to my meals</button>`
    : g.k === 's' ? `<div class="list">${g.days.map((d, i) => `<div class="row"><span><b>Day ${i + 1}: ${d < 0 ? 'Rest' : esc(g.l[d].n)}</b>${d < 0 ? '' : `<small>${esc(g.l[d].x.map(x => x[0]).join(', '))}</small>`}</span></div>`).join('')}</div><button type="button" class="pri" data-a="giftuse">Use this split</button><p class="dim">It replaces your current split. Your workout logs are kept.</p>`
    : new1 ? `<p>Your friend made this exercise. Group: ${esc(g.own[0].m)}.</p><button type="button" class="pri" data-a="giftuse">Save to my exercises</button>` : `${formCard(g.n)}<p class="dim">This one is in your exercise library.</p>`) + foot); sheet.gift = g;
}
function giftUse(v) {
  const g = sheet.gift;
  if (g.k === 'e') { keepOwn(g); const ok = save(); closeSheet(); if (ok) toast(`${g.n} saved to your exercises`); return; }
  if (g.k === 'm') { const same = S.meals.find(m => m.n === g.n && JSON.stringify(m.x.map(x => [x.n, x.k])) === JSON.stringify(g.x.map(x => [x.n, x.k]))), m = same || { id: uid(), n: g.n, x: g.x.map(x => ({ id: uid(), ...x })) };
    if (!same) { S.meals.unshift(m); if (!save()) return; } if (v === 'add') { date = key(); hour = nowHour(); return mealSheet(m.id); } closeSheet(); return toast(same ? 'Already in your meals' : `${g.n} saved to your meals`); }
  const was = S.plan, had = S.routines, ids = g.l.map(t => { keepOwn(t); const x = JSON.stringify(t.x), r = allW().find(r => r.n === t.n && JSON.stringify(r.x) === x && !S.plan?.edit?.[r.id]); if (r) return r.id; const id = uid(); S.routines = [...S.routines, { id, n: t.n, x: t.x }]; return id; }), days = g.days.map(d => d < 0 ? '' : ids[d]), pre = PLANS.find(p => p[2].join() === days.join());
  S.plan = { id: pre ? pre[0] : 'own', n: pre ? pre[1] : g.n, days, done: {}, edit: was?.edit || {} }; at7 = null; closeSheet(); view = 'train'; area = 'lift'; changed(); scrollTo(0, 0); toast(`${g.n} is your split now`, () => { S.plan = was; S.routines = had; at7 = null; });
}
function giftList(k) { // what you have to send: [name, line under it, make it]
  const u = l => l.filter((g, i) => l.findIndex(o => o[0] === g[0]) === i), W = (r, t) => [r.n, t, () => gift.w(asW(r))];
  if (k === 'm') return [...S.meals.map(m => [m.n, macroLine(m.x), () => gift.m(m)]), ...Object.entries(day(key()).e.reduce((o, x) => ((o[hourOf(x)] ||= []).push(x), o), {})).map(([h, l]) => [mealName(l), `Today, ${hourName(+h)} · ${macroLine(l)}`, () => gift.m({ n: mealName(l), x: l })])];
  if (k === 's') { const p = plan(); return [...(S.plan && !going() ? [[p.n, 'Your split', () => gift.s(p)]] : []), ...PLANS.filter(x => x[0] !== S.plan?.id).map(([, n, d, lv]) => [n, `Ready-made, ${LEVELS[lv - 1][1].toLowerCase()}`, () => gift.s({ n, days: d })])]; }
  return u([...S.routines.map(r => W(r, 'Your routine')), ...(S.plan ? [...new Set(plan().days)].filter(id => id && findW(id)).map(id => W(planW(id), 'In your split')) : []), ...S.workouts.slice(0, 20).map(w => [w.n, `Finished ${short(w.d)}`, () => gift.w(w)])]);
}
const keepOwn = t => { for (const o of t.own) if (!ownEx(o.n)) S.exercises.push(o); };
function trySave() {
  const t = sheet.try, same = S.routines.some(q => q.n === t.n && JSON.stringify(q.x) === JSON.stringify(t.x)); if (same) return toast('Already in your routines');
  keepOwn(t); S.routines.push({ id: uid(), n: t.n, x: t.x }); const ok = save(); closeSheet(); render(); if (ok) toast(`${t.n} saved in My routines`);
}
function tryPaste() {
  openSheet('Add a shared workout', `${field('tl', 'Link', '', 'placeholder="Paste the link here"')}<button class="pri">Open workout</button>`);
  sheet.onsub = () => { const t = readTry(F('tl')); t ? trySheet(t) : toast('That is not a workout link. Copy it again and paste all of it.'); }; $('#tl').focus();
}
async function copyLink(l, said) {
  try { await navigator.clipboard.writeText(l); toast(said); } catch { openSheet('Copy this link', `<p class="dim">Press and hold the link to copy it.</p>${field('cl', 'Link', l, 'readonly')}`); $('#cl').select(); }
}
function openTry() { // true if the app was opened from a workout link
  if (!location.hash.startsWith('#try=')) return false; const h = location.hash, t = readTry(h); history.replaceState(null, '', location.pathname + location.search);
  if (!t) { toast('That workout link is broken. Ask for it again.'); return false; } t.link = location.href + h; trySheet(t); return true;
}
const topSet = w => w.x.filter(e => !noLoad(e.n) && !/assisted/i.test(e.n)).flatMap(e => e.s.filter(s => s.w > 0 && s.t !== 'W').map(s => ({ n: e.n, ...s }))).sort((a, b) => b.w - a.w || b.r - a.r)[0];
const dashed = l => { const a = Math.min(...l), b = Math.max(...l); return a === b ? `${a}` : `${a}–${b}`; };
async function paintWorkout() { // with weights and total off, nothing on it says how much was lifted
  const { w, pr } = sheet, kg = PICS.kg(), sum = PICS.tot() && volume(w) > 0, [, bg, ink = '#fff'] = photo ? [] : LOOKS[PICS.look()], clear = !photo && !bg, lay = PICS.lay(), run = ++camRun, box = $('#rp'); sheet.pic = null; box.classList.toggle('clear', clear);
  if (box.firstChild) box.firstChild.style.opacity = .4; else box.innerHTML = '<p class="dim">Making your picture…</p>';
  await Promise.all([400, 500, 600].map(b => document.fonts.load(`${b} 40px Lexend`))).catch(() => {}); if (run !== camRun) return;
  const cv = document.createElement('canvas'), x = cv.getContext('2d'), W = 1080, P = 88, IN = W - P * 2, font = (z, b) => `${b} ${z}px Lexend, system-ui, sans-serif`, soft = clear ? ink : ink + (ink.length < 7 ? 'd' : 'd0'), ops = []; let y = 84;
  const wide = (t, z, b) => { x.font = font(z, b); return x.measureText(t).width; };
  const put = (t, px, z, b, c, lh, a = 'left') => { const at = y + lh / 2; ops.push(() => { x.font = font(z, b); x.fillStyle = c; x.textAlign = a; x.fillText(t, px, at); }); };
  const wrap = (t, z, b, max) => { const fits = l => wide(l, z, b) <= max, lines = []; let l = ''; // splits a word only when it is too wide by itself
    for (const word of t.split(' ')) { if (fits(l ? `${l} ${word}` : word)) { l = l ? `${l} ${word}` : word; continue; } if (l) lines.push(l); l = ''; for (const ch of word) { if (l && !fits(l + ch)) { lines.push(l); l = ''; } l += ch; } } return [...lines, l]; };
  const block = (t, z, b, c, max, lh) => { for (const l of wrap(t, z, b, max)) { put(l, P, z, b, c, lh); y += lh; } };
  const day = PICS.date() ? fmt(w.d) : '', mins = PICS.time() ? minsText(w).replace(' · ', '') : '', total = `${tot(volume(w))} ${totalUnit()}`, top = lay !== 'list' && kg && topSet(w), list = lay === 'list';
  if (list) { block(w.n, 84, 600, ink, IN, 98); y += 8; const sub = [day, mins, sum ? `${total} total` : ''].filter(Boolean).join(' · '); if (sub) block(sub, 34, 400, soft, IN, 48); y += 64; }
  else {
    if (day) put(day, W - P, 32, 400, soft, 50, 'right'); block(w.n, 38, 600, ink, IN - (day ? wide(day, 32, 400) + 40 : 0), 50); y += 72;
    const n = w.x.reduce((t, e) => t + e.s.length, 0), u = top && countOf(top.n);
    const [over, big, unit, under] = top ? [top.n, `${out(top.w)}`, S.set.unit, `${top.r} ${u === 'r' && top.r === 1 ? 'rep' : COUNT[u][1]}`] : sum ? ['Total lifted', tot(volume(w)), totalUnit(), mins] : [plural(w.x.length, 'exercise'), `${n}`, n === 1 ? 'set' : 'sets', mins];
    block(over, 38, 500, ink, IN, 50); let z = 270; const both = () => wide(big, z, 600) + z * .08 + wide(unit, z * .3, 500); while (both() > IN) z -= 4;
    { const at = y + 226, a = wide(big, z, 600), q = z; ops.push(() => { x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillStyle = ink; x.font = font(q, 600); x.fillText(big, P - q * .05, at); x.font = font(q * .3, 500); x.fillText(unit, P + a + q * .03, at); x.textBaseline = 'middle'; }); } y += 258;
    if (under) block(under, 38, 500, ink, IN, 50); if (pr.length) { y += 8; block(`New best: ${pr.join(', ')}`, 32, 500, ink, IN, 44); } y += lay === 'simple' ? 18 : 72;
  }
  const rows = w.x.map(e => { const l = isWarm(e) ? e.s : e.s.filter(s => s.t !== 'W'), c = countOf(e.n), load = l.map(s => out(s.w)).filter(v => v > 0), m = c === 'm' ? sumBy(l, s => s.m || 0) : 0, reps = dashed(l.map(s => s.r)); // warm-up sets would stretch the range
    return [e.n, `${reps} ${c === 'r' && reps === '1' ? 'rep' : COUNT[c][1]}`, m ? CF.m[3](m, e.n) : kg && load.length ? `${dashed(load)} ${S.set.unit}` : '']; });
  const last = Math.max(...rows.map(q => wide(q[2], 32, 600))), mid = Math.max(...rows.map(q => wide(q[1], 32, 400))), c2 = W - P - (last ? last + 44 : 0), room = c2 - mid - 40 - P;
  if (lay !== 'simple') for (const [t, a, b] of rows) { put(a, c2, 32, 400, soft, 46, 'right'); if (b) put(b, W - P, 32, 600, ink, 46, 'right'); block(t, 32, 500, ink, room, 46); y += list ? 30 : 18; }
  const end = list ? '' : [top && sum ? `${total} total` : '', top ? mins : ''].filter(Boolean).join(' · '), H = y + 168, foot = H - 104;
  const F = { square: W, story: 1920 }[PICS.shape()] || H, fit = Math.min(1, F / H), k = Math.min(1, 12000 / F); cv.width = Math.round(W * k); cv.height = Math.round(F * k); x.scale(k, k); // iPhones can't draw endlessly tall pictures
  const fade = (l, ...to) => { const g = x.createLinearGradient(...to); l.forEach((c, i) => g.addColorStop(i / (l.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, W, F + 1); };
  if (photo) { const q = Math.max(W / photo.width, F / photo.height), a = photo.width * q, b = photo.height * q; x.drawImage(photo, (W - a) / 2, (F - b) / 2, a, b); fade(['#0006', '#000a'], 0, 0, 0, F); } else if (bg) fade(bg, 0, 0, W, F);
  if (PICS.rings()) { x.strokeStyle = ink; x.lineWidth = 26; for (let i = 0; i < 7; i++) { x.globalAlpha = .2 - i * .024; x.beginPath(); x.arc(W - 90, F - 60, 120 + i * 95, 0, 7); x.stroke(); } x.globalAlpha = 1; }
  if (clear) { x.shadowColor = ink === '#fff' ? '#0009' : '#fff9'; x.shadowBlur = 18 * k; } // keeps the words readable on any photo
  x.translate(W * (1 - fit) / 2, (F - H * fit) / 2); x.scale(fit, fit); x.textBaseline = 'middle';
  drawMark(x, P, foot - 20, 40, ink);
  y = foot - 20; put(APP, P + (KB ? 46 : 76), 28, 600, ink, 40); if (end) put(end, W - P, 28, 500, soft, 40, 'right'); ops.forEach(f => f());
  showPic(cv, w.n, `${w.n} workout picture`, '', run);
}

/* ---------- settings: a list of pages that slide in over each other ---------- */
const slideIn = c => { const f = sheet.firstElementChild; f.classList.add(c); f.onanimationend = e => { if (e.target === f) f.classList.remove(c); }; };
const toggle = (id, on, off, t, d) => `<label class="row switch"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" role="switch" id="${id}" ${on ? 'checked' : ''} ${off ? 'disabled' : ''}></label>`;
const split = (a, t, d, v = '') => `<button type="button" class="split" data-a="${a}" data-v="${v}"><span><b>${t}</b><small>${d}</small></span>${I.right}</button>`;
const backY = {}; // how far down each settings page was, so Back returns to the same spot
function subpage(title, html, back = ['unsocial', 'Settings'], from = 'fromright') {
  const h = sheet.open ? sheet.offsetHeight : 0;
  if (!h) backY[back[0]] = 0; else if (sheet.querySelector('h2').textContent === back[1]) backY[back[0]] = sheet.scrollTop;
  openSheet(title, `<button type="button" class="link back" data-a="${back[0]}">${I.left}${back[1]}</button>${html}`);
  if (h) { sheet.firstElementChild.style.minHeight = h - 2 + 'px'; slideIn(from); }
}
function numberBoxes(boxes) { // saved at once. An empty box, or 0 calories, keeps the last number
  const s = S.set; sheet.onsub = closeSheet;
  sheet.firstElementChild.oninput = e => { const t = e.target, k = boxes[t.id], n = Math.round(num(t.value)); if (!k || !/\d/.test(t.value) || (k === 'kcal' && !n)) return; s[k] = n; if (k !== 'rest') s.done = 1; changed(); };
  sheet.firstElementChild.addEventListener('change', e => { const k = boxes[e.target.id]; if (k) e.target.value = s[k]; });
}
function settings() {
  const s = S.set;
  openSheet('Settings', `<div class="setlist">${split('menu', 'Menu and pages', 'Choose your tabs and what shows on them')}${split('hello', 'Find my split', 'Workouts for your level and week')}${split('lifting', 'Workouts', 'Time, rest timer, weight tips')}${shown('day') ? split('targets', 'Food targets', 'Calories, protein, carbs and fat') : ''}${split('social', 'Friends and sharing', 'What friends see, and PR updates')}${split('units', 'Units', `${s.unit === 'kg' ? 'Kilograms' : 'Pounds'} and ${s.miles ? 'miles' : 'kilometres'}`)}${split('backups', 'Backup', cloudLine())}${split('suggest', 'Suggestions', 'Say what to fix or add')}${split('tour', 'Show me around', 'A short tour of the app')}${split('about', 'About', "What's new, and where food data comes from")}</div>
  ${TEST || friends?.tester() ? `<h3>Version</h3>${tabs('ver', TEST ? 'test' : 'live', [['live', 'Live'], ['test', 'Test']]).replaceAll('<button', '<button type="button"')}<p class="dim">${TEST ? 'You are trying changes on a copy of your logs. Nothing you log here is kept, and Friends is look-only.' : 'Only you see this. Test shows new changes first, on a copy of your logs.'}</p>${TEST ? '<button type="button" class="sec" data-a="example">Add example logs</button>' : ''}` : ''}`);
}
/* which tabs are in the menu, which one opens first, and what shows on each page */
const setShown = (k, on) => { const l = (S.set.hide || []).filter(x => x !== k); S.set.hide = on ? l : [...l, k]; changed(); };
function menuRest() {
  const on = TABS.filter(t => shown(t[0]));
  $('#mrest').innerHTML = `${on.length > 1 ? `<h3>Open the app on</h3><div class="seg">${on.map(([v, n]) => `<button type="button" data-a="first" data-v="${v}" aria-pressed="${v === home()}">${n}</button>`).join('')}</div>` : ''}
  <h3>What shows on each page</h3><div class="setlist">${on.filter(t => PARTS[t[0]]).map(([v, n]) => split('parts1', n, PARTS[v].filter(p => p[0] !== 'rank' || shown('friends')).map(p => p[1]).join(', '), v)).join('')}</div>`;
}
function menuPage(from) {
  subpage('Menu and pages', `<h3>Tabs in the menu</h3><div class="list">${TABS.map(([v, n, , d]) => toggle('h-' + v, shown(v), v === 'train', n, d)).join('')}</div>
  <p class="dim">Turning something off only hides it. Your logs are kept, and sharing with friends has its own switch.</p><div id="mrest" class="stack"></div>`, undefined, from);
  menuRest(); sheet.firstElementChild.onchange = e => { const k = e.target.id.slice(2); setShown(k, e.target.checked); menuRest(); };
}
function partsPage(v) {
  const l = PARTS[v].filter(p => p[0] !== 'rank' || shown('friends')), off = k => k === 'check' && !shown('kg');
  subpage(TABS.find(t => t[0] === v)[1], `<div class="list">${l.map(([k, n, d]) => toggle('h-' + k, shown(k) && !off(k), off(k), n, d)).join('')}</div><p class="dim">Turning something off only hides it. Your logs are kept.</p>`, ['menuback', 'Menu and pages']);
  sheet.firstElementChild.onchange = e => { setShown(e.target.id.slice(2), e.target.checked); const c = $('#h-check'); if (c) { c.disabled = off('check'); c.checked = shown('check') && !off('check'); } };
}
function targets() {
  const s = S.set;
  subpage('Food targets', `<div class="g2">${field('sk', 'Calories a day', s.kcal)}${field('sp', 'Protein, g', s.p)}${field('sc', 'Carbs, g', s.c)}${field('sf', 'Fat, g', s.f)}</div><p class="dim">Changes are saved as you make them.</p><button type="button" class="sec" data-a="calc">Work out my targets</button>`);
  numberBoxes({ sk: 'kcal', sp: 'p', sc: 'c', sf: 'f' });
}
function units() {
  const s = S.set, opt = (v, t, on) => `<option value="${v}" ${on ? 'selected' : ''}>${t}</option>`;
  subpage('Units', `<label>Weight<select id="su">${opt('lb', 'Pounds', s.unit !== 'kg')}${opt('kg', 'Kilograms', s.unit === 'kg')}</select></label><label>Distance and speed<select id="sm">${opt('', 'Kilometres', !s.miles)}${opt('1', 'Miles', s.miles)}</select></label><label>Weight totals<select id="st">${opt('', 'Same as weight', !s.tonnes)}${opt('1', 'Tonnes', s.tonnes)}</select></label><p class="dim">Your logs are converted, so you can switch any time.</p>`);
  $('#su').onchange = e => { s.unit = e.target.value; changed(); };
  $('#st').onchange = e => { s.tonnes = !!e.target.value; changed(); };
  $('#sm').onchange = e => { s.miles = !!e.target.value; changed(); };
}
/* the automatic backup lives in friends.js, next to the login. This phone's side of it is kept apart from the logs */
const cloud = () => { try { return JSON.parse(localStorage.getItem(KEY + '.cloud')) || {}; } catch { return {}; } };
const setCloud = o => { const was = !!cloud().on; try { localStorage.setItem(KEY + '.cloud', JSON.stringify({ ...cloud(), ...o })); } catch {} if (was !== !!cloud().on && view === 'train' && !S.active) render(); }; // the reminder on Train goes or comes back
const cloudWhen = t => { const d = key(new Date(t)); return `${d >= shift(key(), -1) ? dayName(d).toLowerCase() : `on ${short(d)}`} at ${new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`; };
const cloudLine = () => { const c = cloud(); return c.hold ? 'Paused, needs your choice' : !c.on ? 'Save or restore your logs' : c.err ? 'Automatic, but the last try did not work' : c.at ? `Automatic, last saved ${cloudWhen(c.at)}` : 'Automatic'; };
const paintCloud = () => { const b = $('#cloud'); if (b) b.innerHTML = friends ? friends.cloudHtml() : friendsErr ? '<p class="dim">This needs a connection.</p><button type="button" class="sec" data-a="cl" data-v="load">Try again</button>' : '<p class="dim">Loading…</p>'; };
const replaceAll = n => { S = n; broken = false; at7 = tday = null; save(); if (sheet.open) closeSheet(); render(); };
function backups() {
  subpage('Backup', `<h3>Automatic backup</h3><div id="cloud" class="stack"></div><h3>Backup file</h3><p class="dim">Save a copy yourself, to keep in Files or send to another phone.</p>
  <div class="g2"><button type="button" class="sec" data-a="backup">Save a file</button><label class="sec" style="border-radius:16px;padding:10px;text-align:center;color:var(--ink);font-size:16px;cursor:pointer">Restore a file<input id="restore" type="file" accept=".json,application/json" style="position:absolute;width:1px;height:1px;min-height:0;opacity:0"></label></div>`, wel ? ['welback', 'Back'] : undefined);
  paintCloud(); if (!friends) loadFriends().then(paintCloud);
  $('#restore').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const n = load(await f.text()); if (!confirm(`Replace everything in the app with this backup? It has ${Object.keys(n.days).length} days and ${n.workouts.length} workouts.`)) return; replaceAll(n); toast('Backup restored'); }
    catch { toast(`That file is not a ${APP} backup`); }
  };
}
const about = () => subpage('About', `<button type="button" class="sec" data-a="news">What's new</button><h3>Food data</h3>
  <p class="dim">Packaged products come from <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener" style="color:inherit">Open Food Facts</a>, under the Open Database License. A scan or online search sends them only the barcode or the words you typed. Generic foods come from the USDA National Nutrient Database, release 28.</p>`);
function lifting() {
  const s = S.set, on = timing();
  subpage('Workouts', `${field('sr', 'Rest timer, seconds', s.rest, 'inputmode="numeric"')}
  <div class="list">${toggle('stips', s.tips !== false, false, 'Suggest my next weight', 'A tip on each exercise, from your last sessions.')}
  ${toggle('sawake', s.awake !== false, false, 'Keep the screen on', 'Your phone stays awake during a workout.')}
  ${toggle('stimed', on, false, 'Time my workouts', 'A clock runs from when you start until you finish. When off, you can still type the time in yourself.')}
  ${toggle('srestin', s.restIn !== false, !on, 'Count rest between sets', 'When off, the clock stops when you tick a set and goes on when you tap Start set. If you forget to tap, the app works it out from your reps.')}</div>
  <p class="dim">Changes are saved as you make them. You can change a workout's time when you finish it, or later with Edit in Workout logs.</p>`);
  numberBoxes({ sr: 'rest' });
  for (const [id, k] of [['stips', 'tips'], ['sawake', 'awake'], ['stimed', 'timed'], ['srestin', 'restIn']]) $('#' + id).onchange = e => { s[k] = e.target.checked; if (k === 'timed') $('#srestin').disabled = !s.timed; changed(); };
}
function social() {
  const c = S.social, off = c && !c.on;
  subpage('Friends and sharing', `${c ? `${off ? '<p class="dim">You are not sharing workouts with friends, so these do nothing for now. You can turn sharing on in your friends account.</p>' : ''}
  <div class="list">${toggle('swt', c.weights !== false, off, 'Share my weights', 'Friends see how much you lifted, in your workouts and in the PR ranking. When off, they still see your exercises and reps.')}
  ${toggle('spr', c.pr, off, 'Update my friends when I hit a PR', 'They get a very small pop-up when they open the app after you beat your best squat, bench press or deadlift.')}</div>
  ${friends?.signedIn() ? '<button type="button" class="sec" data-a="fr" data-v="account">Friends account and sharing</button>' : ''}` : '<p>Add friends first. Then you choose here if they see your weights, and if they hear about your PRs.</p><button type="button" class="pri" data-a="tofriends">Go to Friends</button>'}
  ${TEST ? '<button type="button" class="sec" data-a="prdemo">Show an example pop-up</button><p class="dim">Nothing is sent to friends from Test.</p>' : ''}`);
  if (!c) return;
  $('#swt').onchange = e => { c.weights = e.target.checked; save(); }; // friends.js sends the shared workouts again, with or without weights
  $('#spr').onchange = e => { const on = e.target.checked; if (!on) for (const w of S.workouts) if (w.end >= c.prAt && w.id in c.sent) c.sent[w.id] = 0; c.pr = on; if (on) c.prAt = Date.now(); save(); }; // off: takes the news back
}
/* suggestions: anyone signed in can send one, only the owner can read them all. Sending and reading are in friends.js */
const URGE = ['Not rated', 'Nice to have', 'Would help', 'Gets in my way', 'Hard to use the app', 'Needs fixing now'];
let sug = { t: '', u: 0 }; // what is being written, kept if the page is closed before sending
const paintUrge = () => { $('#sgu').innerHTML = `<div class="seg" role="group" aria-label="How urgent, from 1 to 5">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-a="urge" data-v="${n}" aria-pressed="${n === sug.u}">${n}</button>`).join('')}</div><p class="dim" role="status">${sug.u ? URGE[sug.u] : '1 is nice to have, 5 needs fixing now.'}</p>`; };
const paintSuggest = () => { const b = $('#sgo'); if (b) b.innerHTML = friends ? friends.suggestHtml() : friendsErr ? '<p class="dim">This needs a connection.</p><button type="button" class="sec" data-a="sgload">Try again</button>' : '<p class="dim">Loading…</p>'; };
function suggest(from) {
  subpage('Suggestions', `<label>What should be fixed or added?<textarea id="sgt" rows="5" maxlength="1000">${esc(sug.t)}</textarea></label><h3>How urgent is it?</h3><div id="sgu" class="stack"></div><div id="sgo" class="stack"></div>`, undefined, from);
  $('#sgt').oninput = e => { sug.t = e.target.value; }; paintUrge(); paintSuggest(); if (!friends) loadFriends().then(paintSuggest);
  sheet.onsub = () => friends?.sendSuggestion();
}
function unsocial() { settings(); sheet.scrollTop = backY.unsocial || 0; slideIn('fromleft'); }
const newBig3 = w => { // which of the three lifts were beaten in this workout. The first time doing one is not a record
  const was = records(S.workouts.filter(o => o.at < w.at)), now = records([w]);
  return BIG3.map(b => b[1]).filter(n => { const o = was.get(n), b = now.get(n); return o && b?.w && (b.w > o.w || (b.w === o.w && b.r > o.r)); });
};
let popT;
function popup(text, tap, icon = I.cup) { // the very small pop-up at the top of the screen
  if (sheet.open) return sheet.addEventListener('close', () => setTimeout(popup, 400, text, tap, icon), { once: true });
  const p = $('#pop'); p.innerHTML = `<button type="button">${icon}<span>${esc(text)}</span></button>`; p.hidden = false; clearTimeout(popT); popT = setTimeout(() => p.hidden = true, 7000);
  p.firstElementChild.onclick = () => { p.hidden = true; tap?.(); };
}
async function backup() {
  const f = new File([JSON.stringify(S)], `${FILE}-${key()}.json`, { type: 'application/json' });
  if (/iPhone|iPad|Android/.test(navigator.userAgent) && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}
function calcSheet() {
  const lb = S.set.unit === 'lb', kg = Object.keys(S.days).sort().reverse().map(d => S.days[d].kg).find(Boolean), b = S.set.body || {};
  const opt = (id, l, o, v) => `<label>${l}<select id="${id}">${o.map(([a, t]) => `<option value="${a}" ${String(a) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  openSheet('Work out my targets', `<div class="g2">${opt('xs', 'Sex', [['m', 'Male'], ['f', 'Female']], b.s)}${field('xa', 'Age', b.a || '', 'inputmode="numeric"')}</div>
  <div class="${lb ? 'g3' : 'g2'}">${lb ? field('xft', 'Height, ft', b.h ? Math.floor(Math.round(b.h / 2.54) / 12) : '') + field('xin', 'Inches', b.h ? Math.round(b.h / 2.54) % 12 : '') : field('xcm', 'Height, cm', b.h ? Math.round(b.h) : '')}${field('xw', `Weight, ${S.set.unit}`, kg || b.w ? out(kg || b.w) : '')}</div>
  ${opt('xact', 'Activity', [[1.2, 'Mostly sitting, little exercise'], [1.375, 'Training 1 to 3 days a week'], [1.55, 'Training 3 to 5 days a week'], [1.725, 'Training 6 to 7 days a week']], b.x || 1.375)}${opt('xg', 'Goal', [[.82, 'Lose fat'], [1, 'Maintain'], [1.1, 'Build muscle']], b.g || 1)}
  <button class="pri">Set my targets</button><p class="dim">An estimate for adults (Mifflin-St Jeor formula). Adjust it after two or three weeks of real weigh-ins. If you're pregnant or have a medical condition, get your numbers from a clinician.</p>`);
  sheet.onsub = () => {
    const a = num(F('xa')), h = lb ? (num(F('xft')) * 12 + num(F('xin'))) * 2.54 : num(F('xcm')), w = into(F('xw')), m = F('xs') === 'm', act = num(F('xact')), g = num(F('xg'));
    if (a && a < 18) return toast('This formula is for adults, 18 and over'); if (!a || a > 110 || h < 100 || h > 250 || w < 30 || w > 350) return toast('Check your age, height and weight');
    const k = Math.round(Math.max(m ? 1500 : 1200, (10 * w + 6.25 * h - 5 * a + (m ? 5 : -161)) * act * g) / 10) * 10;
    const p = Math.round(Math.min(w * (g < 1 ? 2 : 1.8), k * .35 / 4)), f = Math.round(k * .27 / 9);
    Object.assign(S.set, { kcal: k, p, f, c: Math.round((k - p * 4 - f * 9) / 4), done: 1, body: { s: F('xs'), a, h, w, x: act, g } }); save(); closeSheet(); render(); toast(`Target set: ${r0(k)} kcal, ${p} g protein`);
  };
}

/* ---------- the first time the app is opened: a few questions, then a short tour. Both can be opened again from Settings ---------- */
const isNew = () => !S.set.met && !S.plan && !S.workouts.length && !S.cardio.length && !S.routines.length && !Object.keys(S.days).length;
let wel = null; // the answers so far: { first, days, h, w }
const lastKg = () => Object.keys(S.days).sort().reverse().map(d => S.days[d].kg).find(Boolean);
function hello(step = 1) {
  const skip = `<button type="button" class="link" data-a="wel" data-v="${step + 1}">Skip this question</button>`, lb = S.set.unit === 'lb', { h, w } = wel;
  const page = (title, html) => { openSheet(title, `${step > 1 ? `<button type="button" class="link back" data-a="wel" data-v="${step - 1}">${I.left}Back</button>` : ''}${step < 4 ? `<p class="dim">Question ${step} of 3</p>` : ''}${html}`); sheet.firstElementChild.classList.add('wel'); };
  if (step === 1) return page(wel.first ? `Welcome to ${APP}` : 'Find my split', `<div><h3>How much lifting have you done?</h3><p class="dim">Your answers pick workouts that fit you. You can skip any question.</p></div><div class="splits">${LEVELS.map(([v, n, d]) => `<button type="button" class="split" data-a="wellv" data-v="${v}" aria-pressed="${S.set.lv === v}"><span><b>${n}</b><small>${d}</small></span></button>`).join('')}</div><div class="end">${skip}${wel.first ? '<button type="button" class="link" data-a="backups">I have a backup to restore</button>' : ''}</div>`);
  if (step === 2) return page('Your week', `<div><h3>How many days a week do you want to lift?</h3><p class="dim">Pick what you can keep up most weeks.</p></div><div class="g5">${[2, 3, 4, 5, 6].map(n => `<button type="button" class="sec" data-a="weldays" data-v="${n}" aria-pressed="${wel.days === n}" aria-label="${n} days">${n}</button>`).join('')}</div><div class="end">${skip}</div>`);
  if (step === 3) {
    page('About you', `<div><h3>How tall are you, and what do you weigh?</h3><p class="dim">Used for your food targets and weight graph. Friends can't see it.</p></div><div class="seg" role="group" aria-label="Units">${[['kg', 'kg and cm'], ['lb', 'lb and feet']].map(([v, n]) => `<button type="button" data-a="welunit" data-v="${v}" aria-pressed="${v === S.set.unit}">${n}</button>`).join('')}</div>
    <div class="${lb ? 'g3' : 'g2'}">${lb ? field('wft', 'Height, ft', h ? Math.floor(Math.round(h / 2.54) / 12) : '') + field('win', 'Inches', h ? Math.round(h / 2.54) % 12 : '') : field('wcm', 'Height, cm', h ? Math.round(h) : '')}${field('wkg', `Weight, ${S.set.unit}`, w ? out(w) : '')}</div><div class="end"><button class="pri">Next</button>${skip}</div>`);
    sheet.onsub = () => {
      welRead(); const { h, w } = wel; if (h && (h < 100 || h > 250)) return toast('Check your height'); if (w && (w < 30 || w > 350)) return toast('Check your weight');
      if (h || w) S.set.body = { ...S.set.body, ...(h ? { h } : {}), ...(w ? { w } : {}) };
      if (w && Math.abs(w - (lastKg() || 0)) > .06) editDay(key()).kg = w; // also today's weigh-in
      changed(); hello(4);
    };
    return;
  }
  const lv = S.set.lv || 1, days = wel.days || 3, l = levelSplits(lv), [id, n, d] = l.filter(p => daysOf(p[2]) <= days).at(-1) || l[0], got = daysOf(d), same = S.plan?.id === id;
  planLv = lv;
  page('Your split', `<div><h3>${n}</h3><p class="dim">${LEVELS[lv - 1][1]}, ${perWeek(d)}</p></div>${got < days ? `<p>You picked ${days} days. ${got} is plenty at this level, because rest is when you get stronger.</p>` : ''}
  <div class="list">${[...new Set(d)].filter(Boolean).map(planW).map(r => `<div class="row"><span><b>${esc(r.n)}</b><small>${esc(r.x.map(x => x[0]).join(', '))}</small></span></div>`).join('')}</div>
  ${lv === 1 ? '<p class="dim">Start light. At the end of a set you should feel you could do 2 or 3 more.</p>' : ''}${S.plan && !same ? '<p class="dim">Changing to a different split starts again at week 1. Your workout logs are kept.</p>' : ''}
  <div class="end"><button type="button" class="pri" data-a="setplan" data-v="${id}">${same ? 'Keep this split' : 'Use this split'}</button><button type="button" class="link" data-a="plan">See all splits</button></div>`);
}
function welRead() { // what is typed in, as cm and kg
  const lb = S.set.unit === 'lb'; wel.h = lb ? (num(F('wft')) * 12 + num(F('win'))) * 2.54 : num(F('wcm')); wel.w = into(F('wkg'));
}
/* the tour: one thing at a time is lit up on the real page. [page, what to light up, title, text] */
const STOPS = () => [
  ['train', '.hero .pri', ...(S.plan ? ['Train from here', going() ? 'Pick what you are training, then tick off each set as you finish it.' : 'Your next workout is always here. Start it, then tick off each set as you finish it.'] : ['Pick your split first', 'A split is your week of workouts. Once you have one, your next workout shows here.'])],
  ['train', '.plan', 'Change your split', 'Tap its name to pick another split or build your own week.'],
  ['day', '.quick', 'Log your food', 'Search for a food, scan a barcode, or type in the calories. Swipe this row sideways for more.'],
  ['prs', 'nav [data-v=prs]', 'See your best lifts', 'PRs fill in by themselves from the sets you tick off.'],
  ['stats', 'nav [data-v=stats]', 'See your progress', 'Your training calendar, streak and graphs grow with every workout.'],
  ['friends', 'nav [data-v=friends]', 'Train with friends', 'Add friends to share workouts and compare lifts. This is optional and needs a Google login.'],
  ['train', '.top [data-a=settings]', 'Make it yours', 'Units, backup and hiding pages are in Settings. You can open this tour again there too.']
].filter(s => shown(s[0]));
let tourBox = null, tourAt = 0;
function tour() {
  if (S.active || S.move) return toast('Finish what you are doing first, then take the tour');
  if (!tourBox) {
    tourBox = document.createElement('dialog'); tourBox.id = 'tour'; tourBox.setAttribute('aria-labelledby', 'tourh'); document.body.append(tourBox);
    tourBox.addEventListener('close', () => { view = 'train'; area = 'lift'; render(); scrollTo(0, 0); }); addEventListener('resize', () => tourBox.open && placeTour());
  }
  tourBox.innerHTML = '<i class="spot"></i><div class="say"></div>'; tourBox.showModal(); holdBack(); tourStep(0);
}
function tourStep(i) {
  const l = STOPS(); if (i >= l.length) return tourBox.close(); tourAt = i; const [v, , t, d] = l[i];
  if (v !== 'friends') { view = v; area = 'lift'; date = key(); tday = null; render(); } // Friends is only pointed at, because opening it goes online
  tourBox.lastElementChild.innerHTML = `<p class="dim">${i + 1} of ${l.length}</p><h2 id="tourh" tabindex="-1">${t}</h2><p>${d}</p><div class="bar"><button class="link" data-a="tourend">${i < l.length - 1 ? 'Skip tour' : ''}</button><div class="btns">${i ? `<button class="sec" data-a="tourgo" data-v="${i - 1}">Back</button>` : ''}<button class="pri" data-a="tourgo" data-v="${i + 1}">${i < l.length - 1 ? 'Next' : 'Done'}</button></div></div>`;
  if (i === l.length - 1) tourBox.querySelector('[data-a=tourend]').remove();
  $('#main').classList.remove('enter'); placeTour(); $('#tourh').focus({ preventScroll: true });
}
function placeTour() {
  const el = $(STOPS()[tourAt][1]), [spot, say] = tourBox.children; if (!el) { spot.hidden = true; return; } spot.hidden = false;
  if (!el.closest('nav,.quick')) { scrollTo(0, 0); if (el.getBoundingClientRect().bottom > innerHeight - 110) el.scrollIntoView({ block: 'center', behavior: 'instant' }); }
  const r = el.getBoundingClientRect(), x = Math.max(4, r.left - 6), y = Math.max(4, r.top - 6), h = r.bottom + 6 - y;
  Object.assign(spot.style, { left: x + 'px', top: y + 'px', width: Math.min(innerWidth - 4, r.right + 6) - x + 'px', height: h + 'px' });
  const room = say.offsetHeight + 14; say.style.top = (innerHeight - y - h > room + 12 ? y + h + 14 : Math.max(12, y - room)) + 'px';
}

/* ---------- what's new, opens by itself once after each update ---------- */
// A new id opens the list once more. [title, what changed, where to find it, 1 if it is only in Test]
const NEWS = { id: '2027-01-03d', list: [
  ['Two Plates is now called Kilbo', 'New name and a new K logo. Your logs, friends and settings stay the same. An icon already on your Home Screen may keep the old look. Leave it there, because deleting it can delete your logs.', 'Everywhere', 1],
  ['Workouts for your level', 'Beginner and intermediate splits, next to the advanced ones. Answer up to three questions and the app picks one for you.', 'Settings, then Find my split. New people see it when they first open the app'],
  ['A short tour', 'Shows where everything is, one thing at a time.', 'Settings, then Show me around'],
  ['Drop sets and set types', 'Add a drop set in one tap. It suggests a lighter weight and skips the rest before it. You can also mark sets as warm-up or to failure.', 'The three dots on an exercise, during a workout']
] };
function newsSheet() {
  const held = NEWS.list.filter(n => n[3]), list = TEST && held.length ? held : NEWS.list.filter(n => !n[3]);
  try { localStorage.setItem(KEY + '.news', NEWS.id); } catch {}
  openSheet("What's new", `<p class="dim">${TEST ? 'Changes to try in this test version.' : 'New in this update.'}</p><div class="news">${list.map(([t, d, w]) => `<div><b>${t}</b><p>${d}</p><p class="dim">Where: ${w}</p></div>`).join('')}</div>
  <button type="button" class="pri" data-a="close">Got it</button>${TEST ? `<button type="button" class="sec" data-a="example">Add example logs</button><p class="dim">Example logs let you see the weight suggestions and check-in working. They replace the last 3 weeks of food in this test copy, not your real logs.</p>` : ''}`);
}

/* ---------- actions ---------- */
const at = v => v.split('.').map(Number);
const changed = () => { save(); render(); };
const A = {
  go: v => { if (view === 'train' && S.active && area === 'lift') workY = scrollY; view = v; prq = ''; tday = null; if (v === 'day') { date = key(); wide.delete('hours'); } if (v === 'friends') friends ? friends.peek() : loadFriends(); render(); toNow(); if (v === 'prs' && ranked()) friends?.best(); }, backto: () => { view = 'train'; area = S.active ? 'lift' : 'fit'; tday = null; render(); scrollTo(0, S.active ? workY : 0); }, rank: v => { rank = +v; paintPrs(); }, date: v => { const n = shift(date, +v); date = n > key() ? key() : n; render(); },
  close: () => mdraft && !$('#mn') ? mealEdit() : closeSheet(), settings, social, suggest: () => suggest(), sugback: () => { suggest('fromleft'); sheet.scrollTop = backY.sugback || 0; }, urge: v => { sug.u = sug.u === +v ? 0 : +v; paintUrge(); sheet.querySelector(`[data-a=urge][data-v="${v}"]`).focus(); }, sgload: () => { friendsErr = false; paintSuggest(); loadFriends().then(paintSuggest); }, sg: (v, b) => friends?.suggestAct(v, b), lifting, targets, units, backups, about, menu: () => menuPage(), menuback: () => { menuPage('fromleft'); sheet.scrollTop = backY.menuback || 0; }, parts1: partsPage, first: v => { S.set.first = v; changed(); menuRest(); }, unsocial, tofriends: () => { closeSheet(); if (!shown('friends')) { S.set.hide = S.set.hide.filter(k => k !== 'friends'); save(); toast('Friends is back in your menu'); } A.go('friends'); }, prdemo: () => { closeSheet(); popup(`Sam: bench press PR, ${S.set.unit === 'lb' ? 225 : 100} ${S.set.unit}`); }, calc: calcSheet, backup, undo: () => { undoFn?.(); undoFn = null; $('#toast').hidden = true; changed(); },
  add: v => { hour = v === 'now' ? nowHour() : +v; addSheet(); }, quick: v => { if (v === 'now') hour = nowHour(); quick(); }, daysheet: daySheet, pickday: v => { date = v; render(); },
  plan: planSheet, custom: (v, b) => { const o = $('#own'), show = o.hidden; o.hidden = !show; b.setAttribute('aria-expanded', show); if (show) o.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' }); },
  planlv: v => { planLv = +v; $('#lvs').innerHTML = splitList(); sheet.querySelector(`[data-a=planlv][data-v="${v}"]`).focus(); }, setplan: v => { const [id, n, d, lv] = [...PLANS, GO].find(p => p[0] === v); S.set.lv = lv || planLv; if (S.plan?.id !== id) S.plan = { id, n, days: [...d], done: {}, edit: S.plan?.edit || {} }; at7 = null; closeSheet(); changed(); }, planday: v => { at7 = at(v); render(); }, planweek: v => { at7 = [+v, 0]; render(); },
  restday: v => { const d = { ...plan().done }; planDone(...at(v)) ? delete d[v] : d[v] = 'rest'; S.plan = { ...plan(), done: d }; at7 = null; changed(); }, view: viewWorkout, logs: () => logs(), logmore: () => { const n = logN; logN += 100; $('#lr').innerHTML = logList(); $('#lr').querySelectorAll('.row')[n]?.focus({ preventScroll: true }); }, builder: () => { backTo = builder; builder(); }, newfood: () => foodForm(), scan: v => { if (v !== 'keep') { hour = nowHour(); if (view !== 'day') date = key(); view = 'day'; render(); } scan(); },
  food: v => portion(found[+v], null, want), online, reload: () => { loadBig(); $('#res').innerHTML = foodRows(F('q')); }, fixfood: () => foodForm(sheet.food, '', sheet.entry),
  entry: v => { const x = day(date).e.find(e => e.id === v); if (!x) return; hour = hourOf(x); x.food ? portion(x.food, x) : quick(x); },
  meals: v => { if (v === 'now') hour = nowHour(); mealsSheet(); }, meal: mealSheet, mealnew: () => { mdraft = { n: '', x: [] }; mealEdit(); }, mealadd: addSheet,
  mealfrom: v => { mdraft = { n: '', x: mealCopy(day(date).e.filter(x => hourOf(x) === +v)) }; mealEdit(); }, mealedit: v => { mdraft = structuredClone(S.meals.find(m => m.id === v)); mealEdit(); },
  mealitem: v => { const x = mdraft.x.find(e => e.id === v); if (x) x.food ? portion(x.food, x) : quick(x); },
  mealdel: v => { const i = S.meals.findIndex(m => m.id === v), [m] = S.meals.splice(i, 1); save(); mealsSheet(); toast(`${m.n} deleted`, () => { S.meals.splice(i, 0, m); mealsSheet(); }); },
  delentry: () => { if (mdraft) { mdraft.x = mdraft.x.filter(e => e.id !== sheet.entry.id); return mealEdit(); } const d = date, x = sheet.entry; S.days[d].e = S.days[d].e.filter(e => e.id !== x.id); closeSheet(); changed(); toast(`${x.n} deleted`, () => editDay(d).e.push(x)); },
  copy: () => { const l = day(shift(date, -1)).e; editDay(date).e.push(...l.map(x => ({ ...x, id: uid(), at: Date.now() }))); changed(); },
  water: v => { const d = editDay(date); d.water = Math.max(0, (d.water || 0) + +v); changed(); if (sheet.open) daySheet(); else toast(`Water: ${d.water} glass${d.water === 1 ? '' : 'es'}`, () => d.water--); },
  weigh: () => { const k = date; openSheet('Body weight', `${field('bw', `${dayName(k)}, ${S.set.unit}`, day(k).kg ? out(day(k).kg) : '')}<button class="pri">Save weight</button>`); sheet.onsub = () => { const w = into(F('bw')); if (w && (w < 20 || w > 400)) return toast('Check that number'); editDay(k).kg = w || undefined; closeSheet(); changed(); }; $('#bw').focus(); },
  torch: () => { const t = cam?.getVideoTracks()[0]; if (t) t.applyConstraints({ advanced: [{ torch: sheet.lit = !sheet.lit }] }).catch(() => {}); },
  gotype: goType, gostart: goStart, goagain: t => { const w = lastOf(t); closeSheet(); begin(w.n, again(w)); redrop(w); },
  empty: () => begin('Workout', []), start: v => { const [id, w, i] = v.split('.'), r = i ? planW(id) : findW(id); if (!r) return; if (sheet.open) closeSheet(); begin(r.n, r.x, i ? `${w}.${i}` : null, i && id); },
  homehelp: homeHelp, hush: v => { const l = hushed(), put = l => { try { localStorage.setItem(KEY + '.hush', JSON.stringify(l)); } catch {} render(); }; put([...l, v]); toast(v === 'backup' ? 'Backup is always in Settings' : 'Hidden', () => put(l)); },
  tday: () => goDay(key()), instead: v => insteadSheet(v), pick: v => { backTo = () => pickSheet('own'); pickSheet(v); }, delask: v => askDelete(v), delyes: () => sheet.yes(), delno: () => sheet.no(), insteadgo: v => { const r = v && planW(v), p = !going() && inst.count ? inst.v : null; closeSheet(); begin(r ? r.n : 'Custom workout', r ? r.x : [], p, v); },
  resetday: v => { const id = v.split('.')[0], was = S.plan.edit[id]; delete S.plan.edit[id]; changed(); viewWorkout(v); toast('Original exercises are back', () => { S.plan.edit[id] = was; closeSheet(); }); },
  addset: v => { const s = S.active.x[+v].s, l = s.at(-1); s.push({ w: l?.w ?? null, r: null, ...(l?.t === 'W' && isWarm(S.active.x[+v]) ? { t: 'W' } : {}) }); changed(); }, rmset: v => { S.active.x[+v].s.pop(); changed(); }, editw: editWorkout, rename: renameLog,
  delset: v => { const [i, j] = at(v), a = S.active, x = a.x[i]; if (x.s.length === 1) return A.rmex(i); const [s] = x.s.splice(j, 1); changed(); toast('Removed', () => x.s.splice(j, 0, s)); },
  settype: v => { const [i, j] = at(v), s = S.active.x[i].s[j]; s.t = { W: j ? 'D' : 'F', D: 'F', F: '' }[s.t] ?? 'W'; changed(); },
  settypes: v => typeSheet(+v), typepick: v => { const [i, j, t] = v.split('.'); S.active.x[+i].s[+j].t = t; changed(); typeSheet(+i); $(`#sheet [data-v="${v}"]`)?.focus({ preventScroll: true }); },
  adddrop: v => {
    const x = S.active.x[+v], j = x.s.length, l = x.s[j - 1], s = { w: S.active.edit ? lighter(x.n, l.w) : null, r: null, t: 'D' }; x.s.push(s); unrest(`${v}.${j - 1}`); closeSheet(); changed();
    toast(S.active.edit ? 'Drop set added' : `Drop set added, straight after set ${j}`, () => { const k = x.s.indexOf(s); if (k >= 0) x.s.splice(k, 1); });
  },
  tick: v => {
    const [i, j] = at(v), x = S.active.x[i], s = x.s[j]; if (s.ok) { s.ok = 0; unrest(v); return changed(); }
    if (noW(x, fillSet(x, { ...s }, j))) { $(`[data-s="${i}.${j}.w"]`)?.focus(); return toast('Enter the weight first, or 0 for none'); }
    fillSet(x, s, j); if (!s.r) return toast(`Enter the ${COUNT[countOf(x.n)][0].toLowerCase()} first`); s.w ??= 0; s.ok = 1;
    const drop = !S.active.d && isDrop(x.s[j + 1]) && !x.s[j + 1].ok; let b = j; while (b && isDrop(x.s[b])) b--; // b: the set these drop sets belong to
    const m = S.active.d ? null : mate(x), half = !drop && m?.s[b] && !m.s[b].ok; // the other exercise of a superset still has this set to do, so no rest yet
    const ms = s.t !== 'W' && countOf(x.n) !== 'm' ? Math.max(restOf(x.n), m ? restOf(m.n) : 0) * 1000 : 0; if (!S.active.d) restNow(half || drop ? null : ms, x, s, v); if (!S.active.d) sound(); const top = !S.active.d && bestNow(x, s); changed(); $(`.tick[data-v="${v}"]`)?.classList.add('pop');
    if (top) popup(`New best: ${setText(x.n, s)}, ${x.n}`);
    if (drop) { const w = x.s[j + 1].w ?? greyW(x, j + 1); toast(w > 0 ? `Drop to ${out(w)} ${S.set.unit}, no rest` : 'Now the drop set, no rest'); }
    if (half) toast(`Now ${m.n}, set ${b + 1}`); if (m && !drop) { const k = half ? b : m.s.findIndex(o => !o.ok); if (k >= 0) $(`.tick[data-v="${S.active.x.indexOf(m)}.${k}"]`)?.scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' }); }
  },
  ver: async v => {
    if (v === (TEST ? 'test' : 'live')) return; if (TEST) return location.assign('../');
    try { if (!(await fetch('test/index.html')).ok) throw 0; } catch { return toast('Test needs a connection to open'); }
    try { localStorage.setItem('twoplates.test', JSON.stringify(S)); } catch { return toast('Not enough space on this phone for a test copy'); }
    location.assign('test/');
  },
  giftuse: giftUse, sendw: v => sendSheet(gift.w(S.workouts.find(w => w.id === v))), sendm: v => sendSheet(gift.m(S.meals.find(m => m.id === v))), sendr: v => { const [id, , i] = v.split('.'), r = i ? planW(id) : findW(id); if (r) sendSheet(gift.w(asW(r))); },
  fr: (v, b) => friends.act(v, b), frload: loadFriends, cl: v => { if (v === 'load') { friendsErr = false; paintCloud(); return loadFriends().then(paintCloud); } friends?.cloudAct(v); },
  area: v => { area = v; render(); scrollTo(0, 0); }, part: v => { part = v; render(); scrollTo(0, 0); },
  sport: v => { sport = v; render(); }, miles: v => { S.set.miles = !!v; changed(); },
  movego: v => { S.move = { k: v, at: Date.now(), held: 0 }; changed(); }, movelog: v => moveSheet(v), cardio: v => { const c = S.cardio.find(c => c.id === v); if (c) moveSheet(c.k, c); },
  movehold: () => { const m = S.move; if (m.at) { m.held += Date.now() - m.at; m.at = 0; } else m.at = Date.now(); changed(); },
  movedone: () => { const m = S.move; if (m.at) { m.held += Date.now() - m.at; m.at = 0; } changed(); moveSheet(m.k, { s: Math.max(1, Math.round(m.held / 1000)) }, true); },
  movedrop: () => { const m = S.move; S.move = null; changed(); toast('Discarded', () => S.move ||= m); },
  movedel: v => { const c = S.cardio.find(c => c.id === v); S.cardio = S.cardio.filter(x => x !== c); closeSheet(); changed(); toast(`${MOVES[c.k][0]} deleted`, () => { S.cardio.push(c); S.cardio.sort((a, b) => b.at - a.at); }); },
  more: v => { if (wide.has(v)) wide.delete(v); else wide.add(v); if (v === 'cal') calm = 0; render(); const c = $('#c-' + v); if (c.getBoundingClientRect().top < 0) c.scrollIntoView({ block: 'start' }); $(`[data-a=more][data-v=${v}]`)?.focus({ preventScroll: true }); },
  range: v => { range = v; render(); },
  usew: v => { const x = S.active.x[+v], t = nextWeight(x); if (t) x.s.forEach(s => { if (!s.ok && plain(s)) s.w = into(t.w); }); changed(); },
  restset: v => { const n = S.active.x[+v].n, now = S.rests[n]; openSheet('Rest after a set', `<p class="dim">For ${esc(n)}. It's remembered for next time.</p><div class="seg rests">${[['', `Usual, ${S.set.rest ? clock(S.set.rest) : 'off'}`], [0, 'Off'], ...[30, 60, 90, 120, 150, 180, 240, 300].map(s => [s, clock(s)])].map(([s, t]) => `<button type="button" data-a="restpick" data-v="${v}.${s}" aria-pressed="${s === (now ?? '')}">${t}</button>`).join('')}</div>`); },
  restpick: v => { const [i, s] = v.split('.'), n = S.active.x[+i].n; if (s === '') delete S.rests[n]; else S.rests[n] = +s; closeSheet(); changed(); },
  recby: v => { recBy = v; recAgo = 0; render(); }, recgo: v => { recAgo = Math.max(0, recAgo + +v); render(); }, recpic: recapPic, picshare: sharePic, piccopy: copyPic, pictab: v => { picTab = v; picOpts(); }, picset: picSet, picphoto: picPhoto, wshare: v => workoutPic(S.workouts.find(w => w.id === v), sheet.pr),
  calm: v => { calm = Math.max(0, calm + +v); render(); }, calday: calDay, pause: pauseSheet, pausego: v => { S.breaks.push([v, null]); closeSheet(); changed(); toast('Streak paused'); },
  unpause: () => { const l = shift(monday(key()), -7); S.breaks = S.breaks.map(([a, b]) => [a, b || l]).filter(([a, b]) => a <= b); changed(); toast('Welcome back. Your streak is running again.'); },
  hello: () => { wel = { h: S.set.body?.h, w: lastKg() || S.set.body?.w }; hello(); }, wel: v => hello(+v), welback: () => hello(), wellv: v => { S.set.lv = +v; changed(); hello(2); }, weldays: v => { wel.days = +v; hello(3); }, welunit: v => { welRead(); S.set.unit = v; changed(); hello(3); },
  tour: () => { closeSheet(); tour(); }, tourgo: v => tourStep(+v), tourend: () => tourBox.close(),
  news: newsSheet, goal: v => { S.set.goal = +v; changed(); }, example: () => { if (!TEST) return; examples(); closeSheet(); toast('Example logs added to this test copy'); },
  checkin: v => {
    const o = S.set, was = { kcal: o.kcal, c: o.c, f: o.f }, had = S.check, k = +v; S.check = { d: key() };
    if (k) { const left = k - o.p * 4, m = left > 0 && o.c * 4 + o.f * 9 > 0 ? left / (o.c * 4 + o.f * 9) : 1; Object.assign(o, { kcal: k, c: Math.round(o.c * m), f: Math.round(o.f * m), done: 1 }); }
    changed(); toast(k ? `New target: ${r0(k)} kcal. Protein stays the same.` : `Keeping ${r0(o.kcal)} kcal`, () => { Object.assign(S.set, was); S.check = had; });
  },
  rest: v => { restMove(+v * 1000); tick(); },
  addex: v => exSheet(n => planEx(n), v === 'warm' ? 'Add warm-up' : 'Add exercise', v || 'main'), dayadd: v => exSheet(n => planEx(n, v), 'Add exercise'), daywarm: v => exSheet(n => planEx(n, v), 'Add warm-up', 'warm'), library: () => exSheet(n => formSheet(n), 'Exercise library'), form: (v, b) => formSheet(v, b.dataset.back), muscle: v => { exMuscle = v; exHead = ''; exOpen = false; sheet.exShow(); }, extab: v => { exTab = v; exMuscle = exHead = ''; exOpen = false; $('#xc').scrollLeft = 0; sheet.exShow(); },
  parts: v => { exOpen = !(exOpen && exMuscle === v); exMuscle = v; exHead = ''; sheet.exShow(); }, headpart: v => { exHead = exHead === v ? '' : v; sheet.exShow(); }, graph: v => graph(v), metric: v => graph(sheet.graph, v),
  exmenu: v => { const i = +v, l = S.active.x, n = l[i].n, rest = !S.active.d && !isWarm(l[i]) && countOf(n) !== 'm'; openSheet(n, `<div class="btns">${FORMS[n] ? `<button type="button" class="sec" data-a="form" data-v="${esc(n)}">Form</button>` : ''}<button type="button" class="sec" data-a="graph" data-v="${esc(n)}">Graph</button>${rest ? `<button type="button" class="sec" data-a="restset" data-v="${i}">Rest ${restOf(n) ? clock(restOf(n)) : 'off'}</button>` : ''}</div>
  <div class="g2"><button type="button" class="sec" data-a="moveex" data-v="${i}.-1" ${i ? '' : 'disabled'}>Move up</button><button type="button" class="sec" data-a="moveex" data-v="${i}.1" ${i < l.length - 1 ? '' : 'disabled'}>Move down</button></div><button type="button" class="sec" data-a="swapex" data-v="${i}">Swap for another exercise</button>${canPair(l[i]) ? `<div class="g2"><button type="button" class="sec" data-a="adddrop" data-v="${i}">Add drop set</button><button type="button" class="sec" data-a="settypes" data-v="${i}">Set types</button></div>` : ''}${S.active.d || !canPair(l[i]) ? '' : mate(l[i]) ? `<button type="button" class="sec" data-a="unpair" data-v="${i}">Split up this superset</button>` : `<button type="button" class="sec" data-a="pair" data-v="${i}">Make a superset</button>`}<button type="button" class="link del" data-a="rmex" data-v="${i}">Remove from workout</button>`); },
  moveex: v => { movePart(...at(v)); closeSheet(); changed(); }, pair: v => pairSheet(+v),
  pairgo: v => { const [i, k] = at(v), l = S.active.x, x = l[i], m = l[k]; x.g = m.g = uid(); l.splice(k, 1); l.splice(l.indexOf(x) + 1, 0, m); closeSheet(); changed(); $('#ex' + l.indexOf(x))?.scrollIntoView({ block: 'start' }); toast(`${x.n} and ${m.n} are a superset`); },
  unpair: v => { const x = S.active.x[+v], m = mate(x), g = x.g, had = S.supers; delete x.g; delete m.g; S.supers = had.filter(p => !samePair(x.n, m.n)(p)); closeSheet(); changed(); toast('Superset split up', () => { x.g = m.g = g; S.supers = had; }); },
  swapex: v => exSheet(n => { const x = S.active.x[+v]; const warm = isWarmPick(n), c = countOf(n); if (c !== countOf(x.n)) x.r = COUNT[c][2]; x.n = n; x.s = (c === 'm' ? [0] : x.s).map(() => ({ w: null, r: null, ...(warm ? { t: 'W' } : {}) })); closeSheet(); changed(); if (changedPlan(S.active) && S.active.keep !== false) toast(`Saved for your next ${planW(S.active.src).n} days when you finish`); }, 'Swap for', isWarm(S.active.x[+v]) ? 'warm' : 'main'),
  rmex: v => { const [x] = S.active.x.splice(+v, 1), a = S.active; closeSheet(); changed(); toast(`${x.n} removed`, () => a.x.splice(+v, 0, x)); },
  pickex: v => onPick(v), newown: () => { const q = F('xq').trim(); newOwn(isKnown(q) ? '' : q); }, delown: v => { const x = ownEx(v); x.off = 1; closeSheet(); changed(); toast(`${v} taken out. Your logs keep it.`, () => { delete x.off; }); },
  finish: () => finish(), finishall: () => { const l = unticked(), no = l.find(([x, s, j]) => noW(x, fillSet(x, { ...s }, j))); if (no) { closeSheet(); return askW(no[0]); } for (const [x, s, j] of l) { fillSet(x, s, j); s.ok = 1; } finish(true); }, finishsome: () => finish(true), discard: () => { if (S.active.edit) { const a = S.active; S.active = a.held || null; changed(); scrollTo(0, 0); return toast('Nothing was changed', () => { if (!S.active?.edit) S.active = { ...a, held: S.active }; }); } const a = S.active; S.active = null; setRest(0); changed(); toast('Workout discarded', () => S.active ||= a); },
  wback: v => showWorkout(S.workouts.find(w => w.id === v), sheet.pr, sheet.fresh), workout: v => showWorkout(S.workouts.find(w => w.id === v)), repeat: v => { const w = S.workouts.find(w => w.id === v); if (S.active) return toast('Finish your current workout first'); closeSheet(); begin(w.n, w.x.map(asPlan)); redrop(w); },
  delw: v => { if (S.active?.edit && S.active.id === v) return toast('Save or cancel your changes first'); const w = S.workouts.find(w => w.id === v); S.workouts = S.workouts.filter(x => x !== w); closeSheet(); changed(); toast('Workout deleted', () => { S.workouts.push(w); S.workouts.sort((a, b) => b.at - a.at); }); },
  wtor: v => { const w = S.workouts.find(w => w.id === v); draft = { n: w.n, x: w.x.map(asPlan) }; routineSheet(); },
  routine: v => { draft = v ? structuredClone(S.routines.find(r => r.id === v)) : { n: '', x: [] }; routineSheet(); },
  trylink: () => copyLink(tryLink(sheet.w), 'Link copied'), trycopy: () => copyLink(sheet.try.link, 'Copied. Now open the app'), trypaste: tryPaste, trysave: trySave,
  trystart: () => { if (S.active) return toast('Finish your current workout first'); const t = sheet.try; keepOwn(t); closeSheet(); begin(t.n, t.x); },
  addr: () => exSheet(n => { const warm = isWarmPick(n), c = countOf(n); draft.x.push([n, warm || c === 'm' ? 1 : 3, COUNT[c][2], ...(warm ? ['W'] : [])]); routineSheet(); }), rmr: v => { draft.x.splice(+v, 1); routineSheet(); },
  delr: () => askDelete(draft.id, routineSheet, closeSheet)
};
document.addEventListener('touchstart', () => {}, { passive: true }); // iPhones only show a button being pressed when something listens for touches
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v, b); if (S.active && !lock) awake(); if (restEnd && !audio) sound(); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'pmin' && S.active) { S.active.mins = Math.min(600, Math.round(num(t.value))); save(); }
  if (t.id === 'lq') { logQ = t.value; logN = 50; $('#lr').innerHTML = logList(); }
  if (t.id === 'pq') { prq = t.value; paintPrs(); }
  if (t.id === 'q') $('#res').innerHTML = foodRows(t.value);
  if (t.dataset.s && S.active) { const [i, j, k] = t.dataset.s.split('.'); const n = S.active.x[i].n; S.active.x[i].s[j][k] = t.value.trim() === '' ? null : k === 'w' ? into(t.value) : CF[k] ? CF[k][2](num(t.value), n) : countOf(n) === 'm' ? r1(num(t.value)) : Math.round(num(t.value)); save(); $('#live').textContent = liveTotal(); }
  if (t.id === 'en' && S.active) { S.active.n = t.value; save(); }
  if (t.dataset.r) { const [i, k] = at(t.dataset.r); draft.x[i][k] = t.value; }
});
document.addEventListener('change', e => { if (e.target.id === 'ed' && S.active?.edit) { const d = e.target.value; if (/^\d{4}-\d\d-\d\d$/.test(d) && d <= key()) { S.active.d = d; changed(); } else { e.target.value = S.active.d; toast('Choose a day up to today'); } } if (e.target.id === 'tpick' && e.target.value) goDay(e.target.value); if (e.target.id === 'keep' && S.active) { S.active.keep = e.target.checked; save(); } });
for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault(), { passive: false }); // no pinch zoom on iPhones
let seen = key(), left = 0; // left: when the app was last put in the background
document.addEventListener('visibilitychange', () => { awake(); if (document.hidden) { left = Date.now(); if (cam) closeSheet(); return; }
  if (Date.now() - left > 18e5 && !busy() && !sheet.open && view !== home()) { area = 'lift'; A.go(home()); } // back after half an hour counts as opening it again
  if (Date.now() - left > 9e5) friends?.refresh(); else friends?.peek();
  if (seen !== key()) { if (date === seen) date = key(); seen = key(); render(); } });
render(); toNow(); loadBig(); if (S.social || view === 'friends' || cloud().on) loadFriends();
addEventListener('hashchange', () => openTry());
const tried = openTry(); if (!S.active && !broken) try { if (!localStorage.getItem(KEY)) localStorage.setItem(KEY + '.news', NEWS.id); if (isNew()) { if (!tried) { wel = { first: 1 }; hello(); } } else if (!tried && localStorage.getItem(KEY + '.news') !== NEWS.id) newsSheet(); } catch {} // someone brand new has nothing to compare with
navigator.storage?.persist?.().catch(() => {});
if (!TEST && 'serviceWorker' in navigator && isSecureContext) { // the saved copy opens at once. A newer one is fetched behind it, and shown straight away if nothing was touched yet
  const sw = navigator.serviceWorker, had = !!sw.controller; let used = false;
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { used = true; }, { once: true, capture: true });
  sw.addEventListener('controllerchange', () => { if (had && !used && !busy() && !sheet.open) location.reload(); });
  sw.register('sw.js').catch(() => {});
}
