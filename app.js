/* Lendly: the page. Reads and draws state, handles forms, reminders and undo. */
(function () {
  'use strict';

  var C = window.LendlyCore;
  var I = window.LendlyI18n;
  var DATA_KEY = 'lendly.data';
  var PREFS_KEY = 'lendly.prefs';
  var IN_TONES = ['returning', 'moreTime'];

  var state = C.emptyState();
  var prefs = { lang: null, theme: 'system' };
  var lang = 'en';
  var undoStack = [];
  var ui = { q: '', filter: '', histQ: '' };
  var toastTimer = null;
  var lastFocus = null;

  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  function t(key, vars) { return I.t(lang, key, vars); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function today() { return C.localToday(); }
  function soon() { return state.settings.soonDays; }
  function fld(form, name) { return form.querySelector('[name="' + name + '"]'); }
  function locale() { return I.LANGS[lang].locale; }

  /* ---------- Saving ---------- */

  function save() {
    try { localStorage.setItem(DATA_KEY, JSON.stringify(state)); return true; }
    catch (e) { toast(t('saveFailed')); return false; }
  }
  function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {} }

  function loadAll() {
    try { prefs = Object.assign(prefs, JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')); } catch (e) {}
    try { state = C.load(JSON.parse(localStorage.getItem(DATA_KEY) || 'null')); } catch (e) { state = C.emptyState(); }
    lang = I.LANGS[prefs.lang] ? prefs.lang : I.detect(navigator.languages || [navigator.language || 'en']);
  }

  // Every change goes through here, so it can be undone. fn may return a message that replaces the default.
  function change(message, fn) {
    undoStack.push(JSON.stringify(state));
    if (undoStack.length > 30) undoStack.shift();
    var out = fn();
    save();
    render();
    var msg = typeof out === 'string' ? out : message;
    if (msg) toast(msg, true);
  }

  function undo() {
    var prev = undoStack.pop();
    if (!prev) return;
    state = C.load(JSON.parse(prev));
    save();
    render();
    toast(t('undone'));
  }

  /* ---------- Words for things ---------- */

  function fmtMoney(cents, cur) {
    var d = C.decimals(cur);
    try {
      return new Intl.NumberFormat(locale(), { style: 'currency', currency: cur, minimumFractionDigits: d, maximumFractionDigits: d }).format(cents / 100);
    } catch (e) { return (cents / 100).toFixed(d) + ' ' + cur; }
  }
  function fmtPct(f) { try { return new Intl.NumberFormat(locale(), { style: 'percent', maximumFractionDigits: 0 }).format(f); } catch (e) { return Math.round(f * 100) + '%'; } }
  function fmtNum(n) { try { return new Intl.NumberFormat(locale()).format(n); } catch (e) { return String(n); } }
  function fmtDate(d, opts) {
    var p = d.split('-');
    var date = new Date(+p[0], +p[1] - 1, +p[2]);
    var sameYear = +p[0] === new Date().getFullYear();
    try { return new Intl.DateTimeFormat(locale(), opts || (sameYear ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' })).format(date); }
    catch (e) { return d; }
  }
  function fmtLong(d) { return fmtDate(d, { day: 'numeric', month: 'long', year: 'numeric' }); }
  function fmtMonth(ym) { return fmtDate(ym + '-01', { month: 'short' }); }
  function moneyMap(map) {
    var keys = Object.keys(map).filter(function (k) { return map[k]; });
    return keys.map(function (k) { return fmtMoney(map[k], k); }).join(' + ');
  }
  // The name the item goes by: its title, or the amount for money.
  function what(it) { return it.kind === 'money' ? fmtMoney(it.amount, it.currency) : it.title; }
  function firstName(name) { return String(name).split(' ')[0]; }
  function ago(days) { return days <= 0 ? t('agoToday') : t('agoN', { n: days }); }

  // A short line for the status pill.
  function dueText(st) {
    switch (st.key) {
      case 'overdue': return t('lateN', { n: -st.days });
      case 'dueToday': return t('dueToday');
      case 'dueSoon': return st.days === 1 ? t('dueTomorrow') : t('dueInN', { n: st.days });
      case 'returned': return t('returnedPill');
      case 'noDate': return t('noDate');
      default: return t('dueInN', { n: st.days });
    }
  }
  function pill(it, st) { return '<span class="pill s-' + st.key + '">' + esc(dueText(st)) + '</span>'; }

  /* ---------- Drawings ---------- */

  var ICON_PATHS = {
    book: '<path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h9M9 8h5"/>',
    tool: '<path d="M14.5 6.5a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-2-2z"/><path d="M15 4l5 5"/>',
    game: '<path d="M7 8h10a4 4 0 0 1 4 4.5l-.6 4a2.5 2.5 0 0 1-4.4 1.2L14.5 16h-5L8 17.7a2.5 2.5 0 0 1-4.4-1.2l-.6-4A4 4 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="16" cy="11.5" r=".7" fill="currentColor"/><circle cx="17.5" cy="13.5" r=".7" fill="currentColor"/>',
    tech: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2.5 19h19M10 19l.5-3h3l.5 3"/>',
    clothes: '<path d="M9 3l3 2 3-2 5 3-2 4-2-1v12H8V9l-2 1-2-4z"/>',
    kitchen: '<path d="M4 11h16v2a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7z"/><path d="M2 11h20M9 7c0-1.5 1-1.5 1-3M13 7c0-1.5 1-1.5 1-3"/>',
    sport: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17M6 6c3.5 3 3.5 9 0 12M18 6c-3.5 3-3.5 9 0 12"/>',
    camping: '<path d="M3 20L12 4l9 16z"/><path d="M12 4v16M9 20l3-6 3 6"/>',
    baby: '<circle cx="8" cy="19" r="1.8"/><circle cx="17" cy="19" r="1.8"/><path d="M4 6h2l2 9h10l2-6H7.5"/><path d="M13 9V4a5 5 0 0 1 5 5"/>',
    car: '<path d="M4 16v-4l2-5h12l2 5v4z"/><path d="M4 12h16"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    other: '<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>',
    money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6.5 9.5v5M17.5 9.5v5"/>'
  };
  function iconSvg(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (ICON_PATHS[name] || ICON_PATHS.other) + '</svg>';
  }
  function badge(it, big) { return '<span class="gicon d-' + it.dir + (big ? ' big' : '') + '">' + iconSvg(it.kind === 'money' ? 'money' : it.category) + '</span>'; }
  var SVG = {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 10h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19L19 5M10 5h9v9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    in: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 5L5 19M14 19H5v-9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
  };

  var AVATAR_HUES = [168, 32, 12, 268, 205, 140, 335, 220];
  function avatar(name, big) {
    var parts = String(name).trim().split(/\s+/);
    var ini = (parts[0] || '?').charAt(0) + (parts.length > 1 ? parts[parts.length - 1].charAt(0) : '');
    var h = 0;
    for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    return '<span class="avatar' + (big ? ' big' : '') + '" style="--h:' + AVATAR_HUES[h % AVATAR_HUES.length] + '" aria-hidden="true">' + esc(ini.toLocaleUpperCase()) + '</span>';
  }

  function bar(frac, cls) { return '<div class="pbar ' + (cls || '') + '"><span style="width:' + (Math.max(0, Math.min(1, frac)) * 100).toFixed(1) + '%"></span></div>'; }
  function tile(value, label, cls) { return '<div class="tile ' + (cls || '') + '"><strong>' + esc(value) + '</strong><span>' + esc(label) + '</span></div>'; }

  /* ---------- Rendering ---------- */

  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/');
    if (parts[0] === 'item' && parts[1]) return { name: 'item', id: decodeURIComponent(parts[1]) };
    if (parts[0] === 'person' && parts[1]) return { name: 'person', key: decodeURIComponent(parts[1]) };
    if (['people', 'stats'].indexOf(parts[0]) >= 0) return { name: parts[0] };
    return { name: 'home' };
  }

  function applyLang() {
    var L = I.LANGS[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = L.dir;
    document.title = t('pageTitle');
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-title]').forEach(function (el) { el.title = t(el.getAttribute('data-i18n-title')); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    $('#lang').innerHTML = Object.keys(I.LANGS).map(function (k) {
      return '<option value="' + k + '"' + (k === lang ? ' selected' : '') + '>' + I.LANGS[k].name + '</option>';
    }).join('');
    $('#add-btn span').textContent = t('newItem');
  }

  function applyTheme() {
    if (prefs.theme === 'light' || prefs.theme === 'dark') document.documentElement.dataset.theme = prefs.theme;
    else delete document.documentElement.dataset.theme;
  }

  function render() {
    var r = route();
    var view = $('#view');
    var active = r.name === 'item' ? 'home' : r.name === 'person' ? 'people' : r.name;
    $$('.tabs a').forEach(function (a) {
      var on = a.getAttribute('data-route') === active;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var has = state.items.length > 0;
    $('#add-btn').hidden = !has || r.name === 'item';
    if (!has) view.innerHTML = renderWelcome();
    else if (r.name === 'item') view.innerHTML = renderItem(r.id);
    else if (r.name === 'person') view.innerHTML = renderPerson(r.key);
    else if (r.name === 'people') view.innerHTML = renderPeople();
    else if (r.name === 'stats') view.innerHTML = renderStats();
    else view.innerHTML = renderHome();
    view.setAttribute('data-view', r.name);
  }

  function renderWelcome() {
    var demo = [{ dir: 'out', kind: 'thing', category: 'book' }, { dir: 'in', kind: 'thing', category: 'tool' }, { dir: 'out', kind: 'money' }];
    return '<section class="welcome">' +
      '<div class="welcome-art">' + demo.map(function (it, i) { return '<div class="w-coin w' + i + '">' + badge(it, true) + '</div>'; }).join('') + '</div>' +
      '<h1>' + esc(t('welcomeTitle')) + '</h1><p class="lead">' + esc(t('welcomeHint')) + '</p>' +
      '<ul class="pitch">' + [1, 2, 3, 4].map(function (i) { return '<li>' + esc(t('pitch' + i)) + '</li>'; }).join('') + '</ul>' +
      '<div class="row center"><button class="btn primary" data-act="new">' + esc(t('addFirst')) + '</button>' +
      '<button class="btn" data-act="sample">' + esc(t('trySample')) + '</button></div>' +
      '<p class="muted small">' + esc(t('privacyNote')) + '</p></section>';
  }

  function cardFor(it, d, opts) {
    opts = opts || {};
    var st = C.status(it, d, soon());
    var sub = t(it.dir === 'out' ? 'lentTo' : 'borrowedFrom', { name: it.person }) + ' · ' +
      (it.returned ? t('backOn', { date: fmtDate(it.returned) }) : ago(st.out));
    var money = '';
    if (it.kind === 'money' && !it.returned) {
      var p = C.paid(it);
      money = bar(p / it.amount, 'd-' + it.dir) + '<small class="muted">' + esc(p ? t('backOf', { paid: fmtMoney(p, it.currency), amount: fmtMoney(it.amount, it.currency) }) : t('nothingBack')) + '</small>';
    }
    var title = it.kind === 'money' ? fmtMoney(it.returned ? it.amount : C.left(it), it.currency) : it.title;
    var quick = '';
    if (!it.returned && !opts.noQuick) {
      if (it.kind === 'money') quick += '<button class="quick" data-act="pay" data-id="' + esc(it.id) + '" title="' + esc(t('addPayment')) + '" aria-label="' + esc(t('addPaymentFor', { what: what(it), name: it.person })) + '">' + SVG.plus + '</button>';
      else quick += '<button class="quick" data-act="quick-return" data-id="' + esc(it.id) + '" title="' + esc(t(it.dir === 'out' ? 'markBack' : 'markGivenBack')) + '" aria-label="' + esc(t(it.dir === 'out' ? 'markBackFor' : 'markGivenBackFor', { what: it.title, name: it.person })) + '">' + SVG.check + '</button>';
      quick += '<button class="quick ghost" data-act="remind" data-id="' + esc(it.id) + '" title="' + esc(t(it.dir === 'out' ? 'remind' : 'message')) + '" aria-label="' + esc(t(it.dir === 'out' ? 'remindFor' : 'messageFor', { name: it.person, what: what(it) })) + '">' + SVG.chat + '</button>';
    }
    return '<li><a class="card s-' + st.key + '" href="#/item/' + encodeURIComponent(it.id) + '">' +
      '<div class="card-top">' + badge(it) + '<div class="card-title"><strong>' + esc(title) + '</strong><small>' + esc(sub) + '</small></div>' + pill(it, st) + '</div>' +
      money + '</a>' + (quick ? '<div class="quicks">' + quick + '</div>' : '') + '</li>';
  }

  function renderHome() {
    var d = today();
    var sum = C.summary(state, d, soon());
    var h = '<div class="page-head"><div><h1>' + esc(t('homeTitle')) + '</h1><p class="muted">' + esc(t('openN', { n: sum.open })) + '</p></div></div>';
    h += '<div class="hero-sum">' +
      '<a class="side d-out" href="#/" data-act="filter" data-f="out">' + '<span class="side-ic">' + SVG.out + '</span><div><span class="muted">' + esc(t('outWithOthers')) + '</span>' +
      '<strong>' + esc(t('thingsN', { n: sum.thingsOut })) + '</strong>' + (moneyMap(sum.owedToYou) ? '<span>' + esc(t('owedToYou', { amount: moneyMap(sum.owedToYou) })) + '</span>' : '') + '</div></a>' +
      '<a class="side d-in" href="#/" data-act="filter" data-f="in">' + '<span class="side-ic">' + SVG.in + '</span><div><span class="muted">' + esc(t('withYou')) + '</span>' +
      '<strong>' + esc(t('thingsN', { n: sum.thingsIn })) + '</strong>' + (moneyMap(sum.youOwe) ? '<span>' + esc(t('youOweAmount', { amount: moneyMap(sum.youOwe) })) + '</span>' : '') + '</div></a></div>';
    if (sum.overdue || sum.dueSoon) {
      h += '<p class="alert' + (sum.overdue ? ' bad' : '') + '">' + esc([sum.overdue ? t('overdueN', { n: sum.overdue }) : '', sum.dueSoon ? t('dueSoonN', { n: sum.dueSoon }) : ''].filter(Boolean).join(' · ')) + '</p>';
    }
    h += '<div class="toolbar"><label class="search"><span class="sr">' + esc(t('search')) + '</span>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<input type="search" id="q" value="' + esc(ui.q) + '" placeholder="' + esc(t('searchPh')) + '" autocomplete="off"></label>' +
      '<div class="chips" role="group" aria-label="' + esc(t('filter')) + '">' + ['', 'out', 'in', 'money'].map(function (f) {
        return '<button class="chip' + (ui.filter === f ? ' on' : '') + '" data-act="filter" data-f="' + f + '" aria-pressed="' + (ui.filter === f) + '">' + esc(t('filter_' + (f || 'all'))) + '</button>';
      }).join('') + '</div></div>';
    h += '<div id="home-list">' + homeList(d) + '</div>';
    return h;
  }

  function homeList(d) {
    var f = { q: ui.q, dir: ui.filter === 'out' || ui.filter === 'in' ? ui.filter : '', kind: ui.filter === 'money' ? 'money' : '' };
    var open = C.sortByUrgency(C.filterItems(state.items.filter(C.isOpen), f), d, soon());
    var groups = { now: [], soon: [], later: [], undated: [] };
    open.forEach(function (it) {
      var k = C.status(it, d, soon()).key;
      groups[k === 'overdue' || k === 'dueToday' ? 'now' : k === 'dueSoon' ? 'soon' : k === 'open' ? 'later' : 'undated'].push(it);
    });
    var h = '';
    ['now', 'soon', 'later', 'undated'].forEach(function (g) {
      if (groups[g].length) h += '<h2 class="sec">' + esc(t('group_' + g)) + '</h2><ul class="cards">' + groups[g].map(function (it) { return cardFor(it, d); }).join('') + '</ul>';
    });
    var back = C.filterItems(state.items.filter(function (it) { return it.returned && C.diffDays(it.returned, d) <= 30; }), f)
      .sort(function (a, b) { return a.returned > b.returned ? -1 : a.returned < b.returned ? 1 : (b.at || 0) - (a.at || 0); }).slice(0, 4);
    if (!open.length) h += '<p class="empty">' + esc(ui.q || ui.filter ? t('noMatch') : t('allBack')) + '</p>';
    if (back.length) h += '<h2 class="sec">' + esc(t('recentlyBack')) + '</h2><ul class="cards dim">' + back.map(function (it) { return cardFor(it, d); }).join('') + '</ul>' +
      '<div class="row actions"><a class="btn link" href="#/stats">' + esc(t('seeHistory')) + '</a></div>';
    return h;
  }

  function statusLine(it, st) {
    var who = { name: it.person };
    if (st.key === 'returned') {
      if (st.onTime === true) return t('line_backOnTime', { days: t('daysN', { n: st.out }) });
      if (st.onTime === false) return t('line_backLate', { late: t('daysN', { n: st.lateBy }) });
      return t('line_back', { days: t('daysN', { n: st.out }) });
    }
    if (st.key === 'overdue') return t(it.dir === 'out' ? 'line_overdueOut' : 'line_overdueIn', { late: t('daysN', { n: -st.days }), name: it.person });
    if (st.key === 'dueToday') return t(it.dir === 'out' ? 'line_todayOut' : 'line_todayIn', who);
    if (st.key === 'noDate') return t(it.dir === 'out' ? 'line_noDateOut' : 'line_noDateIn', { days: t('daysN', { n: st.out }), name: it.person });
    return t(it.dir === 'out' ? 'line_dueOut' : 'line_dueIn', { date: fmtLong(it.due), left: t('daysN', { n: st.days }), name: it.person });
  }

  function renderItem(id) {
    var it = C.byId(state, id);
    if (!it) return '<p class="empty"><a href="#/" class="back">' + esc(t('back')) + '</a></p>';
    var d = today();
    var st = C.status(it, d, soon());
    var isOut = it.dir === 'out';
    var h = '<a href="#/" class="back">' + esc(t('back')) + '</a>';
    h += '<section class="ghero d-' + it.dir + ' s-' + st.key + '">' + badge(it, true) +
      '<div class="ghero-body"><div class="row"><h1>' + esc(it.kind === 'money' ? t('moneyTitle', { amount: fmtMoney(it.amount, it.currency) }) : it.title) + '</h1>' + pill(it, st) + '</div>' +
      '<p class="who">' + esc(t(isOut ? 'whoOut' : 'whoIn')) + ' <a href="#/person/' + encodeURIComponent(C.personKey(it.person)) + '">' + esc(it.person) + '</a> · ' + esc(fmtLong(it.date)) + '</p>';
    if (it.kind === 'money') {
      var p = C.paid(it);
      h += '<p class="big-num">' + esc(fmtMoney(C.left(it), it.currency)) + ' <span class="muted">' + esc(t('leftOf', { amount: fmtMoney(it.amount, it.currency) })) + '</span></p>' + bar(p / it.amount, 'd-' + it.dir);
    }
    h += '<p class="status-line s-' + st.key + '">' + esc(statusLine(it, st)) + '</p><div class="row actions">';
    if (!it.returned) {
      if (it.kind === 'money') {
        h += '<button class="btn primary" data-act="pay" data-id="' + esc(it.id) + '">' + esc(t('addPayment')) + '</button>' +
          '<button class="btn" data-act="return" data-id="' + esc(it.id) + '">' + esc(t(isOut ? 'markRepaid' : 'markPaidBack')) + '</button>';
      } else h += '<button class="btn primary" data-act="return" data-id="' + esc(it.id) + '">' + esc(t(isOut ? 'markBack' : 'markGivenBack')) + '</button>';
      h += '<button class="btn" data-act="remind" data-id="' + esc(it.id) + '">' + SVG.chat + esc(t(isOut ? 'remind' : 'message')) + '</button>' +
        '<button class="btn" data-act="extend" data-id="' + esc(it.id) + '">' + esc(t(it.due ? 'moreTime' : 'setDate')) + '</button>';
    } else h += '<button class="btn" data-act="reopen" data-id="' + esc(it.id) + '">' + esc(t('reopen')) + '</button>';
    h += '<button class="btn ghost" data-act="edit" data-id="' + esc(it.id) + '">' + esc(t('edit')) + '</button></div></div></section>';

    // Details
    var rows = [[t(isOut ? 'lentOnLabel' : 'borrowedOnLabel'), fmtLong(it.date)]];
    if (it.due) rows.push([t('dueLabel'), fmtLong(it.due) + (it.extensions ? ' · ' + t('movedN', { n: it.extensions }) : '')]);
    if (it.returned) rows.push([t('returnedLabel'), fmtLong(it.returned)]);
    rows.push([t('timeOut'), t('daysN', { n: st.out })]);
    if (it.kind === 'thing') rows.push([t('category'), t('cat_' + it.category)]);
    if ((it.reminded || []).length) rows.push([t('remindersLabel'), t('remindersN', { n: it.reminded.length, date: fmtDate(it.reminded[it.reminded.length - 1]) })]);
    h += '<section class="panel"><h2>' + esc(t('details')) + '</h2><dl class="facts">' + rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
      (it.notes ? '<p class="notes">' + esc(it.notes) + '</p>' : '') + '</section>';

    // Timeline
    var events = [{ date: it.date, at: 0, text: t(isOut ? 'ev_lent' : 'ev_borrowed', { name: it.person }), cls: 'start' }];
    (it.reminded || []).forEach(function (r) { events.push({ date: r, at: 1, text: t(isOut ? 'ev_reminded' : 'ev_messaged'), cls: 'nudge' }); });
    (it.payments || []).forEach(function (p) {
      events.push({ date: p.date, at: 2, text: t(isOut ? 'ev_paidYou' : 'ev_youPaid', { amount: fmtMoney(p.amount, it.currency) }) + (p.note ? ' · ' + p.note : ''), cls: 'pay', pid: p.id });
    });
    if (it.returned) events.push({ date: it.returned, at: 3, text: t(it.kind === 'money' ? 'ev_settled' : 'ev_back'), cls: 'end' });
    events.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.at - b.at; });
    h += '<section class="panel"><h2>' + esc(t('timeline')) + '</h2><ol class="timeline">' + events.map(function (e) {
      return '<li class="ev-' + e.cls + '"><span class="when">' + esc(fmtDate(e.date)) + '</span><span class="what">' + esc(e.text) + '</span>' +
        (e.pid ? '<button class="icon-btn small" data-act="del-pay" data-id="' + esc(it.id) + '" data-pid="' + esc(e.pid) + '" title="' + esc(t('removePayment')) + '" aria-label="' + esc(t('removePayment')) + '">' + SVG.x + '</button>' : '') + '</li>';
    }).join('') + '</ol></section>';
    h += '<div class="row actions end"><button class="btn danger" data-act="delete" data-id="' + esc(it.id) + '">' + esc(t('deleteItem')) + '</button></div>';
    return h;
  }

  function netLine(p) {
    var plus = {}, minus = {};
    Object.keys(p.net).forEach(function (k) { if (p.net[k] > 0) plus[k] = p.net[k]; else if (p.net[k] < 0) minus[k] = -p.net[k]; });
    var parts = [];
    if (moneyMap(plus)) parts.push('<span class="good">' + esc(t('owesYou', { amount: moneyMap(plus) })) + '</span>');
    if (moneyMap(minus)) parts.push('<span class="owe">' + esc(t('youOwe', { amount: moneyMap(minus) })) + '</span>');
    return parts.join(' · ');
  }
  function holdLine(p) {
    var parts = [];
    if (p.theyHave) parts.push(t('hasYoursN', { n: p.theyHave }));
    if (p.youHave) parts.push(t('youHaveTheirsN', { n: p.youHave }));
    return parts.join(' · ');
  }

  function renderPeople() {
    var d = today();
    var ps = C.people(state, d, soon());
    var h = '<div class="page-head"><div><h1>' + esc(t('peopleTitle')) + '</h1><p class="muted">' + esc(t('peopleN', { n: ps.length })) + '</p></div></div>';
    h += '<ul class="people">' + ps.map(function (p) {
      var lines = [holdLine(p) ? esc(holdLine(p)) : '', netLine(p)].filter(Boolean);
      if (!lines.length) lines.push('<span class="muted">' + esc(t('allSquare')) + '</span>');
      return '<li><a class="person" href="#/person/' + encodeURIComponent(p.key) + '">' + avatar(p.name) +
        '<div class="person-body"><strong>' + esc(p.name) + '</strong><small>' + lines.join(' · ') + '</small>' +
        (p.onTimeRate != null ? '<small class="muted">' + esc(t('onTimeRate', { pct: fmtPct(p.onTimeRate) })) + '</small>' : '') + '</div>' +
        (p.overdue ? '<span class="pill s-overdue">' + esc(t('overdueN', { n: p.overdue })) + '</span>' : '') + '</a></li>';
    }).join('') + '</ul>';
    return h;
  }

  function renderPerson(key) {
    var d = today();
    var p = C.people(state, d, soon()).filter(function (x) { return x.key === key; })[0];
    if (!p) return '<p class="empty"><a href="#/people" class="back">' + esc(t('allPeople')) + '</a></p>';
    var items = C.itemsOf(state, key);
    var open = C.sortByUrgency(items.filter(C.isOpen), d, soon());
    var back = items.filter(function (it) { return it.returned; }).sort(function (a, b) { return a.returned > b.returned ? -1 : 1; });
    var h = '<a href="#/people" class="back">' + esc(t('allPeople')) + '</a>';
    h += '<section class="phero">' + avatar(p.name, true) + '<div><h1>' + esc(p.name) + '</h1><p class="muted">' + (holdLine(p) || netLine(p) ? [esc(holdLine(p)), netLine(p)].filter(Boolean).join(' · ') : esc(t('allSquare'))) + '</p>' +
      '<div class="row actions"><button class="btn primary" data-act="new-for" data-name="' + esc(p.name) + '">' + esc(t('lendTo', { name: firstName(p.name) })) + '</button>' +
      (p.theyHave || Object.keys(p.owedToYou).length ? '<button class="btn" data-act="remind-all" data-key="' + esc(key) + '">' + SVG.chat + esc(t('remindAll')) + '</button>' : '') +
      '<button class="btn ghost" data-act="rename" data-key="' + esc(key) + '">' + esc(t('rename')) + '</button></div></div></section>';
    h += '<div class="tiles">' + tile(fmtNum(p.theyHave), t('tileHasYours')) + tile(fmtNum(p.youHave), t('tileYouHave')) +
      tile(p.onTimeRate == null ? '–' : fmtPct(p.onTimeRate), t('tileOnTime')) + tile(p.avgDays == null ? '–' : t('daysShort', { n: p.avgDays }), t('tileAvg')) + '</div>';
    if (open.length) h += '<h2 class="sec">' + esc(t('openNow')) + '</h2><ul class="cards">' + open.map(function (it) { return cardFor(it, d); }).join('') + '</ul>';
    if (back.length) h += '<h2 class="sec">' + esc(t('pastLoans')) + '</h2><ul class="cards dim">' + back.map(function (it) { return cardFor(it, d); }).join('') + '</ul>';
    return h;
  }

  function renderStats() {
    var d = today();
    var s = C.stats(state, d);
    var h = '<div class="page-head"><div><h1>' + esc(t('statsTitle')) + '</h1></div>' +
      '<div class="row"><button class="btn small" data-act="export-ics">' + esc(t('exportICS')) + '</button><button class="btn small" data-act="export-csv">' + esc(t('exportCSV')) + '</button></div></div>';
    h += '<div class="tiles">' + tile(fmtNum(s.lent), t('tileLent')) + tile(fmtNum(s.borrowed), t('tileBorrowed')) +
      tile(s.onTimeRate == null ? '–' : fmtPct(s.onTimeRate), t('tileBackOnTime')) + tile(s.avgDays == null ? '–' : t('daysShort', { n: s.avgDays }), t('tileAvgOut')) + '</div>';
    if (s.longest) {
      h += '<p class="callout">' + esc(t('longestLine', { what: what(s.longest), name: s.longest.person, days: t('daysN', { n: C.diffDays(s.longest.date, d) }) })) +
        ' <a href="#/item/' + encodeURIComponent(s.longest.id) + '">' + esc(t('open')) + '</a></p>';
    }
    var curs = Object.keys(s.moneyLent);
    if (curs.length) {
      h += '<section class="panel"><h2>' + esc(t('moneyLentTitle')) + '</h2><ul class="alloc">' + curs.map(function (c) {
        return '<li><div class="alloc-name"><strong>' + esc(fmtMoney(s.moneyBack[c] || 0, c)) + '</strong><small>' + esc(t('backOfLent', { amount: fmtMoney(s.moneyLent[c], c) })) + '</small></div>' +
          bar((s.moneyBack[c] || 0) / s.moneyLent[c], 'd-out') + '<b>' + esc(fmtPct((s.moneyBack[c] || 0) / s.moneyLent[c])) + '</b></li>';
      }).join('') + '</ul></section>';
    }
    h += '<section class="panel"><h2>' + esc(t('monthsChart')) + '</h2>' + monthsChart(C.monthly(state, d, 12)) +
      '<div class="legend"><span><i class="k-lent"></i>' + esc(t('lentLabel')) + '</span><span><i class="k-back"></i>' + esc(t('backLabel')) + '</span></div></section>';
    var cats = Object.keys(s.categories).sort(function (a, b) { return s.categories[b] - s.categories[a]; });
    if (cats.length) {
      var max = s.categories[cats[0]];
      h += '<section class="panel"><h2>' + esc(t('catsTitle')) + '</h2><ul class="catbars">' + cats.map(function (c) {
        return '<li><span class="cat">' + iconSvg(c) + esc(t('cat_' + c)) + '</span>' + bar(s.categories[c] / max, 'd-out') + '<b>' + esc(fmtNum(s.categories[c])) + '</b></li>';
      }).join('') + '</ul></section>';
    }
    h += '<section class="panel"><div class="row between"><h2>' + esc(t('historyTitle')) + '</h2>' +
      '<label class="search small"><span class="sr">' + esc(t('search')) + '</span><input type="search" id="hq" value="' + esc(ui.histQ) + '" placeholder="' + esc(t('searchPh')) + '"></label></div>' +
      '<div id="hist-list">' + histList(d) + '</div></section>';
    return h;
  }

  function histList(d) {
    var back = C.filterItems(state.items.filter(function (it) { return it.returned; }), { q: ui.histQ })
      .sort(function (a, b) { return a.returned > b.returned ? -1 : a.returned < b.returned ? 1 : (b.at || 0) - (a.at || 0); });
    if (!back.length) return '<p class="muted">' + esc(ui.histQ ? t('noMatch') : t('noHistory')) + '</p>';
    return '<ul class="history">' + back.map(function (it) {
      var st = C.status(it, d);
      var tag = st.onTime === true ? '<span class="tag good">' + esc(t('onTime')) + '</span>' : st.onTime === false ? '<span class="tag late">' + esc(t('lateBy', { late: t('daysN', { n: st.lateBy }) })) + '</span>' : '';
      return '<li><span class="when">' + esc(fmtDate(it.returned)) + '</span><span class="what"><a href="#/item/' + encodeURIComponent(it.id) + '">' + esc(what(it)) + '</a>' +
        '<small>' + esc(t(it.dir === 'out' ? 'lentTo' : 'borrowedFrom', { name: it.person }) + ' · ' + t('daysN', { n: st.out })) + '</small></span>' + tag + '</li>';
    }).join('') + '</ul>';
  }

  function monthsChart(months) {
    var W = 640, H = 180, L = 26, B = 24, T = 10;
    var max = months.reduce(function (m, x) { return Math.max(m, x.lent, x.back); }, 0) || 1;
    var step = (W - L) / months.length, bw = Math.min(16, step / 3);
    var Y = function (v) { return T + (1 - v / max) * (H - T - B); };
    var parts = months.map(function (x, i) {
      var cx = L + step * i + step / 2;
      return '<rect class="b-lent" x="' + (cx - bw - 1).toFixed(1) + '" y="' + Y(x.lent).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (H - B - Y(x.lent)).toFixed(1) + '" rx="3"><title>' + esc(fmtMonth(x.month) + ': ' + t('lentLabel') + ' ' + x.lent) + '</title></rect>' +
        '<rect class="b-back" x="' + (cx + 1).toFixed(1) + '" y="' + Y(x.back).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (H - B - Y(x.back)).toFixed(1) + '" rx="3"><title>' + esc(fmtMonth(x.month) + ': ' + t('backLabel') + ' ' + x.back) + '</title></rect>' +
        '<text class="axis" x="' + cx.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(fmtMonth(x.month)) + '</text>';
    }).join('');
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('monthsChart')) + '">' +
      '<line class="base" x1="' + L + '" x2="' + W + '" y1="' + (H - B) + '" y2="' + (H - B) + '"/>' +
      '<text class="axis" x="2" y="' + (T + 8) + '">' + esc(fmtNum(max)) + '</text>' + parts + '</svg>';
  }

  /* ---------- Dialogs ---------- */

  function openDialog(title, body, onOpen) {
    lastFocus = document.activeElement;
    $('#dialog-title').textContent = title;
    $('#dialog-body').innerHTML = body;
    $('#dialog').hidden = false;
    $('#backdrop').hidden = false;
    document.body.classList.add('locked');
    if (onOpen) onOpen($('#dialog-body'));
    var first = $('#dialog-body [autofocus]') || $('#dialog-body input, #dialog-body select, #dialog-body textarea, #dialog-body button');
    (first || $('#dialog-x')).focus();
  }
  function closeDialog() {
    $('#dialog').hidden = true;
    $('#backdrop').hidden = true;
    document.body.classList.remove('locked');
    if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus();
  }
  function confirmDialog(title, hint, okLabel, onOk) {
    openDialog(title, '<p class="muted">' + esc(hint) + '</p><div class="row end actions"><button class="btn" data-act="close">' + esc(t('cancel')) + '</button>' +
      '<button class="btn danger" id="confirm-ok">' + esc(okLabel) + '</button></div>', function (body) {
      $('#confirm-ok', body).addEventListener('click', function () { closeDialog(); onOk(); });
    });
  }
  function radios(name, values, cur, label) {
    return '<div class="seg" role="radiogroup">' + values.map(function (v) {
      return '<label><input type="radio" name="' + name + '" value="' + v + '"' + (String(v) === String(cur) ? ' checked' : '') + '><span>' + esc(label(v)) + '</span></label>';
    }).join('') + '</div>';
  }
  function showErrors(f, errors) {
    $$('.error', f).forEach(function (e) { e.textContent = ''; });
    var first = null;
    Object.keys(errors).forEach(function (k) {
      var e = $('[data-err="' + k + '"]', f);
      if (e) { e.textContent = t(errors[k]); if (!first) first = fld(f, k); }
    });
    if (first) first.focus();
  }

  function itemForm(it, preset) {
    var isNew = !it;
    var d = today();
    it = it || Object.assign({ dir: 'out', kind: 'thing', title: '', person: '', category: 'other', amount: 0, currency: state.settings.currency, date: d, due: '', notes: '' }, preset || {});
    var paidSoFar = isNew ? 0 : C.paid(it);
    var names = C.knownNames(state);
    var body = '<form id="item-form" class="' + (it.kind === 'money' ? 'is-money' : '') + ' dir-' + it.dir + '" novalidate>' +
      radios('dir', ['out', 'in'], it.dir, function (v) { return t('dir_' + v); }) +
      radios('kind', ['thing', 'money'], it.kind, function (v) { return t('kind_' + v); }) +
      (paidSoFar ? '<input type="hidden" name="lockKind" value="1">' : '') +
      '<label class="field only-thing">' + esc(t('whatLabel')) + '<input name="title" maxlength="80" value="' + esc(it.title) + '" placeholder="' + esc(t('whatPh')) + '" autocomplete="off"' + (it.kind === 'thing' ? ' autofocus' : '') + '><span class="error" data-err="title"></span></label>' +
      '<div class="grid2 only-money"><label class="field">' + esc(t('amountLabel')) + '<input name="amount" inputmode="decimal" value="' + (it.amount ? esc(C.toInput(it.amount, it.currency)) : '') + '" placeholder="5 000"' + (it.kind === 'money' ? ' autofocus' : '') + '><span class="error" data-err="amount"></span></label>' +
      '<label class="field">' + esc(t('currency')) + '<select name="currency">' + C.CURRENCIES.map(function (c) { return '<option' + (c === it.currency ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></label></div>' +
      '<label class="field"><span class="lbl-out">' + esc(t('toWhom')) + '</span><span class="lbl-in">' + esc(t('fromWhom')) + '</span>' +
      '<input name="person" maxlength="60" value="' + esc(it.person) + '" list="names" placeholder="' + esc(t('personPh')) + '" autocomplete="off">' +
      '<datalist id="names">' + names.map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>' +
      '<span class="error" data-err="person"></span><span class="hint warn-line" id="still-with" hidden></span></label>' +
      '<div class="grid2"><label class="field"><span class="lbl-out">' + esc(t('lentOnLabel')) + '</span><span class="lbl-in">' + esc(t('borrowedOnLabel')) + '</span><input type="date" name="date" value="' + esc(it.date) + '" max="' + d + '"><span class="error" data-err="date"></span></label>' +
      '<label class="field">' + esc(t('backBy')) + '<input type="date" name="due" value="' + esc(it.due) + '"><span class="error" data-err="due"></span></label></div>' +
      '<div class="chips quick-due">' + C.QUICK_DUE.map(function (n) { return '<button type="button" class="chip" data-due="' + n + '">' + esc(t('quickDue_' + n)) + '</button>'; }).join('') +
      '<button type="button" class="chip" data-due="0">' + esc(t('noDate')) + '</button></div>' +
      '<fieldset class="only-thing"><legend>' + esc(t('category')) + ' <small class="muted" id="cat-guess"></small></legend><div class="icon-pick">' + C.CATEGORIES.map(function (k) {
        return '<label title="' + esc(t('cat_' + k)) + '"><input type="radio" name="category" value="' + k + '"' + (k === it.category ? ' checked' : '') + ' aria-label="' + esc(t('cat_' + k)) + '"><span>' + iconSvg(k) + '<small>' + esc(t('cat_' + k)) + '</small></span></label>';
      }).join('') + '</div></fieldset>' +
      '<label class="field">' + esc(t('notes')) + '<textarea name="notes" rows="2" maxlength="500" placeholder="' + esc(t('notesPh')) + '">' + esc(it.notes) + '</textarea></label>' +
      '<div class="row end actions"><button type="button" class="btn" data-act="close">' + esc(t('cancel')) + '</button><button class="btn primary" type="submit">' + esc(t(isNew ? 'addItem' : 'save')) + '</button></div></form>';
    openDialog(t(isNew ? 'newItemTitle' : 'editItemTitle'), body, function (el) {
      var f = $('#item-form', el);
      var catTouched = !isNew;
      var sync = function () {
        var kind = f.querySelector('[name="kind"]:checked').value;
        var dir = f.querySelector('[name="dir"]:checked').value;
        f.classList.toggle('is-money', kind === 'money');
        f.className = f.className.replace(/dir-\w+/, 'dir-' + dir);
        var name = fld(f, 'person').value;
        var sw = C.stillWith(state, name, today(), soon());
        var box = $('#still-with', f);
        var self = isNew ? 0 : (C.personKey(it.person) === C.personKey(name) && it.dir === 'out' && !it.returned ? 1 : 0);
        var count = sw.count - self;
        if (dir === 'out' && C.personKey(name) && count > 0) {
          box.hidden = false;
          box.textContent = t('stillHasN', { n: count, name: C.cleanName(name) }) + (sw.overdue ? ' ' + t('stillOverdueN', { n: sw.overdue }) : '');
        } else box.hidden = true;
      };
      if (paidSoFar) $$('[name="kind"]', f).forEach(function (r) { r.disabled = true; });
      f.addEventListener('input', sync);
      f.addEventListener('change', sync);
      sync();
      fld(f, 'title').addEventListener('input', function (e) {
        var g = C.guessCategory(e.target.value);
        if (g && !catTouched) { var r = f.querySelector('[name="category"][value="' + g + '"]'); if (r) r.checked = true; $('#cat-guess', f).textContent = t('guessed'); }
      });
      $$('[name="category"]', f).forEach(function (r) { r.addEventListener('change', function () { catTouched = true; $('#cat-guess', f).textContent = ''; }); });
      $$('[data-due]', f).forEach(function (b) {
        b.addEventListener('click', function () {
          var n = +b.getAttribute('data-due');
          var from = C.isISO(fld(f, 'date').value) ? fld(f, 'date').value : today();
          fld(f, 'due').value = n ? C.addDays(from, n) : '';
          $$('[data-due]', f).forEach(function (x) { x.classList.toggle('on', x === b); });
        });
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var data = {
          dir: f.querySelector('[name="dir"]:checked').value, kind: f.querySelector('[name="kind"]:checked').value,
          title: fld(f, 'title').value, person: fld(f, 'person').value, amount: fld(f, 'amount').value, currency: fld(f, 'currency').value,
          date: fld(f, 'date').value, due: fld(f, 'due').value, notes: fld(f, 'notes').value,
          category: (f.querySelector('[name="category"]:checked') || {}).value, paidSoFar: paidSoFar
        };
        if (isNew) {
          var r0 = C.validate(data, today());
          if (r0.errors) { showErrors(f, r0.errors); return; }
          closeDialog();
          var label = r0.item.kind === 'money' ? fmtMoney(r0.item.amount, r0.item.currency) : r0.item.title;
          change(t(r0.item.dir === 'out' ? 'addedOut' : 'addedIn', { what: label, name: r0.item.person }), function () { C.addItem(state, data, today()); });
        } else {
          var r1 = C.validate(data, today());
          if (r1.errors) { showErrors(f, r1.errors); return; }
          closeDialog();
          change(t('itemSaved'), function () {
            var cur = C.byId(state, it.id);
            Object.assign(cur, r1.item);
            if (cur.kind === 'thing') cur.payments = [];
            else if (C.left(cur) === 0) cur.returned = cur.returned || cur.date;
            else if (cur.kind === 'money') cur.returned = '';
          });
        }
      });
    });
  }

  function payForm(it) {
    var rest = C.left(it);
    var body = '<form id="pay-form" novalidate><p class="muted">' + esc(t('leftToPay', { amount: fmtMoney(rest, it.currency) })) + '</p>' +
      '<label class="field">' + esc(t('amountLabel')) + '<span class="money-in"><input name="amount" inputmode="decimal" autofocus placeholder="' + esc(C.toInput(rest, it.currency)) + '"><span>' + esc(it.currency) + '</span></span><span class="error" data-err="amount"></span></label>' +
      '<div class="chips"><button type="button" class="chip" data-fill="all">' + esc(t('allOfIt', { amount: fmtMoney(rest, it.currency) })) + '</button>' +
      (rest >= 200 ? '<button type="button" class="chip" data-fill="half">' + esc(t('halfOfIt', { amount: fmtMoney(Math.round(rest / 2), it.currency) })) + '</button>' : '') + '</div>' +
      '<div class="grid2"><label class="field">' + esc(t('dateLabel')) + '<input type="date" name="date" value="' + today() + '" min="' + esc(it.date) + '" max="' + today() + '"><span class="error" data-err="date"></span></label>' +
      '<label class="field">' + esc(t('notes')) + '<input name="note" maxlength="120" placeholder="' + esc(t('payNotePh')) + '"></label></div>' +
      '<div class="row end actions"><button type="button" class="btn" data-act="close">' + esc(t('cancel')) + '</button><button class="btn primary" type="submit">' + esc(t('savePayment')) + '</button></div></form>';
    openDialog(t(it.dir === 'out' ? 'payTitleOut' : 'payTitleIn', { name: it.person }), body, function (el) {
      var f = $('#pay-form', el);
      $$('[data-fill]', f).forEach(function (b) {
        b.addEventListener('click', function () { fld(f, 'amount').value = C.toInput(b.getAttribute('data-fill') === 'all' ? rest : Math.round(rest / 2), it.currency); fld(f, 'amount').focus(); });
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var amt = C.parseAmount(fld(f, 'amount').value);
        var date = fld(f, 'date').value;
        var errs = {};
        if (!(amt > 0)) errs.amount = 'needAmount';
        else if (amt > rest) errs.amount = 'tooMuch';
        if (!C.isISO(date)) errs.date = 'badDate';
        else if (date < it.date) errs.date = 'beforeLent';
        else if (date > today()) errs.date = 'dateFuture';
        if (Object.keys(errs).length) {
          showErrors(f, errs);
          if (errs.amount === 'tooMuch') $('[data-err="amount"]', f).textContent = t('tooMuch', { amount: fmtMoney(rest, it.currency) });
          return;
        }
        closeDialog();
        var settled = amt === rest;
        change(settled ? t(it.dir === 'out' ? 'settledOut' : 'settledIn', { name: it.person }) : t('paymentSaved', { amount: fmtMoney(amt, it.currency) }), function () {
          C.addPayment(state, it.id, amt, date, fld(f, 'note').value);
        });
        if (settled) confetti(40);
      });
    });
  }

  function returnForm(it) {
    var isOut = it.dir === 'out';
    var key = it.kind === 'money' ? (isOut ? 'markRepaid' : 'markPaidBack') : (isOut ? 'markBack' : 'markGivenBack');
    var body = '<form id="return-form" novalidate>' +
      (it.kind === 'money' && C.left(it) ? '<p class="muted">' + esc(t('restAsPayment', { amount: fmtMoney(C.left(it), it.currency) })) + '</p>' : '') +
      '<label class="field">' + esc(t('dateLabel')) + '<input type="date" name="date" value="' + today() + '" min="' + esc(it.date) + '" max="' + today() + '"><span class="error" data-err="date"></span></label>' +
      '<div class="row end actions"><button type="button" class="btn" data-act="close">' + esc(t('cancel')) + '</button><button class="btn primary" type="submit">' + esc(t(key)) + '</button></div></form>';
    openDialog(t(key), body, function (el) {
      var f = $('#return-form', el);
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var date = fld(f, 'date').value;
        if (!C.isISO(date)) { showErrors(f, { date: 'badDate' }); return; }
        if (date < it.date) { showErrors(f, { date: 'beforeLent' }); return; }
        if (date > today()) { showErrors(f, { date: 'dateFuture' }); return; }
        closeDialog();
        doReturn(it, date);
      });
    });
  }
  function doReturn(it, date) {
    var msg = it.kind === 'money' ? t(it.dir === 'out' ? 'settledOut' : 'settledIn', { name: it.person }) : t(it.dir === 'out' ? 'backToast' : 'givenBackToast', { what: it.title, name: it.person });
    change(msg, function () { C.markReturned(state, it.id, date); });
  }

  function extendForm(it) {
    var from = it.due && it.due > today() ? it.due : today();
    var body = '<form id="extend-form" novalidate>' + (it.due ? '<p class="muted">' + esc(t('wasDue', { date: fmtLong(it.due) })) + '</p>' : '') +
      '<div class="chips">' + C.QUICK_DUE.map(function (n) { return '<button type="button" class="chip" data-plus="' + n + '">' + esc(t('plus_' + n)) + '</button>'; }).join('') + '</div>' +
      '<label class="field">' + esc(t('backBy')) + '<input type="date" name="due" value="' + esc(C.addDays(from, 7)) + '" min="' + esc(it.date) + '"><span class="error" data-err="due"></span></label>' +
      '<div class="row between actions">' + (it.due ? '<button type="button" class="btn link" id="clear-due">' + esc(t('clearDate')) + '</button>' : '<span></span>') +
      '<div class="row"><button type="button" class="btn" data-act="close">' + esc(t('cancel')) + '</button><button class="btn primary" type="submit">' + esc(t('save')) + '</button></div></div></form>';
    openDialog(t(it.due ? 'moreTimeTitle' : 'setDateTitle', { what: what(it) }), body, function (el) {
      var f = $('#extend-form', el);
      $$('[data-plus]', f).forEach(function (b) {
        b.addEventListener('click', function () {
          fld(f, 'due').value = C.addDays(from, +b.getAttribute('data-plus'));
          $$('[data-plus]', f).forEach(function (x) { x.classList.toggle('on', x === b); });
        });
      });
      var clear = $('#clear-due', f);
      if (clear) clear.addEventListener('click', function () {
        closeDialog();
        change(t('dateCleared'), function () { C.byId(state, it.id).due = ''; });
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var due = fld(f, 'due').value;
        if (!C.isISO(due) || due < it.date) { showErrors(f, { due: 'badDate' }); return; }
        closeDialog();
        change(t('newDate', { date: fmtLong(due) }), function () { C.extend(state, it.id, due); });
      });
    });
  }

  /* ---------- Reminder messages ---------- */

  function reminderText(it, tone) {
    var d = today();
    var vars = {
      name: firstName(it.person), what: it.title, since: fmtLong(it.date), due: it.due ? fmtLong(it.due) : '',
      amount: fmtMoney(it.amount, it.currency), left: fmtMoney(C.left(it), it.currency), paid: fmtMoney(C.paid(it), it.currency)
    };
    var key = 'msg_' + tone + '_' + it.kind;
    var text = t(key, vars);
    if (it.dir === 'out') {
      if (it.due) text = text.replace('{dueLine}', ' ' + t(it.due < d ? 'dueLinePast' : 'dueLineFuture', vars));
      else text = text.replace('{dueLine}', '');
      text = text.replace('{paidLine}', it.kind === 'money' && C.paid(it) ? ' ' + t('paidLine', vars) : '');
    }
    return text.replace(/[ \t]+([.،])/g, '$1').replace(/ {2,}/g, ' ').trim();
  }

  function remindForm(it) {
    var isOut = it.dir === 'out';
    var tones = isOut ? C.TONES : IN_TONES;
    var start = isOut ? (C.status(it, today(), soon()).key === 'overdue' && (it.reminded || []).length ? 'friendly' : 'gentle') : (it.due && it.due < today() ? 'moreTime' : 'returning');
    var body = '<form id="remind-form">' + radios('tone', tones, start, function (v) { return t('tone_' + v); }) +
      '<label class="field">' + esc(t('messageLabel')) + '<textarea name="text" rows="6">' + esc(reminderText(it, start)) + '</textarea></label>' +
      '<p class="hint">' + esc(t('remindHint')) + '</p>' +
      '<div class="row end actions"><button type="button" class="btn" data-act="copy-msg">' + esc(t('copy')) + '</button><button class="btn primary" type="submit">' + esc(t('share')) + '</button></div></form>';
    openDialog(t(isOut ? 'remindTitle' : 'messageTitle', { name: it.person }), body, function (el) {
      var f = $('#remind-form', el);
      $$('[name="tone"]', f).forEach(function (r) {
        r.addEventListener('change', function () { fld(f, 'text').value = reminderText(it, r.value); });
      });
      var finish = function (how) {
        var text = fld(f, 'text').value.trim();
        if (!text) return;
        closeDialog();
        sendText(t('remindTitle', { name: it.person }), text, how, function () {
          change(t(how === 'copy' ? 'msgCopied' : 'msgShared'), function () { C.noteReminder(state, it.id, today()); });
        });
      };
      $('[data-act="copy-msg"]', f).addEventListener('click', function () { finish('copy'); });
      f.addEventListener('submit', function (e) { e.preventDefault(); finish('share'); });
    });
  }

  function remindAllForm(key) {
    var d = today();
    var items = C.sortByUrgency(C.itemsOf(state, key).filter(function (it) { return !it.returned && it.dir === 'out'; }), d, soon());
    if (!items.length) return;
    var name = items[0].person;
    var lines = items.map(function (it) {
      return '- ' + (it.kind === 'money' ? fmtMoney(C.left(it), it.currency) : it.title) + ' (' + t('sinceDate', { date: fmtLong(it.date) }) + (it.due ? ', ' + t('dueDate', { date: fmtLong(it.due) }) : '') + ')';
    }).join('\n');
    var text = t('msg_all', { name: firstName(name), list: lines });
    var body = '<form id="remind-form"><label class="field">' + esc(t('messageLabel')) + '<textarea name="text" rows="8">' + esc(text) + '</textarea></label>' +
      '<p class="hint">' + esc(t('remindHint')) + '</p>' +
      '<div class="row end actions"><button type="button" class="btn" data-act="copy-msg">' + esc(t('copy')) + '</button><button class="btn primary" type="submit">' + esc(t('share')) + '</button></div></form>';
    openDialog(t('remindTitle', { name: name }), body, function (el) {
      var f = $('#remind-form', el);
      var finish = function (how) {
        var msg = fld(f, 'text').value.trim();
        if (!msg) return;
        closeDialog();
        sendText(t('remindTitle', { name: name }), msg, how, function () {
          change(t(how === 'copy' ? 'msgCopied' : 'msgShared'), function () { items.forEach(function (it) { C.noteReminder(state, it.id, d); }); });
        });
      };
      $('[data-act="copy-msg"]', f).addEventListener('click', function () { finish('copy'); });
      f.addEventListener('submit', function (e) { e.preventDefault(); finish('share'); });
    });
  }

  function renameForm(key) {
    var items = C.itemsOf(state, key);
    if (!items.length) return;
    var name = items[0].person;
    var body = '<form id="rename-form" novalidate><label class="field">' + esc(t('nameLabel')) + '<input name="name" maxlength="60" value="' + esc(name) + '" autofocus><span class="error" data-err="name"></span></label>' +
      '<p class="hint">' + esc(t('renameHint')) + '</p>' +
      '<div class="row end actions"><button type="button" class="btn" data-act="close">' + esc(t('cancel')) + '</button><button class="btn primary" type="submit">' + esc(t('save')) + '</button></div></form>';
    openDialog(t('renameTitle', { name: name }), body, function (el) {
      var f = $('#rename-form', el);
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = C.cleanName(fld(f, 'name').value);
        if (!v) { showErrors(f, { name: 'needPerson' }); return; }
        closeDialog();
        change(t('renamed', { name: v }), function () { C.renamePerson(state, key, v); location.hash = '#/person/' + encodeURIComponent(C.personKey(v)); });
      });
    });
  }

  function settingsDialog() {
    var body = '<fieldset><legend>' + esc(t('theme')) + '</legend>' + radios('theme', ['system', 'light', 'dark'], prefs.theme || 'system', function (v) { return t('theme_' + v); }) + '</fieldset>' +
      '<label class="field">' + esc(t('mainCurrency')) + '<select id="set-currency">' + C.CURRENCIES.map(function (c) { return '<option' + (c === state.settings.currency ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' +
      '<span class="hint">' + esc(t('currencyHint')) + '</span></label>' +
      '<fieldset><legend>' + esc(t('soonLabel')) + '</legend>' + radios('soon', [1, 2, 3, 5, 7], state.settings.soonDays, function (v) { return t('daysShort', { n: v }); }) + '<span class="hint">' + esc(t('soonHint')) + '</span></fieldset>' +
      '<h3>' + esc(t('dataTitle')) + '</h3><div class="row"><button class="btn" data-act="export">' + esc(t('exportData')) + '</button>' +
      '<label class="btn file">' + esc(t('importData')) + '<input type="file" id="import-file" accept="application/json,.json"></label>' +
      '<button class="btn" data-act="export-ics">' + esc(t('exportICS')) + '</button><button class="btn" data-act="export-csv">' + esc(t('exportCSV')) + '</button>' +
      '<button class="btn danger" data-act="erase">' + esc(t('eraseAll')) + '</button></div>' +
      '<p class="hint">' + esc(t('keysHint')) + '</p>';
    openDialog(t('settings'), body, function (el) {
      $$('[name="theme"]', el).forEach(function (r) {
        r.addEventListener('change', function () { prefs.theme = r.value; savePrefs(); applyTheme(); });
      });
      $$('[name="soon"]', el).forEach(function (r) {
        r.addEventListener('change', function () { state.settings.soonDays = +r.value; save(); render(); });
      });
      $('#set-currency', el).addEventListener('change', function (e) { state.settings.currency = e.target.value; save(); render(); });
      $('#import-file', el).addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          var data;
          try { data = JSON.parse(reader.result); } catch (err) { data = null; }
          if (!data || data.app !== 'lendly' || !Array.isArray(data.items)) { toast(t('importBad')); return; }
          closeDialog();
          change(t('importDone'), function () { state = C.load(data); });
        };
        reader.readAsText(file);
      });
    });
  }

  function loadSample() {
    var d = today();
    var S = I.sample(lang);
    var next = C.emptyState();
    next.settings = state.settings;
    var ago = function (n) { return C.addDays(d, -n); };
    var add = function (x) { var r = C.addItem(next, x, d); return r.item; };
    var cur = state.settings.currency;
    var k = function (dzd) { return cur === 'DZD' ? dzd * 100 : Math.max(500, Math.round(dzd / 150) * 100); };
    var a = add({ dir: 'out', kind: 'thing', title: S.book, person: S.people[0], category: 'book', date: ago(40), due: ago(9), notes: S.bookNote });
    C.noteReminder(next, a.id, ago(4));
    add({ dir: 'out', kind: 'thing', title: S.controller, person: S.people[1], category: 'game', date: ago(5), due: C.addDays(d, 2) });
    var m = add({ dir: 'out', kind: 'money', amount: k(5000), currency: cur, person: S.people[2], date: ago(35), due: C.addDays(d, 10) });
    C.addPayment(next, m.id, k(2000), ago(12), S.payNote);
    add({ dir: 'in', kind: 'thing', title: S.drill, person: S.people[3], category: 'tool', date: ago(3), due: C.addDays(d, 4) });
    add({ dir: 'in', kind: 'money', amount: k(3000), currency: cur, person: S.people[4], date: ago(8) });
    add({ dir: 'out', kind: 'thing', title: S.couscoussier, person: S.people[4], category: 'kitchen', date: ago(20) });
    var tent = add({ dir: 'out', kind: 'thing', title: S.tent, person: S.people[1], category: 'camping', date: ago(70), due: ago(55) });
    C.markReturned(next, tent.id, ago(57));
    var jacket = add({ dir: 'out', kind: 'thing', title: S.jacket, person: S.people[0], category: 'clothes', date: ago(100), due: ago(80) });
    C.markReturned(next, jacket.id, ago(74));
    var cable = add({ dir: 'in', kind: 'thing', title: S.cable, person: S.people[5], category: 'car', date: ago(15), due: ago(12) });
    C.markReturned(next, cable.id, ago(13));
    var loan = add({ dir: 'out', kind: 'money', amount: k(2000), currency: cur, person: S.people[5], date: ago(60), due: ago(30) });
    C.addPayment(next, loan.id, k(2000), ago(31));
    change(t('sampleLoaded'), function () { state = next; });
  }

  /* ---------- Sharing and files ---------- */

  function sendText(title, text, how, done) {
    var copied = function () { done(); };
    if (how === 'share' && navigator.share) {
      navigator.share({ title: title, text: text }).then(done, function (err) { if (err && err.name === 'AbortError') return; copyText(text, copied); });
      return;
    }
    copyText(text, copied);
  }
  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    else { fallbackCopy(text); done(); }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }
  function download(name, type, content) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: type }));
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function confetti(n) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var box = document.createElement('div');
    box.className = 'confetti';
    box.setAttribute('aria-hidden', 'true');
    var colours = ['var(--accent)', 'var(--amber)', 'var(--good)', '#e0664a', '#7b5ea7'];
    for (var i = 0; i < n; i++) {
      var p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colours[i % colours.length];
      p.style.animationDelay = (Math.random() * 0.6).toFixed(2) + 's';
      p.style.transform = 'rotate(' + Math.round(Math.random() * 360) + 'deg)';
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 3400);
  }

  function setLang(l) {
    lang = l;
    prefs.lang = l;
    savePrefs();
    applyLang();
    render();
  }

  function toast(msg, canUndo) {
    var el = $('#toast');
    $('#toast-msg').textContent = msg;
    $('#toast-undo').hidden = !canUndo;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, canUndo ? 6000 : 2600);
  }

  /* ---------- Events ---------- */

  function onClick(e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act');
    var id = b.getAttribute('data-id');
    var it = id ? C.byId(state, id) : null;
    if (b.tagName === 'A' || b.closest('.card')) e.preventDefault();
    var d = today();
    switch (act) {
      case 'close': closeDialog(); break;
      case 'new': itemForm(); break;
      case 'new-for': itemForm(null, { person: b.getAttribute('data-name') }); break;
      case 'sample': loadSample(); break;
      case 'filter':
        ui.filter = ui.filter === b.getAttribute('data-f') && b.classList.contains('side') ? '' : b.getAttribute('data-f');
        if (route().name !== 'home') location.hash = '#/';
        render();
        break;
      case 'quick-return': if (it) doReturn(it, d); break;
      case 'return': if (it) returnForm(it); break;
      case 'pay': if (it) payForm(it); break;
      case 'remind': if (it) remindForm(it); break;
      case 'remind-all': remindAllForm(b.getAttribute('data-key')); break;
      case 'extend': if (it) extendForm(it); break;
      case 'edit': if (it) itemForm(it); break;
      case 'rename': renameForm(b.getAttribute('data-key')); break;
      case 'reopen': if (it) change(t('reopened'), function () { C.reopen(state, it.id); }); break;
      case 'del-pay': if (it) change(t('paymentRemoved'), function () { C.removePayment(state, it.id, b.getAttribute('data-pid')); }); break;
      case 'delete':
        if (it) confirmDialog(t('deleteQ', { what: what(it) }), t('deleteHint'), t('delete'), function () {
          change(t('deleted', { what: what(it) }), function () { C.removeItem(state, it.id); location.hash = '#/'; });
        });
        break;
      case 'export':
        download('lendly-backup-' + d + '.json', 'application/json', JSON.stringify(Object.assign({ app: 'lendly', exported: new Date().toISOString() }, state), null, 2));
        break;
      case 'export-csv': download('lendly-' + d + '.csv', 'text/csv', C.toCSV(state)); break;
      case 'export-ics': {
        var n = state.items.filter(function (x) { return !x.returned && x.due; }).length;
        if (!n) { toast(t('noDueDates')); break; }
        download('lendly-due-dates.ics', 'text/calendar', C.toICS(state, function (x) { return t(x.dir === 'out' ? 'icsOut' : 'icsIn', { what: what(x), name: x.person }); }));
        toast(t('icsDone', { n: n }));
        break;
      }
      case 'erase':
        confirmDialog(t('eraseQ'), t('eraseHint'), t('eraseAll'), function () {
          change(t('erased'), function () { var st = state.settings; state = C.emptyState(); state.settings = st; });
        });
        break;
    }
  }

  function onInput(e) {
    if (e.target.id === 'q') { ui.q = e.target.value; $('#home-list').innerHTML = homeList(today()); }
    if (e.target.id === 'hq') { ui.histQ = e.target.value; $('#hist-list').innerHTML = histList(today()); }
  }

  function init() {
    loadAll();
    applyTheme();
    applyLang();
    render();
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    $('#lang').addEventListener('change', function (e) { setLang(e.target.value); });
    $('#theme-btn').addEventListener('click', function () {
      var dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
      prefs.theme = dark ? 'light' : 'dark';
      savePrefs();
      applyTheme();
    });
    $('#settings-btn').addEventListener('click', settingsDialog);
    $('#add-btn').addEventListener('click', function () {
      var r = route();
      var preset = r.name === 'person' ? { person: (C.itemsOf(state, r.key)[0] || {}).person || '' } : ui.filter === 'in' ? { dir: 'in' } : ui.filter === 'money' ? { kind: 'money' } : null;
      itemForm(null, preset);
    });
    $('#dialog-x').addEventListener('click', closeDialog);
    $('#backdrop').addEventListener('click', closeDialog);
    $('#toast-undo').addEventListener('click', function () { $('#toast').hidden = true; undo(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('#dialog').hidden) { closeDialog(); return; }
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.ctrlKey || e.metaKey || e.altKey || !$('#dialog').hidden) return;
      if (e.key === 'n' || e.key === 'N') { e.preventDefault(); itemForm(); }
      else if (e.key === 'h' || e.key === 'H') location.hash = '#/';
      else if (e.key === 'p' || e.key === 'P') location.hash = '#/people';
      else if (e.key === 's' || e.key === 'S') location.hash = '#/stats';
      else if (e.key === '/' && $('#q')) { e.preventDefault(); $('#q').focus(); }
      else if ((e.key === 'z' || e.key === 'Z') && undoStack.length) undo();
    });
    window.addEventListener('hashchange', function () { render(); window.scrollTo(0, 0); });
    window.addEventListener('storage', function (e) { if (e.key === DATA_KEY) { loadAll(); render(); } });
    var day = today();
    setInterval(function () { if (today() !== day) { day = today(); render(); } }, 60000);
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
