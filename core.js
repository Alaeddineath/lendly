/* Lendly core: things and money you lent or borrowed, who has what, when it is due,
   repayments, balances per person, and the numbers behind the stats.
   No access to the page, so it can be tested in Node.
   Amounts are whole cents (or centimes) everywhere, so sums never drift. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LendlyCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DAY = 86400000;

  var CURRENCIES = ['DZD', 'EUR', 'USD', 'GBP', 'MAD', 'TND', 'EGP', 'SAR', 'AED', 'QAR', 'TRY', 'CAD', 'CHF'];
  var DECIMALS = { DZD: 0, EGP: 2, MAD: 2, TND: 3, SAR: 2, AED: 2, QAR: 2, TRY: 2, CAD: 2, CHF: 2, EUR: 2, USD: 2, GBP: 2 };
  var DIRS = ['out', 'in'];           // out: you lent it. in: you borrowed it.
  var KINDS = ['thing', 'money'];
  var CATEGORIES = ['book', 'tool', 'game', 'tech', 'clothes', 'kitchen', 'sport', 'camping', 'baby', 'car', 'music', 'other'];
  var TONES = ['gentle', 'friendly', 'firm'];
  var QUICK_DUE = [3, 7, 14, 30];     // days, offered as one-tap due dates

  /* ---------- Dates ---------- */

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toDays(d) { var p = d.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / DAY); }
  function fromDays(n) { var x = new Date(n * DAY); return x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate()); }
  function addDays(d, n) { return fromDays(toDays(d) + n); }
  function diffDays(a, b) { return toDays(b) - toDays(a); }
  function isISO(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    return fromDays(toDays(s)) === s;
  }
  function localToday() { var x = new Date(); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); }
  function monthOf(d) { return d.slice(0, 7); }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  function addMonths(d, n) {
    var p = d.split('-'), y = +p[0], m = +p[1] - 1 + n;
    y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    return y + '-' + pad(m + 1) + '-' + pad(Math.min(+p[2], daysInMonth(y, m + 1)));
  }
  function shiftMonth(ym, n) { return addMonths(ym + '-01', n).slice(0, 7); }

  /* ---------- Money ---------- */

  function decimals(cur) { return cur in DECIMALS ? DECIMALS[cur] : 2; }

  // Reads what people type: "1 500", "1,500.50", "1.500,50", "١٥٠٠٫٥", "2k". Returns cents, or NaN.
  function parseAmount(text) {
    if (typeof text === 'number') return isFinite(text) ? Math.round(text * 100) : NaN;
    var s = String(text == null ? '' : text).trim();
    s = s.replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); })
      .replace(/\u066B/g, '.').replace(/\u066C/g, ',');
    s = s.replace(/[\s\u00A0\u202F'’]/g, '').replace(/[^\d.,kKmM-]/g, '');
    if (!s) return NaN;
    var mult = 1;
    if (/[kK]$/.test(s)) { mult = 1000; s = s.slice(0, -1); }
    else if (/[mM]$/.test(s)) { mult = 1000000; s = s.slice(0, -1); }
    if (!/^-?[\d.,]+$/.test(s)) return NaN;
    var lastDot = s.lastIndexOf('.'), lastComma = s.lastIndexOf(',');
    var dec = -1;
    if (lastDot >= 0 && lastComma >= 0) dec = Math.max(lastDot, lastComma);
    else {
      var sep = lastDot >= 0 ? '.' : lastComma >= 0 ? ',' : '';
      if (sep) {
        var parts = s.split(sep);
        // One separator followed by exactly 3 digits is a thousands mark ("1,500"), otherwise a decimal point.
        if (parts.length === 2 && parts[1].length !== 3) dec = s.lastIndexOf(sep);
        else if (parts.length === 2 && parts[0].replace('-', '') === '0') dec = s.lastIndexOf(sep);
      }
    }
    if (dec >= 0 && s.split(s[dec]).length > 2) return NaN;
    var whole = dec >= 0 ? s.slice(0, dec) : s, frac = dec >= 0 ? s.slice(dec + 1) : '';
    whole = whole.replace(/[.,]/g, '');
    if (/[.,]/.test(frac)) return NaN;
    var n = parseFloat((whole || '0') + '.' + (frac || '0'));
    if (!isFinite(n)) return NaN;
    return Math.round(n * mult * 100);
  }

  function toInput(cents, cur) {
    var d = decimals(cur);
    var v = cents / 100;
    return d === 0 ? String(Math.round(v)) : v.toFixed(d).replace(/\.?0+$/, '');
  }

  /* ---------- People ---------- */

  // "  karim  B. " and "Karim b." are the same person.
  function personKey(name) {
    return String(name || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
  }
  function cleanName(name) { return String(name || '').trim().replace(/\s+/g, ' ').slice(0, 60); }

  /* ---------- Items ---------- */

  var seq = 0;
  function uid() { return Date.now().toString(36) + (seq++).toString(36) + Math.random().toString(36).slice(2, 6); }

  function byId(state, id) { for (var i = 0; i < state.items.length; i++) if (state.items[i].id === id) return state.items[i]; return null; }

  function paid(item) {
    if (item.kind !== 'money') return 0;
    return (item.payments || []).reduce(function (s, p) { return s + p.amount; }, 0);
  }
  function left(item) { return item.kind === 'money' ? Math.max(0, item.amount - paid(item)) : 0; }
  function isOpen(item) { return !item.returned; }

  // Checks a new or edited item. Returns { errors: {field: key} } or { item }.
  function validate(data, today) {
    var errors = {};
    var dir = DIRS.indexOf(data.dir) >= 0 ? data.dir : null;
    var kind = KINDS.indexOf(data.kind) >= 0 ? data.kind : null;
    if (!dir) errors.dir = 'needDir';
    if (!kind) errors.kind = 'needKind';
    var person = cleanName(data.person);
    if (!person) errors.person = 'needPerson';
    var title = String(data.title || '').trim().slice(0, 80);
    if (kind === 'thing' && !title) errors.title = 'needTitle';
    var amount = 0;
    if (kind === 'money') {
      amount = typeof data.amount === 'number' ? data.amount : parseAmount(data.amount);
      if (!(amount > 0) || Math.round(amount) !== amount) errors.amount = 'needAmount';
      else if (data.paidSoFar && amount < data.paidSoFar) errors.amount = 'belowPaid';
    }
    var date = data.date || today;
    if (!isISO(date)) errors.date = 'badDate';
    else if (today && date > today) errors.date = 'dateFuture';
    var due = data.due || '';
    if (due && !isISO(due)) errors.due = 'badDate';
    else if (due && isISO(date) && due < date) errors.due = 'dueBeforeDate';
    if (Object.keys(errors).length) return { errors: errors };
    return {
      item: {
        dir: dir, kind: kind, person: person, title: title,
        category: kind === 'money' ? 'money' : (CATEGORIES.indexOf(data.category) >= 0 ? data.category : 'other'),
        amount: kind === 'money' ? amount : 0,
        currency: CURRENCIES.indexOf(data.currency) >= 0 ? data.currency : 'DZD',
        date: date, due: due, notes: String(data.notes || '').slice(0, 500)
      }
    };
  }

  function addItem(state, data, today) {
    var r = validate(data, today);
    if (r.errors) return r;
    var item = r.item;
    item.id = uid(); item.returned = ''; item.payments = []; item.extensions = 0; item.reminded = []; item.at = Date.now();
    state.items.push(item);
    return { item: item };
  }

  // A repayment on money. More than is left is refused; paying it all settles the loan.
  function addPayment(state, id, amount, date, note) {
    var item = byId(state, id);
    if (!item || item.kind !== 'money') return { error: 'noItem' };
    if (!(amount > 0) || Math.round(amount) !== amount) return { error: 'badAmount' };
    if (!isISO(date)) return { error: 'badDate' };
    if (date < item.date) return { error: 'beforeLent' };
    if (amount > left(item)) return { error: 'tooMuch' };
    var p = { id: uid(), amount: amount, date: date, note: String(note || '').slice(0, 120) };
    item.payments.push(p);
    item.payments.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    if (left(item) === 0) item.returned = lastPaymentDate(item);
    return { payment: p, settled: !!item.returned };
  }
  function lastPaymentDate(item) {
    var d = item.date;
    (item.payments || []).forEach(function (p) { if (p.date > d) d = p.date; });
    return d;
  }
  function removePayment(state, id, pid) {
    var item = byId(state, id);
    if (!item) return false;
    var before = item.payments.length;
    item.payments = item.payments.filter(function (p) { return p.id !== pid; });
    if (left(item) > 0) item.returned = '';
    return item.payments.length < before;
  }

  // Marks a thing as back (or money as fully repaid, which records the rest as one payment).
  function markReturned(state, id, date) {
    var item = byId(state, id);
    if (!item || item.returned) return { error: 'noItem' };
    if (!isISO(date)) return { error: 'badDate' };
    if (date < item.date) return { error: 'beforeLent' };
    if (item.kind === 'money') {
      var rest = left(item);
      if (rest > 0) item.payments.push({ id: uid(), amount: rest, date: date, note: '' });
      item.returned = lastPaymentDate(item);
    } else item.returned = date;
    return { item: item };
  }
  function reopen(state, id) {
    var item = byId(state, id);
    if (!item || !item.returned) return false;
    item.returned = '';
    if (item.kind === 'money' && left(item) === 0 && item.payments.length) item.payments.pop();
    return true;
  }

  // Gives more time. Counts how often the date moved, which the item page shows.
  function extend(state, id, due) {
    var item = byId(state, id);
    if (!item || item.returned) return { error: 'noItem' };
    if (!isISO(due) || due < item.date) return { error: 'badDate' };
    if (item.due && due !== item.due) item.extensions = (item.extensions || 0) + 1;
    item.due = due;
    return { item: item };
  }

  function noteReminder(state, id, date) {
    var item = byId(state, id);
    if (!item) return;
    item.reminded = (item.reminded || []).concat([date]).slice(-20);
  }

  /* ---------- Where each item stands ---------- */

  // returned, overdue, dueToday, dueSoon, open, noDate.
  function status(item, today, soonDays) {
    soonDays = soonDays == null ? 3 : soonDays;
    var out = { key: 'open', days: null, out: 0 };
    if (item.returned) {
      out.key = 'returned';
      out.out = Math.max(0, diffDays(item.date, item.returned));
      out.onTime = item.due ? item.returned <= item.due : null;
      out.lateBy = item.due && item.returned > item.due ? diffDays(item.due, item.returned) : 0;
      return out;
    }
    out.out = Math.max(0, diffDays(item.date, today));
    if (!item.due) { out.key = 'noDate'; return out; }
    var d = diffDays(today, item.due);
    out.days = d;
    if (d < 0) out.key = 'overdue';
    else if (d === 0) out.key = 'dueToday';
    else if (d <= soonDays) out.key = 'dueSoon';
    return out;
  }

  var URGENCY = { overdue: 0, dueToday: 1, dueSoon: 2, open: 3, noDate: 4, returned: 5 };
  // Most pressing first: overdue (longest late first), then by due date, then the oldest undated loans.
  function sortByUrgency(items, today, soonDays) {
    return items.slice().sort(function (a, b) {
      var sa = status(a, today, soonDays), sb = status(b, today, soonDays);
      if (URGENCY[sa.key] !== URGENCY[sb.key]) return URGENCY[sa.key] - URGENCY[sb.key];
      if (a.due && b.due && a.due !== b.due) return a.due < b.due ? -1 : 1;
      if (sa.key === 'returned') return a.returned > b.returned ? -1 : a.returned < b.returned ? 1 : 0;
      return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.at || 0) - (b.at || 0);
    });
  }

  // Search and filters. dir: '', out, in. kind: '', thing, money. q matches title, person, notes.
  function filterItems(items, f) {
    f = f || {};
    var q = personKey(f.q || '');
    return items.filter(function (it) {
      if (f.dir && it.dir !== f.dir) return false;
      if (f.kind && it.kind !== f.kind) return false;
      if (q) {
        var hay = personKey(it.title + ' ' + it.person + ' ' + it.notes);
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  /* ---------- Totals and people ---------- */

  function addTo(map, cur, cents) { if (cents) map[cur] = (map[cur] || 0) + cents; }

  // What is out with others and what you hold, for the home page.
  function summary(state, today, soonDays) {
    var s = { thingsOut: 0, thingsIn: 0, owedToYou: {}, youOwe: {}, overdue: 0, dueSoon: 0, open: 0 };
    state.items.forEach(function (it) {
      if (it.returned) return;
      s.open++;
      var st = status(it, today, soonDays).key;
      if (st === 'overdue') s.overdue++;
      if (st === 'dueToday' || st === 'dueSoon') s.dueSoon++;
      if (it.kind === 'thing') { if (it.dir === 'out') s.thingsOut++; else s.thingsIn++; }
      else addTo(it.dir === 'out' ? s.owedToYou : s.youOwe, it.currency, left(it));
    });
    return s;
  }

  // One row per person: what they have of yours, what you have of theirs, money both ways
  // (with the net per currency), and how reliably things come back.
  function people(state, today, soonDays) {
    var map = {};
    state.items.forEach(function (it) {
      var k = personKey(it.person);
      var p = map[k] || (map[k] = { key: k, name: it.person, last: '', theyHave: 0, youHave: 0, owedToYou: {}, youOwe: {}, net: {}, overdue: 0, open: 0, total: 0, returned: 0, onTime: 0, withDue: 0, daysOut: 0 });
      p.total++;
      if (it.date > p.last) { p.last = it.date; p.name = it.person; }
      var st = status(it, today, soonDays);
      if (it.returned) {
        p.returned++;
        p.daysOut += st.out;
        if (it.due && it.dir === 'out') { p.withDue++; if (st.onTime) p.onTime++; }
        return;
      }
      p.open++;
      if (st.key === 'overdue') p.overdue++;
      if (it.kind === 'thing') { if (it.dir === 'out') p.theyHave++; else p.youHave++; }
      else {
        var l = left(it);
        if (it.dir === 'out') { addTo(p.owedToYou, it.currency, l); addTo(p.net, it.currency, l); }
        else { addTo(p.youOwe, it.currency, l); addTo(p.net, it.currency, -l); }
      }
    });
    return Object.keys(map).map(function (k) {
      var p = map[k];
      p.onTimeRate = p.withDue ? p.onTime / p.withDue : null;
      p.avgDays = p.returned ? Math.round(p.daysOut / p.returned) : null;
      return p;
    }).sort(function (a, b) {
      if ((b.overdue > 0) !== (a.overdue > 0)) return b.overdue - a.overdue;
      if (b.open !== a.open) return b.open - a.open;
      return a.last < b.last ? 1 : a.last > b.last ? -1 : 0;
    });
  }

  function itemsOf(state, key) { return state.items.filter(function (it) { return personKey(it.person) === key; }); }

  // Renames a person on every item, so typos can be fixed or two spellings merged.
  function renamePerson(state, key, name) {
    name = cleanName(name);
    if (!name) return 0;
    var n = 0;
    state.items.forEach(function (it) { if (personKey(it.person) === key) { it.person = name; n++; } });
    return n;
  }

  // Names already used, most used first, for the name suggestions in the form.
  function knownNames(state) {
    var count = {}, name = {};
    state.items.forEach(function (it) { var k = personKey(it.person); count[k] = (count[k] || 0) + 1; name[k] = it.person; });
    return Object.keys(count).sort(function (a, b) { return count[b] - count[a] || (a < b ? -1 : 1); }).map(function (k) { return name[k]; });
  }

  // What this person still has of yours, for the warning when you lend to them again.
  function stillWith(state, name, today, soonDays) {
    var k = personKey(name);
    var open = state.items.filter(function (it) { return !it.returned && it.dir === 'out' && personKey(it.person) === k; });
    return { count: open.length, overdue: open.filter(function (it) { return status(it, today, soonDays).key === 'overdue'; }).length };
  }

  /* ---------- Stats ---------- */

  function stats(state, today) {
    var r = { lent: 0, borrowed: 0, returned: 0, onTime: 0, withDue: 0, daysOut: 0, longest: null, categories: {}, moneyLent: {}, moneyBack: {} };
    state.items.forEach(function (it) {
      if (it.dir === 'out') r.lent++; else r.borrowed++;
      if (it.dir === 'out' && it.kind === 'thing') r.categories[it.category] = (r.categories[it.category] || 0) + 1;
      if (it.dir === 'out' && it.kind === 'money') { addTo(r.moneyLent, it.currency, it.amount); addTo(r.moneyBack, it.currency, paid(it)); }
      var st = status(it, today);
      if (it.returned) {
        r.returned++; r.daysOut += st.out;
        if (it.due) { r.withDue++; if (st.onTime) r.onTime++; }
      } else if (it.dir === 'out' && (!r.longest || it.date < r.longest.date)) r.longest = it;
    });
    r.onTimeRate = r.withDue ? r.onTime / r.withDue : null;
    r.avgDays = r.returned ? Math.round(r.daysOut / r.returned) : null;
    return r;
  }

  // Things lent and given back, per month for the last n months (oldest first).
  function monthly(state, today, n) {
    n = n || 12;
    var cur = monthOf(today), out = [], at = {};
    for (var i = n - 1; i >= 0; i--) { var m = shiftMonth(cur, -i); at[m] = out.length; out.push({ month: m, lent: 0, back: 0 }); }
    state.items.forEach(function (it) {
      var a = at[monthOf(it.date)];
      if (a != null) out[a].lent++;
      if (it.returned) { var b = at[monthOf(it.returned)]; if (b != null) out[b].back++; }
    });
    return out;
  }

  /* ---------- Export ---------- */

  function icsText(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  // Splits long lines at 75 octets as the calendar format asks, without cutting a character in two.
  function icsFold(line) {
    var out = [], cur = '', bytes = 0;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      var code = line.charCodeAt(i);
      if (code >= 0xD800 && code <= 0xDBFF && i + 1 < line.length) { ch += line[++i]; }
      var b = encodeURIComponent(ch).replace(/%[0-9A-F]{2}/g, 'x').length;
      if (bytes + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; bytes = 0; }
      cur += ch; bytes += b;
    }
    out.push(cur);
    return out.join('\r\n ');
  }
  // One all-day event on each open item's due date, with an alert the day before.
  // summaryOf(item) gives the event's title in the reader's language.
  function toICS(state, summaryOf, stamp) {
    var now = (stamp || new Date().toISOString()).replace(/[-:]/g, '').replace(/\.\d+/, '').slice(0, 15) + 'Z';
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lendly//EN', 'CALSCALE:GREGORIAN'];
    state.items.filter(function (it) { return !it.returned && it.due; }).forEach(function (it) {
      var d = it.due.replace(/-/g, '');
      lines.push('BEGIN:VEVENT', 'UID:' + it.id + '@lendly', 'DTSTAMP:' + now, 'DTSTART;VALUE=DATE:' + d,
        'DTEND;VALUE=DATE:' + addDays(it.due, 1).replace(/-/g, ''), icsFold('SUMMARY:' + icsText(summaryOf(it))),
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-P1D', icsFold('DESCRIPTION:' + icsText(summaryOf(it))), 'END:VALARM', 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }

  function toCSV(state) {
    var q = function (v) { v = String(v == null ? '' : v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var rows = [['direction', 'kind', 'what', 'person', 'category', 'amount', 'paid back', 'currency', 'date', 'due', 'returned', 'notes']];
    state.items.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }).forEach(function (it) {
      var d = decimals(it.currency);
      rows.push([it.dir === 'out' ? 'lent' : 'borrowed', it.kind, it.title, it.person, it.category,
        it.kind === 'money' ? (it.amount / 100).toFixed(d) : '', it.kind === 'money' ? (paid(it) / 100).toFixed(d) : '',
        it.kind === 'money' ? it.currency : '', it.date, it.due, it.returned, it.notes]);
    });
    return rows.map(function (r) { return r.map(q).join(','); }).join('\n') + '\n';
  }

  /* ---------- Guessing the category from what was typed ---------- */

  var WORDS = {
    book: ['book', 'novel', 'comic', 'manga', 'livre', 'roman', 'bd', 'bouquin', 'كتاب', 'رواية', 'مجلة', 'quran', 'coran', 'مصحف'],
    tool: ['drill', 'hammer', 'saw', 'ladder', 'screwdriver', 'wrench', 'tool', 'perceuse', 'marteau', 'scie', 'échelle', 'echelle', 'tournevis', 'clé', 'outil', 'meuleuse', 'مثقاب', 'مطرقة', 'منشار', 'سلم', 'مفك', 'عدة', 'مفتاح'],
    game: ['game', 'controller', 'console', 'ps4', 'ps5', 'playstation', 'xbox', 'switch', 'lego', 'puzzle', 'jeu', 'manette', 'لعبة', 'العاب', 'ألعاب', 'يد التحكم', 'بلايستيشن'],
    tech: ['laptop', 'charger', 'cable', 'phone', 'tablet', 'camera', 'usb', 'disk', 'drive', 'projector', 'mouse', 'ordinateur', 'pc', 'chargeur', 'câble', 'téléphone', 'telephone', 'tablette', 'appareil photo', 'disque', 'clé usb', 'projecteur', 'souris', 'هاتف', 'حاسوب', 'شاحن', 'كاميرا', 'كابل', 'لوحة', 'قرص'],
    clothes: ['jacket', 'coat', 'dress', 'suit', 'shirt', 'scarf', 'shoes', 'tie', 'veste', 'manteau', 'robe', 'costume', 'chemise', 'écharpe', 'chaussures', 'cravate', 'burnous', 'karakou', 'caftan', 'جاكيت', 'معطف', 'فستان', 'بدلة', 'قميص', 'قفطان', 'برنوس', 'حذاء', 'كاراكو'],
    kitchen: ['pan', 'pot', 'blender', 'mixer', 'plates', 'tray', 'oven', 'couscoussier', 'tajine', 'poêle', 'marmite', 'mixeur', 'assiettes', 'plateau', 'four', 'cocotte', 'قدر', 'طاجين', 'كسكاس', 'خلاط', 'مقلاة', 'صينية', 'فرن', 'صحون', 'طنجرة'],
    sport: ['ball', 'bike', 'bicycle', 'racket', 'dumbbell', 'skates', 'ballon', 'vélo', 'velo', 'raquette', 'haltère', 'haltere', 'patins', 'كرة', 'دراجة', 'مضرب', 'أثقال', 'اثقال'],
    camping: ['tent', 'sleeping bag', 'cooler', 'camping', 'tente', 'sac de couchage', 'glacière', 'glaciere', 'خيمة', 'تخييم', 'كيس نوم'],
    baby: ['stroller', 'car seat', 'crib', 'baby', 'pram', 'poussette', 'siège auto', 'siege auto', 'lit bébé', 'bébé', 'bebe', 'عربة أطفال', 'عربة اطفال', 'رضيع', 'سرير'],
    car: ['car', 'jack', 'jumper', 'trailer', 'roof box', 'voiture', 'cric', 'remorque', 'câbles de démarrage', 'سيارة', 'رافعة', 'مقطورة'],
    music: ['guitar', 'piano', 'violin', 'oud', 'darbouka', 'drum', 'mandole', 'guitare', 'violon', 'tambour', 'عود', 'قيثارة', 'كمان', 'دربوكة', 'طبل', 'مندول', 'بيانو']
  };
  // Looks for a known word in the title, as a whole word, so "carpet" is not a car.
  function guessCategory(title) {
    var t = ' ' + String(title || '').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ') + ' ';
    var best = null, bestAt = Infinity;
    Object.keys(WORDS).forEach(function (cat) {
      WORDS[cat].forEach(function (w) {
        var at = t.indexOf(' ' + w + ' ');
        if (at < 0 && /[\u0600-\u06FF]/.test(w)) at = t.indexOf(' ال' + w + ' ');
        if (at >= 0 && at < bestAt) { best = cat; bestAt = at; }
      });
    });
    return best;
  }

  /* ---------- Saved data ---------- */

  function emptyState() {
    return { version: 1, items: [], settings: { currency: 'DZD', soonDays: 3 } };
  }

  // Makes saved data safe to use, whatever version or hand edits it went through.
  function load(raw) {
    var s = emptyState();
    if (!raw || typeof raw !== 'object') return s;
    var st = raw.settings || {};
    if (CURRENCIES.indexOf(st.currency) >= 0) s.settings.currency = st.currency;
    if (st.soonDays >= 1 && st.soonDays <= 14) s.settings.soonDays = Math.round(st.soonDays);
    var ids = {};
    (Array.isArray(raw.items) ? raw.items : []).forEach(function (it) {
      if (!it || typeof it !== 'object' || !it.id || ids[it.id]) return;
      if (DIRS.indexOf(it.dir) < 0 || KINDS.indexOf(it.kind) < 0 || !isISO(it.date)) return;
      var person = cleanName(it.person);
      if (!person) return;
      var out = {
        id: String(it.id), dir: it.dir, kind: it.kind, person: person, title: String(it.title || '').slice(0, 80),
        category: it.kind === 'money' ? 'money' : (CATEGORIES.indexOf(it.category) >= 0 ? it.category : 'other'),
        amount: 0, currency: CURRENCIES.indexOf(it.currency) >= 0 ? it.currency : s.settings.currency,
        date: it.date, due: isISO(it.due) && it.due >= it.date ? it.due : '', returned: isISO(it.returned) && it.returned >= it.date ? it.returned : '',
        notes: String(it.notes || '').slice(0, 500), payments: [], extensions: Math.max(0, Math.round(+it.extensions || 0)),
        reminded: (Array.isArray(it.reminded) ? it.reminded : []).filter(isISO).slice(-20), at: +it.at || 0
      };
      if (it.kind === 'thing' && !out.title) return;
      if (it.kind === 'money') {
        out.amount = Math.round(+it.amount || 0);
        if (!(out.amount > 0)) return;
        var sum = 0;
        (Array.isArray(it.payments) ? it.payments : []).forEach(function (p) {
          if (!p || !isISO(p.date) || !(p.amount > 0) || Math.round(p.amount) !== p.amount || sum + p.amount > out.amount) return;
          sum += p.amount;
          out.payments.push({ id: String(p.id || uid()), amount: p.amount, date: p.date, note: String(p.note || '').slice(0, 120) });
        });
        out.payments.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
        out.returned = sum >= out.amount ? lastPaymentDate(out) : '';
      }
      ids[out.id] = true;
      s.items.push(out);
    });
    return s;
  }

  function removeItem(state, id) { state.items = state.items.filter(function (it) { return it.id !== id; }); }

  return {
    CURRENCIES: CURRENCIES, DIRS: DIRS, KINDS: KINDS, CATEGORIES: CATEGORIES, TONES: TONES, QUICK_DUE: QUICK_DUE,
    toDays: toDays, fromDays: fromDays, addDays: addDays, diffDays: diffDays, isISO: isISO, localToday: localToday,
    monthOf: monthOf, addMonths: addMonths, shiftMonth: shiftMonth,
    decimals: decimals, parseAmount: parseAmount, toInput: toInput,
    personKey: personKey, cleanName: cleanName, uid: uid, byId: byId, paid: paid, left: left, isOpen: isOpen,
    validate: validate, addItem: addItem, addPayment: addPayment, removePayment: removePayment,
    markReturned: markReturned, reopen: reopen, extend: extend, noteReminder: noteReminder,
    status: status, sortByUrgency: sortByUrgency, filterItems: filterItems,
    summary: summary, people: people, itemsOf: itemsOf, renamePerson: renamePerson, knownNames: knownNames, stillWith: stillWith,
    guessCategory: guessCategory, stats: stats, monthly: monthly, toICS: toICS, toCSV: toCSV, emptyState: emptyState, load: load, removeItem: removeItem
  };
});
