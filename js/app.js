/* Router and pages: home, class picker, subject pages, Armenian topics and quizzes, settings.
   Hash routes keep every screen linkable and work on Vercel and from a double-clicked file. */
(function () {
  const t = (k, v) => ACP.t(k, v), L = v => ACP.L(v), esc = ACP.esc;
  const main = () => document.getElementById('main');
  let cleanup = null;

  /* ---------- shell: header controls, theme, language ---------- */
  function applyTheme() {
    const th = ACP.settings().theme;
    if (th === 'light' || th === 'dark') document.documentElement.dataset.theme = th; else delete document.documentElement.dataset.theme;
  }
  function chrome() {
    document.documentElement.lang = ACP.lang();
    const s = ACP.settings();
    const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
    set('brandSub', esc(t('appSub')));
    set('skipLink', esc(t('skip')));
    set('footText', esc(t('footer')));
    const lb = document.getElementById('langBtn'); lb.textContent = t('langSwitch'); lb.setAttribute('aria-label', t('langSwitchLabel')); lb.lang = ACP.lang() === 'hy' ? 'en' : 'hy';
    const th = s.theme; const tb = document.getElementById('themeBtn');
    tb.innerHTML = ACP.icon(th === 'dark' ? 'moon' : th === 'light' ? 'sun' : 'monitor');
    tb.setAttribute('aria-label', t('themeLabel') + ': ' + t(th === 'dark' ? 'themeDark' : th === 'light' ? 'themeLight' : 'themeSystem'));
    tb.title = tb.getAttribute('aria-label');
    const sb = document.getElementById('setBtn'); sb.innerHTML = ACP.icon('gear'); sb.setAttribute('aria-label', t('navSettings')); sb.title = t('navSettings');
  }

  /* ---------- small building blocks ---------- */
  const swatch = id => `<span class="swatch s-${id}" aria-hidden="true"></span>`;
  function crumbs(items) {
    return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map((it, i) => i < items.length - 1 ? `<li><a href="${it[1]}">${esc(it[0])}</a></li>` : `<li aria-current="page">${esc(it[0])}</li>`).join('')}</ol></nav>`;
  }
  function finalsLine() {
    const d = ACP.daysUntil(ACP.FINALS);
    if (d > 0) return t('finalsLeft', { n: d });
    if (d === 0) return t('finalsToday');
    if (d > -5) return t('finalsNow');
    return t('finalsOver');
  }
  const mySubjects = () => (ACP.settings().subjects || []).map(ACP.subject).filter(Boolean);
  function bestOf(id) { const b = ACP.progress(id).best; const vals = Object.entries(b); if (!vals.length) return null; const [v, s] = vals.sort((a, c) => c[1] - a[1])[0]; return { v, s }; }

  /* ---------- class picker (first visit and "Change classes") ---------- */
  function switches(selected) {
    return `<ul class="switches">` + ACP.SUBJECTS.map(s => {
      const on = selected.includes(s.id);
      return `<li><label class="switch-row${on ? ' is-on' : ''}" style="--subj: var(--c-${s.id})">
        ${swatch(s.id)}<span class="sw-text"><span class="sw-name">${esc(L(s.name))}</span><span class="sw-meta">${esc([ACP.catLabel(s.cat), s.ready ? '' : t('opensLater')].filter(Boolean).join(' · '))}</span></span>
        <input type="checkbox" role="switch" class="sw-input" data-subj="${s.id}"${on ? ' checked' : ''}><span class="sw" aria-hidden="true"><span class="sw-knob"></span></span>
      </label></li>`;
    }).join('') + '</ul>';
  }
  function bindSwitches(root, onChange) {
    root.addEventListener('change', e => {
      const inp = e.target.closest('.sw-input'); if (!inp) return;
      inp.closest('.switch-row').classList.toggle('is-on', inp.checked);
      onChange(Array.from(root.querySelectorAll('.sw-input:checked')).map(x => x.dataset.subj));
    });
  }
  function pagePicker() {
    const first = ACP.settings().subjects == null;
    let sel = ACP.settings().subjects || [];
    main().innerHTML = `<div class="page page-narrow">
      ${first ? '' : crumbs([[t('navHome'), '#/'], [t('pickTitle')]])}
      <header class="page-head"><h1 tabindex="-1">${esc(t('pickTitle'))}</h1><p class="lead">${esc(t('pickLead'))}</p></header>
      <div id="pick">${switches(sel)}</div>
      <div class="page-actions"><button type="button" class="btn btn-primary btn-large" id="pickDone"${sel.length ? '' : ' disabled'}>${esc(t('pickDone'))}${ACP.icon('right')}</button><p class="muted" id="pickHint"${sel.length ? ' hidden' : ''}>${esc(t('pickNone'))}</p></div>
    </div>`;
    const done = document.getElementById('pickDone'); const hint = document.getElementById('pickHint');
    bindSwitches(document.getElementById('pick'), list => { sel = list; done.disabled = !list.length; hint.hidden = !!list.length; });
    done.addEventListener('click', () => { ACP.saveSettings({ subjects: ACP.SUBJECTS.map(s => s.id).filter(id => sel.includes(id)), known: ACP.SUBJECTS.map(s => s.id) }); location.hash = '#/'; });
  }

  /* ---------- home ---------- */
  function pageHome() {
    const s = ACP.settings();
    const subs = mySubjects();
    const rows = subs.map(sub => {
      const b = sub.ready ? bestOf(sub.id) : null;
      const inner = sub.ready
        ? `<a class="reg-link" href="#/${sub.id}">${esc(L(sub.name))}</a>`
        : `<span class="reg-name">${esc(L(sub.name))}</span>`;
      return `<tr class="${sub.ready ? '' : 'is-later'}" style="--subj: var(--c-${sub.id})">
        <th scope="row">${swatch(sub.id)}${inner}</th>
        <td data-label="${esc(t('colCategory'))}">${sub.cat ? esc(ACP.catLabel(sub.cat)) : '<span class="muted">—</span>'}</td>
        <td data-label="${esc(t('colFormat'))}">${esc(ACP.formatLine(sub))}</td>
        <td data-label="${esc(t('colBest'))}" class="num">${sub.ready ? (b ? `<b>${b.s}</b><span class="muted"> · ${esc(sub.bestLabel ? sub.bestLabel(b.v) : t('variantN', { v: b.v }))}</span>` : '<span class="muted">—</span>') : `<span class="tag">${esc(t('opensLater'))}</span>`}</td>
        <td class="reg-go" aria-hidden="true">${sub.ready ? ACP.icon('right') : ''}</td>
      </tr>`;
    }).join('');
    const recent = subs.filter(x => x.ready).flatMap(sub => ACP.progress(sub.id).attempts.map(a => Object.assign({ subj: sub }, a)))
      .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
    const recentHTML = recent.length ? `<table class="table table-results"><thead><tr><th scope="col">${esc(t('colDate'))}</th><th scope="col">${esc(t('colSubject'))}</th><th scope="col">${esc(t('colVariant'))}</th><th scope="col" class="num">${esc(t('colScore'))}</th></tr></thead><tbody>` +
      recent.map(a => `<tr><td class="num">${ACP.fmtDate(a.date, true)}</td><td>${swatch(a.subj.id)}${esc(L(a.subj.short || a.subj.name))}</td><td>${esc(a.label)}</td><td class="num"><b>${a.score}</b>${a.pending ? '<span class="muted">*</span>' : ''}</td></tr>`).join('') + '</tbody></table>'
      : `<p class="empty">${esc(t('recentEmpty'))}</p>`;
    main().innerHTML = `<div class="page">
      <header class="page-head"><h1 tabindex="-1">${esc(t('homeTitle'))}</h1><p class="lead">${esc(finalsLine())}</p></header>
      <div class="field field-inline"><label for="cand">${esc(t('candidate'))}</label><input id="cand" type="text" autocomplete="name" value="${esc(s.name)}" placeholder="${esc(t('candidatePh'))}"></div>
      <section class="block" aria-labelledby="myH">
        <div class="block-head"><h2 id="myH">${esc(t('myClasses'))}</h2><a class="btn btn-quiet btn-small" href="#/classes">${esc(t('editClasses'))}</a></div>
        <table class="table register"><thead><tr><th scope="col">${esc(t('colSubject'))}</th><th scope="col">${esc(t('colCategory'))}</th><th scope="col">${esc(t('colFormat'))}</th><th scope="col" class="num">${esc(t('colBest'))}</th><th scope="col"><span class="sr-only">${esc(t('open'))}</span></th></tr></thead><tbody>${rows}</tbody></table>
      </section>
      <section class="block" aria-labelledby="recH"><div class="block-head"><h2 id="recH">${esc(t('recent'))}</h2></div>${recentHTML}</section>
    </div>`;
    const cand = document.getElementById('cand');
    cand.addEventListener('input', () => ACP.saveSettings({ name: cand.value.trim() }));
  }

  /* ---------- subject page with the variant grid ---------- */
  function modeSwitch(sub) {
    const modes = ACP.settings().modes || {}; const m = modes[sub.id] || sub.defaultMode;
    return `<fieldset class="seg" style="--n:2"><legend class="seg-legend">${esc(t('mode'))}</legend>
      <label class="seg-opt"><input type="radio" name="mode" value="exam"${m === 'exam' ? ' checked' : ''}><span><b>${esc(t('modeExam'))}</b><small>${esc(t('modeExamHint'))}</small></span></label>
      <label class="seg-opt"><input type="radio" name="mode" value="practice"${m === 'practice' ? ' checked' : ''}><span><b>${esc(t('modePractice'))}</b><small>${esc(t('modePracticeHint'))}</small></span></label>
      <span class="seg-ind" aria-hidden="true"></span></fieldset>`;
  }
  function bindMode(sub) {
    document.querySelectorAll('input[name="mode"]').forEach(r => r.addEventListener('change', () => {
      const modes = Object.assign({}, ACP.settings().modes || {}); modes[sub.id] = r.value; ACP.saveSettings({ modes });
    }));
  }
  function variantGrid(sub) {
    const best = ACP.progress(sub.id).best;
    return `<ol class="vgrid">` + Array.from({ length: sub.variants }, (_, k) => {
      const v = k + 1; const st = ACP.examState(sub.id, v); const going = st && !st.done && Object.keys(st.ans || {}).length;
      const b = best[v];
      return `<li><a class="vcell${b != null ? ' is-done' : ''}${going ? ' is-going' : ''}" href="#/${sub.id}/${v}" aria-label="${esc(t('variantN', { v }))}${b != null ? ', ' + esc(t('bestShort')) + ' ' + b : ''}${going ? ', ' + esc(t('inProgress')) : ''}">
        <span class="vnum">${v}</span><span class="vsub">${b != null ? b : ''}</span></a></li>`;
    }).join('') + '</ol>';
  }
  function structureTable(sub) {
    const secs = sub.sections || []; let n = 0;
    const rows = secs.map(s => { const from = n + 1; n += s.n; const pts = s.total != null ? s.total : (typeof s.each === 'string' && s.each.includes(',') ? s.each.split(',').reduce((a, x) => a + +x, 0) : s.n * +s.each);
      return `<tr><td class="num">${from === n ? from : from + '–' + n}</td><th scope="row">${esc(L(s.label))}</th><td class="num">${esc(String(s.each))}</td><td class="num">${Math.round(pts)}</td></tr>`; }).join('');
    return `<table class="table table-structure"><caption>${esc(t('structure'))}</caption><thead><tr><th scope="col" class="num">${esc(t('colQuestions'))}</th><th scope="col">${esc(t('colType'))}</th><th scope="col" class="num">${esc(t('colPoints'))}</th><th scope="col" class="num">${esc(t('total'))}</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td></td><th scope="row">${esc(t('total'))}</th><td></td><td class="num">100</td></tr></tfoot></table>`;
  }
  function pageSubject(sub) {
    if (sub.kind === 'hy') return pageArmenian(sub);
    const topics = sub.topics ? Object.values(sub.topics) : [];
    main().innerHTML = `<div class="page subj" style="--subj: var(--c-${sub.id})">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name)]])}
      <header class="page-head"><h1 tabindex="-1">${swatch(sub.id)}${esc(L(sub.name))}</h1><p class="lead">${esc(ACP.formatLine(sub))}</p></header>
      <div class="subj-top">${structureTable(sub)}<div class="subj-side">${modeSwitch(sub)}</div></div>
      <section class="block" aria-labelledby="vH"><div class="block-head"><h2 id="vH">${esc(t('chooseVariant'))}</h2></div>${variantGrid(sub)}</section>
      ${topics.length ? `<section class="block" aria-labelledby="tH"><div class="block-head"><h2 id="tH">${esc(t('topics'))}</h2></div><ol class="topics">${topics.map(x => `<li>${esc(L(x))}</li>`).join('')}</ol></section>` : ''}
    </div>`;
    bindMode(sub);
  }
  function pageExam(sub, v) {
    const settings = ACP.settings(); const mode = (settings.modes || {})[sub.id] || sub.defaultMode;
    const st = ACP.examState(sub.id, v);
    cleanup = ACP.renderExam(main(), {
      subj: sub, key: v, variant: v, label: t('variantN', { v }), questions: sub.build(v), minutes: sub.minutes,
      mode: st ? st.mode : mode,
      nextHash: `#/${sub.id}/${v % sub.variants + 1}`
    });
  }

  /* ---------- Armenian: topics with rule cards, topic quizzes, mixed test, retry mistakes ---------- */
  const hyBank = () => ACP.banks.armenian;
  const runKey = key => 'hy-run-' + key;
  const newSeed = () => (Date.now() % 1e9) + Math.floor(Math.random() * 1000);
  /* Start a fresh attempt: new shuffle, old answers for this key cleared. */
  function startRun(key, run) {
    ACP.store.set(runKey(key), Object.assign({ seed: newSeed() }, run));
    ACP.store.del('exam-armenian-' + key);
  }
  function going(key) { const st = ACP.examState('armenian', key); return !!(st && !st.done && ACP.store.get(runKey(key), null)); }
  const hyBest = key => ACP.progress('armenian').best[key];

  function pageArmenian(sub) {
    const bank = hyBank(); const set = Object.assign({ n: 20, timer: false, mode: 'exam' }, ACP.store.get('hy-setup', {}));
    const topics = Object.keys(bank.TOPICS);
    const rows = topics.map(id => {
      const tp = bank.TOPICS[id]; const best = hyBest(id); const hasRule = !!bank.RULES[id];
      return `<tr style="--subj: var(--c-armenian)"><th scope="row"><a class="reg-link" href="#/armenian/t/${id}" lang="hy">${esc(L(tp.name))}</a></th>
        <td data-label="${esc(t('colQuestions'))}" class="num">${bank.count(id)}</td>
        <td data-label="${esc(t('hyRule'))}">${hasRule ? esc(bank.RULES[id].src.page ? t('hyPage', { p: bank.RULES[id].src.page }) : t('hyHasRule')) : '<span class="muted">—</span>'}</td>
        <td data-label="${esc(t('colBest'))}" class="num">${best != null ? `<b>${best}</b>` : '<span class="muted">—</span>'}${going('t-' + id) ? ` <span class="tag">${esc(t('inProgress'))}</span>` : ''}</td>
        <td class="reg-go" aria-hidden="true">${ACP.icon('right')}</td></tr>`;
    }).join('');
    const best = hyBest('mix');
    main().innerHTML = `<div class="page subj" style="--subj: var(--c-armenian)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name)]])}
      <header class="page-head"><h1 tabindex="-1">${swatch('armenian')}${esc(L(sub.name))}</h1><p class="lead">${esc(t('hyLead', { n: bank.count('all'), t: topics.length }))}</p></header>
      <section class="block hy-mix" aria-labelledby="mixH">
        <div class="block-head"><h2 id="mixH">${esc(t('hyMixed'))}</h2>${best != null ? `<p class="block-note">${esc(t('colBest'))}: <b>${best}</b></p>` : ''}</div>
        <p class="hy-mix-lead">${esc(t('hyMixedLead'))}</p>
        <div class="hy-setup">
          <div class="hy-set"><span class="hy-set-label" id="nLbl">${esc(t('hyCount'))}</span>${segRow('hyN', [[10, '10'], [20, '20'], [30, '30'], [40, '40']], set.n, 'nLbl')}</div>
          <div class="hy-set"><span class="hy-set-label" id="tLbl">${esc(t('hyTimer'))}</span>${segRow('hyT', [['off', t('hyNoTimer')], ['on', t('hyMinutes', { m: set.n })]], set.timer ? 'on' : 'off', 'tLbl')}</div>
          <div class="hy-set"><span class="hy-set-label" id="mLbl">${esc(t('mode'))}</span>${segRow('hyM', [['exam', t('modeExam')], ['practice', t('modePractice')]], set.mode, 'mLbl')}</div>
        </div>
        <div class="page-actions"><button type="button" class="btn btn-primary btn-large" id="hyStart">${esc(t('hyStart'))}${ACP.icon('right')}</button>
          ${going('mix') ? `<a class="btn" href="#/armenian/mix">${esc(t('hyContinue'))}</a>` : ''}</div>
      </section>
      <section class="block" aria-labelledby="tpH"><div class="block-head"><h2 id="tpH">${esc(t('hyTopics'))}</h2></div>
        <table class="table register hy-topics"><thead><tr><th scope="col">${esc(t('hyTopic'))}</th><th scope="col" class="num">${esc(t('colQuestions'))}</th><th scope="col">${esc(t('hyRule'))}</th><th scope="col" class="num">${esc(t('colBest'))}</th><th scope="col"><span class="sr-only">${esc(t('open'))}</span></th></tr></thead><tbody>${rows}</tbody></table>
      </section>
      <p class="hy-note">${esc(t('hyUnverifiedNote'))}</p>
    </div>`;
    const save = () => {
      const n = +main().querySelector('input[name="hyN"]:checked').value;
      const s2 = { n, timer: main().querySelector('input[name="hyT"]:checked').value === 'on', mode: main().querySelector('input[name="hyM"]:checked').value };
      ACP.store.set('hy-setup', s2);
      const lbl = main().querySelector('input[name="hyT"][value="on"] + span b'); if (lbl) lbl.textContent = t('hyMinutes', { m: n });
      return s2;
    };
    main().querySelectorAll('.hy-setup input').forEach(r => r.addEventListener('change', save));
    document.getElementById('hyStart').addEventListener('click', () => {
      const s2 = save();
      startRun('mix', { topic: 'all', n: s2.n, minutes: s2.timer ? s2.n : null, mode: s2.mode });
      location.hash = '#/armenian/mix';
    });
  }
  /* Segmented control with a visible label (reuses the sliding indicator). */
  function segRow(name, opts, cur, labelledBy) {
    return `<fieldset class="seg" style="--n:${opts.length}" aria-labelledby="${labelledBy}">${opts.map(([v, label]) => `<label class="seg-opt"><input type="radio" name="${name}" value="${v}"${String(cur) === String(v) ? ' checked' : ''}><span><b>${esc(label)}</b></span></label>`).join('')}<span class="seg-ind" aria-hidden="true"></span></fieldset>`;
  }

  function ruleCard(bank, id) {
    const R = bank.RULES[id]; const hint = bank.HINTS[id];
    const groups = bank.wordsByAnswer(id);
    const words = Object.keys(groups).length ? `<details class="hy-words"${R ? '' : ' open'}><summary>${esc(t('hyWords'))}</summary>
      <dl>${Object.keys(groups).map(k => `<div><dt lang="hy">${k === '—' ? esc(t('hyNone')) : esc(k)}</dt><dd lang="hy">${groups[k].map(it => `<span class="hy-w">${ACP.hyMark(it.mark)}</span>`).join(', ')}</dd></div>`).join('')}</dl></details>` : '';
    if (R) {
      const src = R.src; const ph = [].concat(src.photo || []);
      const srcTxt = [L(bank.BOOKS[src.book]), src.page ? (ACP.lang() === 'hy' ? 'էջ ' : 'p. ') + src.page : '', ph.length ? (ACP.lang() === 'hy' ? 'լուսանկար ' : 'photo ') + ph.join(', ') : ''].filter(Boolean).join(' · ');
      return `<article class="rule-card" aria-labelledby="ruleH">
        <h2 id="ruleH">${esc(R.title || t('hyRule'))}</h2>
        <div class="rule-text" lang="hy">${R.text.split('\n').map(p => `<p>${esc(p)}</p>`).join('')}</div>
        ${ACP.lang() === 'en' && R.en ? `<p class="rule-en">${esc(R.en)}</p>` : ''}
        ${R.note ? `<p class="rule-note">${esc(L(R.note))}</p>` : ''}
        <p class="rule-src">${esc(t('hyRuleSrc', { s: srcTxt }))}</p>
      </article>${words}`;
    }
    return `<article class="rule-card is-missing" aria-labelledby="ruleH">
      <h2 id="ruleH">${esc(t('hyRule'))}</h2>
      <p class="rule-note">${esc(hint ? t('hyNoRule') : t('hyNoRuleWords'))}</p>
      ${hint ? `<h3 class="rule-sub">${esc(t('hyHintTitle'))}</h3><p class="rule-hint">${esc(L(hint))}</p>` : ''}
    </article>${words}`;
  }
  function pageHyTopic(sub, id) {
    const bank = hyBank(); const tp = bank.TOPICS[id]; if (!tp) return pageNotFound();
    const set = Object.assign({ n: 20, mode: 'practice' }, ACP.store.get('hy-topic-setup', {}));
    const total = bank.count(id); const best = hyBest(id);
    const sizes = [[10, '10'], [20, '20'], ['all', t('hyAll') + ' · ' + total]].filter(o => o[0] === 'all' || o[0] < total);
    main().innerHTML = `<div class="page subj hy-topic" style="--subj: var(--c-armenian)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name), '#/armenian'], [L(tp.name)]])}
      <header class="page-head"><h1 tabindex="-1" lang="hy">${swatch('armenian')}${esc(L(tp.name))}</h1><p class="lead">${esc(t('hyItems', { n: total }))}${best != null ? ' · ' + esc(t('colBest')) + ': ' + best : ''}</p></header>
      <div class="hy-topic-grid">
        <div class="hy-rule-col">${ruleCard(bank, id)}</div>
        <aside class="hy-quiz-col" aria-labelledby="qzH">
          <h2 id="qzH">${esc(t('hyQuiz'))}</h2>
          <p class="muted">${esc(t('hyQuizLead'))}</p>
          <div class="hy-set"><span class="hy-set-label" id="qnLbl">${esc(t('hyCount'))}</span>${segRow('qN', sizes, sizes.some(o => String(o[0]) === String(set.n)) ? set.n : sizes[sizes.length - 1][0], 'qnLbl')}</div>
          <div class="hy-set"><span class="hy-set-label" id="qmLbl">${esc(t('mode'))}</span>${segRow('qM', [['practice', t('modePractice')], ['exam', t('modeExam')]], set.mode, 'qmLbl')}</div>
          <div class="page-actions"><button type="button" class="btn btn-primary btn-large" id="qStart">${esc(t('hyStart'))}${ACP.icon('right')}</button>
          ${going('t-' + id) ? `<a class="btn" href="#/armenian/t/${id}/quiz">${esc(t('hyContinue'))}</a>` : ''}</div>
          <p class="hy-keys muted">${esc(t('hyKeys'))}</p>
        </aside>
      </div>
    </div>`;
    const read = () => { const v = main().querySelector('input[name="qN"]:checked').value; const s2 = { n: v === 'all' ? 'all' : +v, mode: main().querySelector('input[name="qM"]:checked').value }; ACP.store.set('hy-topic-setup', s2); return s2; };
    main().querySelectorAll('.hy-quiz-col input').forEach(r => r.addEventListener('change', read));
    document.getElementById('qStart').addEventListener('click', () => { const s2 = read(); startRun('t-' + id, { topic: id, n: s2.n, mode: s2.mode }); location.hash = `#/armenian/t/${id}/quiz`; });
  }
  function pageHyQuiz(sub, key) {
    const bank = hyBank();
    let run = ACP.store.get(runKey(key), null);
    const topic = key.startsWith('t-') ? key.slice(2) : null;
    if (topic && !bank.TOPICS[topic]) return pageNotFound();
    if (!run) {
      if (key === 'retry') { location.replace('#/armenian'); return; }
      startRun(key, topic ? { topic, n: 20, mode: 'practice' } : { topic: 'all', n: 20, minutes: null, mode: 'exam' });
      run = ACP.store.get(runKey(key), null);
    }
    const Q = bank.build(run);
    if (!Q.length) { location.replace('#/armenian'); return; }
    const back = topic ? `#/armenian/t/${topic}` : '#/armenian';
    const label = key === 'retry' ? t('hyRetry') : topic ? t('hyTopicQuiz', { t: L(bank.TOPICS[topic].name) }) : t('hyMixedN', { n: Q.length });
    const st = ACP.examState('armenian', key);
    cleanup = ACP.renderExam(main(), {
      subj: sub, key, label, questions: Q, minutes: run.minutes || null, mode: st ? st.mode : run.mode,
      instant: true, countScore: true, mistakes: true, kindLabel: t('hyKind'),
      bestKey: key === 'mix' ? 'mix' : topic,
      backHash: back, backLabel: topic ? t('hyBackTopic') : t('hyBackHome'), retakeLabel: t('hyAnotherSet'),
      // Leave the finished paper first: its last save must not land on top of the new attempt.
      onRetake: () => { leave(); startRun(key, Object.assign({}, run, { seed: newSeed() })); route(); },
      onRetryMistakes: ids => { leave(); startRun('retry', { ids, mode: 'practice' }); if (location.hash === '#/armenian/retry') route(); else location.hash = '#/armenian/retry'; }
    });
  }

  /* ---------- settings ---------- */
  function seg(name, opts, cur) {
    return `<fieldset class="seg" style="--n:${opts.length}"><legend class="sr-only">${esc(name)}</legend>${opts.map(([v, label]) => `<label class="seg-opt"><input type="radio" name="${name}" value="${v}"${cur === v ? ' checked' : ''}><span><b>${esc(label)}</b></span></label>`).join('')}<span class="seg-ind" aria-hidden="true"></span></fieldset>`;
  }
  function pageSettings() {
    const s = ACP.settings();
    main().innerHTML = `<div class="page page-narrow">
      ${crumbs([[t('navHome'), '#/'], [t('settings')]])}
      <header class="page-head"><h1 tabindex="-1">${esc(t('settings'))}</h1></header>
      <section class="block set-row"><h2>${esc(t('sLanguage'))}</h2>${seg('lang', [['hy', 'Հայերեն'], ['en', 'English']], s.lang)}</section>
      <section class="block set-row"><h2>${esc(t('sTheme'))}</h2>${seg('theme', [['system', t('themeSystem')], ['light', t('themeLight')], ['dark', t('themeDark')]], s.theme)}</section>
      <section class="block set-row"><h2><label for="sName">${esc(t('sName'))}</label></h2><input id="sName" type="text" autocomplete="name" value="${esc(s.name)}" placeholder="${esc(t('candidatePh'))}"></section>
      <section class="block"><h2>${esc(t('sClasses'))}</h2><div id="setPick">${switches(s.subjects || [])}</div></section>
      <section class="block"><h2>${esc(t('sData'))}</h2><p class="muted">${esc(t('sDataLead'))}</p>
        <div class="btn-row"><button type="button" class="btn" id="expBtn">${ACP.icon('download')}${esc(t('export'))}</button>
        <label class="btn" for="impFile">${ACP.icon('upload')}${esc(t('import'))}</label><input type="file" id="impFile" accept="application/json,.json" class="sr-only">
        <button type="button" class="btn btn-danger" id="resetBtn">${esc(t('reset'))}</button></div></section>
    </div>`;
    const root = main();
    root.querySelectorAll('input[name="lang"]').forEach(r => r.addEventListener('change', () => { ACP.saveSettings({ lang: r.value }); chrome(); route({ keep: true }); }));
    root.querySelectorAll('input[name="theme"]').forEach(r => r.addEventListener('change', () => { ACP.saveSettings({ theme: r.value }); applyTheme(); chrome(); }));
    const nm = document.getElementById('sName'); nm.addEventListener('input', () => ACP.saveSettings({ name: nm.value.trim() }));
    bindSwitches(document.getElementById('setPick'), list => { ACP.saveSettings({ subjects: ACP.SUBJECTS.map(x => x.id).filter(id => list.includes(id)), known: ACP.SUBJECTS.map(x => x.id) }); ACP.toast(t('saved')); });
    document.getElementById('expBtn').addEventListener('click', () => {
      const data = {}; ACP.store.keys().forEach(k => { data[k] = ACP.store.get(k); });
      const blob = new Blob([JSON.stringify({ app: 'act-practise', version: 1, exported: new Date().toISOString(), data }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `act-practise-${ACP.today()}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    document.getElementById('impFile').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return; const rd = new FileReader();
      rd.onload = () => { try { const j = JSON.parse(rd.result); if (j.app !== 'act-practise' || !j.data) throw 0; Object.entries(j.data).forEach(([k, v]) => ACP.store.set(k, v)); addNewSubjects(); applyTheme(); chrome(); ACP.toast(t('imported'), 'good'); route(); } catch (err) { ACP.toast(t('importBad'), 'bad'); } };
      rd.readAsText(f);
    });
    document.getElementById('resetBtn').addEventListener('click', () => {
      if (!confirm(t('resetConfirm'))) return;
      ACP.store.keys().filter(k => k !== 'settings' && k !== 'migrated').forEach(k => ACP.store.del(k)); ACP.toast(t('resetDone')); route();
    });
  }

  function pageNotFound() {
    main().innerHTML = `<div class="page page-narrow"><header class="page-head"><h1 tabindex="-1">${esc(t('notFound'))}</h1></header><p><a class="btn" href="#/">${esc(t('toHome'))}</a></p></div>`;
  }

  /* ---------- router ---------- */
  /* Close the open paper: stops its timer and saves it. */
  function leave() {
    if (cleanup) { cleanup(); cleanup = null; }
    if (ACP.renderExam.cleanup) { ACP.renderExam.cleanup(); ACP.renderExam.cleanup = null; }
  }
  /* opt.keep: same screen drawn again (language switch), so stay at the same place. */
  function route(opt) {
    const keep = !!(opt && opt.keep === true); const y = window.scrollY;
    leave();
    const parts = (location.hash.replace(/^#\/?/, '').split('?')[0]).split('/').filter(Boolean);
    const s = ACP.settings();
    document.body.dataset.page = parts[0] || 'home';
    if (!parts.length) { if (s.subjects == null) { location.replace('#/classes'); return; } pageHome(); }
    else if (parts[0] === 'classes') pagePicker();
    else if (parts[0] === 'settings') pageSettings();
    else {
      const sub = ACP.subject(parts[0]);
      if (!sub || !sub.ready) pageNotFound();
      else if (sub.kind === 'hy' && parts[1] === 't' && parts[2] && parts[3] === 'quiz' && !parts[4]) pageHyQuiz(sub, 't-' + parts[2]);
      else if (sub.kind === 'hy' && parts[1] === 't' && parts[2] && !parts[3]) pageHyTopic(sub, parts[2]);
      else if (sub.kind === 'hy' && (parts[1] === 'mix' || parts[1] === 'retry') && !parts[2]) pageHyQuiz(sub, parts[1]);
      else if (sub.kind === 'hy' && parts[1]) pageNotFound();
      else if (parts[1]) { const v = parseInt(parts[1], 10); if (v >= 1 && v <= sub.variants) pageExam(sub, v); else pageNotFound(); }
      else pageSubject(sub);
    }
    const title = (main().querySelector('h1') || {}).textContent;
    document.title = (title && parts.length ? title.trim() + ' · ' : '') + 'ACT Practise';
    if (keep) { window.scrollTo(0, y); return; }
    // Every new screen starts at the top (an exam opened from the bottom of a results sheet too).
    window.scrollTo(0, 0);
    const h = main().querySelector('h1[tabindex]'); if (h) h.focus({ preventScroll: true });
    enter();
  }
  /* A short fade-in for each new screen (switched off by "reduce motion"). */
  function enter() {
    const m = main(); m.classList.remove('is-enter'); void m.offsetWidth; m.classList.add('is-enter');
    clearTimeout(enter.t); enter.t = setTimeout(() => m.classList.remove('is-enter'), 600);
  }
  /* Rows of a register open their subject or topic. A click on the row goes to its link
     (no stretched-link overlay: Safari lets that overlay cover the whole page). */
  function onRowClick(e) {
    if (e.defaultPrevented || e.button !== 0) return;
    const tr = e.target.closest('.register tbody tr'); if (!tr) return;
    if (e.target.closest('a, button, input, select, textarea, label, summary')) return;
    const a = tr.querySelector('.reg-link'); if (!a) return;
    if (String(window.getSelection ? window.getSelection() : '').length) return; // selecting text, not clicking
    if (e.metaKey || e.ctrlKey || e.shiftKey) { window.open(a.href, '_blank', 'noopener'); return; }
    a.click();
  }

  /* A subject added to the site after someone picked their classes is switched on for them once
     (they can switch it off). `known` remembers which subjects existed when they last chose. */
  function addNewSubjects() {
    const s = ACP.settings(); if (s.subjects == null) return;
    const all = ACP.SUBJECTS.map(x => x.id);
    const known = s.known || all.filter(id => !ACP.subject(id).isNew);
    const fresh = all.filter(id => !known.includes(id) && !s.subjects.includes(id));
    if (fresh.length || !s.known) ACP.saveSettings({ subjects: all.filter(id => s.subjects.includes(id) || fresh.includes(id)), known: all });
  }

  /* ---------- boot ---------- */
  function boot() {
    addNewSubjects();
    applyTheme(); chrome();
    document.getElementById('langBtn').addEventListener('click', () => { ACP.saveSettings({ lang: ACP.lang() === 'hy' ? 'en' : 'hy' }); chrome(); route({ keep: true }); });
    main().addEventListener('click', onRowClick);
    document.getElementById('themeBtn').addEventListener('click', () => { const order = ['system', 'light', 'dark']; const cur = ACP.settings().theme; ACP.saveSettings({ theme: order[(order.indexOf(cur) + 1) % 3] }); applyTheme(); chrome(); });
    window.addEventListener('hashchange', route);
    route();
  }
  ACP.route = route;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
