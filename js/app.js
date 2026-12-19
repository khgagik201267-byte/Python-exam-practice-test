/* Router and pages: home, class picker, subject pages, Armenian topics and quizzes, settings.
   Hash routes keep every screen linkable and work on Vercel and from a double-clicked file. */
(function () {
  const t = (k, v) => ACP.t(k, v), L = v => ACP.L(v), esc = ACP.esc;
  const main = () => document.getElementById('main');
  let cleanup = null;
  let installEvt = null;   // the browser's install prompt, kept for the Settings button

  /* ---------- shell: header controls, theme, language ---------- */
  function applyTheme() {
    const th = ACP.settings().theme;
    if (th === 'light' || th === 'dark') document.documentElement.dataset.theme = th; else delete document.documentElement.dataset.theme;
    const tx = ACP.settings().text;   // text size: m (default), l, xl
    if (tx === 'l' || tx === 'xl') document.documentElement.dataset.text = tx; else delete document.documentElement.dataset.text;
  }
  function chrome() {
    document.documentElement.lang = ACP.lang();
    const s = ACP.settings();
    const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
    set('brandSub', esc(t('appSub')));
    set('skipLink', esc(t('skip')));
    const mt = document.getElementById('mastTools'); if (mt) mt.setAttribute('aria-label', t('siteLabel'));
    set('footText', esc(t(ACP.cloud && ACP.cloud.status === 'in' ? 'footerCloud' : 'footer')));
    set('footDev', `${esc(t('devBy'))} · <a href="${ACP.AUTHOR.github}" rel="noopener" target="_blank">GitHub</a> · <a href="privacy.html?lang=${ACP.lang()}">${esc(t('footPrivacy'))}</a> · <a href="terms.html?lang=${ACP.lang()}">${esc(t('footTerms'))}</a> · <button type="button" class="foot-link" data-keys>${esc(t('keysTitle'))} <kbd>?</kbd></button>`);
    const lb = document.getElementById('langBtn'); lb.textContent = t('langSwitch'); lb.setAttribute('aria-label', t('langSwitchLabel')); lb.lang = ACP.lang() === 'hy' ? 'en' : 'hy';
    const th = s.theme; const tb = document.getElementById('themeBtn');
    tb.innerHTML = ACP.icon(th === 'dark' ? 'moon' : th === 'light' ? 'sun' : 'monitor');
    tb.setAttribute('aria-label', t('themeLabel') + ': ' + t(th === 'dark' ? 'themeDark' : th === 'light' ? 'themeLight' : 'themeSystem'));
    tb.title = tb.getAttribute('aria-label');
    const sb = document.getElementById('setBtn'); sb.innerHTML = ACP.icon('gear'); sb.setAttribute('aria-label', t('navSettings')); sb.title = t('navSettings');
    accChrome();
  }

  /* ---------- small building blocks ---------- */
  const swatch = id => `<span class="swatch s-${String(id).replace(/[^a-z0-9-]/gi, '')}" aria-hidden="true"></span>`;
  function crumbs(items) {
    return `<nav class="crumbs" aria-label="${esc(t('crumbsLabel'))}"><ol>${items.map((it, i) => i < items.length - 1 ? `<li><a href="${it[1]}">${esc(it[0])}</a></li>` : `<li aria-current="page">${esc(it[0])}</li>`).join('')}</ol></nav>`;
  }
  function finalsLine() {
    const d = ACP.daysUntil(ACP.FINALS);
    if (d > 0) return t('finalsLeft', { n: d });
    if (d === 0) return t('finalsToday');
    if (d > -3) return t('finalsNow');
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
  /* Weak topics of all your classes, and the study tools. */
  function studyHTML(subs) {
    const ids = subs.filter(x => x.ready).map(x => x.id); const weak = weakTopics(ids);
    const nm = ids.reduce((a, id) => a + mistakeCount(id), 0);
    return `<section class="block" aria-labelledby="wkH"><div class="block-head"><h2 id="wkH">${esc(t('weakTitle'))}</h2></div>
        ${weak.length ? `<p class="muted">${esc(t('weakLead'))}</p>${weakHTML(weak, 5, true)}` : `<p class="empty">${esc(t('weakEmpty'))}</p>`}
        <div class="tool-cards">
          <a class="math-card${nm ? '' : ' is-empty'}" href="#/mistakes"><b>${esc(t('amTitle'))} · ${nm}</b><span>${esc(t('amCard'))}</span></a>
          <a class="math-card" href="#/cards"><b>${esc(t('cardsTitle'))}</b><span>${esc(t('cardsCard'))}</span></a>
          <a class="math-card" href="#/settings#data"><b>${esc(t('backupTitle'))}</b><span>${esc(t('backupCard'))}</span></a>
        </div></section>`;
  }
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
    const recentHTML = recent.length ? `<table class="table table-results"><thead><tr><th scope="col">${esc(t('colDate'))}</th><th scope="col">${esc(t('colSubject'))}</th><th scope="col">${esc(t('colVariant'))}</th><th scope="col" class="num">${esc(t('colScore'))}</th><th scope="col" class="res-del"><span class="sr-only">${esc(t('delResult'))}</span></th></tr></thead><tbody>` +
      recent.map(a => `<tr><td class="num">${ACP.fmtDate(a.date, true)}</td><td>${swatch(a.subj.id)}${esc(L(a.subj.short || a.subj.name))}</td><td>${esc(a.label)}</td><td class="num"><b>${a.score}</b>${a.pending ? '<span class="muted">*</span>' : ''}</td><td class="res-del"><button type="button" class="btn btn-quiet btn-small btn-icon" data-del-subj="${esc(a.subj.id)}" data-del-start="${a.start}" title="${esc(t('delResult'))}" aria-label="${esc(t('delResult'))}: ${esc(L(a.subj.short || a.subj.name))}, ${esc(a.label)}, ${a.score}">${ACP.icon('cross')}</button></td></tr>`).join('') + '</tbody></table>'
      : `<p class="empty">${esc(t('recentEmpty'))}</p>`;
    main().innerHTML = `<div class="page">
      <header class="page-head"><h1 tabindex="-1">${esc(t('homeTitle'))}</h1><p class="lead">${esc(finalsLine())}</p></header>
      <div class="field field-inline"><label for="cand">${esc(t('candidate'))}</label><input id="cand" type="text" autocomplete="name" value="${esc(s.name)}" placeholder="${esc(t('candidatePh'))}"></div>
      ${goalHTML()}
      ${calendarHTML()}
      <section class="block" aria-labelledby="myH">
        <div class="block-head"><h2 id="myH">${esc(t('myClasses'))}</h2><a class="btn btn-quiet btn-small" href="#/classes">${esc(t('editClasses'))}</a></div>
        <table class="table register"><thead><tr><th scope="col">${esc(t('colSubject'))}</th><th scope="col">${esc(t('colCategory'))}</th><th scope="col">${esc(t('colFormat'))}</th><th scope="col" class="num">${esc(t('colBest'))}</th><th scope="col"><span class="sr-only">${esc(t('open'))}</span></th></tr></thead><tbody>${rows}</tbody></table>
      </section>
      ${studyHTML(subs)}
      <section class="block" aria-labelledby="recH"><div class="block-head"><h2 id="recH" tabindex="-1">${esc(t('recent'))}</h2></div>${recentHTML}</section>
    </div>`;
    bindGroup('calGrp', () => pageHome()); bindPlan();
    const cand = document.getElementById('cand');
    cand.addEventListener('input', () => ACP.saveSettings({ name: cand.value.trim() }));
    main().querySelectorAll('[data-del-start]').forEach(b => b.addEventListener('click', () => {
      if (!confirm(t('delResultConfirm'))) return;
      deleteAttempt(b.dataset.delSubj, +b.dataset.delStart); ACP.toast(t('delResultDone')); pageHome();
      const h = main().querySelector('#recH'); if (h) h.focus();
    }));
  }
  /* Delete one result from this device: the attempt, its best score if it was the best, and the finished paper,
     so the variant starts fresh. (A future teacher/admin panel keeps its own copy; this never reaches it.) */
  function deleteAttempt(subj, start) {
    const p = ACP.progress(subj); const a = p.attempts.find(x => x.start === start); if (!a) return;
    p.attempts = p.attempts.filter(x => x.start !== start);
    ACP.store.set('gone', (ACP.store.get('gone', []) || []).concat(subj + '|' + start).slice(-2000)); // other devices drop it too; the teacher still sees it
    // which best score an attempt counts towards (older attempts did not store it)
    const bestKeyOf = x => x.bk != null ? x.bk : subj === 'armenian' ? String(x.key).replace(/^t-/, '') : String(x.key);
    const bk = bestKeyOf(a);
    if (p.best[bk] != null && a.score >= p.best[bk]) {
      const rest = p.attempts.filter(x => bestKeyOf(x) === bk).map(x => x.score);
      if (rest.length) p.best[bk] = Math.max.apply(null, rest); else delete p.best[bk];
    }
    ACP.saveProgress(subj, p);
    const st = ACP.examState(subj, a.key); if (st && st.start === start) ACP.store.del('exam-' + subj + '-' + a.key);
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
    const secs = (sub.sections || []).filter(s => !s.extra); let n = 0;
    const rows = secs.map(s => { const from = n + 1; n += s.n; const pts = s.total != null ? s.total : (typeof s.each === 'string' && s.each.includes(',') ? s.each.split(',').reduce((a, x) => a + +x, 0) : s.n * +s.each);
      return `<tr><td class="num">${from === n ? from : from + '–' + n}</td><th scope="row">${esc(L(s.label))}<small class="each-sm">${esc(String(s.each))} · ${esc(t('colPoints'))}</small></th><td class="num">${esc(String(s.each))}</td><td class="num">${Math.round(pts)}</td></tr>`; }).join('');
    return `<table class="table table-structure"><caption>${esc(t('structure'))}</caption><thead><tr><th scope="col" class="num">${esc(t('colQuestions'))}</th><th scope="col">${esc(t('colType'))}</th><th scope="col" class="num">${esc(t('colPoints'))}</th><th scope="col" class="num">${esc(t('total'))}</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td></td><th scope="row">${esc(t('total'))}${sub.rawTotal ? `<small class="each-sm">${esc(t('scaledTo100', { n: sub.rawTotal }))}</small>` : ''}</th><td></td><td class="num">${sub.rawTotal ? sub.rawTotal + ' → 100' : 100}</td></tr></tfoot></table>`;
  }
  function pageSubject(sub) {
    if (sub.kind === 'hy') return pageArmenian(sub);
    const topics = sub.topics ? Object.values(sub.topics) : [];
    main().innerHTML = `<div class="page subj" style="--subj: var(--c-${sub.id})">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name)]])}
      <header class="page-head"><h1 tabindex="-1">${swatch(sub.id)}${esc(L(sub.name))}</h1><p class="lead">${esc(ACP.formatLine(sub))}</p></header>
      <div class="subj-top">${structureTable(sub)}<div class="subj-side">${modeSwitch(sub)}</div></div>
      ${sub.id === 'python' && ACP.banks.pylessons ? pyFreshHTML() : ''}
      <section class="block" aria-labelledby="vH"><div class="block-head"><h2 id="vH">${esc(t('chooseVariant'))}</h2></div>${variantGrid(sub)}${sub.id === 'python' ? `<p class="hy-note">${esc(t('pyFreshNote'))}</p>` : ''}</section>
      ${MISTAKES[sub.id] ? `<section class="block math-links" aria-label="${esc(t('mathMore'))}"><a class="math-card${mistakeCount(sub.id) ? '' : ' is-empty'}" href="#/${sub.id}/mistakes"><b>${esc(t('mathMistakes'))} · ${mistakeCount(sub.id)}</b><span>${esc(mistakeCount(sub.id) ? t('mathMistakesLead') : t('mathNoMistakes'))}</span></a><a class="math-card" href="#/cards/${sub.id}"><b>${esc(t('cardsTitle'))}</b><span>${esc(t('cardsCard'))}</span></a></section>` : ''}
      <section class="block" aria-labelledby="cH"><div class="block-head"><h2 id="cH">${esc(t('progTitle'))}</h2></div>${progressChart(sub.id)}</section>
      ${weakBlock(sub.id)}
      ${sub.id === 'python' && ACP.banks.pylessons ? pyTopicsHTML() : topics.length ? `<section class="block" aria-labelledby="tH"><div class="block-head"><h2 id="tH">${esc(t('topics'))}</h2></div><ol class="topics">${topics.map(x => `<li>${esc(L(x))}</li>`).join('')}</ol></section>` : ''}
    </div>`;
    bindMode(sub);
    const pf = document.getElementById('pfStart'); if (pf) pf.addEventListener('click', () => { startFresh(); location.hash = '#/python/fresh'; });
  }
  function pageExam(sub, v) {
    const settings = ACP.settings(); const mode = (settings.modes || {})[sub.id] || sub.defaultMode;
    const st = ACP.examState(sub.id, v); const Q = sub.build(v); if (!st && (sub.id !== 'python' || ACP.banks.pylessons)) markSeen(sub.id, Q);
    cleanup = ACP.renderExam(main(), {
      subj: sub, key: v, variant: v, label: t('variantN', { v }), questions: Q, minutes: sub.minutes,
      mode: st ? st.mode : mode, onRecord: wrongRecorder(sub.id, Q), onCheck: wrongChecker(sub.id, Q),
      nextHash: `#/${sub.id}/${v % sub.variants + 1}`
    });
  }

  /* ---------- Armenian: topics with rule cards, topic quizzes, mixed test, retry mistakes ---------- */
  const hyBank = () => ACP.banks.armenian;
  const runKey = key => 'hy-run-' + key;
  const newSeed = () => (Date.now() % 1e9) + Math.floor(Math.random() * 1000);
  /* How many times each question of a subject was shown (opened in a paper or quiz), so new quizzes take the least-seen ones. */
  const seenKey = subj => subj + '-seen';
  const seenOf = subj => ACP.store.get(seenKey(subj), {});
  function markSeen(subj, Q) { const s = seenOf(subj); Q.forEach(q => { if (q.id) s[q.id] = (s[q.id] || 0) + 1; }); ACP.store.set(seenKey(subj), s); }
  // n least-seen items; equal counts in a random order (the sort is stable)
  function leastSeen(subj, items, n) { const s = seenOf(subj); return ACP.shuffle(items.slice(), ACP.rng(newSeed())).sort((a, b) => (s[a.id] || 0) - (s[b.id] || 0)).slice(0, n); }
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
          <div class="hy-set"><span class="hy-set-label" id="tLbl">${esc(t('hyTimer'))}</span>${segRow('hyT', [['off', t('hyNoTimer')], ['on', t('hyMinutes', { m: 60 })]], set.timer ? 'on' : 'off', 'tLbl')}</div>
          <div class="hy-set"><span class="hy-set-label" id="mLbl">${esc(t('mode'))}</span>${segRow('hyM', [['exam', t('modeExam')], ['practice', t('modePractice')]], set.mode, 'mLbl')}</div>
        </div>
        <div class="page-actions"><button type="button" class="btn btn-primary btn-large" id="hyStart">${esc(t('hyStart'))}${ACP.icon('right')}</button>
          ${going('mix') ? `<a class="btn" href="#/armenian/mix">${esc(t('hyContinue'))}</a>` : ''}</div>
      </section>
      <section class="block" aria-labelledby="tpH"><div class="block-head"><h2 id="tpH">${esc(t('hyTopics'))}</h2></div>
        <table class="table register hy-topics"><thead><tr><th scope="col">${esc(t('hyTopic'))}</th><th scope="col" class="num">${esc(t('colQuestions'))}</th><th scope="col">${esc(t('hyRule'))}</th><th scope="col" class="num">${esc(t('colBest'))}</th><th scope="col"><span class="sr-only">${esc(t('open'))}</span></th></tr></thead><tbody>${rows}</tbody></table>
      </section>
      <section class="block" aria-labelledby="cH"><div class="block-head"><h2 id="cH">${esc(t('progTitle'))}</h2></div>${progressChart('armenian')}</section>
      <p class="hy-note">${esc(t('hyUnverifiedNote'))}</p>
    </div>`;
    const save = () => {
      const n = +main().querySelector('input[name="hyN"]:checked').value;
      const s2 = { n, timer: main().querySelector('input[name="hyT"]:checked').value === 'on', mode: main().querySelector('input[name="hyM"]:checked').value };
      ACP.store.set('hy-setup', s2);
      const lbl = main().querySelector('input[name="hyT"][value="on"] + span b'); if (lbl) lbl.textContent = t('hyMinutes', { m: 60 });
      return s2;
    };
    main().querySelectorAll('.hy-setup input').forEach(r => r.addEventListener('change', save));
    document.getElementById('hyStart').addEventListener('click', () => {
      const s2 = save();
      startRun('mix', { topic: 'all', n: s2.n, minutes: s2.timer ? 60 : null /* the Armenian exam is 60 minutes */, mode: s2.mode });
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
      instant: true, countScore: true, mistakes: true, kindLabel: t('hyKind'), onRecord: wrongRecorder('armenian', Q), onCheck: wrongChecker('armenian', Q),
      bestKey: key === 'mix' ? 'mix' : topic,
      backHash: back, backLabel: topic ? t('hyBackTopic') : t('hyBackHome'), retakeLabel: t('hyAnotherSet'),
      // Leave the finished paper first: its last save must not land on top of the new attempt.
      onRetake: () => { leave(); startRun(key, Object.assign({}, run, { seed: newSeed() })); route(); },
      onRetryMistakes: ids => { leave(); startRun('retry', { ids, mode: 'practice' }); if (location.hash === '#/armenian/retry') route(); else location.hash = '#/armenian/retry'; }
    });
  }

  /* ---------- Math: mock papers, lessons with theory, mistakes, the section method ---------- */
  const mBank = () => ACP.banks.math;
  const mMinutes = () => (ACP.store.get('math-minutes', 90) === 75 ? 75 : 90);
  const mWrong = () => ACP.store.get('math-wrong', []);
  const mathRules = () => `<div class="math-rules"><h3>${esc(t('mathRulesTitle'))}</h3><ul>
      <li>${esc(t('mathRule1'))} <code>11.5</code></li><li>${esc(t('mathRule2'))} <code>(2x+1)(x-3)</code></li>
      <li>${esc(t('mathRule3'))} <code>(1, -2, 4)</code></li><li>${esc(t('mathRule4'))} <code>[-2, 5)</code></li>
      <li>${esc(t('mathRule5'))} <code>2√5</code> · <code>√20</code> · <code>4.47</code></li></ul></div>`;
  /* Remember which questions were answered wrong (for "My mistakes"); a right answer later removes it. */
  function mathRecord(Q) {
    return (st, scores) => {
      const w = new Set(mWrong());
      Q.forEach((q, i) => { if (scores[i].pending) return; if (scores[i].ok) w.delete(q.id); else if (scores[i].answered || st.done) w.add(q.id); });
      ACP.store.set('math-wrong', Array.from(w));
    };
  }
  /* Practice: a checked question goes into (or out of) "My mistakes" at once, not only when the paper is submitted. */
  function mathCheck(Q) {
    return (i, sc) => { if (sc.pending) return; const w = new Set(mWrong()); if (sc.ok) w.delete(Q[i].id); else w.add(Q[i].id); ACP.store.set('math-wrong', Array.from(w)); };
  }
  function pageMath(sub) {
    const bank = mBank(); const wrong = mWrong().filter(id => bank.byId[id]);
    const lessons = (ids) => ids.map(id => { const n = bank.inTopic(id).length; const b = ACP.progress('math').best['t-' + id];
      return `<tr style="--subj: var(--c-math)"><th scope="row"><a class="reg-link" href="#/math/t/${id}">${id === 'simp' ? '' : `<span class="muted">${esc(t('lessonN', { n: id }))} · </span>`}${esc(L(bank.TOPICS[id]))}</a></th>
        <td data-label="${esc(t('colQuestions'))}" class="num">${n}</td><td data-label="${esc(t('colBest'))}" class="num">${b != null ? `<b>${b}</b>` : '<span class="muted">—</span>'}</td><td class="reg-go" aria-hidden="true">${ACP.icon('right')}</td></tr>`; }).join('');
    const head = `<thead><tr><th scope="col">${esc(t('mathLesson'))}</th><th scope="col" class="num">${esc(t('colQuestions'))}</th><th scope="col" class="num">${esc(t('colBest'))}</th><th scope="col"><span class="sr-only">${esc(t('open'))}</span></th></tr></thead>`;
    const alg = Object.keys(bank.TOPICS).filter(k => !bank.GEO_T.includes(+k));
    main().innerHTML = `<div class="page subj" style="--subj: var(--c-math)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name)]])}
      <header class="page-head"><h1 tabindex="-1">${swatch('math')}${esc(L(sub.name))}</h1><p class="lead">${esc(t('mathLead'))}</p></header>
      <div class="subj-top">${structureTable(sub)}<div class="subj-side">${modeSwitch(sub)}
        <div class="hy-set math-timer"><span class="hy-set-label" id="mtLbl">${esc(t('hyTimer'))}</span>${segRow('mT', [[90, t('hyMinutes', { m: 90 })], [75, t('mathMid75')]], mMinutes(), 'mtLbl')}</div>
        ${mathRules()}</div></div>
      <section class="block" aria-labelledby="vH"><div class="block-head"><h2 id="vH">${esc(t('chooseVariant'))}</h2><button type="button" class="btn btn-quiet btn-small" id="mRandom">${esc(t('mathRandom'))}</button></div>${variantGrid(sub)}</section>
      <section class="block math-links" aria-label="${esc(t('mathMore'))}">
        <a class="math-card" href="#/math/sections"><b>${esc(t('mathAlgo'))}</b><span>${esc(t('mathAlgoLead'))}</span></a>
        <a class="math-card${wrong.length ? '' : ' is-empty'}" href="#/math/mistakes"><b>${esc(t('mathMistakes'))} · ${wrong.length}</b><span>${esc(wrong.length ? t('mathMistakesLead') : t('mathNoMistakes'))}</span></a>
      </section>
      ${weakBlock('math')}
      <section class="block" aria-labelledby="gH"><div class="block-head"><h2 id="gH">${esc(t('mathPart1'))}</h2></div><table class="table register hy-topics">${head}<tbody>${lessons(bank.GEO_T)}</tbody></table></section>
      <section class="block" aria-labelledby="aH"><div class="block-head"><h2 id="aH">${esc(t('mathPart2'))}</h2></div><table class="table register hy-topics">${head}<tbody>${lessons(alg)}</tbody></table></section>
      <section class="block" aria-labelledby="cH"><div class="block-head"><h2 id="cH">${esc(t('progTitle'))}</h2></div>${progressChart('math')}</section>
      <p class="hy-note">${esc(t('mathNote'))}</p>
    </div>`;
    bindMode(sub);
    main().querySelectorAll('input[name="mT"]').forEach(r => r.addEventListener('change', () => { ACP.store.set('math-minutes', +r.value); }));
    document.getElementById('mRandom').addEventListener('click', () => { location.hash = '#/math/' + (100 + Math.floor(Math.random() * 9900)); });
  }
  function pageMathPaper(sub, v) {
    const settings = ACP.settings(); const mode = (settings.modes || {}).math || sub.defaultMode;
    const st = ACP.examState('math', v); const Q = mBank().paper(v); if (!st) markSeen('math', Q);
    cleanup = ACP.renderExam(main(), {
      subj: sub, key: v, variant: v, label: t('variantN', { v }) + (v > 40 ? ' · ' + t('mathSeed', { s: v }) : ''), questions: Q, minutes: st && st.end == null ? null : mMinutes(),
      mode: st ? st.mode : mode, typeset: true, notice: mathRules(), onRecord: mathRecord(Q), onCheck: mathCheck(Q), topicHref: tp => '#/math/t/' + tp,
      nextHash: `#/math/${v % 40 + 1}`
    });
  }
  function pageMathTopic(sub, id) {
    const bank = mBank(); const name = bank.TOPICS[id]; if (!name) return pageNotFound();
    const g = bank.GUIDE[id] || {}; const items = bank.inTopic(id); const best = ACP.progress('math').best['t-' + id];
    const fig = g.fig && bank.byId[g.fig] ? `<figure class="fig-wrap">${ACP.math.figure(bank.byId[g.fig].fig)}</figure>` : '';
    main().innerHTML = `<div class="page subj hy-topic" style="--subj: var(--c-math)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name), '#/math'], [L(name)]])}
      <header class="page-head"><h1 tabindex="-1">${swatch('math')}${esc(L(name))}</h1><p class="lead">${esc(id === 'simp' ? '' : t('lessonN', { n: id }) + ' · ')}${esc(t('hyItems', { n: items.length }))}${best != null ? ' · ' + esc(t('colBest')) + ': ' + best : ''}</p></header>
      <div class="hy-topic-grid">
        <div class="hy-rule-col"><article class="rule-card math-theory" aria-labelledby="thH">
          <h2 id="thH">${esc(t('mathTheory'))}</h2>
          ${g.eli5 ? `<p class="eli5"><span class="tag">${esc(t('mathEli5'))}</span> ${ACP.rich(L(g.eli5))}</p>` : ''}
          ${g.formal ? `<div class="formal"><h3>${esc(t('mathFormal'))}</h3><ul>${g.formal.map(x => `<li>${ACP.rich(L(x))}</li>`).join('')}</ul></div>` : ''}
          ${fig}
          ${g.traps ? `<div class="traps"><h3>${esc(t('mathTraps'))}</h3><ul>${g.traps.map(x => `<li>${ACP.rich(L(x))}</li>`).join('')}</ul></div>` : ''}
          ${+id === 28 ? `<p><a class="btn btn-small" href="#/math/sections">${esc(t('mathAlgo'))}${ACP.icon('right')}</a></p>` : ''}
        </article></div>
        <aside class="hy-quiz-col" aria-labelledby="qzH"><h2 id="qzH">${esc(t('hyQuiz'))}</h2><p class="muted">${esc(t('mathQuizLead', { n: Math.min(items.length, 12) }))}</p>
          <div class="page-actions"><button type="button" class="btn btn-primary btn-large" id="qStart">${esc(t('hyStart'))}${ACP.icon('right')}</button></div></aside>
      </div></div>`;
    ACP.typeset(main());
    document.getElementById('qStart').addEventListener('click', () => {
      const ids = leastSeen('math', items, 12).map(q => q.id);
      ACP.store.set('math-run-t-' + id, { ids, seed: newSeed() }); ACP.store.del('exam-math-t-' + id); location.hash = `#/math/t/${id}/quiz`;
    });
  }
  function pageMathQuiz(sub, key, back, label) {
    const bank = mBank(); const run = ACP.store.get('math-run-' + key, null);
    if (!run || !run.ids.length) { location.replace(back); return; }
    const Q = bank.practice(run.ids, run.seed); const st = ACP.examState('math', key); if (!st) markSeen('math', Q);
    const topic = key.startsWith('t-') ? key.slice(2) : null;
    cleanup = ACP.renderExam(main(), {
      subj: sub, key, label, questions: Q, minutes: null, mode: st ? st.mode : 'practice', typeset: true, notice: mathRules(), onRecord: mathRecord(Q), onCheck: mathCheck(Q),
      countScore: true, bestKey: topic ? 't-' + topic : null, backHash: back, backLabel: t('mathBack'), topicHref: tp => '#/math/t/' + tp,
      retakeLabel: t('hyAnotherSet'),
      onRetake: () => { leave(); const ids = topic ? leastSeen('math', bank.inTopic(topic), 12).map(q => q.id) : mWrong().filter(id => bank.byId[id]).slice(0, 20);
        if (!ids.length) { ACP.toast(t('mathNoMistakes')); location.hash = back; return; }
        ACP.store.set('math-run-' + key, { ids, seed: newSeed() }); ACP.store.del('exam-math-' + key); route(); }
    });
  }
  function pageMathMistakes(sub) {
    const ids = mWrong().filter(id => mBank().byId[id]);
    const run = ACP.store.get('math-run-mistakes', null); const st = ACP.examState('math', 'mistakes');
    if (!run || (st && st.done) || !st) { if (!ids.length) { ACP.toast(t('mathNoMistakes')); location.replace('#/math'); return; } ACP.store.set('math-run-mistakes', { ids: ids.slice(0, 20), seed: newSeed() }); if (st && st.done) ACP.store.del('exam-math-mistakes'); }
    pageMathQuiz(sub, 'mistakes', '#/math', t('mathMistakes'));
  }
  /* ---------- Physics: mock papers, theory per §, formula sheet, mistakes (same result shape as Math) ---------- */
  const pBank = () => ACP.banks.physics;
  /* theory text: **bold** marks the defined term (only on the Physics pages; Python code uses ** as an operator) */
  const pRich = s => ACP.rich(s).replace(/\*\*(?=\S)([^*<>]+?)\*\*/g, '<b>$1</b>');
  /* topics in book order (the dynamics topics have no § number yet) */
  const pOrder = () => pBank().CHAPTERS.reduce((a, c) => a.concat(c.topics.map(String)), []);
  const pTag = id => pBank().para(id);
  const pWrong = () => ACP.store.get('physics-wrong', []);
  const physRules = () => `<div class="math-rules phys-rules"><h3>${esc(t('mathRulesTitle'))}</h3><ul>
      <li>${esc(t('physRule1'))}</li><li>${esc(t('physRule2'))} <code>12.5</code> · <code>12,5</code></li>
      <li>${esc(t('physRule3'))} <code>20</code> · <code>20 m/s</code></li><li>${esc(t('physRule4'))} <code>16.6; 15.4</code></li></ul></div>`;
  function physRecord(Q) {
    return (st, scores) => { const w = new Set(pWrong());
      Q.forEach((q, i) => { if (scores[i].pending) return; if (scores[i].ok) w.delete(q.id); else if (scores[i].answered || st.done) w.add(q.id); });
      ACP.store.set('physics-wrong', Array.from(w)); };
  }
  function physCheck(Q) { return (i, sc) => { if (sc.pending) return; const w = new Set(pWrong()); if (sc.ok) w.delete(Q[i].id); else w.add(Q[i].id); ACP.store.set('physics-wrong', Array.from(w)); }; }
  function pagePhys(sub) {
    const bank = pBank(); const wrong = pWrong().filter(id => bank.byId[id]);
    const head = `<thead><tr><th scope="col">${esc(t('physSection'))}</th><th scope="col" class="num">${esc(t('colQuestions'))}</th><th scope="col" class="num">${esc(t('colBest'))}</th><th scope="col"><span class="sr-only">${esc(t('open'))}</span></th></tr></thead>`;
    const rows = ids => ids.map(id => { const n = bank.inTopic(id).length; const b = ACP.progress('physics').best['t-' + id];
      return `<tr style="--subj: var(--c-physics)"><th scope="row"><a class="reg-link" href="#/physics/t/${id}">${pTag(id) ? `<span class="muted">${pTag(id)} · </span>` : ''}${esc(L(bank.TOPICS[id]))}</a></th>
        <td data-label="${esc(t('colQuestions'))}" class="num">${n}</td><td data-label="${esc(t('colBest'))}" class="num">${b != null ? `<b>${b}</b>` : '<span class="muted">—</span>'}</td><td class="reg-go" aria-hidden="true">${ACP.icon('right')}</td></tr>`; }).join('');
    main().innerHTML = `<div class="page subj" style="--subj: var(--c-physics)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name)]])}
      <header class="page-head"><h1 tabindex="-1">${swatch('physics')}${esc(L(sub.name))}</h1><p class="lead">${esc(t('physLead'))}</p></header>
      <div class="subj-top">${structureTable(sub)}<div class="subj-side">${modeSwitch(sub)}${physRules()}</div></div>
      <section class="block" aria-labelledby="vH"><div class="block-head"><h2 id="vH">${esc(t('chooseVariant'))}</h2><button type="button" class="btn btn-quiet btn-small" id="pRandom">${esc(t('mathRandom'))}</button></div>${variantGrid(sub)}</section>
      <section class="block math-links phys-links" aria-label="${esc(t('mathMore'))}">
        <a class="math-card" href="#/physics/formulas"><b>${esc(t('physFormulas'))}</b><span>${esc(t('physFormulasLead'))}</span></a>
        <a class="math-card${wrong.length ? '' : ' is-empty'}" href="#/physics/mistakes"><b>${esc(t('mathMistakes'))} · ${wrong.length}</b><span>${esc(wrong.length ? t('mathMistakesLead') : t('mathNoMistakes'))}</span></a>
      </section>
      ${weakBlock('physics')}
      ${bank.CHAPTERS.map((c, k) => `<section class="block" aria-labelledby="pc${k}"><div class="block-head"><h2 id="pc${k}">${esc(L(c.name))}</h2></div><table class="table register hy-topics">${head}<tbody>${rows(c.topics)}</tbody></table></section>`).join('')}
      <section class="block" aria-labelledby="cH"><div class="block-head"><h2 id="cH">${esc(t('progTitle'))}</h2></div>${progressChart('physics')}</section>
      <p class="hy-note">${esc(t('physNote'))}</p>
    </div>`;
    bindMode(sub);
    document.getElementById('pRandom').addEventListener('click', () => { location.hash = '#/physics/' + (100 + Math.floor(Math.random() * 9900)); });
  }
  function pagePhysPaper(sub, v) {
    const settings = ACP.settings(); const mode = (settings.modes || {}).physics || sub.defaultMode;
    const st = ACP.examState('physics', v); const Q = pBank().paper(v); if (!st) markSeen('physics', Q);
    cleanup = ACP.renderExam(main(), {
      subj: sub, key: v, variant: v, label: t('variantN', { v }) + (v > 40 ? ' · ' + t('mathSeed', { s: v }) : ''), questions: Q, minutes: st && st.end == null ? null : pBank().MINUTES,
      mode: st ? st.mode : mode, typeset: true, notice: physRules(), onRecord: physRecord(Q), onCheck: physCheck(Q), topicHref: tp => '#/physics/t/' + tp,
      nextHash: `#/physics/${v % 40 + 1}`
    });
  }
  function pagePhysTopic(sub, id) {
    const bank = pBank(); const name = bank.TOPICS[id]; if (!name) return pageNotFound();
    const g = bank.GUIDE[id] || {}; const items = bank.inTopic(id); const best = ACP.progress('physics').best['t-' + id];
    const ord = pOrder(), at = ord.indexOf(String(id)), pv = ord[at - 1], nx = ord[at + 1];
    const short = k => pTag(k) || L(bank.TOPICS[k]);
    const prev = pv ? `<a class="btn btn-quiet btn-small" href="#/physics/t/${pv}">${ACP.icon('left')}${esc(short(pv))}</a>` : '<span></span>';
    const next = nx ? `<a class="btn btn-quiet btn-small" href="#/physics/t/${nx}">${esc(short(nx))}${ACP.icon('right')}</a>` : '<span></span>';
    main().innerHTML = `<div class="page subj hy-topic" style="--subj: var(--c-physics)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name), '#/physics'], [pTag(id) || L(name)]])}
      <header class="page-head"><h1 tabindex="-1">${swatch('physics')}${pTag(id) ? pTag(id) + '. ' : ''}${esc(L(name))}</h1><p class="lead">${esc(t('hyItems', { n: items.length }))}${best != null ? ' · ' + esc(t('colBest')) + ': ' + best : ''}</p></header>
      <div class="hy-topic-grid">
        <div class="hy-rule-col"><article class="rule-card math-theory" aria-labelledby="thH">
          <h2 id="thH">${esc(t('mathTheory'))}</h2>
          ${g.eli5 ? `<p class="eli5"><span class="tag">${esc(t('mathEli5'))}</span> ${pRich(L(g.eli5))}</p>` : ''}
          ${g.formal ? `<div class="formal"><h3>${esc(t('physFormal'))}</h3><ul>${g.formal.map(x => `<li>${pRich(L(x))}</li>`).join('')}</ul></div>` : ''}
          ${g.traps ? `<div class="traps"><h3>${esc(t('mathTraps'))}</h3><ul>${g.traps.map(x => `<li>${pRich(L(x))}</li>`).join('')}</ul></div>` : ''}
        </article><nav class="phys-pager" aria-label="${esc(t('physSection'))}">${prev}${next}</nav></div>
        <aside class="hy-quiz-col" aria-labelledby="qzH"><h2 id="qzH">${esc(t('hyQuiz'))}</h2><p class="muted">${esc(t('physQuizLead', { n: Math.min(items.length, 12) }))}</p>
          <div class="page-actions"><button type="button" class="btn btn-primary btn-large" id="qStart">${esc(t('hyStart'))}${ACP.icon('right')}</button></div></aside>
      </div></div>`;
    ACP.typeset(main());
    document.getElementById('qStart').addEventListener('click', () => {
      const ids = leastSeen('physics', items, 12).map(q => q.id);
      ACP.store.set('physics-run-t-' + id, { ids, seed: newSeed() }); ACP.store.del('exam-physics-t-' + id); location.hash = `#/physics/t/${id}/quiz`;
    });
  }
  function pagePhysQuiz(sub, key, back, label) {
    const bank = pBank(); const run = ACP.store.get('physics-run-' + key, null);
    if (!run || !run.ids.length) { location.replace(back); return; }
    const Q = bank.practice(run.ids, run.seed); const st = ACP.examState('physics', key); if (!st) markSeen('physics', Q);
    const topic = key.startsWith('t-') ? key.slice(2) : null;
    cleanup = ACP.renderExam(main(), {
      subj: sub, key, label, questions: Q, minutes: null, mode: st ? st.mode : 'practice', typeset: true, notice: physRules(), onRecord: physRecord(Q), onCheck: physCheck(Q),
      countScore: true, bestKey: topic ? 't-' + topic : null, backHash: back, backLabel: t('mathBack'), topicHref: tp => '#/physics/t/' + tp,
      retakeLabel: t('hyAnotherSet'),
      onRetake: () => { leave(); const ids = topic ? leastSeen('physics', bank.inTopic(topic), 12).map(q => q.id) : pWrong().filter(id => bank.byId[id]).slice(0, 20);
        if (!ids.length) { ACP.toast(t('mathNoMistakes')); location.hash = back; return; }
        ACP.store.set('physics-run-' + key, { ids, seed: newSeed() }); ACP.store.del('exam-physics-' + key); route(); }
    });
  }
  function pagePhysMistakes(sub) {
    const ids = pWrong().filter(id => pBank().byId[id]);
    const run = ACP.store.get('physics-run-mistakes', null); const st = ACP.examState('physics', 'mistakes');
    if (!run || (st && st.done) || !st) { if (!ids.length) { ACP.toast(t('mathNoMistakes')); location.replace('#/physics'); return; } ACP.store.set('physics-run-mistakes', { ids: ids.slice(0, 20), seed: newSeed() }); if (st && st.done) ACP.store.del('exam-physics-mistakes'); }
    pagePhysQuiz(sub, 'mistakes', '#/physics', t('mathMistakes'));
  }
  function pagePhysFormulas(sub) {
    const bank = pBank();
    main().innerHTML = `<div class="page subj phys-sheet" style="--subj: var(--c-physics)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name), '#/physics'], [t('physFormulas')]])}
      <header class="page-head"><h1 tabindex="-1">${swatch('physics')}${esc(t('physFormulas'))}</h1><p class="lead">${esc(t('physFormulasLead'))}</p></header>
      <div class="page-actions no-print"><button type="button" class="btn btn-quiet btn-small" id="pPrint">${esc(t('physPrint'))}</button></div>
      ${bank.FORMULAS.filter(c => c.rows.length).map(c => `<section class="block"><div class="block-head"><h2>${esc(L(c.chapter.name))}</h2></div>
        <table class="table formula-table"><tbody>${c.rows.map(r => `<tr><th scope="row"><a class="reg-link" href="#/physics/t/${r.topic}">${pTag(r.topic) ? pTag(r.topic) + '. ' : ''}${esc(L(bank.TOPICS[r.topic]))}</a></th><td><ul>${r.items.map(x => `<li>${pRich(L(x))}</li>`).join('')}</ul></td></tr>`).join('')}</tbody></table></section>`).join('')}
      <p class="hy-note">${esc(t('physRule1'))}</p>
    </div>`;
    ACP.typeset(main());
    document.getElementById('pPrint').addEventListener('click', () => window.print());
  }
  /* ---------- Python lessons: theory + quiz per topic, on the final's own questions (data/python-lessons.js) ---------- */
  const yBank = () => ACP.banks.pylessons;
  /* Python: how many times each question was shown (opened in a paper or quiz), so new papers and quizzes take the least-seen ones.
     The 40 teacher variants are not changed (they must match pyexam.html), they only count as seen. */
  const pySeen = () => seenOf('python');
  const PY_FRESH = [['mc', 4], ['open', 8], ['code', 5], ['debug', 3]];
  function newFreshRun() { const all = yBank().ALL; return { ids: PY_FRESH.reduce((a, [ty, n]) => a.concat(leastSeen('python', all.filter(q => q.t === ty), n).map(q => q.id)), []) }; }
  function pyFreshHTML() {
    const b = yBank(); const s = pySeen(); const n = b.ALL.length, seen = b.ALL.filter(q => s[q.id]).length;
    const st = ACP.examState('python', 'fresh'); const going = st && !st.done && ACP.store.get('python-run-fresh', null);
    const best = ACP.progress('python').best.fresh;
    return `<section class="block hy-mix" aria-labelledby="pfH"><div class="block-head"><h2 id="pfH">${esc(t('pyFresh'))}</h2>${best != null ? `<p class="block-note">${esc(t('colBest'))}: <b>${best}</b></p>` : ''}</div>
      <p class="hy-mix-lead">${esc(t('pyFreshLead', { n }))}</p>${b.ALL.some(q => q.xtra) ? `<p class="hy-mix-lead">${esc(t('pyFreshExtra', { t: b.ALL.filter(q => !q.xtra).length, x: b.ALL.filter(q => q.xtra).length }))}</p>` : ''}<p class="muted">${esc(t('pyFreshSeen', { s: seen, n }))}</p>
      <div class="page-actions"><button type="button" class="btn btn-primary btn-large" id="pfStart">${esc(t('pyFreshStart'))}${ACP.icon('right')}</button>${going ? `<a class="btn" href="#/python/fresh">${esc(t('hyContinue'))}</a>` : ''}</div></section>`;
  }
  function startFresh() { ACP.store.set('python-run-fresh', newFreshRun()); ACP.store.del('exam-python-fresh'); }
  function pagePyFresh(sub) {
    const b = yBank(); let run = ACP.store.get('python-run-fresh', null);
    if (!run || !run.ids || !run.ids.length) { startFresh(); run = ACP.store.get('python-run-fresh', null); }
    const Q = run.ids.map(id => b.byId[id]).filter(Boolean).map(q => Object.assign({}, q));
    let d = 0; Q.forEach(q => { q.pts = q.t === 'debug' ? (++d === 3 ? 6 : 5) : q.p; });
    const st = ACP.examState('python', 'fresh'); if (!st) markSeen('python', Q);
    const mode = (ACP.settings().modes || {}).python || sub.defaultMode;
    cleanup = ACP.renderExam(main(), {
      subj: sub, key: 'fresh', label: t('pyFreshLabel'), questions: Q, minutes: sub.minutes, mode: st ? st.mode : mode,
      onRecord: wrongRecorder('python', Q), onCheck: wrongChecker('python', Q), bestKey: 'fresh', backHash: '#/python', backLabel: L(sub.name),
      retakeLabel: t('pyFreshStart'), onRetake: () => { leave(); startFresh(); route(); }
    });
  }
  function pyTopicsHTML() {
    const b = yBank();
    return `<section class="block" aria-labelledby="pyT"><div class="block-head"><h2 id="pyT">${esc(t('pyLessons'))}</h2></div><p class="muted">${esc(t('pyLessonsLead'))}</p>
      <table class="table register hy-topics"><thead><tr><th scope="col">${esc(t('physSection'))}</th><th scope="col" class="num">${esc(t('colQuestions'))}</th><th scope="col" class="num">${esc(t('colBest'))}</th><th scope="col"><span class="sr-only">${esc(t('open'))}</span></th></tr></thead><tbody>
      ${b.ORDER.map(id => { const best = ACP.progress('python').best['t-' + id]; return `<tr style="--subj: var(--c-python)"><th scope="row"><a class="reg-link" href="#/python/t/${id}">${esc(L(b.TOPICS[id]))}</a></th><td data-label="${esc(t('colQuestions'))}" class="num">${b.inTopic(id).length}</td><td data-label="${esc(t('colBest'))}" class="num">${best != null ? `<b>${best}</b>` : '<span class="muted">—</span>'}</td><td class="reg-go" aria-hidden="true">${ACP.icon('right')}</td></tr>`; }).join('')}
      </tbody></table></section>`;
  }
  function pagePyTopic(sub, id) {
    const b = yBank(); const name = b.TOPICS[id]; if (!name) return pageNotFound();
    const g = b.GUIDE[id] || {}; const items = b.inTopic(id); const best = ACP.progress('python').best['t-' + id];
    const at = b.ORDER.indexOf(id), pv = b.ORDER[at - 1], nx = b.ORDER[at + 1];
    const prev = pv ? `<a class="btn btn-quiet btn-small" href="#/python/t/${pv}">${ACP.icon('left')}${esc(L(b.TOPICS[pv]))}</a>` : '<span></span>';
    const next = nx ? `<a class="btn btn-quiet btn-small" href="#/python/t/${nx}">${esc(L(b.TOPICS[nx]))}${ACP.icon('right')}</a>` : '<span></span>';
    main().innerHTML = `<div class="page subj hy-topic" style="--subj: var(--c-python)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name), '#/python'], [L(name)]])}
      <header class="page-head"><h1 tabindex="-1">${swatch('python')}${esc(L(name))}</h1><p class="lead">${esc(t('hyItems', { n: items.length }))}${best != null ? ' · ' + esc(t('colBest')) + ': ' + best : ''}</p></header>
      <div class="hy-topic-grid">
        <div class="hy-rule-col"><article class="rule-card math-theory" aria-labelledby="thH">
          <h2 id="thH">${esc(t('mathTheory'))}</h2>
          ${g.eli5 ? `<p class="eli5"><span class="tag">${esc(t('mathEli5'))}</span> ${ACP.rich(L(g.eli5))}</p>` : ''}
          ${g.formal ? `<div class="formal"><h3>${esc(t('cFormal'))}</h3><ul>${g.formal.map(x => `<li>${ACP.rich(L(x))}</li>`).join('')}</ul></div>` : ''}
          ${g.code ? `<h3>${esc(t('pyExample'))}</h3><pre class="code"><code>${ACP.hl(g.code, 'py')}</code></pre>` : ''}
          ${g.traps ? `<div class="traps"><h3>${esc(t('mathTraps'))}</h3><ul>${g.traps.map(x => `<li>${ACP.rich(L(x))}</li>`).join('')}</ul></div>` : ''}
        </article><nav class="phys-pager" aria-label="${esc(t('physSection'))}">${prev}${next}</nav></div>
        <aside class="hy-quiz-col" aria-labelledby="qzH"><h2 id="qzH">${esc(t('hyQuiz'))}</h2><p class="muted">${esc(t('pyQuizLead', { n: Math.min(items.length, 10) }))}</p>
          <div class="page-actions"><button type="button" class="btn btn-primary btn-large" id="qStart">${esc(t('hyStart'))}${ACP.icon('right')}</button></div></aside>
      </div></div>`;
    document.getElementById('qStart').addEventListener('click', () => {
      const ids = leastSeen('python', items, 10).map(q => q.id);
      ACP.store.set('python-run-t-' + id, { ids, seed: newSeed() }); ACP.store.del('exam-python-t-' + id); location.hash = `#/python/t/${id}/quiz`;
    });
  }
  function pagePyQuiz(sub, id) {
    const b = yBank(); const key = 't-' + id; const run = ACP.store.get('python-run-' + key, null); const back = '#/python/t/' + id;
    if (!b.TOPICS[id]) return pageNotFound();
    if (!run || !run.ids.length) { location.replace(back); return; }
    const Q = b.practice(run.ids, run.seed); const st = ACP.examState('python', key); if (!st) markSeen('python', Q);
    cleanup = ACP.renderExam(main(), {
      subj: sub, key, label: t('hyTopicQuiz', { t: L(b.TOPICS[id]) }), questions: Q, minutes: null, mode: st ? st.mode : 'practice',
      onRecord: wrongRecorder('python', Q), onCheck: wrongChecker('python', Q), countScore: true, bestKey: key, backHash: back, backLabel: t('mathBack'),
      retakeLabel: t('hyAnotherSet'),
      onRetake: () => { leave(); ACP.store.set('python-run-' + key, { ids: leastSeen('python', b.inTopic(id), 10).map(q => q.id), seed: newSeed() }); ACP.store.del('exam-python-' + key); route(); }
    });
  }
  /* ---------- Intro to CS (C): mock papers, theory + quiz per topic, mistakes, number converter, memory pictures ---------- */
  const cBank = () => ACP.banks.c;
  const cWrong = () => ACP.store.get('c-wrong', []);
  const cOrder = () => cBank().CHAPTERS.reduce((a, c) => a.concat(c.topics), []);
  const cRules = () => `<div class="math-rules c-rules"><h3>${esc(t('mathRulesTitle'))}</h3><ul>
      <li>${esc(t('cRule1'))} <code>0111 1100</code> · <code>01111100</code></li><li>${esc(t('cRule2'))} <code>3C</code> · <code>0x3C</code></li>
      <li>${esc(t('cRule3'))}</li><li>${esc(t('cRule4'))}</li></ul></div>`;
  /* The memory picture: one row of boxes per line of code; a changed box is marked, a pointer names what it points at. */
  function memPic(q) {
    let prev = {};
    const steps = q.mem.map(s => {
      const row = s.cells.map(c => { const changed = prev[c.name] !== undefined && prev[c.name] !== c.val; const isNew = prev[c.name] === undefined;
        return `<div class="mem-cell${c.to ? ' is-ptr' : ''}${changed ? ' is-changed' : ''}${isNew ? ' is-new' : ''}"><span class="mem-name">${esc(c.name)}</span><span class="mem-val">${esc(String(c.val))}</span>${c.to ? `<span class="mem-to">→ ${esc(c.to)}</span>` : ''}<span class="mem-addr">${esc(t('cAddr'))} ${c.addr}</span></div>`; }).join('');
      prev = {}; s.cells.forEach(c => { prev[c.name] = c.val; });
      return `<li><pre class="code mem-line"><code>${ACP.hl(s.line, 'c')}</code></pre><div class="mem-row">${row}</div></li>`;
    }).join('');
    return `<div class="fb-block mem-pic"><h4>${esc(t('cMemPic'))}</h4><p class="muted">${esc(t('cMemLead'))}</p><ol class="mem-steps">${steps}</ol></div>`;
  }
  function cTests(q) {
    return `<div class="fb-block c-tests"><h4>${esc(t('cTests'))}</h4><p class="muted">${esc(t('cTestsLead'))}</p><table class="table c-test-table"><thead><tr><th scope="col">${esc(t('cTestCall'))}</th><th scope="col">${esc(t('cTestOut'))}</th></tr></thead><tbody>${q.tests.map(x => `<tr><td><code>${ACP.hl(x.call, 'c')}</code></td><td><code>${esc(x.expect === '' ? '(—)' : x.expect)}</code></td></tr>`).join('')}</tbody></table></div>`;
  }
  /* Adds the memory picture and the test list; the prompt shows the function to write. */
  const cDecorate = Q => Q.map(q => {
    const o = Object.assign({}, q);
    if (q.mem) o.extra = () => memPic(q);
    if (q.tests) { o.extra = () => cTests(q); o.code = q.sig + ' {\n    ...\n}'; }
    return o;
  });
  function cRecord(Q) {
    return (st, scores) => { const w = new Set(cWrong());
      Q.forEach((q, i) => { if (scores[i].pending) return; if (scores[i].ok) w.delete(q.id); else if (scores[i].answered || st.done) w.add(q.id); });
      ACP.store.set('c-wrong', Array.from(w)); };
  }
  function cCheck(Q) { return (i, sc) => { if (sc.pending) return; const w = new Set(cWrong()); if (sc.ok) w.delete(Q[i].id); else w.add(Q[i].id); ACP.store.set('c-wrong', Array.from(w)); }; }
  function pageC(sub) {
    const bank = cBank(); const wrong = cWrong().filter(id => bank.byId[id]);
    const head = `<thead><tr><th scope="col">${esc(t('physSection'))}</th><th scope="col" class="num">${esc(t('colQuestions'))}</th><th scope="col" class="num">${esc(t('colBest'))}</th><th scope="col"><span class="sr-only">${esc(t('open'))}</span></th></tr></thead>`;
    const rows = ids => ids.map(id => { const n = bank.inTopic(id).length; const b = ACP.progress('c').best['t-' + id];
      return `<tr style="--subj: var(--c-c)"><th scope="row"><a class="reg-link" href="#/c/t/${id}">${esc(L(bank.TOPICS[id]))}</a></th>
        <td data-label="${esc(t('colQuestions'))}" class="num">${n}</td><td data-label="${esc(t('colBest'))}" class="num">${b != null ? `<b>${b}</b>` : '<span class="muted">—</span>'}</td><td class="reg-go" aria-hidden="true">${ACP.icon('right')}</td></tr>`; }).join('');
    main().innerHTML = `<div class="page subj" style="--subj: var(--c-c)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name)]])}
      <header class="page-head"><h1 tabindex="-1">${swatch('c')}${esc(L(sub.name))}</h1><p class="lead">${esc(t('cLead'))}</p><p class="c-date">${esc(t('cDate'))}</p></header>
      <div class="subj-top">${structureTable(sub)}<div class="subj-side">${modeSwitch(sub)}${cRules()}</div></div>
      <section class="block" aria-labelledby="vH"><div class="block-head"><h2 id="vH">${esc(t('chooseVariant'))}</h2><button type="button" class="btn btn-quiet btn-small" id="cRandom">${esc(t('mathRandom'))}</button></div>
        <p class="muted c-v1">${esc(t('cVariant1'))}</p>${variantGrid(sub)}</section>
      <section class="block math-links c-links" aria-label="${esc(t('mathMore'))}">
        <a class="math-card" href="#/c/convert"><b>${esc(t('cConv'))}</b><span>${esc(t('cConvLead'))}</span></a>
        <a class="math-card${wrong.length ? '' : ' is-empty'}" href="#/c/mistakes"><b>${esc(t('mathMistakes'))} · ${wrong.length}</b><span>${esc(wrong.length ? t('mathMistakesLead') : t('mathNoMistakes'))}</span></a>
      </section>
      ${weakBlock('c')}
      ${bank.CHAPTERS.map((c, k) => `<section class="block" aria-labelledby="cc${k}"><div class="block-head"><h2 id="cc${k}">${esc(L(c.name))}</h2></div><table class="table register hy-topics">${head}<tbody>${rows(c.topics)}</tbody></table></section>`).join('')}
      <section class="block" aria-labelledby="cH"><div class="block-head"><h2 id="cH">${esc(t('progTitle'))}</h2></div>${progressChart('c')}</section>
      <p class="hy-note">${esc(t('cNote'))}</p>
    </div>`;
    bindMode(sub);
    document.getElementById('cRandom').addEventListener('click', () => { location.hash = '#/c/' + (100 + Math.floor(Math.random() * 9900)); });
  }
  function pageCPaper(sub, v) {
    const settings = ACP.settings(); const mode = (settings.modes || {}).c || sub.defaultMode;
    const st = ACP.examState('c', v); const Q = cDecorate(cBank().paper(v)); if (!st) markSeen('c', Q);
    cleanup = ACP.renderExam(main(), {
      subj: sub, key: v, variant: v, label: t('variantN', { v }) + (v === 1 ? ' · ' + t('cTemplate') : v > 40 ? ' · ' + t('mathSeed', { s: v }) : ''), questions: Q, minutes: st && st.end == null ? null : cBank().MINUTES,
      mode: st ? st.mode : mode, typeset: true, notice: cRules(), onRecord: cRecord(Q), onCheck: cCheck(Q), topicHref: tp => '#/c/t/' + tp,
      nextHash: `#/c/${v % 40 + 1}`
    });
  }
  function pageCTopic(sub, id) {
    const bank = cBank(); const name = bank.TOPICS[id]; if (!name) return pageNotFound();
    const g = bank.GUIDE[id] || {}; const items = bank.inTopic(id); const best = ACP.progress('c').best['t-' + id];
    const ord = cOrder(), at = ord.indexOf(id), pv = ord[at - 1], nx = ord[at + 1];
    const prev = pv ? `<a class="btn btn-quiet btn-small" href="#/c/t/${pv}">${ACP.icon('left')}${esc(L(bank.TOPICS[pv]))}</a>` : '<span></span>';
    const next = nx ? `<a class="btn btn-quiet btn-small" href="#/c/t/${nx}">${esc(L(bank.TOPICS[nx]))}${ACP.icon('right')}</a>` : '<span></span>';
    const ch = bank.CHAPTERS.find(c => c.topics.includes(id));
    main().innerHTML = `<div class="page subj hy-topic" style="--subj: var(--c-c)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name), '#/c'], [L(name)]])}
      <header class="page-head"><h1 tabindex="-1">${swatch('c')}${esc(L(name))}</h1><p class="lead">${esc(L(ch.name))} · ${esc(t('hyItems', { n: items.length }))}${best != null ? ' · ' + esc(t('colBest')) + ': ' + best : ''}</p></header>
      <div class="hy-topic-grid">
        <div class="hy-rule-col"><article class="rule-card math-theory" aria-labelledby="thH">
          <h2 id="thH">${esc(t('mathTheory'))}</h2>
          ${g.eli5 ? `<p class="eli5"><span class="tag">${esc(t('mathEli5'))}</span> ${pRich(L(g.eli5))}</p>` : ''}
          ${g.formal ? `<div class="formal"><h3>${esc(t('cFormal'))}</h3><ul>${g.formal.map(x => `<li>${pRich(L(x))}</li>`).join('')}</ul></div>` : ''}
          ${g.code ? `<pre class="code"><code>${ACP.hl(g.code, 'c')}</code></pre>` : ''}
          ${g.traps ? `<div class="traps"><h3>${esc(t('mathTraps'))}</h3><ul>${g.traps.map(x => `<li>${pRich(L(x))}</li>`).join('')}</ul></div>` : ''}
          ${ch.id === 'A' ? `<p><a class="reg-link" href="#/c/convert">${esc(t('cConv'))} ${ACP.icon('right')}</a></p>` : ''}
        </article><nav class="phys-pager" aria-label="${esc(t('physSection'))}">${prev}${next}</nav></div>
        <aside class="hy-quiz-col" aria-labelledby="qzH"><h2 id="qzH">${esc(t('hyQuiz'))}</h2><p class="muted">${esc(t('physQuizLead', { n: Math.min(items.length, 12) }))}</p>
          <div class="page-actions"><button type="button" class="btn btn-primary btn-large" id="qStart">${esc(t('hyStart'))}${ACP.icon('right')}</button></div></aside>
      </div></div>`;
    ACP.typeset(main());
    document.getElementById('qStart').addEventListener('click', () => {
      const ids = leastSeen('c', items, 12).map(q => q.id);
      ACP.store.set('c-run-t-' + id, { ids, seed: newSeed() }); ACP.store.del('exam-c-t-' + id); location.hash = `#/c/t/${id}/quiz`;
    });
  }
  function pageCQuiz(sub, key, back, label) {
    const bank = cBank(); const run = ACP.store.get('c-run-' + key, null);
    if (!run || !run.ids.length) { location.replace(back); return; }
    const Q = cDecorate(bank.practice(run.ids, run.seed)); const st = ACP.examState('c', key); if (!st) markSeen('c', Q);
    const topic = key.startsWith('t-') ? key.slice(2) : null;
    cleanup = ACP.renderExam(main(), {
      subj: sub, key, label, questions: Q, minutes: null, mode: st ? st.mode : 'practice', typeset: true, notice: cRules(), onRecord: cRecord(Q), onCheck: cCheck(Q),
      countScore: true, bestKey: topic ? 't-' + topic : null, backHash: back, backLabel: t('mathBack'), topicHref: tp => '#/c/t/' + tp,
      retakeLabel: t('hyAnotherSet'),
      onRetake: () => { leave(); const ids = topic ? leastSeen('c', bank.inTopic(topic), 12).map(q => q.id) : cWrong().filter(id => bank.byId[id]).slice(0, 20);
        if (!ids.length) { ACP.toast(t('mathNoMistakes')); location.hash = back; return; }
        ACP.store.set('c-run-' + key, { ids, seed: newSeed() }); ACP.store.del('exam-c-' + key); route(); }
    });
  }
  function pageCMistakes(sub) {
    const ids = cWrong().filter(id => cBank().byId[id]);
    const run = ACP.store.get('c-run-mistakes', null); const st = ACP.examState('c', 'mistakes');
    if (!run || (st && st.done) || !st) { if (!ids.length) { ACP.toast(t('mathNoMistakes')); location.replace('#/c'); return; } ACP.store.set('c-run-mistakes', { ids: ids.slice(0, 20), seed: newSeed() }); if (st && st.done) ACP.store.del('exam-c-mistakes'); }
    pageCQuiz(sub, 'mistakes', '#/c', t('mathMistakes'));
  }
  /* ---------- Web App Development (HTML + CSS): mock papers, lessons + quiz per topic, mistakes, live editor ---------- */
  const wBank = () => ACP.banks.web;
  const wWrong = () => ACP.store.get('web-wrong', []);
  const wOrder = () => wBank().CHAPTERS.reduce((a, c) => a.concat(c.topics), []);
  const wRules = () => `<div class="math-rules c-rules"><h3>${esc(t('mathRulesTitle'))}</h3><ul>
      <li>${esc(t('webRule1'))} <code>h1</code> · <code>&lt;h1&gt;</code></li><li>${esc(t('webRule2'))} <code>box-sizing:border-box</code></li><li>${esc(t('webRule3'))}</li></ul></div>`;
  /* The group's Web dates, from the exam calendar. */
  function webDates() {
    const g = ACP.settings().group; const ev = g && ACP.GROUPS[g] ? ACP.groupEvents(g).filter(e => e.id === 'web') : [];
    return ev.length ? ev.map(e => `${ACP.fmtDate(e.d + 'T12:00:00', true)} · ${t('calK_' + e.k)}`).join(', ') : '';
  }
  const wRecord = Q => (st, scores) => { const w = new Set(wWrong());
    Q.forEach((q, i) => { if (scores[i].pending) return; if (scores[i].ok) w.delete(q.id); else if (scores[i].answered || st.done) w.add(q.id); });
    ACP.store.set('web-wrong', Array.from(w)); };
  const wCheck = Q => (i, sc) => { if (sc.pending) return; const w = new Set(wWrong()); if (sc.ok) w.delete(Q[i].id); else w.add(Q[i].id); ACP.store.set('web-wrong', Array.from(w)); };
  function pageWeb(sub) {
    const bank = wBank(); const wrong = wWrong().filter(id => bank.byId[id]); const dates = webDates();
    const head = `<thead><tr><th scope="col">${esc(t('physSection'))}</th><th scope="col" class="num">${esc(t('colQuestions'))}</th><th scope="col" class="num">${esc(t('colBest'))}</th><th scope="col"><span class="sr-only">${esc(t('open'))}</span></th></tr></thead>`;
    const rows = ids => ids.map(id => { const n = bank.inTopic(id).length; const b = ACP.progress('web').best['t-' + id];
      return `<tr style="--subj: var(--c-web)"><th scope="row"><a class="reg-link" href="#/web/t/${id}">${esc(L(bank.TOPICS[id]))}</a></th>
        <td data-label="${esc(t('colQuestions'))}" class="num">${n}</td><td data-label="${esc(t('colBest'))}" class="num">${b != null ? `<b>${b}</b>` : '<span class="muted">—</span>'}</td><td class="reg-go" aria-hidden="true">${ACP.icon('right')}</td></tr>`; }).join('');
    main().innerHTML = `<div class="page subj" style="--subj: var(--c-web)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name)]])}
      <header class="page-head"><h1 tabindex="-1">${swatch('web')}${esc(L(sub.name))}</h1><p class="lead">${esc(t('webLead'))}</p>${dates ? `<p class="c-date">${esc(t('webDate', { d: dates }))}</p>` : ''}</header>
      <div class="subj-top">${structureTable(sub)}<div class="subj-side">${modeSwitch(sub)}${wRules()}</div></div>
      <section class="block" aria-labelledby="vH"><div class="block-head"><h2 id="vH">${esc(t('chooseVariant'))}</h2><button type="button" class="btn btn-quiet btn-small" id="wRandom">${esc(t('mathRandom'))}</button></div>${variantGrid(sub)}</section>
      <section class="block math-links c-links" aria-label="${esc(t('mathMore'))}">
        <a class="math-card" href="#/web/play"><b>${esc(t('webPlay'))}</b><span>${esc(t('webPlayLead'))}</span></a>
        <a class="math-card${wrong.length ? '' : ' is-empty'}" href="#/web/mistakes"><b>${esc(t('mathMistakes'))} · ${wrong.length}</b><span>${esc(wrong.length ? t('mathMistakesLead') : t('mathNoMistakes'))}</span></a>
        <a class="math-card" href="#/cards/web"><b>${esc(t('cardsTitle'))}</b><span>${esc(t('cardsCard'))}</span></a>
      </section>
      ${weakBlock('web')}
      ${bank.CHAPTERS.map((c, k) => `<section class="block" aria-labelledby="wc${k}"><div class="block-head"><h2 id="wc${k}">${esc(L(c.name))}</h2></div><table class="table register hy-topics">${head}<tbody>${rows(c.topics)}</tbody></table></section>`).join('')}
      <section class="block" aria-labelledby="cH"><div class="block-head"><h2 id="cH">${esc(t('progTitle'))}</h2></div>${progressChart('web')}</section>
      <p class="hy-note">${esc(t('webNote'))}</p>
    </div>`;
    bindMode(sub);
    document.getElementById('wRandom').addEventListener('click', () => { location.hash = '#/web/' + (100 + Math.floor(Math.random() * 9900)); });
  }
  function pageWebPaper(sub, v) {
    const settings = ACP.settings(); const mode = (settings.modes || {}).web || sub.defaultMode;
    const st = ACP.examState('web', v); const Q = wBank().paper(v); if (!st) markSeen('web', Q);
    cleanup = ACP.renderExam(main(), {
      subj: sub, key: v, variant: v, label: t('variantN', { v }) + (v > 40 ? ' · ' + t('mathSeed', { s: v }) : ''), questions: Q, minutes: st && st.end == null ? null : wBank().MINUTES,
      mode: st ? st.mode : mode, notice: wRules(), onRecord: wRecord(Q), onCheck: wCheck(Q), topicHref: tp => '#/web/t/' + tp,
      nextHash: `#/web/${v % 40 + 1}`
    });
  }
  function pageWebTopic(sub, id) {
    const bank = wBank(); const name = bank.TOPICS[id]; if (!name) return pageNotFound();
    const g = bank.GUIDE[id] || {}; const items = bank.inTopic(id); const best = ACP.progress('web').best['t-' + id];
    const ord = wOrder(), at = ord.indexOf(id), pv = ord[at - 1], nx = ord[at + 1];
    const prev = pv ? `<a class="btn btn-quiet btn-small" href="#/web/t/${pv}">${ACP.icon('left')}${esc(L(bank.TOPICS[pv]))}</a>` : '<span></span>';
    const next = nx ? `<a class="btn btn-quiet btn-small" href="#/web/t/${nx}">${esc(L(bank.TOPICS[nx]))}${ACP.icon('right')}</a>` : '<span></span>';
    const ch = bank.CHAPTERS.find(c => c.topics.includes(id));
    main().innerHTML = `<div class="page subj hy-topic" style="--subj: var(--c-web)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name), '#/web'], [L(name)]])}
      <header class="page-head"><h1 tabindex="-1">${swatch('web')}${esc(L(name))}</h1><p class="lead">${esc(L(ch.name))} · ${esc(t('hyItems', { n: items.length }))}${best != null ? ' · ' + esc(t('colBest')) + ': ' + best : ''}</p></header>
      <div class="hy-topic-grid">
        <div class="hy-rule-col"><article class="rule-card math-theory" aria-labelledby="thH">
          <h2 id="thH">${esc(t('mathTheory'))}</h2>
          ${g.eli5 ? `<p class="eli5"><span class="tag">${esc(t('mathEli5'))}</span> ${ACP.rich(L(g.eli5))}</p>` : ''}
          ${g.formal ? `<div class="formal"><h3>${esc(t('cFormal'))}</h3><ul>${g.formal.map(x => `<li>${ACP.rich(L(x))}</li>`).join('')}</ul></div>` : ''}
          ${g.code ? `<h3>${esc(t('pyExample'))}</h3><pre class="code"><code>${ACP.hl(g.code, g.lang)}</code></pre><p><a class="reg-link" href="#/web/play/${id}">${esc(t('webTryIt'))} ${ACP.icon('right')}</a></p>` : ''}
          ${g.traps ? `<div class="traps"><h3>${esc(t('mathTraps'))}</h3><ul>${g.traps.map(x => `<li>${ACP.rich(L(x))}</li>`).join('')}</ul></div>` : ''}
        </article><nav class="phys-pager" aria-label="${esc(t('physSection'))}">${prev}${next}</nav></div>
        <aside class="hy-quiz-col" aria-labelledby="qzH"><h2 id="qzH">${esc(t('hyQuiz'))}</h2><p class="muted">${esc(t('physQuizLead', { n: Math.min(items.length, 12) }))}</p>
          <div class="page-actions"><button type="button" class="btn btn-primary btn-large" id="qStart">${esc(t('hyStart'))}${ACP.icon('right')}</button></div></aside>
      </div></div>`;
    document.getElementById('qStart').addEventListener('click', () => {
      const ids = leastSeen('web', items, 12).map(q => q.id);
      ACP.store.set('web-run-t-' + id, { ids, seed: newSeed() }); ACP.store.del('exam-web-t-' + id); location.hash = `#/web/t/${id}/quiz`;
    });
  }
  function pageWebQuiz(sub, key, back, label) {
    const bank = wBank(); const run = ACP.store.get('web-run-' + key, null);
    if (!run || !run.ids.length) { location.replace(back); return; }
    const Q = bank.practice(run.ids, run.seed); const st = ACP.examState('web', key); if (!st) markSeen('web', Q);
    const topic = key.startsWith('t-') ? key.slice(2) : null;
    cleanup = ACP.renderExam(main(), {
      subj: sub, key, label, questions: Q, minutes: null, mode: st ? st.mode : 'practice', notice: wRules(), onRecord: wRecord(Q), onCheck: wCheck(Q),
      countScore: true, bestKey: topic ? 't-' + topic : null, backHash: back, backLabel: t('mathBack'), topicHref: tp => '#/web/t/' + tp,
      retakeLabel: t('hyAnotherSet'),
      onRetake: () => { leave(); const ids = topic ? leastSeen('web', bank.inTopic(topic), 12).map(q => q.id) : wWrong().filter(id => bank.byId[id]).slice(0, 20);
        if (!ids.length) { ACP.toast(t('mathNoMistakes')); location.hash = back; return; }
        ACP.store.set('web-run-' + key, { ids, seed: newSeed() }); ACP.store.del('exam-web-' + key); route(); }
    });
  }
  function pageWebMistakes(sub) {
    const ids = wWrong().filter(id => wBank().byId[id]);
    const run = ACP.store.get('web-run-mistakes', null); const st = ACP.examState('web', 'mistakes');
    if (!run || (st && st.done) || !st) { if (!ids.length) { ACP.toast(t('mathNoMistakes')); location.replace('#/web'); return; } ACP.store.set('web-run-mistakes', { ids: ids.slice(0, 20), seed: newSeed() }); if (st && st.done) ACP.store.del('exam-web-mistakes'); }
    pageWebQuiz(sub, 'mistakes', '#/web', t('mathMistakes'));
  }
  /* Live editor: HTML with <style>, previewed in a sandboxed frame (scripts do not run there). Starts from a topic's example. */
  function pageWebPlay(sub, from) {
    const bank = wBank(); const g = from && bank.GUIDE[from];
    const start = g && g.code ? (g.lang === 'css' ? `<style>\n${g.code}\n</style>\n\n<h2 class="title">Title</h2>\n<p>Text</p>\n<div class="circle animation"></div>` : g.code) : ACP.store.get('web-play', '<style>\n  h1 { color: crimson; }\n</style>\n\n<h1>Hello</h1>\n<p>Edit the code: the preview updates by itself.</p>');
    const opts = Object.keys(bank.GUIDE).filter(k => bank.GUIDE[k].code);
    main().innerHTML = `<div class="page subj web-play" style="--subj: var(--c-web)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name), '#/web'], [t('webPlay')]])}
      <header class="page-head"><h1 tabindex="-1">${swatch('web')}${esc(t('webPlay'))}</h1><p class="lead">${esc(t('webPlayLead'))}</p></header>
      <div class="wp-bar"><label class="grp-pick"><span>${esc(t('webStart'))}</span><select id="wpFrom"><option value="">—</option>${opts.map(k => `<option value="${k}"${k === from ? ' selected' : ''}>${esc(L(bank.TOPICS[k]))}</option>`).join('')}</select></label></div>
      <div class="wp-grid"><div><label class="sr-only" for="wpCode">${esc(t('webCode'))}</label><textarea id="wpCode" class="answer mono wp-code" rows="18" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(start)}</textarea></div>
        <div class="web-prev"><div class="web-prev-head">${esc(t('webPreview'))}</div><iframe id="wpOut" class="web-frame wp-frame" sandbox="" title="${esc(t('webPreview'))}"></iframe></div></div>
      <p class="hy-note">${esc(t('webPlayNote'))}</p></div>`;
    const ta = document.getElementById('wpCode'), out = document.getElementById('wpOut'); let tm = null;
    const draw = () => { tm = null; out.srcdoc = ta.value; ACP.store.set('web-play', ta.value); };
    ta.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(draw, 300); });
    ta.addEventListener('keydown', e => { if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } });
    document.getElementById('wpFrom').addEventListener('change', e => { location.hash = '#/web/play' + (e.target.value ? '/' + e.target.value : ''); });
    out.srcdoc = ta.value; cleanup = () => { if (tm) { clearTimeout(tm); ACP.store.set('web-play', ta.value); } }; // typed just before leaving: keep it
  }
  /* Number converter: any base in, every base out, with the working shown the way the exam expects it. */
  function pageCConvert(sub) {
    const saved = ACP.store.get('c-conv', { x: '-42', base: 'dec', w: 8, signed: true });
    main().innerHTML = `<div class="page subj c-conv" style="--subj: var(--c-c)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name), '#/c'], [t('cConv')]])}
      <header class="page-head"><h1 tabindex="-1">${swatch('c')}${esc(t('cConv'))}</h1><p class="lead">${esc(t('cConvLead'))}</p></header>
      <form class="conv-form" id="cvF" novalidate>
        <label class="conv-field"><span>${esc(t('cConvNum'))}</span><input id="cvX" class="answer-line mono" type="text" value="${esc(saved.x)}" spellcheck="false" autocapitalize="off" autocomplete="off"></label>
        <label class="conv-field"><span>${esc(t('cConvFrom'))}</span><select id="cvB">${[['dec', 'cDec'], ['bin', 'cBin'], ['hex', 'cHex'], ['oct', 'cOct']].map(([v, k]) => `<option value="${v}"${saved.base === v ? ' selected' : ''}>${esc(t(k))}</option>`).join('')}</select></label>
        <label class="conv-field"><span>${esc(t('cConvWidth'))}</span><select id="cvW">${[8, 16].map(w => `<option value="${w}"${saved.w === w ? ' selected' : ''}>${esc(t('cBits', { n: w }))}</option>`).join('')}</select></label>
        <label class="conv-check"><input id="cvS" type="checkbox"${saved.signed ? ' checked' : ''}> <span>${esc(t('cConvSigned'))}</span></label>
      </form>
      <div id="cvOut" aria-live="polite"></div>
      <p class="hy-note">${esc(t('cConvNote'))}</p>
    </div>`;
    const $ = id => document.getElementById(id);
    const draw = () => {
      const x = $('cvX').value, base = $('cvB').value, w = +$('cvW').value, signed = $('cvS').checked;
      ACP.store.set('c-conv', { x, base, w, signed });
      $('cvOut').innerHTML = convOut(x, base, w, signed);
    };
    ['cvX', 'cvB', 'cvW', 'cvS'].forEach(id => $(id).addEventListener(id === 'cvX' ? 'input' : 'change', draw));
    $('cvF').addEventListener('submit', e => e.preventDefault());
    draw();
  }
  function convOut(x, base, w, signed) {
    const U = cBank().util; const lo = signed ? -(2 ** (w - 1)) : 0, hi = signed ? 2 ** (w - 1) - 1 : 2 ** w - 1;
    if (!String(x).trim()) return '';
    let v = base === 'dec' ? U.parseDec(x) : base === 'hex' ? U.parseHex(x) : base === 'oct' ? U.parseOct(x) : (U.parseBin(x) != null ? parseInt(U.parseBin(x), 2) : null);
    if (v == null || !isFinite(v)) return `<p class="conv-err" role="alert">${esc(t('cConvBad', { b: t({ dec: 'cDec', bin: 'cBin', hex: 'cHex', oct: 'cOct' }[base]).toLowerCase() }))}</p>`;
    if (base !== 'dec' && v > 2 ** w - 1) return `<p class="conv-err" role="alert">${esc(t('cConvWide', { n: w }))}</p>`;
    if (base !== 'dec' && signed && v >= 2 ** (w - 1)) v -= 2 ** w;      // the bit pattern read as two's complement
    if (v < lo || v > hi) return `<p class="conv-err" role="alert">${esc(t('cConvRange', { lo: String(lo).replace('-', '−'), hi, n: w, s: t(signed ? 'cSigned' : 'cUnsigned') }))}</p>`;
    const bits = U.binW(v, w), u = U.mod(v, w);
    const res = [[t('cDec'), String(v).replace('-', '−')], [t('cBin'), U.g4(bits)], [t('cHex'), U.HEX(u)], [t('cOct'), u.toString(8)]];
    const ws = bits.split('').map((b, k) => (signed && k === 0 ? -1 : 1) * 2 ** (w - 1 - k));
    const wTable = `<div class="conv-scroll"><table class="table bit-table"><caption>${esc(t('cWeights'))}</caption><tbody>
      <tr><th scope="row">${esc(t('cWeight'))}</th>${ws.map((x, k) => `<td class="${k % 4 === 0 && k ? 'nib' : ''}">${String(x).replace('-', '−')}</td>`).join('')}</tr>
      <tr><th scope="row">${esc(t('cBit'))}</th>${bits.split('').map((b, k) => `<td class="${b === '1' ? 'on' : ''}${k % 4 === 0 && k ? ' nib' : ''}">${b}</td>`).join('')}</tr></tbody></table></div>
      <p class="conv-sum">${esc(U.sumLine(bits, signed))} = ${esc(String(v).replace('-', '−'))}</p>`;
    let steps = '';
    if (v >= 0) {
      const rows = []; let n = v; if (!n) rows.push([0, 0, 0]); while (n > 0) { rows.push([n, Math.floor(n / 2), n % 2]); n = Math.floor(n / 2); }
      steps = `<h3>${esc(t('cStepDiv'))}</h3><div class="conv-scroll"><table class="table div-table"><thead><tr><th scope="col">n</th><th scope="col">n : 2</th><th scope="col">${esc(t('cRem'))}</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td><b>${r[2]}</b></td></tr>`).join('')}</tbody></table></div>
        <p>${esc(t('cStepUp', { r: v.toString(2), w, b: U.g4(bits) }))}</p>`;
    } else {
      const p = U.binW(-v, w), inv = p.split('').map(b => b === '1' ? '0' : '1').join('');
      steps = `<h3>${esc(t('cStepTwos'))}</h3><ol class="algo conv-twos">
        <li>${esc(t('cTwos1', { a: -v }))} <code>${U.g4(p)}</code></li><li>${esc(t('cTwos2'))} <code>${U.g4(inv)}</code></li><li>${esc(t('cTwos3'))} <code>${U.g4(bits)}</code></li></ol>`;
    }
    const nib = U.g4(bits).split(' '), tri = U.g3(u.toString(2).padStart(Math.ceil(w / 3) * 3, '0')).split(' ');
    const hexRow = `<h3>${esc(t('cStepHex'))}</h3><div class="conv-groups">${nib.map(g => `<span class="grp"><code>${g}</code><b>${parseInt(g, 2).toString(16).toUpperCase()}</b></span>`).join('')}</div>
      <h3>${esc(t('cStepOct'))}</h3><div class="conv-groups">${tri.map(g => `<span class="grp"><code>${g}</code><b>${parseInt(g, 2).toString(8)}</b></span>`).join('')}</div>`;
    return `<dl class="conv-res">${res.map(([k, x]) => `<div><dt>${esc(k)}</dt><dd><code>${esc(x)}</code></dd></div>`).join('')}</dl>
      <section class="block conv-work" aria-label="${esc(t('cWork'))}">${steps}${wTable}${hexRow}</section>`;
  }
  /* The section method, with the four worked examples drawn step by step. */
  function pageMathSections(sub) {
    const bank = mBank();
    const ex = [['g-sec-box-par-aa1-0', T2('Զուգահեռանիստ, $\\alpha \\parallel AA_1$', 'Parallelepiped, $\\alpha \\parallel AA_1$')], ['g-sec-box-b1mn-0', T2('Զուգահեռանիստ, $(B_1MN)$ հարթություն', 'Parallelepiped, plane $(B_1MN)$')],
      ['g-sec-tet-mid-dac-0', T2('Քառանիստ, $\\alpha \\parallel (DAC)$', 'Tetrahedron, $\\alpha \\parallel (DAC)$')], ['g-sec-cube-pent-0', T2('Խորանարդ, հետքերի մեթոդ', 'Cube, the trace method')]].filter(e => bank.byId[e[0]]);
    const algo = ['mathA1', 'mathA2', 'mathA3', 'mathA4', 'mathA5', 'mathA6', 'mathA7'];
    main().innerHTML = `<div class="page subj" style="--subj: var(--c-math)">
      ${crumbs([[t('navHome'), '#/'], [L(sub.name), '#/math'], [t('mathAlgo')]])}
      <header class="page-head"><h1 tabindex="-1">${swatch('math')}${esc(t('mathAlgo'))}</h1><p class="lead">${esc(t('mathAlgoLead'))}</p></header>
      <ol class="algo">${algo.map(k => `<li>${ACP.rich(t(k))}</li>`).join('')}</ol>
      ${ex.map(([id, title], n) => { const q = bank.byId[id];
        return `<section class="block walk" data-walk="${n}" aria-labelledby="wH${n}"><div class="block-head"><h2 id="wH${n}">${n + 1}. ${ACP.rich(L(title))}</h2></div>
          <div class="walk-grid"><figure class="fig-wrap">${ACP.math.figure(q.fig)}</figure>
          <div><p class="walk-q">${ACP.rich(L(q.q))}</p><ol class="sol-steps walk-steps">${q.steps.concat([q.parts[1].why, q.parts[2].why]).map(x => `<li hidden>${ACP.rich(L(x))}</li>`).join('')}</ol>
          <div class="btn-row"><button type="button" class="btn btn-small" data-walk-next="${n}">${esc(t('nextStep'))}${ACP.icon('right')}</button><button type="button" class="btn btn-small btn-quiet" data-walk-all="${n}">${esc(t('showAll'))}</button></div></div></div></section>`; }).join('')}
    </div>`;
    const show = (n, all) => {
      const w = main().querySelector(`[data-walk="${n}"]`); const steps = Array.from(w.querySelectorAll('.walk-steps li'));
      const shown = all ? steps.length : Math.min(steps.length, steps.filter(li => !li.hidden).length + 1);
      steps.forEach((li, k) => { const was = li.hidden; li.hidden = k >= shown; if (was && !li.hidden) { li.classList.add('is-new'); setTimeout(() => li.classList.remove('is-new'), 600); } });
      const lines = Array.from(w.querySelectorAll('.fig-sline')); const vis = Math.round(lines.length * shown / steps.length);
      lines.forEach((l, k) => l.classList.toggle('is-off', k >= vis)); const poly = w.querySelector('.fig-sect'); if (poly) poly.classList.toggle('is-off', vis < lines.length);
      const b = w.querySelector('[data-walk-next]'); b.disabled = shown >= steps.length;
    };
    ex.forEach((e, n) => { const w = main().querySelector(`[data-walk="${n}"]`); w.querySelectorAll('.fig-sline').forEach(l => l.classList.add('is-off')); const pg = w.querySelector('.fig-sect'); if (pg) pg.classList.add('is-off'); show(n, false); });
    main().addEventListener('click', onWalk);
    function onWalk(e) { const b = e.target.closest('[data-walk-next],[data-walk-all]'); if (!b) return; show(+(b.dataset.walkNext || b.dataset.walkAll), !!b.dataset.walkAll); }
    cleanup = () => main().removeEventListener('click', onWalk);
    ACP.typeset(main());
  }
  const T2 = (hy, en) => ({ hy, en });

  /* ---------- settings ---------- */
  /* ================= Study tools: weak topics, all mistakes, exam calendar, flashcards ================= */
  /* Where a topic is taught: its theory page, or the subject page. */
  function topicHref(sub, k) {
    if (sub.kind === 'c' || sub.kind === 'phys' || sub.kind === 'math' || sub.kind === 'web') return `#/${sub.id}/t/${k}`;
    if (sub.kind === 'hy') return k === 'mixed' ? '#/armenian' : '#/armenian/t/' + k;
    if (sub.id === 'python' && ACP.banks.pylessons) return '#/python/t/' + k;
    return '#/' + sub.id;
  }
  /* Topics under 80%, weakest first; a topic needs at least 20 points of answers to count. */
  function weakTopics(ids) {
    const out = [];
    ids.forEach(id => {
      const sub = ACP.subject(id); if (!sub || !sub.ready) return; const names = sub.topics || {}; const st = ACP.topicStats(id);
      Object.keys(st).forEach(k => { const x = st[k]; if (x.m < 20 || !names[k]) return; const pct = Math.round(100 * x.e / x.m); if (pct < 80) out.push({ sub, k, name: L(names[k]), pct, m: x.m }); });
    });
    return out.sort((a, b) => a.pct - b.pct || b.m - a.m);
  }
  function weakHTML(list, n, showSubj) {
    return `<ol class="weak-list">${list.slice(0, n).map(w => `<li style="--subj: var(--c-${w.sub.id})"><a class="reg-link" href="${topicHref(w.sub, w.k)}">${showSubj ? `${swatch(w.sub.id)}<span class="muted">${esc(L(w.sub.short || w.sub.name))} · </span>` : ''}${esc(w.name)}</a>
      <span class="weak-bar" aria-hidden="true"><span style="width:${Math.max(3, w.pct)}%"></span></span><b class="weak-pct">${w.pct}%</b></li>`).join('')}</ol>`;
  }
  /* A subject page's block: shown only when there is something to say. */
  function weakBlock(id) {
    const list = weakTopics([id]); if (!list.length) return '';
    return `<section class="block" aria-labelledby="wkH"><div class="block-head"><h2 id="wkH">${esc(t('weakTitle'))}</h2></div><p class="muted">${esc(t('weakLead'))}</p>${weakHTML(list, 3, false)}</section>`;
  }

  /* ---------- mistakes of every subject ---------- */
  /* Each subject that keeps a list of wrongly answered questions: how to find the question and where to retry. */
  const MISTAKES = {
    math: { list: () => mWrong(), byId: id => mBank().byId[id], retry: '#/math/mistakes' },
    physics: { list: () => pWrong(), byId: id => pBank().byId[id], retry: '#/physics/mistakes' },
    c: { list: () => cWrong(), byId: id => cBank().byId[id], retry: '#/c/mistakes' },
    web: { list: () => wWrong(), byId: id => wBank().byId[id], retry: '#/web/mistakes' },
    os: { list: () => ACP.store.get('os-wrong', []), byId: id => osItem(id), retry: '#/os/mistakes' },
    python: { list: () => ACP.store.get('python-wrong', []), byId: id => ACP.banks.pylessons && ACP.banks.pylessons.byId[id], retry: '#/python/mistakes' },
    armenian: { list: () => ACP.store.get('armenian-wrong', []), byId: id => ACP.banks.armenian.byId[id] || ACP.banks.armenian.build({ ids: [id], seed: 1 })[0], retry: '#/armenian/retry-all' }
  };
  /* OS questions in the engine's shape (the right option is first in the bank, so shuffle it). */
  function osItem(id, r) {
    const b = ACP.banks.os; let x = b.MC.find(q => q.id === id);
    if (x) { const order = ACP.shuffle([0, 1, 2, 3], r || ACP.rng(7)); return { id: x.id, type: 'mc', section: 'mc', topic: x.topic, q: x.q, code: x.code, lang: x.code ? 'c' : undefined, o: order.map(k => x.o[k]), a: order.indexOf(0), why: x.why, mono: x.mono }; }
    x = b.SHORT.find(q => q.id === id); if (x) return Object.assign({ type: 'short', section: 'short' }, x);
    x = b.PROB.find(q => q.id === id); if (x) return Object.assign({ type: 'problem', section: 'problem', lang: 'text' }, x);
    return null;
  }
  /* For the plain exam pages (Python, OS): remember the questions answered wrong, forget them once right. */
  function wrongRecorder(subj, Q) {
    const key = subj + '-wrong';
    return (st, scores) => { const w = new Set(ACP.store.get(key, []));
      Q.forEach((q, i) => { if (!q.id || scores[i].pending) return; if (scores[i].ok) w.delete(q.id); else if (scores[i].answered || st.done) w.add(q.id); });
      ACP.store.set(key, Array.from(w)); };
  }
  function wrongChecker(subj, Q) {
    const key = subj + '-wrong';
    return (i, sc) => { if (sc.pending || !Q[i].id) return; const w = new Set(ACP.store.get(key, [])); if (sc.ok) w.delete(Q[i].id); else w.add(Q[i].id); ACP.store.set(key, Array.from(w)); };
  }
  function mistakeCount(id) { const m = MISTAKES[id]; if (!m) return 0; try { return m.list().filter(x => m.byId(x)).length; } catch (e) { return 0; } }
  function pageAllMistakes() {
    const subs = mySubjects().filter(s => s.ready && MISTAKES[s.id]);
    const blocks = subs.map(sub => {
      const m = MISTAKES[sub.id]; const items = m.list().map(id => m.byId(id)).filter(Boolean); if (!items.length) return '';
      const by = {}; items.forEach(q => { const k = q.topic != null ? String(q.topic) : '_'; (by[k] = by[k] || []).push(q); });
      const names = sub.topics || {};
      const rows = Object.keys(by).sort((a, b) => by[b].length - by[a].length).map(k => `<tr><th scope="row">${names[k] ? `<a class="reg-link" href="${topicHref(sub, k)}">${esc(L(names[k]))}</a>` : `<span class="muted">${esc(t('mixOther'))}</span>`}</th><td class="num">${by[k].length}</td></tr>`).join('');
      return `<section class="block" style="--subj: var(--c-${sub.id})" aria-labelledby="am-${sub.id}"><div class="block-head"><h2 id="am-${sub.id}">${swatch(sub.id)}${esc(L(sub.name))} · ${items.length}</h2>
        <a class="btn btn-primary btn-small" href="${m.retry}">${ACP.icon('reset')}${esc(t('retryN', { n: Math.min(items.length, 20) }))}</a></div>
        <table class="table am-table"><thead><tr><th scope="col">${esc(t('physSection'))}</th><th scope="col" class="num">${esc(t('amCount'))}</th></tr></thead><tbody>${rows}</tbody></table></section>`;
    }).join('');
    main().innerHTML = `<div class="page">
      ${crumbs([[t('navHome'), '#/'], [t('amTitle')]])}
      <header class="page-head"><h1 tabindex="-1">${esc(t('amTitle'))}</h1><p class="lead">${esc(t('amLead'))}</p></header>
      ${blocks || `<p class="empty">${esc(t('amEmpty'))}</p>`}
    </div>`;
  }
  /* Retry the wrong questions of Python or OS as a practice quiz. */
  function pageWrongQuiz(sub) {
    const m = MISTAKES[sub.id]; const key = 'mistakes';
    let run = ACP.store.get(sub.id + '-run-mistakes', null); const st = ACP.examState(sub.id, key);
    if (!run || !st || st.done) { const ids = m.list().filter(id => m.byId(id)); if (!ids.length) { ACP.toast(t('mathNoMistakes')); location.replace('#/mistakes'); return; } run = { ids: ids.slice(0, 20), seed: newSeed() }; ACP.store.set(sub.id + '-run-mistakes', run); if (st && st.done) ACP.store.del('exam-' + sub.id + '-' + key); }
    const r = ACP.rng(run.seed); const items = ACP.shuffle(run.ids.map(id => sub.id === 'os' ? osItem(id, r) : m.byId(id)).filter(Boolean), r);
    const Q = items.map(q => Object.assign({}, q, { pts: 100 / items.length, lang: q.lang || (sub.id === 'python' ? 'py' : q.lang) }));
    cleanup = ACP.renderExam(main(), {
      subj: sub, key, label: t('mathMistakes'), questions: Q, minutes: null, mode: st && !st.done ? st.mode : 'practice', typeset: false,
      onRecord: wrongRecorder(sub.id, Q), onCheck: wrongChecker(sub.id, Q), countScore: true, backHash: '#/mistakes', backLabel: t('amTitle'),
      retakeLabel: t('hyAnotherSet'), onRetake: () => { leave(); ACP.store.del(sub.id + '-run-mistakes'); ACP.store.del('exam-' + sub.id + '-' + key); route(); }
    });
  }

  /* ---------- exam calendar ---------- */
  function groupPicker(id) {
    const cur = ACP.settings().group || '';
    return `<label class="grp-pick"><span>${esc(t('calGroup'))}</span><select id="${id}"><option value=""${cur ? '' : ' selected'}>${esc(t('calPick'))}</option>${Object.keys(ACP.GROUPS).map(g => `<option value="${esc(g)}"${cur === g ? ' selected' : ''}>${esc(g)}</option>`).join('')}<option value="other"${cur === 'other' ? ' selected' : ''}>${esc(t('calOther'))}</option></select></label>`;
  }
  function bindGroup(id, after) { const el = document.getElementById(id); if (el) el.addEventListener('change', () => { ACP.saveSettings({ group: el.value || null }); if (ACP.cloud && ACP.cloud.status === 'in') ACP.cloud.saveProfile({ grp: el.value || null }).catch(() => {}); ACP.toast(t('saved')); after(); }); }
  const kindLine = e => [e.k ? t('calK_' + e.k) : '', e.h ? t(e.h === 1 ? 'calHour1' : 'calHour', { h: e.h }) : ''].filter(Boolean).join(' · ');
  function calendarHTML() {
    const g = ACP.settings().group;
    const subs = mySubjects();
    let body;
    if (!g) body = `<p class="muted">${esc(t('calNoGroup'))}</p>`;
    else if (g === 'other' || !ACP.GROUPS[g]) body = `<p class="muted">${esc(t('calOtherNote'))}</p>`;
    else {
      const evs = ACP.groupEvents(g).filter(e => subs.some(s => s.id === e.id)).map(e => Object.assign({ s: ACP.subject(e.id), n: ACP.daysUntil(e.d) }, e)).sort((a, b) => a.d.localeCompare(b.d) || (a.h || 0) - (b.h || 0));
      const soon = subs.filter(s => !evs.some(e => e.id === s.id));
      const next = evs.find(e => e.n >= 0);
      body = (next ? countdownHTML(next.s, next.d, g, next) : '') + (evs.length ? `<table class="table cal-table"><tbody>${evs.map(e => { const n = e.n, s = e.s;
        const when = n < 0 ? `<span class="muted">${esc(t('calPast'))}</span>` : n === 0 ? `<b class="cal-today">${esc(t('calToday'))}</b>` : `<b>${esc(t('calDays', { n }))}</b>`;
        return `<tr class="${e === next ? 'is-next' : ''}${n < 0 ? ' is-past' : ''}" style="--subj: var(--c-${s.id})"><td class="cal-date">${esc(ACP.fmtDate(e.d + 'T12:00:00', true))}</td><th scope="row">${swatch(s.id)}${s.ready ? `<a class="reg-link" href="#/${s.id}">${esc(L(s.name))}</a>` : esc(L(s.name))}<span class="cal-kind">${esc(kindLine(e))}</span></th><td class="num">${when}</td></tr>`; }).join('')}</tbody></table>` : '')
        + (soon.length ? `<p class="cal-soon">${esc(t(soon.length === 1 ? 'calSoon1' : 'calSoonN', { s: soon.map(s => L(s.short || s.name)).join(', ') }))}</p>` : '');
    }
    return `<section class="block cal" aria-labelledby="calH"><div class="block-head"><h2 id="calH">${esc(t('calTitle'))}</h2>${groupPicker('calGrp')}</div>${body}</section>`;
  }


  /* The next exam in big numbers, and a study plan for the days until it.
     The plan is made from the subject's topics: weakest first, then the ones not tried yet; the last day is a full rehearsal.
     It is made again every day from the latest results; the ticks are kept per day. */
  const HY_WD = ['կիրակի', 'երկուշաբթի', 'երեքշաբթի', 'չորեքշաբթի', 'հինգշաբթի', 'ուրբաթ', 'շաբաթ'];
  const isoPlus = n => new Date(Date.parse(ACP.today()) + n * 864e5).toISOString().slice(0, 10);
  function dayLabel(iso, i) {
    if (i === 0) return t('planToday'); if (i === 1) return t('planTomorrow');
    const d = new Date(iso + 'T12:00:00Z'); const wd = ACP.lang() === 'hy' ? HY_WD[d.getUTCDay()] : d.toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
    return wd + ', ' + ACP.fmtDate(iso + 'T12:00:00', true);
  }
  function studyPlan(sub, d) {
    const names = sub.topics || {}; const st = ACP.topicStats(sub.id); const keys = Object.keys(names);
    const sc = k => st[k] && st[k].m >= 1 ? st[k].e / st[k].m : null;
    const order = keys.filter(k => sc(k) != null && sc(k) < 0.8).sort((a, b) => sc(a) - sc(b))
      .concat(keys.filter(k => sc(k) == null), keys.filter(k => sc(k) != null && sc(k) >= 0.8).sort((a, b) => sc(a) - sc(b)));
    const studyDays = Math.max(0, d - 1);
    const per = studyDays && order.length ? Math.min(3, Math.ceil(order.length / studyDays)) : 0;
    const days = []; let ti = 0;
    for (let i = 0; i < d; i++) {
      const tasks = [];
      if (i === d - 1) {
        tasks.push({ text: t('planFull'), href: '#/' + sub.id });
        tasks.push({ text: t('planMistakes'), href: '#/mistakes' });
        if (DECKS.includes(sub.id)) tasks.push({ text: t('planCards'), href: '#/cards/' + sub.id });
      } else {
        for (let j = 0; j < per; j++) { const k = order[ti++ % order.length]; const p = sc(k); tasks.push({ text: L(names[k]) + (p != null ? ` · ${Math.round(p * 100)}%` : ''), href: topicHref(sub, k) }); }
        if (i % 3 === 2) tasks.push({ text: t('planPaper'), href: '#/' + sub.id });
      }
      days.push({ iso: isoPlus(i), i, tasks });
    }
    return days;
  }
  function countdownHTML(sub, date, group, ev) {
    const d = ACP.daysUntil(date); const done = ACP.store.get('plan', {});
    const num = d === 0 ? `<b class="cd-today">${esc(t('calToday'))}</b>` : `<b>${d}</b><span>${esc(t(d === 1 ? 'cdDay' : 'cdDays'))}</span>`;
    let plan = '';
    if (d === 0) plan = `<p class="cd-luck">${esc(t('cdLuck'))}</p>`;
    else if (sub.ready) {
      const days = studyPlan(sub, d); const shown = days.slice(0, 7);
      plan = `<details class="plan"${d <= 7 ? ' open' : ''}><summary>${esc(t('planTitle'))}</summary>
        <ol class="plan-list">${shown.map(x => { const id = sub.id + '|' + x.iso; const on = !!done[id];
          return `<li class="plan-day${on ? ' is-done' : ''}${x.i === 0 ? ' is-today' : ''}"><label class="plan-check"><input type="checkbox" data-plan="${esc(id)}"${on ? ' checked' : ''}><span>${esc(dayLabel(x.iso, x.i))}</span></label>
            <ul class="plan-tasks">${x.tasks.map(k => `<li><a href="${k.href}">${esc(k.text)}</a></li>`).join('')}</ul></li>`; }).join('')}</ol>
        <p class="muted plan-note">${esc(t(days.length > 7 ? 'planMore' : 'planNote'))}</p></details>`;
    } else plan = `<p class="muted">${esc(t('opensLater'))}</p>`;
    return `<div class="cd" style="--subj: var(--c-${sub.id})"><div class="cd-num">${num}</div>
      <div class="cd-text"><p class="cd-k">${esc(t('cdNext', { g: group }))}</p><p class="cd-s">${swatch(sub.id)}${sub.ready ? `<a href="#/${sub.id}">${esc(L(sub.name))}</a>` : esc(L(sub.name))}</p><p class="muted">${esc(dayLabel(date, 99))}${ev && kindLine(ev) ? ' · ' + esc(kindLine(ev)) : ''}</p></div></div>${plan}`;
  }
  function bindPlan() {
    main().querySelectorAll('[data-plan]').forEach(cb => cb.addEventListener('change', () => {
      const all = ACP.store.get('plan', {}); if (cb.checked) all[cb.dataset.plan] = 1; else delete all[cb.dataset.plan];
      // keep only this year's ticks small: drop days that are over
      Object.keys(all).forEach(k => { if (k.split('|')[1] < isoPlus(-30)) delete all[k]; });
      ACP.store.set('plan', all); cb.closest('.plan-day').classList.toggle('is-done', cb.checked);
      if (cb.checked) ACP.toast(t('planDone'), 'good');
    }));
  }

  /* ---------- progress chart: the mock papers of a subject over time, oldest first ---------- */
  function progressChart(id) {
    const sub = ACP.subject(id);
    const all = ACP.progress(id).attempts.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const at = (sub.kind === 'hy' ? all : all.filter(a => /^\d+$/.test(a.key) || a.key === 'fresh')).slice(-20);
    if (!at.length) return `<p class="empty">${esc(t(sub.kind === 'hy' ? 'progEmptyQuiz' : 'progEmpty'))}</p>`;
    const W = Math.round(Math.max(300, Math.min(720, (main().clientWidth || 720) - 40))), H = 200, pl = 34, pr = 18, pt = 18, pb = 28;
    const iw = W - pl - pr, ih = H - pt - pb;
    const P = at.map((a, k) => ({ a, x: +(pl + (at.length === 1 ? iw / 2 : k * iw / (at.length - 1))).toFixed(1), y: +(pt + ih - a.score * ih / 100).toFixed(1) }));
    const sum = l => l.reduce((s, a) => s + a.score, 0), last = at[at.length - 1].score, best = Math.max(...at.map(a => a.score));
    const avg = Math.round(sum(at.slice(-5)) / Math.min(5, at.length)), diff = last - at[0].score;
    const tip = a => `${ACP.fmtDate(a.date, true)} · ${a.label} · ${a.score}`;
    const lab = (x, txt, anchor) => `<text x="${x}" y="${H - 8}" text-anchor="${anchor}" class="pc-x">${esc(txt)}</text>`;
    const lp = P[P.length - 1];
    return `<dl class="pc-stats"><div><dt>${esc(t('progLast'))}</dt><dd>${last}</dd></div><div><dt>${esc(t('progBest'))}</dt><dd>${best}</dd></div><div><dt>${esc(t('progAvg'))}</dt><dd>${avg}</dd></div>${at.length > 1 ? `<div><dt>${esc(t('progDiff'))}</dt><dd>${diff > 0 ? '+' : diff < 0 ? '−' : ''}${Math.abs(diff)}</dd></div>` : ''}</dl>
      <div class="pc-wrap" style="--subj: var(--c-${id})"><svg class="pc" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="${esc(t('progAria', { n: at.length, l: last, b: best }))}">
        ${[0, 50, 100].map(v => `<line x1="${pl}" x2="${W - pr}" y1="${pt + ih - v * ih / 100}" y2="${pt + ih - v * ih / 100}" class="${v ? 'pc-grid' : 'pc-axis'}"/><text x="${pl - 8}" y="${pt + ih - v * ih / 100 + 4}" text-anchor="end" class="pc-y">${v}</text>`).join('')}
        ${P.length > 1 ? `<polyline points="${P.map(p => p.x + ',' + p.y).join(' ')}" class="pc-line"/>` : ''}
        ${P.map((p, k) => `<circle cx="${p.x}" cy="${p.y}" r="4" class="pc-dot" data-k="${k}"/>`).join('')}
        <text x="${lp.x}" y="${lp.y - 10}" text-anchor="${P.length > 1 ? 'end' : 'middle'}" class="pc-n">${last}</text>
        ${lab(P[0].x, ACP.fmtDate(at[0].date, true), P.length > 1 ? 'start' : 'middle')}${P.length > 1 ? lab(lp.x, ACP.fmtDate(lp.a.date, true), 'end') : ''}
        ${P.map((p, k) => `<circle cx="${p.x}" cy="${p.y}" r="12" class="pc-hit" tabindex="0" data-k="${k}" data-px="${(100 * p.x / W).toFixed(1)}" data-py="${(100 * p.y / H).toFixed(1)}" data-tip="${esc(tip(p.a))}" aria-label="${esc(tip(p.a))}"/>`).join('')}
      </svg><div class="pc-tip" role="status" hidden></div></div>
      <details class="pc-table"><summary>${esc(t('progTable'))}</summary><table class="table"><thead><tr><th scope="col">${esc(t('colDate'))}</th><th scope="col">${esc(t('colVariant'))}</th><th scope="col" class="num">${esc(t('colScore'))}</th></tr></thead>
        <tbody>${at.slice().reverse().map(a => `<tr><td class="num">${ACP.fmtDate(a.date, true)}</td><td>${esc(a.label)}</td><td class="num"><b>${a.score}</b></td></tr>`).join('')}</tbody></table></details>`;
  }
  function chartHover(e) {
    const h = e.target.closest && e.target.closest('.pc-hit'); if (!h) return;
    const wrap = h.closest('.pc-wrap'), tip = wrap.querySelector('.pc-tip'), on = e.type === 'mouseover' || e.type === 'focusin';
    wrap.querySelectorAll('.pc-dot').forEach(d => d.classList.toggle('is-on', on && d.dataset.k === h.dataset.k));
    if (!on) { tip.hidden = true; return; }
    tip.textContent = h.dataset.tip; tip.style.left = h.dataset.px + '%'; tip.style.top = h.dataset.py + '%';
    tip.classList.toggle('is-l', +h.dataset.px < 20); tip.classList.toggle('is-r', +h.dataset.px > 80); tip.hidden = false;
  }

  /* ---------- keyboard shortcuts (press ?) ---------- */
  function openKeys() {
    const old = document.getElementById('keysDlg'); if (old) old.remove();
    const k = s => s.split(' + ').map(x => `<kbd>${esc(x)}</kbd>`).join(' + ');
    const groups = [
      [t('keysAll'), [['?', t('kHelp')], ['Esc', t('kClose')]]],
      [t('keysPaper'), [['1 – 6', t('kPick')], ['Enter', t('kEnter')], ['N', t('kNext')], ['P', t('kPrev')], ['Ctrl + Enter', t('kRun')], ['Tab', t('kTab')]]],
      [t('keysTerm'), [['Tab', t('kComplete')], ['↑ ↓', t('kHist')], ['Ctrl + L', t('kClear')]]],
      [t('keysCards'), [['Space', t('kFlip')], ['1 / ←', t('kNo')], ['2 / →', t('kYes')]]]
    ];
    const dlg = document.createElement('dialog'); dlg.id = 'keysDlg'; dlg.className = 'keys-dlg'; dlg.setAttribute('aria-labelledby', 'keysH');
    dlg.innerHTML = `<div class="dlg-head"><h2 id="keysH">${esc(t('keysTitle'))}</h2><button type="button" class="btn btn-quiet btn-small btn-icon" data-close aria-label="${esc(t('kClose'))}">${ACP.icon('cross')}</button></div>
      <div class="keys-grid">${groups.map(([h, rows]) => `<section><h3>${esc(h)}</h3><dl class="keys">${rows.map(([key, what]) => `<div><dt>${k(key)}</dt><dd>${esc(what)}</dd></div>`).join('')}</dl></section>`).join('')}</div>
      <p class="muted keys-mac">${esc(t('keysMac'))}</p>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
    dlg.addEventListener('close', () => dlg.remove());
    dlg.showModal(); dlg.querySelector('[data-close]').focus();
  }

  /* ---------- daily goal and streak ---------- */
  const HY_WD1 = ['Կ', 'Ե', 'Ե', 'Չ', 'Հ', 'Ու', 'Շ'];
  function goalHTML() {
    const s = ACP.streak();
    if (!s.goal) return '';
    const pct = Math.min(100, Math.round(100 * s.today / s.goal)), done = s.today >= s.goal;
    const wd = k => { const d = new Date(k + 'T12:00:00Z'); return ACP.lang() === 'hy' ? HY_WD1[d.getUTCDay()] : d.toLocaleDateString('en-GB', { weekday: 'narrow', timeZone: 'UTC' }); };
    return `<section class="block goal${done ? ' is-done' : ''}" aria-labelledby="glH"><div class="block-head"><h2 id="glH">${esc(t('goalTitle'))}</h2><a class="btn btn-quiet btn-small" href="#/settings#goal">${esc(t('goalChange'))}</a></div>
      <div class="goal-row">
        <div class="goal-today"><p class="goal-num"><b>${s.today}</b> / ${s.goal}</p><p class="muted">${esc(t(done ? 'goalMet' : 'goalLeft', { n: s.goal - s.today }))}</p>
          <span class="goal-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${s.goal}" aria-valuenow="${Math.min(s.today, s.goal)}" aria-label="${esc(t('goalTitle'))}"><span style="width:${pct}%"></span></span></div>
        <div class="goal-streak"><p class="goal-num"><b>${s.cur}</b> ${esc(t(s.cur === 1 ? 'goalDay' : 'goalDays'))}</p><p class="muted">${esc(t('goalStreak'))} · ${esc(t('goalBest', { n: s.best }))}</p></div>
        <ol class="goal-week" aria-label="${esc(t('goalWeek'))}">${s.week.map((d, j) => `<li class="${d.met ? 'is-met' : d.n ? 'is-some' : ''}${j === 6 ? ' is-today' : ''}" title="${esc(ACP.fmtDate(d.k + 'T12:00:00', true))}: ${d.n}"><span class="gw-dot" aria-hidden="true">${d.met ? ACP.icon('check') : ''}</span><span class="gw-d">${esc(wd(d.k))}</span><span class="sr-only">${esc(ACP.fmtDate(d.k + 'T12:00:00', true))}: ${d.n} / ${s.goal}</span></li>`).join('')}</ol>
      </div>
      <p class="muted goal-how">${esc(t('goalHow'))}</p></section>`;
  }

  /* ---------- flashcards (spaced repetition: boxes 0-4, a missed card goes back to box 0) ---------- */
  const BOX_DAYS = [0, 1, 3, 7, 16];
  const ansOf = q => q.acceptShow ? L(q.acceptShow)[0] : q.accept ? String(q.accept[0]) : '';
  /* Cards of a subject: {id, front, back} as HTML. Built from questions that have one short right answer. */
  function deck(id) {
    const card = (cid, front, back, extra) => ({ id: id + ':' + cid, front, back, topic: extra && extra.topic, lang: extra && extra.lang });
    const codeOf = q => q.code ? `<pre class="code"><code>${ACP.hl(q.code, q.lang || 'c')}</code></pre>` : '';
    const why = q => q.why ? `<p class="card-why">${ACP.rich(L(q.why))}</p>` : '';
    if (id === 'c') return cBank().ALL.filter(q => q.section === 'ns' || q.section === 'out').map(q => card(q.id, `<p>${ACP.rich(L(q.q))}</p>${codeOf(q)}`, `<p class="card-ans"><code>${esc(ansOf(q))}</code></p>${why(q)}`, q));
    if (id === 'physics') return pBank().ALL.filter(q => ['tf', 'blank', 'def'].includes(q.section)).map(q => card(q.id, `<p>${pRich(L(q.q))}</p>`, `<p class="card-ans">${q.section === 'tf' ? esc(L(q.o[q.a])) : q.section === 'def' ? pRich(L(q.ans)) : esc(ansOf(q))}</p>${why(q)}`, q));
    if (id === 'math') return mBank().ALL.filter(q => q.section === 'tf').map(q => card(q.id, `<p>${ACP.rich(L(q.q))}</p>`, `<p class="card-ans">${esc(L(q.o[q.a]))}</p>${why(q)}`, q));
    if (id === 'os') return ACP.banks.os.MC.map(q => card(q.id, `<p>${ACP.rich(L(q.q))}</p>${codeOf(q)}`, `<p class="card-ans">${ACP.rich(L(q.o[0]))}</p>${why(q)}`, q)).concat(ACP.banks.os.SHORT.map(q => card(q.id, `<p>${ACP.rich(L(q.q))}</p>`, `<p class="card-ans"><code>${esc(String(q.accept[0]))}</code></p>${why(q)}`, q)));
    if (id === 'armenian') return ACP.banks.armenian.ITEMS.filter(q => q.type === 'letter' && q.word && !/\[\?\]/.test(q.mark || '')).map(q => card(q.id, `<p class="card-word" lang="hy">${esc(q.prompt)}</p>`, `<p class="card-ans card-word" lang="hy">${esc(q.mark).replace(/\[([^\]]*)\]/g, '<b class="hy-ins is-good">$1</b>')}</p>`, { topic: q.topic, lang: 'hy' }));
    if (id === 'python' && ACP.banks.pylessons) return ACP.banks.pylessons.cards();
    if (id === 'web' && ACP.banks.web) return ACP.banks.web.cards();
    return [];
  }
  const DECKS = ['python', 'web', 'c', 'math', 'physics', 'os', 'armenian'];
  function cardState() { return ACP.store.get('cards', {}); }
  function deckStats(id) {
    const all = deck(id), st = cardState(), now = Date.now(); const o = { n: all.length, fresh: 0, due: 0, known: 0 };
    all.forEach(c => { const s = st[c.id]; if (!s) { o.fresh++; o.due++; return; } if (s.b >= 3) o.known++; if (now - s.t >= BOX_DAYS[s.b] * 864e5) o.due++; });
    return o;
  }
  function pageCards() {
    const subs = DECKS.map(ACP.subject).filter(s => s && s.ready && mySubjects().includes(s));
    main().innerHTML = `<div class="page">
      ${crumbs([[t('navHome'), '#/'], [t('cardsTitle')]])}
      <header class="page-head"><h1 tabindex="-1">${esc(t('cardsTitle'))}</h1><p class="lead">${esc(t('cardsLead'))}</p></header>
      <ul class="deck-list">${subs.map(s => { const d = deckStats(s.id); if (!d.n) return '';
        return `<li style="--subj: var(--c-${s.id})"><a class="deck" href="#/cards/${s.id}"><span class="deck-name">${swatch(s.id)}${esc(L(s.name))}</span>
          <span class="deck-meta">${esc(t('cardsN', { n: d.n }))} · ${esc(t('cardsDue', { n: d.due }))} · ${esc(t('cardsKnown', { n: d.known }))}</span>
          <span class="weak-bar" aria-hidden="true"><span style="width:${Math.round(100 * d.known / d.n)}%"></span></span></a></li>`; }).join('')}</ul>
      <p class="hy-note">${esc(t('cardsNote'))}</p>
    </div>`;
  }
  function pageCardRun(sub) {
    const all = deck(sub.id); if (!all.length) return pageNotFound();
    const st = cardState(), now = Date.now(), r = ACP.rng(newSeed());
    const due = all.filter(c => { const s = st[c.id]; return !s || now - s.t >= BOX_DAYS[s.b] * 864e5; });
    const pool = (due.length ? due : all).map(c => ({ c, s: st[c.id], k: r() }));
    pool.sort((a, b) => ((a.s ? a.s.b : 0) - (b.s ? b.s.b : 0)) || ((a.s ? a.s.t : 0) - (b.s ? b.s.t : 0)) || a.k - b.k);
    const queue = pool.slice(0, 20).map(x => x.c); const total = queue.length; let done = 0, knew = 0, flipped = false; const missedOnce = new Set();
    const draw = () => {
      const box = main().querySelector('#cardBox');
      if (!queue.length) {
        box.innerHTML = `<div class="card-end"><h2>${esc(t('cardsDone'))}</h2><p>${esc(t('cardsScore', { a: knew, n: total }))}</p>
          <div class="btn-row"><button type="button" class="btn btn-primary" id="cAgain">${ACP.icon('reset')}${esc(t('cardsAgain'))}</button><a class="btn" href="#/cards">${esc(t('cardsAll'))}</a></div></div>`;
        document.getElementById('cAgain').addEventListener('click', () => route()); document.getElementById('cAgain').focus(); return;
      }
      const c = queue[0]; flipped = false;
      box.innerHTML = `<p class="card-count" aria-live="polite">${esc(t('cardsPos', { k: done + 1, n: total + missedOnce.size }))}</p>
        <article class="card-face"${c.lang ? ` lang="${c.lang}"` : ''}><div class="card-front">${c.front}</div><div class="card-back" hidden>${c.back}</div></article>
        <div class="card-acts"><button type="button" class="btn btn-primary btn-large" id="cFlip">${esc(t('cardsShow'))} <kbd>Space</kbd></button>
        <span class="card-rate" hidden><button type="button" class="btn btn-large card-no" id="cNo">${ACP.icon('cross')}${esc(t('cardsNo'))} <kbd>1</kbd></button><button type="button" class="btn btn-large card-yes" id="cYes">${ACP.icon('check')}${esc(t('cardsYes'))} <kbd>2</kbd></button></span></div>`;
      ACP.typeset(box);
      document.getElementById('cFlip').addEventListener('click', flip); document.getElementById('cYes').addEventListener('click', () => rate(true)); document.getElementById('cNo').addEventListener('click', () => rate(false));
    };
    const flip = () => { if (flipped) return; flipped = true; const box = main().querySelector('#cardBox'); box.querySelector('.card-back').hidden = false; box.querySelector('#cFlip').hidden = true; box.querySelector('.card-rate').hidden = false; ACP.typeset(box); box.querySelector('#cYes').focus(); };
    const rate = ok => {
      if (!flipped) return; const c = queue.shift(); const s = cardState(); const cur = s[c.id] || { b: 0, t: 0 };
      if (ok) { if (!missedOnce.has(c.id)) knew++; s[c.id] = { b: Math.min(4, cur.b + 1), t: Date.now() }; done++; }
      else { s[c.id] = { b: 0, t: Date.now() }; if (!missedOnce.has(c.id)) { missedOnce.add(c.id); queue.splice(Math.min(queue.length, 3), 0, c); } else done++; }
      ACP.store.set('cards', s); ACP.addActivity(1); draw();
    };
    const onKey = e => { if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]') || (e.target.closest && e.target.closest('input, textarea, select'))) return; if (e.key === ' ' && !flipped) { e.preventDefault(); flip(); } else if (flipped && (e.key === '1' || e.key === 'ArrowLeft')) rate(false); else if (flipped && (e.key === '2' || e.key === 'ArrowRight')) rate(true); };
    document.addEventListener('keydown', onKey); cleanup = () => document.removeEventListener('keydown', onKey);
    main().innerHTML = `<div class="page page-narrow cards-page" style="--subj: var(--c-${sub.id})">
      ${crumbs([[t('navHome'), '#/'], [t('cardsTitle'), '#/cards'], [L(sub.name)]])}
      <header class="page-head"><h1 tabindex="-1">${swatch(sub.id)}${esc(t('cardsOf', { s: L(sub.name) }))}</h1><p class="lead">${esc(t(due.length ? 'cardsLeadRun' : 'cardsAllKnown'))}</p></header>
      <div id="cardBox"></div></div>`;
    draw();
  }

  function seg(name, opts, cur) {
    return `<fieldset class="seg" style="--n:${opts.length}"><legend class="sr-only">${esc(name)}</legend>${opts.map(([v, label]) => `<label class="seg-opt"><input type="radio" name="${name}" value="${v}"${cur === v ? ' checked' : ''}><span><b>${esc(label)}</b></span></label>`).join('')}<span class="seg-ind" aria-hidden="true"></span></fieldset>`;
  }
  function pageSettings() {
    const s = ACP.settings();
    main().innerHTML = `<div class="page page-narrow">
      ${crumbs([[t('navHome'), '#/'], [t('settings')]])}
      <header class="page-head"><h1 tabindex="-1">${esc(t('settings'))}</h1></header>
      ${cloudOn() ? `<section class="block set-row"><h2>${esc(t('accTitle'))}</h2><a class="btn" href="#/account">${ACP.icon('user')}${esc(ACP.cloud.status === 'in' ? ((ACP.cloud.profile && ACP.cloud.profile.name) || t('accTitle')) : t('accSignIn'))}</a></section>` : ''}
      <section class="block set-row"><h2>${esc(t('sLanguage'))}</h2>${seg('lang', [['hy', 'Հայերեն'], ['en', 'English']], s.lang)}</section>
      <section class="block set-row"><h2>${esc(t('sTheme'))}</h2>${seg('theme', [['system', t('themeSystem')], ['light', t('themeLight')], ['dark', t('themeDark')]], s.theme)}</section>
      <section class="block set-row" id="goal"><h2>${esc(t('goalTitle'))}</h2>${seg('goal', ACP.GOALS.map(g => [String(g), g ? t('goalN', { n: g }) : t('goalOff')]), String(ACP.goal()))}</section>
      <section class="block set-row"><h2>${esc(t('sText'))}</h2>${seg('text', [['m', t('textM')], ['l', t('textL')], ['xl', t('textXL')]], s.text || 'm')}</section>
      <section class="block set-row"><h2>${esc(t('keysTitle'))}</h2><button type="button" class="btn" data-keys>${ACP.icon('keys')}${esc(t('keysOpen'))} <kbd>?</kbd></button></section>
      <section class="block set-row"><h2><label for="sName">${esc(t('sName'))}</label></h2><input id="sName" type="text" autocomplete="name" value="${esc(s.name)}" placeholder="${esc(t('candidatePh'))}"></section>
      <section class="block"><h2>${esc(t('sClasses'))}</h2><div id="setPick">${switches(s.subjects || [])}</div></section>
      <section class="block set-row"><h2>${esc(t('calTitle'))}</h2>${groupPicker('setGrp')}</section>
      <section class="block" aria-labelledby="inH"><h2 id="inH">${esc(t('instTitle'))}</h2>
        ${matchMedia('(display-mode: standalone)').matches ? `<p>${esc(t('instDone'))}</p>` : installEvt ? `<p class="muted">${esc(t('instLead'))}</p><div class="btn-row"><button type="button" class="btn btn-primary" id="instBtn">${ACP.icon('download')}${esc(t('instBtn'))}</button></div>` : `<p class="muted">${esc(t('instLead'))}</p><ul class="inst-how"><li>${esc(t('instIos'))}</li><li>${esc(t('instAndroid'))}</li><li>${esc(t('instDesktop'))}</li></ul>`}
        <p class="muted">${esc(t('instOffline'))}</p></section>
      <section class="block about" aria-labelledby="abH"><h2 id="abH">${esc(t('about'))}</h2>
        <p>${esc(t('devBy'))}</p>
        <p class="muted">${esc(t(cloudOn() ? 'aboutLeadCloud' : 'aboutLead'))}</p>
        <div class="btn-row"><a class="btn" href="${ACP.AUTHOR.github}" rel="noopener" target="_blank">${ACP.icon('code')}${esc(t('ghProfile'))}</a><a class="btn btn-quiet" href="${ACP.AUTHOR.repo}" rel="noopener" target="_blank">${esc(t('ghRepo'))}</a></div></section>
      <section class="block" id="data"><h2>${esc(t('sData'))}</h2><p class="muted">${esc(t('sDataLead'))}</p>
        <div class="btn-row"><button type="button" class="btn" id="expBtn">${ACP.icon('download')}${esc(t('export'))}</button>
        <label class="btn" for="impFile">${ACP.icon('upload')}${esc(t('import'))}</label><input type="file" id="impFile" accept="application/json,.json" class="sr-only">
        <button type="button" class="btn btn-danger" id="resetBtn">${esc(t('reset'))}</button></div></section>
    </div>`;
    const root = main();
    root.querySelectorAll('input[name="lang"]').forEach(r => r.addEventListener('change', () => { ACP.saveSettings({ lang: r.value }); chrome(); route({ keep: true }); }));
    root.querySelectorAll('input[name="theme"]').forEach(r => r.addEventListener('change', () => { ACP.saveSettings({ theme: r.value }); applyTheme(); chrome(); }));
    root.querySelectorAll('input[name="goal"]').forEach(r => r.addEventListener('change', () => { ACP.saveSettings({ goal: +r.value }); ACP.toast(t('saved')); }));
    root.querySelectorAll('input[name="text"]').forEach(r => r.addEventListener('change', () => { ACP.saveSettings({ text: r.value }); applyTheme(); }));
    bindGroup('setGrp', () => {});
    const ib = document.getElementById('instBtn'); if (ib) ib.addEventListener('click', async () => { const e = installEvt; installEvt = null; if (!e) return; e.prompt(); try { await e.userChoice; } catch (err) {} route({ keep: true }); });
    if (/#goal$/.test(location.hash)) { const d = document.getElementById('goal'); if (d) setTimeout(() => d.scrollIntoView({ block: 'center' }), 0); }
    if (/#data$/.test(location.hash)) { const d = document.getElementById('data'); if (d) setTimeout(() => d.scrollIntoView({ block: 'start' }), 0); }
    const nm = document.getElementById('sName'); let nmT = null; nm.addEventListener('input', () => { ACP.saveSettings({ name: nm.value.trim() }); if (ACP.cloud && ACP.cloud.status === 'in') { clearTimeout(nmT); nmT = setTimeout(() => ACP.cloud.saveProfile({ name: nm.value.trim() }).then(accChrome).catch(() => {}), 800); } });
    bindSwitches(document.getElementById('setPick'), list => { ACP.saveSettings({ subjects: ACP.SUBJECTS.map(x => x.id).filter(id => list.includes(id)), known: ACP.SUBJECTS.map(x => x.id) }); ACP.toast(t('saved')); });
    document.getElementById('expBtn').addEventListener('click', () => {
      const data = {}; ACP.store.keys().forEach(k => { data[k] = ACP.store.get(k); });
      const blob = new Blob([JSON.stringify({ app: 'act-practise', version: 1, exported: new Date().toISOString(), data }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `act-practise-${ACP.today()}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    document.getElementById('impFile').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return; const rd = new FileReader();
      rd.onload = () => { try { const j = JSON.parse(rd.result); if (j.app !== 'act-practise' || !j.data || typeof j.data !== 'object') throw 0; importData(j.data); addNewSubjects(); applyTheme(); chrome(); ACP.toast(t('imported'), 'good'); route(); } catch (err) { ACP.toast(t('importBad'), 'bad'); } };
      rd.readAsText(f); e.target.value = ''; // the same file can be chosen again
    });
    document.getElementById('resetBtn').addEventListener('click', () => {
      if (!confirm(t('resetConfirm'))) return;
      ACP.store.keys().filter(k => k !== 'settings' && k !== 'migrated').forEach(k => ACP.store.del(k)); ACP.toast(t('resetDone')); route();
    });
  }

  /* Import a backup without losing what is on this device: results are merged (best = the higher),
     mistake lists are joined, this device's language, theme and unfinished papers are kept. */
  function importData(data) {
    // results deleted on another device stay deleted here
    const gone = new Set((ACP.store.get('gone', []) || []).concat(Array.isArray(data.gone) ? data.gone : []));
    if (gone.size) ACP.store.set('gone', Array.from(gone).slice(-2000));
    Object.entries(data).forEach(([k, v]) => {
      if (k === 'gone') return;
      const mine = ACP.store.get(k, null);
      if (k === 'progress' && v && typeof v === 'object') { const all = ACP.store.get('progress', {}); Object.keys(v).forEach(sub => { all[sub] = ACP.mergeProgress(all[sub], v[sub]); if (gone.size) all[sub].attempts = all[sub].attempts.filter(a => !gone.has(sub + '|' + a.start)); }); ACP.store.set('progress', all); }
      else if (k === 'settings' && v && typeof v === 'object') { const s = ACP.settings(); ACP.saveSettings({ name: s.name || v.name || '', subjects: Array.from(new Set((s.subjects || []).concat(v.subjects || []))), group: s.group || v.group || null }); }
      else if (/-wrong$/.test(k) && Array.isArray(v)) ACP.store.set(k, Array.from(new Set((Array.isArray(mine) ? mine : []).concat(v))));
      else if (k === 'plan' && v && typeof v === 'object' && !Array.isArray(v)) ACP.store.set('plan', Object.assign({}, v, mine || {}));
      else if ((k === 'daily' || /-seen$/.test(k)) && v && typeof v === 'object') { const d = Object.assign({}, mine || {}); Object.keys(v).forEach(day => { d[day] = Math.max(d[day] || 0, +v[day] || 0); }); ACP.store.set(k, d); }
      else if (k === 'cards' && v && typeof v === 'object') { const c = Object.assign({}, v, mine || {}); Object.keys(v).forEach(id => { if (mine && mine[id] && v[id] && (v[id].t || 0) > (mine[id].t || 0)) c[id] = v[id]; }); ACP.store.set('cards', c); }
      else if (mine == null) ACP.store.set(k, v);
    });
  }
  function pageNotFound() {
    main().innerHTML = `<div class="page page-narrow"><header class="page-head"><h1 tabindex="-1">${esc(t('notFound'))}</h1></header><p><a class="btn" href="#/">${esc(t('toHome'))}</a></p></div>`;
  }

  /* ---------- accounts (js/cloud.js; only when js/config.js is filled in) ---------- */
  const CL = () => ACP.cloud;
  const cloudOn = () => !!(ACP.cloud && ACP.cloud.configured);
  const syncLine = () => { const c = CL(); return c.syncing ? t('accSyncing') : c.error ? (ACP.cloud.isNetErr(c.error) ? t('accSyncOffline') : t('accSyncErr', { e: c.error })) : c.lastSync ? t('accSynced', { t: c.lastSync.toLocaleTimeString(ACP.lang() === 'hy' ? 'hy-AM' : 'en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }) }) : t('accNotSynced'); };
  const roleTag = r => `<span class="tag role-${esc(r)}">${esc(t('accRole_' + r))}</span>`;
  function accErr(e) { ACP.toast(CL().nice(e), 'bad'); }
  function pageAccount() {
    const c = CL();
    const head = `${crumbs([[t('navHome'), '#/'], [t('accTitle')]])}<header class="page-head"><h1 tabindex="-1">${esc(t('accTitle'))}</h1><p class="lead">${esc(t('accLead'))}</p></header>`;
    const privacy = `<details class="block acc-privacy"><summary>${esc(t('accPrivacyTitle'))}</summary><p>${esc(t('accPrivacy'))}</p><p><a href="privacy.html?lang=${ACP.lang()}">${esc(t('accPrivacyFull'))}</a> · <a href="terms.html?lang=${ACP.lang()}">${esc(t('footTerms'))}</a></p></details>`;
    if (!cloudOn()) { main().innerHTML = `<div class="page page-narrow">${head}<p class="empty">${esc(t('accOff'))}</p></div>`; return; }
    if (c.status === 'off' || c.status === 'loading') { main().innerHTML = `<div class="page page-narrow">${head}<p class="muted" role="status">${esc(t('accLoading'))}</p></div>`; c.load(); return; }
    if (c.status === 'error') {
      main().innerHTML = `<div class="page page-narrow">${head}<p class="empty">${esc(c.isNetErr(c.error) ? t('accOfflineNote') : t('accError', { e: c.error }))}</p><p><button class="btn btn-primary" type="button" id="accRetry">${esc(t('accRetry'))}</button></p></div>`;
      document.getElementById('accRetry').addEventListener('click', () => c.retry());
      return;
    }
    if (c.recovery && c.user) {
      main().innerHTML = `<div class="page page-narrow">${head}<form class="block acc-form" id="accNew" novalidate><h2>${esc(t('accNewPass'))}</h2>
        <label class="acc-field"><span>${esc(t('accNewPass'))}</span><input id="accP2" type="password" autocomplete="new-password" minlength="8" required></label>
        <div class="btn-row"><button class="btn btn-primary" type="submit">${esc(t('accSetPass'))}</button></div></form></div>`;
      document.getElementById('accNew').addEventListener('submit', async e => { e.preventDefault(); const p = document.getElementById('accP2').value; if (p.length < 8) { ACP.toast(t('accPassShort'), 'bad'); return; }
        try { await c.setPassword(p); ACP.toast(t('accPassSaved'), 'good'); route({ keep: true }); } catch (err) { accErr(err); } });
      return;
    }
    if (c.status === 'out') {
      const mode = pageAccount.mode || 'in';
      const form = mode === 'reset'
        ? `<form class="block acc-form" id="accF" novalidate><h2>${esc(t('accForgot'))}</h2>
            <label class="acc-field"><span>${esc(t('accEmail'))}</span><input id="accE" type="email" autocomplete="email" required></label>
            <div class="btn-row"><button class="btn btn-primary" type="submit">${esc(t('accSendReset'))}</button><button class="btn btn-quiet" type="button" data-mode="in">${esc(t('accDoSignIn'))}</button></div></form>`
        : `<form class="block acc-form" id="accF" novalidate><h2>${esc(t(mode === 'up' ? 'accDoSignUp' : 'accDoSignIn'))}</h2>
            ${ACP.CLOUD.google ? `<button class="btn btn-large acc-google" type="button" id="accG">${googleMark()}${esc(t('accGoogle'))}</button>
            <p class="acc-or"><span>${esc(t('accOr'))}</span></p>` : ''}
            ${mode === 'up' ? `<label class="acc-field"><span>${esc(t('accName'))}</span><input id="accN" type="text" autocomplete="name" maxlength="100" required></label>
              <label class="acc-field"><span>${esc(t('accGroup'))}</span><select id="accGrp"><option value="">${esc(t('accNoGroup'))}</option>${Object.keys(ACP.GROUPS).map(g => `<option value="${esc(g)}"${g === ACP.settings().group ? ' selected' : ''}>${esc(g)}</option>`).join('')}<option value="other"${ACP.settings().group === 'other' ? ' selected' : ''}>${esc(t('calOther'))}</option></select><small class="muted">${esc(t('accGroupHint'))}</small></label>` : ''}
            <label class="acc-field"><span>${esc(t('accEmail'))}</span><input id="accE" type="email" autocomplete="email" required></label>
            <label class="acc-field"><span>${esc(t('accPassword'))}</span><input id="accP" type="password" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}" minlength="8" required></label>
            <div class="btn-row"><button class="btn btn-primary" type="submit">${esc(t(mode === 'up' ? 'accDoSignUp' : 'accDoSignIn'))}</button>
              ${mode === 'in' ? `<button class="btn btn-quiet" type="button" data-mode="reset">${esc(t('accForgot'))}</button>` : ''}</div>
            <p class="acc-switch">${esc(t(mode === 'up' ? 'accHave' : 'accHaveNo'))} <button class="linkish" type="button" data-mode="${mode === 'up' ? 'in' : 'up'}">${esc(t(mode === 'up' ? 'accDoSignIn' : 'accDoSignUp'))}</button></p></form>`;
      main().innerHTML = `<div class="page page-narrow">${head}${form}${privacy}</div>`;
      main().querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { pageAccount.mode = b.dataset.mode; pageAccount(); const f = document.getElementById('accE'); if (f) f.focus(); }));
      const g = document.getElementById('accG'); if (g) g.addEventListener('click', async () => { try { await c.google(); } catch (err) { accErr(err); } });
      document.getElementById('accF').addEventListener('submit', async e => {
        e.preventDefault(); const btn = e.target.querySelector('[type="submit"]'); btn.disabled = true;
        const email = document.getElementById('accE').value.trim(), pw = (document.getElementById('accP') || {}).value || '';
        try {
          if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error(t('accEmailBad'));
          if (mode === 'reset') { await c.resetPassword(email); ACP.toast(t('accResetSent'), 'good'); pageAccount.mode = 'in'; pageAccount(); return; }
          if (pw.length < 8) throw new Error(t('accPassShort'));
          if (mode === 'up') { const name = document.getElementById('accN').value.trim(); if (!name) throw new Error(t('accNameNeed')); const g = document.getElementById('accGrp').value; if (g) ACP.saveSettings({ group: g }); const r = await c.signUp(email, pw, name); if (r.confirm) { ACP.toast(t('accConfirm'), 'good'); pageAccount.mode = 'in'; pageAccount(); } }
          else await c.signIn(email, pw);
        } catch (err) { accErr(err); } finally { btn.disabled = false; }
      });
      return;
    }
    // signed in
    const p = c.profile || {}; const role = p.role || 'student';
    const grp = c.profile ? (p.grp || '') : (ACP.settings().group || '');
    main().innerHTML = `<div class="page page-narrow">${head}
      <section class="block acc-card" aria-labelledby="accH"><div class="block-head"><h2 id="accH">${esc(p.name || t('accTitle'))}</h2>${roleTag(role)}</div>
        <p class="muted">${esc(t('accSignedAs', { e: (c.user && c.user.email) || p.email || '' }))}</p>
        <form id="accProf" class="acc-form" novalidate>
          <label class="acc-field"><span>${esc(t('accName'))}</span><input id="accN" type="text" autocomplete="name" maxlength="100" value="${esc(p.name || '')}"></label>
          <label class="acc-field"><span>${esc(t('accGroup'))}</span><select id="accGrp"><option value="">${esc(t('accNoGroup'))}</option>${Object.keys(ACP.GROUPS).map(g => `<option value="${esc(g)}"${g === grp ? ' selected' : ''}>${esc(g)}</option>`).join('')}<option value="other"${grp === 'other' ? ' selected' : ''}>${esc(t('calOther'))}</option></select></label>
          <div class="btn-row"><button class="btn btn-primary" type="submit">${esc(t('accSave'))}</button></div></form>
        <p class="acc-sync"><span id="accSync" role="status">${esc(syncLine())}</span> <button class="btn btn-quiet btn-small" type="button" id="accSyncBtn">${esc(t('accSyncNow'))}</button></p>
        ${c.isTeacher() || c.isAdmin() ? `<div class="btn-row">${c.isTeacher() ? `<a class="btn" href="#/teacher">${esc(t('accTeacherPanel'))}</a>` : ''}${c.isAdmin() ? `<a class="btn" href="#/admin">${esc(t('accAdminPanel'))}</a>` : ''}</div>` : ''}
        <div class="btn-row"><button class="btn btn-danger" type="button" id="accOut">${esc(t('accSignOut'))}</button></div></section>
      ${role !== 'admin' ? `<details class="block acc-code"><summary>${esc(t('codeTitle'))}</summary><form id="accCode" novalidate><p class="muted">${esc(t('codeLead'))}</p>
        <div class="acc-code-row"><input id="accCodeIn" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" placeholder="TCH-XXXX-XXXX-XXXX" aria-label="${esc(t('codeTitle'))}"><button class="btn" type="submit">${esc(t('codeUse'))}</button></div></form></details>` : ''}
      ${privacy}</div>`;
    document.getElementById('accProf').addEventListener('submit', async e => { e.preventDefault();
      try { await c.saveProfile({ name: document.getElementById('accN').value.trim(), grp: document.getElementById('accGrp').value || null }); ACP.toast(t('saved'), 'good'); chrome(); } catch (err) { accErr(err); } });
    document.getElementById('accSyncBtn').addEventListener('click', () => c.syncNow());
    const codeF = document.getElementById('accCode');
    if (codeF) codeF.addEventListener('submit', async e => { e.preventDefault();
      const inp = document.getElementById('accCodeIn'), btn = codeF.querySelector('[type="submit"]'), v = inp.value.trim(); if (!v) { inp.focus(); return; }
      btn.disabled = true;
      try {
        const r = await c.redeemCode(v);
        if (r === 'ok') { ACP.toast(t('codeOk'), 'good'); pageAccount(); return; }
        ACP.toast(t(['invalid', 'expired', 'used', 'too_many', 'admin', 'signin'].includes(r) ? 'code_' + r : 'errGeneric'), 'bad'); inp.select();
      } catch (err) { accErr(err); } finally { btn.disabled = false; } });
    document.getElementById('accOut').addEventListener('click', async () => { const clear = confirm(t('accSignOutClear'));
      try { await c.signOut(clear); ACP.toast(t('accSignedOut')); pageAccount.mode = 'in'; location.hash = '#/'; route(); } catch (err) { accErr(err); } });
  }
  const googleMark = () => `<svg class="ico g-mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg>`;

  /* Teacher panel: groups → students → one student. Numbers are worked out here from the rows the database returns. */
  const subjName = id => { const s = ACP.subject(id); return s ? L(s.short || s.name) : id; };
  const avg = l => l.length ? Math.round(l.reduce((a, x) => a + x, 0) / l.length) : null;
  const dayKey = d => new Date(d).toISOString().slice(0, 10);
  function weakOf(attempts, n) {
    const by = {}; attempts.forEach(a => { if (!a.tp || typeof a.tp !== 'object') return; Object.keys(a.tp).forEach(k => { const v = a.tp[k]; if (!Array.isArray(v)) return; const id = a.subj + '|' + k; const o = by[id] || (by[id] = { subj: a.subj, k, e: 0, m: 0 }); o.e += +v[0] || 0; o.m += +v[1] || 0; }); });
    return Object.values(by).filter(o => o.m >= 4).map(o => Object.assign(o, { p: o.e / o.m })).filter(o => o.p < 0.85).sort((a, b) => a.p - b.p).slice(0, n);
  }
  const topicName = (subj, k) => { const s = ACP.subject(subj); const tp = s && s.topics; return tp && tp[k] ? L(tp[k].name || tp[k]) : k; };
  // a count from a student's synced data: a whole number or 0 (the data is the student's, so never trusted as text)
  const cnt = v => { const n = Math.floor(+v); return Number.isFinite(n) && n > 0 ? Math.min(n, 99999) : 0; };
  function week(daily) { return Array.from({ length: 7 }, (_, j) => { const k = new Date(Date.parse(ACP.today()) - (6 - j) * 864e5).toISOString().slice(0, 10); return { k, n: cnt((daily || {})[k]) }; }); }
  const weekHTML = (daily, goal) => `<span class="wk" aria-label="${esc(week(daily).map(d => d.k + ': ' + d.n).join(', '))}">${week(daily).map(d => `<span class="wk-d${d.n >= (goal || 20) ? ' is-met' : d.n ? ' is-some' : ''}" title="${esc(ACP.fmtDate(d.k + 'T12:00:00', true))}: ${d.n}"></span>`).join('')}</span>`;
  function panelGate(c, admin) {
    if (!cloudOn()) { pageNotFound(); return false; }
    if (c.status === 'off' || c.status === 'loading') { main().innerHTML = `<div class="page"><p class="muted" role="status">${esc(t('accLoading'))}</p></div>`; c.load(); return false; }
    if (c.status !== 'in') { main().innerHTML = `<div class="page page-narrow"><header class="page-head"><h1 tabindex="-1">${esc(t(admin ? 'aTitle' : 'tTitle'))}</h1></header><p><a class="btn btn-primary" href="#/account">${esc(t('accSignIn'))}</a></p></div>`; return false; }
    if (admin ? !c.isAdmin() : !c.isTeacher()) { main().innerHTML = `<div class="page page-narrow"><header class="page-head"><h1 tabindex="-1">${esc(t(admin ? 'aTitle' : 'tTitle'))}</h1></header><p class="empty">${esc(t('tNoAccess'))}</p></div>`; return false; }
    return true;
  }
  async function pageTeacher(grpArg) {
    const c = CL(); if (!panelGate(c)) return;
    const head = `${crumbs([[t('navHome'), '#/'], [t('accTitle'), '#/account'], [t('tTitle')]])}<header class="page-head"><h1 tabindex="-1">${esc(t('tTitle'))}</h1><p class="lead">${esc(t('tLead'))}</p></header>`;
    main().innerHTML = `<div class="page">${head}<p class="muted" role="status">${esc(t('accLoading'))}</p></div>`;
    const myHash = location.hash;
    try {
      const groups = await c.myGroups(); if (location.hash !== myHash) return;
      if (!groups.length) { main().innerHTML = `<div class="page">${head}<p class="empty">${esc(t('tNoGroups'))}</p></div>`; return; }
      const grp = groups.includes(grpArg) ? grpArg : (groups.includes(ACP.store.get('t-grp', '')) ? ACP.store.get('t-grp', '') : groups[0]);
      ACP.store.set('t-grp', grp);
      const d = await c.groupData(grp); if (location.hash !== myHash) return;
      const dailyOf = {}; d.blobs.forEach(b => { dailyOf[b.user_id] = { daily: b.daily || {}, at: b.updated_at }; });
      const rows = d.students.map(s => {
        const at = d.attempts.filter(a => a.user_id === s.id), live = at.filter(a => !a.deleted_by_student);
        const last = [at[0] && at[0].finished_at, dailyOf[s.id] && dailyOf[s.id].at].filter(Boolean).sort().pop();
        const w = weakOf(at, 1)[0];
        return `<tr><th scope="row"><a class="reg-link" href="#/teacher/s/${esc(s.id)}">${esc(s.name || s.email || '—')}</a></th>
          <td data-label="${esc(t('tLast'))}">${last ? esc(ACP.fmtDate(last, true)) : `<span class="muted">${esc(t('tNever'))}</span>`}</td>
          <td data-label="${esc(t('tPapers'))}" class="num">${live.length}${at.length > live.length ? ` <span class="muted" title="${esc(t('tDeleted'))}">+${at.length - live.length}</span>` : ''}</td>
          <td data-label="${esc(t('tAvg'))}" class="num">${live.length ? `<b>${avg(live.slice(0, 5).map(a => a.score))}</b>` : '—'}</td>
          <td data-label="${esc(t('tWeek'))}">${weekHTML(dailyOf[s.id] && dailyOf[s.id].daily)}</td>
          <td data-label="${esc(t('tWeak'))}">${w ? `${esc(subjName(w.subj))} · ${esc(topicName(w.subj, w.k))} <span class="muted">${Math.round(w.p * 100)}%</span>` : '<span class="muted">—</span>'}</td></tr>`;
      }).join('');
      main().innerHTML = `<div class="page">${head}
        <div class="t-bar">${groups.length > 1 ? `<label class="grp-pick"><span>${esc(t('accGroup'))}</span><select id="tGrp">${groups.map(g => `<option${g === grp ? ' selected' : ''}>${esc(g)}</option>`).join('')}</select></label>` : `<p><b>${esc(grp)}</b></p>`}
          <button class="btn btn-quiet btn-small" type="button" id="tRef">${esc(t('tRefresh'))}</button></div>
        ${d.students.length ? `<table class="table register t-table"><thead><tr><th scope="col">${esc(t('tStudent'))}</th><th scope="col">${esc(t('tLast'))}</th><th scope="col" class="num">${esc(t('tPapers'))}</th><th scope="col" class="num">${esc(t('tAvg'))}</th><th scope="col">${esc(t('tWeek'))}</th><th scope="col">${esc(t('tWeak'))}</th></tr></thead><tbody>${rows}</tbody></table>` : `<p class="empty">${esc(t('tNoStudents'))}</p>`}
      </div>`;
      const sel = document.getElementById('tGrp'); if (sel) sel.addEventListener('change', () => pageTeacher(sel.value));
      document.getElementById('tRef').addEventListener('click', () => pageTeacher(grp));
    } catch (err) { main().innerHTML = `<div class="page">${head}<p class="empty">${esc(t('accError', { e: String(err && err.message || err) }))}</p></div>`; }
  }
  async function pageTeacherStudent(id) {
    const c = CL(); if (!panelGate(c)) return;
    const myHash = location.hash;
    main().innerHTML = `<div class="page"><p class="muted" role="status">${esc(t('accLoading'))}</p></div>`;
    try {
      const d = await c.studentData(id); if (location.hash !== myHash) return;
      if (!d.student) { pageNotFound(); return; }
      const s = d.student, at = d.attempts, live = at.filter(a => !a.deleted_by_student);
      const subs = Array.from(new Set(at.map(a => a.subj)));
      const bySub = subs.map(sid => { const l = live.filter(a => a.subj === sid); return `<tr><th scope="row">${swatch(sid)}${esc(subjName(sid))}</th><td class="num">${l.length}</td><td class="num">${l.length ? Math.max.apply(null, l.map(a => a.score)) : '—'}</td><td class="num">${l.length ? avg(l.slice(0, 5).map(a => a.score)) : '—'}</td></tr>`; }).join('');
      const weak = weakOf(at, 6);
      const daily = d.blob && d.blob.daily || {};
      const days = Array.from({ length: 14 }, (_, j) => { const k = new Date(Date.parse(ACP.today()) - (13 - j) * 864e5).toISOString().slice(0, 10); return { k, n: cnt(daily[k]) }; });
      const mx = Math.max(1, ...days.map(x => x.n));
      main().innerHTML = `<div class="page">
        ${crumbs([[t('navHome'), '#/'], [t('tTitle'), '#/teacher'], [s.name || s.email || '—']])}
        <header class="page-head"><h1 tabindex="-1">${esc(s.name || s.email || '—')}</h1><p class="lead">${esc([s.grp, s.email].filter(Boolean).join(' · '))}</p></header>
        <section class="block" aria-labelledby="tsS"><h2 id="tsS">${esc(t('tBySubject'))}</h2>${subs.length ? `<table class="table"><thead><tr><th scope="col">${esc(t('colSubject'))}</th><th scope="col" class="num">${esc(t('tPapers'))}</th><th scope="col" class="num">${esc(t('colBest'))}</th><th scope="col" class="num">${esc(t('tAvg'))}</th></tr></thead><tbody>${bySub}</tbody></table>` : `<p class="empty">${esc(t('recentEmpty'))}</p>`}</section>
        <section class="block" aria-labelledby="tsW"><h2 id="tsW">${esc(t('tWeakTopics'))}</h2>${weak.length ? `<ol class="t-weak">${weak.map(w => `<li><span>${esc(subjName(w.subj))} · ${esc(topicName(w.subj, w.k))}</span><span class="t-bar-o"><span style="width:${Math.round(w.p * 100)}%"></span></span><b>${Math.round(w.p * 100)}%</b></li>`).join('')}</ol>` : `<p class="empty">${esc(t('weakEmpty'))}</p>`}</section>
        <section class="block" aria-labelledby="tsD"><h2 id="tsD">${esc(t('tDays'))}</h2><ol class="t-days">${days.map(x => `<li title="${esc(ACP.fmtDate(x.k + 'T12:00:00', true))}: ${x.n}"><span class="t-day-b" style="height:${Math.round(100 * x.n / mx)}%"></span><span class="t-day-n">${x.n || ''}</span><span class="t-day-d">${esc(ACP.fmtDate(x.k + 'T12:00:00', true))}</span></li>`).join('')}</ol></section>
        <section class="block" aria-labelledby="tsA"><h2 id="tsA">${esc(t('tAllResults'))}</h2>${at.length ? `<table class="table t-results"><thead><tr><th scope="col">${esc(t('colDate'))}</th><th scope="col">${esc(t('colSubject'))}</th><th scope="col">${esc(t('colVariant'))}</th><th scope="col">${esc(t('mode'))}</th><th scope="col" class="num">${esc(t('colScore'))}</th></tr></thead><tbody>${at.map(a => `<tr${a.deleted_by_student ? ' class="is-deleted"' : ''}><td class="num">${esc(ACP.fmtDate(a.finished_at, true))}</td><td>${swatch(a.subj)}${esc(subjName(a.subj))}</td><td>${esc(a.label || a.key)}${a.deleted_by_student ? ` <span class="tag">${esc(t('tDeleted'))}</span>` : ''}</td><td>${esc(a.mode === 'exam' ? t('modeExam') : t('modePractice'))}</td><td class="num"><b>${Math.round(a.score)}</b>${a.pending ? '<span class="muted">*</span>' : ''}</td></tr>`).join('')}</tbody></table>` : `<p class="empty">${esc(t('recentEmpty'))}</p>`}</section>
      </div>`;
    } catch (err) { main().innerHTML = `<div class="page"><p class="empty">${esc(t('accError', { e: String(err && err.message || err) }))}</p></div>`; }
  }
  async function pageAdmin() {
    const c = CL(); if (!panelGate(c, true)) return;
    const head = `${crumbs([[t('navHome'), '#/'], [t('accTitle'), '#/account'], [t('aTitle')]])}<header class="page-head"><h1 tabindex="-1">${esc(t('aTitle'))}</h1><p class="lead">${esc(t('aLead'))}</p><p class="a-warn" role="note">${esc(t('aWarn'))}</p></header>`;
    main().innerHTML = `<div class="page">${head}<p class="muted" role="status">${esc(t('accLoading'))}</p></div>`;
    const myHash = location.hash;
    // a database without the latest schema has no code or history functions yet: say what to do instead of failing
    const soft = p => p.then(v => ({ v }), e => ({ e }));
    const noFn = e => !!e && (e.code === 'PGRST202' || e.code === '42883' || /could not find the function|does not exist/i.test(String(e.message || '')));
    const failBox = e => `<p class="empty">${esc(noFn(e) ? t('aNeedSql') : t('accError', { e: CL().nice(e) }))}</p>`;
    const when = d => d ? `${ACP.fmtDate(d, true)} ${new Date(d).toLocaleTimeString(ACP.lang() === 'hy' ? 'hy-AM' : 'en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })}` : '';
    try {
      const [{ people, tg }, codes, hist, meta] = await Promise.all([c.allAccounts(), soft(c.listCodes()), soft(c.history()), c.accountsMeta()]);
      if (location.hash !== myHash) return;
      const groups = Array.from(new Set(Object.keys(ACP.GROUPS).concat(people.map(p => p.grp).filter(g => g && g !== 'other')))).sort();
      const tgOf = id => tg.filter(x => x.teacher_id === id).map(x => x.grp);
      const viaGoogle = id => meta.some(m => m.id === id && Array.isArray(m.providers) && m.providers.includes('google'));
      const row = p => `<tr data-id="${esc(p.id)}" data-q="${esc(((p.name || '') + ' ' + (p.email || '')).toLowerCase())}"><th scope="row">${esc(p.name || '—')}${p.id === c.user.id ? ` <span class="muted">(${esc(t('aSelf'))})</span>` : ''}<small class="a-mail">${esc(p.email || '')}${viaGoogle(p.id) ? ` <span class="tag tag-google" title="${esc(t('aGoogleT'))}">${googleMark()}Google<span class="sr-only">: ${esc(t('aGoogleT'))}</span></span>` : ''}</small></th>
        <td data-label="${esc(t('aRole'))}"><select class="a-role" aria-label="${esc(t('aRole'))}: ${esc(p.name || p.email || '')}"${p.id === c.user.id ? ' disabled' : ''}>${['student', 'teacher', 'admin'].map(r => `<option value="${r}"${p.role === r ? ' selected' : ''}>${esc(t('accRole_' + r))}</option>`).join('')}</select></td>
        <td data-label="${esc(t('accGroup'))}"><select class="a-grp" aria-label="${esc(t('accGroup'))}: ${esc(p.name || p.email || '')}"><option value="">—</option>${groups.map(g => `<option${p.grp === g ? ' selected' : ''}>${esc(g)}</option>`).join('')}<option value="other"${p.grp === 'other' ? ' selected' : ''}>${esc(t('calOther'))}</option></select></td>
        <td data-label="${esc(t('aGroups'))}">${p.role === 'teacher' ? `<span class="a-tg">${groups.map(g => `<label class="a-chk"><input type="checkbox" value="${esc(g)}"${tgOf(p.id).includes(g) ? ' checked' : ''}> ${esc(g)}</label>`).join('')}</span>` : '<span class="muted">—</span>'}</td>
        <td data-label="${esc(t('aJoined'))}" class="num">${esc(ACP.fmtDate(p.created_at, true))}</td></tr>`;
      const codeStatus = k => k.revoked_at ? `<span class="muted">${esc(t('aCodeRevoked'))}</span>`
        : k.used_at ? esc(t('aCodeUsedBy', { w: k.used_by_label || '—', d: ACP.fmtDate(k.used_at, true) }))
        : Date.parse(k.expires_at) <= Date.now() ? `<span class="muted">${esc(t('aCodeExpired'))}</span>`
        : `<b class="a-open">${esc(t('aCodeOpen', { d: when(k.expires_at) }))}</b>`;
      const codeOpen = k => !k.revoked_at && !k.used_at && Date.parse(k.expires_at) > Date.now();
      const codeRows = list => list.length ? `<table class="table a-codes-t"><thead><tr><th scope="col">${esc(t('aCodeCol'))}</th><th scope="col">${esc(t('aCodeGroups'))}</th><th scope="col">${esc(t('aCodeStatus'))}</th><th scope="col">${esc(t('aCodeMade'))}</th><th scope="col"><span class="sr-only">${esc(t('aCodeCancel'))}</span></th></tr></thead><tbody>${list.map(k => `<tr${codeOpen(k) ? '' : ' class="is-deleted"'}><td data-label="${esc(t('aCodeCol'))}" class="mono">TCH-····-····-${esc(k.hint)}</td><td data-label="${esc(t('aCodeGroups'))}">${esc((k.groups || []).join(', '))}</td><td data-label="${esc(t('aCodeStatus'))}">${codeStatus(k)}</td><td data-label="${esc(t('aCodeMade'))}" class="num">${esc(ACP.fmtDate(k.created_at, true))}</td><td>${codeOpen(k) ? `<button class="btn btn-quiet btn-small" type="button" data-cancel="${esc(String(+k.id))}">${esc(t('aCodeCancel'))}</button>` : ''}</td></tr>`).join('')}</tbody></table>` : `<p class="empty">${esc(t('aCodesNone'))}</p>`;
      const how = h => /^code /.test(h || '') ? t('aHowCode', { h: String(h).replace(/^code [·.]*/, '') }) : h === 'admin panel' ? t('aHowPanel') : h === 'database' ? t('aHowDb') : (h || '—');
      const roleName = r => ['student', 'teacher', 'admin'].includes(r) ? t('accRole_' + r) : (r || '—');
      const change = h => h.what === 'role' ? `${esc(roleName(h.old_value))} → <b>${esc(roleName(h.new_value))}</b>` : esc(t(h.what === 'group-' ? 'aHistGrpDel' : 'aHistGrpAdd', { g: h.new_value || '' }));
      const histHTML = r => r.e ? failBox(r.e) : r.v.length ? `<table class="table a-hist"><thead><tr><th scope="col">${esc(t('aHistWhen'))}</th><th scope="col">${esc(t('aHistWho'))}</th><th scope="col">${esc(t('aHistWhat'))}</th><th scope="col">${esc(t('aHistHow'))}</th><th scope="col">${esc(t('aHistBy'))}</th></tr></thead><tbody>${r.v.map(h => `<tr><td data-label="${esc(t('aHistWhen'))}" class="num">${esc(when(h.at))}</td><td data-label="${esc(t('aHistWho'))}" class="a-wrap">${esc(h.user_label || '—')}</td><td data-label="${esc(t('aHistWhat'))}">${change(h)}</td><td data-label="${esc(t('aHistHow'))}">${esc(how(h.how))}</td><td data-label="${esc(t('aHistBy'))}" class="a-wrap">${esc(h.by_label === 'database' ? t('aHowDb') : h.by_label || '—')}</td></tr>`).join('')}</tbody></table>` : `<p class="empty">${esc(t('aHistNone'))}</p>`;
      const codeForm = `<form id="aCF" class="a-code-form" novalidate><fieldset><legend>${esc(t('aCodeGroups'))}</legend><span class="a-tg">${groups.map(g => `<label class="a-chk"><input type="checkbox" name="g" value="${esc(g)}"> ${esc(g)}</label>`).join('')}</span></fieldset>
          <label class="grp-pick a-search"><span>${esc(t('aCodeDays'))}</span><select id="aCD">${[1, 3, 7, 14, 30].map(n => `<option value="${n}"${n === 7 ? ' selected' : ''}>${esc(t(n === 1 ? 'aCodeDay1' : 'aCodeDaysN', { n }))}</option>`).join('')}</select></label>
          <div class="btn-row"><button class="btn btn-primary" type="submit">${esc(t('aCodeMake'))}</button></div></form><div id="aCOut"></div>`;
      main().innerHTML = `<div class="page">${head}
        <div class="t-bar"><label class="grp-pick a-search"><span>${esc(t('aSearch'))}</span><input type="search" id="aQ" autocomplete="off"></label><p class="muted" id="aN">${esc(t('aCount', { n: people.length }))}</p></div>
        <table class="table register a-table"><thead><tr><th scope="col">${esc(t('tStudent'))}</th><th scope="col">${esc(t('aRole'))}</th><th scope="col">${esc(t('accGroup'))}</th><th scope="col">${esc(t('aGroups'))}</th><th scope="col" class="num">${esc(t('aJoined'))}</th></tr></thead><tbody>${people.map(row).join('')}</tbody></table>
        <section class="block a-sec" aria-labelledby="aCH"><h2 id="aCH">${esc(t('aCodes'))}</h2><p class="muted a-lead">${esc(t('aCodesLead'))}</p>
          ${codes.e ? failBox(codes.e) : `${codeForm}<div id="aCL">${codeRows(codes.v)}</div>`}</section>
        <section class="block a-sec" aria-labelledby="aHH"><h2 id="aHH">${esc(t('aHist'))}</h2><p class="muted a-lead">${esc(t('aHistLead'))}</p><div id="aHL">${histHTML(hist)}</div></section></div>`;
      const root = main();
      root.querySelector('#aQ').addEventListener('input', e => { const v = e.target.value.trim().toLowerCase(); let n = 0; root.querySelectorAll('.a-table tbody tr').forEach(tr => { const on = !v || tr.dataset.q.includes(v); tr.hidden = !on; if (on) n++; }); root.querySelector('#aN').textContent = t('aCount', { n }); });
      root.querySelector('.a-table').addEventListener('change', async e => {
        const tr = e.target.closest('tr'); const id = tr && tr.dataset.id; if (!id) return;
        try {
          if (e.target.classList.contains('a-role')) {
            if (e.target.value === 'admin' && !confirm(t('aConfirmAdmin'))) { pageAdmin(); return; }
            await c.setRole(id, e.target.value); ACP.toast(t('saved'), 'good'); pageAdmin();
          } else if (e.target.classList.contains('a-grp')) { await c.setGroupOf(id, e.target.value); ACP.toast(t('saved'), 'good'); }
          else if (e.target.type === 'checkbox') { await c.setTeacherGroup(id, e.target.value, e.target.checked); ACP.toast(t('saved'), 'good'); refreshHist(); }
        } catch (err) { accErr(err); pageAdmin(); }
      });
      // the lists below the form are re-drawn on their own, so a new code stays on screen until the page is left
      async function refreshCodes() { try { const l = await c.listCodes(); const box = root.querySelector('#aCL'); if (box && location.hash === myHash) box.innerHTML = codeRows(l); } catch (e) {} }
      async function refreshHist() { const r = await soft(c.history()); const box = root.querySelector('#aHL'); if (box && location.hash === myHash && !r.e) box.innerHTML = histHTML(r); }
      const cf = root.querySelector('#aCF');
      if (cf) cf.addEventListener('submit', async e => { e.preventDefault();
        const gs = Array.from(cf.querySelectorAll('input[name="g"]:checked')).map(x => x.value);
        if (!gs.length) { ACP.toast(t('aCodeNeedGroup'), 'bad'); return; }
        const btn = cf.querySelector('[type="submit"]'); btn.disabled = true;
        try {
          const code = await c.createCode(gs, +root.querySelector('#aCD').value);
          const out = root.querySelector('#aCOut');
          out.innerHTML = `<div class="a-code-new" role="status"><p class="a-code-line"><code id="aCode" class="mono">${esc(String(code))}</code> <button class="btn btn-small" type="button" id="aCopy">${esc(t('aCopy'))}</button></p><p class="muted">${esc(gs.join(', '))} · ${esc(t('aCodeShown'))}</p></div>`;
          out.querySelector('#aCopy').addEventListener('click', async () => {
            try { await navigator.clipboard.writeText(String(code)); ACP.toast(t('aCopied'), 'good'); }
            catch (err) { const r = document.createRange(); r.selectNodeContents(out.querySelector('#aCode')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
          });
          cf.querySelectorAll('input[name="g"]').forEach(x => { x.checked = false; });
          refreshCodes();
        } catch (err) { accErr(err); } finally { btn.disabled = false; }
      });
      const cl = root.querySelector('#aCL');
      if (cl) cl.addEventListener('click', async e => { const b = e.target.closest('[data-cancel]'); if (!b) return;
        if (!confirm(t('aCodeConfirmCancel'))) return;
        b.disabled = true; try { await c.revokeCode(+b.dataset.cancel); ACP.toast(t('saved'), 'good'); refreshCodes(); } catch (err) { accErr(err); b.disabled = false; } });
    } catch (err) { main().innerHTML = `<div class="page">${head}<p class="empty">${esc(t('accError', { e: CL().nice(err) }))}</p></div>`; }
  }
  // header button and re-drawing when the account changes
  function accChrome() {
    const b = document.getElementById('accBtn'); if (!b) return;
    if (!cloudOn()) { b.hidden = true; return; }
    const c = CL(); b.hidden = false;
    const name = c.status === 'in' ? ((c.profile && c.profile.name) || (c.user && c.user.email) || '') : '';
    b.innerHTML = ACP.icon('user') + `<span class="acc-name">${esc(name ? name.split(' ')[0] : t('accSignIn'))}</span>`;
    b.setAttribute('aria-label', name ? t('accTitle') + ': ' + name : t('accSignIn')); b.title = b.getAttribute('aria-label');
  }
  let accSig = '';
  function onCloud(c) {
    accChrome();
    if (c.notice) { ACP.toast(t(c.notice), 'bad'); c.notice = null; }
    const ft = document.getElementById('footText'); if (ft) ft.textContent = t(c.status === 'in' ? 'footerCloud' : 'footer');
    const el = document.getElementById('accSync'); if (el) el.textContent = syncLine();
    const sig = [c.status, c.user && c.user.id, c.profile && c.profile.role, c.profile ? 1 : 0, c.recovery].join('|');
    if (sig === accSig) return; accSig = sig;
    const pg = document.body.dataset.page;
    if (pg === 'account' || pg === 'teacher' || pg === 'admin') route({ keep: true });
  }

  /* ---------- router ---------- */
  /* Close the open paper: stops its timer and saves it. */
  function leave() {
    if (cleanup) { cleanup(); cleanup = null; }
    if (ACP.renderExam.cleanup) { ACP.renderExam.cleanup(); ACP.renderExam.cleanup = null; }
  }
  /* opt.keep: same screen drawn again (language switch), so stay at the same place. */
  let lastHash = location.hash;
  function route(opt) {
    const keep = !!(opt && opt.keep === true); const y = window.scrollY;
    // A paper in exam mode asks before it is left (its answers stay; its timer keeps running).
    if (!keep && ACP.leaveGuard && location.hash !== lastHash && !ACP.leaveGuard()) { history.replaceState(null, '', lastHash || '#/'); return; }
    lastHash = location.hash;
    leave();
    const parts = (location.hash.replace(/^#\/?/, '').split('?')[0].split('#')[0]).split('/').filter(Boolean);
    const s = ACP.settings();
    document.body.dataset.page = parts[0] || 'home';
    if (!parts.length) { if (s.subjects == null) { location.replace('#/classes'); return; } pageHome(); }
    else if (parts[0] === 'classes') pagePicker();
    else if (parts[0] === 'settings') pageSettings();
    else if ((parts[0] === 'privacy' || parts[0] === 'terms') && !parts[1]) { location.replace(parts[0] + '.html?lang=' + ACP.lang()); return; }
    else if (parts[0] === 'account' && !parts[1]) pageAccount();
    else if (parts[0] === 'teacher' && !parts[1]) pageTeacher();
    else if (parts[0] === 'teacher' && parts[1] === 's' && parts[2] && !parts[3]) pageTeacherStudent(parts[2]);
    else if (parts[0] === 'admin' && !parts[1]) pageAdmin();
    else if (parts[0] === 'mistakes' && !parts[1]) pageAllMistakes();
    else if (parts[0] === 'cards' && !parts[1]) pageCards();
    else if (parts[0] === 'cards' && parts[1] && !parts[2]) { const sub = ACP.subject(parts[1]); if (sub && sub.ready && DECKS.includes(sub.id)) pageCardRun(sub); else pageNotFound(); }
    else if (parts[0] === 'armenian' && parts[1] === 'retry-all' && !parts[2]) { const ids = MISTAKES.armenian.list().slice(0, 20); if (!ids.length) { ACP.toast(t('mathNoMistakes')); location.replace('#/mistakes'); return; } startRun('retry', { ids, mode: 'practice' }); location.replace('#/armenian/retry'); return; }
    else if ((parts[0] === 'os' || parts[0] === 'python') && parts[1] === 'mistakes' && !parts[2]) pageWrongQuiz(ACP.subject(parts[0]));
    else {
      const sub = ACP.subject(parts[0]);
      if (!sub || !sub.ready) pageNotFound();
      else if (sub.kind === 'hy' && parts[1] === 't' && parts[2] && parts[3] === 'quiz' && !parts[4]) pageHyQuiz(sub, 't-' + parts[2]);
      else if (sub.kind === 'hy' && parts[1] === 't' && parts[2] && !parts[3]) pageHyTopic(sub, parts[2]);
      else if (sub.kind === 'hy' && (parts[1] === 'mix' || parts[1] === 'retry') && !parts[2]) pageHyQuiz(sub, parts[1]);
      else if (sub.kind === 'hy' && parts[1]) pageNotFound();
      else if (sub.kind === 'phys' && !parts[1]) pagePhys(sub);
      else if (sub.kind === 'phys' && parts[1] === 'formulas' && !parts[2]) pagePhysFormulas(sub);
      else if (sub.kind === 'phys' && parts[1] === 'mistakes' && !parts[2]) pagePhysMistakes(sub);
      else if (sub.kind === 'phys' && parts[1] === 't' && parts[2] && !parts[3]) pagePhysTopic(sub, parts[2]);
      else if (sub.kind === 'phys' && parts[1] === 't' && parts[2] && parts[3] === 'quiz' && !parts[4]) pagePhysQuiz(sub, 't-' + parts[2], '#/physics/t/' + parts[2], t('hyTopicQuiz', { t: L((pBank().TOPICS[parts[2]]) || '') }));
      else if (sub.kind === 'phys') { const v = /^\d{1,5}$/.test(parts[1] || '') ? +parts[1] : 0; if (v >= 1 && !parts[2]) pagePhysPaper(sub, v); else pageNotFound(); }
      else if (sub.kind === 'web' && !parts[1]) pageWeb(sub);
      else if (sub.kind === 'web' && parts[1] === 'play' && (!parts[2] || (wBank().GUIDE[parts[2]] && !parts[3]))) pageWebPlay(sub, parts[2]);
      else if (sub.kind === 'web' && parts[1] === 'mistakes' && !parts[2]) pageWebMistakes(sub);
      else if (sub.kind === 'web' && parts[1] === 't' && parts[2] && !parts[3]) pageWebTopic(sub, parts[2]);
      else if (sub.kind === 'web' && parts[1] === 't' && parts[2] && parts[3] === 'quiz' && !parts[4] && wBank().TOPICS[parts[2]]) pageWebQuiz(sub, 't-' + parts[2], '#/web/t/' + parts[2], t('hyTopicQuiz', { t: L(wBank().TOPICS[parts[2]]) }));
      else if (sub.kind === 'web') { const v = /^\d{1,5}$/.test(parts[1] || '') ? +parts[1] : 0; if (v >= 1 && !parts[2]) pageWebPaper(sub, v); else pageNotFound(); }
      else if (sub.kind === 'c' && !parts[1]) pageC(sub);
      else if (sub.kind === 'c' && parts[1] === 'convert' && !parts[2]) pageCConvert(sub);
      else if (sub.kind === 'c' && parts[1] === 'mistakes' && !parts[2]) pageCMistakes(sub);
      else if (sub.kind === 'c' && parts[1] === 't' && parts[2] && !parts[3]) pageCTopic(sub, parts[2]);
      else if (sub.kind === 'c' && parts[1] === 't' && parts[2] && parts[3] === 'quiz' && !parts[4] && cBank().TOPICS[parts[2]]) pageCQuiz(sub, 't-' + parts[2], '#/c/t/' + parts[2], t('hyTopicQuiz', { t: L(cBank().TOPICS[parts[2]]) }));
      else if (sub.kind === 'c') { const v = /^\d{1,5}$/.test(parts[1] || '') ? +parts[1] : 0; if (v >= 1 && !parts[2]) pageCPaper(sub, v); else pageNotFound(); }
      else if (sub.kind === 'math' && !parts[1]) pageMath(sub);
      else if (sub.kind === 'math' && parts[1] === 'sections' && !parts[2]) pageMathSections(sub);
      else if (sub.kind === 'math' && parts[1] === 'mistakes' && !parts[2]) pageMathMistakes(sub);
      else if (sub.kind === 'math' && parts[1] === 't' && parts[2] && !parts[3]) pageMathTopic(sub, parts[2]);
      else if (sub.kind === 'math' && parts[1] === 't' && parts[2] && parts[3] === 'quiz' && !parts[4]) pageMathQuiz(sub, 't-' + parts[2], '#/math/t/' + parts[2], t('hyTopicQuiz', { t: L((mBank().TOPICS[parts[2]]) || '') }));
      else if (sub.kind === 'math') { const v = /^\d{1,5}$/.test(parts[1] || '') ? +parts[1] : 0; if (v >= 1 && !parts[2]) pageMathPaper(sub, v); else pageNotFound(); }
      else if (sub.id === 'python' && parts[1] === 'fresh' && !parts[2] && ACP.banks.pylessons) pagePyFresh(sub);
      else if (sub.id === 'python' && parts[1] === 't' && parts[2] && !parts[3]) pagePyTopic(sub, parts[2]);
      else if (sub.id === 'python' && parts[1] === 't' && parts[2] && parts[3] === 'quiz' && !parts[4]) pagePyQuiz(sub, parts[2]);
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
    ['mouseover', 'mouseout', 'focusin', 'focusout'].forEach(ev => main().addEventListener(ev, chartHover));
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-keys]')) openKeys(); });
    document.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.getElementById('keysDlg')) return;
      const el = e.target; if (el && el.closest && el.closest('input:not([type=radio]):not([type=checkbox]), textarea, select, [contenteditable="true"]')) return;
      if (e.key === '?' || (e.shiftKey && e.code === 'Slash')) { e.preventDefault(); openKeys(); }
    });
    // accounts (optional)
    ACP.importData = importData;
    ACP.onCloudPulled = () => { if (!ACP.renderExam.cleanup && !cleanup) route({ keep: true }); };
    if (ACP.cloud) { ACP.cloud.on(onCloud); ACP.cloud.init(); }
    route();
    // Offline copy and "install as an app" (only over http/https; a double-clicked file has no service worker)
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (location.hash.startsWith('#/settings')) route({ keep: true }); });
  }
  ACP.route = route;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
