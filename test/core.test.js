'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');

const TODAY = '2026-12-26';

function fresh(items) {
  const s = C.emptyState();
  (items || []).forEach((d) => {
    const r = C.addItem(s, Object.assign({ dir: 'out', kind: 'thing', person: 'Karim', title: 'Book', date: '2026-12-01' }, d), TODAY);
    assert.ok(r.item, JSON.stringify(r.errors));
  });
  return s;
}

test('dates add up across months, years and leap days', () => {
  assert.equal(C.addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(C.diffDays('2026-03-01', '2026-02-27'), -2);
  assert.equal(C.addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(C.addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(C.shiftMonth('2026-01', -1), '2025-12');
  assert.ok(C.isISO('2028-02-29'));
  assert.ok(!C.isISO('2026-02-29'));
  assert.ok(!C.isISO('26/12/2026'));
});

test('amounts are read the way people type them, in any of the three languages', () => {
  assert.equal(C.parseAmount('5000'), 500000);
  assert.equal(C.parseAmount('5 000'), 500000);
  assert.equal(C.parseAmount('1,500'), 150000);
  assert.equal(C.parseAmount('1,5'), 150);
  assert.equal(C.parseAmount('1.500,50'), 150050);
  assert.equal(C.parseAmount('١٢٠٠٠'), 1200000);
  assert.equal(C.parseAmount('2k'), 200000);
  assert.equal(C.parseAmount('300 DA'), 30000);
  assert.ok(Number.isNaN(C.parseAmount('')));
  assert.ok(Number.isNaN(C.parseAmount('abc')));
  assert.equal(C.toInput(150050, 'EUR'), '1500.5');
  assert.equal(C.toInput(150050, 'DZD'), '1501');
});

test('new items are checked before they are kept', () => {
  const s = C.emptyState();
  let r = C.addItem(s, { dir: 'out', kind: 'thing', person: '  ', title: '' }, TODAY);
  assert.deepEqual(r.errors, { person: 'needPerson', title: 'needTitle' });
  r = C.addItem(s, { dir: 'in', kind: 'money', person: 'Amina', amount: 'abc' }, TODAY);
  assert.equal(r.errors.amount, 'needAmount');
  r = C.addItem(s, { dir: 'out', kind: 'thing', person: 'Karim', title: 'Drill', date: '2026-12-30' }, TODAY);
  assert.equal(r.errors.date, 'dateFuture');
  r = C.addItem(s, { dir: 'out', kind: 'thing', person: 'Karim', title: 'Drill', date: '2026-12-20', due: '2026-12-10' }, TODAY);
  assert.equal(r.errors.due, 'dueBeforeDate');
  r = C.addItem(s, { dir: 'sideways', kind: 'thing', person: 'Karim', title: 'Drill' }, TODAY);
  assert.equal(r.errors.dir, 'needDir');
  r = C.addItem(s, { dir: 'in', kind: 'money', person: '  amina   b ', amount: '3 000', currency: 'DZD' }, TODAY);
  assert.equal(r.item.amount, 300000);
  assert.equal(r.item.person, 'amina b');
  assert.equal(r.item.date, TODAY, 'the date defaults to today');
  assert.equal(r.item.category, 'money');
  assert.equal(s.items.length, 1);
});

test('repayments add up, cannot go past what is owed, and settle the loan', () => {
  const s = fresh([{ kind: 'money', title: '', amount: 500000, date: '2026-11-01' }]);
  const id = s.items[0].id;
  assert.equal(C.addPayment(s, id, 600000, '2026-11-10').error, 'tooMuch');
  assert.equal(C.addPayment(s, id, 100000, '2026-10-10').error, 'beforeLent');
  assert.equal(C.addPayment(s, id, 0, '2026-11-10').error, 'badAmount');
  assert.equal(C.addPayment(s, id, 200000, '2026-11-20').settled, false);
  assert.equal(C.left(s.items[0]), 300000);
  assert.equal(C.status(s.items[0], TODAY).key, 'noDate');
  const r = C.addPayment(s, id, 300000, '2026-12-05');
  assert.ok(r.settled);
  assert.equal(s.items[0].returned, '2026-12-05');
  assert.equal(C.status(s.items[0], TODAY).key, 'returned');
  // Removing a payment opens it again.
  C.removePayment(s, id, r.payment.id);
  assert.equal(s.items[0].returned, '');
  assert.equal(C.left(s.items[0]), 300000);
});

test('marking money as repaid records the rest as one payment, and reopening takes it back', () => {
  const s = fresh([{ kind: 'money', title: '', amount: 500000, date: '2026-11-01' }]);
  const id = s.items[0].id;
  C.addPayment(s, id, 100000, '2026-11-15');
  C.markReturned(s, id, '2026-12-20');
  assert.equal(C.paid(s.items[0]), 500000);
  assert.equal(s.items[0].returned, '2026-12-20');
  assert.ok(C.reopen(s, id));
  assert.equal(C.left(s.items[0]), 400000);
  assert.equal(s.items[0].returned, '');
});

test('each item knows whether it is overdue, due soon, open or back', () => {
  const s = fresh([
    { title: 'A', due: '2026-12-20' },
    { title: 'B', due: TODAY },
    { title: 'C', due: '2026-12-28' },
    { title: 'D', due: '2027-01-20' },
    { title: 'E' },
  ]);
  const keys = s.items.map((it) => C.status(it, TODAY).key);
  assert.deepEqual(keys, ['overdue', 'dueToday', 'dueSoon', 'open', 'noDate']);
  assert.equal(C.status(s.items[0], TODAY).days, -6);
  assert.equal(C.status(s.items[4], TODAY).out, 25);
  assert.equal(C.status(s.items[2], TODAY, 1).key, 'open', 'the "due soon" window can be changed');
  C.markReturned(s, s.items[0].id, '2026-12-22');
  const st = C.status(s.items[0], TODAY);
  assert.equal(st.key, 'returned');
  assert.equal(st.onTime, false);
  assert.equal(st.lateBy, 2);
  assert.equal(st.out, 21);
  assert.equal(C.markReturned(s, s.items[1].id, '2026-11-01').error, 'beforeLent');
});

test('the most pressing items come first', () => {
  const s = fresh([
    { title: 'later', due: '2027-02-01' },
    { title: 'old undated', date: '2026-10-01' },
    { title: 'very late', due: '2026-12-02' },
    { title: 'soon', due: '2026-12-27' },
    { title: 'late', due: '2026-12-20' },
    { title: 'new undated', date: '2026-12-20' },
  ]);
  assert.deepEqual(C.sortByUrgency(s.items, TODAY).map((x) => x.title), ['very late', 'late', 'soon', 'later', 'old undated', 'new undated']);
});

test('more time moves the date and counts how often it moved', () => {
  const s = fresh([{ due: '2026-12-20' }]);
  const id = s.items[0].id;
  C.extend(s, id, '2027-01-03');
  C.extend(s, id, '2027-01-10');
  assert.equal(s.items[0].due, '2027-01-10');
  assert.equal(s.items[0].extensions, 2);
  assert.equal(C.extend(s, id, '2026-01-01').error, 'badDate');
});

test('search and filters find items by what, who and notes', () => {
  const s = fresh([
    { title: 'Perceuse Bosch', person: 'Mehdi', dir: 'in' },
    { title: 'The Alchemist', person: 'Yasmine', notes: 'small tear on the cover' },
    { kind: 'money', title: '', amount: 10000, person: 'Sofiane' },
  ]);
  assert.equal(C.filterItems(s.items, { q: 'perceuse' }).length, 1);
  assert.equal(C.filterItems(s.items, { q: 'YASMINE' }).length, 1);
  assert.equal(C.filterItems(s.items, { q: 'tear' }).length, 1);
  assert.equal(C.filterItems(s.items, { dir: 'in' }).length, 1);
  assert.equal(C.filterItems(s.items, { kind: 'money' })[0].person, 'Sofiane');
  assert.equal(C.filterItems(s.items, {}).length, 3);
});

test('the summary counts what is out, what you hold and money both ways per currency', () => {
  const s = fresh([
    { title: 'A', due: '2026-12-01' },
    { title: 'B', dir: 'in' },
    { kind: 'money', title: '', amount: 500000, currency: 'DZD' },
    { kind: 'money', title: '', amount: 2000, currency: 'EUR' },
    { kind: 'money', title: '', amount: 300000, currency: 'DZD', dir: 'in', due: '2026-12-27' },
  ]);
  C.addPayment(s, s.items[2].id, 100000, '2026-12-10');
  const sum = C.summary(s, TODAY);
  assert.equal(sum.thingsOut, 1);
  assert.equal(sum.thingsIn, 1);
  assert.deepEqual(sum.owedToYou, { DZD: 400000, EUR: 2000 });
  assert.deepEqual(sum.youOwe, { DZD: 300000 });
  assert.equal(sum.overdue, 1);
  assert.equal(sum.dueSoon, 1);
  assert.equal(sum.open, 5);
});

test('people get one row each, with net money and how reliably things come back', () => {
  const s = fresh([
    { person: 'Karim', title: 'Controller', due: '2026-12-10', date: '2026-12-01' },
    { person: 'karim ', kind: 'money', title: '', amount: 500000 },
    { person: 'KARIM', kind: 'money', title: '', amount: 200000, dir: 'in' },
    { person: 'Karim', title: 'Tent', due: '2026-11-20', date: '2026-11-01' },
    { person: 'Karim', title: 'Jacket', due: '2026-11-20', date: '2026-11-01' },
    { person: 'Lina', title: 'Pan', dir: 'in' },
  ]);
  C.markReturned(s, s.items[3].id, '2026-11-18');
  C.markReturned(s, s.items[4].id, '2026-11-25');
  const ps = C.people(s, TODAY);
  assert.equal(ps.length, 2);
  const k = ps[0];
  assert.equal(k.key, 'karim');
  assert.equal(k.theyHave, 1);
  assert.equal(k.overdue, 1);
  assert.deepEqual(k.net, { DZD: 300000 });
  assert.deepEqual(k.owedToYou, { DZD: 500000 });
  assert.deepEqual(k.youOwe, { DZD: 200000 });
  assert.equal(k.onTimeRate, 0.5);
  assert.equal(k.avgDays, 21);
  assert.equal(ps[1].youHave, 1);
  assert.equal(C.itemsOf(s, 'karim').length, 5);
  assert.deepEqual(C.knownNames(s), ['Karim', 'Lina']);
  assert.deepEqual(C.stillWith(s, ' karim', TODAY), { count: 2, overdue: 1 });
  assert.equal(C.renamePerson(s, 'karim', 'Karim Benali'), 5);
  assert.equal(C.people(s, TODAY)[0].name, 'Karim Benali');
});

test('stats add up lending, returns on time and the longest loan', () => {
  const s = fresh([
    { title: 'Old book', date: '2026-06-01', category: 'book' },
    { title: 'Drill', date: '2026-11-01', due: '2026-11-15', category: 'tool' },
    { title: 'Saw', date: '2026-11-02', due: '2026-11-15', category: 'tool' },
    { title: 'Pan', dir: 'in', date: '2026-12-01' },
    { kind: 'money', title: '', amount: 100000, date: '2026-12-01' },
  ]);
  C.markReturned(s, s.items[1].id, '2026-11-10');
  C.markReturned(s, s.items[2].id, '2026-12-02');
  C.addPayment(s, s.items[4].id, 40000, '2026-12-10');
  const st = C.stats(s, TODAY);
  assert.equal(st.lent, 4);
  assert.equal(st.borrowed, 1);
  assert.equal(st.returned, 2);
  assert.equal(st.onTimeRate, 0.5);
  assert.equal(st.avgDays, 20);
  assert.equal(st.longest.title, 'Old book');
  assert.deepEqual(st.categories, { book: 1, tool: 2 });
  assert.deepEqual(st.moneyLent, { DZD: 100000 });
  assert.deepEqual(st.moneyBack, { DZD: 40000 });
  const months = C.monthly(s, TODAY, 12);
  assert.equal(months.length, 12);
  assert.equal(months[11].month, '2026-12');
  assert.deepEqual(months[10], { month: '2026-11', lent: 2, back: 1 });
  assert.equal(months[11].back, 1);
});

test('calendar export has one event per open due date, folded and escaped', () => {
  const s = fresh([
    { title: 'Drill, Bosch; 18V', due: '2027-01-05' },
    { title: 'Tent', due: '2027-01-06' },
    { title: 'No date' },
  ]);
  C.markReturned(s, s.items[1].id, '2026-12-20');
  const long = 'كتاب '.repeat(40);
  const ics = C.toICS(s, (it) => (it.title.startsWith('Drill') ? it.title : long), '2026-12-26T09:00:00.000Z');
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 1);
  assert.match(ics, /SUMMARY:Drill\\, Bosch\\; 18V/);
  assert.match(ics, /DTSTART;VALUE=DATE:20270105/);
  assert.match(ics, /DTEND;VALUE=DATE:20270106/);
  assert.match(ics, /DTSTAMP:20261226T090000Z/);
  assert.match(ics, /TRIGGER:-P1D/);
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, 'line too long: ' + line);
  const s2 = fresh([{ title: 'x', due: '2027-01-05' }]);
  const ics2 = C.toICS(s2, () => long, '2026-12-26T09:00:00Z');
  for (const line of ics2.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75);
  assert.equal(ics2.replace(/\r\n /g, '').match(/SUMMARY:(.*)/)[1], long);
});

test('CSV export quotes what needs quoting', () => {
  const s = fresh([{ title: 'Book, "signed"', notes: 'line1\nline2' }, { kind: 'money', title: '', amount: 150050, currency: 'EUR', dir: 'in' }]);
  const csv = C.toCSV(s);
  assert.match(csv, /^direction,kind,what/);
  assert.match(csv, /"Book, ""signed"""/);
  assert.match(csv, /borrowed,money,,Karim,money,1500.50,0.00,EUR/);
});

test('saved data is cleaned up on load, whatever was in it', () => {
  const s = C.load({
    settings: { currency: 'EUR', soonDays: 99 },
    items: [
      { id: 'a', dir: 'out', kind: 'thing', person: 'Karim', title: 'Book', date: '2026-12-01', due: '2026-11-01', category: 'weird' },
      { id: 'a', dir: 'out', kind: 'thing', person: 'Dup', title: 'Dup', date: '2026-12-01' },
      { id: 'b', dir: 'out', kind: 'money', person: 'Sofiane', amount: 1000, date: '2026-12-01', payments: [{ amount: 600, date: '2026-12-02' }, { amount: 600, date: '2026-12-03' }, { amount: 400, date: '2026-12-04' }] },
      { id: 'c', dir: 'up', kind: 'thing', person: 'X', title: 'Y', date: '2026-12-01' },
      { id: 'd', dir: 'in', kind: 'thing', person: '', title: 'Y', date: '2026-12-01' },
      { id: 'e', dir: 'in', kind: 'money', person: 'Z', amount: -5, date: '2026-12-01' },
      null, 'junk',
    ],
  });
  assert.equal(s.settings.currency, 'EUR');
  assert.equal(s.settings.soonDays, 3);
  assert.deepEqual(s.items.map((x) => x.id), ['a', 'b']);
  assert.equal(s.items[0].due, '', 'a due date before the loan is dropped');
  assert.equal(s.items[0].category, 'other');
  assert.equal(s.items[1].payments.length, 2, 'payments past the amount are dropped');
  assert.equal(s.items[1].returned, '2026-12-04');
  assert.deepEqual(C.load(null), C.emptyState());
  assert.deepEqual(C.load(JSON.parse(JSON.stringify(s))), s, 'loading twice changes nothing');
});

test('the category is guessed from what was typed, in all three languages', () => {
  assert.equal(C.guessCategory('Perceuse Bosch'), 'tool');
  assert.equal(C.guessCategory('The Alchemist (book)'), 'book');
  assert.equal(C.guessCategory('PS5 controller'), 'game');
  assert.equal(C.guessCategory('Tente 4 places'), 'camping');
  assert.equal(C.guessCategory('خيمة كبيرة'), 'camping');
  assert.equal(C.guessCategory('الكسكاس'), 'kitchen');
  assert.equal(C.guessCategory('Red carpet'), null, 'carpet is not a car');
  assert.equal(C.guessCategory('Phone charger'), 'tech');
  assert.equal(C.guessCategory(''), null);
});
