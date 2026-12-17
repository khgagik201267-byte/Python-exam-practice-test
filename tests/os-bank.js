/* Checks the OS bank: every variant is 10 questions worth 100 points, texts exist in both
   languages, and every terminal task fails at the start but passes with its model solution.
   Run: sh tests/run.sh tests/os-bank.js js/engine.js data/os.js */
(function () {
  var B = ACP.banks.os, errs = [], log = [];
  function both(v, where) {
    if (v == null) return errs.push(where + ': missing text');
    if (typeof v === 'string') { if (!v.trim()) errs.push(where + ': empty'); return; }
    if (!v.hy || !v.en) errs.push(where + ': needs hy and en');
  }
  // banks
  var ids = {};
  [B.MC, B.SHORT, B.PROB, B.TERM].forEach(function (list) { list.forEach(function (x) { if (ids[x.id]) errs.push('duplicate id ' + x.id); ids[x.id] = 1; if (!B.topics[x.topic]) errs.push(x.id + ': unknown topic ' + x.topic); both(x.q, x.id + '.q'); }); });
  B.MC.forEach(function (x) {
    if (x.o.length !== 4) errs.push(x.id + ': needs 4 options');
    x.o.forEach(function (o, i) { both(o, x.id + '.o' + i); });
    var en = x.o.map(function (o) { return typeof o === 'string' ? o : o.en; });
    if (new Set(en).size !== 4) errs.push(x.id + ': repeated option');
    both(x.why, x.id + '.why');
  });
  B.SHORT.forEach(function (x) {
    if (!x.accept.length) errs.push(x.id + ': no accepted answer');
    x.accept.forEach(function (a) { if (!ACP.matches(String(a), x.accept, x.tol)) errs.push(x.id + ': its own answer ' + a + ' does not match'); });
    both(x.why, x.id + '.why');
  });
  // normalisation examples a student might type
  [['  CHMOD U+X script.sh ', 'sa9'], ['$ sudo usermod -aG developers alice', 'sa10'], ['0750', 'sa1'], ['2,29', 'sa21'], ['2.286', 'sa21'], ['120 ns', 'sa22']].forEach(function (p) {
    var x = B.SHORT.filter(function (s) { return s.id === p[1]; })[0];
    if (!ACP.matches(p[0], x.accept, x.tol)) errs.push(p[1] + ': should accept "' + p[0] + '"');
  });
  if (ACP.matches('chmod +x script.sh', B.SHORT.filter(function (s) { return s.id === 'sa9'; })[0].accept)) errs.push('sa9 accepts a wrong answer');
  B.PROB.forEach(function (x) { x.parts.forEach(function (p, i) { both(p.label, x.id + '.part' + i); if (typeof p.accept[0] !== 'number') errs.push(x.id + ': part ' + i + ' answer must be a number'); }); });
  // terminal tasks
  B.TERM.forEach(function (x) {
    x.steps.forEach(function (s, i) { both(s, x.id + '.step' + i); });
    var start = ACP.Shell(x.setup);
    var before = x.checks.map(function (c) { return start.check(c); });
    if (before.every(Boolean)) errs.push(x.id + ': already solved at the start');
    var sh = ACP.Shell(x.setup), failed = [];
    x.solution.split('\n').forEach(function (line) {
      var cmd = line.replace(/\s+#.*$/, '');
      var r = sh.exec(cmd);
      if (!r.ok && !/Permission denied/.test(line)) failed.push(cmd + ' -> ' + r.out);
    });
    var after = x.checks.map(function (c) { return sh.check(c); });
    if (failed.length) errs.push(x.id + ': solution lines failed: ' + failed.join(' | '));
    after.forEach(function (ok, i) { if (!ok) errs.push(x.id + ': check ' + i + ' ' + JSON.stringify(x.checks[i]) + ' fails after the solution'); });
    // the engine replays the same lines the student typed
    var res = ACP.termChecks({ task: x }, x.solution.split('\n').map(function (l) { return l.replace(/\s+#.*$/, ''); }));
    if (!res.every(Boolean)) errs.push(x.id + ': engine replay does not pass');
  });
  // variants
  var usedMC = {}, termUse = {}, probUse = {};
  for (var v = 1; v <= 40; v++) {
    var Q = B.variant(v);
    var pts = Q.reduce(function (a, q) { return a + q.pts; }, 0);
    if (Q.length !== 10) errs.push('variant ' + v + ': ' + Q.length + ' questions');
    if (pts !== 100) errs.push('variant ' + v + ': ' + pts + ' points');
    var qids = Q.map(function (q) { return q.id; });
    if (new Set(qids).size !== 10) errs.push('variant ' + v + ': repeated question');
    Q.forEach(function (q) {
      if (q.type === 'mc') { usedMC[q.id] = 1; if (!(q.a >= 0 && q.a < 4)) errs.push('variant ' + v + ' ' + q.id + ': bad answer index');
        var orig = B.MC.filter(function (x) { return x.id === q.id; })[0]; if (q.o[q.a] !== orig.o[0]) errs.push('variant ' + v + ' ' + q.id + ': answer moved wrongly'); }
      if (q.type === 'term') termUse[q.id] = (termUse[q.id] || 0) + 1;
      if (q.type === 'problem') probUse[q.id] = (probUse[q.id] || 0) + 1;
    });
    if (JSON.stringify(Q) !== JSON.stringify(B.variant(v))) errs.push('variant ' + v + ': not repeatable');
  }
  log.push('MC ' + B.MC.length + ' (used ' + Object.keys(usedMC).length + '), short ' + B.SHORT.length + ', problems ' + B.PROB.length + ' (used ' + Object.keys(probUse).length + '), terminal ' + B.TERM.length + ' (used ' + Object.keys(termUse).length + ')');
  return (errs.length ? 'FAIL\n' + errs.join('\n') : 'OK: OS bank, 40 variants × 100 points, all terminal tasks solvable') + '\n' + log.join('\n');
})();
