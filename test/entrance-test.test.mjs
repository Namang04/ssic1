// Entrance test details on WhatsApp (2026-12-08). The office ticks registered families and the app prepares, for
// each one, a message with the date, reporting time and syllabus of the class that family is seeking. The helpers
// are pulled out of index.html so these can never pass against a copy; the wiring is pinned by pattern.
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const grab = (name) => { const i = src.search(new RegExp('^function ' + name + '\\(', 'm')); if (i < 0) { console.error('  missing ' + name); process.exit(2); }
  let d = 0, j = i; for (;; j++) { const c = src[j]; if (c === '{') d++; else if (c === '}') { if (--d === 0) break; } } return src.slice(i, j + 1); };
const line = (re) => { const m = src.match(re); if (!m) { console.error('  missing ' + re); process.exit(2); } return m[0]; };
const names = ['__clsNum', '__uiClassLabel', '__entranceId', '__entClass', '__entFor', '__entStatus', '__entDay', '__entTime', '__entShort', '__entOrder', '__entMsg', '__entSchoolSyl'];
(0, eval)([line(/^const safeId=.*$/m), line(/^const ROMAN_NUM=.*$/m), line(/^var __ENT_MON=.*$/m), line(/^var __ENT_SCHOOL_SYL=.*$/m)].join('\n') + '\n' + names.map(grab).join('\n') +
  '\n' + names.concat(['safeId', '__ENT_SCHOOL_SYL']).map(n => 'globalThis.' + n + '=' + n + ';').join(''));

let pass = 0, fail = 0; const ok = (n, c) => { c ? pass++ : (fail++, console.log('  FAIL:', n)); };

// ── the settings document ──
ok('one settings document per session, starting "__"', __entranceId('2027-28') === '__entrance_2027_28');
ok('every reader of the collection skips it: id starts "__"', __entranceId('2028-29').indexOf('__') === 0);

// ── a class is matched however it was written ──
ok('"Class 9" and "IX" are the same class',      __entClass('Class 9') === 'Class 9' && __entClass('IX') === 'Class 9' && __entClass('9') === 'Class 9');
ok('a stream in brackets is ignored',            __entClass('XI (Science)') === 'Class 11');
ok('pre-primary classes keep their names',       __entClass('Nursery') === 'Nursery' && __entClass('LKG') === 'LKG' && __entClass('UKG') === 'UKG');
ok('no class gives nothing',                     __entClass('') === '' && __entClass(null) === '');

const cfg = { venue: 'School campus, Greencity Branch', bring: 'The registration receipt, a pencil', note: '',
  classes: { 'Class 9': { date: '2026-12-19', time: '09:00', syllabus: 'English: Grammar\nMaths: Chapters 1-5' }, 'Class 1': { date: '', time: '', syllabus: 'Alphabet' } } };
ok('a class with a date is found',               !!__entFor(cfg, 'Class 9') && __entFor(cfg, 'IX').date === '2026-12-19');
ok('a class with only a syllabus is NOT sendable', __entFor(cfg, 'Class 1') === null);
ok('a class with nothing set is not found',      __entFor(cfg, 'Class 7') === null && __entFor(null, 'Class 9') === null);
ok('a malformed date never counts',              __entFor({ classes: { 'Class 9': { date: '19/12/2026' } } }, 'Class 9') === null);

// ── who still needs the details ──
const fam = (o) => Object.assign({ name: 'Ansh Pandey', classSought: 'Class 9' }, o);
ok('never sent',                                 __entStatus(fam(), cfg).state === 'unsent');
ok('sent with today\'s date and time',            __entStatus(fam({ testInfo: { date: '2026-12-19', time: '09:00', sentAt: '2026-12-08T05:00:00Z' } }), cfg).state === 'sent');
ok('the date moved after sending',               __entStatus(fam({ testInfo: { date: '2026-12-12', time: '09:00', sentAt: '2026-12-08T05:00:00Z' } }), cfg).state === 'changed');
ok('the time moved after sending',               __entStatus(fam({ testInfo: { date: '2026-12-19', time: '10:00', sentAt: '2026-12-08T05:00:00Z' } }), cfg).state === 'changed');
ok('a record without sentAt was never sent',     __entStatus(fam({ testInfo: { date: '2026-12-19', time: '09:00' } }), cfg).state === 'unsent');
ok('no date for the class: nothing to send',     __entStatus(fam({ classSought: 'Class 7' }), cfg).state === 'none');

// ── dates and times read the way a parent says them ──
ok('19 Dec 2026 is a Saturday',                  __entDay('2026-12-19') === 'Saturday, 19 December 2026');
ok('1 Jan 2027 is a Friday',                     __entDay('2027-01-01') === 'Friday, 1 January 2027');
ok('morning time',                               __entTime('09:00') === '9:00 AM' && __entTime('9:30') === '9:30 AM');
ok('noon and afternoon',                         __entTime('12:15') === '12:15 PM' && __entTime('14:00') === '2:00 PM' && __entTime('00:30') === '12:30 AM');
ok('no time gives nothing',                      __entTime('') === '' && __entTime(undefined) === '');
ok('short date drops this year only',            __entShort('2026-11-12', 2026) === '12 Nov' && __entShort('2027-01-09', 2026) === '9 Jan 2027');
ok('classes sort the way the school runs',       ['Class 10', 'UKG', 'Class 2', 'Nursery', 'Class 9', 'LKG'].sort(__entOrder).join('|') === 'Nursery|LKG|UKG|Class 2|Class 9|Class 10');

// ── the message ──
const ctx = { school: 'Stepping Stone Inter College', branch: 'Greencity Branch', session: '2027-28', regNo: 'REG/27-28/0011' };
const m = __entMsg(fam(), cfg.classes['Class 9'], cfg, ctx);
ok('names the child and the form number',        m.includes('*Ansh Pandey* (Registration No. REG/27-28/0011)'));
ok('names the class and the session',            m.includes('admission to *Class 9* in session 2027-28'));
ok('gives the day, date and reporting time',     m.includes('*Saturday, 19 December 2026*') && m.includes('Reporting time: *9:00 AM*'));
ok('gives the venue',                            m.includes('Venue: School campus, Greencity Branch'));
ok('carries the syllabus line by line',          m.includes('*Syllabus*\nEnglish: Grammar\nMaths: Chapters 1-5'));
ok('says what to bring',                         m.includes('Please bring: The registration receipt, a pencil'));
ok('signed by the admissions office',            m.trim().endsWith('Admissions Office\nStepping Stone Inter College, Greencity Branch'));
const bare = __entMsg(fam(), { date: '2026-12-19' }, {}, ctx);
ok('no time, venue or syllabus: those lines are left out', !bare.includes('Reporting time') && !bare.includes('Venue') && !bare.includes('Syllabus') && !bare.includes('Please bring'));
ok('a nameless form still reads properly',       __entMsg({ classSought: 'Class 9' }, cfg.classes['Class 9'], cfg, ctx).includes('*your child*'));

// ── wiring ──
const has = re => re.test(src);
ok('the settings document has no name field, so no list counts it as a family', !/onSave\(\{[^}]*\bname:/.test(src.slice(src.indexOf('function EntranceTestSetup('), src.indexOf('function EntranceSendRun('))));
ok('the pipeline list skips "__" documents',     has(/registrationsDB\.data\|\|\{\}\)\.filter\(id=>!id\.startsWith\("__"\)\)/));
ok('the office dashboard skips records with no name', has(/var openRegs=Object\.values\(\(registrationsDB&&registrationsDB\.data\)\|\|\{\}\)\.filter\(r=>\{var s=String\(\(r&&r\.status\)\|\|"pending"\)\.toLowerCase\(\);return r&&r\.name&&/));
ok('the Day Book skips "__" documents',          has(/function __regFeesOn\(regData,day,sess\)\{[^\n]*\n\s*Object\.keys\(regData\|\|\{\}\)\.forEach\(function\(id\)\{if\(id\.indexOf\("__"\)===0\)return;/));
ok('sending records ONE field (patch), never rewrites the form', has(/const entSent=async row=>\{await registrationsDB\.patch\(row\.id,\{testInfo:\{date:row\.test\.date,time:row\.test\.time,cls:row\.test\.cls,sentAt:/));
ok('only registered, open families can be ticked', has(/const selectable=r=>canEdit&&isOpen\(r\)&&__regKind\(r\)==="registration";/));
ok('the queue moves on only AFTER the link opens', has(/const opened=\(\)=>\{const row=cur,at=idx;if\(!row\)return;setTimeout\(\(\)=>\{record\(row\);setIdx\(i=>i===at\?i\+1:i\);\},250\);\};/));
ok('a class without a date is left out, never sent a blank date', has(/list\.forEach\(r=>\{const t=__entFor\(entCfg,r\.classSought\);if\(t\)ok\.push\(\[r,t\]\);else/));
ok('the VP cannot send or change the test',      has(/\{view==="list"&&canEdit&&selList\.length>0&&!entRun&&<div className="adm-bulk"/) && has(/const saveEntrance=async doc=>/) && has(/onClick=\{save\} disabled=\{busy\|\|!dirty\}/) && has(/const save=async\(\)=>\{if\(!canEdit\|\|busy\)return;/));
ok('Cancel registration stays Director-only',    has(/if\(canEdit&&open&&isDir&&isReg&&r\.regFee\)danger\.push\(\{label:"Cancel registration"/));

// ── the school's own entrance syllabus (Entrance Syllabus 2027-28) ──
const SY = __ENT_SCHOOL_SYL.classes;
ok('labelled as the 2027-28 syllabus',            __ENT_SCHOOL_SYL.label === 'Entrance Syllabus 2027-28');
ok('the school syllabus covers UKG and Classes 1 to 9', Object.keys(SY).join(',') === 'UKG,Class 1,Class 2,Class 3,Class 4,Class 5,Class 6,Class 7,Class 8,Class 9');
ok('every class is out of 100',                  Object.values(SY).every(c => c.marks === 100));
ok('UKG to Class 3: 1 hour; Classes 4 to 9: 1 hour 30 minutes', ['UKG','Class 1','Class 2','Class 3'].every(k => SY[k].time === '1 hour') && ['Class 4','Class 5','Class 6','Class 7','Class 8','Class 9'].every(k => SY[k].time === '1 hour 30 minutes'));
ok('UKG: English, Hindi, Maths',                  SY['UKG'].subjects.map(x => x[0]).join() === 'English,Hindi,Maths');
ok('Classes 1 to 5: English, Hindi, Maths, EVS (no Science or Social Science)', ['Class 1','Class 2','Class 3','Class 4','Class 5'].every(k => SY[k].subjects.map(x => x[0]).join() === 'English,Hindi,Maths,EVS'));
ok('Classes 6 to 9: English, Hindi, Maths, Science, Social Science', ['Class 6','Class 7','Class 8','Class 9'].every(k => SY[k].subjects.map(x => x[0]).join() === 'English,Hindi,Maths,Science,Social Science'));
const s9 = __entSchoolSyl('IX');
ok('Class 9 text: duration first, then each subject', s9 === __entSchoolSyl('Class 9') && s9.indexOf('Duration: 1 hour 30 minutes · Maximum marks: 100\n*English:* Reading passage') === 0 && s9.indexOf('*Social Science:* Revolt of 1857') > 0);
ok('Hindi is real Unicode, not the PDF\'s broken font', s9.indexOf('अपठित गद्यांश, संधि, समास, भाववाचक संज्ञा') > 0);
ok('UKG carries its pencil-box note, and only UKG has a note', __entSchoolSyl('UKG').endsWith('Note: Child must bring his/her pencil box and colour box.') && Object.keys(SY).filter(k => SY[k].note).join() === 'UKG');
ok('a class the school gave no syllabus for gets nothing', __entSchoolSyl('Class 10') === '' && __entSchoolSyl('LKG') === '' && __entSchoolSyl('') === '');
ok('the filled syllabus goes into the message',   __entMsg({ name: 'A', classSought: 'Class 6' }, { date: '2026-12-19', time: '09:00', syllabus: __entSchoolSyl('Class 6') }, cfg, {}).indexOf('*Syllabus*\nDuration: 1 hour 30 minutes') > 0);
const fill = (src.match(/const fillSchool=\(\)=>\{[\s\S]*?\n  const close=/) || [''])[0];
ok('filling never saves or sends by itself',     fill.length > 0 && !/onSave|registrationsDB|patch\(|set\(/.test(fill.replace(/setD\(|setFillMsg\(/g, '')));
ok('only someone who can edit sees the fill button', has(/\{canEdit&&sylKs\.length>0&&<div/));
ok('typed syllabus is replaced only after asking', /const keep=typed\.length&&!window\.confirm\(/.test(fill) && /const todo=sylLeft\.filter\(k=>!\(keep&&sylTxt\(k\)\)\)/.test(fill));
ok('the 2027-28 wording is in (Class 2 EVS, Class 6 Science, Class 8 Maths)', SY['Class 2'].subjects.find(x => x[0] === 'EVS')[1].indexOf('days of the week, the sun') > 0 && SY['Class 6'].subjects.find(x => x[0] === 'Science')[1].indexOf('Senses of animals') === 0 && SY['Class 8'].subjects.find(x => x[0] === 'Maths')[1] === 'Integers, fractions and decimals, mean (average), simple equations, angles and triangles, area of a rectangle, word problem.');
const sylOldSrc = (src.match(/const sylOld=k=>(.*);\n/) || [, ''])[1];
ok('an earlier filled version is recognised by its opening line', sylOldSrc === '!!__ENT_SCHOOL_SYL.classes[k]&&/^Duration: [^\\n]+ · Maximum marks: \\d+\\n/.test(sylTxt(k))');
const oldRe = /^Duration: [^\n]+ · Maximum marks: \d+\n/;
ok('…including Class 4 and 5 text saved when they were 1 hour', oldRe.test('Duration: 1 hour · Maximum marks: 100\n*English:* Unseen passage, plurals') && oldRe.test('Duration: 1 hour 30 minutes · Maximum marks: 100\n*Maths:* x'));
ok('…but not a syllabus typed by hand',           !oldRe.test('English: Grammar\nMaths: Chapters 1-5') && !oldRe.test('Duration: 1 hour · Maximum marks: 100'));

console.log('\n  ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
