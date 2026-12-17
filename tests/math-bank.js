/* Checks the whole Math bank (run: sh tests/math.sh).
   1 papers from 200 seeds have the exact final structure and 100 points
   2 multiple choice: 4 different options (true/false: 2), one right answer
   3 every algebra answer is recomputed (verify()), and the answer checker accepts the model answer
     and rejects a wrong one
   4 every section problem: the plane's section of the solid is recomputed from coordinates and must be
     exactly the named polygon; shape, length and area/perimeter are recomputed
   5 true/false: explanation present, no duplicates
   6 every $...$ formula parses in KaTeX */
var errs = [], warn = [];
var bad = function (m) { errs.push(m); };
var bank = ACP.banks.math, M = ACP.math, V = M.V;
var L2 = function (v) { return typeof v === 'object' && v ? [v.hy, v.en] : [v]; };

// 1 structure
for (var s = 1; s <= 200; s++) {
  var p; try { p = bank.paper(s); } catch (e) { bad('seed ' + s + ': ' + e.message); continue; }
  var tot = p.reduce(function (a, q) { return a + q.pts; }, 0); if (tot !== 100) bad('seed ' + s + ' total ' + tot);
  var ids = p.map(function (q) { return q.id; }); if (new Set(ids).size !== ids.length) bad('seed ' + s + ' repeats a question');
  var sh = p.filter(function (q) { return q.type === 'sect'; })[0];
  if (sh.parts.reduce(function (a, x) { return a + x.pts; }, 0) !== 20) bad('section parts do not add to 20');
}
// 2 multiple choice
bank.ALL.filter(function (q) { return q.type === 'mc'; }).forEach(function (q) {
  var want = q.tf ? 2 : 4;
  var o = q.o.map(function (x) { return JSON.stringify(x); });
  if (o.length !== want) bad(q.id + ': ' + o.length + ' options');
  if (new Set(o).size !== o.length) bad(q.id + ': repeated options ' + o.join(' | '));
  if (!(q.a >= 0 && q.a < o.length)) bad(q.id + ': no right answer');
  if (!q.why) bad(q.id + ': no explanation');
  if (q.verify && !q.verify()) bad(q.id + ': verify() failed');
});
// 3 open exercises
bank.ALL.filter(function (q) { return q.type === 'calc'; }).forEach(function (q) {
  if (!q.verify || !q.verify()) bad(q.id + ': verify() failed');
  if (!M.check(q.ans, q.plain)) bad(q.id + ': model answer "' + q.plain + '" is not accepted');
  if (!q.sol || !q.sol.length) bad(q.id + ': no solution');
  var wrong = q.ans.kind === 'num' ? String(q.ans.v + 1) : q.ans.kind === 'set' ? q.ans.v.map(function (x) { return x + 1; }).join(', ')
    : q.ans.kind === 'list' ? q.ans.v.map(function (x) { return x + 1; }).join(', ') : q.ans.kind === 'interval' ? '(0, 0.5)' : 'x';
  if (M.check(q.ans, wrong)) bad(q.id + ': wrong answer "' + wrong + '" is accepted');
  if (q.ans.kind === 'interval') { // sample points: inside the answer <=> the inequality holds
    var fs = q.fs; if (fs) {
      var f = function (x) { return fs.reduce(function (a, g) { return a * Math.pow(x - g.r, g.k) / 1; }, 1) * (fs.some(function (g) { return g.den && Math.abs(x - g.r) < 1e-12; }) ? NaN : 1); };
      var val = function (x) { var num = 1, den = 1; fs.forEach(function (g) { if (g.den) den *= Math.pow(x - g.r, g.k); else num *= Math.pow(x - g.r, g.k); }); return den === 0 ? NaN : num / den; };
      var holds = function (x) { var v = val(x); if (isNaN(v)) return false; return q.rel === '<' ? v < 0 : q.rel === '<=' ? v <= 0 : q.rel === '>' ? v > 0 : v >= 0; };
      var inAns = function (x) { return q.ans.v.some(function (iv) { return (x > iv.a || (x === iv.a && iv.lc)) && (x < iv.b || (x === iv.b && iv.rc)); }); };
      var probe = []; fs.forEach(function (g) { probe.push(g.r, g.r - 0.01, g.r + 0.01); }); probe.push(-100, 100);
      probe.forEach(function (x) { if (holds(x) !== inAns(x)) bad(q.id + ': interval answer wrong at x=' + x); });
    }
  }
});
// a few hand checks of the answer reader
[[{ kind: 'num', v: Math.sqrt(20) }, ['2√5', '√20', '4.47', '2sqrt(5)']], [{ kind: 'num', v: 11.5 }, ['11.5', '23/2']],
 [{ kind: 'set', v: [1, 2, 3] }, ['3, 1, 2', 'x=1; x=2; x=3']], [{ kind: 'list', v: [3, 1, 1] }, ['(3, 1, 1)', '(3;1;1)']],
 [{ kind: 'interval', v: [{ a: -3, b: 2, lc: true, rc: false }] }, ['[-3, 2)', '[−3; 2)', 'x ∈ [-3, 2)']],
 [{ kind: 'interval', v: [{ a: -Infinity, b: 1, lc: false, rc: true }, { a: 3, b: 3, lc: true, rc: true }] }, ['(-∞, 1] ∪ {3}', '(-inf;1] U {3}']],
 [{ kind: 'poly', v: '(x-2)(3x-1)' }, ['(x-2)(3x-1)', '(3x-1)(x-2)', '3x^2-7x+2']]
].forEach(function (c) { c[1].forEach(function (t) { if (!M.check(c[0], t)) bad('reader does not accept ' + t); }); });
if (M.check({ kind: 'interval', v: [{ a: -3, b: 2, lc: true, rc: false }] }, '[-3, 2]')) bad('reader accepts a wrong bracket');
// the way students really type: decimal comma, "և / կամ", braces, ±, units, point names, inequalities
(function () {
  var n = function (v) { return { kind: 'num', v: v }; }, s = function (v) { return { kind: 'set', v: v }; }, l = function (v) { return { kind: 'list', v: v }; }, I = function (v) { return { kind: 'interval', v: v }; };
  var A = [{ a: -4, b: 3, lc: true, rc: false }], B = [{ a: -Infinity, b: -4, lc: false, rc: true }, { a: 3, b: Infinity, lc: false, rc: false }];
  var yes = [[n(11.5), '11,5'], [n(4.4721), '≈4.47'], [n(3), '3։'], [n(12.5), 'S = 12,5 սմ²'], [n(12.5), '12.5 cm^2'], [n(4), '2²'], [n(6), '|AB| = 6'], [n(-12.5), '-12,5'],
    [s([1, 2]), '{1; 2}'], [s([1, 2]), 'x1 = 2 կամ x2 = 1'], [s([1, 2]), '1 և 2'], [s([-2, 2]), 'x = ±2'], [s([3]), '{3}'], [s([1.5, 2]), '1,5; 2'], [s([]), 'լուծում չունի'],
    [l([2, 0, -1]), 'M(2; 0; −1)'], [l([2, -3, 5]), 'O(2; -3), R = 5'], [l([0.5, 1, 2]), '(0,5; 1; 2)'],
    [I(A), '-4 ≤ x < 3'], [I(A), '3 > x >= -4'], [I(B), 'x ≤ -4 կամ x > 3'], [I(B), '(-infinity; -4] U (3; +∞)'], [I([{ a: 2.5, b: 5, lc: true, rc: true }]), '[2,5; 5]']];
  var no = [[n(13), '14'], [n(12.5), '125'], [n(1 / 3), '0.3'], [n(-12.5), '12,5'], [s([1, 2]), '1, 2, 3'], [s([1, 2]), '±2'], [l([2, -3, 5]), '(-3, 2), 5'],
    [I(A), '-4 < x < 3'], [I(B), 'x < -4 or x > 3'], [I(A), '[-4, 3]']];
  yes.forEach(function (c) { if (!M.check(c[0], c[1])) bad('reader does not accept ' + c[1]); });
  no.forEach(function (c) { if (M.check(c[0], c[1])) bad('reader accepts the wrong answer ' + c[1]); });
})();
// 4 sections
bank.ALL.filter(function (q) { return q.type === 'sect'; }).forEach(function (q) {
  var g = q.geo; var edges = g.edges.split(' ').map(function (e) { return e.match(/[A-Z]\d?/g); });
  var sec = M.section(g.P, edges, g.plane);
  var named = g.poly.map(function (n) { return g.S[n]; });
  if (sec.length !== named.length) bad(q.id + ': section has ' + sec.length + ' vertices, named ' + named.length);
  named.forEach(function (p, i) { if (!sec.some(function (s2) { return V.len(V.sub(s2, p)) < 1e-6; })) bad(q.id + ': ' + g.poly[i] + ' is not a vertex of the section'); });
  var nn = V.len(g.plane.n); named.forEach(function (p, i) { if (Math.abs(V.dot(g.plane.n, p) - g.plane.d) / nn > 1e-6) bad(q.id + ': ' + g.poly[i] + ' is not on the plane'); });
  var shp = M.shape(named); if (shp !== g.shape) bad(q.id + ': shape is ' + shp + ', claimed ' + g.shape);
  if (q.parts[1].keys[q.parts[1].a] !== g.shape) bad(q.id + ': shape option wrong');
  if (Math.abs(M.area(named) - M.area(sec)) > 1e-6) bad(q.id + ': named polygon is not in order');
  var fin = g.fin === 'area' ? M.area(sec) : M.perimeter(sec);
  if (Math.abs(fin - q.parts[3].ans.v) > 1e-9) bad(q.id + ': area/perimeter mismatch');
  if (!M.check(q.parts[2].ans, q.parts[2].plain) || !M.check(q.parts[3].ans, q.parts[3].plain)) bad(q.id + ': model answer not accepted ' + q.parts[2].plain + ' / ' + q.parts[3].plain);
  if (new Set(q.parts[1].keys).size !== 4) bad(q.id + ': shape options repeat');
});
// 5 true/false
var seen = {};
bank.ALL.filter(function (q) { return q.tf; }).forEach(function (q) {
  if (!q.why || !q.why.hy || !q.why.en) bad(q.id + ': no explanation');
  var k = q.q.hy.replace(/\s+/g, ' '); if (seen[k]) bad(q.id + ': duplicate of ' + seen[k]); seen[k] = q.id;
});
// 6 formulas
var texCount = 0;
function scan(v, where) {
  if (v == null) return;
  if (typeof v === 'string') {
    var re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, m;
    while ((m = re.exec(v))) { texCount++; if (/(^|[^\\a-z])(frac|dfrac|sqrt|parallel|cdot|infty|angle|cup|left|right|log|vec|perp|sim|approx|le|ge)(?![a-z])/.test(m[1] || m[2]) && /(^|[^\\a-z])(frac|dfrac|sqrt|parallel|cdot|infty|angle|cup|vec|perp|approx)(?![a-z])/.test(m[1] || m[2])) bad(where + ': command without backslash in ' + (m[1] || m[2]).slice(0, 60)); try { katex.renderToString(m[1] || m[2], { throwOnError: true, displayMode: !!m[1] }); } catch (e) { bad(where + ': KaTeX: ' + e.message.slice(0, 120)); } }
    return;
  }
  if (Array.isArray(v)) { v.forEach(function (x, i) { scan(x, where); }); return; }
  if (typeof v === 'object') Object.keys(v).forEach(function (k) { if (k !== 'geo' && k !== 'fig' && typeof v[k] !== 'function') scan(v[k], where); });
}
bank.ALL.forEach(function (q) { scan(q, q.id); });
Object.keys(bank.GUIDE).forEach(function (k) { scan(bank.GUIDE[k], 'guide ' + k); });

var count = function (f) { return bank.ALL.filter(f).length; };
var info = 'T/F ' + count(function (q) { return q.tf; }) + ' (true ' + count(function (q) { return q.tf && q.a === 0; }) + '), geometry MC ' + count(function (q) { return q.section === 'gmc'; }) +
  ', sections ' + count(function (q) { return q.type === 'sect'; }) + ' (Thales/midline ' + count(function (q) { return q.type === 'sect' && q.thales; }) + '), algebra MC ' + count(function (q) { return q.section === 'amc'; }) +
  ', open ' + count(function (q) { return q.type === 'calc'; }) + ', formulas checked ' + texCount;
errs.length ? 'FAIL (' + errs.length + ')\n' + errs.slice(0, 60).join('\n') + '\n' + info : 'OK: Math bank, 200 papers × 100 points, all answers recomputed\n' + info;
