'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const I = require('../i18n.js');
const C = require('../core.js');

const langs = Object.keys(I.LANGS);
const en = I.STRINGS.en;
const holes = (v) => (typeof v === 'object' ? Object.values(v).join(' ') : v).match(/\{\w+\}/g) || [];

test('every language has every string, with the same placeholders', () => {
  for (const lang of langs) {
    const table = I.STRINGS[lang];
    assert.deepEqual(Object.keys(table).sort(), Object.keys(en).sort(), lang);
    for (const key of Object.keys(en)) {
      assert.equal(typeof table[key], typeof en[key], `${lang}.${key}`);
      const want = new Set(holes(en[key]).filter((h) => h !== '{n}'));
      const got = new Set(holes(table[key]).filter((h) => h !== '{n}'));
      assert.deepEqual([...got].sort(), [...want].sort(), `${lang}.${key}`);
      if (typeof en[key] === 'object') assert.ok(table[key].other, `${lang}.${key} needs an "other" form`);
    }
  }
});

test('Arabic plurals cover every form the language uses', () => {
  for (const [key, v] of Object.entries(I.STRINGS.ar)) {
    if (typeof v !== 'object') continue;
    for (const form of ['zero', 'one', 'two', 'few', 'many', 'other']) assert.ok(v[form], `ar.${key}.${form}`);
  }
});

test('plural forms follow each language', () => {
  assert.equal(I.t('en', 'daysN', { n: 1 }), '1 day');
  assert.equal(I.t('en', 'thingsN', { n: 0 }), '0 things');
  assert.equal(I.t('fr', 'thingsN', { n: 0 }), '0 objet');
  assert.equal(I.t('fr', 'lateN', { n: 3 }), '3 jours de retard');
  assert.equal(I.t('ar', 'daysN', { n: 2 }), 'يومين');
  assert.equal(I.t('ar', 'daysN', { n: 5 }), '5 أيام');
  assert.equal(I.t('ar', 'daysN', { n: 12 }), '12 يومًا');
  assert.equal(I.t('ar', 'thingsN', { n: 1 }), 'غرض واحد');
  assert.equal(I.t('en', 'stillHasN', { n: 2, name: 'Karim' }), 'Karim still has 2 of your things.');
});

test('missing keys fall back to English, then to the key itself', () => {
  assert.equal(I.t('xx', 'save'), 'Save');
  assert.equal(I.t('fr', 'no_such_key'), 'no_such_key');
  assert.equal(I.t('ar', 'givenBackToast', { what: 'المثقاب', name: 'كريم' }), 'أعدت المثقاب إلى كريم');
});

test('language and examples suit the person', () => {
  assert.equal(I.detect(['ar-DZ', 'fr']), 'ar');
  assert.equal(I.detect(['de-DE', 'fr-CA']), 'fr');
  assert.equal(I.detect(['de']), 'en');
  for (const lang of langs) {
    const s = I.sample(lang);
    assert.equal(s.people.length, 6);
    for (const k of ['book', 'bookNote', 'controller', 'payNote', 'drill', 'couscoussier', 'tent', 'jacket', 'cable']) assert.ok(s[k], `${lang}.${k}`);
  }
});

test('reminder messages exist for every tone and leave room for the date and payments', () => {
  for (const lang of langs) {
    for (const tone of C.TONES) {
      assert.match(I.STRINGS[lang]['msg_' + tone + '_thing'], /\{dueLine\}/, `${lang} ${tone} thing`);
      assert.match(I.STRINGS[lang]['msg_' + tone + '_money'], /\{paidLine\}/, `${lang} ${tone} money`);
    }
  }
});

test('every category, error and choice has a name in every language', () => {
  for (const lang of langs) {
    const s = I.STRINGS[lang];
    for (const k of C.CATEGORIES) assert.ok(s['cat_' + k], `${lang}.cat_${k}`);
    for (const k of C.DIRS) assert.ok(s['dir_' + k], `${lang}.dir_${k}`);
    for (const k of C.KINDS) assert.ok(s['kind_' + k], `${lang}.kind_${k}`);
    for (const n of C.QUICK_DUE) assert.ok(s['quickDue_' + n], `${lang}.quickDue_${n}`);
  }
});

test('every string the page asks for exists, and none is left unused', () => {
  const root = path.join(__dirname, '..');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const used = new Set();
  for (const m of app.matchAll(/\bt\('([a-zA-Z0-9_]+)'(?!\s*\+)/g)) used.add(m[1]);
  for (const m of app.matchAll(/t\([^()]*\?\s*'(\w+)'\s*:\s*'(\w+)'/g)) { used.add(m[1]); used.add(m[2]); }
  for (const m of html.matchAll(/data-i18n(?:-title|-aria)?="(\w+)"/g)) used.add(m[1]);
  // Keys the app builds from a name.
  C.CATEGORIES.forEach((k) => used.add('cat_' + k));
  C.DIRS.forEach((k) => used.add('dir_' + k));
  C.KINDS.forEach((k) => used.add('kind_' + k));
  C.QUICK_DUE.forEach((n) => used.add('quickDue_' + n));
  C.QUICK_DUE.forEach((n) => used.add('plus_' + n));
  C.TONES.concat(['returning', 'moreTime']).forEach((k) => used.add('tone_' + k));
  C.TONES.forEach((k) => C.KINDS.forEach((kind) => used.add('msg_' + k + '_' + kind)));
  ['returning', 'moreTime'].forEach((k) => C.KINDS.forEach((kind) => used.add('msg_' + k + '_' + kind)));
  ['system', 'light', 'dark'].forEach((k) => used.add('theme_' + k));
  ['all', 'out', 'in', 'money'].forEach((k) => used.add('filter_' + k));
  ['now', 'soon', 'later', 'undated'].forEach((k) => used.add('group_' + k));
  ['needDir', 'needKind', 'needPerson', 'needTitle', 'needAmount', 'belowPaid', 'badDate', 'dateFuture', 'dueBeforeDate',
    'noItem', 'badAmount', 'beforeLent', 'tooMuch'].forEach((k) => used.add(k));
  for (let i = 1; i <= 4; i++) used.add('pitch' + i);
  assert.deepEqual([...used].filter((k) => !(k in en)), [], 'strings that do not exist');
  assert.deepEqual(Object.keys(en).filter((k) => !used.has(k)), [], 'strings nobody uses');
});
