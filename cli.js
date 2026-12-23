#!/usr/bin/env node
'use strict';
const D = require('./core.js');

const args = process.argv.slice(2);
if (!args.length || args.includes('--help')) {
  console.log(`Usage: node cli.js <YYYY-MM-DD> [number of days]\n\nChecks a date from ${D.FIRST_DAY} to ${D.LAST_DAY}. Exit code 1 means "avoid", 2 means the input was wrong.`);
} else {
  try {
    const days = args[1] === undefined ? 1 : Number(args[1]);
    const r = D.check(args[0], { days });
    console.log(D.summary(r, r.level > 1 ? D.suggest(args[0], { days }) : []));
    if (!r.covered) console.log(`This tool only knows dates from ${D.FIRST_DAY} to ${D.LAST_DAY}.`);
    for (const n of r.notes) console.log(`Note: ${n}`);
    process.exitCode = r.level === 3 ? 1 : r.covered ? 0 : 2;
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}
