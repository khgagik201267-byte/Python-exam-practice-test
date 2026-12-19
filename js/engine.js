/* The exam engine: one renderer for every subject.
   A subject only supplies data (a list of questions); the engine handles answers, autosave,
   the timer, checking, self-grading, the terminal exercises and the results sheet.

   Question fields (all optional except type and pts):
     type     mc | open | code | debug | short | problem | term | pick | multi | fill
     pts      points;  section  key into subject.sections;  topic  key into subject.topics
     q        prompt (string or {hy,en});  code + lang  code block shown under the prompt
     o, a     options and index of the right one (mc);  why  explanation
     ans, ex, fix     model answer, explanation, fixed code (open / code / debug: self-graded)
     accept   accepted answers (short; acceptShow {hy, en} lists what to show per language; judge(a) replaces the
              comparison, hintFor(a) explains a near miss, extra() adds trusted HTML after the explanation, also on code);  parts [{label, accept, tol}] + solution (problem)
     task     {steps, setup, checks, solution} (term)
     Armenian types (compared with ACP.hyNorm: NFC, trim, any case, «և» = «եւ»):
     pick     stem (word with .... gaps), o labels, vals values, answer value, mark (word with [answer])
     multi    rows [{text, mark, all}], answer = indexes of the right rows (all or nothing)
     fill     parts (text and {k} gaps), opts, answers per gap (points per gap)
     check    true shows the "unverified" badge;  src / srcLine  where the item comes from */
(function () {
  const t = (k, v) => ACP.t(k, v), L = v => ACP.L(v), esc = ACP.esc, rich = ACP.rich;

  /* ---------- icons: one consistent 1.75 stroke set ---------- */
  const ICONS = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    cross: '<path d="M6 6l12 12M18 6L6 18"/>',
    dash: '<path d="M6 12h12"/>',
    clock: '<circle cx="12" cy="12" r="8.25"/><path d="M12 7.5V12l3 2"/>',
    right: '<path d="M9 5.5l6.5 6.5L9 18.5"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    left: '<path d="M15 5.5L8.5 12l6.5 6.5"/>',
    reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
    sun: '<circle cx="12" cy="12" r="3.75"/><path d="M12 2.75v2M12 19.25v2M2.75 12h2M19.25 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/>',
    moon: '<path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z"/>',
    monitor: '<rect x="3.25" y="4.25" width="17.5" height="12" rx="1.5"/><path d="M8.5 20h7M12 16.25V20"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.3.9a7.5 7.5 0 0 0-2.6-1.5L14.2 2.5h-4l-.4 2.5a7.5 7.5 0 0 0-2.6 1.5l-2.3-.9-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.3-.9a7.5 7.5 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.5 7.5 0 0 0 2.6-1.5l2.3.9 2-3.4z"/>',
    flag: '<path d="M5.5 21V4.5M5.5 4.5h11l-2 4 2 4h-11"/>',
    download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>',
    upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19.5h14"/>',
    code: '<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14"/>',
    focus: '<path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/>',
    keys: '<rect x="2.75" y="6.25" width="18.5" height="11.5" rx="1.5"/><path d="M6.5 10h1M10 10h1M13.5 10h1M17 10h.5M7.5 14h9"/>'
  };
  ACP.icon = (name, cls) => `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;

  /* ---------- toast (polite live region) ---------- */
  let toastTimer;
  ACP.toast = function (msg, kind) {
    const el = document.getElementById('toast'); if (!el) return;
    el.textContent = msg; el.className = 'toast is-on' + (kind ? ' is-' + kind : '');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.className = 'toast'; }, kind === 'bad' ? 6000 : 2600);
  };

  /* ---------- answer normalisation ---------- */
  function normText(s) {
    return String(s == null ? '' : s).trim().replace(/^\$\s*/, '').replace(/^sudo\s+/, '').replace(/\s+/g, ' ').replace(/[.。։]$/, '').toLowerCase();
  }
  function num(s) { const v = parseFloat(String(s).replace(',', '.').replace(/[^\d.\-eE]/g, '')); return isNaN(v) ? null : v; }
  function matches(answer, accept, tol) {
    if (answer == null || String(answer).trim() === '') return false;
    return accept.some(acc => {
      if (typeof acc === 'number') { const v = num(answer); return v != null && Math.abs(v - acc) <= (tol != null ? tol : 1e-9); }
      return normText(answer) === normText(acc);
    });
  }
  ACP.matches = matches;

  /* ---------- terminal state per question (replayed from the command list) ---------- */
  function buildShell(task, cmds) {
    const shell = ACP.Shell(task.setup || {});
    const lines = [];
    (cmds || []).forEach(c => { const p = shell.prompt(); const r = shell.exec(c); if (r.clear) lines.length = 0; else lines.push({ p, c, out: r.out }); });
    return { shell, lines };
  }
  function termChecks(q, cmds) {
    const { shell } = buildShell(q.task, cmds);
    return q.task.checks.map(c => shell.check(c));
  }
  ACP.termChecks = termChecks;

  /* Human description of a check, in the interface language. */
  function checkText(c) {
    if (c.d) return L(c.d);
    const hy = ACP.lang() === 'hy';
    const P = c.p ? `<code>${esc(c.p)}</code>` : '';
    switch (c.k) {
      case 'dir': return hy ? `Կա ${P} պանակը` : `Directory ${P} exists`;
      case 'file': return hy ? `Կա ${P} ֆայլը` : `File ${P} exists`;
      case 'absent': return hy ? `${P}-ն այլևս չկա` : `${P} no longer exists`;
      case 'has': return hy ? `${P}-ը պարունակում է «${esc(c.s)}»` : `${P} contains “${esc(c.s)}”`;
      case 'mode': return hy ? `${P}-ի թույլտվությունները՝ <code>${c.m}</code>` : `${P} has mode <code>${c.m}</code>`;
      case 'bits': return hy ? `${P}-ի թույլտվությունները համապատասխանում են <code>${c.m}</code>-ին` : `${P} permissions satisfy <code>${c.m}</code>`;
      case 'own': return hy ? `${P}-ի տերը՝ <code>${esc((c.u || '*') + ':' + (c.g || '*'))}</code>` : `${P} is owned by <code>${esc((c.u || '*') + ':' + (c.g || '*'))}</code>`;
      case 'user': { const det = [c.home && 'home ' + c.home, c.shell && 'shell ' + c.shell, c.comment && '“' + c.comment + '”'].filter(Boolean).join(', '); return (hy ? `Կա <code>${esc(c.u)}</code> օգտատերը` : `User <code>${esc(c.u)}</code> exists`) + (det ? ` (${esc(det)})` : ''); }
      case 'nouser': return hy ? `<code>${esc(c.u)}</code> օգտատերը ջնջված է` : `User <code>${esc(c.u)}</code> is deleted`;
      case 'group': return hy ? `Կա <code>${esc(c.g)}</code> խումբը${c.gid != null ? ' (GID ' + c.gid + ')' : ''}` : `Group <code>${esc(c.g)}</code> exists${c.gid != null ? ' (GID ' + c.gid + ')' : ''}`;
      case 'nogroup': return hy ? `<code>${esc(c.g)}</code> խումբը ջնջված է` : `Group <code>${esc(c.g)}</code> is deleted`;
      case 'member': return hy ? `<code>${esc(c.u)}</code>-ն <code>${esc(c.g)}</code> խմբում է` : `<code>${esc(c.u)}</code> is in group <code>${esc(c.g)}</code>`;
      case 'notmember': return hy ? `<code>${esc(c.u)}</code>-ն <code>${esc(c.g)}</code> խմբում չէ` : `<code>${esc(c.u)}</code> is not in group <code>${esc(c.g)}</code>`;
      case 'umask': return hy ? `umask-ը՝ <code>${c.m}</code>` : `umask is <code>${c.m}</code>`;
      case 'count': return hy ? `${P}-ում կա ${c.n} «${esc(c.glob)}» ֆայլ` : `${P} holds ${c.n} “${esc(c.glob)}” files`;
      case 'can': case 'cannot': {
        const ops = c.op.split('').map(b => ({ r: hy ? 'կարդալ' : 'read', w: hy ? 'գրել' : 'write', x: hy ? 'գործարկել/մտնել' : 'execute/enter' })[b]).join(hy ? ' և ' : ' and ');
        const U = `<code>${esc(c.u)}</code>`;
        return c.k === 'can' ? (hy ? `${U}-ը կարող է ${ops} ${P}` : `${U} can ${ops} ${P}`) : (hy ? `${U}-ը չի կարող ${ops} ${P}` : `${U} cannot ${ops} ${P}`);
      }
    }
    return '';
  }

  /* ---------- scoring ---------- */
  const hy = s => (ACP.hyNorm ? ACP.hyNorm(s) : String(s == null ? '' : s).trim().toLowerCase());
  const dash = v => (v === '—' ? '' : v);
  /* An Armenian word or row with "...." gaps, drawn as a line to write on. */
  const hyStem = s => esc(s).replace(/\.{3,}/g, '<span class="gap"><span class="sr-only">…</span></span>').replace(/\n/g, '<br>');
  const hyMark = m => (ACP.hyMark ? ACP.hyMark(m) : esc(m));
  function hasAnswer(q, a) {
    if (a == null) return false;
    if (q.type === 'mc' || q.type === 'pick') return typeof a === 'number';
    if (q.type === 'multi') return Array.isArray(a) && a.length > 0;
    if (q.type === 'problem' || q.type === 'fill' || q.type === 'parts') return Object.values(a).some(v => v != null && String(v).trim());
    if (q.type === 'term') return Array.isArray(a) && a.length > 0;
    if (q.type === 'sect') return typeof a === 'object' && Object.values(a).some(v => v != null && String(v).trim() !== '');
    return String(a).trim().length > 0;
  }
  function fillRes(q, a) { return q.answers.map((ans, k) => (a || {})[k] != null && (a || {})[k] !== '' && hy(dash(a[k])) === hy(dash(ans))); }
  function scoreOf(q, st, i) {
    const a = st.ans[i]; const max = q.pts;
    const answered = hasAnswer(q, a);
    switch (q.type) {
      case 'mc': return { earned: a === q.a ? max : 0, max, answered, pending: false, ok: a === q.a };
      case 'pick': { const ok = answered && hy(q.vals[a]) === hy(q.answer); return { earned: ok ? max : 0, max, answered, pending: false, ok }; }
      case 'multi': {
        const sel = (Array.isArray(a) ? a : []).slice().sort((x, y) => x - y);
        const ok = answered && sel.length === q.answer.length && sel.every((v, k) => v === q.answer[k]);
        return { earned: ok ? max : 0, max, answered, pending: false, ok };
      }
      case 'fill': {
        const res = fillRes(q, a); const n = res.filter(Boolean).length;
        return { earned: Math.round(max * n / res.length * 10) / 10, max, answered, pending: false, ok: n === res.length, parts: res };
      }
      case 'open': case 'code': case 'debug': {
        if (!answered) return { earned: 0, max, answered, pending: false, ok: false };
        const m = st.marks[i]; return { earned: m == null ? 0 : m, max, answered, pending: m == null, ok: m === max };
      }
      case 'short': { const auto = q.judge ? !!(answered && q.judge(a)) : matches(a, q.accept, q.tol); const ok = auto || !!st.ovr[i]; return { earned: ok ? max : 0, max, answered, pending: false, ok, auto }; }
      case 'problem': {
        if (st.ovr[i]) return { earned: max, max, answered, pending: false, ok: true };
        const res = q.parts.map((p, k) => matches((a || {})[k], p.accept, p.tol));
        const n = res.filter(Boolean).length; return { earned: Math.round(max * n / q.parts.length * 10) / 10, max, answered, pending: false, ok: n === q.parts.length, parts: res };
      }
      case 'term': {
        const res = termChecks(q, a || []); const n = res.filter(Boolean).length;
        return { earned: Math.round(max * n / res.length * 10) / 10, max, answered, pending: false, ok: n === res.length, checks: res };
      }
      case 'calc': { // final answer checked automatically; a wrong one can get part marks (self-graded 0–10)
        const auto = answered && ACP.math.check(q.ans, a); const m = st.marks[i];
        const earned = auto ? max : m != null ? Math.round(m / 10 * max * 10) / 10 : 0;
        return { earned, max, answered, pending: false, ok: earned >= max - 1e-9, auto };
      }
      case 'parts': { // physics problem: every part (ա, բ, գ) checked on its own
        const o = a || {}; const got = q.parts.map((p, k) => ACP.math.check(p.ans, o[k]) ? p.pts : 0);
        const raw = got.reduce((x, y) => x + y, 0), full = q.parts.reduce((x, p) => x + p.pts, 0);
        return { earned: Math.round(raw / full * max * 10) / 10, max, answered, pending: false, ok: raw === full, got };
      }
      case 'sect': { // (a) self-graded 0–5, (b) shape, (c) length, (d) area/perimeter: checked automatically
        const o = a || {}; const P = q.parts; const m = st.marks[i];
        const got = [m != null ? m : 0, o.shape === P[1].a ? P[1].pts : 0, ACP.math.check(P[2].ans, o.len) ? P[2].pts : 0, ACP.math.check(P[3].ans, o.fin) ? P[3].pts : 0];
        const raw = got.reduce((x, y) => x + y, 0), full = P.reduce((x, p) => x + p.pts, 0);
        return { earned: Math.round(raw / full * max * 10) / 10, max, answered, pending: !!(o.build && o.build.trim()) && m == null, ok: raw === full, got };
      }
    }
    return { earned: 0, max, answered, pending: false, ok: false };
  }
  ACP.scoreOf = scoreOf;

  /* ---------- rendering one question ---------- */
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  /* Python questions get a Run panel: the real exam has a compiler too. */
  /* Python: code and debug questions. C: only "write a function" (the browser's C is 32-bit, see js/crun.js). */
  const runnable = q => ((q.type === 'code' || q.type === 'debug') && q.lang === 'py' && !!ACP.py) || (q.type === 'code' && q.lang === 'c' && !!ACP.crun);
  const runner = q => q.lang === 'c' ? ACP.crun : ACP.py;
  const isC = q => q.lang === 'c';
  /* HTML/CSS answers: a live preview in a sandboxed frame (no scripts run in it). */
  const isWeb = q => q.type === 'code' && q.lang === 'html';
  const webFrame = (html, label, id) => `<div class="web-prev"><div class="web-prev-head">${esc(label)}</div><iframe class="web-frame"${id ? ` id="${id}"` : ''} sandbox="" title="${esc(label)}" srcdoc="${esc(html || '')}"></iframe></div>`;
  function runPanel(q, i, st, locked) {
    const inp = (st.stdin || {})[i] || '';
    return `<div class="run" data-run="${i}">
      <div class="run-bar">
        <button type="button" class="btn btn-small run-go" data-act="run" data-i="${i}">${ACP.icon('play')}${esc(t('runBtn'))}</button>
        ${isC(q) && q.tests ? `<button type="button" class="btn btn-small run-go run-tests" data-act="run-tests" data-i="${i}">${ACP.icon('check')}${esc(t('runTests', { n: q.tests.length }))}</button>` : ''}
        <button type="button" class="btn btn-small btn-quiet run-stop" data-act="run-stop" data-i="${i}" hidden>${esc(t('runStop'))}</button>
        ${q.type === 'debug' && !locked ? `<button type="button" class="btn btn-small btn-quiet" data-act="run-paste" data-i="${i}">${esc(t('runPaste'))}</button>` : ''}
        <span class="run-status" aria-live="polite"></span>
        <span class="run-keys muted">${esc(t('runKeys'))}</span>
      </div>
      <details class="run-in"${inp ? ' open' : ''}><summary>${esc(t(isC(q) ? 'runInC' : 'runIn'))}</summary>
        <label class="sr-only" for="in${i}">${esc(t(isC(q) ? 'runInC' : 'runIn'))}</label><textarea id="in${i}" class="run-stdin mono" data-stdin="${i}" rows="3" placeholder="${esc(t('runInPh'))}" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(inp)}</textarea></details>
      <pre class="run-out" hidden></pre>
    </div>`;
  }

  /* Editor keys in a code box: Enter keeps the indent (+4 after ':'), Shift+Tab and Backspace remove 4 spaces,
     Tab on several lines indents them all. Returns true when it handled the key. */
  function codeKey(el, e) {
    const v = el.value, s = el.selectionStart, en = el.selectionEnd;
    const ls = v.lastIndexOf('\n', s - 1) + 1;
    const fire = () => el.dispatchEvent(new Event('input', { bubbles: true }));
    if (e.key === 'Enter' && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey && !e.isComposing) {
      const line = v.slice(ls, s); const ind = line.match(/^[ \t]*/)[0];
      e.preventDefault(); el.setRangeText('\n' + ind + (/:\s*(#.*)?$/.test(line) ? '    ' : ''), s, en, 'end'); fire(); return true;
    }
    if (e.key === 'Tab' && (e.shiftKey || v.slice(s, en).includes('\n'))) {
      e.preventDefault();
      const le = v.indexOf('\n', Math.max(en - (en > s && v[en - 1] === '\n' ? 1 : 0), s)); const be = le < 0 ? v.length : le;
      const block = v.slice(ls, be);
      const out = e.shiftKey ? block.replace(/^ {1,4}/gm, '') : block.replace(/^/gm, '    ');
      el.setRangeText(out, ls, be, 'preserve');
      if (s === en) { const moved = out.length - block.length; el.selectionStart = el.selectionEnd = Math.max(ls, s + moved); }
      else { el.selectionStart = ls; el.selectionEnd = ls + out.length; }
      fire(); return true;
    }
    if (e.key === 'Backspace' && s === en && s > ls) {
      const before = v.slice(ls, s);
      if (/^ +$/.test(before)) { e.preventDefault(); const n = before.length % 4 || 4; el.setRangeText('', s - n, s, 'end'); fire(); return true; }
    }
    return false;
  }

  function answerArea(q, i, st, locked) {
    const a = st.ans[i];
    const dis = locked ? ' disabled' : '';
    switch (q.type) {
      case 'mc':
        return `<fieldset class="opts"><legend class="sr-only">${esc(t('jumpTo', { n: i + 1 }))}</legend>` +
          q.o.map((o, j) => `<label class="opt${locked && j === q.a && a !== j ? ' is-right' : ''}" data-opt="${j}"><input type="radio" name="q${i}" value="${j}"${a === j ? ' checked' : ''}${dis}><span class="opt-key" aria-hidden="true">${LETTERS[j]}</span><span class="opt-text${q.mono ? ' mono' : ''}">${esc(L(o))}</span></label>`).join('') + '</fieldset>';
      case 'pick': {
        // Short labels (letters, numbers) sit in one row of chips; words and right/wrong use the list.
        const chips = !q.wide && q.o.every(o => String(L(o)).length <= 3);
        const s = locked ? scoreOf(q, st, i) : null;
        return `${q.stem ? `<p class="hy-stem${q.stemWord ? ' is-word' : ''}" lang="hy">${hyStem(q.stem)}</p>` : ''}<fieldset class="opts${chips ? ' opts-chips' : ''}"><legend class="sr-only">${esc(t('jumpTo', { n: i + 1 }))}</legend>` +
          q.o.map((o, j) => {
            const right = locked && hy(q.vals[j]) === hy(q.answer);
            return `<label class="opt${right && !(s && s.ok && a === j) ? ' is-right' : ''}" data-opt="${j}"><input type="radio" name="q${i}" value="${j}"${a === j ? ' checked' : ''}${dis}>${chips ? '' : `<span class="opt-key" aria-hidden="true">${LETTERS[j]}</span>`}<span class="opt-text" lang="hy">${esc(L(o))}</span></label>`;
          }).join('') + '</fieldset>';
      }
      case 'multi': {
        const sel = Array.isArray(a) ? a : [];
        return `<fieldset class="opts opts-multi"><legend class="sr-only">${esc(t('jumpTo', { n: i + 1 }))}</legend>` +
          q.rows.map((r, j) => `<label class="opt" data-opt="${j}"><input type="checkbox" name="q${i}" value="${j}"${sel.includes(j) ? ' checked' : ''}${dis}><span class="opt-key opt-box" aria-hidden="true">${LETTERS[j]}</span><span class="opt-text" lang="hy">${hyStem(r.text)}</span></label>`).join('') + '</fieldset>';
      }
      case 'fill': {
        const res = locked ? fillRes(q, a) : null;
        return `<div class="fill" lang="hy">${q.parts.map(p => {
          if (typeof p === 'string') return esc(p);
          const v = (a || {})[p.k] || '';
          return `<select class="fill-sel${res ? (res[p.k] ? ' is-good' : ' is-bad') : ''}" data-gap="${p.k}" aria-label="${esc(t('gapN', { n: p.k + 1 }))}"${dis}><option value=""${v ? '' : ' selected'}>…</option>${q.opts.map(o => `<option value="${esc(o)}"${v === o ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
        }).join('')}</div>${q.author ? `<p class="fill-author">${esc(q.author)}</p>` : ''}`;
      }
      case 'open': case 'code': case 'debug':
        return `<label class="sr-only" for="t${i}">${esc(t('answerPh'))}</label><textarea id="t${i}" class="answer${q.type !== 'open' ? ' mono' : ''}${runnable(q) ? ' code-edit' : ''}" rows="${q.type === 'open' ? 4 : runnable(q) ? 10 : 7}" placeholder="${esc(t(runnable(q) ? 'codePh' : 'answerPh'))}" spellcheck="false" autocapitalize="off" autocomplete="off"${locked ? ' readonly' : ''}>${esc(a || '')}</textarea>${runnable(q) ? runPanel(q, i, st, locked) : ''}${isWeb(q) ? webFrame(a, t('webPreview'), 'wf' + i) : ''}`;
      case 'short':
        return `<div class="short"><label class="sr-only" for="s${i}">${esc(t('shortPh'))}</label><input id="s${i}" class="answer-line${q.mono ? ' mono' : ''}" type="text" value="${esc(a || '')}" placeholder="${esc(t('shortPh'))}" spellcheck="false" autocapitalize="off" autocomplete="off"${locked ? ' readonly' : ''}>${q.unit ? `<span class="unit">${esc(L(q.unit))}</span>` : ''}</div>`;
      case 'problem':
        return '<div class="parts">' + q.parts.map((p, k) => `<label class="part"><span class="part-label">${rich(L(p.label))}</span><span class="part-input"><input class="answer-line" type="text" inputmode="decimal" data-part="${k}" value="${esc((a || {})[k] || '')}" spellcheck="false" autocomplete="off"${locked ? ' readonly' : ''}>${p.unit ? `<span class="unit">${esc(L(p.unit))}</span>` : ''}</span></label>`).join('') + '</div>';
      case 'term':
        return termArea(q, i, st, locked);
      case 'calc':
        return `<div class="short calc"><label class="sr-only" for="s${i}">${esc(t('calcPh'))}</label><input id="s${i}" class="answer-line" type="text" value="${esc(a || '')}" placeholder="${esc(t('calcPh'))}" spellcheck="false" autocapitalize="off" autocomplete="off"${locked ? ' readonly' : ''}>${q.unit ? `<span class="unit">${rich(L(q.unit))}</span>` : ''}</div>${locked || q.noSym ? '' : symBar(i)}`;
      case 'parts': {
        const o = a || {}; const pw = q.parts.reduce((x, p) => x + p.pts, 0);
        return `<div class="sect-parts">${q.parts.map((p, k) => `<div class="sect-part"><p class="sect-q">${rich(L(p.q))} <span class="muted">· ${fmtPts(p.pts / pw * q.pts)}</span></p><div class="short calc"><input class="answer-line" type="text" inputmode="text" data-part="${k}" value="${esc(o[k] || '')}" placeholder="${esc(t('calcPh'))}" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="${esc(L(p.q))}"${locked ? ' readonly' : ''}>${p.unit ? `<span class="unit">${rich(L(p.unit))}</span>` : ''}</div></div>`).join('')}</div>`;
      }
      case 'sect': {
        const o = a || {}; const P = q.parts;
        return `<figure class="fig-wrap">${ACP.math.figure(q.fig)}</figure>
          <div class="sect-parts">
            <div class="sect-part"><p class="sect-q">${rich(L(P[0].q))} <span class="muted">· ${P[0].pts}</span></p><textarea class="sect-build" data-sp="build" rows="4" aria-label="${esc(t('sectBuildPh'))}" placeholder="${esc(t('sectBuildPh'))}"${locked ? ' readonly' : ''}>${esc(o.build || '')}</textarea></div>
            <div class="sect-part"><p class="sect-q">${rich(L(P[1].q))} <span class="muted">· ${P[1].pts}</span></p><fieldset class="opts opts-shape"><legend class="sr-only">${esc(L(P[1].q))}</legend>${P[1].o.map((x, j) => `<label class="opt${locked && j === P[1].a ? ' is-right' : locked && o.shape === j ? ' is-wrong' : ''}" data-opt="${j}"><input type="radio" name="q${i}s" value="${j}" data-sp="shape"${o.shape === j ? ' checked' : ''}${dis}><span class="opt-text">${esc(L(x))}</span></label>`).join('')}</fieldset></div>
            <div class="sect-part"><p class="sect-q">${rich(L(P[2].q))} <span class="muted">· ${P[2].pts}</span></p><input class="answer-line" type="text" data-sp="len" value="${esc(o.len || '')}" placeholder="${esc(t('calcPh'))}" spellcheck="false" autocomplete="off" aria-label="${esc(L(P[2].q))}"${locked ? ' readonly' : ''}></div>
            <div class="sect-part"><p class="sect-q">${rich(L(P[3].q))} <span class="muted">· ${P[3].pts}</span></p><input class="answer-line" type="text" data-sp="fin" value="${esc(o.fin || '')}" placeholder="${esc(t('calcPh'))}" spellcheck="false" autocomplete="off" aria-label="${esc(L(P[3].q))}"${locked ? ' readonly' : ''}>${locked ? '' : symBar(i)}</div>
          </div>`;
      }
    }
    return '';
  }
  /* Buttons for the symbols that are hard to type on a laptop or phone; they type into the answer box last used. */
  const SYMS = ['√', 'π', '∞', '∪', '≤', '≥', '²', '±', '∅'];
  const symBar = i => `<div class="sym-bar" role="group" aria-label="${esc(t('symBar'))}">${SYMS.map(c => `<button type="button" class="key sym" data-sym="${c}" data-i="${i}" tabindex="-1">${c}</button>`).join('')}</div>`;
  /* Slider for marks the student gives themself (part marks of an exercise, the construction of a section). */
  function selfSlider(i, m, top) {
    return `<label class="self-range"><span>${esc(t('selfGrade'))}</span><input type="range" min="0" max="${top}" step="1" value="${m != null ? m : 0}" data-selfmark="${i}"><output>${m != null ? m : '–'} / ${top}</output></label>`;
  }
  function termArea(q, i, st, locked) {
    const steps = q.task.steps.map(s => `<li>${rich(L(s))}</li>`).join('');
    return `<div class="task"><h4 class="task-h">${esc(t('steps'))}</h4><ol class="task-steps">${steps}</ol></div>
      <div class="term" data-term="${i}">
        <div class="term-out" id="to${i}" role="log" aria-live="polite" aria-label="Terminal"></div>
        ${locked ? '' : `<form class="term-line" data-term-form="${i}" autocomplete="off"><label class="term-prompt" for="ti${i}" id="tp${i}"></label><input id="ti${i}" class="term-input" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" enterkeyhint="send" placeholder="${esc(t('termPh'))}"></form>`}
      </div>
      ${locked ? '' : `<div class="term-keys" role="toolbar" aria-label="Terminal keys">
        <button type="button" class="key" data-key="tab" data-i="${i}">Tab</button><button type="button" class="key" data-key="up" data-i="${i}" aria-label="Previous command">↑</button><button type="button" class="key" data-key="down" data-i="${i}" aria-label="Next command">↓</button>
        <button type="button" class="key" data-ins="/" data-i="${i}">/</button><button type="button" class="key" data-ins="-" data-i="${i}">-</button><button type="button" class="key" data-ins="~" data-i="${i}">~</button><button type="button" class="key" data-ins="*" data-i="${i}">*</button>
        <button type="button" class="key key-wide" data-act="term-reset" data-i="${i}">${ACP.icon('reset')}<span>${esc(t('resetTerm'))}</span></button></div>`}`;
  }
  function drawTerm(root, q, i, st) {
    const out = root.querySelector('#to' + i); if (!out) return;
    const { shell, lines } = buildShell(q.task, st.ans[i] || []);
    out.innerHTML = `<div class="term-note">${esc(t('termHelp'))}</div>` + lines.map(l => `<div class="term-cmd"><span class="term-p">${esc(l.p)}</span> ${esc(l.c)}</div>${l.out ? `<pre class="term-res">${esc(l.out)}</pre>` : ''}`).join('');
    const p = root.querySelector('#tp' + i); if (p) p.textContent = shell.prompt();
    out.scrollTop = out.scrollHeight;
    return shell;
  }

  function verdict(kind, earned, max) {
    const label = { good: t('correct'), bad: t('wrong'), none: t('noAnswer'), mid: t('partly'), ask: t('compare') }[kind];
    const ic = { good: 'check', bad: 'cross', none: 'dash', mid: 'dash', ask: 'flag' }[kind];
    return `<div class="verdict is-${kind}">${ACP.icon(ic)}<span class="verdict-label">${esc(label)}</span>${max != null ? `<span class="verdict-pts">${fmtPts(earned)} / ${fmtPts(max)}</span>` : ''}</div>`;
  }
  const fmtPts = n => (Math.round(n * 10) / 10).toString();

  function feedback(q, i, st) {
    const s = scoreOf(q, st, i); const a = st.ans[i];
    const why = q.why ? `<div class="fb-block"><h4>${esc(t('explanation'))}</h4><p>${rich(L(q.why))}</p></div>` : '';
    switch (q.type) {
      case 'mc':
        return verdict(!s.answered ? 'none' : s.ok ? 'good' : 'bad', s.earned, s.max) +
          (s.ok ? '' : `<p class="fb-answer">${esc(t('rightAnswer'))}: <b>${LETTERS[q.a]}</b> · <span class="${q.mono ? 'mono' : ''}">${esc(L(q.o[q.a]))}</span></p>`) + why + srcLine(q);
      case 'pick': {
        let h = verdict(!s.answered ? 'none' : s.ok ? 'good' : 'bad', s.earned, s.max);
        const right = q.o[q.vals.findIndex(v => hy(v) === hy(q.answer))];
        if (!s.ok) h += `<p class="fb-answer">${esc(t('rightAnswer'))}: <b lang="hy">${esc(L(right))}</b></p>`;
        if (q.mark) h += `<p class="hy-full" lang="hy">${hyMark(q.mark)}</p>`;
        return h + why + srcLine(q);
      }
      case 'multi': {
        const sel = Array.isArray(a) ? a : [];
        const good = q.rows.filter((r, j) => sel.includes(j) === r.all).length;
        let h = verdict(!s.answered ? 'none' : s.ok ? 'good' : 'bad', s.earned, s.max);
        if (s.answered && !s.ok) h += `<p class="fb-hint">${esc(t('rowsRight', { a: good, n: q.rows.length }))}</p>`;
        h += '<ol class="rows-fix">' + q.rows.map((r, j) => {
          const picked = sel.includes(j); const fine = picked === r.all;
          const tag = r.all ? t('rowAll') : t('rowNotAll');
          const why2 = !fine ? (picked ? t('rowWrongPick') : t('rowMissed')) : '';
          return `<li class="${r.all ? 'is-all' : ''}${fine ? '' : ' is-miss'}"><span class="rows-key">${LETTERS[j]}</span>${ACP.icon(fine ? 'check' : 'cross', fine ? 'is-good' : 'is-bad')}<span class="rows-text" lang="hy">${hyMark(r.mark)}</span><span class="rows-note">${esc(tag)}${why2 ? ' · <b>' + esc(why2) + '</b>' : ''}${r.check ? ' · ' + badge() : ''}</span></li>`;
        }).join('') + '</ol>';
        return h + srcLine(q);
      }
      case 'fill': {
        const res = s.parts; const n = res.filter(Boolean).length;
        let h = verdict(!s.answered ? 'none' : s.ok ? 'good' : n ? 'mid' : 'bad', s.earned, s.max);
        h += `<p class="fb-hint">${esc(t('gapsRight', { a: n, n: res.length }))}</p>`;
        let k = -1;
        h += `<p class="hy-full fill-key" lang="hy">${esc(q.mark).replace(/\[([^\]]*)\]/g, (m, g) => { k++; const ok = res[k]; const mine = (a || {})[k]; return `<b class="hy-ins ${ok ? 'is-good' : 'is-bad'}">${g === '-' ? '·' : g}</b>${!ok && mine ? `<del class="hy-mine">${esc(mine)}</del>` : ''}`; }).replace(/\n/g, '<br>')}</p>`;
        return h + srcLine(q);
      }
      case 'open': case 'code': case 'debug': {
        let model;
        if (q.type === 'open') model = `<div class="fb-block"><h4>${esc(t('rightAnswer'))}</h4><p>${rich(L(q.ans))}</p></div>`;
        const runModel = runnable(q) ? `<p><button type="button" class="btn btn-small btn-quiet" data-act="${isC(q) && q.tests ? 'run-model-tests' : 'run-model'}" data-i="${i}">${ACP.icon('play')}${esc(t(isC(q) && q.tests ? 'runModelTests' : 'runModel'))}</button></p>` : '';
        if (q.type === 'code') model = `<div class="fb-block"><h4>${esc(t('modelSolution'))}</h4><pre class="code"><code>${ACP.hl(q.ans, q.lang)}</code></pre>${runModel}${isWeb(q) ? webFrame(q.ans, t('webModelPreview')) : ''}${q.ex ? `<h4>${esc(t('explanation'))}</h4><p>${rich(L(q.ex))}</p>` : ''}</div>`;
        else model = `<div class="fb-block"><h4>${esc(t('fixedCode'))}</h4><pre class="code"><code>${ACP.hl(q.fix, q.lang)}</code></pre>${runModel}<h4>${esc(t('whatWrong'))}</h4><p>${rich(L(q.ans))}</p></div>`;
        if (q.extra) model += q.extra();
        model += srcLine(q);
        if (!s.answered) return verdict('none', 0, s.max) + model;
        const m = st.marks[i]; const half = q.raw != null ? q.pts / 2 : Math.round(q.pts / 2);
        const head = m == null ? verdict('ask') : verdict(m === q.pts ? 'good' : m > 0 ? 'mid' : 'bad', m, q.pts);
        return head + model + `<p class="fb-hint">${esc(t(q.lang === 'c' ? 'selfHintC' : q.lang === 'html' ? 'selfHintWeb' : 'selfHint'))}</p><div class="self" role="group">` +
          [[q.pts, 'selfFull'], [half, 'selfHalf'], [0, 'selfZero']].map(([v, k]) => `<button type="button" class="btn btn-small${m === v ? ' is-on' : ''}" data-act="mark" data-i="${i}" data-v="${v}" aria-pressed="${m === v}">${esc(t(k, { p: fmtPts(v) }))}</button>`).join('') + '</div>';
      }
      case 'short': {
        const accepted = (q.acceptShow ? L(q.acceptShow) : q.accept).map(x => `<code>${esc(String(x))}</code>`);
        let h = verdict(!s.answered ? 'none' : s.ok ? 'good' : 'bad', s.earned, s.max);
        h += `<p class="fb-answer">${esc(t('rightAnswer'))}: ${accepted[0]}${accepted.length > 1 ? ` <span class="muted">· ${esc(t('acceptedAlso'))} ${accepted.slice(1).join(', ')}</span>` : ''}</p>`;
        const hint = s.answered && !s.auto && q.hintFor ? q.hintFor(a) : null;
        if (hint) h += `<p class="fb-hint">${esc(L(hint))}</p>`;
        if (s.answered && !s.auto) h += `<button type="button" class="btn btn-small btn-quiet" data-act="ovr" data-i="${i}">${esc(st.ovr[i] ? t('countMineUndo') : t('countMine'))}</button>`;
        return h + why + (q.extra ? q.extra() : '');
      }
      case 'problem': {
        let h = verdict(!s.answered ? 'none' : s.ok ? 'good' : s.earned > 0 ? 'mid' : 'bad', s.earned, s.max);
        h += '<ul class="part-results">' + q.parts.map((p, k) => { const ok = st.ovr[i] || (s.parts && s.parts[k]); return `<li class="${ok ? 'is-good' : 'is-bad'}">${ACP.icon(ok ? 'check' : 'cross')}<span>${rich(L(p.label))} <b>${esc(String(p.accept[0]))}</b>${p.unit ? ' ' + esc(L(p.unit)) : ''}</span></li>`; }).join('') + '</ul>';
        if (s.answered && !(s.parts || []).every(Boolean)) h += `<button type="button" class="btn btn-small btn-quiet" data-act="ovr" data-i="${i}">${esc(st.ovr[i] ? t('countMineUndo') : t('countMine'))}</button>`;
        if (q.solution) h += `<div class="fb-block"><h4>${esc(t('modelSolution'))}</h4><pre class="code"><code>${esc(L(q.solution))}</code></pre></div>`;
        return h + why;
      }
      case 'calc': {
        const m = st.marks[i];
        let h = verdict(!s.answered ? 'none' : s.auto ? 'good' : s.earned > 0 ? 'mid' : 'bad', s.earned, s.max);
        h += `<p class="fb-answer">${esc(t('rightAnswer'))}: $${q.tex}$${q.unit ? ' ' + rich(L(q.unit)) : ''} <span class="muted">· ${esc(t('typeAs'))} <code>${esc(q.plain)}</code></span></p>`;
        h += `<div class="fb-block"><h4>${esc(t('solutionSteps'))}</h4><ol class="sol-steps">${q.sol.map(x => `<li>${rich(L(x))}</li>`).join('')}</ol></div>`;
        if (s.answered && !s.auto) h += `<p class="fb-hint">${esc(t('selfHintMath'))}</p>` + selfSlider(i, m, 10);
        return h;
      }
      case 'parts': {
        const o = a || {}; const g = s.got; const pw = q.parts.reduce((x, p) => x + p.pts, 0);
        let h = verdict(!s.answered ? 'none' : s.ok ? 'good' : s.earned > 0 ? 'mid' : 'bad', s.earned, s.max);
        h += q.parts.map((p, k) => `<div class="sect-fb ${g[k] > 0 ? 'is-good' : o[k] && String(o[k]).trim() ? 'is-bad' : ''}"><h4><span>${rich(L(p.q))}</span> <span class="sect-pts">${fmtPts(g[k] / pw * q.pts)} / ${fmtPts(p.pts / pw * q.pts)}</span></h4><p class="fb-answer">${esc(t('rightAnswer'))}: $${p.tex}$${p.unit ? ' ' + rich(L(p.unit)) : ''} <span class="muted">· ${esc(t('typeAs'))} <code>${esc(p.plain)}</code></span></p></div>`).join('');
        h += `<div class="fb-block"><h4>${esc(t('solutionSteps'))}</h4><ol class="sol-steps">${q.sol.map(x => `<li>${rich(L(x))}</li>`).join('')}</ol></div>`;
        return h;
      }
      case 'sect': {
        const P = q.parts; const o = a || {}; const g = s.got; const m = st.marks[i];
        const row = (k, ok, body) => `<div class="sect-fb ${ok === true ? 'is-good' : ok === false ? 'is-bad' : ''}"><h4><span>${rich(L(P[k].q))}</span> <span class="sect-pts">${fmtPts(g[k])} / ${P[k].pts}</span></h4>${body}</div>`;
        let h = verdict(!s.answered ? 'none' : s.pending ? 'ask' : s.ok ? 'good' : s.earned > 0 ? 'mid' : 'bad', s.earned, s.max);
        h += row(0, m == null ? null : m === P[0].pts, `<ol class="sol-steps">${q.steps.map(x => `<li>${rich(L(x))}</li>`).join('')}</ol>` + (s.answered ? `<p class="fb-hint">${esc(t('selfHintBuild'))}</p>` + selfSlider(i, m, P[0].pts) : ''));
        h += row(1, g[1] > 0, `<p class="fb-answer">${esc(t('rightAnswer'))}: <b>${esc(L(P[1].o[P[1].a]))}</b></p><p>${rich(L(P[1].why))}</p>`);
        h += row(2, g[2] > 0, `<p class="fb-answer">${esc(t('rightAnswer'))}: $${P[2].tex}$ <span class="muted">· ${esc(t('typeAs'))} <code>${esc(P[2].plain)}</code></span></p><p>${rich(L(P[2].why))}</p>`);
        h += row(3, g[3] > 0, `<p class="fb-answer">${esc(t('rightAnswer'))}: $${P[3].tex}$ <span class="muted">· ${esc(t('typeAs'))} <code>${esc(P[3].plain)}</code></span></p><p>${rich(L(P[3].why))}</p>`);
        return h;
      }
      case 'term': {
        const res = s.checks; const n = res.filter(Boolean).length;
        let h = verdict(!s.answered ? 'none' : s.ok ? 'good' : n ? 'mid' : 'bad', s.earned, s.max);
        h += `<div class="fb-block"><h4>${esc(t('checks'))} · ${esc(t('checksPassed', { a: n, b: res.length }))}</h4><ul class="checks">` + q.task.checks.map((c, k) => `<li class="${res[k] ? 'is-good' : 'is-bad'}">${ACP.icon(res[k] ? 'check' : 'cross')}<span>${checkText(c)}</span></li>`).join('') + '</ul></div>';
        h += `<div class="fb-block"><h4>${esc(t('modelSolution'))}</h4><pre class="code"><code>${esc(q.task.solution)}</code></pre></div>`;
        return h + why;
      }
    }
    return '';
  }
  /* "Unverified" badge for answers worked out from the rule but not confirmed. */
  function badge() { return `<span class="badge-check" title="${esc(t('uncheckedHint'))}">⚠ ${esc(t('unchecked'))}</span>`; }
  /* Where an item comes from (book, page, exercise, row, photo). */
  function srcLine(q) {
    const line = q.srcLine ? L(q.srcLine) : '';
    const rule = q.ruleHref ? `<a href="${q.ruleHref}">${esc(t('seeRule'))}</a>` : '';
    return line || rule ? `<p class="fb-src">${esc(line)}${line && rule ? ' · ' : ''}${rule}</p>` : '';
  }

  function questionHTML(q, i, st, cfg) {
    const locked = !!st.checked[i] || st.done;
    const sec = cfg.subj.sections && cfg.subj.sections.find(s => s.id === q.section);
    const skip = cfg.allowSkip && !locked ? `<button type="button" class="btn btn-small btn-quiet" data-act="skip" data-i="${i}">${esc(st.skip[i] ? t('unskipQ') : t('skipQ'))}</button>` : '';
    const checkBtn = st.mode === 'practice' && !locked && !(cfg.instant && q.type === 'pick');
    const actions = checkBtn || skip ? `<div class="q-actions">${checkBtn ? `<button type="button" class="btn btn-small" data-act="check" data-i="${i}">${esc(t('check'))}</button>` : ''}${skip}</div>` : '';
    const s = locked ? scoreOf(q, st, i) : null;
    const state = locked ? (s.pending ? 'is-pending' : s.ok ? 'is-good' : s.earned > 0 ? 'is-mid' : 'is-bad') : (st.skip[i] ? 'is-skipped' : '');
    return `<section class="q ${state}" id="q${i}" data-i="${i}" aria-labelledby="qh${i}">
      <header class="q-head"><h3 class="q-num" id="qh${i}">${i + 1}</h3><span class="q-type">${esc(L(sec ? sec.label : q.section || ''))}${q.topic && cfg.subj.topics && cfg.subj.topics[q.topic] ? ` · ${esc(L(cfg.subj.topics[q.topic]))}` : ''}</span>${q.check ? badge() : ''}<span class="q-pts">${q.raw != null ? `${esc(t('pts', { p: q.raw }))} <span class="muted">· ${fmtPts(q.pts)}/100</span>` : esc(t('pts', { p: fmtPts(q.pts) }))}</span></header>
      <div class="q-body">
        <div class="q-text"${q.lang === 'hy' && typeof q.q === 'string' ? ' lang="hy"' : ''}>${rich(L(q.q))}</div>${q.svg ? `<figure class="fig-wrap">${q.svg}</figure>` : ''}
        ${q.gloss ? `<p class="q-gloss">${esc(L(q.gloss))}</p>` : ''}
        ${q.code ? `<pre class="code"><code>${ACP.hl(q.code, q.lang)}</code></pre>` : ''}
        ${answerArea(q, i, st, locked)}
        ${st.skip[i] && !locked ? `<p class="skip-note">${esc(t('skippedQ'))}</p>` : ''}
        ${actions}
        <div class="fb" id="fb${i}">${locked ? feedback(q, i, st) : ''}</div>
      </div>
    </section>`;
  }

  /* One line in the "mistakes" list: the correct form and a link to the rule. */
  function mistakeHTML(q, i, a) {
    let what = '';
    if (q.type === 'pick' && q.section === 'tf') {
      const full = String(q.mark || '').replace(/\[-\]/g, '').replace(/\[([^\]]*)\]/g, '$1');
      what = hy(full) === hy(q.stem) ? `${hyMark(q.mark)} <span class="muted">(${esc(t('wasCorrect'))})</span>` : `<del>${esc(q.stem)}</del> → ${hyMark(q.mark)}`;
    } else if (q.type === 'pick' && q.section === 'count') what = `${hyMark(q.mark)} → <b>${esc(q.answer)}</b>`;
    else if (q.type === 'pick') what = q.mark ? hyMark(q.mark) : esc(L(q.answer));
    else if (q.type === 'multi') { const ok = q.rows.filter(r => r.all); what = `${esc(t('rightRows'))}: ${ok.map(r => hyMark(r.mark)).join(' <span class="muted">/</span> ')}`; }
    else if (q.type === 'fill') {
      const res = fillRes(q, a); let k = 0; const bits = [];
      String(q.mark).split(/\s+/).forEach(tok => { const n = (tok.match(/\[[^\]]*\]/g) || []).length; if (!n) return; if (res.slice(k, k + n).some(x => !x)) bits.push(hyMark(tok.replace(/[։,.՝]+$/, ''))); k += n; });
      what = bits.join(', ');
    }
    else what = esc(L(q.q)).slice(0, 80);
    return `<li><a class="mistake-n" href="#q${i}" data-jump="${i}" aria-label="${esc(t('jumpTo', { n: i + 1 }))}">${i + 1}</a><span class="mistake-what" lang="hy">${what}</span>${q.ruleHref ? `<a class="mistake-rule" href="${q.ruleHref}">${esc(t('seeRule'))}</a>` : ''}</li>`;
  }

  /* ---------- the exam page ---------- */
  ACP.renderExam = function (root, cfg) {
    const Q = cfg.questions, N = Q.length;
    const key = 'exam-' + cfg.subj.id + '-' + cfg.key;
    // Signature of the paper: ids (or English text) so switching the language does not reset it.
    const sig = Q.map(q => q.type + ':' + (q.id || String(q.q && typeof q.q === 'object' ? q.q.en : q.q).slice(0, 24))).join('|');
    let st = ACP.store.get(key, null);
    if (!st || st.sig !== sig) {
      st = { sig, start: Date.now(), end: cfg.minutes ? Date.now() + cfg.minutes * 60e3 : null, mode: cfg.mode, done: false, ans: {}, checked: {}, marks: {}, ovr: {}, skip: {} };
      ACP.store.set(key, st);
    }
    const save = () => ACP.store.set(key, st);
    let tick = null, saveTimer = null, confirmOpen = false, webTimer = null;
    /* Focus mode: the site's header and footer are hidden. On by itself in exam mode; the bar's button turns it on or off. */
    const timedExam = () => !st.done && st.mode === 'exam';
    let focusOn = timedExam();
    const applyFocus = () => { document.body.classList.toggle('is-focus', focusOn && !st.done); const b = root.querySelector('[data-act="focus"]'); if (b) b.setAttribute('aria-pressed', String(focusOn)); };
    /* Leaving a paper in exam mode asks first: the answers are kept, but the timer keeps running. */
    ACP.leaveGuard = () => !timedExam() || confirm(t('focusLeave'));
    const onUnload = e => { if (timedExam()) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', onUnload);

    const answeredCount = () => Q.filter((q, i) => hasAnswer(q, st.ans[i])).length;
    const total = () => Q.reduce((s, q, i) => s + scoreOf(q, st, i).earned, 0);

    function barHTML() {
      return `<div class="exam-bar" role="region" aria-label="${esc(L(cfg.subj.name))}">
        <div class="exam-bar-in">
          <div class="eb-title"><a class="eb-back" href="${cfg.backHash || '#/' + cfg.subj.id}" aria-label="${esc(cfg.backLabel || t('allVariants'))}">${ACP.icon('left')}</a><span><b>${esc(L(cfg.subj.short || cfg.subj.name))}</b> · ${esc(cfg.label)}</span></div>
          <div class="eb-count" id="ebCount"></div>
          ${cfg.minutes ? `<div class="eb-timer" id="ebTimer" role="timer" aria-label="${esc(t('timeLeft'))}">${ACP.icon('clock')}<span id="ebTime"></span></div>` : ''}
          ${st.done ? '' : `<button type="button" class="btn btn-quiet btn-small btn-icon eb-focus" data-act="focus" aria-pressed="${focusOn}" title="${esc(t('focusBtn'))}" aria-label="${esc(t('focusBtn'))}">${ACP.icon('focus')}</button>`}
          <button type="button" class="btn btn-primary eb-submit" id="ebSubmit" data-act="submit">${esc(t('submit'))}</button>
        </div>
        <nav class="eb-nav" aria-label="Questions"><ol id="ebNav">${Q.map((q, i) => `<li><a href="#q${i}" data-jump="${i}" aria-label="${esc(t('jumpTo', { n: i + 1 }))}">${i + 1}</a></li>`).join('')}</ol></nav>
        <div class="eb-confirm" id="ebConfirm" hidden></div>
      </div>`;
    }
    function coverHTML() {
      const name = ACP.settings().name;
      const date = new Date(st.start);
      return `<header class="paper-cover">
        <h1 class="paper-title" tabindex="-1">${esc(L(cfg.subj.name))}</h1>
        <dl class="cover-grid">
          <div><dt>${esc(t('colVariant'))}</dt><dd>${esc(cfg.label)}</dd></div>
          <div><dt>${esc(t('candidateLine'))}</dt><dd>${name ? esc(name) : '<span class="muted">—</span>'}</dd></div>
          <div><dt>${esc(t('dateLine'))}</dt><dd class="num">${ACP.fmtDate(date)}</dd></div>
          <div><dt>${esc(t('maxPoints'))}</dt><dd class="num">100${cfg.minutes ? ` · ${cfg.minutes} ${ACP.lang() === 'hy' ? 'րոպե' : 'min'}` : ''}</dd></div>
        </dl>
        <p class="cover-instr">${esc(st.mode === 'practice' ? t('instrPractice') : t('instrExam'))}</p>
        ${cfg.notice || ''}
      </header>`;
    }
    function render() {
      root.innerHTML = `${barHTML()}<article class="paper" id="paper">${coverHTML()}<div class="questions" id="qs">${Q.map((q, i) => questionHTML(q, i, st, cfg)).join('')}</div>
        <div class="paper-end" id="paperEnd"></div></article>`;
      Q.forEach((q, i) => { if (q.type === 'term') drawTerm(root, q, i, st); });
      updateBar(); drawEnd(); applyFocus();
      if (cfg.typeset) ACP.typeset(root.querySelector('#paper'));
    }
    function rerenderQ(i) {
      const el = root.querySelector('#q' + i); if (!el) return;
      const tmp = document.createElement('div'); tmp.innerHTML = questionHTML(Q[i], i, st, cfg);
      const fresh = tmp.firstElementChild; el.replaceWith(fresh);
      if (Q[i].type === 'term') drawTerm(root, Q[i], i, st);
      if (cfg.typeset) ACP.typeset(fresh);
    }
    function updateBar() {
      const c = root.querySelector('#ebCount'); if (c) c.textContent = st.done ? `${fmtPts(Math.round(total()))} / 100` : t('answered', { a: answeredCount(), n: N });
      root.querySelectorAll('#ebNav a').forEach((a, i) => {
        const done = hasAnswer(Q[i], st.ans[i]);
        let cls = done ? 'is-done' : st.skip[i] ? 'is-skipped' : '';
        if (st.done || st.checked[i]) { const s = scoreOf(Q[i], st, i); cls = s.pending ? 'is-pending' : s.ok ? 'is-good' : s.earned > 0 ? 'is-mid' : 'is-bad'; }
        a.className = cls;
      });
      const sb = root.querySelector('#ebSubmit'); if (sb) sb.hidden = st.done;
      drawTimer();
    }
    function drawTimer() {
      const el = root.querySelector('#ebTime'); if (!el) return;
      if (st.done) { el.textContent = ACP.fmtTime((st.finished - st.start) / 1000); root.querySelector('#ebTimer').classList.remove('is-low'); return; }
      const left = (st.end - Date.now()) / 1000;
      el.textContent = ACP.fmtTime(left);
      root.querySelector('#ebTimer').classList.toggle('is-low', left < 600);
      if (left <= 0) { finish(true); ACP.toast(t('timeUp'), 'bad'); }
    }

    /* results sheet at the end of the paper */
    function drawEnd() {
      const end = root.querySelector('#paperEnd'); if (!end) return;
      if (!st.done) {
        end.innerHTML = `<div class="submit-row"><button type="button" class="btn btn-primary btn-large" data-act="submit">${esc(t('submit'))}</button></div>`;
        return;
      }
      const scores = Q.map((q, i) => scoreOf(q, st, i));
      const sum = scores.reduce((a, s) => a + s.earned, 0); const score = Math.round(sum);
      const pending = scores.filter(s => s.pending).length;
      const skipped = scores.filter(s => !s.answered).length;
      const secs = Math.round((st.finished - st.start) / 1000);
      const msg = score >= 85 ? t('msg85') : score >= 70 ? t('msg70') : score >= 50 ? t('msg50') : t('msg0');
      // sections
      const secRows = (cfg.subj.sections || []).map(sec => {
        const idx = Q.map((q, i) => i).filter(i => Q[i].section === sec.id); if (!idx.length) return '';
        const e = idx.reduce((a, i) => a + scores[i].earned, 0), m = idx.reduce((a, i) => a + scores[i].max, 0);
        return `<tr><th scope="row">${esc(L(sec.label))}</th><td class="num">${idx.length}</td><td class="num">${fmtPts(e)}</td><td class="num">${fmtPts(m)}</td></tr>`;
      }).join('');
      // topics where points were lost
      const lostBy = {};
      Q.forEach((q, i) => { if (!q.topic) return; const l = scores[i].max - scores[i].earned; if (scores[i].pending) return; lostBy[q.topic] = (lostBy[q.topic] || 0) + l; });
      const lostRows = Object.entries(lostBy).filter(([, l]) => l > 0).sort((a, b) => b[1] - a[1]).slice(0, 6)
        .map(([tp, l], k) => `<tr><th scope="row">${cfg.topicHref ? `<a href="${cfg.topicHref(tp)}">${esc(L((cfg.subj.topics || {})[tp] || tp))}</a>${k < 3 ? ` <span class="tag">${esc(t('studyNext'))}</span>` : ''}` : esc(L((cfg.subj.topics || {})[tp] || tp))}</th><td class="num">−${fmtPts(l)}</td></tr>`).join('');
      const target = cfg.subj.target;
      const right = scores.filter(s => s.ok).length;
      const wrongIdx = Q.map((q, i) => i).filter(i => !scores[i].ok);
      const mistakes = cfg.mistakes ? (wrongIdx.length
        ? `<section class="mistakes" aria-labelledby="misH"><h3 id="misH">${esc(t('mistakes'))} · ${wrongIdx.length}</h3><ol class="mistake-list">${wrongIdx.map(i => mistakeHTML(Q[i], i, st.ans[i])).join('')}</ol></section>`
        : `<p class="results-note">${esc(t('noMistakes'))}</p>`) : '';
      end.innerHTML = `<section class="results" id="results" aria-labelledby="resH" tabindex="-1">
        <div class="results-head">
          <div><h2 id="resH">${esc(t('result'))}</h2><p class="results-msg">${esc(msg)}</p></div>
          <div class="grade" aria-label="${score} / 100"><span class="grade-n">${score}</span><span class="grade-of">/ 100</span></div>
        </div>
        <dl class="results-facts">
          <div><dt>${esc(t('timeUsed'))}</dt><dd class="num">${ACP.fmtTime(secs)}</dd></div>
          <div><dt>${esc(cfg.kindLabel || t('colVariant'))}</dt><dd>${esc(cfg.label)}</dd></div>
          ${cfg.countScore ? `<div><dt>${esc(t('rightCount'))}</dt><dd class="num">${right} / ${N} · ${Math.round(right / N * 100)}%</dd></div>` : ''}
          ${target ? `<div><dt>${esc(L(cfg.subj.short || cfg.subj.name))}</dt><dd>${esc(t('targetLine', { t: target, s: score }))}</dd></div>` : ''}
        </dl>
        ${cfg.allowSkip ? `<p class="results-note">${esc(t('answeredSummary', { a: N - skipped, n: N, s: skipped }))}</p>` : ''}
        ${pending || !cfg.countScore ? `<p class="results-note${pending ? ' is-warn' : ''}">${esc(pending ? t('pending', { n: pending }) : t('allGraded'))}</p>` : ''}
        ${mistakes}
        <div class="results-tables">
          ${secRows ? `<table class="table"><caption>${esc(t('sections'))}</caption><thead><tr><th scope="col">${esc(t('colType'))}</th><th scope="col" class="num">${esc(t('colQuestions'))}</th><th scope="col" class="num">${esc(t('earned'))}</th><th scope="col" class="num">${esc(t('maxPoints'))}</th></tr></thead><tbody>${secRows}</tbody></table>` : ''}
          ${lostRows ? `<table class="table"><caption>${esc(t('lostTopics'))}</caption><tbody>${lostRows}</tbody></table>` : ''}
        </div>
        <div class="results-actions">
          ${cfg.nextHash ? `<a class="btn btn-primary" href="${cfg.nextHash}">${esc(cfg.nextLabel || t('nextVariant'))}${ACP.icon('right')}</a>` : ''}
          ${cfg.onRetryMistakes && wrongIdx.length ? `<button type="button" class="btn btn-primary" data-act="retry-mistakes">${ACP.icon('reset')}${esc(t('retryMistakes', { n: wrongIdx.length }))}</button>` : ''}
          <button type="button" class="btn" data-act="retake">${ACP.icon('reset')}${esc(cfg.retakeLabel || t('retake'))}</button>
          <a class="btn btn-quiet" href="${cfg.backHash || '#/' + cfg.subj.id}">${esc(cfg.backLabel || t('allVariants'))}</a>
        </div>
      </section>`;
      if (cfg.typeset) ACP.typeset(end);
    }

    function record() {
      const scores = Q.map((q, i) => scoreOf(q, st, i));
      const score = Math.round(scores.reduce((a, s) => a + s.earned, 0));
      const p = ACP.progress(cfg.subj.id);
      const bk = cfg.bestKey || cfg.variant;
      // per-topic points of this attempt (self-marked questions count once marked): weak topics are summed from these
      const tp = {}; Q.forEach((q, i) => { if (!q.topic || scores[i].pending) return; const x = tp[q.topic] || (tp[q.topic] = [0, 0]); x[0] += scores[i].earned; x[1] += scores[i].max; });
      Object.keys(tp).forEach(k => { tp[k] = [Math.round(tp[k][0] * 10) / 10, Math.round(tp[k][1] * 10) / 10]; });
      const entry = { key: String(cfg.key), bk: bk != null ? String(bk) : null, label: cfg.label, score, secs: Math.round((st.finished - st.start) / 1000), date: new Date(st.finished).toISOString(), start: st.start, mode: st.mode, pending: scores.filter(s => s.pending).length, tp };
      const at = p.attempts.findIndex(x => x.start === st.start); const old = at >= 0 ? p.attempts[at] : null;
      if (at >= 0) p.attempts[at] = entry; else p.attempts.unshift(entry);
      p.attempts = p.attempts.slice(0, 60);
      if (bk) {
        // marked again after submitting (self-mark changed, "count as mine" undone): a lower score must not leave the old best behind
        if (old && score < old.score && p.best[bk] === old.score) p.best[bk] = Math.max.apply(null, p.attempts.filter(x => String(x.bk != null ? x.bk : x.key) === String(bk)).map(x => x.score));
        else if (p.best[bk] == null || score > p.best[bk]) p.best[bk] = score;
      }
      // topic stats for weak-topic hints
      p.topics = p.topics || {};
      if (at < 0) Q.forEach((q, i) => { if (!q.topic || scores[i].pending) return; const tp = p.topics[q.topic] || { e: 0, m: 0 }; tp.e += scores[i].earned; tp.m += scores[i].max; p.topics[q.topic] = tp; });
      ACP.saveProgress(cfg.subj.id, p);
      if (cfg.onRecord) cfg.onRecord(st, scores);
    }

    function finish(auto) {
      if (st.done) return;
      ACP.addActivity(Q.filter((q, k) => !st.checked[k] && hasAnswer(q, st.ans[k])).length);
      st.done = true; st.finished = st.end ? Math.min(Date.now(), st.end) : Date.now();
      clearInterval(tick); save(); record(); render();
      if (!auto) { const r = root.querySelector('#results'); if (r) { r.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); r.focus({ preventScroll: true }); } }
    }

    function askSubmit() {
      const left = N - answeredCount();
      if (!left) return finish(false);
      const box = root.querySelector('#ebConfirm'); confirmOpen = true;
      box.hidden = false;
      box.innerHTML = `<p>${esc(t('confirmSubmit', { n: left }))}</p><div class="eb-confirm-btns"><button type="button" class="btn btn-primary btn-small" data-act="submit-yes">${esc(t('confirmYes'))}</button><button type="button" class="btn btn-small" data-act="submit-no">${esc(t('confirmNo'))}</button></div>`;
      box.querySelector('[data-act="submit-no"]').focus();
    }
    function closeConfirm() { const box = root.querySelector('#ebConfirm'); if (box) { box.hidden = true; box.innerHTML = ''; } confirmOpen = false; }

    /* ---------- events ---------- */
    function onInput(e) {
      const el = e.target; const qel = el.closest('.q');
      if (qel && el.dataset.selfmark != null) { // self-given marks: live number while dragging, re-score when let go
        const i = +el.dataset.selfmark; st.marks[i] = +el.value; const out = el.parentNode.querySelector('output'); if (out) out.textContent = el.value + ' / ' + el.max;
        if (e.type === 'change') { save(); rerenderQ(i); updateBar(); if (st.done) { record(); drawEnd(); } else if (cfg.onCheck) cfg.onCheck(i, scoreOf(Q[i], st, i)); const again = root.querySelector(`[data-selfmark="${i}"]`); if (again) again.focus(); }
        return;
      }
      if (qel && el.dataset.stdin != null) { st.stdin = st.stdin || {}; st.stdin[+el.dataset.stdin] = el.value; clearTimeout(saveTimer); saveTimer = setTimeout(save, 300); return; }
      if (!qel || st.done) return;
      const i = +qel.dataset.i; const q = Q[i]; if (st.checked[i]) return;
      if (isWeb(q) && el.tagName === 'TEXTAREA') { clearTimeout(webTimer); webTimer = setTimeout(() => { const f = root.querySelector('#wf' + i); if (f) f.srcdoc = el.value; }, 350); }
      if (el.dataset.sp) { st.ans[i] = Object.assign({}, st.ans[i] || {}); st.ans[i][el.dataset.sp] = el.type === 'radio' ? +el.value : el.value; }
      else if (el.type === 'radio') st.ans[i] = +el.value;
      else if (el.type === 'checkbox') { const set = new Set(st.ans[i] || []); if (el.checked) set.add(+el.value); else set.delete(+el.value); st.ans[i] = Array.from(set).sort((x, y) => x - y); }
      else if (el.dataset.gap != null) { st.ans[i] = Object.assign({}, st.ans[i] || {}); st.ans[i][el.dataset.gap] = el.value; }
      else if (el.dataset.part != null) { st.ans[i] = Object.assign({}, st.ans[i] || {}); st.ans[i][el.dataset.part] = el.value; }
      else if (el.classList.contains('answer') || el.classList.contains('answer-line')) st.ans[i] = el.value;
      else return;
      if (st.skip[i] && hasAnswer(q, st.ans[i])) { delete st.skip[i]; }
      // Practice with instant checking: a single-choice answer is marked as soon as it is picked.
      if (cfg.instant && st.mode === 'practice' && q.type === 'pick') { checkNow(i); return; }
      clearTimeout(saveTimer); saveTimer = setTimeout(save, el.type === 'radio' || el.type === 'checkbox' || el.tagName === 'SELECT' ? 0 : 300);
      updateBar();
    }
    /* Run the code in question i (or its model solution) and show the output under it. */
    function runCode(i, model) {
      const q = Q[i]; const box = root.querySelector('[data-run="' + i + '"]'); if (!box) return;
      const code = model ? (q.type === 'debug' ? q.fix : q.ans) : root.querySelector('#t' + i).value;
      if (!code.trim()) { ACP.toast(t('runEmpty')); root.querySelector('#t' + i).focus(); return; }
      const out = box.querySelector('.run-out'), status = box.querySelector('.run-status');
      const go = box.querySelector('.run-go'), stop = box.querySelector('.run-stop');
      if (go.disabled) return; // already running (Ctrl+Enter pressed again)
      const token = box.runToken = (box.runToken || 0) + 1;
      let raf = 0;
      const add = (kind, s) => {
        const prev = out.lastChild;
        if (prev && prev.className === 'ro-' + kind) prev.textContent += s;
        else { const sp = document.createElement('span'); sp.className = 'ro-' + kind; sp.textContent = s; out.appendChild(sp); }
        if (!raf) raf = requestAnimationFrame(() => { raf = 0; out.scrollTop = out.scrollHeight; });
      };
      out.hidden = false; out.textContent = '';
      if (model) add('note', t('runModelNote') + '\n');
      let printed = false, errText = '';
      box.querySelectorAll('.run-go').forEach(b => { b.disabled = true; }); stop.hidden = false; status.className = 'run-status';
      status.textContent = t('runRunning');
      runner(q).run(code, box.querySelector('.run-stdin').value, (k, s) => { if (box.runToken !== token) return; if (k !== 'in') printed = true; if (k === 'err') errText += s; add(k, s); },
        phase => { if (box.runToken === token) status.textContent = t(phase === 'loading' ? (isC(q) ? 'runLoadingC' : 'runLoading') : 'runRunning'); })
        .then(r => {
          if (box.runToken !== token) return;
          box.querySelectorAll('.run-go').forEach(b => { b.disabled = false; }); stop.hidden = true;
          const tail = s => add('note', (out.textContent && !out.textContent.endsWith('\n') ? '\n' : '') + s);
          if (r.how === 'ok') { if (!printed) tail(t(isC(q) ? (r.noMain ? (q.tests ? 'runNoMainC' : 'runNoMainC0') : 'runNoOutC') : 'runNoOut')); status.textContent = t('runDone', { s: r.secs.toFixed(2) }); status.classList.add('is-good'); }
          else if (r.how === 'error') { if (/EOFError/.test(errText)) tail(t('runEofHint')); status.textContent = t('runError'); status.classList.add('is-bad'); }
          else if (r.how === 'timeout') { tail(t('runTimeout', { s: r.limit })); status.textContent = t('runStoppedShort'); status.classList.add('is-bad'); }
          else if (r.how === 'toomuch') { tail(t('runTooMuch')); status.textContent = t('runStoppedShort'); status.classList.add('is-bad'); }
          else if (r.how === 'stopped') { tail(t('runStopped')); status.textContent = t('runStoppedShort'); }
          else { add('err', t(isC(q) ? 'runFailC' : 'runFail')); if (r.error) add('note', '\n(' + r.error + ')'); status.textContent = ''; }
        });
    }
    /* C: run the function against its tests, one fresh program per test; show each result and the count. */
    async function runTests(i, model) {
      const q = Q[i]; const box = root.querySelector('[data-run="' + i + '"]'); if (!box || !q.tests) return;
      const code = model ? q.ans : root.querySelector('#t' + i).value;
      if (!code.trim()) { ACP.toast(t('runEmpty')); root.querySelector('#t' + i).focus(); return; }
      const out = box.querySelector('.run-out'), status = box.querySelector('.run-status'), stop = box.querySelector('.run-stop');
      const gos = box.querySelectorAll('.run-go'); if (gos[0].disabled) return;
      const token = box.runToken = (box.runToken || 0) + 1;
      const add = (kind, s) => { const sp = document.createElement('span'); sp.className = 'ro-' + kind; sp.textContent = s; out.appendChild(sp); out.scrollTop = out.scrollHeight; };
      const norm = s => String(s).replace(/\r/g, '').trim().replace(/\s+/g, ' ');
      out.hidden = false; out.textContent = '';
      if (model) add('note', t('runModelNote').replace('#', '//') + '\n');
      gos.forEach(b => { b.disabled = true; }); stop.hidden = false; status.className = 'run-status'; status.textContent = t('runRunning');
      let passed = 0, k = 0, halted = false, why = 'runStoppedShort';
      for (const tc of q.tests) {
        k++; let got = '', err = '';
        const r = await ACP.crun.exec([code, tc.call], '', (kind, s) => { if (kind === 'out') got += s; else err += s; },
          phase => { if (box.runToken === token) status.textContent = t(phase === 'loading' ? 'runLoadingC' : 'runTestN', { k, n: q.tests.length }); });
        if (box.runToken !== token) return;
        if (r.how === 'stopped') { add('note', t('runStopped') + '\n'); halted = true; break; }
        if (r.how === 'fail') { add('err', t('runFailC')); if (r.error) add('note', '\n(' + r.error + ')'); halted = true; break; }
        if (r.how === 'error' && r.cell === 1) { add('err', err || t('runError')); add('note', (err.endsWith('\n') ? '' : '\n') + t('runCompileC') + '\n'); halted = true; why = 'runError'; break; }
        const ok = r.how === 'ok' && norm(got) === norm(tc.expect);
        if (ok) passed++;
        add(ok ? 'pass' : 'fail', (ok ? '✓ ' : '✗ ') + t('runTestN', { k, n: q.tests.length }) + '\n');
        add('in', '  ' + tc.call + '\n');
        add('note', '  ' + t('runExpect') + ' ' + (tc.expect === '' ? t('runNothing') : tc.expect) + '\n');
        if (!ok) {
          if (r.how === 'timeout' || r.how === 'toomuch') { add('err', '  ' + (r.how === 'timeout' ? t('runTimeout', { s: r.limit }) : t('runTooMuch')) + '\n'); if (k < q.tests.length) add('note', t('runSkipped') + '\n'); halted = true; break; }
          else { add('note', '  ' + t('runGot') + ' ' + (got.trim() === '' ? t('runNothing') : got.replace(/\n$/, '')) + '\n'); if (err) add('err', '  ' + err.trim().replace(/\n/g, '\n  ') + '\n'); }
        }
      }
      gos.forEach(b => { b.disabled = false; }); stop.hidden = true;
      if (halted) { status.textContent = t(why); status.classList.add('is-bad'); return; }
      status.textContent = t('runPassed', { a: passed, n: q.tests.length }); status.classList.add(passed === q.tests.length ? 'is-good' : 'is-bad');
    }
    function checkNow(i) {
      st.checked[i] = true; save(); rerenderQ(i); updateBar();
      const s = scoreOf(Q[i], st, i); if (cfg.onCheck) cfg.onCheck(i, s); ACP.addActivity(1);
      if (!s.pending) ACP.toast(s.ok ? t('correct') + ' · +' + fmtPts(s.earned) : s.earned > 0 ? t('partly') + ' · +' + fmtPts(s.earned) : t('wrong'), s.ok ? 'good' : s.earned > 0 ? 'mid' : 'bad');
      const fb = root.querySelector('#fb' + i); if (fb) { fb.classList.add('is-new'); fb.setAttribute('tabindex', '-1'); fb.focus({ preventScroll: true }); }
    }
    function termRun(i, line) {
      const q = Q[i]; st.ans[i] = (st.ans[i] || []).concat([line]); save();
      drawTerm(root, q, i, st); updateBar();
    }
    const termHist = {};
    function onSubmitForm(e) {
      const f = e.target.closest('[data-term-form]'); if (!f) return;
      e.preventDefault(); const i = +f.dataset.termForm; const inp = f.querySelector('input');
      const line = inp.value; inp.value = ''; termHist[i] = { pos: null };
      if (!line.trim()) { drawTerm(root, Q[i], i, st); return; }
      termRun(i, line);
      root.querySelector('#ti' + i).focus();
    }
    function termKey(i, key) {
      const inp = root.querySelector('#ti' + i); if (!inp) return;
      const cmds = st.ans[i] || []; const h = termHist[i] || (termHist[i] = { pos: null });
      if (key === 'tab') {
        const { shell } = buildShell(Q[i].task, cmds); const r = shell.complete(inp.value);
        inp.value = r.line; if (r.options.length > 1) ACP.toast(r.options.slice(0, 12).join('   '));
      } else if (key === 'up') { if (!cmds.length) return; h.pos = h.pos == null ? cmds.length - 1 : Math.max(0, h.pos - 1); inp.value = cmds[h.pos]; }
      else if (key === 'down') { if (h.pos == null) return; h.pos++; if (h.pos >= cmds.length) { h.pos = null; inp.value = ''; } else inp.value = cmds[h.pos]; }
      inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
    }
    function onKeyDown(e) {
      const el = e.target;
      if (el.classList && el.classList.contains('term-input')) {
        const i = +el.id.slice(2);
        if (e.key === 'Tab') { e.preventDefault(); termKey(i, 'tab'); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); termKey(i, 'up'); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); termKey(i, 'down'); }
        else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); termRun(i, 'clear'); }
        return;
      }
      if (el.tagName === 'TEXTAREA' && (el.classList.contains('code-edit') || el.classList.contains('run-stdin')) && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault(); const qel = el.closest('.q'); if (qel) runCode(+qel.dataset.i, false); return;
      }
      if (el.tagName === 'TEXTAREA' && el.classList.contains('code-edit') && !el.readOnly && codeKey(el, e)) return;
      if (el.tagName === 'TEXTAREA' && e.key === 'Tab' && !e.shiftKey && el.classList.contains('mono') && !el.classList.contains('run-stdin')) { e.preventDefault(); el.setRangeText('    ', el.selectionStart, el.selectionEnd, 'end'); el.dispatchEvent(new Event('input', { bubbles: true })); return; }
      if (e.key === 'Escape' && confirmOpen) { closeConfirm(); return; }
      // Enter in a one-line answer: next box of the same question, else check it (practice), else the next question.
      if (e.key === 'Enter' && !e.isComposing && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && el.tagName === 'INPUT' && el.classList.contains('answer-line')) {
        const qel = el.closest('.q');
        if (qel) {
          e.preventDefault(); const i = +qel.dataset.i;
          const lines = Array.from(qel.querySelectorAll('input.answer-line:not([readonly])')); const nx = lines[lines.indexOf(el) + 1];
          if (nx) { nx.focus(); return; }
          if (!st.done && st.mode === 'practice' && !st.checked[i] && qel.querySelector('[data-act="check"]') && hasAnswer(Q[i], st.ans[i])) { checkNow(i); return; }
          if (i < N - 1) jump(i + 1);
          return;
        }
      }
      // 1-6 picks an option in the question nearest the top, an Armenian letter picks that letter; Enter moves on. Not while typing.
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && el.type !== 'radio' && el.type !== 'checkbox') return;
      // Not behind an open dialog (shortcuts list, submit confirmation).
      if (confirmOpen || document.querySelector('dialog[open]')) return;
      // N / P: next or previous question.
      if (!e.metaKey && !e.ctrlKey && !e.altKey && /^[nNpP]$/.test(e.key)) { const c = currentQ(); if (c != null) { e.preventDefault(); jump(Math.max(0, Math.min(N - 1, c + (/n/i.test(e.key) ? 1 : -1)))); } return; }
      if (e.metaKey || e.ctrlKey || e.altKey || st.done) return;
      const cur = currentQ(); if (cur == null) return;
      const q = Q[cur];
      const pickInput = r => { e.preventDefault(); const qi = cur; r.checked = r.type === 'checkbox' ? !r.checked : true; r.dispatchEvent(new Event('change', { bubbles: true })); const again = root.querySelector(`#q${qi} input[value="${r.value}"]`); if (again && !again.disabled) again.focus(); };
      if (/^[1-6]$/.test(e.key) && !st.checked[cur] && (q.type === 'mc' || q.type === 'pick' || q.type === 'multi')) {
        // In a count question the digits are the answers themselves (0-4); elsewhere 1-6 = A-F.
        const v = q.section === 'count' ? q.vals.indexOf(e.key) : +e.key - 1;
        const r = root.querySelector(`#q${cur} input[value="${v}"]`); if (r) pickInput(r);
      } else if (e.key === '0' && q.section === 'count' && !st.checked[cur]) {
        const r = root.querySelector(`#q${cur} input[value="${q.vals.indexOf('0')}"]`); if (r) pickInput(r);
      } else if (q.type === 'pick' && !st.checked[cur] && e.key.length === 1 && /\S/.test(e.key)) {
        // Typing an Armenian letter picks it (any case).
        const j = q.vals.findIndex(v => v !== '' && hy(v) === hy(e.key));
        const r = j >= 0 && root.querySelector(`#q${cur} input[value="${j}"]`); if (r) pickInput(r);
      } else if (e.key === 'Enter' && (el.type === 'radio' || el.type === 'checkbox' || (st.checked[cur] && !/^(A|BUTTON)$/.test(el.tagName)))) { e.preventDefault(); jump(Math.min(N - 1, cur + 1)); }
    }
    function currentQ() {
      const bar = root.querySelector('.exam-bar'); const top = bar ? bar.getBoundingClientRect().bottom + 8 : 0;
      const act = document.activeElement && document.activeElement.closest && document.activeElement.closest('.q');
      if (act) return +act.dataset.i;
      const secs = root.querySelectorAll('.q');
      for (const s of secs) { if (s.getBoundingClientRect().bottom > top + 40) return +s.dataset.i; }
      return null;
    }
    function jump(i) {
      const el = root.querySelector('#q' + i); if (!el) return;
      const bar = root.querySelector('.exam-bar'); const off = bar ? bar.offsetHeight + 12 : 12;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - off, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      const f = el.querySelector('input:not([type=radio]):not([disabled]), select:not([disabled]), textarea, input[type=radio]:checked:not([disabled]), input[type=radio]:not([disabled])'); if (f) f.focus({ preventScroll: true });
    }
    function onClick(e) {
      const j = e.target.closest('[data-jump]'); if (j) { e.preventDefault(); jump(+j.dataset.jump); return; }
      const sy = e.target.closest('[data-sym]');
      if (sy) {
        const qel = sy.closest('.q'); if (!qel) return; const i = +qel.dataset.i;
        const inp = lastLine[i] && lastLine[i].isConnected && !lastLine[i].readOnly ? lastLine[i] : qel.querySelector('input.answer-line:not([readonly])');
        if (!inp) return;
        const a = inp.selectionStart != null ? inp.selectionStart : inp.value.length, z = inp.selectionEnd != null ? inp.selectionEnd : a;
        inp.focus(); inp.setRangeText(sy.dataset.sym, a, z, 'end'); inp.dispatchEvent(new Event('input', { bubbles: true }));
        return;
      }
      const k = e.target.closest('[data-key],[data-ins]');
      if (k) { const i = +k.dataset.i; if (k.dataset.key) termKey(i, k.dataset.key); else { const inp = root.querySelector('#ti' + i); inp.setRangeText(k.dataset.ins, inp.selectionStart, inp.selectionEnd, 'end'); inp.focus(); } return; }
      const b = e.target.closest('[data-act]'); if (!b) return;
      const act = b.dataset.act; const i = b.dataset.i != null ? +b.dataset.i : null;
      if (act === 'submit') { if (!st.done) askSubmit(); }
      else if (act === 'submit-yes') { closeConfirm(); finish(false); }
      else if (act === 'submit-no') { closeConfirm(); root.querySelector('#ebSubmit').focus(); }
      else if (act === 'check') {
        if (!hasAnswer(Q[i], st.ans[i])) { ACP.toast(t('answerFirst')); return; }
        checkNow(i);
      }
      else if (act === 'mark') {
        st.marks[i] = +b.dataset.v; save(); rerenderQ(i); updateBar();
        if (st.done) { record(); drawEnd(); }
      }
      else if (act === 'ovr') { st.ovr[i] = !st.ovr[i]; save(); rerenderQ(i); updateBar(); if (st.done) { record(); drawEnd(); } }
      else if (act === 'skip') { st.skip[i] = !st.skip[i]; save(); rerenderQ(i); updateBar(); if (st.skip[i]) { const nx = Q.findIndex((q, k) => k > i && !hasAnswer(q, st.ans[k]) && !st.skip[k]); if (nx >= 0) jump(nx); } }
      else if (act === 'term-reset') { if (!confirm(t('resetTermConfirm'))) return; st.ans[i] = []; save(); drawTerm(root, Q[i], i, st); updateBar(); root.querySelector('#ti' + i).focus(); }
      else if (act === 'run' || act === 'run-model') runCode(i, act === 'run-model');
      else if (act === 'run-tests' || act === 'run-model-tests') runTests(i, act === 'run-model-tests');
      else if (act === 'run-stop') runner(Q[i]).stop();
      else if (act === 'focus') { focusOn = !focusOn; applyFocus(); ACP.toast(t(focusOn ? 'focusOn' : 'focusOff')); }
      else if (act === 'run-paste') {
        const ta = root.querySelector('#t' + i);
        if (ta.value.trim() && !confirm(t('runPasteConfirm'))) return;
        ta.value = Q[i].code; ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus();
      }
      else if (act === 'retry-mistakes') { const scores = Q.map((q, k) => scoreOf(q, st, k)); cfg.onRetryMistakes(Q.filter((q, k) => !scores[k].ok).map(q => q.id)); }
      else if (act === 'retake') {
        if (cfg.onRetake) { cfg.onRetake(); return; }
        if (!confirm(t('retakeConfirm'))) return;
        // close this paper first (it saves itself), then clear it
        ACP.renderExam.cleanup && ACP.renderExam.cleanup(); ACP.store.del(key);
        const fresh = ACP.renderExam(root, cfg); window.scrollTo(0, 0); return fresh;
      }
    }

    render();
    root.addEventListener('input', onInput); root.addEventListener('change', onInput);
    root.addEventListener('click', onClick); root.addEventListener('submit', onSubmitForm);
    document.addEventListener('keydown', onKeyDown);
    const onFocus = e => { if (e.target.classList && e.target.classList.contains('code-edit')) { const qel = e.target.closest('.q'); const q = qel && Q[+qel.dataset.i]; const r = q && runner(q); if (r) r.warm(); } };
    if (Q.some(runnable)) root.addEventListener('focusin', onFocus);
    const lastLine = {};
    const onLine = e => { const el = e.target; if (el.classList && el.classList.contains('answer-line')) { const qel = el.closest('.q'); if (qel) lastLine[+qel.dataset.i] = el; } };
    const keepFocus = e => { if (e.target.closest && e.target.closest('[data-sym]')) e.preventDefault(); };
    root.addEventListener('focusin', onLine); root.addEventListener('mousedown', keepFocus);
    if (!st.done && st.end) { if (Date.now() >= st.end) finish(true); else tick = setInterval(drawTimer, 1000); }

    let closed = false;
    const cleanup = () => {
      if (closed) return; closed = true;
      clearInterval(tick); clearTimeout(saveTimer); clearTimeout(webTimer); save();
      root.removeEventListener('input', onInput); root.removeEventListener('change', onInput);
      root.removeEventListener('click', onClick); root.removeEventListener('submit', onSubmitForm); root.removeEventListener('focusin', onFocus);
      root.removeEventListener('focusin', onLine); root.removeEventListener('mousedown', keepFocus);
      if (ACP.py && ACP.py.busy) ACP.py.stop();
      if (ACP.crun && ACP.crun.busy) ACP.crun.stop();
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('beforeunload', onUnload); document.body.classList.remove('is-focus'); ACP.leaveGuard = null;
    };
    ACP.renderExam.cleanup = cleanup;
    return cleanup;
  };

  ACP.examState = (subj, key) => ACP.store.get('exam-' + subj + '-' + key, null);
})();
