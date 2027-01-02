// Keeps the planner in the owner's Claude account when the page is opened in Claude,
// so every signed-in device shows the same plans. Does nothing on the public website.
{
const $ = id => document.getElementById(id);
const boxKey = 'planner-outbox';
let col = null, known = new Map(), waiting = null, timer = 0, busy = false, pause = 0, late = 0, open = false, sending = new Map(), dead = false;
let outbox = new Map(); // item id -> { item, at } to save, or null to delete
try { outbox = new Map(JSON.parse(localStorage.getItem(boxKey)) || []); } catch { /* nothing left to send */ }
const keep = () => { try { localStorage.setItem(boxKey, JSON.stringify([...sending, ...outbox])); } catch { /* still sent from memory */ } };

const split = data => {
  const out = new Map([['settings', { weekStart: data.weekStart }]]);
  for (const k of Store.kinds) for (const x of data[k]) out.set(`${k}_${x.id}`, x);
  return out;
};
function join(saved) {
  const data = { weekStart: 0 }; for (const k of Store.kinds) data[k] = [];
  for (const [id, { item }] of [...saved].sort((a, b) => a[1].at - b[1].at || (a[0] < b[0] ? -1 : 1))) {
    if (id === 'settings') data.weekStart = item?.weekStart; else data[id.split('_')[0]]?.push(item);
  }
  return Store.check(data);
}

// Puts what changed since the last known state in the outbox.
function flush() {
  clearTimeout(timer); if (!waiting) return;
  const next = split(waiting); waiting = null; let at = Date.now();
  for (const [id, item] of next) {
    const old = known.get(id); if (old && old.json === JSON.stringify(item)) continue;
    if (!old && id === 'settings' && !item.weekStart) continue;
    const v = { item, at: old?.at ?? at++ }; known.set(id, { ...v, json: JSON.stringify(item) }); outbox.set(id, v);
  }
  for (const id of [...known.keys()]) if (!next.has(id)) { known.delete(id); outbox.set(id, null); }
  keep(); send();
}
async function send() {
  if (busy || !col || dead) return; busy = true;
  while (outbox.size && !dead) {
    // A few items at a time, and never two saves of the same item at once.
    sending = new Map([...outbox].slice(0, 4)); for (const id of sending.keys()) outbox.delete(id);
    late ||= setTimeout(() => status('Not saved yet. Trying again.'), 6000);
    let retry = false;
    await Promise.all([...sending].map(async ([id, v]) => {
      try { await (v ? col.doc(id).set({ item: v.item, at: v.at }) : col.doc(id).delete()); }
      catch (e) {
        if (e?.code === 'invalid_argument' || e?.code === 'quota_exceeded') { status('One change could not be saved. Copy a backup in Settings.'); return; }
        retry = true; if (!outbox.has(id)) outbox.set(id, v);
      }
    }));
    sending = new Map(); keep();
    if (retry) { pause = Math.min(30000, (pause || 1000) * 2); await new Promise(r => setTimeout(r, pause)); }
    else { pause = 0; clearTimeout(late); late = 0; if ($('sync').textContent.startsWith('Not saved')) status(''); }
  }
  busy = false;
}
const status = text => { $('sync').textContent = text; $('sync').hidden = !text; };

async function start() {
  const slow = setTimeout(() => { $('wait').firstElementChild.textContent = "Your plans can't be reached yet. Still trying. Check your internet connection."; }, 10000);
  for (let i = 0; i < 100 && !window.claude?.use; i++) await new Promise(r => setTimeout(r, 100));
  const db = await window.claude?.use('db');
  if (!db) { clearTimeout(slow); $('wait').firstElementChild.textContent = 'Your plans can’t be opened here. Sign in to Claude with your own account, then open this page again.'; return; }
  col = db.collection('planner');
  col.onSnapshot(snap => {
    if (snap.metadata.fromCache && snap.empty && !open) return; // not an answer yet
    flush();
    const saved = new Map(snap.docs.map(d => [d.id, d.data()]).filter(([, v]) => v?.item));
    for (const [id, v] of [...sending, ...outbox]) if (!outbox.has(id) || outbox.get(id) === v) { if (v) saved.set(id, v); else saved.delete(id); }
    const data = join(saved);
    known = new Map([...split(data)].filter(([id]) => saved.has(id)).map(([id, item]) => [id, { at: saved.get(id).at, json: JSON.stringify(item) }]));
    const first = !open; if (first) { open = true; $('wait').hidden = true; $('app').hidden = false; }
    Planner.show(data); if (!snap.metadata.fromCache && !first) Planner.roll();
    if (!snap.metadata.fromCache) { clearTimeout(slow); if (!busy && $('sync').textContent.startsWith('Your plans')) status(''); }
    if (first) { Planner.ready(); if (!snap.metadata.fromCache) Planner.roll(); send(); }
  }, () => {
    dead = true; clearTimeout(slow);
    if (open) status('Your plans stopped updating. Close this page and open it again.');
    else $('wait').firstElementChild.textContent = 'Your plans can’t be opened right now. Close this page and open it again.';
  });
}

if (Store.synced) {
  Store.push = data => { waiting = data; clearTimeout(timer); timer = setTimeout(flush, 600); };
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  $('app').hidden = true; $('wait').hidden = false;
  start();
}
}
