'use strict';
// One row per festival, holy day or fast. "dates" holds the first day in each year from 2027 to 2030.
//   level  3 = avoid (most people who observe it cannot come)
//          2 = take care (they can come, with changes)
//          1 = good to know
//   days   how long it lasts
//   sunset it begins at sunset the evening before
//   moon   the exact day can move by one, because it depends on seeing the moon or on local custom
// To add a year, add one date to each row and move LAST_DAY. test.js checks the dates by calculation.

const FIRST_DAY = '2027-01-01';
const LAST_DAY = '2030-12-31';

const OBSERVANCES = [
  { name: "New Year's Day", who: 'Everyone', level: 3, days: 1, note: 'A day off almost everywhere.', dates: ['2027-01-01', '2028-01-01', '2029-01-01', '2030-01-01'] },

  { name: 'Good Friday', who: 'Christian', level: 3, days: 1, note: 'A day off and a day of services in many countries.', dates: ['2027-03-26', '2028-04-14', '2029-03-30', '2030-04-19'] },
  { name: 'Easter Sunday', who: 'Christian', level: 3, days: 1, note: 'Church in the morning, family for the rest of the day. The Monday after is often a day off.', dates: ['2027-03-28', '2028-04-16', '2029-04-01', '2030-04-21'] },
  { name: 'Christmas Eve', who: 'Christian', level: 2, days: 1, note: 'The main family evening in much of Europe and Latin America.', dates: ['2027-12-24', '2028-12-24', '2029-12-24', '2030-12-24'] },
  { name: 'Christmas Day', who: 'Christian', level: 3, days: 1, note: 'A day off in most countries, and family time even for many who are not religious.', dates: ['2027-12-25', '2028-12-25', '2029-12-25', '2030-12-25'] },

  { name: 'Orthodox Christmas', who: 'Orthodox Christian', level: 3, days: 1, moon: true, note: 'Kept on 7 January in Serbia, Georgia, Egypt, Ethiopia and elsewhere.', dates: ['2027-01-07', '2028-01-07', '2029-01-07', '2030-01-07'] },
  { name: 'Orthodox Good Friday', who: 'Orthodox Christian', level: 3, days: 1, note: 'A day of fasting and services.', dates: ['2027-04-30', '2028-04-14', '2029-04-06', '2030-04-26'] },
  { name: 'Orthodox Easter', who: 'Orthodox Christian', level: 3, days: 1, note: 'The most important day of the Orthodox year. Services begin late the night before.', dates: ['2027-05-02', '2028-04-16', '2029-04-08', '2030-04-28'] },
  { name: 'Timkat', who: 'Ethiopian and Eritrean', level: 3, days: 1, sunset: true, note: 'Large outdoor processions that start the day before.', dates: ['2027-01-19', '2028-01-20', '2029-01-19', '2030-01-19'] },
  { name: 'Ethiopian New Year', who: 'Ethiopian and Eritrean', level: 3, days: 1, note: 'A family holiday, also called Enkutatash.', dates: ['2027-09-12', '2028-09-11', '2029-09-11', '2030-09-11'] },

  { name: 'Ramadan', who: 'Muslim', level: 2, days: 29, moon: true, note: 'Many people take no food or water from dawn to sunset. Avoid lunches, sports and events that run into sunset.', dates: ['2027-02-08', '2028-01-28', '2029-01-16', '2030-01-05', '2030-12-26'] },
  { name: 'Eid al-Fitr', who: 'Muslim', level: 3, days: 3, moon: true, note: 'The feast that ends Ramadan. The first day matters most.', dates: ['2027-03-09', '2028-02-26', '2029-02-14', '2030-02-04'] },
  { name: 'Eid al-Adha', who: 'Muslim', level: 3, days: 4, moon: true, note: 'The feast at the time of the Hajj. The first day matters most.', dates: ['2027-05-16', '2028-05-05', '2029-04-24', '2030-04-13'] },
  { name: 'Ashura', who: 'Muslim', level: 2, days: 1, moon: true, note: 'A day of mourning for Shia Muslims. Some Sunni Muslims fast.', dates: ['2027-06-15', '2028-06-03', '2029-05-23', '2030-05-13'] },
  { name: "The Prophet's Birthday", who: 'Muslim', level: 1, days: 1, moon: true, note: 'A public holiday in many Muslim countries. Not everyone marks it.', dates: ['2027-08-14', '2028-08-03', '2029-07-24', '2030-07-13'] },

  { name: 'Purim', who: 'Jewish', level: 1, days: 1, sunset: true, note: 'A festive day. Work is allowed, but evenings are often busy.', dates: ['2027-03-23', '2028-03-12', '2029-03-01', '2030-03-19'] },
  { name: 'Passover, first days', who: 'Jewish', level: 3, days: 2, sunset: true, note: 'No work or travel for those who observe. The family meal is on the evening before.', dates: ['2027-04-22', '2028-04-11', '2029-03-31', '2030-04-18'] },
  { name: 'Passover, middle days', who: 'Jewish', level: 1, days: 4, note: 'People can come, but cannot eat bread, pasta or most catering.', dates: ['2027-04-24', '2028-04-13', '2029-04-02', '2030-04-20'] },
  { name: 'Passover, last days', who: 'Jewish', level: 3, days: 2, sunset: true, note: 'No work or travel for those who observe.', dates: ['2027-04-28', '2028-04-17', '2029-04-06', '2030-04-24'] },
  { name: 'Shavuot', who: 'Jewish', level: 3, days: 2, sunset: true, note: 'No work or travel for those who observe.', dates: ['2027-06-11', '2028-05-31', '2029-05-20', '2030-06-07'] },
  { name: "Tisha B'Av", who: 'Jewish', level: 2, days: 1, sunset: true, note: 'A fast from sunset to nightfall the next day, with no food or water.', dates: ['2027-08-12', '2028-08-01', '2029-07-22', '2030-08-08'] },
  { name: 'Rosh Hashanah', who: 'Jewish', level: 3, days: 2, sunset: true, note: 'The Jewish New Year. Kept even by many who are not very religious.', dates: ['2027-10-02', '2028-09-21', '2029-09-10', '2030-09-28'] },
  { name: 'Yom Kippur', who: 'Jewish', level: 3, days: 1, sunset: true, note: 'The holiest day of the Jewish year: a 25-hour fast with no work, travel or phones.', dates: ['2027-10-11', '2028-09-30', '2029-09-19', '2030-10-07'] },
  { name: 'Sukkot, first days', who: 'Jewish', level: 3, days: 2, sunset: true, note: 'No work or travel for those who observe.', dates: ['2027-10-16', '2028-10-05', '2029-09-24', '2030-10-12'] },
  { name: 'Shemini Atzeret and Simchat Torah', who: 'Jewish', level: 3, days: 2, sunset: true, note: 'No work or travel for those who observe.', dates: ['2027-10-23', '2028-10-12', '2029-10-01', '2030-10-19'] },

  { name: 'Pongal and Makar Sankranti', who: 'Hindu', level: 2, days: 2, note: 'Harvest festival. In Tamil communities it is a major family holiday.', dates: ['2027-01-14', '2028-01-14', '2029-01-14', '2030-01-14'] },
  { name: 'Maha Shivaratri', who: 'Hindu', level: 2, days: 1, moon: true, note: 'Many people fast and stay up through the night.', dates: ['2027-03-06', '2028-02-23', '2029-02-11', '2030-03-02'] },
  { name: 'Holi', who: 'Hindu', level: 3, days: 1, moon: true, note: 'The festival of colours. Celebrations fill the morning.', dates: ['2027-03-22', '2028-03-11', '2029-03-01', '2030-03-20'] },
  { name: 'Dussehra', who: 'Hindu', level: 3, days: 1, moon: true, note: 'The end of Navaratri and Durga Puja.', dates: ['2027-10-09', '2028-09-27', '2029-10-16', '2030-10-06'] },
  { name: 'Diwali', who: 'Hindu', level: 3, days: 1, moon: true, note: 'The main night of a five-day festival, also kept by Sikhs and Jains. Families gather in the evening.', dates: ['2027-10-29', '2028-10-17', '2029-11-05', '2030-10-26'] },

  { name: 'Vaisakhi', who: 'Sikh', level: 3, days: 1, moon: true, note: 'The founding of the Khalsa, with services and processions.', dates: ['2027-04-14', '2028-04-14', '2029-04-14', '2030-04-14'] },
  { name: "Guru Nanak's Birthday", who: 'Sikh', level: 3, days: 1, moon: true, note: 'One of the most important Sikh holy days.', dates: ['2027-11-14', '2028-11-02', '2029-11-21', '2030-11-10'] },

  { name: 'Vesak', who: 'Buddhist', level: 3, days: 1, moon: true, note: 'The most important Buddhist day in South and Southeast Asia. Some countries choose a different full moon, so check locally.', dates: ['2027-05-20', '2028-05-08', '2029-05-27', '2030-05-17'] },
  { name: "Buddha's Birthday in East Asia", who: 'Buddhist', level: 2, days: 1, moon: true, note: 'A public holiday in South Korea, Hong Kong and Macau.', dates: ['2027-05-13', '2028-05-02', '2029-05-20', '2030-05-09'] },

  { name: 'Lunar New Year', who: 'Chinese, Korean and Vietnamese', level: 3, days: 3, sunset: true, moon: true, note: 'The biggest family holiday of the year. Many people travel for a week or more.', dates: ['2027-02-06', '2028-01-26', '2029-02-13', '2030-02-03'] },
  { name: 'Mid-Autumn Festival and Chuseok', who: 'Chinese, Korean and Vietnamese', level: 2, days: 1, moon: true, note: 'Family dinners in the evening. In Korea it is a three-day holiday.', dates: ['2027-09-15', '2028-10-03', '2029-09-22', '2030-09-12'] },

  { name: 'Nowruz', who: 'Iranian and Central Asian', level: 3, days: 2, moon: true, note: 'Persian New Year. In Iran, holidays last about two weeks.', dates: ['2027-03-21', '2028-03-20', '2029-03-20', '2030-03-21'] },
  { name: 'Sinhala and Tamil New Year', who: 'Sri Lankan and Tamil', level: 3, days: 2, moon: true, note: 'Most of Sri Lanka closes, and many people travel home.', dates: ['2027-04-13', '2028-04-12', '2029-04-13', '2030-04-13'] },
  { name: 'Songkran and Southeast Asian New Year', who: 'Thai, Lao, Khmer and Burmese', level: 3, days: 4, note: 'New Year in Thailand, Laos, Cambodia and Myanmar.', dates: ['2027-04-13', '2028-04-13', '2029-04-13', '2030-04-13'] },
];

// Things that happen every week. They never turn a date red; they are a reminder about timing.
const WEEKLY = [
  { weekday: 5, who: 'Muslim', note: 'Friday prayers are around midday. Leave a long lunch break.' },
  { weekday: 5, who: 'Jewish', note: 'Shabbat begins at sunset on Friday. Finish early.' },
  { weekday: 6, who: 'Jewish', note: 'Shabbat lasts until Saturday night. Observant Jews cannot travel or work.' },
  { weekday: 0, who: 'Christian', note: 'Many people go to church on Sunday morning.' },
];

if (typeof module !== 'undefined') module.exports = { OBSERVANCES, WEEKLY, FIRST_DAY, LAST_DAY };
