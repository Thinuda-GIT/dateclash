'use strict';
const D = DateClash;
const $ = (s) => document.querySelector(s);
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

const now = new Date();
const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
const clamp = (d) => (d < D.FIRST_DAY ? D.FIRST_DAY : d > D.LAST_DAY ? D.LAST_DAY : d);
const monthOf = (d) => d.slice(0, 7) + '-01';
const shift = (month, n) => { const [y, m] = month.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 10); };

// What the page is showing. It is kept in the address, so a link shares the same check.
const from = new URLSearchParams(location.hash.slice(1));
const state = {
  date: D.valid(from.get('date') || '') ? from.get('date') : clamp(D.add(today, 30)),
  days: Math.min(60, Math.max(1, parseInt(from.get('days'), 10) || 1)),
  who: from.get('who') ? D.GROUPS.filter((g) => from.get('who').split('|').includes(g)) : [...D.GROUPS],
};
let view = monthOf(clamp(state.date));

function save() {
  const p = new URLSearchParams({ date: state.date });
  if (state.days > 1) p.set('days', state.days);
  if (state.who.length < D.GROUPS.length) p.set('who', state.who.join('|') || 'none');
  history.replaceState(null, '', '#' + p);
}

const HEAD = ['This date looks clear', 'Probably fine', 'Take care', 'Avoid this date'];

function answer() {
  const opts = { days: state.days, who: state.who };
  const r = D.check(state.date, opts);
  const box = $('#answer');
  box.replaceChildren();
  const last = D.add(state.date, state.days - 1);
  const span = state.days > 1 ? `${D.pretty(state.date)} to ${D.pretty(last)}` : D.pretty(state.date);

  if (!r.covered) {
    box.append(make('div', {}, make('h2', { textContent: 'I do not know this date' }), make('p', { className: 'when', textContent: span })),
      make('p', { textContent: `The list covers ${D.pretty(D.FIRST_DAY)} to ${D.pretty(D.LAST_DAY)}.` }));
    return;
  }
  const head = r.level === 3 && state.days > 1 ? 'Avoid these dates' : r.level === 0 && state.days > 1 ? 'These dates look clear' : HEAD[r.level];
  box.append(make('div', {}, make('h2', {}, make('span', { className: `word l${r.level}`, textContent: head })), make('p', { className: 'when', textContent: span })));

  if (r.hits.length) {
    box.append(make('ul', { className: 'hits' }, ...r.hits.map((h) => make('li', {},
      make('h3', { textContent: h.name }),
      make('p', { className: 'when', textContent: `${h.who === 'Everyone' ? 'Everyone' : h.who + ' communities'}. ${h.when}${state.days > 1 ? ', ' + D.pretty(h.date) : ''}${h.unsure && h.level > 1 ? '. The date can move by a day' : ''}.` }),
      make('p', { textContent: h.note })))));
  } else {
    box.append(make('p', { textContent: 'Nothing on the list falls on it, for the people you ticked.' }));
  }
  for (const n of r.notes) box.append(make('p', { textContent: n }));

  const better = r.level ? D.suggest(state.date, { ...opts, from: today > D.FIRST_DAY ? today : D.FIRST_DAY }) : [];
  if (better.length) {
    box.append(make('div', {}, make('p', { className: 'sub', textContent: state.days > 1 ? 'Nearest clear weekdays to start on' : 'Nearest clear weekdays' }),
      make('ul', { className: 'better' }, ...better.map((d) => make('li', {}, make('button', { type: 'button', textContent: D.pretty(d).replace(/ \d{4}$/, ''), onclick: () => pick(d) }))))));
  }
  const copy = make('button', { type: 'button', className: 'copy', textContent: 'Copy this result' });
  copy.onclick = async () => {
    const text = D.summary(r, better);
    try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; } catch { prompt('Copy this text:', text); }
    setTimeout(() => { copy.textContent = 'Copy this result'; }, 2000);
  };
  box.append(copy);
}

function month(first) {
  const [y, m] = first.split('-').map(Number);
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const title = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(y, m - 1, 1));
  const body = make('tbody');
  let row = make('tr');
  for (let i = (D.weekday(first) + 6) % 7; i > 0; i--) row.append(make('td'));
  const last = D.add(state.date, state.days - 1);
  for (let i = 0; i < count; i++) {
    const d = D.add(first, i), ok = D.covered(d);
    const hits = ok ? D.day(d, state.who) : [];
    const level = hits.reduce((n, h) => Math.max(n, h.level), 0);
    const picked = d >= state.date && d <= last;
    const b = make('button', { type: 'button', textContent: i + 1, className: (ok ? 'l' + level : 'off') + (picked ? ' picked' : ''), disabled: !ok, tabIndex: d === state.date ? 0 : -1, title: hits.map((h) => h.name).join(', ') });
    b.setAttribute('aria-label', `${D.pretty(d)}${ok ? ': ' + (hits.length ? `${D.LEVELS[level]}, ${hits.map((h) => h.name).join(', ')}` : 'Clear') : ''}`);
    if (picked) b.setAttribute('aria-current', 'date');
    b.dataset.date = d;
    row.append(make('td', {}, b));
    if (D.weekday(d) === 0) { body.append(row); row = make('tr'); }
  }
  if (row.children.length) body.append(row);
  const names = [['Mo', 'Monday'], ['Tu', 'Tuesday'], ['We', 'Wednesday'], ['Th', 'Thursday'], ['Fr', 'Friday'], ['Sa', 'Saturday'], ['Su', 'Sunday']];
  return make('div', { className: 'month' }, make('h2', { textContent: title }),
    make('table', { ariaLabel: title }, make('thead', {}, make('tr', {}, ...names.map(([s, l]) => make('th', { scope: 'col', abbr: l, textContent: s })))), body));
}

function calendar() {
  $('#months').replaceChildren(...[0, 1, 2, 3].map((i) => month(shift(view, i))));
  if (!$('#months [tabindex="0"]')) { const b = $('#months button:not(:disabled)'); if (b) b.tabIndex = 0; }
  $('#back').disabled = view <= monthOf(D.FIRST_DAY);
  $('#next').disabled = shift(view, 4) > D.LAST_DAY;
}

function draw() {
  $('#date').value = state.date;
  $('#who-count').textContent = state.who.length === D.GROUPS.length ? 'Everyone' : state.who.length ? `${state.who.length} of ${D.GROUPS.length} groups` : 'Nobody ticked';
  save();
  answer();
  calendar();
}

function pick(date, focus) {
  state.date = date;
  if (date < view || date >= shift(view, 4)) view = monthOf(date);
  draw();
  if (focus) $(`#months [data-date="${date}"]`)?.focus();
}

$('#date').min = D.FIRST_DAY;
$('#date').max = D.LAST_DAY;
$('#days').value = state.days;
$('#who').append(...D.GROUPS.map((g) => make('label', {}, make('input', { type: 'checkbox', value: g, checked: state.who.includes(g) }), g)));

$('#form').onsubmit = (e) => e.preventDefault();
$('#date').onchange = (e) => { if (D.valid(e.target.value)) pick(e.target.value); };
$('#days').oninput = (e) => { const n = +e.target.value; if (Number.isInteger(n) && n >= 1 && n <= 60) { state.days = n; draw(); } };
$('#who').onchange = () => { state.who = [...document.querySelectorAll('#who input:checked')].map((c) => c.value); draw(); };
$('#back').onclick = () => { view = shift(view, -2) < monthOf(D.FIRST_DAY) ? monthOf(D.FIRST_DAY) : shift(view, -2); calendar(); };
$('#next').onclick = () => { view = shift(view, 2); calendar(); };
$('#months').onclick = (e) => { const d = e.target.closest('button')?.dataset.date; if (d) pick(d, true); };
$('#months').onkeydown = (e) => {
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
  const d = e.target.dataset?.date;
  if (!step || !d) return;
  e.preventDefault();
  if (D.covered(D.add(d, step))) pick(D.add(d, step), true);
};

draw();
