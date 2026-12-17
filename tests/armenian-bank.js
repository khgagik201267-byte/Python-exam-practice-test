/* Checks the Armenian bank: item shape, answers that exist among the options, quizzes that add up to
   100 points, full marks for right answers and zero for wrong ones, repeatable shuffles,
   "retry mistakes" rebuilding the same questions, and the answer normalisation («և» = «եւ», any case).
   Run: sh tests/run.sh tests/armenian-bank.js js/engine.js data/armenian.js */
(function () {
  var B = ACP.banks.armenian, errs = [], log = [];
  var N = ACP.hyNorm;
  // ---- normalisation
  if (N('  Ը ') !== 'ը') errs.push('norm: case/trim');
  if (N('և') !== N('եւ')) errs.push('norm: և = եւ');
  if (N('ԵՎ') === N('և')) log.push('note: capital ԵՎ is not treated as և (only և = եւ, as asked)');
  if (N('é') !== N('é')) errs.push('norm: NFC');
  if (N('Երբևէ') !== N('երբեւէ')) errs.push('norm: word with և');
  // ---- items
  var ids = {}, kinds = {}, perTopic = {}, check = [];
  B.ITEMS.forEach(function (it) {
    if (ids[it.id]) errs.push('duplicate id ' + it.id); ids[it.id] = 1;
    ['id', 'topic', 'type', 'book', 'prompt', 'answer', 'confidence', 'photo'].forEach(function (f) { if (it[f] == null || it[f] === '') errs.push(it.id + ': missing ' + f); });
    if (it.topic !== 'mixed' && !B.TOPICS[it.topic]) errs.push(it.id + ': unknown topic ' + it.topic);
    if (it.confidence !== 'high' && it.confidence !== 'check') errs.push(it.id + ': bad confidence');
    kinds[it.type] = (kinds[it.type] || 0) + 1;
    perTopic[it.topic] = (perTopic[it.topic] || 0) + 1;
    if (it.confidence === 'check') check.push(it);
    if (it.type === 'letter') {
      if (it.prompt.indexOf('....') < 0) errs.push(it.id + ': prompt has no gap');
      if (/[\[\]?{}]|\.\.\.\./.test(it.word)) errs.push(it.id + ': bad word ' + it.word);
      if (it.gaps.length === 1 && it.options.indexOf(it.answer) < 0) errs.push(it.id + ': answer not in options');
      it.gaps.forEach(function (g) { if (it.letterSet.indexOf(g) < 0) errs.push(it.id + ': gap ' + g + ' not in letter set'); });
      if (!it.explanation || !it.explanation.hy || !it.explanation.en) errs.push(it.id + ': explanation');
    }
    if (it.type === 'rows') {
      if (!it.answer.length) errs.push(it.id + ': no right row');
      if (it.rowData.length !== it.options.length) errs.push(it.id + ': rows mismatch');
    }
    if (it.type === 'count' && !/^[0-4]$/.test(it.answer)) errs.push(it.id + ': count answer');
    if (it.type === 'fill') {
      var gaps = it.parts.filter(function (p) { return typeof p !== 'string'; }).length;
      if (gaps !== it.answer.length) errs.push(it.id + ': gaps vs answers');
      it.answer.forEach(function (a) { if (!it.options.some(function (o) { return N(o) === N(a); })) errs.push(it.id + ': answer ' + a + ' not offered'); });
    }
  });
  Object.keys(B.PARTS).forEach(function (pid) { var p = B.PARTS[pid]; if (!p.ks.some(function (k) { return p.it.rowData[k].all; })) errs.push(pid + ': part without a right row'); if (p.ks.length < 3) errs.push(pid + ': part too small'); });
  // every topic has a quiz
  Object.keys(B.TOPICS).forEach(function (tp) { if (B.count(tp) < 5) errs.push('topic ' + tp + ': fewer than 5 questions'); });

  // ---- quizzes
  function rightAnswer(q) {
    if (q.type === 'pick') return q.vals.findIndex(function (v) { return N(v) === N(q.answer); });
    if (q.type === 'multi') return q.answer.slice();
    if (q.type === 'fill') { var o = {}; q.answers.forEach(function (a, k) { o[k] = a === 'Ո' ? 'ո' : a; }); return o; }
  }
  function wrongAnswer(q) {
    if (q.type === 'pick') return q.vals.findIndex(function (v) { return N(v) !== N(q.answer); });
    if (q.type === 'multi') return q.rows.map(function (r, j) { return j; }).filter(function (j) { return q.answer.indexOf(j) < 0; }).slice(0, 1);
    if (q.type === 'fill') { var o = {}; q.answers.forEach(function (a, k) { o[k] = q.opts.filter(function (x) { return N(x) !== N(a); })[0]; }); return o; }
  }
  function total(Q, how) {
    var st = { ans: {}, marks: {}, ovr: {} };
    Q.forEach(function (q, i) { st.ans[i] = how(q); });
    return Q.reduce(function (s, q, i) { return s + ACP.scoreOf(q, st, i).earned; }, 0);
  }
  var topics = Object.keys(B.TOPICS).concat(['all']);
  var seen = {};
  topics.forEach(function (tp) {
    [10, 20, 40, 'all'].forEach(function (n) {
      [1, 2, 3].forEach(function (seed) {
        var Q = B.build({ topic: tp, n: n, seed: seed * 7919 + 3 });
        var where = tp + '/' + n + '/' + seed;
        if (!Q.length) { errs.push(where + ': empty'); return; }
        var qids = {}; Q.forEach(function (q) { if (qids[q.id]) errs.push(where + ': repeated question ' + q.id); qids[q.id] = 1; seen[q.id] = 1; if (!q.srcLine) errs.push(q.id + ': no source line'); });
        var pts = Q.reduce(function (s, q) { return s + q.pts; }, 0);
        if (Math.abs(pts - 100) > 0.6) errs.push(where + ': points add up to ' + pts);
        var full = total(Q, rightAnswer), zero = total(Q, wrongAnswer);
        if (Math.round(full) !== Math.round(pts)) errs.push(where + ': right answers give ' + full);
        if (zero > 0.01) errs.push(where + ': wrong answers give ' + zero);
        if (typeof n === 'number' && Q.length !== Math.min(n, B.count(tp))) errs.push(where + ': length ' + Q.length);
        if (JSON.stringify(Q) !== JSON.stringify(B.build({ topic: tp, n: n, seed: seed * 7919 + 3 }))) errs.push(where + ': not repeatable');
        // retry mistakes = same questions again
        var again = B.build({ ids: Q.map(function (q) { return q.id; }), seed: 5 });
        if (again.map(function (q) { return q.id; }).sort().join() !== Q.map(function (q) { return q.id; }).sort().join()) errs.push(where + ': retry rebuilds different questions');
      });
    });
  });
  // two seeds should give different papers
  if (JSON.stringify(B.build({ topic: 'all', n: 20, seed: 1 })) === JSON.stringify(B.build({ topic: 'all', n: 20, seed: 2 }))) errs.push('shuffle: same paper for two seeds');
  // a mixed test of 20 holds several question types and topics
  var M = B.build({ topic: 'all', n: 20, seed: 42 }), types = {}, tps = {};
  M.forEach(function (q) { types[q.section] = 1; tps[q.topic] = 1; });
  if (Object.keys(types).length < 4) errs.push('mixed test: only types ' + Object.keys(types).join(','));
  if (Object.keys(tps).length < 8) errs.push('mixed test: only ' + Object.keys(tps).length + ' topics');
  // uppercase letter in a fill gap («Ո»սկան) counts as right
  var fq = B.question('B-8-f2', ACP.rng(1)); var st = { ans: { 0: {} }, marks: {}, ovr: {} };
  fq.answers.forEach(function (a, k) { st.ans[0][k] = a; });
  if (!ACP.scoreOf(fq, st, 0).ok) errs.push('fill: uppercase answer not accepted');

  log.push('items: ' + JSON.stringify(kinds) + ', rows parts: ' + Object.keys(B.PARTS).length + ', unverified: ' + check.length);
  log.push('per topic: ' + Object.keys(B.TOPICS).map(function (tp) { return tp + ' ' + B.count(tp); }).join(', '));
  if (this.LIST_CHECK) log.push(check.map(function (it) { return it.id + '\t' + it.type + '\t' + (it.word || it.prompt) ; }).join('\n'));
  return (errs.length ? 'FAIL\n' + errs.slice(0, 60).join('\n') : 'OK: Armenian bank, quizzes add up to 100, right = full marks, wrong = 0') + '\n' + log.join('\n');
})();
