/* Checks the whole Physics bank (run: sh tests/physics.sh).
   1 papers from 200 seeds: the teacher's structure (parts 1–4: 1 + 2 + 2 + 5), 100 points, no repeats;
     part 4 = problem-book problems, different numbers, at least one on Newton's laws, in the book's order
   2 multiple choice: 4 different options after formatting (true/false: 2), exactly one right, explanation, verify()
   3 every numeric item: verify() recomputes it another way; the checker accepts the model answer (also with a unit
     and a decimal comma) and rejects one 10% off
   4 problems with parts: every part the same, parts present
   5 problem-book items keep the book's answers
   6 true/false: balanced, explained, no duplicates; every section §1–§21 and Newton's laws have items and theory
   8 missing words and definitions: gap shown once, answers in both languages, model answers present;
     every item of the teacher's sample paper is in the bank
   7 every $...$ formula parses in KaTeX */
var errs = [];
var bad = function (m) { errs.push(m); };
var bank = ACP.banks.physics, M = ACP.math;
var off = function (v) { return v === 0 ? 1 : v * 1.1; };
var wrongOf = function (a) { return a.kind === 'set' ? a.v.map(off).join('; ') : String(off(a.v)); };
var comma = function (s) { return String(s).replace(/\./g, ','); };
function checkAns(id, a, plain, unit) {
  if (!M.check(a, plain)) bad(id + ': model answer "' + plain + '" not accepted');
  if (a.kind === 'num' && /\./.test(plain) && !M.check(a, comma(plain))) bad(id + ': decimal comma "' + comma(plain) + '" not accepted');
  if (unit && !M.check(a, plain + ' ' + unit.hy)) bad(id + ': "' + plain + ' ' + unit.hy + '" not accepted');
  if (unit && !M.check(a, plain + ' ' + unit.en)) bad(id + ': "' + plain + ' ' + unit.en + '" not accepted');
  if (M.check(a, wrongOf(a))) bad(id + ': wrong answer "' + wrongOf(a) + '" accepted');
  (a.kind === 'set' ? a.v : [a.v]).forEach(function (v) { if (!isFinite(v)) bad(id + ': answer not finite'); });
}
// 1 structure
for (var s = 1; s <= 200; s++) {
  var p; try { p = bank.paper(s); } catch (e) { bad('seed ' + s + ': ' + e.message); continue; }
  var tot = p.reduce(function (a, q) { return a + q.pts; }, 0); if (Math.abs(tot - 100) > 1e-9) bad('seed ' + s + ' total ' + tot);
  var ids = p.map(function (q) { return q.id; }); if (new Set(ids).size !== ids.length) bad('seed ' + s + ' repeats a question');
  if (p.length !== 10) bad('seed ' + s + ': ' + p.length + ' questions');
  var secs = p.map(function (q) { return q.section; }).join(','); if (secs !== 'p1,p2,p2,p3,p3,p4,p4,p4,p4,p4') bad('seed ' + s + ': parts ' + secs);
  var bk = p.filter(function (q) { return q.section === 'p4'; });
  if (bk.some(function (q) { return !q.book; })) bad('seed ' + s + ': part 4 has a problem not from the book');
  var nums = bk.map(function (q) { return q.book; }); if (new Set(nums).size !== nums.length) bad('seed ' + s + ': book problem twice ' + nums);
  if (nums.some(function (v, k) { return k && v < nums[k - 1]; })) bad('seed ' + s + ': book problems out of order ' + nums);
  if (!bk.some(function (q) { return /^n/.test(String(q.topic)); })) bad('seed ' + s + ': no Newton problem');
  if (!/^Խնդիր \d+ — Խնդրագրքից\n/.test(bk[0].q.hy)) bad('seed ' + s + ': book label missing');
  if (p[0].type !== 'mc' || p[0].vals || p[1].type !== 'short' || p[3].type !== 'open') bad('seed ' + s + ': wrong kinds of question');
  p.forEach(function (q) { if (q.type === 'mc' && !(q.a >= 0 && q.a < q.o.length)) bad('seed ' + s + ' ' + q.id + ': shuffled answer lost'); });
}
// 2 multiple choice
bank.ALL.filter(function (q) { return q.type === 'mc'; }).forEach(function (q) {
  var want = q.tf ? 2 : 4;
  var o = q.o.map(function (x) { return JSON.stringify(x); });
  if (o.length !== want) bad(q.id + ': ' + o.length + ' options');
  if (new Set(o).size !== o.length) bad(q.id + ': repeated options ' + o.join(' | '));
  if (q.vals) { var f = q.vals.map(bank.fmt); if (new Set(f).size !== f.length) bad(q.id + ': options equal after rounding ' + f.join(', ')); if (q.vals.some(function (v) { return !isFinite(v); })) bad(q.id + ': option not finite'); }
  if (!(q.a >= 0 && q.a < o.length)) bad(q.id + ': no right answer');
  if (!q.why || !q.why.hy || !q.why.en) bad(q.id + ': no explanation');
  if (q.verify && !q.verify()) bad(q.id + ': verify() failed');
});
// 3 numeric
bank.ALL.filter(function (q) { return q.type === 'calc'; }).forEach(function (q) {
  if (!q.verify || !q.verify()) bad(q.id + ': verify() failed');
  if (!q.sol || !q.sol.length) bad(q.id + ': no solution');
  checkAns(q.id, q.ans, q.plain, q.unit);
});
// 4 parts
bank.ALL.filter(function (q) { return q.type === 'parts'; }).forEach(function (q) {
  if (!q.verify || !q.verify()) bad(q.id + ': verify() failed');
  if (!q.parts || q.parts.length < 2) bad(q.id + ': too few parts');
  if (!q.sol || q.sol.length < q.parts.length) bad(q.id + ': solution shorter than the parts');
  q.parts.forEach(function (x, k) { checkAns(q.id + '/' + k, x.ans, x.plain, x.unit); });
});
// 5 problem book
var book = { 'pb-1': 1000, 'pb-187': 15, 'pb-190': 20, 'pb-196': 2.5, 'pb-7': 5, 'pb-8': Math.PI / 2, 'pb-10': 2160, 'pb-11': 8, 'pb-13': 3, 'pb-14': 2, 'pb-15': 90, 'pb-17': 45, 'pb-18': 5, 'pb-19a': 4, 'pb-19b': 2 };
Object.keys(book).forEach(function (id) { var q = bank.byId[id]; if (!q) bad(id + ' missing'); else if (Math.abs(q.ans.v - book[id]) > 1e-9) bad(id + ': ' + q.ans.v + ' instead of ' + book[id]); });
var q12 = bank.byId['pb-12']; if (!q12 || !M.check(q12.ans, '16.6; 15.4') || M.check(q12.ans, '16.6')) bad('pb-12: both answers must be required');
if (!M.check(bank.byId['pb-8'].ans, '1.57') || !M.check(bank.byId['pb-17'].ans, '45°')) bad('book answers in usual form not accepted');
// 6 true/false + coverage
var seen = {}, tf = bank.ALL.filter(function (q) { return q.tf; });
tf.forEach(function (q) { var k = q.q.hy.replace(/\s+/g, ' '); if (seen[k]) bad(q.id + ': duplicate of ' + seen[k]); seen[k] = q.id; if (!q.why || !q.why.hy || !q.why.en) bad(q.id + ': no explanation'); });
var tru = tf.filter(function (q) { return q.a === 0; }).length; if (Math.abs(tru - (tf.length - tru)) > tf.length * 0.25) bad('true/false not balanced: ' + tru + ' of ' + tf.length);
['n1', 'n2', 'n3'].forEach(function (t) { if (bank.inTopic(t).length < 6) bad(t + ' has few items'); if (!bank.GUIDE[t]) bad(t + ' has no theory'); if (!bank.TOPICS[t]) bad(t + ' has no name'); });
for (var t = 1; t <= 21; t++) { if (!bank.inTopic(t).length) bad('§' + t + ' has no items'); if (!bank.GUIDE[t]) bad('§' + t + ' has no theory'); if (!bank.TOPICS[t]) bad('§' + t + ' has no name'); }
// 8 missing words, definitions, the teacher's sample
var blanks = bank.ALL.filter(function (q) { return q.section === 'blank'; }), defs = bank.ALL.filter(function (q) { return q.section === 'def'; });
blanks.forEach(function (q) {
  ['hy', 'en'].forEach(function (l) {
    if ((q.q[l].match(/__________/g) || []).length !== 1) bad(q.id + ': gap not shown once (' + l + ')');
    if (!q.acceptShow[l] || !q.acceptShow[l].length) bad(q.id + ': no answer in ' + l);
    q.acceptShow[l].forEach(function (w) { if (q.accept.indexOf(w) < 0) bad(q.id + ': shown answer not accepted ' + w); });
  });
  if (!q.why || !q.why.hy || !q.why.en) bad(q.id + ': no explanation');
});
defs.forEach(function (q) { if (!q.ans || !q.ans.hy || !q.ans.en || q.ans.hy.length < 40) bad(q.id + ': no model answer'); if (!q.q.hy || !q.q.en) bad(q.id + ': no question'); });
if (blanks.length < 15 || defs.length < 15) bad('too few missing words (' + blanks.length + ') or definitions (' + defs.length + ')');
var sample = { 'pn-3': 'Ո՞ր պնդումն է ճիշտ Նյուտոնի երրորդ օրենքի վերաբերյալ։', 'pf-avg': 'միջին __________ արագություն', 'pf-acc': 'հարաբերությունն անվանում են __________։',
  'pd-mpoint': 'Սահմանի՛ր նյութական կետ հասկացությունը։', 'pd-n2': 'Ձևակերպի՛ր Նյուտոնի երկրորդ օրենքը։', 'pb-1': 'Օդապարիկը', 'pb-10': 'Շարժումն սկսելուց', 'pb-187': '$3$ կգ', 'pb-190': 'v_x = 1 + 4t', 'pb-196': '$0.2$ կգ' };
Object.keys(sample).forEach(function (id) { var q = bank.byId[id]; if (!q) bad(id + ' (teacher’s sample) missing'); else if (q.q.hy.indexOf(sample[id]) < 0) bad(id + ': wording differs from the teacher’s sample'); });
if (bank.byId['pn-3'] && bank.byId['pn-3'].o[0].hy.indexOf('Փոխազդող երկու մարմինների ուժերը') !== 0) bad('pn-3: right answer is not the teacher’s option Բ');
if (bank.byId['pf-avg'] && bank.byId['pf-avg'].acceptShow.hy[0] !== 'ճանապարհային') bad('pf-avg answer');
// no topic numbers anywhere a student reads (the teacher does not use them)
function noPara(v, where) {
  if (v == null || typeof v === 'function') return;
  if (typeof v === 'string') { if (v.indexOf('§') >= 0) bad(where + ': shows a § number'); return; }
  if (Array.isArray(v)) { v.forEach(function (x) { noPara(x, where); }); return; }
  if (typeof v === 'object') Object.keys(v).forEach(function (k) { if (k !== 'svg') noPara(v[k], where); });
}
bank.ALL.forEach(function (q) { noPara(q, q.id); }); noPara(bank.GUIDE, 'theory'); noPara(bank.TOPICS, 'topic names'); noPara(bank.CHAPTERS, 'chapters');
var avg = bank.byId['pf-avg']; ['ճանապարհային', 'միջին արագություն', 'path', 'average velocity'].forEach(function (w) { if (avg.accept.indexOf(w) < 0) bad('pf-avg does not accept ' + w); });
// 7 formulas
var texCount = 0;
function scan(v, where) {
  if (v == null) return;
  if (typeof v === 'string') { var re = /\$([^$]+?)\$/g, m; while ((m = re.exec(v))) { texCount++; try { katex.renderToString(m[1], { throwOnError: true }); } catch (e) { bad(where + ': KaTeX: ' + e.message.slice(0, 120)); } } return; }
  if (Array.isArray(v)) { v.forEach(function (x) { scan(x, where); }); return; }
  if (typeof v === 'object') Object.keys(v).forEach(function (k) { if (k !== 'svg' && k !== 'vals' && typeof v[k] !== 'function') scan(v[k], where); });
}
bank.ALL.forEach(function (q) { scan(q, q.id); scan(q.tex ? '$' + q.tex + '$' : null, q.id + ' tex'); });
Object.keys(bank.GUIDE).forEach(function (k) { scan(bank.GUIDE[k], 'guide ' + k); });
var count = function (f) { return bank.ALL.filter(f).length; };
var info = 'T/F ' + tf.length + ' (true ' + tru + '), MC ' + count(function (q) { return q.section === 'mc'; }) + ' (computed ' + count(function (q) { return q.vals; }) + '), numeric ' + count(function (q) { return q.type === 'calc'; }) +
  ', problems ' + count(function (q) { return q.type === 'parts'; }) + ', book problems ' + count(function (q) { return q.book; }) + ', missing words ' + blanks.length + ', definitions ' + defs.length + ', formulas checked ' + texCount;
errs.length ? 'FAIL (' + errs.length + ')\n' + errs.slice(0, 60).join('\n') + '\n' + info : 'OK: Physics bank, 200 papers in the teacher’s structure × 100 points, all answers recomputed\n' + info;
