{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const icons = {
  today: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0',
  week: 'M4 4h16v16H4zM9.3 4v16M14.6 4v16M4 9h5M14.6 13H20',
  todo: 'M4 6l2 2 3-4M4 15l2 2 3-4M13 7h7M13 16h7', notes: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
  library: 'M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14',
  down: 'M6 9l6 6 6-6', prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', find: 'M4 11a7 7 0 1 0 14 0 7 7 0 0 0-14 0M16 16l5 5',
  gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M13 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0M5 17a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
  add: 'M12 5v14M5 12h14', star: 'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.200l-5.600 3.100 1.200-6.300L3 9.600l6.300-.8z',
};

// Dates are kept as local "YYYY-MM-DD" text, so time zones never shift a day.
const p2 = n => String(n).padStart(2, '0');
const key = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const date = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const plus = (k, n) => { const d = date(k); d.setDate(d.getDate() + n); return key(d); };
const gap = (a, b) => Math.round((date(b) - date(a)) / 864e5);
const today = () => key(new Date());
const say = (k, o) => date(k).toLocaleDateString('en', o);
const short = k => k === today() ? 'Today' : k === plus(today(), 1) ? 'Tomorrow' : k === plus(today(), -1) ? 'Yesterday' : say(k, { weekday: 'short', month: 'short', day: 'numeric' });
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const clock = n => `${p2(Math.floor(n / 60))}:${p2(n % 60)}`;
const time = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + p2(m) : ''} ${h % 24 < 12 ? 'AM' : 'PM'}`; };
const id = () => crypto.randomUUID();
const weekOf = k => plus(k, -((date(k).getDay() - S.weekStart + 7) % 7));
const monthEnd = d => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();

function examples() {
  const t = today(), d = n => plus(t, n);
  const ev = (i, title, date, start, end, color, more) => ({ id: 'ex-e' + i, title, date, start, end, color, ...more });
  return Store.check({
    events: [
      ev(2, 'Lunch with a friend', t, '12:30', '13:30', 0),
      ev(3, 'Study time', d(-7), '15:00', '17:00', 1, { repeat: 'week' }), ev(4, 'Dentist', d(1), '10:00', '11:00', 2),
      ev(5, 'Movie night', d(2), '19:00', '21:30', 3), ev(6, 'Weekend trip', d(12), '', '', 2, { last: d(14), count: true }),
      ev(7, 'Yoga class', d(-1), '18:00', '19:00', 4, { repeat: 'week' }),
    ],
    tasks: [
      { id: 'ex-t1', title: 'Pay phone bill', due: t, list: 'Home', star: true }, { id: 'ex-t2', title: 'Buy groceries', due: t, list: 'Home' },
      { id: 'ex-t3', title: 'Book train tickets', due: d(4), list: 'Personal' }, { id: 'ex-t4', title: 'Pick a new book to read', list: 'Personal' },
      { id: 'ex-t5', title: 'Water the plants', due: t, list: 'Home', done: true },
    ],
    notes: [{ id: 'ex-n1', tab: 'ex-b1', title: 'Packing list', body: 'Charger\nToothbrush\nWarm socks\nBook for the train', pin: true, at: Date.now() }, { id: 'ex-n2', title: 'Gift ideas', body: 'Candle\nPhoto frame', at: Date.now() - 864e5 }],
    goals: [{ id: 'ex-g1', week: t, text: 'Finish the essay draft' }, { id: 'ex-g2', week: t, text: 'Cook at home twice', done: true }],
    tabs: [{ id: 'ex-b1', name: 'Travel' }, { id: 'ex-b2', name: 'Book club' }],
    books: [{ id: 'ex-k1', title: 'Little Women', author: 'Louisa May Alcott', shelf: 'now', page: 180, pages: 450 }, { id: 'ex-k2', title: 'The Secret Garden', author: 'Frances Hodgson Burnett', shelf: 'want' },
      { id: 'ex-k3', title: 'Pride and Prejudice', author: 'Jane Austen', shelf: 'done', stars: 5, note: 'Worth rereading every winter.', end: d(-9) }],
  });
}

let S = Store.load() || examples();
let view = 'today', cur = today(), noteId = '', noteTab = '', weekSeen = '', goalsOpen = false, sideOpen = false, undoData = '', timer = 0, warned = false;

// ---- saving ----
function store() {
  const ok = Store.save(S); Store.saved(); if (!ok && !warned) { warned = true; toast('This browser is not letting the planner save.'); }
}
function commit() { store(); draw(); }
// Replaces an edited item, or adds it when it is new or was deleted on another device.
const put = (list, old, item) => old && list.some(x => x.id === old.id) ? list.map(x => x.id === old.id ? item : x) : [...list, item];
function remove(what, fn) { const before = JSON.stringify(S); fn(); commit(); toast(what, before); }
function toast(text, before = '') {
  undoData = before; $('toast').firstElementChild.textContent = text; $('toast').lastElementChild.hidden = !before;
  $('toast').hidden = false; clearTimeout(timer); timer = setTimeout(() => { $('toast').hidden = true; }, 7000);
}
$('toast').lastElementChild.onclick = () => { S = Store.check(JSON.parse(undoData)); $('toast').hidden = true; commit(); };

// ---- events ----
function startsOn(e, k) {
  if (k < e.date || (e.until && k > e.until) || e.skip.includes(k)) return false;
  if (k === e.date) return true;
  const a = date(e.date), b = date(k), sameDay = b.getDate() === Math.min(a.getDate(), monthEnd(b));
  return e.repeat === 'day' || (e.repeat === 'week' && a.getDay() === b.getDay()) || (e.repeat === 'month' && sameDay)
    || (e.repeat === 'year' && a.getMonth() === b.getMonth() && sameDay);
}
// The start day of the occurrence that covers day k, or ''.
function occurrence(e, k) {
  if (k < e.date) return '';
  if (!e.repeat) return k <= (e.last || e.date) && startsOn(e, e.date) ? e.date : '';
  const len = e.last ? gap(e.date, e.last) : 0;
  for (let i = 0; i <= len; i++) { const s = plus(k, -i); if (startsOn(e, s)) return s; }
  return '';
}
const eventsOn = k => S.events.map(e => ({ e, on: occurrence(e, k) })).filter(x => x.on)
  .sort((a, b) => a.e.start.localeCompare(b.e.start) || a.e.title.localeCompare(b.e.title));
const tasksOn = k => S.tasks.filter(t => t.due === k);
const when = e => e.start ? `${time(e.start)} to ${time(e.end)}` : 'All day';
function countdowns() {
  const t = today();
  return S.events.filter(e => e.count).map(e => {
    for (let i = 0, k = t > e.date ? t : e.date; i < 367; i++, k = plus(k, 1)) {
      const on = occurrence(e, k); if (on) return { e, on, n: Math.max(0, gap(t, on)) };
      if (!e.repeat) break;
    }
  }).filter(Boolean).sort((a, b) => a.n - b.n);
}

// ---- pieces ----
const eventRow = ({ e, on }) => `<div class="row"><span class="dot k${e.color}"></span><button class="t" data-ev="${e.id}" data-on="${on}">${esc(e.title)}<small>${when(e)}${e.repeat ? ', repeats' : ''}</small></button></div>`;
const taskRow = (t, plain) => `<div class="row ${t.done ? 'done' : ''}"><label class="box"><input type="checkbox" data-done="${t.id}" id="d-${t.id}" ${t.done ? 'checked' : ''} aria-label="Done: ${esc(t.title)}"></label><button class="t" data-task="${t.id}">${esc(t.title)}${t.due && !plain ? `<small class="${t.due < today() && !t.done ? 'late' : ''}">${short(t.due)}</small>` : ''}</button>${t.star ? `<span class="star" role="img" aria-label="Important">${svg(icons.star)}</span>` : ''}</div>`;
const rank = (a, b) => a.done - b.done || b.star - a.star || (a.due || '9').localeCompare(b.due || '9');

const views = {
  today() {
    const t = today(), ev = eventsOn(t), due = S.tasks.filter(x => x.due && (x.due === t || (x.due < t && !x.done))).sort(rank), soon = countdowns();
   
    return `<div class="today"><div><div class="leaf"><b>${date(t).getDate()}</b><p>${say(t, { weekday: 'long' })}<br>${say(t, { month: 'long', year: 'numeric' })}</p>
      ${soon.length ? `<ul>${soon.map(c => `<li><button data-ev="${c.e.id}" data-on="${c.on}"><span>${esc(c.e.title)}</span><span>${c.n ? `${c.n} day${c.n > 1 ? 's' : ''}` : 'Now'}</span></button></li>`).join('')}</ul>` : ''}</div></div>
      <div><section><div class="head"><h2>Schedule</h2><button data-act="event">Add event</button></div><div class="rows">${ev.map(eventRow).join('') || '<p class="none">Nothing planned today.</p>'}</div></section>
      <section><div class="head"><h2>To-do</h2><button data-act="task">Add to-do</button></div><div class="rows">${due.map(x => taskRow(x, x.due === t)).join('') || '<p class="none">Nothing due today.</p>'}</div></section></div></div>`;
  },
  week() {
    const start = weekOf(cur), t = today(), days = [...Array(7)].map((_, i) => plus(start, i));
    const heads = days.map(k => `<div class="wh ${k === t ? 'is' : ''}"><span>${say(k, { weekday: 'short' })} <b>${date(k).getDate()}</b></span>${eventsOn(k).filter(x => !x.e.start).map(x => `<button class="k${x.e.color}" data-ev="${x.e.id}" data-on="${x.on}">${esc(x.e.title)}</button>`).join('')}${tasksOn(k).filter(x => !x.done).map(x => `<button data-task="${x.id}">☐ ${esc(x.title)}</button>`).join('')}</div>`).join('');
    const cols = days.map(k => `<div class="col ${k === t ? 'is' : ''}" data-col="${k}">${lanes(eventsOn(k).filter(x => x.e.start)).map(x => {
      const a = mins(x.e.start), h = Math.max(24, (mins(x.e.end) - a) * 52 / 60);
      return `<button class="k${x.e.color}" data-ev="${x.e.id}" data-on="${x.on}" style="top:${a * 52 / 60}px;height:${h}px;left:${x.lane / x.of * 100}%;width:${100 / x.of}%">${esc(x.e.title)}${h > 40 ? `<small>${time(x.e.start)}</small>` : ''}</button>`; }).join('')}${k === t ? '<div class="line" id="line"></div>' : ''}</div>`).join('');
    const goals = goalsIn(start);
    const panel = `<aside class="goals ${goalsOpen ? 'open' : ''}" aria-label="Weekly goals"><div class="head"><h2>Weekly goals</h2><button data-act="goals" aria-expanded="${goalsOpen}">${goalsOpen ? 'Hide' : goals.length ? `${goals.filter(g => g.done).length} of ${goals.length} done` : 'Show'}</button></div><div class="body">${goals.map(g => `<div class="goal ${g.done ? 'done' : ''}"><label class="box"><input type="checkbox" data-gdone="${g.id}" id="g-${g.id}" ${g.done ? 'checked' : ''} aria-label="Done: ${esc(g.text)}"></label><button data-goal="${g.id}">${esc(g.text)}</button></div>`).join('') || '<p>Pick up to three things that matter this week.</p>'}${goals.length < 3 ? '<button data-act="goal">Add goal</button>' : ''}</div></aside>`;
    return `${panel}<div class="wk" id="wk" tabindex="0" aria-label="Week by hour"><div class="wkin"><div class="wh corner"><button data-act="goals" aria-expanded="${goalsOpen}">Goals${goals.length ? `<small>${goals.filter(g => g.done).length}/${goals.length}</small>` : ''}</button></div>${heads}<div class="hours">${[...Array(23)].map((_, i) => `<span style="top:${(i + 1) * 52}px">${time(clock((i + 1) * 60))}</span>`).join('')}</div>${cols}</div></div>`;
  },
  todo() {
    const t = today(), all = [...S.tasks].sort(rank), open = all.filter(x => !x.done), done = all.filter(x => x.done);
    const groups = [['Overdue', open.filter(x => x.due && x.due < t)], ['Today', open.filter(x => x.due === t)], ['Coming up', open.filter(x => x.due > t)], ['Any time', open.filter(x => !x.due)], ['Done', done]].filter(g => g[1].length);
    return `<form autocomplete="off" class="quick" id="quick"><input id="qkTitle" maxlength="200" placeholder="Add a to-do" aria-label="New to-do" autocomplete="off"><button class="main">Add</button><button type="button" data-act="focus">Focus timer</button></form>
      ${groups.map(([n, x]) => `<section><div class="head"><h2>${n}</h2>${n === 'Done' ? '<button data-act="sweep">Clear done</button>' : ''}</div><div class="rows">${x.map(y => taskRow(y)).join('')}</div></section>`).join('') || '<p class="none">Your list is clear. Type above to add something.</p>'}`;
  },
  library() {
    const on = k => S.books.filter(b => b.shelf === k), done = on('done').sort((a, b) => b.end.localeCompare(a.end));
    const part = (name, inner) => `<section><div class="head"><h2>${name}</h2></div>${inner}</section>`;
    const shelf = list => `<div class="shelf">${list.map(b => `<button class="book" data-book="${b.id}">${cover(b)}${b.shelf === 'done' ? `${rating(b.stars)}${b.note ? `<span class="said">${esc(b.note)}</span>` : ''}` : ''}</button>`).join('')}</div>`;
    return part('Currently reading', on('now').length ? `<div class="reading">${on('now').map(b => `<div class="now"><button class="book" data-book="${b.id}" aria-label="Edit ${esc(b.title)}">${cover(b)}</button><div><h3>${esc(b.title)}</h3><p>${esc(b.author)}</p>
        ${b.pages ? `<div class="bar" role="img" aria-label="${Math.round(b.page / b.pages * 100)}% read"><i style="width:${Math.min(100, b.page / b.pages * 100)}%"></i></div>` : ''}
        <label>Page <input type="number" autocomplete="off" inputmode="numeric" min="0" id="pg-${b.id}" data-page="${b.id}" value="${b.page || ''}" placeholder="0">${b.pages ? ` of ${b.pages}` : ''}</label><button data-finish="${b.id}">Finished</button></div></div>`).join('')}</div>` : '<p class="none">Nothing on the go. Press + to add a book.</p>')
      + (on('want').length ? part('Want to read', shelf(on('want'))) : '') + (done.length ? part('Finished', shelf(done)) : '');
  },
  notes() {
    const n = S.notes.find(x => x.id === noteId);
    if (!S.tabs.some(t => t.id === noteTab)) noteTab = '';
    return `<div class="notes ${n ? 'open' : ''}">${side(S.tabs.map(t => [t.id, t.name, S.notes.filter(x => x.tab === t.id).length]), noteTab, '<button data-act="tab">Add tab</button>', noteTab ? '<button data-act="tabedit">Edit tab</button>' : '')}<div class="list"><div class="rows" id="ntRows">${noteRows()}</div></div>
      <div class="edit">${n ? `<div class="acts"><button class="icon back" data-act="back" aria-label="All notes">${svg(icons.prev)}</button>${S.tabs.length ? `<select id="ntTab" autocomplete="off" aria-label="Tab"><option value="">No tab</option>${S.tabs.map(t => `<option value="${t.id}" ${t.id === n.tab ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select>` : ''}<span></span><button data-act="pin" aria-pressed="${n.pin}">${n.pin ? 'Unpin' : 'Pin'}</button><button class="danger" data-act="notedel">Delete</button></div><input id="ntTitle" maxlength="120" placeholder="Title" aria-label="Note title" value="${esc(n.title)}" autocomplete="off"><textarea id="ntBody" autocomplete="off" maxlength="60000" placeholder="Write anything" aria-label="Note"></textarea>` : '<p class="none">Pick a note, or press + to start one.</p>'}</div></div>`;
  },
};
// Note tabs in a list beside the notes. On a phone it's one button that opens the list.
const side = (items, on, add, extra) => `<div class="side ${sideOpen ? 'open' : ''}"><button class="pickone" data-act="side" aria-expanded="${sideOpen}">${esc(items.find(i => i[0] === on)?.[1] || 'All notes')}${svg(icons.down)}</button>
  <div class="opts">${[['', 'All notes', ''], ...items].map(([v, name, n]) => `<button data-tab="${esc(v)}" aria-pressed="${v === on}"><span>${esc(name)}</span><small>${n || ''}</small></button>`).join('')}${add}</div>${extra}</div>`;
// Covers are drawn from the title, in colors from the current scheme.
const tint = t => [...t].reduce((n, c) => (n * 31 + c.codePointAt(0)) % 9973, 7) % 5;
const cover = b => Covers.src(b.cover) ? `<span class="cover pic"><img src="${esc(Covers.src(b.cover))}" data-cover="${esc(b.cover)}" alt="${esc(b.title)}${b.author ? ' by ' + esc(b.author) : ''}"></span>` : `<span class="cover c${tint(b.title)}"><b>${esc(b.title)}</b><small>${esc(b.author)}</small></span>`;
const rating = n => n ? `<span class="rating" role="img" aria-label="${n} of 5 stars">${svg(icons.star).repeat(n)}</span>` : '';
const goalsIn = start => S.goals.filter(g => g.week >= start && g.week <= plus(start, 6));
const noteRows = () => S.notes.filter(n => !noteTab || n.tab === noteTab).sort((a, b) => b.pin - a.pin || b.at - a.at).map(n => `<div class="row"><button class="t" data-note="${n.id}" ${n.id === noteId ? 'aria-current="true"' : ''}>${esc(n.title || 'Untitled')}<small>${n.pin ? 'Pinned. ' : ''}${esc(n.body.slice(0, 80)) || 'Empty'}</small></button></div>`).join('') || '<p class="none">No notes yet. Press + to start one.</p>';

// Puts overlapping events side by side.
function lanes(list) {
  let group = [], ends = [], until = 0;
  const close = () => { group.forEach(x => { x.of = ends.length; }); group = []; ends = []; };
  for (const x of list) {
    const a = mins(x.e.start), b = Math.max(mins(x.e.end), a + 28); if (a >= until) { close(); until = 0; }
    let i = ends.findIndex(v => v <= a); if (i < 0) i = ends.length;
    ends[i] = b; x.lane = i; group.push(x); until = Math.max(until, b);
  }
  close(); return list;
}

const typing = ['ntTitle', 'ntBody'];
const names = { today: 'Today', week: 'Week', todo: 'To-do', notes: 'Notes', library: 'Library' };
function draw() {
  const box = $('view'), wk = $('wk'), pos = wk && [wk.scrollTop, wk.scrollLeft], top = box.scrollTop, same = box.dataset.v === view;
  const start = weekOf(cur), end = plus(start, 6);
  $('page').dataset.v = view;
  $('title').innerHTML = view === 'week' ? `<span class="slim">${say(cur, { month: 'long' })}${svg(icons.down)}</span><span class="wide">${say(start, { month: 'short', day: 'numeric' })} to ${say(end, start.slice(0, 7) === end.slice(0, 7) ? { day: 'numeric' } : { month: 'short', day: 'numeric' })}</span>` : names[view];
  $('nav').innerHTML = Object.keys(names).map(v => `<button data-view="${v}" ${v === view ? 'aria-current="page"' : ''}>${svg(icons[v])}${names[v]}</button>`).join('');
  $('add').setAttribute('aria-label', { todo: 'Add to-do', notes: 'Add note', library: 'Add book' }[view] || 'Add event');
  $('step').hidden = view !== 'week'; $('jump').value = cur;
  $('sample').hidden = !Store.kinds.some(k => S[k].some(x => x.id.startsWith('ex-')));
  box.className = view === 'week' ? 'weekview' : ''; box.innerHTML = views[view](); box.dataset.v = view; box.scrollTop = same ? top : 0;
  if (view === 'notes' && $('ntBody')) $('ntBody').value = S.notes.find(n => n.id === noteId).body;
  if (view === 'week') {
    const w = $('wk');
    if (pos && weekSeen === start) [w.scrollTop, w.scrollLeft] = pos;
    else { const hour = today() >= start && today() <= end ? Math.max(0, new Date().getHours() - 2) : 7; w.scrollTop = Math.min(hour, 7) * 52 + (hour > 10 ? (hour - 7) * 52 : 0); w.scrollLeft = w.querySelector(`[data-col="${cur}"]`).offsetLeft - w.offsetLeft - 58; }
    weekSeen = start; tickLine();
  }
}
function tickLine() { const l = $('line'), n = new Date(); if (l) l.style.top = (n.getHours() * 60 + n.getMinutes()) * 52 / 60 + 'px'; }
function go(v) { view = v; sideOpen = false; weekSeen = ''; if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v); draw(); }

// ---- event form ----
let editing = null, occ = '';
function form() { const all = $('evAll').checked; $('evTimes').hidden = all; $('evLastBox').hidden = !all; $('evUntilBox').hidden = !$('evRepeat').value; }
function openEvent(e, on, at) {
  editing = e || null; occ = on || '';
  const n = new Date(), a = at ?? Math.min(22, n.getHours() + 1) * 60;
  const v = e || { title: '', date: on, last: '', start: clock(a), end: clock(Math.min(a + 60, 1440)), repeat: '', until: '', color: 1, note: '', count: false };
  $('evHead').textContent = e ? 'Edit event' : 'New event'; $('evTitle').value = v.title; $('evDate').value = v.date; $('evLast').value = v.last || v.date;
  $('evAll').checked = !v.start; $('evStart').value = v.start || '09:00'; $('evEnd').value = (v.end || '10:00').replace('24:', '00:');
  $('evRepeat').value = v.repeat; $('evUntil').value = v.until; $('evNote').value = v.note; $('evCount').checked = v.count; $('evErr').textContent = '';
  document.querySelector(`[name=color][value="${v.color}"]`).checked = true;
  $('evDel').hidden = !e; $('evDel').textContent = v.repeat ? 'Delete all' : 'Delete'; $('evSkip').hidden = !(e && v.repeat);
  form(); $('evDlg').showModal(); if (!e) $('evTitle').focus();
}
$('evColors').insertAdjacentHTML('beforeend', [[2, 'Light pink'], [0, 'Tulip pink'], [5, 'Hot pink'], [6, 'Berry'], [7, 'Peach'], [8, 'Orange'], [9, 'Terracotta'], [10, 'Butter'], [11, 'Marigold'], [1, 'Lime'], [3, 'Leaf green'], [4, 'Olive'],
  [12, 'Mint'], [13, 'Forest'], [14, 'Sky'], [15, 'Blue'], [16, 'Lavender'], [17, 'Purple']].map(([i, n]) => `<label><input type="radio" name="color" value="${i}" aria-label="${n}"><span class="k${i}"></span></label>`).join(''));
$('evAll').onchange = $('evRepeat').onchange = form;
$('evStart').onchange = () => { const a = $('evStart').value, b = $('evEnd').value; if (a && b && b !== '00:00' && b <= a) $('evEnd').value = clock(Math.min(mins(a) + 60, 1440)).replace('24:', '00:'); };
$('evForm').onsubmit = ev => {
  ev.preventDefault();
  const all = $('evAll').checked, d = $('evDate').value, last = all ? $('evLast').value : '', start = all ? '' : $('evStart').value, rep = $('evRepeat').value;
  const end = all ? '' : $('evEnd').value === '00:00' ? '24:00' : $('evEnd').value, title = $('evTitle').value.trim(), until = rep ? $('evUntil').value : '';
  const err = !title ? 'Give the event a title.' : !d ? 'Choose a date.' : !all && (!start || !end) ? 'Choose a start and end time.' : !all && end <= start ? 'The end time needs to be after the start time.'
    : last && last < d ? 'The last day needs to be on or after the first.' : until && until < d ? 'The repeat needs to end after the event starts.' : '';
  if (err) { $('evErr').textContent = err; return; }
  const e = { id: editing && !editing.id.startsWith('ex-') ? editing.id : id(), title, date: d, last: last > d ? last : '', start, end, repeat: rep, until, skip: editing ? editing.skip : [], color: +document.querySelector('[name=color]:checked').value, note: $('evNote').value, count: $('evCount').checked };
  S.events = put(S.events, editing, e);
  if (!editing) cur = d;
  $('evDlg').close(); commit();
};
$('evDel').onclick = () => { $('evDlg').close(); remove('Event deleted.', () => { S.events = S.events.filter(e => e.id !== editing.id); }); };
$('evSkip').onclick = () => { $('evDlg').close(); remove('That one was deleted.', () => { S.events.find(e => e.id === editing.id)?.skip.push(occ); }); };

// ---- to-do form ----
let task = null;
function openTask(t, due = '') {
  task = t; $('tkHead').textContent = t ? 'Edit to-do' : 'New to-do'; $('tkTitle').value = t ? t.title : ''; $('tkDue').value = t ? t.due : due;
  $('tkStar').checked = !!t?.star; $('tkDel').hidden = $('tkFocus').hidden = !t; $('tkDlg').showModal(); if (!t) $('tkTitle').focus();
}
$('tkForm').onsubmit = ev => {
  ev.preventDefault(); const title = $('tkTitle').value.trim(); if (!title) return $('tkTitle').focus();
  const t = { id: task && !task.id.startsWith('ex-') ? task.id : id(), title, due: $('tkDue').value, list: task?.list || 'Personal', star: $('tkStar').checked, done: !!task?.done };
  S.tasks = put(S.tasks, task, t); $('tkDlg').close(); commit();
};
$('tkDel').onclick = () => { $('tkDlg').close(); remove('To-do deleted.', () => { S.tasks = S.tasks.filter(t => t.id !== task.id); }); };

// ---- weekly goals and note tabs ----
let goal = null, tab = null;
function openGoal(g) { goal = g; $('glHead').textContent = g ? 'Edit goal' : 'New goal'; $('glText').value = g ? g.text : ''; $('glDel').hidden = !g; $('glDlg').showModal(); if (!g) $('glText').focus(); }
$('glForm').onsubmit = ev => {
  ev.preventDefault(); const text = $('glText').value.trim(); if (!text) return $('glText').focus();
  const g = { id: goal && !goal.id.startsWith('ex-') ? goal.id : id(), week: goal ? goal.week : weekOf(cur), text, done: !!goal?.done };
  S.goals = put(S.goals, goal, g); $('glDlg').close(); commit();
};
$('glDel').onclick = () => { $('glDlg').close(); remove('Goal deleted.', () => { S.goals = S.goals.filter(g => g.id !== goal.id); }); };
function openTab(t) { tab = t; $('tbHead').textContent = t ? 'Edit tab' : 'New tab'; $('tbName').value = t ? t.name : ''; $('tbDel').hidden = !t; $('tbDlg').showModal(); if (!t) $('tbName').focus(); }
$('tbForm').onsubmit = ev => {
  ev.preventDefault(); const name = $('tbName').value.trim(); if (!name) return $('tbName').focus();
  const t = { id: tab && !tab.id.startsWith('ex-') ? tab.id : id(), name };
  S.tabs = put(S.tabs, tab, t);
  if (tab) { S.notes.forEach(n => { if (n.tab === tab.id) n.tab = t.id; }); }
  noteTab = t.id; sideOpen = false; $('tbDlg').close(); commit();
};
$('tbDel').onclick = () => { $('tbDlg').close(); remove('Tab deleted. Its notes are still under All notes.', () => { S.tabs = S.tabs.filter(t => t.id !== tab.id); S.notes.forEach(n => { if (n.tab === tab.id) n.tab = ''; }); }); };

// ---- books ----
let book = null, shelf = 'want', stars = 0, art = '', saving = false; // art: a saved photo's id, a new photo's data, or ''
function bookForm() {
  for (const b of $('bkShelf').children) b.setAttribute('aria-pressed', b.dataset.shelf === shelf);
  for (const b of $('bkStars').children) { b.classList.toggle('on', +b.dataset.star <= stars); b.setAttribute('aria-pressed', +b.dataset.star === stars); }
  const pic = Covers.ok(art) ? art : Covers.src(art);
  $('bkPic').innerHTML = pic ? `<span class="cover pic"><img src="${esc(pic)}" alt="Cover photo"></span>` : cover({ title: $('bkTitle').value.trim() || 'Title', author: $('bkAuthor').value.trim() });
  $('bkAdd').textContent = art ? 'Change photo' : 'Add photo'; $('bkOff').hidden = !art;
  $('bkNow').hidden = shelf !== 'now'; $('bkDone').hidden = shelf !== 'done';
}
function openBook(b) {
  book = b || null; shelf = b ? b.shelf : 'now'; stars = b ? b.stars : 0; art = b?.cover || ''; $('bkErr').textContent = '';
  $('bkHead').textContent = b ? 'Edit book' : 'New book'; $('bkTitle').value = b ? b.title : ''; $('bkAuthor').value = b ? b.author : '';
  $('bkPage').value = b?.page || ''; $('bkPages').value = b?.pages || ''; $('bkNote').value = b ? b.note : ''; $('bkDel').hidden = !b;
  bookForm(); $('bkDlg').showModal(); if (!b) $('bkTitle').focus();
}
$('bkStars').innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" data-star="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">${svg(icons.star)}</button>`).join('');
$('bkShelf').onclick = ev => { const b = ev.target.closest('button'); if (b) { shelf = b.dataset.shelf; bookForm(); } };
$('bkStars').onclick = ev => { const b = ev.target.closest('button'); if (b) { stars = +b.dataset.star === stars ? 0 : +b.dataset.star; bookForm(); } };
const whole = v => Math.min(99999, Math.max(0, Math.round(+v) || 0));
async function takePhoto(file) {
  if (!file) return; const now = book; $('bkErr').textContent = '';
  try { const data = await Covers.shrink(file); if ($('bkDlg').open && now === book) { art = data; bookForm(); } }
  catch { $('bkErr').textContent = "That picture couldn't be opened. Try a JPEG or PNG."; }
}
$('bkAdd').onclick = () => $('bkFile').click();
$('bkFile').onchange = () => { takePhoto($('bkFile').files[0]); $('bkFile').value = ''; };
$('bkOff').onclick = () => { art = ''; bookForm(); };
$('bkTitle').oninput = $('bkAuthor').oninput = () => { if (!art) bookForm(); };
const photoIn = d => [...d?.files || []].find(f => f.type.startsWith('image/'));
document.addEventListener('paste', ev => {
  const file = photoIn(ev.clipboardData); if (!$('bkDlg').open || !file || (ev.target.matches('input,textarea') && ev.clipboardData.getData('text/plain'))) return;
  ev.preventDefault(); takePhoto(file);
});
// Without this, a picture dropped beside the right spot would replace the whole page.
const dragged = ev => { const t = ev.dataTransfer?.types || []; return t.includes('Files') || ($('bkDlg').open && t.includes('text/uri-list')); };
document.addEventListener('dragover', ev => { if (dragged(ev)) ev.preventDefault(); });
document.addEventListener('drop', ev => {
  if (!dragged(ev)) return; ev.preventDefault(); if (!$('bkDlg').open) return;
  const file = photoIn(ev.dataTransfer); if (file) takePhoto(file); else $('bkErr').textContent = "That couldn't be added. Save the picture to your device first, then add it.";
});
// A photo that can't be loaded goes back to the drawn cover.
document.addEventListener('error', ev => { const c = ev.target.dataset?.cover; if (c && !Covers.bad.has(c)) { Covers.bad.add(c); Covers.changed(); } }, true);
Covers.changed = () => { if (view === 'library' && !document.activeElement?.matches('#view input')) draw(); };
$('bkForm').onsubmit = async ev => {
  ev.preventDefault(); const title = $('bkTitle').value.trim(); if (!title) return $('bkTitle').focus(); if (saving) return;
  const now = book; let photo = art;
  if (Covers.ok(art)) {
    saving = true;
    try { photo = await Covers.add(art); } catch { $('bkErr').textContent = "The photo couldn't be saved. Try again, or remove it to save the book without it."; return; } finally { saving = false; }
    if (!$('bkDlg').open || now !== book) return; // cancelled while saving
  }
  const pages = whole($('bkPages').value), page = whole($('bkPage').value);
  const b = { id: book && !book.id.startsWith('ex-') ? book.id : id(), title, author: $('bkAuthor').value.trim(), shelf, page: pages ? Math.min(page, pages) : page, pages, stars, note: $('bkNote').value.trim(), end: shelf === 'done' ? book?.end || today() : '', ...((photo || book?.cover !== undefined) && { cover: photo }) };
  S.books = put(S.books, book, b); $('bkDlg').close(); commit();
};
$('bkDel').onclick = () => { $('bkDlg').close(); remove('Book deleted.', () => { S.books = S.books.filter(b => b.id !== book.id); }); };
function finish(i) { const b = S.books.find(x => x.id === i); b.shelf = 'done'; b.end = today(); if (b.pages) b.page = b.pages; commit(); openBook(b); }

// ---- focus timer ----
// Kept as an end time, so it stays right when the phone sleeps or the page reloads.
let focus = null, sound = null;
try { focus = JSON.parse(localStorage.getItem('planner-focus')); } catch { /* no timer */ }
const keepFocus = () => { try { focus ? localStorage.setItem('planner-focus', JSON.stringify(focus)) : localStorage.removeItem('planner-focus'); } catch { /* timer still runs */ } showFocus(); };
function openFocus(t) {
  $('fcDlg').dataset.task = t ? t.title : ''; $('fcTask').textContent = t ? t.title : 'Pick how long you want to focus.'; $('fcMin').value = 25;
  $('fcSets').innerHTML = [15, 25, 45, 60].map(m => `<button type="button" data-min="${m}">${m} min</button>`).join(''); $('fcDlg').showModal();
}
$('fcForm').onsubmit = ev => {
  ev.preventDefault(); const m = Math.round(+$('fcMin').value); if (!(m >= 1 && m <= 180)) return $('fcMin').focus();
  try { sound ||= new AudioContext(); sound.resume(); } catch { /* silent timer */ }
  focus = { name: $('fcDlg').dataset.task || 'Focus', end: Date.now() + m * 6e4, left: 0, over: false }; $('fcDlg').close(); keepFocus();
};
function chime() {
  if (sound?.state !== 'running') return;
  [660, 880, 990].forEach((hz, i) => { const o = sound.createOscillator(), g = sound.createGain(), at = sound.currentTime + i * 0.35; o.frequency.value = hz; g.gain.setValueAtTime(0.2, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.6); o.connect(g).connect(sound.destination); o.start(at); o.stop(at + 0.6); });
}
function showFocus() {
  $('focus').hidden = !focus; if (!focus) return;
  const s = Math.max(0, Math.ceil((focus.left || focus.end - Date.now()) / 1000));
  if (!s && !focus.over) { focus.over = true; keepFocus(); chime(); return; }
  $('fcLeft').textContent = s ? `${Math.floor(s / 60)}:${p2(s % 60)}` : "Time's up"; $('fcName').textContent = focus.name;
  $('fcHold').hidden = !s; $('fcHold').textContent = focus.left ? 'Resume' : 'Pause'; $('fcStop').textContent = s ? 'Stop' : 'Close';
}
$('fcHold').onclick = () => { if (focus.left) { focus.end = Date.now() + focus.left; focus.left = 0; } else focus.left = Math.max(1, focus.end - Date.now()); keepFocus(); };
$('fcStop').onclick = () => { focus = null; keepFocus(); };
$('tkFocus').onclick = () => { $('tkDlg').close(); openFocus(task); };
setInterval(showFocus, 500); showFocus();

// ---- taps in the page ----
const acts = {
  event: () => openEvent(null, view === 'today' ? today() : cur), task: () => openTask(null, view === 'today' ? today() : cur),
  side: () => { sideOpen = !sideOpen; draw(); }, goals: () => { goalsOpen = !goalsOpen; draw(); }, goal: () => openGoal(null), tab: () => openTab(null), tabedit: () => openTab(S.tabs.find(t => t.id === noteTab)), focus: () => openFocus(null),
  sweep: () => remove('Done items cleared.', () => { S.tasks = S.tasks.filter(t => !t.done); }),
  note: () => { const n = { id: id(), title: '', body: '', pin: false, tab: noteTab, at: Date.now() }; S.notes.push(n); noteId = n.id; commit(); $('ntTitle').focus(); },
  back: () => { noteId = ''; draw(); }, pin: () => { const n = S.notes.find(x => x.id === noteId); n.pin = !n.pin; commit(); },
  notedel: () => { const gone = noteId; noteId = ''; remove('Note deleted.', () => { S.notes = S.notes.filter(n => n.id !== gone); }); },
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('button,.col'); if (!b) return; const d = b.dataset;
  if ('close' in d) b.closest('dialog').close();
  else if (d.view) go(d.view);
  else if (d.look) { look(d.look); try { localStorage.setItem('planner-look', d.look); } catch { /* lasts until the page closes */ } }
  else if (d.act) acts[d.act]();
  else if (d.ev) { $('fdDlg').close(); openEvent(S.events.find(e => e.id === d.ev), d.on); }
  else if (d.task) { $('fdDlg').close(); openTask(S.tasks.find(t => t.id === d.task)); }
  else if (d.note) { $('fdDlg').close(); noteId = d.note; if (view !== 'notes') noteTab = ''; go('notes'); }
  else if (d.book) { $('fdDlg').close(); openBook(S.books.find(x => x.id === d.book)); }
  else if (d.finish) finish(d.finish);
  else if (d.goal) openGoal(S.goals.find(g => g.id === d.goal));
  else if (d.min) $('fcMin').value = d.min;
  else if ('tab' in d) { noteTab = d.tab; noteId = ''; sideOpen = false; draw(); }
  else if (d.col) { cur = d.col; const y = ev.clientY - b.getBoundingClientRect().top; openEvent(null, d.col, Math.min(1410, Math.floor(y / 26) * 30)); }
});
$('view').addEventListener('change', ev => { const i = ev.target.dataset.done, g = ev.target.dataset.gdone;
  if (g) { S.goals.find(x => x.id === g).done = ev.target.checked; commit(); $('g-' + g)?.focus({ preventScroll: true }); }
  if (ev.target.dataset.page) { const b = S.books.find(x => x.id === ev.target.dataset.page), n = whole(ev.target.value); b.page = b.pages ? Math.min(n, b.pages) : n; commit(); }
  if (ev.target.id === 'ntTab') { S.notes.find(n => n.id === noteId).tab = ev.target.value; if (noteTab) noteTab = ev.target.value; commit(); }
  if (i) { S.tasks.find(t => t.id === i).done = ev.target.checked; commit(); $('d-' + i)?.focus({ preventScroll: true }); } });
$('view').addEventListener('submit', ev => {
  ev.preventDefault(); const title = $('qkTitle').value.trim(); if (!title) return $('qkTitle').focus();
  S.tasks.push({ id: id(), title, due: '', list: 'Personal', star: false, done: false }); commit(); $('qkTitle').focus();
});
$('view').addEventListener('input', ev => {
  if (!typing.includes(ev.target.id)) return; const n = S.notes.find(x => x.id === noteId);
  if (!n) { noteId = ''; draw(); return; }
  if (n.id.startsWith('ex-')) n.id = noteId = id();
  n.title = $('ntTitle').value; n.body = $('ntBody').value; n.at = Date.now(); store(); $('ntRows').innerHTML = noteRows();
});

// ---- header, search, settings ----
for (const k of ['prev', 'next', 'find', 'gear', 'add']) $(k).innerHTML = svg(icons[k]);
const step = n => { cur = plus(cur, 7 * n); draw(); };
$('jump').onclick = () => { try { $('jump').showPicker(); } catch { /* the browser opens it by itself */ } };
$('jump').onchange = () => { if ($('jump').value) { cur = $('jump').value; weekSeen = ''; draw(); } };
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1); $('now').onclick = () => { cur = today(); weekSeen = ''; draw(); };
$('add').onclick = () => view === 'todo' ? openTask(null) : view === 'notes' ? acts.note() : view === 'library' ? openBook(null) : acts.event();
$('clear').onclick = () => remove('Examples cleared.', () => { for (const k of Store.kinds) S[k] = S[k].filter(x => !x.id.startsWith('ex-')); if (noteId.startsWith('ex-')) noteId = ''; });
$('find').onclick = () => { $('fdText').value = ''; search(); $('fdDlg').showModal(); $('fdText').focus(); };
function search() {
  const q = $('fdText').value.trim().toLowerCase(), hit = (...s) => s.join('\n').toLowerCase().includes(q);
  const out = !q ? [] : [...S.events.filter(e => hit(e.title, e.note)).map(e => `<div class="row"><button class="t" data-ev="${e.id}" data-on="${e.date}">${esc(e.title)}<small>Event, ${short(e.date)}${e.start ? ', ' + time(e.start) : ''}</small></button></div>`),
    ...S.tasks.filter(t => hit(t.title)).map(t => taskRow(t).replace(/<label.*?<\/label>/, '')), ...S.notes.filter(n => hit(n.title, n.body)).map(n => `<div class="row"><button class="t" data-note="${n.id}">${esc(n.title || 'Untitled')}<small>Note</small></button></div>`),
    ...S.books.filter(b => hit(b.title, b.author, b.note)).map(b => `<div class="row"><button class="t" data-book="${b.id}">${esc(b.title)}<small>Book${b.author ? ', ' + esc(b.author) : ''}</small></button></div>`)];
  $('fdOut').innerHTML = out.join('') || (q ? '<p class="none">Nothing found.</p>' : '');
}
$('fdText').oninput = search;
// Tapping outside a pop-up cancels it. The press has to start outside too, so dragging over text doesn't close anything.
for (const d of document.querySelectorAll('dialog')) {
  const outside = e => { const r = d.getBoundingClientRect(); return e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom); };
  let began = false;
  d.addEventListener('pointerdown', e => { began = outside(e); });
  d.addEventListener('click', e => { if (began && outside(e)) d.close(); began = false; });
}
// Color schemes, in groups: name, label, menu color, swatches. The choice is kept on this device, apart from the planner itself.
const looks = [
  'From your books and drama',
  ['redcloak', 'Alchemised Red Cloak', '#2d292c', '#2d292c #c41c14 #9b898a #e3cbc9'],
  ['moonrise', 'Alchemised Moonrise', '#eebfae', '#eebfae #3e3133 #a63a34 #dcc8cb'],
  ['blueeye', 'Shatter Me Blue Eye', '#bfdff2', '#bfdff2 #1b6fb0 #14202e #eaf4fa'],
  ['greeneyes', 'Shatter Me Green Eyes', '#d3dbe0', '#d3dbe0 #0e7a5a #bfe6d6 #1d2b2a'],
  ['goldrose', 'Woven Kingdom Gold and Roses', '#cda45c', '#cda45c #c23a58 #f6cbd1 #fbf1ec'],
  ['saffron', 'Woven Kingdom Saffron', '#f5c9c4', '#d9701f #f5c9c4 #7a2036 #f8d3b4'],
  ['rustcape', '100 Days Rust Cape', '#e3d8cc', '#e3d8cc #bb4a1e #2c2a2f #f1c9b3'],
  ['darksuit', '100 Days Dark Suit', '#47454b', '#47454b #c95a2b #dcd6d2 #f1e8de'],
  'Aqua Splash',
  ['coast', 'Aqua Splash Coastal', '#85ced1', '#85ced1 #2a6f77 #f4efe6 #e8c9a0 #1e3a40'],
  ['combo', 'Aqua Splash Combo', '#f3e5ab', '#85ced1 #f3e5ab #0b6e6b'],
  ['oxide', 'Aqua and Red Oxide', '#85ced1', '#85ced1 #5c1e1e #a8957c #ece6da'],
  ['coraltide', 'Aqua Splash Coral Tide', '#e99487', '#e99487 #85ced1 #f0e2ce'],
  'Pink and red',
  ['tulip', 'Pink and green', '#edf5d3', '#cfe08a #edf5d3 #e1666a'],
  ['soda', 'Soda', '#fadada', '#17a1cf #81bac2 #fadada #e2837d #dd4350'],
  ['pear', 'Mulberry and Pear', '#fed6dc', '#35141d #662643 #fed6dc #c8c25f #edecbb'],
  ['cola', 'Cherry Cola', '#7a1022', '#7a1022 #c8324a #f6c9cf #3a1a1c'],
  ['disco', 'Disco Rose', '#e0559a', '#e0559a #8c7bd8 #ffd0e4 #c9d3e6'],
  ['matcha', 'Matcha Strawberry', '#7e9b4e', '#7e9b4e #e86a82 #f9cbd3 #dde6c3'],
  ['raspberry', 'Raspberry Sorbet', '#ff9fb8', '#d42e6b #ff9fb8 #ffe0e6 #7c1d45'],
  ['bellini', 'Peach Bellini', '#fbc1b0', '#f58c6c #e25d75 #fbc1b0 #8e3b46'],
  'Orange and yellow',
  ['cafe', 'Paprika Cafe', '#e5a657', '#b53324 #e5a657 #dfbc94 #f5e2ce'],
  ['lemon', 'Limoncello', '#b3d9e0', '#edd5c0 #b3d9e0 #92ada4 #f2d6a1 #f1a805'],
  ['aperitivo', 'Aperitivo', '#f59bb0', '#f0592a #f59bb0 #ffd9a8 #8e1f3b'],
  ['desert', 'Desert Sunset', '#f2b79a', '#c75b39 #7b3f61 #f2b79a #f6d9a8'],
  'Green',
  ['gelato', 'Pistachio Gelato', '#a9be7b', '#a9be7b #5e7345 #f3c6c9 #e9efd8'],
  ['plumpi', 'Pistachio and Plum', '#dce6c8', '#dce6c8 #6f5a7e'],
  'Blue and purple',
  ['blue', 'The Blue Edit', '#0b1f3b', '#0b1f3b #f4f1ea #bfd3e6'],
  ['hydrangea', 'Blue Hydrangea', '#6c8fd0', '#6c8fd0 #2f4478 #c9d8f3 #c7b8e6'],
  ['midnight', 'Midnight Orchid', '#3a2a6b', '#3a2a6b #c04fa0 #e3c4ec #8fa8e8'],
  ['candy', 'Cotton Candy', '#7fb8ee', '#7fb8ee #f58fb5 #dcebfb #3d5e9a'],
  ['denim', 'Denim and Cherry', '#3f66a8', '#3f66a8 #d4303f #c9daf2 #22365e'],
  ['eastbay', 'East Bay', '#474c80', '#474c80 #f8f7e2'],
  ['wisteria', 'Wisteria Lace', '#90a2c9', '#90a2c9 #f6f0e4'],
  ['kashmir', 'Kashmir Garden', '#596498', '#596498 #d2e8ae #739cbd #b3dcd6 #447d51'],
  'Brown and black',
  ['espresso', 'Espresso Martini', '#b9c7da', '#3b241b #8a5a3c #dcc6ba #b9c7da'],
  ['noir', 'Parisian Noir', '#1d1b20', '#1d1b20 #b89b72 #e8dfd3 #b5455a'],
  ['mocha', 'Mocha Rose', '#7b4a3c', '#7b4a3c #d98a94 #f3d9d3 #4a2a24'],
  ['babyblue', 'Baby Blue Espresso', '#b1d4d0', '#b1d4d0 #52352d'],
  ['caramel', 'Caramel Papaya', '#bf7e46', '#bf7e46 #fdecd8 #98c5e2'],
];
const bars = c => `<span>${c.split(' ').map(x => `<i style="background:${x}"></i>`).join('')}</span>`;
$('looks').innerHTML = looks.map(l => typeof l === 'string' ? `<h4>${l}</h4>` : `<button type="button" data-look="${l[0]}">${bars(l[3])}${l[1]}</button>`).join('');
function look(k) {
  const on = looks.find(l => l[0] === k) || looks.find(l => l[0] === 'tulip');
  document.documentElement.dataset.look = on[0]; document.querySelector('meta[name=theme-color]').content = on[2];
  $('lookNow').innerHTML = bars(on[3]) + on[1];
  for (const b of $('looks').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.look === on[0]);
}
look(document.documentElement.dataset.look);
$('gear').onclick = () => { Covers.read(S.books.map(b => b.cover).filter(Boolean)); $('stWeek').value = S.weekStart; $('stText').value = ''; $('stMsg').textContent = ''; $('stDlg').showModal(); };
$('stWeek').onchange = () => { S.weekStart = +$('stWeek').value; weekSeen = ''; commit(); };
// Cover photos go in the backup too, unless they would make it too long to copy and paste.
function backup() {
  const ids = [...new Set(S.books.map(b => b.cover).filter(Boolean))], covers = {}; let size = 0;
  for (const c of ids) { const d = Covers.data.get(c); if (d && size + d.length < 3e6) { covers[c] = d; size += d.length; } }
  const left = ids.length - Object.keys(covers).length;
  return { text: JSON.stringify(ids.length ? { ...S, covers } : S), left: left ? ` ${left} cover photo${left > 1 ? 's' : ''} couldn't be included, so keep ${left > 1 ? 'those pictures' : 'that picture'} too.` : '' };
}
// Saves the photos that came with a backup.
async function takeCovers(d, covers) {
  let bad = 0; const ids = new Map();
  for (const b of d.books) {
    const data = Object.hasOwn(covers || {}, b.cover) ? covers[b.cover] : ''; if (!Covers.ok(data) || Covers.data.has(b.cover) || S.books.some(x => x.id === b.id && x.cover)) continue;
    try { if (!ids.has(b.cover)) ids.set(b.cover, await Covers.add(data, b.cover)); b.cover = ids.get(b.cover); } catch { bad++; delete b.cover; }
  }
  return bad ? ` ${bad} cover photo${bad > 1 ? 's' : ''} couldn't be saved.` : '';
}
$('stCopy').onclick = async () => {
  const { text, left } = backup();
  try { await navigator.clipboard.writeText(text); $('stMsg').textContent = 'Backup copied. Paste it somewhere safe.' + left; }
  catch { $('stText').value = text; $('stText').select(); $('stMsg').textContent = 'Copy the text above and keep it somewhere safe.' + left; }
};
// Adds what is missing and leaves everything already here alone.
function addPlans(d) {
  let n = 0;
  for (const k of Store.kinds) { const have = new Set(S[k].map(x => x.id)), add = d[k].filter(x => !x.id.startsWith('ex-') && !have.has(x.id)); S[k] = [...S[k], ...add]; n += add.length; }
  return n;
}
$('stAdd').onclick = async () => {
  let d = null, raw = null; try { raw = JSON.parse($('stText').value); d = Store.check(raw); } catch { /* not a backup */ }
  if (!d) { $('stMsg').textContent = "That doesn't look like a planner backup."; return; }
  const lost = await takeCovers(d, raw.covers), n = addPlans(d); commit(); $('stText').value = '';
  $('stMsg').textContent = n ? `Added ${n} item${n > 1 ? 's' : ''} to your planner.${lost}` : 'Everything in that backup is already here.';
};
$('stLoad').onclick = async () => {
  let d = null, raw = null; try { raw = JSON.parse($('stText').value); d = Store.check(raw); } catch { /* not a backup */ }
  if (!d) { $('stMsg').textContent = "That doesn't look like a planner backup."; return; }
  const lost = await takeCovers(d, raw.covers); $('stDlg').close(); noteId = ''; remove('Backup restored.' + lost, () => { S = d; });
};

let day = today();
setInterval(() => { tickLine(); if (day !== today() && !document.querySelector('dialog[open]') && view !== 'notes') { if (cur === day) cur = today(); day = today(); draw(); } }, 30000);
// Another tab saved: show its changes.
addEventListener('storage', ev => { if (ev.key === Store.key && !Store.synced) { S = Store.load() || S; draw(); } });
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (names[v]) go(v); });
if (names[location.hash.slice(1)]) view = location.hash.slice(1);
draw(); Covers.start();

// Asks the browser to keep the planner when it clears old site data.
navigator.storage?.persist?.().catch(() => {});

// Used by sync.js and github.js.
if (Store.synced) $('stWhere').textContent = 'Your planner is saved privately to your Claude account and shows on every device where you open it in Claude.';
window.Planner = {
  show(d) {
    if (JSON.stringify(d) === JSON.stringify(S)) return;
    S = d; if (undoData) { undoData = ''; $('toast').hidden = true; } // undoing now could undo the other device's change
    const f = document.activeElement?.id, n = S.notes.find(x => x.id === noteId);
    if (typing.includes(f) && n) { // keep the cursor where it is
      for (const [box, text] of [[$('ntTitle'), n.title], [$('ntBody'), n.body]]) if (box.value !== text) { const at = box.selectionStart; box.value = text; box.setSelectionRange(at, at); }
      $('ntRows').innerHTML = noteRows(); return;
    }
    const quick = $('qkTitle')?.value, page = f?.startsWith('pg-') && $(f).value; draw();
    if (page !== false && page !== undefined && $(f)) { $(f).value = page; $(f).focus(); }
    if (quick !== undefined && $('qkTitle')) { $('qkTitle').value = quick; if (f === 'qkTitle') $('qkTitle').focus(); }
  },
  data: () => ({ data: Store.check(JSON.parse(JSON.stringify(S))), saved: !!Store.old() }),
  dropExamples() { for (const k of Store.kinds) S[k] = S[k].filter(x => !x.id.startsWith('ex-')); store(); draw(); },
  // Offers plans this browser saved before syncing.
  ready() {
    let asked = null; try { asked = localStorage.getItem('planner-brought'); } catch { /* ask */ }
    const old = Store.old(); if (asked || !old || !Store.kinds.some(k => old[k].some(x => !x.id.startsWith('ex-')))) return;
    const done = () => { $('bring').hidden = true; try { localStorage.setItem('planner-brought', '1'); } catch { /* asks again next time */ } };
    $('bring').hidden = false; $('brYes').onclick = () => { addPlans(old); commit(); done(); }; $('brNo').onclick = done;
  },
};
}
