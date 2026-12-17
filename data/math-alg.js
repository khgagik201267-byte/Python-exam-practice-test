/* Math, Part II: algebra (lessons 1–21 and "Պարզեցումներ"). Items are made from templates with
   parameters; every answer is computed here and checked again by tests/math-bank.js (verify()). */
(function () {
  const T = (hy, en) => ({ hy, en }); const R = String.raw;
  const M = ACP.math;
  const nice = M.nice;
  const sgn = n => (n < 0 ? '-' : '+');
  const lin = (c, v) => (c === 0 ? '' : (c === 1 ? v : c === -1 ? '-' + v : c + v)); // 3x, -x, x
  /* a x^2 + b x + c written normally */
  function quad(a, b, c, v) {
    v = v || 'x'; let s = a === 1 ? `${v}^2` : a === -1 ? `-${v}^2` : `${a}${v}^2`;
    if (b) s += ` ${sgn(b)} ${Math.abs(b) === 1 ? '' : Math.abs(b)}${v}`;
    if (c) s += ` ${sgn(c)} ${Math.abs(c)}`;
    return s;
  }
  const fac = r => (r === 0 ? 'x' : r > 0 ? `(x - ${nice(r)})` : `(x + ${nice(-r)})`);

  const MC = [], OPEN = [];
  const mc = (o) => MC.push(Object.assign({ type: 'mc', section: 'amc' }, o));
  const open = (o) => OPEN.push(Object.assign({ type: 'calc', section: 'open', pts: 10 }, o));

  /* ======================= multiple choice ======================= */
  // Lesson 1: integer exponents
  [[3, 2, 2], [4, 2, 1], [5, 3, 2], [1, 1, 1]].forEach(([p, q, r], k) => {
    const e = -p + 4 * q - 2 * r; const v = Math.pow(2, e);
    const show = x => nice(x);
    mc({ id: `a-mc-pow-${k}`, topic: 1, q: T(R`Հաշվեք՝ $\dfrac{2^{-${p}}\cdot 16^{${q}}}{4^{${r}}}$`, R`Compute $\dfrac{2^{-${p}}\cdot 16^{${q}}}{4^{${r}}}$`),
      o: [`$${show(v)}$`, `$${show(1 / v)}$`, `$${show(Math.pow(2, e + 2 * p))}$`, `$-${show(v)}$`], a: 0,
      why: T(R`Ամեն ինչ 2-ի աստիճան. $2^{-${p}}\cdot 2^{${4 * q}}:2^{${2 * r}}=2^{${e}}=${show(v)}$։ $${show(1 / v)}$՝ նշանի սխալ, $${show(Math.pow(2, e + 2 * p))}$՝ $2^{-${p}}$-ը վերցրել են $2^{${p}}$, բացասական պատասխանը՝ «բացասական աստիճան ⇒ բացասական թիվ» սխալից։`,
        R`Write everything as powers of 2: $2^{-${p}}\cdot 2^{${4 * q}}:2^{${2 * r}}=2^{${e}}=${show(v)}$. $${show(1 / v)}$ is a sign error, $${show(Math.pow(2, e + 2 * p))}$ uses $2^{${p}}$ instead of $2^{-${p}}$, the negative one comes from “negative exponent ⇒ negative number”.`),
      verify: () => Math.abs(Math.pow(2, -p) * Math.pow(16, q) / Math.pow(4, r) - v) < 1e-12 });
  });
  // Lesson 5: Vieta
  [[-5, 3], [-7, 4], [3, -2], [-6, 2], [4, 1]].forEach(([b, c], k) => {
    const S = -b, P = c, v = S * S - 2 * P;
    mc({ id: `a-mc-vieta-${k}`, topic: 5, q: T(R`$${quad(1, b, c)} = 0$ հավասարման արմատներն են $x_1$ և $x_2$։ Առանց լուծելու գտեք $x_1^2+x_2^2$։`, R`$x_1$, $x_2$ are the roots of $${quad(1, b, c)} = 0$. Without solving, find $x_1^2+x_2^2$.`),
      o: [`$${v}$`, `$${S * S}$`, `$${S * S + 2 * P}$`, `$${S * S - P}$`], a: 0,
      why: T(R`Վիետ՝ $x_1+x_2=${S}$, $x_1x_2=${P}$։ $x_1^2+x_2^2=(x_1+x_2)^2-2x_1x_2=${S * S}-${2 * P < 0 ? '(' + 2 * P + ')' : 2 * P}=${v}$։ $${S * S}$՝ մոռացել են $-2x_1x_2$-ը, $${S * S + 2 * P}$՝ նշանի սխալ, $${S * S - P}$՝ մոռացել են 2-ը։`,
        R`Vieta: $x_1+x_2=${S}$, $x_1x_2=${P}$. $x_1^2+x_2^2=(x_1+x_2)^2-2x_1x_2=${S * S}-${2 * P < 0 ? '(' + 2 * P + ')' : 2 * P}=${v}$. $${S * S}$ forgets $-2x_1x_2$, $${S * S + 2 * P}$ is a sign error, $${S * S - P}$ forgets the 2.`),
      verify: () => { const d = Math.sqrt(b * b - 4 * c); const x1 = (-b + d) / 2, x2 = (-b - d) / 2; return b * b - 4 * c > 0 && Math.abs(x1 * x1 + x2 * x2 - v) < 1e-9; } });
  });
  // Lessons 9–10: dot product
  [[2, 5, -3, 1], [4, -1, 2, 3], [1, 2, 3, 4], [-2, 3, 4, 5]].forEach(([a1, a2, b1, b2], k) => {
    const v = a1 * b1 + a2 * b2;
    mc({ id: `a-mc-dot-${k}`, topic: 9, q: T(R`$\vec a=\{${a1}; ${a2}\}$, $\vec b=\{${b1}; ${b2}\}$։ Գտեք $\vec a\cdot\vec b$։`, R`$\vec a=\{${a1}; ${a2}\}$, $\vec b=\{${b1}; ${b2}\}$. Find $\vec a\cdot\vec b$.`),
      o: [`$${v}$`, `$${a1 * b1 - a2 * b2}$`, `$${a1 * b2 + a2 * b1}$`, `$${-v}$`], a: 0,
      why: T(R`$\vec a\cdot\vec b=x_1x_2+y_1y_2=${a1}\cdot${b1 < 0 ? '(' + b1 + ')' : b1}+${a2 < 0 ? '(' + a2 + ')' : a2}\cdot${b2}=${v}$։ Սխալներ՝ գումարի փոխարեն տարբերություն, «խաչաձև» բազմապատկում, նշանի սխալ։`, R`$\vec a\cdot\vec b=x_1x_2+y_1y_2=${a1}\cdot${b1 < 0 ? '(' + b1 + ')' : b1}+${a2 < 0 ? '(' + a2 + ')' : a2}\cdot${b2}=${v}$. Mistakes: a difference instead of a sum, “crossed” products, a sign error.`),
      verify: () => v === a1 * b1 + a2 * b2 });
  });
  // Lessons 11–12: parallelogram heights
  [[10, 4, 2], [9, 6, 4], [15, 10, 4], [14, 7, 3]].forEach(([a, b, ha], k) => {
    const hb = a * ha / b;
    mc({ id: `a-mc-height-${k}`, topic: 11, q: T(R`Զուգահեռագծի կողմերն են $a=${a}$ սմ, $b=${b}$ սմ, $h_a=${ha}$ սմ։ Գտեք $h_b$-ն։`, R`A parallelogram has sides $a=${a}$ cm, $b=${b}$ cm and $h_a=${ha}$ cm. Find $h_b$.`),
      o: [`$${nice(hb)}$ սմ`, `$${nice(b * ha / a)}$ սմ`, `$${a * ha}$ սմ`, `$${b * ha}$ սմ`], a: 0,
      why: T(R`$S=a\cdot h_a=b\cdot h_b$ ⇒ $h_b=\frac{${a}\cdot${ha}}{${b}}=${nice(hb)}$։ Սխալներ՝ շրջված հարաբերություն, մակերեսը որպես բարձրություն, $b\cdot h_a$։`, R`$S=a\cdot h_a=b\cdot h_b$ ⇒ $h_b=\frac{${a}\cdot${ha}}{${b}}=${nice(hb)}$. Mistakes: the ratio upside down, the area taken as the height, $b\cdot h_a$.`),
      verify: () => Math.abs(a * ha - b * hb) < 1e-9 });
  });
  // Lesson 5: factoring by grouping
  [[3, 2, 1], [1, 5, 2], [4, 3, 2], [-2, 2, 3]].forEach(([r, a, s], k) => {
    const A = a, B = -(a * r + s), C = r * s; // (x - r)(a x - s)
    const f = (p, q, m) => `(${m === 1 ? '' : m}x ${q >= 0 ? '-' : '+'} ${Math.abs(q)})`;
    const right = `${fac(r)}${f(0, s, a)}`;
    mc({ id: `a-mc-group-${k}`, topic: 5, q: T(R`Վերլուծեք արտադրիչների (խմբավորման եղանակով)՝ $${quad(A, B, C)}$`, R`Factor by grouping: $${quad(A, B, C)}$`),
      o: [`$${right}$`, `$${fac(-r)}${f(0, -s, a)}$`, `$${fac(s)}${f(0, r, a)}$`, `$${fac(r)}${f(0, -s, a)}$`], a: 0,
      why: T(R`$${quad(A, B, C)}$-ում միջին անդամը տրոհում ենք այնպես, որ խմբերն ունենան ընդհանուր արտադրիչ, և ստանում ենք $${right}$։ Ստուգում՝ բացեք փակագծերը։ Մյուս տարբերակները բացելիս ստացվում են այլ եռանդամներ (նշանի կամ թվերի տեղափոխման սխալ)։`, R`Split the middle term so that the groups share a factor: $${right}$. Check by expanding. Expanding the other options gives different trinomials (a sign error or swapped numbers).`),
      verify: () => [-1.3, 0.4, 2.2].every(x => Math.abs((x - r) * (a * x - s) - (A * x * x + B * x + C)) < 1e-9) });
  });
  // Lesson 17: rational exponents
  [[27, 2, 3, 9], [16, 3, 4, 8], [32, 2, 5, 4], [81, 3, 4, 27]].forEach(([b, p, q, v], k) => {
    mc({ id: `a-mc-ratexp-${k}`, topic: 17, q: T(R`Հաշվեք՝ $${b}^{\frac{${p}}{${q}}}$`, R`Compute $${b}^{\frac{${p}}{${q}}}$`),
      o: [`$${v}$`, `$${nice(b * p / q)}$`, `$${nice(Math.round(Math.pow(b, 1 / q)))}$`, `$${nice(1 / v)}$`], a: 0,
      why: T(R`$${b}^{\frac{${p}}{${q}}}=\left(\sqrt[${q}]{${b}}\right)^{${p}}=${Math.round(Math.pow(b, 1 / q))}^{${p}}=${v}$։ Սխալներ՝ բազմապատկել են ցուցիչով, մոռացել են $${p}$ աստիճանը, շրջել են։`, R`$${b}^{\frac{${p}}{${q}}}=\left(\sqrt[${q}]{${b}}\right)^{${p}}=${Math.round(Math.pow(b, 1 / q))}^{${p}}=${v}$. Mistakes: multiplied by the exponent, forgot the power $${p}$, took the reciprocal.`),
      verify: () => Math.abs(Math.pow(b, p / q) - v) < 1e-9 });
  });
  // Lesson 19: logarithm values
  [[2, 32, 3, 27], [3, 81, 2, 8], [5, 25, 2, 16], [2, 64, 3, 9]].forEach(([b1, x1, b2, x2], k) => {
    const v = Math.log(x1) / Math.log(b1) + Math.log(x2) / Math.log(b2);
    const l1 = Math.round(Math.log(x1) / Math.log(b1)), l2 = Math.round(Math.log(x2) / Math.log(b2));
    mc({ id: `a-mc-logv-${k}`, topic: 19, q: T(R`Հաշվեք՝ $\log_{${b1}}${x1}-\log_{${b2}}\frac{1}{${x2}}$`, R`Compute $\log_{${b1}}${x1}-\log_{${b2}}\frac{1}{${x2}}$`),
      o: [`$${l1 + l2}$`, `$${l1 - l2}$`, `$${-(l1 + l2)}$`, `$${l1 * l2}$`], a: 0,
      why: T(R`$\log_{${b1}}${x1}=${l1}$, $\log_{${b2}}\frac{1}{${x2}}=-${l2}$ ⇒ $${l1}-(-${l2})=${l1 + l2}$։ $${l1 - l2}$՝ մոռացել են, որ $\frac{1}{${x2}}$-ի լոգարիթմը բացասական է։`, R`$\log_{${b1}}${x1}=${l1}$, $\log_{${b2}}\frac{1}{${x2}}=-${l2}$ ⇒ $${l1}-(-${l2})=${l1 + l2}$. $${l1 - l2}$ forgets that the log of $\frac{1}{${x2}}$ is negative.`),
      verify: () => Math.abs(Math.log(x1) / Math.log(b1) - Math.log(1 / x2) / Math.log(b2) - (l1 + l2)) < 1e-9 && Math.abs(v - (l1 + l2)) < 1e-9 });
  });
  // Lesson 19: log properties
  [[6, 4, 9, '+', 2], [2, 48, 3, '-', 4], [10, 25, 4, '+', 2], [3, 54, 2, '-', 3]].forEach(([b, x, y, op, v], k) => {
    const L = b === 10 ? R`\lg` : R`\log_{${b}}`;
    const wrong = op === '+' ? x + y : x - y;
    mc({ id: `a-mc-logp-${k}`, topic: 19, q: T(R`Հաշվեք՝ $${L} ${x} ${op} ${L} ${y}$`, R`Compute $${L} ${x} ${op} ${L} ${y}$`),
      o: [`$${v}$`, `$${L} ${wrong}$`, `$${op === '+' ? x * y : nice(x / y)}$`, `$${v + 1}$`], a: 0,
      why: T(R`$${L} ${x} ${op} ${L} ${y} = ${L} ${op === '+' ? x * y : x / y} = ${v}$ (${op === '+' ? 'գումարի' : 'տարբերության'} հատկություն)։ $${L} ${wrong}$՝ գումարել/հանել են արգումենտները, $${op === '+' ? x * y : nice(x / y)}$՝ մոռացել են լոգարիթմը։`,
        R`$${L} ${x} ${op} ${L} ${y} = ${L} ${op === '+' ? x * y : x / y} = ${v}$ (the ${op === '+' ? 'sum' : 'difference'} rule). $${L} ${wrong}$ adds/subtracts the arguments, $${op === '+' ? x * y : nice(x / y)}$ forgets the logarithm.`),
      verify: () => Math.abs((op === '+' ? Math.log(x * y) : Math.log(x / y)) / Math.log(b) - v) < 1e-9 });
  });
  // Lesson 8: midpoint in 3D
  [[[1, -3, 2], [5, 1, -4]], [[-2, 4, 0], [6, 0, 2]], [[3, 3, -1], [-1, 5, 7]]].forEach(([A, B], k) => {
    const m = A.map((x, i) => (x + B[i]) / 2); const h = A.map((x, i) => (B[i] - x) / 2);
    const P = a => `(${a.map(nice).join('; ')})`;
    mc({ id: `a-mc-mid-${k}`, topic: 8, q: T(R`$A${P(A)}$, $B${P(B)}$։ Գտեք $AB$ հատվածի միջնակետը։`, R`$A${P(A)}$, $B${P(B)}$. Find the midpoint of $AB$.`),
      o: [`$${P(m)}$`, `$${P(h)}$`, `$${P(A.map((x, i) => x + B[i]))}$`, `$${P(m.map(x => -x))}$`], a: 0,
      why: T(R`$M=\left(\frac{x_1+x_2}{2};\frac{y_1+y_2}{2};\frac{z_1+z_2}{2}\right)=${P(m)}$։ Սխալներ՝ տարբերության կեսը, մոռացել են բաժանել 2-ի, նշանի սխալ։`, R`$M=\left(\frac{x_1+x_2}{2};\frac{y_1+y_2}{2};\frac{z_1+z_2}{2}\right)=${P(m)}$. Mistakes: half the difference, forgot to divide by 2, a sign error.`),
      verify: () => m.every((x, i) => x === (A[i] + B[i]) / 2) });
  });
  // Lesson 14: circle centre and radius
  [[3, -1, 4], [-2, 5, 3], [1, 2, 6]].forEach(([a, b, r], k) => {
    const D = -2 * a, E = -2 * b, F = a * a + b * b - r * r;
    const eq = `x^2 + y^2 ${sgn(D)} ${Math.abs(D)}x ${sgn(E)} ${Math.abs(E)}y ${F ? sgn(F) + ' ' + Math.abs(F) : ''} = 0`;
    mc({ id: `a-mc-circ-${k}`, topic: 14, q: T(R`Գտեք $${eq}$ շրջանագծի կենտրոնը և շառավիղը։`, R`Find the centre and radius of the circle $${eq}$.`),
      o: [`$(${a}; ${b}),\ R=${r}$`, `$(${-a}; ${-b}),\ R=${r}$`, `$(${a}; ${b}),\ R=${r * r}$`, `$(${D}; ${E}),\ R=${r}$`], a: 0,
      why: T(R`Լրիվ քառակուսի՝ $(x ${sgn(-a)} ${Math.abs(a)})^2+(y ${sgn(-b)} ${Math.abs(b)})^2=${r * r}$ ⇒ կենտրոն $(${a}; ${b})$, $R=${r}$։ Սխալներ՝ կենտրոնի նշանները, $R^2$-ը որպես $R$, գործակիցները որպես կենտրոն։`, R`Complete the squares: $(x ${sgn(-a)} ${Math.abs(a)})^2+(y ${sgn(-b)} ${Math.abs(b)})^2=${r * r}$ ⇒ centre $(${a}; ${b})$, $R=${r}$. Mistakes: the centre's signs, $R^2$ taken as $R$, the coefficients taken as the centre.`),
      verify: () => [0, 1, 2, 3].every(t => { const x = a + r * Math.cos(t), y = b + r * Math.sin(t); return Math.abs(x * x + y * y + D * x + E * y + F) < 1e-9; }) });
  });
  // Lesson 16: n-th roots
  [[27, 16, -1], [8, 81, 1], [64, 625, -1]].forEach(([c3, c4, s], k) => {
    const v = (s < 0 ? -Math.cbrt(c3) : Math.cbrt(c3)) + Math.pow(c4, 0.25);
    const q3 = s < 0 ? `\\sqrt[3]{-${c3}}` : `\\sqrt[3]{${c3}}`;
    mc({ id: `a-mc-root-${k}`, topic: 16, q: T(R`Հաշվեք՝ $${q3}+\sqrt[4]{${c4}}$`, R`Compute $${q3}+\sqrt[4]{${c4}}$`),
      o: [`$${nice(v)}$`, `$${nice(Math.cbrt(c3) + Math.pow(c4, 0.25))}$`.replace(`$${nice(v)}$`, `$${nice(-v)}$`), `$${nice(Math.cbrt(c3) * 3 + Math.pow(c4, 0.25))}$`, `$${nice(c3 / 3 + c4 / 4)}$`], a: 0,
      why: T(R`$${q3}=${nice(s < 0 ? -Math.cbrt(c3) : Math.cbrt(c3))}$ (կենտ աստիճանի արմատը բացասական թվից գոյություն ունի), $\sqrt[4]{${c4}}=${nice(Math.pow(c4, 0.25))}$ ⇒ $${nice(v)}$։ Սխալներ՝ նշանը, արմատի փոխարեն բաժանում։`, R`$${q3}=${nice(s < 0 ? -Math.cbrt(c3) : Math.cbrt(c3))}$ (an odd root of a negative number exists), $\sqrt[4]{${c4}}=${nice(Math.pow(c4, 0.25))}$ ⇒ $${nice(v)}$. Mistakes: the sign, dividing instead of taking the root.`),
      verify: () => Math.abs((s < 0 ? -Math.cbrt(c3) : Math.cbrt(c3)) + Math.pow(c4, 0.25) - v) < 1e-9 });
  });
  // Lesson 18: simple exponential equations
  [[3, 2, -1, 27, 2], [2, 3, 1, 128, 2], [5, 1, 2, 125, 1]].forEach(([b, p, q, N, x], k) => {
    mc({ id: `a-mc-exp-${k}`, topic: 18, q: T(R`Լուծեք՝ $${b}^{${lin(p, 'x')}${q < 0 ? q : '+' + q}}=${N}$`, R`Solve $${b}^{${lin(p, 'x')}${q < 0 ? q : '+' + q}}=${N}$`),
      o: [`$${nice(x)}$`, `$${nice((Math.round(Math.log(N) / Math.log(b)) + q) / p)}$`, `$${nice(N / b / p)}$`, `$${nice(Math.round(Math.log(N) / Math.log(b)))}$`], a: 0,
      why: T(R`$${N}=${b}^{${Math.round(Math.log(N) / Math.log(b))}}$ ⇒ $${lin(p, 'x')}${q < 0 ? q : '+' + q}=${Math.round(Math.log(N) / Math.log(b))}$ ⇒ $x=${nice(x)}$։ Սխալներ՝ $${q}$-ը տեղափոխել են առանց նշանը փոխելու, բաժանել են հիմքի վրա, մոռացել են ցուցիչի հավասարումը լուծել։`, R`$${N}=${b}^{${Math.round(Math.log(N) / Math.log(b))}}$ ⇒ $${lin(p, 'x')}${q < 0 ? q : '+' + q}=${Math.round(Math.log(N) / Math.log(b))}$ ⇒ $x=${nice(x)}$. Mistakes: moved $${q}$ without changing its sign, divided by the base, did not solve for $x$.`),
      verify: () => Math.abs(Math.pow(b, p * x + q) - N) < 1e-9 });
  });
  // Lesson 20: domain of a log sum
  [[3, 7], [-2, 4], [1, 6]].forEach(([a, b], k) => {
    mc({ id: `a-mc-dom-${k}`, topic: 20, q: T(R`Գտեք $y=\log_2${fac(a)}+\log_2(${b}-x)$ ֆունկցիայի որոշման տիրույթը։`, R`Find the domain of $y=\log_2${fac(a)}+\log_2(${b}-x)$.`),
      o: [`$(${a}; ${b})$`, `$[${a}; ${b}]$`, R`$(-\infty; ${a})\cup(${b}; +\infty)$`, R`$(${b}; +\infty)$`], a: 0,
      why: T(R`Լոգարիթմի արգումենտը դրական է՝ $x ${a < 0 ? '+ ' + -a : '- ' + a} > 0$ և $${b}-x>0$ ⇒ $${a}<x<${b}$։ Ծայրակետերը չեն մտնում (արգումենտը 0 չի կարող լինել)։`, R`Each argument must be positive: $x ${a < 0 ? '+ ' + -a : '- ' + a} > 0$ and $${b}-x>0$ ⇒ $${a}<x<${b}$. The endpoints are excluded (an argument cannot be 0).`),
      verify: () => a < b });
  });
  // Lesson 2: remainder (Bézout)
  [[[1, -2, 0, 5], 2], [[2, 0, -3, 1], -1], [[1, 3, -1, -4], 1]].forEach(([c, a], k) => {
    const P = x => c.reduce((s, ci) => s * x + ci, 0); const v = P(a);
    const poly = c.map((ci, i) => { const p = 3 - i; if (!ci) return ''; const coef = Math.abs(ci) === 1 && p ? '' : Math.abs(ci); return `${i ? (ci < 0 ? ' - ' : ' + ') : ci < 0 ? '-' : ''}${coef}${p ? 'x' : ''}${p > 1 ? '^' + p : ''}`; }).join('');
    mc({ id: `a-mc-bezout-${k}`, topic: 2, q: T(R`Գտեք $P(x)=${poly}$ բազմանդամը $${fac(a)}$-ի բաժանելիս ստացվող մնացորդը։`, R`Find the remainder when $P(x)=${poly}$ is divided by $${fac(a)}$.`),
      o: [`$${v}$`, `$${P(-a)}$`, `$${c[3]}$`, `$0$`].map((s, i, arr) => (i > 0 && arr.indexOf(s) < i ? `$${v + 10}$` : s)), a: 0,
      why: T(R`Բեզուի թեորեմ՝ մնացորդը $P(${a})=${v}$ է։ $P(${-a})$՝ նշանի սխալ, ազատ անդամը մնացորդ չէ։`, R`Bézout: the remainder is $P(${a})=${v}$. $P(${-a})$ is a sign error; the constant term is not the remainder.`),
      verify: () => P(a) === v });
  });

  /* ======================= open exercises (type the final answer) ======================= */
  // Simplify and evaluate (homework "Պարզեցումներ"): substitute t = root of x, factor, cancel.
  const SIMP = [
    { f: x => (x * Math.sqrt(x) - 8) / (Math.sqrt(x) - 2) - 2 * Math.sqrt(x), g: x => x + 4, tex: R`\dfrac{x\sqrt{x}-8}{\sqrt{x}-2}-2\sqrt{x}`, xs: [9, 7],
      st: [R`t=\sqrt{x},\ x\sqrt x=t^3`, R`\dfrac{t^3-8}{t-2}=\dfrac{(t-2)(t^2+2t+4)}{t-2}=t^2+2t+4`, R`t^2+2t+4-2t=t^2+4=x+4`] },
    { f: x => (x - 1) / (Math.cbrt(x * x) + Math.cbrt(x) + 1) + 1, g: x => Math.cbrt(x), tex: R`\dfrac{x-1}{\sqrt[3]{x^2}+\sqrt[3]{x}+1}+1`, xs: [27, 8],
      st: [R`t=\sqrt[3]{x},\ x=t^3`, R`\dfrac{t^3-1}{t^2+t+1}=\dfrac{(t-1)(t^2+t+1)}{t^2+t+1}=t-1`, R`t-1+1=t=\sqrt[3]{x}`] },
    { f: x => ((Math.sqrt(x) + 2) / (Math.sqrt(x) - 2) - (Math.sqrt(x) - 2) / (Math.sqrt(x) + 2)) * (x - 4) / Math.sqrt(x), g: () => 8, tex: R`\left(\dfrac{\sqrt{x}+2}{\sqrt{x}-2}-\dfrac{\sqrt{x}-2}{\sqrt{x}+2}\right)\cdot\dfrac{x-4}{\sqrt{x}}`, xs: [7, 11],
      st: [R`t=\sqrt{x}`, R`\dfrac{(t+2)^2-(t-2)^2}{t^2-4}=\dfrac{8t}{t^2-4}`, R`\dfrac{8t}{t^2-4}\cdot\dfrac{t^2-4}{t}=8`] },
    { f: x => (x * Math.sqrt(x) + 1) / (Math.sqrt(x) + 1) + Math.sqrt(x), g: x => x + 1, tex: R`\dfrac{x\sqrt{x}+1}{\sqrt{x}+1}+\sqrt{x}`, xs: [16, 5],
      st: [R`t=\sqrt{x}`, R`\dfrac{t^3+1}{t+1}=\dfrac{(t+1)(t^2-t+1)}{t+1}=t^2-t+1`, R`t^2-t+1+t=t^2+1=x+1`] },
    { f: x => (Math.cbrt(x * x) - 1) / (Math.cbrt(x) - 1) - Math.cbrt(x), g: () => 1, tex: R`\dfrac{\sqrt[3]{x^2}-1}{\sqrt[3]{x}-1}-\sqrt[3]{x}`, xs: [5],
      st: [R`t=\sqrt[3]{x}`, R`\dfrac{t^2-1}{t-1}=t+1`, R`t+1-t=1`] },
    { f: x => (x + 1) / (Math.cbrt(x) + 1) + Math.cbrt(x) * (1 + 0) - Math.cbrt(x * x), g: () => 1, tex: R`\dfrac{x+1}{\sqrt[3]{x}+1}+\sqrt[3]{x}-\sqrt[3]{x^2}`, xs: [6, 10],
      st: [R`t=\sqrt[3]{x},\ x+1=t^3+1=(t+1)(t^2-t+1)`, R`\dfrac{(t+1)(t^2-t+1)}{t+1}=t^2-t+1`, R`t^2-t+1+t-t^2=1`] }
  ];
  SIMP.forEach((s, j) => s.xs.forEach((x, k) => {
    const v = s.g(x);
    open({ id: `a-op-simp-${j}-${k}`, topic: 'simp', q: T(R`Պարզեցրեք արտահայտությունը և հաշվեք դրա արժեքը, երբ $x=${x}$՝ $$${s.tex}$$`, R`Simplify the expression and find its value at $x=${x}$: $$${s.tex}$$`),
      ans: { kind: 'num', v }, tex: nice(v), plain: M.plain(v),
      sol: s.st.map(z => T(`$${z}$`, `$${z}$`)).concat([T(R`Տեղադրում ենք $x=${x}$՝ պատասխան $${nice(v)}$։`, R`Put $x=${x}$: the answer is $${nice(v)}$.`)]),
      verify: () => Math.abs(s.f(x) - v) < 1e-9 });
  }));
  // Log equations: log_b(x - m) + log_b(x + m) = k
  [[2, 1, 3], [3, 4, 2], [2, 3, 4], [2, 6, 6]].forEach(([b, m, k], j) => {
    const x = Math.sqrt(Math.pow(b, k) + m * m);
    open({ id: `a-op-log1-${j}`, topic: 20, q: T(R`Լուծեք հավասարումը՝ $\log_{${b}}(x-${m})+\log_{${b}}(x+${m})=${k}$`, R`Solve $\log_{${b}}(x-${m})+\log_{${b}}(x+${m})=${k}$`),
      ans: { kind: 'set', v: [x] }, tex: R`x=${nice(x)}`, plain: M.plain(x),
      sol: [T(R`ՈԹ (որոշման տիրույթ)՝ $x-${m}>0$ և $x+${m}>0$ ⇒ $x>${m}$։`, R`Domain: $x-${m}>0$ and $x+${m}>0$ ⇒ $x>${m}$.`),
        T(R`Գումարի հատկություն՝ $\log_{${b}}\big((x-${m})(x+${m})\big)=${k}$ ⇒ $x^2-${m * m}=${Math.pow(b, k)}$։`, R`Sum rule: $\log_{${b}}\big((x-${m})(x+${m})\big)=${k}$ ⇒ $x^2-${m * m}=${Math.pow(b, k)}$.`),
        T(R`$x^2=${Math.pow(b, k) + m * m}$ ⇒ $x=\pm${nice(x)}$։`, R`$x^2=${Math.pow(b, k) + m * m}$ ⇒ $x=\pm${nice(x)}$.`),
        T(R`$x=-${nice(x)}$-ը ՈԹ-ին չի պատկանում ⇒ պատասխան՝ $x=${nice(x)}$։`, R`$x=-${nice(x)}$ is outside the domain ⇒ answer: $x=${nice(x)}$.`)],
      verify: () => x > m && Math.abs(Math.log((x - m) * (x + m)) / Math.log(b) - k) < 1e-9 && !(-x > m) });
  });
  // Log equations: quadratic in log_a x
  [[3, 2, -1], [2, 3, 1], [5, 1, -2]].forEach(([a, p, q], j) => {
    const S = p + q, P = p * q; const xs = [Math.pow(a, p), Math.pow(a, q)];
    const L = R`\log_{${a}}`;
    open({ id: `a-op-log2-${j}`, topic: 20, q: T(R`Լուծեք՝ $${L}^2 x ${S >= 0 ? '-' : '+'} ${Math.abs(S) === 1 ? '' : Math.abs(S)}${L} x ${P >= 0 ? '+' : '-'} ${Math.abs(P)} = 0$`, R`Solve $${L}^2 x ${S >= 0 ? '-' : '+'} ${Math.abs(S) === 1 ? '' : Math.abs(S)}${L} x ${P >= 0 ? '+' : '-'} ${Math.abs(P)} = 0$`),
      ans: { kind: 'set', v: xs }, tex: xs.map(nice).join(';\\ '), plain: xs.map(M.plain).join(', '),
      sol: [T(R`ՈԹ՝ $x>0$։ Նշանակում՝ $t=${L} x$։`, R`Domain: $x>0$. Let $t=${L} x$.`),
        T(R`$t^2 ${S >= 0 ? '-' : '+'} ${Math.abs(S)}t ${P >= 0 ? '+' : '-'} ${Math.abs(P)} = 0$ ⇒ Վիետ՝ $t_1=${p}$, $t_2=${q}$։`, R`$t^2 ${S >= 0 ? '-' : '+'} ${Math.abs(S)}t ${P >= 0 ? '+' : '-'} ${Math.abs(P)} = 0$ ⇒ Vieta: $t_1=${p}$, $t_2=${q}$.`),
        T(R`$x=${a}^{${p}}=${nice(xs[0])}$, $x=${a}^{${q}}=${nice(xs[1])}$, երկուսն էլ դրական են։`, R`$x=${a}^{${p}}=${nice(xs[0])}$, $x=${a}^{${q}}=${nice(xs[1])}$; both are positive.`)],
      verify: () => xs.every(x => { const l = Math.log(x) / Math.log(a); return x > 0 && Math.abs(l * l - S * l + P) < 1e-9; }) });
  });
  // Log equations with an extra root that fails the domain
  [[1, 5, 2], [2, 6, 3], [1, 4, 3]].forEach(([r1, r2, t], j) => {
    const s = r1 + r2 - t, u = r1 * r2; const c = [2, 3, 7][j];
    const lhs = x => x * x - s * x, rhs = x => t * x - u;
    open({ id: `a-op-log3-${j}`, topic: 20, q: T(R`Լուծեք՝ $\log_{${c}}(x^2-${s}x)=\log_{${c}}(${t}x-${u})$`, R`Solve $\log_{${c}}(x^2-${s}x)=\log_{${c}}(${t}x-${u})$`),
      ans: { kind: 'set', v: [r2] }, tex: R`x=${r2}`, plain: String(r2),
      sol: [T(R`ՈԹ՝ $x^2-${s}x>0$ և $${t}x-${u}>0$։`, R`Domain: $x^2-${s}x>0$ and $${t}x-${u}>0$.`),
        T(R`Արգումենտները հավասար են՝ $x^2-${s}x=${t}x-${u}$ ⇒ $${quad(1, -(s + t), u)}=0$ ⇒ $x_1=${r1}$, $x_2=${r2}$։`, R`Equal arguments: $x^2-${s}x=${t}x-${u}$ ⇒ $${quad(1, -(s + t), u)}=0$ ⇒ $x_1=${r1}$, $x_2=${r2}$.`),
        T(R`Ստուգում՝ $x=${r1}$ դեպքում $${t}\cdot${r1}-${u}=${rhs(r1)}<0$ ⇒ կողմնակի արմատ է։ $x=${r2}$՝ $${lhs(r2)}>0$ ⇒ պատասխան $x=${r2}$։`, R`Check: at $x=${r1}$, $${t}\cdot${r1}-${u}=${rhs(r1)}<0$ ⇒ extraneous. At $x=${r2}$ both sides are $${lhs(r2)}>0$ ⇒ answer $x=${r2}$.`)],
      verify: () => Math.abs(lhs(r1) - rhs(r1)) < 1e-9 && Math.abs(lhs(r2) - rhs(r2)) < 1e-9 && (lhs(r1) <= 0 || rhs(r1) <= 0) && lhs(r2) > 0 && rhs(r2) > 0 });
  });
  // Exponential: a^{2x} - S a^x + P = 0
  [[2, 1, 2], [3, 0, 2], [2, 1, 3]].forEach(([a, m, n], j) => {
    const p = Math.pow(a, m), q = Math.pow(a, n), S = p + q, P = p * q;
    open({ id: `a-op-exp1-${j}`, topic: 18, q: T(R`Լուծեք՝ $${a * a}^x-${S}\cdot ${a}^x+${P}=0$`, R`Solve $${a * a}^x-${S}\cdot ${a}^x+${P}=0$`),
      ans: { kind: 'set', v: [m, n] }, tex: `${m};\\ ${n}`, plain: `${m}, ${n}`,
      sol: [T(R`$${a * a}^x=(${a}^x)^2$։ Նշանակում՝ $t=${a}^x>0$։`, R`$${a * a}^x=(${a}^x)^2$. Let $t=${a}^x>0$.`),
        T(R`$t^2-${S}t+${P}=0$ ⇒ $t_1=${p}$, $t_2=${q}$ (երկուսն էլ դրական)։`, R`$t^2-${S}t+${P}=0$ ⇒ $t_1=${p}$, $t_2=${q}$ (both positive).`),
        T(R`$${a}^x=${p}$ ⇒ $x=${m}$; $${a}^x=${q}$ ⇒ $x=${n}$։`, R`$${a}^x=${p}$ ⇒ $x=${m}$; $${a}^x=${q}$ ⇒ $x=${n}$.`)],
      verify: () => [m, n].every(x => Math.abs(Math.pow(a * a, x) - S * Math.pow(a, x) + P) < 1e-9) });
  });
  // Exponential: a^{x+k} + a^x = N
  [[2, 2, 40], [3, 1, 36], [5, 1, 150]].forEach(([a, k, N], j) => {
    const x = Math.round(Math.log(N / (Math.pow(a, k) + 1)) / Math.log(a));
    open({ id: `a-op-exp2-${j}`, topic: 18, q: T(R`Լուծեք՝ $${a}^{x+${k}}+${a}^x=${N}$`, R`Solve $${a}^{x+${k}}+${a}^x=${N}$`),
      ans: { kind: 'set', v: [x] }, tex: `x=${x}`, plain: String(x),
      sol: [T(R`Ընդհանուր արտադրիչ՝ $${a}^x(${a}^{${k}}+1)=${N}$ ⇒ $${a}^x\cdot ${Math.pow(a, k) + 1}=${N}$։`, R`Common factor: $${a}^x(${a}^{${k}}+1)=${N}$ ⇒ $${a}^x\cdot ${Math.pow(a, k) + 1}=${N}$.`),
        T(R`$${a}^x=${N / (Math.pow(a, k) + 1)}=${a}^{${x}}$ ⇒ $x=${x}$։`, R`$${a}^x=${N / (Math.pow(a, k) + 1)}=${a}^{${x}}$ ⇒ $x=${x}$.`)],
      verify: () => Math.abs(Math.pow(a, x + k) + Math.pow(a, x) - N) < 1e-9 });
  });
  // Exponential with a rejected negative t
  [[2, 4, -3], [3, 3, -1]].forEach(([a, p, q], j) => {
    const x = Math.round(Math.log(p) / Math.log(a)), S = p + q, P = p * q; // t^2 - S t + P = 0, P < 0
    const mid = S === 1 ? `${a}^x` : `${S}\\cdot ${a}^x`, midT = S === 1 ? 't' : `${S}t`;
    const eq = `${a * a}^x - ${mid} - ${-P} = 0`;
    open({ id: `a-op-exp3-${j}`, topic: 18, q: T(`Լուծեք՝ $${eq}$`, `Solve $${eq}$`),
      ans: { kind: 'set', v: [x] }, tex: `x=${x}`, plain: String(x),
      sol: [T(R`$t=${a}^x>0$ ⇒ $t^2-${midT}-${-P}=0$ ⇒ $t_1=${p}$, $t_2=${q}$։`, R`$t=${a}^x>0$ ⇒ $t^2-${midT}-${-P}=0$ ⇒ $t_1=${p}$, $t_2=${q}$.`),
        T(R`$t=${q}<0$ չի կարող լինել ($${a}^x>0$) ⇒ մնում է $${a}^x=${p}$ ⇒ $x=${x}$։`, R`$t=${q}<0$ is impossible ($${a}^x>0$) ⇒ only $${a}^x=${p}$ ⇒ $x=${x}$.`)],
      verify: () => Math.abs(Math.pow(a * a, x) - S * Math.pow(a, x) + P) < 1e-9 && q < 0 });
  });
  // Circle equation
  [[2, -3, 5], [-1, 4, 3], [-2, -5, 6], [4, 1, 2]].forEach(([a, b, r], j) => {
    const D = -2 * a, E = -2 * b, F = a * a + b * b - r * r;
    const eq = `x^2 + y^2 ${sgn(D)} ${Math.abs(D)}x ${sgn(E)} ${Math.abs(E)}y ${F ? sgn(F) + ' ' + Math.abs(F) : ''} = 0`;
    open({ id: `a-op-circ-${j}`, topic: 14, q: T(R`Գտեք $${eq}$ շրջանագծի կենտրոնի կոորդինատները և շառավիղը։ Գրեք՝ $(a, b), R$։`, R`Find the centre and radius of $${eq}$. Write $(a, b), R$.`),
      ans: { kind: 'list', v: [a, b, r] }, tex: R`(${a};\ ${b}),\ R=${r}`, plain: `(${a}, ${b}), ${r}`,
      sol: [T(R`Խմբավորում՝ $(x^2 ${sgn(D)} ${Math.abs(D)}x)+(y^2 ${sgn(E)} ${Math.abs(E)}y)=${-F}$։`, R`Group: $(x^2 ${sgn(D)} ${Math.abs(D)}x)+(y^2 ${sgn(E)} ${Math.abs(E)}y)=${-F}$.`),
        T(R`Լրիվ քառակուսիներ՝ $(x ${sgn(-a)} ${Math.abs(a)})^2-${a * a}+(y ${sgn(-b)} ${Math.abs(b)})^2-${b * b}=${-F}$։`, R`Complete the squares: $(x ${sgn(-a)} ${Math.abs(a)})^2-${a * a}+(y ${sgn(-b)} ${Math.abs(b)})^2-${b * b}=${-F}$.`),
        T(R`$(x ${sgn(-a)} ${Math.abs(a)})^2+(y ${sgn(-b)} ${Math.abs(b)})^2=${r * r}$ ⇒ կենտրոն $(${a};\ ${b})$, $R=${r}$։`, R`$(x ${sgn(-a)} ${Math.abs(a)})^2+(y ${sgn(-b)} ${Math.abs(b)})^2=${r * r}$ ⇒ centre $(${a};\ ${b})$, $R=${r}$.`)],
      verify: () => [0.3, 1.7, 4].every(t => { const x = a + r * Math.cos(t), y = b + r * Math.sin(t); return Math.abs(x * x + y * y + D * x + E * y + F) < 1e-9; }) });
  });

  /* Interval method: factors [{r, k, den, tex}], relation. Returns the solution as intervals. */
  function solveRational(fs, rel) {
    const sign = x => fs.reduce((s, f) => s * Math.pow(Math.sign(x - f.r), f.k), 1);
    const ok = v => (rel === '<' ? v < 0 : rel === '<=' ? v <= 0 : rel === '>' ? v > 0 : v >= 0);
    const cs = Array.from(new Set(fs.map(f => f.r))).sort((a, b) => a - b);
    const denZero = c => fs.some(f => f.den && f.r === c);
    const pieces = []; // {a, b, inc} open intervals and points
    const pts = [-Infinity].concat(cs, [Infinity]);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1]; const mid = !isFinite(a) ? b - 1 : !isFinite(b) ? a + 1 : (a + b) / 2;
      pieces.push({ a, b, inc: ok(sign(mid)) });
      if (i < cs.length) pieces.push({ a: b, b, pt: true, inc: !denZero(b) && ok(0) });
    }
    const out = []; let cur = null;
    pieces.forEach(p => {
      if (p.inc) { if (!cur) cur = { a: p.a, lc: !!p.pt, b: p.b, rc: !!p.pt }; else { cur.b = p.b; cur.rc = !!p.pt; } }
      else if (cur) { out.push(cur); cur = null; }
    });
    if (cur) out.push(cur);
    return out;
  }
  const ivTex = iv => iv.length ? iv.map(p => p.a === p.b ? `\\{${nice(p.a)}\\}` : `${p.lc ? '[' : '('}${isFinite(p.a) ? nice(p.a) : '-\\infty'};\\ ${isFinite(p.b) ? nice(p.b) : '+\\infty'}${p.rc ? ']' : ')'}`).join(R` \cup `) : R`\varnothing`;
  const ivPlain = iv => iv.length ? iv.map(p => p.a === p.b ? `{${M.plain(p.a)}}` : `${p.lc ? '[' : '('}${isFinite(p.a) ? M.plain(p.a) : '-∞'}, ${isFinite(p.b) ? M.plain(p.b) : '+∞'}${p.rc ? ']' : ')'}`).join(' ∪ ') : '∅';
  const RELTEX = { '<': '<', '<=': R`\le`, '>': '>', '>=': R`\ge` };
  const INEQ = [
    [[{ r: 1, k: 2 }, { r: -4, k: 1 }], [{ r: 3, k: 3 }], '<='],
    [[{ r: -2, k: 1 }, { r: 5, k: 1 }], [{ r: 1, k: 1 }], '>='],
    [[{ r: 4, k: 2 }, { r: -1, k: 1 }], [{ r: -3, k: 1 }], '<'],
    [[{ r: 0, k: 2 }, { r: 3, k: 1 }], [{ r: -2, k: 1 }, { r: 6, k: 1 }], '<='],
    [[{ r: 3, k: 1 }, { r: -3, k: 1 }], [{ r: 1, k: 2 }], '>='],
    [[{ r: 0.5, k: 1, tex: '(2x - 1)' }, { r: -3, k: 1 }], [{ r: 4, k: 1 }], '>']
  ];
  INEQ.forEach(([num, den, rel], j) => {
    const fs = num.map(f => Object.assign({ den: false }, f)).concat(den.map(f => Object.assign({ den: true }, f)));
    const ft = f => (f.tex || fac(f.r)) + (f.k > 1 ? `^{${f.k}}` : '');
    const tex = R`\dfrac{${num.map(ft).join('')}}{${den.map(ft).join('')}} ${RELTEX[rel]} 0`;
    const iv = solveRational(fs, rel);
    const zeros = Array.from(new Set(fs.map(f => f.r))).sort((a, b) => a - b);
    const even = fs.filter(f => f.k % 2 === 0).map(f => nice(f.r));
    open({ id: `a-op-ineq-${j}`, topic: 6, q: T(R`Լուծեք անհավասարումը միջակայքերի եղանակով՝ $$${tex}$$`, R`Solve by the interval method: $$${tex}$$`),
      ans: { kind: 'interval', v: iv }, tex: ivTex(iv), plain: ivPlain(iv),
      sol: [T(R`Համարիչի զրոները՝ $${num.map(f => nice(f.r)).join(';\\ ')}$, հայտարարի զրոները՝ $${den.map(f => nice(f.r)).join(';\\ ')}$ (դրանք միշտ դատարկ կետեր են)։`, R`Zeros of the numerator: $${num.map(f => nice(f.r)).join(';\\ ')}$; zeros of the denominator: $${den.map(f => nice(f.r)).join(';\\ ')}$ (always open points).`),
        T(R`Կետերը թվային առանցքի վրա՝ $${zeros.map(nice).join(' < ')}$։ Աջ միջակայքում նշանը $+$ է։` + (even.length ? R` Զույգ աստիճանի արտադրիչներ ($${even.join(';\\ ')}$) ⇒ այդ կետով անցնելիս նշանը չի փոխվում։` : ''),
          R`Points on the number line: $${zeros.map(nice).join(' < ')}$. The sign on the right is $+$.` + (even.length ? R` Even powers ($${even.join(';\\ ')}$) ⇒ the sign does not change there.` : '')),
        T(R`${rel.includes('=') ? 'Ոչ խիստ անհավասարում՝ համարիչի զրոները մտնում են։ ' : 'Խիստ անհավասարում՝ զրոները չեն մտնում։ '}Պատասխան՝ $${ivTex(iv)}$։`, R`${rel.includes('=') ? 'Non-strict: the numerator zeros are included. ' : 'Strict: the zeros are not included. '}Answer: $${ivTex(iv)}$.`)],
      fs, rel, verify: () => true });
  });
  // Systems of inequalities: linear and quadratic
  [[[2, -1, 1, 1], [2, 5], '<='], [[5, 3, 2, 9], [2, 7], '<'], [[3, -4, 1, 2], [1, 6], '<=']].forEach(([[a, b, c, d], [r1, r2], rel], j) => {
    // a x + b (>= or >) c x + d  ->  x >= (d - b)/(a - c);  x^2 - (r1+r2)x + r1 r2 (rel) 0  ->  between roots
    const strict = rel === '<'; const x0 = (d - b) / (a - c);
    const lo = Math.max(x0, r1); const loClosed = x0 > r1 ? !strict : (x0 === r1 ? !strict : !strict);
    const iv = [{ a: lo, b: r2, lc: loClosed, rc: !strict }];
    const ge = strict ? '>' : R`\ge`;
    open({ id: `a-op-sys-${j}`, topic: 7, q: T(R`Լուծեք համակարգը՝ $\begin{cases} ${lin(a, 'x')} ${b < 0 ? '-' : '+'} ${Math.abs(b)} ${ge} ${lin(c, 'x')} ${d < 0 ? '-' : '+'} ${Math.abs(d)} \\ ${quad(1, -(r1 + r2), r1 * r2)} ${RELTEX[rel]} 0 \end{cases}$`,
        R`Solve the system $\begin{cases} ${lin(a, 'x')} ${b < 0 ? '-' : '+'} ${Math.abs(b)} ${ge} ${lin(c, 'x')} ${d < 0 ? '-' : '+'} ${Math.abs(d)} \\ ${quad(1, -(r1 + r2), r1 * r2)} ${RELTEX[rel]} 0 \end{cases}$`),
      ans: { kind: 'interval', v: iv }, tex: ivTex(iv), plain: ivPlain(iv),
      sol: [T(R`Առաջինից՝ $${lin(a - c, 'x')} ${ge} ${d - b}$ ⇒ $x ${ge} ${nice(x0)}$։`, R`From the first: $${lin(a - c, 'x')} ${ge} ${d - b}$ ⇒ $x ${ge} ${nice(x0)}$.`),
        T(R`Երկրորդի արմատները՝ $${r1}$ և $${r2}$ ⇒ $x\in${strict ? '(' : '['}${r1};\ ${r2}${strict ? ')' : ']'}$։`, R`Roots of the second: $${r1}$ and $${r2}$ ⇒ $x\in${strict ? '(' : '['}${r1};\ ${r2}${strict ? ')' : ']'}$.`),
        T(R`Հատում՝ $${ivTex(iv)}$։`, R`Intersection: $${ivTex(iv)}$.`)],
      verify: () => [lo - 0.01, lo + 0.01, (lo + r2) / 2, r2 - 0.01, r2 + 0.01, lo, r2].every(x => {
        const s1 = strict ? a * x + b > c * x + d : a * x + b >= c * x + d - 1e-12; const qv = x * x - (r1 + r2) * x + r1 * r2; const s2 = strict ? qv < 0 : qv <= 1e-12;
        const inIv = (x > lo || (x === lo && loClosed)) && (x < r2 || (x === r2 && !strict)); return (s1 && s2) === inIv; }) });
  });
  // Horner: cubic with integer roots, one root given
  [[1, -2, 4], [2, -1, 3], [-1, 3, -4]].forEach(([r1, r2, r3], j) => {
    const c = [1, -(r1 + r2 + r3), r1 * r2 + r1 * r3 + r2 * r3, -r1 * r2 * r3];
    const poly = c.map((ci, i) => { const p = 3 - i; if (!ci) return ''; const coef = Math.abs(ci) === 1 && p ? '' : Math.abs(ci); return `${i ? (ci < 0 ? ' - ' : ' + ') : ''}${coef}${p ? 'x' : ''}${p > 1 ? '^' + p : ''}`; }).join('');
    const q = [c[0]]; for (let i = 1; i < 4; i++) q.push(q[i - 1] * r1 + c[i]);
    open({ id: `a-op-horner-${j}`, topic: 2, q: T(R`Հորների սխեմայով բաժանեք $P(x)=${poly}$ բազմանդամը $${fac(r1)}$-ի և գտեք $P(x)=0$ հավասարման բոլոր արմատները։`, R`Use Horner’s scheme to divide $P(x)=${poly}$ by $${fac(r1)}$ and find all roots of $P(x)=0$.`),
      ans: { kind: 'set', v: [r1, r2, r3] }, tex: [r1, r2, r3].sort((a, b) => a - b).join(';\\ '), plain: [r1, r2, r3].join(', '),
      sol: [T(R`Հորների սխեմա ($a=${r1}$)՝ $\begin{array}{c|cccc} & ${c.join(' & ')} \\ \hline ${r1} & ${q.join(' & ')} \end{array}$`, R`Horner’s scheme ($a=${r1}$): $\begin{array}{c|cccc} & ${c.join(' & ')} \\ \hline ${r1} & ${q.join(' & ')} \end{array}$`),
        T(R`Մնացորդը $${q[3]}$ է ⇒ $P(x)=${fac(r1)}(${quad(q[0], q[1], q[2])})$։`, R`The remainder is $${q[3]}$ ⇒ $P(x)=${fac(r1)}(${quad(q[0], q[1], q[2])})$.`),
        T(R`$${quad(q[0], q[1], q[2])}=0$ ⇒ Վիետ՝ $x=${r2}$, $x=${r3}$։ Արմատներ՝ $${[r1, r2, r3].join(';\\ ')}$։`, R`$${quad(q[0], q[1], q[2])}=0$ ⇒ Vieta: $x=${r2}$, $x=${r3}$. Roots: $${[r1, r2, r3].join(';\\ ')}$.`)],
      verify: () => q[3] === 0 && [r1, r2, r3].every(x => c.reduce((s, ci) => s * x + ci, 0) === 0) });
  });
  // Coordinates in space: distance and midpoint
  [[[1, 2, -3], [3, -2, 1]], [[-1, 0, 4], [3, 4, 2]]].forEach(([A, B], j) => {
    const d = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]); const P = a => `(${a.join(';\\ ')})`;
    open({ id: `a-op-dist-${j}`, topic: 8, q: T(R`$A${P(A)}$, $B${P(B)}$։ Գտեք $|AB|$-ն։`, R`$A${P(A)}$, $B${P(B)}$. Find $|AB|$.`),
      ans: { kind: 'num', v: d }, tex: nice(d), plain: M.plain(d),
      sol: [T(R`$|AB|=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}=\sqrt{${(B[0] - A[0]) ** 2}+${(B[1] - A[1]) ** 2}+${(B[2] - A[2]) ** 2}}=${nice(d)}$։`, R`$|AB|=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}=\sqrt{${(B[0] - A[0]) ** 2}+${(B[1] - A[1]) ** 2}+${(B[2] - A[2]) ** 2}}=${nice(d)}$.`)],
      verify: () => Math.abs(d * d - ((B[0] - A[0]) ** 2 + (B[1] - A[1]) ** 2 + (B[2] - A[2]) ** 2)) < 1e-9 });
    const m = A.map((x, i) => (x + B[i]) / 2);
    open({ id: `a-op-mid-${j}`, topic: 8, q: T(R`$A${P(A)}$, $B${P(B)}$։ Գտեք $AB$-ի միջնակետի կոորդինատները։`, R`$A${P(A)}$, $B${P(B)}$. Find the coordinates of the midpoint of $AB$.`),
      ans: { kind: 'list', v: m }, tex: P(m.map(nice)), plain: `(${m.map(M.plain).join(', ')})`,
      sol: [T(R`$M=\left(\frac{${A[0]}+${B[0]}}{2};\ \frac{${A[1]}+${B[1]}}{2};\ \frac{${A[2]}+${B[2]}}{2}\right)=${P(m.map(nice))}$։`, R`$M=\left(\frac{${A[0]}+${B[0]}}{2};\ \frac{${A[1]}+${B[1]}}{2};\ \frac{${A[2]}+${B[2]}}{2}\right)=${P(m.map(nice))}$.`)],
      verify: () => m.every((x, i) => x * 2 === A[i] + B[i]) });
  });
  // Right triangle from coordinates (a corrected version of the midterm idea): prove the right angle, find the area
  [[[1, 1], [4, 5], [-3, 4]], [[0, 2], [2, 6], [4, 0]]].forEach(([A, B, C], j) => {
    const ab = [B[0] - A[0], B[1] - A[1]], ac = [C[0] - A[0], C[1] - A[1]]; const S = Math.abs(ab[0] * ac[1] - ab[1] * ac[0]) / 2;
    const P = a => `(${a.join(';\\ ')})`;
    open({ id: `a-op-tri-${j}`, topic: 8, q: T(R`$A${P(A)}$, $B${P(B)}$, $C${P(C)}$։ Ապացուցեք, որ $ABC$ եռանկյունը ուղղանկյուն է, և գտեք նրա մակերեսը։`, R`$A${P(A)}$, $B${P(B)}$, $C${P(C)}$. Prove that triangle $ABC$ is right-angled and find its area.`),
      ans: { kind: 'num', v: S }, tex: nice(S), plain: M.plain(S),
      sol: [T(R`$\vec{AB}=\{${ab.join('; ')}\}$, $\vec{AC}=\{${ac.join('; ')}\}$, $\vec{AB}\cdot\vec{AC}=${ab[0] * ac[0]}+${ab[1] * ac[1] < 0 ? '(' + ab[1] * ac[1] + ')' : ab[1] * ac[1]}=0$ ⇒ $\angle A=90^\circ$։`, R`$\vec{AB}=\{${ab.join('; ')}\}$, $\vec{AC}=\{${ac.join('; ')}\}$, $\vec{AB}\cdot\vec{AC}=${ab[0] * ac[0]}+${ab[1] * ac[1] < 0 ? '(' + ab[1] * ac[1] + ')' : ab[1] * ac[1]}=0$ ⇒ $\angle A=90^\circ$.`),
        T(R`$|AB|=${nice(Math.hypot(...ab))}$, $|AC|=${nice(Math.hypot(...ac))}$ ⇒ $S=\frac{|AB|\cdot|AC|}{2}=${nice(S)}$։`, R`$|AB|=${nice(Math.hypot(...ab))}$, $|AC|=${nice(Math.hypot(...ac))}$ ⇒ $S=\frac{|AB|\cdot|AC|}{2}=${nice(S)}$.`)],
      verify: () => ab[0] * ac[0] + ab[1] * ac[1] === 0 && Math.abs(Math.hypot(...ab) * Math.hypot(...ac) / 2 - S) < 1e-9 });
  });

  /* ======================= added to match the teacher's topic list (questions 14–20) ======================= */
  const par = n => (n < 0 ? '(' + n + ')' : String(n));
  // 2D vectors: length
  [[3, -4], [-5, 12], [6, 8], [-8, -15], [7, 24]].forEach(([x, y], k) => {
    const v = Math.hypot(x, y);
    mc({ id: `a-mc-vlen-${k}`, topic: 9, q: T(R`$\vec a=\{${x}; ${y}\}$։ Գտեք $|\vec a|$-ն։`, R`$\vec a=\{${x}; ${y}\}$. Find $|\vec a|$.`),
      o: [`$${v}$`, `$${Math.abs(x) + Math.abs(y)}$`, `$${x * x + y * y}$`, `$\\sqrt{${Math.abs(x * x - y * y)}}$`], a: 0,
      why: T(R`$|\vec a|=\sqrt{x^2+y^2}=\sqrt{${x * x}+${y * y}}=${v}$։ Սխալներ՝ մոդուլների գումար, արմատը մոռացված, քառակուսիների տարբերություն։`, R`$|\vec a|=\sqrt{x^2+y^2}=\sqrt{${x * x}+${y * y}}=${v}$. Mistakes: adding the moduli, forgetting the root, subtracting the squares.`),
      verify: () => Number.isInteger(v) && new Set([v, Math.abs(x) + Math.abs(y), x * x + y * y]).size === 3 && Math.sqrt(Math.abs(x * x - y * y)) !== v });
  });
  // 2D vectors: linear combination
  [[[2, -1], [1, 3], 2, -3], [[-1, 4], [2, 1], 3, 2], [[3, 0], [-2, 5], -1, 2], [[4, -2], [1, 3], 2, -1]].forEach(([a, b, p, q], k) => {
    const c = [p * a[0] + q * b[0], p * a[1] + q * b[1]]; const w1 = [p * a[0] - q * b[0], p * a[1] - q * b[1]], w2 = [p * a[0] + q * b[1], p * a[1] + q * b[0]], w3 = [a[0] + b[0], a[1] + b[1]].map((z, i) => z * (p + q));
    const vt = (v) => `$\\{${v[0]}; ${v[1]}\\}$`; const L = lin(p, R`\vec a`) + (q < 0 ? ' - ' : ' + ') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + R`\vec b`;
    mc({ id: `a-mc-vlin-${k}`, topic: 9, q: T(R`$\vec a=\{${a[0]}; ${a[1]}\}$, $\vec b=\{${b[0]}; ${b[1]}\}$։ Գտեք $${L}$ վեկտորի կոորդինատները։`, R`$\vec a=\{${a[0]}; ${a[1]}\}$, $\vec b=\{${b[0]}; ${b[1]}\}$. Find the coordinates of $${L}$.`),
      o: [vt(c), vt(w1), vt(w2), vt(w3)], a: 0,
      why: T(R`Կոորդինատները բազմապատկվում և գումարվում են առանձին՝ $\{${p}\cdot${par(a[0])}${q < 0 ? '-' : '+'}${Math.abs(q)}\cdot${par(b[0])};\ ${p}\cdot${par(a[1])}${q < 0 ? '-' : '+'}${Math.abs(q)}\cdot${par(b[1])}\}=\{${c[0]}; ${c[1]}\}$։`, R`Coordinates are multiplied and added separately: $\{${p}\cdot${par(a[0])}${q < 0 ? '-' : '+'}${Math.abs(q)}\cdot${par(b[0])};\ ${p}\cdot${par(a[1])}${q < 0 ? '-' : '+'}${Math.abs(q)}\cdot${par(b[1])}\}=\{${c[0]}; ${c[1]}\}$.`),
      verify: () => new Set([c, w1, w2, w3].map(String)).size === 4 });
  });
  // 2D vectors: collinear (parallel) vectors, find the parameter
  [[2, -3, 6], [4, 1, -8], [-3, 5, 9], [1, 4, -2]].forEach(([x, y, m], k) => {
    const v = y * m / x; // {x; y} ∥ {m; v}
    mc({ id: `a-mc-vpar-${k}`, topic: 9, q: T(R`$\vec a=\{${x}; ${y}\}$ և $\vec b=\{${m}; t\}$ վեկտորները համագիծ են։ Գտեք $t$-ն։`, R`The vectors $\vec a=\{${x}; ${y}\}$ and $\vec b=\{${m}; t\}$ are collinear. Find $t$.`),
      o: [`$${nice(v)}$`, `$${nice(-x * m / y)}$`, `$${nice(x * m / y)}$`, `$${nice(-v)}$`], a: 0,
      why: T(R`Համագիծ ⇔ կոորդինատները համեմատական են՝ $\dfrac{${m}}{${x}}=\dfrac{t}{${y}}$ ⇒ $t=${nice(v)}$։ $${nice(-x * m / y)}$-ն ուղղահայացության պայմանից է ($\vec a\cdot\vec b=0$)։`, R`Collinear ⇔ proportional coordinates: $\dfrac{${m}}{${x}}=\dfrac{t}{${y}}$ ⇒ $t=${nice(v)}$. $${nice(-x * m / y)}$ comes from the perpendicular condition ($\vec a\cdot\vec b=0$).`),
      verify: () => Math.abs(x * v - y * m) < 1e-9 && new Set([v, -x * m / y, x * m / y, -v].map(z => nice(z))).size === 4 });
  });
  // Circle tangent to an axis (multiple choice)
  [[3, -5, 'x'], [-4, 3, 'y'], [6, 2, 'x'], [-2, -7, 'y']].forEach(([a, b, ax], k) => {
    const r = ax === 'x' ? Math.abs(b) : Math.abs(a); const wrong = ax === 'x' ? Math.abs(a) : Math.abs(b);
    const eq = r2 => `(x ${sgn(-a)} ${Math.abs(a)})^2 + (y ${sgn(-b)} ${Math.abs(b)})^2 = ${r2}`;
    mc({ id: `a-mc-ctan-${k}`, topic: 14, q: T(R`$(${a};\ ${b})$ կենտրոնով շրջանագիծը շոշափում է $O${ax}$ առանցքը։ Ո՞րն է նրա հավասարումը։`, R`A circle with centre $(${a};\ ${b})$ touches the $O${ax}$ axis. Which is its equation?`),
      o: [`$${eq(r * r)}$`, `$${eq(wrong * wrong)}$`, `$${eq(r)}$`, `$${eq(a * a + b * b)}$`], a: 0,
      why: T(R`Շառավիղը կենտրոնից $O${ax}$ առանցքի հեռավորությունն է՝ $R=|${ax === 'x' ? 'y_0' : 'x_0'}|=${r}$, ուստի $R^2=${r * r}$։ Սխալներ՝ մյուս կոորդինատը, $R$-ը $R^2$-ի փոխարեն, հեռավորությունը սկզբնակետից։`, R`The radius is the distance from the centre to the $O${ax}$ axis: $R=|${ax === 'x' ? 'y_0' : 'x_0'}|=${r}$, so $R^2=${r * r}$. Mistakes: the other coordinate, $R$ instead of $R^2$, the distance to the origin.`),
      verify: () => new Set([r * r, wrong * wrong, r, a * a + b * b]).size === 4 });
  });

  // Quadratic inequalities (interval method, factored by the roots)
  [[1, -2, 3, '<='], [1, -4, 1, '>'], [2, 0.5, 3, '>='], [-1, -1, 5, '>='], [-1, 2, 4, '<']].forEach(([A, r1, r2, rel], j) => {
    const B = -A * (r1 + r2), C = A * r1 * r2; const flip = { '<': '>', '<=': '>=', '>': '<', '>=': '<=' };
    const relN = A > 0 ? rel : flip[rel]; // sign of (x - r1)(x - r2)
    const fs = [{ r: Math.min(r1, r2), k: 1, den: false }, { r: Math.max(r1, r2), k: 1, den: false }];
    const iv = solveRational(fs, relN); const qt = quad(A, B, C);
    open({ id: `a-op-qin-${j}`, topic: 6, q: T(R`Լուծեք անհավասարումը՝ $$${qt} ${RELTEX[rel]} 0$$`, R`Solve the inequality $$${qt} ${RELTEX[rel]} 0$$`),
      ans: { kind: 'interval', v: iv }, tex: ivTex(iv), plain: ivPlain(iv),
      sol: [T(R`$${qt}=0$ ⇒ $D=${B * B - 4 * A * C}$, $x_1=${nice(Math.min(r1, r2))}$, $x_2=${nice(Math.max(r1, r2))}$։`, R`$${qt}=0$ ⇒ $D=${B * B - 4 * A * C}$, $x_1=${nice(Math.min(r1, r2))}$, $x_2=${nice(Math.max(r1, r2))}$.`),
        T(A > 0 ? R`Պարաբոլի ճյուղերը վեր են ($a>0$)՝ արմատների միջև արտահայտությունը բացասական է, դրսում՝ դրական։` : R`Պարաբոլի ճյուղերը ներքև են ($a<0$)՝ արմատների միջև արտահայտությունը դրական է, դրսում՝ բացասական։`,
          A > 0 ? R`The parabola opens up ($a>0$): negative between the roots, positive outside.` : R`The parabola opens down ($a<0$): positive between the roots, negative outside.`),
        T(R`Պատասխան՝ $${ivTex(iv)}$։`, R`Answer: $${ivTex(iv)}$.`)],
      fs, rel: relN, verify: () => [r1, r2, (r1 + r2) / 2, Math.min(r1, r2) - 1, Math.max(r1, r2) + 1].every(x => { const v = A * x * x + B * x + C; const h = rel === '<' ? v < 0 : rel === '<=' ? v <= 1e-12 : rel === '>' ? v > 0 : v >= -1e-12;
        return h === iv.some(p => (x > p.a || (x === p.a && p.lc)) && (x < p.b || (x === p.b && p.rc))); }) });
  });
  // Modulus inequalities |a x + b| < c  and  |a x + b| >= c
  [[2, -3, 5, '<'], [1, 4, 2, '>='], [3, 1, 7, '<='], [2, 5, 1, '>']].forEach(([a, b, c, rel], j) => {
    const lo = (-c - b) / a, hi = (c - b) / a; const inside = rel === '<' || rel === '<=', closed = rel.includes('=');
    const iv = inside ? [{ a: lo, b: hi, lc: closed, rc: closed }] : [{ a: -Infinity, b: lo, lc: false, rc: closed }, { a: hi, b: Infinity, lc: closed, rc: false }];
    const ex = `${lin(a, 'x')} ${sgn(b)} ${Math.abs(b)}`;
    open({ id: `a-op-mod-${j}`, topic: 6, q: T(R`Լուծեք անհավասարումը՝ $$|${ex}| ${RELTEX[rel]} ${c}$$`, R`Solve the inequality $$|${ex}| ${RELTEX[rel]} ${c}$$`),
      ans: { kind: 'interval', v: iv }, tex: ivTex(iv), plain: ivPlain(iv),
      sol: [T(inside ? R`$|t| ${RELTEX[rel]} ${c}$ ⇔ $-${c} ${RELTEX[rel]} t ${RELTEX[rel]} ${c}$ (կրկնակի անհավասարում)։` : R`$|t| ${RELTEX[rel]} ${c}$ ⇔ $t ${RELTEX[flipRel(rel)]} -${c}$ կամ $t ${RELTEX[rel]} ${c}$ (համախումբ)։`,
          inside ? R`$|t| ${RELTEX[rel]} ${c}$ ⇔ $-${c} ${RELTEX[rel]} t ${RELTEX[rel]} ${c}$ (a double inequality).` : R`$|t| ${RELTEX[rel]} ${c}$ ⇔ $t ${RELTEX[flipRel(rel)]} -${c}$ or $t ${RELTEX[rel]} ${c}$ (a union).`),
        T(R`$${ex}=-${c}$ ⇒ $x=${nice(lo)}$, $${ex}=${c}$ ⇒ $x=${nice(hi)}$։`, R`$${ex}=-${c}$ ⇒ $x=${nice(lo)}$, $${ex}=${c}$ ⇒ $x=${nice(hi)}$.`),
        T(R`Պատասխան՝ $${ivTex(iv)}$։`, R`Answer: $${ivTex(iv)}$.`)],
      verify: () => [lo, hi, (lo + hi) / 2, lo - 0.5, hi + 0.5, lo + 0.01, hi - 0.01].every(x => { const v = Math.abs(a * x + b); const h = rel === '<' ? v < c - 1e-12 : rel === '<=' ? v <= c + 1e-12 : rel === '>' ? v > c + 1e-12 : v >= c - 1e-12;
        return h === iv.some(p => (x > p.a || (Math.abs(x - p.a) < 1e-12 && p.lc)) && (x < p.b || (Math.abs(x - p.b) < 1e-12 && p.rc))); }) });
  });
  function flipRel(r) { return { '<': '>', '<=': '>=', '>': '<', '>=': '<=' }[r]; }
  // Circle tangent to a line: the radius is the distance from the centre to the line
  [[1, 2, 3, 4, -1], [-2, 3, 4, -3, 2], [0, -1, 5, 12, 25], [3, 1, 8, 6, -11]].forEach(([x0, y0, A, B, C], j) => {
    const n = Math.hypot(A, B); const r = Math.abs(A * x0 + B * y0 + C) / n; const line = `${lin(A, 'x')} ${sgn(B)} ${Math.abs(B) === 1 ? '' : Math.abs(B)}y ${sgn(C)} ${Math.abs(C)} = 0`;
    open({ id: `a-op-ctan-${j}`, topic: 14, q: T(R`$(${x0};\ ${y0})$ կենտրոնով շրջանագիծը շոշափում է $${line}$ ուղիղը։ Գտեք շրջանագծի շառավիղը։`, R`A circle with centre $(${x0};\ ${y0})$ touches the line $${line}$. Find its radius.`),
      ans: { kind: 'num', v: r }, tex: nice(r), plain: M.plain(r),
      sol: [T(R`Շոշափման դեպքում շառավիղը հավասար է կենտրոնից ուղղի հեռավորությանը՝ $R=\dfrac{|Ax_0+By_0+C|}{\sqrt{A^2+B^2}}$։`, R`For a tangent line the radius equals the distance from the centre to the line: $R=\dfrac{|Ax_0+By_0+C|}{\sqrt{A^2+B^2}}$.`),
        T(R`$R=\dfrac{|${A}\cdot${par(x0)}+${par(B)}\cdot${par(y0)}+${par(C)}|}{\sqrt{${A * A}+${B * B}}}=\dfrac{${Math.abs(A * x0 + B * y0 + C)}}{${n}}=${nice(r)}$։`, R`$R=\dfrac{|${A}\cdot${par(x0)}+${par(B)}\cdot${par(y0)}+${par(C)}|}{\sqrt{${A * A}+${B * B}}}=\dfrac{${Math.abs(A * x0 + B * y0 + C)}}{${n}}=${nice(r)}$.`)],
      verify: () => { // the foot of the perpendicular is on the line and at distance r
        const t = -(A * x0 + B * y0 + C) / (n * n); const fx = x0 + A * t, fy = y0 + B * t; return Number.isInteger(n) && Math.abs(A * fx + B * fy + C) < 1e-9 && Math.abs(Math.hypot(fx - x0, fy - y0) - r) < 1e-9 && r > 0; } });
  });
  // Horizontal tangent lines y = k to a circle
  [[2, -1, 3], [-3, 4, 2], [1, 5, 5]].forEach(([a, b, r], j) => {
    const eq = `(x ${sgn(-a)} ${Math.abs(a)})^2 + (y ${sgn(-b)} ${Math.abs(b)})^2 = ${r * r}`;
    open({ id: `a-op-ctank-${j}`, topic: 14, q: T(R`$k$-ի ո՞ր արժեքների դեպքում $y=k$ ուղիղը կշոշափի $${eq}$ շրջանագիծը։`, R`For which $k$ does the line $y=k$ touch the circle $${eq}$?`),
      ans: { kind: 'set', v: [b - r, b + r] }, tex: `${b - r};\\ ${b + r}`, plain: `${b - r}, ${b + r}`,
      sol: [T(R`Կենտրոնը՝ $(${a};\ ${b})$, $R=${r}$։ $y=k$ հորիզոնական ուղիղը շոշափում է, երբ կենտրոնից հեռավորությունը $R$ է՝ $|k-${par(b)}|=${r}$։`, R`Centre $(${a};\ ${b})$, $R=${r}$. The horizontal line $y=k$ touches when its distance from the centre is $R$: $|k-${par(b)}|=${r}$.`),
        T(R`$k=${b}\pm${r}$ ⇒ $k=${b - r}$ կամ $k=${b + r}$։`, R`$k=${b}\pm${r}$ ⇒ $k=${b - r}$ or $k=${b + r}$.`)],
      verify: () => [b - r, b + r].every(k => { const D = r * r - (k - b) * (k - b); return Math.abs(D) < 1e-12; }) });
  });
  // Angle between two vectors (dot product)
  [[[1, 1], [0, 3], 45], [[1, 2], [4, -2], 90], [[2, 0], [-3, 3], 135], [[3, -1], [1, 3], 90], [[-2, 2], [0, -5], 135], [[4, 0], [5, 5], 45]].forEach(([u, w, deg], j) => {
    const d = u[0] * w[0] + u[1] * w[1]; const nu = Math.hypot(...u), nw = Math.hypot(...w); const ang = Math.acos(d / (nu * nw)) * 180 / Math.PI;
    open({ id: `a-op-vang-${j}`, topic: 9, q: T(R`$\vec a=\{${u[0]}; ${u[1]}\}$, $\vec b=\{${w[0]}; ${w[1]}\}$։ Գտեք $\vec a$ և $\vec b$ վեկտորների միջև եղած անկյունը (աստիճաններով)։`, R`$\vec a=\{${u[0]}; ${u[1]}\}$, $\vec b=\{${w[0]}; ${w[1]}\}$. Find the angle between $\vec a$ and $\vec b$ (in degrees).`),
      ans: { kind: 'num', v: deg, units: true }, tex: deg + R`^\circ`, plain: String(deg),
      sol: [T(R`$\vec a\cdot\vec b=${u[0]}\cdot${par(w[0])}+${par(u[1])}\cdot${par(w[1])}=${d}$, $|\vec a|=${nice(nu)}$, $|\vec b|=${nice(nw)}$։`, R`$\vec a\cdot\vec b=${u[0]}\cdot${par(w[0])}+${par(u[1])}\cdot${par(w[1])}=${d}$, $|\vec a|=${nice(nu)}$, $|\vec b|=${nice(nw)}$.`),
        T(R`$\cos\varphi=\dfrac{\vec a\cdot\vec b}{|\vec a|\,|\vec b|}=${d === 0 ? '0' : nice(d / (nu * nw))}$ ⇒ $\varphi=${deg}^\circ$։`, R`$\cos\varphi=\dfrac{\vec a\cdot\vec b}{|\vec a|\,|\vec b|}=${d === 0 ? '0' : nice(d / (nu * nw))}$ ⇒ $\varphi=${deg}^\circ$.`)],
      verify: () => Math.abs(ang - deg) < 1e-9 });
  });

  ACP.mathAlg = { MC, OPEN, solveRational };
})();
