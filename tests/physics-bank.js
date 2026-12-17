/* Checks the whole Physics bank (run: sh tests/physics.sh).
   1 papers from 200 seeds: exact structure, 100 points, no repeats
   2 multiple choice: 4 different options after formatting (true/false: 2), exactly one right, explanation, verify()
   3 every numeric item: verify() recomputes it another way; the checker accepts the model answer (also with a unit
     and a decimal comma) and rejects one 10% off
   4 problems with parts: every part the same, parts present
   5 problem-book items keep the book's answers
   6 true/false: balanced, explained, no duplicates; every section §1–§21 has items and theory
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
  if (p.length !== 18) bad('seed ' + s + ': ' + p.length + ' questions');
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
var book = { 'pb-7': 5, 'pb-8': Math.PI / 2, 'pb-10': 2160, 'pb-11': 8, 'pb-13': 3, 'pb-14': 2, 'pb-15': 90, 'pb-17': 45, 'pb-18': 5, 'pb-19a': 4, 'pb-19b': 2 };
Object.keys(book).forEach(function (id) { var q = bank.byId[id]; if (!q) bad(id + ' missing'); else if (Math.abs(q.ans.v - book[id]) > 1e-9) bad(id + ': ' + q.ans.v + ' instead of ' + book[id]); });
var q12 = bank.byId['pb-12']; if (!q12 || !M.check(q12.ans, '16.6; 15.4') || M.check(q12.ans, '16.6')) bad('pb-12: both answers must be required');
if (!M.check(bank.byId['pb-8'].ans, '1.57') || !M.check(bank.byId['pb-17'].ans, '45°')) bad('book answers in usual form not accepted');
// 6 true/false + coverage
var seen = {}, tf = bank.ALL.filter(function (q) { return q.tf; });
tf.forEach(function (q) { var k = q.q.hy.replace(/\s+/g, ' '); if (seen[k]) bad(q.id + ': duplicate of ' + seen[k]); seen[k] = q.id; if (!q.why || !q.why.hy || !q.why.en) bad(q.id + ': no explanation'); });
var tru = tf.filter(function (q) { return q.a === 0; }).length; if (Math.abs(tru - (tf.length - tru)) > tf.length * 0.25) bad('true/false not balanced: ' + tru + ' of ' + tf.length);
for (var t = 1; t <= 21; t++) { if (!bank.inTopic(t).length) bad('§' + t + ' has no items'); if (!bank.GUIDE[t]) bad('§' + t + ' has no theory'); if (!bank.TOPICS[t]) bad('§' + t + ' has no name'); }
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
  ', problems ' + count(function (q) { return q.type === 'parts'; }) + ', formulas checked ' + texCount;
errs.length ? 'FAIL (' + errs.length + ')\n' + errs.slice(0, 60).join('\n') + '\n' + info : 'OK: Physics bank, 200 papers × 100 points, all answers recomputed\n' + info;
