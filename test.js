'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { OBSERVANCES } = require('./data.js');
const D = require('./core.js');

const get = (name) => { const o = OBSERVANCES.find((x) => x.name === name); assert.ok(o, `no row called ${name}`); return o; };
const YEARS = [2027, 2028, 2029, 2030];

// ---- the table is checked against independent calculations ----

const inCalendar = (date, cal) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-' + cal, { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }).formatToParts(new Date(date + 'T12:00Z')).map((x) => [x.type, x.value]));
  return `${p.day} ${p.month}`;
};

test('Jewish dates match the Hebrew calendar', () => {
  const want = { 'Purim': /^14 Adar( II)?$/, 'Passover, first days': /^15 Nisan$/, 'Passover, middle days': /^17 Nisan$/, 'Passover, last days': /^21 Nisan$/, 'Shavuot': /^6 Sivan$/, "Tisha B'Av": /^(9|10) Av$/, 'Rosh Hashanah': /^1 Tishri$/, 'Yom Kippur': /^10 Tishri$/, 'Sukkot, first days': /^15 Tishri$/, 'Shemini Atzeret and Simchat Torah': /^22 Tishri$/ };
  for (const [name, re] of Object.entries(want)) for (const d of get(name).dates) assert.match(inCalendar(d, 'hebrew'), re, `${name} ${d}`);
  for (const d of get("Tisha B'Av").dates) assert.notEqual(D.weekday(d), 6, 'this fast is never on a Saturday');
});

test('Muslim dates match the Umm al-Qura calendar', () => {
  const want = { 'Ramadan': /^1 Ramadan$/, 'Eid al-Fitr': /^1 Shawwal$/, 'Eid al-Adha': /^10 Dhu.*Hijjah$/, 'Ashura': /^10 Muharram$/, "The Prophet's Birthday": /^12 Rab/ };
  for (const [name, re] of Object.entries(want)) for (const d of get(name).dates) assert.match(inCalendar(d, 'islamic-umalqura'), re, `${name} ${d}`);
});

test('Nowruz and Ethiopian dates match their calendars', () => {
  for (const d of get('Nowruz').dates) assert.equal(inCalendar(d, 'persian'), '1 Farvardin');
  for (const d of get('Ethiopian New Year').dates) assert.equal(inCalendar(d, 'ethiopic'), '1 Meskerem');
  for (const d of get('Timkat').dates) assert.equal(inCalendar(d, 'ethiopic'), '11 Ter');
});

test('Easter matches the church formulas', () => {
  const date = (y, n, shift = 0) => new Date(Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1 + shift)).toISOString().slice(0, 10);
  YEARS.forEach((y, i) => {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    assert.equal(get('Easter Sunday').dates[i], date(y, h + l - 7 * m + 114));
    const d = (19 * a + 15) % 30, e = (2 * (y % 4) + 4 * (y % 7) - d + 34) % 7;
    assert.equal(get('Orthodox Easter').dates[i], date(y, d + e + 114, 13));
    assert.equal(get('Good Friday').dates[i], D.add(get('Easter Sunday').dates[i], -2));
    assert.equal(get('Orthodox Good Friday').dates[i], D.add(get('Orthodox Easter').dates[i], -2));
  });
});

// Time of the new moon (k whole) or full moon (k + 0.5), after Meeus, good to a few minutes
function moon(k) {
  const T = k / 1236.85, r = Math.PI / 180, E = 1 - 0.002516 * T, full = k % 1 !== 0;
  const M = r * (2.5534 + 29.1053567 * k), N = r * (201.5643 + 385.81693528 * k + 0.0107582 * T * T), F = r * (160.7108 + 390.67050284 * k);
  const s = Math.sin;
  const fix = full
    ? -0.40614 * s(N) + 0.17302 * E * s(M) + 0.01614 * s(2 * N) + 0.01043 * s(2 * F) + 0.00734 * E * s(N - M) - 0.00515 * E * s(N + M)
    : -0.4072 * s(N) + 0.17241 * E * s(M) + 0.01608 * s(2 * N) + 0.01039 * s(2 * F) + 0.00739 * E * s(N - M) - 0.00514 * E * s(N + M);
  return (2451550.09766 + 29.530588861 * k + 0.00015437 * T * T + fix - 2440587.5) * 86400000 - 72000;
}
const nearest = (date, half) => {
  const t = Date.parse(date + 'T12:00Z'), k0 = Math.round((t / 86400000 + 2440587.5 - 2451550.1) / 29.530588);
  return [-1, 0, 1].map((i) => moon(k0 + i + half)).sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0];
};

test('the moon formula itself is right', () => {
  assert.ok(Math.abs(nearest('2024-04-08', 0) - Date.parse('2024-04-08T18:21Z')) < 6e5, 'solar eclipse, 8 April 2024');
  assert.ok(Math.abs(nearest('2025-03-14', 0.5) - Date.parse('2025-03-14T06:55Z')) < 6e5, 'lunar eclipse, 14 March 2025');
});

test('Lunar New Year is the day of the new moon in Beijing', () => {
  for (const d of get('Lunar New Year').dates) assert.equal(new Date(nearest(d, 0) + 8 * 36e5).toISOString().slice(0, 10), d);
});

test('moon festivals sit beside the right moon', () => {
  const gap = (d, half) => (Date.parse(d + 'T12:00Z') - nearest(d, half)) / 864e5; // days after the moon
  const rules = [['Diwali', 0, -1.2, 0.3], ['Maha Shivaratri', 0, -2.4, -1], ['Holi', 0.5, -0.3, 1.2], ["Guru Nanak's Birthday", 0.5, -1, 1], ['Vesak', 0.5, -1, 1], ['Mid-Autumn Festival and Chuseok', 0.5, -2, 1]];
  for (const [name, half, lo, hi] of rules) for (const d of get(name).dates) assert.ok(gap(d, half) >= lo && gap(d, half) <= hi, `${name} ${d}: ${gap(d, half).toFixed(2)} days`);
  for (const d of get('Dussehra').dates) { const g = gap(D.add(d, -9), 0); assert.ok(g >= -0.5 && g <= 1.5, `Dussehra ${d}: ${g}`); }
  for (const d of get("Buddha's Birthday in East Asia").dates) { const g = gap(D.add(d, -7), 0); assert.ok(Math.abs(g) <= 1, `Buddha ${d}: ${g}`); }
});

test('every row is complete and in order', () => {
  for (const o of OBSERVANCES) {
    assert.ok(o.name && o.who && o.note && [1, 2, 3].includes(o.level) && o.days >= 1, o.name);
    assert.deepEqual([...new Set(o.dates.map((d) => +d.slice(0, 4)))], YEARS, `${o.name} covers each year`);
    for (const d of o.dates) assert.ok(D.valid(d), d);
    assert.deepEqual([...o.dates].sort(), o.dates);
  }
  assert.equal(new Set(OBSERVANCES.map((o) => o.name)).size, OBSERVANCES.length);
});

// ---- the checker ----

test('says avoid, take care, or clear', () => {
  assert.equal(D.check('2027-10-11').level, 3);
  assert.equal(D.check('2027-10-11').hits[0].name, 'Yom Kippur');
  assert.equal(D.check('2027-02-22').level, 2);
  assert.equal(D.check('2027-07-07').level, 0);
});

test('evenings before and moon doubt are shown', () => {
  const eve = D.check('2027-10-10', { who: ['Jewish'] });
  assert.equal(eve.level, 2);
  assert.match(eve.hits[0].when, /Begins this evening/);
  const doubt = D.check('2027-05-15', { who: ['Muslim'] });
  assert.equal(doubt.level, 1);
  assert.match(doubt.hits[0].when, /Might/);
});

test('looks at every day of a long event', () => {
  const r = D.check('2027-10-07', { days: 5, who: ['Jewish'] });
  assert.equal(r.level, 3);
  assert.equal(r.hits[0].date, '2027-10-11');
  assert.equal(r.hits.length, 1);
});

test('only counts the people who are coming', () => {
  assert.equal(D.check('2027-10-11', { who: ['Muslim'] }).level, 0);
  assert.equal(D.check('2027-01-01', { who: ['Muslim'] }).level, 3, 'New Year\'s Day counts for everyone');
});

test('suggestions are really clear, really weekdays, and really close', () => {
  for (const [date, days] of [['2027-10-11', 1], ['2027-02-10', 3], ['2030-12-28', 2], ['2027-01-01', 5]]) {
    const s = D.suggest(date, { days });
    assert.ok(s.length > 0, date);
    for (const d of s) {
      assert.equal(D.check(d, { days }).level, 0);
      for (let i = 0; i < days; i++) assert.ok(![0, 6].includes(D.weekday(D.add(d, i))), d);
    }
  }
  assert.ok(D.suggest('2027-10-11', { from: '2027-10-12' }).every((d) => d >= '2027-10-12'));
});

test('admits what it does not know', () => {
  assert.equal(D.check('2031-01-01').covered, false);
  assert.equal(D.check('2030-12-31', { days: 2 }).covered, false);
  assert.match(D.summary(D.check('2035-05-05')), /not covered/);
});

test('refuses bad input', () => {
  for (const bad of ['2027-02-30', '11/10/2027', '', 'soon', '2027-13-01']) assert.throws(() => D.check(bad), /YYYY-MM-DD/);
  for (const days of [0, -1, 1.5, NaN, 61]) assert.throws(() => D.check('2027-05-05', { days }), /between 1 and 60/);
});

test('weekdays are right', () => {
  assert.equal(D.weekday('2027-01-01'), 5);
  assert.equal(D.weekday('2028-02-29'), 2);
  assert.match(D.pretty('2027-10-11'), /Monday/);
});
