'use strict';
// Checks a date, or a run of days, against the table in data.js. Runs in the browser and in Node.

const DateClash = (() => {
  const data = typeof module !== 'undefined' ? require('./data.js') : { OBSERVANCES, WEEKLY, FIRST_DAY, LAST_DAY };
  const DAY = 86400000;

  // Dates are "YYYY-MM-DD" text everywhere, so time zones can never shift them
  const num = (iso) => Date.parse(iso + 'T00:00Z') / DAY;
  const iso = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  const add = (date, n) => iso(num(date) + n);
  const weekday = (date) => (num(date) + 4) % 7; // 0 = Sunday
  const valid = (date) => /^\d{4}-\d\d-\d\d$/.test(date) && !Number.isNaN(num(date)) && iso(num(date)) === date;
  const covered = (date) => date >= data.FIRST_DAY && date <= data.LAST_DAY;
  const pretty = (date) => new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(num(date) * DAY);

  const LEVELS = ['Clear', 'Good to know', 'Take care', 'Avoid'];
  const GROUPS = [...new Set(data.OBSERVANCES.map((o) => o.who))].filter((g) => g !== 'Everyone');

  // Everything that touches one day
  function day(date, who) {
    const n = num(date), hits = [];
    for (const o of data.OBSERVANCES) {
      if (who && o.who !== 'Everyone' && !who.includes(o.who)) continue;
      for (const first of o.dates) {
        const k = n - num(first);
        if (k >= 0 && k < o.days) hits.push({ name: o.name, who: o.who, level: o.level, when: o.days > 1 ? `Day ${k + 1} of ${o.days}` : 'On this day', note: o.note, unsure: !!o.moon });
        else if (k === -1 && o.sunset) hits.push({ name: o.name, who: o.who, level: Math.max(1, o.level - 1), when: 'Begins this evening', note: o.note, unsure: !!o.moon });
        else if (o.moon && (k === -1 || k === o.days)) hits.push({ name: o.name, who: o.who, level: 1, when: 'Might fall on this day', note: 'The date depends on the moon or on local custom, and can move by a day.', unsure: true });
      }
    }
    return hits;
  }

  // The answer for an event that starts on "date" and lasts "days" days
  function check(date, { days = 1, who = null } = {}) {
    if (!valid(date)) throw new Error('Write the date as YYYY-MM-DD, for example 2027-10-02.');
    if (!Number.isInteger(days) || days < 1 || days > 60) throw new Error('The number of days must be between 1 and 60.');
    const best = new Map(), notes = [];
    let known = true;
    for (let i = 0; i < days; i++) {
      const d = add(date, i);
      if (!covered(d)) known = false;
      for (const h of day(d, who)) if (!best.has(h.name) || best.get(h.name).level < h.level) best.set(h.name, { ...h, date: d });
      for (const w of data.WEEKLY) if (w.weekday === weekday(d) && (!who || who.includes(w.who)) && !notes.includes(w.note)) notes.push(w.note);
    }
    const hits = [...best.values()].sort((a, b) => b.level - a.level || a.date.localeCompare(b.date));
    return { date, days, covered: known, level: hits.length ? hits[0].level : 0, hits, notes };
  }

  // The nearest completely clear dates, closest first
  function suggest(date, { days = 1, who = null, weekdaysOnly = true, count = 4, from = data.FIRST_DAY } = {}) {
    const found = [];
    for (let off = 1; off <= 180 && found.length < count; off++) {
      for (const d of [add(date, off), add(date, -off)]) {
        if (d < from || !covered(d) || found.length >= count) continue;
        const span = Array.from({ length: days }, (_, i) => weekday(add(d, i)));
        if (weekdaysOnly && span.some((w) => w === 0 || w === 6)) continue;
        const r = check(d, { days, who });
        if (r.covered && r.level === 0) found.push(d);
      }
    }
    return found;
  }

  // Plain text for pasting into an email
  function summary(result, better = []) {
    const last = add(result.date, result.days - 1);
    const lines = [`${pretty(result.date)}${result.days > 1 ? ` to ${pretty(last)}` : ''}: ${result.covered ? LEVELS[result.level].toLowerCase() : 'not covered'}.`];
    for (const h of result.hits) lines.push(`- ${h.name} (${h.who}). ${h.when}${result.days > 1 ? `, ${pretty(h.date)}` : ''}. ${h.note}`);
    if (better.length) lines.push(`Nearest clear dates: ${better.map(pretty).join('; ')}.`);
    return lines.join('\n');
  }

  return { check, suggest, summary, day, add, weekday, valid, covered, pretty, LEVELS, GROUPS, FIRST_DAY: data.FIRST_DAY, LAST_DAY: data.LAST_DAY };
})();

if (typeof module !== 'undefined') module.exports = DateClash;
