/* Python lessons: every bank question has an id and a known topic; every question of the 40 papers is tagged;
   a few keyword checks catch a wrong row in the topic map; every topic has theory in both languages.
   Run: sh tests/run.sh tests/python-lessons.js js/engine.js data/python.js data/python-lessons.js js/subjects.js */
var errors = [], bad = function (m) { errors.push(m); };
var P = ACP.banks.python, L = ACP.banks.pylessons;
['mc', 'open', 'code', 'debug'].forEach(function (k) { var arr = { mc: P.MC, open: P.OPEN, code: P.CODE, debug: P.DEBUG }[k]; if (L.MAP[k].length !== arr.length) bad(k + ': map has ' + L.MAP[k].length + ' rows, bank has ' + arr.length); });
if (L.ALL.length !== 85) bad('expected 85 questions, got ' + L.ALL.length);
L.ALL.forEach(function (q) { if (!L.TOPICS[q.topic]) bad(q.id + ': unknown topic ' + q.topic); });
L.ORDER.forEach(function (tp) { var n = L.inTopic(tp).length; if (n < 4) bad(tp + ': only ' + n + ' questions');
  var g = L.GUIDE[tp]; if (!g || !g.eli5 || !g.formal || !g.traps || !g.code) bad(tp + ': theory incomplete');
  else [g.eli5].concat(g.formal, g.traps).forEach(function (x) { if (!x.hy || !x.en) bad(tp + ': missing a language'); }); });
// keyword checks on the code / question text
var rules = [[/lambda|map\(|filter\(/, 'func'], [/\btry:|except|open\(/, 'err'], [/^\s*def (\w+)[^]*\b\1\(n - 1\)|sum_digits\(n \/\/|ռեկուրսի/, 'rec'], [/\.get\(|\{"\w+": |\bset\b|dict/, 'dict']];
L.ALL.forEach(function (q) { var txt = (q.code || '') + '\n' + q.q; rules.forEach(function (r) { if (r[0].test(txt) && q.topic !== r[1] && !(r[1] === 'dict' && /list|loops|func|rec|err/.test(q.topic)) && !(r[1] === 'func' && q.topic === 'rec') && !(r[1] === 'err' && q.topic === 'func')) bad(q.id + ' looks like ' + r[1] + ' but is ' + q.topic + ': ' + txt.replace(/\n/g, ' ').slice(0, 60)); }); });
// every paper question is tagged, selection unchanged
var sub = ACP.SUBJECTS.filter(function (s) { return s.id === 'python'; })[0];
for (var v = 1; v <= 40; v++) { var Q = sub.build(v), raw = P.variant(v);
  Q.forEach(function (q, i) { if (!q.id || !q.topic) bad('variant ' + v + ' q' + (i + 1) + ' not tagged'); if (q.q !== raw[i].q || q.code !== raw[i].code) bad('variant ' + v + ' q' + (i + 1) + ' changed'); }); }
var cards = L.cards(); if (cards.length !== 50) bad('cards: ' + cards.length);
errors.length ? 'FAIL (' + errors.length + ')\n' + errors.slice(0, 20).join('\n') : 'OK: Python lessons, 85 questions in ' + L.ORDER.length + ' topics, 40 papers tagged, ' + cards.length + ' flashcards';
