// Loads and saves the planner: in this browser on the website, or through sync.js in Claude.
// github.js then shares the website's copy between devices.
const Store = {
  key: 'planner-v1',
  kinds: ['events', 'tasks', 'notes', 'goals', 'tabs', 'books', 'diary', 'locks', 'pins', 'boards', 'periods', 'days'],
  synced: typeof window.claude?.use === 'function' || /(^|\.)claude(usercontent)?\.(ai|com)$/.test(location.hostname),
  push: () => {}, // sync.js replaces this
  saved: () => {}, // github.js replaces this
  shared: () => false, // and this: whether a sync key is in use
  old() { try { return Store.check(JSON.parse(localStorage.getItem(Store.key))); } catch { return null; } },
  load() {
    if (Store.synced) return Store.check({ events: [], tasks: [], notes: [] });
    return Store.old();
  },
  save(data) {
    if (Store.synced) { Store.push(data); return true; }
    try { localStorage.setItem(Store.key, JSON.stringify(data)); return true; } catch { return false; }
  },
  // Returns clean planner data, or null when this is not a planner.
  check(d) {
    if (!d || !['events', 'tasks', 'notes'].every(k => Array.isArray(d[k]))) return null;
    const day = /^\d{4}-\d\d-\d\d$/, time = /^\d\d:\d\d$/, str = v => typeof v === 'string' ? v : '';
    const opt = (v, re) => re.test(v) ? v : '';
    const id = v => /^[\w-]{1,60}$/.test(v) ? v : crypto.randomUUID();
    const count = v => Number.isInteger(v) && v > 0 && v < 100000 ? v : 0;
    const color = v => Number.isInteger(v) && v >= 0 && v < 18 ? v : 0;
    // '' means the photo was removed; no photo at all can also mean an older version dropped it.
    const photo = x => typeof x.cover === 'string' && /^[\w.-]{0,120}$/.test(x.cover) && { cover: x.cover };
    return {
      events: d.events.filter(e => e && day.test(e.date)).map(e => ({
        id: id(e.id), title: str(e.title), date: e.date, last: opt(e.last, day),
        start: opt(e.start, time), end: opt(e.end, time) || (e.start ? '24:00' : ''),
        repeat: ['day', 'week', 'month', 'year'].includes(e.repeat) ? e.repeat : '', until: opt(e.until, day),
        skip: Array.isArray(e.skip) ? e.skip.filter(k => day.test(k)) : [], color: color(e.color), note: str(e.note), count: !!e.count })),
      tasks: d.tasks.filter(Boolean).map(t => ({ id: id(t.id), title: str(t.title), due: opt(t.due, day), list: str(t.list) || 'Personal', star: !!t.star, done: !!t.done, period: str(t.period) })),
      notes: d.notes.filter(Boolean).map(n => ({ id: id(n.id), title: str(n.title), body: str(n.body), pin: !!n.pin, tab: str(n.tab), at: Number(n.at) || 0 })),
      goals: (Array.isArray(d.goals) ? d.goals : []).filter(g => g && day.test(g.week)).map(g => ({ id: id(g.id), week: g.week, text: str(g.text), done: !!g.done })),
      tabs: (Array.isArray(d.tabs) ? d.tabs : []).filter(Boolean).map(t => ({ id: id(t.id), name: str(t.name) })),
      books: (Array.isArray(d.books) ? d.books : []).filter(Boolean).map(b => ({ id: id(b.id), title: str(b.title), author: str(b.author),
        shelf: ['now', 'want', 'done', 'soon'].includes(b.shelf) ? b.shelf : 'want', page: count(b.page), pages: count(b.pages), stars: Math.min(5, count(b.stars)), note: str(b.note), end: opt(b.end, day), ...(count(b.pos) && { pos: count(b.pos) }), ...(opt(b.out, day) && { out: b.out }), ...(str(b.info) && { info: b.info }), ...photo(b) })),
      pins: (Array.isArray(d.pins) ? d.pins : []).filter(Boolean).map(p => ({ id: id(p.id), board: str(p.board), text: str(p.text), from: str(p.from), at: Number(p.at) || 0, ...photo(p) })),
      boards: (Array.isArray(d.boards) ? d.boards : []).filter(Boolean).map(b => ({ id: id(b.id), name: str(b.name) })),
      diary: (Array.isArray(d.diary) ? d.diary : []).filter(e => e && day.test(e.day)).map(e => ({ id: id(e.id), day: e.day, body: str(e.body), at: Number(e.at) || 0 })),
      // The diary's passcode, scrambled. reset: when a forgotten passcode can be replaced.
      locks: (Array.isArray(d.locks) ? d.locks : []).filter(l => l?.id === 'diary' && /^[\da-f]{32}:[\da-f]{64}$/.test(l.code)).slice(0, 1).map(l => ({ id: 'diary', code: l.code, reset: Number(l.reset) || 0 })),
      // School hours: the periods, and which weekdays (w0 is Sunday) or single dates use them.
      periods: (Array.isArray(d.periods) ? d.periods : []).filter(p => p && time.test(p.start) && time.test(p.end) && p.start < p.end).map(p => ({ id: id(p.id), name: str(p.name), start: p.start, end: p.end })),
      days: (Array.isArray(d.days) ? d.days : []).filter(x => x && (day.test(x.id) || /^w[0-6]$/.test(x.id))).map(x => ({ id: x.id, school: !!x.school })),
      weekStart: d.weekStart === 1 ? 1 : 0,
    };
  },
};
