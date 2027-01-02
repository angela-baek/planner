// Syncs the public website across devices through a private GitHub repository that only the owner can open.
// Each device needs a sync key (a GitHub token limited to that one repository). The key and the plans never
// go into this public repository. Does nothing until a key is added in Settings.
{
const $ = id => document.getElementById(id);
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* checked by Store.save */ } };
const owner = location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : '';
const repo = `https://api.github.com/repos/${owner}/planner-data`, file = `${repo}/contents/planner.json`;
let key = get('planner-key') || '', etag = '', remote = null, sha = '', timer = 0, first = 0, running = false, again = false, failures = 0;
let extra = [], version = 2; // items a newer version saved, and which version saved the shared copy: 2 added books

const call = (url, o = {}) => fetch(url, { cache: 'no-store', ...o, headers: { Authorization: `Bearer ${key}`, Accept: 'application/vnd.github+json', ...o.headers } });
const problem = (code, text) => Object.assign(new Error(text), { code });

// ---- the planner as separate items: id -> { at, json } ----
function split(data, at = () => 0) {
  const out = new Map([['settings', { at: 0, json: JSON.stringify({ weekStart: data.weekStart }) }]]);
  for (const k of Store.kinds) for (const x of data[k]) { const id = `${k}_${x.id}`; out.set(id, { at: at(id), json: JSON.stringify(x) }); }
  return out;
}
function join(items) {
  const data = { weekStart: 0 }; for (const k of Store.kinds) data[k] = [];
  for (const [id, v] of [...items].sort((a, b) => a[1].at - b[1].at || (a[0] < b[0] ? -1 : 1))) {
    const x = JSON.parse(v.json); if (id === 'settings') data.weekStart = x.weekStart; else data[id.split('_')[0]]?.push(x);
  }
  return Store.check(data);
}
const pack = items => JSON.stringify({ planner: 2, items: Object.fromEntries([...[...items].map(([id, v]) => [id, { at: v.at, item: JSON.parse(v.json) }]), ...extra].sort((a, b) => (a[0] < b[0] ? -1 : 1))) }, null, 1);
function unpack(text) {
  let d; try { d = JSON.parse(text); } catch { throw problem('file', 'The saved planner file could not be read.'); }
  if (!d?.items) throw problem('file', 'The saved planner file could not be read.');
  version = d.planner || 1; extra = Object.entries(d.items).filter(([id]) => id !== 'settings' && !Store.kinds.includes(id.split('_')[0]));
  const raw = new Map(Object.entries(d.items).filter(([, v]) => v?.item).map(([id, v]) => [id, { at: Number(v.at) || 0, json: JSON.stringify(v.item) }]));
  return split(join(raw), id => raw.get(id)?.at ?? 0);
}

// What this device and the shared copy last agreed on, and what this device last sent.
const load = name => { try { return new Map(JSON.parse(get(name)) || []); } catch { return new Map(); } };
const keep = (name, items) => set(name, JSON.stringify([...items]));

// Combines this device's changes with the other devices' changes. Nothing changed on only one side is lost.
function merge(base, mine, theirs, sent) {
  const out = new Map();
  for (const id of new Set([...theirs.keys(), ...mine.keys()])) {
    const m = mine.get(id), t = theirs.get(id); let b = base.get(id);
    if (t && sent.get(id)?.json === t.json) b = sent.get(id); // the shared copy is what this device sent
    const at = t?.at ?? b?.at ?? m.at;
    if (!m) { if (!b || t.json !== b.json) out.set(id, t); continue; }           // deleted here, unless changed elsewhere
    if (!t) { if (!b || m.json !== b.json) out.set(id, { ...m, at }); continue; } // deleted elsewhere, unless changed here
    if (m.json === t.json || (b && m.json === b.json)) { out.set(id, t); continue; }
    if (b && t.json === b.json) { out.set(id, { ...m, at }); continue; }
    // Both changed the same item: take each field from the side that changed it, and from this device when both did.
    // With nothing to compare to, as on a newly connected device, the shared copy wins.
    const M = JSON.parse(m.json), T = JSON.parse(t.json), B = b ? JSON.parse(b.json) : M, same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
    const item = {}; for (const f of Object.keys({ ...M, ...T })) item[f] = same(M[f], B[f]) ? T[f] : M[f];
    out.set(id, { at, json: JSON.stringify(item) });
    // Two different texts for one note or diary entry: keep the one that lost as its own item.
    const lost = same(item.body, T.body) ? M : T;
    const kind = id.split('_')[0];
    if (['notes', 'diary'].includes(kind) && !same(lost.body, item.body) && !(b && same(lost.body, B.body))) {
      const copy = { ...lost, id: crypto.randomUUID(), ...(kind === 'notes' && { title: `${T.title || 'Untitled'} (other device)`.slice(0, 140) }) };
      out.set(`${kind}_${copy.id}`, { at: at + 1, json: JSON.stringify(copy) });
    }
  }
  return out;
}
const equal = (a, b) => a.size === b.size && [...a].every(([id, v]) => b.get(id)?.json === v.json);

// ---- talking to GitHub ----
async function blobSha(bytes) {
  const head = new TextEncoder().encode(`blob ${bytes.length}\0`), all = new Uint8Array(head.length + bytes.length); all.set(head); all.set(bytes, head.length);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-1', all))].map(b => b.toString(16).padStart(2, '0')).join('');
}
const base64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s); };
function check(r) {
  if (r.status === 401) throw problem('key', "Your sync key doesn't work any more. Add a new one in Settings.");
  if (r.status === 403 || r.status === 429) {
    if (r.headers.get('retry-after') || r.headers.get('x-ratelimit-remaining') === '0' || r.status === 429) throw problem('slow', 'GitHub asked to wait. Trying again soon.');
    throw problem('key', "Your sync key isn't allowed to save. Make a new one from Settings.");
  }
  if (r.status >= 500) throw problem('net', 'GitHub is having trouble. Trying again soon.');
}
async function read(fresh) {
  const r = await call(file, { headers: { Accept: 'application/vnd.github.raw+json', ...(etag && remote && !fresh ? { 'If-None-Match': etag } : {}) } });
  if (r.status === 304) return;
  check(r);
  if (r.status === 404) {
    const about = await call(repo); check(about);
    if (!about.ok) throw problem('key', "Your sync key can't open the planner-data repository. Make a new one from Settings.");
    remote = new Map(); extra = []; version = 2; sha = ''; etag = ''; return;
  }
  if (!r.ok) throw problem('net', 'Your plans could not be read. Trying again soon.');
  const bytes = new Uint8Array(await r.arrayBuffer()); remote = unpack(new TextDecoder().decode(bytes)); sha = await blobSha(bytes); etag = r.headers.get('etag') || '';
}
async function write(items) {
  const bytes = new TextEncoder().encode(pack(items));
  const r = await call(file, { method: 'PUT', body: JSON.stringify({ message: 'Update planner', content: base64(bytes), ...(sha ? { sha } : {}) }) });
  if (r.status === 409 || r.status === 422) return false; // another device saved first
  check(r); if (!r.ok) throw problem('net', 'Your plans could not be saved. Trying again soon.');
  sha = await blobSha(bytes); etag = ''; remote = items; version = 2; return true;
}

async function sync() {
  for (let i = 0; i < 6; i++) {
    await read(i > 0);
    // From here to show() nothing waits, so no edit can slip in between.
    const local = Planner.data(); let base = load('planner-base');
    if (!local.saved) base = new Map(); // this browser lost its copy: never treat that as deleting everything
    const ats = load('planner-ats'); let next = Date.now();
    const mine = split(local.data, id => base.get(id)?.at ?? ats.get(id) ?? (ats.set(id, next), next++));
    if (!base.size && remote.has('settings')) mine.set('settings', remote.get('settings'));
    // A device still on an older version saves a copy without books or covers. That doesn't mean they were deleted.
    const theirs = new Map(remote);
    for (const [id, v] of base) {
      if (!id.startsWith('books_')) continue; const t = theirs.get(id);
      if (!t) { if (version < 2) theirs.set(id, v); continue; }
      const T = JSON.parse(t.json), { cover } = JSON.parse(v.json); if (cover && T.cover === undefined) theirs.set(id, { ...t, json: JSON.stringify({ ...T, cover }) });
    }
    const all = merge(base, mine, theirs, load('planner-sent')), data = join(all);
    if (!Store.save(data)) throw problem('full', 'This browser is not letting the planner save.');
    keep('planner-base', theirs); keep('planner-ats', new Map([...all].map(([id, v]) => [id, v.at])));
    Planner.show(data);
    if (equal(all, remote)) return;
    keep('planner-sent', all);
    if (await write(all)) { keep('planner-base', all); if (equal(split(Planner.data().data), all)) return; }
    else await new Promise(r => setTimeout(r, 300 + Math.random() * 900));
  }
  throw problem('net', 'Still trying to save your latest changes.');
}
// Photos never change once saved, so each one is copied once, as its own file.
const wait = new Map(); // photo id -> when to look for it again, and how long to wait after that
async function photos() {
  const ids = Planner.photos(); let there; try { there = new Set(JSON.parse(get('planner-photos')) || []); } catch { there = new Set(); }
  for (const id of ids) {
    const at = `${repo}/contents/covers/${id}.jpg`, data = Covers.data.get(id);
    if (data && !there.has(id)) {
      const r = await call(at, { method: 'PUT', body: JSON.stringify({ message: 'Add a photo', content: data.split(',')[1] }) });
      if (r.status === 409) { plan(1500); return; } check(r);
      if (r.ok || r.status === 422) { there.add(id); set('planner-photos', JSON.stringify([...there])); } // 422: already there
    } else if (!data && !(wait.get(id)?.at > Date.now())) {
      const r = await call(at, { headers: { Accept: 'application/vnd.github.raw+json' } }); check(r);
      const d = r.ok && `data:image/jpeg;base64,${base64(new Uint8Array(await r.arrayBuffer()))}`;
      if (Covers.ok(d)) { Covers.data.set(id, d); there.add(id); set('planner-photos', JSON.stringify([...there])); Covers.keep(id, d).catch(() => {}); Covers.changed(); }
      else { const by = Math.min(36e5, (wait.get(id)?.by || 5000) * 2); wait.set(id, { by, at: Date.now() + by }); } // not uploaded yet
    }
  }
}
async function run() {
  if (!key) return; if (running) { again = true; return; }
  running = true; again = false; clearTimeout(timer); first = 0;
  try {
    await (navigator.locks ? navigator.locks.request('planner-sync', sync) : sync()); Planner.roll();
    await Promise.resolve(navigator.locks ? navigator.locks.request('planner-photos', photos) : photos()).catch(e => { if (e.code === 'key') throw e; plan(20000); });
    failures = 0; banner(''); state(`Syncing is on. Last synced at ${new Date().toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' })}.`);
  } catch (e) {
    failures++; const text = e.code ? e.message : 'You seem to be offline. Your changes are safe here and will sync later.';
    state(text); banner(e.code === 'key' || e.code === 'file' || e.code === 'full' || failures > 3 ? text : '');
    if (!['key', 'file', 'full'].includes(e.code)) timer = setTimeout(run, Math.min(120000, 4000 * 2 ** failures));
  }
  running = false; if (again) plan(1500);
}
function plan(wait = 2500) { // soon after the last change, and at most 15 seconds after the first
  if (!key) return; first ||= Date.now(); clearTimeout(timer); timer = setTimeout(run, Math.max(0, Math.min(wait, first + 15000 - Date.now())));
}
const banner = text => { $('sync').textContent = text; $('sync').hidden = !text; };
const state = text => { $('ghMsg').textContent = text; };
function panel() { $('ghOff').hidden = !!key; $('ghOn').hidden = !key; $('stWhere').textContent = key ? 'Your planner is saved on this device and in your private GitHub repository.' : 'Your planner is saved on this device only, so copy a backup now and then.'; }

if (owner && !Store.synced) {
  $('gh').hidden = false; panel(); Store.shared = () => !!key;
  Store.saved = () => plan();
  $('ghForm').onsubmit = async ev => {
    ev.preventDefault(); const typed = $('ghKey').value.trim(); if (!typed) return $('ghKey').focus();
    $('ghGo').disabled = true; state('Checking your key'); key = typed;
    try {
      const r = await call(repo); if (r.status === 401) throw problem('key', "GitHub doesn't recognise that key. Copy it again and paste the whole thing."); check(r);
      if (!r.ok) throw problem('key', "That key can't open a repository called planner-data. Check that the repository exists and that the key was given access to it.");
      if (!(await r.json()).private) throw problem('key', 'Your planner-data repository is public. Make it private first, so nobody else can read your plans.');
      set('planner-key', key); if (get('planner-key') !== key) throw problem('full', 'This browser is not letting the planner save the key.');
      for (const k of ['planner-base', 'planner-ats', 'planner-sent', 'planner-photos']) set(k, null);
      etag = ''; remote = null; Planner.dropExamples(); $('ghKey').value = ''; panel(); await run();
    } catch (e) { key = ''; state(e.code ? e.message : "GitHub can't be reached right now. Check your connection and try again."); }
    $('ghGo').disabled = false;
  };
  $('ghStop').onclick = () => { key = ''; clearTimeout(timer); for (const k of ['planner-key', 'planner-base', 'planner-ats', 'planner-sent', 'planner-photos']) set(k, null); panel(); banner(''); state('Syncing is off on this device. Your plans are still here.'); };
  $('ghNow').onclick = () => { state('Syncing'); run(); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden || first) run(); });
  addEventListener('online', run); addEventListener('pageshow', ev => { if (ev.persisted) run(); });
  setInterval(() => { if (!document.hidden && !failures) run(); }, 15000);
  // This browser lost its copy of the planner: start again from the shared one.
  if (key && !Store.old()) { for (const k of ['planner-base', 'planner-ats', 'planner-sent']) set(k, null); Planner.dropExamples(); }
  run();
}
if (!Store.synced && !key) Planner.roll();
}
