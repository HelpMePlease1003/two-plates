'use strict';
/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : 0; };
const r0 = n => Math.round(n).toLocaleString();
const r1 = n => +(+n).toFixed(1);
const key = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const toDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const shift = (k, n) => { const d = toDate(k); d.setDate(d.getDate() + n); return key(d); };
const fmt = (k, o = { weekday: 'short', month: 'short', day: 'numeric' }) => toDate(k).toLocaleDateString(undefined, o);
const short = k => fmt(k, { month: 'short', day: 'numeric', ...(k.slice(0, 4) === key().slice(0, 4) ? {} : { year: 'numeric' }) });
const dayName = k => k === key() ? 'Today' : k === shift(key(), -1) ? 'Yesterday' : fmt(k);
const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  day: svg('M12 3a9 9 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0'), train: svg('M3 9v6M6.5 6v12M17.5 6v12M21 9v6M6.5 12h11'),
  scan: svg('M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8v8M12 8v8M16 8v8'), stats: svg('M4 20V11M10 20V4M16 20v-7M22 20H2'),
  friends: svg('M9 11a3.5 3.5 0 1 0-.01 0M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6.5 6.5 0 0 1 3.5 6'),
  gear: svg('M4 7h10M18 7h2M4 17h2M10 17h10M16 4.5v5M8 14.5v5'), left: svg('M15 5l-7 7 7 7'), right: svg('M9 5l7 7-7 7'), x: svg('M6 6l12 12M18 6L6 18'), tick: svg('M5 13l4 4L19 7')
};

/* ---------- saved data (this device only) ---------- */
const KEY = 'twoplates.v1';
const blank = () => ({ v: 1, days: {}, workouts: [], foods: [], routines: [], exercises: [], cardio: [], move: null, active: null, social: null, set: { kcal: 2200, p: 150, c: 230, f: 75, unit: 'lb', rest: 90 } });
const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
function load(raw) {
  const o = JSON.parse(raw), b = blank();
  if (!isObj(o) || o.v !== 1 || !isObj(o.days) || !Array.isArray(o.workouts)) throw Error('Not a Two Plates backup');
  const out = { ...b, ...o, set: { ...b.set, ...(isObj(o.set) ? o.set : {}) } };
  for (const k of ['workouts', 'foods', 'routines', 'exercises', 'cardio']) if (!Array.isArray(out[k])) out[k] = [];
  out.social = isObj(o.social) && isObj(o.social.sent) && typeof o.social.uid === 'string' ? o.social : null;
  for (const d of Object.values(out.days)) if (!Array.isArray(d.e)) d.e = [];
  return out;
}
let S = blank(), broken = false;
try { const raw = localStorage.getItem(KEY); if (raw) S = load(raw); } catch (e) { broken = true; try { const raw = localStorage.getItem(KEY); if (raw) localStorage.setItem(KEY + '.damaged', raw); } catch {} }
let friends = null, friendsErr = false; // friends.js, loaded only when it is needed
async function loadFriends() {
  friendsErr = false;
  try { friends = await import('./friends.js'); } catch (e) { console.warn(e); friendsErr = true; }
  if (view === 'friends') render();
}
const viewFriends = () => friends ? friends.html() : head('Friends') + `<div class="wrap">${friendsErr ? '<div class="card"><p>Friends needs a connection to load.</p><button class="sec" data-a="frload">Try again</button></div>' : '<p class="dim">Loading…</p>'}</div>`;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); friends?.sync(); return true; }
  catch { toast('Not saved: this phone is out of space for the app. Make a backup in Settings.'); return false; }
}
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { S = load(e.newValue); render(); } catch {} } });
const day = k => S.days[k] || { e: [] };
const editDay = k => S.days[k] ||= { e: [] };
const total = k => day(k).e.reduce((t, x) => ({ k: t.k + x.k, p: t.p + x.p, c: t.c + x.c, f: t.f + x.f }), { k: 0, p: 0, c: 0, f: 0 });

/* ---------- units and lifting maths. Weights are stored in kg ---------- */
const LB = 0.45359237;
const out = kg => S.set.unit === 'lb' ? r1(kg / LB) : r1(kg);
const into = v => S.set.unit === 'lb' ? num(v) * LB : num(v);
// Totals can also be shown in tonnes (1 t = 1,000 kg); single lifts stay in kg or lb.
const totalUnit = () => S.set.tonnes ? 't' : S.set.unit;
const tot = kg => S.set.tonnes ? (kg / 1000).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : r0(out(kg));
const e1 = s => s.w > 0 && s.r > 0 && s.t !== 'W' ? (s.r === 1 ? s.w : s.w * (1 + s.r / 30)) : 0;
const last = name => { for (const w of S.workouts) { const x = w.x.find(x => x.n === name); if (x) return x.s; } return []; }; // workouts are newest first
const best = name => Math.max(0, ...S.workouts.flatMap(w => w.x.filter(x => x.n === name).flatMap(x => x.s.map(e1))));
const volume = w => w.x.reduce((t, x) => t + x.s.reduce((a, s) => a + (s.t === 'W' ? 0 : s.w * s.r), 0), 0);
const muscle = n => Object.keys(EXERCISES).find(m => EXERCISES[m].includes(n)) || S.exercises.find(x => x.n === n)?.m || 'Other';
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* ---------- toast ---------- */
let undoFn, toastT;
function toast(msg, undo) {
  undoFn = undo; const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button data-a="undo">Undo</button>' : ''}`;
  ($('#sheet').open ? $('#sheet') : document.body).append(t); t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, undo ? 6000 : 3500);
}

/* ---------- views ---------- */
let view = S.active ? 'train' : 'day', date = key();
const head = (title, sub = '') => `<header class="top"><div class="bar"><h1>${title}</h1><button class="ic" data-a="settings" aria-label="Settings">${I.gear}</button></div>${sub}</header>`;
function plate(t) {
  const g = S.set.kcal, left = g - t.k, C = 2 * Math.PI * 104, pc = Math.min(1, g ? t.k / g : 0);
  return `<svg class="plate" viewBox="0 0 280 280" role="img" aria-label="${r0(t.k)} of ${r0(g)} calories eaten">
  <circle cx="140" cy="146" r="132" fill="#0005"/><circle cx="140" cy="138" r="134" fill="#3d3d3d"/><circle cx="140" cy="138" r="126" fill="none" stroke="#5c5c5c" stroke-width="2"/>
  <circle cx="140" cy="138" r="104" fill="none" stroke="#262626" stroke-width="20"/>
  <circle class="arc" cx="140" cy="138" r="104" fill="none" stroke="#fff" stroke-width="20" ${pc ? 'stroke-linecap="round"' : ''} stroke-dasharray="${C}" stroke-dashoffset="${pc ? C * (1 - pc) : C}" ${pc ? '' : 'opacity="0"'} transform="rotate(-90 140 138)"/>
  <circle cx="140" cy="138" r="84" fill="#2e2e2e"/><circle cx="140" cy="138" r="84" fill="none" stroke="#5c5c5c" stroke-width="2"/>
  <text x="140" y="148" text-anchor="middle" fill="#fff" class="num" font-size="58">${r0(Math.abs(left))}</text>
  <text x="140" y="174" text-anchor="middle" fill="#dcdcdc" font-size="17">${left < 0 ? 'kcal over' : 'kcal left'}</text></svg>`;
}
function viewDay() {
  const t = total(date), d = day(date), s = S.set;
  const mac = [['Protein', t.p, s.p], ['Carbs', t.c, s.c], ['Fat', t.f, s.f]];
  return `<header class="top"><div class="bar"><button class="ic" data-a="date" data-v="-1" aria-label="Previous day">${I.left}</button><h2>${dayName(date)}</h2>
  <span><button class="ic" data-a="date" data-v="1" aria-label="Next day" ${date >= key() ? 'disabled' : ''}>${I.right}</button><button class="ic" data-a="settings" aria-label="Settings">${I.gear}</button></span></div>
  <div class="hero">${plate(t)}<div class="macros">${mac.map(([n, v, g]) => `<div><span>${n}</span><div><b class="num">${r0(v)}</b> <span>/ ${g} g</span></div><div class="track"><i style="width:${Math.min(100, g ? v / g * 100 : 0)}%"></i></div></div>`).join('')}</div></div></header>
  <div class="wrap cols">${broken ? '<div class="card span"><b>Your saved data could not be read.</b><p>A copy was kept on this phone. If you have a backup, restore it in Settings.</p></div>' : ''}
  ${s.done ? '' : `<div class="card span"><h3>Set your own targets</h3><p>You're on starter numbers (${r0(s.kcal)} kcal). Work out yours in under a minute.</p><button class="pri" data-a="calc">Work out my targets</button></div>`}
  ${MEALS.map((m, i) => {
    const l = d.e.filter(x => x.m === i), y = day(shift(date, -1)).e.some(x => x.m === i);
    return `<section class="card"><div class="bar"><h3>${m}</h3><span class="dim">${l.length ? r0(l.reduce((a, x) => a + x.k, 0)) + ' kcal' : ''}</span></div>
    ${l.length ? `<div class="list">${l.map(x => `<button class="row" data-a="entry" data-v="${esc(x.id)}"><span><b>${esc(x.n)}</b><small>${esc(x.d)} · ${r0(x.p)}P ${r0(x.c)}C ${r0(x.f)}F</small></span><b>${r0(x.k)}</b></button>`).join('')}</div>` : ''}
    <div class="btns"><button class="sec" data-a="add" data-v="${i}">Add food</button>${!l.length && y ? `<button class="sec" data-a="copy" data-v="${i}">Copy yesterday</button>` : ''}</div></section>`;
  }).join('')}
  <section class="card"><div class="bar"><h3>Water</h3><span class="dim">${d.water || 0} glasses</span></div><div class="g2"><button class="sec" data-a="water" data-v="-1" ${d.water ? '' : 'disabled'}>Remove one</button><button class="sec" data-a="water" data-v="1">Add a glass</button></div></section>
  <section class="card"><div class="bar"><h3>Body weight</h3><span class="dim">${d.kg ? out(d.kg) + ' ' + s.unit : 'Not logged'}</span></div><button class="sec" data-a="weigh">${d.kg ? 'Change' : 'Log weight'}</button></section></div>`;
}
let area = S.move && !S.active ? 'fit' : 'lift', part = 'lift'; // open subsection of Train and of Progress
const tabs = (act, now, l) => `<div class="seg tabs" role="group" aria-label="Section">${l.map(([v, n]) => `<button data-a="${act}" data-v="${v}" aria-pressed="${v === now}">${n}</button>`).join('')}</div>`;
const trainTabs = () => tabs('area', area, [['lift', 'Weightlifting'], ['fit', 'Fitness']]);
function viewTrain() {
  const a = S.active;
  if (area === 'fit') return head('Train', trainTabs()) + `<div class="wrap">${a ? `<button class="sec" data-a="area" data-v="lift">Back to ${esc(a.n)}, still in progress</button>` : ''}${moveCard()}</div>`;
  if (a) return `<header class="top"><div class="bar"><h1>${esc(a.n)}</h1><b class="num" id="el" style="font-size:26px"></b></div><p>${a.x.reduce((t, x) => t + x.s.filter(s => s.ok).length, 0)} of ${a.x.reduce((t, x) => t + x.s.length, 0)} sets done · <b id="live">${tot(volume({ x: a.x.map(x => ({ s: x.s.filter(s => s.ok) })) }))}</b> ${totalUnit()} lifted</p>${trainTabs()}</header>
  <div class="wrap cols">${a.x.map((x, i) => {
    const pr = last(x.n);
    return `<section class="card"><div class="bar"><h3>${esc(x.n)}</h3><span>${FORMS[x.n] ? `<button class="link" data-a="form" data-v="${esc(x.n)}">Form</button> ` : ''}<button class="link" data-a="graph" data-v="${esc(x.n)}">Graph</button> <button class="link" data-a="exmenu" data-v="${i}">Options</button></span></div>
    <div class="set head"><span>Set</span><span>${S.set.unit}</span><span>Reps</span><span>Done</span></div>
    ${x.s.map((s, j) => { const p = pr[j]; return `<div class="set ${s.ok ? 'ok' : ''}"><button data-a="settype" data-v="${i}.${j}" aria-label="Set ${j + 1} type: ${{ W: 'warm-up', D: 'drop set' }[s.t] || 'normal'}. Tap to change">${s.t || j + 1}</button>
    <input inputmode="decimal" data-s="${i}.${j}.w" aria-label="Weight, set ${j + 1}" value="${s.w == null ? '' : out(s.w)}" placeholder="${p ? out(p.w) : 0}"><input inputmode="numeric" data-s="${i}.${j}.r" aria-label="Reps, set ${j + 1}" value="${s.r ?? ''}" placeholder="${p?.r || x.r || 0}">
    <button class="ic tick" data-a="tick" data-v="${i}.${j}" aria-pressed="${!!s.ok}" aria-label="Set ${j + 1} done">${I.tick}</button></div>`; }).join('')}
    ${pr.length ? `<p class="dim">Last time: ${pr.map(s => `${out(s.w)}×${s.r}`).join(', ')}</p>` : ''}
    <div class="btns"><button class="sec" data-a="addset" data-v="${i}">Add set</button>${x.s.length > 1 ? `<button class="sec" data-a="rmset" data-v="${i}">Remove last</button>` : ''}</div></section>`;
  }).join('')}
  <div class="card span"><h3>Add an exercise</h3><p class="dim">Pick one, then set your sets, reps and weight.</p><button class="sec" data-a="addex">Add exercise</button><button class="pri" data-a="finish">Finish workout</button><button class="link" data-a="discard">Discard workout</button>
  <p class="dim">Grey numbers are last time's. Tick a set without typing to repeat them. Tap a set number to mark it W (warm-up) or D (drop set).</p></div></div>`;
  const card = r => `<div class="row"><span><b>${esc(r.n)}</b><small>${esc(r.x.map(x => x[0]).join(', '))}</small></span>${r.built ? '' : `<button class="link" data-a="routine" data-v="${esc(r.id)}">Edit</button>`}<button class="pri" data-a="start" data-v="${esc(r.id)}" aria-label="Start ${esc(r.n)}">Start</button></div>`;
  return head('Train', trainTabs()) + `<div class="wrap cols">${S.move ? `<button class="sec span" data-a="area" data-v="fit">Back to your ${MOVES[S.move.k][0].toLowerCase()}, still timing</button>` : ''}<button class="pri span" data-a="empty">Start an empty workout</button><button class="sec span" data-a="library">Exercise library and form</button>
  <section class="card"><div class="bar"><h2>My routines</h2><button class="link" data-a="routine" data-v="">New</button></div>${S.routines.length ? `<div class="list">${S.routines.map(card).join('')}</div>` : '<p class="dim">Build a routine with your own exercises and it will show up here.</p>'}</section>
  <section class="card"><h2>Ready-made</h2><div class="list">${PROGRAMS.map(card).join('')}</div></section>
  <section class="card span"><h2>History</h2>${S.workouts.length ? `<div class="list">${S.workouts.slice(0, 60).map(w => `<button class="row" data-a="workout" data-v="${esc(w.id)}"><span><b>${esc(w.n)}</b><small>${short(w.d)} · ${Math.max(1, Math.round((w.end - w.at) / 6e4))} min · ${w.x.reduce((t, x) => t + x.s.length, 0)} sets</small></span><b>${tot(volume(w))} ${totalUnit()}</b></button>`).join('')}</div>` : '<p class="dim">Finished workouts are listed here.</p>'}</section></div>`;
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
  return `<section class="card span"><h2>Running and swimming</h2>${m ? `<div class="bar"><b>${MOVES[m.k][0]}${m.at ? '' : ', paused'}</b><b class="num" id="mt" style="font-size:44px">${long(moveTime())}</b></div><div class="btns"><button class="sec" data-a="movehold">${m.at ? 'Pause' : 'Resume'}</button><button class="pri" data-a="movedone">Finish</button></div><button class="link" data-a="movedrop">Discard</button>`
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
  ${field('cn', 'Notes (optional)', c.note, 'maxlength="300"')}<button class="pri">Save</button>${c.id ? `<button type="button" class="sec" data-a="movedel" data-v="${esc(c.id)}">Delete</button>` : ''}`);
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
  ${sport === 'run' ? `<div class="seg" role="group" aria-label="Distance unit">${[['', 'Kilometres'], ['1', 'Miles']].map(([v, n]) => `<button data-a="miles" data-v="${v}" aria-pressed="${!!v === !!S.set.miles}">${n}</button>`).join('')}</div>` : ''}
  ${l.length ? `<div class="tot" style="grid-template-columns:repeat(3,1fr)"><div><b class="num">${far(sum(wk, 'm'), sport)}</b><br><span>this week</span></div><div><b class="num">${long(sum(wk, 's'))}</b><br><span>time this week</span></div><div><b class="num">${far(sum(l, 'm'), sport)}</b><br><span>all time</span></div></div>
  <h3>Distance each week, ${sport === 'swim' ? 'm' : S.set.miles ? 'mi' : 'km'}</h3><div class="week" style="grid-template-columns:repeat(8,1fr);gap:6px">${weeks.map(([a, m]) => `<div><span>${m ? u(m) : ''}</span><i style="height:${m / top * 70}%"></i><span class="dim">${fmt(a, { day: 'numeric', month: 'numeric' })}</span></div>`).join('')}</div>
  <h3>Pace</h3><p class="dim">Lower is faster.</p><div>${line(pts, paceUnit(sport), clock)}</div>
  <p>Longest: <b>${far(longest.m, sport)}</b> on ${short(longest.d)}.${quick ? ` Fastest pace: <b>${clock(Math.round(pace(quick)))} ${paceUnit(sport)}</b> on ${short(quick.d)}.` : ''}</p>` : `<p class="dim">Your ${name.toLowerCase()} totals and pace graph start with the first one you log in Train.</p>`}</section>`;
}
let range = 'all';
function lifted() {
  const now = new Date(), from = { week: shift(key(), -6), month: key(new Date(now.getFullYear(), now.getMonth(), 1)), year: `${now.getFullYear()}-01-01`, all: '' }[range];
  const l = S.workouts.filter(w => w.d >= from), sum = l.reduce((t, w) => t + volume(w), 0), top = l.reduce((a, w) => !a || volume(w) > volume(a) ? w : a, null), max = top ? volume(top) : 0, u = totalUnit();
  return `<section class="card span"><h2>Total weight lifted</h2><div class="seg" role="group" aria-label="Time range">${[['week', '7 days'], ['month', 'This month'], ['year', 'This year'], ['all', 'All time']].map(([k, n]) => `<button data-a="range" data-v="${k}" aria-pressed="${k === range}">${n}</button>`).join('')}</div>
  <div class="seg" role="group" aria-label="Weight unit">${[['kg', 'Kilos'], ['lb', 'Pounds'], ['t', 'Tonnes']].map(([k, n]) => `<button data-a="unit" data-v="${k}" aria-pressed="${k === u}">${n}</button>`).join('')}</div>
  <p><b class="num" id="sum" style="font-size:52px">${tot(sum)}</b> ${u}</p>
  ${l.length ? `<p class="dim">${l.length} session${l.length === 1 ? '' : 's'}, average ${tot(sum / l.length)} ${u}. Biggest: ${esc(top.n)}, ${tot(max)} ${u} on ${short(top.d)}.</p>
  <div class="list">${l.slice(0, 10).map(w => `<button class="row vol" data-a="workout" data-v="${esc(w.id)}"><span>${esc(w.n)}<small> ${short(w.d)}</small><i style="width:${max ? volume(w) / max * 100 : 0}%"></i></span><b>${tot(volume(w))}</b></button>`).join('')}</div>${l.length > 10 ? `<p class="dim">Showing the latest 10. The total counts all ${l.length}.</p>` : ''}` : '<p class="dim">No finished sessions in this range yet.</p>'}
  <p class="dim">Weight × reps for every working set. Warm-ups and bodyweight sets aren't counted. For dumbbells, log both together if you want both counted.</p></section>`;
}
/* one point per day for an exercise, oldest first */
const METRICS = { top: ['Heaviest', x => out(Math.max(...x.map(s => s.w)))], one: ['Est. 1-rep max', x => out(Math.max(...x.map(e1)))], vol: ['Total lifted', x => Math.round(out(x.reduce((t, s) => t + s.w * s.r, 0)))], reps: ['Best reps', x => Math.max(...x.map(s => s.r))] };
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
  const names = [...new Set(S.workouts.flatMap(w => w.x.map(x => x.n)))].filter(n => liftHistory(n).length);
  return `<section class="card span"><h2>Exercise progress</h2>${names.length ? `<p class="dim">Latest session against the one before. Tap an exercise for its graphs.</p><div class="list two">${names.map(n => { const k = mainMetric(n), v = points(n, k).map(p => p[1]), u = k === 'top' ? S.set.unit : 'reps'; return `<button class="row" data-a="graph" data-v="${esc(n)}"><span><b>${esc(n)}</b><small>${change(v.at(-1), v.at(-2), u)}</small></span>${spark(v)}<b>${v.at(-1)} ${u}</b></button>`; }).join('')}</div>` : '<p class="dim">Finish a workout and each exercise gets its own graph here.</p>'}</section>`;
}
function graph(name, k = mainMetric(name)) {
  const h = liftHistory(name), p = points(name, k), u = k === 'reps' ? 'reps' : S.set.unit;
  openSheet(name, h.length ? `<div class="seg" role="group" aria-label="What to show">${Object.entries(METRICS).map(([m, [n]]) => `<button type="button" data-a="metric" data-v="${m}" aria-pressed="${m === k}">${n}</button>`).join('')}</div>
  <div>${line(p, u)}</div>${p.length > 1 ? `<p><b>${change(p.at(-1)[1], p.at(-2)[1], u)}</b> <span class="dim">since the session before. Best: ${Math.max(...p.map(x => x[1])).toLocaleString()} ${u}</span></p>` : ''}
  <h3>Sessions</h3><div class="list">${h.slice(-30).reverse().map(([d, x]) => `<div class="row"><span><b>${short(d)}</b><small>${x.map(s => `${out(s.w)} × ${s.r}`).join(', ')}</small></span></div>`).join('')}</div>` : '<p>No finished sessions with this exercise yet. Its graph starts after your first one.</p>');
  sheet.graph = name;
}
function viewStats() {
  const days = [...Array(7)].map((_, i) => shift(key(), i - 6)), k = days.map(d => total(d).k), max = Math.max(S.set.kcal, ...k), logged = k.filter(Boolean);
  const since = shift(key(), -6), wk = S.workouts.filter(w => w.d >= since), mus = {};
  wk.forEach(w => w.x.forEach(x => mus[muscle(x.n)] = (mus[muscle(x.n)] || 0) + x.s.filter(s => s.t !== 'W').length));
  const kg = Object.keys(S.days).filter(d => S.days[d].kg).sort().slice(-180).map(d => [d, out(S.days[d].kg)]);
  return head('Progress', `<p>${wk.length} workout${wk.length === 1 ? '' : 's'} and ${logged.length} day${logged.length === 1 ? '' : 's'} of food logged in the last 7 days</p>${tabs('part', part, [['lift', 'Weightlifting'], ['fit', 'Fitness'], ['body', 'Food and body']])}`) + `<div class="wrap cols">${{
    lift: () => `${lifted()}${exerciseGraphs()}<section class="card span"><h2>Sets per muscle, last 7 days</h2>${Object.keys(mus).length ? Object.entries(mus).sort((a, b) => b[1] - a[1]).map(([m, n]) => `<div class="mus"><span>${esc(m)}</span><div><i style="width:${n / Math.max(...Object.values(mus)) * 100}%"></i></div><b>${n}</b></div>`).join('') : '<p class="dim">No sets this week yet.</p>'}</section>`,
    fit: cardioStats,
    body: () => `<section class="card"><h2>Calories, last 7 days</h2><p class="dim">${logged.length ? `Average ${r0(logged.reduce((a, b) => a + b, 0) / logged.length)} on days you logged, target ${r0(S.set.kcal)}` : 'Nothing logged yet.'}</p>
  <div class="week">${days.map((d, i) => `<div><span>${k[i] ? r0(k[i]) : ''}</span><i style="height:${k[i] / max * 75}%"></i><span class="dim">${fmt(d, { weekday: 'short' })}</span></div>`).join('')}</div></section><section class="card"><h2>Body weight</h2>${line(kg, S.set.unit)}</section>`
  }[part]()}</div>`;
}
function render() {
  $('#main').innerHTML = { day: viewDay, train: viewTrain, stats: viewStats, friends: viewFriends }[view]();
  $('#nav').innerHTML = [['day', 'Food', I.day], ['scan', 'Scan', I.scan], ['train', 'Train', I.train], ['stats', 'Progress', I.stats], ['friends', 'Friends', I.friends]].map(([v, n, i]) => `<button data-a="${v === 'scan' ? 'scan' : 'go'}" data-v="${v}" ${v === view ? 'aria-current="page"' : ''}>${i}${n}</button>`).join('');
  tick();
}

/* ---------- sheets ---------- */
const sheet = $('#sheet');
function openSheet(title, html) {
  stopCam(); const t = $('#toast'); if (sheet.contains(t)) document.body.append(t); sheet.innerHTML = `<form class="sh" novalidate><div class="bar"><h2>${esc(title)}</h2><button type="button" class="ic" data-a="close" aria-label="Close">${I.x}</button></div>${html}</form>`;
  sheet.onsub = null; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0;
}
const closeSheet = () => sheet.close();
sheet.addEventListener('close', () => { stopCam(); document.body.append($('#toast')); });
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
sheet.addEventListener('submit', e => { e.preventDefault(); sheet.onsub?.(); });
const F = id => $('#' + id)?.value ?? '';
const field = (id, label, v = '', x = 'inputmode="decimal"') => `<label>${label}<input id="${id}" value="${esc(v)}" autocomplete="off" ${x}></label>`;

/* food */
let meal = 0;
const autoMeal = () => { const h = new Date().getHours(); return h < 11 ? 0 : h < 15 ? 1 : h < 21 ? 2 : 3; };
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
  return `<button type="button" class="row" data-a="food" data-v="${i}"><span><b>${esc(f.n)}</b><small>${esc([f.b, g ? `${r1(want.q)} ${want.u}` : f.s].filter(Boolean).join(' · '))}</small></span><b>${r0(f.k * (g || f.g) / 100)}</b></button>`;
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
  openSheet('Add to ' + MEALS[meal].toLowerCase(), `<input id="q" type="search" placeholder="Try: 30 ml olive oil" aria-label="Search foods" autocomplete="off">
  <div class="g3"><button type="button" class="pri" data-a="scan" data-v="keep">Scan</button><button type="button" class="sec" data-a="quick">Quick add</button><button type="button" class="sec" data-a="newfood">New food</button></div>
  <div class="list" id="res">${foodRows('')}</div>`);
}
function portion(f, entry, amt) {
  const us = unitsFor(f), ok = x => x && us.some(([k]) => k === x.u), init = entry && ok(entry) ? entry : ok(amt) ? amt : { q: 1, u: 's' };
  openSheet(f.n, `${f.b ? `<p class="dim">${esc(f.b)}</p>` : ''}<div class="g2">${field('qty', 'Amount', init.q)}<label>Unit<select id="unit">${us.map(([k, n]) => `<option value="${k}" ${k === init.u ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>
  <div class="seg" role="group" aria-label="Meal">${MEALS.map((m, i) => `<button type="button" data-a="meal" data-v="${i}" aria-pressed="${i === meal}">${m}</button>`).join('')}</div>
  <div class="tot" id="tot"></div>${f.code ? '<p class="dim">Check the numbers against the package. Volunteers enter them, so some are wrong.</p>' : ''}
  <button class="pri">${entry ? 'Save' : 'Add'}</button><div class="btns"><button type="button" class="sec" data-a="fixfood">Correct this food</button>${entry ? '<button type="button" class="sec" data-a="delentry">Delete</button>' : ''}</div>`);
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
  const d = editDay(date); x.m = meal;
  if (x.id) { const i = d.e.findIndex(e => e.id === x.id); if (i < 0) d.e.push(x); else d.e[i] = x; } else { x.id = uid(); x.at = Date.now(); d.e.push(x); }
  if (save()) toast(`${x.n} saved to ${MEALS[meal].toLowerCase()}`); closeSheet(); render();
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
function keepFood(f) { S.foods = [f, ...S.foods.filter(x => x.id !== f.id)]; save(); }
function quick(entry) {
  openSheet(entry ? 'Edit quick add' : 'Quick add', `${field('qn', 'Name (optional)', entry?.n, '')}<div class="g4">${field('qk', 'kcal', entry ? r1(entry.k) : '')}${field('qp', 'Protein', entry ? r1(entry.p) : '')}${field('qc', 'Carbs', entry ? r1(entry.c) : '')}${field('qf', 'Fat', entry ? r1(entry.f) : '')}</div><button class="pri">Save</button>${entry ? '<button type="button" class="sec" data-a="delentry">Delete</button>' : ''}`);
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
  <div class="btns"><button type="button" class="sec" data-a="torch" id="torch" hidden>Light</button><label class="sec" style="border-radius:10px;padding:10px 14px;text-align:center;color:var(--ink);font-size:16px;cursor:pointer">Use a photo<input id="photo" type="file" accept="image/*" style="position:absolute;width:1px;height:1px;min-height:0;opacity:0"></label></div>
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
function tick() {
  const el = $('#el'); if (el && S.active) { const s = (Date.now() - S.active.at) / 1000; el.textContent = s > 3600 ? `${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m` : clock(s); }
  if ($('#mt')) $('#mt').textContent = long(Math.floor(moveTime()));
  const b = $('#rest'), left = Math.ceil((restEnd - Date.now()) / 1000);
  if (restEnd && left <= 0) { restEnd = 0; toast('Rest over. Next set.'); navigator.vibrate?.([200, 100, 200]); try { const o = audio.createOscillator(); o.connect(audio.destination); o.start(); o.stop(audio.currentTime + .25); } catch {} }
  b.hidden = !restEnd; if (restEnd) { if (!b.innerHTML) b.innerHTML = '<span>Rest</span><button data-a="rest" data-v="-15">−15</button><b class="num" id="rl"></b><button data-a="rest" data-v="15">+15</button><button data-a="rest" data-v="0">Skip</button>'; $('#rl').textContent = clock(left); }
}
setInterval(tick, 500);
function begin(n, x) { area = 'lift'; S.active = { id: uid(), n, at: Date.now(), x: x.map(([n, s, r]) => ({ n, r, s: [...Array(s)].map(() => ({ w: null, r: null })) })) }; view = 'train'; save(); render(); scrollTo(0, 0); }
let onPick;
let exMuscle = '';
function exSearch(q) { // start of a word first, so "lat" finds lateral raises and lat pulldowns
  const all = [...Object.values(FORMS), ...S.exercises.map(x => ({ n: x.n, m: x.m, words: '' }))].filter(x => !exMuscle || x.m === exMuscle);
  const flat = t => ` ${t.toLowerCase().replace(/[-']/g, ' ')} `, w = flat(q).trim().split(/\s+/).filter(Boolean); if (!w.length) return all;
  return all.map(x => {
    const n = flat(x.n), o = flat(`${x.words || ''} ${x.m} ${x.n.replace(/[- ]/g, '')}`); let sc = n.length / 100;
    for (const v of w) { const a = n.startsWith(' ' + v) ? 0 : n.includes(' ' + v) ? 1 : o.includes(' ' + v) ? 3 : v.length > 2 && n.includes(v) ? 5 : null; if (a == null) return null; sc += a; }
    return [sc, x];
  }).filter(Boolean).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
function exSheet(cb, title = 'Choose an exercise') {
  onPick = cb; exMuscle = ''; openSheet(title, '<input id="xq" type="search" placeholder="Search, like lat or curl" aria-label="Search exercises" autocomplete="off"><div class="chips scroll" id="xc"></div><div id="xr"></div>');
  const show = () => {
    const q = F('xq').trim(), hit = exSearch(q), known = FORMS[q] || [...Object.keys(FORMS), ...S.exercises.map(x => x.n)].some(n => n.toLowerCase() === q.toLowerCase());
    $('#xc').innerHTML = ['', ...Object.keys(EXERCISES)].map(m => `<button type="button" data-a="muscle" data-v="${m}" aria-pressed="${m === exMuscle}">${m || 'All'}</button>`).join('');
    $('#xr').innerHTML = `<div class="list">${hit.map(({ n, m }) => `<button type="button" class="row" data-a="pickex" data-v="${esc(n)}">${formSvg(n) || '<i class="thumb"></i>'}<span><b>${esc(n)}</b><small>${esc(m)}</small></span></button>`).join('')}</div>` + (q && !known ? `<label>Not listed? Muscle group for “${esc(q)}”<select id="xm">${[...Object.keys(EXERCISES), 'Other'].map(m => `<option>${m}</option>`).join('')}</select></label><br><button type="button" class="pri wide" data-a="newex">Create it</button>` : '');
  }; sheet.exShow = show; show(); $('#xq').oninput = show; sheet.onsub = () => {};
}
const formSheet = n => openSheet(n, FORMS[n] ? `${formCard(n)}<p class="dim">Works: ${esc(FORMS[n].m.toLowerCase())}. A general guide, not coaching. Start light, and stop if something hurts.</p><button type="button" class="sec" data-a="graph" data-v="${esc(n)}">My progress on this</button>` : '<p>There is no picture for exercises you created yourself.</p>');
let draft;
function planEx(n) {
  const p = last(n).filter(s => s.t !== 'W'), top = p[0];
  openSheet(n, `${formCard(n)}<div class="g3">${field('es', 'Sets', p.length || 3, 'inputmode="numeric"')}${field('er', 'Reps', top?.r || 10, 'inputmode="numeric"')}${field('ew', `Weight, ${S.set.unit}`, top?.w ? out(top.w) : '', 'inputmode="decimal" placeholder="0"')}</div>
  ${p.length ? `<p class="dim">Last time: ${p.map(s => `${out(s.w)} × ${s.r}`).join(', ')}</p>` : ''}<button class="pri">Add to workout</button><p class="dim">You can still change any set as you go.</p>`);
  sheet.onsub = () => {
    const c = Math.round(num(F('es'))), r = Math.round(num(F('er'))), w = F('ew').trim() ? into(F('ew')) : null;
    if (c < 1 || c > 20) return toast('Choose 1 to 20 sets'); if (!r) return toast('Enter the reps first');
    S.active.x.push({ n, r, s: [...Array(c)].map(() => ({ w, r })) }); closeSheet(); changed(); scrollTo(0, document.body.scrollHeight);
  };
}
function routineSheet() {
  openSheet(draft.id ? 'Edit routine' : 'New routine', `${field('rn', 'Name', draft.n, '')}<div class="list">${draft.x.map((x, i) => `<div class="row"><span><b>${esc(x[0])}</b></span><input style="width:58px" inputmode="numeric" data-r="${i}.1" aria-label="Sets of ${esc(x[0])}" value="${x[1]}"><small>×</small><input style="width:58px" inputmode="numeric" data-r="${i}.2" aria-label="Reps of ${esc(x[0])}" value="${x[2]}"><button type="button" class="ic" data-a="rmr" data-v="${i}" aria-label="Remove ${esc(x[0])}">${I.x}</button></div>`).join('') || '<p class="dim">Add your first exercise. Each one gets sets × reps.</p>'}</div>
  <button type="button" class="sec" data-a="addr">Add exercise</button><button class="pri">Save routine</button>${draft.id ? '<button type="button" class="link" data-a="delr">Delete routine</button>' : ''}`);
  $('#rn').oninput = () => draft.n = F('rn');
  sheet.onsub = () => {
    if (!draft.n.trim()) return toast('Name the routine first'); if (!draft.x.length) return toast('Add an exercise first');
    const r = { id: draft.id || uid(), n: draft.n.trim(), x: draft.x.map(([n, s, r]) => [n, Math.min(20, Math.max(1, Math.round(num(s)))), Math.round(num(r))]) }, i = S.routines.findIndex(x => x.id === r.id);
    i < 0 ? S.routines.push(r) : S.routines[i] = r; save(); closeSheet(); render();
  };
}
function finish() {
  const a = S.active, x = a.x.map(x => ({ n: x.n, s: x.s.filter(s => s.ok).map(({ w, r, t }) => ({ w: w || 0, r, ...(t ? { t } : {}) })) })).filter(x => x.s.length);
  if (!x.length) return toast('Tick at least one set first');
  const w = { id: a.id, n: a.n, d: key(new Date(a.at)), at: a.at, end: Date.now(), x };
  const pr = [...new Set(x.map(e => e.n))].filter(n => { const b = best(n), m = Math.max(...x.filter(e => e.n === n).flatMap(e => e.s.map(e1))); return b && m > b + .01; });
  S.workouts.unshift(w); S.workouts.sort((a, b) => b.at - a.at); S.active = null; restEnd = 0; save(); render(); scrollTo(0, 0); showWorkout(w, pr);
}
function showWorkout(w, pr = []) {
  openSheet(w.n, `<p class="dim">${fmt(w.d)} · ${Math.max(1, Math.round((w.end - w.at) / 6e4))} min · ${tot(volume(w))} ${totalUnit()} lifted</p>${pr.length ? `<p><b>New best: ${esc(pr.join(', '))}</b></p>` : ''}
  <div class="list">${w.x.map(x => `<div class="row"><span><b>${esc(x.n)}</b><small>${x.s.map(s => `${out(s.w)} ${S.set.unit} × ${s.r}${s.t ? ` (${{ W: 'warm-up', D: 'drop' }[s.t]})` : ''}`).join(', ')}</small></span></div>`).join('')}</div>
  <button type="button" class="pri" data-a="repeat" data-v="${esc(w.id)}">Do it again</button><div class="btns"><button type="button" class="sec" data-a="wtor" data-v="${esc(w.id)}">Save as routine</button><button type="button" class="sec" data-a="delw" data-v="${esc(w.id)}">Delete</button></div>`);
}

/* ---------- settings ---------- */
function settings() {
  const s = S.set;
  openSheet('Settings', `<h3>Daily targets</h3><div class="g4">${field('sk', 'kcal', s.kcal)}${field('sp', 'Protein', s.p)}${field('sc', 'Carbs', s.c)}${field('sf', 'Fat', s.f)}</div><button type="button" class="sec" data-a="calc">Work out my targets</button>
  <div class="g2"><label>Weight unit<select id="su"><option value="lb">Pounds</option><option value="kg" ${s.unit === 'kg' ? 'selected' : ''}>Kilograms</option></select></label>${field('sr', 'Rest timer, seconds', s.rest, 'inputmode="numeric"')}</div><button class="pri">Save settings</button>
  ${friends?.signedIn() ? '<h3>Friends</h3><button type="button" class="sec" data-a="fr" data-v="account">Friends account and sharing</button>' : ''}
  <h3>Backup</h3><p class="dim">Your logs are kept on this phone. If you use Friends, a copy of your finished workouts is online too. Save a backup now and then, and before you change phones or delete the app.</p>
  <div class="g2"><button type="button" class="sec" data-a="backup">Save backup</button><label class="sec" style="border-radius:10px;padding:10px;text-align:center;color:var(--ink);font-size:16px;cursor:pointer">Restore<input id="restore" type="file" accept=".json,application/json" style="position:absolute;width:1px;height:1px;min-height:0;opacity:0"></label></div>
  <p class="dim">Packaged products come from <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener" style="color:inherit">Open Food Facts</a>, under the Open Database License. A scan or online search sends them only the barcode or the words you typed. Generic foods come from the USDA National Nutrient Database, release 28.</p>`);
  sheet.onsub = () => { if (!num(F('sk'))) return toast('Enter a calorie target first'); Object.assign(s, { kcal: Math.round(num(F('sk'))), p: Math.round(num(F('sp'))), c: Math.round(num(F('sc'))), f: Math.round(num(F('sf'))), unit: F('su'), ...(F('su') !== s.unit ? { tonnes: false } : {}), rest: Math.round(num(F('sr'))), done: 1 }); save(); closeSheet(); render(); };
  $('#restore').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const n = load(await f.text()); if (!confirm(`Replace everything in the app with this backup? It has ${Object.keys(n.days).length} days and ${n.workouts.length} workouts.`)) return; S = n; broken = false; save(); closeSheet(); render(); toast('Backup restored'); }
    catch { toast('That file is not a Two Plates backup'); }
  };
}
async function backup() {
  const f = new File([JSON.stringify(S)], `two-plates-${key()}.json`, { type: 'application/json' });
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

/* ---------- actions ---------- */
const at = v => v.split('.').map(Number);
const changed = () => { save(); render(); };
const A = {
  go: v => { view = v; if (v === 'day') date = key(); if (v === 'friends' && !friends) loadFriends(); render(); scrollTo(0, 0); }, date: v => { const n = shift(date, +v); if (n <= key()) { date = n; render(); } },
  close: closeSheet, settings, calc: calcSheet, backup, undo: () => { undoFn?.(); undoFn = null; $('#toast').hidden = true; changed(); },
  add: v => { meal = +v; addSheet(); }, quick: () => quick(), newfood: () => foodForm(), scan: v => { if (v !== 'keep') { meal = autoMeal(); if (view !== 'day') date = key(); view = 'day'; render(); } scan(); },
  food: v => portion(found[+v], null, want), online, reload: () => { loadBig(); $('#res').innerHTML = foodRows(F('q')); }, meal: (v, b) => { meal = +v; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }, fixfood: () => foodForm(sheet.food, '', sheet.entry),
  entry: v => { const x = day(date).e.find(e => e.id === v); if (!x) return; meal = x.m; x.food ? portion(x.food, x) : quick(x); },
  delentry: () => { const d = date, x = sheet.entry; S.days[d].e = S.days[d].e.filter(e => e.id !== x.id); closeSheet(); changed(); toast(`${x.n} deleted`, () => editDay(d).e.push(x)); },
  copy: v => { const l = day(shift(date, -1)).e.filter(x => x.m === +v); editDay(date).e.push(...l.map(x => ({ ...x, id: uid(), at: Date.now() }))); changed(); },
  water: v => { const d = editDay(date); d.water = Math.max(0, (d.water || 0) + +v); changed(); },
  weigh: () => { const k = date; openSheet('Body weight', `${field('bw', `${dayName(k)}, ${S.set.unit}`, day(k).kg ? out(day(k).kg) : '')}<button class="pri">Save weight</button>`); sheet.onsub = () => { const w = into(F('bw')); if (w && (w < 20 || w > 400)) return toast('Check that number'); editDay(k).kg = w || undefined; closeSheet(); changed(); }; $('#bw').focus(); },
  torch: () => { const t = cam?.getVideoTracks()[0]; if (t) t.applyConstraints({ advanced: [{ torch: sheet.lit = !sheet.lit }] }).catch(() => {}); },
  empty: () => begin('Workout', []), start: v => { const r = [...S.routines, ...PROGRAMS].find(r => r.id === v); begin(r.n, r.x); },
  addset: v => { const s = S.active.x[+v].s, l = s.at(-1); s.push({ w: l?.w ?? null, r: null }); changed(); }, rmset: v => { S.active.x[+v].s.pop(); changed(); },
  settype: v => { const [i, j] = at(v), s = S.active.x[i].s[j]; s.t = { undefined: 'W', '': 'W', W: 'D', D: '' }[s.t]; changed(); },
  tick: v => {
    const [i, j] = at(v), x = S.active.x[i], s = x.s[j]; if (s.ok) { s.ok = 0; return changed(); }
    const p = last(x.n)[j]; s.w ??= p?.w ?? 0; s.r ??= p?.r ?? (x.r || null); if (!s.r) return toast('Enter the reps first'); s.ok = 1;
    if (S.set.rest) { restEnd = Date.now() + S.set.rest * 1000; try { audio ||= new (window.AudioContext || webkitAudioContext); audio.resume(); } catch {} } changed();
  },
  fr: (v, b) => friends.act(v, b), frload: loadFriends,
  area: v => { area = v; render(); scrollTo(0, 0); }, part: v => { part = v; render(); scrollTo(0, 0); },
  sport: v => { sport = v; render(); }, miles: v => { S.set.miles = !!v; changed(); },
  movego: v => { S.move = { k: v, at: Date.now(), held: 0 }; changed(); }, movelog: v => moveSheet(v), cardio: v => { const c = S.cardio.find(c => c.id === v); if (c) moveSheet(c.k, c); },
  movehold: () => { const m = S.move; if (m.at) { m.held += Date.now() - m.at; m.at = 0; } else m.at = Date.now(); changed(); },
  movedone: () => { const m = S.move; if (m.at) { m.held += Date.now() - m.at; m.at = 0; } changed(); moveSheet(m.k, { s: Math.max(1, Math.round(m.held / 1000)) }, true); },
  movedrop: () => { const m = S.move; S.move = null; changed(); toast('Discarded', () => S.move ||= m); },
  movedel: v => { const c = S.cardio.find(c => c.id === v); S.cardio = S.cardio.filter(x => x !== c); closeSheet(); changed(); toast(`${MOVES[c.k][0]} deleted`, () => { S.cardio.push(c); S.cardio.sort((a, b) => b.at - a.at); }); },
  unit: v => { S.set.tonnes = v === 't'; if (v !== 't') S.set.unit = v; changed(); },
  range: v => { range = v; render(); },
  rest: v => { restEnd = +v ? restEnd + v * 1000 : 0; tick(); },
  addex: () => exSheet(planEx), library: () => exSheet(formSheet, 'Exercise library'), form: v => formSheet(v), muscle: v => { exMuscle = v; sheet.exShow(); }, graph: v => graph(v), metric: v => graph(sheet.graph, v),
  exmenu: v => { const i = +v, l = S.active.x; openSheet(l[i].n, `<button type="button" class="sec" data-a="moveex" data-v="${i}.-1" ${i ? '' : 'disabled'}>Move up</button><button type="button" class="sec" data-a="moveex" data-v="${i}.1" ${i < l.length - 1 ? '' : 'disabled'}>Move down</button><button type="button" class="sec" data-a="swapex" data-v="${i}">Swap for another exercise</button><button type="button" class="link" data-a="rmex" data-v="${i}">Remove from workout</button>`); },
  moveex: v => { const [i, d] = at(v), l = S.active.x; [l[i], l[i + d]] = [l[i + d], l[i]]; closeSheet(); changed(); },
  swapex: v => exSheet(n => { const x = S.active.x[+v]; x.n = n; x.s = x.s.map(() => ({ w: null, r: null })); closeSheet(); changed(); }),
  rmex: v => { const [x] = S.active.x.splice(+v, 1), a = S.active; closeSheet(); changed(); toast(`${x.n} removed`, () => a.x.splice(+v, 0, x)); },
  pickex: v => onPick(v), newex: () => { const n = F('xq').trim(); S.exercises.push({ n, m: F('xm') }); save(); onPick(n); },
  finish, discard: () => { const a = S.active; S.active = null; restEnd = 0; changed(); toast('Workout discarded', () => S.active ||= a); },
  workout: v => showWorkout(S.workouts.find(w => w.id === v)), repeat: v => { const w = S.workouts.find(w => w.id === v); if (S.active) return toast('Finish your current workout first'); closeSheet(); begin(w.n, w.x.map(x => [x.n, x.s.length, x.s[0].r])); },
  delw: v => { const w = S.workouts.find(w => w.id === v); S.workouts = S.workouts.filter(x => x !== w); closeSheet(); changed(); toast('Workout deleted', () => { S.workouts.push(w); S.workouts.sort((a, b) => b.at - a.at); }); },
  wtor: v => { const w = S.workouts.find(w => w.id === v); draft = { n: w.n, x: w.x.map(x => [x.n, x.s.length, x.s[0].r]) }; routineSheet(); },
  routine: v => { draft = v ? structuredClone(S.routines.find(r => r.id === v)) : { n: '', x: [] }; routineSheet(); },
  addr: () => exSheet(n => { draft.x.push([n, 3, 10]); routineSheet(); }), rmr: v => { draft.x.splice(+v, 1); routineSheet(); },
  delr: () => { const r = S.routines.find(r => r.id === draft.id); S.routines = S.routines.filter(x => x !== r); closeSheet(); changed(); toast('Routine deleted', () => S.routines.push(r)); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v, b); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') $('#res').innerHTML = foodRows(t.value);
  if (t.dataset.s && S.active) { const [i, j, k] = t.dataset.s.split('.'); S.active.x[i].s[j][k] = t.value.trim() === '' ? null : k === 'w' ? into(t.value) : Math.round(num(t.value)); save(); $('#live').textContent = tot(volume({ x: S.active.x.map(x => ({ s: x.s.filter(s => s.ok) })) })); }
  if (t.dataset.r) { const [i, k] = at(t.dataset.r); draft.x[i][k] = t.value; }
});
let seen = key();
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (cam) closeSheet(); } else if (seen !== key()) { if (date === seen) date = key(); seen = key(); render(); } });
render(); loadBig(); if (S.social) loadFriends();
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
