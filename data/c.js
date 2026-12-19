/* Intro to CS (C), CS-10C. Mock final in the structure of the teacher's template:
   Part A number systems (4), Part B code output (2), Part C programming (4).
   Variant 1 is the teacher's template word for word; the other variants keep its structure.
   Every answer in Part A is computed from the number itself (tests/c-bank.js recomputes it another way);
   every output in Part B is computed by a small JavaScript model of the snippet. Assumes a 64-bit computer:
   int 4 bytes, pointer 8 bytes, char 1 byte, ASCII. */
(function () {
  const T = (hy, en) => ({ hy, en });
  const R = String.raw;

  const TOPICS = {
    range: T('Բայթ, բիթ, միջակայքեր', 'Bits, bytes and ranges'),
    bin: T('Երկուական ↔ տասական', 'Binary ↔ decimal'),
    neg: T('Բացասական թվեր. լրացուցիչ կոդ', 'Negative numbers: two’s complement'),
    hexoct: T('Տասնվեցական և ութական', 'Hexadecimal and octal'),
    ptr: T('Ցուցիչներ', 'Pointers'),
    size: T('sizeof և զանգվածներ', 'sizeof and arrays'),
    ops: T('Օպերատորներ, պայմաններ, ցիկլեր', 'Operators, conditions, loops'),
    str: T('Զանգվածներ և տողեր', 'Arrays and strings'),
    func: T('Ֆունկցիաներ և ռեկուրսիա', 'Functions and recursion'),
    write: T('Ֆունկցիա գրել. թվեր, զանգվածներ, տողեր', 'Writing functions: numbers, arrays, strings'),
    mem: T('malloc. նոր տող վերադարձնել', 'malloc: returning a new string')
  };
  const CHAPTERS = [
    { id: 'A', name: T('Մաս A · Թվային համակարգեր', 'Part A · Number systems'), topics: ['range', 'bin', 'neg', 'hexoct'] },
    { id: 'B', name: T('Մաս B · Կոդի արդյունքը', 'Part B · Code output'), topics: ['ptr', 'size', 'ops', 'str', 'func'] },
    { id: 'C', name: T('Մաս C · Ծրագրավորում', 'Part C · Programming'), topics: ['write', 'mem'] }
  ];

  /* ---------- numbers ---------- */
  const mod = (v, w) => ((v % 2 ** w) + 2 ** w) % 2 ** w;
  const binW = (v, w) => mod(v, w).toString(2).padStart(w, '0');
  const g4 = s => s.replace(/\B(?=(\d{4})+$)/g, ' ');       // 01111100 -> 0111 1100
  const g3 = s => s.replace(/\B(?=(\d{3})+$)/g, ' ');
  const HEX = v => v.toString(16).toUpperCase();
  const clean = s => String(s == null ? '' : s).trim().replace(/[\s_]/g, '');
  const parseBin = s => { const c = clean(s).replace(/^0b/i, ''); return /^[01]+$/.test(c) ? c : null; };
  const parseDec = s => { const c = clean(s).replace(/[−–—]/g, '-').replace(/^\+/, ''); return /^-?\d+$/.test(c) ? parseInt(c, 10) : null; };
  const parseHex = s => { const c = clean(s).replace(/^0x/i, '').replace(/h$/i, ''); return /^[0-9a-f]+$/i.test(c) ? parseInt(c, 16) : null; };
  const parseOct = s => { const c = clean(s).replace(/^0o/i, ''); return /^[0-7]+$/.test(c) ? parseInt(c, 8) : null; };
  /* answer kinds: check(answer) and hintFor(answer) */
  const KIND = {
    bin8: { show: v => g4(binW(v, 8)), check: (a, v) => { const b = parseBin(a); return !!b && b.length === 8 && b === binW(v, 8); },
      hint: (a, v) => { const b = parseBin(a); if (!b) return T('Գրեք միայն 0 և 1։', 'Write only 0s and 1s.'); if (b.length < 8 && b.padStart(8, '0') === binW(v, 8)) return T('Թիվը ճիշտ է, բայց բայթը 8 բիթ է. գրեք առջևի զրոները՝ ' + g4(binW(v, 8)) + '։', 'The value is right, but a byte has 8 bits: write the leading zeros, ' + g4(binW(v, 8)) + '.'); if (b.length !== 8) return T('Մեկ բայթը ճիշտ 8 բիթ է։', 'One byte is exactly 8 bits.'); return null; } },
    bin16: { show: v => g4(binW(v, 16)), check: (a, v) => { const b = parseBin(a); return !!b && b.length === 16 && b === binW(v, 16); },
      hint: (a, v) => { const b = parseBin(a); if (b && b.length < 16 && b.padStart(16, '0') === binW(v, 16)) return T('Թիվը ճիշտ է, բայց երկու բայթը 16 բիթ է. գրեք առջևի զրոները։', 'The value is right, but two bytes have 16 bits: write the leading zeros.'); return null; } },
    bin: { show: v => g4(v.toString(2).padStart(Math.ceil(v.toString(2).length / 4) * 4, '0')), check: (a, v) => { const b = parseBin(a); return !!b && parseInt(b, 2) === v; }, hint: () => null },
    dec: { show: v => String(v).replace('-', '−'), check: (a, v) => parseDec(a) === v, hint: (a, v) => parseDec(a) === -v && v !== 0 ? T('Նշանը սխալ է։', 'The sign is wrong.') : null },
    hex: { show: v => HEX(v), check: (a, v) => parseHex(a) === v, hint: () => null },
    oct: { show: v => v.toString(8), check: (a, v) => parseOct(a) === v, hint: () => null }
  };

  /* ---------- explanations, step by step (also used by the converter page) ---------- */
  function stepsDecToBin(n) { // n >= 0
    const rows = []; let x = n;
    if (x === 0) rows.push('0 : 2 = 0, 0');
    while (x > 0) { rows.push(`${x} : 2 = ${Math.floor(x / 2)}, ${x % 2}`); x = Math.floor(x / 2); }
    return rows;
  }
  const weights = (bits, signed) => bits.split('').map((b, k) => ({ b, w: (signed && k === 0 ? -1 : 1) * 2 ** (bits.length - 1 - k) })).filter(x => x.b === '1');
  const sumLine = (bits, signed) => { const ws = weights(bits, signed); return ws.length ? ws.map(x => String(x.w).replace('-', '−')).join(' + ').replace(/\+ −/g, '− ') : '0'; };
  function whyDecToBin(n, w) {
    const rows = stepsDecToBin(n), raw = n.toString(2);
    return T(`Բաժանում ենք 2-ի և գրում մնացորդները. ${rows.join('; ')}։ Մնացորդները կարդում ենք ներքևից վերև՝ ${raw}${w ? `, լրացնում ենք մինչև ${w} բիթ՝ ${g4(binW(n, w))}` : ''}։ Ստուգում՝ ${sumLine(raw)} = ${n}։`,
      `Divide by 2 and write the remainders: ${rows.join('; ')}. Read the remainders from the bottom up: ${raw}${w ? `, then fill to ${w} bits: ${g4(binW(n, w))}` : ''}. Check: ${sumLine(raw)} = ${n}.`);
  }
  function whyBinToDec(bits) {
    return T(`Յուրաքանչյուր 1 բիթ տալիս է իր կշիռը (2-ի աստիճան)՝ ${sumLine(bits)} = ${parseInt(bits, 2)}։`, `Every 1 bit adds its weight (a power of 2): ${sumLine(bits)} = ${parseInt(bits, 2)}.`);
  }
  function whyTwos(n, w) { // n < 0
    const p = binW(-n, w), inv = p.split('').map(b => b === '1' ? '0' : '1').join(''), res = binW(n, w);
    return T(`Լրացուցիչ կոդ (two’s complement). 1) |${n}| = ${-n} = ${g4(p)}։ 2) Շրջում ենք բոլոր բիթերը՝ ${g4(inv)}։ 3) Գումարում ենք 1՝ ${g4(res)}։ Ստուգում՝ ${sumLine(res, true)} = ${n}։`,
      `Two’s complement. 1) |${n}| = ${-n} = ${g4(p)}. 2) Invert every bit: ${g4(inv)}. 3) Add 1: ${g4(res)}. Check: ${sumLine(res, true)} = ${n}.`);
  }
  function whyTwosToDec(bits) {
    const v = parseInt(bits, 2) >= 2 ** (bits.length - 1) ? parseInt(bits, 2) - 2 ** bits.length : parseInt(bits, 2);
    return bits[0] === '1'
      ? T(`Առաջին բիթը 1 է, ուրեմն թիվը բացասական է։ Ավագ բիթի կշիռը −${2 ** (bits.length - 1)} է՝ ${sumLine(bits, true)} = ${v}։ (Կամ՝ շրջել բիթերը, գումարել 1, ստացվում է ${-v}, ուստի թիվը ${v} է։)`,
        `The first bit is 1, so the number is negative. The top bit weighs −${2 ** (bits.length - 1)}: ${sumLine(bits, true)} = ${v}. (Or invert the bits and add 1: you get ${-v}, so the number is ${v}.)`)
      : T(`Առաջին բիթը 0 է՝ թիվը դրական է, կարդում ենք սովորականի պես՝ ${sumLine(bits)} = ${v}։`, `The first bit is 0: the number is positive, read it as usual: ${sumLine(bits)} = ${v}.`);
  }
  const hexDigits = h => h.split('').map(d => `${d} = ${parseInt(d, 16).toString(2).padStart(4, '0')}`).join(', ');
  const octDigits = o => o.split('').map(d => `${d} = ${parseInt(d, 8).toString(2).padStart(3, '0')}`).join(', ');

  /* ---------- item builders ---------- */
  const ALL = [];
  const push = q => { ALL.push(q); return q; };
  /* Part A: a number system question; slot a1..a4 says which template question it can replace */
  function ns(id, topic, slot, q, kind, v, why, tpl) {
    const K = KIND[kind]; const show = K.show(v);
    return push({ id, topic, slot, tpl: !!tpl, type: 'short', section: 'ns', q, mono: true, kind, v,
      accept: [show], acceptShow: { hy: [show], en: [show] }, judge: a => K.check(a, v), hintFor: a => K.hint(a, v), why });
  }
  /* Part B: what does this code print? out = the exact output; mem = steps for the memory picture */
  const Q_OUT = T('Ի՞նչ կտպի հետևյալ կոդը։', 'What will be the output of the following code?');
  const normOut = s => String(s == null ? '' : s).replace(/\r/g, '').trim().replace(/^"(.*)"$/s, '$1').replace(/\s+/g, ' ');
  function out(id, topic, code, expect, why, o) {
    o = o || {};
    return push({ id, topic, slot: 'b', tpl: !!o.tpl, type: 'short', section: 'out', q: o.q || Q_OUT, code, lang: 'c', mono: true, expect,
      accept: [expect], acceptShow: { hy: [expect], en: [expect] }, judge: a => normOut(a) === normOut(expect),
      hintFor: a => normOut(a).replace(/\s/g, '') === normOut(expect).replace(/\s/g, '') ? T('Թվերը ճիշտ են, ստուգեք բացատները։', 'The values are right; check the spaces.') : null,
      why, mem: o.mem || null, full: !!o.full });
  }
  /* Part C: write a function. tests: [{call, expect}] run later by the C runner; model: the model solution */
  function task(id, topic, slot, q, sig, model, tests, ex, tpl) {
    return push({ id, topic, slot, tpl: !!tpl, type: 'code', section: 'prog', lang: 'c', q, sig, ans: model, tests, ex });
  }

  /* =================== Part A =================== */
  /* a1: ranges */
  const Q1 = [
    ['r-s8max', T('Ո՞րն է ամենամեծ նշանով (signed) թիվը, որը կարելի է պահել հիշողության մեկ բայթում։', 'What is the largest signed number that can be stored in one byte of memory?'), 127,
      T('Մեկ բայթը 8 բիթ է։ Նշանով թվի դեպքում առաջին բիթը նշանն է, մնում է 7 բիթ՝ $2^7 - 1 = 127$ (0111 1111)։ Միջակայքը՝ −128 … 127։', 'One byte is 8 bits. For a signed number the first bit is the sign, which leaves 7 bits: $2^7 - 1 = 127$ (0111 1111). The range is −128 … 127.'), true],
    ['r-s8min', T('Ո՞րն է ամենափոքր նշանով (signed) թիվը, որը կարելի է պահել մեկ բայթում։', 'What is the smallest signed number that can be stored in one byte?'), -128,
      T('Լրացուցիչ կոդում 8 բիթով՝ $-2^7 = -128$ (1000 0000)։ Բացասական թվերը մեկով ավելի են, քան դրականները, որովհետև 0-ն «դրական» կողմում է։', 'In two’s complement with 8 bits: $-2^7 = -128$ (1000 0000). There is one more negative number than positive, because 0 sits on the positive side.')],
    ['r-u8max', T('Ո՞րն է ամենամեծ առանց նշանի (unsigned) թիվը, որը կարելի է պահել մեկ բայթում։', 'What is the largest unsigned number that can be stored in one byte?'), 255,
      T('Բոլոր 8 բիթերը 1 են՝ 1111 1111 = $2^8 - 1 = 255$։', 'All 8 bits are 1: 1111 1111 = $2^8 - 1 = 255$.')],
    ['r-s16max', T('Ո՞րն է ամենամեծ նշանով թիվը, որը կարելի է պահել երկու բայթում (16 բիթ)։', 'What is the largest signed number that can be stored in two bytes (16 bits)?'), 32767,
      T('16 բիթից 1-ը նշանն է՝ $2^{15} - 1 = 32767$։', 'One of the 16 bits is the sign: $2^{15} - 1 = 32767$.')],
    ['r-s16min', T('Ո՞րն է ամենափոքր նշանով թիվը, որը կարելի է պահել երկու բայթում։', 'What is the smallest signed number that can be stored in two bytes?'), -32768,
      T('$-2^{15} = -32768$։', '$-2^{15} = -32768$.')],
    ['r-u16max', T('Ո՞րն է ամենամեծ առանց նշանի թիվը, որը կարելի է պահել երկու բայթում։', 'What is the largest unsigned number that can be stored in two bytes?'), 65535,
      T('$2^{16} - 1 = 65535$։', '$2^{16} - 1 = 65535$.')],
    ['r-count8', T('Քանի՞ տարբեր արժեք կարելի է պահել մեկ բայթում։', 'How many different values can one byte hold?'), 256,
      T('Յուրաքանչյուր բիթ՝ 2 տարբերակ, 8 բիթ՝ $2^8 = 256$ (0 … 255 կամ −128 … 127)։', 'Each bit has 2 options, 8 bits give $2^8 = 256$ (0 … 255 or −128 … 127).')],
    ['r-u4max', T('Ո՞րն է ամենամեծ առանց նշանի թիվը, որը կարելի է գրել 4 բիթով։', 'What is the largest unsigned number that fits in 4 bits?'), 15,
      T('1111 = 8 + 4 + 2 + 1 = $2^4 - 1 = 15$ (մեկ տասնվեցական թվանշան՝ F)։', '1111 = 8 + 4 + 2 + 1 = $2^4 - 1 = 15$ (one hex digit, F).')]
  ];
  Q1.forEach(([id, q, v, why, tpl]) => ns('a-' + id, 'range', 'a1', q, 'dec', v, why, tpl));

  /* a2: unsigned decimal <-> binary */
  [124, 37, 90, 155, 200, 73, 250, 18].forEach((n, k) => ns('a-d2b-' + n, 'bin', 'a2',
    k === 0 ? T('Փոխարկեք առանց նշանի 124 տասական թիվը երկուական համակարգի (մեկ բայթ)։', 'Convert the unsigned decimal number 124 to binary (one byte).')
      : T(`Փոխարկեք առանց նշանի ${n} տասական թիվը երկուական համակարգի (մեկ բայթ)։`, `Convert the unsigned decimal number ${n} to binary (one byte).`),
    'bin8', n, whyDecToBin(n, 8), k === 0));
  [182, 77, 213, 46].forEach(n => ns('a-b2d-' + n, 'bin', 'a2',
    T(`Փոխարկեք առանց նշանի ${g4(binW(n, 8))} երկուական թիվը տասական համակարգի։`, `Convert the unsigned binary number ${g4(binW(n, 8))} to decimal.`), 'dec', n, whyBinToDec(binW(n, 8))));
  [300, 1000].forEach(n => ns('a-d2b16-' + n, 'bin', 'a2',
    T(`Փոխարկեք առանց նշանի ${n} տասական թիվը երկուական համակարգի (երկու բայթ)։`, `Convert the unsigned decimal number ${n} to binary (two bytes).`), 'bin16', n, whyDecToBin(n, 16)));

  /* a3: signed numbers */
  [-42, -5, -100, -1, -128, -77, -19, -64].forEach((n, k) => ns('a-tc-' + (-n), 'neg', 'a3',
    T(`Փոխարկեք նշանով ${String(n).replace('-', '−')} տասական թիվը երկուական համակարգի (մեկ բայթ)։`, `Convert the signed decimal number ${String(n).replace('-', '−')} to binary (one byte).`),
    'bin8', n, whyTwos(n, 8), k === 0));
  [42, 99].forEach(n => ns('a-tcp-' + n, 'neg', 'a3',
    T(`Փոխարկեք նշանով ${n} տասական թիվը երկուական համակարգի (մեկ բայթ)։`, `Convert the signed decimal number ${n} to binary (one byte).`), 'bin8', n,
    T(`Թիվը դրական է՝ նշանի բիթը 0 է, մնացածը սովորական երկուական գրառումն է։ ${whyDecToBin(n, 8).hy}`, `The number is positive: the sign bit is 0 and the rest is the usual binary. ${whyDecToBin(n, 8).en}`)));
  [-42, -13, -100].forEach(n => { const v = 128 + -n; ns('a-sm-' + (-n), 'neg', 'a3',
    T(`Գրեք ${String(n).replace('-', '−')} թիվը մեկ բայթում «նշան-մոդուլ» (sign-magnitude) ձևով։`, `Write ${String(n).replace('-', '−')} in one byte using sign-magnitude representation.`), 'bin8', v,
    T(`Նշան-մոդուլ. առաջին բիթը նշանն է (1՝ բացասական), մնացած 7 բիթը մոդուլն է՝ ${-n} = ${binW(-n, 7)}։ Պատասխան՝ ${g4('1' + binW(-n, 7))}։`, `Sign-magnitude: the first bit is the sign (1 = negative), the other 7 bits are the size: ${-n} = ${binW(-n, 7)}. Answer: ${g4('1' + binW(-n, 7))}.`)); });
  [-42, -25, -90].forEach(n => { const v = 255 + n; /* one's complement: invert the bits of |n| */ ns('a-oc-' + (-n), 'neg', 'a3',
    T(`Գրեք ${String(n).replace('-', '−')} թիվը մեկ բայթում հակադարձ կոդով (one’s complement)։`, `Write ${String(n).replace('-', '−')} in one byte using one’s complement.`), 'bin8', v,
    T(`Հակադարձ կոդ. գրում ենք ${-n} = ${g4(binW(-n, 8))} և շրջում բոլոր բիթերը՝ ${g4(binW(v, 8))} (առանց +1-ի, դա լրացուցիչ կոդն է)։`, `One’s complement: write ${-n} = ${g4(binW(-n, 8))} and invert every bit: ${g4(binW(v, 8))} (no +1: that would be two’s complement).`)); });
  [-42, -3, -100, -128, 77, 100].forEach(n => { const bits = binW(n, 8); ns('a-tcd-' + (n < 0 ? 'm' + (-n) : n), 'neg', 'a3',
    T(`${g4(bits)} բայթը նշանով թիվ է (լրացուցիչ կոդ)։ Ի՞նչ է այն տասական համակարգում։`, `The byte ${g4(bits)} holds a signed number (two’s complement). What is it in decimal?`), 'dec', n, whyTwosToDec(bits)); });

  /* a4: hexadecimal and octal */
  ['3C', 'A7', '5F', 'E2', '19', 'B4', 'FF', '80'].forEach((h, k) => { const v = parseInt(h, 16); ns('a-h2b-' + h, 'hexoct', 'a4',
    T(`Փոխարկեք ${h} տասնվեցական թիվը երկուական համակարգի։`, `Convert the hexadecimal number ${h} to binary.`), 'bin', v,
    T(`Յուրաքանչյուր տասնվեցական թվանշան = 4 բիթ՝ ${hexDigits(h)}։ Միասին՝ ${g4(binW(v, 8))}։`, `Every hex digit is 4 bits: ${hexDigits(h)}. Together: ${g4(binW(v, 8))}.`), k === 0); });
  ['11011010', '01111111', '10100101', '00110110'].forEach(b => { const v = parseInt(b, 2); ns('a-b2h-' + HEX(v), 'hexoct', 'a4',
    T(`Փոխարկեք ${g4(b)} երկուական թիվը տասնվեցական համակարգի։`, `Convert the binary number ${g4(b)} to hexadecimal.`), 'hex', v,
    T(`Բաժանում ենք 4-ական բիթի խմբերի աջից՝ ${g4(b).split(' ').map(x => `${x} = ${HEX(parseInt(x, 2))}`).join(', ')}։ Պատասխան՝ ${HEX(v)}։`, `Split into groups of 4 bits from the right: ${g4(b).split(' ').map(x => `${x} = ${HEX(parseInt(x, 2))}`).join(', ')}. Answer: ${HEX(v)}.`)); });
  ['3C', '7F', 'A5', '2E', 'C8'].forEach(h => { const v = parseInt(h, 16); ns('a-h2d-' + h, 'hexoct', 'a4',
    T(`Փոխարկեք ${h} տասնվեցական թիվը տասական համակարգի։`, `Convert the hexadecimal number ${h} to decimal.`), 'dec', v,
    T(`${h} = ${parseInt(h[0], 16)} · 16 + ${parseInt(h[1], 16)} = ${v} (A = 10, B = 11, … F = 15)։`, `${h} = ${parseInt(h[0], 16)} · 16 + ${parseInt(h[1], 16)} = ${v} (A = 10, B = 11, … F = 15).`)); });
  [60, 255, 171, 200].forEach(n => ns('a-d2h-' + n, 'hexoct', 'a4',
    T(`Փոխարկեք ${n} տասական թիվը տասնվեցական համակարգի։`, `Convert the decimal number ${n} to hexadecimal.`), 'hex', n,
    T(`${n} : 16 = ${Math.floor(n / 16)}, մնացորդ ${n % 16}։ Թվանշանները՝ ${HEX(Math.floor(n / 16))} և ${HEX(n % 16)}՝ ${HEX(n)}։`, `${n} / 16 = ${Math.floor(n / 16)}, remainder ${n % 16}. The digits are ${HEX(Math.floor(n / 16))} and ${HEX(n % 16)}: ${HEX(n)}.`)));
  ['57', '135', '72'].forEach(o => { const v = parseInt(o, 8); ns('a-o2b-' + o, 'hexoct', 'a4',
    T(`Փոխարկեք ${o} ութական թիվը երկուական համակարգի։`, `Convert the octal number ${o} to binary.`), 'bin', v,
    T(`Յուրաքանչյուր ութական թվանշան = 3 բիթ՝ ${octDigits(o)}։ Միասին՝ ${o.split('').map(d => parseInt(d, 8).toString(2).padStart(3, '0')).join(' ')}։`, `Every octal digit is 3 bits: ${octDigits(o)}. Together: ${o.split('').map(d => parseInt(d, 8).toString(2).padStart(3, '0')).join(' ')}.`)); });
  ['101110', '11010111'].forEach(b => { const v = parseInt(b, 2); ns('a-b2o-' + v.toString(8), 'hexoct', 'a4',
    T(`Փոխարկեք ${b} երկուական թիվը ութական համակարգի։`, `Convert the binary number ${b} to octal.`), 'oct', v,
    T(`Բաժանում ենք 3-ական բիթի խմբերի աջից՝ ${g3(b).split(' ').map(x => `${x} = ${parseInt(x, 2)}`).join(', ')}։ Պատասխան՝ ${v.toString(8)}։`, `Split into groups of 3 bits from the right: ${g3(b).split(' ').map(x => `${x} = ${parseInt(x, 2)}`).join(', ')}. Answer: ${v.toString(8)}.`)); });
  ['17', '64', '123'].forEach(o => { const v = parseInt(o, 8); ns('a-o2d-' + o, 'hexoct', 'a4',
    T(`Փոխարկեք ${o} ութական թիվը տասական համակարգի։`, `Convert the octal number ${o} to decimal.`), 'dec', v,
    T(`${o.split('').map((d, k) => `${d} · ${8 ** (o.length - 1 - k)}`).join(' + ')} = ${v}։`, `${o.split('').map((d, k) => `${d} · ${8 ** (o.length - 1 - k)}`).join(' + ')} = ${v}.`)); });

  /* =================== Part B: code output =================== */
  /* memory picture helpers: a step = {line, cells: [{name, addr, val, to}]} (to: name of the variable a pointer points at) */
  const cell = (name, addr, val, to) => ({ name, addr, val, to: to || null });

  /* pointers: two pointers to one variable (the template) */
  [[42, 0, true], [15, 7], [8, 100]].forEach(([A, B, tpl]) => out('b-alias-' + A + '-' + B, 'ptr', R`int p = ${A};
int *p1 = &p;
int *p2 = &p;
*p1 = ${B};
printf("%d", *p2);`, String(B),
    T(`p1-ը և p2-ը պահում են նույն հասցեն՝ &p։ *p1 = ${B} գրելով փոխում ենք հենց p-ն, ուստի *p2-ը կարդում է ${B}։`, `p1 and p2 both hold the same address, &p. Writing *p1 = ${B} changes p itself, so *p2 reads ${B}.`),
    { tpl, mem: [
      { line: `int p = ${A};`, cells: [cell('p', 1000, A)] },
      { line: 'int *p1 = &p;', cells: [cell('p', 1000, A), cell('p1', 1008, 1000, 'p')] },
      { line: 'int *p2 = &p;', cells: [cell('p', 1000, A), cell('p1', 1008, 1000, 'p'), cell('p2', 1016, 1000, 'p')] },
      { line: `*p1 = ${B};`, cells: [cell('p', 1000, B), cell('p1', 1008, 1000, 'p'), cell('p2', 1016, 1000, 'p')] }] }));
  [[10, 5], [3, 4]].forEach(([A, B]) => out('b-alias2-' + A, 'ptr', R`int p = ${A};
int *p1 = &p;
int *p2 = p1;
*p1 += ${B};
printf("%d %d", p, *p2);`, `${A + B} ${A + B}`,
    T(`p2 = p1 պատճենում է հասցեն, ուստի երկու ցուցիչն էլ ցույց են տալիս p-ն։ *p1 += ${B}՝ p = ${A + B}։`, `p2 = p1 copies the address, so both pointers point at p. *p1 += ${B} makes p = ${A + B}.`),
    { mem: [
      { line: `int p = ${A};`, cells: [cell('p', 1000, A)] },
      { line: 'int *p1 = &p;', cells: [cell('p', 1000, A), cell('p1', 1008, 1000, 'p')] },
      { line: 'int *p2 = p1;', cells: [cell('p', 1000, A), cell('p1', 1008, 1000, 'p'), cell('p2', 1016, 1000, 'p')] },
      { line: `*p1 += ${B};`, cells: [cell('p', 1000, A + B), cell('p1', 1008, 1000, 'p'), cell('p2', 1016, 1000, 'p')] }] }));
  [[5, 9]].forEach(([A, B]) => out('b-pp-' + A, 'ptr', R`int x = ${A};
int *p = &x;
int **pp = &p;
**pp = ${B};
printf("%d", x);`, String(B),
    T(`pp-ը ցույց է տալիս p-ն, p-ն՝ x-ը։ **pp-ը հենց x-ն է, ուստի x = ${B}։`, `pp points at p, and p points at x. **pp is x itself, so x = ${B}.`),
    { mem: [
      { line: `int x = ${A};`, cells: [cell('x', 1000, A)] },
      { line: 'int *p = &x;', cells: [cell('x', 1000, A), cell('p', 1008, 1000, 'x')] },
      { line: 'int **pp = &p;', cells: [cell('x', 1000, A), cell('p', 1008, 1000, 'x'), cell('pp', 1016, 1008, 'p')] },
      { line: `**pp = ${B};`, cells: [cell('x', 1000, B), cell('p', 1008, 1000, 'x'), cell('pp', 1016, 1008, 'p')] }] }));
  /* swap through pointers, and the swap that does nothing */
  [[3, 8], [10, -2]].forEach(([A, B]) => out('b-swap-' + A, 'ptr', R`void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

int main() {
    int x = ${A}, y = ${B};
    swap(&x, &y);
    printf("%d %d", x, y);
}`, `${B} ${A}`,
    T('swap-ը ստանում է x-ի և y-ի հասցեները և փոխում հենց իրենց արժեքները։', 'swap gets the addresses of x and y and changes the variables themselves.'),
    { full: true, mem: [
      { line: `int x = ${A}, y = ${B};`, cells: [cell('x', 1000, A), cell('y', 1004, B)] },
      { line: 'swap(&x, &y);  // a = &x, b = &y', cells: [cell('x', 1000, A), cell('y', 1004, B), cell('a', 2000, 1000, 'x'), cell('b', 2008, 1004, 'y')] },
      { line: 'int t = *a;', cells: [cell('x', 1000, A), cell('y', 1004, B), cell('a', 2000, 1000, 'x'), cell('b', 2008, 1004, 'y'), cell('t', 2016, A)] },
      { line: '*a = *b;', cells: [cell('x', 1000, B), cell('y', 1004, B), cell('a', 2000, 1000, 'x'), cell('b', 2008, 1004, 'y'), cell('t', 2016, A)] },
      { line: '*b = t;', cells: [cell('x', 1000, B), cell('y', 1004, A), cell('a', 2000, 1000, 'x'), cell('b', 2008, 1004, 'y'), cell('t', 2016, A)] }] }));
  [[3, 8], [5, 1]].forEach(([A, B]) => out('b-swapv-' + A, 'func', R`void swap(int a, int b) {
    int t = a;
    a = b;
    b = t;
}

int main() {
    int x = ${A}, y = ${B};
    swap(x, y);
    printf("%d %d", x, y);
}`, `${A} ${B}`,
    T('Ֆունկցիան ստանում է արժեքների պատճենները (by value)։ Այն փոխում է a-ն և b-ն, իսկ x-ը և y-ը մնում են նույնը։', 'The function gets copies of the values (by value). It swaps a and b; x and y stay the same.'),
    { full: true, mem: [
      { line: `int x = ${A}, y = ${B};`, cells: [cell('x', 1000, A), cell('y', 1004, B)] },
      { line: 'swap(x, y);  // a, b are copies', cells: [cell('x', 1000, A), cell('y', 1004, B), cell('a', 2000, A), cell('b', 2004, B)] },
      { line: 'a = b; b = t;', cells: [cell('x', 1000, A), cell('y', 1004, B), cell('a', 2000, B), cell('b', 2004, A), cell('t', 2008, A)] }] }));
  [[5, false], [20, true]].forEach(([A, byPtr]) => out('b-add10-' + (byPtr ? 'p' : 'v') + A, byPtr ? 'ptr' : 'func', byPtr ? R`void addTen(int *n) {
    *n += 10;
}

int main() {
    int x = ${A};
    addTen(&x);
    printf("%d", x);
}` : R`void addTen(int n) {
    n += 10;
}

int main() {
    int x = ${A};
    addTen(x);
    printf("%d", x);
}`, String(byPtr ? A + 10 : A),
    byPtr ? T('Ֆունկցիան ստանում է x-ի հասցեն և փոխում x-ը՝ ' + (A + 10) + '։', 'The function gets the address of x and changes x itself: ' + (A + 10) + '.')
      : T('n-ը x-ի պատճենն է. n-ը փոխվում է, x-ը՝ ոչ։', 'n is a copy of x: n changes, x does not.'), { full: true }));
  /* pointer arithmetic */
  [[[10, 20, 30, 40, 50], 2], [[3, 1, 4, 1, 5], 1], [[7, 14, 21, 28], 2]].forEach(([a, k]) => out('b-parith-' + a[0] + '-' + k, 'ptr', R`int a[] = {${a.join(', ')}};
int *p = a;
p += ${k};
printf("%d %d", *p, *(p + 1));`, `${a[k]} ${a[k + 1]}`,
    T(`p = a ցույց է տալիս a[0]-ն։ p += ${k}՝ տեղափոխվում է ${k} տարր առաջ՝ a[${k}] = ${a[k]}։ *(p + 1)-ը a[${k + 1}] = ${a[k + 1]}-ն է։`, `p = a points at a[0]. p += ${k} moves ${k} elements forward: a[${k}] = ${a[k]}. *(p + 1) is a[${k + 1}] = ${a[k + 1]}.`),
    { mem: [
      { line: `int a[] = {${a.join(', ')}};`, cells: a.map((v, i) => cell(`a[${i}]`, 1000 + 4 * i, v)) },
      { line: `int *p = a; p += ${k};`, cells: a.map((v, i) => cell(`a[${i}]`, 1000 + 4 * i, v)).concat([cell('p', 1000 + 4 * a.length + 4, 1000 + 4 * k, `a[${k}]`)]) }] }));
  [[[5, 9, 2]], [[10, 3, 8]]].forEach(([a]) => out('b-pplus-' + a[0], 'ptr', R`int a[] = {${a.join(', ')}};
printf("%d %d", *a + 1, *(a + 1));`, `${a[0] + 1} ${a[1]}`,
    T(`*a + 1՝ նախ *a = ${a[0]}, հետո +1 = ${a[0] + 1}։ *(a + 1)՝ հաջորդ տարրը՝ ${a[1]}։ Փակագծերը փոխում են իմաստը։`, `*a + 1: first *a = ${a[0]}, then + 1 = ${a[0] + 1}. *(a + 1): the next element, ${a[1]}. The brackets change the meaning.`)));

  /* sizeof (the template: an array passed to a function becomes a pointer) */
  [['int', '{1, 2, 3, 4, 5}', 'nums', 8 / 4, true], ['double', '{1.5, 2.5, 3.5}', 'nums', 8 / 8], ['char', '"hello"', 's', 8 / 1]].forEach(([ty, init, nm, n, tpl]) => out('b-sizefn-' + ty, 'size',
    ty === 'int' ? R`void foo(int *nums) {
    int n = sizeof(nums) / sizeof(nums[0]);
    printf("%d", n);
}

int main() {
    int nums[] = {1, 2, 3, 4, 5};
    foo(nums);
}` : R`void foo(${ty} *${nm}) {
    int n = sizeof(${nm}) / sizeof(${nm}[0]);
    printf("%d", n);
}

int main() {
    ${ty} ${nm}[] = ${init};
    foo(${nm});
}`, String(n),
    T(`Ֆունկցիայի մեջ ${nm}-ը ցուցիչ է, ոչ թե զանգված. sizeof(${nm}) = 8 (ցուցիչ, 64-բիթանոց համակարգ), sizeof(${nm}[0]) = sizeof(${ty}) = ${{ int: 4, double: 8, char: 1 }[ty]}։ ${8} / ${{ int: 4, double: 8, char: 1 }[ty]} = ${n}՝ ոչ թե տարրերի քանակը։ (32-բիթանոցում ցուցիչը 4 բայթ է։)`,
      `Inside the function ${nm} is a pointer, not an array: sizeof(${nm}) = 8 (a pointer on a 64-bit system), sizeof(${nm}[0]) = sizeof(${ty}) = ${{ int: 4, double: 8, char: 1 }[ty]}. 8 / ${{ int: 4, double: 8, char: 1 }[ty]} = ${n}, not the number of elements. (On a 32-bit system a pointer is 4 bytes.)`), { tpl, full: true }));
  [[1, 2, 3, 4, 5, 6, 7], [9, 8, 7]].forEach(a => out('b-sizemain-' + a.length, 'size', R`int nums[] = {${a.join(', ')}};
printf("%d", (int)(sizeof(nums) / sizeof(nums[0])));`, String(a.length),
    T(`Նույն ֆունկցիայում nums-ը իսկական զանգված է՝ sizeof(nums) = ${a.length} · 4 = ${4 * a.length}, բաժանած 4-ի՝ ${a.length} տարր։`, `In the same function nums is a real array: sizeof(nums) = ${a.length} · 4 = ${4 * a.length}, divided by 4 gives ${a.length} elements.`)));
  ['hello', 'exam', 'C'].forEach(w => out('b-sizestr-' + w, 'size', R`char s[] = "${w}";
printf("%d %d", (int)sizeof(s), (int)strlen(s));`, `${w.length + 1} ${w.length}`,
    T(`sizeof-ը հաշվում է նաև վերջի '\\0'-ն՝ ${w.length + 1}, strlen-ը՝ միայն տառերը՝ ${w.length}։`, `sizeof also counts the final '\\0': ${w.length + 1}; strlen counts only the letters: ${w.length}.`)));

  /* operators */
  const cdiv = (a, b) => Math.trunc(a / b), cmod = (a, b) => a - b * Math.trunc(a / b);
  [[17, 5], [-7, 2], [7, -2], [20, 4], [3, 8]].forEach(([a, b]) => out('b-divmod-' + a + '_' + b, 'ops', R`int a = ${a}, b = ${b};
printf("%d %d", a / b, a % b);`, `${cdiv(a, b)} ${cmod(a, b)}`,
    T(`Ամբողջ թվերի բաժանումը կտրում է կոտորակային մասը (դեպի 0)՝ ${a} / ${b} = ${cdiv(a, b)}։ Մնացորդն ունի բաժանելիի նշանը՝ ${a} % ${b} = ${cmod(a, b)}։`, `Integer division drops the fraction (towards 0): ${a} / ${b} = ${cdiv(a, b)}. The remainder has the sign of the first number: ${a} % ${b} = ${cmod(a, b)}.`)));
  [[7, 2], [9, 4], [1, 3]].forEach(([a, b]) => out('b-intdiv-' + a + '_' + b, 'ops', R`double d = ${a} / ${b};
printf("%.1f", d);`, cdiv(a, b).toFixed(1),
    T(`${a} / ${b}-ը երկու int է, ուստի բաժանումն ամբողջ է՝ ${cdiv(a, b)}, և միայն հետո է դառնում double՝ ${cdiv(a, b).toFixed(1)}։ Ճիշտ կլիներ՝ ${a} / ${b}.0 = ${(a / b).toFixed(1)}։`, `${a} / ${b} are two ints, so the division is whole: ${cdiv(a, b)}, and only then it becomes a double: ${cdiv(a, b).toFixed(1)}. ${a} / ${b}.0 would give ${(a / b).toFixed(1)}.`)));
  [5, 0, 9].forEach(A => out('b-incr-' + A, 'ops', R`int i = ${A};
int j = i++;
int k = ++i;
printf("%d %d %d", i, j, k);`, `${A + 2} ${A} ${A + 2}`,
    T(`j = i++՝ j-ն ստանում է հին արժեքը (${A}), հետո i = ${A + 1}։ k = ++i՝ նախ i = ${A + 2}, հետո k = ${A + 2}։`, `j = i++: j gets the old value (${A}), then i = ${A + 1}. k = ++i: first i = ${A + 2}, then k = ${A + 2}.`)));
  [4, 7].forEach(A => out('b-compound-' + A, 'ops', R`int x = ${A};
x *= 2 + 3;
printf("%d", x);`, String(A * 5),
    T(`x *= 2 + 3 նշանակում է x = x * (2 + 3) = ${A} · 5 = ${A * 5}, ոչ թե x * 2 + 3։`, `x *= 2 + 3 means x = x * (2 + 3) = ${A} · 5 = ${A * 5}, not x * 2 + 3.`)));
  [[1, 10, 3], [2, 12, 4], [0, 20, 5]].forEach(([a, b, c]) => { let s = 0; const seen = []; for (let i = a; i <= b; i += c) { s += i; seen.push(i); } out('b-forsum-' + a + '_' + b + '_' + c, 'ops', R`int s = 0;
for (int i = ${a}; i <= ${b}; i += ${c})
    s += i;
printf("%d", s);`, String(s),
    T(`i-ն ընդունում է ${seen.join(', ')} արժեքները՝ ${seen.join(' + ')} = ${s}։`, `i takes the values ${seen.join(', ')}: ${seen.join(' + ')} = ${s}.`)); });
  [12345, 7, 1000].forEach(n => out('b-digits-' + n, 'ops', R`int n = ${n}, c = 0;
while (n > 0) {
    c++;
    n /= 10;
}
printf("%d", c);`, String(String(n).length),
    T(`Ամեն քայլ n /= 10 ջնջում է մեկ թվանշան՝ ${String(n).length} քայլ։`, `Every n /= 10 removes one digit: ${String(n).length} steps.`)));
  out('b-dowhile-0', 'ops', R`int n = 0, c = 0;
do {
    c++;
    n /= 10;
} while (n > 0);
printf("%d", c);`, '1', T('do-while-ը մարմինը կատարում է առնվազն մեկ անգամ, նույնիսկ եթե պայմանը սկզբից կեղծ է։', 'do-while runs its body at least once, even if the condition is false from the start.'));
  [[10, 2, 5], [8, 0, 4]].forEach(([n, skip, stop]) => { const seen = []; for (let i = 0; i < n; i++) { if (i === skip) continue; if (i === stop) break; seen.push(i); } out('b-brk-' + skip + '_' + stop, 'ops', R`for (int i = 0; i < ${n}; i++) {
    if (i == ${skip}) continue;
    if (i == ${stop}) break;
    printf("%d ", i);
}`, seen.join(' '),
    T(`continue-ը բաց է թողնում ${skip}-ը, break-ը կանգնեցնում է ցիկլը ${stop}-ի վրա (այն չի տպվում)։`, `continue skips ${skip}; break stops the loop at ${stop} (it is not printed).`)); });
  [7, 10, 11].forEach(x => out('b-ifelse-' + x, 'ops', R`int x = ${x};
if (x > 10) printf("big");
else if (x > 5) printf("medium");
else printf("small");`, x > 10 ? 'big' : x > 5 ? 'medium' : 'small',
    T(`Ստուգումները գնում են հերթով. ${x} > 10՝ ${x > 10 ? 'այո' : 'ոչ'}${x > 10 ? '' : `, ${x} > 5՝ ${x > 5 ? 'այո' : 'ոչ'}`}։`, `The checks go in order: ${x} > 10 is ${x > 10}${x > 10 ? '' : `, ${x} > 5 is ${x > 5}`}.`)));
  out('b-assign-if', 'ops', R`int x = 5;
if (x = 0) printf("yes");
else printf("no %d", x);`, 'no 0', T('x = 0-ն վերագրում է, ոչ թե համեմատում. x-ը դառնում է 0, իսկ 0-ն կեղծ է։ Համեմատությունը == է։', 'x = 0 assigns, it does not compare: x becomes 0, and 0 is false. Comparison is ==.'));
  [2, 25, 0].forEach(k => out('b-char-' + k, 'ops', R`char c = 'a' + ${k};
printf("%c %d", c, c);`, `${String.fromCharCode(97 + k)} ${97 + k}`,
    T(`'a'-ի ASCII կոդը 97 է՝ 97 + ${k} = ${97 + k} = '${String.fromCharCode(97 + k)}'։ %c-ն տպում է տառը, %d-ն՝ կոդը։`, `'a' is 97 in ASCII: 97 + ${k} = ${97 + k} = '${String.fromCharCode(97 + k)}'. %c prints the letter, %d the code.`)));
  out('b-chardigit', 'ops', R`char d = '7';
printf("%d %d", d - '0', d);`, '7 55', T("'7'-ի կոդը 55 է, '0'-ինը՝ 48. d - '0' = 7՝ թվանշանից թիվ ստանալու ձևն է։", "'7' is 55 in ASCII and '0' is 48: d - '0' = 7, the usual way to turn a digit into a number."));
  out('b-charcase', 'ops', R`char c = 'G';
c += 32;
printf("%c", c);`, 'g', T("Մեծատառը և փոքրատառը տարբերվում են 32-ով ('A' = 65, 'a' = 97)՝ 'G' + 32 = 'g'։", "Upper- and lowercase letters differ by 32 ('A' = 65, 'a' = 97): 'G' + 32 = 'g'."));
  [4, 5].forEach(n => out('b-nested-' + n, 'ops', R`int c = 0;
for (int i = 0; i < ${n}; i++)
    for (int j = i; j < ${n}; j++)
        c++;
printf("%d", c);`, String(n * (n + 1) / 2),
    T(`Ներքին ցիկլը կատարվում է ${Array.from({ length: n }, (_, i) => n - i).join(' + ')} = ${n * (n + 1) / 2} անգամ։`, `The inner loop runs ${Array.from({ length: n }, (_, i) => n - i).join(' + ')} = ${n * (n + 1) / 2} times.`)));

  /* arrays and strings */
  [['hello', 'j'], ['cat', 'b']].forEach(([w, ch]) => out('b-strset-' + w, 'str', R`char s[] = "${w}";
s[0] = '${ch}';
printf("%s", s);`, ch + w.slice(1),
    T(`char s[]-ը տողի պատճենն է զանգվածում, այն կարելի է փոխել՝ s[0] = '${ch}'։`, `char s[] is a copy of the text in an array, so it can be changed: s[0] = '${ch}'.`)));
  [['program', 4], ['computer', 3]].forEach(([w, k]) => out('b-strcut-' + w, 'str', R`char s[] = "${w}";
s[${k}] = '\0';
printf("%s %d", s, (int)strlen(s));`, `${w.slice(0, k)} ${k}`,
    T(`'\\0'-ն տողի վերջն է։ s[${k}] = '\\0'-ից հետո printf-ը և strlen-ը կանգ են առնում ${k}-րդ դիրքում։`, `'\\0' ends a string. After s[${k}] = '\\0', printf and strlen stop at position ${k}.`)));
  [['banana', 'a'], ['mississippi', 's']].forEach(([w, ch]) => out('b-count-' + w, 'str', R`char s[] = "${w}";
int c = 0;
for (int i = 0; s[i] != '\0'; i++)
    if (s[i] == '${ch}') c++;
printf("%d", c);`, String(w.split(ch).length - 1),
    T(`Ցիկլն անցնում է բոլոր տառերով մինչև '\\0' և հաշվում '${ch}'-երը՝ ${w.split(ch).length - 1}։`, `The loop walks every letter up to '\\0' and counts the '${ch}'s: ${w.split(ch).length - 1}.`)));
  ['code', 'exam'].forEach(w => out('b-rev-' + w, 'str', R`char s[] = "${w}";
for (int i = (int)strlen(s) - 1; i >= 0; i--)
    printf("%c", s[i]);`, w.split('').reverse().join(''),
    T('Ցիկլը սկսում է վերջին տառից (strlen − 1) և գնում դեպի 0։', 'The loop starts at the last letter (strlen − 1) and goes down to 0.')));
  [[3, 8, 5, 6, 1, 4], [10, 7, 2, 9]].forEach(a => { const s = a.filter(x => x % 2 === 0).reduce((x, y) => x + y, 0); out('b-evensum-' + a.length, 'str', R`int a[] = {${a.join(', ')}};
int s = 0;
for (int i = 0; i < ${a.length}; i++)
    if (a[i] % 2 == 0) s += a[i];
printf("%d", s);`, String(s),
    T(`Զույգ տարրերն են՝ ${a.filter(x => x % 2 === 0).join(' + ')} = ${s}։`, `The even elements: ${a.filter(x => x % 2 === 0).join(' + ')} = ${s}.`)); });

  /* functions and recursion */
  const fact = n => n <= 1 ? 1 : n * fact(n - 1), fib = n => n < 2 ? n : fib(n - 1) + fib(n - 2);
  [5, 4, 6].forEach(n => out('b-fact-' + n, 'func', R`int f(int n) {
    if (n <= 1) return 1;
    return n * f(n - 1);
}

int main() {
    printf("%d", f(${n}));
}`, String(fact(n)),
    T(`f(${n}) = ${Array.from({ length: n }, (_, i) => n - i).join(' · ')} = ${fact(n)}։`, `f(${n}) = ${Array.from({ length: n }, (_, i) => n - i).join(' · ')} = ${fact(n)}.`), { full: true }));
  [6, 7].forEach(n => out('b-fib-' + n, 'func', R`int fib(int n) {
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}

int main() {
    printf("%d", fib(${n}));
}`, String(fib(n)),
    T(`fib՝ 0, 1, 1, 2, 3, 5, 8, 13, … fib(${n}) = ${fib(n)}։`, `fib: 0, 1, 1, 2, 3, 5, 8, 13, … fib(${n}) = ${fib(n)}.`), { full: true }));
  [1234, 907].forEach(n => out('b-dsum-' + n, 'func', R`int s(int n) {
    return n == 0 ? 0 : n % 10 + s(n / 10);
}

int main() {
    printf("%d", s(${n}));
}`, String(String(n).split('').reduce((a, d) => a + +d, 0)),
    T(`n % 10-ը վերջին թվանշանն է, n / 10-ը՝ մնացածը՝ ${String(n).split('').reverse().join(' + ')} = ${String(n).split('').reduce((a, d) => a + +d, 0)}։`, `n % 10 is the last digit, n / 10 the rest: ${String(n).split('').reverse().join(' + ')} = ${String(n).split('').reduce((a, d) => a + +d, 0)}.`), { full: true }));
  [[true], [false]].forEach(([after]) => out('b-recprint-' + (after ? 'up' : 'down'), 'func', after ? R`void p(int n) {
    if (n == 0) return;
    p(n - 1);
    printf("%d ", n);
}

int main() {
    p(3);
}` : R`void p(int n) {
    if (n == 0) return;
    printf("%d ", n);
    p(n - 1);
}

int main() {
    p(3);
}`, after ? '1 2 3' : '3 2 1',
    after ? T('printf-ը ռեկուրսիվ կանչից հետո է, ուստի տպումը սկսվում է ամենախորը կանչից՝ 1, 2, 3։', 'printf comes after the recursive call, so printing starts from the deepest call: 1, 2, 3.')
      : T('printf-ը ռեկուրսիվ կանչից առաջ է՝ 3, 2, 1։', 'printf comes before the recursive call: 3, 2, 1.'), { full: true }));
  [[true], [false]].forEach(([stat]) => out('b-static-' + (stat ? 's' : 'l'), 'func', R`void f() {
    ${stat ? 'static int c = 0;' : 'int c = 0;'}
    c++;
    printf("%d ", c);
}

int main() {
    f();
    f();
    f();
}`, stat ? '1 2 3' : '1 1 1',
    stat ? T('static փոփոխականը ստեղծվում է մեկ անգամ և պահում իր արժեքը կանչից կանչ։', 'A static variable is created once and keeps its value between calls.')
      : T('Սովորական լոկալ փոփոխականը ամեն կանչի ժամանակ նորից 0 է։', 'An ordinary local variable starts at 0 again on every call.'), { full: true }));
  out('b-shadow', 'func', R`int x = 1;

void f() {
    x = x + 1;
}

int main() {
    int x = 10;
    f();
    printf("%d", x);
}`, '10', T('main-ի ներսի x-ը լոկալ է և «ծածկում» է գլոբալ x-ը։ f-ը փոխում է գլոբալը (2), իսկ տպվում է լոկալը՝ 10։', 'The x inside main is local and hides the global x. f changes the global one (to 2), but the local one is printed: 10.'), { full: true });

  /* =================== Part C: write a function =================== */
  /* tests: printf lines run after the student's code; expect: what they must print */
  const tst = (call, expect) => ({ call, expect: String(expect) });
  const sumTo = n => n * (n + 1) / 2;
  task('c-sum', 'write', 'c1', T('Գրեք ֆունկցիա, որը որպես պարամետր ստանում է N ամբողջ թիվը և վերադարձնում է 1-ից N թվերի գումարը։', 'Write a function that takes an integer N as a parameter and returns the sum of the numbers from 1 to N.'),
    'int sum_to(int n)', R`int sum_to(int n) {
    int s = 0;
    for (int i = 1; i <= n; i++)
        s += i;
    return s;
}`, [5, 1, 10, 100, 0].map(n => tst(`printf("%d", sum_to(${n}));`, sumTo(n))),
    T('Ցիկլ 1-ից N, ամեն i-ն գումարում ենք s-ին։ Կարելի է նաև բանաձևով՝ n * (n + 1) / 2։ N = 0-ի դեպքում պատասխանը 0 է։', 'Loop from 1 to N and add every i to s. The formula n * (n + 1) / 2 also works. For N = 0 the answer is 0.'), true);
  const facts = [1, 1, 2, 6, 24, 120, 720, 5040];
  task('c-fact', 'write', 'c1', T('Գրեք ֆունկցիա, որը ստանում է n ամբողջ թիվը (n ≥ 0) և վերադարձնում է n!-ը (ֆակտորիալ)։', 'Write a function that takes an integer n (n ≥ 0) and returns n! (factorial).'),
    'int factorial(int n)', R`int factorial(int n) {
    int f = 1;
    for (int i = 2; i <= n; i++)
        f *= i;
    return f;
}`, [0, 1, 5, 7].map(n => tst(`printf("%d", factorial(${n}));`, facts[n])), T('Սկսում ենք 1-ից (ոչ թե 0-ից, այլապես արտադրյալը միշտ 0 կլինի). 0! = 1։', 'Start from 1 (not 0, or the product is always 0). 0! = 1.'));
  task('c-digits', 'write', 'c1', T('Գրեք ֆունկցիա, որը ստանում է n ≥ 0 ամբողջ թիվը և վերադարձնում է նրա թվանշանների քանակը։', 'Write a function that takes an integer n ≥ 0 and returns how many digits it has.'),
    'int count_digits(int n)', R`int count_digits(int n) {
    int c = 0;
    do {
        c++;
        n /= 10;
    } while (n > 0);
    return c;
}`, [[12345, 5], [7, 1], [0, 1], [1000, 4]].map(([n, e]) => tst(`printf("%d", count_digits(${n}));`, e)), T('Ամեն n /= 10 ջնջում է մեկ թվանշան։ do-while-ի շնորհիվ 0-ն ունի 1 թվանշան։', 'Every n /= 10 removes a digit. do-while makes 0 count as 1 digit.'));
  task('c-dsum', 'write', 'c1', T('Գրեք ֆունկցիա, որը ստանում է n ≥ 0 ամբողջ թիվը և վերադարձնում է նրա թվանշանների գումարը։', 'Write a function that takes an integer n ≥ 0 and returns the sum of its digits.'),
    'int digit_sum(int n)', R`int digit_sum(int n) {
    int s = 0;
    while (n > 0) {
        s += n % 10;
        n /= 10;
    }
    return s;
}`, [[1234, 10], [907, 16], [0, 0], [5, 5]].map(([n, e]) => tst(`printf("%d", digit_sum(${n}));`, e)), T('n % 10՝ վերջին թվանշանը, n /= 10՝ ջնջում ենք այն։', 'n % 10 is the last digit, n /= 10 removes it.'));
  task('c-prime', 'write', 'c1', T('Գրեք ֆունկցիա, որը ստանում է n ամբողջ թիվը և վերադարձնում է true, եթե n-ը պարզ թիվ է, և false՝ հակառակ դեպքում։', 'Write a function that takes an integer n and returns true if n is a prime number, and false otherwise.'),
    'bool is_prime(int n)', R`bool is_prime(int n) {
    if (n < 2) return false;
    for (int i = 2; i * i <= n; i++)
        if (n % i == 0) return false;
    return true;
}`, [[2, 1], [17, 1], [1, 0], [15, 0], [97, 1], [0, 0]].map(([n, e]) => tst(`printf("%d", is_prime(${n}));`, e)), T('1-ը և 0-ն պարզ չեն։ Բավական է ստուգել բաժանարարները մինչև √n (i * i <= n)։', '1 and 0 are not prime. It is enough to check divisors up to √n (i * i <= n).'));
  task('c-power', 'write', 'c1', T('Գրեք ֆունկցիա, որը ստանում է a և b (b ≥ 0) ամբողջ թվերը և վերադարձնում է a^b-ն (առանց pow-ի)։', 'Write a function that takes integers a and b (b ≥ 0) and returns a to the power b (without pow).'),
    'int power(int a, int b)', R`int power(int a, int b) {
    int r = 1;
    for (int i = 0; i < b; i++)
        r *= a;
    return r;
}`, [[2, 10, 1024], [3, 0, 1], [5, 3, 125], [-2, 3, -8]].map(([a, b, e]) => tst(`printf("%d", power(${a}, ${b}));`, e)), T('r = 1-ից սկսած b անգամ բազմապատկում ենք a-ով։ a^0 = 1։', 'Start with r = 1 and multiply by a, b times. a^0 = 1.'));
  task('c-sumeven', 'write', 'c1', T('Գրեք ֆունկցիա, որը ստանում է N-ը և վերադարձնում է 1-ից N զույգ թվերի գումարը։', 'Write a function that takes N and returns the sum of the even numbers from 1 to N.'),
    'int sum_even(int n)', R`int sum_even(int n) {
    int s = 0;
    for (int i = 2; i <= n; i += 2)
        s += i;
    return s;
}`, [[10, 30], [1, 0], [7, 12], [2, 2]].map(([n, e]) => tst(`printf("%d", sum_even(${n}));`, e)), T('Սկսում ենք 2-ից և քայլում 2-ով (կամ ստուգում ենք i % 2 == 0)։', 'Start at 2 and step by 2 (or check i % 2 == 0).'));
  task('c-gcd', 'write', 'c1', T('Գրեք ֆունկցիա, որը ստանում է a և b դրական ամբողջ թվերը և վերադարձնում է նրանց ամենամեծ ընդհանուր բաժանարարը։', 'Write a function that takes positive integers a and b and returns their greatest common divisor.'),
    'int gcd(int a, int b)', R`int gcd(int a, int b) {
    while (b != 0) {
        int t = a % b;
        a = b;
        b = t;
    }
    return a;
}`, [[12, 18, 6], [7, 5, 1], [100, 75, 25], [9, 9, 9]].map(([a, b, e]) => tst(`printf("%d", gcd(${a}, ${b}));`, e)), T('Էվկլիդեսի ալգորիթմ՝ (a, b) → (b, a % b), մինչև b = 0։', 'Euclid’s algorithm: (a, b) → (b, a % b) until b = 0.'));
  task('c-revnum', 'write', 'c1', T('Գրեք ֆունկցիա, որը ստանում է n ≥ 0 ամբողջ թիվը և վերադարձնում է այն հակառակ կարգով գրված (123 → 321)։', 'Write a function that takes an integer n ≥ 0 and returns it written backwards (123 → 321).'),
    'int reverse_number(int n)', R`int reverse_number(int n) {
    int r = 0;
    while (n > 0) {
        r = r * 10 + n % 10;
        n /= 10;
    }
    return r;
}`, [[123, 321], [1200, 21], [7, 7], [0, 0]].map(([n, e]) => tst(`printf("%d", reverse_number(${n}));`, e)), T('r = r * 10 + n % 10՝ վերջին թվանշանը տեղափոխում ենք r-ի վերջ։', 'r = r * 10 + n % 10 moves the last digit to the end of r.'));

  const arr = a => `{${a.join(', ')}}`;
  const arrTest = (fn, a, extra, e) => tst(`int a[] = ${arr(a)}; printf("%d", ${fn}(a, ${a.length}${extra != null ? ', ' + extra : ''}));`, e);
  task('c-alleven', 'write', 'c2', T('Գրեք ֆունկցիա, որը որպես պարամետր ստանում է ամբողջ թվերի զանգված և վերադարձնում է true, եթե բոլոր թվերը զույգ են, և false՝ հակառակ դեպքում։', 'Write a function that takes an array of integers as a parameter and returns true if all the numbers are even, and false otherwise.'),
    'bool all_even(int arr[], int n)', R`bool all_even(int arr[], int n) {
    for (int i = 0; i < n; i++)
        if (arr[i] % 2 != 0)
            return false;
    return true;
}`, [[[2, 4, 6], 1], [[2, 3, 4], 0], [[-4, 0, 8], 1], [[1], 0], [[-3, 2], 0]].map(([a, e]) => arrTest('all_even', a, null, e)),
    T('Զանգվածի չափը (n) փոխանցում ենք առանձին՝ sizeof-ը ֆունկցիայի ներսում չի աշխատի։ Առաջին կենտ թվի դեպքում անմիջապես false։ Կենտ բացասական թվի համար arr[i] % 2-ը −1 է, ուստի ստուգում ենք != 0, ոչ թե == 1։', 'Pass the size (n) separately: sizeof does not work inside the function. Return false at the first odd number. For a negative odd number arr[i] % 2 is −1, so check != 0, not == 1.'), true);
  task('c-asum', 'write', 'c2', T('Գրեք ֆունկցիա, որը ստանում է ամբողջ թվերի զանգված և վերադարձնում է նրա տարրերի գումարը։', 'Write a function that takes an array of integers and returns the sum of its elements.'),
    'int array_sum(int arr[], int n)', R`int array_sum(int arr[], int n) {
    int s = 0;
    for (int i = 0; i < n; i++)
        s += arr[i];
    return s;
}`, [[[1, 2, 3], 6], [[5], 5], [[-2, 7, -5], 0]].map(([a, e]) => arrTest('array_sum', a, null, e)), T('s = 0, հետո ավելացնում ենք բոլոր տարրերը։', 's = 0, then add every element.'));
  task('c-amax', 'write', 'c2', T('Գրեք ֆունկցիա, որը ստանում է ամբողջ թվերի զանգված և վերադարձնում է ամենամեծ տարրը։', 'Write a function that takes an array of integers and returns the largest element.'),
    'int array_max(int arr[], int n)', R`int array_max(int arr[], int n) {
    int m = arr[0];
    for (int i = 1; i < n; i++)
        if (arr[i] > m)
            m = arr[i];
    return m;
}`, [[[3, 9, 2], 9], [[-5, -2, -8], -2], [[4], 4]].map(([a, e]) => arrTest('array_max', a, null, e)), T('Սկսում ենք arr[0]-ից, ոչ թե 0-ից, այլապես բոլորը բացասական լինելու դեպքում պատասխանը սխալ կլինի։', 'Start from arr[0], not 0, or an all-negative array gives a wrong answer.'));
  task('c-aneg', 'write', 'c2', T('Գրեք ֆունկցիա, որը ստանում է ամբողջ թվերի զանգված և վերադարձնում է բացասական տարրերի քանակը։', 'Write a function that takes an array of integers and returns how many elements are negative.'),
    'int count_negative(int arr[], int n)', R`int count_negative(int arr[], int n) {
    int c = 0;
    for (int i = 0; i < n; i++)
        if (arr[i] < 0)
            c++;
    return c;
}`, [[[1, -2, -3, 0], 2], [[5, 6], 0], [[-1], 1]].map(([a, e]) => arrTest('count_negative', a, null, e)), T('0-ն բացասական չէ՝ ստուգում ենք < 0։', '0 is not negative: check < 0.'));
  task('c-contains', 'write', 'c2', T('Գրեք ֆունկցիա, որը ստանում է ամբողջ թվերի զանգված և x թիվը և վերադարձնում է true, եթե x-ը կա զանգվածում, և false՝ հակառակ դեպքում։', 'Write a function that takes an array of integers and a number x and returns true if x is in the array, and false otherwise.'),
    'bool contains(int arr[], int n, int x)', R`bool contains(int arr[], int n, int x) {
    for (int i = 0; i < n; i++)
        if (arr[i] == x)
            return true;
    return false;
}`, [[[1, 5, 9], 5, 1], [[1, 5, 9], 4, 0], [[7], 7, 1]].map(([a, x, e]) => arrTest('contains', a, x, e)), T('Գտնելուն պես՝ true։ false-ը վերադարձնում ենք միայն ցիկլից հետո։', 'Return true as soon as it is found; return false only after the loop.'));
  task('c-sorted', 'write', 'c2', T('Գրեք ֆունկցիա, որը ստանում է ամբողջ թվերի զանգված և վերադարձնում է true, եթե այն դասավորված է աճման կարգով (յուրաքանչյուր տարր ≤ հաջորդին), և false՝ հակառակ դեպքում։', 'Write a function that takes an array of integers and returns true if it is sorted in ascending order (each element ≤ the next), and false otherwise.'),
    'bool is_sorted(int arr[], int n)', R`bool is_sorted(int arr[], int n) {
    for (int i = 0; i + 1 < n; i++)
        if (arr[i] > arr[i + 1])
            return false;
    return true;
}`, [[[1, 2, 2, 5], 1], [[3, 1, 2], 0], [[4], 1], [[1, 3, 2], 0]].map(([a, e]) => arrTest('is_sorted', a, null, e)), T('Համեմատում ենք հարևան տարրերը. i + 1 < n, որպեսզի դուրս չգանք զանգվածից։', 'Compare neighbours; i + 1 < n keeps us inside the array.'));
  task('c-counteven', 'write', 'c2', T('Գրեք ֆունկցիա, որը ստանում է ամբողջ թվերի զանգված և վերադարձնում է զույգ տարրերի քանակը։', 'Write a function that takes an array of integers and returns how many elements are even.'),
    'int count_even(int arr[], int n)', R`int count_even(int arr[], int n) {
    int c = 0;
    for (int i = 0; i < n; i++)
        if (arr[i] % 2 == 0)
            c++;
    return c;
}`, [[[1, 2, 3, 4], 2], [[0, -2, 5], 2], [[7], 0]].map(([a, e]) => arrTest('count_even', a, null, e)), T('0-ն և բացասական զույգ թվերը նույնպես զույգ են (x % 2 == 0)։', '0 and negative even numbers are even too (x % 2 == 0).'));

  const strTest = (fn, w) => tst(`char s[] = "${w}"; ${fn}(s); printf("%s", s);`, null);
  const inPlace = (id, q, fn, model, words, f, ex, tpl) => task(id, 'write', 'c3', q, `void ${fn}(char *s)`, model,
    words.map(w => Object.assign(strTest(fn, w), { expect: f(w) })), ex, tpl);
  inPlace('c-atob', T("Գրեք ֆունկցիա, որը որպես պարամետր ստանում է տող և նրանում յուրաքանչյուր 'a' տառը փոխում է 'b'-ի։", "Write a function that takes a string as a parameter and changes every letter 'a' in it to 'b'."), 'replace_a', R`void replace_a(char *s) {
    for (int i = 0; s[i] != '\0'; i++)
        if (s[i] == 'a')
            s[i] = 'b';
}`, ['banana', 'abc', 'xyz', '', 'aAa'], w => w.replace(/a/g, 'b'),
    T("Տողը փոխվում է տեղում՝ ֆունկցիան ստանում է հասցեն։ Ցիկլն ավարտվում է '\\0'-ի վրա։ Միայն փոքրատառ 'a'-ն է փոխվում։", "The string changes in place: the function gets its address. The loop ends at '\\0'. Only lowercase 'a' changes."), true);
  inPlace('c-upper', T('Գրեք ֆունկցիա, որը ստանում է տող և բոլոր փոքրատառ լատինական տառերը դարձնում է մեծատառ (տեղում)։', 'Write a function that takes a string and changes every lowercase Latin letter to uppercase (in place).'), 'to_upper', R`void to_upper(char *s) {
    for (int i = 0; s[i] != '\0'; i++)
        if (s[i] >= 'a' && s[i] <= 'z')
            s[i] -= 32;
}`, ['hello', 'C is fun!', 'ABC', ''], w => w.toUpperCase(), T("'a' − 'A' = 32. Կարելի է նաև toupper()՝ <ctype.h>-ից։", "'a' − 'A' = 32. toupper() from <ctype.h> also works."));
  inPlace('c-revstr', T('Գրեք ֆունկցիա, որը ստանում է տող և շրջում է այն տեղում ("abc" → "cba")։', 'Write a function that takes a string and reverses it in place ("abc" → "cba").'), 'reverse', R`void reverse(char *s) {
    int n = strlen(s);
    for (int i = 0; i < n / 2; i++) {
        char t = s[i];
        s[i] = s[n - 1 - i];
        s[n - 1 - i] = t;
    }
}`, ['abc', 'exam', 'x', ''], w => w.split('').reverse().join(''), T('Փոխում ենք առաջինը վերջինի հետ, երկրորդը՝ նախավերջինի և այլն, մինչև մեջտեղ (n / 2)։ Մինչև n գնալը կշրջի երկու անգամ։', 'Swap the first with the last, the second with the one before last, and so on up to the middle (n / 2). Going up to n would swap everything back.'));
  inPlace('c-under', T("Գրեք ֆունկցիա, որը ստանում է տող և յուրաքանչյուր բացատ փոխում է '_'-ի։", "Write a function that takes a string and replaces every space with '_'."), 'spaces_to_underscores', R`void spaces_to_underscores(char *s) {
    for (int i = 0; s[i] != '\0'; i++)
        if (s[i] == ' ')
            s[i] = '_';
}`, ['hello world', 'a b c', 'none'], w => w.replace(/ /g, '_'), T("Բացատը ' ' է (char), ոչ թե \" \" (տող)։", "A space is ' ' (a char), not \" \" (a string)."));
  inPlace('c-swapcase', T('Գրեք ֆունկցիա, որը ստանում է տող և մեծատառերը դարձնում է փոքրատառ, իսկ փոքրատառերը՝ մեծատառ։', 'Write a function that takes a string and turns uppercase letters into lowercase and lowercase into uppercase.'), 'swap_case', R`void swap_case(char *s) {
    for (int i = 0; s[i] != '\0'; i++) {
        if (s[i] >= 'a' && s[i] <= 'z') s[i] -= 32;
        else if (s[i] >= 'A' && s[i] <= 'Z') s[i] += 32;
    }
}`, ['Hello', 'aBc 1!', ''], w => w.replace(/[a-zA-Z]/g, c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()), T('else if՝ որպեսզի նոր փոխված տառը նորից չփոխենք։', 'Use else if, so a letter just changed is not changed back.'));

  const newStr = (id, q, sig, model, calls, ex, tpl) => task(id, 'mem', 'c4', q, sig, model, calls.map(([call, e]) => tst(call, e)), ex, tpl);
  newStr('c-newatob', T("Գրեք ֆունկցիա, որը որպես պարամետր ստանում է տող և վերադարձնում է նոր տող, որում յուրաքանչյուր 'a' տառը փոխարինված է 'b'-ով։", "Write a function that takes a string as a parameter and returns a new string in which every letter 'a' is replaced with 'b'."),
    'char *replaced_a(const char *s)', R`char *replaced_a(const char *s) {
    int n = strlen(s);
    char *r = malloc(n + 1);
    for (int i = 0; i <= n; i++)
        r[i] = (s[i] == 'a') ? 'b' : s[i];
    return r;
}`, ['banana', 'abc', '', 'xyz'].map(w => [`char *r = replaced_a("${w}"); printf("%s", r); free(r);`, w.replace(/a/g, 'b')]).concat([[`char s[] = "aaa"; char *r = replaced_a(s); printf("%s %s", s, r); free(r);`, 'aaa bbb']]),
    T("Նոր տողի համար հիշողություն ենք վերցնում malloc-ով՝ strlen + 1 (մեկը '\\0'-ի համար)։ Ցիկլը գնում է մինչև i <= n, որպեսզի '\\0'-ն էլ պատճենվի։ Սկզբնական տողը չի փոխվում։ Լոկալ զանգվածի հասցե վերադարձնել չի կարելի՝ ֆունկցիայից հետո այն այլևս չկա։", "Take memory for the new string with malloc: strlen + 1 (one for '\\0'). The loop goes to i <= n so '\\0' is copied too. The original string does not change. Never return the address of a local array: it is gone after the function returns."), true);
  newStr('c-upcopy', T('Գրեք ֆունկցիա, որը ստանում է տող և վերադարձնում է նոր տող՝ նույնը, բայց մեծատառերով։', 'Write a function that takes a string and returns a new string: the same text in uppercase.'),
    'char *upper_copy(const char *s)', R`char *upper_copy(const char *s) {
    int n = strlen(s);
    char *r = malloc(n + 1);
    for (int i = 0; i <= n; i++)
        r[i] = (s[i] >= 'a' && s[i] <= 'z') ? s[i] - 32 : s[i];
    return r;
}`, ['hello', 'Exam 1', ''].map(w => [`char *r = upper_copy("${w}"); printf("%s", r); free(r);`, w.toUpperCase()]), T("malloc(n + 1), պատճենում ենք '\\0'-ով հանդերձ, փոխելով փոքրատառերը։", "malloc(n + 1), copy including '\\0', changing lowercase letters."));
  newStr('c-revcopy', T('Գրեք ֆունկցիա, որը ստանում է տող և վերադարձնում է նոր տող՝ հակառակ կարգով։', 'Write a function that takes a string and returns a new string with the text reversed.'),
    'char *reversed(const char *s)', R`char *reversed(const char *s) {
    int n = strlen(s);
    char *r = malloc(n + 1);
    for (int i = 0; i < n; i++)
        r[i] = s[n - 1 - i];
    r[n] = '\0';
    return r;
}`, ['abc', 'exam', ''].map(w => [`char *r = reversed("${w}"); printf("%s", r); free(r);`, w.split('').reverse().join('')]), T("Վերջում մի մոռացեք r[n] = '\\0'-ն։", "Do not forget r[n] = '\\0' at the end."));
  newStr('c-dup', T('Գրեք ֆունկցիա, որը ստանում է տող և վերադարձնում է նրա պատճենը նոր հիշողությունում (առանց strdup-ի)։', 'Write a function that takes a string and returns a copy of it in new memory (without strdup).'),
    'char *copy_string(const char *s)', R`char *copy_string(const char *s) {
    char *r = malloc(strlen(s) + 1);
    strcpy(r, s);
    return r;
}`, [[`char s[] = "hi"; char *r = copy_string(s); s[0] = 'X'; printf("%s %s", s, r); free(r);`, 'Xi hi'], [`char *r = copy_string(""); printf("[%s]", r); free(r);`, '[]'], [`char *r = copy_string("hello world"); printf("%s %d", r, (int)strlen(r)); free(r);`, 'hello world 11']],
    T('Պատճենը առանձին հիշողություն է՝ սկզբնականը փոխելը պատճենի վրա չի ազդում։ r = s-ը պատճեն չէ, դա նույն հասցեն է։', 'A copy is separate memory: changing the original does not affect it. r = s is not a copy, it is the same address.'));
  newStr('c-join', T('Գրեք ֆունկցիա, որը ստանում է երկու տող և վերադարձնում է նոր տող՝ դրանց միացումը։', 'Write a function that takes two strings and returns a new string that joins them.'),
    'char *join(const char *a, const char *b)', R`char *join(const char *a, const char *b) {
    char *r = malloc(strlen(a) + strlen(b) + 1);
    strcpy(r, a);
    strcat(r, b);
    return r;
}`, [['ab', 'cd'], ['', 'x'], ['hello ', 'world']].map(([a, b]) => [`char *r = join("${a}", "${b}"); printf("%s", r); free(r);`, a + b]), T("Չափը՝ strlen(a) + strlen(b) + 1։ strcpy, հետո strcat։", "Size: strlen(a) + strlen(b) + 1. strcpy, then strcat."));
  newStr('c-nota', T("Գրեք ֆունկցիա, որը ստանում է տող և վերադարձնում է նոր տող՝ առանց 'a' տառերի։", "Write a function that takes a string and returns a new string without the letters 'a'."),
    'char *without_a(const char *s)', R`char *without_a(const char *s) {
    char *r = malloc(strlen(s) + 1);
    int j = 0;
    for (int i = 0; s[i] != '\0'; i++)
        if (s[i] != 'a')
            r[j++] = s[i];
    r[j] = '\0';
    return r;
}`, ['banana', 'aaa', 'xyz'].map(w => [`char *r = without_a("${w}"); printf("[%s]", r); free(r);`, `[${w.replace(/a/g, '')}]`]), T("Երկու ինդեքս՝ i-ն կարդում է, j-ն գրում։ Վերջում՝ r[j] = '\\0'։", "Two indexes: i reads, j writes. At the end: r[j] = '\\0'."));

  /* ---------- theory per topic ---------- */
  const GUIDE = {
    range: { eli5: T('Բիթը լամպ է՝ վառ (1) կամ անջատ (0)։ 8 լամպ = 1 բայթ = 256 տարբեր վիճակ։', 'A bit is a lamp: on (1) or off (0). 8 lamps = 1 byte = 256 different states.'),
      formal: [T('1 բայթ = 8 բիթ։ n բիթը տալիս է $2^n$ արժեք։', '1 byte = 8 bits. n bits give $2^n$ values.'), T('Առանց նշանի (unsigned)՝ $0 … 2^n - 1$ (1 բայթ՝ 0 … 255)։', 'Unsigned: $0 … 2^n - 1$ (1 byte: 0 … 255).'), T('Նշանով (signed, լրացուցիչ կոդ)՝ $-2^{n-1} … 2^{n-1} - 1$ (1 բայթ՝ −128 … 127, 2 բայթ՝ −32768 … 32767)։', 'Signed (two’s complement): $-2^{n-1} … 2^{n-1} - 1$ (1 byte: −128 … 127, 2 bytes: −32768 … 32767).'), T('64-բիթանոց համակարգում՝ char 1, int 4, double 8, ցուցիչ 8 բայթ։', 'On a 64-bit system: char 1, int 4, double 8, pointer 8 bytes.')],
      traps: [T('Ամենամեծ նշանով բայթը 127 է, ոչ թե 128 կամ 255։', 'The largest signed byte is 127, not 128 or 255.'), T('Ամենափոքրը −128 է, ոչ թե −127։', 'The smallest is −128, not −127.')] },
    bin: { eli5: T('Տասական համակարգում ամեն դիրք 10 անգամ ավելի «ծանր» է, երկուականում՝ 2 անգամ. 128, 64, 32, 16, 8, 4, 2, 1։', 'In decimal every place is worth 10 times more; in binary, 2 times more: 128, 64, 32, 16, 8, 4, 2, 1.'),
      formal: [T('Տասականից երկուական՝ բաժանում ենք 2-ի, գրում մնացորդները, կարդում ներքևից վերև։', 'Decimal to binary: divide by 2, write the remainders, read them from the bottom up.'), T('Կամ՝ հանում ենք 2-ի ամենամեծ աստիճանը. 124 = 64 + 32 + 16 + 8 + 4 → 0111 1100։', 'Or take away the largest power of 2: 124 = 64 + 32 + 16 + 8 + 4 → 0111 1100.'), T('Երկուականից տասական՝ գումարում ենք 1 բիթերի կշիռները։', 'Binary to decimal: add the weights of the 1 bits.')],
      traps: [T('«Մեկ բայթ» նշանակում է ճիշտ 8 բիթ. գրեք առջևի զրոները (0111 1100, ոչ թե 111 1100)։', '"One byte" means exactly 8 bits: write the leading zeros (0111 1100, not 111 1100).'), T('Մնացորդները կարդացեք ներքևից վերև, ոչ թե վերևից ներքև։', 'Read the remainders from the bottom up, not the top down.')] },
    neg: { eli5: T('Համակարգիչը բացասական թիվ գրելու համար «շրջում» է բոլոր բիթերը և ավելացնում 1։ Այդպես −1 + 1-ը իսկապես տալիս է 0։', 'To write a negative number the computer flips every bit and adds 1. That way −1 + 1 really gives 0.'),
      formal: [T('Լրացուցիչ կոդ (two’s complement)՝ 1) գրել |x|-ը 8 բիթով, 2) շրջել բոլոր բիթերը, 3) գումարել 1։ −42 → 0010 1010 → 1101 0101 → 1101 0110։', 'Two’s complement: 1) write |x| in 8 bits, 2) invert every bit, 3) add 1. −42 → 0010 1010 → 1101 0101 → 1101 0110.'), T('Առաջին բիթը 1՝ թիվը բացասական է։ Ավագ բիթի կշիռը $-128$ է՝ 1101 0110 = −128 + 64 + 16 + 4 + 2 = −42։', 'A first bit of 1 means negative. The top bit weighs $-128$: 1101 0110 = −128 + 64 + 16 + 4 + 2 = −42.'), T('Նշան-մոդուլ (sign-magnitude)՝ առաջին բիթը նշանն է, մնացած 7-ը՝ մոդուլը (−42 = 1010 1010)։', 'Sign-magnitude: the first bit is the sign, the other 7 the size (−42 = 1010 1010).'), T('Հակադարձ կոդ (one’s complement)՝ միայն շրջել բիթերը (−42 = 1101 0101)։', 'One’s complement: just invert the bits (−42 = 1101 0101).')],
      traps: [T('Լրացուցիչ կոդում մի մոռացեք +1-ը։', 'Do not forget the +1 in two’s complement.'), T('Դրական նշանով թիվը գրվում է սովորականի պես՝ առաջին բիթը 0 է։', 'A positive signed number is written as usual: the first bit is 0.'), T('Եթե հարցում մեթոդը նշված չէ, «signed»-ը նշանակում է լրացուցիչ կոդ։', 'If the question does not name a method, "signed" means two’s complement.')] },
    hexoct: { eli5: T('Տասնվեցականի մեկ թվանշանը ճիշտ 4 բիթ է, ութականինը՝ 3։ Դրա համար դրանք երկուականի «կարճ գրառումն» են։', 'One hex digit is exactly 4 bits, one octal digit is 3. That is why they are a short way to write binary.'),
      formal: [T('Տասնվեցական թվանշաններ՝ 0–9, A = 10, B = 11, C = 12, D = 13, E = 14, F = 15։', 'Hex digits: 0–9, A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.'), T('Հեքս → երկուական՝ ամեն թվանշան 4 բիթ. 3C = 0011 1100։ Հակառակը՝ խմբավորել 4-ական բիթ աջից։', 'Hex → binary: every digit becomes 4 bits, 3C = 0011 1100. Back: group 4 bits from the right.'), T('Ութական ↔ երկուական՝ 3-ական բիթ. 57 = 101 111։', 'Octal ↔ binary: 3 bits each, 57 = 101 111.'), T('Հեքս → տասական՝ 3C = 3 · 16 + 12 = 60։ C-ում՝ 0x3C, ութական՝ 074։', 'Hex → decimal: 3C = 3 · 16 + 12 = 60. In C: 0x3C, octal 074.')],
      traps: [T('Խմբավորեք աջից, ոչ թե ձախից. պակասը լրացրեք զրոներով ձախում։', 'Group from the right, not the left; fill the missing bits with zeros on the left.'), T('C-ում 010-ը ութական է՝ 8, ոչ թե 10։', 'In C, 010 is octal: 8, not 10.')] },
    ptr: { eli5: T('Փոփոխականը տուփ է, հասցեն՝ տուփի համարը։ Ցուցիչը թղթիկ է, որի վրա գրված է համարը. *p-ն նշանակում է «գնա այդ տուփը»։', 'A variable is a box and its address is the box number. A pointer is a note with the number written on it; *p means "go to that box".'),
      formal: [T('&x՝ x-ի հասցեն։ int *p = &x;՝ p-ն պահում է x-ի հասցեն։', '&x is the address of x. int *p = &x; makes p hold the address of x.'), T('*p՝ այն արժեքը, որի վրա ցույց է տալիս p-ն. *p = 5;-ը փոխում է x-ը։', '*p is the value p points at; *p = 5; changes x.'), T('Երկու ցուցիչ նույն հասցեով՝ մեկով փոխելը երևում է մյուսով։', 'Two pointers with the same address: a change through one is seen through the other.'), T('p + 1-ը առաջ է գնում մեկ տարրով (int-ի համար 4 բայթ)՝ *(p + i) == p[i]։', 'p + 1 moves one element forward (4 bytes for an int): *(p + i) == p[i].')],
      traps: [T('*p + 1 ≠ *(p + 1)՝ առաջինը արժեք + 1, երկրորդը հաջորդ տարրը։', '*p + 1 ≠ *(p + 1): the first is the value + 1, the second the next element.'), T('Ֆունկցիան կարող է փոխել փոփոխականը միայն եթե ստանում է նրա հասցեն (swap(&x, &y))։', 'A function can change a variable only if it gets its address (swap(&x, &y)).')] },
    size: { eli5: T('sizeof-ը ասում է, թե քանի բայթ է զբաղեցնում բանը։ Զանգվածը ֆունկցիային փոխանցելիս ուղարկվում է միայն հասցեն, ոչ թե ամբողջ զանգվածը։', 'sizeof tells how many bytes something takes. When you pass an array to a function, only its address is sent, not the whole array.'),
      formal: [T('sizeof(char) = 1, sizeof(int) = 4, sizeof(double) = 8, sizeof(ցուցիչ) = 8 (64-բիթանոց)։', 'sizeof(char) = 1, sizeof(int) = 4, sizeof(double) = 8, sizeof(pointer) = 8 (64-bit).'), T('Նույն ֆունկցիայում՝ sizeof(a) / sizeof(a[0]) = տարրերի քանակը։', 'In the same function: sizeof(a) / sizeof(a[0]) = the number of elements.'), T('Պարամետր int a[] կամ int *a՝ ցուցիչ է. sizeof(a) = 8։ Դրա համար չափը փոխանցում են առանձին՝ f(a, n)։', 'A parameter int a[] or int *a is a pointer: sizeof(a) = 8. That is why the size is passed separately: f(a, n).'), T('char s[] = "hi"՝ sizeof(s) = 3 (\'\\0\'-ով), strlen(s) = 2։', 'char s[] = "hi": sizeof(s) = 3 (with \'\\0\'), strlen(s) = 2.')],
      traps: [T('Ֆունկցիայի մեջ sizeof(nums) / sizeof(nums[0])-ը 8 / 4 = 2 է, ոչ թե 5։', 'Inside a function sizeof(nums) / sizeof(nums[0]) is 8 / 4 = 2, not 5.')] },
    ops: { eli5: T('C-ն ամբողջ թվերի հետ աշխատում է «ամբողջ» ձևով. 7 / 2 = 3, իսկ մնացորդը (%) ասում է, թե ինչ մնաց՝ 1։', 'C works with whole numbers in a whole way: 7 / 2 = 3, and the remainder (%) tells what is left: 1.'),
      formal: [T('int / int՝ ամբողջ բաժանում (դեպի 0)՝ −7 / 2 = −3, −7 % 2 = −1։', 'int / int: whole division (towards 0): −7 / 2 = −3, −7 % 2 = −1.'), T('i++՝ նախ օգտագործել, հետո մեծացնել. ++i՝ նախ մեծացնել։', 'i++: use first, then increase; ++i: increase first.'), T('char-ը թիվ է (ASCII)՝ \'a\' = 97, \'A\' = 65, \'0\' = 48։', 'A char is a number (ASCII): \'a\' = 97, \'A\' = 65, \'0\' = 48.'), T('0-ն կեղծ է, մնացած ամեն թիվ՝ ճշմարիտ։ = վերագրում է, == համեմատում։', '0 is false, any other number is true. = assigns, == compares.'), T('continue՝ անցնել հաջորդ քայլին, break՝ դուրս գալ ցիկլից. do-while-ը կատարվում է առնվազն մեկ անգամ։', 'continue jumps to the next step, break leaves the loop; do-while runs at least once.')],
      traps: [T('double d = 7 / 2;՝ 3.0, ոչ թե 3.5 (բաժանումը ամբողջ է մինչև վերագրումը)։', 'double d = 7 / 2; gives 3.0, not 3.5 (the division is whole before the assignment).'), T('x *= 2 + 3՝ x = x * 5։', 'x *= 2 + 3 means x = x * 5.')] },
    str: { eli5: T("Տողը տառերի շարք է, որի վերջում կա անտեսանելի '\\0' նշան՝ «այստեղ ավարտվում է»։", "A string is a row of letters with an invisible '\\0' at the end that says \"it ends here\"."),
      formal: [T("char s[] = \"cat\";՝ 4 բայթ՝ 'c', 'a', 't', '\\0'։ s[0]-ն առաջին տառն է։", "char s[] = \"cat\"; takes 4 bytes: 'c', 'a', 't', '\\0'. s[0] is the first letter."), T("Տողով անցնել՝ for (int i = 0; s[i] != '\\0'; i++)։", "Walk a string: for (int i = 0; s[i] != '\\0'; i++)."), T('strlen(s)-ը հաշվում է տառերը մինչև \'\\0\'։ printf("%s")-ը տպում է մինչև \'\\0\'։', 'strlen(s) counts letters up to \'\\0\'. printf("%s") prints up to \'\\0\'.'), T('Զանգվածի ինդեքսները՝ 0 … n − 1։', 'Array indexes: 0 … n − 1.')],
      traps: [T("'a'-ն char է (մեկ տառ), \"a\"-ն՝ տող (երկու բայթ)։", "'a' is a char (one letter), \"a\" is a string (two bytes)."), T('char *s = "text";-ը փոխել չի կարելի, char s[] = "text";-ը՝ կարելի է։', 'char *s = "text"; must not be changed; char s[] = "text"; can be.')] },
    func: { eli5: T('Ֆունկցիան ստանում է արժեքների պատճենները։ Ուզում ես փոխի բնօրինակը՝ տուր նրա հասցեն։ Ռեկուրսիան ֆունկցիա է, որը կանչում է ինքն իրեն ավելի փոքր խնդրի համար։', 'A function gets copies of the values. To let it change the original, give it the address. Recursion is a function calling itself on a smaller problem.'),
      formal: [T('Արգումենտները փոխանցվում են ըստ արժեքի (copy)։ Ցուցիչով՝ f(&x)։', 'Arguments are passed by value (a copy). Through a pointer: f(&x).'), T('Ռեկուրսիան պետք է ունենա կանգառի պայման (n <= 1)։', 'Recursion needs a stopping condition (n <= 1).'), T('static լոկալ փոփոխականը ստեղծվում է մեկ անգամ և պահում արժեքը կանչերի միջև։', 'A static local variable is created once and keeps its value between calls.'), T('Լոկալ փոփոխականը «ծածկում» է նույնանուն գլոբալը։', 'A local variable hides a global one with the same name.')],
      traps: [T('printf-ը ռեկուրսիվ կանչից առաջ՝ n, n−1, …, հետո՝ 1, 2, …, n։', 'printf before the recursive call prints n, n−1, …; after it, 1, 2, …, n.')] },
    write: { eli5: T('Ֆունկցիա գրելիս նախ մտածեք «ինչ է ստանում» և «ինչ է վերադարձնում», հետո ստուգեք փոքր օրինակով (N = 0, դատարկ տող, մեկ տարր)։', 'When writing a function, first think "what does it get" and "what does it return", then check a tiny case (N = 0, an empty string, one element).'),
      formal: [T('Գումար/քանակ՝ s = 0, ցիկլ, s += …, return s։', 'Sum or count: s = 0, a loop, s += …, return s.'), T('«Բոլորը …-՞ են»՝ առաջին սխալ տարրի դեպքում return false, ցիկլից հետո return true։', '"Are all …?": return false at the first bad element, return true after the loop.'), T("Զանգված՝ f(int arr[], int n)՝ չափը առանձին։ Տող՝ f(char *s), ցիկլ մինչև '\\0'։", "Array: f(int arr[], int n), the size apart. String: f(char *s), loop up to '\\0'."), T('bool-ի համար՝ #include <stdbool.h> (true / false)։ Կարելի է նաև int 1 / 0։', 'For bool: #include <stdbool.h> (true / false). int 1 / 0 also works.')],
      traps: [T('return true-ն ցիկլի ներսում՝ սխալ է. կստուգի միայն առաջին տարրը։', 'return true inside the loop is wrong: it checks only the first element.'), T('Կենտ բացասական թվի համար x % 2 == −1՝ օգտագործեք != 0։', 'For a negative odd number x % 2 == −1: use != 0.')] },
    mem: { eli5: T('Ֆունկցիայի լոկալ զանգվածը «ջնջվում» է, երբ ֆունկցիան ավարտվում է։ malloc-ը հիշողություն է տալիս, որը մնում է, մինչև free անեք։', 'A local array disappears when the function ends. malloc gives memory that stays until you free it.'),
      formal: [T("char *r = malloc(strlen(s) + 1);՝ +1-ը '\\0'-ի համար (#include <stdlib.h>, <string.h>)։", "char *r = malloc(strlen(s) + 1); the +1 is for '\\0' (#include <stdlib.h>, <string.h>)."), T("Պատճենել տառերը, վերջում r[n] = '\\0', return r։", "Copy the letters, finish with r[n] = '\\0', return r."), T('Կանչողը օգտագործելուց հետո անում է free(r)։', 'The caller calls free(r) after using it.')],
      traps: [T('char r[100]; … return r;՝ սխալ է (լոկալ զանգվածի հասցե)։', 'char r[100]; … return r; is wrong (the address of a local array).'), T("malloc(strlen(s))՝ առանց +1-ի, '\\0'-ի համար տեղ չի մնում։", "malloc(strlen(s)) without +1 leaves no room for '\\0'.")] }
  };

  /* ---------- the paper ---------- */
  const SECTIONS = [
    { id: 'ns', label: T('Մաս A · Թվային համակարգեր', 'Part A · Number systems'), n: 4, each: '5' },
    { id: 'out', label: T('Մաս B · Կոդի արդյունքը', 'Part B · Code output'), n: 2, each: '8' },
    { id: 'prog', label: T('Մաս C · Ծրագրավորում', 'Part C · Programming'), n: 4, each: '10, 12, 12, 15' }
  ];
  /* The teacher's points (18.12): number systems 5, code output 8, problems 10, 12, 12 and 15 for the last one:
     85 in all. On this site they are scaled to 100 (q.raw keeps the teacher's number). The time is not given. */
  const RAW = { a1: 5, a2: 5, a3: 5, a4: 5, b: 8, c1: 10, c2: 12, c3: 12, c4: 15 };
  const RAW_TOTAL = 85, TOTAL = 100, MINUTES = 90;   // 90 minutes: from the user (19 Dec)
  const byId = {}; ALL.forEach(q => { if (byId[q.id]) throw new Error('c: duplicate id ' + q.id); byId[q.id] = q; });
  const inTopic = tp => ALL.filter(q => q.topic === tp);
  function ready(q, pts) { return Object.assign({}, q, { pts }); }
  const slotPts = q => ready(Object.assign({}, q, { raw: RAW[q.slot] }), RAW[q.slot] * TOTAL / RAW_TOTAL);
  function paper(seed) {
    const r = ACP.rng(seed); const out = []; const pick = list => list[Math.floor(r() * list.length)];
    const tpl = seed === 1;   // variant 1 = the teacher's template, word for word
    ['a1', 'a2', 'a3', 'a4'].forEach(sl => { const pool = ALL.filter(q => q.slot === sl && (!tpl || q.tpl)); out.push(slotPts(pick(pool))); });
    if (tpl) ALL.filter(q => q.slot === 'b' && q.tpl).forEach(q => out.push(slotPts(q)));
    else { const b = ACP.shuffle(ALL.filter(q => q.slot === 'b'), r); const first = b[0]; out.push(slotPts(first)); out.push(slotPts(b.find(q => q.topic !== first.topic))); }
    ['c1', 'c2', 'c3', 'c4'].forEach(sl => { const pool = ALL.filter(q => q.slot === sl && (!tpl || q.tpl)); out.push(slotPts(pick(pool))); });
    if (out.length !== 10 || out.some(q => !q)) throw new Error('c paper: wrong structure');
    return out;
  }
  function practice(ids, seed) {
    const r = ACP.rng(seed || 1);
    const qs = ACP.shuffle(ids.map(id => byId[id]).filter(Boolean), r);
    const pts = 100 / Math.max(1, qs.length);
    return qs.map(q => ready(q, pts));
  }
  ACP.registerBank('c', { TOPICS, CHAPTERS, GUIDE, SECTIONS, TOTAL, RAW, RAW_TOTAL, MINUTES, ALL, byId, inTopic, paper, practice,
    util: { binW, g4, g3, HEX, mod, parseBin, parseDec, parseHex, parseOct, stepsDecToBin, whyDecToBin, whyBinToDec, whyTwos, whyTwosToDec, sumLine, normOut } });
})();
