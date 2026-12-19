/* Python lessons: theory and a quiz per topic, built on the Python final's own question bank (data/python.js).
   data/python.js is a verbatim copy of pyexam.html and is not touched: this file only gives every bank question
   an id (mc-0, open-3, ...) and a topic, by its position in the bank. tests/python-lessons.js checks the map. */
(function () {
  const T = (hy, en) => ({ hy, en });
  const B = ACP.banks.python;
  const TOPICS = {
    ops: T('Տիպեր, օպերատորներ, պայմաններ', 'Types, operators, conditions'),
    loops: T('Ցիկլեր. for, while, range', 'Loops: for, while, range'),
    str: T('Տողեր', 'Strings'),
    list: T('list և tuple', 'Lists and tuples'),
    dict: T('dict և set', 'Dictionaries and sets'),
    func: T('Ֆունկցիաներ, lambda, map, filter', 'Functions, lambda, map, filter'),
    rec: T('Ռեկուրսիա', 'Recursion'),
    err: T('Սխալներ, try/except, ֆայլեր', 'Errors, try/except, files')
  };
  const ORDER = ['ops', 'loops', 'str', 'list', 'dict', 'func', 'rec', 'err'];
  /* topic of each bank question, in bank order (checked by hand against the question text) */
  const MAP = {
    mc: ['ops', 'list', 'ops', 'loops', 'dict', 'dict', 'loops', 'list', 'list', 'loops', 'str', 'func', 'func', 'func', 'rec', 'ops', 'ops', 'err', 'func', 'dict', 'str', 'loops', 'list', 'dict', 'list', 'loops', 'loops', 'list', 'dict', 'list'],
    open: ['loops', 'list', 'err', 'func', 'func', 'err', 'func', 'rec', 'dict', 'ops', 'ops', 'loops', 'loops', 'err', 'func', 'list', 'list', 'func', 'func', 'list'],
    code: ['loops', 'list', 'dict', 'str', 'rec', 'loops', 'dict', 'loops', 'dict', 'rec', 'dict', 'loops', 'dict', 'func', 'list', 'err', 'str', 'loops', 'err', 'rec'],
    debug: ['func', 'list', 'dict', 'loops', 'func', 'rec', 'func', 'loops', 'list', 'list', 'dict', 'str', 'rec', 'err', 'func']
  };
  const ARR = { mc: B.MC, open: B.OPEN, code: B.CODE, debug: B.DEBUG };
  const ALL = [], byId = {}, byKey = {};
  const keyOf = q => q.t + '|' + q.q + '|' + (q.code || '');
  Object.keys(ARR).forEach(kind => ARR[kind].forEach((q, i) => {
    const id = kind + '-' + i;
    const item = Object.assign({}, q, { id, topic: MAP[kind][i], type: q.t, section: q.t, lang: 'py', mono: q.t === 'mc' });
    ALL.push(item); byId[id] = item; byKey[keyOf(q)] = item;
  }));
  /* Extra questions (data/python-extra.js), written in the same style but not from the teacher's set: ids xmc-0, xopen-0, ...
     They are never in variants 1-40; the new paper, topic quizzes and flashcards use them. */
  const X = ACP.banks.pyextra, XSRC = T('Լրացուցիչ հարց (ոչ դասախոսի հարցաշարից)', 'Extra question (not from the teacher’s set)');
  if (X) Object.keys(ARR).forEach(kind => (X[kind] || []).forEach((q, i) => {
    const id = 'x' + kind + '-' + i;
    const item = Object.assign({}, q, { id, xtra: true, srcLine: XSRC, type: q.t, section: q.t, lang: 'py', mono: q.t === 'mc' });
    ALL.push(item); byId[id] = item;
  }));
  const inTopic = tp => ALL.filter(q => q.topic === tp);
  /* id and topic for a question of a paper (the paper's own object, options possibly in another order) */
  const tag = q => { const x = byKey[keyOf(q)]; return x ? { id: x.id, topic: x.topic } : {}; };
  function practice(ids, seed) {
    const r = ACP.rng(seed || 1);
    const qs = ACP.shuffle(ids.map(id => byId[id]).filter(Boolean), r);
    return qs.map(q => Object.assign({}, q, { pts: 100 / Math.max(1, qs.length) }));
  }
  /* flashcards: "what does it print" with the answer, and the theory questions with the model answer */
  function cards() {
    const esc = ACP.esc;
    return ALL.filter(q => q.type === 'mc' || q.type === 'open').map(q => ({
      id: 'python:' + q.id, topic: q.topic, lang: 'hy',
      front: `<p>${esc(q.q)}</p>${q.code ? `<pre class="code"><code>${ACP.hl(q.code, 'py')}</code></pre>` : ''}`,
      back: q.type === 'mc' ? `<p class="card-ans"><code>${esc(String(q.o[q.a]))}</code></p>${q.why ? `<p class="card-why">${esc(q.why)}</p>` : ''}` : `<p class="card-ans">${esc(q.ans)}</p>`
    }));
  }

  const GUIDE = {
    ops: {
      eli5: T('Ամեն արժեք ունի տեսակ՝ int (ամբողջ), float (կոտորակային), str (տող), bool (True/False)։ Օպերատորները դրանցից նոր արժեք են սարքում։',
        'Every value has a type: int (whole number), float (decimal), str (text), bool (True/False). Operators make new values from them.'),
      formal: [
        T('`/` միշտ տալիս է float (`7 / 2` → 3.5), `//`-ը՝ ամբողջ մասը (`7 // 2` → 3), `%`-ը՝ մնացորդը (`7 % 2` → 1), `**`-ը՝ աստիճան։', '`/` always gives a float (`7 / 2` → 3.5), `//` the whole part (`7 // 2` → 3), `%` the remainder (`7 % 2` → 1), `**` a power.'),
        T('Համեմատում՝ `== != < > <= >=`, արդյունքը bool է։ `and`, `or`, `not`՝ տրամաբանական օպերատորներ։', 'Comparison: `== != < > <= >=` gives a bool. `and`, `or`, `not` are the logical operators.'),
        T('«Սուտ» արժեքներ՝ `0`, `0.0`, `""`, `[]`, `{}`, `None`, `False`։ Մնացածը «ճիշտ» է. `bool("") or not 0` → True։', 'Falsy values: `0`, `0.0`, `""`, `[]`, `{}`, `None`, `False`. Everything else is truthy: `bool("") or not 0` → True.'),
        T('`==` համեմատում է արժեքները, `is`-ը՝ արդյո՞ք նույն օբյեկտն է. `[1, 2] == [1, 2]` → True, `[1, 2] is [1, 2]` → False։', '`==` compares values, `is` asks whether it is the same object: `[1, 2] == [1, 2]` → True, `[1, 2] is [1, 2]` → False.'),
        T('`if / elif / else`՝ ստուգվում են վերևից ներքև, կատարվում է առաջին ճիշտ ճյուղը։', '`if / elif / else` are checked top to bottom; only the first true branch runs.'),
        T('Փոխարկում՝ `int("5")`, `float("2.5")`, `str(5)`։ `input()`-ը միշտ տող է վերադարձնում։', 'Conversion: `int("5")`, `float("2.5")`, `str(5)`. `input()` always returns a string.')
      ],
      traps: [T('`(5)`-ը int է, `(5,)`-ը՝ tuple. tuple-ը ստորակետն է անում, ոչ թե փակագծերը։', '`(5)` is an int, `(5,)` is a tuple: the comma makes a tuple, not the brackets.'),
        T('`x > 2 and x < 5`, երբ x = 5՝ False է։ `elif`-ը ստուգվում է միայն, եթե վերևինը False է։', '`x > 2 and x < 5` is False when x = 5. An `elif` is checked only if everything above it was False.'),
        T('`input()` + 1-ը սխալ է տալիս (str + int). նախ `int(input())`։', '`input()` + 1 is an error (str + int): use `int(input())` first.')],
      code: 'x = 7\nprint(x // 2, x % 2, x / 2)   # 3 1 3.5\nprint(bool(""), bool("0"))     # False True\nif x > 5 and x % 2 == 1:\n    print("big and odd")'
    },
    loops: {
      eli5: T('Ցիկլը նույն գործողությունը կրկնում է. for-ը՝ ամեն տարրի համար, while-ը՝ քանի դեռ պայմանը ճիշտ է։',
        'A loop repeats the same work: for runs once per item, while runs as long as a condition is true.'),
      formal: [
        T('`range(stop)`՝ 0 … stop−1, `range(start, stop)`, `range(start, stop, step)`։ stop-ը չի ներառվում. `range(1, 10, 3)` → 1, 4, 7։', '`range(stop)`: 0 … stop−1; `range(start, stop)`; `range(start, stop, step)`. stop is not included: `range(1, 10, 3)` → 1, 4, 7.'),
        T('Բացասական քայլ՝ `range(5, 0, -2)` → 5, 3, 1։', 'A negative step: `range(5, 0, -2)` → 5, 3, 1.'),
        T('`break`-ը դուրս է գալիս ցիկլից, `continue`-ն բաց է թողնում ընթացիկ քայլը և անցնում հաջորդին։', '`break` leaves the loop; `continue` skips the rest of this step and goes to the next one.'),
        T('for՝ երբ գիտենք, թե ինչի վրայով ենք անցնում (ցուցակ, range), while՝ երբ քայլերի քանակը նախապես հայտնի չէ։', 'Use for when you know what to go through (a list, a range); while when the number of steps is not known in advance.'),
        T('Ներդրված ցիկլեր՝ ներքին ցիկլը ամբողջությամբ աշխատում է արտաքինի ամեն քայլում։', 'Nested loops: the inner loop runs completely on every step of the outer one.')
      ],
      traps: [T('`while x > 3: x -= 4`, x = 10-ից՝ 10 → 6 → 2. ստուգումը քայլից առաջ է։', '`while x > 3: x -= 4` from x = 10: 10 → 6 → 2; the condition is checked before each step.'),
        T('while-ում մի մոռացեք փոխել փոփոխականը. այլապես անվերջ ցիկլ է։', 'In a while loop, remember to change the variable, or the loop never ends.'),
        T('`range(1, n)`-ը չի ներառում n-ը. 1-ից n-ը՝ `range(1, n + 1)`։', '`range(1, n)` does not include n: for 1 to n write `range(1, n + 1)`.')],
      code: 'for i in range(5):\n    if i == 2:\n        continue\n    if i == 4:\n        break\n    print(i, end=" ")   # 0 1 3\n\nn = 0\nwhile n < 10:\n    n += 3\nprint(n)               # 12'
    },
    str: {
      eli5: T('Տողը տառերի շարք է՝ ամեն տառ ունի համար (ինդեքս)՝ 0-ից։ Տողը փոխել չի կարելի, կարելի է նորը սարքել։',
        'A string is a row of characters; each has a number (index) from 0. A string cannot be changed, but you can build a new one.'),
      formal: [
        T('Ինդեքս՝ `s[0]` առաջինը, `s[-1]` վերջինը։ Կտրվածք՝ `s[start:stop:step]`, stop-ը չի ներառվում. `"Python"[1:4]` → "yth"։', 'Index: `s[0]` is the first, `s[-1]` the last. Slice: `s[start:stop:step]`, stop not included: `"Python"[1:4]` → "yth".'),
        T('`s[::-1]`՝ շրջված տող։ `+`՝ միացում, `*`՝ կրկնություն. `"abc" * 2 + "d"` → "abcabcd"։', '`s[::-1]` is the reversed string. `+` joins, `*` repeats: `"abc" * 2 + "d"` → "abcabcd".'),
        T('Մեթոդներ՝ `upper() lower() strip() split() join() replace() count() find()`։ Դրանք վերադարձնում են նոր տող։', 'Methods: `upper() lower() strip() split() join() replace() count() find()`. They return a new string.'),
        T('`for ch in s:`՝ անցում ամեն տառով։ `ch in "aeiou"`՝ ստուգում, արդյոք տառը կա։', '`for ch in s:` goes through every character. `ch in "aeiou"` tests whether it is there.')
      ],
      traps: [T('`s[0] = "X"`-ը TypeError է (տողը immutable է)։ Գրեք `s = "X" + s[1:]`։', '`s[0] = "X"` is a TypeError (strings are immutable). Write `s = "X" + s[1:]`.'),
        T('`s.upper()`-ը s-ը չի փոխում. `s = s.upper()`։', '`s.upper()` does not change s: write `s = s.upper()`.')],
      code: 's = "Python"\nprint(s[1:4], s[-1], s[::-1])   # yth n nohtyP\nwords = "a b a".split()          # [\'a\', \'b\', \'a\']\nprint("-".join(words))          # a-b-a'
    },
    list: {
      eli5: T('list-ը տուփերի շարք է, որոնց մեջ կարելի է ավելացնել, փոխել, ջնջել։ tuple-ը նույնն է, բայց կնքված՝ փոխել չի կարելի։',
        'A list is a row of boxes you can add to, change and remove from. A tuple is the same but sealed: it cannot be changed.'),
      formal: [
        T('list՝ `[1, 2, 3]`, mutable. tuple՝ `(1, 2, 3)`, immutable. Երկուսն էլ ունեն կարգ և ինդեքս, թույլ են տալիս կրկնություն։', 'list `[1, 2, 3]` is mutable; tuple `(1, 2, 3)` is immutable. Both keep order, have indexes and allow repeats.'),
        T('`append(x)`, `insert(i, x)`, `remove(x)`, `pop()`, `len()`, `in`, կտրվածքներ՝ ինչպես տողերում (`x[::-1]`)։', '`append(x)`, `insert(i, x)`, `remove(x)`, `pop()`, `len()`, `in`, and slices as with strings (`x[::-1]`).'),
        T('`lst.sort()`-ը դասավորում է հենց ցուցակը և վերադարձնում է None։ `sorted(lst)`-ը վերադարձնում է նոր ցուցակ։ `reverse=True`՝ նվազման կարգ։', '`lst.sort()` sorts the list itself and returns None. `sorted(lst)` returns a new list. `reverse=True` sorts descending.'),
        T('`y = x`-ը պատճեն չէ. y-ը և x-ը նույն ցուցակն են։ Պատճեն՝ `x.copy()` կամ `x[:]`։', '`y = x` is not a copy: y and x are the same list. Copy with `x.copy()` or `x[:]`.'),
        T('Ամենամեծը առանց max()-ի՝ սկսել առաջին տարրից (ոչ 0-ից) և համեմատել մնացածի հետ։', 'Largest without max(): start from the first item (not from 0) and compare with the rest.')
      ],
      traps: [T('`r = nums.sort()` → r = None։', '`r = nums.sort()` → r is None.'),
        T('`t[0] = 9` tuple-ում՝ TypeError։', '`t[0] = 9` on a tuple is a TypeError.'),
        T('Ցիկլի մեջ նույն ցուցակից ջնջելը տարրեր է բաց թողնում. նոր ցուցակ սարքեք՝ `[x for x in nums if x % 2]`։', 'Removing from a list while looping over it skips items: build a new list, `[x for x in nums if x % 2]`.'),
        T('`max = 0` բացասական թվերի ցուցակում սխալ է տալիս. սկսեք `nums[0]`-ից։', '`max = 0` fails for a list of negative numbers: start from `nums[0]`.')],
      code: 'x = [3, 1, 2]\ny = x\ny.append(4)\nprint(len(x))          # 4: the same list\nprint(sorted(x), x.sort())   # [1, 2, 3, 4] None\nevens = [n for n in x if n % 2 == 0]'
    },
    dict: {
      eli5: T('dict-ը բառարան է՝ ամեն բանալու (key) դիմաց մեկ արժեք։ set-ը պարկ է, որում ամեն բան մեկ անգամ է։',
        'A dict is a dictionary: one value for each key. A set is a bag where everything appears once.'),
      formal: [
        T('`d = {"a": 1}`, `d["b"] = 2` ավելացնում է, `d["a"] = 5` փոխում է, `del d["a"]` ջնջում է, `"a" in d` ստուգում է։', '`d = {"a": 1}`; `d["b"] = 2` adds, `d["a"] = 5` changes, `del d["a"]` deletes, `"a" in d` tests.'),
        T('`d.get(k, 0)`՝ արժեքը կամ 0, եթե key չկա. հաշվելու համար՝ `d[ch] = d.get(ch, 0) + 1`։', '`d.get(k, 0)` gives the value, or 0 if the key is missing: count with `d[ch] = d.get(ch, 0) + 1`.'),
        T('`for k in d:`, `d.keys()`, `d.values()`, `d.items()` (զույգեր)։ `len(d)`՝ բանալիների քանակը։', '`for k in d:`, `d.keys()`, `d.values()`, `d.items()` (pairs). `len(d)` is the number of keys.'),
        T('set՝ `{1, 2, 3}`, կրկնություն չունի և կարգ չունի. `len({1, 2, 2, 3})` → 3։ Դատարկ set՝ `set()`, իսկ `{}`-ը դատարկ dict է։', 'set `{1, 2, 3}` has no repeats and no order: `len({1, 2, 2, 3})` → 3. An empty set is `set()`; `{}` is an empty dict.')
      ],
      traps: [T('`d["x"]`, երբ "x" չկա՝ KeyError. օգտագործեք `get`։', '`d["x"]` when "x" is missing is a KeyError: use `get`.'),
        T('Նույն key-ին նոր արժեք տալը չի ավելացնում նոր զույգ. `len`-ը չի փոխվում։', 'Giving an existing key a new value does not add a pair: `len` stays the same.'),
        T('set-ը ինդեքս չունի՝ `s[0]` չի կարելի. նախ `sorted(s)`։', 'A set has no index, `s[0]` fails: use `sorted(s)` first.')],
      code: 'd = {}\nfor ch in "aba":\n    d[ch] = d.get(ch, 0) + 1\nprint(d)                 # {\'a\': 2, \'b\': 1}\nfor name, score in d.items():\n    print(name, score)\nprint(sorted(set([5, 3, 5, 1])))   # [1, 3, 5]'
    },
    func: {
      eli5: T('Ֆունկցիան անուն ունեցող բաղադրատոմս է՝ տալիս ես տվյալներ (պարամետրեր), ստանում ես արդյունք (return)։',
        'A function is a named recipe: you give it data (parameters) and get a result back (return).'),
      formal: [
        T('`def name(params):`, արդյունքը՝ `return`-ով։ Առանց return-ի ֆունկցիան վերադարձնում է None։', '`def name(params):`, the result comes back with `return`. Without return a function returns None.'),
        T('print-ը ցույց է տալիս էկրանին, return-ը արժեք է տալիս կանչողին, որ այն օգտագործի։', 'print shows on the screen; return hands a value to the caller to use.'),
        T('`lambda x, y: x * y + 1`՝ մեկ արտահայտությամբ անանուն ֆունկցիա։', '`lambda x, y: x * y + 1` is a one-expression function without a name.'),
        T('`map(f, lst)` կիրառում է f-ը ամեն տարրի վրա, `filter(f, lst)` թողնում է այն տարրերը, որոնց համար f-ը True է։ Արդյունքը տեսնելու համար՝ `list(...)`։', '`map(f, lst)` applies f to every item; `filter(f, lst)` keeps the items where f is True. Wrap in `list(...)` to see them.'),
        T('`*args`՝ ցանկացած քանակի դիրքային արգումենտներ (tuple), `**kwargs`՝ անվանված արգումենտներ (dict)։', '`*args` takes any number of positional arguments (a tuple), `**kwargs` named ones (a dict).'),
        T('Ֆունկցիայի ներսում ստեղծված փոփոխականը local է։ global փոփոխականը փոխելու համար՝ `global x`։ Ներդրված ֆունկցիան տեսնում է արտաքինի փոփոխականները։', 'A variable made inside a function is local. To change a global one write `global x`. A nested function sees the outer function’s variables.')
      ],
      traps: [T('`x = f()`, եթե f-ը միայն print է անում՝ x = None։', '`x = f()` when f only prints: x is None.'),
        T('`return`-ը ցիկլի ներսում ավարտում է ամբողջ ֆունկցիան առաջին քայլում։', '`return` inside a loop ends the whole function on the first step.'),
        T('`print(map(...))`-ը տպում է օբյեկտ, ոչ թե թվեր. `list(map(...))`։', '`print(map(...))` prints an object, not the numbers: use `list(map(...))`.')],
      code: 'def area(w, h=1):\n    return w * h\n\nprint(area(3, 4), area(5))          # 12 5\nsq = list(map(lambda x: x ** 2, [1, 2, 3]))      # [1, 4, 9]\nbig = list(filter(lambda x: x > 2, [1, 5, 2, 8]))  # [5, 8]'
    },
    rec: {
      eli5: T('Ռեկուրսիան ֆունկցիա է, որ կանչում է ինքն իրեն ավելի փոքր խնդրի համար, մինչև հասնի այնքան փոքրի, որ պատասխանը պարզ է (base case)։',
        'Recursion is a function calling itself on a smaller problem until the problem is so small the answer is obvious (the base case).'),
      formal: [
        T('Երկու մաս՝ base case (կանգառ, օրինակ՝ `if n == 0: return 0`) և ռեկուրսիվ քայլ (`return n + f(n - 1)`)։', 'Two parts: the base case (stop, e.g. `if n == 0: return 0`) and the recursive step (`return n + f(n - 1)`).'),
        T('Ամեն կանչ պետք է մոտենա base case-ին՝ n − 1, `s[1:]`, `n // 10`։', 'Every call must get closer to the base case: n − 1, `s[1:]`, `n // 10`.'),
        T('Օրինակներ՝ `f(4) = 4 + 3 + 2 + 1 + 0 = 10`, թվանշանների գումար՝ `n % 10 + sum_digits(n // 10)`, տողի շրջում՝ `reverse(s[1:]) + s[0]`։', 'Examples: `f(4) = 4 + 3 + 2 + 1 + 0 = 10`; digit sum `n % 10 + sum_digits(n // 10)`; reversing `reverse(s[1:]) + s[0]`.')
      ],
      traps: [T('Առանց base case-ի կամ սխալ base case-ով՝ RecursionError (անվերջ կանչեր)։', 'Without a base case, or with a wrong one: RecursionError (calls never stop).'),
        T('Ռեկուրսիվ կանչի արդյունքը պետք է `return` անել. `f(n - 1)` առանց return-ի կորչում է։', 'Return the result of the recursive call: `f(n - 1)` without return is lost.'),
        T('Ֆակտորիալի base case-ը `n <= 1 → 1` է, ոչ թե 0 → 0։', 'The factorial’s base case is `n <= 1 → 1`, not 0 → 0.')],
      code: 'def sum_digits(n):\n    if n < 10:\n        return n\n    return n % 10 + sum_digits(n // 10)\n\nprint(sum_digits(1234))   # 10'
    },
    err: {
      eli5: T('Սխալը (exception) ծրագիրը կանգնեցնում է։ try/except-ը «բռնում» է սխալը, որ ծրագիրը շարունակի։',
        'An error (exception) stops the program. try/except catches it so the program can carry on.'),
      formal: [
        T('`try:` կոդ, որ կարող է սխալ տալ, `except ZeroDivisionError:` այդ սխալի դեպքում, `finally:` միշտ աշխատում է։', '`try:` code that may fail; `except ZeroDivisionError:` runs on that error; `finally:` always runs.'),
        T('Տարածված սխալներ՝ ZeroDivisionError, ValueError (`int("a")`), TypeError (`"1" + 1`), IndexError, KeyError, NameError, SyntaxError, IndentationError։', 'Common errors: ZeroDivisionError, ValueError (`int("a")`), TypeError (`"1" + 1`), IndexError, KeyError, NameError, SyntaxError, IndentationError.'),
        T('Ֆայլ՝ `with open("a.txt", "w") as f: f.write("1\\n")`։ Ռեժիմներ՝ "r" կարդալ, "w" գրել (ջնջում է հինը), "a" ավելացնել վերջում։', 'Files: `with open("a.txt", "w") as f: f.write("1\\n")`. Modes: "r" read, "w" write (erases the old content), "a" append.'),
        T('Կարդալ՝ `for line in f:` կամ `f.read()`. տողերը str են՝ `int(line)`։', 'Read with `for line in f:` or `f.read()`; lines are strings: `int(line)`.'),
        T('Debug՝ կարդալ սխալի հաղորդագրությունը և տողի համարը, տպել փոփոխականները, ստուգել փոքր օրինակով։', 'Debugging: read the error message and line number, print the variables, test with a small example.')
      ],
      traps: [T('`10 / 0`-ի դեպքում `print`-ը չի հասցնում տպել. «err», հետո finally-ի «end»։', 'With `10 / 0` the print never happens: "err", then finally’s "end".'),
        T('"w" ռեժիմը ջնջում է ֆայլի պարունակությունը։', 'Mode "w" erases the file’s content.'),
        T('Մուտքը ստուգելու համար՝ `while True:` + `try: n = int(input()); break` + `except ValueError:`։', 'To validate input: `while True:` + `try: n = int(input()); break` + `except ValueError:`.')],
      code: 'while True:\n    try:\n        n = int(input("n = "))\n        break\n    except ValueError:\n        print("Not a whole number, try again")\nprint(100 / n if n else "Error")'
    }
  };

  ACP.registerBank('pylessons', { TOPICS, ORDER, GUIDE, MAP, ALL, byId, inTopic, practice, tag, cards });
})();
