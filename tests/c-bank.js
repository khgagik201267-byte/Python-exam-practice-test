/* Checks the whole C bank (run: sh tests/c.sh).
   1 papers from 200 seeds: parts A 4 + B 2 + C 4, 100 points, no repeats, the two code-output questions on
     different topics; variant 1 is the teacher's template, question by question
   2 Part A: every answer recomputed by hand-style methods (repeated division, inverting bits, digit by digit);
     the checker accepts the answer with spaces and a 0b/0x prefix, rejects a wrong one, and a byte answer
     without its leading zeros gets a hint instead of the marks
   3 Part B: every expected output is accepted (also with extra spaces) and a changed one is rejected;
     the template's outputs are checked by hand
   4 Part C: the model solution defines the asked function; every test prints something known
   5 theory for every topic, enough items per topic; every $...$ formula parses in KaTeX */
var errs = [];
var bad = function (m) { errs.push(m); };
var bank = ACP.banks.c;
// 1 structure
var want = ['ns', 'ns', 'ns', 'ns', 'out', 'out', 'prog', 'prog', 'prog', 'prog'];
for (var s = 1; s <= 200; s++) {
  var p; try { p = bank.paper(s); } catch (e) { bad('seed ' + s + ': ' + e.message); continue; }
  if (p.map(function (q) { return q.section; }).join() !== want.join()) bad('seed ' + s + ': parts ' + p.map(function (q) { return q.section; }).join());
  var tot = p.reduce(function (a, q) { return a + q.pts; }, 0), raw = p.reduce(function (a, q) { return a + q.raw; }, 0); if (Math.abs(tot - 100) > 1e-9 || raw !== 85) bad('seed ' + s + ' total ' + tot + ' raw ' + raw);
  if (p[9].raw !== 15 || p[0].raw !== 5 || p[4].raw !== 8 || p[6].raw !== 10) bad('seed ' + s + ' teacher points per question');
  var ids = p.map(function (q) { return q.id; }); if (new Set(ids).size !== ids.length) bad('seed ' + s + ' repeats');
  if (p[4].topic === p[5].topic) bad('seed ' + s + ': both code questions on ' + p[4].topic);
  ['a1', 'a2', 'a3', 'a4'].forEach(function (sl, k) { if (p[k].slot !== sl) bad('seed ' + s + ': question ' + (k + 1) + ' is not ' + sl); });
  ['c1', 'c2', 'c3', 'c4'].forEach(function (sl, k) { if (p[6 + k].slot !== sl) bad('seed ' + s + ': question ' + (7 + k) + ' is not ' + sl); });
}
var tpl = bank.paper(1).map(function (q) { return q.id; }).join();
if (tpl !== 'a-r-s8max,a-d2b-124,a-tc-42,a-h2b-3C,b-alias-42-0,b-sizefn-int,c-sum,c-alleven,c-atob,c-newatob') bad('variant 1 is not the template: ' + tpl);
var T1 = bank.byId;
var tplText = { 'a-r-s8max': 'What is the largest signed number that can be stored in one byte of memory?', 'a-d2b-124': 'Convert the unsigned decimal number 124 to binary (one byte).',
  'a-tc-42': 'Convert the signed decimal number −42 to binary (one byte).', 'a-h2b-3C': 'Convert the hexadecimal number 3C to binary.',
  'c-sum': 'Write a function that takes an integer N as a parameter and returns the sum of the numbers from 1 to N.',
  'c-alleven': 'Write a function that takes an array of integers as a parameter and returns true if all the numbers are even, and false otherwise.',
  'c-atob': "Write a function that takes a string as a parameter and changes every letter 'a' in it to 'b'.",
  'c-newatob': "Write a function that takes a string as a parameter and returns a new string in which every letter 'a' is replaced with 'b'." };
Object.keys(tplText).forEach(function (id) { if (!T1[id] || T1[id].q.en !== tplText[id]) bad(id + ': wording differs from the template'); });
if (T1['b-alias-42-0'].code !== 'int p = 42;\nint *p1 = &p;\nint *p2 = &p;\n*p1 = 0;\nprintf("%d", *p2);') bad('template question 5 code differs');
if (T1['b-sizefn-int'].code !== 'void foo(int *nums) {\n    int n = sizeof(nums) / sizeof(nums[0]);\n    printf("%d", n);\n}\n\nint main() {\n    int nums[] = {1, 2, 3, 4, 5};\n    foo(nums);\n}') bad('template question 6 code differs');
// 2 Part A, recomputed by hand-style methods
function toBin(n) { var d = ''; if (n === 0) return '0'; while (n > 0) { d = (n % 2) + d; n = (n - n % 2) / 2; } return d; }
function pad(s, w) { while (s.length < w) s = '0' + s; return s; }
function invert(s) { return s.split('').map(function (b) { return b === '1' ? '0' : '1'; }).join(''); }
function addOne(s) { var a = s.split(''), i = a.length - 1; while (i >= 0) { if (a[i] === '0') { a[i] = '1'; return a.join(''); } a[i] = '0'; i--; } return a.join(''); }
function fromBin(s) { var v = 0; for (var i = 0; i < s.length; i++) v = v * 2 + (s[i] === '1' ? 1 : 0); return v; }
function fromBase(s, b) { var v = 0, d = '0123456789ABCDEF'; s = s.toUpperCase(); for (var i = 0; i < s.length; i++) v = v * b + d.indexOf(s[i]); return v; }
var num = function (txt) { var m = txt.replace(/−/g, '-').match(/-?\d+/); return m ? +m[0] : null; };
bank.ALL.filter(function (q) { return q.section === 'ns'; }).forEach(function (q) {
  var en = q.q.en, exp;
  var m;
  if ((m = en.match(/unsigned decimal number (\d+) to binary \(one byte\)/))) exp = pad(toBin(+m[1]), 8);
  else if ((m = en.match(/unsigned decimal number (\d+) to binary \(two bytes\)/))) exp = pad(toBin(+m[1]), 16);
  else if ((m = en.match(/unsigned binary number ([01 ]+) to decimal/))) exp = String(fromBin(m[1].replace(/ /g, '')));
  else if ((m = en.match(/signed decimal number (−?\d+) to binary \(one byte\)/))) { var n = num(m[1]); exp = n >= 0 ? pad(toBin(n), 8) : addOne(invert(pad(toBin(-n), 8))); }
  else if ((m = en.match(/Write (−\d+) in one byte using sign-magnitude/))) exp = '1' + pad(toBin(-num(m[1])), 7);
  else if ((m = en.match(/Write (−\d+) in one byte using one’s complement/))) exp = invert(pad(toBin(-num(m[1])), 8));
  else if ((m = en.match(/The byte ([01 ]+) holds a signed number/))) { var b = m[1].replace(/ /g, ''); exp = String(b[0] === '1' ? -fromBin(addOne(invert(b))) : fromBin(b)); }
  else if ((m = en.match(/hexadecimal number ([0-9A-F]+) to binary/))) exp = m[1].split('').map(function (d) { return pad(toBin(fromBase(d, 16)), 4); }).join('');
  else if ((m = en.match(/binary number ([01 ]+) to hexadecimal/))) exp = fromBin(m[1].replace(/ /g, '')).toString(16).toUpperCase();
  else if ((m = en.match(/hexadecimal number ([0-9A-F]+) to decimal/))) exp = String(fromBase(m[1], 16));
  else if ((m = en.match(/decimal number (\d+) to hexadecimal/))) exp = (+m[1]).toString(16).toUpperCase();
  else if ((m = en.match(/octal number (\d+) to binary/))) exp = m[1].split('').map(function (d) { return pad(toBin(+d), 3); }).join('');
  else if ((m = en.match(/binary number ([01]+) to octal/))) exp = fromBin(m[1]).toString(8);
  else if ((m = en.match(/octal number (\d+) to decimal/))) exp = String(fromBase(m[1], 8));
  else if (/largest signed number that can be stored in one byte/.test(en)) exp = '127';
  else if (/smallest signed number that can be stored in one byte/.test(en)) exp = '-128';
  else if (/largest unsigned number that can be stored in one byte/.test(en)) exp = '255';
  else if (/largest signed number that can be stored in two bytes/.test(en)) exp = '32767';
  else if (/smallest signed number that can be stored in two bytes/.test(en)) exp = '-32768';
  else if (/largest unsigned number that can be stored in two bytes/.test(en)) exp = '65535';
  else if (/How many different values can one byte hold/.test(en)) exp = '256';
  else if (/largest unsigned number that fits in 4 bits/.test(en)) exp = '15';
  else { bad(q.id + ': no independent check for "' + en + '"'); return; }
  if (!q.judge(exp)) bad(q.id + ': right answer "' + exp + '" not accepted');
  if (/^[01]+$/.test(exp) && exp.length >= 4) {
    var spaced = exp.replace(/\B(?=(\d{4})+$)/g, ' ');
    if (!q.judge(spaced) || !q.judge('0b' + exp)) bad(q.id + ': "' + spaced + '" or 0b form not accepted');
    if (q.kind === 'bin8' || q.kind === 'bin16') { var short = exp.replace(/^0+(?=.)/, ''); if (short !== exp) { if (q.judge(short)) bad(q.id + ': answer without leading zeros accepted'); else if (!q.hintFor(short)) bad(q.id + ': no hint for missing zeros'); } }
    var flip = exp.slice(0, -1) + (exp.slice(-1) === '1' ? '0' : '1'); if (q.judge(flip)) bad(q.id + ': wrong answer ' + flip + ' accepted');
  } else if (/^[0-9A-F]+$/.test(exp) && q.kind === 'hex') { if (!q.judge('0x' + exp) || !q.judge(exp.toLowerCase())) bad(q.id + ': 0x or lowercase not accepted'); if (q.judge(exp + '1')) bad(q.id + ': wrong hex accepted'); }
  else { if (q.judge(String(+exp + 1))) bad(q.id + ': wrong number accepted'); if (+exp < 0 && !q.judge(exp.replace('-', '−'))) bad(q.id + ': minus sign − not accepted'); }
  if (!q.why || !q.why.hy || !q.why.en) bad(q.id + ': no explanation');
});
// 3 Part B
var outs = bank.ALL.filter(function (q) { return q.section === 'out'; });
outs.forEach(function (q) {
  if (!q.expect || !q.judge(q.expect) || !q.judge('  ' + q.expect.replace(/ /g, '  ') + ' ')) bad(q.id + ': expected output not accepted');
  if (q.judge(q.expect + 'x') || q.judge('')) bad(q.id + ': wrong output accepted');
  if (!/printf/.test(q.code)) bad(q.id + ': prints nothing');
  if (!q.why || !q.why.hy || !q.why.en) bad(q.id + ': no explanation');
  (q.mem || []).forEach(function (st, k) { if (!st.line || !st.cells.length) bad(q.id + ': memory step ' + k + ' empty'); st.cells.forEach(function (c) { if (c.to && !st.cells.some(function (d) { return d.name === c.to && d.addr === c.val; })) bad(q.id + ': pointer ' + c.name + ' does not hold the address of ' + c.to); }); });
});
if (T1['b-alias-42-0'].expect !== '0' || T1['b-sizefn-int'].expect !== '2') bad('template outputs: 0 and 2 (64-bit)');
if (T1['b-divmod--7_2'].expect !== '-3 -1' || T1['b-intdiv-7_2'].expect !== '3.0' || T1['b-incr-5'].expect !== '7 5 7' || T1['b-sizestr-hello'].expect !== '6 5') bad('hand-checked outputs differ');
// 4 Part C
bank.ALL.filter(function (q) { return q.section === 'prog'; }).forEach(function (q) {
  var name = q.sig.match(/(\w+)\(/)[1];
  if (q.ans.indexOf(q.sig) !== 0) bad(q.id + ': model does not start with ' + q.sig);
  if (!q.tests || q.tests.length < 3) bad(q.id + ': fewer than 3 tests');
  q.tests.forEach(function (t) { if (t.expect == null || t.call.indexOf(name + '(') < 0) bad(q.id + ': test does not call ' + name); });
  if (!q.ex || !q.ex.hy || !q.ex.en) bad(q.id + ': no explanation');
});
// 5 theory, coverage, formulas
Object.keys(bank.TOPICS).forEach(function (t) { if (!bank.GUIDE[t]) bad(t + ': no theory'); if (bank.inTopic(t).length < 4) bad(t + ': only ' + bank.inTopic(t).length + ' items'); });
var texCount = 0;
function scan(v, where) {
  if (v == null || typeof v === 'function') return;
  if (typeof v === 'string') { var re = /\$([^$]+?)\$/g, m; while ((m = re.exec(v))) { texCount++; try { katex.renderToString(m[1], { throwOnError: true }); } catch (e) { bad(where + ': KaTeX: ' + e.message.slice(0, 120)); } } return; }
  if (Array.isArray(v)) { v.forEach(function (x) { scan(x, where); }); return; }
  if (typeof v === 'object') Object.keys(v).forEach(function (k) { if (k !== 'code' && k !== 'ans' && k !== 'tests' && k !== 'mem') scan(v[k], where); });
}
bank.ALL.forEach(function (q) { scan(q, q.id); }); scan(bank.GUIDE, 'theory');
var count = function (f) { return bank.ALL.filter(f).length; };
var info = 'number systems ' + count(function (q) { return q.section === 'ns'; }) + ', code output ' + outs.length + ' (memory pictures ' + count(function (q) { return q.mem; }) + '), programming ' + count(function (q) { return q.section === 'prog'; }) + ' (tests ' + bank.ALL.filter(function (q) { return q.tests; }).reduce(function (a, q) { return a + q.tests.length; }, 0) + '), formulas ' + texCount;
errs.length ? 'FAIL (' + errs.length + ')\n' + errs.slice(0, 60).join('\n') + '\n' + info : 'OK: C bank, 200 papers in the template’s structure, variant 1 = the template, every Part A answer recomputed\n' + info;
