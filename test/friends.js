// Google login and friends. Only finished workouts and a display name leave the phone.
// Uses S, save, render, toast, openSheet and friends from app.js.
import { initializeApp } from './vendor/firebase/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut, deleteUser } from './vendor/firebase/firebase-auth.js';
import { getFirestore, doc, collection, getDoc, getDocs, setDoc, updateDoc, deleteDoc, writeBatch, query, where, orderBy, limit } from './vendor/firebase/firebase-firestore-lite.js';

// These identify the project and are meant to be public. firestore.rules protects the data.
const app = initializeApp({
  apiKey: 'AIzaSyBrQ-9X_lQyilsU5VBuRWSEAsJWgSv8DmQ', authDomain: 'two-plates-9559b.firebaseapp.com', projectId: 'two-plates-9559b',
  storageBucket: 'two-plates-9559b.firebasestorage.app', messagingSenderId: '28088366665', appId: '1:28088366665:web:7097b72688ff1e455b7198'
});
// Accounts that get the Live / Test switch in Settings. An account ID is not a secret and gives no access to anything.
const TESTERS = ['ZlebSuLrKcNYPoTETGZ6rOUwZFo1'];
export const tester = () => !!st.user && TESTERS.includes(st.user.uid);
const auth = getAuth(app), db = getFirestore(app);
const st = { state: 'loading', user: null, me: null, links: [], names: {}, feed: [], note: '', loaded: false, best: null, bestAt: 0 };
const show = () => { if (view === 'friends') render(); else if (view === 'prs') paintPrs(); };
const mine = () => collection(db, 'users', st.user.uid, 'workouts');
const other = l => l.users.find(u => u !== st.user.uid);
const nameOf = u => st.names[u] || 'Someone';
const problem = e => {
  console.warn(e);
  return ({ 'permission-denied': 'The friends database refused that. Its privacy rules may not be published yet.', 'not-found': 'The friends database has not been created yet.', unavailable: 'No connection. Try again in a moment.',
    'auth/popup-blocked': 'The Google window was blocked. Tap the button again.', 'auth/popup-closed-by-user': 'Sign-in was closed before it finished.', 'auth/cancelled-popup-request': 'Sign-in was closed before it finished.',
    'auth/unauthorized-domain': 'This web address is not on the Firebase authorized domains list.', 'auth/operation-not-allowed': 'Google login is not switched on in Firebase.', 'auth/network-request-failed': 'No connection. Try again in a moment.' })[e?.code] || 'That did not work. Try again in a moment.';
};
const newCode = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return [...crypto.getRandomValues(new Uint8Array(8))].map(n => a[n % 32]).join(''); };
// Friends' workouts come from other people: keep only the fields and types we expect.
const N = v => Number.isFinite(+v) ? Math.min(1e13, Math.max(0, +v)) : 0;
const tidy = (id, w) => ({ id, n: String(w.n || 'Workout').slice(0, 100), d: /^\d{4}-\d\d-\d\d$/.test(w.d) ? w.d : key(), at: N(w.at), end: N(w.end), x: (Array.isArray(w.x) ? w.x : []).slice(0, 100).map(x => ({ n: String(x?.n || '').slice(0, 100), s: (Array.isArray(x?.s) ? x.s : []).slice(0, 100).map(s => ({ w: N(s?.w), r: N(s?.r), ...(['W', 'D'].includes(s?.t) ? { t: s.t } : {}) })), ...(x?.pr ? { pr: 1 } : {}), ...(x?.hw ? { hw: 1 } : {}) })) }); // pr: a new best on this lift. hw: they keep their weights private
const hides = w => w.x.some(x => x.hw), lifted = w => hides(w) ? 'Weights kept private' : `${tot(volume(w))} ${totalUnit()} lifted`;

export async function refresh() {
  if (!st.user || !st.me) return;
  st.note = '';
  try {
    st.links = (await getDocs(query(collection(db, 'friendships'), where('users', 'array-contains', st.user.uid)))).docs.map(d => ({ id: d.id, ...d.data() }));
    await Promise.all(st.links.map(async l => { const u = other(l), p = await getDoc(doc(db, 'people', u)).catch(() => null); if (p?.exists()) st.names[u] = String(p.data().name).slice(0, 40); }));
    const ok = st.links.filter(l => l.status === 'accepted').map(other);
    const all = await Promise.all(ok.map(async u => (await getDocs(query(collection(db, 'users', u, 'workouts'), orderBy('at', 'desc'), limit(15))).catch(() => ({ docs: [] }))).docs.map(d => ({ u, w: tidy(d.id, d.data()) }))));
    st.feed = all.flat().sort((a, b) => b.w.at - a.w.at).slice(0, 60); st.loaded = true; st.bestAt = 0;
  } catch (e) { st.note = problem(e); }
  show(); if (view === 'prs') best(); news();
}
/* a very small pop-up for each new squat, bench press or deadlift record of a friend, once, on the next open */
function news() {
  if (!st.loaded || st.note || !shown('friends')) return; const k = KEY + '.prseen'; let had = []; try { had = JSON.parse(localStorage.getItem(k)) || []; } catch {}
  const all = st.feed.map(f => ({ ...f, l: BIG3.filter(([, n]) => f.w.x.some(x => x.pr && x.n === n)) })).filter(f => f.l.length && f.w.d >= shift(key(), -7)), l = all.filter(f => !had.includes(f.w.id));
  if (!l.length) return; try { localStorage.setItem(k, JSON.stringify(all.map(f => f.w.id))); } catch {}
  const f = l[0], [t, n] = f.l[0], b = records([f.w]).get(n), more = f.l.length - 1, rest = l.length - 1;
  popup(`${nameOf(f.u)}: ${t.toLowerCase()} PR${b?.w ? `, ${prBig(n, b)}` : ''}${more ? ` and ${more} more` : ''}${rest ? ` (+${rest} more workout${rest === 1 ? '' : 's'})` : ''}`, () => rest ? A.go('friends') : seeWorkout(f));
}
const seeWorkout = ({ u, w }) => openSheet(`${nameOf(u)}: ${w.n}`, `<p class="dim">${short(w.d)} · ${minsText(w)}${lifted(w)}</p><div class="list">${w.x.map(x => `<div class="row"><span><b>${esc(x.n)}</b><small>${esc(setsText(x.n, x.s))}</small></span>${x.pr ? '<span class="tag">New PR</span>' : ''}</div>`).join('')}</div>`);
/* friends' heaviest lifts, worked out from the workouts they share. Only fetched when the PRs page is open. */
let bestRun = 0;
const pals = () => st.links.filter(l => l.status === 'accepted').map(other), haveAll = () => !!st.best && pals().every(u => st.best.has(u));
export async function best() {
  if (!st.me || !st.loaded || !ranked() || (haveAll() && Date.now() - st.bestAt < 3e5)) return;
  const run = ++bestRun, l = await Promise.all(pals().map(u => getDocs(query(collection(db, 'users', u, 'workouts'), orderBy('at', 'desc'), limit(200))).then(r => { const l = r.docs.map(d => tidy(d.id, d.data())); return [u, Object.assign(records(l), { hid: l.some(hides) })]; }, () => [u, null])));
  if (run !== bestRun || !st.me) return; st.best = new Map(l); st.bestAt = Date.now(); show();
}
export function board() {
  if (st.state === 'out' || (st.state === 'in' && !st.me)) return joinCard('Add your friends to see who lifts the most on bench press, squat and deadlift.');
  const card = x => `<section class="card"><div class="bar"><h2>Friends ranking</h2><button class="link" data-a="fr" data-v="refresh">Refresh</button></div>${x}</section>`;
  if (st.note) return card(`<p>${esc(st.note)}</p>`);
  if (st.loaded && !pals().length) return joinCard('Once a friend accepts your request, you both show up here.');
  if (!st.loaded || !haveAll()) return card('<p class="dim">Loading…</p>');
  const [t, n] = BIG3[rank], all = [{ me: 1, name: 'You', b: records().get(n) }, ...pals().map(u => { const r = st.best.get(u); return { name: nameOf(u), b: r?.get(n), lost: !r, hid: r?.hid }; })].map(p => p.b?.w ? p : { ...p, b: null });
  const beats = (a, b) => a.w > b.w || (a.w === b.w && a.r > b.r), up = all.filter(p => p.b).sort((a, b) => b.b.w - a.b.w || b.b.r - a.b.r), not = all.filter(p => !p.b);
  return card(`${tabs('rank', rank, BIG3.map(([t], i) => [i, t]))}<div class="list rank">${up.map(p => { const at = 1 + up.filter(o => beats(o.b, p.b)).length; return `<div class="row ${p.me ? 'me' : ''}"><b class="num at ${at === 1 ? 'first' : ''}">${at}</b><span><b>${esc(p.name)}</b><small>${prSub(n, p.b)}</small></span><b class="num pr">${prBig(n, p.b)}</b></div>`; }).join('')}
  ${not.map(p => `<div class="row"><b class="num at">–</b><span><b>${esc(p.name)}</b><small>${p.lost ? 'Could not load their workouts' : p.hid ? 'Keeps their weights private' : p.me ? `You haven't logged ${t.toLowerCase()} yet` : `No ${t.toLowerCase()} shared yet`}</small></span></div>`).join('')}</div>`);
}

/* keep the shared copy matching this phone */
let timer, running = false;
export function sync() { clearTimeout(timer); timer = setTimeout(push, 1200); }
async function push() {
  if (TEST) return; // nothing leaves the test copy
  const c = S.social; if (!st.user || !st.me || !c || c.uid !== st.user.uid) return;
  if (running) return sync();
  const want = c.on ? S.workouts.filter(w => w.at >= c.since).slice(0, 200) : [], ids = new Set(want.map(w => w.id));
  const how = c.weights === false ? 2 : 1; // what a sent workout was sent as: 1 with weights, 2 without. Changing the setting sends them all again
  const add = want.filter(w => c.sent[w.id] !== how).slice(0, 200), del = Object.keys(c.sent).filter(id => !ids.has(id)).slice(0, 200);
  if (!add.length && !del.length) return;
  running = true; const was = c.pr;
  try {
    const b = writeBatch(db);
    for (const w of add) { const prs = c.pr && w.end >= c.prAt ? newBig3(w) : []; b.set(doc(mine(), w.id), { n: String(w.n).slice(0, 100), d: w.d, at: w.at, end: w.end, x: w.x.slice(0, 100).map(x => ({ n: x.n, s: x.s.map(s => ({ w: how === 2 ? 0 : s.w, r: s.r, ...(s.t ? { t: s.t } : {}) })), ...(prs.includes(x.n) ? { pr: 1 } : {}), ...(how === 2 ? { hw: 1 } : {}) })) }); }
    for (const id of del) b.delete(doc(mine(), id));
    await b.commit(); add.forEach(w => c.sent[w.id] = S.workouts.includes(w) && was === c.pr ? how : 0); /* 0: edited while sending, so send again */ del.forEach(id => delete c.sent[id]); save();
  } catch (e) { console.warn(e); } // tried again on the next save or open
  running = false;
}

onAuthStateChanged(auth, async u => {
  st.user = u; st.me = null; st.links = []; st.feed = []; st.names = {}; st.note = ''; st.loaded = false; st.best = null; bestRun++;
  if (TEST && u && !tester()) return location.replace('../');
  if (!u) { st.state = 'out'; return show(); }
  try {
    const p = await getDoc(doc(db, 'people', u.uid)); if (st.user !== u) return;
    st.state = 'in';
    if (p.exists()) { st.me = p.data(); if (S.social?.uid !== u.uid) { S.social = { uid: u.uid, on: true, since: Date.now(), sent: {} }; save(); } sync(); show(); refresh(); }
    else { show(); if (view === 'friends') setup(); }
  } catch (e) { st.state = 'broken'; st.note = problem(e); show(); }
});

function setup() {
  openSheet('Set up friends', `${field('fnm', 'Name your friends will see', (st.user.displayName || '').split(' ')[0].slice(0, 40), 'maxlength="40"')}
  <label>Which workouts to share<select id="fpast"><option value="0">Only ones I finish from now on</option><option value="1">My earlier ones too</option></select></label>
  <p class="dim">Friends you accept see your finished workouts: exercises, weights, reps and dates. Food, calories and body weight are never sent.</p><button class="pri">Start</button>`);
  sheet.onsub = async () => {
    const name = F('fnm').trim(); if (!name) return toast('Enter a name first');
    const since = F('fpast') === '1' ? 0 : Date.now(), uid = st.user.uid, code = newCode();
    try {
      const b = writeBatch(db); b.set(doc(db, 'codes', code), { uid }); b.set(doc(db, 'people', uid), { name, code }); await b.commit();
      st.me = { name, code }; S.social = { uid, on: true, since, sent: {} }; save(); closeSheet(); show(); refresh();
    } catch (e) { toast(problem(e)); }
  };
}

const top = head => `<header class="top"><div class="bar"><h1>Friends</h1><button class="ic" data-a="settings" aria-label="Settings">${I.gear}</button></div>${head}</header>`;
const note = () => st.note ? `<div class="card span" role="status"><p>${esc(st.note)}</p><button class="sec" data-a="fr" data-v="refresh">Try again</button></div>` : '';
export function html() {
  if (st.state === 'loading') return top('') + '<div class="wrap"><p class="dim">Loading…</p></div>';
  if (st.state === 'broken') return top('') + `<div class="wrap">${note()}<button class="link" data-a="fr" data-v="out">Sign out</button></div>`;
  if (st.state === 'out') return top('<p>See what your friends lifted, and show them yours.</p>') + `<div class="wrap"><section class="card"><h2>Sign in to add friends</h2><p>You need this only for friends. Everything else works without an account.</p><button class="pri" data-a="fr" data-v="in">Continue with Google</button>
    <p class="dim">Friends you accept see your finished workouts and the name you choose. Food, calories and body weight stay on this phone.</p></section></div>`;
  if (!st.me) return top('') + '<div class="wrap"><section class="card"><h2>One more step</h2><p>Choose the name your friends will see.</p><button class="pri" data-a="fr" data-v="setup">Set up friends</button><button class="link" data-a="fr" data-v="out">Sign out</button></section></div>';
  const inc = st.links.filter(l => l.status === 'pending' && l.from !== st.user.uid), sent = st.links.filter(l => l.status === 'pending' && l.from === st.user.uid), ok = st.links.filter(l => l.status === 'accepted'), wk = shift(key(), -6);
  return top(`<p>Your friend code</p><div class="bar"><b class="num" style="font-size:34px;letter-spacing:.06em">${esc(st.me.code)}</b><button style="background:#fff;color:#141414;font-weight:600" data-a="fr" data-v="share">Share</button></div>`) + `<div class="wrap cols">${note()}
  ${inc.length ? `<section class="card span"><h2>Friend requests</h2><div class="list">${inc.map(l => `<div class="row"><span><b>${esc(nameOf(other(l)))}</b></span><button class="sec" data-a="fr" data-v="end.${esc(l.id)}">Decline</button><button class="pri" data-a="fr" data-v="yes.${esc(l.id)}">Accept</button></div>`).join('')}</div></section>` : ''}
  <section class="card"><h2>Add a friend</h2><p class="dim">Type their code. They have to accept before either of you sees anything.</p>${field('fcode', 'Friend code', '', 'maxlength="9" autocapitalize="characters" spellcheck="false"')}<button class="pri" data-a="fr" data-v="add">Send request</button></section>
  <section class="card"><h2>My friends</h2>${ok.length || sent.length ? `<div class="list">${ok.map(l => { const u = other(l), n = st.feed.filter(f => f.u === u && f.w.d >= wk).length; return `<button class="row" data-a="fr" data-v="who.${esc(l.id)}"><span><b>${esc(nameOf(u))}</b><small>${n} workout${n === 1 ? '' : 's'} in the last 7 days</small></span></button>`; }).join('')}${sent.map(l => `<div class="row"><span><b>${esc(nameOf(other(l)))}</b><small>Waiting for them to accept</small></span><button class="link" data-a="fr" data-v="end.${esc(l.id)}">Cancel</button></div>`).join('')}</div>` : '<p class="dim">No friends added yet.</p>'}</section>
  <section class="card span"><div class="bar"><h2>What they lifted</h2><button class="link" data-a="fr" data-v="refresh">Refresh</button></div>${list(st.feed) || '<p class="dim">Your friends\' finished workouts will show up here.</p>'}</section></div>`;
}
const list = f => f.length ? `<div class="list">${f.map(({ u, w }) => `<button class="row" data-a="fr" data-v="see.${st.feed.findIndex(x => x.w.id === w.id && x.u === u)}"><span><b>${esc(nameOf(u))}: ${esc(w.n)}</b><small>${short(w.d)} · ${esc(w.x.map(x => x.n).join(', '))}</small></span>${hides(w) ? '' : `<b>${tot(volume(w))} ${totalUnit()}</b>`}</button>`).join('')}</div>` : '';

export async function act(v, btn) {
  const [k, id] = v.split('.'), l = st.links.find(l => l.id === id);
  if (k === 'in') { // must stay the first thing after the tap, or phones block the window
    try { await signInWithPopup(auth, new GoogleAuthProvider()); } catch (e) { toast(problem(e)); } return;
  }
  if (TEST && !['see', 'who', 'share', 'refresh'].includes(k)) return toast('Friends is look-only in Test');
  if (k === 'copyid') { try { await navigator.clipboard.writeText(st.user.uid); toast('Account ID copied'); } catch { toast('Press and hold the ID to copy it'); } return; }
  if (k === 'setup') return setup();
  if (k === 'see') { const f = st.feed[+id]; return f && seeWorkout(f); }
  if (k === 'who') return openSheet(nameOf(other(l)), `${list(st.feed.filter(f => f.u === other(l))) || '<p>No finished workouts yet.</p>'}<button type="button" class="sec" data-a="fr" data-v="end.${esc(l.id)}">Remove friend</button><p class="dim">Removing stops both of you seeing each other's workouts.</p>`);
  if (k === 'share') { const text = `Add me on Two Plates. My friend code is ${st.me.code}. Get the app: ${new URL(TEST ? '..' : '.', document.baseURI).href}`; try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast('Invite copied'); } } catch (e) { if (e.name !== 'AbortError') toast(`Your code is ${st.me.code}`); } return; }
  if (k === 'account') return account();
  if (btn) btn.disabled = true;
  try {
    if (k === 'refresh') { if (st.state === 'broken') return location.reload(); await refresh(); }
    if (k === 'out') { await signOut(auth); if (sheet.open) closeSheet(); }
    if (k === 'yes') { await updateDoc(doc(db, 'friendships', id), { status: 'accepted' }); await refresh(); }
    if (k === 'end') { await deleteDoc(doc(db, 'friendships', id)); if (sheet.open) closeSheet(); await refresh(); }
    if (k === 'add') {
      const code = F('fcode').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 8) return toast('Friend codes have 8 letters and numbers');
      if (code === st.me.code) return toast('That is your own code');
      const c = await getDoc(doc(db, 'codes', code)); if (!c.exists()) return toast('No one has that code. Check it and try again.');
      const users = [st.user.uid, c.data().uid].sort(), had = st.links.find(x => x.id === users.join('_'));
      if (had) return toast(had.status === 'accepted' ? 'You are already friends' : had.from === st.user.uid ? 'You already sent them a request' : 'They already asked you. Accept their request above.');
      await setDoc(doc(db, 'friendships', users.join('_')), { users, from: st.user.uid, status: 'pending', at: Date.now() }); toast('Request sent'); await refresh();
    }
    if (k === 'newcode') { const code = newCode(), b = writeBatch(db); b.delete(doc(db, 'codes', st.me.code)); b.set(doc(db, 'codes', code), { uid: st.user.uid }); b.set(doc(db, 'people', st.user.uid), { name: st.me.name, code }); await b.commit(); st.me.code = code; show(); account(); toast('New code made. The old one no longer works.'); }
    if (k === 'erase' && confirm('Delete your friends account? This removes your name, code, friends and shared workouts from the internet. Everything on this phone stays.')) await erase();
  } catch (e) { toast(problem(e)); } finally { if (btn) btn.disabled = false; }
}
function account() {
  const c = S.social || {};
  openSheet('Friends account', `<p class="dim">Signed in as ${esc(st.user.email)}. Friends never see this address.</p>${field('anm', 'Name your friends see', st.me.name, 'maxlength="40"')}
  <label>Share my finished workouts<select id="aon"><option value="1">Yes</option><option value="0" ${c.on ? '' : 'selected'}>No, and remove the ones already shared</option></select></label><button class="pri">Save</button>
  <button type="button" class="sec" data-a="fr" data-v="newcode">Get a new friend code</button><button type="button" class="sec" data-a="fr" data-v="out">Sign out</button><button type="button" class="link" data-a="fr" data-v="erase">Delete friends account</button>
  <div class="row"><span><b>Account ID</b><small style="-webkit-user-select:all;user-select:all;overflow-wrap:anywhere">${esc(st.user.uid)}</small></span><button type="button" class="sec" data-a="fr" data-v="copyid">Copy</button></div>`);
  sheet.onsub = async () => {
    const name = F('anm').trim(), on = F('aon') === '1'; if (!name) return toast('Enter a name first');
    try {
      if (name !== st.me.name) { await setDoc(doc(db, 'people', st.user.uid), { name, code: st.me.code }); st.me.name = name; }
      if (!on && c.on) { await wipe(); c.sent = {}; } c.on = on; save(); closeSheet(); show(); toast('Saved');
    } catch (e) { toast(problem(e)); }
  };
}
async function wipe() { for (;;) { const d = (await getDocs(query(mine(), limit(300)))).docs; if (!d.length) return; const b = writeBatch(db); d.forEach(x => b.delete(x.ref)); await b.commit(); } }
async function erase() {
  clearTimeout(timer); await wipe();
  const links = (await getDocs(query(collection(db, 'friendships'), where('users', 'array-contains', st.user.uid)))).docs, b = writeBatch(db);
  links.slice(0, 400).forEach(d => b.delete(d.ref)); b.delete(doc(db, 'codes', st.me.code)); b.delete(doc(db, 'people', st.user.uid)); await b.commit();
  S.social = null; save(); closeSheet();
  try { await deleteUser(st.user); } catch { await signOut(auth); } // the login itself needs a recent sign-in to delete
  toast('Friends account deleted');
}
export const signedIn = () => !!st.me;
sync();
