/* Math toolkit: formulas (KaTeX), answer checking, 3D geometry for sections, SVG figures.
   Plain script on ACP like the rest of the site. Pure functions are used by tests/math-bank.js too. */
(function () {
  /* ---------- formulas: KaTeX from the CDN, loaded on first use ---------- */
  const KX = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/';
  let kLoad = null;
  function loadKatex() {
    if (window.renderMathInElement) return Promise.resolve();
    if (kLoad) return kLoad;
    kLoad = new Promise((res, rej) => {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = KX + 'katex.min.css'; document.head.appendChild(css);
      const s = document.createElement('script'); s.src = KX + 'katex.min.js';
      s.onload = () => { const a = document.createElement('script'); a.src = KX + 'contrib/auto-render.min.js'; a.onload = res; a.onerror = rej; document.head.appendChild(a); };
      s.onerror = rej; document.head.appendChild(s);
    }).catch(e => { kLoad = null; throw e; });
    return kLoad;
  }
  /* Turn $...$ and $$...$$ inside el into formulas. Without internet the text stays as written. */
  ACP.typeset = function (el) {
    if (!el || typeof document === 'undefined' || el.textContent.indexOf('$') < 0) return;
    loadKatex().then(() => window.renderMathInElement(el, {
      delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
      throwOnError: false, ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option', 'input', 'select']
    })).catch(() => {});
  };

  /* ---------- reading what the student typed ---------- */
  // Numbers and expressions: 2√5, √20, 4.47, 3/2, 2^3, 9√41/2, (2x+1)(x-3), π, ∞.
  function tokens(s) {
    s = String(s).replace(/[−–—]/g, '-').replace(/[·×⋅]/g, '*').replace(/:/g, '/').replace(/π/g, 'pi').replace(/infinity/gi, 'inf').replace(/∞/g, 'inf')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, ' sqrt ').replace(/∛/g, ' cbrt ').replace(/\s+/g, ' ').trim().toLowerCase();
    const out = []; const re = /\s*(\d+(?:\.\d+)?|\.\d+|sqrt|cbrt|pi|inf|x|[()+\-*/^])/y; let m; re.lastIndex = 0;
    while (re.lastIndex < s.length) { const at = re.lastIndex; m = re.exec(s); if (!m) { if (/^\s*$/.test(s.slice(at))) break; return null; } out.push(m[1]); }
    return out;
  }
  function evalExpr(str, x) {
    const tk = tokens(str); if (!tk || !tk.length) return NaN;
    let i = 0; const peek = () => tk[i], next = () => tk[i++];
    const startsPrimary = t => t != null && (/^[\d.]/.test(t) || t === 'x' || t === '(' || t === 'sqrt' || t === 'cbrt' || t === 'pi' || t === 'inf');
    function primary() {
      const t = next();
      if (t == null) throw 0;
      if (/^[\d.]/.test(t)) return parseFloat(t);
      if (t === 'x') { if (x == null) throw 0; return x; }
      if (t === 'pi') return Math.PI;
      if (t === 'inf') return Infinity;
      if (t === '(') { const v = expr(); if (next() !== ')') throw 0; return v; }
      if (t === 'sqrt') return Math.sqrt(power());
      if (t === 'cbrt') return Math.cbrt(power());
      throw 0;
    }
    function power() { const b = primary(); if (peek() === '^') { next(); return Math.pow(b, unary()); } return b; }
    function unary() { if (peek() === '-') { next(); return -unary(); } if (peek() === '+') { next(); return unary(); } return power(); }
    function term() {
      let v = unary();
      for (;;) {
        if (peek() === '*') { next(); v *= unary(); }
        else if (peek() === '/') { next(); v /= unary(); }
        else if (startsPrimary(peek())) v *= power();
        else return v;
      }
    }
    function expr() { let v = term(); while (peek() === '+' || peek() === '-') { if (next() === '+') v += term(); else v -= term(); } return v; }
    try { const v = expr(); return i === tk.length ? v : NaN; } catch (e) { return NaN; }
  }
  const close = (a, b, tol) => (a === b) || (isFinite(a) && isFinite(b) && Math.abs(a - b) <= (tol != null ? tol : 0.01) * Math.max(1, Math.abs(b) / 100));
  /* Tidy what was typed: one kind of minus, no "≈", no full stop at the end, words "or / and / կամ / և" become commas. */
  function tidy(s) {
    return String(s).replace(/[−–—]/g, '-').replace(/[≈~]/g, '').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/\s*[.։:]+\s*$/, '')
      .replace(/\s+(?:or|and|կամ|և|եւ|ու)\s+/gi, ', ').trim();
  }
  // a label in front of a value: "x =", "x₁ =", "x1=", "S =", "R =", "S_ABC ="
  const stripVar = s => String(s).replace(/^\s*\|?\s*[a-zA-Zա-ֆԱ-Ֆ][\w₀-₉]*\s*\|?\s*=\s*/, '');
  // units after a number: 6 սմ, 12.5 cm², 3 մ^2
  const stripUnit = s => String(s).replace(/\s*(?:սմ|մմ|դմ|մ|cm|mm|dm|m|միավոր|units?)\s*(?:\^?\s*[23]|[²³])?\s*$/i, '');
  // physics units after a number: 12 m/s, 36 կմ/ժ, 2 մ/վ², 5 Hz, 3.14 ռադ/վ, 90 s, 45°
  const stripPhysUnit = s => String(s).replace(/\s*(?:°|[a-zA-Zա-ֆԱ-Ֆ]+\.?(?:\s*\/\s*[a-zA-Zա-ֆԱ-Ֆ]+\.?)?(?:\s*\^?\s*[23]|[²³])?)\s*$/, m => /^\s*(pi|inf|sqrt|x)\s*$/i.test(m) ? m : '');
  const isEmptySet = s => /^\s*(∅|ø|\{\s*\}|չկա|լուծում չունի|լուծումներ չունի|no( solutions?)?|none)\s*$/i.test(s);
  function nums(s) { // "1, 2; x=3", "x = ±2" -> numbers
    if (isEmptySet(s)) return [];
    const out = [];
    String(s).split(/[,;]/).map(p => p.trim()).filter(Boolean).forEach(p => {
      p = stripUnit(stripVar(p));
      if (/^±/.test(p)) { const v = evalExpr(p.slice(1)); out.push(v, -v); } else out.push(evalExpr(p));
    });
    return out;
  }
  const OPS = { '<': [false, 1], '<=': [true, 1], '>': [false, -1], '>=': [true, -1] };
  function inequality(p) { // "x >= 2", "-4 <= x < 3", "3 > x", "x = 2" -> one interval, or null
    p = p.replace(/\s+/g, '');
    let m = /^x=(.+)$/.exec(p); if (m) { const v = evalExpr(m[1]); return { a: v, b: v, lc: true, rc: true }; }
    const op = '(<=|>=|<|>)';
    m = new RegExp('^(.+?)' + op + 'x' + op + '(.+)$').exec(p);
    if (m) {
      const [, l, o1, o2, r] = m; const A = OPS[o1], B = OPS[o2]; if (A[1] !== B[1]) return null;
      const lo = A[1] > 0 ? [l, A[0]] : [r, B[0]], hi = A[1] > 0 ? [r, B[0]] : [l, A[0]];
      return { a: evalExpr(lo[0]), b: evalExpr(hi[0]), lc: lo[1], rc: hi[1] };
    }
    m = new RegExp('^x' + op + '(.+)$').exec(p);
    if (m) { const [inc, dir] = OPS[m[1]]; const v = evalExpr(m[2]); return dir > 0 ? { a: -Infinity, b: v, lc: false, rc: inc } : { a: v, b: Infinity, lc: inc, rc: false }; }
    m = new RegExp('^(.+?)' + op + 'x$').exec(p);
    if (m) { const [inc, dir] = OPS[m[2]]; const v = evalExpr(m[1]); return dir > 0 ? { a: v, b: Infinity, lc: inc, rc: false } : { a: -Infinity, b: v, lc: false, rc: inc }; }
    return null;
  }
  function intervals(s) { // "(-inf, 1] ∪ {3} ∪ [5, 7)" or "x < 1, x = 3, 5 <= x < 7" -> [{a,b,lc,rc}]
    s = String(s).replace(/^\s*x\s*(∈|in)\s*/i, '').replace(/[−–—]/g, '-').replace(/infinity/gi, 'inf');
    if (isEmptySet(s)) return [];
    const out = [];
    if (/x/i.test(s.replace(/inf/gi, '')) && /[<>]/.test(s)) { // inequality form
      for (const p of s.split(/\s*(?:[,;∪]|\bu\b)\s*/i).filter(Boolean)) { const v = inequality(p); if (!v) return null; out.push(v); }
      return out.sort((p, q) => p.a - q.a || p.b - q.b);
    }
    const re = /([\[\(])\s*([^,;\[\]()]+(?:\([^()]*\)[^,;\[\]()]*)*)\s*[,;]\s*([^,;\[\]()]+(?:\([^()]*\)[^,;\[\]()]*)*)\s*([\]\)])|\{\s*([^{}]+)\s*\}/g;
    let m, rest = s;
    while ((m = re.exec(s))) {
      if (m[5] != null) { nums(m[5]).forEach(v => out.push({ a: v, b: v, lc: true, rc: true })); }
      else out.push({ a: evalExpr(m[2]), b: evalExpr(m[3]), lc: m[1] === '[', rc: m[4] === ']' });
      rest = rest.replace(m[0], '');
    }
    if (/[^\s∪uU,;]/.test(rest)) return null; // something that is not an interval
    return out.sort((p, q) => p.a - q.a || p.b - q.b);
  }
  /* The ways a typed answer can be read. With ";" between values (or one number expected), "2,5" is a decimal comma. */
  function readings(t, kind) {
    const out = [t];
    if (/\d,\d/.test(t) && (kind === 'num' || t.indexOf(';') >= 0)) out.push(t.replace(/(\d),(\d)/g, '$1.$2'));
    return out;
  }
  // words and point names in a coordinate answer: "M(2; 0)", "O(2; -3), R = 5", "center (2, -3), radius 5"
  const stripLabels = s => s.replace(/[a-zA-Zա-ֆԱ-Ֆ][a-zA-Zա-ֆԱ-Ֆ₀-₉\d_]*\s*=?/g, w => /^(sqrt|cbrt|pi|inf)$/i.test(w.replace(/[\s=]/g, '')) ? w : ' ');
  /* Is the typed answer equal to the expected one? ans: {kind, v}.
     kinds: num, set (any order), list (ordered numbers, brackets ignored), interval, poly (expression in x). */
  function check(ans, typed) {
    if (typed == null || !String(typed).trim()) return false;
    return readings(tidy(typed), ans.kind).some(t => checkOne(ans, t));
  }
  function checkOne(ans, t) {
    switch (ans.kind) {
      case 'num': {
        const base = stripVar(t); let v = evalExpr(stripUnit(base)); if (ans.units && !isFinite(v)) v = evalExpr(stripPhysUnit(base));
        return ans.rel != null ? isFinite(v) && Math.abs(v - ans.v) <= ans.rel * Math.abs(ans.v) + 1e-9 : close(v, ans.v);
      }
      case 'set': {
        const a = nums(t.replace(/[{}]/g, ' ').split(/[,;]/).map(p => ans.units ? stripPhysUnit(p) : p).join(',')).sort((p, q) => p - q), b = ans.v.slice().sort((p, q) => p - q);
        const eq = (v, w) => ans.rel != null ? Math.abs(v - w) <= ans.rel * Math.abs(w) + 1e-9 : close(v, w);
        return a.length === b.length && a.every((v, k) => eq(v, b[k]));
      }
      case 'list': {
        const a = nums(stripLabels(t).replace(/[()\[\]{}]/g, ' '));
        return a.length === ans.v.length && a.every((v, k) => close(v, ans.v[k]));
      }
      case 'interval': {
        const a = intervals(t), b = ans.v; if (!a || a.length !== b.length) return false;
        return a.every((p, k) => { const q = b[k];
          return close(p.a, q.a) && close(p.b, q.b) && (!isFinite(q.a) || p.lc === q.lc) && (!isFinite(q.b) || p.rc === q.rc); });
      }
      case 'poly': {
        const xs = [-2.3, -0.71, 0.37, 1.91, 3.7];
        return xs.every(x => { const u = evalExpr(t, x), w = evalExpr(ans.v, x); return isFinite(u) && Math.abs(u - w) <= 1e-6 * Math.max(1, Math.abs(w)); });
      }
    }
    return false;
  }
// this is developed by Gagik Jhachatryan CS10-C ACT College 2026 All rights are saved to the author. The code is free to use for educational purposes, but please give credit to the author.
  /* Exact-looking form of a number: 12, 11.5, 2\sqrt{5}, \frac{9\sqrt{41}}{2}; otherwise ≈ 2 decimals. */
  function nice(v) {
    if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
    for (const q of [2, 3, 4, 6]) { const w = v * q; if (Math.abs(w - Math.round(w)) < 1e-9) return (v < 0 ? '-' : '') + `\\frac{${Math.abs(Math.round(w))}}{${q}}`; }
    for (let m = 2; m <= 300; m++) {
      if ([4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225, 256, 289].some(s => m % s === 0)) continue;
      for (const q of [1, 2, 3, 4, 6]) {
        const p = v * q / Math.sqrt(m);
        if (Math.abs(p - Math.round(p)) < 1e-9 && Math.round(p) !== 0) {
          const P = Math.round(p); const num = (Math.abs(P) === 1 ? '' : Math.abs(P)) + `\\sqrt{${m}}`;
          return (P < 0 ? '-' : '') + (q === 1 ? num : `\\frac{${num}}{${q}}`);
        }
      }
    }
    return '\\approx ' + (Math.round(v * 100) / 100);
  }
  /* The same number the way a student would type it (used by the tests: the model answer must be accepted). */
  function plain(v) {
    const n = nice(v);
    if (n.startsWith('\\approx')) return String(Math.round(v * 1000) / 1000);
    return n.replace(/\\frac\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}\{(\d+)\}/, (m, p, q) => (/[+-]/.test(p) ? '(' + p + ')' : p) + '/' + q).replace(/\\sqrt\{(\d+)\}/g, '√$1');
  }

  /* ---------- 3D geometry ---------- */
  const V = {
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: a => Math.hypot(a[0], a[1], a[2]),
    mid: (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
    at: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  };
  const EPS = 1e-7;
  /* Plane through 3 points, or through 2 points parallel to a direction. */
  function plane3(a, b, c) { const n = V.cross(V.sub(b, a), V.sub(c, a)); return { n, d: V.dot(n, a) }; }
  function planeDir(a, b, dir) { const n = V.cross(V.sub(b, a), dir); return { n, d: V.dot(n, a) }; }
  /* Section of a convex solid (vertices P, edge list) by a plane: polygon vertices in order. */
  function section(P, edges, pl) {
    const pts = [];
    const add = p => { if (!pts.some(q => V.len(V.sub(p, q)) < 1e-6)) pts.push(p); };
    const nn = V.len(pl.n);
    edges.forEach(([u, w]) => {
      const A = P[u], B = P[w]; const sa = (V.dot(pl.n, A) - pl.d) / nn, sb = (V.dot(pl.n, B) - pl.d) / nn;
      if (Math.abs(sa) < EPS) add(A); if (Math.abs(sb) < EPS) add(B);
      if (sa * sb < 0 && Math.abs(sa) > EPS && Math.abs(sb) > EPS) add(V.at(A, B, sa / (sa - sb)));
    });
    if (pts.length < 3) return pts;
    const c = pts.reduce((s, p) => V.add(s, V.mul(p, 1 / pts.length)), [0, 0, 0]);
    const u = V.sub(pts[0], c); const w = V.cross(pl.n, u);
    return pts.sort((p, q) => Math.atan2(V.dot(V.sub(p, c), w), V.dot(V.sub(p, c), u)) - Math.atan2(V.dot(V.sub(q, c), w), V.dot(V.sub(q, c), u)));
  }
  function area(poly) { let s = [0, 0, 0]; for (let i = 0; i < poly.length; i++) s = V.add(s, V.cross(poly[i], poly[(i + 1) % poly.length])); return V.len(s) / 2; }
  function perimeter(poly) { return poly.reduce((a, p, i) => a + V.len(V.sub(poly[(i + 1) % poly.length], p)), 0); }
  const par = (a, b) => V.len(V.cross(a, b)) < 1e-6 * V.len(a) * V.len(b);
  /* Name of the figure (key), from its vertices in order. */
  function shape(poly) {
    const n = poly.length; const side = i => V.sub(poly[(i + 1) % n], poly[i]); const L = i => V.len(side(i));
    const eq = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, a);
    const right = i => Math.abs(V.dot(side(i), side((i + 1) % n))) < 1e-6 * L(i) * L((i + 1) % n);
    if (n === 3) {
      const [a, b, c] = [L(0), L(1), L(2)];
      if (eq(a, b) && eq(b, c)) return 'tri-eq';
      if ([0, 1, 2].some(right)) return 'tri-right';
      if (eq(a, b) || eq(b, c) || eq(a, c)) return 'tri-iso';
      return 'tri';
    }
    if (n === 4) {
      const p02 = par(side(0), side(2)), p13 = par(side(1), side(3));
      if (p02 && p13) { const rh = eq(L(0), L(1)), rt = right(0); return rh && rt ? 'square' : rh ? 'rhombus' : rt ? 'rect' : 'par'; }
      if (p02 || p13) { const legs = p02 ? [L(1), L(3)] : [L(0), L(2)]; return eq(legs[0], legs[1]) ? 'trap-iso' : 'trap'; }
      return 'quad';
    }
    if (n === 5) return 'pent';
    if (n === 6) return [0, 1, 2, 3, 4, 5].every(i => eq(L(i), L(0))) && [0, 1, 2, 3, 4, 5].every(right) === false ? 'hex' : 'hex';
    return 'poly';
  }
  const SHAPES = {
    'tri': { hy: 'եռանկյուն', en: 'triangle' }, 'tri-eq': { hy: 'հավասարակողմ եռանկյուն', en: 'equilateral triangle' },
    'tri-iso': { hy: 'հավասարասրուն եռանկյուն', en: 'isosceles triangle' }, 'tri-right': { hy: 'ուղղանկյուն եռանկյուն', en: 'right triangle' },
    'par': { hy: 'զուգահեռագիծ', en: 'parallelogram' }, 'rhombus': { hy: 'շեղանկյուն', en: 'rhombus' }, 'rect': { hy: 'ուղղանկյուն', en: 'rectangle' },
    'square': { hy: 'քառակուսի', en: 'square' }, 'trap': { hy: 'սեղան', en: 'trapezoid' }, 'trap-iso': { hy: 'հավասարասրուն սեղան', en: 'isosceles trapezoid' },
    'quad': { hy: 'քառանկյուն', en: 'quadrilateral' }, 'pent': { hy: 'հնգանկյուն', en: 'pentagon' }, 'hex': { hy: 'վեցանկյուն', en: 'hexagon' }
  };

  /* ---------- SVG figure of a solid with its section ---------- */
  let figN = 0;
  const sub1 = n => n.replace(/(\d)$/, '₁');
  // Oblique (cavalier-like) projection: depth goes up and to the right.
  const proj = p => [p[0] + p[1] * 0.42, -(p[2] + p[1] * 0.34)];
  function figure(f) {
    const P = f.P; const names = Object.keys(P);
    const pts = {}; names.forEach(k => { pts[k] = proj(P[k]); });
    const xs = names.map(k => pts[k][0]), ys = names.map(k => pts[k][1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const W = 300, pad = 26; const s = Math.min((W - 2 * pad) / (maxX - minX || 1), 220 / (maxY - minY || 1));
    const H = Math.round((maxY - minY) * s + 2 * pad);
    const T = k => [pad + (pts[k][0] - minX) * s, pad + (pts[k][1] - minY) * s];
    const id = 'hatch' + (++figN);
    const hidden = new Set((f.hidden || '').split(' ').filter(Boolean));
    const seg = (a, b, cls) => { const [x1, y1] = T(a), [x2, y2] = T(b); return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${cls}"/>`; };
    const edges = f.edges.split(' ').map(e => e.match(/[A-Z]\d?/g));
    const cx = names.reduce((a, k) => a + T(k)[0], 0) / names.length, cy = names.reduce((a, k) => a + T(k)[1], 0) / names.length;
    const label = k => { const [x, y] = T(k); let dx = x - cx, dy = y - cy; const l = Math.hypot(dx, dy) || 1; dx = dx / l * 13; dy = dy / l * 13;
      return `<text x="${(x + dx).toFixed(1)}" y="${(y + dy + 4).toFixed(1)}" text-anchor="middle">${sub1(k)}</text>`; };
    const sect = f.sect || [];
    return `<svg class="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${f.alt || 'figure'}">
      <defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" class="fig-hatch"/></pattern></defs>
      ${sect.length > 2 ? `<polygon points="${sect.map(k => T(k).map(v => v.toFixed(1)).join(',')).join(' ')}" class="fig-sect" fill="url(#${id})"/>` : ''}
      ${edges.map(([a, b]) => seg(a, b, hidden.has(a + b) || hidden.has(b + a) ? 'fig-hid' : 'fig-edge')).join('')}
      ${(f.extra || '').split(' ').filter(Boolean).map(e => { const [a, b] = e.match(/[A-Z]\d?/g); return seg(a, b, 'fig-extra'); }).join('')}
      ${sect.length > 2 ? sect.map((k, i) => seg(k, sect[(i + 1) % sect.length], 'fig-sline')).join('') : ''}
      ${(f.dots || sect).map(k => { const [x, y] = T(k); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" class="fig-dot"/>`; }).join('')}
      <g class="fig-lbl">${names.filter(k => !(f.noLabel || []).includes(k)).map(label).join('')}</g>
    </svg>`;
  }

  ACP.math = { evalExpr, check, nums, intervals, nice, plain, V, plane3, planeDir, section, area, perimeter, shape, SHAPES, figure, proj };
})();
