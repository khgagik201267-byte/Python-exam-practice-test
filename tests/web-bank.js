/* Web bank: structure of 40 papers, ids, answers, short-answer judging. Run: sh tests/web.sh */
(function () {
  const B = ACP.banks.web; const fail = []; const ok = (c, m) => { if (!c) fail.push(m); };
  const S = {}; B.ALL.forEach(q => { S[q.section] = (S[q.section] || 0) + 1; ok(B.TOPICS[q.topic], 'topic ' + q.id); ok(q.q && q.q.hy && q.q.en, 'text ' + q.id);
    if (q.type === 'mc') { ok(q.o.length === 4 && q.a === 0, 'mc options ' + q.id); ok(new Set(q.o.map(o => o.en)).size === 4 && new Set(q.o.map(o => o.hy)).size === 4, 'mc duplicate option ' + q.id); q.o.forEach(o => ok(o.hy && o.en, 'option lang ' + q.id)); }
    if (q.type === 'short') { ok(q.judge(q.accept[0]), 'short own answer ' + q.id); ok(!q.judge('xyz'), 'short accepts junk ' + q.id); ok(!q.judge(''), 'short accepts empty ' + q.id); }
    if (q.type === 'code') ok(q.ans && q.lang === 'html', 'build ' + q.id); });
  ['mch', 'mcc', 'short', 'read', 'build'].forEach(s => ok(S[s] >= B.SECTIONS.find(x => x.id === s).n * 2, 'too few in ' + s + ': ' + S[s]));
  Object.keys(B.TOPICS).forEach(k => { ok(B.inTopic(k).length >= 5, 'topic too small ' + k); ok(B.GUIDE[k] && B.GUIDE[k].eli5 && B.GUIDE[k].formal && B.GUIDE[k].traps, 'guide ' + k); });
  const by = id => B.byId[id];
  // judging with the forms people type
  ok(by('w-h1').judge('<h1>') && by('w-h1').judge(' H1 ') && by('w-h1').judge('</h1>') && !by('w-h1').judge('h2'), 'h1 forms');
  ok(by('w-bb').judge('box-sizing:border-box') && by('w-bb').judge('box-sizing : border-box ;') && !by('w-bb').judge('border-box'), 'box-sizing forms');
  ok(by('w-child').judge('>') && !by('w-child').judge('+') && by('w-next').judge(' + ') && by('w-all').judge('~'), 'symbols');
  ok(by('w-scale').judge('scale( 2 )') && !by('w-scale').judge('scale(1.5)'), 'scale');
  ok(by('w-hover').judge(':HOVER') && !by('w-hover').judge('hover'), 'hover');
  ok(by('w-keyframes').judge('@keyframes') && !by('w-keyframes').judge('@keyframe'), 'keyframes');
  // computed read answers
  ok(200 + 2 * 20 + 2 * 5 === 250 && by('r-content').o[0].en === '250px', 'content-box width');
  ok(by('r-em').o[0].en === '40px' && by('r-rem').o[0].en === '32px', 'em/rem');
  // 40 papers + seeded
  for (let v = 1; v <= 60; v++) { const p = B.paper(v); ok(p.length === 21, 'len ' + v); const tot = p.reduce((a, q) => a + q.pts, 0); ok(Math.abs(tot - 100) < 1e-9, 'total ' + v + ' ' + tot);
    ok(new Set(p.map(q => q.id)).size === 21, 'repeat in paper ' + v);
    B.SECTIONS.forEach(s => ok(p.filter(q => q.section === s.id).length === s.n, 'section ' + s.id + ' in ' + v));
    p.filter(q => q.type === 'mc').forEach(q => { const orig = B.byId[q.id]; ok(L(q.o[q.a]) === L(orig.o[0]), 'shuffle lost answer ' + q.id); });
    ok(JSON.stringify(B.paper(v).map(q => q.id)) === JSON.stringify(p.map(q => q.id)), 'not deterministic ' + v); }
  function L(o) { return o.en; }
  ok(B.cards().length >= 80, 'cards ' + B.cards().length);
  if (fail.length) throw new Error('FAIL\n' + fail.slice(0, 30).join('\n'));
  return 'OK: Web bank, ' + B.ALL.length + ' questions (' + Object.keys(S).map(k => k + ' ' + S[k]).join(', ') + '), 60 papers × 21 questions × 100 points, ' + B.cards().length + ' flashcards';
})();
