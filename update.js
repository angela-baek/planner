// Loads a new version of the planner by itself. GitHub lets browsers keep old files for ten minutes, and a Home Screen
// app can stay open for days, so this compares the files in use with the live ones and reloads when nothing is being typed.
(() => {
if (!location.hostname.endsWith('.github.io')) return;
const files = [location.pathname, ...[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e => e.getAttribute('src') || e.getAttribute('href')).filter(f => !f.includes(':'))];
const read = async cache => (await Promise.all(files.map(async f => { const r = await fetch(f, { cache }); if (!r.ok) throw new Error(f); return r.text(); }))).join('\0');
const using = read('force-cache').catch(() => null);
const mark = t => { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return String(h); };
let ready = false, checking = false, last = 0, touched = 0;
const typing = () => document.querySelector('dialog[open]') || document.activeElement?.matches('input:not([type=checkbox]),textarea,select') || document.getElementById('qkTitle')?.value;
function load() { if (ready && !typing() && Date.now() - touched > 3000) location.reload(); }
async function check() {
  if (ready) return load();
  if (checking || Date.now() - last < 5000) return;
  checking = true; last = Date.now();
  try {
    // no-cache asks GitHub about each file and also refreshes the browser's own copy, so the reload gets the new one.
    const old = await using, now = await read('no-cache');
    if (old !== null && old !== now && sessionStorage.getItem('planner-tried') !== mark(now)) { sessionStorage.setItem('planner-tried', mark(now)); ready = true; load(); }
  } catch { /* offline: try again next time */ }
  checking = false;
}
for (const e of ['pointerdown', 'keydown', 'scroll']) addEventListener(e, () => { touched = Date.now(); }, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
addEventListener('pageshow', check); addEventListener('focus', check); addEventListener('online', check);
setInterval(() => { if (!document.hidden) { if (ready) load(); else if (Date.now() - last > 60000) check(); } }, 4000);
check();
})();
