// Moving admission forms between campus apps (2026-12-09). Each campus app has its own database, so forms taken at
// the wrong desk travel as a file: Greencity downloads, Surajkund brings them in and shows a code, and only with that
// code does Greencity take them off. This runs the whole round trip on two in-memory stores with the real helpers
// pulled out of index.html, and pins the wiring by pattern.
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const grab = (name) => { const i = src.search(new RegExp('^function ' + name + '\\(', 'm')); if (i < 0) { console.error('  missing ' + name); process.exit(2); }
  let d = 0, j = i; for (;; j++) { const c = src[j]; if (c === '{') d++; else if (c === '}') { if (--d === 0) break; } } return src.slice(i, j + 1); };
const line = (re) => { const m = src.match(re); if (!m) { console.error('  missing ' + re); process.exit(2); } return m[0]; };
globalThis.window = { __SESSION: '2026-27' };
globalThis.__BASE_SESSION = '2026-27';
const names = ['__nextSession', '__liveSession', '__admSession', '__regSession', '__regPrefix', '__enqPrefix', '__regIsLegacyDesk', '__regKind', '__regNoOf',
  '__isoLocalDay', '__regFeeOf', '__regNextNo', '__regNormalize', '__sessOfDate', '__regFeesOn',
  '__xferCampusOf', '__xferCampusName', '__xferWhere', '__xferCode', '__xferCodeMatch', '__xferMovable', '__xferBuild', '__xferParse', '__xferNumber', '__xferIncoming', '__xferTombstone', '__xferSig'];
(0, eval)([line(/^var __XFER_KIND=.*$/m), line(/^var __XFER_CAMPUSES=.*$/m), line(/^var __XFER_APPS=.*$/m)].join('\n') + '\n' + names.map(grab).join('\n') + '\n' +
  names.concat(['__XFER_KIND', '__XFER_CAMPUSES', '__XFER_APPS']).map(n => 'globalThis.' + n + '=' + n + ';').join(''));

let pass = 0, fail = 0; const ok = (n, c) => { c ? pass++ : (fail++, console.log('  FAIL:', n)); };
const S = '2027-28', NOW = '2026-12-09T06:00:00.000Z';
const fee = (d, m) => ({ amount: 500, mode: m || 'Cash', date: d, by: 'Front Office', at: d + 'T05:00:00.000Z' });

// ── Greencity's store: what the desk holds, Surajkund families among them ──
const G = {
  g_reg:  { name: 'AARAV SINGH', classSought: 'Class 4', father: 'R SINGH', contact: '9000000001', session: S, status: 'pending', kind: 'registration',
            enqNo: 'ENQ/27-28/0001', regNo: 'REG/27-28/0003', regFee: fee('2026-12-03'), registeredAt: '2026-12-03T05:00:00.000Z', at: '2026-12-01T05:00:00.000Z',
            testInfo: { date: '2026-12-19', time: '09:00', cls: 'Class 4', sentAt: '2026-12-05T05:00:00.000Z' }, followUps: [{ note: 'Wants Surajkund campus' }] },
  g_enq:  { name: 'BELA KHAN', classSought: 'UKG', father: 'S KHAN', contact: '9000000002', session: S, status: 'pending', kind: 'enquiry', enqNo: 'ENQ/27-28/0002', at: '2026-12-02T05:00:00.000Z' },
  g_old:  { name: 'CHIRAG RAO', classSought: 'Class 1', contact: '9000000003', session: S, status: 'pending', regNo: 'REG/27-28/0004', at: '2026-11-01T05:00:00.000Z' }, // a desk record from before kinds
  g_web:  { name: 'DIVYA JHA', classSought: 'Class 2', contact: '9000000004', session: S, status: 'pending', source: 'Online form', regNo: 'WEB-ABCDE', payAmount: 500, payVerified: false, at: '2026-12-04T05:00:00.000Z' },
  g_canc: { name: 'EKTA DUBEY', classSought: 'Class 6', contact: '9000000005', session: S, status: 'pending', kind: 'enquiry', enqNo: 'ENQ/27-28/0005', cancelledRegNo: 'REG/27-28/0002', regFee: Object.assign(fee('2026-12-02'), { cancelled: { by: 'Director' } }), at: '2026-12-02T06:00:00.000Z' },
  g_adm:  { name: 'FARAH ALI', classSought: 'Class 3', contact: '9000000006', session: S, status: 'admitted', kind: 'registration', regNo: 'REG/27-28/0001', regFee: fee('2026-11-20'), at: '2026-11-20T05:00:00.000Z' },
  g_stay: { name: 'GITA PANT', classSought: 'Class 8', contact: '9000000007', session: S, status: 'pending', kind: 'registration', enqNo: 'ENQ/27-28/0006', regNo: 'REG/27-28/0002x', regFee: fee('2026-12-03'), at: '2026-12-03T06:00:00.000Z' },
  __entrance_2027_28: { session: S, classes: {} },
};
G.g_stay.regNo = 'REG/27-28/0002'; // a Greencity family that stays (its number sits below the moved one)
// ── Surajkund's store: its own series already started ──
const SK = {
  s_1: { name: 'KABIR NATH', classSought: 'Class 5', contact: '9100000001', session: S, status: 'pending', kind: 'registration', enqNo: 'ENQ/27-28/0001', regNo: 'REG/27-28/0001', regFee: fee('2026-12-01'), at: '2026-12-01T05:00:00.000Z' },
  s_2: { name: 'LATA ROY', classSought: 'Class 2', contact: '9100000002', session: S, status: 'pending', kind: 'enquiry', enqNo: 'ENQ/27-28/0002', at: '2026-12-02T05:00:00.000Z' },
};
const named = d => Object.keys(d).filter(id => !id.startsWith('__')).map(id => Object.assign({ id }, d[id])).filter(r => r && r.name);
const numPool = d => Object.keys(d).filter(id => !id.startsWith('__')).map(id => Object.assign({ id }, d[id])).filter(r => r && (r.name || Array.isArray(r.retiredNos)));

// ── campuses ──
ok('a campus is known by its label',              __xferCampusOf('Greencity Branch') === 'greencity' && __xferCampusOf('Surajkund Branch') === 'surajkund' && __xferCampusOf('All Girls Branch') === 'allgirls' && __xferCampusOf('Maniram Branch') === 'maniram' && __xferCampusOf('') === '');
ok('the three campus databases are named',        __XFER_APPS['steppingstone-32aaf'] === 'greencity' && __XFER_APPS['steppingstonesurajkund'] === 'surajkund' && __XFER_APPS['stepping-stone-maniram'] === 'maniram');
ok('another campus shown inside the Greencity app says so', __xferWhere({ campus: 'surajkund', app: 'greencity' }) === 'Surajkund (in the Greencity app)' && __xferWhere({ campus: 'surajkund', app: 'surajkund' }) === 'Surajkund' && __xferWhere({ campus: 'greencity', app: '' }) === 'Greencity');

// ── step 1: what may be sent, and the file ──
const gNamed = named(G);
ok('admitted families cannot be sent',            !__xferMovable(Object.assign({ id: 'g_adm' }, G.g_adm)) && __xferMovable(Object.assign({ id: 'g_reg' }, G.g_reg)));
ok('the settings document is never a form',       !gNamed.some(r => r.id.startsWith('__')));
const sendIds = ['g_reg', 'g_enq', 'g_old', 'g_web', 'g_canc'];
const picked = gNamed.filter(r => sendIds.includes(r.id) && __xferMovable(r));
const from = { campus: 'greencity', label: 'Greencity Branch', where: 'Greencity', project: 'steppingstone-32aaf', store: 'registrations' };
const to = { campus: 'surajkund', where: 'Surajkund' };
const file = JSON.stringify(__xferBuild(picked, from, to, 'Director', NOW, 'TABC123'), null, 1);
const parsed = __xferParse(file);
ok('the file reads back',                         !parsed.err && parsed.t.records.length === 5 && parsed.t.from.where === 'Greencity' && parsed.t.to.campus === 'surajkund');
const T = parsed.t;
ok('the file carries every detail, follow-ups and fee included', T.records.find(r => r.id === 'g_reg').followUps[0].note === 'Wants Surajkund campus' && T.records.find(r => r.id === 'g_reg').regFee.date === '2026-12-03');
ok('not a forms file → refused',                  !!__xferParse('{"a":1}').err && !!__xferParse('hello').err && !!__xferParse('').err);
ok('an empty file → refused',                     /no forms/.test(__xferParse(JSON.stringify(Object.assign({}, T, { records: [] }))).err || ''));
ok('a form with no name → refused',               /damaged/.test(__xferParse(JSON.stringify(Object.assign({}, T, { records: T.records.concat([{ id: 'x' }]) }))).err || ''));
ok('a form twice → refused',                      /twice/.test(__xferParse(JSON.stringify(Object.assign({}, T, { records: T.records.concat([T.records[0]]) }))).err || ''));
ok('a settings document smuggled in → refused',   /damaged/.test(__xferParse(JSON.stringify(Object.assign({}, T, { records: T.records.concat([{ id: '__entrance_2027_28', name: 'x' }]) }))).err || ''));

// ── the code ──
const code = __xferCode(T);
ok('the code looks like ABC-123',                 /^[A-Z2-9]{3}-[A-Z2-9]{3}$/.test(code) && !/[IO01L]/.test(code.replace('-', '')));
ok('the same file always gives the same code',    __xferCode(JSON.parse(file)) === code);
ok('the order of forms does not matter',          __xferCode(Object.assign({}, T, { records: T.records.slice().reverse() })) === code);
ok('a different file gives a different code',     __xferCode(Object.assign({}, T, { id: 'TABC124' })) !== code && __xferCode(Object.assign({}, T, { records: T.records.slice(1) })) !== code);
ok('typing it in lower case or without the dash still matches', __xferCodeMatch(T, code.toLowerCase()) && __xferCodeMatch(T, ' ' + code.replace('-', ' ') + ' ') && !__xferCodeMatch(T, 'AAA-AAA') && !__xferCodeMatch(T, ''));

// ── step 2: Surajkund brings them in ──
const norm = T.records.slice().sort((a, b) => String(a.at || '').localeCompare(String(b.at || ''))).map(r => __regNormalize(r));
const nos = __xferNumber(norm, numPool(SK));
const byId = Object.fromEntries(norm.map((r, i) => [r.id, nos[i]]));
ok('oldest first: the pre-kinds record leads',    norm[0].id === 'g_old');
ok('a registration gets Surajkund\'s next REG',   byId.g_reg.regNo === 'REG/27-28/0002');
ok('the old desk record becomes an enquiry with a Surajkund ENQ', norm[0].kind === 'enquiry' && byId.g_old.enqNo === 'ENQ/27-28/0003' && !byId.g_old.regNo);
ok('enquiries take Surajkund ENQ numbers in date order, none twice', [byId.g_old.enqNo, byId.g_reg.enqNo, byId.g_enq.enqNo, byId.g_canc.enqNo].join() === 'ENQ/27-28/0003,ENQ/27-28/0004,ENQ/27-28/0005,ENQ/27-28/0006');
ok('an unpaid website form keeps its WEB reference', !byId.g_web.regNo && !byId.g_web.enqNo);
for (const r of norm) { const rec = __xferIncoming(r, T, byId[r.id], 'Director', NOW); SK[r.id] = rec; }
const inReg = SK.g_reg;
ok('arrives with Surajkund numbers',              inReg.regNo === 'REG/27-28/0002' && inReg.enqNo === 'ENQ/27-28/0004' && __regNoOf(inReg) === 'REG/27-28/0002');
ok('…and the Greencity numbers kept, for the parent\'s receipt', inReg.movedFrom.regNo === 'REG/27-28/0003' && inReg.movedFrom.enqNo === 'ENQ/27-28/0001' && inReg.movedFrom.campus === 'Greencity' && inReg.movedFrom.transfer === 'TABC123');
ok('the Greencity test message moves out of the way', !inReg.testInfo && inReg.movedFrom.testInfo.date === '2026-12-19');
ok('details, follow-ups and stage come along',    inReg.name === 'AARAV SINGH' && inReg.father === 'R SINGH' && inReg.followUps.length === 1 && inReg.kind === 'registration' && !('id' in inReg));
ok('the fee lands in Surajkund\'s Day Book on the day it was paid', __regFeesOn(SK, '2026-12-03', '').some(x => x.id === 'g_reg' && x.amount === 500 && x.regNo === 'REG/27-28/0002'));
ok('the website form is still the same website form', SK.g_web.regNo === 'WEB-ABCDE' && SK.g_web.source === 'Online form' && __regKind(SK.g_web) === 'enquiry');
ok('a number Greencity retired never enters Surajkund\'s series', !SK.g_canc.cancelledRegNo && SK.g_canc.movedFrom.cancelledRegNo === 'REG/27-28/0002' && !__regFeesOn(SK, '2026-12-02', '').some(x => x.id === 'g_canc'));
ok('the pre-kinds record\'s old numbers go under movedFrom', SK.g_old.movedFrom.enqNo === 'ENQ/27-28/0004' && SK.g_old.movedFrom.oldRegNo === 'REG/27-28/0004' && !SK.g_old.oldRegNo);
ok('Surajkund\'s next numbers carry on after the arrivals', __regNextNo(numPool(SK), S, 'registration') === 'REG/27-28/0003' && __regNextNo(numPool(SK), S, 'enquiry') === 'ENQ/27-28/0007');
ok('Surajkund now shows every form of the file',  T.records.every(r => SK[r.id] && SK[r.id].movedFrom && SK[r.id].movedFrom.transfer === T.id));

// ── step 3: Greencity takes them off ──
const gDayBefore = __regFeesOn(G, '2026-12-03', '').map(x => x.id).sort().join();
ok('before: the moved family is in Greencity\'s Day Book', gDayBefore === 'g_reg,g_stay');
for (const r of T.records) { const cur = G[r.id]; ok('unchanged since the file: ' + r.id, __xferSig(cur) === __xferSig(r)); G[r.id] = __xferTombstone(cur, T, 'Director', NOW); }
const tomb = G.g_reg;
ok('what stays behind has no name, no fee, no kind', !tomb.name && !tomb.regFee && !tomb.kind && !tomb.payVerified);
ok('…but keeps the whole record and where it went', tomb.moved.name === 'AARAV SINGH' && tomb.moved.regFee.amount === 500 && tomb.movedTo.campus === 'Surajkund' && tomb.movedTo.no === 'REG/27-28/0003' && tomb.movedTo.transfer === 'TABC123');
ok('…and its numbers are retired',                tomb.retiredNos.includes('REG/27-28/0003') && tomb.retiredNos.includes('ENQ/27-28/0001') && G.g_canc.retiredNos.includes('REG/27-28/0002') && G.g_old.retiredNos.includes('ENQ/27-28/0004'));
ok('…exactly the numbers the series counted: an old desk REG that read as ENQ is not put back in the REG series', G.g_old.retiredNos.join() === 'ENQ/27-28/0004' && G.g_web.retiredNos.length === 0);
ok('after: the fee has left Greencity\'s Day Book, the family that stays has not', __regFeesOn(G, '2026-12-03', '').map(x => x.id).join() === 'g_stay');
ok('lists, counts and dashboards no longer see it (they skip forms with no name)', named(G).map(r => r.id).sort().join() === 'g_adm,g_stay');
ok('Greencity never gives REG/27-28/0003 again',  __regNextNo(numPool(G), S, 'registration') === 'REG/27-28/0004');
ok('…nor its enquiry numbers',                    __regNextNo(numPool(G), S, 'enquiry') === 'ENQ/27-28/0007');
ok('without the moved forms the numbers WOULD be reused (why numRegs exists)', __regNextNo(named(G), S, 'registration') === 'REG/27-28/0003');
ok('a form that changed after the file was made is noticed', __xferSig(Object.assign({}, G.g_stay, { regFee: fee('2026-12-04') })) !== __xferSig(G.g_stay) && __xferSig(Object.assign({}, G.g_stay, { kind: 'enquiry', regNo: '' })) !== __xferSig(G.g_stay));
ok('a follow-up note alone is not a change',      __xferSig(Object.assign({}, G.g_stay, { followUps: [{ note: 'x' }] })) === __xferSig(G.g_stay));
ok('a form moved twice remembers both trips',     __xferIncoming(Object.assign({ id: 'g_reg' }, SK.g_reg), Object.assign({}, T, { id: 'T2', from: { where: 'Surajkund' } }), { regNo: 'REG/27-28/0009', enqNo: 'ENQ/27-28/0009' }, 'D', NOW).movedFrom.earlier.campus === 'Greencity');

// ── wiring ──
const reg = src.slice(src.indexOf('function Registration('), src.indexOf('function Registration(') + 60000);
const xfer = src.slice(src.indexOf('function RegTransfer('), src.indexOf('function Registration(')); // grab() stops at the destructured props
ok('only the Director with fee rights sees Move forms', /\{isDir&&user\.fees!==false&&<button className="adm-btn" onClick=\{\(\)=>setXferOpen\(true\)\}/.test(reg));
ok('every number the desk gives out sees the moved forms', (reg.match(/__regNextNo\(numRegs,/g) || []).length === 3 && !/__regNextNo\((regs|sessRegs),/.test(reg));
ok('numRegs adds the nameless moved forms with retired numbers', /const numRegs=useMemo\(\(\)=>\{const d=registrationsDB\.data\|\|\{\};return regs\.concat\(Object\.keys\(d\)\.filter\(id=>!id\.startsWith\("__"\)&&d\[id\]&&!d\[id\]\.name&&Array\.isArray\(d\[id\]\.retiredNos\)\)/.test(reg));
ok('the Excel import numbers past moved forms too', /filter\(function\(r\)\{return r&&\(r\.name\|\|Array\.isArray\(r\.retiredNos\)\);\}\),impSess,"enquiry"\)/.test(src));
ok('__regNextNo reads retiredNos',                /\.concat\(Array\.isArray\(r\.retiredNos\)\?r\.retiredNos:\[\]\)/.test(grab('__regNextNo')));
ok('every dashboard reader skips forms with no name', (src.match(/\.map\(id=>registrationsDB\.data\[id\]\)\.filter\(r=>r&&r\.name\)/g) || []).length === 3 && /filter\(r=>\{var s=String\(\(r&&r\.status\)\|\|"pending"\)\.toLowerCase\(\);return r&&r\.name&&/.test(src));
ok('the move writes only through this campus\'s own registrations', !/__fbDocRaw|__fbCollectionRaw|__fbSetDoc/.test(xfer) && (xfer.match(/registrationsDB\.set\(/g) || []).length === 2);
ok('bringing in is refused for its own file, the wrong campus or an id clash', /const blocked=!plan\|\|plan\.sameStore\|\|plan\.wrongCampus\|\|plan\.clash\|\|!plan\.todo;/.test(xfer) && /const doImport=async\(\)=>\{if\(blocked\|\|rBusy\)return;/.test(xfer));
ok('taking off needs this app\'s own file AND the code', /const doFinish=async\(\)=>\{if\(!fin\|\|!fin\.mine\|\|!codeOk\|\|!fin\.ok\.length\|\|fBusy\)return;/.test(xfer));
ok('both writes ask first',                       (xfer.match(/if\(!window\.confirm\(/g) || []).length === 2);
ok('only unchanged, unadmitted forms are taken off', /else if\(String\(cur\.status\|\|""\)==="admitted"\)state="admitted";else if\(__xferSig\(cur\)!==__xferSig\(fr\)\)state="changed";/.test(xfer));
ok('sending writes nothing but an audit line',    (() => { const d = xfer.slice(xfer.indexOf('const download=()=>'), xfer.indexOf('// ── 2. Receive ──')); return d.length > 0 && !/registrationsDB/.test(d); })());
ok('arrivals are numbered in the order they were first taken', /const norm=t\.records\.slice\(\)\.sort\(\(a,b\)=>String\(a\.at\|\|""\)\.localeCompare\(String\(b\.at\|\|""\)\)\)\.map\(r=>__regNormalize\(r\)\);/.test(xfer));
ok('search finds a moved form by its old number', /r\.movedFrom&&r\.movedFrom\.regNo,r\.movedFrom&&r\.movedFrom\.enqNo\]\.some\(/.test(reg));

console.log('\n  ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
