// The Daily Duty Report puts a teacher's name in front of the Director, so every way it could name the wrong person
// is pinned here. Runs the REAL functions from index.html (2026-12-26).
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
// Every top-level declaration in the page, keyed by name; the ones under test are evaluated exactly as shipped.
const items = {}; { const top = /^(?:async )?(?:function|const|let|var) ?([A-Za-z_$][\w$]*)/; let cur = null;
  for (const l of src.split('\n')) { const h = l.match(top); if (h) { cur = h[1]; if (items[cur]) { cur = null; continue; } items[cur] = ''; } else if (/^(\/\/|<\/?script)/.test(l)) cur = null; if (cur) items[cur] += l + '\n'; } }
const need = Object.keys(items).filter(k => /^__(dd|DD|tt|TT|test|TEST)/.test(k) && !/^__(ttPrint)/.test(k)).concat(['__dailyDuties', 'TEST_SCHEDULE', '__clsNum', 'ROMAN_NUM', '__clsTokLabel', 'normSection', 'safeId', 'fmtDate', '__dmy', 'nmKey', '__ctList', '__teacherSubjKey', '_attId', '__staffKey', '__staffDayStatus', '__staffAutoAbsent', '__noClockList']);
globalThis.window = {}; globalThis.DEFAULT_USERS = {}; globalThis.__isAcademicCls = (c) => !OFF.includes(c); let OFF = [];
const missing = ['__dailyDuties', '__ddTests', '__ddCanLog', '__ttTeacherTimeline', '__ttTeacherCovers', '__testsToday', '__staffDayStatus'].filter(n => !items[n]); if (missing.length) { console.error('  missing ' + missing); process.exit(2); }
(0, eval)([...new Set(need)].filter(n => items[n]).map(n => items[n].replace(/^(const|let) /, 'var ')).join('\n'));
let pass = 0, fail = 0; const ok = (n, c, got) => { c ? pass++ : (fail++, console.log('  FAIL:', n, got === undefined ? '' : JSON.stringify(got))); };

const WED = '2026-12-23', THU = '2026-12-24', SAT = '2026-12-26';
const gs = { schedules: [{ assignedClasses: ['6', '7', '12'], periods: [{ no: 1, start: '08:00', end: '08:40' }, { no: 2, start: '08:40', end: '09:20' }, { no: 3, start: '09:20', end: '10:00' }, { no: 4, start: '14:10', end: '14:50' }] }] };
const day = (o) => ({ Wednesday: o, Thursday: o, Saturday: o });
const cell = (subject, teacher) => ({ subject, teacher });
const tt = {
  '6_A': day({ 1: cell('Mathematics', 'Mr. Asim'), 2: cell('Mathematics', 'Mr. Asim'), 3: cell('English Language', 'Ms. Bela'), 4: cell('Mathematics', 'Mr. Asim') }),
  '6_B': day({ 1: cell('Dance', 'Mr. Dev'), 2: cell('English', 'Ms. Bela') }),
  '12_A': day({ 1: cell('Physical Education', 'Mr. Gopal') }), '12_B': day({ 1: cell('Physical Education', 'Mr. Gopal') }) };
const T = (username, name, classes, subjects, more) => Object.assign({ username, name, role: 'teacher', classes, subjects }, more || {});
const asim = T('asim', 'Mr. Asim', ['Class 6-A'], ['Mathematics']), bela = T('bela', 'Ms. Bela', [], [], { teachingPairs: ['Class 6-A|English', 'Class 6-B|English'] }), dev = T('dev', 'Mr. Dev', [], []), gopal = T('gopal', 'Mr. Gopal', ['Class 12-A', 'Class 12-B'], []);
const dir = { dir_6: { clsNum: '6', students: [{ admNo: '1', section: 'A' }, { admNo: '2', section: 'B' }, { admNo: '3', section: 'C', status: 'Left' }] }, dir_SIP_CLASS: { clsNum: 'SIP_CLASS', students: [{ admNo: '4', section: 'A' }] } };
const inAt = (d, ...us) => Object.fromEntries(us.map(u => [_attId(u, d), { username: u, date: d, status: 'present' }]));
const log = (id, name, period, cls, section, subject, hw, more) => Object.assign({ teacherId: id, teacherName: name, date: WED, period, class: cls, section, subject, topic: 't', hw }, more || {});
const base = { today: SAT, nowMin: 900, nowHM: '15:00', teachers: [asim, bela, dev, gopal], logs: [], att: {}, staffAtt: inAt(WED, 'asim', 'bela', 'dev', 'gopal'), leaves: {}, tt, gs, testCfg: { classes: { 6: {}, 7: {}, 8: {}, 9: {}, 10: {}, 11: {}, 12: {} } }, cal: {}, dir, tests: {}, ctMap: { 'Class 6-A': ['asim'], 'Class 6-B': 'bela' } };
const run = (o, ds) => __dailyDuties(ds || WED, Object.assign({}, base, o || {}));
const of = (R, u) => R.rows.find(r => r.username === u);

// ── class log ──
let R = run();
ok('every period of a teacher\'s day is due once the day is past', of(R, 'asim').log.due === 3 && of(R, 'asim').log.missing.length === 3, of(R, 'asim').log);
R = run({ logs: [log('asim', 'Mr. Asim', '1', '6', 'A', 'Mathematics', 'Ex 1'), log('asim', 'Mr. Asim', 2, 'Class 6', 'a', 'Mathematics', '')] });
ok('saved periods are matched whatever the class and period format', of(R, 'asim').log.missing.map(g => g.no).join() === '4', of(R, 'asim').log);
ok('one homework entry covers a double period of the same subject', of(R, 'asim').hw.missing.length === 0 && of(R, 'asim').hw.due === 1, of(R, 'asim').hw);
R = run({ logs: [log('asim', 'Mr. Asim', '7', '6', 'A', 'Mathematics', 'x')] });
ok('a log under the wrong period number still counts as one period done', of(R, 'asim').log.missing.length === 2, of(R, 'asim').log);
R = run({ logs: [log('sub', 'Mr. Sub', '3', '6', 'A', 'English', 'x')] });
ok('a period someone else logged is not blamed on the timetable teacher', !of(R, 'bela').log.missing.some(g => g.no === '3'), of(R, 'bela').log);
ok('sections taught together are one period, not two', of(R, 'gopal').log.due === 1 && of(R, 'gopal').log.missing[0].secs.join() === 'A,B', of(R, 'gopal').log);
ok('no homework is asked for PE', of(R, 'gopal').hw.due === 0);
R = run({ logs: [log('asim', 'Mr. Asim', '1', '6', 'A', 'Mathematics', ' - ')] });
ok('a dash is not homework', of(R, 'asim').hw.missing.length === 1 && of(R, 'asim').hw.blank.length === 1, of(R, 'asim').hw);

// ── who cannot save ──
ok('a teacher with no assignment is listed as blocked, not as missing', of(R, 'dev').log.missing.length === 0 && of(R, 'dev').score === 0 && R.blocked.length === 1 && R.blocked[0].username === 'dev', R.blocked);
ok('English Language on the timetable is allowed by an English pair', __ddCanLog(bela, '6', 'A', 'English') && !__ddCanLog(bela, '6', 'A', 'Hindi'));
ok('without pairs the older class + subject access is honoured', __ddCanLog(asim, '6', 'A', 'Mathematics') && !__ddCanLog(asim, '6', 'B', 'Mathematics'));
ok('an empty subject list allows any subject, as the rule does', __ddCanLog(gopal, '12', 'A', 'Physical Education'));
ok('the rule\'s subject aliases are honoured', __ddCanLog(T('x', 'X', ['Class 9-A'], ['Physics']), '9', 'A', 'Science') && __ddCanLog(T('x', 'X', ['Class 9-A'], ['Social Studies']), '9', 'A', 'Social Science'));

// ── today: only finished periods; sessions still running are not due ──
R = run({ staffAtt: inAt(SAT, 'asim'), nowMin: 14 * 60 + 20 }, SAT);
ok('a period still running today is not missing', of(R, 'asim').log.missing.map(g => g.no).join() === '1,2', of(R, 'asim').log);
R = run({ staffAtt: inAt(SAT, 'asim'), nowMin: 7 * 60 + 30, nowHM: '07:30' }, SAT);
ok('before the first bell nothing is due', of(R, 'asim').log.due === 0 && R.registers.length === 0 && R.registersDue === false, R.registers);

// ── attendance registers ──
R = run({ att: { a: { cls: 'Class 6', section: 'A', date: WED, status: { 1: 'P' } } } });
ok('a taken register is not listed', !R.registers.some(s => s.label === '6-A'), R.registers);
ok('an untaken one is charged to its class teacher', of(R, 'bela').registers.join() === '6-B', of(R, 'bela'));
ok('a section of only left pupils is not expected', !R.registers.some(s => s.label === '6-C'));
ok('a section with no class teacher is shown without a name', R.registers.some(s => s.label === 'SIP-A' && !s.owners.length && !s.set), R.registers);
R = run({ att: { a: { cls: 'Class 6', section: 'A', date: WED, status: { 1: 'U' } } } });
ok('a register left all unmarked is not taken', R.registers.some(s => s.label === '6-A'));
R = run({ att: { a: { cls: 'Class 6', section: 'A', date: WED, holiday: true } } });
ok('a section marked holiday is not chased', !R.registers.some(s => s.label === '6-A'));
OFF = ['Class SIP']; ok('a class set to students & fees only is not expected', !run().registers.some(s => s.label === 'SIP-A')); OFF = [];

// ── people who are away ──
const lv = (o) => ({ l: Object.assign({ status: 'approved', teacherName: 'Mr. Asim', from: '2026-12-22', to: '2026-12-24' }, o || {}) });
R = run({ staffAtt: {}, leaves: lv() });
ok('a teacher on approved leave is away, not missing', !of(R, 'asim') && R.away.some(a => a.name === 'Mr. Asim' && a.why === 'on leave'), R.away);
ok('their register says the owner is away', R.registers.find(s => s.label === '6-A').awayOwners.join() === 'Mr. Asim');
R = run({ staffAtt: {}, leaves: lv({ status: 'pending' }) });
ok('a leave request nobody approved does not excuse the day', !!of(R, 'asim'));
R = run({ staffAtt: {}, leaves: lv({ returned: true, returnedOn: WED }) });
ok('a teacher who came back early is expected again, check-in included', !!of(R, 'asim') && of(R, 'asim').checkin === true);
R = run({ staffAtt: { [_attId('asim', WED)]: { username: 'asim', date: WED, status: 'absent' } } });
ok('a teacher marked absent is away', !of(R, 'asim') && R.away[0].why === 'absent');
R = run({ staffAtt: {} });
ok('no check-in at all is reported as its own item', of(R, 'asim').checkin === true);
R = run({ staffAtt: { __config: { noClock: ['asim'] } } });
ok('a teacher exempt from check-in is not asked for one', of(R, 'asim').checkin === false);

// ── cover duty ──
R = run({ staffAtt: inAt(WED, 'bela', 'dev'), leaves: lv({ periodSubstitutes: { Wed: { 1: 'Mr. Dev' } } }) });
ok('a cover period is due from the substitute, who may always save it', of(R, 'dev').log.missing.some(g => g.cover && g.cls === '6' && g.no === '1'), of(R, 'dev').log);
ok('and no homework is asked for it', of(R, 'dev').hw.due === 0);

// ── closed days ──
ok('Sunday is closed', run({}, '2026-12-20').closed === 'Sunday');
ok('a calendar holiday is closed, across its range', run({ cal: { h: { type: 'Holiday', title: 'Break', date: '2026-12-22', endDate: THU } } }).closed === 'Break');
ok('a day with no record of any kind says so', run({ staffAtt: {} }).quiet === true && run().quiet === false);

// ── tests ── week 3 of the month is column 0
const cfg = (cls, dayName, a, b) => ({ classes: Object.assign({}, base.testCfg.classes, { [cls]: { [dayName]: [a, b] } }) });
const test = (o) => ({ t1: Object.assign({ cls: 'Class 6', subj: 'Mathematics', section: '', testDate: '2026-12-16', topics: ['Integers'], by: 'Mr. Asim' }, o || {}) });
const TT = { testCfg: cfg('6', 'Wed', 'Maths', '') }; // Wednesdays 2 and 16 December
R = run(TT);
ok('a scheduled test with nothing recorded is listed for its teacher', of(R, 'asim').tests.length === 1 && of(R, 'asim').tests[0].date === '2026-12-16' && !of(R, 'bela').tests.length, of(R, 'asim').tests);
ok('only the section that studies it is asked for', of(R, 'asim').tests[0].secs.join() === 'A');
ok('a recorded test clears it', !of(run(Object.assign({ tests: test() }, TT)), 'asim').tests.length);
ok('Maths and Mathematics are the same subject', !of(run(Object.assign({ tests: test({ subj: 'Maths', section: 'A' }) }, TT)), 'asim').tests.length);
ok('so does one taken a few days late', !of(run(Object.assign({ tests: test({ testDate: '2026-12-21' }) }, TT)), 'asim').tests.length);
ok('and one held exactly a week late', !of(run(Object.assign({ tests: test({ testDate: WED }) }, TT)), 'asim').tests.length);
ok('but not one from another fortnight', of(run(Object.assign({ tests: test({ testDate: '2026-12-08' }) }, TT)), 'asim').tests.length === 1);
ok('one recorded for another section does not', of(run(Object.assign({ tests: test({ section: 'B' }) }, TT)), 'asim').tests.length === 1);
ok('a test two days old is not chased yet', !of(run({ testCfg: cfg('6', 'Mon', 'Maths', 'Maths') }), 'asim').tests.some(t => t.date === '2026-12-21'));
ok('a test on a holiday is not expected', !of(run(Object.assign({ cal: { h: { type: 'Holiday', date: '2026-12-16' } } }, TT)), 'asim').tests.length);
R = run({ tests: test({ topics: ['  '] }) });
ok('a recent test with a blank topic is listed for whoever entered it', of(R, 'asim').noTopic.length === 1 && !of(R, 'bela').noTopic.length);
ok('an old test with no topic is not brought up every day', !of(run({ tests: test({ topics: [], testDate: '2026-05-21' }) }), 'asim').noTopic.length);
const P = __ddPapers('Social Science / Biology (Sec B)');
ok('a split cell reads as two papers, one for section B', P.length === 2 && P[0].sec === '' && P[1].sk === 'biology' && P[1].sec === 'B', P);
ok('an optional cell reads as its three papers', __ddPapers('Optional (Hindi / CS / PE)').map(p => p.sk).join() === 'hindi,computer,physicaleducation', __ddPapers('Optional (Hindi / CS / PE)'));
ok('a subject restricted to one section is read', __ddPapers('Sanskrit (Sec A)')[0].sec === 'A' && __ddPapers('Sanskrit (Sec A)')[0].sk === 'sanskrit');
ok('Pol. Science matches Political Science', __ddPapers('Pol. Science')[0].sk === __ddSubj('Political Science'));
// Classes 9 and 10 record Physics, Chemistry and Biology tests either way.
const t9 = { tt: { '9_A': day({ 1: cell('Physics', 'Mr. Asim'), 2: cell('Biology', 'Ms. Bela') }) }, testCfg: cfg('9', 'Wed', 'Physics', '') };
ok('a Science test by the Physics teacher clears the Physics test', !of(run(Object.assign({ tests: test({ cls: 'Class 9', subj: 'Science' }) }, t9)), 'asim').tests.length);
ok('a Science test by the Biology teacher does not', of(run(Object.assign({ tests: test({ cls: 'Class 9', subj: 'Science', by: 'Ms. Bela' }) }, t9)), 'asim').tests.length === 1);
ok('nor does one whose original subject was Biology', of(run(Object.assign({ tests: test({ cls: 'Class 9', subj: 'Science', subjOrig: 'Biology', by: 'Ms. Bela' }) }, t9)), 'asim').tests.length === 1);

// ── the words ──
globalThis.SCHOOL_NAME = 'S'; globalThis.BRANCH_LABEL = 'B'; globalThis.honorific = (n) => n; (0, eval)(items.__ddReportText.replace(/^/, ''));
R = run(TT); const text = __ddReportText(R, { day: 'Wednesday', at: '6 pm' });
ok('the text names each teacher once', (text.match(/^\d+\. /gm) || []).length === R.rows.filter(r => r.score).length);
ok('and says who cannot save', /CANNOT SAVE A LOG UNTIL ASSIGNED: Mr\. Dev \(6-B Dance\)/.test(text), text);
ok('and never prints undefined', !/undefined|null|NaN/.test(text), text);
// ── the line on the Director's and VP's home ──
{ const row = (o) => Object.assign({ score: 1, registers: [], log: { missing: [] }, hw: { missing: [] }, tests: [], noTopic: [], checkin: false }, o), H = (o) => __ddHomeText(Object.assign({ rows: [], registers: [] }, o));
  const L = { log: { missing: [1] } }, W = { hw: { missing: [1] } };
  ok('home line: closed, quiet, unread and all-done days say nothing', H({ closed: 'Sunday', rows: [row(L)] }) === '' && H({ quiet: true, rows: [row(L)] }) === '' && __ddHomeText(null) === '' && H({ rows: [row({ score: 0 })] }) === '');
  ok('home line: one teacher', H({ rows: [row(Object.assign({}, L, W))] }) === '1 teacher has class logs missing · 1 has homework missing', H({ rows: [row(Object.assign({}, L, W))] }));
  ok('home line: several; registers and check-in are left to the home', H({ rows: [row(L), row(L), row(W), row(W), row({ checkin: true })], registers: [{ label: 'SIP-A' }] }) === '2 teachers have class logs missing · 2 have homework missing');
  ok('home line: homework alone names teachers', H({ rows: [row(W), row(W)] }) === '2 teachers have homework missing');
  ok('home line: tests, a register or a missed check-in alone do not raise it', H({ rows: [row({ tests: [1] }), row({ checkin: true })], registers: [{ label: '6-A' }] }) === '');
  const real = run(); ok('home line: counts the same teachers as the report', __ddHomeText(real).startsWith(real.rows.filter(__DD_HAS.log).length + ' teacher'), __ddHomeText(real)); }
console.log(`  ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
