# dateclash

Check an exam, meeting or event date against religious and cultural holidays before you book it.

![dateclash saying to avoid 11 October 2027, because it is Yom Kippur](screenshot.png)

Use it here: https://thinuda-git.github.io/dateclash/

Holiday lists tell you when the banks are shut. They do not tell you that half your class will be fasting, or that a holiday starts the evening before. Choose a date and dateclash tells you:

- who is affected, and how much: avoid, take care, or good to know
- what it means in practice, such as no food, no travel, or an early finish
- the nearest weekdays that are clear for everyone

It covers January 2027 to December 2030, for Christian, Orthodox, Ethiopian and Eritrean, Muslim, Jewish, Hindu, Sikh, Buddhist, East Asian, Iranian and Central Asian, Sri Lankan and Tamil, and Southeast Asian communities.

## How to use it

Open the link above. The address changes as you choose, so you can send someone the link to the exact date you checked. To use it offline, download this repository and double-click `index.html`.

If you have Node.js, it also works in a terminal. This checks three days from 11 October 2027:

```
node cli.js 2027-10-11 3
```

The exit code is 1 for "avoid" and 2 when the date is wrong or outside the years covered.

## What it cannot do

- It does not include national public holidays. For those, [holidays](https://github.com/vacanza/holidays) and [workalendar](https://github.com/workalendar/workalendar) are very good.
- Some dates depend on seeing the moon, or differ between countries. dateclash marks these and warns you about the day on each side as well.
- No list can include everyone. For anything important, ask the people it affects.

## Adding a year or a holiday

Everything is in `data.js`, one line per holiday. Add the new dates and run `node --test` (written for Node 24). The tests work out Jewish, Islamic, Persian, Ethiopian, Easter and full-moon dates on their own and compare them with the table, so a typing mistake is caught.

There are no dependencies and no build step.

## Licence

[MIT](LICENSE)
