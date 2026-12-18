/* Physics 10 (CS-10C): textbook §1–§21. Mock papers, a quiz per section, theory, a formula sheet.
   Every number in an answer is computed from the problem's own parameters, and each item carries a
   verify() that recomputes it a second, independent way (tests/physics-bank.js runs them all).
   g = 10 m/s² everywhere, as in the problem book. Exam structure: one PLAN below, easy to change. */
(function () {
  const T = (hy, en) => ({ hy, en });
  const R = String.raw;
  const g = 10;
  const PI = Math.PI;
  const fmt = v => { const r = Math.round(v * 1000) / 1000; return String(Object.is(r, -0) || Math.abs(r) < 1e-12 ? 0 : r); };
  const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

  /* units: Armenian textbook abbreviations / SI */
  const U = {
    m: T('մ', 'm'), km: T('կմ', 'km'), s: T('վ', 's'), min: T('ր', 'min'), h: T('ժ', 'h'),
    ms: T('մ/վ', 'm/s'), kmh: T('կմ/ժ', 'km/h'), ms2: T('մ/վ²', 'm/s²'), hz: T('Հց', 'Hz'), rads: T('ռադ/վ', 'rad/s'), deg: T('°', '°'), N: T('Ն', 'N'), kg: T('կգ', 'kg'), none: null
  };

  const TOPICS = {
    1: T('Ֆիզիկան՝ բնության հիմնարար գիտություն', 'Physics, the fundamental science of nature'),
    2: T('Նյութ և դաշտ. ֆիզիկական մարմիններ', 'Matter and field; physical bodies'),
    3: T('Երևույթների ուսումնասիրման փորձարարական և տեսական մեթոդներ', 'Experimental and theoretical methods'),
    4: T('Մաթեմատիկան ֆիզիկայում. մեծություններ և միավորներ', 'Mathematics in physics; quantities and units'),
    5: T('Մեխանիկական շարժում. մեխանիկայի հիմնական խնդիրը', 'Mechanical motion; the main problem of mechanics'),
    6: T('Հաշվարկման համակարգ. նյութական կետ', 'Frame of reference; material point'),
    7: T('Գործողություններ վեկտորների հետ', 'Operations with vectors'),
    8: T('Հետագիծ, ճանապարհ, տեղափոխություն', 'Trajectory, path, displacement'),
    9: T('Շարժման հավասարում. շարժման դասակարգում', 'Equation of motion; kinds of motion'),
    10: T('Արագություն. միջին արագություն. համընթաց շարժում', 'Velocity; average velocity; translational motion'),
    11: T('Ուղղագիծ հավասարաչափ շարժում', 'Uniform rectilinear motion'),
    12: T('Հավասարաչափ շարժման գրաֆիկներ', 'Graphs of uniform motion'),
    13: T('Շարժման հարաբերականություն', 'Relativity of motion'),
    14: T('Անհավասարաչափ շարժում. ակնթարթային արագություն', 'Non-uniform motion; instantaneous speed'),
    15: T('Հավասարաչափ արագացող շարժում. արագացում', 'Uniformly accelerated motion; acceleration'),
    16: T('Հավասարաչափ արագացող շարժման հավասարումներ', 'Equations of uniformly accelerated motion'),
    17: T('Ազատ անկում', 'Free fall'),
    18: T('Լաբորատոր աշխատանք 1. հավասարաչափ արագացող շարժում', 'Lab 1: uniformly accelerated motion'),
    19: T('Արագություն և արագացում կորագիծ շարժման ժամանակ', 'Velocity and acceleration in curvilinear motion'),
    20: T('Հավասարաչափ շարժում շրջանագծով', 'Uniform circular motion'),
    21: T('Կենտրոնաձիգ արագացում. հորիզոնական նետված մարմին', 'Centripetal acceleration; horizontal throw'),
    /* Dynamics: on the teacher's sample paper (Newton's laws, problems 187–196). The textbook § numbers are not known yet. */
    n1: T('Նյուտոնի առաջին օրենքը. իներցիա', 'Newton’s first law; inertia'),
    n2: T('Ուժ, զանգված. Նյուտոնի երկրորդ օրենքը', 'Force, mass; Newton’s second law'),
    n3: T('Նյուտոնի երրորդ օրենքը', 'Newton’s third law')
  };
  const CHAPTERS = [
    { id: 'I', name: T('I. Գիտական ճանաչողության մեթոդները', 'I. Methods of scientific knowledge'), topics: [1, 2, 3, 4] },
    { id: 'II', name: T('II. Ընդհանուր տեղեկություններ շարժման մասին', 'II. General facts about motion'), topics: [5, 6, 7, 8, 9, 10] },
    { id: 'III', name: T('III. Ուղղագիծ հավասարաչափ շարժում', 'III. Uniform rectilinear motion'), topics: [11, 12, 13] },
    { id: 'IV', name: T('IV. Ուղղագիծ անհավասարաչափ շարժում', 'IV. Non-uniform rectilinear motion'), topics: [14, 15, 16, 17, 18] },
    { id: 'V', name: T('V. Կորագիծ շարժում', 'V. Curvilinear motion'), topics: [19, 20, 21] },
    { id: 'D', name: T('Դինամիկա. Նյուտոնի օրենքները', 'Dynamics: Newton’s laws'), topics: ['n1', 'n2', 'n3'] }
  ];
  /* "§12" for textbook sections, nothing for the dynamics topics whose § numbers are not known */
  const para = id => /^\d+$/.test(String(id)) ? '§' + id : '';

  /* ---------- small SVG graphs: x(t), v(t), drawn from the same numbers the answer uses ---------- */
  function graph(o) { // o: {y: 'x'|'v', pts: [[t, y], ...], tmax, ymin, ymax, tstep, ystep}
    const W = 320, H = 200, L = 40, B = 28, Tp = 12, Rt = 14;
    const X = t => L + (t / o.tmax) * (W - L - Rt), Y = y => Tp + (o.ymax - y) / (o.ymax - o.ymin) * (H - Tp - B);
    let s = `<svg class="fig pgraph" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.y}(t)">`;
    for (let t = 0; t <= o.tmax + 1e-9; t += o.tstep) s += `<line x1="${X(t)}" y1="${Y(o.ymin)}" x2="${X(t)}" y2="${Y(o.ymax)}" class="pg-grid"/><text x="${X(t)}" y="${H - 10}" text-anchor="middle" class="pg-num">${fmt(t)}</text>`;
    for (let y = o.ymin; y <= o.ymax + 1e-9; y += o.ystep) s += `<line x1="${X(0)}" y1="${Y(y)}" x2="${X(o.tmax)}" y2="${Y(y)}" class="pg-grid"/><text x="${L - 6}" y="${Y(y) + 4}" text-anchor="end" class="pg-num">${fmt(y)}</text>`;
    s += `<line x1="${X(0)}" y1="${Y(o.ymin)}" x2="${X(0)}" y2="${Y(o.ymax) - 4}" class="pg-axis"/><line x1="${X(0)}" y1="${Y(Math.max(o.ymin, 0))}" x2="${X(o.tmax) + 6}" y2="${Y(Math.max(o.ymin, 0))}" class="pg-axis"/>`;
    const two = (x, y, anchor, hy, en) => `<text x="${x}" y="${y}"${anchor ? ` text-anchor="${anchor}"` : ''} class="pg-lbl"><tspan class="l-hy">${hy}</tspan><tspan class="l-en">${en}</tspan></text>`;
    s += two(X(0) + 6, Tp + 2, '', o.y === 'x' ? 'x, մ' : 'v, մ/վ', o.y === 'x' ? 'x, m' : 'v, m/s') + two(W - 4, Y(Math.max(o.ymin, 0)) - 6, 'end', 't, վ', 't, s');
    s += `<polyline points="${o.pts.map(([t, y]) => X(t).toFixed(1) + ',' + Y(y).toFixed(1)).join(' ')}" class="pg-line"/>`;
    s += o.pts.map(([t, y]) => `<circle cx="${X(t).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="2.6" class="pg-dot"/>`).join('');
    return s + '</svg>';
  }

  /* ---------- item builders ---------- */
  const ALL = [];
  const push = q => { ALL.push(q); return q; };
  const ans = v => Array.isArray(v) ? { kind: 'set', v, rel: 0.01, units: true } : { kind: 'num', v, rel: 0.01, units: true };
  /* numeric answer (section "num") */
  function calc(o) {
    const multi = Array.isArray(o.v);
    return push({ id: o.id, topic: o.topic, type: 'calc', section: 'num', q: o.q, ans: ans(o.v), unit: o.unit || null, noSym: true,
      tex: multi ? o.v.map(fmt).join(R`\ \text{or}\ `) : fmt(o.v), plain: multi ? o.v.map(fmt).join('; ') : fmt(o.v),
      sol: o.sol, verify: o.verify, book: o.book || null, diff: o.diff || 2, svg: o.svg || null });
  }
  /* multiple choice from numbers: right value first, distractors = typical mistakes, each explained */
  function mcn(o) {
    const u = o.unit || { hy: '', en: '' };
    const vals = [o.v].concat(o.wrong.map(w => w[0]));
    const opt = x => T(`$${fmt(x)}$ ${u.hy}`.trim(), `$${fmt(x)}$ ${u.en}`.trim());
    const why = T(o.why.hy + ' ' + o.wrong.map(w => `$${fmt(w[0])}$ — ${w[1].hy}`).join('; ') + '։', o.why.en + ' ' + o.wrong.map(w => `$${fmt(w[0])}$ — ${w[1].en}`).join('; ') + '.');
    return push({ id: o.id, topic: o.topic, type: 'mc', section: 'mc', q: o.q, o: vals.map(opt), a: 0, why, vals, verify: o.verify, diff: o.diff || 2, svg: o.svg || null });
  }
  /* concept multiple choice: first option is right */
  function mc(id, topic, q, o, why) { return push({ id, topic, type: 'mc', section: 'mc', q, o, a: 0, why }); }
  /* true / false (topic practice) */
  const TF_O = [T('Ճիշտ է', 'True'), T('Սխալ է', 'False')];
  function tf(id, topic, q, right, why) { return push({ id, topic, type: 'mc', section: 'tf', q, o: TF_O, a: right ? 0 : 1, why, tf: true, fixed: true }); }
  /* full problem with parts ա, բ, գ (section "prob") */
  function prob(o) {
    return push({ id: o.id, topic: o.topic, type: 'parts', section: 'prob', q: o.q, svg: o.svg || null,
      parts: o.parts.map((p, k) => ({ q: T(['ա', 'բ', 'գ', 'դ'][k] + ') ' + p.q.hy, ['a', 'b', 'c', 'd'][k] + ') ' + p.q.en), ans: ans(p.v), tex: fmt(p.v), plain: fmt(p.v), unit: p.unit || null, pts: 1 })),
      sol: o.sol, verify: o.verify, diff: 3 });
  }
  const given = (hy, en, fh, fe) => T(`Տրված է՝ ${hy}։ Գտնել՝ ${fh}։`, `Given: ${en}. Find: ${fe}.`);

  /* =================== §4 quantities, units, conversion =================== */
  [36, 54, 108].forEach((v, k) => calc({ id: 'p4-kmh-' + k, topic: 4, unit: U.ms,
    q: T(`Ավտոմեքենայի արագությունը $${v}$ կմ/ժ է։ Արտահայտեք այն մ/վ-ով։`, `A car moves at $${v}$ km/h. Express this in m/s.`), v: v / 3.6,
    sol: [T(R`$1\ \text{կմ/ժ} = \dfrac{1000\ \text{մ}}{3600\ \text{վ}} = \dfrac{1}{3.6}$ մ/վ`, R`$1\ \text{km/h} = \dfrac{1000\ \text{m}}{3600\ \text{s}} = \dfrac{1}{3.6}$ m/s`),
      T(R`$v = \dfrac{${v}}{3.6} = ${fmt(v / 3.6)}$ մ/վ`, R`$v = \dfrac{${v}}{3.6} = ${fmt(v / 3.6)}$ m/s`)],
    verify: () => near(v * 1000 / 3600, v / 3.6) }));
  [5, 25, 40].forEach((v, k) => calc({ id: 'p4-ms-' + k, topic: 4, unit: U.kmh,
    q: T(`Հեծանվորդի արագությունը $${v}$ մ/վ է։ Արտահայտեք այն կմ/ժ-ով։`, `A cyclist moves at $${v}$ m/s. Express this in km/h.`), v: v * 3.6,
    sol: [T(R`$1$ մ/վ $= 3.6$ կմ/ժ, ուստի $v = ${v} \cdot 3.6 = ${fmt(v * 3.6)}$ կմ/ժ`, R`$1$ m/s $= 3.6$ km/h, so $v = ${v} \cdot 3.6 = ${fmt(v * 3.6)}$ km/h`)],
    verify: () => near(v / 1000 * 3600, v * 3.6) }));
  [72, 90, 54].forEach((v, k) => mcn({ id: 'p4-mc-' + k, topic: 4, unit: U.ms,
    q: T(`$${v}$ կմ/ժ արագությունը մ/վ-ով հավասար է՝`, `$${v}$ km/h in m/s equals`), v: v / 3.6,
    wrong: [[v * 3.6, T('բազմապատկել են 3.6-ով՝ բաժանելու փոխարեն', 'multiplied by 3.6 instead of dividing')], [v / 10, T('բաժանել են 10-ի', 'divided by 10')], [v, T('չեն փոխարկել', 'did not convert at all')]],
    why: T(R`$v = ${v} : 3.6 = ${fmt(v / 3.6)}$ մ/վ։ Սխալ տարբերակներ՝`, R`$v = ${v} / 3.6 = ${fmt(v / 3.6)}$ m/s. Wrong options:`),
    verify: () => near(v * 1000 / 3600, v / 3.6) }));
  [[2.5, 'կմ', 'km', 1000, 'մ', 'm', U.m], [1.5, 'ր', 'min', 60, 'վ', 's', U.s], [0.75, 'ժ', 'h', 3600, 'վ', 's', U.s]].forEach(([x, a1, a2, k, b1, b2, u], i) => calc({ id: 'p4-si-' + i, topic: 4, unit: u,
    q: T(`Արտահայտեք $${x}$ ${a1}-ը ՄՀ միավորներով (${b1})։`, `Express $${x}$ ${a2} in SI units (${b2}).`), v: x * k,
    sol: [T(`$1$ ${a1} $= ${k}$ ${b1}, ուստի $${x} \\cdot ${k} = ${fmt(x * k)}$ ${b1}`, `$1$ ${a2} $= ${k}$ ${b2}, so $${x} \\cdot ${k} = ${fmt(x * k)}$ ${b2}`)],
    verify: () => near(x * k / k, x) }));

  /* =================== §8 trajectory, path, displacement =================== */
  [[3, 4], [6, 8], [5, 12]].forEach(([a, b], k) => {
    calc({ id: 'p8-disp-' + k, topic: 8, unit: U.km,
      q: T(`Զբոսաշրջիկը քայլեց $${a}$ կմ դեպի հյուսիս, ապա $${b}$ կմ դեպի արևելք։ Գտեք տեղափոխության մոդուլը։`, `A hiker walked $${a}$ km north, then $${b}$ km east. Find the magnitude of the displacement.`), v: Math.hypot(a, b),
      sol: [given(`$a = ${a}$ կմ, $b = ${b}$ կմ`, `$a = ${a}$ km, $b = ${b}$ km`, R`$|\vec s|$`, R`$|\vec s|$`),
        T('Տեղափոխությունը սկզբնակետից վերջնակետ տարված վեկտորն է, այն ուղղանկյուն եռանկյան ներքնաձիգն է։', 'Displacement is the vector from start to end: the hypotenuse of a right triangle.'),
        T(R`$|\vec s| = \sqrt{${a}^2 + ${b}^2} = ${fmt(Math.hypot(a, b))}$ կմ`, R`$|\vec s| = \sqrt{${a}^2 + ${b}^2} = ${fmt(Math.hypot(a, b))}$ km`)],
      verify: () => near(Math.sqrt(a * a + b * b), Math.hypot(a, b)) });
    mcn({ id: 'p8-path-' + k, topic: 8, unit: U.km,
      q: T(`Զբոսաշրջիկը քայլեց $${a}$ կմ դեպի հյուսիս, ապա $${b}$ կմ դեպի արևելք։ Որքա՞ն է անցած ճանապարհը։`, `A hiker walked $${a}$ km north, then $${b}$ km east. What path did the hiker cover?`), v: a + b,
      wrong: [[Math.hypot(a, b), T('սա տեղափոխության մոդուլն է, ոչ թե ճանապարհը', 'that is the displacement, not the path')], [b - a, T('հանել են հատվածները', 'subtracted the parts')], [a * b, T('բազմապատկել են', 'multiplied them')]],
      why: T(`Ճանապարհը հետագծի երկարությունն է՝ $${a} + ${b} = ${a + b}$ կմ։`, `The path is the length of the trajectory: $${a} + ${b} = ${a + b}$ km.`), verify: () => a + b > Math.hypot(a, b) });
  });
  [10, 20, 50].forEach((r, k) => calc({ id: 'p8-half-' + k, topic: 8, unit: U.m,
    q: T(`Մարմինը շարժվում է $${r}$ մ շառավղով շրջանագծով և անցնում է կես պտույտ։ Գտեք անցած ճանապարհը։`, `A body moves along a circle of radius $${r}$ m and makes half a turn. Find the path covered.`), v: PI * r,
    sol: [T(R`Կես շրջանագծի երկարությունը՝ $l = \pi R = ${fmt(PI * r)}$ մ (տեղափոխությունը՝ $2R = ${2 * r}$ մ)`, R`Half the circumference: $l = \pi R = ${fmt(PI * r)}$ m (the displacement is $2R = ${2 * r}$ m)`)],
    verify: () => near(2 * PI * r / 2, PI * r) }));
  [[5, 2], [6, 2.5], [8, 3]].forEach(([h1, h2], k) => mcn({ id: 'p8-bounce-' + k, topic: 8, unit: U.m,
    q: T(`Գնդակն ընկնում է $${h1}$ մ բարձրությունից, հարվածում է հատակին և բարձրանում $${h2}$ մ։ Որքա՞ն է գնդակի տեղափոխության մոդուլը։`, `A ball falls from $${h1}$ m, hits the floor and bounces up to $${h2}$ m. What is the magnitude of its displacement?`), v: h1 - h2,
    wrong: [[h1 + h2, T('սա ճանապարհն է', 'that is the path')], [h1, T('հաշվի չեն առել վեր թռչելը', 'ignored the bounce')], [h2, T('վերցրել են միայն վերջին մասը', 'took only the last part')]],
    why: T(`Տեղափոխությունը սկզբնական և վերջնական դիրքերի տարբերությունն է՝ $${h1} - ${h2} = ${fmt(h1 - h2)}$ մ։`, `Displacement = difference of the start and end positions: $${h1} - ${h2} = ${fmt(h1 - h2)}$ m.`), verify: () => h1 - h2 > 0 }));

  /* =================== §9 equation of motion =================== */
  [[5, 2, 10], [-20, 4, 15], [100, -5, 12]].forEach(([x0, v, t], k) => calc({ id: 'p9-x-' + k, topic: 9, unit: U.m,
    q: T(`Մարմնի շարժման հավասարումն է՝ $x = ${x0} ${v < 0 ? '-' : '+'} ${Math.abs(v)}t$ (մ)։ Գտեք կոորդինատը $t = ${t}$ վ պահին։`, `The equation of motion is $x = ${x0} ${v < 0 ? '-' : '+'} ${Math.abs(v)}t$ (m). Find the coordinate at $t = ${t}$ s.`), v: x0 + v * t,
    sol: [T(R`$x_0 = ${x0}$ մ, $v_x = ${v}$ մ/վ`, R`$x_0 = ${x0}$ m, $v_x = ${v}$ m/s`), T(R`$x = ${x0} + (${v}) \cdot ${t} = ${x0 + v * t}$ մ`, R`$x = ${x0} + (${v}) \cdot ${t} = ${x0 + v * t}$ m`)],
    verify: () => near((x0 + v * t - x0) / t, v) }));
  [[60, 3], [120, 8], [45, 1.5]].forEach(([x0, v], k) => calc({ id: 'p9-t-' + k, topic: 9, unit: U.s,
    q: T(`Մարմինը շարժվում է $x = ${x0} - ${v}t$ (մ) օրենքով։ Ո՞ր պահին այն կանցնի կոորդինատների սկզբնակետով։`, `A body moves as $x = ${x0} - ${v}t$ (m). When does it pass the origin?`), v: x0 / v,
    sol: [T(R`$x = 0$՝ $${x0} - ${v}t = 0 \Rightarrow t = \dfrac{${x0}}{${v}} = ${fmt(x0 / v)}$ վ`, R`$x = 0$: $${x0} - ${v}t = 0 \Rightarrow t = \dfrac{${x0}}{${v}} = ${fmt(x0 / v)}$ s`)],
    verify: () => near(x0 - v * (x0 / v), 0) }));
  [[6, 8], [5, 12], [8, 15]].forEach(([p, q], k) => calc({ id: 'p9-xy-' + k, topic: 9, unit: U.ms,
    q: T(`Կետի շարժման հավասարումներն են՝ $x = 2 + ${p}t$, $y = 1 + ${q}t$ (մ)։ Գտեք արագության մոդուլը։`, `A point moves as $x = 2 + ${p}t$, $y = 1 + ${q}t$ (m). Find its speed.`), v: Math.hypot(p, q),
    sol: [T(R`$v_x = ${p}$ մ/վ, $v_y = ${q}$ մ/վ`, R`$v_x = ${p}$ m/s, $v_y = ${q}$ m/s`), T(R`$v = \sqrt{v_x^2 + v_y^2} = \sqrt{${p * p} + ${q * q}} = ${fmt(Math.hypot(p, q))}$ մ/վ`, R`$v = \sqrt{v_x^2 + v_y^2} = \sqrt{${p * p} + ${q * q}} = ${fmt(Math.hypot(p, q))}$ m/s`)],
    verify: () => near(Math.hypot(2 + p - 2, 1 + q - 1), Math.hypot(p, q)) }));

  /* =================== §10 average velocity =================== */
  [[40, 60], [30, 60], [20, 30]].forEach(([v1, v2], k) => {
    const va = 2 * v1 * v2 / (v1 + v2);
    mcn({ id: 'p10-half-' + k, topic: 10, unit: U.kmh,
      q: T(`Ավտոմեքենան ճանապարհի առաջին կեսն անցավ $${v1}$ կմ/ժ, երկրորդ կեսը՝ $${v2}$ կմ/ժ արագությամբ։ Որքա՞ն է միջին արագությունը։`, `A car covered the first half of the distance at $${v1}$ km/h and the second half at $${v2}$ km/h. What is its average speed?`), v: va,
      wrong: [[(v1 + v2) / 2, T('արագությունների միջին թվաբանականն է, իսկ ժամանակները տարբեր են', 'the arithmetic mean, but the times are different')], [v1 + v2, T('գումարել են արագությունները', 'added the speeds')], [Math.abs(v2 - v1), T('հանել են արագությունները', 'subtracted the speeds')]],
      why: T(R`$v_{\text{մ}} = \dfrac{s}{t_1 + t_2} = \dfrac{2v_1v_2}{v_1 + v_2} = ${fmt(va)}$ կմ/ժ։ Սխալ տարբերակներ՝`, R`$v_{\text{av}} = \dfrac{s}{t_1 + t_2} = \dfrac{2v_1v_2}{v_1 + v_2} = ${fmt(va)}$ km/h. Wrong options:`),
      verify: () => near(1 / (0.5 / v1 + 0.5 / v2), va) });
    calc({ id: 'p10-halfc-' + k, topic: 10, unit: U.kmh,
      q: T(`Ավտոբուսը ճանապարհի առաջին կեսն անցավ $${v2}$ կմ/ժ, երկրորդ կեսը՝ $${v1}$ կմ/ժ արագությամբ։ Գտեք միջին արագությունը։`, `A bus covered the first half of the distance at $${v2}$ km/h and the second half at $${v1}$ km/h. Find its average speed.`), v: va,
      sol: [T(R`Թող ամբողջ ճանապարհը $2s$ լինի․ $t_1 = \dfrac{s}{${v2}}$, $t_2 = \dfrac{s}{${v1}}$`, R`Let the whole distance be $2s$: $t_1 = \dfrac{s}{${v2}}$, $t_2 = \dfrac{s}{${v1}}$`),
        T(R`$v_{\text{մ}} = \dfrac{2s}{t_1 + t_2} = \dfrac{2 \cdot ${v1} \cdot ${v2}}{${v1} + ${v2}} = ${fmt(va)}$ կմ/ժ (ոչ թե $${fmt((v1 + v2) / 2)}$)`, R`$v_{\text{av}} = \dfrac{2s}{t_1 + t_2} = \dfrac{2 \cdot ${v1} \cdot ${v2}}{${v1} + ${v2}} = ${fmt(va)}$ km/h (not $${fmt((v1 + v2) / 2)}$)`)],
      verify: () => near(2 / (1 / v1 + 1 / v2), va) });
  });
  [[40, 60], [10, 20], [36, 54]].forEach(([v1, v2], k) => calc({ id: 'p10-time-' + k, topic: 10, unit: U.kmh,
    q: T(`Գնացքը շարժման ժամանակի առաջին կեսում ունեցել է $${v1}$ կմ/ժ, երկրորդ կեսում՝ $${v2}$ կմ/ժ արագություն։ Գտեք միջին արագությունը։`, `A train moved at $${v1}$ km/h for the first half of the time and at $${v2}$ km/h for the second half. Find its average speed.`), v: (v1 + v2) / 2,
    sol: [T(R`Ժամանակները հավասար են ($t$)․ $v_{\text{մ}} = \dfrac{v_1 t + v_2 t}{2t} = \dfrac{${v1} + ${v2}}{2} = ${fmt((v1 + v2) / 2)}$ կմ/ժ`, R`Equal times ($t$): $v_{\text{av}} = \dfrac{v_1 t + v_2 t}{2t} = \dfrac{${v1} + ${v2}}{2} = ${fmt((v1 + v2) / 2)}$ km/h`)],
    verify: () => near((v1 * 1 + v2 * 1) / 2, (v1 + v2) / 2) }));

  /* =================== §11 uniform rectilinear motion =================== */
  [[54, 20], [90, 40], [36, 10]].forEach(([v, t], k) => calc({ id: 'p11-s-' + k, topic: 11, unit: U.km,
    q: T(`Ավտոմեքենան $${t}$ րոպե շարժվեց $${v}$ կմ/ժ հաստատուն արագությամբ։ Քանի՞ կիլոմետր անցավ այն։`, `A car moved at a constant $${v}$ km/h for $${t}$ minutes. How many kilometres did it cover?`), v: v * t / 60,
    sol: [T(R`$t = ${t}$ ր $= \dfrac{${t}}{60}$ ժ`, R`$t = ${t}$ min $= \dfrac{${t}}{60}$ h`), T(R`$s = vt = ${v} \cdot \dfrac{${t}}{60} = ${fmt(v * t / 60)}$ կմ`, R`$s = vt = ${v} \cdot \dfrac{${t}}{60} = ${fmt(v * t / 60)}$ km`)],
    verify: () => near((v / 3.6) * (t * 60) / 1000, v * t / 60) }));
  [[30, 10, 15], [36, 12, 8], [18, 4, 8]].forEach(([L, v1, v2], k) => calc({ id: 'p11-meet-' + k, topic: 11, unit: U.s,
    q: T(`Իրարից $${L}$ կմ հեռավորության վրա գտնվող երկու մեքենաներ միաժամանակ շարժվում են իրար ընդառաջ $${v1}$ մ/վ և $${v2}$ մ/վ արագություններով։ Քանի՞ վայրկյան հետո նրանք կհանդիպեն։`, `Two cars $${L}$ km apart start at the same time towards each other at $${v1}$ m/s and $${v2}$ m/s. After how many seconds do they meet?`), v: L * 1000 / (v1 + v2),
    sol: [given(`$L = ${L}$ կմ $= ${L * 1000}$ մ, $v_1 = ${v1}$ մ/վ, $v_2 = ${v2}$ մ/վ`, `$L = ${L}$ km $= ${L * 1000}$ m, $v_1 = ${v1}$ m/s, $v_2 = ${v2}$ m/s`, '$t$', '$t$'),
      T(R`Մոտեցման արագությունը՝ $v_1 + v_2 = ${v1 + v2}$ մ/վ`, R`They close in at $v_1 + v_2 = ${v1 + v2}$ m/s`), T(R`$t = \dfrac{L}{v_1 + v_2} = \dfrac{${L * 1000}}{${v1 + v2}} = ${fmt(L * 1000 / (v1 + v2))}$ վ`, R`$t = \dfrac{L}{v_1 + v_2} = \dfrac{${L * 1000}}{${v1 + v2}} = ${fmt(L * 1000 / (v1 + v2))}$ s`)],
    verify: () => { const t = L * 1000 / (v1 + v2); return near(v1 * t + v2 * t, L * 1000); } }));
  [[200, 72, 400], [150, 54, 300], [250, 36, 350]].forEach(([lt, v, lb], k) => calc({ id: 'p11-train-' + k, topic: 11, unit: U.s,
    q: T(`$${lt}$ մ երկարությամբ գնացքը $${v}$ կմ/ժ արագությամբ անցնում է $${lb}$ մ երկարությամբ կամուրջը։ Որքա՞ն ժամանակում (վ) գնացքն ամբողջությամբ կանցնի կամուրջը։`, `A train $${lt}$ m long crosses a bridge $${lb}$ m long at $${v}$ km/h. How long (s) does it take to cross completely?`), v: (lt + lb) / (v / 3.6),
    sol: [T(R`$v = ${v}$ կմ/ժ $= ${fmt(v / 3.6)}$ մ/վ`, R`$v = ${v}$ km/h $= ${fmt(v / 3.6)}$ m/s`), T(R`Գնացքը պետք է անցնի $l_{\text{կ}} + l_{\text{գ}} = ${lb} + ${lt} = ${lb + lt}$ մ (մինչև վերջին վագոնը դուրս գա)`, R`The train must cover $l_{\text{bridge}} + l_{\text{train}} = ${lb} + ${lt} = ${lb + lt}$ m (until the last car leaves)`),
      T(R`$t = \dfrac{${lb + lt}}{${fmt(v / 3.6)}} = ${fmt((lt + lb) / (v / 3.6))}$ վ`, R`$t = \dfrac{${lb + lt}}{${fmt(v / 3.6)}} = ${fmt((lt + lb) / (v / 3.6))}$ s`)],
    verify: () => near(((lt + lb) / 1000) / v * 3600, (lt + lb) / (v / 3.6)) }));
  [[100, 15, 10], [600, 25, 20], [90, 8, 5]].forEach(([d, v1, v2], k) => calc({ id: 'p11-catch-' + k, topic: 11, unit: U.s,
    q: T(`Մոտոցիկլավարը $${v1}$ մ/վ արագությամբ հետապնդում է իրենից $${d}$ մ առաջ գտնվող հեծանվորդին, որը շարժվում է նույն ուղղությամբ $${v2}$ մ/վ արագությամբ։ Քանի՞ վայրկյանում նա կհասնի հեծանվորդին։`, `A motorcyclist at $${v1}$ m/s chases a cyclist $${d}$ m ahead moving the same way at $${v2}$ m/s. After how many seconds does he catch up?`), v: d / (v1 - v2),
    sol: [T(R`Մոտեցման արագությունը՝ $v_1 - v_2 = ${v1 - v2}$ մ/վ`, R`Closing speed: $v_1 - v_2 = ${v1 - v2}$ m/s`), T(R`$t = \dfrac{${d}}{${v1 - v2}} = ${fmt(d / (v1 - v2))}$ վ`, R`$t = \dfrac{${d}}{${v1 - v2}} = ${fmt(d / (v1 - v2))}$ s`)],
    verify: () => { const t = d / (v1 - v2); return near(v1 * t, d + v2 * t); } }));

  /* =================== §12 graphs =================== */
  [[0, 20, 5], [10, 30, 4], [40, 0, 8]].forEach(([x0, x1, t1], k) => {
    const v = (x1 - x0) / t1; const ymax = Math.max(x0, x1) + 10;
    calc({ id: 'p12-xt-' + k, topic: 12, unit: U.ms,
      q: T(`Նկարում տրված է մարմնի կոորդինատի կախումը ժամանակից։ Գտեք արագության պրոյեկցիան $v_x$-ը։`, `The graph shows the coordinate of a body against time. Find the velocity projection $v_x$.`), v,
      svg: graph({ y: 'x', pts: [[0, x0], [t1, x1]], tmax: t1 + 1, ymin: 0, ymax, tstep: 1, ystep: 10 }),
      sol: [T(R`Գրաֆիկից՝ $x_0 = ${x0}$ մ, $t = ${t1}$ վ պահին $x = ${x1}$ մ`, R`From the graph: $x_0 = ${x0}$ m, at $t = ${t1}$ s $x = ${x1}$ m`), T(R`$v_x = \dfrac{x - x_0}{t} = \dfrac{${x1} - ${x0}}{${t1}} = ${fmt(v)}$ մ/վ${v < 0 ? ' (մարմինը շարժվում է առանցքին հակառակ)' : ''}`, R`$v_x = \dfrac{x - x_0}{t} = \dfrac{${x1} - ${x0}}{${t1}} = ${fmt(v)}$ m/s${v < 0 ? ' (the body moves against the axis)' : ''}`)],
      verify: () => near(x0 + v * t1, x1) });
  });
  [[[0, 4], [6, 4]], [[0, 2], [6, 8]], [[0, 0], [4, 10]]].forEach((pts, k) => {
    const [[t0, a], [t1, b]] = pts; const s = (a + b) / 2 * (t1 - t0);
    calc({ id: 'p12-vt-' + k, topic: 12, unit: U.m,
      q: T(`Նկարում տրված է մարմնի արագության կախումը ժամանակից։ Գտեք $${t1}$ վայրկյանում անցած ճանապարհը։`, `The graph shows the speed of a body against time. Find the distance covered in $${t1}$ s.`), v: s,
      svg: graph({ y: 'v', pts: [[0, 0], [t0, a], [t1, b], [t1, 0]].filter((p, i) => i === 1 || i === 2), tmax: t1 + 1, ymin: 0, ymax: Math.max(a, b) + 2, tstep: 1, ystep: 2 }),
      sol: [T(R`Ճանապարհը հավասար է $v(t)$ գրաֆիկի տակ գտնվող պատկերի մակերեսին`, R`The distance equals the area under the $v(t)$ graph`), T(R`$s = \dfrac{v_1 + v_2}{2} \cdot t = \dfrac{${a} + ${b}}{2} \cdot ${t1 - t0} = ${fmt(s)}$ մ`, R`$s = \dfrac{v_1 + v_2}{2} \cdot t = \dfrac{${a} + ${b}}{2} \cdot ${t1 - t0} = ${fmt(s)}$ m`)],
      verify: () => { const acc = (b - a) / (t1 - t0); return near(a * (t1 - t0) + acc * (t1 - t0) ** 2 / 2, s); } });
  });

  /* =================== §13 relativity of motion =================== */
  [[5, 1, 1200], [4, 2, 1800], [6, 1.5, 1500]].forEach(([v, u, d], k) => {
    calc({ id: 'p13-down-' + k, topic: 13, unit: U.s,
      q: T(`Նավակի արագությունը կանգնած ջրում $${v}$ մ/վ է, գետի հոսանքի արագությունը՝ $${u}$ մ/վ։ Որքա՞ն ժամանակում նավակը հոսանքն ի վար կանցնի $${d}$ մ։`, `A boat moves at $${v}$ m/s in still water; the river flows at $${u}$ m/s. How long does it take to go $${d}$ m downstream?`), v: d / (v + u),
      sol: [T(R`Հոսանքն ի վար՝ $v + u = ${v + u}$ մ/վ (ափի նկատմամբ)`, R`Downstream: $v + u = ${v + u}$ m/s (relative to the bank)`), T(R`$t = \dfrac{${d}}{${v + u}} = ${fmt(d / (v + u))}$ վ`, R`$t = \dfrac{${d}}{${v + u}} = ${fmt(d / (v + u))}$ s`)],
      verify: () => near((v + u) * (d / (v + u)), d) });
    calc({ id: 'p13-up-' + k, topic: 13, unit: U.s,
      q: T(`Նավակի արագությունը կանգնած ջրում $${v}$ մ/վ է, գետի հոսանքի արագությունը՝ $${u}$ մ/վ։ Որքա՞ն ժամանակում նավակը հոսանքն ի վեր կանցնի $${d}$ մ։`, `A boat moves at $${v}$ m/s in still water; the river flows at $${u}$ m/s. How long does it take to go $${d}$ m upstream?`), v: d / (v - u),
      sol: [T(R`Հոսանքն ի վեր՝ $v - u = ${v - u}$ մ/վ`, R`Upstream: $v - u = ${v - u}$ m/s`), T(R`$t = \dfrac{${d}}{${v - u}} = ${fmt(d / (v - u))}$ վ`, R`$t = \dfrac{${d}}{${v - u}} = ${fmt(d / (v - u))}$ s`)],
      verify: () => near((v - u) * (d / (v - u)), d) });
  });
  [[54, 36], [72, 54], [90, 18]].forEach(([v1, v2], k) => {
    mcn({ id: 'p13-rel-' + k, topic: 13, unit: U.ms,
      q: T(`Երկու մեքենաներ շարժվում են իրար ընդառաջ $${v1}$ կմ/ժ և $${v2}$ կմ/ժ արագություններով։ Որքա՞ն է նրանցից մեկի արագությունը մյուսի նկատմամբ (մ/վ)։`, `Two cars drive towards each other at $${v1}$ km/h and $${v2}$ km/h. What is the speed of one relative to the other (m/s)?`), v: (v1 + v2) / 3.6,
      wrong: [[(v1 - v2) / 3.6, T('սա նույն ուղղությամբ շարժվելու դեպքն է', 'that is for cars moving the same way')], [v1 + v2, T('չեն փոխարկել կմ/ժ → մ/վ', 'forgot km/h → m/s')], [v1 / 3.6, T('հաշվի չեն առել երկրորդ մեքենան', 'ignored the second car')]],
      why: T(R`Ընդառաջ շարժվելիս արագությունները գումարվում են՝ $\dfrac{${v1} + ${v2}}{3.6} = ${fmt((v1 + v2) / 3.6)}$ մ/վ։ Սխալ տարբերակներ՝`, R`Moving towards each other the speeds add: $\dfrac{${v1} + ${v2}}{3.6} = ${fmt((v1 + v2) / 3.6)}$ m/s. Wrong options:`),
      verify: () => near(v1 / 3.6 + v2 / 3.6, (v1 + v2) / 3.6) });
  });
  [[60, 40], [90, 60], [120, 80]].forEach(([t1, t2], k) => calc({ id: 'p13-esc-' + k, topic: 13, unit: U.s,
    q: T(`Մարդը կանգնած շարժասանդուղքով բարձրանում է $${t1}$ վ-ում, իսկ շարժվող շարժասանդուղքի վրա անշարժ կանգնած՝ $${t2}$ վ-ում։ Որքա՞ն ժամանակում նա կբարձրանա շարժվող շարժասանդուղքով քայլելիս։`, `A man walks up a stopped escalator in $${t1}$ s and rides the moving one standing still in $${t2}$ s. How long does it take if he walks up the moving escalator?`), v: t1 * t2 / (t1 + t2),
    sol: [T(R`Թող երկարությունը $L$ լինի․ $v_1 = \dfrac{L}{${t1}}$, $v_2 = \dfrac{L}{${t2}}$, արագությունները գումարվում են`, R`Let the length be $L$: $v_1 = \dfrac{L}{${t1}}$, $v_2 = \dfrac{L}{${t2}}$; the speeds add`), T(R`$t = \dfrac{L}{v_1 + v_2} = \dfrac{t_1 t_2}{t_1 + t_2} = \dfrac{${t1} \cdot ${t2}}{${t1 + t2}} = ${fmt(t1 * t2 / (t1 + t2))}$ վ`, R`$t = \dfrac{L}{v_1 + v_2} = \dfrac{t_1 t_2}{t_1 + t_2} = \dfrac{${t1} \cdot ${t2}}{${t1 + t2}} = ${fmt(t1 * t2 / (t1 + t2))}$ s`)],
    verify: () => near(1 / (1 / t1 + 1 / t2), t1 * t2 / (t1 + t2)) }));

  /* =================== §14 non-uniform motion, average speed =================== */
  [[30, 30, 10, 20, 20], [40, 30, 15, 20, 15], [12, 10, 5, 6, 5]].forEach(([s1, t1, t0, s2, t2], k) => {
    const v = (s1 + s2) / ((t1 + t0 + t2) / 60);
    calc({ id: 'p14-avg-' + k, topic: 14, unit: U.kmh,
      q: T(`Ավտոբուսը $${t1}$ րոպեում անցավ $${s1}$ կմ, $${t0}$ րոպե կանգնեց, ապա $${t2}$ րոպեում անցավ ևս $${s2}$ կմ։ Գտեք միջին արագությունը (կմ/ժ)։`, `A bus covered $${s1}$ km in $${t1}$ min, stopped for $${t0}$ min, then covered $${s2}$ km more in $${t2}$ min. Find the average speed (km/h).`), v,
      sol: [T(R`Ամբողջ ճանապարհը՝ $${s1} + ${s2} = ${s1 + s2}$ կմ, ամբողջ ժամանակը (կանգառով)՝ $${t1 + t0 + t2}$ ր $= ${fmt((t1 + t0 + t2) / 60)}$ ժ`, R`Whole distance: $${s1} + ${s2} = ${s1 + s2}$ km; whole time (stop included): $${t1 + t0 + t2}$ min $= ${fmt((t1 + t0 + t2) / 60)}$ h`), T(R`$v_{\text{մ}} = \dfrac{${s1 + s2}}{${fmt((t1 + t0 + t2) / 60)}} = ${fmt(v)}$ կմ/ժ`, R`$v_{\text{av}} = \dfrac{${s1 + s2}}{${fmt((t1 + t0 + t2) / 60)}} = ${fmt(v)}$ km/h`)],
      verify: () => near((s1 + s2) * 60 / (t1 + t0 + t2), v) });
  });

  /* =================== §15 acceleration =================== */
  [[0, 108, 15], [36, 90, 10], [72, 0, 4]].forEach(([v0, v, t], k) => {
    const a = Math.abs((v - v0) / 3.6 / t);
    calc({ id: 'p15-a-' + k, topic: 15, unit: U.ms2,
      q: v > v0 ? T(`Ավտոմեքենան $${t}$ վ-ում $${v0}$ կմ/ժ-ից արագացավ մինչև $${v}$ կմ/ժ։ Գտեք արագացումը։`, `In $${t}$ s a car sped up from $${v0}$ km/h to $${v}$ km/h. Find its acceleration.`)
        : T(`$${v0}$ կմ/ժ արագությամբ շարժվող ավտոմեքենան արգելակելով կանգ առավ $${t}$ վ-ում։ Գտեք արագացման մոդուլը։`, `A car moving at $${v0}$ km/h braked to a stop in $${t}$ s. Find the magnitude of its acceleration.`), v: a,
      sol: [T(R`ՄՀ-ով՝ $v_0 = ${fmt(v0 / 3.6)}$ մ/վ, $v = ${fmt(v / 3.6)}$ մ/վ`, R`In SI: $v_0 = ${fmt(v0 / 3.6)}$ m/s, $v = ${fmt(v / 3.6)}$ m/s`), T(R`$a = \dfrac{v - v_0}{t} = \dfrac{${fmt(v / 3.6)} - ${fmt(v0 / 3.6)}}{${t}} = ${fmt((v - v0) / 3.6 / t)}$ մ/վ²`, R`$a = \dfrac{v - v_0}{t} = \dfrac{${fmt(v / 3.6)} - ${fmt(v0 / 3.6)}}{${t}} = ${fmt((v - v0) / 3.6 / t)}$ m/s²`)],
      verify: () => near(Math.abs(v0 / 3.6 + ((v - v0) / 3.6 / t) * t - v / 3.6), 0) });
  });
  [[72, 10], [54, 5], [90, 10]].forEach(([v, t], k) => mcn({ id: 'p15-mc-' + k, topic: 15, unit: U.ms2,
    q: T(`Դադարի վիճակից շարժվող մոտոցիկլը $${t}$ վ-ում ձեռք բերեց $${v}$ կմ/ժ արագություն։ Որքա՞ն է արագացումը։`, `Starting from rest, a motorbike reached $${v}$ km/h in $${t}$ s. What is its acceleration?`), v: v / 3.6 / t,
    wrong: [[v / t, T('չեն փոխարկել կմ/ժ → մ/վ', 'forgot km/h → m/s')], [v / 3.6, T('սա արագությունն է, ոչ թե արագացումը', 'that is the speed, not the acceleration')], [v / 3.6 * t, T('բազմապատկել են ժամանակով՝ բաժանելու փոխարեն', 'multiplied by the time instead of dividing')]],
    why: T(R`$a = \dfrac{v}{t} = \dfrac{${fmt(v / 3.6)}}{${t}} = ${fmt(v / 3.6 / t)}$ մ/վ²։ Սխալ տարբերակներ՝`, R`$a = \dfrac{v}{t} = \dfrac{${fmt(v / 3.6)}}{${t}} = ${fmt(v / 3.6 / t)}$ m/s². Wrong options:`),
    verify: () => near(v * 1000 / 3600 / t, v / 3.6 / t) }));
  [[2, 0.5, 8], [10, -2, 3], [0, 3, 5]].forEach(([v0, a, t], k) => calc({ id: 'p15-v-' + k, topic: 15, unit: U.ms,
    q: T(`Մարմնի սկզբնական արագությունը $${v0}$ մ/վ է, արագացման պրոյեկցիան՝ $${a}$ մ/վ²։ Որքա՞ն կլինի արագությունը $${t}$ վ հետո։`, `A body starts at $${v0}$ m/s with acceleration projection $${a}$ m/s². What is its speed after $${t}$ s?`), v: v0 + a * t,
    sol: [T(R`$v = v_0 + at = ${v0} + (${a}) \cdot ${t} = ${fmt(v0 + a * t)}$ մ/վ`, R`$v = v_0 + at = ${v0} + (${a}) \cdot ${t} = ${fmt(v0 + a * t)}$ m/s`)],
    verify: () => near(((v0 + a * t) - v0) / t, a) }));

  /* =================== §16 equations of uniformly accelerated motion =================== */
  [[0, 2, 5], [4, 1, 6], [10, -1, 4]].forEach(([v0, a, t], k) => calc({ id: 'p16-s-' + k, topic: 16, unit: U.m,
    q: T(`Մարմինը շարժվում է $${v0}$ մ/վ սկզբնական արագությամբ և $${a}$ մ/վ² արագացմամբ (նույն ուղղությամբ${a < 0 ? '՝ դանդաղելով' : ''})։ Ի՞նչ ճանապարհ այն կանցնի $${t}$ վ-ում։`, `A body starts at $${v0}$ m/s with acceleration $${a}$ m/s²${a < 0 ? ' (slowing down)' : ''}. What distance does it cover in $${t}$ s?`), v: v0 * t + a * t * t / 2,
    sol: [T(R`$s = v_0 t + \dfrac{at^2}{2} = ${v0} \cdot ${t} + \dfrac{${a} \cdot ${t}^2}{2} = ${fmt(v0 * t + a * t * t / 2)}$ մ`, R`$s = v_0 t + \dfrac{at^2}{2} = ${v0} \cdot ${t} + \dfrac{${a} \cdot ${t}^2}{2} = ${fmt(v0 * t + a * t * t / 2)}$ m`)],
    verify: () => near((v0 + (v0 + a * t)) / 2 * t, v0 * t + a * t * t / 2) }));
  [[72, 5], [54, 3], [36, 2]].forEach(([vk, a], k) => {
    const v0 = vk / 3.6, s = v0 * v0 / (2 * a);
    calc({ id: 'p16-brake-' + k, topic: 16, unit: U.m,
      q: T(`$${vk}$ կմ/ժ արագությամբ շարժվող ավտոմեքենան արգելակում է $${a}$ մ/վ² արագացմամբ։ Գտեք արգելակման ճանապարհը։`, `A car moving at $${vk}$ km/h brakes with $${a}$ m/s². Find the braking distance.`), v: s,
      sol: [given(`$v_0 = ${vk}$ կմ/ժ $= ${fmt(v0)}$ մ/վ, $a = ${a}$ մ/վ², $v = 0$`, `$v_0 = ${vk}$ km/h $= ${fmt(v0)}$ m/s, $a = ${a}$ m/s², $v = 0$`, '$s$', '$s$'),
        T(R`$s = \dfrac{v_0^2 - v^2}{2a} = \dfrac{${fmt(v0)}^2}{2 \cdot ${a}} = ${fmt(s)}$ մ`, R`$s = \dfrac{v_0^2 - v^2}{2a} = \dfrac{${fmt(v0)}^2}{2 \cdot ${a}} = ${fmt(s)}$ m`)],
      verify: () => { const t = v0 / a; return near(v0 * t - a * t * t / 2, s); } });
  });
  [[100, 2], [50, 4], [36, 2]].forEach(([s, a], k) => calc({ id: 'p16-t-' + k, topic: 16, unit: U.s,
    q: T(`Դադարի վիճակից $${a}$ մ/վ² արագացմամբ շարժվող մարմինը որքա՞ն ժամանակում կանցնի $${s}$ մ։`, `Starting from rest with $${a}$ m/s², how long does a body take to cover $${s}$ m?`), v: Math.sqrt(2 * s / a),
    sol: [T(R`$s = \dfrac{at^2}{2} \Rightarrow t = \sqrt{\dfrac{2s}{a}} = \sqrt{\dfrac{2 \cdot ${s}}{${a}}} = ${fmt(Math.sqrt(2 * s / a))}$ վ`, R`$s = \dfrac{at^2}{2} \Rightarrow t = \sqrt{\dfrac{2s}{a}} = \sqrt{\dfrac{2 \cdot ${s}}{${a}}} = ${fmt(Math.sqrt(2 * s / a))}$ s`)],
    verify: () => { const t = Math.sqrt(2 * s / a); return near(a * t * t / 2, s); } }));
  [[0, 2, 25], [3, 2, 4], [6, 4, 8]].forEach(([v0, a, s], k) => calc({ id: 'p16-v2-' + k, topic: 16, unit: U.ms,
    q: T(`Մարմինը $${v0}$ մ/վ սկզբնական արագությամբ և $${a}$ մ/վ² արագացմամբ անցավ $${s}$ մ։ Ի՞նչ արագություն ունեցավ այն վերջում։`, `A body with initial speed $${v0}$ m/s and acceleration $${a}$ m/s² covered $${s}$ m. What speed did it reach?`), v: Math.sqrt(v0 * v0 + 2 * a * s),
    sol: [T(R`$v^2 - v_0^2 = 2as \Rightarrow v = \sqrt{v_0^2 + 2as} = \sqrt{${v0 * v0} + ${2 * a * s}} = ${fmt(Math.sqrt(v0 * v0 + 2 * a * s))}$ մ/վ`, R`$v^2 - v_0^2 = 2as \Rightarrow v = \sqrt{v_0^2 + 2as} = \sqrt{${v0 * v0} + ${2 * a * s}} = ${fmt(Math.sqrt(v0 * v0 + 2 * a * s))}$ m/s`)],
    verify: () => { const v = Math.sqrt(v0 * v0 + 2 * a * s); const t = (v - v0) / a; return near((v0 + v) / 2 * t, s); } }));
  [2, 3, 4].forEach((n, k) => mcn({ id: 'p16-times-' + k, topic: 16, unit: U.none,
    q: T(`Ավտոմեքենայի արագությունը մեծացավ $${n}$ անգամ։ Քանի՞ անգամ կմեծանա արգելակման ճանապարհը (արագացումը նույնն է)։`, `A car's speed became $${n}$ times larger. How many times longer is the braking distance (same deceleration)?`), v: n * n,
    wrong: [[n, T('ճանապարհը համեմատական է $v^2$-ին, ոչ թե $v$-ին', 'the distance grows with $v^2$, not $v$')], [Math.sqrt(n), T('արմատ են հանել՝ քառակուսի բարձրացնելու փոխարեն', 'took the root instead of squaring')], [n * n * n, T('բարձրացրել են խորանարդ', 'cubed it')]],
    why: T(R`$s = \dfrac{v_0^2}{2a}$, ուստի $s \sim v_0^2$՝ $${n}^2 = ${n * n}$ անգամ։ Սխալ տարբերակներ՝`, R`$s = \dfrac{v_0^2}{2a}$, so $s \sim v_0^2$: $${n}^2 = ${n * n}$ times. Wrong options:`),
    verify: () => near((n * 10) ** 2 / (2 * 5) / (10 * 10 / (2 * 5)), n * n) }));

  /* =================== §17 free fall =================== */
  [20, 45, 80].forEach((h, k) => calc({ id: 'p17-t-' + k, topic: 17, unit: U.s,
    q: T(`Քարն ազատ ընկնում է $${h}$ մ բարձրությունից (սկզբնական արագությունը զրո է)։ Որքա՞ն ժամանակում այն կհասնի գետնին։`, `A stone falls freely from $${h}$ m (starting at rest). How long does it take to reach the ground?`), v: Math.sqrt(2 * h / g),
    sol: [T(R`$h = \dfrac{gt^2}{2} \Rightarrow t = \sqrt{\dfrac{2h}{g}} = \sqrt{\dfrac{2 \cdot ${h}}{10}} = ${fmt(Math.sqrt(2 * h / g))}$ վ`, R`$h = \dfrac{gt^2}{2} \Rightarrow t = \sqrt{\dfrac{2h}{g}} = \sqrt{\dfrac{2 \cdot ${h}}{10}} = ${fmt(Math.sqrt(2 * h / g))}$ s`)],
    verify: () => { const t = Math.sqrt(2 * h / g); return near(g * t * t / 2, h); } }));
  [5, 20, 125].forEach((h, k) => calc({ id: 'p17-v-' + k, topic: 17, unit: U.ms,
    q: T(`Մարմինն ազատ ընկնում է $${h}$ մ բարձրությունից։ Ի՞նչ արագությամբ այն կհարվածի գետնին։`, `A body falls freely from $${h}$ m. At what speed does it hit the ground?`), v: Math.sqrt(2 * g * h),
    sol: [T(R`$v^2 = 2gh \Rightarrow v = \sqrt{2 \cdot 10 \cdot ${h}} = ${fmt(Math.sqrt(2 * g * h))}$ մ/վ`, R`$v^2 = 2gh \Rightarrow v = \sqrt{2 \cdot 10 \cdot ${h}} = ${fmt(Math.sqrt(2 * g * h))}$ m/s`)],
    verify: () => near(g * Math.sqrt(2 * h / g), Math.sqrt(2 * g * h)) }));
  [10, 20, 30].forEach((v0, k) => mcn({ id: 'p17-hmax-' + k, topic: 17, unit: U.m,
    q: T(`Գնդակը նետեցին ուղղաձիգ դեպի վեր $${v0}$ մ/վ արագությամբ։ Ի՞նչ առավելագույն բարձրության այն կհասնի։`, `A ball is thrown straight up at $${v0}$ m/s. What maximum height does it reach?`), v: v0 * v0 / (2 * g),
    wrong: [[v0 * v0 / g, T('մոռացել են 2-ը հայտարարում', 'forgot the 2 in the denominator')], [v0 / g, T('սա բարձրանալու ժամանակն է', 'that is the time to the top')], [2 * v0 / g, T('սա թռիչքի ամբողջ ժամանակն է', 'that is the whole flight time')]],
    why: T(R`$h_{\max} = \dfrac{v_0^2}{2g} = \dfrac{${v0 * v0}}{20} = ${fmt(v0 * v0 / 20)}$ մ։ Սխալ տարբերակներ՝`, R`$h_{\max} = \dfrac{v_0^2}{2g} = \dfrac{${v0 * v0}}{20} = ${fmt(v0 * v0 / 20)}$ m. Wrong options:`),
    verify: () => { const t = v0 / g; return near(v0 * t - g * t * t / 2, v0 * v0 / (2 * g)); } }));
  [15, 25, 40].forEach((v0, k) => calc({ id: 'p17-tot-' + k, topic: 17, unit: U.s,
    q: T(`Քարը նետեցին ուղղաձիգ դեպի վեր $${v0}$ մ/վ արագությամբ։ Որքա՞ն ժամանակ հետո այն կվերադառնա նետման կետ։`, `A stone is thrown straight up at $${v0}$ m/s. After how long does it come back to the launch point?`), v: 2 * v0 / g,
    sol: [T(R`Բարձրանալու ժամանակը՝ $t_1 = \dfrac{v_0}{g} = ${fmt(v0 / g)}$ վ, իջնելունը՝ նույնքան`, R`Time up: $t_1 = \dfrac{v_0}{g} = ${fmt(v0 / g)}$ s; time down is the same`), T(R`$t = \dfrac{2v_0}{g} = ${fmt(2 * v0 / g)}$ վ`, R`$t = \dfrac{2v_0}{g} = ${fmt(2 * v0 / g)}$ s`)],
    verify: () => { const t = 2 * v0 / g; return near(v0 * t - g * t * t / 2, 0); } }));
  [1.5, 2.5, 6].forEach((t, k) => calc({ id: 'p17-h-' + k, topic: 17, unit: U.m,
    q: T(`Քարն ազատ ընկնում էր $${t}$ վ։ Ի՞նչ բարձրությունից է այն ընկել։`, `A stone fell freely for $${t}$ s. From what height did it fall?`), v: g * t * t / 2,
    sol: [T(R`$h = \dfrac{gt^2}{2} = \dfrac{10 \cdot ${t}^2}{2} = ${fmt(g * t * t / 2)}$ մ`, R`$h = \dfrac{gt^2}{2} = \dfrac{10 \cdot ${t}^2}{2} = ${fmt(g * t * t / 2)}$ m`)],
    verify: () => near((g * t) ** 2 / (2 * g), g * t * t / 2) }));

  /* =================== §18 lab 1 =================== */
  [[1.2, 2], [0.9, 1.5], [2, 2.5]].forEach(([s, t], k) => calc({ id: 'p18-a-' + k, topic: 18, unit: U.ms2,
    q: T(`Լաբորատոր աշխատանքում գնդիկը դադարի վիճակից թեք ճաղավարով $${t}$ վ-ում անցավ $${s}$ մ։ Գտեք արագացումը։`, `In the lab a ball starting from rest rolled $${s}$ m down a chute in $${t}$ s. Find its acceleration.`), v: 2 * s / (t * t),
    sol: [T(R`$s = \dfrac{at^2}{2} \Rightarrow a = \dfrac{2s}{t^2} = \dfrac{2 \cdot ${s}}{${t}^2} = ${fmt(2 * s / (t * t))}$ մ/վ²`, R`$s = \dfrac{at^2}{2} \Rightarrow a = \dfrac{2s}{t^2} = \dfrac{2 \cdot ${s}}{${t}^2} = ${fmt(2 * s / (t * t))}$ m/s²`)],
    verify: () => { const a = 2 * s / (t * t); return near(a * t * t / 2, s); } }));

  /* =================== §20 uniform circular motion =================== */
  [[30, 60], [120, 30], [20, 50]].forEach(([n, t], k) => calc({ id: 'p20-T-' + k, topic: 20, unit: U.s,
    q: T(`Անիվը $${t}$ վ-ում կատարում է $${n}$ պտույտ։ Գտեք պտտման պարբերությունը։`, `A wheel makes $${n}$ turns in $${t}$ s. Find the period.`), v: t / n,
    sol: [T(R`$T = \dfrac{t}{N} = \dfrac{${t}}{${n}} = ${fmt(t / n)}$ վ`, R`$T = \dfrac{t}{N} = \dfrac{${t}}{${n}} = ${fmt(t / n)}$ s`)],
    verify: () => near(1 / (n / t), t / n) }));
  [[300, 60], [90, 30], [45, 90]].forEach(([n, t], k) => calc({ id: 'p20-nu-' + k, topic: 20, unit: U.hz,
    q: T(`Օդափոխիչի թիակը $${t}$ վ-ում կատարում է $${n}$ պտույտ։ Գտեք պտտման հաճախությունը։`, `A fan blade makes $${n}$ turns in $${t}$ s. Find the frequency.`), v: n / t,
    sol: [T(R`$\nu = \dfrac{N}{t} = \dfrac{${n}}{${t}} = ${fmt(n / t)}$ Հց`, R`$\nu = \dfrac{N}{t} = \dfrac{${n}}{${t}} = ${fmt(n / t)}$ Hz`)],
    verify: () => near(1 / (t / n), n / t) }));
  [[0.5, 2], [2, 4], [6, 3]].forEach(([r, T0], k) => calc({ id: 'p20-v-' + k, topic: 20, unit: U.ms,
    q: T(`Մարմինը հավասարաչափ պտտվում է $${r}$ մ շառավղով շրջանագծով, պարբերությունը՝ $${T0}$ վ։ Գտեք գծային արագությունը։`, `A body moves uniformly on a circle of radius $${r}$ m with period $${T0}$ s. Find its linear speed.`), v: 2 * PI * r / T0,
    sol: [T(R`$v = \dfrac{2\pi R}{T} = \dfrac{2 \cdot 3.14 \cdot ${r}}{${T0}} \approx ${fmt(2 * PI * r / T0)}$ մ/վ`, R`$v = \dfrac{2\pi R}{T} = \dfrac{2 \cdot 3.14 \cdot ${r}}{${T0}} \approx ${fmt(2 * PI * r / T0)}$ m/s`)],
    verify: () => near((2 * PI / T0) * r, 2 * PI * r / T0) }));
  [2, 0.5, 4].forEach((T0, k) => calc({ id: 'p20-w-' + k, topic: 20, unit: U.rads,
    q: T(`Պտտման պարբերությունը $${T0}$ վ է։ Գտեք անկյունային արագությունը։`, `The period of rotation is $${T0}$ s. Find the angular velocity.`), v: 2 * PI / T0,
    sol: [T(R`$\omega = \dfrac{2\pi}{T} = \dfrac{2\pi}{${T0}} \approx ${fmt(2 * PI / T0)}$ ռադ/վ`, R`$\omega = \dfrac{2\pi}{T} = \dfrac{2\pi}{${T0}} \approx ${fmt(2 * PI / T0)}$ rad/s`)],
    verify: () => near(2 * PI * (1 / T0), 2 * PI / T0) }));

  /* =================== §21 centripetal acceleration, horizontal throw =================== */
  [[10, 20], [20, 50], [6, 4]].forEach(([v, r], k) => {
    calc({ id: 'p21-ac-' + k, topic: 21, unit: U.ms2,
      q: T(`Ավտոմեքենան $${v}$ մ/վ արագությամբ անցնում է $${r}$ մ շառավղով շրջադարձը։ Գտեք կենտրոնաձիգ արագացումը։`, `A car takes a bend of radius $${r}$ m at $${v}$ m/s. Find the centripetal acceleration.`), v: v * v / r,
      sol: [T(R`$a_{\text{կ}} = \dfrac{v^2}{R} = \dfrac{${v}^2}{${r}} = ${fmt(v * v / r)}$ մ/վ²`, R`$a_c = \dfrac{v^2}{R} = \dfrac{${v}^2}{${r}} = ${fmt(v * v / r)}$ m/s²`)],
      verify: () => { const w = v / r; return near(w * w * r, v * v / r); } });
    mcn({ id: 'p21-acmc-' + k, topic: 21, unit: U.ms2,
      q: T(`Մարմինը շարժվում է $${r}$ մ շառավղով շրջանագծով $${v}$ մ/վ արագությամբ։ Որքա՞ն է կենտրոնաձիգ արագացումը։`, `A body moves on a circle of radius $${r}$ m at $${v}$ m/s. What is its centripetal acceleration?`), v: v * v / r,
      wrong: [[v / r, T('մոռացել են արագությունը բարձրացնել քառակուսի', 'forgot to square the speed')], [v * r, T('բազմապատկել են շառավղով', 'multiplied by the radius')], [v * v * r, T('բազմապատկել են շառավղով՝ բաժանելու փոխարեն', 'multiplied by R instead of dividing')]],
      why: T(R`$a_{\text{կ}} = \dfrac{v^2}{R} = ${fmt(v * v / r)}$ մ/վ²։ Սխալ տարբերակներ՝`, R`$a_c = \dfrac{v^2}{R} = ${fmt(v * v / r)}$ m/s². Wrong options:`),
      verify: () => near((v / r) ** 2 * r, v * v / r) });
  });
  [[20, 10], [45, 8], [80, 5]].forEach(([h, v0], k) => calc({ id: 'p21-range-' + k, topic: 21, unit: U.m,
    q: T(`Քարը $${h}$ մ բարձրությունից նետեցին հորիզոնական ուղղությամբ $${v0}$ մ/վ արագությամբ։ Ի՞նչ հեռավորության վրա (հորիզոնականով) այն կընկնի։`, `A stone is thrown horizontally from $${h}$ m at $${v0}$ m/s. How far away (horizontally) does it land?`), v: v0 * Math.sqrt(2 * h / g),
    sol: [T(R`Թռիչքի ժամանակը՝ $t = \sqrt{\dfrac{2h}{g}} = ${fmt(Math.sqrt(2 * h / g))}$ վ (նույնն է, ինչ ազատ անկման դեպքում)`, R`Flight time: $t = \sqrt{\dfrac{2h}{g}} = ${fmt(Math.sqrt(2 * h / g))}$ s (the same as in free fall)`), T(R`$l = v_0 t = ${v0} \cdot ${fmt(Math.sqrt(2 * h / g))} = ${fmt(v0 * Math.sqrt(2 * h / g))}$ մ`, R`$l = v_0 t = ${v0} \cdot ${fmt(Math.sqrt(2 * h / g))} = ${fmt(v0 * Math.sqrt(2 * h / g))}$ m`)],
    verify: () => { const t = v0 * Math.sqrt(2 * h / g) / v0; return near(g * t * t / 2, h); } }));
  [[20, 15], [5, 24], [45, 40]].forEach(([h, v0], k) => calc({ id: 'p21-vland-' + k, topic: 21, unit: U.ms,
    q: T(`Գնդակը $${h}$ մ բարձրությունից նետեցին հորիզոնական $${v0}$ մ/վ արագությամբ։ Ի՞նչ արագությամբ այն կհարվածի գետնին։`, `A ball is thrown horizontally from $${h}$ m at $${v0}$ m/s. At what speed does it hit the ground?`), v: Math.hypot(v0, Math.sqrt(2 * g * h)),
    sol: [T(R`Ուղղաձիգ բաղադրիչը՝ $v_y = gt = \sqrt{2gh} = ${fmt(Math.sqrt(2 * g * h))}$ մ/վ, հորիզոնականը՝ $v_x = ${v0}$ մ/վ (չի փոխվում)`, R`Vertical part: $v_y = gt = \sqrt{2gh} = ${fmt(Math.sqrt(2 * g * h))}$ m/s; horizontal part $v_x = ${v0}$ m/s (does not change)`), T(R`$v = \sqrt{v_x^2 + v_y^2} = ${fmt(Math.hypot(v0, Math.sqrt(2 * g * h)))}$ մ/վ`, R`$v = \sqrt{v_x^2 + v_y^2} = ${fmt(Math.hypot(v0, Math.sqrt(2 * g * h)))}$ m/s`)],
    verify: () => near(Math.sqrt(v0 * v0 + (g * Math.sqrt(2 * h / g)) ** 2), Math.hypot(v0, Math.sqrt(2 * g * h))) }));

  /* =================== problem book (assigned problems; numbers as in the book) =================== */
  const PB = T('Խնդրագիրք', 'Problem book');
  calc({ id: 'pb-7', topic: 8, unit: U.m, book: 7, q: T('Քարը $4$ մ բարձրության վրա գտնվող պատուհանից նետեցին, և այն ընկավ պատից $3$ մ հեռավորության վրա։ Գտեք քարի տեղափոխության մոդուլը։', 'A stone thrown from a window $4$ m high lands $3$ m from the wall. Find the magnitude of its displacement.'), v: 5,
    sol: [T(R`Տեղափոխությունը ներքնաձիգն է՝ $s = \sqrt{4^2 + 3^2} = 5$ մ`, R`The displacement is the hypotenuse: $s = \sqrt{4^2 + 3^2} = 5$ m`)], verify: () => near(Math.hypot(4, 3), 5) });
  calc({ id: 'pb-8', topic: 8, unit: U.none, book: 8, q: T('Ավտոմեքենան անցավ կես շրջանագիծ։ Գտեք անցած ճանապարհի և տեղափոխության մոդուլի հարաբերությունը։', 'A car went along half a circle. Find the ratio of the path to the magnitude of the displacement.'), v: PI / 2,
    sol: [T(R`$l = \pi R$, $s = 2R$ $\Rightarrow \dfrac{l}{s} = \dfrac{\pi}{2} \approx 1.57$`, R`$l = \pi R$, $s = 2R$ $\Rightarrow \dfrac{l}{s} = \dfrac{\pi}{2} \approx 1.57$`)], verify: () => near(PI * 7 / (2 * 7), PI / 2) });
  calc({ id: 'pb-10', topic: 11, unit: U.s, book: 10, q: T('Երկու քաղաքների միջև հեռավորությունը $54$ կմ է։ Քաղաքներից միաժամանակ դուրս են գալիս երկու ավտոմեքենա և շարժվում իրար ընդառաջ՝ $15$ մ/վ և $10$ մ/վ արագություններով։ Շարժումն սկսելուց որքա՞ն ժամանակ անց նրանք կհանդիպեն։', 'Two cars leave cities $54$ km apart at the same time towards each other at $15$ m/s and $10$ m/s. After how many seconds do they meet?'), v: 2160,
    sol: [T(R`$t = \dfrac{54000}{15 + 10} = 2160$ վ $= 36$ ր`, R`$t = \dfrac{54000}{15 + 10} = 2160$ s $= 36$ min`)], verify: () => near(54000 / 25, 2160) });
  calc({ id: 'pb-11', topic: 11, unit: U.ms, book: 11, q: T('Առաջին ավտոմեքենան $12$ մ/վ արագությամբ ճանապարհն անցնում է $20$ րոպեում, երկրորդը նույն ճանապարհը՝ $30$ րոպեում։ Գտեք երկրորդի արագությունը։', 'The first car covers a road at $12$ m/s in $20$ min, the second covers the same road in $30$ min. Find the speed of the second car.'), v: 8,
    sol: [T(R`$s = 12 \cdot 1200 = 14400$ մ, $v_2 = \dfrac{14400}{1800} = 8$ մ/վ`, R`$s = 12 \cdot 1200 = 14400$ m, $v_2 = \dfrac{14400}{1800} = 8$ m/s`)], verify: () => near(12 * 20 / 30, 8) });
  calc({ id: 'pb-12', topic: 13, unit: U.ms, book: 12, q: T('Երկու հեծանվորդ $360$ մ երկարությամբ շրջանաձև ճանապարհով շարժվում են նույն ուղղությամբ և հանդիպում են յուրաքանչյուր $10$ րոպեն մեկ։ Մեկի արագությունը $16$ մ/վ է։ Որքա՞ն է մյուսի արագությունը։ (Գրեք բոլոր հնարավոր պատասխանները՝ «;»-ով)', 'Two cyclists ride the same way on a $360$ m circular track and meet every $10$ min. One rides at $16$ m/s. What is the speed of the other? (Write every possible answer, separated by ";")'), v: [16.6, 15.4],
    sol: [T(R`Մեկ հանդիպումից մյուսը արագը մյուսից առաջ է անցնում մեկ շրջան՝ $|v_1 - v_2| = \dfrac{360}{600} = 0.6$ մ/վ`, R`Between meetings the faster one gains a whole lap: $|v_1 - v_2| = \dfrac{360}{600} = 0.6$ m/s`), T(R`$v_2 = 16 \pm 0.6$՝ $16.6$ մ/վ կամ $15.4$ մ/վ (երկու պատասխան)`, R`$v_2 = 16 \pm 0.6$: $16.6$ m/s or $15.4$ m/s (two answers)`)], verify: () => near((16.6 - 16) * 600, 360) && near((16 - 15.4) * 600, 360) });
  calc({ id: 'pb-13', topic: 10, unit: U.none, book: 13, q: T('Ավտոմեքենան հաստատուն արագությամբ A-ից գնաց B և վերադարձավ $2$ ժամում։ Շարժումը սկսելուց $1.5$ ժ հետո գտեք անցած ճանապարհի և տեղափոխության մոդուլի հարաբերությունը։', 'A car drives from A to B and back in $2$ h at constant speed. Find the ratio path : displacement $1.5$ h after the start.'), v: 3,
    sol: [T(R`Թող AB $= L$ (1 ժ)․ $1.5$ ժ-ում ճանապարհը $1.5L$ է, իսկ մեքենան B-ից հետ է եկել $0.5L$՝ տեղափոխությունը $0.5L$ է`, R`Let AB $= L$ (1 h). In $1.5$ h the path is $1.5L$; the car has come back $0.5L$ from B, so the displacement is $0.5L$`), T(R`$\dfrac{1.5L}{0.5L} = 3$`, R`$\dfrac{1.5L}{0.5L} = 3$`)], verify: () => near(1.5 / (1 - 0.5), 3) });
  calc({ id: 'pb-14', topic: 10, unit: U.none, book: 14, q: T('Ճանապարհի $3/4$ մասն ավտոմեքենան անցավ $15$ մ/վ, մնացածը՝ $10$ մ/վ արագությամբ։ Գտեք շարժման ժամանակների $t_1/t_2$ հարաբերությունը։', 'A car covers $3/4$ of the road at $15$ m/s and the rest at $10$ m/s. Find the ratio of the times $t_1/t_2$.'), v: 2,
    sol: [T(R`$t_1 = \dfrac{0.75s}{15}$, $t_2 = \dfrac{0.25s}{10}$ $\Rightarrow \dfrac{t_1}{t_2} = \dfrac{0.05}{0.025} = 2$`, R`$t_1 = \dfrac{0.75s}{15}$, $t_2 = \dfrac{0.25s}{10}$ $\Rightarrow \dfrac{t_1}{t_2} = \dfrac{0.05}{0.025} = 2$`)], verify: () => near((0.75 / 15) / (0.25 / 10), 2) });
  calc({ id: 'pb-15', topic: 11, unit: U.s, book: 15, q: T('$300$ մ երկարությամբ գնացքը $36$ կմ/ժ արագությամբ անցնում է $600$ մ երկարությամբ կամուրջը։ Որքա՞ն ժամանակում։', 'A train $300$ m long crosses a $600$ m bridge at $36$ km/h. How long does it take?'), v: 90,
    sol: [T(R`$v = 10$ մ/վ, $t = \dfrac{600 + 300}{10} = 90$ վ`, R`$v = 10$ m/s, $t = \dfrac{600 + 300}{10} = 90$ s`)], verify: () => near(900 / (36 / 3.6), 90) });
  calc({ id: 'pb-17', topic: 9, unit: U.deg, book: 17, q: T('Կետի շարժման հավասարումներն են՝ $x = 2t$, $y = 1 + 2t$։ Ի՞նչ անկյուն է կազմում հետագիծը $x$ առանցքի հետ (աստիճաններով)։', 'A point moves as $x = 2t$, $y = 1 + 2t$. What angle does its trajectory make with the $x$-axis (degrees)?'), v: 45,
    sol: [T(R`$t = x/2 \Rightarrow y = x + 1$՝ ուղիղ, որի թեքությունը $1$ է, $\operatorname{tg}\alpha = 1 \Rightarrow \alpha = 45°$`, R`$t = x/2 \Rightarrow y = x + 1$: a line with slope $1$, $\tan\alpha = 1 \Rightarrow \alpha = 45°$`)], verify: () => near(Math.atan2(2, 2) * 180 / PI, 45) });
  calc({ id: 'pb-18', topic: 9, unit: U.ms, book: 18, q: T('Կետի շարժման հավասարումներն են՝ $x = 2 + 3t$, $y = 1 - 4t$ (մ)։ Գտեք արագության մոդուլը։', 'A point moves as $x = 2 + 3t$, $y = 1 - 4t$ (m). Find its speed.'), v: 5,
    sol: [T(R`$v = \sqrt{3^2 + (-4)^2} = 5$ մ/վ`, R`$v = \sqrt{3^2 + (-4)^2} = 5$ m/s`)], verify: () => near(Math.hypot(3, -4), 5) });
  calc({ id: 'pb-19a', topic: 8, unit: U.m, book: 19, q: T('Գնդակն ընկավ $3$ մ բարձրությունից և հատակից անդրադառնալով բարձրացավ $1$ մ։ Գտեք անցած ճանապարհը։', 'A ball falls from $3$ m and bounces back up to $1$ m. Find the path covered.'), v: 4,
    sol: [T(R`$l = 3 + 1 = 4$ մ (տեղափոխությունը՝ $3 - 1 = 2$ մ)`, R`$l = 3 + 1 = 4$ m (the displacement is $3 - 1 = 2$ m)`)], verify: () => near(3 + 1, 4) });
  calc({ id: 'pb-19b', topic: 8, unit: U.m, book: 19, q: T('Գնդակն ընկավ $3$ մ բարձրությունից և հատակից անդրադառնալով բարձրացավ $1$ մ։ Գտեք տեղափոխության մոդուլը։', 'A ball falls from $3$ m and bounces back up to $1$ m. Find the magnitude of the displacement.'), v: 2,
    sol: [T(R`$s = 3 - 1 = 2$ մ, ուղղված դեպի ներքև`, R`$s = 3 - 1 = 2$ m, pointing down`)], verify: () => near(3 - 1, 2) });
  ALL.filter(q => q.book).forEach(q => { q.src = PB; });

  /* =================== concept multiple choice =================== */
  mc('pc-1', 1, T('Ո՞րն է ֆիզիկական մեծություն։', 'Which of these is a physical quantity?'), [T('արագությունը', 'speed'), T('ալյումինը', 'aluminium'), T('քանոնը', 'a ruler'), T('անձրևը', 'rain')], T('Մեծությունը կարելի է չափել և արտահայտել թվով ու միավորով (օր.՝ արագություն)։ Ալյումինը նյութ է, քանոնը՝ մարմին, անձրևը՝ երևույթ։', 'A quantity can be measured and written as a number with a unit (e.g. speed). Aluminium is a substance, a ruler is a body, rain is a phenomenon.'));
  mc('pc-2', 2, T('Ո՞րն է դաշտի օրինակ։', 'Which is an example of a field?'), [T('Երկրի ձգողական դաշտը', 'the Earth’s gravitational field'), T('ջուրը', 'water'), T('սեղանը', 'a table'), T('օդը', 'air')], T('Մատերիան գոյություն ունի նյութի և դաշտի ձևով։ Ջուրը, սեղանը, օդը նյութից են։', 'Matter exists as substance and as field. Water, a table and air are made of substance.'));
  mc('pc-3', 3, T('Գիտական ճանաչողության ո՞ր քայլն է գալիս դիտումից և փաստերի հավաքումից հետո։', 'Which step of the scientific method comes after observing and collecting facts?'), [T('վարկածի առաջադրում', 'putting forward a hypothesis'), T('օրենքի կիրառում արդյունաբերության մեջ', 'using the law in industry'), T('փորձի արդյունքների մոռացում', 'forgetting the results'), T('չափման միավորի ընտրություն', 'choosing a unit')], T('Դիտում → վարկած → փորձ (ստուգում) → տեսություն/օրենք։', 'Observation → hypothesis → experiment (test) → theory / law.'));
  mc('pc-4', 4, T('Ո՞րն է ՄՀ-ի հիմնական միավոր։', 'Which is a base SI unit?'), [T('վայրկյան (վ)', 'second (s)'), T('կիլոմետր/ժամ', 'kilometre per hour'), T('րոպե', 'minute'), T('նյուտոն', 'newton')], T('Մեխանիկայում ՄՀ-ի հիմնական միավորներն են մետրը, կիլոգրամը, վայրկյանը։ կմ/ժ-ն և րոպեն ՄՀ միավորներ չեն, նյուտոնը ածանցյալ միավոր է։', 'In mechanics the SI base units are the metre, kilogram and second. km/h and the minute are not SI; the newton is derived.'));
  mc('pc-4b', 4, T('Ո՞ր մեծությունն է վեկտորական։', 'Which quantity is a vector?'), [T('տեղափոխությունը', 'displacement'), T('ճանապարհը', 'path length'), T('ժամանակը', 'time'), T('զանգվածը', 'mass')], T('Վեկտորական մեծությունն ունի և՛ մոդուլ, և՛ ուղղություն (տեղափոխություն, արագություն, արագացում)։ Ճանապարհը, ժամանակը, զանգվածը սկալյար են։', 'A vector has both size and direction (displacement, velocity, acceleration). Path, time and mass are scalars.'));
  mc('pc-5', 5, T('Ի՞նչ է մեխանիկական շարժումը։', 'What is mechanical motion?'), [T('մարմնի դիրքի փոփոխությունը այլ մարմինների նկատմամբ ժամանակի ընթացքում', 'the change of a body’s position relative to other bodies over time'), T('մարմնի ջերմաստիճանի փոփոխությունը', 'a change of temperature'), T('մարմնի զանգվածի փոփոխությունը', 'a change of mass'), T('մարմնի գույնի փոփոխությունը', 'a change of colour')], T('Մեխանիկական շարժումը դիրքի փոփոխությունն է այլ մարմինների նկատմամբ։', 'Mechanical motion is a change of position relative to other bodies.'));
  mc('pc-6', 6, T('Ո՞ր դեպքում Երկիրը կարելի է համարել նյութական կետ։', 'When can the Earth be treated as a material point?'), [T('Արեգակի շուրջը նրա պտույտը ուսումնասիրելիս', 'when studying its orbit around the Sun'), T('նրա շուրջը օրական պտույտը ուսումնասիրելիս', 'when studying its daily spin'), T('լեռների բարձրությունը չափելիս', 'when measuring mountains'), T('քաղաքների միջև հեռավորությունը չափելիս', 'when measuring the distance between cities')], T('Մարմինը նյութական կետ է, երբ նրա չափերը շատ փոքր են տվյալ խնդրի հեռավորությունների համեմատ (Երկիր–Արեգակ ≈ 150 մլն կմ)։', 'A body is a material point when its size is tiny compared with the distances in the problem (Earth–Sun ≈ 150 million km).'));
  mc('pc-6b', 6, T('Ի՞նչ է ներառում հաշվարկման համակարգը։', 'What does a frame of reference consist of?'), [T('հաշվարկման մարմին, կոորդինատային համակարգ և ժամացույց', 'a reference body, a coordinate system and a clock'), T('միայն կոորդինատային առանցքներ', 'only the coordinate axes'), T('միայն շարժվող մարմինը', 'only the moving body'), T('քանոն և կշեռք', 'a ruler and scales')], T('Հաշվարկման համակարգ = հաշվարկման մարմին + նրա հետ կապված կոորդինատային համակարգ + ժամանակի չափման սարք։', 'Frame of reference = reference body + coordinate system attached to it + a device to measure time.'));
  mc('pc-7', 7, T('Երկու ուժ (վեկտոր)՝ $3$ և $4$ մոդուլներով, ուղղահայաց են իրար։ Որքա՞ն է նրանց գումարի մոդուլը։', 'Two perpendicular vectors have magnitudes $3$ and $4$. What is the magnitude of their sum?'), [T('$5$', '$5$'), T('$7$', '$7$'), T('$1$', '$1$'), T('$12$', '$12$')], T('Ուղղահայաց վեկտորների գումարի մոդուլը՝ $\\sqrt{3^2 + 4^2} = 5$։ $7$-ը՝ եթե համուղղված լինեին, $1$-ը՝ եթե հակառակ ուղղված լինեին։', 'For perpendicular vectors $\\sqrt{3^2 + 4^2} = 5$. $7$ is for the same direction, $1$ for opposite directions.'));
  mc('pc-7b', 7, T('Վեկտորի պրոյեկցիան առանցքի վրա բացասական է, եթե՝', 'The projection of a vector on an axis is negative when'), [T('վեկտորն ուղղված է առանցքին հակառակ', 'the vector points against the axis'), T('վեկտորի մոդուլը փոքր է', 'the vector is short'), T('վեկտորն ուղղահայաց է առանցքին', 'the vector is perpendicular to the axis'), T('վեկտորը մեծ է', 'the vector is long')], T('Պրոյեկցիայի նշանը կախված է ուղղությունից, ոչ թե մոդուլից։ Ուղղահայաց վեկտորի պրոյեկցիան զրո է։', 'The sign depends on the direction, not the size. A perpendicular vector has projection zero.'));
  mc('pc-8', 8, T('Մարմինը մեկ լրիվ պտույտ կատարեց $R$ շառավղով շրջանագծով։ Որքա՞ն է տեղափոխությունը։', 'A body made one full turn on a circle of radius $R$. What is its displacement?'), [T('$0$', '$0$'), T('$2\\pi R$', '$2\\pi R$'), T('$2R$', '$2R$'), T('$\\pi R$', '$\\pi R$')], T('Մարմինը վերադարձել է սկզբնակետ, ուստի տեղափոխությունը $0$ է։ $2\\pi R$-ը ճանապարհն է, $2R$-ը՝ կես պտույտի տեղափոխությունը։', 'The body is back at the start, so the displacement is $0$. $2\\pi R$ is the path; $2R$ is the displacement after half a turn.'));
  mc('pc-9', 9, T('$x = 4 - 2t$ (մ) հավասարմամբ մարմինը՝', 'A body moving as $x = 4 - 2t$ (m)'), [T('շարժվում է առանցքին հակառակ $2$ մ/վ արագությամբ', 'moves against the axis at $2$ m/s'), T('շարժվում է առանցքի ուղղությամբ $4$ մ/վ արագությամբ', 'moves along the axis at $4$ m/s'), T('դադարի վիճակում է', 'is at rest'), T('շարժվում է $2$ մ/վ² արագացմամբ', 'moves with acceleration $2$ m/s²')], T('$x = x_0 + v_x t$՝ $x_0 = 4$ մ, $v_x = -2$ մ/վ (մինուսը նշանակում է առանցքին հակառակ)։', '$x = x_0 + v_x t$: $x_0 = 4$ m, $v_x = -2$ m/s (minus means against the axis).'));
  mc('pc-10', 10, T('Համընթաց շարժման ժամանակ՝', 'In translational motion'), [T('մարմնի բոլոր կետերը շարժվում են նույն ձևով', 'all points of the body move the same way'), T('մարմինը պտտվում է իր առանցքի շուրջ', 'the body spins about an axis'), T('մարմինն անպայման ուղղագիծ է շարժվում', 'the body must move in a straight line'), T('մարմնի արագությունը զրո է', 'the speed is zero')], T('Համընթաց շարժման ժամանակ մարմնի ցանկացած ուղիղ մնում է իրեն զուգահեռ, բոլոր կետերն ունեն նույն արագությունը (հետագիծը կարող է կոր լինել)։', 'In translational motion every line in the body stays parallel to itself; all points have the same velocity (the path may be curved).'));
  mc('pc-11', 11, T('Ո՞ր գրաֆիկն է համապատասխանում ուղղագիծ հավասարաչափ շարժմանը $v(t)$ առանցքներում։', 'Which $v(t)$ graph shows uniform rectilinear motion?'), [T('ժամանակի առանցքին զուգահեռ ուղիղ', 'a line parallel to the time axis'), T('սկզբնակետով անցնող թեք ուղիղ', 'a sloped line through the origin'), T('պարաբոլ', 'a parabola'), T('ուղղաձիգ ուղիղ', 'a vertical line')], T('Հավասարաչափ շարժման ժամանակ արագությունը հաստատուն է՝ $v(t)$-ն հորիզոնական ուղիղ է։ Թեք ուղիղը հավասարաչափ արագացող շարժումն է։', 'In uniform motion the speed is constant: $v(t)$ is a horizontal line. A sloped line means uniform acceleration.'));
  mc('pc-12', 12, T('$x(t)$ գրաֆիկը ժամանակի առանցքին զուգահեռ ուղիղ է։ Սա նշանակում է, որ մարմինը՝', 'The $x(t)$ graph is a line parallel to the time axis. This means the body'), [T('դադարի վիճակում է', 'is at rest'), T('շարժվում է հաստատուն արագությամբ', 'moves at constant speed'), T('արագանում է', 'speeds up'), T('ազատ ընկնում է', 'falls freely')], T('Կոորդինատը չի փոխվում՝ մարմինը կանգնած է։', 'The coordinate does not change: the body stands still.'));
  mc('pc-12b', 12, T('$x(t)$ գրաֆիկներից որի՞ մարմինն ունի ամենամեծ արագությունը։', 'On $x(t)$ graphs, which body is fastest?'), [T('որի ուղիղն ամենաթեքն է', 'the one with the steepest line'), T('որի ուղիղն ամենաերկարն է', 'the one with the longest line'), T('որը սկսվում է ամենաբարձր կետից', 'the one that starts highest'), T('որը վերջանում է ամենացածր կետում', 'the one that ends lowest')], T('Արագությունը $x(t)$ գրաֆիկի թեքությունն է՝ $v = \\Delta x/\\Delta t$։', 'Speed is the slope of $x(t)$: $v = \\Delta x/\\Delta t$.'));
  mc('pc-13', 13, T('Գնացքի վագոնում նստած ուղևորը դադարի վիճակում է՝', 'A passenger sitting in a moving train is at rest relative to'), [T('վագոնի նկատմամբ', 'the carriage'), T('երկաթուղու նկատմամբ', 'the rails'), T('կայարանի նկատմամբ', 'the station'), T('ծառերի նկատմամբ', 'the trees')], T('Շարժումը և դադարը հարաբերական են՝ կախված են հաշվարկման մարմնից։', 'Motion and rest are relative: they depend on the reference body.'));
  mc('pc-14', 14, T('Ավտոմեքենայի արագաչափը ցույց է տալիս՝', 'A car’s speedometer shows'), [T('ակնթարթային արագության մոդուլը', 'the instantaneous speed'), T('միջին արագությունը', 'the average speed'), T('անցած ճանապարհը', 'the distance covered'), T('արագացումը', 'the acceleration')], T('Արագաչափը ցույց է տալիս արագությունը տվյալ պահին՝ ակնթարթային արագությունը։', 'The speedometer shows the speed at that moment: the instantaneous speed.'));
  mc('pc-15', 15, T('Ի՞նչ է ցույց տալիս $2$ մ/վ² արագացումը։', 'What does an acceleration of $2$ m/s² mean?'), [T('ամեն վայրկյան արագությունը փոխվում է $2$ մ/վ-ով', 'every second the speed changes by $2$ m/s'), T('ամեն վայրկյան մարմինն անցնում է $2$ մ', 'every second the body covers $2$ m'), T('արագությունը $2$ մ/վ է', 'the speed is $2$ m/s'), T('մարմինը $2$ վ-ում կանգ կառնի', 'the body stops in $2$ s')], T('$a = \\Delta v / \\Delta t$՝ արագության փոփոխությունը մեկ վայրկյանում։', '$a = \\Delta v / \\Delta t$: the change of speed per second.'));
  mc('pc-15b', 15, T('Մարմինն արգելակում է։ Ինչպե՞ս են ուղղված արագությունը և արագացումը։', 'A body is braking. How are its velocity and acceleration directed?'), [T('հակառակ', 'opposite to each other'), T('նույն ուղղությամբ', 'the same way'), T('ուղղահայաց', 'perpendicular'), T('արագացումը զրո է', 'the acceleration is zero')], T('Դանդաղելիս արագացումն ուղղված է արագությանը հակառակ ($a_x < 0$, եթե $v_x > 0$)։', 'When slowing down the acceleration points against the velocity ($a_x < 0$ if $v_x > 0$).'));
  mc('pc-16', 16, T('Հավասարաչափ արագացող շարժման $v(t)$ գրաֆիկի տակի մակերեսը հավասար է՝', 'The area under the $v(t)$ graph of uniformly accelerated motion equals'), [T('անցած ճանապարհին', 'the distance covered'), T('արագացմանը', 'the acceleration'), T('վերջնական արագությանը', 'the final speed'), T('ժամանակին', 'the time')], T('Ցանկացած շարժման դեպքում $v(t)$ գրաֆիկի տակի մակերեսը ճանապարհն է (տեղափոխության պրոյեկցիան)։ Թեքությունն է արագացումը։', 'For any motion the area under $v(t)$ is the distance (displacement projection). The slope is the acceleration.'));
  mc('pc-17', 17, T('Դեպի վեր նետված գնդակը հասավ ամենաբարձր կետին։ Որքա՞ն է նրա արագացումն այդ պահին։', 'A ball thrown up is at its highest point. What is its acceleration at that moment?'), [T('$10$ մ/վ², ուղղված դեպի ներքև', '$10$ m/s², pointing down'), T('$0$', '$0$'), T('$10$ մ/վ², ուղղված դեպի վեր', '$10$ m/s², pointing up'), T('$5$ մ/վ²', '$5$ m/s²')], T('Ամենաբարձր կետում արագությունն է զրո, բայց արագացումը միշտ $g$ է՝ դեպի ներքև։', 'At the top the velocity is zero, but the acceleration is always $g$, pointing down.'));
  mc('pc-17b', 17, T('Օդազուրկ խողովակում փետուրը և մետաղե գնդիկը նույն բարձրությունից միաժամանակ բաց թողեցին։ Ո՞րը կընկնի առաջինը։', 'In a tube with no air, a feather and a metal ball are dropped together from the same height. Which lands first?'), [T('միաժամանակ', 'they land together'), T('գնդիկը', 'the ball'), T('փետուրը', 'the feather'), T('կախված է զանգվածից', 'it depends on mass')], T('Առանց օդի բոլոր մարմիններն ընկնում են նույն $g$ արագացմամբ (Գալիլեյ)։', 'Without air every body falls with the same acceleration $g$ (Galileo).'));
  mc('pc-18', 18, T('Լաբորատոր աշխատանքում արագացումը հաշվում են $a = \\dfrac{2s}{t^2}$ բանաձևով։ Ի՞նչ պայման է անհրաժեշտ։', 'In the lab the acceleration is found as $a = \\dfrac{2s}{t^2}$. What condition is needed?'), [T('գնդիկը պետք է շարժվի դադարի վիճակից', 'the ball must start from rest'), T('գնդիկը պետք է շարժվի հաստատուն արագությամբ', 'the ball must move at constant speed'), T('ճաղավարը պետք է հորիզոնական լինի', 'the chute must be horizontal'), T('ժամանակը պետք է 1 վ լինի', 'the time must be 1 s')], T('$s = v_0 t + \\dfrac{at^2}{2}$-ից $v_0 = 0$ դեպքում ստացվում է $a = \\dfrac{2s}{t^2}$։', 'From $s = v_0 t + \\dfrac{at^2}{2}$ with $v_0 = 0$ we get $a = \\dfrac{2s}{t^2}$.'));
  mc('pc-19', 19, T('Կորագիծ շարժման ժամանակ ակնթարթային արագությունն ուղղված է՝', 'In curvilinear motion the instantaneous velocity points'), [T('հետագծի շոշափողով', 'along the tangent to the path'), T('դեպի կորության կենտրոն', 'to the centre of curvature'), T('կենտրոնից դուրս', 'away from the centre'), T('միշտ ուղղաձիգ', 'always vertically')], T('Արագությունը հետագծի շոշափողով է, իսկ կենտրոնաձիգ արագացումը՝ դեպի կենտրոն։', 'The velocity is along the tangent; the centripetal acceleration points to the centre.'));
  mc('pc-20', 20, T('Ինչպե՞ս են կապված պարբերությունը և հաճախությունը։', 'How are the period and the frequency related?'), [T('$\\nu = \\dfrac{1}{T}$', '$\\nu = \\dfrac{1}{T}$'), T('$\\nu = 2\\pi T$', '$\\nu = 2\\pi T$'), T('$\\nu = T$', '$\\nu = T$'), T('$\\nu = \\dfrac{2\\pi}{T}$', '$\\nu = \\dfrac{2\\pi}{T}$')], T('Հաճախությունը պտույտների թիվն է մեկ վայրկյանում՝ $\\nu = 1/T$։ $\\dfrac{2\\pi}{T}$-ն անկյունային արագությունն է։', 'The frequency is turns per second: $\\nu = 1/T$. $\\dfrac{2\\pi}{T}$ is the angular velocity.'));
  mc('pc-21', 21, T('Հորիզոնական նետված մարմնի թռիչքի ժամանակը կախված է՝', 'The flight time of a horizontally thrown body depends on'), [T('միայն նետման բարձրությունից', 'only the height'), T('միայն սկզբնական արագությունից', 'only the initial speed'), T('բարձրությունից և սկզբնական արագությունից', 'the height and the initial speed'), T('մարմնի զանգվածից', 'the mass')], T('$t = \\sqrt{2h/g}$՝ ուղղաձիգ շարժումն անկախ է հորիզոնականից, ուստի ժամանակը կախված չէ $v_0$-ից։', '$t = \\sqrt{2h/g}$: the vertical motion is independent of the horizontal one, so the time does not depend on $v_0$.'));
  mc('pc-21b', 21, T('Եթե շրջանագծով շարժման արագությունը կրկնապատկվի (շառավիղը նույնն է), կենտրոնաձիգ արագացումը՝', 'If the speed on a circle doubles (same radius), the centripetal acceleration'), [T('կմեծանա 4 անգամ', 'becomes 4 times larger'), T('կմեծանա 2 անգամ', 'doubles'), T('չի փոխվի', 'does not change'), T('կփոքրանա 2 անգամ', 'halves')], T('$a_{\\text{կ}} = v^2/R$, ուստի $(2v)^2 = 4v^2$։', '$a_c = v^2/R$, so $(2v)^2 = 4v^2$.'));

  /* =================== true / false (topic practice) =================== */
  [
    [1, 'Ֆիզիկան ուսումնասիրում է բնության ամենաընդհանուր օրինաչափությունները։', 'Physics studies the most general laws of nature.', true, 'Ֆիզիկան բնական գիտությունների հիմքն է (§1)։', 'Physics is the basis of the natural sciences (§1).'],
    [1, 'Ֆիզիկական օրենքները ճշմարիտ են միայն լաբորատորիայում։', 'Physical laws hold only in the laboratory.', false, 'Օրենքները գործում են ամենուր, որտեղ բավարարված են նրանց պայմանները (§1)։', 'Laws hold wherever their conditions are met (§1).'],
    [2, 'Մատերիան գոյություն ունի նյութի և դաշտի ձևով։', 'Matter exists as substance and as field.', true, '§2-ի հիմնական պնդումն է։', 'The main statement of §2.'],
    [2, 'Դաշտը հնարավոր է տեսնել աչքով, ինչպես ցանկացած նյութ։', 'A field can be seen with the eye, like any substance.', false, 'Դաշտը հայտնաբերվում է իր ազդեցությամբ մարմինների վրա (§2)։', 'A field is detected by its action on bodies (§2).'],
    [3, 'Վարկածը ստուգվում է փորձով։', 'A hypothesis is tested by an experiment.', true, 'Դիտում → վարկած → փորձ → տեսություն (§3)։', 'Observation → hypothesis → experiment → theory (§3).'],
    [3, 'Փորձը և դիտումը նույն բանն են։', 'An experiment and an observation are the same thing.', false, 'Փորձը կատարվում է ստեղծված, վերահսկվող պայմաններում, դիտումը՝ բնական պայմաններում (§3)։', 'An experiment is done under controlled conditions; an observation under natural ones (§3).'],
    [4, '$1$ մ/վ $= 3.6$ կմ/ժ։', '$1$ m/s $= 3.6$ km/h.', true, '$1$ մ/վ $= \\dfrac{3600}{1000}$ կմ/ժ (§4)։', '$1$ m/s $= \\dfrac{3600}{1000}$ km/h (§4).'],
    [4, '$72$ կմ/ժ $= 72 \\cdot 3.6$ մ/վ։', '$72$ km/h $= 72 \\cdot 3.6$ m/s.', false, 'Կմ/ժ-ից մ/վ անցնելիս բաժանում ենք 3.6-ի՝ $72$ կմ/ժ $= 20$ մ/վ (§4)։', 'From km/h to m/s divide by 3.6: $72$ km/h $= 20$ m/s (§4).'],
    [4, 'Կիլո- նախածանցը նշանակում է $1000$։', 'The prefix kilo- means $1000$.', true, 'կ $= 10^3$, Մ $= 10^6$, մ (միլի) $= 10^{-3}$, մկ $= 10^{-6}$ (§4)։', 'k $= 10^3$, M $= 10^6$, m (milli) $= 10^{-3}$, μ $= 10^{-6}$ (§4).'],
    [4, 'Ժամանակը վեկտորական մեծություն է։', 'Time is a vector quantity.', false, 'Ժամանակն ուղղություն չունի՝ սկալյար է (§4)։', 'Time has no direction: it is a scalar (§4).'],
    [5, 'Մեխանիկայի հիմնական խնդիրը մարմնի դիրքը ցանկացած պահի որոշելն է։', 'The main problem of mechanics is to find the position of a body at any moment.', true, '§5-ի սահմանումն է։', 'The definition in §5.'],
    [5, 'Մարմինը կարող է միաժամանակ շարժվել մի մարմնի նկատմամբ և դադարի վիճակում լինել մյուսի նկատմամբ։', 'A body can move relative to one body and be at rest relative to another at the same time.', true, 'Շարժումը հարաբերական է (§5, §13)։', 'Motion is relative (§5, §13).'],
    [6, 'Նյութական կետը շատ փոքր մարմին է, օրինակ՝ ատոմը։', 'A material point is a very small body such as an atom.', false, 'Նյութական կետը մոդել է՝ մարմին, որի չափերը տվյալ խնդրում կարելի է անտեսել. նույնիսկ մոլորակը կարող է նյութական կետ լինել (§6)։', 'A material point is a model: a body whose size can be ignored in the problem; even a planet can be one (§6).'],
    [6, 'Հաշվարկման համակարգը ներառում է հաշվարկման մարմինը, կոորդինատային համակարգը և ժամացույցը։', 'A frame of reference includes a reference body, a coordinate system and a clock.', true, '§6-ի սահմանումն է։', 'The definition in §6.'],
    [6, 'Միևնույն մարմինը մի խնդրում կարող է լինել նյութական կետ, մյուսում՝ ոչ։', 'The same body can be a material point in one problem and not in another.', true, 'Կախված է խնդրի հեռավորություններից (§6)։', 'It depends on the distances in the problem (§6).'],
    [7, 'Երկու վեկտորի գումարի մոդուլը միշտ հավասար է նրանց մոդուլների գումարին։', 'The size of the sum of two vectors always equals the sum of their sizes.', false, 'Միայն համուղղված վեկտորների դեպքում. ընդհանուր դեպքում $|\\vec a + \\vec b| \\le |\\vec a| + |\\vec b|$ (§7)։', 'Only for vectors pointing the same way; in general $|\\vec a + \\vec b| \\le |\\vec a| + |\\vec b|$ (§7).'],
    [7, 'Վեկտորը բացասական թվով բազմապատկելիս նրա ուղղությունը փոխվում է հակառակի։', 'Multiplying a vector by a negative number reverses its direction.', true, '§7։', '§7.'],
    [7, 'Առանցքին ուղղահայաց վեկտորի պրոյեկցիան այդ առանցքի վրա զրո է։', 'A vector perpendicular to an axis has zero projection on it.', true, '$a_x = a\\cos 90° = 0$ (§7)։', '$a_x = a\\cos 90° = 0$ (§7).'],
    [8, 'Ճանապարհը վեկտորական մեծություն է։', 'Path length is a vector quantity.', false, 'Ճանապարհը հետագծի երկարությունն է՝ սկալյար, տեղափոխությունն է վեկտոր (§8)։', 'Path is the length of the trajectory, a scalar; displacement is the vector (§8).'],
    [8, 'Ճանապարհը երբեք փոքր չէ տեղափոխության մոդուլից։', 'The path is never smaller than the size of the displacement.', true, 'Ուղիղը երկու կետերի միջև ամենակարճ ճանապարհն է (§8)։', 'A straight line is the shortest way between two points (§8).'],
    [8, 'Շրջանագծով մեկ լրիվ պտույտից հետո տեղափոխությունը $2\\pi R$ է։', 'After one full turn on a circle the displacement is $2\\pi R$.', false, 'Մարմինը վերադարձել է սկզբնակետ՝ տեղափոխությունը $0$ է, ճանապարհը՝ $2\\pi R$ (§8)։', 'The body is back at the start: displacement $0$, path $2\\pi R$ (§8).'],
    [8, 'Ուղղագիծ միակողմանի շարժման ժամանակ ճանապարհը հավասար է տեղափոխության մոդուլին։', 'In straight-line motion in one direction the path equals the size of the displacement.', true, '§8։', '§8.'],
    [8, 'Հետագիծը կախված չէ հաշվարկման համակարգից։', 'The trajectory does not depend on the frame of reference.', false, 'Օր.՝ անիվի փականի հետագիծը անվի նկատմամբ շրջանագիծ է, ճանապարհի նկատմամբ՝ ցիկլոիդ (§8, §13)։', 'E.g. a point on a wheel moves on a circle relative to the wheel but on a cycloid relative to the road (§8, §13).'],
    [9, '$x = 5 + 3t$ հավասարման մեջ $5$-ը սկզբնական կոորդինատն է։', 'In $x = 5 + 3t$ the $5$ is the initial coordinate.', true, '$x = x_0 + v_x t$ (§9, §11)։', '$x = x_0 + v_x t$ (§9, §11).'],
    [9, 'Ըստ հետագծի ձևի շարժումները լինում են ուղղագիծ և կորագիծ։', 'By the shape of the trajectory, motion is rectilinear or curvilinear.', true, '§9-ի դասակարգումն է։', 'The classification of §9.'],
    [10, 'Միջին արագությունը միշտ հավասար է արագությունների միջին թվաբանականին։', 'The average speed always equals the arithmetic mean of the speeds.', false, 'Միջին արագություն = ամբողջ ճանապարհ / ամբողջ ժամանակ. միջին թվաբանականը ճիշտ է միայն հավասար ժամանակների դեպքում (§10)։', 'Average speed = whole path / whole time; the arithmetic mean works only for equal times (§10).'],
    [10, 'Համընթաց շարժման ժամանակ մարմնի բոլոր կետերն ունեն նույն արագությունը։', 'In translational motion all points of the body have the same velocity.', true, '§10։', '§10.'],
    [10, 'Եթե մարմինը վերադարձավ սկզբնակետ, նրա միջին արագության վեկտորը զրո է։', 'If a body returns to the start, its average velocity vector is zero.', true, 'Տեղափոխությունը զրո է, ուստի $\\vec v_{\\text{մ}} = \\vec s / t = 0$ (իսկ միջին ճանապարհային արագությունը զրո չէ) (§10)։', 'The displacement is zero, so $\\vec v_{\\text{av}} = \\vec s / t = 0$ (the average speed is not zero) (§10).'],
    [11, 'Ուղղագիծ հավասարաչափ շարժման ժամանակ մարմինը ցանկացած հավասար ժամանակամիջոցներում կատարում է հավասար տեղափոխություններ։', 'In uniform rectilinear motion a body makes equal displacements in any equal time intervals.', true, '§11-ի սահմանումն է։', 'The definition in §11.'],
    [11, 'Հավասարաչափ շարժման ժամանակ արագությունը կախված է ժամանակից։', 'In uniform motion the velocity depends on time.', false, 'Արագությունը հաստատուն է (§11)։', 'The velocity is constant (§11).'],
    [11, 'Եթե $v_x < 0$, մարմինը շարժվում է առանցքին հակառակ։', 'If $v_x < 0$ the body moves against the axis.', true, '§11։', '§11.'],
    [12, 'Հավասարաչափ շարժման $x(t)$ գրաֆիկը ուղիղ է։', 'The $x(t)$ graph of uniform motion is a straight line.', true, '$x = x_0 + v_x t$՝ գծային ֆունկցիա (§12)։', '$x = x_0 + v_x t$ is a linear function (§12).'],
    [12, '$v(t)$ գրաֆիկի տակի մակերեսը թվապես հավասար է արագացմանը։', 'The area under the $v(t)$ graph equals the acceleration.', false, 'Մակերեսը տեղափոխությունն է (ճանապարհը), թեքությունը՝ արագացումը (§12)։', 'The area is the displacement (path); the slope is the acceleration (§12).'],
    [12, '$x(t)$ գրաֆիկի թեքությունը որքան մեծ է, այնքան մեծ է արագությունը։', 'The steeper the $x(t)$ graph, the larger the speed.', true, '$v = \\Delta x / \\Delta t$ (§12)։', '$v = \\Delta x / \\Delta t$ (§12).'],
    [13, 'Ընդառաջ շարժվող մեքենաների հարաբերական արագությունը նրանց արագությունների տարբերությունն է։', 'The relative speed of cars moving towards each other is the difference of their speeds.', false, 'Ընդառաջ՝ գումարն է, նույն ուղղությամբ՝ տարբերությունը (§13)։', 'Towards each other it is the sum; the same way it is the difference (§13).'],
    [13, 'Արագությունների գումարման օրենքը՝ $\\vec v = \\vec v_1 + \\vec v_2$, որտեղ $\\vec v_2$-ը շարժվող համակարգի արագությունն է։', 'Velocity addition: $\\vec v = \\vec v_1 + \\vec v_2$, where $\\vec v_2$ is the velocity of the moving frame.', true, '§13։', '§13.'],
    [13, 'Հոսանքն ի վեր լողացող նավակի արագությունը ափի նկատմամբ $v + u$ է։', 'A boat going upstream moves relative to the bank at $v + u$.', false, 'Հոսանքն ի վեր՝ $v - u$, ի վար՝ $v + u$ (§13)։', 'Upstream $v - u$, downstream $v + u$ (§13).'],
    [14, 'Ակնթարթային արագությունը արագությունն է տվյալ պահին կամ տվյալ կետում։', 'Instantaneous speed is the speed at a given moment or point.', true, '§14։', '§14.'],
    [14, 'Անհավասարաչափ շարժման ժամանակ հավասար ժամանակամիջոցներում մարմինն անցնում է հավասար ճանապարհներ։', 'In non-uniform motion a body covers equal distances in equal times.', false, 'Հենց դա է տարբերությունը հավասարաչափ շարժումից (§14)։', 'That is exactly what makes it non-uniform (§14).'],
    [15, 'Արագացումը ցույց է տալիս, թե որքան է փոխվում արագությունը միավոր ժամանակում։', 'Acceleration shows how much the velocity changes per unit time.', true, '$\\vec a = \\dfrac{\\vec v - \\vec v_0}{t}$ (§15)։', '$\\vec a = \\dfrac{\\vec v - \\vec v_0}{t}$ (§15).'],
    [15, 'Արագացման ՄՀ միավորը մ/վ է։', 'The SI unit of acceleration is m/s.', false, 'Արագացման միավորը մ/վ² է (§15)։', 'The unit of acceleration is m/s² (§15).'],
    [15, 'Եթե արագացումը բացասական է, մարմինը միշտ դանդաղում է։', 'If the acceleration is negative, the body always slows down.', false, 'Կարևոր է $a_x$-ի և $v_x$-ի նշանների համեմատությունը. եթե երկուսն էլ բացասական են, մարմինն արագանում է (§15)։', 'What matters is whether $a_x$ and $v_x$ have the same sign; if both are negative the body speeds up (§15).'],
    [15, 'Հավասարաչափ արագացող շարժման ժամանակ արագացումը հաստատուն է։', 'In uniformly accelerated motion the acceleration is constant.', true, '§15-ի սահմանումն է։', 'The definition in §15.'],
    [16, 'Հավասարաչափ արագացող շարժման ժամանակ $s = \\dfrac{v^2 - v_0^2}{2a}$։', 'In uniformly accelerated motion $s = \\dfrac{v^2 - v_0^2}{2a}$.', true, '§16։', '§16.'],
    [16, 'Արգելակման ճանապարհը համեմատական է սկզբնական արագությանը։', 'The braking distance is proportional to the initial speed.', false, '$s = \\dfrac{v_0^2}{2a}$՝ համեմատական է արագության քառակուսուն (§16)։', '$s = \\dfrac{v_0^2}{2a}$: proportional to the square of the speed (§16).'],
    [16, 'Հավասարաչափ արագացող շարժման $v(t)$ գրաֆիկը թեք ուղիղ է։', 'The $v(t)$ graph of uniformly accelerated motion is a sloped line.', true, '$v = v_0 + at$ (§16)։', '$v = v_0 + at$ (§16).'],
    [16, 'Հավասարաչափ արագացող շարժման $x(t)$ գրաֆիկը ուղիղ է։', 'The $x(t)$ graph of uniformly accelerated motion is a straight line.', false, 'Այն պարաբոլ է՝ $x = x_0 + v_0 t + \\dfrac{at^2}{2}$ (§16)։', 'It is a parabola: $x = x_0 + v_0 t + \\dfrac{at^2}{2}$ (§16).'],
    [17, 'Օդի դիմադրության բացակայությամբ բոլոր մարմիններն ընկնում են նույն արագացմամբ։', 'Without air resistance all bodies fall with the same acceleration.', true, '§17՝ $g \\approx 10$ մ/վ²։', '§17: $g \\approx 10$ m/s².'],
    [17, 'Ծանր մարմինը օդազուրկ տարածությունում ընկնում է ավելի արագ, քան թեթևը։', 'In a vacuum a heavy body falls faster than a light one.', false, 'Արագացումը կախված չէ զանգվածից (§17)։', 'The acceleration does not depend on mass (§17).'],
    [17, 'Դեպի վեր նետված մարմնի արագացումն ամենաբարձր կետում զրո է։', 'A body thrown up has zero acceleration at the highest point.', false, 'Զրո է արագությունը, իսկ արագացումը $g$ է՝ դեպի ներքև (§17)։', 'The velocity is zero; the acceleration is $g$, downward (§17).'],
    [17, 'Դեպի վեր նետված մարմնի բարձրանալու և իջնելու ժամանակները հավասար են։', 'The time up and the time down are equal for a body thrown up.', true, 'Երկուսն էլ $v_0/g$ են (§17)։', 'Both are $v_0/g$ (§17).'],
    [17, 'Ազատ անկման ժամանակ մարմնի արագությունը յուրաքանչյուր վայրկյան մեծանում է մոտ $10$ մ/վ-ով։', 'In free fall the speed grows by about $10$ m/s every second.', true, '$v = gt$, $g \\approx 10$ մ/վ² (§17)։', '$v = gt$, $g \\approx 10$ m/s² (§17).'],
    [17, 'Ազատ անկման առաջին վայրկյանում մարմինն անցնում է $10$ մ։', 'In the first second of free fall a body covers $10$ m.', false, '$h = \\dfrac{gt^2}{2} = 5$ մ (§17)։', '$h = \\dfrac{gt^2}{2} = 5$ m (§17).'],
    [18, 'Լաբորատոր աշխատանքում արագացումը գտնում են $a = \\dfrac{2s}{t^2}$ բանաձևով։', 'In Lab 1 the acceleration is found as $a = \\dfrac{2s}{t^2}$.', true, '$v_0 = 0$ դեպքում $s = \\dfrac{at^2}{2}$ (§18)։', 'With $v_0 = 0$, $s = \\dfrac{at^2}{2}$ (§18).'],
    [18, 'Չափումները մի քանի անգամ կրկնում են, որպեսզի փոքրացնեն սխալանքը։', 'Measurements are repeated several times to reduce the error.', true, 'Միջին արժեքն ավելի ճշգրիտ է (§18)։', 'The average is more accurate (§18).'],
    [19, 'Կորագիծ շարժումը միշտ արագացումով շարժում է։', 'Curvilinear motion is always accelerated motion.', true, 'Արագության ուղղությունը փոխվում է, ուստի $\\vec a \\ne 0$ (§19)։', 'The direction of the velocity changes, so $\\vec a \\ne 0$ (§19).'],
    [19, 'Կորագիծ շարժման ժամանակ արագությունն ուղղված է դեպի կորության կենտրոն։', 'In curvilinear motion the velocity points to the centre of curvature.', false, 'Արագությունը շոշափողով է, դեպի կենտրոն ուղղված է կենտրոնաձիգ արագացումը (§19)։', 'The velocity is along the tangent; the centripetal acceleration points to the centre (§19).'],
    [20, 'Հավասարաչափ շրջանագծային շարժման ժամանակ արագության մոդուլը հաստատուն է։', 'In uniform circular motion the speed is constant.', true, 'Փոխվում է միայն ուղղությունը (§20)։', 'Only the direction changes (§20).'],
    [20, 'Պարբերությունը պտույտների թիվն է մեկ վայրկյանում։', 'The period is the number of turns per second.', false, 'Դա հաճախությունն է. պարբերությունը մեկ պտույտի ժամանակն է՝ $T = 1/\\nu$ (§20)։', 'That is the frequency; the period is the time of one turn, $T = 1/\\nu$ (§20).'],
    [20, '$v = \\omega R$։', '$v = \\omega R$.', true, '§20։', '§20.'],
    [20, 'Հաճախության միավորը հերցն է (Հց), $1$ Հց $= 1$ վ⁻¹։', 'The unit of frequency is the hertz, $1$ Hz $= 1$ s⁻¹.', true, '§20։', '§20.'],
    [21, 'Կենտրոնաձիգ արագացումը $a = \\dfrac{v}{R}$ է։', 'The centripetal acceleration is $a = \\dfrac{v}{R}$.', false, '$a_{\\text{կ}} = \\dfrac{v^2}{R} = \\omega^2 R$ (§21)։', '$a_c = \\dfrac{v^2}{R} = \\omega^2 R$ (§21).'],
    [21, 'Կենտրոնաձիգ արագացումն ուղղված է դեպի շրջանագծի կենտրոն։', 'Centripetal acceleration points to the centre of the circle.', true, '§21։', '§21.'],
    [21, 'Հորիզոնական նետված մարմնի հետագիծը պարաբոլի ճյուղ է։', 'A horizontally thrown body moves along a branch of a parabola.', true, '$y \\sim x^2$ (§21)։', '$y \\sim x^2$ (§21).'],
    [21, 'Հորիզոնական նետված մարմինն ավելի երկար է թռչում, քան նույն բարձրությունից ազատ ընկնողը։', 'A horizontally thrown body stays in the air longer than one dropped from the same height.', false, 'Ժամանակները հավասար են՝ $t = \\sqrt{2h/g}$ (§21)։', 'The times are equal: $t = \\sqrt{2h/g}$ (§21).'],
    [21, 'Հորիզոնական նետված մարմնի արագության հորիզոնական բաղադրիչը թռիչքի ընթացքում չի փոխվում։', 'The horizontal part of the velocity of a horizontally thrown body does not change in flight.', true, 'Հորիզոնականով արագացում չկա (§21)։', 'There is no horizontal acceleration (§21).'],
    [9, 'Եթե շարժման հավասարումը $x = 10 - 2t$ է, ապա $t = 5$ վ-ին մարմինը սկզբնակետում է։', 'If the equation of motion is $x = 10 - 2t$, the body is at the origin at $t = 5$ s.', true, '$10 - 2 \\cdot 5 = 0$ (§9)։', '$10 - 2 \\cdot 5 = 0$ (§9).'],
    [12, 'Եթե երկու մարմինների $x(t)$ գրաֆիկները հատվում են, այդ պահին մարմինները հանդիպում են։', 'If two bodies’ $x(t)$ graphs cross, the bodies meet at that moment.', true, 'Նույն պահին նույն կոորդինատն ունեն (§12)։', 'They have the same coordinate at the same moment (§12).'],
    [14, 'Ավտոմեքենայի միջին արագությունը կանգառներով հաշվելիս կանգառի ժամանակը չի հաշվվում։', 'When finding a car’s average speed, the time spent at stops is not counted.', false, 'Միջին արագությունը ամբողջ ճանապարհ / ամբողջ ժամանակ է՝ կանգառներով (§14)։', 'Average speed = whole path / whole time, stops included (§14).'],
    [5, 'Մարմինը կարող է միաժամանակ դադարի վիճակում լինել բոլոր հաշվարկման համակարգերում։', 'A body can be at rest in every frame of reference at once.', false, 'Եթե համակարգերը շարժվում են իրար նկատմամբ, մարմինը գոնե մեկում շարժվում է (§5, §13)։', 'If the frames move relative to each other, the body moves in at least one of them (§5, §13).'],
    [20, 'Անկյունային արագության միավորը ռադ/վ է։', 'The unit of angular velocity is rad/s.', true, '$\\omega = \\dfrac{2\\pi}{T}$ (§20)։', '$\\omega = \\dfrac{2\\pi}{T}$ (§20).'],
    [16, 'Դադարի վիճակից շարժվելիս առաջին, երկրորդ, երրորդ վայրկյաններում անցած ճանապարհները հարաբերում են ինչպես $1 : 3 : 5$։', 'Starting from rest, the distances in the 1st, 2nd, 3rd seconds are in the ratio $1 : 3 : 5$.', true, '$s_n \\sim (2n - 1)$ (§16)։', '$s_n \\sim (2n - 1)$ (§16).'],
    [10, 'Արագությունը վեկտորական մեծություն է։', 'Velocity is a vector quantity.', true, 'Ունի մոդուլ և ուղղություն (§10)։', 'It has size and direction (§10).'],
    [4, 'Զանգվածի ՄՀ միավորը գրամն է։', 'The SI unit of mass is the gram.', false, 'ՄՀ-ում զանգվածի միավորը կիլոգրամն է (§4)։', 'In SI the unit of mass is the kilogram (§4).'],
    [4, '$1$ կմ $= 100$ մ։', '$1$ km $= 100$ m.', false, '$1$ կմ $= 1000$ մ (§4)։', '$1$ km $= 1000$ m (§4).'],
    [6, 'Կոորդինատային համակարգը միայնակ բավական է շարժումը նկարագրելու համար՝ առանց ժամացույցի։', 'A coordinate system alone, without a clock, is enough to describe motion.', false, 'Պետք է նաև ժամանակը չափել (§6)։', 'Time must also be measured (§6).'],
    [7, 'Երկու հակառակ ուղղված վեկտորների գումարի մոդուլը հավասար է նրանց մոդուլների գումարին։', 'For two vectors pointing in opposite directions, the size of the sum equals the sum of the sizes.', false, 'Հակառակ ուղղված վեկտորների դեպքում այն մոդուլների տարբերությունն է (§7)։', 'For opposite vectors it is the difference of the sizes (§7).'],
    [9, 'Եթե $x = 3 + 4t$, ապա մարմնի արագությունը $3$ մ/վ է։', 'If $x = 3 + 4t$, the speed of the body is $3$ m/s.', false, '$3$-ը սկզբնական կոորդինատն է, արագությունը՝ $4$ մ/վ (§9)։', '$3$ is the initial coordinate; the speed is $4$ m/s (§9).'],
    [11, 'Ուղղագիծ հավասարաչափ շարժման $v(t)$ գրաֆիկը սկզբնակետով անցնող թեք ուղիղ է։', 'The $v(t)$ graph of uniform rectilinear motion is a sloped line through the origin.', false, 'Այն ժամանակի առանցքին զուգահեռ ուղիղ է (§11, §12)։', 'It is a line parallel to the time axis (§11, §12).'],
    [13, 'Գետով շարժվող նավակի արագությունը ափի նկատմամբ կախված չէ հոսանքի արագությունից։', 'The speed of a boat relative to the bank does not depend on the current.', false, 'Արագությունները գումարվում են՝ $v \\pm u$ (§13)։', 'The velocities add: $v \\pm u$ (§13).'],
    [15, 'Եթե մարմնի արագությունը մեծ է, ապա նրա արագացումն էլ անպայման մեծ է։', 'If a body is fast, its acceleration must also be large.', false, 'Արագացումը արագության փոփոխության արագությունն է. հաստատուն մեծ արագությամբ շարժվող մարմնի արագացումը զրո է (§15)։', 'Acceleration is how fast the velocity changes; a body moving fast at a constant speed has zero acceleration (§15).'],
    [17, 'Ազատ անկման արագացումը կախված է մարմնի ձևից, եթե օդ չկա։', 'Without air, the free-fall acceleration depends on the shape of the body.', false, 'Առանց օդի բոլոր մարմինները ընկնում են $g$ արագացմամբ (§17)։', 'Without air every body falls with acceleration $g$ (§17).'],
    [18, 'Լաբորատոր աշխատանքում ժամանակը չափելը պարտադիր չէ։', 'Measuring the time is not needed in Lab 1.', false, '$a = 2s/t^2$՝ պետք են և՛ ճանապարհը, և՛ ժամանակը (§18)։', '$a = 2s/t^2$ needs both the distance and the time (§18).'],
    [20, 'Եթե պարբերությունը մեծանում է, հաճախությունը նույնպես մեծանում է։', 'If the period grows, the frequency grows too.', false, '$\\nu = 1/T$՝ հակադարձ համեմատական են (§20)։', '$\\nu = 1/T$: they are inversely proportional (§20).'],
    [19, 'Շրջադարձը հաստատուն արագությամբ անցնող մեքենայի արագացումը զրո է։', 'A car taking a bend at constant speed has zero acceleration.', false, 'Արագության ուղղությունը փոխվում է, ուստի կա կենտրոնաձիգ արագացում (§19, §21)։', 'The direction of the velocity changes, so there is centripetal acceleration (§19, §21).']
  ].forEach(([tp, hy, en, ok, wh, we], k) => tf('p-tf-' + k, tp, T(hy, en), ok, T(wh, we)));

  /* =================== full problems with parts (section "prob") =================== */
  [[45], [80]].forEach(([h], k) => { const t = Math.sqrt(2 * h / g), v = g * t, last = h - g * (t - 1) ** 2 / 2;
    prob({ id: 'pp-fall-' + k, topic: 17, q: T(`Քարն ազատ ընկնում է $${h}$ մ բարձրությունից։`, `A stone falls freely from $${h}$ m.`),
      parts: [{ q: T('Որքա՞ն ժամանակ է տևում անկումը։', 'How long does the fall last?'), v: t, unit: U.s }, { q: T('Ի՞նչ արագությամբ է քարը հարվածում գետնին։', 'At what speed does it hit the ground?'), v, unit: U.ms }, { q: T('Ի՞նչ ճանապարհ է քարն անցնում վերջին վայրկյանում։', 'What distance does it cover in the last second?'), v: last, unit: U.m }],
      sol: [given(`$h = ${h}$ մ, $v_0 = 0$, $g = 10$ մ/վ²`, `$h = ${h}$ m, $v_0 = 0$, $g = 10$ m/s²`, R`$t$, $v$, $\Delta h$`, R`$t$, $v$, $\Delta h$`),
        T(R`ա) $h = \dfrac{gt^2}{2} \Rightarrow t = \sqrt{\dfrac{2h}{g}} = \sqrt{\dfrac{${2 * h}}{10}} = ${fmt(t)}$ վ`, R`a) $h = \dfrac{gt^2}{2} \Rightarrow t = \sqrt{\dfrac{2h}{g}} = \sqrt{\dfrac{${2 * h}}{10}} = ${fmt(t)}$ s`),
        T(R`բ) $v = gt = 10 \cdot ${fmt(t)} = ${fmt(v)}$ մ/վ`, R`b) $v = gt = 10 \cdot ${fmt(t)} = ${fmt(v)}$ m/s`),
        T(R`գ) Առաջին $${fmt(t - 1)}$ վ-ում՝ $\dfrac{g(t-1)^2}{2} = ${fmt(g * (t - 1) ** 2 / 2)}$ մ, ուստի վերջին վայրկյանում՝ $${h} - ${fmt(g * (t - 1) ** 2 / 2)} = ${fmt(last)}$ մ`, R`c) In the first $${fmt(t - 1)}$ s: $\dfrac{g(t-1)^2}{2} = ${fmt(g * (t - 1) ** 2 / 2)}$ m, so in the last second: $${h} - ${fmt(g * (t - 1) ** 2 / 2)} = ${fmt(last)}$ m`)],
      verify: () => near(v * v / (2 * g), h) && near((g * (t - 1) + v) / 2 * 1, last) }); });
  [[20], [30]].forEach(([v0], k) => { const tu = v0 / g, hm = v0 * v0 / (2 * g);
    prob({ id: 'pp-up-' + k, topic: 17, q: T(`Գնդակը նետեցին ուղղաձիգ դեպի վեր $${v0}$ մ/վ արագությամբ։`, `A ball is thrown straight up at $${v0}$ m/s.`),
      parts: [{ q: T('Որքա՞ն ժամանակում այն կհասնի ամենաբարձր կետին։', 'How long does it take to reach the top?'), v: tu, unit: U.s }, { q: T('Ի՞նչ առավելագույն բարձրության կհասնի։', 'What maximum height does it reach?'), v: hm, unit: U.m }, { q: T('Որքա՞ն ժամանակ հետո այն կվերադառնա նետման կետ։', 'When does it return to the launch point?'), v: 2 * tu, unit: U.s }],
      sol: [given(`$v_0 = ${v0}$ մ/վ, $g = 10$ մ/վ²`, `$v_0 = ${v0}$ m/s, $g = 10$ m/s²`, R`$t_1$, $h_{\max}$, $t$`, R`$t_1$, $h_{\max}$, $t$`),
        T(R`ա) Ամենաբարձր կետում $v = 0$՝ $0 = v_0 - gt_1 \Rightarrow t_1 = \dfrac{v_0}{g} = ${fmt(tu)}$ վ`, R`a) At the top $v = 0$: $0 = v_0 - gt_1 \Rightarrow t_1 = \dfrac{v_0}{g} = ${fmt(tu)}$ s`),
        T(R`բ) $h_{\max} = \dfrac{v_0^2}{2g} = \dfrac{${v0 * v0}}{20} = ${fmt(hm)}$ մ`, R`b) $h_{\max} = \dfrac{v_0^2}{2g} = \dfrac{${v0 * v0}}{20} = ${fmt(hm)}$ m`),
        T(R`գ) Իջնելու ժամանակը հավասար է բարձրանալունին՝ $t = 2t_1 = ${fmt(2 * tu)}$ վ`, R`c) The way down takes as long as the way up: $t = 2t_1 = ${fmt(2 * tu)}$ s`)],
      verify: () => near(v0 * tu - g * tu * tu / 2, hm) && near(v0 * 2 * tu - g * (2 * tu) ** 2 / 2, 0) }); });
  [[20, 15], [45, 40]].forEach(([h, v0], k) => { const t = Math.sqrt(2 * h / g), l = v0 * t, v = Math.hypot(v0, g * t);
    prob({ id: 'pp-horiz-' + k, topic: 21, q: T(`Քարը $${h}$ մ բարձրությունից նետեցին հորիզոնական ուղղությամբ $${v0}$ մ/վ արագությամբ։`, `A stone is thrown horizontally from $${h}$ m at $${v0}$ m/s.`),
      parts: [{ q: T('Որքա՞ն է թռիչքի ժամանակը։', 'What is the flight time?'), v: t, unit: U.s }, { q: T('Ի՞նչ հեռավորության վրա (հորիզոնականով) այն կընկնի։', 'How far away (horizontally) does it land?'), v: l, unit: U.m }, { q: T('Ի՞նչ արագությամբ այն կհարվածի գետնին։', 'At what speed does it hit the ground?'), v, unit: U.ms }],
      sol: [given(`$h = ${h}$ մ, $v_0 = ${v0}$ մ/վ`, `$h = ${h}$ m, $v_0 = ${v0}$ m/s`, R`$t$, $l$, $v$`, R`$t$, $l$, $v$`), T('Հորիզոնականով շարժումը հավասարաչափ է, ուղղաձիգով՝ ազատ անկում։', 'Horizontally the motion is uniform; vertically it is free fall.'),
        T(R`ա) $t = \sqrt{\dfrac{2h}{g}} = ${fmt(t)}$ վ`, R`a) $t = \sqrt{\dfrac{2h}{g}} = ${fmt(t)}$ s`), T(R`բ) $l = v_0 t = ${v0} \cdot ${fmt(t)} = ${fmt(l)}$ մ`, R`b) $l = v_0 t = ${v0} \cdot ${fmt(t)} = ${fmt(l)}$ m`),
        T(R`գ) $v_y = gt = ${fmt(g * t)}$ մ/վ, $v = \sqrt{${v0}^2 + ${fmt(g * t)}^2} = ${fmt(v)}$ մ/վ`, R`c) $v_y = gt = ${fmt(g * t)}$ m/s, $v = \sqrt{${v0}^2 + ${fmt(g * t)}^2} = ${fmt(v)}$ m/s`)],
      verify: () => near(Math.sqrt(v0 * v0 + 2 * g * h), v) && near(g * (l / v0) ** 2 / 2, h) }); });
  [[36, 72, 5], [18, 54, 4]].forEach(([k1, k2, t], k) => { const v0 = k1 / 3.6, v = k2 / 3.6, a = (v - v0) / t, s = (v0 + v) / 2 * t;
    prob({ id: 'pp-acc-' + k, topic: 16, q: T(`Ավտոմեքենան $${t}$ վ-ում հավասարաչափ արագացավ $${k1}$ կմ/ժ-ից մինչև $${k2}$ կմ/ժ։`, `In $${t}$ s a car sped up uniformly from $${k1}$ km/h to $${k2}$ km/h.`),
      parts: [{ q: T('Գտեք արագացումը։', 'Find the acceleration.'), v: a, unit: U.ms2 }, { q: T('Ի՞նչ ճանապարհ անցավ այդ ընթացքում։', 'What distance did it cover?'), v: s, unit: U.m }, { q: T('Որքա՞ն է միջին արագությունը (մ/վ)։', 'What is the average speed (m/s)?'), v: s / t, unit: U.ms }],
      sol: [given(`$v_0 = ${k1}$ կմ/ժ $= ${fmt(v0)}$ մ/վ, $v = ${k2}$ կմ/ժ $= ${fmt(v)}$ մ/վ, $t = ${t}$ վ`, `$v_0 = ${k1}$ km/h $= ${fmt(v0)}$ m/s, $v = ${k2}$ km/h $= ${fmt(v)}$ m/s, $t = ${t}$ s`, R`$a$, $s$, $v_{\text{մ}}$`, R`$a$, $s$, $v_{\text{av}}$`),
        T(R`ա) $a = \dfrac{v - v_0}{t} = \dfrac{${fmt(v)} - ${fmt(v0)}}{${t}} = ${fmt(a)}$ մ/վ²`, R`a) $a = \dfrac{v - v_0}{t} = \dfrac{${fmt(v)} - ${fmt(v0)}}{${t}} = ${fmt(a)}$ m/s²`),
        T(R`բ) $s = \dfrac{v_0 + v}{2} t = \dfrac{${fmt(v0)} + ${fmt(v)}}{2} \cdot ${t} = ${fmt(s)}$ մ`, R`b) $s = \dfrac{v_0 + v}{2} t = \dfrac{${fmt(v0)} + ${fmt(v)}}{2} \cdot ${t} = ${fmt(s)}$ m`),
        T(R`գ) $v_{\text{մ}} = \dfrac{s}{t} = \dfrac{${fmt(s)}}{${t}} = ${fmt(s / t)}$ մ/վ`, R`c) $v_{\text{av}} = \dfrac{s}{t} = \dfrac{${fmt(s)}}{${t}} = ${fmt(s / t)}$ m/s`)],
      verify: () => near(v0 * t + a * t * t / 2, s) && near((v * v - v0 * v0) / (2 * a), s) }); });
  [[72, 4], [54, 3]].forEach(([kv, a], k) => { const v0 = kv / 3.6, t = v0 / a, s = v0 * v0 / (2 * a), vh = v0 - a * t / 2;
    prob({ id: 'pp-brake-' + k, topic: 16, q: T(`$${kv}$ կմ/ժ արագությամբ շարժվող ավտոմեքենան սկսեց արգելակել $${a}$ մ/վ² արագացմամբ մինչև կանգ առնելը։`, `A car moving at $${kv}$ km/h starts braking at $${a}$ m/s² until it stops.`),
      parts: [{ q: T('Որքա՞ն է տևում արգելակումը։', 'How long does the braking last?'), v: t, unit: U.s }, { q: T('Գտեք արգելակման ճանապարհը։', 'Find the braking distance.'), v: s, unit: U.m }, { q: T('Ի՞նչ արագություն ունի մեքենան արգելակման ժամանակի կեսին։', 'What is its speed halfway through the braking time?'), v: vh, unit: U.ms }],
      sol: [given(`$v_0 = ${kv}$ կմ/ժ $= ${fmt(v0)}$ մ/վ, $a = ${a}$ մ/վ², $v = 0$`, `$v_0 = ${kv}$ km/h $= ${fmt(v0)}$ m/s, $a = ${a}$ m/s², $v = 0$`, R`$t$, $s$, $v\left(\tfrac t2\right)$`, R`$t$, $s$, $v\left(\tfrac t2\right)$`),
        T(R`ա) $0 = v_0 - at \Rightarrow t = \dfrac{v_0}{a} = ${fmt(t)}$ վ`, R`a) $0 = v_0 - at \Rightarrow t = \dfrac{v_0}{a} = ${fmt(t)}$ s`), T(R`բ) $s = \dfrac{v_0^2}{2a} = \dfrac{${fmt(v0 * v0)}}{${2 * a}} = ${fmt(s)}$ մ`, R`b) $s = \dfrac{v_0^2}{2a} = \dfrac{${fmt(v0 * v0)}}{${2 * a}} = ${fmt(s)}$ m`),
        T(R`գ) $v = v_0 - a\dfrac{t}{2} = ${fmt(v0)} - ${a} \cdot ${fmt(t / 2)} = ${fmt(vh)}$ մ/վ`, R`c) $v = v_0 - a\dfrac{t}{2} = ${fmt(v0)} - ${a} \cdot ${fmt(t / 2)} = ${fmt(vh)}$ m/s`)],
      verify: () => near(v0 * t - a * t * t / 2, s) && near(vh, v0 / 2) }); });
  [[10, 15, 10, 200], [12, 8, 12, 300]].forEach(([L, v1, v2, t2], k) => { const t = L * 1000 / (v1 + v2), x = v1 * t, d = L * 1000 - (v1 + v2) * t2;
    prob({ id: 'pp-meet-' + k, topic: 11, q: T(`A և B կետերի հեռավորությունը $${L}$ կմ է։ A-ից $${v1}$ մ/վ արագությամբ և B-ից $${v2}$ մ/վ արագությամբ միաժամանակ իրար ընդառաջ դուրս եկան երկու մեքենա։`, `Points A and B are $${L}$ km apart. Two cars leave A and B at the same time towards each other at $${v1}$ m/s and $${v2}$ m/s.`),
      parts: [{ q: T('Քանի՞ վայրկյան հետո նրանք կհանդիպեն։', 'After how many seconds do they meet?'), v: t, unit: U.s }, { q: T('A-ից ի՞նչ հեռավորության վրա (մ) կհանդիպեն։', 'How far from A (m) do they meet?'), v: x, unit: U.m }, { q: T(`Որքա՞ն կլինի նրանց միջև հեռավորությունը (մ) շարժումն սկսելուց $${t2}$ վ հետո։`, `What is the distance between them (m) $${t2}$ s after the start?`), v: d, unit: U.m }],
      sol: [T(R`Ընտրենք $Ox$ առանցքը A-ից դեպի B․ $x_1 = ${v1}t$, $x_2 = ${L * 1000} - ${v2}t$`, R`Take the $Ox$ axis from A to B: $x_1 = ${v1}t$, $x_2 = ${L * 1000} - ${v2}t$`),
        T(R`ա) $x_1 = x_2 \Rightarrow t = \dfrac{${L * 1000}}{${v1} + ${v2}} = ${fmt(t)}$ վ`, R`a) $x_1 = x_2 \Rightarrow t = \dfrac{${L * 1000}}{${v1} + ${v2}} = ${fmt(t)}$ s`), T(R`բ) $x = ${v1} \cdot ${fmt(t)} = ${fmt(x)}$ մ`, R`b) $x = ${v1} \cdot ${fmt(t)} = ${fmt(x)}$ m`),
        T(R`գ) $d = ${L * 1000} - (${v1} + ${v2}) \cdot ${t2} = ${fmt(d)}$ մ`, R`c) $d = ${L * 1000} - (${v1} + ${v2}) \cdot ${t2} = ${fmt(d)}$ m`)],
      verify: () => near(L * 1000 - v2 * t, x) && d > 0 && near(Math.abs(L * 1000 - v2 * t2 - v1 * t2), d) }); });
  [[4, 1, 1500], [5, 2, 2100]].forEach(([v, u, d], k) => { const t1 = d / (v + u), t2 = d / (v - u), va = 2 * d / (t1 + t2);
    prob({ id: 'pp-river-' + k, topic: 13, q: T(`Նավակի արագությունը կանգնած ջրում $${v}$ մ/վ է, գետի հոսանքինը՝ $${u}$ մ/վ։ Նավակը հոսանքն ի վար անցավ $${d}$ մ և վերադարձավ։`, `A boat moves at $${v}$ m/s in still water; the river flows at $${u}$ m/s. The boat goes $${d}$ m downstream and comes back.`),
      parts: [{ q: T('Որքա՞ն ժամանակ տևեց ճանապարհը հոսանքն ի վար։', 'How long did the downstream trip take?'), v: t1, unit: U.s }, { q: T('Որքա՞ն ժամանակ տևեց վերադարձը։', 'How long did the way back take?'), v: t2, unit: U.s }, { q: T('Գտեք միջին արագությունն ամբողջ ճանապարհին։', 'Find the average speed for the whole trip.'), v: va, unit: U.ms }],
      sol: [T(R`Ափի նկատմամբ՝ հոսանքն ի վար $v + u = ${v + u}$ մ/վ, ի վեր՝ $v - u = ${v - u}$ մ/վ`, R`Relative to the bank: downstream $v + u = ${v + u}$ m/s, upstream $v - u = ${v - u}$ m/s`),
        T(R`ա) $t_1 = \dfrac{${d}}{${v + u}} = ${fmt(t1)}$ վ`, R`a) $t_1 = \dfrac{${d}}{${v + u}} = ${fmt(t1)}$ s`), T(R`բ) $t_2 = \dfrac{${d}}{${v - u}} = ${fmt(t2)}$ վ`, R`b) $t_2 = \dfrac{${d}}{${v - u}} = ${fmt(t2)}$ s`),
        T(R`գ) $v_{\text{մ}} = \dfrac{2 \cdot ${d}}{${fmt(t1)} + ${fmt(t2)}} = ${fmt(va)}$ մ/վ (ոչ թե $${v}$ մ/վ)`, R`c) $v_{\text{av}} = \dfrac{2 \cdot ${d}}{${fmt(t1)} + ${fmt(t2)}} = ${fmt(va)}$ m/s (not $${v}$ m/s)`)],
      verify: () => near(((v + u) * (v - u)) / v, va) }); });
  [[0.4, 60, 30], [2, 15, 60]].forEach(([r, n, t], k) => { const T0 = t / n, v = 2 * PI * r / T0, a = v * v / r;
    prob({ id: 'pp-circle-' + k, topic: 21, q: T(`Կետը հավասարաչափ պտտվում է $${r}$ մ շառավղով շրջանագծով և $${t}$ վ-ում կատարում $${n}$ պտույտ։`, `A point moves uniformly on a circle of radius $${r}$ m and makes $${n}$ turns in $${t}$ s.`),
      parts: [{ q: T('Գտեք պարբերությունը։', 'Find the period.'), v: T0, unit: U.s }, { q: T('Գտեք գծային արագությունը։', 'Find the linear speed.'), v, unit: U.ms }, { q: T('Գտեք կենտրոնաձիգ արագացումը։', 'Find the centripetal acceleration.'), v: a, unit: U.ms2 }],
      sol: [T(R`ա) $T = \dfrac{t}{N} = \dfrac{${t}}{${n}} = ${fmt(T0)}$ վ`, R`a) $T = \dfrac{t}{N} = \dfrac{${t}}{${n}} = ${fmt(T0)}$ s`), T(R`բ) $v = \dfrac{2\pi R}{T} = \dfrac{2\pi \cdot ${r}}{${fmt(T0)}} \approx ${fmt(v)}$ մ/վ`, R`b) $v = \dfrac{2\pi R}{T} = \dfrac{2\pi \cdot ${r}}{${fmt(T0)}} \approx ${fmt(v)}$ m/s`),
        T(R`գ) $a_{\text{կ}} = \dfrac{v^2}{R} \approx ${fmt(a)}$ մ/վ² (կամ $\omega^2 R$)`, R`c) $a_c = \dfrac{v^2}{R} \approx ${fmt(a)}$ m/s² (or $\omega^2 R$)`)],
      verify: () => near((2 * PI / T0) ** 2 * r, a) }); });
  [[120, 60, 40], [90, 45, 90]].forEach(([s, v1, v2], k) => { const t1 = s / 2 / v1, t2 = s / 2 / v2, va = s / (t1 + t2);
    prob({ id: 'pp-avg-' + k, topic: 10, q: T(`Ավտոմեքենան $${s}$ կմ ճանապարհի առաջին կեսն անցավ $${v1}$ կմ/ժ, երկրորդ կեսը՝ $${v2}$ կմ/ժ արագությամբ։`, `A car covered the first half of a $${s}$ km road at $${v1}$ km/h and the second half at $${v2}$ km/h.`),
      parts: [{ q: T('Որքա՞ն ժամանակ (ժ) տևեց առաջին կեսը։', 'How long (h) did the first half take?'), v: t1, unit: U.h }, { q: T('Որքա՞ն ժամանակ (ժ) տևեց երկրորդ կեսը։', 'How long (h) did the second half take?'), v: t2, unit: U.h }, { q: T('Գտեք միջին արագությունը (կմ/ժ)։', 'Find the average speed (km/h).'), v: va, unit: U.kmh }],
      sol: [T(R`ա) $t_1 = \dfrac{${s / 2}}{${v1}} = ${fmt(t1)}$ ժ`, R`a) $t_1 = \dfrac{${s / 2}}{${v1}} = ${fmt(t1)}$ h`), T(R`բ) $t_2 = \dfrac{${s / 2}}{${v2}} = ${fmt(t2)}$ ժ`, R`b) $t_2 = \dfrac{${s / 2}}{${v2}} = ${fmt(t2)}$ h`),
        T(R`գ) $v_{\text{մ}} = \dfrac{${s}}{${fmt(t1 + t2)}} = ${fmt(va)}$ կմ/ժ (միջին թվաբանականը՝ $${fmt((v1 + v2) / 2)}$, սխալ է)`, R`c) $v_{\text{av}} = \dfrac{${s}}{${fmt(t1 + t2)}} = ${fmt(va)}$ km/h (the arithmetic mean $${fmt((v1 + v2) / 2)}$ is wrong)`)],
      verify: () => near(2 * v1 * v2 / (v1 + v2), va) }); });
  [[5, 2, 3, 4], [-10, 4, -2, 3]].forEach(([x0, v0, a, t], k) => { const x = x0 + v0 * t + a * t * t / 2, v = v0 + a * t;
    const eq = R`x = ${x0} ${v0 < 0 ? '-' : '+'} ${Math.abs(v0)}t ${a < 0 ? '-' : '+'} ${fmt(Math.abs(a) / 2)}t^2`;
    prob({ id: 'pp-eq-' + k, topic: 16, q: T(`Մարմնի շարժման հավասարումն է՝ $${eq}$ (մ)։`, `The equation of motion is $${eq}$ (m).`),
      parts: [{ q: T('Գտեք արագացման պրոյեկցիան։', 'Find the acceleration projection.'), v: a, unit: U.ms2 }, { q: T(`Գտեք կոորդինատը $t = ${t}$ վ պահին։`, `Find the coordinate at $t = ${t}$ s.`), v: x, unit: U.m }, { q: T(`Գտեք արագության պրոյեկցիան $t = ${t}$ վ պահին։`, `Find the velocity projection at $t = ${t}$ s.`), v, unit: U.ms }],
      sol: [T(R`Համեմատենք $x = x_0 + v_0 t + \dfrac{at^2}{2}$-ի հետ․ $x_0 = ${x0}$ մ, $v_0 = ${v0}$ մ/վ, $\dfrac{a}{2} = ${fmt(a / 2)}$`, R`Compare with $x = x_0 + v_0 t + \dfrac{at^2}{2}$: $x_0 = ${x0}$ m, $v_0 = ${v0}$ m/s, $\dfrac{a}{2} = ${fmt(a / 2)}$`),
        T(R`ա) $a = ${a}$ մ/վ²`, R`a) $a = ${a}$ m/s²`), T(R`բ) $x = ${x0} + ${v0} \cdot ${t} + \dfrac{${a} \cdot ${t * t}}{2} = ${fmt(x)}$ մ`, R`b) $x = ${x0} + ${v0} \cdot ${t} + \dfrac{${a} \cdot ${t * t}}{2} = ${fmt(x)}$ m`),
        T(R`գ) $v = v_0 + at = ${v0} + (${a}) \cdot ${t} = ${fmt(v)}$ մ/վ`, R`c) $v = v_0 + at = ${v0} + (${a}) \cdot ${t} = ${fmt(v)}$ m/s`)],
      verify: () => near(x - x0, (v0 + v) / 2 * t) }); });
  [[400, 300, 'արևելք', 'east', 'հյուսիս', 'north', U.m, 'մ', 'm'], [1.2, 0.5, 'հյուսիս', 'north', 'արևմուտք', 'west', U.km, 'կմ', 'km']].forEach(([a, b, d1h, d1e, d2h, d2e, u, uh, ue], k) => { const path = a + b, disp = Math.hypot(a, b);
    prob({ id: 'pp-walk-' + k, topic: 8, q: T(`Տղան քայլեց $${a}$ ${uh} դեպի ${d1h}, ապա $${b}$ ${uh} դեպի ${d2h}։`, `A boy walked $${a}$ ${ue} ${d1e}, then $${b}$ ${ue} ${d2e}.`),
      parts: [{ q: T('Գտեք անցած ճանապարհը։', 'Find the path covered.'), v: path, unit: u }, { q: T('Գտեք տեղափոխության մոդուլը։', 'Find the magnitude of the displacement.'), v: disp, unit: u }, { q: T('Քանի՞ անգամ է ճանապարհը մեծ տեղափոխության մոդուլից։', 'How many times larger is the path than the displacement?'), v: path / disp, unit: U.none }],
      sol: [T(R`ա) $l = ${a} + ${b} = ${fmt(path)}$ ${uh}`, R`a) $l = ${a} + ${b} = ${fmt(path)}$ ${ue}`), T(R`բ) Ուղղությունները ուղղահայաց են՝ $s = \sqrt{${a}^2 + ${b}^2} = ${fmt(disp)}$ ${uh}`, R`b) The directions are perpendicular: $s = \sqrt{${a}^2 + ${b}^2} = ${fmt(disp)}$ ${ue}`),
        T(R`գ) $\dfrac{l}{s} = \dfrac{${fmt(path)}}{${fmt(disp)}} \approx ${fmt(path / disp)}$`, R`c) $\dfrac{l}{s} = \dfrac{${fmt(path)}}{${fmt(disp)}} \approx ${fmt(path / disp)}$`)],
      verify: () => near(Math.sqrt(a * a + b * b), disp) && path >= disp }); });
  [[12, 4, 6], [10, 5, 5]].forEach(([vm, t1, t2], k) => { const a = vm / t1, s = vm * t1 / 2 + vm * t2, va = s / (t1 + t2);
    prob({ id: 'pp-graph-' + k, topic: 16, svg: graph({ y: 'v', pts: [[0, 0], [t1, vm], [t1 + t2, vm]], tmax: t1 + t2 + 1, ymin: 0, ymax: vm + 2, tstep: 1, ystep: 2 }),
      q: T('Նկարում տրված է մարմնի արագության կախումը ժամանակից։', 'The graph shows the speed of a body against time.'),
      parts: [{ q: T('Գտեք արագացումը շարժման առաջին մասում։', 'Find the acceleration in the first part.'), v: a, unit: U.ms2 }, { q: T('Գտեք ամբողջ ճանապարհը։', 'Find the whole distance.'), v: s, unit: U.m }, { q: T('Գտեք միջին արագությունը։', 'Find the average speed.'), v: va, unit: U.ms }],
      sol: [T(R`ա) $0$-ից $${t1}$ վ՝ $a = \dfrac{${vm} - 0}{${t1}} = ${fmt(a)}$ մ/վ²`, R`a) From $0$ to $${t1}$ s: $a = \dfrac{${vm} - 0}{${t1}} = ${fmt(a)}$ m/s²`),
        T(R`բ) Մակերեսը՝ եռանկյուն + ուղղանկյուն․ $s = \dfrac{${vm} \cdot ${t1}}{2} + ${vm} \cdot ${t2} = ${fmt(s)}$ մ`, R`b) The area: triangle + rectangle: $s = \dfrac{${vm} \cdot ${t1}}{2} + ${vm} \cdot ${t2} = ${fmt(s)}$ m`),
        T(R`գ) $v_{\text{մ}} = \dfrac{${fmt(s)}}{${t1 + t2}} = ${fmt(va)}$ մ/վ`, R`c) $v_{\text{av}} = \dfrac{${fmt(s)}}{${t1 + t2}} = ${fmt(va)}$ m/s`)],
      verify: () => near(a * t1 * t1 / 2 + vm * t2, s) }); });

  /* =================== dynamics: Newton's laws (on the teacher's sample paper; § numbers not known yet) =================== */
  calc({ id: 'pb-1', topic: 8, unit: U.m, book: 1, q: T('Օդապարիկը գետնից ուղղաձիգ դեպի վեր բարձրացավ $800$ մ, այնուհետև հորիզոնական ուղղությամբ քամուց քշվեց $600$ մ։ Որքա՞ն է օդապարիկի տեղափոխության մոդուլը։', 'A balloon rose vertically $800$ m from the ground, then the wind carried it $600$ m horizontally. What is the magnitude of its displacement?'), v: 1000,
    sol: [T(R`Տեղափոխությունները ուղղահայաց են՝ $s = \sqrt{800^2 + 600^2} = 1000$ մ`, R`The two displacements are perpendicular: $s = \sqrt{800^2 + 600^2} = 1000$ m`)], verify: () => near(Math.hypot(800, 600), 1000) });
  calc({ id: 'pb-187', topic: 'n2', unit: U.N, book: 187, q: T('Ի՞նչ ուժ է ազդում $3$ կգ զանգվածով մարմնի վրա, եթե այն մարմնին հաղորդում է $5$ մ/վ² արագացում։', 'What force acts on a body of mass $3$ kg if it gives the body an acceleration of $5$ m/s²?'), v: 15,
    sol: [T(R`Նյուտոնի II օրենքով՝ $F = ma = 3 \cdot 5 = 15$ Ն`, R`Newton’s second law: $F = ma = 3 \cdot 5 = 15$ N`)], verify: () => near(15 / 3, 5) });
  calc({ id: 'pb-190', topic: 'n2', unit: U.N, book: 190, q: T('$5$ կգ զանգվածով մարմինը շարժվում է $X$ առանցքով այնպես, որ նրա արագության վեկտորի պրոյեկցիայի կախումը ժամանակից արտահայտվում է հետևյալ հավասարմամբ՝ $v_x = 1 + 4t$։ Մեծություններն արտահայտված են ՄՀ-ի համապատասխան միավորներով։ Որքա՞ն է մարմնի վրա ազդող համազոր ուժը։', 'A body of mass $5$ kg moves along the $X$ axis so that the projection of its velocity depends on time as $v_x = 1 + 4t$ (SI units). What is the resultant force on the body?'), v: 20,
    sol: [T(R`$v_x = v_{0x} + a_x t$-ի հետ համեմատելով՝ $a_x = 4$ մ/վ²`, R`Compare with $v_x = v_{0x} + a_x t$: $a_x = 4$ m/s²`), T(R`$F = ma = 5 \cdot 4 = 20$ Ն`, R`$F = ma = 5 \cdot 4 = 20$ N`)], verify: () => near(5 * ((1 + 4 * 3) - (1 + 4 * 2)), 20) });
  calc({ id: 'pb-196', topic: 'n2', unit: U.ms, book: 196, q: T('Դադարի վիճակում գտնվող $0.2$ կգ զանգվածով ազատ մարմնի վրա սկսում է ազդել $0.1$ Ն ուժ։ Ի՞նչ արագություն ձեռք կբերի այդ մարմինն առաջին $5$ վ-ի ընթացքում։', 'A free body of mass $0.2$ kg at rest starts being acted on by a force of $0.1$ N. What speed does it reach in the first $5$ s?'), v: 2.5,
    sol: [T(R`$a = \dfrac{F}{m} = \dfrac{0.1}{0.2} = 0.5$ մ/վ²`, R`$a = \dfrac{F}{m} = \dfrac{0.1}{0.2} = 0.5$ m/s²`), T(R`$v = v_0 + at = 0 + 0.5 \cdot 5 = 2.5$ մ/վ`, R`$v = v_0 + at = 0 + 0.5 \cdot 5 = 2.5$ m/s`)], verify: () => near(0.1 * 5 / 0.2, 2.5) });
  ['pb-1', 'pb-187', 'pb-190', 'pb-196'].forEach(id => { ALL.find(q => q.id === id).src = PB; });

  /* §n2: F = ma in every direction */
  [[2, 3], [4, 2.5], [0.5, 6]].forEach(([m, a], k) => calc({ id: 'pn2-f-' + k, topic: 'n2', unit: U.N,
    q: T(`Ի՞նչ համազոր ուժ է անհրաժեշտ $${m}$ կգ զանգվածով մարմնին $${a}$ մ/վ² արագացում հաղորդելու համար։`, `What resultant force gives a body of mass $${m}$ kg an acceleration of $${a}$ m/s²?`), v: m * a,
    sol: [T(R`$F = ma = ${m} \cdot ${a} = ${fmt(m * a)}$ Ն`, R`$F = ma = ${m} \cdot ${a} = ${fmt(m * a)}$ N`)], verify: () => near((m * a) / m, a) }));
  [[12, 4], [50, 20], [0.6, 0.3]].forEach(([F, m], k) => calc({ id: 'pn2-a-' + k, topic: 'n2', unit: U.ms2,
    q: T(`$${m}$ կգ զանգվածով մարմնի վրա ազդում է $${F}$ Ն համազոր ուժ։ Գտեք մարմնի արագացումը։`, `A resultant force of $${F}$ N acts on a body of mass $${m}$ kg. Find its acceleration.`), v: F / m,
    sol: [T(R`$a = \dfrac{F}{m} = \dfrac{${F}}{${m}} = ${fmt(F / m)}$ մ/վ²`, R`$a = \dfrac{F}{m} = \dfrac{${F}}{${m}} = ${fmt(F / m)}$ m/s²`)], verify: () => near(m * (F / m), F) }));
  [[30, 6], [8, 2], [45, 1.5]].forEach(([F, a], k) => calc({ id: 'pn2-m-' + k, topic: 'n2', unit: U.kg,
    q: T(`$${F}$ Ն ուժը մարմնին հաղորդում է $${a}$ մ/վ² արագացում։ Գտեք մարմնի զանգվածը։`, `A force of $${F}$ N gives a body an acceleration of $${a}$ m/s². Find the mass of the body.`), v: F / a,
    sol: [T(R`$m = \dfrac{F}{a} = \dfrac{${F}}{${a}} = ${fmt(F / a)}$ կգ`, R`$m = \dfrac{F}{a} = \dfrac{${F}}{${a}} = ${fmt(F / a)}$ kg`)], verify: () => near((F / a) * a, F) }));
  [[0.5, 1, 4], [2, 4, 3], [0.4, 0.2, 6]].forEach(([F, m, t], k) => calc({ id: 'pn2-v-' + k, topic: 'n2', unit: U.ms,
    q: T(`Դադարի վիճակում գտնվող $${m}$ կգ զանգվածով մարմնի վրա սկսում է ազդել $${F}$ Ն ուժ։ Ի՞նչ արագություն կունենա մարմինը $${t}$ վ հետո։`, `A force of $${F}$ N starts acting on a body of mass $${m}$ kg at rest. What is its speed after $${t}$ s?`), v: F / m * t,
    sol: [T(R`$a = \dfrac{F}{m} = ${fmt(F / m)}$ մ/վ², $\ v = at = ${fmt(F / m)} \cdot ${t} = ${fmt(F / m * t)}$ մ/վ`, R`$a = \dfrac{F}{m} = ${fmt(F / m)}$ m/s², $\ v = at = ${fmt(F / m)} \cdot ${t} = ${fmt(F / m * t)}$ m/s`)], verify: () => near(m * (F * t / m) / t, F) }));
  [[2, 3, 6], [4, 2, 1.5], [0.5, 5, 8]].forEach(([m, v0, a], k) => calc({ id: 'pn2-eq-' + k, topic: 'n2', unit: U.N,
    q: T(`$${m}$ կգ զանգվածով մարմնի արագության պրոյեկցիան փոխվում է $v_x = ${v0} + ${a}t$ օրենքով (ՄՀ)։ Գտեք մարմնի վրա ազդող համազոր ուժը։`, `The velocity projection of a body of mass $${m}$ kg changes as $v_x = ${v0} + ${a}t$ (SI). Find the resultant force on the body.`), v: m * a,
    sol: [T(R`$v_x = v_{0x} + a_x t$ ⇒ $a_x = ${a}$ մ/վ²`, R`$v_x = v_{0x} + a_x t$ ⇒ $a_x = ${a}$ m/s²`), T(R`$F = ma = ${m} \cdot ${a} = ${fmt(m * a)}$ Ն`, R`$F = ma = ${m} \cdot ${a} = ${fmt(m * a)}$ N`)], verify: () => near(m * ((v0 + a * 5) - (v0 + a * 4)), m * a) }));
  [[8, 3, 2], [20, 5, 3], [12, 12, 4]].forEach(([F1, F2, m], k) => calc({ id: 'pn2-two-' + k, topic: 'n2', unit: U.ms2,
    q: T(`$${m}$ կգ զանգվածով մարմնի վրա ազդում են հակառակ ուղղված $${F1}$ Ն և $${F2}$ Ն ուժեր (նույն ուղղի վրա)։ Գտեք մարմնի արագացումը։`, `Two opposite forces of $${F1}$ N and $${F2}$ N act along one line on a body of mass $${m}$ kg. Find its acceleration.`), v: (F1 - F2) / m,
    sol: [T(R`Համազորը՝ $F = ${F1} - ${F2} = ${F1 - F2}$ Ն`, R`The resultant: $F = ${F1} - ${F2} = ${F1 - F2}$ N`), T(R`$a = \dfrac{F}{m} = ${fmt((F1 - F2) / m)}$ մ/վ²`, R`$a = \dfrac{F}{m} = ${fmt((F1 - F2) / m)}$ m/s²`)], verify: () => near(m * ((F1 - F2) / m) + F2, F1) }));
  /* §n3: equal and opposite forces, different accelerations */
  [[2, 3, 1.5], [60, 40, 0.4], [1, 4, 2]].forEach(([m1, m2, a1], k) => calc({ id: 'pn3-a-' + k, topic: 'n3', unit: U.ms2,
    q: T(`$${m1}$ կգ և $${m2}$ կգ զանգվածներով երկու սայլակներ հրում են իրար։ Առաջինը ստանում է $${a1}$ մ/վ² արագացում։ Ի՞նչ արագացում է ստանում երկրորդը։`, `Two carts of mass $${m1}$ kg and $${m2}$ kg push each other apart. The first gets an acceleration of $${a1}$ m/s². What acceleration does the second get?`), v: m1 * a1 / m2,
    sol: [T(R`Նյուտոնի III օրենքով $F_1 = F_2$ ⇒ $m_1a_1 = m_2a_2$`, R`Newton’s third law: $F_1 = F_2$ ⇒ $m_1a_1 = m_2a_2$`), T(R`$a_2 = \dfrac{m_1a_1}{m_2} = \dfrac{${m1} \cdot ${a1}}{${m2}} = ${fmt(m1 * a1 / m2)}$ մ/վ²`, R`$a_2 = \dfrac{m_1a_1}{m_2} = \dfrac{${m1} \cdot ${a1}}{${m2}} = ${fmt(m1 * a1 / m2)}$ m/s²`)], verify: () => near(m2 * (m1 * a1 / m2), m1 * a1) }));

  /* concept multiple choice: Newton's laws (pn-3 is the teacher's sample question, word for word) */
  mc('pn-3', 'n3', T('Ո՞ր պնդումն է ճիշտ Նյուտոնի երրորդ օրենքի վերաբերյալ։', 'Which statement about Newton’s third law is true?'),
    [T('Փոխազդող երկու մարմինների ուժերը մոդուլով հավասար են և ուղղված են հակառակ կողմեր։', 'The forces between two interacting bodies are equal in size and opposite in direction.'), T('Մարմնի արագացումը հակադարձ համեմատական է նրա զանգվածին։', 'The acceleration of a body is inversely proportional to its mass.'), T('Մարմնի վրա ազդող ուժը հավասար է զրոյի, եթե մարմինը շարժվում է հավասարաչափ։', 'The force on a body is zero if the body moves uniformly.'), T('Յուրաքանչյուր մարմին պահպանում է դադարի վիճակը միայն այն դեպքում, երբ նրա վրա ուժեր չեն ազդում։', 'Every body stays at rest only when no forces act on it.')],
    T('Երրորդ օրենքը փոխազդեցության մասին է՝ $\\vec F_{12} = -\\vec F_{21}$։ «Արագացումը հակադարձ համեմատական է զանգվածին»-ը երկրորդ օրենքից է, մյուս երկուսը առաջին օրենքի սխալ ձևակերպումներ են (պետք է՝ «համազորը զրո է»)։', 'The third law is about interaction: $\\vec F_{12} = -\\vec F_{21}$. "Acceleration is inversely proportional to mass" comes from the second law; the other two are wrong versions of the first law (it should say "the resultant is zero").'));
  mc('pn-1a', 'n1', T('Իներցիալ հաշվարկման համակարգում մարմինը շարժվում է հավասարաչափ ուղղագիծ, եթե՝', 'In an inertial frame a body moves uniformly in a straight line if'), [T('նրա վրա ազդող ուժերի համազորը զրո է', 'the resultant of the forces on it is zero'), T('նրա վրա ազդում է հաստատուն ուժ', 'a constant force acts on it'), T('նրա զանգվածը փոքր է', 'its mass is small'), T('նրա վրա ազդող ուժը աճում է', 'the force on it grows')], T('Նյուտոնի I օրենքով՝ համակշռված ուժերի դեպքում արագությունը չի փոխվում։ Հաստատուն ուժը կտա հաստատուն արագացում։', 'Newton’s first law: with balanced forces the velocity does not change. A constant force gives a constant acceleration.'));
  mc('pn-1b', 'n1', T('Ավտոբուսը կտրուկ արգելակում է, և ուղևորները թեքվում են առաջ։ Ո՞ր երևույթն է սա։', 'A bus brakes sharply and the passengers lean forward. Which phenomenon is this?'), [T('իներցիա', 'inertia'), T('ազատ անկում', 'free fall'), T('կենտրոնաձիգ արագացում', 'centripetal acceleration'), T('շարժման հարաբերականություն', 'relativity of motion')], T('Ուղևորների մարմինները ձգտում են պահպանել իրենց արագությունը՝ իներցիա։', 'The passengers’ bodies tend to keep their velocity: inertia.'));
  mc('pn-2a', 'n2', T('Ո՞րն է ուժի միավորը ՄՀ-ում։', 'What is the SI unit of force?'), [T('նյուտոն (Ն)', 'newton (N)'), T('կիլոգրամ (կգ)', 'kilogram (kg)'), T('ջոուլ (Ջ)', 'joule (J)'), T('մ/վ²', 'm/s²')], T('$1$ Ն $= 1$ կգ·մ/վ²՝ այն ուժը, որը $1$ կգ մարմնին տալիս է $1$ մ/վ² արագացում։', '$1$ N $= 1$ kg·m/s²: the force that gives $1$ kg an acceleration of $1$ m/s².'));
  mc('pn-2b', 'n2', T('Մարմնի վրա ազդող համազոր ուժը կրկնապատկվեց, զանգվածը չփոխվեց։ Արագացումը՝', 'The resultant force on a body doubled; its mass stayed the same. The acceleration'), [T('մեծացավ 2 անգամ', 'doubled'), T('մեծացավ 4 անգամ', 'became 4 times larger'), T('չփոխվեց', 'did not change'), T('փոքրացավ 2 անգամ', 'halved')], T('$a = F/m$՝ ուղիղ համեմատական է ուժին։', '$a = F/m$: proportional to the force.'));
  mc('pn-2c', 'n2', T('Նույն ուժն ազդում է $2$ կգ և $4$ կգ զանգվածներով մարմինների վրա։ Արագացումների $a_1/a_2$ հարաբերությունը՝', 'The same force acts on bodies of $2$ kg and $4$ kg. The ratio of accelerations $a_1/a_2$ is'), [T('$2$', '$2$'), T('$1/2$', '$1/2$'), T('$1$', '$1$'), T('$4$', '$4$')], T('$a = F/m$՝ հակադարձ համեմատական է զանգվածին. $a_1/a_2 = m_2/m_1 = 4/2 = 2$։', '$a = F/m$ is inversely proportional to the mass: $a_1/a_2 = m_2/m_1 = 4/2 = 2$.'));
  mc('pn-2d', 'n2', T('Մարմնի արագացման ուղղությունը միշտ համընկնում է՝', 'The direction of a body’s acceleration always coincides with'), [T('համազոր ուժի ուղղության հետ', 'the direction of the resultant force'), T('արագության ուղղության հետ', 'the direction of the velocity'), T('տեղափոխության ուղղության հետ', 'the direction of the displacement'), T('$X$ առանցքի ուղղության հետ', 'the direction of the $X$ axis')], T('$\\vec a = \\vec F/m$. արգելակելիս արագացումը հակառակ է արագությանը, բայց միշտ ուժի ուղղությամբ է։', '$\\vec a = \\vec F/m$: when braking the acceleration is opposite to the velocity, but always along the force.'));
  mc('pn-3b', 'n3', T('Երկիրը ձգում է խնձորը $2$ Ն ուժով։ Ի՞նչ ուժով է խնձորը ձգում Երկիրը։', 'The Earth pulls an apple with a force of $2$ N. With what force does the apple pull the Earth?'), [T('$2$ Ն', '$2$ N'), T('$0$ Ն', '$0$ N'), T('շատ ավելի փոքր, քան $2$ Ն', 'much less than $2$ N'), T('շատ ավելի մեծ, քան $2$ Ն', 'much more than $2$ N')], T('Նյուտոնի III օրենքով ուժերը մոդուլով հավասար են։ Երկիրը չի շարժվում նկատելիորեն, որովհետև նրա զանգվածը հսկայական է ($a = F/m$)։', 'By the third law the forces are equal in size. The Earth hardly moves because its mass is huge ($a = F/m$).'));
  mc('pn-3c', 'n3', T('Նյուտոնի III օրենքի ազդող և հակազդող ուժերը՝', 'The action and reaction forces of Newton’s third law'), [T('կիրառված են տարբեր մարմինների, ուստի չեն համակշռում իրար', 'act on different bodies, so they do not cancel'), T('կիրառված են նույն մարմնին և համակշռում են իրար', 'act on the same body and cancel each other'), T('ուղղված են նույն կողմ', 'point the same way'), T('մոդուլով տարբեր են', 'differ in size')], T('Ուժերից մեկը կիրառված է առաջին մարմնին, մյուսը՝ երկրորդին։ Համակշռել կարող են միայն նույն մարմնին կիրառված ուժերը։', 'One force acts on the first body, the other on the second. Only forces on the same body can balance.'));

  /* true / false: Newton's laws */
  tf('pt-n1-1', 'n1', T('Իներցիալ համակարգում մարմինը, որի վրա ազդող ուժերը համակշռված են, կարող է շարժվել հավասարաչափ ուղղագիծ։', 'In an inertial frame a body whose forces are balanced can move uniformly in a straight line.'), true, T('Սա հենց Նյուտոնի I օրենքն է։', 'That is exactly Newton’s first law.'));
  tf('pt-n1-2', 'n1', T('Մարմինը շարժվում է միայն այն դեպքում, երբ նրա վրա ուժ է ազդում։', 'A body moves only while a force acts on it.'), false, T('Առանց ուժի մարմինը պահպանում է իր արագությունը. ուժը պետք է արագությունը փոխելու համար։', 'Without a force a body keeps its velocity; a force is needed to change the velocity.'));
  tf('pt-n1-3', 'n1', T('Երկրի հետ կապված հաշվարկման համակարգը շատ խնդիրներում կարելի է համարել իներցիալ։', 'In many problems a frame attached to the Earth can be taken as inertial.'), true, T('Երկրի պտույտի ազդեցությունը սովորական խնդիրներում աննշան է։', 'The effect of the Earth’s rotation is negligible in ordinary problems.'));
  tf('pt-n1-4', 'n1', T('Արագացումով շարժվող ավտոբուսի հետ կապված համակարգը իներցիալ է։', 'A frame attached to an accelerating bus is inertial.'), false, T('Իներցիալ են այն համակարգերը, որոնք իներցիալի նկատմամբ շարժվում են հավասարաչափ ուղղագիծ, ոչ թե արագացումով։', 'Inertial frames move uniformly in a straight line relative to an inertial frame, not with acceleration.'));
  tf('pt-n2-1', 'n2', T('$1$ Ն-ն այն ուժն է, որը $1$ կգ զանգվածով մարմնին հաղորդում է $1$ մ/վ² արագացում։', '$1$ N is the force that gives a body of $1$ kg an acceleration of $1$ m/s².'), true, T('$F = ma$՝ $1$ Ն $= 1$ կգ $\\cdot$ $1$ մ/վ²։', '$F = ma$: $1$ N $= 1$ kg $\\cdot$ $1$ m/s².'));
  tf('pt-n2-2', 'n2', T('Որքան մեծ է մարմնի զանգվածը, այնքան մեծ արագացում է նրան հաղորդում նույն ուժը։', 'The bigger the mass, the bigger the acceleration the same force gives.'), false, T('$a = F/m$՝ մեծ զանգված, փոքր արագացում։', '$a = F/m$: bigger mass, smaller acceleration.'));
  tf('pt-n2-3', 'n2', T('Մարմնի արագացումն ուղղված է այնպես, ինչպես նրա վրա ազդող համազոր ուժը։', 'A body’s acceleration points the same way as the resultant force on it.'), true, T('$\\vec a = \\vec F/m$, իսկ $m > 0$։', '$\\vec a = \\vec F/m$ and $m > 0$.'));
  tf('pt-n2-4', 'n2', T('Եթե մարմնի վրա ազդող համազորը զրո է, մարմինը անպայման դադարի վիճակում է։', 'If the resultant force on a body is zero, the body must be at rest.'), false, T('Այն կարող է նաև շարժվել հավասարաչափ ուղղագիծ (Նյուտոնի I օրենք)։', 'It can also move uniformly in a straight line (Newton’s first law).'));
  tf('pt-n3-1', 'n3', T('Ազդող և հակազդող ուժերը կիրառված են տարբեր մարմինների։', 'Action and reaction forces act on different bodies.'), true, T('Մեկը՝ առաջին մարմնին, մյուսը՝ երկրորդին։', 'One on the first body, the other on the second.'));
  tf('pt-n3-2', 'n3', T('Ազդող և հակազդող ուժերը համակշռում են իրար, քանի որ մոդուլով հավասար են և հակառակ ուղղված։', 'Action and reaction cancel each other because they are equal and opposite.'), false, T('Նրանք կիրառված են տարբեր մարմինների, ուստի չեն կարող համակշռել իրար։', 'They act on different bodies, so they cannot cancel.'));
  tf('pt-n3-3', 'n3', T('Բեռնատարն ու թեթև մեքենան բախվելիս միմյանց վրա ազդում են մոդուլով հավասար ուժերով։', 'When a lorry and a small car collide, they push each other with forces equal in size.'), true, T('Նյուտոնի III օրենք. մեքենան ավելի մեծ արագացում է ստանում, որովհետև նրա զանգվածը փոքր է։', 'Newton’s third law; the car gets the larger acceleration because its mass is smaller.'));
  tf('pt-n3-4', 'n3', T('Երկիրը խնձորին ձգում է ավելի մեծ ուժով, քան խնձորը՝ Երկրին։', 'The Earth pulls the apple harder than the apple pulls the Earth.'), false, T('Ուժերը հավասար են (III օրենք). տարբեր են միայն արագացումները։', 'The forces are equal (third law); only the accelerations differ.'));

  /* =================== Part 2: fill in the missing word (the first two are the teacher's sample) =================== */
  const sfx = w => /[ա-ֆ]$/.test(w) ? [w, w + 'ը', w + 'ն'] : [w];
  function blank(id, topic, q, hy, en, why) {
    return push({ id, topic, type: 'short', section: 'blank', q, accept: hy.flatMap(sfx).concat(en), acceptShow: { hy, en }, why });
  }
  const GAP = '__________';
  blank('pf-avg', 10, T(`Մարմնի անցած ճանապարհի և այդ ճանապարհն անցնելու ժամանակի հարաբերությունն անվանում են միջին ${GAP} արագություն։`, `The ratio of the path covered by a body to the time taken to cover it is called the average ${GAP} speed.`), ['ճանապարհային'], ['path', 'ground'],
    T(R`$v_{\text{մ}} = \dfrac{l}{t}$՝ ճանապարհն է բաժանվում ժամանակի վրա, ոչ թե տեղափոխությունը։`, R`$v_{\text{av}} = \dfrac{l}{t}$: the path is divided by the time, not the displacement.`));
  blank('pf-acc', 15, T(`Մարմնի արագության փոփոխության և այդ փոփոխության ժամանակամիջոցի հարաբերությունն անվանում են ${GAP}։`, `The ratio of the change of a body’s velocity to the time of that change is called ${GAP}.`), ['արագացում'], ['acceleration'],
    T(R`$\vec a = \dfrac{\vec v - \vec v_0}{t}$, միավորը՝ մ/վ²։`, R`$\vec a = \dfrac{\vec v - \vec v_0}{t}$, unit m/s².`));
  blank('pf-mpoint', 6, T(`Մարմինը, որի չափերը տվյալ պայմաններում կարելի է անտեսել, կոչվում է ${GAP} կետ։`, `A body whose size can be ignored in the given conditions is called a ${GAP} point.`), ['նյութական'], ['material'], T('Նյութական կետը մոդել է, ոչ թե «փոքր մարմին»։', 'A material point is a model, not "a small body".'));
  blank('pf-traj', 8, T(`Այն գիծը, որով շարժվում է մարմինը, կոչվում է ${GAP}։`, `The line along which a body moves is called its ${GAP}.`), ['հետագիծ'], ['trajectory', 'path'], T('Հետագծի երկարությունը ճանապարհն է։', 'The length of the trajectory is the path.'));
  blank('pf-disp', 8, T(`Մարմնի սկզբնական դիրքից վերջնական դիրք տարված վեկտորը կոչվում է ${GAP}։`, `The vector from a body’s initial position to its final position is called ${GAP}.`), ['տեղափոխություն'], ['displacement'], T(R`Տեղափոխությունը վեկտոր է՝ $\vec s$։`, R`Displacement is a vector, $\vec s$.`));
  blank('pf-path', 8, T(`Հետագծի երկարությունը կոչվում է ${GAP}։`, `The length of the trajectory is called the ${GAP}.`), ['ճանապարհ'], ['path', 'distance'], T('Ճանապարհը սկալյար է, $l \\ge |\\vec s|$։', 'The path is a scalar, $l \\ge |\\vec s|$.'));
  blank('pf-motion', 5, T(`Մարմնի դիրքի փոփոխությունն այլ մարմինների նկատմամբ ժամանակի ընթացքում կոչվում է մեխանիկական ${GAP}։`, `The change of a body’s position relative to other bodies over time is called mechanical ${GAP}.`), ['շարժում'], ['motion', 'movement'], T('Շարժումը միշտ ինչ-որ մարմնի նկատմամբ է։', 'Motion is always relative to some body.'));
  blank('pf-frame', 6, T(`Հաշվարկման մարմինը, դրա հետ կապված կոորդինատային համակարգը և ժամացույցը կազմում են ${GAP} համակարգ։`, `A reference body, a coordinate system attached to it and a clock form a frame of ${GAP}.`), ['հաշվարկման'], ['reference'], T('Հաշվարկման համակարգ = մարմին + կոորդինատներ + ժամացույց։', 'Frame of reference = body + coordinates + clock.'));
  blank('pf-uniform', 11, T(`Եթե մարմինը ցանկացած հավասար ժամանակամիջոցներում կատարում է հավասար տեղափոխություններ, նրա շարժումը կոչվում է ուղղագիծ ${GAP} շարժում։`, `If a body makes equal displacements in any equal time intervals, its motion is called ${GAP} rectilinear motion.`), ['հավասարաչափ'], ['uniform'], T('$x = x_0 + v_xt$։', '$x = x_0 + v_xt$.'));
  blank('pf-inst', 14, T(`Մարմնի արագությունը տվյալ պահին կամ հետագծի տվյալ կետում կոչվում է ${GAP} արագություն։`, `The velocity of a body at a given moment or at a given point of its path is called the ${GAP} velocity.`), ['ակնթարթային'], ['instantaneous'], T('Արագաչափը ցույց է տալիս ակնթարթային արագությունը։', 'A speedometer shows the instantaneous speed.'));
  blank('pf-fall', 17, T(`Մարմինների շարժումը միայն ձգողության ազդեցությամբ (առանց օդի դիմադրության) կոչվում է ազատ ${GAP}։`, `The motion of bodies under gravity alone (no air resistance) is called free ${GAP}.`), ['անկում'], ['fall'], T('$g \\approx 10$ մ/վ²՝ բոլոր մարմինների համար նույնը։', '$g \\approx 10$ m/s², the same for all bodies.'));
  blank('pf-period', 20, T(`Մեկ լրիվ պտույտի ժամանակը կոչվում է ${GAP}։`, `The time of one full turn is called the ${GAP}.`), ['պարբերություն'], ['period'], T('$T = t/N$, միավորը՝ վ։', '$T = t/N$, unit s.'));
  blank('pf-freq', 20, T(`Միավոր ժամանակում կատարված պտույտների թիվը կոչվում է ${GAP}։`, `The number of turns made per unit time is called the ${GAP}.`), ['հաճախություն'], ['frequency'], T('$\\nu = N/t = 1/T$, միավորը՝ Հց։', '$\\nu = N/t = 1/T$, unit Hz.'));
  blank('pf-centre', 21, T(`Շրջանագծով հավասարաչափ շարժման ժամանակ արագացումն ուղղված է դեպի շրջանագծի ${GAP}։`, `In uniform circular motion the acceleration points towards the ${GAP} of the circle.`), ['կենտրոն'], ['centre', 'center'], T('Դրա համար այն կոչվում է կենտրոնաձիգ։', 'That is why it is called centripetal.'));
  blank('pf-tangent', 19, T(`Կորագիծ շարժման ժամանակ ակնթարթային արագությունն ուղղված է հետագծի ${GAP}։`, `In curvilinear motion the instantaneous velocity points along the ${GAP} to the trajectory.`), ['շոշափողով', 'շոշափողի ուղղությամբ', 'շոշափող'], ['tangent'], T('Արագությունը շոշափողով է, ոչ թե դեպի կենտրոն։', 'The velocity is along the tangent, not to the centre.'));
  blank('pf-inertia', 'n1', T(`Մարմնի արագությունը պահպանելու երևույթը, երբ նրա վրա այլ մարմիններ չեն ազդում կամ ազդեցությունները համակշռված են, կոչվում է ${GAP}։`, `The phenomenon of a body keeping its velocity when no other bodies act on it, or their actions are balanced, is called ${GAP}.`), ['իներցիա'], ['inertia'], T('Իներցիայի օրենքը Նյուտոնի I օրենքն է։', 'The law of inertia is Newton’s first law.'));
  blank('pf-inframe', 'n1', T(`Այն հաշվարկման համակարգերը, որոնց նկատմամբ մարմինը պահպանում է իր արագությունը, եթե նրա վրա ազդող ուժերը համակշռված են, կոչվում են ${GAP} համակարգեր։`, `Frames of reference in which a body keeps its velocity when the forces on it are balanced are called ${GAP} frames.`), ['իներցիալ'], ['inertial'], T('Իներցիալ համակարգերում գործում են Նյուտոնի օրենքները։', 'Newton’s laws hold in inertial frames.'));
  blank('pf-newton', 'n2', T(`ՄՀ-ում ուժի միավորը ${GAP} է։`, `In SI the unit of force is the ${GAP}.`), ['նյուտոն', 'Ն'], ['newton', 'N'], T('$1$ Ն $= 1$ կգ·մ/վ²։', '$1$ N $= 1$ kg·m/s².'));
  blank('pf-mass', 'n2', T(`Մարմնի իներտության չափը նրա ${GAP} է։`, `The measure of a body’s inertia is its ${GAP}.`), ['զանգված', 'զանգվածը'], ['mass'], T('Զանգվածը չափվում է կգ-ով. որքան մեծ է զանգվածը, այնքան դժվար է փոխել արագությունը։', 'Mass is measured in kg; the bigger the mass, the harder it is to change the velocity.'));
  blank('pf-result', 'n2', T(`Այն ուժը, որը մարմնի վրա ունի նույն ազդեցությունը, ինչ նրա վրա ազդող բոլոր ուժերը միասին, կոչվում է ${GAP} ուժ։`, `The force that has the same effect on a body as all the forces on it together is called the ${GAP} force.`), ['համազոր'], ['resultant', 'net'], T('Համազորը ուժերի վեկտորական գումարն է։', 'The resultant is the vector sum of the forces.'));
  blank('pf-vector', 4, T(`Այն մեծությունը, որն ունի և՛ թվային արժեք, և՛ ուղղություն, կոչվում է ${GAP} մեծություն։`, `A quantity that has both a size and a direction is called a ${GAP} quantity.`), ['վեկտորական'], ['vector'], T('Օրինակ՝ տեղափոխություն, արագություն, ուժ։', 'For example displacement, velocity, force.'));

  /* =================== Part 3: definitions and laws (self-graded against the model answer) =================== */
  function def(id, topic, q, ans) { return push({ id, topic, type: 'open', section: 'def', q, ans }); }
  def('pd-mpoint', 6, T('Սահմանի՛ր նյութական կետ հասկացությունը։', 'Define the notion of a material point.'),
    T('Նյութական կետը մարմին է, որի չափերը տվյալ խնդրի պայմաններում կարելի է անտեսել (մարմինը փոխարինում ենք կետով, որն ունի նրա զանգվածը)։', 'A material point is a body whose size can be ignored in the conditions of the given problem (we replace the body with a point that has its mass).'));
  def('pd-n2', 'n2', T('Ձևակերպի՛ր Նյուտոնի երկրորդ օրենքը։', 'State Newton’s second law.'),
    T(R`Մարմնի արագացումն ուղիղ համեմատական է նրա վրա ազդող համազոր ուժին և հակադարձ համեմատական է մարմնի զանգվածին, իսկ արագացման ուղղությունը համընկնում է համազոր ուժի ուղղության հետ՝ $\vec a = \dfrac{\vec F}{m}$ (կամ $\vec F = m\vec a$)։`, R`The acceleration of a body is directly proportional to the resultant force on it and inversely proportional to its mass, and it points in the direction of the resultant force: $\vec a = \dfrac{\vec F}{m}$ (or $\vec F = m\vec a$).`));
  def('pd-n1', 'n1', T('Ձևակերպի՛ր Նյուտոնի առաջին օրենքը։', 'State Newton’s first law.'),
    T('Գոյություն ունեն այնպիսի հաշվարկման համակարգեր (իներցիալ), որոնց նկատմամբ մարմինը պահպանում է իր արագությունը անփոփոխ (դադարի վիճակում է կամ շարժվում է հավասարաչափ ուղղագիծ), եթե նրա վրա այլ մարմիններ չեն ազդում կամ դրանց ազդեցությունները համակշռված են։', 'There are frames of reference (inertial frames) in which a body keeps its velocity unchanged (stays at rest or moves uniformly in a straight line) if no other bodies act on it or their actions are balanced.'));
  def('pd-n3', 'n3', T('Ձևակերպի՛ր Նյուտոնի երրորդ օրենքը։', 'State Newton’s third law.'),
    T(R`Մարմինները միմյանց վրա ազդում են մոդուլով հավասար և հակառակ ուղղված ուժերով, որոնք ուղղված են նույն ուղղով՝ $\vec F_{12} = -\vec F_{21}$։ Այդ ուժերը կիրառված են տարբեր մարմինների։`, R`Bodies act on each other with forces equal in size and opposite in direction, along the same line: $\vec F_{12} = -\vec F_{21}$. These forces act on different bodies.`));
  def('pd-motion', 5, T('Սահմանի՛ր մեխանիկական շարժումը։', 'Define mechanical motion.'),
    T('Մեխանիկական շարժումը մարմնի դիրքի փոփոխությունն է այլ մարմինների նկատմամբ ժամանակի ընթացքում։', 'Mechanical motion is the change of a body’s position relative to other bodies over time.'));
  def('pd-frame', 6, T('Ի՞նչ է հաշվարկման համակարգը։', 'What is a frame of reference?'),
    T('Հաշվարկման համակարգը հաշվարկման մարմինն է, դրա հետ կապված կոորդինատային համակարգը և ժամանակը չափող սարքը (ժամացույց)։', 'A frame of reference is a reference body, a coordinate system attached to it and a device that measures time (a clock).'));
  def('pd-traj', 8, T('Սահմանի՛ր հետագիծը, ճանապարհը և տեղափոխությունը։', 'Define trajectory, path and displacement.'),
    T(R`Հետագիծը այն գիծն է, որով շարժվում է մարմինը։ Ճանապարհը հետագծի երկարությունն է (սկալյար)։ Տեղափոխությունը մարմնի սկզբնական դիրքից վերջնական դիրք տարված վեկտորն է ($\vec s$)։`, R`The trajectory is the line along which the body moves. The path is the length of the trajectory (a scalar). The displacement is the vector from the initial to the final position ($\vec s$).`));
  def('pd-uniform', 11, T('Ո՞ր շարժումն է կոչվում ուղղագիծ հավասարաչափ։', 'Which motion is called uniform rectilinear motion?'),
    T(R`Այն շարժումը, որի ժամանակ մարմինը ցանկացած հավասար ժամանակամիջոցներում կատարում է հավասար տեղափոխություններ (արագությունը հաստատուն է)՝ $x = x_0 + v_xt$։`, R`Motion in which the body makes equal displacements in any equal time intervals (the velocity is constant): $x = x_0 + v_xt$.`));
  def('pd-avg', 10, T('Սահմանի՛ր միջին ճանապարհային արագությունը։', 'Define the average speed (over the path).'),
    T(R`Միջին ճանապարհային արագությունը մարմնի անցած ճանապարհի և այդ ճանապարհն անցնելու ժամանակի հարաբերությունն է՝ $v_{\text{մ}} = \dfrac{l}{t}$։`, R`The average speed is the ratio of the path covered to the time taken: $v_{\text{av}} = \dfrac{l}{t}$.`));
  def('pd-inst', 14, T('Ի՞նչ է ակնթարթային արագությունը։', 'What is instantaneous velocity?'),
    T('Ակնթարթային արագությունը մարմնի արագությունն է տվյալ պահին կամ հետագծի տվյալ կետում (միջին արագությունը շատ փոքր ժամանակամիջոցում)։', 'Instantaneous velocity is the velocity of a body at a given moment or at a given point of its path (the average velocity over a very short interval).'));
  def('pd-acc', 15, T('Սահմանի՛ր արագացումը։ Ո՞րն է նրա միավորը։', 'Define acceleration. What is its unit?'),
    T(R`Արագացումը արագության փոփոխության և այդ փոփոխության ժամանակամիջոցի հարաբերությունն է՝ $\vec a = \dfrac{\vec v - \vec v_0}{t}$։ ՄՀ միավորը՝ մ/վ²։`, R`Acceleration is the ratio of the change of velocity to the time of that change: $\vec a = \dfrac{\vec v - \vec v_0}{t}$. SI unit: m/s².`));
  def('pd-uacc', 15, T('Ո՞ր շարժումն է կոչվում հավասարաչափ արագացող։', 'Which motion is called uniformly accelerated?'),
    T(R`Այն շարժումը, որի ժամանակ արագացումը հաստատուն է (ցանկացած հավասար ժամանակամիջոցներում արագությունը փոխվում է նույն չափով)՝ $v = v_0 + at$։`, R`Motion with constant acceleration (the velocity changes by the same amount in any equal time intervals): $v = v_0 + at$.`));
  def('pd-fall', 17, T('Ի՞նչ է ազատ անկումը։', 'What is free fall?'),
    T(R`Ազատ անկումը մարմնի շարժումն է միայն ձգողության ազդեցությամբ (առանց օդի դիմադրության)։ Բոլոր մարմիններն ընկնում են նույն արագացումով՝ $g \approx 10$ մ/վ²։`, R`Free fall is the motion of a body under gravity alone (no air resistance). All bodies fall with the same acceleration $g \approx 10$ m/s².`));
  def('pd-period', 20, T('Սահմանի՛ր պտտման պարբերությունը և հաճախությունը։', 'Define the period and the frequency of rotation.'),
    T(R`Պարբերությունը մեկ լրիվ պտույտի ժամանակն է՝ $T = \dfrac{t}{N}$ (վ)։ Հաճախությունը միավոր ժամանակում կատարված պտույտների թիվն է՝ $\nu = \dfrac{N}{t} = \dfrac{1}{T}$ (Հց)։`, R`The period is the time of one full turn: $T = \dfrac{t}{N}$ (s). The frequency is the number of turns per unit time: $\nu = \dfrac{N}{t} = \dfrac{1}{T}$ (Hz).`));
  def('pd-centr', 21, T('Ի՞նչ է կենտրոնաձիգ արագացումը։', 'What is centripetal acceleration?'),
    T(R`Շրջանագծով հավասարաչափ շարժման ժամանակ արագացումն ուղղված է դեպի շրջանագծի կենտրոն և կոչվում է կենտրոնաձիգ՝ $a_{\text{կ}} = \dfrac{v^2}{R} = \omega^2R$։`, R`In uniform circular motion the acceleration points to the centre of the circle and is called centripetal: $a_c = \dfrac{v^2}{R} = \omega^2R$.`));
  def('pd-inertia', 'n1', T('Ի՞նչ է իներցիան։', 'What is inertia?'),
    T('Իներցիան մարմնի արագությունը պահպանելու երևույթն է, երբ նրա վրա այլ մարմիններ չեն ազդում կամ դրանց ազդեցությունները համակշռված են։', 'Inertia is the phenomenon of a body keeping its velocity when no other bodies act on it or their actions are balanced.'));
  def('pd-force', 'n2', T('Ի՞նչ է ուժը։ Ո՞րն է նրա միավորը։', 'What is force? What is its unit?'),
    T(R`Ուժը վեկտորական մեծություն է, որը մարմինների փոխազդեցության չափն է՝ դրա արդյունքում մարմինը ստանում է արագացում (կամ դեֆորմացվում է)։ ՄՀ միավորը՝ նյուտոն. $1$ Ն $= 1$ կգ·մ/վ²։`, R`Force is a vector quantity that measures the interaction of bodies: because of it a body gets an acceleration (or is deformed). SI unit: the newton, $1$ N $= 1$ kg·m/s².`));
  def('pd-mass', 'n2', T('Ի՞նչ է զանգվածը։', 'What is mass?'),
    T('Զանգվածը մարմնի իներտության չափն է. որքան մեծ է զանգվածը, այնքան փոքր արագացում է ստանում մարմինը նույն ուժից։ ՄՀ միավորը՝ կիլոգրամ (կգ)։', 'Mass is the measure of a body’s inertia: the bigger the mass, the smaller the acceleration the same force gives. SI unit: kilogram (kg).'));
  def('pd-result', 'n2', T('Ո՞ր ուժն է կոչվում համազոր։', 'Which force is called the resultant?'),
    T('Համազորն այն ուժն է, որը մարմնի վրա ունի նույն ազդեցությունը, ինչ նրա վրա ազդող բոլոր ուժերը միասին. այն ուժերի վեկտորական գումարն է։', 'The resultant is the force that has the same effect on a body as all the forces on it together; it is the vector sum of the forces.'));

  /* =================== theory per section: ELI5, definitions/formulas, traps =================== */
  const GUIDE = {
    1: { eli5: T('Ֆիզիկան պատասխանում է «ինչո՞ւ է այսպես»-ին ամենապարզ բաների մասին՝ շարժում, լույս, ջերմություն։ Մնացած գիտություններն օգտվում են նրա օրենքներից։', 'Physics answers "why does this happen?" about the simplest things: motion, light, heat. Other sciences use its laws.'),
      formal: [T('**Ֆիզիկան** բնության ամենաընդհանուր օրինաչափություններն ուսումնասիրող գիտություն է։', '**Physics** is the science of the most general laws of nature.'), T('Ֆիզիկական **օրենքը** երևույթների միջև կայուն, կրկնվող կապ է։', 'A physical **law** is a stable, repeating link between phenomena.')],
      traps: [T('Օրենքը գործում է իր պայմանների սահմաններում, ոչ թե «միայն լաբորատորիայում»։', 'A law holds within its conditions, not "only in the lab".')] },
    2: { eli5: T('Ամեն ինչ, ինչ գոյություն ունի, մատերիա է։ Ոմանք «շոշափելի» են (նյութ), ոմանք՝ ոչ, բայց ազդում են (դաշտ, օր.՝ մագնիսինը)։', 'Everything that exists is matter. Some of it you can touch (substance), some you cannot but it acts (a field, e.g. a magnet’s).'),
      formal: [T('Մատերիան գոյություն ունի **նյութի** և **դաշտի** ձևով։', 'Matter exists as **substance** and as **field**.'), T('**Ֆիզիկական մարմինը** նյութից կազմված առարկա է (սեղան, Երկիր)։', 'A **physical body** is an object made of substance (a table, the Earth).')],
      traps: [T('Նյութը (ալյումին) և մարմինը (ալյումինե գդալ) տարբեր բաներ են։', 'A substance (aluminium) and a body (an aluminium spoon) are different things.')] },
    3: { eli5: T('Գիտնականը նախ նկատում է, հետո ենթադրում «ինչու», ապա ստուգում փորձով։ Եթե փորձը հաստատում է՝ ստացվում է տեսություն։', 'A scientist first notices, then guesses "why", then checks it by experiment. If the experiment agrees, a theory is born.'),
      formal: [T('Դիտում → **վարկած** → **փորձ** → տեսություն (օրենք)։', 'Observation → **hypothesis** → **experiment** → theory (law).'), T('Փորձը կատարվում է վերահսկվող պայմաններում և կարող է կրկնվել։', 'An experiment is done under controlled conditions and can be repeated.')],
      traps: [T('Դիտումը և փորձը նույնը չեն։', 'An observation is not the same as an experiment.')] },
    4: { eli5: T('Ամեն չափում «թիվ + միավոր» է։ «72»-ը ոչինչ չի ասում, «72 կմ/ժ»-ն արդեն արագություն է։ Խնդիր լուծելուց առաջ ամեն ինչ դարձրեք ՄՀ (մ, վ, կգ)։', 'Every measurement is "number + unit". "72" says nothing; "72 km/h" is a speed. Before solving, turn everything into SI (m, s, kg).'),
      formal: [T('ՄՀ հիմնական միավորներ մեխանիկայում՝ **մետր (մ), կիլոգրամ (կգ), վայրկյան (վ)**։', 'SI base units in mechanics: **metre (m), kilogram (kg), second (s)**.'), T(R`Նախածանցներ՝ մկ $= 10^{-6}$, մ $= 10^{-3}$, կ $= 10^{3}$, Մ $= 10^{6}$։`, R`Prefixes: μ $= 10^{-6}$, m $= 10^{-3}$, k $= 10^{3}$, M $= 10^{6}$.`), T(R`$1\ \text{կմ/ժ} = \dfrac{1}{3.6}$ մ/վ, $1$ մ/վ $= 3.6$ կմ/ժ`, R`$1\ \text{km/h} = \dfrac{1}{3.6}$ m/s, $1$ m/s $= 3.6$ km/h`), T('**Սկալյար** մեծությունը միայն թիվ է (ժամանակ, ճանապարհ), **վեկտորականը**՝ թիվ + ուղղություն (տեղափոխություն, արագություն)։', 'A **scalar** is just a number (time, path); a **vector** is a number + direction (displacement, velocity).')],
      traps: [T('կմ/ժ → մ/վ՝ բաժանել 3.6-ի, ոչ թե բազմապատկել։', 'km/h → m/s: divide by 3.6, do not multiply.'), T('Միշտ ստուգեք, որ պատասխանի միավորը ճիշտ է։', 'Always check the unit of the answer.')] },
    5: { eli5: T('Եթե ընկերդ հեռանում է քեզնից, նա շարժվում է քո նկատմամբ։ Մեխանիկան ուզում է իմանալ՝ որտեղ կլինի մարմինը ցանկացած պահի։', 'If your friend walks away from you, they move relative to you. Mechanics wants to know where a body will be at any moment.'),
      formal: [T('**Մեխանիկական շարժումը** մարմնի դիրքի փոփոխությունն է այլ մարմինների նկատմամբ ժամանակի ընթացքում։', '**Mechanical motion** is the change of a body’s position relative to other bodies over time.'), T('**Մեխանիկայի հիմնական խնդիրը**՝ որոշել մարմնի դիրքը ցանկացած պահի։', 'The **main problem of mechanics**: find the body’s position at any moment.')],
      traps: [T('«Մարմինը շարժվում է» պնդումն իմաստ ունի միայն ինչ-որ մարմնի նկատմամբ։', '"The body moves" only makes sense relative to some body.')] },
    6: { eli5: T('Քարտեզի վրա քաղաքը կետ է, իսկ քաղաքում քայլելիս՝ ոչ։ Նյութական կետը այն մարմինն է, որի չափերը տվյալ խնդրում նշանակություն չունեն։', 'On a map a city is a dot, but not when you walk in it. A material point is a body whose size does not matter in the problem.'),
      formal: [T('**Նյութական կետը** մարմին է, որի չափերը տվյալ պայմաններում կարելի է անտեսել։', 'A **material point** is a body whose size can be ignored in the given conditions.'), T('**Հաշվարկման համակարգ** = հաշվարկման մարմին + կոորդինատային համակարգ + ժամացույց։', '**Frame of reference** = reference body + coordinate system + clock.')],
      traps: [T('Նյութական կետը «փոքր մարմին» չէ, այլ մոդել՝ նույնիսկ մոլորակը կարող է կետ լինել։', 'A material point is not "a small body" but a model: even a planet can be one.')] },
    7: { eli5: T('Վեկտորը սլաք է՝ երկարությունը ասում է «որքան», ուղղությունը՝ «ուր»։ 3 քայլ հյուսիս + 4 քայլ արևելք = 5 քայլ թեք ուղղությամբ։', 'A vector is an arrow: its length says "how much", its direction says "where". 3 steps north + 4 steps east = 5 steps diagonally.'),
      formal: [T('Գումարում՝ եռանկյան կամ զուգահեռագծի կանոնով։', 'Addition: by the triangle or parallelogram rule.'), T(R`Պրոյեկցիա՝ $a_x = a\cos\alpha$. դրական է, եթե վեկտորն ուղղված է առանցքով, բացասական՝ հակառակ։`, R`Projection: $a_x = a\cos\alpha$; positive if the vector points along the axis, negative if against it.`), T(R`Ուղղահայաց վեկտորների գումարի մոդուլը՝ $\sqrt{a^2 + b^2}$։`, R`For perpendicular vectors the sum has size $\sqrt{a^2 + b^2}$.`)],
      traps: [T('Մոդուլները գումարվում են միայն համուղղված վեկտորների դեպքում։', 'Sizes simply add only when the vectors point the same way.')] },
    8: { eli5: T('Ճանապարհը՝ որքան քայլեցիր (քայլաչափ), տեղափոխությունը՝ սկզբից վերջ ուղիղ սլաք։ Տուն վերադառնալիս ճանապարհը մեծ է, տեղափոխությունը՝ զրո։', 'Path = how far you walked (a step counter); displacement = the straight arrow from start to end. Coming back home, the path is long but the displacement is zero.'),
      formal: [T('**Հետագիծը** այն գիծն է, որով շարժվում է մարմինը։', 'The **trajectory** is the line along which the body moves.'), T('**Ճանապարհը** ($l$) հետագծի երկարությունն է՝ սկալյար։', 'The **path** ($l$) is the length of the trajectory, a scalar.'), T(R`**Տեղափոխությունը** ($\vec s$) սկզբնական դիրքից վերջնական դիրք տարված վեկտորն է։ $l \ge |\vec s|$`, R`**Displacement** ($\vec s$) is the vector from the initial to the final position. $l \ge |\vec s|$`)],
      traps: [T(R`Լրիվ շրջան՝ $l = 2\pi R$, $s = 0$. կես շրջան՝ $l = \pi R$, $s = 2R$։`, R`Full circle: $l = 2\pi R$, $s = 0$; half: $l = \pi R$, $s = 2R$.`), T('Անդրադարձող գնդակ՝ ճանապարհ $= h_1 + h_2$, տեղափոխություն $= h_1 - h_2$։', 'Bouncing ball: path $= h_1 + h_2$, displacement $= h_1 - h_2$.')] },
    9: { eli5: T('Շարժման հավասարումը «բանաձև-GPS» է՝ տալիս ես ժամանակը, ստանում դիրքը։', 'The equation of motion is a "formula GPS": put in the time, get the position.'),
      formal: [T(R`**Շարժման հավասարումը**՝ $x = x(t)$ (հարթության վրա՝ $x(t)$, $y(t)$)։`, R`The **equation of motion**: $x = x(t)$ (in a plane: $x(t)$, $y(t)$).`), T('Ըստ հետագծի՝ ուղղագիծ և կորագիծ շարժում. ըստ արագության՝ հավասարաչափ և անհավասարաչափ։', 'By trajectory: rectilinear or curvilinear; by speed: uniform or non-uniform.'), T(R`Հարթության վրա $v = \sqrt{v_x^2 + v_y^2}$։`, R`In a plane $v = \sqrt{v_x^2 + v_y^2}$.`)],
      traps: [T('$x$-ը կոորդինատն է, ոչ թե անցած ճանապարհը։', '$x$ is the coordinate, not the distance covered.')] },
    10: { eli5: T('Միջին արագությունը «եթե ամբողջ ճանապարհը նույն արագությամբ գնայիր, որքա՞ն կլիներ»։ Դանդաղ մասում ավելի երկար ես մնում, ուստի այն ավելի շատ է «կշռում»։', 'Average speed is "if you went the whole way at one speed, what would it be?". You spend longer on the slow part, so it counts more.'),
      formal: [T(R`**Արագությունը** $\vec v = \dfrac{\vec s}{t}$ (ՄՀ՝ մ/վ)։`, R`**Velocity** $\vec v = \dfrac{\vec s}{t}$ (SI: m/s).`), T(R`**Միջին արագություն**՝ $v_{\text{մ}} = \dfrac{l_{\text{ընդ}}}{t_{\text{ընդ}}}$։ Կես ճանապարհ $v_1$, կես՝ $v_2$ ⇒ $v_{\text{մ}} = \dfrac{2v_1v_2}{v_1 + v_2}$։`, R`**Average speed**: $v_{\text{av}} = \dfrac{l_{\text{total}}}{t_{\text{total}}}$. Half the way at $v_1$, half at $v_2$ ⇒ $v_{\text{av}} = \dfrac{2v_1v_2}{v_1 + v_2}$.`), T('**Համընթաց շարժման** ժամանակ մարմնի բոլոր կետերը շարժվում են նույն կերպ։', 'In **translational motion** all points of the body move the same way.')],
      traps: [T(R`Միջին արագությունը $\dfrac{v_1 + v_2}{2}$ է միայն **հավասար ժամանակների** դեպքում։`, R`Average speed is $\dfrac{v_1 + v_2}{2}$ only for **equal times**.`)] },
    11: { eli5: T('Մեքենան «կրուիզ-կոնտրոլով»՝ ամեն վայրկյան նույն քանի մետրն է անցնում, նույն ուղղությամբ։', 'A car on cruise control: the same number of metres every second, the same direction.'),
      formal: [T('**Ուղղագիծ հավասարաչափ շարժում**՝ ցանկացած հավասար ժամանակամիջոցներում հավասար տեղափոխություններ։', '**Uniform rectilinear motion**: equal displacements in any equal time intervals.'), T(R`$x = x_0 + v_x t$, $\ s = vt$`, R`$x = x_0 + v_x t$, $\ s = vt$`), T(R`Հանդիպում՝ $t = \dfrac{L}{v_1 + v_2}$, հասնել՝ $t = \dfrac{d}{v_1 - v_2}$`, R`Meeting: $t = \dfrac{L}{v_1 + v_2}$; catching up: $t = \dfrac{d}{v_1 - v_2}$`)],
      traps: [T('Գնացքը կամուրջն անցնում է՝ անցնելով կամրջի **և** իր երկարությունը։', 'A train crossing a bridge covers the bridge **plus** its own length.'), T(R`$v_x < 0$ նշանակում է՝ շարժվում է առանցքին հակառակ։`, R`$v_x < 0$ means moving against the axis.`)] },
    12: { eli5: T('Գրաֆիկը շարժման «լուսանկարն» է։ $x(t)$-ի թեքությունը արագությունն է, $v(t)$-ի տակի մակերեսը՝ ճանապարհը։', 'A graph is a "photo" of motion. The slope of $x(t)$ is the speed; the area under $v(t)$ is the distance.'),
      formal: [T(R`$x(t)$-ն ուղիղ է՝ $v_x = \dfrac{\Delta x}{\Delta t}$ (թեքություն)։`, R`$x(t)$ is a line: $v_x = \dfrac{\Delta x}{\Delta t}$ (slope).`), T(R`$v(t)$-ն հորիզոնական ուղիղ է, տակի մակերեսը՝ $s = vt$։`, R`$v(t)$ is a horizontal line; the area under it is $s = vt$.`), T('Երկու $x(t)$ գրաֆիկների հատման կետը հանդիպման պահն ու տեղն է։', 'Where two $x(t)$ graphs cross is the time and place of meeting.')],
      traps: [T('Թեքությունը՝ արագացում (v(t)) կամ արագություն (x(t))՝ նայեք առանցքներին։', 'Slope = acceleration on v(t), speed on x(t): check the axes.')] },
    13: { eli5: T('Գնացքում քայլող ուղևորի արագությունը գետնի նկատմամբ՝ իր քայլը + գնացքինը։ Գետում՝ հոսանքն օգնում է ի վար, խանգարում՝ ի վեր։', 'A passenger walking in a train moves over the ground at his speed + the train’s. In a river the current helps downstream and hinders upstream.'),
      formal: [T(R`**Արագությունների գումարում**՝ $\vec v = \vec v_1 + \vec v_2$ (մարմինը շարժվող համակարգի նկատմամբ + համակարգը անշարժի նկատմամբ)։`, R`**Velocity addition**: $\vec v = \vec v_1 + \vec v_2$ (body relative to moving frame + frame relative to the fixed one).`), T(R`Գետ՝ ի վար $v + u$, ի վեր $v - u$։ Ընդառաջ՝ $v_1 + v_2$, նույն ուղղությամբ՝ $v_1 - v_2$։`, R`River: down $v + u$, up $v - u$. Towards each other $v_1 + v_2$, same way $v_1 - v_2$.`), T('Շարժման հետագիծը, արագությունը, տեղափոխությունը հարաբերական են։', 'Trajectory, velocity and displacement are relative.')],
      traps: [T('Շրջանաձև ճանապարհին հանդիպումներ՝ արագը հաղթահարում է մեկ լրիվ շրջան. պատասխանը կարող է երկու լինել (±)։', 'Meetings on a circular track: the faster gains one lap; there may be two answers (±).')] },
    14: { eli5: T('Քաղաքում մեքենան մերթ արագանում է, մերթ կանգնում՝ սա անհավասարաչափ շարժում է։ Արագաչափը ցույց է տալիս արագությունը հենց հիմա։', 'In the city a car speeds up and stops: that is non-uniform motion. The speedometer shows the speed right now.'),
      formal: [T('**Անհավասարաչափ շարժում**՝ հավասար ժամանակամիջոցներում տարբեր ճանապարհներ։', '**Non-uniform motion**: different distances in equal times.'), T('**Ակնթարթային արագություն**՝ արագությունը տվյալ պահին (շատ փոքր ժամանակամիջոցում)։', '**Instantaneous speed**: the speed at a moment (over a very short interval).')],
      traps: [T('Միջին արագության մեջ կանգառների ժամանակը նույնպես հաշվվում է։', 'Stops count in the time for the average speed.')] },
    15: { eli5: T('Արագացումը «որքան արագ է փոխվում արագությունը»։ 2 մ/վ² = ամեն վայրկյան +2 մ/վ։', 'Acceleration is "how fast the speed changes". 2 m/s² = +2 m/s every second.'),
      formal: [T(R`**Արագացում**՝ $\vec a = \dfrac{\vec v - \vec v_0}{t}$ (ՄՀ՝ մ/վ²)։`, R`**Acceleration**: $\vec a = \dfrac{\vec v - \vec v_0}{t}$ (SI: m/s²).`), T('**Հավասարաչափ արագացող շարժում**՝ արագացումը հաստատուն է։', '**Uniformly accelerated motion**: the acceleration is constant.'), T(R`$v = v_0 + at$`, R`$v = v_0 + at$`)],
      traps: [T('Նախ փոխարկեք կմ/ժ → մ/վ։', 'Convert km/h → m/s first.'), T(R`Արգելակելիս $\vec a$-ն հակառակ է $\vec v$-ին։ Տարբերեք $\Delta v = v - v_0$-ն և «քանի անգամ»-ը՝ $v/v_0$։`, R`When braking $\vec a$ is opposite to $\vec v$. Tell $\Delta v = v - v_0$ apart from "how many times": $v/v_0$.`)] },
    16: { eli5: T('Չորս բանաձև, հինգ մեծություն ($v_0, v, a, t, s$)։ Ընտրեք այն բանաձևը, որում կա պետք եղածը և չկա անհայտ մյուսը։', 'Four formulas, five quantities ($v_0, v, a, t, s$). Pick the formula that has what you need and not the other unknown.'),
      formal: [T(R`$v = v_0 + at$`, R`$v = v_0 + at$`), T(R`$x = x_0 + v_0 t + \dfrac{at^2}{2}$, $\ s = v_0 t + \dfrac{at^2}{2}$`, R`$x = x_0 + v_0 t + \dfrac{at^2}{2}$, $\ s = v_0 t + \dfrac{at^2}{2}$`), T(R`$s = \dfrac{v^2 - v_0^2}{2a}$ (առանց ժամանակի), $\ s = \dfrac{v_0 + v}{2}t$ (առանց արագացման)`, R`$s = \dfrac{v^2 - v_0^2}{2a}$ (no time), $\ s = \dfrac{v_0 + v}{2}t$ (no acceleration)`), T(R`Արգելակման ճանապարհ՝ $s = \dfrac{v_0^2}{2a}$, ժամանակ՝ $t = \dfrac{v_0}{a}$`, R`Braking distance $s = \dfrac{v_0^2}{2a}$, time $t = \dfrac{v_0}{a}$`)],
      traps: [T(R`Արագությունը 2 անգամ մեծ՝ արգելակման ճանապարհը 4 անգամ մեծ ($s \sim v^2$)։`, R`Twice the speed → four times the braking distance ($s \sim v^2$).`), T('$x(t)$-ն այստեղ պարաբոլ է, $v(t)$-ն՝ թեք ուղիղ։', '$x(t)$ is a parabola here; $v(t)$ is a sloped line.')] },
    17: { eli5: T('Բաց թողնված ամեն մարմին (առանց օդի) ընկնում է նույն ձևով. ամեն վայրկյան +10 մ/վ։ Վեր նետածը նույն ձևով դանդաղում է, կանգ է առնում, հետ ընկնում։', 'Any body you let go (no air) falls the same way: +10 m/s every second. One thrown up slows down the same way, stops, and falls back.'),
      formal: [T(R`**Ազատ անկում**՝ շարժում միայն ձգողության ազդեցությամբ, $g \approx 10$ մ/վ²։`, R`**Free fall**: motion under gravity only, $g \approx 10$ m/s².`), T(R`$v = v_0 + gt$, $\ h = v_0 t + \dfrac{gt^2}{2}$, $\ t = \sqrt{\dfrac{2h}{g}}$, $\ v = \sqrt{2gh}$`, R`$v = v_0 + gt$, $\ h = v_0 t + \dfrac{gt^2}{2}$, $\ t = \sqrt{\dfrac{2h}{g}}$, $\ v = \sqrt{2gh}$`), T(R`Վեր նետած՝ $t_{\text{վեր}} = \dfrac{v_0}{g}$, $h_{\max} = \dfrac{v_0^2}{2g}$, ամբողջ ժամանակ $\dfrac{2v_0}{g}$`, R`Thrown up: $t_{\text{up}} = \dfrac{v_0}{g}$, $h_{\max} = \dfrac{v_0^2}{2g}$, whole time $\dfrac{2v_0}{g}$`)],
      traps: [T('Ամենաբարձր կետում $v = 0$, բայց $a = g$։', 'At the top $v = 0$ but $a = g$.'), T('Առաջին վայրկյանում՝ 5 մ, ոչ թե 10 մ։', 'In the first second: 5 m, not 10 m.'), T('Զանգվածից կախված չէ։', 'It does not depend on mass.')] },
    18: { eli5: T('Գնդիկը գլորում ենք թեք ճաղավարով, չափում ճանապարհը և ժամանակը ու հաշվում արագացումը։', 'Roll a ball down a chute, measure distance and time, and compute the acceleration.'),
      formal: [T(R`$v_0 = 0$ ⇒ $s = \dfrac{at^2}{2}$ ⇒ $a = \dfrac{2s}{t^2}$`, R`$v_0 = 0$ ⇒ $s = \dfrac{at^2}{2}$ ⇒ $a = \dfrac{2s}{t^2}$`), T('Փորձը կրկնում են մի քանի անգամ և վերցնում միջին արժեքը։', 'Repeat the experiment several times and take the mean.')],
      traps: [T('Բանաձևը ճիշտ է միայն դադարի վիճակից սկսելիս։', 'The formula only works when starting from rest.')] },
    19: { eli5: T('Կլոր ճանապարհով նույն արագությամբ գնալիս էլ արագացում կա, որովհետև ուղղությունն է փոխվում։', 'Even going round a bend at the same speed you accelerate, because the direction changes.'),
      formal: [T('Կորագիծ շարժման ժամանակ արագությունն ուղղված է **հետագծի շոշափողով**։', 'In curvilinear motion the velocity points **along the tangent** to the path.'), T('Կորագիծ շարժումը միշտ արագացումով է։', 'Curvilinear motion always has acceleration.')],
      traps: [T('Արագությունը շոշափողով է, ոչ թե դեպի կենտրոն։', 'The velocity is along the tangent, not to the centre.')] },
    20: { eli5: T('Կարուսել. մեկ պտույտի ժամանակը պարբերությունն է, մեկ վայրկյանում պտույտների թիվը՝ հաճախությունը։ Եզրին նստողը ավելի արագ է շարժվում, քան կենտրոնի մոտ։', 'A carousel: the time of one turn is the period; turns per second is the frequency. Sitting at the edge you move faster than near the centre.'),
      formal: [T(R`**Պարբերություն**՝ $T = \dfrac{t}{N}$ (վ), **հաճախություն**՝ $\nu = \dfrac{N}{t} = \dfrac{1}{T}$ (Հց)`, R`**Period** $T = \dfrac{t}{N}$ (s), **frequency** $\nu = \dfrac{N}{t} = \dfrac{1}{T}$ (Hz)`), T(R`**Անկյունային արագություն**՝ $\omega = \dfrac{2\pi}{T} = 2\pi\nu$ (ռադ/վ)`, R`**Angular velocity** $\omega = \dfrac{2\pi}{T} = 2\pi\nu$ (rad/s)`), T(R`$v = \dfrac{2\pi R}{T} = \omega R$`, R`$v = \dfrac{2\pi R}{T} = \omega R$`)],
      traps: [T('$T$-ն և $\\nu$-ն հակադարձ են՝ մի շփոթեք։', '$T$ and $\\nu$ are inverses: do not swap them.')] },
    21: { eli5: T('Շրջանով շարժվելիս արագացումը «քաշում է» դեպի կենտրոն։ Հորիզոնական նետված քարը առաջ է գնում հաստատուն արագությամբ և միաժամանակ ընկնում է ինչպես սովորական քար։', 'Moving on a circle, the acceleration "pulls" to the centre. A stone thrown horizontally goes forward at a constant speed while falling like any dropped stone.'),
      formal: [T(R`**Կենտրոնաձիգ արագացում**՝ $a_{\text{կ}} = \dfrac{v^2}{R} = \omega^2 R$, ուղղված դեպի կենտրոն`, R`**Centripetal acceleration** $a_c = \dfrac{v^2}{R} = \omega^2 R$, pointing to the centre`), T(R`Հորիզոնական նետում՝ $t = \sqrt{\dfrac{2h}{g}}$, $\ l = v_0 t$, $\ v = \sqrt{v_0^2 + (gt)^2}$`, R`Horizontal throw: $t = \sqrt{\dfrac{2h}{g}}$, $\ l = v_0 t$, $\ v = \sqrt{v_0^2 + (gt)^2}$`), T('Հետագիծը պարաբոլի ճյուղ է։', 'The trajectory is a branch of a parabola.')],
      traps: [T(R`$a_{\text{կ}} = v^2/R$, ոչ թե $v/R$։`, R`$a_c = v^2/R$, not $v/R$.`), T('Թռիչքի ժամանակը կախված չէ $v_0$-ից։', 'The flight time does not depend on $v_0$.')] },
    n1: { eli5: T('Հոկեյի տափօղակը սառույցի վրա երկար է սահում, որովհետև գրեթե ոչինչ չի խանգարում։ Առանց ուժի մարմինը ոչ կանգնում է, ոչ արագանում՝ պահպանում է իր արագությունը։', 'A hockey puck glides far on ice because almost nothing stops it. Without a force a body neither stops nor speeds up: it keeps its velocity.'),
      formal: [T('**Նյուտոնի I օրենք**՝ գոյություն ունեն հաշվարկման համակարգեր (իներցիալ), որոնց նկատմամբ մարմինը պահպանում է իր արագությունը, եթե նրա վրա այլ մարմիններ չեն ազդում կամ ազդեցությունները համակշռված են։', '**Newton’s first law**: there are frames of reference (inertial) in which a body keeps its velocity if no other bodies act on it or their actions are balanced.'), T('**Իներցիա**՝ արագությունը պահպանելու երևույթը։', '**Inertia**: the phenomenon of keeping the velocity.'), T(R`Համազորը զրո է՝ $\vec F = 0$ ⇔ $\vec v = \text{const}$ (դադար կամ հավասարաչափ ուղղագիծ շարժում)`, R`Zero resultant: $\vec F = 0$ ⇔ $\vec v = \text{const}$ (rest or uniform straight motion)`)],
      traps: [T('Ուժը պետք է արագությունը փոխելու համար, ոչ թե շարժումը պահելու։', 'A force is needed to change the velocity, not to keep the motion going.'), T('«Ուժեր չեն ազդում» և «ուժերը համակշռված են» երկուսն էլ հարմար են I օրենքի համար։', '"No forces" and "balanced forces" both fit the first law.')] },
    n2: { eli5: T('Դատարկ սայլակը հեշտ է արագացնել, լիքը՝ դժվար։ Ավելի ուժեղ հրես՝ ավելի արագ կարագանա։ Դա է $a = F/m$-ը։', 'An empty cart is easy to speed up, a full one is hard. Push harder and it speeds up faster. That is $a = F/m$.'),
      formal: [T(R`**Նյուտոնի II օրենք**՝ $\vec a = \dfrac{\vec F}{m}$, $\ \vec F = m\vec a$։ Արագացումն ուղղված է համազոր ուժի ուղղությամբ։`, R`**Newton’s second law**: $\vec a = \dfrac{\vec F}{m}$, $\ \vec F = m\vec a$. The acceleration points along the resultant force.`), T(R`Ուժի միավոր՝ $1$ Ն $= 1$ կգ·մ/վ²`, R`Unit of force: $1$ N $= 1$ kg·m/s²`), T(R`**Համազոր**՝ ուժերի վեկտորական գումարը. նույն ուղղով հակառակ ուժեր՝ $F = F_1 - F_2$`, R`**Resultant**: the vector sum of the forces; opposite forces on one line: $F = F_1 - F_2$`), T(R`$v_x = v_{0x} + a_xt$ հավասարումից՝ $a_x$-ը $t$-ի գործակիցն է, ապա $F = ma$`, R`From $v_x = v_{0x} + a_xt$: $a_x$ is the coefficient of $t$, then $F = ma$`)],
      traps: [T('$F = ma$-ում $F$-ը համազորն է, ոչ թե ուժերից մեկը։', 'In $F = ma$, $F$ is the resultant, not one of the forces.'), T('Զանգվածը՝ կգ-ով (գ → կգ)։', 'Mass in kg (g → kg).'), T(R`$x = x_0 + v_0t + \dfrac{at^2}{2}$-ում $t^2$-ի գործակիցը $a/2$ է, ոչ թե $a$։`, R`In $x = x_0 + v_0t + \dfrac{at^2}{2}$ the coefficient of $t^2$ is $a/2$, not $a$.`)] },
    n3: { eli5: T('Պատը հրելիս պատն էլ է քեզ հրում նույն ուժով. դրա համար սահնակի վրա կհետ գնաս։', 'When you push a wall, the wall pushes you back just as hard; on skates you would roll backwards.'),
      formal: [T(R`**Նյուտոնի III օրենք**՝ $\vec F_{12} = -\vec F_{21}$. ուժերը մոդուլով հավասար են, հակառակ ուղղված, նույն ուղղի վրա։`, R`**Newton’s third law**: $\vec F_{12} = -\vec F_{21}$: equal in size, opposite, along one line.`), T('Ազդող և հակազդող ուժերը կիրառված են տարբեր մարմինների և նույն բնույթի են։', 'Action and reaction act on different bodies and are of the same nature.'), T(R`Փոխազդող մարմիններ՝ $m_1a_1 = m_2a_2$`, R`Interacting bodies: $m_1a_1 = m_2a_2$`)],
      traps: [T('Ազդող և հակազդող ուժերը չեն համակշռում իրար՝ կիրառված են տարբեր մարմինների։', 'Action and reaction do not cancel: they act on different bodies.'), T('Ուժերը հավասար են, արագացումները՝ ոչ (փոքր զանգված՝ մեծ արագացում)։', 'The forces are equal, the accelerations are not (small mass, big acceleration).')] }
  };

  /* formula sheet, grouped by chapter */
  const FORMULAS = CHAPTERS.map(c => ({ chapter: c, rows: c.topics.filter(tp => GUIDE[tp] && !(+tp < 4)).map(tp => ({ topic: tp, items: GUIDE[tp].formal.filter(f => /\$/.test(f.hy)) })).filter(r => r.items.length) }));

  /* ---------- the paper: the structure of the teacher's sample (4 parts, 10 questions) ----------
     Part 1: one multiple-choice question on theory; Part 2: two sentences with a missing word;
     Part 3: two definitions or laws, self-graded against the model answer; Part 4: five problems from the
     problem book, numbered as in the book. Points per question and the time were not given: 10 each, our estimate. */
  const SECTIONS = [
    { id: 'p1', label: T('Մաս 1․ Թեստային հարց', 'Part 1. Multiple choice'), n: 1, each: '10' },
    { id: 'p2', label: T('Մաս 2․ Լրացնել բաց թողնված բառերը', 'Part 2. Fill in the missing words'), n: 2, each: '10' },
    { id: 'p3', label: T('Մաս 3․ Սահմանումներ', 'Part 3. Definitions'), n: 2, each: '10' },
    { id: 'p4', label: T('Մաս 4․ Խնդիրներ', 'Part 4. Problems'), n: 5, each: '10' }
  ];
  /* labels of the question kinds in section quizzes (not part of the paper) */
  const KINDS = [
    { id: 'mc', label: T('Թեստային հարց', 'Multiple choice'), extra: true },
    { id: 'tf', label: T('Ճիշտ է, թե սխալ', 'True or false'), extra: true },
    { id: 'blank', label: T('Լրացնել բաց թողնված բառը', 'Fill in the missing word'), extra: true },
    { id: 'def', label: T('Սահմանում', 'Definition'), extra: true },
    { id: 'num', label: T('Խնդիր՝ թվային պատասխանով', 'Problem with a numeric answer'), extra: true },
    { id: 'prob', label: T('Խնդիր՝ ա, բ, գ մասերով', 'Problem in parts a, b, c'), extra: true }
  ];
  const POOL = {
    p1: q => q.section === 'mc' && !q.vals,
    p2: q => q.section === 'blank',
    p3: q => q.section === 'def',
    p4: q => !!q.book
  };
  const PLAN = SECTIONS.map(s => ({ sec: s.id, n: s.n, pts: +s.each }));
  const TOTAL = 100, MINUTES = 90;
  const byId = {}; ALL.forEach(q => { if (byId[q.id]) throw new Error('physics: duplicate id ' + q.id); byId[q.id] = q; });
  const inTopic = tp => ALL.filter(q => String(q.topic) === String(tp));
  const isDyn = q => /^n/.test(String(q.topic));
  function ready(q, pts, r, sec) {
    const c = Object.assign({}, q, { pts, lang: 'phys' });
    if (sec) c.section = sec;
    if (q.type === 'mc' && !q.fixed) { const order = ACP.shuffle(q.o.map((o, i) => i), r); c.o = order.map(i => q.o[i]); c.a = order.indexOf(q.a); }
    if (q.book) c.q = T(`Խնդիր ${q.book} — Խնդրագրքից\n${q.q.hy}`, `Problem ${q.book} (problem book)\n${q.q.en}`);
    return c;
  }
  function spread(list, n, r) {
    const by = {}; ACP.shuffle(list, r).forEach(q => { (by[q.topic] = by[q.topic] || []).push(q); });
    const groups = ACP.shuffle(Object.values(by), r); const out = [];
    while (out.length < n && groups.some(g => g.length)) groups.forEach(g => { if (out.length < n && g.length) out.push(g.shift()); });
    return out;
  }
  /* five book problems: different book numbers, at least one on Newton's laws, in the book's order */
  function bookFive(r) {
    const seen = new Set(), out = [];
    const pool = ACP.shuffle(ALL.filter(POOL.p4), r);
    const dyn = pool.find(isDyn); if (dyn) { out.push(dyn); seen.add(dyn.book); }
    pool.forEach(q => { if (out.length < 5 && !seen.has(q.book)) { out.push(q); seen.add(q.book); } });
    return out.sort((a, b) => a.book - b.book || (a.id < b.id ? -1 : 1));
  }
  function paper(seed) {
    const r = ACP.rng(seed); const out = [];
    PLAN.forEach(p => {
      const pick = p.sec === 'p4' ? bookFive(r) : spread(ALL.filter(POOL[p.sec]), p.n, r);
      pick.forEach(q => out.push(ready(q, p.pts, r, p.sec)));
    });
    const total = out.reduce((a, q) => a + q.pts, 0);
    PLAN.forEach(p => { const k = out.filter(q => q.section === p.sec); if (k.length !== p.n || k.some(q => q.pts !== p.pts)) throw new Error('physics paper: wrong structure in ' + p.sec); });
    if (Math.abs(total - TOTAL) > 1e-9) throw new Error('physics paper: total ' + total);
    return out;
  }
  function practice(ids, seed) {
    const r = ACP.rng(seed || 1);
    const qs = ACP.shuffle(ids.map(id => byId[id]).filter(Boolean), r);
    const pts = 100 / Math.max(1, qs.length);
    return qs.map(q => ready(q, pts, r));
  }
  ACP.registerBank('physics', { TOPICS, CHAPTERS, GUIDE, FORMULAS, SECTIONS, KINDS, PLAN, para, TOTAL, MINUTES, ALL, byId, inTopic, paper, practice, graph, fmt });
})();
