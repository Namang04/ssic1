// Marks print as entered and percentages carry their decimals (Director, 2026-12-29: "if its in decimal let it be decimal
// even the percentage should be decimal where ever required"). Class 8-A Unit Test II showed two pupils on 150/160 with 94%
// and 93%: one really had 149.5. Grades and pass/fail must NOT move: they still use the whole-number percentage.
// Runs the REAL helpers and the REAL examResult / classResults / marksheet code from index.html.
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const body = (i) => { let d = 0, j = src.indexOf('{', i); for (;; j++) { const c = src[j]; if (c === '{') d++; else if (c === '}') { if (--d === 0) return src.slice(i, j + 1); } } };
const fn = (n) => { const i = src.search(new RegExp('^function ' + n + '\\(', 'm')); if (i < 0) { console.error('  missing ' + n); process.exit(2); } return body(i); };
const arrow = (n) => { const i = src.indexOf('const ' + n + '='); if (i < 0) { console.error('  missing ' + n); process.exit(2); } const e = src.indexOf('=>', i); return 'var ' + n + src.slice(i + 6 + n.length, e + 2) + body(e + 2) + ';'; };
let pass = 0, fail = 0; const ok = (n, c) => { c ? pass++ : (fail++, console.log('  FAIL:', n)); };

(0, eval)([fn('__mk'), fn('__pctx'), arrow('cbseGrade')].join('\n'));
ok('a half mark stays a half mark', __mk(18.5) === 18.5 && __mk(149.5) === 149.5);
ok('a whole mark has no decimals', String(__mk(19)) === '19' && String(__mk('20')) === '20');
ok('AB, blank and null pass through', __mk('AB') === 'AB' && __mk('') === '' && __mk(null) === null);
ok('floating-point dust never prints', __mk(0.1 + 0.2) === 0.3 && __mk(17.1 + 18.2 + 19.3) === 54.6);
ok('percentages: two places, only where needed', __pctx(149.5, 160) === 93.44 && __pctx(150, 160) === 93.75 && __pctx(148, 160) === 92.5 && String(__pctx(152, 160)) === '95');
ok('nothing to divide by gives 0, not NaN', __pctx(0, 0) === 0);

// the real exam result and class ranking, on a small class
const M = { A: [20, 20, 18, 20, 18, 19, 17, 20.5], B: [20, 20, 18, 20, 18, 19, 17, 18], C: [17, 19, 20, 17, 18.5, 20, 19, 19], D: [17, 19, 20, 17, 18, 20, 19, 19], E: [17, 19, 20, 17, 18, 20, 19, 18],
  F: [17, 19, 20, 17, 18, 20, 19, 19], G: ['AB', 19, 20, 17, 18, 20, 19, 19] };
const subs = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'].map(name => ({ name, max: 20 }));
globalThis.admOfExam = () => ''; globalThis.rosterOf = () => Object.keys(M);
globalThis._examMark = (ex, n, stu) => M[stu][subs.findIndex(s => s.name === n)];
(0, eval)(arrow('examResult')); (0, eval)(arrow('classResults'));
const cr = classResults({ cls: 'Class 8', subjects: subs }); const by = {}; cr.forEach(x => { by[x.student] = x; });
ok('149.5 is kept as 149.5 and is 93.44%', by.C.obt === 149.5 && by.C.pctx === 93.44);
ok('150 and 149.5 no longer share a rank or a percentage', by.B.obt === 150 && by.B.pctx === 93.75 && by.B.rank < by.C.rank);
ok('149.5, 149 and 148 rank apart, though all round to 93%', by.C.pct === 93 && by.D.pct === 93 && by.E.pct === 93 && by.C.rank < by.D.rank && by.D.rank < by.E.rank);
ok('truly equal totals still tie, and the next rank skips', by.D.rank === by.F.rank && by.E.rank === by.D.rank + 2);
ok('the subject percentage has its decimals', by.C.subjects[4].marks === 18.5 && by.C.subjects[4].pctx === 92.5);
ok('grade and pass still use the whole-number percentage', by.C.grade === cbseGrade(93) && by.C.pct === Math.round(149.5 / 160 * 100));
ok('an absent subject still counts out of its full maximum', by.G.max === 160 && by.G.subjects[0].marks === null && by.G.obt === 132);
ok('no grade moves: 90.63% stays A1 as before', cbseGrade(Math.round(145 / 160 * 100)) === 'A1');

// the screens and print-outs use the exact figure; no whole-number percentage is printed from an exam result
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) { console.error('  missing block ' + a); process.exit(2); } return src.slice(i, j); };
const exams = cut('const examResult=', '{/* PROGRESS');
ok('no exam print-out or screen shows x.pct / r.pct / s.pct directly', !/\b(x|r|s)\.pct\s*\+\s*["']%/.test(exams) && !/\{(x|r|s)\.pct\}%/.test(exams));
ok('the marksheet grades on the whole-number percentage', /cbseGrade\(ww\)/.test(exams) && /ww>=33/.test(exams));
ok('the student portal shows the same exact percentage', /\{ex\.pctx\}%/.test(src) && !/\{ex\.pct\}%/.test(src));
ok('the student profiles do too', (src.match(/\{e\.pctx\}%/g) || []).length === 2 && !/\{e\.pct\}%/.test(src));

ok('the grade badge prints the exact figure but grades on the whole number', /const GBadge=\(\{p,exact\}\)=>\{const g=gradeOf\(p\)/.test(src) && src.includes('{exact==null?p:exact}%'));
ok('the parent portal badges use it, for the exam and for each subject', src.includes('<GBadge p={r.pct} exact={r.pctx}/>') && src.includes('<GBadge p={s.pct} exact={s.pctx}/>'));

ok('the Class result list is ordered by the rank it shows, unranked last', src.includes('return r.sort((a,b)=>(a.rank||1e9)-(b.rank||1e9));'));

// unit tests and pre-boards are the paper marks only; Half-Yearly and Annual keep the /100 scheme (Director, 2026-12-29)
(0, eval)(fn('__isPreBoard') + '\n' + fn('__paperOnly'));
ok('Unit Test I / II, however typed', ['Unit Test I', 'Unit Test II', 'UNIT TEST 2', 'Unit  test - II'].every(name => __paperOnly({ name, term: 'Term 2' }) && !__isPreBoard({ name })));
ok('pre-boards, however typed, or by their term', ['First Pre-board Examination', 'Second Pre-Board', 'PREBOARD 1', 'Pre board', 'Pre\u2013Board-1'].every(name => __paperOnly({ name })) && __paperOnly({ name: 'Examination', term: 'Pre-Board' }));
ok('Half-Yearly, Annual and Board are not', ['Half-Yearly Examination', 'Annual Examination', 'Final Exam', 'Board Examination', '', undefined].every(name => !__paperOnly({ name, term: 'Term 2' })) && !__paperOnly(null));
ok('neither card builder puts them on the term scheme', (src.match(/const scholastic=__paperOnly\(ex\)\?\[\]:/g) || []).length === 2);
ok('the marksheet ignores "with internal marks" for them', src.includes('if(__paperOnly(ex))withInt=false;'));
ok('the Internal Marks tab never offers one as the term exam', src.includes('const exList=termExams.filter(e=>!__paperOnly(e));'));
ok('the results list shows the grade that is on the card', src.includes('max:t.n*100,grade:t.grade,anyFail:t.anyFail'));

console.log(`marks-decimal: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
