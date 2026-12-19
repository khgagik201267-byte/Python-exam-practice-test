/* ACT Practise: shared helpers.
   Plain scripts (no modules) so index.html also works when opened by double-click (file://).
   Everything lives on one global object, ACP. */
var ACP = window.ACP = window.ACP || {};

/* ---------- seeded random numbers (identical copy of the old pyexam.html generator) ---------- */
ACP.rng = function rng(seed){let s=seed*9301+49297;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}};
ACP.pickN = function pickN(arr,n,r){const a=arr.map((x,i)=>[r(),i]).sort((p,q)=>p[0]-q[0]).slice(0,n).map(p=>arr[p[1]]);return a};
/* Seeded shuffle that returns a new array (used for option order in new subjects only). */
ACP.shuffle = function (arr, r) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/* ---------- question banks register themselves here (data/*.js) ---------- */
ACP.banks = {};
ACP.registerBank = function (id, bank) { ACP.banks[id] = bank; };

/* ---------- text helpers ---------- */
ACP.esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
/* Escaped text with line breaks kept. */
ACP.escBr = s => ACP.esc(s).replace(/\n/g, '<br>');
/* Inline `code` spans inside escaped prose. */
ACP.rich = s => ACP.escBr(s).replace(/`([^`]+)`/g, '<code>$1</code>');

/* Syntax highlighting: small, dependency-free. Python uses the old page's rules. */
(function () {
  const esc = ACP.esc;
  const PY_KW = ['def','return','for','in','if','elif','else','while','import','lambda','try','except','finally','with','as','not','and','or','is','break','continue','True','False','None','del','pass','global'];
  const PY_FN = ['print','range','len','list','set','dict','tuple','map','filter','sorted','sum','max','min','int','str','float','bool','isinstance','open','input','type','abs','round','zip','enumerate','reversed'];
  const C_KW = ['int','char','void','long','short','unsigned','float','double','struct','return','if','else','for','while','do','switch','case','break','continue','sizeof','const','static','pid_t','NULL','include','bool','true','false','size_t','define'];
  const C_FN = ['printf','fork','exec','execlp','execvp','wait','waitpid','exit','_exit','malloc','free','getpid','getppid','sleep','pthread_create','pthread_join','pthread_mutex_lock','pthread_mutex_unlock','perror','kill','signal','strlen','strcpy','strcmp','strcat','toupper','tolower','isdigit','isalpha','calloc','realloc','puts','putchar','scanf'];
  function line(l, kw, fn, cm) {
    const toks = l.match(cm === '#' ? /#.*$|"[^"]*"|'[^']*'|\b\d+(?:\.\d+)?\b|\b\w+\b|\s+|./g
                                    : /\/\/.*$|\/\*.*?\*\/|"[^"]*"|'[^']*'|\b\d+(?:\.\d+)?\b|#\w+|\b\w+\b|\s+|./g) || [];
    return toks.map(t => {
      if (t[0] === '#' && cm === '#') return `<span class="cm">${esc(t)}</span>`;
      if (t.startsWith('//') || t.startsWith('/*')) return `<span class="cm">${esc(t)}</span>`;
      if (t[0] === '"' || t[0] === "'") return `<span class="st">${esc(t)}</span>`;
      if (/^\d/.test(t)) return `<span class="nm">${t}</span>`;
      if (t[0] === '#') return `<span class="kw">${esc(t)}</span>`;
      if (kw.includes(t)) return `<span class="kw">${t}</span>`;
      if (fn.includes(t)) return `<span class="fn">${t}</span>`;
      return esc(t);
    }).join('');
  }
  /* HTML and CSS: tags, attribute names, strings, comments; CSS properties, at-rules and numbers. */
  function web(code, lang) {
    const re = lang === 'css'
      ? /(\/\*[\s\S]*?\*\/)|("[^"\n]*"|'[^'\n]*')|(@[\w-]+)|([\w-]+)(?=\s*:[^:{;\n]*[;}\n]|\s*:\s*$)|((?<![\w#.-])-?\d*\.?\d+(?:px|rem|em|ms|s|deg|%|vw|vh|dvh|fr)?)/gm
      : /(<!--[\s\S]*?-->)|("[^"\n]*")|(<\/?[\w-]+|\/?>)|((?<=\s)[\w-]+(?==))/g;
    const cls = ['cm', 'st', 'kw', 'fn', 'nm'];
    let out = '', last = 0, m;
    while ((m = re.exec(code))) {
      if (!m[0]) { re.lastIndex++; continue; }
      const k = [1, 2, 3, 4, 5].find(g => m[g] != null);
      out += esc(code.slice(last, m.index)) + `<span class="${cls[k - 1]}">${esc(m[0])}</span>`; last = re.lastIndex;
    }
    return out + esc(code.slice(last));
  }
  ACP.hl = function (code, lang) {
    if (lang === 'sh' || lang === 'text') return esc(code);
    if (lang === 'html' || lang === 'css') return web(String(code), lang);
    const c = lang === 'c';
    return String(code).split('\n').map(l => line(l, c ? C_KW : PY_KW, c ? C_FN : PY_FN, c ? '//' : '#')).join('\n');
  };
})();

/* ---------- storage: every key starts with acp- ---------- */
ACP.store = {
  get(key, def) {
    try { const v = localStorage.getItem('acp-' + key); return v == null ? def : JSON.parse(v); }
    catch (e) { return def; }
  },
  set(key, val) { try { localStorage.setItem('acp-' + key, JSON.stringify(val)); } catch (e) {} },
  del(key) { try { localStorage.removeItem('acp-' + key); } catch (e) {} },
  keys() { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('acp-')) out.push(k.slice(4)); } } catch (e) {} return out; }
};

/* Settings with defaults. subjects = the classes the student picked (empty on first visit). */
ACP.settings = function () {
  return Object.assign({ lang: 'hy', theme: 'system', name: '', subjects: null }, ACP.store.get('settings', {}));
};
ACP.saveSettings = function (patch) { ACP.store.set('settings', Object.assign(ACP.settings(), patch)); };

/* Progress per subject: { best: {variant: score}, attempts: [...] } */
/* dates: Armenian month names written out, since some browsers lack Armenian locale data */
ACP.HY_MONTHS = ['հունվարի', 'փետրվարի', 'մարտի', 'ապրիլի', 'մայիսի', 'հունիսի', 'հուլիսի', 'օգոստոսի', 'սեպտեմբերի', 'հոկտեմբերի', 'նոյեմբերի', 'դեկտեմբերի'];
ACP.HY_MON = ['հնվ', 'փտվ', 'մրտ', 'ապր', 'մյս', 'հնս', 'հլս', 'օգս', 'սեպ', 'հոկ', 'նոյ', 'դեկ'];
ACP.fmtDate = function (d, short) {
  d = new Date(d);
  if (ACP.lang() === 'hy') return d.getDate() + ' ' + (short ? ACP.HY_MON : ACP.HY_MONTHS)[d.getMonth()] + (short ? '' : ' ' + d.getFullYear() + ' թ.');
  return d.toLocaleDateString('en-GB', short ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'long', year: 'numeric' });
};
ACP.progress = function (subj) { return Object.assign({ best: {}, attempts: [] }, (ACP.store.get('progress', {}))[subj] || {}); };
/* Topic results of a subject, summed over its attempts: {topic: {e: earned, m: max, n: attempts}}.
   Attempts made before attempts stored their topics (tp) fall back to the old running totals. */
ACP.topicStats = function (subj) {
  const p = ACP.progress(subj); const out = {}; let any = false;
  p.attempts.forEach(a => { if (!a.tp) return; any = true; Object.keys(a.tp).forEach(k => { const o = out[k] || (out[k] = { e: 0, m: 0, n: 0 }); o.e += a.tp[k][0]; o.m += a.tp[k][1]; o.n++; }); });
  if (!any && p.topics) Object.keys(p.topics).forEach(k => { out[k] = { e: p.topics[k].e, m: p.topics[k].m, n: 1 }; });
  return out;
};
/* Merge an exported progress object into this device's: attempts by start time, best = the higher. */
ACP.mergeProgress = function (mine, theirs) {
  const m = Object.assign({ best: {}, attempts: [] }, mine || {}), t = Object.assign({ best: {}, attempts: [] }, theirs || {});
  const seen = new Set(m.attempts.map(a => a.start));
  const attempts = m.attempts.concat(t.attempts.filter(a => !seen.has(a.start))).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 60);
  const best = Object.assign({}, m.best); Object.keys(t.best).forEach(k => { if (best[k] == null || t.best[k] > best[k]) best[k] = t.best[k]; });
  return Object.assign({}, t, m, { attempts, best });
};
/* Daily goal and streak: questions answered per day (Yerevan date), the last 120 days.
   A checked practice question, an answered question of a submitted paper or a rated flashcard counts 1. */
ACP.GOALS = [0, 10, 20, 40];
ACP.goal = function () { const g = ACP.settings().goal; return g == null ? 20 : g; };
ACP.daily = function () { return ACP.store.get('daily', {}); };
ACP.addActivity = function (n) {
  if (!n) return; const d = ACP.daily(), k = ACP.today(), before = d[k] || 0; d[k] = before + n;
  Object.keys(d).sort().slice(0, -120).forEach(x => { delete d[x]; }); ACP.store.set('daily', d);
  const g = ACP.goal(); if (g && before < g && d[k] >= g) setTimeout(() => ACP.toast(ACP.t('goalDone', { n: ACP.streak().cur }), 'good'), 1400);
};
/* cur: days in a row with the goal met, ending today (or yesterday while today is still open); best: the longest run kept. */
ACP.streak = function () {
  const g = ACP.goal(), d = ACP.daily(); if (!g) return { cur: 0, best: 0, today: d[ACP.today()] || 0, goal: 0 };
  const day = n => new Date(Date.parse(ACP.today()) - n * 864e5).toISOString().slice(0, 10), met = k => (d[k] || 0) >= g;
  let cur = 0, i = met(day(0)) ? 0 : 1; while (met(day(i))) { cur++; i++; }
  let best = 0, run = 0, prev = null;
  Object.keys(d).sort().forEach(k => { if (!met(k)) { run = 0; prev = k; return; } run = prev && Date.parse(k) - Date.parse(prev) === 864e5 && run ? run + 1 : 1; prev = k; best = Math.max(best, run); });
  return { cur, best: Math.max(best, cur), today: d[ACP.today()] || 0, goal: g, week: Array.from({ length: 7 }, (_, j) => { const k = day(6 - j); return { k, n: d[k] || 0, met: met(k) }; }) };
};
ACP.saveProgress = function (subj, p) { const all = ACP.store.get('progress', {}); all[subj] = p; ACP.store.set('progress', all); };

/* One-time import from the old Python page (same site, so same localStorage). */
(function migrate() {
  if (ACP.store.get('migrated', false)) return;
  try {
    const best = JSON.parse(localStorage.getItem('pyBest') || '{}');
    if (Object.keys(best).length) { const p = ACP.progress('python'); p.best = Object.assign({}, best, p.best); ACP.saveProgress('python', p); }
    const who = localStorage.getItem('who');
    if (who && !ACP.settings().name) ACP.saveSettings({ name: who });
  } catch (e) {}
  ACP.store.set('migrated', true);
})();

/* One-time fix: Math and Physics topic quizzes used to save their best score under the topic number, the same key
   as the paper with that number (lesson 12 and variant 12 overwrote each other). Topic bests now live under "t-12";
   rebuild both from the saved attempts. */
(function splitBest() {
  if (ACP.store.get('bestSplit', false)) return;
  try {
    ['math', 'physics'].forEach(subj => {
      const p = ACP.progress(subj); if (!p.attempts.length) return;
      const max = (o, k, v) => { if (o[k] == null || v > o[k]) o[k] = v; };
      const papers = {}, topics = {};
      p.attempts.forEach(a => { if (/^t-/.test(a.key)) { a.bk = a.key; max(topics, a.key, a.score); } else if (/^\d+$/.test(a.key)) { a.bk = a.key; max(papers, a.key, a.score); } });
      Object.keys(topics).forEach(k => { p.best[k] = topics[k]; const n = k.slice(2); if (papers[n] == null) delete p.best[n]; });
      Object.keys(papers).forEach(k => { p.best[k] = papers[k]; });
      ACP.saveProgress(subj, p);
    });
  } catch (e) {}
  ACP.store.set('bestSplit', true);
})();

/* ---------- dates (Yerevan, UTC+4) ---------- */
ACP.today = function () { // YYYY-MM-DD in Asia/Yerevan
  const d = new Date(Date.now() + 4 * 3600e3);
  return d.toISOString().slice(0, 10);
};
ACP.daysUntil = function (iso) { return Math.round((Date.parse(iso) - Date.parse(ACP.today())) / 864e5); };
ACP.fmtTime = function (sec) { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60), s = sec % 60; return m + ':' + String(s).padStart(2, '0'); };
