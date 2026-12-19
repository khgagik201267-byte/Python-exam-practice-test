/* The classes on the site. A subject adds data only; the engine does the rest.
   ready:false shows the class as "opens later". */
(function () {
  const finals = '2026-12-27';   // the exams (Քննություն) are 27–29 Dec; the credit tests (Ստուգարք) start 21 Dec
  ACP.FINALS = finals;
  ACP.AUTHOR = { name: { hy: 'Գագիկ Խաչատրյան', en: 'Gagik Khachatryan' }, group: 'CS-10C', github: 'https://github.com/khgagik201267-byte', repo: 'https://github.com/khgagik201267-byte/Python-exam-practice-test' };
  /* Exam dates per group, from the college's "List of exams" sheet (19 Dec): d = date, h = the hour (period)
     on the sheet, k = credit (Ստուգարք), exam (Քննություն) or project. A subject may have more than one.
     Only what the sheet (or the user) says: a subject without a date shows "the dates will be known soon".
     "Computer Science" on the sheet = our C subject (Intro to CS). The CS-10C Web project on 24 Dec is from the user. */
  const cr = (d, h) => ({ d, h, k: 'credit' }), ex = (d, h) => ({ d, h, k: 'exam' });
  ACP.GROUPS = {
    'CS-10A': { armenian: cr('2026-12-22', 3), web: cr('2026-12-24', 1), physics: cr('2026-12-25', 1), os: cr('2026-12-27', 2),
      math: ex('2026-12-27', 1), c: ex('2026-12-28', 1), english: ex('2026-12-28', 3), python: ex('2026-12-29', 1) },
    'CS-10B': { physics: cr('2026-12-23', 3), armenian: cr('2026-12-24', 1), web: cr('2026-12-25', 2), os: cr('2026-12-27', 1),
      math: ex('2026-12-27', 2), c: ex('2026-12-28', 1), english: ex('2026-12-28', 3), python: ex('2026-12-29', 1) },
    'CS-10C': { web: [cr('2026-12-23', 1), { d: '2026-12-24', k: 'project' }], physics: cr('2026-12-25', 2),
      math: ex('2026-12-27', 3), c: ex('2026-12-28', 1), english: ex('2026-12-28', 3), python: ex('2026-12-29', 1) }
  };
  /* The events of a group as a list: [{ id, d, h, k }] */
  ACP.groupEvents = g => { const o = ACP.GROUPS[g] || {}; const out = [];
    Object.keys(o).forEach(id => [].concat(o[id]).forEach(e => out.push(Object.assign({ id }, typeof e === 'string' ? { d: e } : e)))); return out; };

  ACP.SUBJECTS = [
    {
      id: 'python', name: { hy: 'Python', en: 'Python' }, cat: 'core', ready: true, kind: 'exam',
      variants: 40, count: 20, minutes: 90, target: 90, defaultMode: 'practice',
      sections: [
        { id: 'mc', label: { hy: 'Թեստ', en: 'Multiple choice' }, n: 4, each: '3' },
        { id: 'open', label: { hy: 'Տեսություն', en: 'Theory' }, n: 8, each: '4' },
        { id: 'code', label: { hy: 'Ծրագիր', en: 'Program' }, n: 5, each: '8' },
        { id: 'debug', label: { hy: 'Debug', en: 'Debug' }, n: 3, each: '5, 5, 6' }
      ],
      // Old pyexam.html objects -> engine fields. The selection itself is untouched.
      build(v) {
        return ACP.banks.python.variant(v).map(q => Object.assign({}, q, { type: q.t, pts: q.p, section: q.t, lang: 'py', mono: q.t === 'mc' }, ACP.banks.pylessons ? ACP.banks.pylessons.tag(q) : {}));
      },
      // lessons per topic (data/python-lessons.js): ids and topics added to the paper's questions, the selection is untouched
      get topics() { const b = ACP.banks.pylessons; return b ? b.TOPICS : {}; },
      bestLabel(key) { const b = ACP.banks.pylessons; if (/^t-/.test(key) && b && b.TOPICS[key.slice(2)]) return ACP.L(b.TOPICS[key.slice(2)]); if (key === 'fresh') return ACP.t('pyFreshLabel'); return ACP.t('variantN', { v: key }); }
    },
    {
      id: 'os', name: { hy: 'Օպերացիոն համակարգեր', en: 'Operating Systems' }, short: { hy: 'ՕՀ', en: 'OS' }, cat: 'applied', ready: true, kind: 'exam',
      variants: 40, count: 10, minutes: 90, defaultMode: 'exam',
      get sections() { return ACP.banks.os ? ACP.banks.os.sections : []; },
      get topics() { return ACP.banks.os ? ACP.banks.os.topics : {}; },
      build(v) { return ACP.banks.os.variant(v); }
    },
    {
      // Spelling quizzes by topic plus a mixed test; questions come from data/armenian.js.
      id: 'armenian', name: { hy: 'Հայոց լեզու', en: 'Armenian language' }, short: { hy: 'Հայոց լեզու', en: 'Armenian' }, cat: 'primary', ready: true, kind: 'hy',
      defaultMode: 'exam',
      get sections() { return ACP.banks.armenian ? ACP.banks.armenian.SECTIONS : []; },
      get topics() {
        const b = ACP.banks.armenian, o = {}; if (!b) return o;
        Object.keys(b.TOPICS).forEach(k => { o[k] = b.TOPICS[k].name; });
        o.mixed = { hy: 'Խառը տեքստ', en: 'Mixed text' };
        return o;
      },
      format() { const b = ACP.banks.armenian; return ACP.t('hyFmt', { t: Object.keys(b.TOPICS).length, n: b.count('all') }); },
      bestLabel(key) { const b = ACP.banks.armenian; return key === 'mix' ? ACP.t('hyMixed') : b.TOPICS[key] ? ACP.L(b.TOPICS[key].name) : key; }
    },
    {
      // Mock final in the structure of the teacher's template: 4 number systems + 2 code outputs + 4 functions to write; data/c.js.
      id: 'c', name: { hy: 'Ծրագրավորման ներածություն (C)', en: 'Intro to CS (C)' }, short: { hy: 'C', en: 'C' }, cat: 'core', ready: true, isNew: true, kind: 'c',
      variants: 40, count: 10, minutes: 90, defaultMode: 'exam', rawTotal: 85,
      get sections() { const b = ACP.banks.c; return b ? b.SECTIONS : []; },
      get topics() { const b = ACP.banks.c; return b ? b.TOPICS : {}; },
      bestLabel(key) { const b = ACP.banks.c; if (/^t-/.test(key)) key = key.slice(2); else return ACP.t('variantN', { v: key }); return b && b.TOPICS[key] ? ACP.L(b.TOPICS[key]) : ACP.t('variantN', { v: key }); }
    },
    {
      // Mock final: stereometry 50 + algebra 50; questions come from data/math-*.js (seeded papers).
      id: 'math', name: { hy: 'Մաթեմատիկա', en: 'Mathematics' }, cat: 'core', ready: true, kind: 'math',
      variants: 40, count: 20, minutes: 90, defaultMode: 'exam',
      get sections() { return ACP.banks.math ? ACP.banks.math.SECTIONS : []; },
      get topics() { return ACP.banks.math ? ACP.banks.math.TOPICS : {}; },
      bestLabel(key) { const b = ACP.banks.math; if (/^t-/.test(key)) key = key.slice(2); else return ACP.t('variantN', { v: key }); return b && b.TOPICS[key] ? ACP.L(b.TOPICS[key]) : ACP.t('variantN', { v: key }); }
    },
    { id: 'english', name: { hy: 'Անգլերեն', en: 'English' }, cat: 'core', ready: false },
    {
      // Mock final in the structure of the teacher's sample: 1 MC + 2 missing words + 2 definitions + 5 problem-book problems; data/physics.js.
      id: 'physics', name: { hy: 'Ֆիզիկա', en: 'Physics' }, cat: 'applied', ready: true, isNew: true, kind: 'phys',
      variants: 40, count: 10, minutes: 90, defaultMode: 'exam',
      get sections() { const b = ACP.banks.physics; return b ? b.SECTIONS.concat(b.KINDS) : []; },
      get topics() { const b = ACP.banks.physics, o = {}; if (!b) return o; Object.keys(b.TOPICS).forEach(k => { const p = b.para(k) ? b.para(k) + ' ' : ''; o[k] = { hy: p + b.TOPICS[k].hy, en: p + b.TOPICS[k].en }; }); return o; },
      bestLabel(key) { const b = ACP.banks.physics; if (/^t-/.test(key)) key = key.slice(2); else return ACP.t('variantN', { v: key }); return b && b.TOPICS[key] ? (b.para(key) ? b.para(key) + ' ' : '') + ACP.L(b.TOPICS[key]) : ACP.t('variantN', { v: key }); }
    },
    {
      // HTML + CSS from the teacher's exam-prep topic list; the paper's structure, points and time are our estimate (data/web.js).
      id: 'web', name: { hy: 'Վեբ հավելվածների մշակում', en: 'Web App Development' }, short: { hy: 'Վեբ', en: 'Web' }, cat: 'applied', ready: true, isNew: true, kind: 'web',
      variants: 40, count: 21, minutes: 90, defaultMode: 'exam',
      get sections() { const b = ACP.banks.web; return b ? b.SECTIONS : []; },
      get topics() { const b = ACP.banks.web; return b ? b.TOPICS : {}; },
      bestLabel(key) { const b = ACP.banks.web; if (/^t-/.test(key)) key = key.slice(2); else return ACP.t('variantN', { v: key }); return b && b.TOPICS[key] ? ACP.L(b.TOPICS[key]) : ACP.t('variantN', { v: key }); }
    }
  ];
  ACP.subject = id => ACP.SUBJECTS.find(s => s.id === id);
  ACP.catLabel = c => !c ? '' : ACP.t(c === 'core' ? 'catCore' : c === 'primary' ? 'catPrimary' : 'catApplied');
  ACP.formatLine = s => !s.ready ? ACP.t('availableLater') : s.format ? s.format() : ACP.t('fmtExam', { n: s.variants, q: s.count, m: s.minutes });
})();
