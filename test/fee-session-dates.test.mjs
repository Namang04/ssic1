// A child admitted in December 2026 for 2027-28 was shown July and October 2026 as overdue, with late fines
// (2026-12-28). 2027-28 had no fee structure of its own, so it borrowed 2026-27's, due dates included. The amounts
// are still borrowed; the dates must belong to the session in use. And 2026-27 itself must not move by a rupee.
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const grab = (name) => { const i = src.search(new RegExp('^function ' + name + '\\(', 'm')); if (i < 0) { console.error('  missing ' + name); process.exit(2); }
  const b = src.indexOf('{', src.indexOf(')', i)); let d = 0, j = b; for (;; j++) { const c = src[j]; if (c === '{') d++; else if (c === '}') { if (--d === 0) break; } } return src.slice(i, j + 1); };
const line = (re) => { const m = src.match(re); if (!m) { console.error('  missing ' + re); process.exit(2); } return m[0]; };
const block = (from, to) => { const i = src.indexOf(from), j = src.indexOf(to, i); if (i < 0 || j < 0) { console.error('  missing ' + from); process.exit(2); } return src.slice(i, j); };
globalThis.window = { __currentBranch: 'greencity', __storeTag: '' };
const fns = ['normSection', '__feeList', '__feeOnList', '__feeListOver', '__feeStreamKey', '__feeStreamAmts', '__feeHeadsFor', '__feeClasses', '__admFee', 'streamFeeOf', 'studentAnnualFee', 'feeDueNow', '__feeAgeDays', '__sessDocs', '__feeDatesFor', '__feeDocFor', '__feeYearStart'];
(0, eval)(block('const DEFAULT_FEE_STRUCTURE=', 'function __feeList(') + '\n' + line(/^var __feeDocMemo=.*$/m) + '\n' + fns.map(grab).join('\n') +
  '\n' + [...fns, 'DEFAULT_FEE_STRUCTURE', '__BRANCH_FEE_CLASSES', '__FEE_LIST_2728'].map(n => `globalThis.${n}=${n};`).join(''));
let pass = 0, fail = 0; const ok = (n, c) => { c ? pass++ : (fail++, console.log('  FAIL:', n)); };
const at = (tag) => { window.__storeTag = tag; };
const mk = (a, y = 2026, fine = 200) => [{ name: 'I Installment', amount: a[0], due: '', fine: 0 }, { name: 'II Installment', amount: a[1], due: y + '-07-10', fine },
  { name: 'III Installment', amount: a[2], due: y + '-10-10', fine }, { name: 'IV Installment', amount: a[3], due: (y + 1) + '-01-10', fine }];
const saved = { __structure: { classes: { 'Class 9': mk([15000, 11500, 11500, 11500]), 'Class 1': mk([12500, 6500, 6500, 6500]) }, updatedAt: 'x' }, __waivers: { byAdm: {} } };
const frozen = JSON.stringify(saved);
const st = (data, tag) => { at(tag); return Object.assign({}, __feeClasses(), (__sessDocs(data, tag).__structure || {}).classes || {}); };
const dueOn = (heads, day, paid = 0) => { const d = feeDueNow(heads, paid, day, 0); return Math.max(0, d.dueAmt + d.fineAmt - paid); };

// ── the reported child: Class 9, new, admitted 28 Dec 2026 ──
ok('before: this year\'s structure gives the figure in the photo, 38,400', dueOn(st(saved, '')['Class 9'], '2026-12-28') === 38400);
const nine = st(saved, '2728')['Class 9'];
ok('in 2027-28 only the first installment is payable, no fine', dueOn(nine, '2026-12-28') === 13000 && feeDueNow(nine, 0, '2026-12-28', 0).fineAmt === 0);
ok('the dates are next year\'s', nine.map(h => h.due).join() === ',2027-07-10,2027-10-10,2028-01-10');
ok('names and late fees are Greencity\'s own', nine.every((h, i) => h.name === saved.__structure.classes['Class 9'][i].name && h.fine === saved.__structure.classes['Class 9'][i].fine));
ok('the full-year figure stays 55,500', studentAnnualFee('Class 9', 'A', 'New', st(saved, '2728')) === 55500);
ok('once the first installment is paid nothing is due', dueOn(nine, '2026-12-28', 13000) === 0);
ok('the second falls due on 10 July 2027, not before', dueOn(nine, '2027-07-09', 13000) === 0 && dueOn(nine, '2027-07-10', 13000) === 12700);

// ── how long it has been owed ──
at('2728');
ok('nothing is aged before the session starts', __feeAgeDays(nine, 0, '2026-12-28') === 0);
ok('an undated installment ages from 1 April 2027', __feeAgeDays(nine, 0, '2027-04-11') === 10);
at('');
ok('2026-27 still ages it from 1 April 2026', __feeAgeDays(saved.__structure.classes['Class 9'], 0, '2026-12-28') === 271 && __feeAgeDays(saved.__structure.classes['Class 9'], 0, '2027-02-01') === 306);

// ── 2026-27 is exactly as it was ──
ok('the saved document comes back as the very same object', __sessDocs(saved, '').__structure === saved.__structure);
ok('so do the built-in fees', __feeClasses() === DEFAULT_FEE_STRUCTURE);
delete window.__storeTag; ok('...also before the session is known', __feeClasses() === DEFAULT_FEE_STRUCTURE); at('');
ok('nothing here ever writes into the saved document', JSON.stringify(saved) === frozen);

// ── classes the school never saved use the built-in list ──
const ten = st(saved, '2728')['Class 10'];
ok('built-in dates move on too', ten.map(h => h.due).join() === '2027-04-10,2027-07-10,2027-10-10,2028-01-10' && DEFAULT_FEE_STRUCTURE['Class 10'][0].due === '2026-04-10');
window.__currentBranch = 'surajkund'; at('2728');
ok('and for a campus with its own list', __feeClasses()['Class 9'].map(h => h.due).join() === '2027-04-01,2027-07-10,2027-10-10,2028-01-01' && __BRANCH_FEE_CLASSES.surajkund['Class 9'][0].due === '2026-04-01');
window.__currentBranch = 'greencity';

// ── a structure saved for 2027-28 itself ──
const own = { ...saved, __structure__y2728: { classes: { 'Class 9': mk([16000, 12000, 12000, 12000], 2027), 'Class 1': mk([12500, 6500, 6500, 6500]), 'Class 6': [{ name: 'Advance', amount: 5000, due: '2027-03-15', fine: 0 }] } } };
const o = st(own, '2728');
ok('its own dates and amounts are used as typed', o['Class 9'].map(h => h.due).join() === ',2027-07-10,2027-10-10,2028-01-10' && o['Class 9'][0].amount === 16000);
ok('a class copied along with last year\'s dates is moved on', o['Class 1'].map(h => h.due).join() === ',2027-07-10,2027-10-10,2028-01-10');
ok('a date typed for just before the session stays', o['Class 6'][0].due === '2027-03-15');
ok('2026-27 does not see any of it', st(own, '')['Class 9'][0].amount === 15000 && st(own, '')['Class 9'][1].due === '2026-07-10');
ok('2028-29 borrows from the nearest year and lands in its own', st(own, '2829')['Class 9'].map(h => h.due).join() === ',2028-07-10,2028-10-10,2029-01-10' && st(own, '2829')['Class 1'][1].due === '2028-07-10');

// ── saving one class must not disturb the form, and must round-trip ──
ok('same document, same object: the form does not reset while typing', __sessDocs(saved, '2728').__structure === __sessDocs(saved, '2728').__structure);
ok('a different year gets its own', __sessDocs(saved, '2829').__structure !== __sessDocs(saved, '2728').__structure);
const roundTrip = { ...saved, __structure__y2728: { classes: __sessDocs(saved, '2728').__structure.classes } };
ok('saving what is shown and reading it back changes nothing', JSON.stringify(st(roundTrip, '2728')) === JSON.stringify(st(saved, '2728')));

// ── odd data ──
ok('no structure at all is fine', __sessDocs({}, '2728').__structure === undefined && __sessDocs({ __structure: {} }, '2728').__structure.classes === undefined);
ok('undated, blank and broken rows pass through', (() => { const r = __feeDatesFor({ A: [{ amount: 1 }], B: null, C: [null, { due: 'soon' }, { due: '2026-07-10' }] }, '2728', false); return r.A[0].amount === 1 && r.B === null && r.C[0] === null && r.C[1].due === 'soon' && r.C[2].due === '2027-07-10'; })());
ok('29 February never becomes an impossible date', __feeDatesFor({ A: [{ due: '2028-02-29' }] }, '2829', false).A[0].due === '2029-02-28');

// ══ the school's 2027-28 list, typed here from the PDF: [class, section, admission, I, II, III, IV, old total, new total] ══
const PDF = [
  ['Class 1', 'A', 4000, 13000, 7000, 7000, 7000, 34000, 38000], ['Class 2', 'B', 4000, 13000, 7000, 7000, 7000, 34000, 38000],
  ['Class 3', 'A', 5000, 13000, 8000, 8000, 8000, 37000, 42000], ['Class 4', 'A', 5000, 13000, 8000, 8000, 8000, 37000, 42000], ['Class 5', 'A', 5000, 13000, 8000, 8000, 8000, 37000, 42000],
  ['Class 6', 'A', 5000, 13100, 9300, 9300, 9300, 41000, 46000], ['Class 7', 'A', 5000, 13100, 9300, 9300, 9300, 41000, 46000], ['Class 8', 'A', 5000, 13100, 9300, 9300, 9300, 41000, 46000],
  ['Class 9', 'A', 5000, 13000, 12500, 12500, 12500, 50500, 55500], ['Class 10', 'A', 0, 18000, 13000, 13000, 13000, 57000, 57000],
  ...['A', 'B', 'MATH', 'BIO', 'A-MATH'].map(x => ['Class 11', x, 5000, 20500, 14500, 14500, 14500, 64000, 69000]),
  ...['A(COMP)', 'MATH(COMP)', 'BIO (COMP)', 'A-MATH(COMP)'].map(x => ['Class 11', x, 5000, 20500, 15500, 15500, 15500, 67000, 72000]),
  ...['C', 'COM', 'COMMERCE', 'D', 'HUM'].map(x => ['Class 11', x, 5000, 20500, 14000, 14000, 14000, 62500, 67500]),
  ...['C(COMP)', 'COM(COMP)', 'C-COM(COMP)', 'HUM(COMP)'].map(x => ['Class 11', x, 5000, 20500, 14500, 14500, 14500, 64000, 69000]),   // the PDF leaves admission blank here: a typo, says the Director
  ...['A', 'B', 'BIO', 'MATH'].map(x => ['Class 12', x, 0, 23500, 15000, 15000, 15000, 68500, 68500]),
  ...['A(COMP)', 'B-BIO(COMP)'].map(x => ['Class 12', x, 0, 23500, 16000, 16000, 16000, 71500, 71500]),
  ...['C', 'COM', 'D', 'HUM'].map(x => ['Class 12', x, 0, 23500, 14500, 14500, 14500, 67000, 67000]),
  ...['C(COMP)', 'COM (COMP)'].map(x => ['Class 12', x, 0, 23500, 15000, 15000, 15000, 68500, 68500])];
const full = { __structure: { classes: {} } }; Object.keys(DEFAULT_FEE_STRUCTURE).forEach(c => { full.__structure.classes[c] = mk(DEFAULT_FEE_STRUCTURE[c].map(h => h.amount)); });
const bad = (data) => { const S = st(data, '2728'); return PDF.filter(([c, sec, adm, a, b, d, e, oldT, newT]) => { const hs = __feeHeadsFor(S, c, sec);
  return hs.map(h => h.amount).join() !== [a, b, d, e].join() || __admFee(c) !== adm || studentAnnualFee(c, sec, 'Old', S) !== oldT || studentAnnualFee(c, sec, 'New', S) !== newT || hs.reduce((x, h) => x + h.amount, 0) !== oldT; }); };
ok('every row of the PDF: installments, admission, old and new totals: ' + JSON.stringify(bad(full)), bad(full).length === 0);
ok('...and the same when no structure was ever saved: ' + JSON.stringify(bad({})), bad({}).length === 0);
ok('dates and late fees stay Greencity\'s for every stream', ['A', 'D', 'BIO (COMP)'].every(x => __feeHeadsFor(st(full, '2728'), 'Class 11', x).map(h => h.due + '/' + h.fine).join() === '/0,2027-07-10/200,2027-10-10/200,2028-01-10/200'));
ok('a XI pupil with no stream yet is billed as Science', [ '', 'COMP', null ].every(x => __feeHeadsFor(st(full, '2728'), 'Class 11', x).reduce((n, h) => n + h.amount, 0) === 64000 && studentAnnualFee('Class 11', x, 'New', st(full, '2728')) === 69000));
ok('Class SIP is not on the list: last year\'s amounts, this session\'s dates', st(full, '2728')['Class SIP'].map(h => h.amount + h.due).join() === '10000,100002027-07-10,100002027-10-10,100002028-01-10' && __admFee('Class SIP') === 0);
ok('a class saved in an odd shape still gets the list\'s four installments', __feeListOver({ 'Class 9': [{ name: 'Whole year', amount: 1, due: '' }] })['Class 9'].map(h => h.name + h.amount + h.due).join() === 'I Installment13000,II Installment125002027-07-10,III Installment125002027-10-10,IV Installment125002028-01-10');
ok('rows saved out of order are matched by date', __feeOnList([{ name: 'II', due: '2027-07-10' }, { name: 'I', due: '' }], [5, 6]).map(h => h.name + h.amount).join() === 'I5,II6');
// 2026-27, class by class, exactly as before the list existed
at(''); const S26 = st(full, '');
const was = (c, sec, on) => { const n = c.replace('Class ', ''), C = /COMP/.test(sec), sci = /^(A|B|MATH|BIO)/.test(sec); const b = n === '11' ? (C ? 66000 : 64000) : n === '12' ? (sci ? (C ? 71500 : 69500) : (C ? 70000 : 68000)) : S26[c].reduce((a, h) => a + h.amount, 0);
  return b + (on === 'New' ? ({ 1: 4000, 2: 4000, 3: 5000, 4: 5000, 5: 5000, 6: 5000, 7: 5000, 8: 5000, 9: 6000, 11: 6000 }[n] || 0) : 0); };
ok('2026-27 bills every class and stream as it did', PDF.every(([c, sec]) => studentAnnualFee(c, sec, 'Old', S26) === was(c, sec, 'Old') && studentAnnualFee(c, sec, 'New', S26) === was(c, sec, 'New') && __feeHeadsFor(S26, c, sec) === S26[c]));
// what the Director saves for 2027-28 wins over the list
const typed = { ...full, __structure__y2728: { classes: { ...st(full, '2728'), 'Class 9': mk([14000, 12500, 12500, 12500], 2027) } } };
ok('a class saved for 2027-28 keeps its typed amount', st(typed, '2728')['Class 9'][0].amount === 14000 && st(typed, '2728')['Class 8'][0].amount === 13100);
ok('2028-29 follows 2027-28, not 2026-27', st(typed, '2829')['Class 9'][0].amount === 14000 && st(typed, '2829')['Class 8'][0].amount === 13100 && st(full, '2829')['Class 9'][0].amount === 13000);
// campuses
at('2728'); window.__currentBranch = 'maniram'; ok('a campus the list was not given for is not billed by it', __feeList() === null && Object.keys(__feeClasses()).length === 0);
window.__currentBranch = 'surajkund'; ok('Surajkund\'s view uses the same list with its own dates', __feeClasses().LKG.map(h => h.amount + h.due).join() === '129002027-04-01,57002027-07-10,57002027-10-10,57002028-01-01');
window.__currentBranch = 'greencity'; ok('a document read while another campus was open is not remembered wrongly', (() => { window.__currentBranch = 'maniram'; const a = __sessDocs(full, '2728').__structure.classes['Class 9'][0].amount; window.__currentBranch = 'greencity'; return a === 15000 && __sessDocs(full, '2728').__structure.classes['Class 9'][0].amount === 13000; })());
at('');
console.log(`fee-session-dates: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
