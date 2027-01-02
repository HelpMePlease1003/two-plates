// Google login, friends, groups and the automatic backup. Friends get finished workouts, a display name, and what you send or cheer. The backup is everything, for its owner only, and off until turned on.
// Uses S, save, render, toast, openSheet and friends from app.js.
import { initializeApp } from './vendor/firebase/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut, deleteUser } from './vendor/firebase/firebase-auth.js';
import { getFirestore, doc, collection, getDoc, getDocs, setDoc, updateDoc, deleteDoc, writeBatch, runTransaction, Bytes, serverTimestamp, query, where, orderBy, limit } from './vendor/firebase/firebase-firestore-lite.js';

// These identify the project and are meant to be public. firestore.rules protects the data.
const app = initializeApp({
  apiKey: 'AIzaSyBrQ-9X_lQyilsU5VBuRWSEAsJWgSv8DmQ', authDomain: 'two-plates-9559b.firebaseapp.com', projectId: 'two-plates-9559b',
  storageBucket: 'two-plates-9559b.firebasestorage.app', messagingSenderId: '28088366665', appId: '1:28088366665:web:7097b72688ff1e455b7198'
});
// Accounts that get the Live / Test switch in Settings. An account ID is not a secret and gives no access to anything.
const TESTERS = ['ZlebSuLrKcNYPoTETGZ6rOUwZFo1'];
export const tester = () => !!st.user && TESTERS.includes(st.user.uid);
const auth = getAuth(app), db = getFirestore(app);
const st = { state: 'loading', user: null, me: null, links: [], names: {}, feed: [], note: '', loaded: false, best: null, bestAt: 0, groups: [], last: {}, cheers: [], msgs: null, more: false };
const show = () => { if (view === 'friends') render(); else if (view === 'prs') paintPrs(); if ($('#give')) paintGive(); };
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
    const links = (await getDocs(query(collection(db, 'friendships'), where('users', 'array-contains', st.user.uid)))).docs.map(d => ({ id: d.id, ...d.data() }));
    st.links = TEST ? [...links, DEMO()] : links; if (TEST) st.names.demo = 'Sam (example)';
    await Promise.all(st.links.map(async l => { const u = other(l); if (u === 'demo') return; const p = await getDoc(doc(db, 'people', u)).catch(() => null); if (p?.exists()) st.names[u] = String(p.data().name).slice(0, 40); }));
    const ok = pals();
    const all = await Promise.all(ok.map(async u => (await getDocs(query(collection(db, 'users', u, 'workouts'), orderBy('at', 'desc'), limit(15))).catch(() => ({ docs: [] }))).docs.map(d => ({ u, w: tidy(d.id, d.data()) }))));
    if (TEST) all.push([{ u: 'demo', w: DEMOW }]);
    st.feed = all.flat().sort((a, b) => b.w.at - a.w.at).slice(0, 60); st.loaded = true; st.bestAt = 0;
  } catch (e) { st.note = problem(e); }
  show(); if (view === 'prs') best(); await peek(true);
}
/* a very small pop-up for each new squat, bench press or deadlift record of a friend, once, on the next open */
function news() {
  if (!st.loaded || st.note || !shown('friends')) return; const k = KEY + '.prseen'; let had = []; try { had = JSON.parse(localStorage.getItem(k)) || []; } catch {}
  const all = st.feed.map(f => ({ ...f, l: BIG3.filter(([, n]) => f.w.x.some(x => x.pr && x.n === n)) })).filter(f => f.l.length && f.w.d >= shift(key(), -7)), l = all.filter(f => !had.includes(f.w.id));
  if (!l.length) return; try { localStorage.setItem(k, JSON.stringify(all.map(f => f.w.id))); } catch {}
  const f = l[0], [t, n] = f.l[0], b = records([f.w]).get(n), more = f.l.length - 1, rest = l.length - 1;
  popup(`${nameOf(f.u)}: ${t.toLowerCase()} PR${b?.w ? `, ${prBig(n, b)}` : ''}${more ? ` and ${more} more` : ''}${rest ? ` (+${rest} more workout${rest === 1 ? '' : 's'})` : ''}`, () => rest ? A.go('friends') : seeWorkout(f));
}
const seeWorkout = ({ u, w }) => openSheet(`${nameOf(u)}: ${w.n}`, `<p class="dim">${short(w.d)} · ${minsText(w)}${lifted(w)}</p><div class="list">${w.x.map(x => `<div class="row"><span><b>${esc(x.n)}</b><small>${esc(setsText(x.n, x.s))}</small></span>${x.pr ? '<span class="tag">New PR</span>' : ''}</div>`).join('')}</div><button type="button" class="sec" data-a="fr" data-v="cheer.${esc(w.id)}" aria-pressed="${gave(w.id)}">${gave(w.id) ? '💪 Cheered' : '💪 Cheer'}</button>`);
/* friends' heaviest lifts, worked out from the workouts they share. Only fetched when the PRs page is open. */
let bestRun = 0;
const mates = () => st.links.filter(l => l.status === 'accepted'), pals = () => mates().map(other).filter(u => u !== 'demo'), haveAll = () => !!st.best && pals().every(u => st.best.has(u));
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
export function sync() { cloudSoon(); clearTimeout(timer); timer = setTimeout(push, 1200); }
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
  st.user = u; st.me = null; st.links = []; st.feed = []; st.names = {}; st.last = {}; st.cheers = []; st.groups = []; st.msgs = null; st.note = ''; st.loaded = false; st.best = null; bestRun++;
  if (TEST && u && !tester()) return location.replace('../');
  if (!u) { st.state = 'out'; paintCloud(); paintSuggest(); return show(); }
  paintCloud(); paintSuggest(); cloudOpen();
  try {
    const p = await getDoc(doc(db, 'people', u.uid)); if (st.user !== u) return;
    st.state = 'in';
    if (p.exists()) { st.me = p.data(); if (S.social?.uid !== u.uid) { S.social = { uid: u.uid, on: true, since: Date.now(), sent: {} }; save(); } sync(); show(); paintSuggest(); refresh(); }
    else { show(); if (view === 'friends') setup(); }
  } catch (e) { st.state = 'broken'; st.note = problem(e); show(); }
});

function setup() {
  openSheet('Set up friends', `${field('fnm', 'Name your friends will see', (st.user.displayName || '').split(' ')[0].slice(0, 40), 'maxlength="40"')}
  <label>Which workouts to share<select id="fpast"><option value="0">Only ones I finish from now on</option><option value="1">My earlier ones too</option></select></label>
  <p class="dim">Friends you accept see your finished workouts: exercises, weights, reps and dates. They never see your food, calories or body weight, unless you send them a meal.</p><button class="pri">Start</button>`);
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
    <p class="dim">Friends you accept see your finished workouts and the name you choose. They never see your food, calories or body weight, unless you send them a meal.</p></section></div>`;
  if (!st.me) return top('') + '<div class="wrap"><section class="card"><h2>One more step</h2><p>Choose the name your friends will see.</p><button class="pri" data-a="fr" data-v="setup">Set up friends</button><button class="link" data-a="fr" data-v="out">Sign out</button></section></div>';
  const inc = st.links.filter(l => l.status === 'pending' && l.from !== st.user.uid), sent = st.links.filter(l => l.status === 'pending' && l.from === st.user.uid), ok = mates(), rows = threads().sort((a, b) => (st.last[b.id]?.at || 0) - (st.last[a.id]?.at || 0)), wk = shift(key(), -6);
  return top(`<p>Your friend code</p><div class="bar"><b class="num" style="font-size:34px;letter-spacing:.06em">${esc(st.me.code)}</b><button style="background:#fff;color:#141414;font-weight:600" data-a="fr" data-v="share">Share</button></div>`) + `<div class="wrap cols">${note()}
  ${inc.length ? `<section class="card span"><h2>Friend requests</h2><div class="list">${inc.map(l => `<div class="row"><span><b>${esc(nameOf(other(l)))}</b></span><button class="sec" data-a="fr" data-v="end.${esc(l.id)}">Decline</button><button class="pri" data-a="fr" data-v="yes.${esc(l.id)}">Accept</button></div>`).join('')}</div></section>` : ''}
  <section class="card"><h2>Add a friend</h2><p class="dim">Type their code. They have to accept before either of you sees anything.</p>${field('fcode', 'Friend code', '', 'maxlength="9" autocapitalize="characters" spellcheck="false"')}<button class="pri" data-a="fr" data-v="add">Send request</button></section>
  <section class="card"><div class="bar"><h2>Friends and groups</h2>${ok.length ? '<button class="link" data-a="fr" data-v="newgroup">New group</button>' : ''}</div>${ok.length || sent.length || st.groups.length ? `<div class="list">${rows.map(t => { const n = t.l && st.feed.filter(f => f.u === other(t.l) && f.w.d >= wk).length, m = st.last[t.id], fresh = isNew(t.id); return `<button class="row pal" data-a="fr" data-v="chat.${esc(t.id)}"><span><b>${esc(t.n)}</b><small ${fresh ? 'class="fresh"' : ''}>${m ? esc(`${m.from === st.user.uid ? 'You sent ' : t.g ? `${whoSent(m)}: ` : 'Sent you '}${gist(m)}`) : t.g ? `Group of ${t.g.users.length}` : `${n} workout${n === 1 ? '' : 's'} in the last 7 days`}</small></span>${fresh ? '<i class="new" role="img" aria-label="Something new"></i>' : ''}${I.right}</button>`; }).join('')}${sent.map(l => `<div class="row"><span><b>${esc(nameOf(other(l)))}</b><small>Waiting for them to accept</small></span><button class="link" data-a="fr" data-v="end.${esc(l.id)}">Cancel</button></div>`).join('')}</div>` : '<p class="dim">No friends added yet.</p>'}</section>
  ${cheerCard()}<section class="card span"><div class="bar"><h2>What they lifted</h2><button class="link" data-a="fr" data-v="refresh">Refresh</button></div>${list(st.feed) || '<p class="dim">Your friends\' finished workouts will show up here.</p>'}</section></div>`;
}
const list = f => f.length ? `<div class="list">${f.map(({ u, w }) => `<div class="row feed"><button type="button" data-a="fr" data-v="see.${esc(w.id)}"><b>${esc(nameOf(u))}: ${esc(w.n)}</b><small>${short(w.d)}${hides(w) ? '' : ` · ${tot(volume(w))} ${totalUnit()}`} · ${esc(w.x.map(x => x.n).join(', '))}</small></button><button type="button" class="cheer" data-a="fr" data-v="cheer.${esc(w.id)}" aria-pressed="${gave(w.id)}" aria-label="Cheer">💪</button></div>`).join('')}</div>` : '';

export async function act(v, btn) {
  const [k, id] = v.split('.'), l = st.links.find(l => l.id === id);
  if (k === 'in') { // must stay the first thing after the tap, or phones block the window
    try { await signInWithPopup(auth, new GoogleAuthProvider()); } catch (e) { toast(problem(e)); } return;
  }
  if (TEST && !['see', 'who', 'share', 'refresh', 'chat', 'cheer', 'give', 'unsend', 'open', 'older', 'tab', 'pick', 'newgroup', 'grp'].includes(k)) return toast('Friends is look-only in Test');
  if (k === 'copyid') { try { await navigator.clipboard.writeText(st.user.uid); toast('Account ID copied'); } catch { toast('Press and hold the ID to copy it'); } return; }
  if (k === 'setup') return setup();
  if (k === 'see') { const f = st.feed.find(f => f.w.id === id); return f && seeWorkout(f); }
  if (k === 'chat') return thread(id) ? chat(id) : closeSheet();
  if (k === 'newgroup') return newGroup();
  if (k === 'grp') return groupSheet(id);
  if (k === 'tab') return pickSheet(id);
  if (k === 'open') { const m = st.msgs?.find(m => m.id === id), g = m && readGift(m.w); if (!m) return; const foot = `${m.from === st.user.uid || thread(chatId)?.g?.by === st.user.uid ? `<button type="button" class="link" data-a="fr" data-v="unsend.${esc(m.id)}">Delete for everyone</button>` : ''}<button type="button" class="link back" data-a="fr" data-v="chat.${esc(chatId)}">${I.left}Back to ${esc(thread(chatId)?.n || 'friends')}</button>`; return g ? giftSheet(g, foot) : openSheet('Could not be read', `<p>This may come from a newer version of the app. Close Two Plates and open it again.</p>${foot}`); }
  if (k === 'cheer') return cheer(id);
  if (k === 'who') return openSheet(nameOf(other(l)), `<button type="button" class="link back" data-a="fr" data-v="chat.${esc(l.id)}">${I.left}Back</button>${list(st.feed.filter(f => f.u === other(l))) || '<p>No finished workouts yet.</p>'}<button type="button" class="sec" data-a="fr" data-v="end.${esc(l.id)}">Remove friend</button><p class="dim">Removing stops both of you seeing each other's workouts, and deletes what you sent each other.</p>`);
  if (k === 'share') { const text = `Add me on Two Plates. My friend code is ${st.me.code}. Get the app: ${new URL(TEST ? '..' : '.', document.baseURI).href}`; try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast('Invite copied'); } } catch (e) { if (e.name !== 'AbortError') toast(`Your code is ${st.me.code}`); } return; }
  if (k === 'account') return account();
  if (k === 'end' && l?.status === 'accepted' && !confirm(`Remove ${nameOf(other(l))}? This also deletes what you sent each other.`)) return;
  if (btn) btn.disabled = true;
  try {
    if (k === 'give') { await post(id, giving.code); giving.done.push(id); paintGive(); toast(`Sent to ${thread(id).n}`); }
    if (k === 'pick') { const g = enc(picks[+id][2]()); await sendHere(g); }
    if (k === 'addto' || k === 'takeout') { const g = groupNow; await (k === 'addto' ? addTo(g, id) : changeGroup(g, { users: g.users.filter(u => u !== id) })); groupSheet(g.id); show(); }
    if (k === 'leave') { const g = st.groups.find(g => g.id === id); if (!confirm(g.by === st.user.uid ? `Delete ${g.n}? Everything sent in it is deleted, for everyone.` : `Leave ${g.n}?`)) return; await leave(g); st.groups = st.groups.filter(x => x !== g); delete st.last[id]; closeSheet(); show(); }
    if (k === 'unsend') { if (!TEST) await deleteDoc(doc(chats(chatId), id)); else DEMOS[chatId] = DEMOS[chatId].filter(m => m.id !== id); const now = st.msgs?.filter(m => m.id !== id), was = chatId; st.msgs = st.msgs?.filter(m => m.id !== id); if (st.last[was]?.id === id) st.last[was] = now?.at(-1) || null; show(); chat(was); toast('Deleted'); }
    if (k === 'older') await loadChat(true);
    if (k === 'refresh') { if (st.state === 'broken') return location.reload(); await refresh(); }
    if (k === 'out') { await signOut(auth); if (sheet.open) closeSheet(); }
    if (k === 'yes') { await updateDoc(doc(db, 'friendships', id), { status: 'accepted' }); await refresh(); }
    if (k === 'end') { await unlink(l); if (sheet.open) closeSheet(); await refresh(); }
    if (k === 'add') {
      const code = F('fcode').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 8) return toast('Friend codes have 8 letters and numbers');
      if (code === st.me.code) return toast('That is your own code');
      const c = await getDoc(doc(db, 'codes', code)); if (!c.exists()) return toast('No one has that code. Check it and try again.');
      const users = [st.user.uid, c.data().uid].sort(), had = st.links.find(x => x.id === users.join('_'));
      if (had) return toast(had.status === 'accepted' ? 'You are already friends' : had.from === st.user.uid ? 'You already sent them a request' : 'They already asked you. Accept their request above.');
      await wipeChat(users.join('_')); // anything left from an earlier friendship
      await setDoc(doc(db, 'friendships', users.join('_')), { users, from: st.user.uid, status: 'pending', at: Date.now() }); toast('Request sent'); await refresh();
    }
    if (k === 'newcode') { const code = newCode(), b = writeBatch(db); b.delete(doc(db, 'codes', st.me.code)); b.set(doc(db, 'codes', code), { uid: st.user.uid }); b.set(doc(db, 'people', st.user.uid), { name: st.me.name, code }); await b.commit(); st.me.code = code; show(); account(); toast('New code made. The old one no longer works.'); }
    if (k === 'erase' && confirm('Delete your friends account? This removes your name, code, friends, groups you made, what you sent and your shared workouts from the internet. Everything on this phone stays, and so does your automatic backup.')) await erase();
  } catch (e) { toast(problem(e)); } finally { if (btn) btn.disabled = false; }
}
function account() {
  const c = S.social || {};
  openSheet('Friends account', `<p class="dim">Signed in as ${esc(st.user.email)}. Friends never see this address.</p>${field('anm', 'Name your friends see', st.me.name, 'maxlength="40"')}
  <label>Share my finished workouts<select id="aon"><option value="1">Yes</option><option value="0" ${c.on ? '' : 'selected'}>No, and remove the ones already shared</option></select></label><button class="pri">Save</button>
  <button type="button" class="sec" data-a="fr" data-v="newcode">Get a new friend code</button><button type="button" class="sec" data-a="fr" data-v="out">Sign out</button><button type="button" class="link del" data-a="fr" data-v="erase">Delete friends account</button>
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
  for (const g of (await getDocs(query(collection(db, 'groups'), where('users', 'array-contains', st.user.uid))).catch(() => ({ docs: [] }))).docs) { await clear(() => query(collection(g.ref, 'sent'), where('from', '==', st.user.uid), limit(150))); await leave({ id: g.id, ...g.data() }); }
  for (const d of links) await unlink({ id: d.id, ...d.data() });
  await clear(() => query(collection(db, 'suggestions'), where('from', '==', st.user.uid), limit(150))).catch(() => {});
  await clear(() => query(collection(db, 'users', st.user.uid, 'cheers'), limit(150))).catch(() => {}); b.delete(doc(db, 'codes', st.me.code)); b.delete(doc(db, 'people', st.user.uid)); await b.commit();
  S.social = null; save(); closeSheet();
  if (await getDoc(part('info', '')).then(d => d.exists(), () => false)) { st.me = null; show(); return toast('Friends account deleted. Your backup is still on.'); } // the backup needs the login
  try { await deleteUser(st.user); } catch { await signOut(auth); } // the login itself needs a recent sign-in to delete
  toast('Friends account deleted');
}
export const signedIn = () => !!st.me;

/* ---------- what friends send each other, groups and cheers ----------
   friendships/{id}/sent and groups/{id}/sent: { from, at, n: name of who sent it, w: a workout, meal, split or exercise, packed by gift in app.js }. Never free text.
   users/{uid}/cheers/{workout}_{from}: one cheer. What was seen and who was cheered is kept on this phone, in .chat.
   There is no live connection: an open list asks for new things every few seconds, the rest of the app when it is opened. Test only pretends. */
const mem = () => { try { return JSON.parse(localStorage.getItem(KEY + '.chat')) || {}; } catch { return {}; } }, setMem = o => { try { localStorage.setItem(KEY + '.chat', JSON.stringify({ ...mem(), ...o })); } catch {} };
const threads = () => [...mates().map(l => ({ id: l.id, n: nameOf(other(l)), l })), ...st.groups.map(g => ({ id: g.id, n: g.n, g }))], thread = id => threads().find(t => t.id === id);
const chats = (id, group = st.groups.some(g => g.id === id)) => collection(db, group ? 'groups' : 'friendships', id, 'sent'), gave = id => !!mem().gave?.includes(id);
const DEMO = () => ({ id: 'demo', users: [st.user.uid, 'demo'], from: 'demo', status: 'accepted' }), DEMOW = { id: 'demow', n: 'Push day', d: key(), at: Date.now(), end: Date.now(), x: [{ n: 'Barbell bench press', s: [{ w: 60, r: 8 }, { w: 60, r: 8 }] }, { n: 'Overhead press', s: [{ w: 40, r: 8 }] }] };
const DEMOS = TEST ? { demo: [{ id: 'd1', from: 'demo', at: Date.now() - 36e5, w: enc(gift.w(DEMOW)) }, { id: 'd2', from: 'demo', at: Date.now() - 35e5, w: enc(gift.m({ n: 'Overnight oats', x: [{ n: 'Rolled oats', d: '60 g', k: 228, p: 8, c: 36, f: 4 }, { n: 'Greek yoghurt', d: '150 g', k: 90, p: 15, c: 6, f: 1 }] })) }], demog: [{ id: 'd3', from: 'demo', at: Date.now() - 34e5, w: enc(gift.s({ n: 'Full Body', days: PLANS[2][2] })) }] } : {}, DEMOG = TEST ? [{ id: 'demog', n: 'Gym crew (example)', by: 'demo', users: ['me', 'demo'] }] : [];
const tidyMsg = d => { const m = d.data(); return { id: d.id, from: String(m.from), n: String(m.n || '').slice(0, 40), ts: m.at, at: m.at?.toMillis?.() || 0, w: String(m.w) }; };
const whoSent = m => st.names[m.from] || m.n || 'Someone', read = {}, giftIn = w => w in read ? read[w] : read[w] = readGift(w);
const gist = m => { const g = giftIn(m.w); return g ? `${{ w: 'a workout', m: 'a meal', s: 'a split', e: 'an exercise' }[g.k]}: ${g.n}` : 'something new'; };
const isNew = id => { const m = st.last[id]; return !!m && m.from !== st.user?.uid && m.at > (mem().seen?.[id] || 0); };
export const unread = () => threads().some(t => isNew(t.id));
const saw = id => { const at = st.last[id]?.at; if (at && at > (mem().seen?.[id] || 0)) { setMem({ seen: { ...mem().seen, [id]: at } }); paintNav(); } };
let peeked = 0;
export async function peek(now) { // your groups, the newest thing in each list, and new cheers
  if (!st.me || !st.loaded || (!now && Date.now() - peeked < 2e4)) return; peeked = Date.now(); const u = st.user;
  if (TEST) { st.groups = DEMOG; for (const t of threads()) st.last[t.id] = DEMOS[t.id]?.at(-1) || null; st.cheers = S.workouts[0] ? [{ u: 'demo', w: S.workouts[0].id, at: DEMOW.at }] : []; }
  else try {
    const [g, c] = await Promise.all([getDocs(query(collection(db, 'groups'), where('users', 'array-contains', u.uid))), getDocs(query(collection(db, 'users', u.uid, 'cheers'), orderBy('at', 'desc'), limit(30)))]); if (st.user !== u) return;
    st.groups = g.docs.map(d => ({ id: d.id, n: String(d.data().n).slice(0, 40), by: d.data().by, users: d.data().users })); st.cheers = c.docs.map(d => ({ u: String(d.data().from), w: String(d.data().w), at: d.data().at?.toMillis?.() || 0 }));
    await Promise.all(threads().map(async t => { const d = (await getDocs(query(chats(t.id), orderBy('at', 'desc'), limit(1)))).docs[0]; if (st.user === u) st.last[t.id] = d ? tidyMsg(d) : null; }));
  } catch (e) { console.warn(e); } if (st.user !== u) return;
  if (sheet.open && $('#msgs')) saw(chatId); paintNav(); if ($('#give')) paintGive(); repaint(); alerts();
}
const repaint = () => { if (view === 'friends' && !$('#fcode')?.value && document.activeElement?.id !== 'fcode') render(); }; // not while a code is being typed
setInterval(() => { if (!document.hidden) peek(); }, 18e4);
const myCheers = () => st.cheers.filter(c => mates().some(l => other(l) === c.u) && S.workouts.some(w => w.id === c.w));
function alerts() { // one small pop-up at a time: something sent to you, else a cheer, else a friend's record
  if (!shown('friends') || $('#msgs')) return; const k = mem(), t = threads().filter(t => isNew(t.id) && st.last[t.id].at > (k.pop || 0)).sort((a, b) => st.last[b.id].at - st.last[a.id].at)[0];
  if (t) { const m = st.last[t.id]; setMem({ pop: m.at }); return popup(`${t.g ? whoSent(m) : t.n} sent ${gist(m)}`, () => chat(t.id), I.friends); }
  const c = myCheers().filter(c => c.at > (k.cheer || 0)); if (!c.length) return news();
  setMem({ cheer: c[0].at }); popup(`💪 ${nameOf(c[0].u)} cheered your ${S.workouts.find(w => w.id === c[0].w).n}${c.length > 1 ? ` (+${c.length - 1} more)` : ''}`, () => A.go('friends'), '');
}
const cheerers = id => [...new Set(myCheers().filter(c => c.w === id).map(c => nameOf(c.u)))].join(', ');
export const cheersFor = id => { const n = cheerers(id); return n ? `<p>💪 ${esc(n)}</p>` : ''; };
function cheerCard() {
  const l = [...new Set(myCheers().filter(c => c.at > Date.now() - 12096e5).map(c => c.w))].slice(0, 5).map(id => S.workouts.find(w => w.id === id)); if (!l.length) return '';
  return `<section class="card"><h2>Cheers for you</h2><div class="list">${l.map(w => `<button class="row" data-a="workout" data-v="${esc(w.id)}"><span><b>${esc(w.n)}</b><small>💪 ${esc(cheerers(w.id))}</small></span></button>`).join('')}</div></section>`;
}
async function cheer(id) {
  const f = st.feed.find(f => f.w.id === id); if (!f) return; const on = !gave(id), set = on => { const l = (mem().gave || []).filter(x => x !== id); setMem({ gave: on ? [...l, id].slice(-300) : l }); document.querySelectorAll(`[data-v="cheer.${CSS.escape(id)}"]`).forEach(b => { b.setAttribute('aria-pressed', on); if (!b.matches('.cheer')) b.textContent = on ? '💪 Cheered' : '💪 Cheer'; }); };
  set(on); if (TEST) return on && toast('Pretend cheer. Nothing is sent from Test.');
  const r = doc(db, 'users', f.u, 'cheers', `${id}_${st.user.uid}`);
  try { if (on) { await setDoc(r, { from: st.user.uid, w: id, at: serverTimestamp() }); toast(`${nameOf(f.u)} will see your cheer`); } else await deleteDoc(r); } catch (e) { set(!on); toast(chatProblem(e)); }
}
const chatProblem = e => e?.code === 'too-big' ? 'That is too long to send' : e?.code === 'permission-denied' ? 'This is not switched on yet. Try again later.' : problem(e);
/* the list of what was sent, drawn like a chat */
let chatId = '';
function chat(id) {
  const t = thread(id); chatId = id; st.msgs = null; st.more = false;
  openSheet(t.n, `<button type="button" class="link back" data-a="fr" data-v="${t.g ? 'grp' : 'who'}.${esc(id)}">${t.g ? 'People in this group' : 'Their workouts'}${I.right}</button>${TEST ? '<p class="dim">Pretend. Nothing is sent from Test.</p>' : ''}
  <div id="msgs" class="msgs" role="log" aria-label="What was sent"><p class="dim">Loading…</p></div><div class="foot"><button type="button" class="pri" data-a="fr" data-v="tab.w">Send something</button></div>`);
  loadChat();
}
const post = async (id, w) => {
  if (w.length > 2e4) throw { code: 'too-big' };
  if (!TEST) return setDoc(doc(chats(id)), { from: st.user.uid, at: serverTimestamp(), n: String(st.me.name).slice(0, 40), w });
  (DEMOS[id] ||= []).push({ id: uid(), from: st.user.uid, at: Date.now(), w }); st.last[id] = DEMOS[id].at(-1);
};
async function loadChat(older) { // the last 30, then only what is newer
  const id = chatId, had = st.msgs, q = (...x) => getDocs(query(chats(id), ...x)).then(r => r.docs.map(tidyMsg)); if (!$('#msgs')) return;
  const low = !had || sheet.scrollHeight - sheet.scrollTop - sheet.clientHeight < 80, tall = sheet.scrollHeight; let l;
  try {
    if (TEST) l = [...DEMOS[id] || []];
    else if (older) { const o = (await q(where('at', '<', had[0].ts), orderBy('at', 'desc'), limit(30))).reverse(); st.more = o.length === 30; l = [...o, ...(st.msgs || [])]; }
    else if (!had?.length) { l = (await q(orderBy('at', 'desc'), limit(30))).reverse(); if (chatId === id) st.more = l.length === 30; }
    else { const n = await q(where('at', '>', had.at(-1).ts), orderBy('at'), limit(30)); if (!n.length) return; l = [...(st.msgs || []), ...n]; }
  } catch (e) { if (chatId === id && !had && $('#msgs')) $('#msgs').innerHTML = `<p role="status">${esc(chatProblem(e))}</p>`; if (older) throw e; return; }
  if (chatId !== id || !$('#msgs')) return;
  st.msgs = l.filter((m, i) => l.findIndex(x => x.id === m.id) === i); st.last[id] = st.msgs.at(-1) || null; saw(id); paintChat();
  if (older) sheet.scrollTop += sheet.scrollHeight - tall; else if (low) sheet.scrollTop = sheet.scrollHeight;
  repaint();
}
setInterval(() => { if (!TEST && !document.hidden && sheet.open && $('#msgs') && st.user) loadChat(); }, 8000);
function paintChat() {
  const b = $('#msgs'); if (!b || !st.msgs) return; let day = '', from = ''; const group = !!thread(chatId)?.g;
  b.innerHTML = (st.more ? '<button type="button" class="link" data-a="fr" data-v="older">Show earlier</button>' : '') + (st.msgs.map(m => {
    const me = m.from === st.user.uid, d = key(new Date(m.at)), g = giftIn(m.w), head = (d === day ? '' : `<p class="when">${dayName(d)}</p>`) + (group && !me && (from !== m.from || d !== day) ? `<p class="by">${esc(whoSent(m))}</p>` : ''); day = d; from = m.from;
    return `${head}<button type="button" class="msg${me ? ' me' : ''}" data-a="fr" data-v="open.${esc(m.id)}">${g ? `<small>${KINDS[g.k]}</small><b>${esc(g.n)}</b><small class="sub">${esc(giftSub(g))}</small>` : '<b>Something new</b>'}</button>`;
  }).join('') || '<p class="dim">Nothing sent yet. Workouts, meals, splits and exercises you send each other show up here.</p>');
}
/* choose something to send in the open list */
let picks = [];
function pickSheet(k) {
  const to = chatId, l = [['w', 'Workouts'], ...(shown('day') ? [['m', 'Meals']] : []), ['s', 'Splits'], ['e', 'Exercises']];
  if (k === 'e') return exSheet(n => sendHere(enc(gift.e(n))).catch(e => toast(chatProblem(e))), `Send to ${thread(to)?.n || 'a friend'}`);
  picks = giftList(k); openSheet(`Send to ${thread(to)?.n || 'a friend'}`, `<button type="button" class="link back" data-a="fr" data-v="chat.${esc(to)}">${I.left}Back</button><div class="seg tabs" role="group" aria-label="What to send">${l.map(([v, n]) => `<button type="button" data-a="fr" data-v="tab.${v}" aria-pressed="${v === k}">${n}</button>`).join('')}</div>
  ${picks.length ? `<div class="list">${picks.map(([n, d], i) => `<button type="button" class="row" data-a="fr" data-v="pick.${i}"><span><b>${esc(n)}</b><small>${esc(d)}</small></span><span class="tag">Send</span></button>`).join('')}</div>` : `<p class="dim">${k === 'm' ? 'Log some food today or save a meal first, then you can send it.' : 'Finish a workout or build a routine first, then you can send it.'}</p>`}${k === 'w' ? '<p class="dim">Exercises, sets and reps are sent. Your weights are not.</p>' : ''}`);
}
async function sendHere(w) { const id = chatId; await post(id, w); toast('Sent'); chat(id); }
/* send the workout or meal that is open: pick one or more friends */
let giving = { done: [] };
export function sendTo(g) { giving = { g, code: enc(g), done: [] }; openSheet('Send to a friend', '<div id="give" class="stack"></div>'); paintGive(); }
function paintGive() {
  const b = $('#give'); if (!b) return; const go = (t, l) => `<p>${t}</p><button type="button" class="pri" data-a="tofriends">${l}</button>`;
  b.innerHTML = giving.code.length > 2e4 ? '<p>This is too long to send.</p>' : st.state === 'out' || (st.state === 'in' && !st.me) ? go('Set up Friends first, then you can send things in the app.', 'Go to Friends') : st.note ? `<p role="status">${esc(st.note)}</p>` : !st.loaded ? '<p class="dim">Loading…</p>' : !threads().length ? go('Once a friend accepts your request, you can send them things.', 'Add a friend')
    : `<p class="dim">${esc(giving.g[1])}${giving.g[0] === 'w' ? ': exercises, sets and reps. Your weights are not sent.' : ''}</p><div class="list">${threads().map(t => `<div class="row"><span><b>${esc(t.n)}</b></span><button type="button" class="sec" data-a="fr" data-v="give.${esc(t.id)}" ${giving.done.includes(t.id) ? 'disabled' : ''}>${giving.done.includes(t.id) ? 'Sent' : 'Send'}</button></div>`).join('')}</div>`;
}
/* groups */
let groupNow = null;
const changeGroup = async (g, o) => { await updateDoc(doc(db, 'groups', g.id), o); g.users = o.users; }, addTo = (g, u) => changeGroup(g, { users: [...g.users, u], add: u });
function newGroup() {
  openSheet('New group', `${field('gn', 'Group name', '', 'maxlength="40" placeholder="Like: Gym crew"')}<h3>Who is in it</h3><div class="list">${mates().map((l, i) => toggle('gm' + i, false, false, esc(nameOf(other(l))), '')).join('')}</div><p class="dim">Everyone in the group sees what is sent, and the name of who sent it. Up to 12 people. You can add more later.</p><button class="pri">Make group</button>`);
  const l = mates().map(other); let busy = false;
  sheet.onsub = async () => {
    const n = F('gn').trim(), who = l.filter((_, i) => $('#gm' + i).checked), me = st.user.uid; if (!n) return toast('Name the group first'); if (!who.length) return toast('Choose at least one friend'); if (who.length > 11) return toast('A group has up to 12 people'); if (busy) return; busy = true;
    const g = { id: TEST ? uid() : doc(collection(db, 'groups')).id, n, by: me, users: [me] };
    try {
      if (TEST) g.users.push(...who); else { await setDoc(doc(db, 'groups', g.id), { n, by: me, users: [me], at: Date.now(), add: '' }); for (const u of who) await addTo(g, u); }
      if (TEST) { DEMOG.push(g); st.groups = DEMOG; } else st.groups.push(g); show(); chat(g.id);
    } catch (e) { busy = false; toast(chatProblem(e)); if (g.users.length > 1) { st.groups.push(g); show(); chat(g.id); } }
  };
}
function groupSheet(id) {
  const g = groupNow = st.groups.find(g => g.id === id); if (!g) return closeSheet(); const boss = g.by === st.user.uid, known = u => st.names[u] || st.msgs?.findLast(m => m.from === u)?.n, l = g.users.filter(u => u !== st.user.uid && u !== 'me'), no = l.filter(u => !known(u)).length, more = boss && g.users.length < 12 ? pals().filter(u => !g.users.includes(u)) : [];
  openSheet(g.n, `<button type="button" class="link back" data-a="fr" data-v="chat.${esc(id)}">${I.left}Back</button><div class="list"><div class="row"><span><b>You</b></span></div>${l.filter(known).map(u => `<div class="row"><span><b>${esc(known(u))}</b></span>${boss ? `<button type="button" class="link" data-a="fr" data-v="takeout.${esc(u)}">Take out</button>` : ''}</div>`).join('')}</div>${no ? `<p class="dim">And ${no} ${no === 1 ? 'person' : 'people'} you are not friends with.</p>` : ''}
  ${more.length ? `<h3>Add a friend</h3><div class="list">${more.map(u => `<div class="row"><span><b>${esc(nameOf(u))}</b></span><button type="button" class="sec" data-a="fr" data-v="addto.${esc(u)}">Add</button></div>`).join('')}</div><p class="dim">They will see everything already sent in this group.</p>` : ''}<button type="button" class="link del" data-a="fr" data-v="leave.${esc(id)}">${boss ? 'Delete group' : 'Leave group'}</button>`);
}
async function leave(g) { // the group goes when the person who made it does
  if (g.by !== st.user.uid) return updateDoc(doc(db, 'groups', g.id), { users: g.users.filter(u => u !== st.user.uid) });
  await clear(() => query(chats(g.id, true), limit(150))); await deleteDoc(doc(db, 'groups', g.id));
}
/* deleting. In small groups, because the rules look something up for each message */
async function clear(q) { for (;;) { const d = (await getDocs(q())).docs; if (!d.length) return; const l = []; for (let i = 0; i < d.length; i += 15) { const b = writeBatch(db); d.slice(i, i + 15).forEach(x => b.delete(x.ref)); l.push(b.commit()); } await Promise.all(l); } }
const wipeChat = id => clear(() => query(chats(id, false), limit(150))).catch(e => console.warn(e));
async function unlink(l) { // ends a friendship or request, with its chat and the cheers you gave them
  await deleteDoc(doc(db, 'friendships', l.id)); delete st.last[l.id]; if (l.status !== 'accepted') return;
  await wipeChat(l.id); await clear(() => query(collection(db, 'users', other(l), 'cheers'), where('from', '==', st.user.uid), limit(150))).catch(e => console.warn(e));
}

/* ---------- automatic backup ----------
   users/{uid}/backup holds one small 'info' document and the packed logs in parts 0 to 9. Test keeps its own copy, with a t in front.
   What this phone knows about it is in cloud(), outside S, so a restored backup never brings another phone's state along.
   It never replaces an online copy by itself when that came from another phone or is much fuller than what is here: it stops and asks. */
const PART = 7e5, GAP = 6e5, part = (id, t = TEST ? 't' : '') => doc(db, 'users', st.user.uid, 'backup', t + id);
const sumUp = t => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0) + '.' + (b >>> 0); };
const through = async (x, s) => new Uint8Array(await new Response(new Blob([x]).stream().pipeThrough(s)).arrayBuffer());
const size = s => ({ works: s.workouts.length + s.cardio.length, days: Object.values(s.days).filter(d => d.e.length || d.kg).length }), amount = i => i.works + i.days;
const isMine = c => c.on && st.user && c.uid === st.user.uid;
let cloudT, cloudBusy = null, cloudDirty = false;
function cloudSoon() {
  cloudDirty = true; const c = cloud(); if (cloudT || !isMine(c) || c.hold) return;
  cloudT = setTimeout(() => { cloudT = 0; cloudPush(); }, Math.max(4000, GAP - (Date.now() - (c.tried || 0)))); // at most every 10 minutes, and when the app is put away
}
function cloudOpen() { const c = cloud(); if (!isMine(c)) return; if (c.hold) return popup('Backup is paused. Tap to fix it', () => A.backups()); cloudPush(); }
document.addEventListener('visibilitychange', () => { if (document.hidden && cloudDirty) cloudPush(); });
const cloudPush = claim => cloudBusy ||= sendCopy(claim).finally(() => { cloudBusy = null; paintCloud(); });
async function sendCopy(claim) { // claim: the person chose to replace what is online
  const c = cloud(); if (!isMine(c) || (c.hold && !claim)) return;
  if (broken && !claim) return setCloud({ hold: 'small' });
  clearTimeout(cloudT); cloudT = 0; const text = JSON.stringify(S), sum = sumUp(text), have = size(S); if (sum === c.sum && !claim) { cloudDirty = false; return; }
  cloudDirty = false; setCloud({ tried: Date.now() }); paintCloud();
  try {
    const raw = new TextEncoder().encode(text), z = typeof CompressionStream === 'function' ? 1 : 0, b = z ? await through(raw, new CompressionStream('gzip')) : raw, n = Math.ceil(b.length / PART);
    if (n > 8) throw { code: 'too-big' };
    const info = { dev: c.dev, at: Date.now(), n, z, ...have };
    const stop = await runTransaction(db, async t => {
      const d = await t.get(part('info')), old = d.exists() ? d.data() : null;
      if (!claim && old) { const hold = old.dev !== c.dev ? 'other' : amount(old) >= 6 && amount(have) < amount(old) / 2 ? 'small' : ''; if (hold) return { hold, info: old }; }
      for (let i = 0; i < n; i++) t.set(part(i), { b: Bytes.fromUint8Array(b.slice(i * PART, (i + 1) * PART)) }); t.set(part('info'), info);
    });
    if (!isMine(cloud())) return; // turned off or signed out meanwhile
    if (stop) { setCloud(stop); popup('Backup is paused. Tap to fix it', () => A.backups()); } else setCloud({ at: info.at, sum, hold: null, info: null, err: '' });
  } catch (e) { cloudDirty = true; setCloud({ err: cloudProblem(e) }); }
}
const cloudProblem = e => !navigator.onLine ? 'No connection. It will save by itself when you are back online.' : e?.code === 'permission-denied' ? 'The online database refused it. Its new privacy rules may not be published yet.' : e?.code === 'too-big' ? 'Your logs are too big for the automatic backup. Use Save a file instead.' : e?.code === 'damaged' ? 'The online copy could not be read. Nothing on this phone was changed.' : problem(e);
async function cloudOn() {
  const d = await getDoc(part('info')), old = d.exists() ? d.data() : null, c = cloud(), dev = c.dev || uid(), base = { uid: st.user.uid, dev, err: '', sum: '', at: 0, tried: 0 };
  if (old && old.dev !== dev && amount(old)) return setCloud({ ...base, on: false, hold: 'found', info: old });
  setCloud({ ...base, on: true, hold: null, info: null }); await cloudPush(true);
}
async function cloudBack() {
  const i = (await getDoc(part('info'))).data(); if (!i) throw { code: 'damaged' }; let n;
  const l = await Promise.all([...Array(i.n)].map((_, k) => getDoc(part(k))));
  try { let b = new Uint8Array(await new Blob(l.map(d => d.data().b.toUint8Array())).arrayBuffer()); if (i.z) b = await through(b, new DecompressionStream('gzip')); n = load(new TextDecoder().decode(b)); } catch (e) { console.warn(e); throw { code: 'damaged' }; }
  if (amount(size(S)) && !confirm(`Replace what is on this phone with the online backup? It has ${had(i)}.`)) return;
  const was = S; setCloud({ uid: st.user.uid, on: true, hold: null, info: null, err: '', at: i.at }); replaceAll(n); await cloudPush(true);
  toast('Backup restored', amount(size(was)) ? () => replaceAll(was) : undefined);
}
const had = i => `${i.works} workout${i.works === 1 ? '' : 's'} and ${i.days} day${i.days === 1 ? '' : 's'} of food or weight`;
export function cloudHtml() {
  const c = cloud(), b = (v, t, k = 'sec') => `<button type="button" class="${k}" data-a="cl" data-v="${v}" ${cloudBusy ? 'disabled' : ''}>${t}</button>`, err = c.err ? `<p role="status">${esc(c.err)}</p>` : '';
  if (st.user === null && st.state === 'loading') return '<p class="dim">Loading…</p>';
  if (c.hold && st.user && c.uid === st.user.uid) return `<p><b>${{ found: 'You already have an online backup', other: 'Another phone is using this backup', small: 'This phone has much less than your backup' }[c.hold]}</b></p>
    <p class="dim">${c.info ? `The online one has ${had(c.info)}, saved ${cloudWhen(c.info.at)}.` : 'Your logs on this phone could not be read.'} This phone has ${had(size(S))}. Nothing is replaced until you choose.</p>${err}${b('back', 'Use the online backup', 'pri')}${b('keep', "Keep what's on this phone")}`;
  if (isMine(c)) return `<p><b>${cloudBusy ? 'Saving…' : c.at ? `Last saved ${cloudWhen(c.at)}` : 'Not saved yet'}</b></p>${err}<p class="dim">Saves by itself while you use the app, when you have a connection. On a new phone, turn this on with the same Google account to get everything back.</p><div class="g2">${b('now', 'Back up now')}${b('off', 'Turn off')}</div>`;
  return `<p class="dim">Keep a private copy online, so you don't lose your logs with your phone. It has everything in the app, including food and body weight.</p>${c.on ? `<p role="status">${st.user ? 'You are signed in with a different Google account, so nothing is being saved.' : 'You are signed out, so nothing is being saved.'}</p>` : ''}${err}${b('on', st.user ? 'Turn on automatic backup' : 'Continue with Google', 'pri')}
    <p class="dim">Friends can't see it. Whoever runs Two Plates could open it in the database.</p>`;
}
export async function cloudAct(v) {
  if (v === 'on' && !st.user) { try { await signInWithPopup(auth, new GoogleAuthProvider()); } catch (e) { return toast(problem(e)); } st.user = auth.currentUser; } // first thing after the tap, or phones block the window
  if (!st.user) return paintCloud();
  if (v === 'off' && !confirm('Turn off automatic backup and delete the online copy? Everything on this phone stays.')) return;
  try {
    if (v === 'on') await cloudOn();
    if (v === 'now') { await cloudPush(); const c = cloud(); if (!c.err && !c.hold) toast('Backed up'); }
    if (v === 'keep') { setCloud({ on: true }); await cloudPush(true); }
    if (v === 'back') await cloudBack();
    if (v === 'off') { await cloudBusy; const b = writeBatch(db); b.delete(part('info')); for (let i = 0; i < 8; i++) b.delete(part(i)); await b.commit(); clearTimeout(cloudT); cloudT = 0; setCloud({ on: false, hold: null, info: null, at: 0, sum: '', err: '' }); toast('Automatic backup is off'); }
  } catch (e) { setCloud({ err: cloudProblem(e) }); }
  paintCloud();
}
sync();

/* ---------- suggestions: anyone signed in sends them, only the owner's account reads them all (see firestore.rules) ---------- */
let sugs = null; // the owner's list. In Test it is pretend
const DEMOSUGS = TEST ? [{ id: 's1', n: 'Sam (example)', t: 'The rest timer sound is too quiet in the gym.', u: 4, at: Date.now() - 72e5 }, { id: 's2', n: 'Alex (example)', t: 'Please add more stretches.', u: 1, at: Date.now() - 36e5 }, { id: 's3', n: '', t: 'I could not find where to change pounds to kilograms.', u: 2, at: Date.now() - 2e8, done: true }] : [];
export function suggestHtml() {
  if (st.state === 'loading' && !st.user && !TEST) return '<p class="dim">Loading…</p>';
  if (!st.user && !TEST) return '<button type="button" class="pri" data-a="sg" data-v="in">Continue with Google to send</button><p class="dim">Signing in keeps out spam. You do not need to add any friends.</p>';
  return `<button class="pri">Send suggestion</button><p class="dim">${TEST ? 'Pretend. Nothing is sent from Test.' : `Only the maker of Two Plates can read it${st.me ? ', with the name your friends see' : ''}. Other people cannot.`}</p>${TEST || tester() ? `<button type="button" class="split" data-a="sg" data-v="list"><span><b>Read suggestions</b><small>Only you see this</small></span>${I.right}</button>` : ''}`;
}
export async function sendSuggestion() {
  const t = sug.t.trim(), b = $('#sgo .pri'); if (!b || b.disabled || (!st.user && !TEST)) return;
  if (!t) { toast('Write your suggestion first'); return $('#sgt').focus(); }
  const was = sug, x = { n: String(st.me?.name || '').slice(0, 40), t, u: sug.u }; b.disabled = true;
  try {
    if (TEST) DEMOSUGS.push({ ...x, id: uid(), n: 'You', at: Date.now() }); else await setDoc(doc(collection(db, 'suggestions')), { ...x, from: st.user.uid, at: serverTimestamp() });
    if (sug === was && sug.t.trim() === t) { sug = { t: '', u: 0 }; if ($('#sgt')) { $('#sgt').value = ''; paintUrge(); } } toast(TEST ? 'Pretend sent. It is in Read suggestions.' : 'Thanks, your suggestion was sent');
  } catch (e) { toast(problem(e)); } finally { b.disabled = false; }
}
export async function suggestAct(v, btn) {
  const [k, id] = v.split('.');
  if (k === 'in') { try { await signInWithPopup(auth, new GoogleAuthProvider()); } catch (e) { toast(problem(e)); } return; } // first thing after the tap, or phones block the window
  if (k === 'list') { subpage('Read suggestions', '<div id="sgl" class="stack"><p class="dim">Loading…</p></div>', ['sugback', 'Suggestions']); return loadSugs(); }
  if (k === 'again') return loadSugs();
  if (k === 'copy') {
    const l = sugs.filter(x => !x.done), text = `Two Plates suggestions, most urgent first\n\n${l.map(x => `[${x.u ? `${x.u}/5` : 'not rated'}] ${x.t}\n(${x.n || 'No name'}, ${key(new Date(x.at))})`).join('\n\n')}`;
    try { await navigator.clipboard.writeText(text); toast('Copied. Paste it to Claude.'); } catch { toast('Your phone did not allow copying'); } return;
  }
  const x = sugs?.find(x => x.id === id); if (k !== 'done' || !x) return; btn.disabled = true;
  try { if (!TEST) await updateDoc(doc(db, 'suggestions', id), { done: !x.done }); x.done = !x.done; paintSugs(); } catch (e) { toast(problem(e)); btn.disabled = false; }
}
async function loadSugs() {
  try {
    sugs = TEST ? DEMOSUGS : (await getDocs(query(collection(db, 'suggestions'), orderBy('at', 'desc'), limit(200)))).docs.map(d => { const x = d.data(); return { id: d.id, n: String(x.n || '').slice(0, 40), t: String(x.t || '').slice(0, 1000), u: Math.min(5, Math.round(N(x.u))), at: x.at?.toMillis?.() || 0, done: !!x.done }; });
    paintSugs();
  } catch (e) { const b = $('#sgl'); if (b) b.innerHTML = `<p>${esc(problem(e))}</p><button type="button" class="sec" data-a="sg" data-v="again">Try again</button>`; }
}
function paintSugs() {
  const b = $('#sgl'); if (!b) return; const by = (p, q) => q.u - p.u || q.at - p.at, open = sugs.filter(x => !x.done).sort(by), done = sugs.filter(x => x.done).sort(by);
  const rows = l => `<div class="list">${l.map(x => `<div class="row said"><span><b>${esc(x.t)}</b><small>${x.u ? `${x.u} of 5, ${URGE[x.u].toLowerCase()}` : URGE[0]} · ${esc(x.n || 'No name')} · ${short(key(new Date(x.at)))}</small></span><button type="button" class="sec" data-a="sg" data-v="done.${esc(x.id)}">${x.done ? 'Reopen' : 'Done'}</button></div>`).join('')}</div>`;
  sugs.sort(by); b.innerHTML = `${open.length ? `<p class="dim">Most urgent first.</p>${rows(open)}<button type="button" class="pri" data-a="sg" data-v="copy">Copy all for Claude</button>` : '<p>Nothing waiting. New suggestions show up here.</p>'}${done.length ? `<h3>Done</h3>${rows(done)}` : ''}`;
}
