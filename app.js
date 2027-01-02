{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const icons = {
  today: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0',
  week: 'M4 4h16v16H4zM9.3 4v16M14.6 4v16M4 9h5M14.6 13H20',
  todo: 'M4 6l2 2 3-4M4 15l2 2 3-4M13 7h7M13 16h7', notes: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
  diary: 'M5 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5zM9 3v18M12.5 8h3',
  scrap: 'M4 4h7v9H4zM14 4h6v5h-6zM14 12h6v8h-6zM4 16h7v4H4z', more: 'M5 12h.01M12 12h.01M19 12h.01',
  library: 'M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14',
  down: 'M6 9l6 6 6-6', prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', find: 'M4 11a7 7 0 1 0 14 0 7 7 0 0 0-14 0M16 16l5 5',
  gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M13 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0M5 17a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
  add: 'M12 5v14M5 12h14', off: 'M6 6l12 12M18 6L6 18', star: 'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.200l-5.600 3.100 1.200-6.300L3 9.600l6.300-.8z',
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
// A book Angela asked for, added once to each device.
if (location.hostname.endsWith('.github.io') && today() < '2027-04-27') try {
  // Not while a syncing device is without its copy: that has to come from the shared one.
  if (!localStorage.getItem('planner-gift') && (Store.old() || !localStorage.getItem('planner-key'))) {
    if (!S.books.some(b => /stars align/i.test(b.title))) { S.books.push({ id: 'bb7fe14a-4306-4d72-9eba-e2965e7c47e1', title: 'And the Stars Align', author: 'Tahereh Mafi', shelf: 'soon', page: 0, pages: 0, stars: 0, note: '', end: '', out: '2027-04-27', info: 'This Woven Kingdom, book 5 (the final book)' }); Store.save(S); }
    localStorage.setItem('planner-gift', '1');
  }
} catch { /* nothing is saved in this browser */ }
let view = 'today', cur = today(), noteId = '', noteTab = '', weekSeen = '', board = '', goalsOpen = false, sideOpen = false, undoData = '', timer = 0, warned = false;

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
// ---- school hours ----
// The first periods aren't saved until they're edited.
const periods = () => S.periods.length ? [...S.periods].sort((a, b) => a.start.localeCompare(b.start)) : [
  ['Period 1', '08:30', '09:20'], ['Period 2', '09:30', '10:20'], ['Period 3', '10:30', '11:20'], ['Period 4', '11:30', '12:20'], ['Lunch', '12:20', '13:40'], ['Period 5', '13:40', '14:30'],
  ['Period 6', '14:40', '15:30'], ['Period 7', '15:40', '16:30'], ['Period 8', '16:40', '17:30'], ['Self study 1', '19:00', '21:00'], ['Self study 2', '22:00', '24:00'],
].map(([name, start, end], i) => ({ id: `period-${i}`, name, start, end }));
const everyWeek = k => !!S.days.find(x => x.id === 'w' + date(k).getDay())?.school;
const isSchool = k => S.days.find(x => x.id === k)?.school ?? everyWeek(k);
const periodOf = (k, start, end) => start && isSchool(k) ? periods().find(p => p.start === start && p.end === end) : undefined;
const tasksOn = k => S.tasks.filter(t => t.due === k);
const inBox = t => t.due && t.period && isSchool(t.due) ? periods().find(p => p.id === t.period) : undefined;
const boxTasks = (k, i) => tasksOn(k).filter(t => inBox(t)?.id === i).sort(rank);
let HR = 52; // height of an hour; taller in a week with school hours, so to-dos fit in the boxes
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
const eventRow = ({ e, on }) => `<div class="row"><span class="dot k${e.color}"></span><button class="t" data-ev="${e.id}" data-on="${on}">${esc(e.title)}<small>${periodOf(on, e.start, e.end) ? esc(periodOf(on, e.start, e.end).name) + ', ' : ''}${when(e)}${e.repeat ? ', repeats' : ''}</small></button></div>`;
const taskRow = (t, plain) => `<div class="row ${t.done ? 'done' : ''}"><label class="box"><input type="checkbox" data-done="${t.id}" id="d-${t.id}" ${t.done ? 'checked' : ''} aria-label="Done: ${esc(t.title)}"></label><button class="t" data-task="${t.id}">${esc(t.title)}${(t.due && !plain) || inBox(t) ? `<small class="${t.due < today() && !t.done ? 'late' : ''}">${[plain ? '' : short(t.due), esc(inBox(t)?.name || '')].filter(Boolean).join(', ')}</small>` : ''}</button>${t.star ? `<span class="star" role="img" aria-label="Important">${svg(icons.star)}</span>` : ''}</div>`;
const rank = (a, b) => a.done - b.done || b.star - a.star || (a.due || '9').localeCompare(b.due || '9') || (inBox(a)?.start || '').localeCompare(inBox(b)?.start || '');

const views = {
  today() {
    const t = today(), ev = eventsOn(t), due = S.tasks.filter(x => x.due && (x.due === t || (x.due < t && !x.done))).sort(rank), soon = countdowns();
   
    return `<div class="today"><div><div class="leaf"><b>${date(t).getDate()}</b><p>${say(t, { weekday: 'long' })}<br>${say(t, { month: 'long', year: 'numeric' })}</p>
      ${soon.length ? `<ul>${soon.map(c => `<li><button data-ev="${c.e.id}" data-on="${c.on}"><span>${esc(c.e.title)}</span><span>${c.n ? `${c.n} day${c.n > 1 ? 's' : ''}` : 'Now'}</span></button></li>`).join('')}</ul>` : ''}</div></div>
      <div><section><div class="head"><h2>Schedule</h2><button data-act="event">Add event</button></div><div class="rows">${ev.map(eventRow).join('') || '<p class="none">Nothing planned today.</p>'}</div></section>
      <section><div class="head"><h2>To-do</h2><button data-act="task">Add to-do</button></div><div class="rows">${due.map(x => taskRow(x, x.due === t)).join('') || '<p class="none">Nothing due today.</p>'}</div></section></div></div>`;
  },
  week() {
    const start = weekOf(cur), t = today(), days = [...Array(7)].map((_, i) => plus(start, i)); HR = days.some(isSchool) ? 72 : 52;
    const heads = days.map(k => `<div class="wh ${k === t ? 'is' : ''}"><button class="dayb" data-day="${k}" aria-label="${longDay(k)}, ${isSchool(k) ? 'school hours' : 'hourly'}. Change">${say(k, { weekday: 'short' })} <b>${date(k).getDate()}</b>${svg(icons.down)}</button>${eventsOn(k).filter(x => !x.e.start).map(x => `<button class="k${x.e.color}" data-ev="${x.e.id}" data-on="${x.on}">${esc(x.e.title)}</button>`).join('')}${tasksOn(k).filter(x => !x.done && !inBox(x)).map(x => `<button data-task="${x.id}">☐ ${esc(x.title)}</button>`).join('')}</div>`).join('');
    // Boxes drawn like the hours: each runs to the next period when only a short break lies between.
    // A to-do added to a box is listed under its name. An event at the same time moves over to the right half.
    const ps = periods(), px = m => m * HR / 60, cols = days.map(k => {
      const list = lanes(eventsOn(k).filter(x => x.e.start)), boxes = !isSchool(k) ? [] : ps.map((p, i) => {
        const a = mins(p.start), gap = ps[i + 1] ? mins(ps[i + 1].start) - mins(p.end) : 99;
        return { p, i, a, end: mins(p.end) + (gap <= 15 ? gap : 0), last: gap > 15, tasks: boxTasks(k, p.id) };
      });
      const over = (x, b) => mins(x.e.start) < b.end && mins(x.e.end) > b.a;
      return `<div class="col ${k === t ? 'is' : ''} ${isSchool(k) ? 'school' : ''}" data-col="${k}">${boxes.map(b => {
        const fit = Math.max(1, Math.floor((px(b.end - b.a) - 14) / 22)), show = b.tasks.length > fit ? fit - 1 : b.tasks.length, left = b.tasks.length - show;
        return `<button class="per ${b.last ? 'last' : ''}" data-per="${b.p.id}" data-on="${k}" style="top:${px(b.a)}px;height:${px(b.end - b.a)}px" aria-label="Add a to-do to ${esc(b.p.name)}, ${time(b.p.start)} to ${time(b.p.end)}">${esc(b.p.name)}</button>${b.tasks.length ? `<div class="pt ${b.tasks.length * 2 <= fit ? 'lines2' : ''}" style="top:${px(b.a) + 15}px;right:${list.some(x => over(x, b)) ? '50%' : 0}">${b.tasks.slice(0, show).map(x => `<div class="${x.done ? 'done' : ''}"><label><input type="checkbox" data-done="${x.id}" id="b-${x.id}" ${x.done ? 'checked' : ''} aria-label="Done: ${esc(x.title)}"></label><button data-task="${x.id}"><span>${esc(x.title)}</span></button></div>`).join('')}${left ? `<div><button data-more="${b.p.id}" data-on="${k}">${show ? `${left} more` : `${left} to-dos`}</button></div>` : ''}</div>` : ''}`;
      }).join('')}${list.map(x => {
        const h = Math.max(24, px(mins(x.e.end) - mins(x.e.start))), half = boxes.some(b => b.tasks.length && over(x, b)) ? 50 : 0, w = (100 - half) / x.of;
        return `<button class="k${x.e.color}" data-ev="${x.e.id}" data-on="${x.on}" style="top:${px(mins(x.e.start))}px;height:${h}px;left:${half + x.lane * w}%;width:${w}%">${esc(x.e.title)}${h > 40 ? `<small>${esc(periodOf(x.on, x.e.start, x.e.end)?.name || time(x.e.start))}</small>` : ''}</button>`; }).join('')}${k === t ? '<div class="line" id="line"></div>' : ''}</div>`;
    }).join('');
    const goals = goalsIn(start);
    const panel = `<aside class="goals ${goalsOpen ? 'open' : ''}" aria-label="Weekly goals"><div class="head"><h2>Weekly goals</h2><button data-act="goals" aria-expanded="${goalsOpen}">${goalsOpen ? 'Hide' : goals.length ? `${goals.filter(g => g.done).length} of ${goals.length} done` : 'Show'}</button></div><div class="body">${goals.map(g => `<div class="goal ${g.done ? 'done' : ''}"><label class="box"><input type="checkbox" data-gdone="${g.id}" id="g-${g.id}" ${g.done ? 'checked' : ''} aria-label="Done: ${esc(g.text)}"></label><button data-goal="${g.id}">${esc(g.text)}</button></div>`).join('') || '<p>Pick up to three things that matter this week.</p>'}${goals.length < 3 ? '<button data-act="goal">Add goal</button>' : ''}</div></aside>`;
    return `${panel}<div class="wk" id="wk" style="--hr:${HR}px" tabindex="0" aria-label="Week by hour"><div class="wkin"><div class="wh corner"><button data-act="goals" aria-expanded="${goalsOpen}">Goals${goals.length ? `<small>${goals.filter(g => g.done).length}/${goals.length}</small>` : ''}</button></div>${heads}<div class="hours">${[...Array(23)].map((_, i) => `<span style="top:${(i + 1) * HR}px">${time(clock((i + 1) * 60))}</span>`).join('')}</div>${cols}</div></div>`;
  },
  todo() {
    const t = today(), all = [...S.tasks].sort(rank), open = all.filter(x => !x.done), done = all.filter(x => x.done);
    const groups = [['Overdue', open.filter(x => x.due && x.due < t)], ['Today', open.filter(x => x.due === t)], ['Coming up', open.filter(x => x.due > t)], ['Any time', open.filter(x => !x.due)], ['Done', done]].filter(g => g[1].length);
    return `<form autocomplete="off" class="quick" id="quick"><input id="qkTitle" maxlength="200" placeholder="Add a to-do" aria-label="New to-do" autocomplete="off"><button class="main">Add</button><button type="button" data-act="focus">Focus timer</button></form>
      ${groups.map(([n, x]) => `<section><div class="head"><h2>${n}</h2>${n === 'Done' ? '<button data-act="sweep">Clear done</button>' : ''}</div><div class="rows">${x.map(y => taskRow(y)).join('')}</div></section>`).join('') || '<p class="none">Your list is clear. Type above to add something.</p>'}`;
  },
  library() {
    const on = shelved, done = on('done'), soon = on('soon');
    const part = (name, inner) => `<section><div class="head"><h2>${name}</h2></div>${inner}</section>`;
    const shelf = list => `<div class="shelf" data-sort>${list.map(b => `<button class="book" data-book="${b.id}">${cover(b)}${b.shelf === 'done' ? `${rating(b.stars)}${b.note ? `<span class="said">${esc(b.note)}</span>` : ''}` : ''}</button>`).join('')}</div>`;
    return part('Currently reading', on('now').length ? `<div class="reading" data-sort>${on('now').map(b => `<div class="now"><button class="book" data-book="${b.id}" aria-label="Edit ${esc(b.title)}">${cover(b)}</button><div><h3>${esc(b.title)}</h3><p>${esc(b.author)}</p>
        ${b.pages ? `<div class="bar" role="img" aria-label="${Math.round(b.page / b.pages * 100)}% read"><i style="width:${Math.min(100, b.page / b.pages * 100)}%"></i></div>` : ''}
        <label>Page <input type="number" autocomplete="off" inputmode="numeric" min="0" id="pg-${b.id}" data-page="${b.id}" value="${b.page || ''}" placeholder="0">${b.pages ? ` of ${b.pages}` : ''}</label><button data-finish="${b.id}">Finished</button></div></div>`).join('')}</div>` : '<p class="none">Nothing on the go. Press + to add a book.</p>')
      + (soon.length ? part('Coming soon', `<div class="shelf" data-sort>${soon.map(b => `<button class="book" data-book="${b.id}">${cover(b)}<span class="due ${b.out && b.out <= today() ? 'out' : ''}">${release(b)}</span>${b.info ? `<span class="said">${esc(b.info)}</span>` : ''}</button>`).join('')}</div>`) : '')
      + (on('want').length ? part('Want to read', shelf(on('want'))) : '') + (done.length ? part('Finished', shelf(done)) : '');
  },
  notes() {
    const n = S.notes.find(x => x.id === noteId);
    if (!S.tabs.some(t => t.id === noteTab)) noteTab = '';
    return `<div class="notes ${n ? 'open' : ''}">${side([['', 'All notes', ''], ...S.tabs.map(t => [t.id, t.name, S.notes.filter(x => x.tab === t.id).length])], noteTab, '<button data-act="tab">Add tab</button>', noteTab ? '<button data-act="tabedit">Edit tab</button>' : '')}<div class="list"><div class="rows" id="ntRows">${noteRows()}</div></div>
      <div class="edit">${n ? `<div class="acts"><button class="icon back" data-act="back" aria-label="All notes">${svg(icons.prev)}</button>${S.tabs.length ? `<select id="ntTab" autocomplete="off" aria-label="Tab"><option value="">No tab</option>${S.tabs.map(t => `<option value="${t.id}" ${t.id === n.tab ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select>` : ''}<span></span><button data-act="pin" aria-pressed="${n.pin}">${n.pin ? 'Unpin' : 'Pin'}</button><button class="danger" data-act="notedel">Delete</button></div><input id="ntTitle" maxlength="120" placeholder="Title" aria-label="Note title" value="${esc(n.title)}" autocomplete="off"><textarea id="ntBody" autocomplete="off" maxlength="60000" placeholder="Write anything" aria-label="Note"></textarea>` : '<p class="none">Pick a note, or press + to start one.</p>'}</div></div>`;
  },
  scrap() {
    const list = boards(), loose = S.pins.filter(p => !list.some(b => b.id === p.board)), rows = list.map(b => [b.id, b.name, S.pins.filter(p => p.board === b.id).length]);
    if (loose.length) rows.push(['', 'No tab', loose.length]);
    if (!rows.some(r => r[0] === board)) board = rows[0][0];
    const pins = (board ? S.pins.filter(p => p.board === board) : loose).sort((a, b) => b.at - a.at);
    return `<div class="notes scrap">${side(rows, board, '<button data-act="board">Add tab</button>', board ? '<button data-act="boardedit">Edit tab</button>' : '')}
      <div class="wall">${pins.length ? `<div class="cols">${pins.map(pinCard).join('')}</div>` : '<p class="none">Nothing here yet. Press + to pin a photo, a line you love or a thought.</p>'}</div></div>`;
  },
  diary() {
    if (!diaryOpen || newCode) return lockPage();
    const e = entry();
    return `<div class="notes diary ${e ? 'open' : ''}"><div class="list"><div class="rows" id="drRows">${diaryRows()}</div><button class="change" data-act="newcode">Change passcode</button></div>
      <div class="edit">${e ? `<div class="acts"><button class="icon back" data-act="diaryback" aria-label="All entries">${svg(icons.prev)}</button><input type="date" id="drDay" autocomplete="off" aria-label="Day" value="${e.day}"><span></span><button class="danger" data-act="diarydel">Delete</button></div><h2 id="drHead">${longDay(e.day)}</h2><textarea id="drBody" autocomplete="off" maxlength="60000" placeholder="How was your day?" aria-label="Diary entry"></textarea>` : '<p class="none">Pick a day, or press + to write.</p>'}</div></div>`;
  },
};
// Tabs in a list beside the notes or pins. On a phone it's one button that opens the list.
const side = (items, on, add, extra) => `<div class="side ${sideOpen ? 'open' : ''}"><button class="pickone" data-act="side" aria-expanded="${sideOpen}">${esc(items.find(i => i[0] === on)[1])}${svg(icons.down)}</button>
  <div class="opts">${items.map(([v, name, n]) => `<button data-tab="${esc(v)}" aria-pressed="${v === on}"><span>${esc(name)}</span><small>${n || ''}</small></button>`).join('')}${add}</div>${extra}</div>`;
// Covers are drawn from the title, in colors from the current scheme.
const tint = t => [...t].reduce((n, c) => (n * 31 + c.codePointAt(0)) % 9973, 7) % 5;
const cover = b => Covers.src(b.cover) ? `<span class="cover pic"><img src="${esc(Covers.src(b.cover))}" data-cover="${esc(b.cover)}" alt="${esc(b.title)}${b.author ? ' by ' + esc(b.author) : ''}"></span>` : `<span class="cover c${tint(b.title)}"><b>${esc(b.title)}</b><small>${esc(b.author)}</small></span>`;
const rating = n => n ? `<span class="rating" role="img" aria-label="${n} of 5 stars">${svg(icons.star).repeat(n)}</span>` : '';
// The books on a shelf: in the order they were dragged into, or else by date. A new book goes where it would go by date.
const shelved = k => {
  const by = { done: (a, b) => b.end.localeCompare(a.end), soon: (a, b) => (a.out || '9').localeCompare(b.out || '9') || a.title.localeCompare(b.title) }[k];
  const all = S.books.filter(b => b.shelf === k), list = all.filter(b => b.pos).sort((a, b) => a.pos - b.pos), rest = all.filter(b => !b.pos); if (by) rest.sort(by);
  if (!list.length) return rest;
  for (const b of rest) { const i = by ? list.findIndex(x => by(b, x) < 0) : -1; list.splice(i < 0 ? list.length : i, 0, b); }
  return list;
};
// The release date, and how long until then.
const release = b => {
  if (!b.out) return '<b>No date yet</b>'; const n = gap(today(), b.out);
  return `<b>${say(b.out, { month: 'short', day: 'numeric', ...(b.out.slice(0, 4) !== today().slice(0, 4) && { year: 'numeric' }) })}</b> <small>${n > 1 ? `in ${n} days` : n === 1 ? 'tomorrow' : n ? 'out now' : 'out today'}</small>`;
};
const goalsIn = start => S.goals.filter(g => g.week >= start && g.week <= plus(start, 6));
const noteRows = () => S.notes.filter(n => !noteTab || n.tab === noteTab).sort((a, b) => b.pin - a.pin || b.at - a.at).map(n => `<div class="row"><button class="t" data-note="${n.id}" ${n.id === noteId ? 'aria-current="true"' : ''}>${esc(n.title || 'Untitled')}<small>${n.pin ? 'Pinned. ' : ''}${esc(n.body.slice(0, 80)) || 'Empty'}</small></button></div>`).join('') || '<p class="none">No notes yet. Press + to start one.</p>';

// ---- diary ----
// The passcode keeps the diary off the screen. It doesn't encrypt the entries, and search and backups skip them while it's locked.
let diaryOpen = false, entryId = '', draft = null, newCode = false, pin = '', firstPin = '', pinNote = '', pinBusy = false, touched = Date.now(), left = 0;
const longDay = k => say(k, { weekday: 'long', month: 'long', day: 'numeric', ...(k.slice(0, 4) !== today().slice(0, 4) && { year: 'numeric' }) });
const entry = () => S.diary.find(e => e.id === entryId) || (draft?.id === entryId ? draft : null); // a draft is saved once something is typed
const diaryRows = () => [...S.diary].sort((a, b) => b.day.localeCompare(a.day) || b.at - a.at).map(e => `<div class="row"><button class="t" data-entry="${e.id}" ${e.id === entryId ? 'aria-current="true"' : ''}>${longDay(e.day)}<small>${esc(e.body.slice(0, 80)) || 'Empty'}</small></button></div>`).join('') || '<p class="none">Nothing here yet. Press + to write your first entry.</p>';
const lock = () => S.locks[0];
const DAY = 864e5;
function lockPage() {
  const l = lock(), making = !l || newCode, wait = l?.reset && l.reset > Date.now();
  const head = making ? (firstPin ? 'Type it once more' : l ? 'Choose a new passcode' : 'Choose a 4-digit passcode') : 'Enter your passcode';
  const forgot = making ? (l ? '<button data-act="oldcode">Cancel</button>' : '') : !l.reset ? '<button data-act="forgot">Forgot passcode?</button>'
    : wait ? `<p>You can choose a new passcode on ${new Date(l.reset).toLocaleDateString('en', { weekday: 'long' })} at ${new Date(l.reset).toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' })}.</p><button data-act="remembered">Never mind</button>` : '<button data-act="newcode">Choose a new passcode</button>';
  return `<div class="lock"><h2>${head}</h2><div class="dots" id="pinDots" role="img"></div><p class="err" id="pinNote" role="alert"></p>
    <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'back'].map(n => n === '' ? '<span></span>' : `<button data-pin="${n}" ${n === 'back' ? 'aria-label="Delete a digit"' : ''}>${n === 'back' ? svg('M9 5h11v14H9l-6-7zM12 9.5l5 5M17 9.5l-5 5') : n}</button>`).join('')}</div><div class="forgot">${forgot}</div></div>`;
}
function showPin() {
  if (!$('pinDots')) return;
  $('pinDots').innerHTML = [0, 1, 2, 3].map(i => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join(''); $('pinDots').setAttribute('aria-label', `${pin.length} of 4 digits`); $('pinNote').textContent = pinNote;
}
async function scramble(code, salt = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('')) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${code}`));
  return `${salt}:${[...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('')}`;
}
// Wrong tries are counted on this device: after five, each further one costs 30 seconds.
const tries = () => { try { return JSON.parse(localStorage.getItem('planner-tries')) || { n: 0, until: 0 }; } catch { return { n: 0, until: 0 }; } };
const keepTries = t => { try { t ? localStorage.setItem('planner-tries', JSON.stringify(t)) : localStorage.removeItem('planner-tries'); } catch { /* not counted */ } };
async function press(k) {
  if (pinBusy || view !== 'diary' || !$('pinDots')) return;
  pinNote = ''; pin = k === 'back' ? pin.slice(0, -1) : (pin + k).slice(0, 4); showPin();
  if (pin.length < 4) return;
  const code = pin, l = lock(), making = !l || newCode; pinBusy = true;
  try {
    await new Promise(r => setTimeout(r, 120)); // lets the fourth dot show
    if (making) {
      if (!firstPin) firstPin = code;
      else if (firstPin !== code) { firstPin = ''; pinNote = "Those didn't match. Start again."; }
      else { S.locks = [{ id: 'diary', code: await scramble(code), reset: 0 }]; firstPin = ''; newCode = false; diaryOpen = true; keepTries(null); store(); }
    } else {
      const t = tries(), secs = Math.ceil((t.until - Date.now()) / 1000);
      if (secs > 0) pinNote = `Too many tries. Wait ${secs} seconds.`;
      else if (await scramble(code, l.code.split(':')[0]) === l.code) { diaryOpen = true; keepTries(null); if (l.reset) { l.reset = 0; store(); } }
      else { keepTries({ n: t.n + 1, until: t.n >= 4 ? Date.now() + 30000 : 0 }); pinNote = t.n >= 4 ? "That's not it. Wait 30 seconds, then try again." : "That's not it. Try again."; }
    }
  } finally { pin = ''; pinBusy = false; }
  touched = Date.now(); if (view !== 'diary') shut(); else draw();
}
function shut() { diaryOpen = newCode = false; entryId = pin = firstPin = pinNote = ''; draft = null; }
const shutNow = () => { if (view !== 'diary' || !(diaryOpen || newCode)) return; shut(); draw(); };
document.addEventListener('keydown', ev => {
  touched = Date.now(); if (view !== 'diary' || !$('pinDots') || document.querySelector('dialog[open]') || ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const k = ev.key === 'Backspace' ? 'back' : /^\d$/.test(ev.key) ? ev.key : ''; if (k) { ev.preventDefault(); press(k); }
});
document.addEventListener('pointerdown', () => { touched = Date.now(); });
// Locks again after a minute away, or five minutes without a touch.
document.addEventListener('visibilitychange', () => { if (document.hidden) left = Date.now(); else if (left && Date.now() - left > 6e4) shutNow(); });
setInterval(() => { if (Date.now() - touched > 3e5 || (document.hidden && Date.now() - left > 6e4)) shutNow(); }, 10000);

// ---- scrapbook ----
// The first tabs aren't saved until something changes, so a new device doesn't bring back ones that were deleted.
const boards = () => S.boards.length ? S.boards : [['dramas', 'K-dramas'], ['books', 'Books'], ['lyrics', 'Song lyrics']].map(([i, name]) => ({ id: 'board-' + i, name }));
const pinCard = p => {
  const src = Covers.src(p.cover), words = p.text || p.from ? `<span class="words">${p.text ? `<b>${esc(p.text)}</b>` : ''}${p.from ? `<small>${esc(p.from)}</small>` : ''}</span>` : '';
  return `<button class="pin ${src ? 'pic' : `p${tint(p.id) % 3}`}" data-scrap="${p.id}">${src ? `<img src="${esc(src)}" data-cover="${esc(p.cover)}" alt="${words ? '' : 'Photo'}">` : ''}${words || (src ? '' : '<span class="words"><small>Photo not here yet</small></span>')}</button>`;
};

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
const names = { today: 'Today', week: 'Week', todo: 'To-do', notes: 'Notes', diary: 'Diary', library: 'Library', scrap: 'Scrapbook' };
const tucked = ['diary', 'library', 'scrap']; // behind More on a phone
function draw() {
  if (drag?.ghost) return; // drawn again once the book is let go
  if ($('bxDlg').open) boxList();
  const box = $('view'), wk = $('wk'), was = HR, pos = wk && [wk.scrollTop, wk.scrollLeft], top = box.scrollTop, same = box.dataset.v === view;
  const start = weekOf(cur), end = plus(start, 6);
  $('page').dataset.v = view;
  $('title').innerHTML = view === 'week' ? `<span class="slim">${say(cur, { month: 'long' })}${svg(icons.down)}</span><span class="wide">${say(start, { month: 'short', day: 'numeric' })} to ${say(end, start.slice(0, 7) === end.slice(0, 7) ? { day: 'numeric' } : { month: 'short', day: 'numeric' })}</span>` : names[view];
  $('nav').innerHTML = Object.keys(names).map(v => `<button ${tucked.includes(v) ? 'class="tucked"' : ''} data-view="${v}" ${v === view ? 'aria-current="page"' : ''}>${svg(icons[v])}${names[v]}</button>`).join('')
    + `<button class="more" data-act="more" aria-haspopup="dialog" ${tucked.includes(view) ? 'aria-current="page"' : ''}>${svg(icons.more)}More</button>`;
  $('add').setAttribute('aria-label', { todo: 'Add to-do', notes: 'Add note', diary: 'Add diary entry', library: 'Add book', scrap: 'Add pin' }[view] || 'Add event'); $('add').hidden = view === 'diary' && (!diaryOpen || newCode);
  $('step').hidden = view !== 'week'; $('jump').value = cur;
  $('sample').hidden = !Store.kinds.some(k => S[k].some(x => x.id.startsWith('ex-')));
  box.className = view === 'week' ? 'weekview' : ''; box.innerHTML = views[view](); box.dataset.v = view; box.scrollTop = same ? top : 0;
  if (view === 'notes' && $('ntBody')) $('ntBody').value = S.notes.find(n => n.id === noteId).body;
  if (view === 'diary') { showPin(); if ($('drBody')) $('drBody').value = entry().body; }
  if (view === 'week') {
    const w = $('wk');
    if (pos && weekSeen === start) [w.scrollTop, w.scrollLeft] = [pos[0] * HR / was, pos[1]];
    else { const hour = today() >= start && today() <= end ? Math.max(0, new Date().getHours() - 2) : 7; w.scrollTop = Math.min(hour, 7) * HR + (hour > 10 ? (hour - 7) * HR : 0); w.scrollLeft = w.querySelector(`[data-col="${cur}"]`).offsetLeft - w.offsetLeft - 58; }
    weekSeen = start; tickLine();
  }
}
function tickLine() { const l = $('line'), n = new Date(); if (l) l.style.top = (n.getHours() * 60 + n.getMinutes()) * HR / 60 + 'px'; }
function go(v) { if (v !== 'diary') shut(); view = v; sideOpen = false; weekSeen = ''; if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v); draw(); }

// ---- event form ----
let editing = null, occ = '';
function form() { const all = $('evAll').checked; $('evTimes').hidden = all; $('evLastBox').hidden = !all; $('evUntilBox').hidden = !$('evRepeat').value; periodPick(); }
function periodPick() { // on a school day, a period can be picked instead of typing its times
  const d = $('evDate').value, on = !!d && !$('evAll').checked && isSchool(d); $('evPerBox').hidden = !on; if (!on) return;
  $('evPer').innerHTML = '<option value="">Other times</option>' + periods().map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
  $('evPer').value = periodOf(d, $('evStart').value, $('evEnd').value.replace(/^00:00$/, '24:00'))?.id || '';
}
function openEvent(e, on, at, to) {
  editing = e || null; occ = on || '';
  const n = new Date(), a = at ?? Math.min(22, n.getHours() + 1) * 60;
  const v = e || { title: '', date: on, last: '', start: clock(a), end: clock(to ?? Math.min(a + 60, 1440)), repeat: '', until: '', color: 1, note: '', count: false };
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
$('evStart').addEventListener('change', periodPick); $('evEnd').addEventListener('change', periodPick); $('evDate').addEventListener('change', periodPick);
$('evPer').onchange = () => { const p = periods().find(x => x.id === $('evPer').value); if (p) { $('evStart').value = p.start; $('evEnd').value = p.end.replace('24:', '00:'); } };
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

// ---- layout of a day, and the period times ----
let dayOn = '', daySchool = false;
function dayForm() {
  for (const b of $('dyKind').children) b.setAttribute('aria-pressed', (b.dataset.kind === 'school') === daySchool);
  $('dyEdit').hidden = !daySchool;
}
function openDay(k) {
  dayOn = k; daySchool = isSchool(k); const n = date(k).getDay(), name = say(k, { weekday: 'long' });
  $('dyHead').textContent = longDay(k); $('dyFor').innerHTML = `<option value="day">Just this day</option><option value="week">Every ${name}</option>${n % 6 ? '<option value="work">Monday to Friday</option>' : ''}`;
  dayForm(); $('dyDlg').showModal();
}
$('dyKind').onclick = ev => { const b = ev.target.closest('button'); if (b) { daySchool = b.dataset.kind === 'school'; dayForm(); } };
$('dyForm').onsubmit = ev => {
  ev.preventDefault(); const what = $('dyFor').value, set = (i, school) => { S.days = [...S.days.filter(x => x.id !== i), { id: i, school }]; };
  if (what === 'day') { S.days = S.days.filter(x => x.id !== dayOn); if (everyWeek(dayOn) !== daySchool) set(dayOn, daySchool); }
  else {
    const week = what === 'work' ? [1, 2, 3, 4, 5] : [date(dayOn).getDay()];
    S.days = S.days.filter(x => x.id.startsWith('w') || x.id < today() && x.id !== dayOn || !week.includes(date(x.id).getDay())); // past days keep their own choice
    for (const n of week) set('w' + n, daySchool);
  }
  $('dyDlg').close(); commit();
};
const periodRow = p => `<div class="prow" data-id="${esc(p.id)}"><input class="pname" maxlength="30" autocomplete="off" aria-label="Name" placeholder="Name" value="${esc(p.name)}"><input type="time" class="pfrom" autocomplete="off" aria-label="Starts" value="${p.start}"><input type="time" class="pto" autocomplete="off" aria-label="Ends" value="${p.end.replace('24:', '00:')}"><button type="button" class="icon" data-act="periodoff" aria-label="Remove">${svg(icons.off)}</button></div>`;
$('dyEdit').onclick = () => { $('peErr').textContent = ''; $('peRows').innerHTML = periods().map(periodRow).join(''); $('peDlg').showModal(); $('peDlg').scrollTop = 0; };
$('peAdd').onclick = () => { $('peRows').insertAdjacentHTML('beforeend', periodRow({ id: id(), name: '', start: '', end: '' })); $('peRows').lastElementChild.querySelector('input').focus(); };
$('peForm').onsubmit = ev => {
  ev.preventDefault();
  const list = [...$('peRows').children].map(r => ({ id: r.dataset.id, name: r.querySelector('.pname').value.trim(), start: r.querySelector('.pfrom').value, end: r.querySelector('.pto').value.replace(/^00:00$/, '24:00') })).sort((a, b) => a.start.localeCompare(b.start));
  const clash = list.findIndex((p, i) => i && p.start < list[i - 1].end);
  $('peErr').textContent = !list.length ? 'Keep at least one period.' : list.some(p => !p.name || !p.start || !p.end) ? 'Give every period a name, a start and an end.'
    : list.some(p => p.end <= p.start) ? `${list.find(p => p.end <= p.start).name} needs to end after it starts.` : clash > 0 ? `${list[clash - 1].name} and ${list[clash].name} overlap.` : '';
  if ($('peErr').textContent) return;
  S.periods = list; $('peDlg').close(); commit();
};

// ---- to-do form ----
let task = null;
let bx = ['', '']; // the day and period whose to-dos are listed in a pop-up
function boxList() {
  const p = periods().find(x => x.id === bx[1]), list = boxTasks(...bx); if (!p || !list.length) return $('bxDlg').close();
  $('bxHead').textContent = p.name; $('bxRows').innerHTML = list.map(t => taskRow(t, true).replace(/<small.*?<\/small>/, '').replace(`id="d-`, 'id="x-')).join('');
  $('bxAdd').dataset.per = p.id; $('bxAdd').dataset.on = bx[0];
}
function taskPeriods(on) { // on a school day a to-do can go in one of the boxes
  const d = $('tkDue').value; $('tkPerBox').hidden = !d || !isSchool(d);
  $('tkPer').innerHTML = '<option value="">Any time that day</option>' + periods().map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join(''); $('tkPer').value = periods().some(p => p.id === on) ? on : '';
}
$('tkDue').addEventListener('change', () => taskPeriods($('tkPer').value));
function openTask(t, due = '', per = '') {
  task = t; $('tkHead').textContent = t ? 'Edit to-do' : 'New to-do'; $('tkTitle').value = t ? t.title : ''; $('tkDue').value = t ? t.due : due; taskPeriods(t ? t.period : per);
  $('tkStar').checked = !!t?.star; $('tkDel').hidden = $('tkFocus').hidden = !t; $('tkDlg').showModal(); if (!t) $('tkTitle').focus();
}
$('tkForm').onsubmit = ev => {
  ev.preventDefault(); const title = $('tkTitle').value.trim(); if (!title) return $('tkTitle').focus();
  const t = { id: task && !task.id.startsWith('ex-') ? task.id : id(), title, due: $('tkDue').value, list: task?.list || 'Personal', star: $('tkStar').checked, done: !!task?.done, period: $('tkPerBox').hidden ? '' : $('tkPer').value };
  S.tasks = put(S.tasks, task, t); $('tkDlg').close(); commit(); Planner.roll(t.id);
};
$('tkDel').onclick = () => { $('tkDlg').close(); remove('To-do deleted.', () => { S.tasks = S.tasks.filter(t => t.id !== task.id); }); };

// ---- weekly goals and note tabs ----
let goal = null, tab = null, tabKind = 'tabs'; // or 'boards', for the scrapbook
function openGoal(g) { goal = g; $('glHead').textContent = g ? 'Edit goal' : 'New goal'; $('glText').value = g ? g.text : ''; $('glDel').hidden = !g; $('glDlg').showModal(); if (!g) $('glText').focus(); }
$('glForm').onsubmit = ev => {
  ev.preventDefault(); const text = $('glText').value.trim(); if (!text) return $('glText').focus();
  const g = { id: goal && !goal.id.startsWith('ex-') ? goal.id : id(), week: goal ? goal.week : weekOf(cur), text, done: !!goal?.done };
  S.goals = put(S.goals, goal, g); $('glDlg').close(); commit();
};
$('glDel').onclick = () => { $('glDlg').close(); remove('Goal deleted.', () => { S.goals = S.goals.filter(g => g.id !== goal.id); }); };
function openTab(t, kind = 'tabs') { tab = t; tabKind = kind; $('tbName').placeholder = kind === 'tabs' ? 'A club or a subject' : 'An actor, a movie, a mood'; $('tbHead').textContent = t ? 'Edit tab' : 'New tab'; $('tbName').value = t ? t.name : ''; $('tbDel').hidden = !t || (kind === 'boards' && boards().length < 2); $('tbDlg').showModal(); if (!t) $('tbName').focus(); }
$('tbForm').onsubmit = ev => {
  ev.preventDefault(); const name = $('tbName').value.trim(); if (!name) return $('tbName').focus();
  const t = { id: tab && !tab.id.startsWith('ex-') ? tab.id : id(), name };
  if (tabKind === 'boards') { S.boards = put(boards(), tab, t); board = t.id; sideOpen = false; $('tbDlg').close(); commit(); return; }
  S.tabs = put(S.tabs, tab, t);
  if (tab) { S.notes.forEach(n => { if (n.tab === tab.id) n.tab = t.id; }); }
  noteTab = t.id; sideOpen = false; $('tbDlg').close(); commit();
};
$('tbDel').onclick = () => { $('tbDlg').close(); if (tabKind === 'boards') { remove('Tab deleted. Its pins are still here, under No tab.', () => { S.boards = boards().filter(b => b.id !== tab.id); }); return; } remove('Tab deleted. Its notes are still under All notes.', () => { S.tabs = S.tabs.filter(t => t.id !== tab.id); S.notes.forEach(n => { if (n.tab === tab.id) n.tab = ''; }); }); };

// ---- books ----
let book = null, shelf = 'want', stars = 0, art = '', saving = false, opened = 0; // art: a saved photo's id, a new photo's data, or ''
// The pop-up that takes photos right now, if one is open.
const photoForm = () => $('bkDlg').open ? { show: bookForm, err: $('bkErr') } : $('pnDlg').open ? { show: pinForm, err: $('pnErr'), big: true } : null;
function bookForm() {
  for (const b of $('bkShelf').children) b.setAttribute('aria-pressed', b.dataset.shelf === shelf);
  for (const b of $('bkStars').children) { b.classList.toggle('on', +b.dataset.star <= stars); b.setAttribute('aria-pressed', +b.dataset.star === stars); }
  const pic = Covers.ok(art) ? art : Covers.src(art);
  $('bkPic').innerHTML = pic ? `<span class="cover pic"><img src="${esc(pic)}" alt="Cover photo"></span>` : cover({ title: $('bkTitle').value.trim() || 'Title', author: $('bkAuthor').value.trim() });
  $('bkAdd').textContent = art ? 'Change photo' : 'Add photo'; $('bkOff').hidden = !art;
  $('bkNow').hidden = shelf !== 'now'; $('bkDone').hidden = shelf !== 'done'; $('bkSoon').hidden = shelf !== 'soon';
}
function openBook(b) {
  opened++; book = b || null; shelf = b ? b.shelf : 'now'; stars = b ? b.stars : 0; art = b?.cover || ''; $('bkErr').textContent = '';
  $('bkHead').textContent = b ? 'Edit book' : 'New book'; $('bkTitle').value = b ? b.title : ''; $('bkAuthor').value = b ? b.author : '';
  $('bkPage').value = b?.page || ''; $('bkPages').value = b?.pages || ''; $('bkNote').value = b ? b.note : ''; $('bkOut').value = b?.out || ''; $('bkInfo').value = b?.info || ''; $('bkDel').hidden = !b;
  bookForm(); $('bkDlg').showModal(); if (!b) $('bkTitle').focus();
}
$('bkStars').innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" data-star="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">${svg(icons.star)}</button>`).join('');
$('bkShelf').onclick = ev => { const b = ev.target.closest('button'); if (b) { shelf = b.dataset.shelf; bookForm(); } };
$('bkStars').onclick = ev => { const b = ev.target.closest('button'); if (b) { stars = +b.dataset.star === stars ? 0 : +b.dataset.star; bookForm(); } };
const whole = v => Math.min(99999, Math.max(0, Math.round(+v) || 0));
async function takePhoto(file) {
  const f = photoForm(), now = opened; if (!file || !f) return; f.err.textContent = '';
  try { const data = await Covers.shrink(file, f.big); if (photoForm() && now === opened) { art = data; f.show(); } }
  catch { f.err.textContent = "That picture couldn't be opened. Try a JPEG or PNG."; }
}
$('bkAdd').onclick = () => $('bkFile').click();
$('bkFile').onchange = () => { takePhoto($('bkFile').files[0]); $('bkFile').value = ''; };
$('bkOff').onclick = () => { art = ''; bookForm(); };
$('bkTitle').oninput = $('bkAuthor').oninput = () => { if (!art) bookForm(); };
const photoIn = d => [...d?.files || []].find(f => f.type.startsWith('image/'));
document.addEventListener('paste', ev => {
  const file = photoIn(ev.clipboardData); if (!photoForm() || !file || (ev.target.matches('input,textarea') && ev.clipboardData.getData('text/plain'))) return;
  ev.preventDefault(); takePhoto(file);
});
// Without this, a picture dropped beside the right spot would replace the whole page.
const dragged = ev => { const t = ev.dataTransfer?.types || []; return t.includes('Files') || (photoForm() && t.includes('text/uri-list')); };
document.addEventListener('dragover', ev => { if (dragged(ev)) ev.preventDefault(); });
document.addEventListener('drop', ev => {
  if (!dragged(ev)) return; ev.preventDefault(); if (!photoForm()) return;
  const file = photoIn(ev.dataTransfer); if (file) takePhoto(file); else photoForm().err.textContent = "That couldn't be added. Save the picture to your device first, then add it.";
});
// A photo that can't be loaded goes back to the drawn cover.
document.addEventListener('error', ev => { const c = ev.target.dataset?.cover; if (c && !Covers.bad.has(c)) { Covers.bad.add(c); Covers.changed(); } }, true);
Covers.changed = () => { if (['library', 'scrap'].includes(view) && !document.activeElement?.matches('#view input')) draw(); };
// Saves the picked photo and returns its id, or null when it couldn't be saved or the pop-up was closed meanwhile.
async function savePhoto(what) {
  if (!Covers.ok(art)) return art; const f = photoForm(), now = opened; saving = true;
  try { const photo = await Covers.add(art); return photoForm() && now === opened ? photo : null; }
  catch { f.err.textContent = `The photo couldn't be saved. Try again, or remove it to save the ${what} without it.`; return null; } finally { saving = false; }
}
$('bkForm').onsubmit = async ev => {
  ev.preventDefault(); const title = $('bkTitle').value.trim(); if (!title) return $('bkTitle').focus(); if (saving) return;
  const photo = await savePhoto('book'); if (photo === null) return;
  const pages = whole($('bkPages').value), page = whole($('bkPage').value);
  const b = { id: book && !book.id.startsWith('ex-') ? book.id : id(), title, author: $('bkAuthor').value.trim(), shelf, page: pages ? Math.min(page, pages) : page, pages, stars, note: $('bkNote').value.trim(), end: shelf === 'done' ? book?.end || today() : '', ...(book?.pos && book.shelf === shelf && { pos: book.pos }), ...($('bkOut').value && { out: $('bkOut').value }), ...($('bkInfo').value.trim() && { info: $('bkInfo').value.trim() }), ...((photo || book?.cover !== undefined) && { cover: photo }) };
  S.books = put(S.books, book, b); $('bkDlg').close(); commit();
};
$('bkDel').onclick = () => { $('bkDlg').close(); remove('Book deleted.', () => { S.books = S.books.filter(b => b.id !== book.id); }); };
function finish(i) { const b = S.books.find(x => x.id === i); b.shelf = 'done'; b.end = today(); delete b.pos; if (b.pages) b.page = b.pages; commit(); openBook(b); }

// ---- dragging books into another order ----
// A mouse drags right away. A finger holds a book for a moment first, so the page can still be scrolled.
let drag = null;
const place = ev => { drag.x = ev.clientX; drag.y = ev.clientY; if (drag.ghost) drag.ghost.style.transform = `translate(${drag.x - drag.x0}px,${drag.y - drag.y0}px)`; };
function lift() {
  const r = drag.el.getBoundingClientRect(), g = drag.ghost = drag.el.cloneNode(true); clearTimeout(drag.hold);
  for (const x of g.querySelectorAll('[id]')) x.removeAttribute('id');
  g.classList.add('ghost'); g.inert = true; Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  document.body.append(g); drag.el.classList.add('lifted'); document.body.classList.add('dragging'); drag.x0 = drag.x; drag.y0 = drag.y; settle();
}
function settle() { // makes room where the book would land, and scrolls near the top or bottom edge
  if (!drag?.ghost) return; const { el, x, y } = drag, view = $('view'), v = view.getBoundingClientRect();
  view.scrollTop += y > v.bottom - 50 ? 7 : y < v.top + 50 ? -7 : 0;
  const all = [...el.parentElement.children], to = all.find(c => { const r = c.getBoundingClientRect(); return c !== el && x > r.left && x < r.right && y > r.top && y < r.bottom; });
  if (!to) drag.over = null;
  else if (to !== drag.over) { drag.over = to; if (all.indexOf(to) > all.indexOf(el)) to.after(el); else to.before(el); }
  requestAnimationFrame(settle);
}
function drop(keep) {
  const d = drag; if (!d) return; drag = null; clearTimeout(d.hold); if (!d.ghost) return;
  d.ghost.remove(); document.body.classList.remove('dragging');
  const ids = [...d.el.parentElement.children].map(c => (c.dataset.book ? c : c.querySelector('[data-book]')).dataset.book);
  if (!keep || ids.join() === d.ids) return draw();
  ids.forEach((i, n) => { const b = S.books.find(x => x.id === i); if (b) b.pos = n + 1; }); commit();
}
$('view').addEventListener('pointerdown', ev => {
  const el = ev.target.closest('[data-sort]>*'); if (!el || drag || ev.button || !ev.isPrimary || ev.target.closest('input,label,[data-finish]') || el.parentElement.children.length < 2) return;
  drag = { el, id: ev.pointerId, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, mouse: ev.pointerType === 'mouse', ids: [...el.parentElement.children].map(c => (c.dataset.book ? c : c.querySelector('[data-book]')).dataset.book).join() };
  if (!drag.mouse) drag.hold = setTimeout(lift, 350);
});
document.addEventListener('pointermove', ev => {
  if (!drag || ev.pointerId !== drag.id) return; const far = Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0);
  if (!drag.ghost && far > 7) { if (!drag.mouse) return drop(); lift(); }
  place(ev);
});
document.addEventListener('pointerup', ev => { if (drag && ev.pointerId === drag.id) { if (drag.ghost) { dropped = Date.now(); place(ev); settle(); } drop(true); } });
document.addEventListener('pointercancel', ev => { if (drag && ev.pointerId === drag.id) drop(); });
document.addEventListener('touchmove', ev => { if (drag?.ghost) ev.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', ev => { if (drag) ev.preventDefault(); });
document.addEventListener('dragstart', ev => { if (ev.target.closest?.('[data-sort]')) ev.preventDefault(); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') drop(); });
let dropped = 0; // letting go of a book isn't a tap on it
document.addEventListener('click', ev => { if (Date.now() - dropped < 60) { ev.stopPropagation(); ev.preventDefault(); } dropped = 0; }, true);

// ---- pins ----
let pinned = null;
function pinForm() {
  const pic = Covers.ok(art) ? art : Covers.src(art); $('pnPic').hidden = !pic; $('pnPic').innerHTML = pic ? `<img src="${esc(pic)}" alt="Photo">` : '';
  $('pnAdd').textContent = art ? 'Change photo' : 'Add photo'; $('pnOff').hidden = !art;
}
function openPin(p) {
  opened++; pinned = p || null; art = p?.cover || ''; $('pnErr').textContent = ''; $('pnHead').textContent = p ? 'Edit pin' : 'New pin';
  $('pnText').value = p ? p.text : ''; $('pnFrom').value = p ? p.from : ''; $('pnDel').hidden = !p;
  const at = p ? p.board : board, list = boards(), known = list.some(b => b.id === at);
  $('pnBoard').innerHTML = (known ? '' : '<option value="">No tab</option>') + list.map(b => `<option value="${b.id}">${esc(b.name)}</option>`).join(''); $('pnBoard').value = known ? at : '';
  pinForm(); $('pnDlg').showModal(); $('pnDlg').scrollTop = 0;
}
$('pnAdd').onclick = () => $('pnFile').click();
$('pnFile').onchange = () => { takePhoto($('pnFile').files[0]); $('pnFile').value = ''; };
$('pnOff').onclick = () => { art = ''; pinForm(); };
$('pnForm').onsubmit = async ev => {
  ev.preventDefault(); if (saving) return; const text = $('pnText').value.trim();
  if (!text && !art) { $('pnErr').textContent = 'Add a photo or write something first.'; return; }
  const photo = await savePhoto('pin'); if (photo === null) return;
  const p = { id: pinned?.id || id(), board: $('pnBoard').value, text, from: $('pnFrom').value.trim(), at: pinned?.at || Date.now(), ...((photo || pinned?.cover !== undefined) && { cover: photo }) };
  if (!S.boards.length) S.boards = boards();
  S.pins = put(S.pins, pinned, p); board = p.board; $('pnDlg').close(); commit();
};
$('pnDel').onclick = () => { $('pnDlg').close(); remove('Pin deleted.', () => { S.pins = S.pins.filter(p => p.id !== pinned.id); }); };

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
  more: () => { $('moGrid').innerHTML = tucked.map(v => `<button data-view="${v}" ${v === view ? 'aria-current="page"' : ''}>${svg(icons[v])}${names[v]}</button>`).join(''); $('moDlg').showModal(); },
  board: () => openTab(null, 'boards'), boardedit: () => openTab(boards().find(b => b.id === board), 'boards'),
  diary: () => { draft = { id: id(), day: today(), body: '', at: Date.now() }; entryId = draft.id; draw(); $('drBody').focus(); },
  diaryback: () => { entryId = ''; draw(); },
  diarydel: () => { const gone = entryId; entryId = ''; if (draft?.id === gone && !S.diary.some(e => e.id === gone)) { draft = null; draw(); return; } remove('Entry deleted.', () => { S.diary = S.diary.filter(e => e.id !== gone); }); },
  newcode: () => { newCode = true; pin = firstPin = pinNote = ''; draw(); }, oldcode: () => { newCode = false; pin = firstPin = pinNote = ''; draw(); },
  forgot: () => { lock().reset = Date.now() + DAY; pin = pinNote = ''; commit(); }, remembered: () => { lock().reset = 0; commit(); },
  notedel: () => { const gone = noteId; noteId = ''; remove('Note deleted.', () => { S.notes = S.notes.filter(n => n.id !== gone); }); },
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('button,.col'); if (!b || ev.target.closest('.pt label')) return; const d = b.dataset;
  if ('close' in d) b.closest('dialog').close();
  else if (d.view) { $('moDlg').close(); go(d.view); }
  else if (d.look) { look(d.look); try { localStorage.setItem('planner-look', d.look); } catch { /* lasts until the page closes */ } }
  else if (d.act === 'periodoff') b.closest('.prow').remove();
  else if (d.act) acts[d.act]();
  else if (d.day) openDay(d.day);
  else if (d.per) { cur = d.on; $('bxDlg').close(); openTask(null, d.on, d.per); }
  else if (d.more) { bx = [d.on, d.more]; boxList(); $('bxDlg').showModal(); }
  else if (d.ev) { $('fdDlg').close(); openEvent(S.events.find(e => e.id === d.ev), d.on); }
  else if (d.task) { $('fdDlg').close(); openTask(S.tasks.find(t => t.id === d.task)); }
  else if (d.note) { $('fdDlg').close(); noteId = d.note; if (view !== 'notes') noteTab = ''; go('notes'); }
  else if (d.entry) { entryId = d.entry; draw(); }
  else if (d.pin) press(d.pin);
  else if (d.scrap) { $('fdDlg').close(); openPin(S.pins.find(p => p.id === d.scrap)); }
  else if (d.book) { $('fdDlg').close(); openBook(S.books.find(x => x.id === d.book)); }
  else if (d.finish) finish(d.finish);
  else if (d.goal) openGoal(S.goals.find(g => g.id === d.goal));
  else if (d.min) $('fcMin').value = d.min;
  else if ('tab' in d && view === 'scrap') { board = d.tab; sideOpen = false; draw(); }
  else if ('tab' in d) { noteTab = d.tab; noteId = ''; sideOpen = false; draw(); }
  else if (d.col) { cur = d.col; const y = ev.clientY - b.getBoundingClientRect().top; openEvent(null, d.col, Math.min(1410, Math.floor(y / HR * 2) * 30)); }
});
document.addEventListener('change', ev => { const i = ev.target.dataset.done, g = ev.target.dataset.gdone;
  if (g) { S.goals.find(x => x.id === g).done = ev.target.checked; commit(); $('g-' + g)?.focus({ preventScroll: true }); }
  if (ev.target.dataset.page) { const b = S.books.find(x => x.id === ev.target.dataset.page), n = whole(ev.target.value); b.page = b.pages ? Math.min(n, b.pages) : n; commit(); }
  if (ev.target.id === 'drDay' && ev.target.value) { const e = entry(); e.day = ev.target.value; $('drHead').textContent = longDay(e.day); store(); $('drRows').innerHTML = diaryRows(); }
  if (ev.target.id === 'ntTab') { S.notes.find(n => n.id === noteId).tab = ev.target.value; if (noteTab) noteTab = ev.target.value; commit(); }
  if (i) { S.tasks.find(t => t.id === i).done = ev.target.checked; commit(); Planner.roll(i); $('d-' + i)?.focus({ preventScroll: true }); } });
$('view').addEventListener('submit', ev => {
  ev.preventDefault(); const title = $('qkTitle').value.trim(); if (!title) return $('qkTitle').focus();
  S.tasks.push({ id: id(), title, due: '', list: 'Personal', star: false, done: false }); commit(); $('qkTitle').focus();
});
$('view').addEventListener('input', ev => {
  if (ev.target.id === 'drBody') {
    const e = entry(); if (!e) { entryId = ''; draw(); return; }
    if (e === draft) { S.diary.push(e); draft = null; }
    e.body = $('drBody').value; e.at ||= Date.now(); store(); $('drRows').innerHTML = diaryRows(); return;
  }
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
$('add').onclick = () => view === 'todo' ? openTask(null) : view === 'notes' ? acts.note() : view === 'diary' ? acts.diary() : view === 'library' ? openBook(null) : view === 'scrap' ? openPin(null) : acts.event();
$('clear').onclick = () => remove('Examples cleared.', () => { for (const k of Store.kinds) S[k] = S[k].filter(x => !x.id.startsWith('ex-')); if (noteId.startsWith('ex-')) noteId = ''; });
$('find').onclick = () => { $('fdText').value = ''; search(); $('fdDlg').showModal(); $('fdText').focus(); };
function search() {
  const q = $('fdText').value.trim().toLowerCase(), hit = (...s) => s.join('\n').toLowerCase().includes(q);
  const out = !q ? [] : [...S.events.filter(e => hit(e.title, e.note)).map(e => `<div class="row"><button class="t" data-ev="${e.id}" data-on="${e.date}">${esc(e.title)}<small>Event, ${short(e.date)}${e.start ? ', ' + time(e.start) : ''}</small></button></div>`),
    ...S.tasks.filter(t => hit(t.title)).map(t => taskRow(t).replace(/<label.*?<\/label>/, '')), ...S.notes.filter(n => hit(n.title, n.body)).map(n => `<div class="row"><button class="t" data-note="${n.id}">${esc(n.title || 'Untitled')}<small>Note</small></button></div>`),
    ...S.books.filter(b => hit(b.title, b.author, b.note, b.info || '')).map(b => `<div class="row"><button class="t" data-book="${b.id}">${esc(b.title)}<small>Book${b.author ? ', ' + esc(b.author) : ''}</small></button></div>`),
    ...S.pins.filter(p => hit(p.text, p.from)).map(p => `<div class="row"><button class="t" data-scrap="${p.id}">${esc((p.text || p.from).slice(0, 80))}<small>Pin${p.text && p.from ? ', ' + esc(p.from) : ''}</small></button></div>`)];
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
  ['rustcape', '100 Days Rust Cape', '#e3d8cc', '#e3d8cc #bb4a1e #2c2a2f #f1c9b3'],
  ['darksuit', '100 Days Dark Suit', '#47454b', '#47454b #c95a2b #dcd6d2 #f1e8de'],
  ['ashes', '100 Days Ashes', '#b5b0aa', '#262422 #b5b0aa #6b2a20 #e2deda'],
  ['underground', '100 Days Underground', '#1b2a30', '#1b2a30 #5b1a24 #7d8f97 #c3ced2'],
  ['nightfall', 'Alchemised Midnight', '#0a090b', '#0a090b #4a1220 #2f2833 #c9bccf'],
  ['gothic', 'Alchemised Gothic', '#151317', '#151317 #541321 #8d8494 #cfc8d3'],
  ['isolation', 'Shatter Me Isolation', '#5d7280', '#5d7280 #17232c #c6d2d9 #eef2f4'],
  ['lethal', 'Shatter Me Lethal', '#171a26', '#171a26 #2a3c96 #8c92ab #c9cde0'],
  ['twilight', 'Woven Kingdom Twilight', '#2a1e42', '#2a1e42 #43306b #8b7fa6 #cdc3df'],
  ['garnet', 'Woven Kingdom Garnet', '#530f27', '#530f27 #dccbb2 #7a5a2c #f5f0ea'],
  'Simple',
  ['blackcream', 'Black and Cream', '#1c1b1a', '#1c1b1a #f3ece0'],
  ['navywhite', 'Navy and White', '#22386b', '#22386b #ffffff'],
  ['chocoivory', 'Chocolate and Ivory', '#432b21', '#432b21 #f4ede3'],
  ['graywhite', 'Gray and White', '#d9dbde', '#4a5058 #d9dbde'],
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
  ['eastbay', 'East Bay', '#474c80', '#474c80 #f8f7e2'],
  ['wisteria', 'Wisteria Lace', '#90a2c9', '#90a2c9 #f6f0e4'],
  'Brown and black',
  ['espresso', 'Espresso Martini', '#b9c7da', '#3b241b #8a5a3c #dcc6ba #b9c7da'],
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
$('gear').onclick = () => { Covers.read(photoIds()); $('stWeek').value = S.weekStart; $('stText').value = ''; $('stMsg').textContent = ''; $('stDlg').showModal(); };
$('stWeek').onchange = () => { S.weekStart = +$('stWeek').value; weekSeen = ''; commit(); };
const photoIds = () => [...new Set([...S.books, ...S.pins].map(x => x.cover).filter(Boolean))];
// Photos go in the backup too, unless they would make it too long to copy and paste.
function backup() {
  const ids = photoIds(), covers = {}; let size = 0;
  for (const c of ids) { const d = Covers.data.get(c); if (d && size + d.length < 3e6) { covers[c] = d; size += d.length; } }
  const left = ids.length - Object.keys(covers).length;
  const { diary, locks, ...rest } = S, skip = locks.length && !diaryOpen; // a locked diary stays out of the backup
  return { text: JSON.stringify({ ...(skip ? rest : S), ...(ids.length && { covers }) }), left: (skip && diary.length ? " Your diary is locked, so it isn't in there. To include it, unlock it and open Settings from the Diary page." : '') + (left ? ` ${left} photo${left > 1 ? 's' : ''} couldn't be included, so keep ${left > 1 ? 'those pictures' : 'that picture'} too.` : '') };
}
// Saves the photos that came with a backup.
async function takeCovers(d, covers) {
  let bad = 0; const ids = new Map();
  for (const b of [...d.books, ...d.pins]) {
    const data = Object.hasOwn(covers || {}, b.cover) ? covers[b.cover] : ''; if (!Covers.ok(data) || Covers.data.has(b.cover) || [...S.books, ...S.pins].some(x => x.id === b.id && x.cover)) continue;
    try { if (!ids.has(b.cover)) ids.set(b.cover, await Covers.add(data, b.cover)); b.cover = ids.get(b.cover); } catch { bad++; delete b.cover; }
  }
  return bad ? ` ${bad} photo${bad > 1 ? 's' : ''} couldn't be saved.` : '';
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
  const lost = await takeCovers(d, raw.covers); $('stDlg').close(); noteId = '';
  if (!Array.isArray(raw.diary)) d.diary = S.diary; // that backup was made while the diary was locked
  if (S.locks.length) d.locks = S.locks;
  remove('Backup restored.' + lost, () => { S = d; });
};

let day = today();
let shown = Date.now(); document.addEventListener('visibilitychange', () => { shown = Date.now(); });
setInterval(() => { if (!Store.synced && !Store.shared()) Planner.roll(); if (Store.synced && !document.hidden && Date.now() - shown > 2e4 && !$('app').hidden) Planner.roll(); tickLine(); if (day !== today() && !document.querySelector('dialog[open]') && view !== 'notes' && view !== 'diary') { if (cur === day) cur = today(); day = today(); draw(); } }, 30000);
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
    if (f === 'drBody' && entry()) {
      const box = $('drBody'), text = entry().body; if (box.value !== text) { const at = box.selectionStart; box.value = text; box.setSelectionRange(at, at); }
      $('drRows').innerHTML = diaryRows(); return;
    }
    const quick = $('qkTitle')?.value, page = f?.startsWith('pg-') && $(f).value; draw();
    if (page !== false && page !== undefined && $(f)) { $(f).value = page; $(f).focus(); }
    if (quick !== undefined && $('qkTitle')) { $('qkTitle').value = quick; if (f === 'qkTitle') $('qkTitle').focus(); }
  },
  data: () => ({ data: Store.check(JSON.parse(JSON.stringify(S))), saved: !!Store.old() }),
  photos: photoIds,
  // To-dos that weren't finished on their day move to today. Their period belonged to the old day, so it's dropped.
  // A syncing device does this only with the latest copy, or it could bring back a to-do deleted on another device.
  roll(only) {
    const t = today(), late = x => (!only || x.id === only) && x.due && x.due < t && !x.done; if (document.querySelector('dialog[open]') || !S.tasks.some(late)) return;
    Planner.show({ ...S, tasks: S.tasks.map(x => late(x) ? { ...x, due: t, period: '' } : x) }); store();
  },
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
