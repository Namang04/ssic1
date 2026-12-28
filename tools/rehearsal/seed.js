// A small school: enough of every record type to exercise a year-end, none of it real.
// ?now=2026-12-28T14:30 runs the whole page as if it were that moment (a school day, when today is a Sunday).
(function () {
  const at = new URLSearchParams(location.search).get('now') || sessionStorage.getItem('rehearsalNow'); if (!at || at === 'off') { sessionStorage.removeItem('rehearsalNow'); return; }
  sessionStorage.setItem('rehearsalNow', at); const Real = Date, shift = new Real(at).getTime() - Real.now();
  window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + shift); } static now() { return Real.now() + shift; } };
})();
window.__REHEARSAL_SEED = (function () {
  const stu = (admNo, name, clsNum, section, extra) => Object.assign({ admNo, name, clsNum, cls: clsNum, section, father: 'F ' + name, contact: '98' + String(admNo).padStart(8, '0'), oldNew: 'Old', status: 'Studying' }, extra || {});
  const dir = {
    dir_5: { cls: '5', clsNum: '5', students: [stu('1001', 'ASHA RAI', '5', 'A', { oldNew: 'New' }), stu('1002', 'BANI LEFT', '5', 'A', { status: 'Left' })] },
    dir_6: { cls: '6', clsNum: '6', students: [stu('1003', 'CHARU DEV', '6', 'A'), stu('1004', 'DEEP SINGH', '6', 'B')] },
    dir_7: { cls: '7', clsNum: '7', students: [stu('1005', 'ESHA ROY', '7', 'A')] },
    dir_12: { cls: '12', clsNum: '12', students: [stu('1006', 'FARAH KHAN', '12', 'A')] } };
  const rosterOf = (c) => ({ cls: 'Class ' + c, students: dir['dir_' + c].students.filter(s => s.status !== 'Left').map(s => ({ admNo: s.admNo, name: s.name, section: s.section, contact: s.contact })) });
  const cacheOf = (c) => { const l = dir['dir_' + c].students.filter(s => s.status !== 'Left'), sec = {}, adm = {}; l.forEach(s => { sec[s.name] = s.section; adm[s.name] = s.admNo; }); return { cls: 'Class ' + c, list: l.map(s => s.name), sections: sec, admNo: adm }; };
  const today = new Date().toISOString().slice(0, 10);
  // A working day for five more teachers: done, half done, nothing done, on leave, and one with no assignment (the
  // database refuses that teacher's logs). Periods 1-4 are over by breakfast; period 5 ends at midnight, so it is never due.
  const week = (o) => Object.fromEntries(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(d => [d, o]));
  const c = (subject, teacher) => ({ subject, teacher }), wd = new Date().toLocaleDateString('en-US', { weekday: 'short' });
  const staff = (username, name, classes, subjects) => ({ username, role: 'teacher', name, classes, subjects, phone: '9000000000' });
  const dl = (id, name, period, cls, section, subject, hw) => ({ teacherId: id, teacherName: name, date: today, period, class: cls, section, subject, topic: 'Rehearsal topic', hw, at: new Date().toISOString() });
  const head = (n) => [{ name: 'Tuition', amount: n, due: '2026-07-01' }];
  return {
    meta: { config: { session: '2026-27', lastBackupAt: { '2026-27': new Date().toISOString() } } },
    accounts: { u_dir: { username: 'director', role: 'admin', name: 'Rehearsal Director' }, u_off: { username: 'office1', role: 'office', name: 'Office One' }, u_vp: { username: 'vp1', role: 'vp', name: 'VP One' }, u_t: { username: 'teach1', role: 'teacher', name: 'Teacher One' }, u_p: { username: '9800001003', role: 'parent', name: 'Parent of CHARU', student: 'CHARU DEV', cls: 'Class 6', admNo: '1003' }, u_lp: { username: '9800001002', role: 'parent', name: 'Parent of BANI', student: 'BANI LEFT', cls: 'Class 5', admNo: '1002' }, u_s: { username: 'stu1003', role: 'student', name: 'CHARU DEV', admNo: '1003' } },
    users: { director: { username: 'director', role: 'admin', name: 'Rehearsal Director' }, office1: { username: 'office1', role: 'office', name: 'Office One' }, vp1: { username: 'vp1', role: 'vp', name: 'VP One' }, teach1: { username: 'teach1', role: 'teacher', name: 'Teacher One', classes: ['Class 6-A', 'Class 7-A'], subjects: ['Mathematics'], teachingPairs: ['Class 6-A|Mathematics', 'Class 7-A|Mathematics'], classTeacherOf: ['Class 6-A'] }, teach2: staff('teach2', 'Ms. Half Done', ['Class 6-A', 'Class 6-B', 'Class 7-A'], ['English', 'Hindi']), teach3: staff('teach3', 'Mr. Not Assigned', [], []), teach4: staff('teach4', 'Ms. On Leave', ['Class 7-A'], ['Science']), teach5: staff('teach5', 'Mr. Nothing Logged', ['Class 6-B', 'Class 12-A', 'Class 7-A'], []), teach6: staff('teach6', 'Ms. All Done', ['Class 7-A'], ['Science']),
      __classTeachers: { map: { 'Class 6-A': ['teach1'], 'Class 6-B': ['teach5'], 'Class 7-A': ['teach4'], 'Class 12-A': ['teach6'] } }, '9800001003': { username: '9800001003', role: 'parent', name: 'Parent of CHARU', admNo: '1003', cls: 'Class 6' }, '9800001002': { username: '9800001002', role: 'parent', name: 'Parent of BANI', admNo: '1002', cls: 'Class 5' }, stu1003: { username: 'stu1003', role: 'student', name: 'CHARU DEV', admNo: '1003', cls: 'Class 6' } },
    studentDirectory: dir,
    // one child admitted in December for next year: 2027-28 has no fee structure of its own yet (2026-12-28)
    'greencity-2728_studentDirectory': { dir_9: { cls: '9', clsNum: '9', students: [{ admNo: '9901', name: 'NEXT YEAR CHILD', father: 'FATHER NEXT', cls: 'IX', clsNum: '9', section: 'A', oldNew: 'New', status: 'Studying', admDate: '2026-12-28', contact: '9800009901' }] },
      dir_11: { cls: '11', clsNum: '11', students: [{ admNo: '9902', name: 'NEXT YEAR COMMERCE', father: 'FATHER COMM', cls: 'XI', clsNum: '11', section: 'COM(COMP)', oldNew: 'New', status: 'Studying', admDate: '2026-12-28', contact: '9800009902' }] } },
    academicRoster: { Class_5: rosterOf('5'), Class_6: rosterOf('6'), Class_7: rosterOf('7'), Class_12: rosterOf('12') },
    students: { Class_5: cacheOf('5'), Class_6: cacheOf('6'), Class_7: cacheOf('7'), Class_12: cacheOf('12') },
    fees: { __structure: { classes: { 'Class 5': head(10000), 'Class 6': head(12000), 'Class 7': head(13000), 'Class 12': head(20000), 'Class 9': [['I', 15000, '', 0], ['II', 11500, '2026-07-10', 200], ['III', 11500, '2026-10-10', 200], ['IV', 11500, '2027-01-10', 200]].map(h => ({ name: h[0] + ' Installment', amount: h[1], due: h[2], fine: h[3] })) } }, __waivers: { byAdm: {} },
      r1: { admNo: '1003', student: 'CHARU DEV', cls: 'Class 6', amount: 5000, date: '2026-07-10', mode: 'Cash', receiptNo: 'SSC/26-27/0001' }, r2: { admNo: '1005', student: 'ESHA ROY', cls: 'Class 7', amount: 13000, date: '2026-07-11', mode: 'Cash', receiptNo: 'SSC/26-27/0002', session: '2026-27' } },
    tests: { Class_6__Mathematics__week1: { cls: 'Class 6', subj: 'Mathematics', week: 1, total: 20, testDate: '2026-04-25', topics: ['Patterns'], name: 'Patterns', by: 'Teacher One', at: '2026-04-25T09:00:00Z', rows: { 'CHARU DEV': 15, 'DEEP SINGH': 12 }, rowsByAdm: { 1003: 15, 1004: 12 } } },
    attendance: { ['Class_6_A__' + today.replace(/-/g, '_')]: { cls: 'Class 6', section: 'A', date: today, status: { 1003: 'P' } } },
    exams: { exam_1: { id: 'exam_1', name: 'Half Yearly', term: 'Term 1', cls: 'Class 6', date: '2026-09-20', subjects: [{ name: 'Mathematics', max: 100 }, { name: 'English', max: 100 }], marks: { Mathematics: { 'CHARU DEV': 80, 'DEEP SINGH': 70 } }, marksByAdm: { Mathematics: { 1003: 80, 1004: 70 } }, extra: {}, reviewStatus: 'needs-review', published: false, by: 'Rehearsal Director', createdAt: '2026-09-20T09:00:00Z' } }, topics: { Class_6__Mathematics: { key: 'Class 6__Mathematics', list: ['Patterns', 'Fractions'] } },
    syllabus: { Class_6__Mathematics: { cls: 'Class 6', subj: 'Mathematics', status: { a: 'done' }, copyChapters: ['Hand added'] }, Class_7__Mathematics: { cls: 'Class 7', subj: 'Mathematics', status: { b: 'done' } } },
    timetables: { '6_A': week({ 1: c('Mathematics', 'Teacher One'), 2: c('English Language', 'Ms. Half Done'), 3: c('Dance', 'Mr. Not Assigned'), 5: c('Mathematics', 'Teacher One') }), '6_B': week({ 1: c('English', 'Ms. Half Done'), 2: c('Mathematics', 'Mr. Nothing Logged'), 3: c('Hindi', 'Ms. Half Done') }), '7_A': week({ 1: c('Science', 'Ms. On Leave'), 2: c('Science', 'Ms. All Done'), 4: c('Physical Education', 'Mr. Nothing Logged') }), '12_A': week({ 4: c('Physical Education', 'Mr. Nothing Logged') }) },
    timetableSettings: { global: { periods: [], schedules: [{ name: 'Rehearsal bell', assignedClasses: ['6', '7', '12'], periods: [['00:01', '00:02'], ['00:02', '00:03'], ['00:03', '00:04'], ['00:04', '00:05'], ['23:00', '23:59']].map((t, i) => ({ no: i + 1, start: t[0], end: t[1] })) }] } },
    notices: { n1: { title: 'PTM on Saturday', body: 'All parents welcome', audience: 'All', by: 'Rehearsal Director', date: today, at: new Date().toISOString() }, n2: { title: 'Holiday homework', body: 'Parents please note', audience: 'Parents', cls: 'Class 6', date: today, at: new Date().toISOString() } },
    complaints: { c1: { admNo: '1003', student: 'CHARU DEV', cls: 'Class 6', section: 'A', category: 'Absence note', note: 'Fever', status: 'open', source: 'parent-portal', at: new Date().toISOString(), date: today } },
    discipline: { d1: { admNo: '1004', student: 'DEEP SINGH', cls: 'Class 6', section: 'B', category: 'Homework', status: 'open', by: 'Teacher One', reportedById: 'teach1', date: today, at: new Date().toISOString(), actions: [] } },
    leaves: { l1: { teacherId: 'teach1', teacher: 'Teacher One', name: 'Teacher One', from: today, to: today, type: 'Casual', reason: 'Family', status: 'pending', at: new Date().toISOString() },
      l2: { teacherId: 'teach4', teacher: 'Ms. On Leave', teacherName: 'Ms. On Leave', name: 'Ms. On Leave', from: today, to: today, type: 'Casual', reason: 'Family', status: 'approved', periodSubstitutes: { [wd]: { 1: 'Ms. All Done' } }, at: new Date().toISOString() } },
    staffAttendance: { ...Object.fromEntries(['teach1', 'teach2', 'teach3', 'teach6'].map(u => [(u + '__' + today).replace(/[^a-zA-Z0-9]/g, '_'), { username: u, name: u, date: today, status: 'present', source: 'office' }])), ['teach1_' + today.replace(/-/g, '_')]: { username: 'teach1', name: 'Teacher One', date: today, status: 'present', source: 'office' } },
    teacherLogs: { d1: dl('teach1', 'Teacher One', '1', '6', 'A', 'Mathematics', 'Exercise 4'), d2: dl('teach2', 'Ms. Half Done', '2', '6', 'A', 'English', ''), d3: dl('teach6', 'Ms. All Done', '2', '7', 'A', 'Science', 'Read page 40'), d4: dl('teach6', 'Ms. All Done', '1', '7', 'A', 'Science', ''),
      tl1: { teacherId: 'teach1', teacher: 'Teacher One', date: today, cls: 'Class 6', sec: 'A', section: 'A', subj: 'Mathematics', subject: 'Mathematics', topic: 'Patterns', at: new Date().toISOString() } },
    lessonPlans: { lp1: { teacherId: 'teach1', teacher: 'Teacher One', date: today, week: today, cls: 'Class 6', sec: 'A', section: 'A', subj: 'Mathematics', subject: 'Mathematics', topic: 'Fractions', at: new Date().toISOString() } },
    copyChecks: { cc1: { cls: 'Class 6', sec: 'A', subj: 'Mathematics', chapter: 'Patterns', checked: { 1003: true } } },
    calendar: { cal1: { title: 'Winter break', date: '2026-12-25', end: '2026-12-31', type: 'Holiday' } },
    wrongAnswers: { wa1: { admNo: '1003', student: 'CHARU DEV', cls: 'Class 6', subj: 'Mathematics', q: 'x', at: new Date().toISOString() } },
    portalFees: { 1003: { admNo: '1003', name: 'CHARU DEV', cls: 'Class 6', annual: 12000, paid: 5000, conc: 0, waiver: 0, bal: 7000, overdue: 7000, status: 'partial' } },
    paymentIntents: { upi_1: { admNo: '1003', student: 'CHARU DEV', cls: 'Class 6', amount: 2000, ref: '123456789012', date: today, status: 'pending', by: 'Parent of CHARU', at: new Date().toISOString() } },
    feeDayCloses: {}, salaries: {}, studentLinks: {}, conceptNotes: {}, counters: { feeReceipts: { value: 2 } },
    registrations: {
      // the live desk on 3 Nov 2026: nine records numbered REG/27-28/0001-0009 that were really enquiries
      ...Object.fromEntries(['Kritigya Gupta', 'ANNIKA SWARNKAR', 'Azba Fatima', 'Heba Fatima', 'Divyansh kashyap', 'Shaista khatoon', 'Devansh keshari', 'Ayush Kumar kharwar', 'Shaurya gupta'].map((nm, i) => ['reg_desk' + i,
        { name: nm, classSought: 'Class ' + (1 + i), contact: '98000000' + String(i).padStart(2, '0'), father: 'FATHER ' + i, session: '2027-28', status: 'pending', pipelineStage: 'new', priority: 'normal',
          source: i === 0 || i === 7 ? 'Phone call' : 'Walk-in', regNo: 'REG/27-28/' + String(i + 1).padStart(4, '0'), by: 'Front Office (Accounts)', assignedTo: 'Front Office (Accounts)', at: '2026-11-03T0' + (i % 9) + ':30:00.000Z' }])),
      web_WEB_AAAAA: { name: 'NEW CHILD', classSought: 'Class 6', contact: '9811111111', father: 'NEW FATHER', gender: 'Male', dob: '2015-05-05', regNo: 'WEB-AAAAA', status: 'pending', session: '2027-28', source: 'Online form', at: '2026-10-28T10:00:00Z', payAmount: 500, payRef: '123456789012', payVerified: false, address: 'Rehearsal Road' } } };
})();
