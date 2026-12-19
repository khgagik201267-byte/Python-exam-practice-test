/* Python: extra questions written for ACT Practise in the style of the teacher's bank (data/python.js).
   They are NOT from the teacher's question set. They are used only by the "new paper without repeats",
   the topic quizzes and the flashcards; variants 1-40 stay exactly as in pyexam.html.
   Every "what does it print" answer, program and fix was run with Python 3 (tests/python-extra.py). */
(function () {
  const Q = 'Ի՞նչ կտպի հետևյալ կոդը։';
  // [topic, code, options, right index, why]
  const MC = [
    ['ops', 'print(2 ** 3 ** 2)', ['64', '512', '72', 'Error'], 1, '** հաշվվում է աջից ձախ՝ 3 ** 2 = 9, 2 ** 9 = 512'],
    ['ops', 'print(10 / 4, 10 // 4)', ['2.5 2', '2 2', '2.5 2.5', '2 2.5'], 0, '/ միշտ float է, // ամբողջ մասն է'],
    ['ops', 'print(-7 // 2)', ['-3', '-4', '-3.5', '3'], 1, '// կլորացնում է դեպի ներքև՝ -3.5 → -4'],
    ['ops', 'x = 5\nprint(x > 3 and x < 10, not x == 5)', ['True True', 'True False', 'False False', 'False True'], 1, 'True and True → True, not True → False'],
    ['ops', 'print(int("7") + float("2.5"))', ['9.5', '72.5', '9', 'Error'], 0, '7 + 2.5 = 9.5 (int + float → float)'],
    ['ops', 'print("3" * 3)', ['9', '333', '3 3 3', 'Error'], 1, 'տողը * թիվ՝ տողը կրկնվում է'],
    ['loops', 'for i in range(3):\n    pass\nprint(i)', ['3', '2', '0', 'Error'], 1, 'ցիկլից հետո i-ն մնում է վերջին արժեքը՝ 2'],
    ['loops', 'total = 0\nfor i in range(1, 6):\n    if i == 4:\n        break\n    total += i\nprint(total)', ['10', '6', '15', '4'], 1, '1 + 2 + 3 = 6, 4-ի վրա break'],
    ['loops', 'for i in range(5):\n    if i % 2 == 0:\n        continue\n    print(i, end=" ")', ['0 2 4', '1 3', '0 1 2 3 4', '1 3 5'], 1, 'զույգերը continue-ով բաց են թողնվում'],
    ['loops', 'n = 0\nwhile n < 10:\n    n += 3\nprint(n)', ['9', '10', '12', '3'], 2, '0 → 3 → 6 → 9 → 12, 12 < 10 սխալ է'],
    ['loops', 'print(len(range(2, 20, 3)))', ['6', '7', '18', '5'], 0, '2, 5, 8, 11, 14, 17'],
    ['str', 's = "Python"\nprint(s[1:4])', ['Pyt', 'yth', 'ytho', 'tho'], 1, 'ինդեքսներ 1, 2, 3 (4-ը չի ներառվում)'],
    ['str', 's = "hello"\nprint(s[::-1])', ['hello', 'olleh', 'h', 'Error'], 1, 'քայլ -1՝ տողը շրջվում է'],
    ['str', 'print("a,b,,c".split(","))', ["['a', 'b', 'c']", "['a', 'b', '', 'c']", "['a,b,,c']", '4'], 1, 'երկու ստորակետի միջև դատարկ տող է'],
    ['str', 's = "abc"\ns[0] = "x"\nprint(s)', ['xbc', 'abc', 'TypeError', 'None'], 2, 'str-ը immutable է'],
    ['str', 'print("Hello World".lower().count("o"))', ['1', '2', '0', '3'], 1, '"hello world"-ում o-ն 2 անգամ է'],
    ['list', 'a = [1, 2, 3, 4, 5]\nprint(a[-2:])', ['[4, 5]', '[5]', '[4]', '[3, 4, 5]'], 0, 'վերջից երկրորդից մինչև վերջ'],
    ['list', 'a = [1, 2]\nb = a + [3]\nprint(a, b)', ['[1, 2, 3] [1, 2, 3]', '[1, 2] [1, 2, 3]', '[1, 2] [3]', 'Error'], 1, '+-ը նոր ցուցակ է ստեղծում, a-ն չի փոխվում'],
    ['list', 'a = [3, 1, 2]\nprint(sorted(a), a)', ['[1, 2, 3] [1, 2, 3]', '[1, 2, 3] [3, 1, 2]', 'None [3, 1, 2]', '[3, 1, 2] [1, 2, 3]'], 1, 'sorted()-ը նոր ցուցակ է վերադարձնում, a-ն նույնն է մնում'],
    ['list', 'a = [1, 2, 3]\na.append([4, 5])\nprint(len(a))', ['5', '4', '3', 'Error'], 1, 'append-ը ավելացնում է մեկ տարր՝ [4, 5] ցուցակը'],
    ['list', 't = (5,)\nprint(type(t).__name__, len(t))', ['int 1', 'tuple 1', 'tuple 0', 'Error'], 1, 'ստորակետը tuple է դարձնում'],
    ['dict', 'd = {"a": 1}\nprint(d.get("b", 0), "a" in d)', ['None True', '0 True', 'Error', '0 False'], 1, 'get-ը key չլինելու դեպքում տալիս է 0, in-ը ստուգում է key-երը'],
    ['dict', 'd = {"x": 1, "y": 2}\nfor k in d:\n    print(k, end="")', ['12', 'xy', 'x1y2', 'Error'], 1, 'dict-ով ցիկլը անցնում է key-երով'],
    ['dict', 'a = {1, 2, 3}\nb = {2, 3, 4}\nprint(a & b)', ['{1, 2, 3, 4}', '{2, 3}', '{1, 4}', 'Error'], 1, '& հատումն է՝ ընդհանուր տարրերը'],
    ['dict', 'd = {"a": 1, "b": 2}\nprint(d["c"])', ['None', '0', 'KeyError', 'c'], 2, 'այդպիսի key չկա'],
    ['func', 'def f(x, y=2):\n    return x * y\nprint(f(3), f(3, 3))', ['6 9', '5 6', '6 6', 'Error'], 0, 'f(3)-ում y = 2 (default), f(3, 3)-ում y = 3'],
    ['func', 'def f():\n    x = 1\nprint(f())', ['1', 'None', '0', 'Error'], 1, 'return չկա → None'],
    ['func', 'nums = [1, 2, 3]\nprint(list(map(lambda x: x * 10, nums)))', ['[10, 20, 30]', '[1, 2, 3]', '60', '<map object>'], 0, 'map-ը կիրառում է lambda-ն ամեն տարրի վրա'],
    ['func', 'x = 5\ndef f():\n    x = 10\nf()\nprint(x)', ['10', '5', 'None', 'Error'], 1, 'ֆունկցիայի x-ը local է, global x-ը չի փոխվում'],
    ['rec', 'def f(n):\n    if n <= 1:\n        return 1\n    return n * f(n - 1)\nprint(f(5))', ['120', '24', '15', 'Error'], 0, '5 · 4 · 3 · 2 · 1 = 120'],
    ['rec', 'def p(n):\n    if n == 0:\n        return\n    print(n, end=" ")\n    p(n - 1)\np(3)', ['1 2 3', '3 2 1', '3 2 1 0', 'Error'], 1, 'տպում է, հետո կանչում p(n - 1), 0-ի վրա կանգ է առնում'],
    ['err', 'try:\n    n = int("abc")\n    print("ok")\nexcept ValueError:\n    print("bad")', ['ok', 'bad', 'ok bad', 'ValueError'], 1, 'int("abc") → ValueError, print("ok")-ը չի հասնում'],
    ['err', 'try:\n    x = [1, 2][5]\nexcept KeyError:\n    print("A")\nexcept IndexError:\n    print("B")', ['A', 'B', 'A B', 'Error'], 1, 'ինդեքս 5 չկա → IndexError']
  ];
  // [topic, question, options, right index, why]: theory questions without code
  const MC_T = [
    ['ops', 'Ո՞ր ֆունկցիան է վերադարձնում արժեքի տեսակը։', ['type()', 'len()', 'id()', 'str()'], 0, 'type(5) → int'],
    ['err', 'Ո՞ր ռեժիմով բացված ֆայլը չի ջնջում հին պարունակությունը, այլ ավելացնում է վերջից։', ['"r"', '"w"', '"a"', '"x"'], 2, '"a" (append)'],
    ['list', 'Ո՞ր մեթոդն է հեռացնում և վերադարձնում ցուցակի վերջին տարրը։', ['pop()', 'remove()', 'del', 'clear()'], 0, 'pop() առանց ինդեքսի՝ վերջին տարրը'],
    ['rec', 'Ի՞նչ սխալ կլինի, եթե ռեկուրսիվ ֆունկցիան base case չունի։', ['RecursionError', 'SyntaxError', 'KeyError', 'IndexError'], 0, 'կանչերը չեն կանգնում']
  ];
  // [topic, question, model answer]
  const OPEN = [
    ['ops', 'Ի՞նչ տարբերություն կա /, // և % օպերատորների միջև։ Բերեք օրինակ։', '/ բաժանում է և միշտ տալիս float (7 / 2 = 3.5), // ամբողջ մասն է (7 // 2 = 3), % մնացորդը (7 % 2 = 1)։'],
    ['ops', 'Ինչպե՞ս փոխել տվյալի տեսակը։ Բերեք int(), float(), str() օրինակներ։', 'int("5") → 5, float("2.5") → 2.5, str(10) → "10"։ input()-ը միշտ str է վերադարձնում, դրա համար int(input())։ int("abc") → ValueError։'],
    ['ops', 'Ո՞ր արժեքներն են False համարվում (falsy)։', '0, 0.0, "" (դատարկ տող), [], {}, set(), None, False։ Մնացած արժեքները True են։'],
    ['ops', 'Բացատրեք if / elif / else կառուցվածքը օրինակով։', 'Պայմանները ստուգվում են վերևից ներքև, կատարվում է առաջին ճիշտ ճյուղը, else-ը՝ եթե ոչ մեկը ճիշտ չէ։ if x > 0: ... elif x == 0: ... else: ...'],
    ['loops', 'Ի՞նչ է ներդրված (nested) ցիկլը։ Բերեք օրինակ։', 'Ցիկլ մեկ այլ ցիկլի ներսում․ արտաքինի ամեն քայլում ներքինն անցնում է ամբողջությամբ։ Օրինակ՝ for i in range(1, 4): for j in range(1, 4): print(i * j)։'],
    ['loops', 'Ի՞նչ է անվերջ ցիկլը։ Ինչպե՞ս այն կանգնեցնել։', 'Ցիկլ, որի պայմանը երբեք False չի դառնում (while True, կամ փոփոխականը չի փոխվում)։ Կանգնեցնում ենք break-ով կամ պայմանը փոխելով։'],
    ['str', 'Ինչպե՞ս են աշխատում տողի ինդեքսներն ու slicing-ը (s[a:b:c])։', 'Ինդեքսը սկսվում է 0-ից, բացասականը հաշվում է վերջից (s[-1]-ը վերջին տառն է)։ s[a:b]-ում a-ն ներառված է, b-ն՝ ոչ, c-ն քայլն է․ s[::-1]-ը շրջում է տողը։'],
    ['str', 'Նշեք տողերի հետ աշխատող երեք մեթոդ և ինչ են անում։', 'upper()/lower()՝ մեծատառ/փոքրատառ, split()՝ բաժանում է ցուցակի, strip()՝ հեռացնում է եզրերի բացատները, replace(a, b)՝ փոխարինում է, count()՝ հաշվում, find()՝ գտնում է ինդեքսը։'],
    ['str', 'Ինչո՞ւ է տողը immutable։ Ինչպե՞ս «փոխել» տողի մեկ տառը։', 'Տողը ստեղծվելուց հետո չի փոխվում․ s[0] = "x" → TypeError։ Ստեղծում ենք նոր տող՝ s = "x" + s[1:] կամ replace()։'],
    ['list', 'Ի՞նչ տարբերություն կա append(), extend() և insert() մեթոդների միջև։', 'append(x)-ը ավելացնում է մեկ տարր վերջից, extend(lst)-ը՝ մյուս ցուցակի բոլոր տարրերը, insert(i, x)-ը տեղադրում է i ինդեքսում։'],
    ['list', 'Ինչպե՞ս հեռացնել տարր ցուցակից։ Նշեք remove(), pop() և del տարբերությունը։', 'remove(x)-ը հեռացնում է առաջին x արժեքը, pop(i)-ը հեռացնում և վերադարձնում է i ինդեքսի տարրը (առանց i՝ վերջինը), del a[i]-ն ջնջում է ինդեքսով։'],
    ['list', 'Ինչո՞ւ y = x-ից հետո y-ի փոփոխությունը փոխում է նաև x ցուցակը։ Ինչպե՞ս ստեղծել պատճեն։', 'y = x-ը նոր ցուցակ չի ստեղծում, երկուսն էլ նույն օբյեկտն են։ Պատճեն՝ y = x.copy(), y = x[:] կամ list(x)։'],
    ['dict', 'Ինչպե՞ս անցնել dict-ի key-երով և արժեքներով։ Նշեք keys(), values(), items()։', 'for k in d:՝ key-երով, d.values()՝ արժեքներով, for k, v in d.items():՝ զույգերով։'],
    ['dict', 'Ի՞նչ է set-ը։ Նշեք միավորում, հատում և տարբերություն գործողությունները։', 'Չկրկնվող տարրերի անկարգ հավաքածու՝ {1, 2, 3}։ a | b միավորում, a & b հատում, a - b տարբերություն։ add()-ը ավելացնում է, remove()-ը հեռացնում։'],
    ['dict', 'Ինչո՞ւ է d.get(k, 0)-ն ավելի անվտանգ, քան d[k]-ն։', 'd[k]-ն KeyError է տալիս, եթե key չկա, իսկ get(k, 0)-ն վերադարձնում է 0 (առանց երկրորդ արգումենտի՝ None)։ Հարմար է հաշվելու համար՝ d[k] = d.get(k, 0) + 1։'],
    ['func', 'Ի՞նչ է ֆունկցիայի պարամետրը և արգումենտը։ Ի՞նչ է default արժեքը։', 'Պարամետրը անունն է def-ում (def f(x, y=2)), արգումենտը կանչի ժամանակ տրված արժեքն է (f(3))։ Default արժեքը օգտագործվում է, եթե արգումենտ չի տրվել։'],
    ['func', 'Ինչո՞ւ են ֆունկցիաներ օգտագործում։ Նշեք առնվազն երեք առավելություն։', 'Կոդը չի կրկնվում, ծրագիրը բաժանվում է փոքր մասերի, ավելի հեշտ է կարդալ, ստուգել և ուղղել, նույն ֆունկցիան կարելի է կանչել տարբեր արժեքներով։'],
    ['rec', 'Համեմատեք ռեկուրսիան և ցիկլը։ Գրեք ֆակտորիալը երկու ձևով։', 'Ռեկուրսիան կանչում է ինքն իրեն, ցիկլը կրկնում է։ def fact(n): if n <= 1: return 1; return n * fact(n - 1)։ Ցիկլով՝ r = 1; for i in range(2, n + 1): r *= i։ Ռեկուրսիան ավելի կարճ է, ցիկլը ավելի քիչ հիշողություն է ծախսում։'],
    ['err', 'Ի՞նչ տարբերություն կա SyntaxError-ի և աշխատելու ընթացքում առաջացող սխալի (օր.՝ ZeroDivisionError) միջև։', 'SyntaxError-ը գրելու սխալ է, ծրագիրն ընդհանրապես չի սկսում։ Մյուսները առաջանում են աշխատելու ընթացքում (10 / 0, int("a")) և կարելի է բռնել try/except-ով։'],
    ['err', 'Ինչո՞ւ են ֆայլը բացում with-ով։ Ի՞նչ կլինի, եթե ֆայլը չփակենք։', 'with-ը ֆայլը ինքն է փակում, նույնիսկ եթե սխալ լինի։ Առանց փակելու գրածը կարող է չպահվել։ Առանց with՝ f = open(...), ..., f.close()։']
  ];
  // [topic, task, model answer, explanation]
  const CODE = [
    ['loops', 'Ստանալ n և տպել բազմապատկման աղյուսակը 1-ից n։\nn = 3\n1 2 3\n2 4 6\n3 6 9', 'n = int(input())\nfor i in range(1, n + 1):\n    for j in range(1, n + 1):\n        print(i * j, end=" ")\n    print()', 'Երկու ներդրված ցիկլ՝ տող (i) և սյուն (j)։ Նույն տողում տպում ենք i * j (end=" "), հետո print()-ը անցնում է նոր տող։'],
    ['loops', 'Ստանալ ամբողջ թիվ և while-ով տպել դրա թվանշանների քանակը։\n12345 → 5', 'n = abs(int(input()))\ncount = 1\nwhile n >= 10:\n    n //= 10\n    count += 1\nprint(count)', 'n // 10-ը հեռացնում է վերջին թվանշանը։ Հաշվում ենք, քանի անգամ կարելի է բաժանել, մինչև մնա մեկ թվանշան։ abs()-ը բացասական թվի համար է, count = 1-ը՝ 0-ի համար։'],
    ['loops', 'Տպեք Ֆիբոնաչիի հաջորդականության առաջին n թվերը։\nn = 7 → 0 1 1 2 3 5 8', 'n = int(input())\na, b = 0, 1\nfor i in range(n):\n    print(a, end=" ")\n    a, b = b, a + b', 'Ամեն թիվը նախորդ երկուսի գումարն է։ a-ն ընթացիկն է, b-ն հաջորդը․ a, b = b, a + b-ն միաժամանակ է փոխում երկուսն էլ։'],
    ['str', 'Գրեք is_palindrome(s), որը ստուգում է՝ տողը նույնն է կարդացվում երկու կողմից։\n"level" → True, "hello" → False', 'def is_palindrome(s):\n    return s == s[::-1]', 's[::-1]-ը շրջված տողն է։ Եթե այն հավասար է սկզբնականին, տողը պալինդրոմ է։ Կարելի է նաև ցիկլով համեմատել s[i]-ն և s[-1 - i]-ն։'],
    ['str', 'Ստանալ նախադասություն և տպել ամենաերկար բառը։\n"I love Python programming" → programming', 'text = input()\nlongest = ""\nfor w in text.split():\n    if len(w) > len(longest):\n        longest = w\nprint(longest)', 'split()-ով բաժանում ենք բառերի, պահում ենք ամենաերկարը և թարմացնում, երբ գտնում ենք ավելի երկար բառ։'],
    ['str', 'Գրեք capitalize_words(s), որը ամեն բառի առաջին տառը մեծատառ է դարձնում (առանց title())։\n"hello world" → "Hello World"', 'def capitalize_words(s):\n    words = []\n    for w in s.split():\n        words.append(w[0].upper() + w[1:])\n    return " ".join(words)', 'Ամեն բառից վերցնում ենք առաջին տառը upper()-ով և կցում մնացածը (w[1:])։ Վերջում բառերը միացնում ենք բացատով (" ".join)։'],
    ['list', 'Գրեք second_max(lst), որը վերադարձնում է երկրորդ ամենամեծ (տարբեր) թիվը։\n[4, 9, 2, 9, 7] → 7', 'def second_max(lst):\n    u = sorted(set(lst))\n    return u[-2]', 'set()-ը հեռացնում է կրկնվողները (9-ը երկու անգամ է), sorted()-ը դասավորում է աճման կարգով, u[-2]-ը վերջից երկրորդն է։'],
    ['list', 'Շրջեք ցուցակը առանց reverse()-ի և [::-1]-ի։\nnums = [1, 2, 3, 4] → [4, 3, 2, 1]', 'result = []\nfor i in range(len(nums) - 1, -1, -1):\n    result.append(nums[i])\nprint(result)', 'range(len − 1, -1, -1)-ը տալիս է ինդեքսները վերջից սկիզբ (3, 2, 1, 0)։ Ամեն տարրը ավելացնում ենք նոր ցուցակին։'],
    ['list', 'Գրեք merge_sorted(a, b), որը երկու դասավորված ցուցակ միացնում է մեկ դասավորված ցուցակի (առանց sort()-ի)։\n[1, 4, 7], [2, 3, 8] → [1, 2, 3, 4, 7, 8]', 'def merge_sorted(a, b):\n    i, j = 0, 0\n    result = []\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            result.append(a[i])\n            i += 1\n        else:\n            result.append(b[j])\n            j += 1\n    return result + a[i:] + b[j:]', 'Երկու ցուցիչ՝ i և j։ Ամեն քայլում վերցնում ենք երկուսից փոքրը։ Երբ մի ցուցակը վերջանում է, մյուսի մնացածը կցում ենք վերջից։'],
    ['dict', 'Բառերը խմբավորեք ըստ առաջին տառի (dict)։\nwords = ["apple", "avocado", "banana"] → {\'a\': [\'apple\', \'avocado\'], \'b\': [\'banana\']}', 'groups = {}\nfor w in words:\n    k = w[0]\n    if k not in groups:\n        groups[k] = []\n    groups[k].append(w)\nprint(groups)', 'Key-ը բառի առաջին տառն է։ Եթե այդ key-ը դեռ չկա, ստեղծում ենք դատարկ ցուցակ, հետո բառը ավելացնում ենք ցուցակին։'],
    ['dict', 'Երկու ցուցակից ստեղծեք dict (առաջինը key, երկրորդը value)։\nnames = ["Ani", "Aram"], ages = [19, 20] → {\'Ani\': 19, \'Aram\': 20}', 'd = {}\nfor i in range(len(names)):\n    d[names[i]] = ages[i]\nprint(d)', 'Անցնում ենք ինդեքսներով և նույն ինդեքսի անունը դարձնում key, տարիքը՝ value։ Կարելի է նաև dict(zip(names, ages))։'],
    ['func', 'Գրեք calc(a, b, op), որը op-ի ("+", "-", "*", "/") համաձայն վերադարձնում է արդյունքը, իսկ 0-ի բաժանելիս՝ "Սխալ"։\ncalc(6, 3, "/") → 2.0', 'def calc(a, b, op):\n    if op == "+":\n        return a + b\n    elif op == "-":\n        return a - b\n    elif op == "*":\n        return a * b\n    elif op == "/":\n        if b == 0:\n            return "Սխալ"\n        return a / b', 'if / elif-ով ընտրում ենք գործողությունը։ Բաժանելուց առաջ ստուգում ենք b == 0, որ ZeroDivisionError չլինի։ / միշտ float է տալիս՝ 2.0։'],
    ['func', 'map()-ով և lambda-ով Celsius ջերմաստիճանների ցուցակը դարձրեք Fahrenheit (F = C * 9 / 5 + 32)։\n[0, 100, 37] → [32.0, 212.0, 98.6]', 'c = [0, 100, 37]\nf = list(map(lambda x: x * 9 / 5 + 32, c))\nprint(f)', 'lambda-ն մեկ ջերմաստիճան է փոխում, map()-ը կիրառում է այն ամեն տարրի վրա, list()-ը արդյունքը դարձնում է ցուցակ։'],
    ['rec', 'Գրեք power(a, n) ռեկուրսիվ ֆունկցիա (առանց **-ի)։\npower(2, 5) → 32', 'def power(a, n):\n    if n == 0:\n        return 1\n    return a * power(a, n - 1)', 'Base case՝ a⁰ = 1։ Ռեկուրսիվ քայլ՝ aⁿ = a · aⁿ⁻¹, ամեն կանչում n-ը փոքրանում է 1-ով։'],
    ['rec', 'Գրեք count_down(n) ռեկուրսիվ ֆունկցիա, որը տպում է n-ից 1, հետո «Start»։\ncount_down(3) → 3 2 1 Start', 'def count_down(n):\n    if n == 0:\n        print("Start")\n        return\n    print(n)\n    count_down(n - 1)', 'Տպում ենք n-ը և կանչում count_down(n − 1)։ Base case-ում (n == 0) տպում ենք «Start» և կանգ առնում։'],
    ['err', 'Ստանալ երկու թիվ և տպել դրանց քանորդը։ Եթե թիվ չէ՝ տպել «Թիվ չէ», իսկ 0-ի բաժանելիս՝ «0-ի բաժանել չի կարելի»։', 'try:\n    a = int(input())\n    b = int(input())\n    print(a / b)\nexcept ValueError:\n    print("Թիվ չէ")\nexcept ZeroDivisionError:\n    print("0-ի բաժանել չի կարելի")', 'int()-ը ValueError է տալիս, եթե տողը թիվ չէ, a / b-ն՝ ZeroDivisionError, եթե b == 0։ Ամեն սխալի համար առանձին except։'],
    ['err', '"names.txt" ֆայլում ամեն տողում մեկ անուն է։ Կարդացեք ֆայլը, տպեք «A» տառով սկսվող անունները և անունների քանակը։', 'count = 0\nwith open("names.txt") as f:\n    for line in f:\n        name = line.strip()\n        count += 1\n        if name.startswith("A"):\n            print(name)\nprint(count)', 'with open-ով կարդում ենք տող առ տող։ strip()-ը հեռացնում է "\\n"-ը, startswith("A")-ն ստուգում է առաջին տառը, count-ը հաշվում է տողերը։']
  ];
  // [topic, what it should do, buggy code, what is wrong, fixed code]
  const DEBUG = [
    ['loops', 'Պետք է տպի 1-ից 10 թվերի գումարը։', 'total = 0\nfor i in range(1, 10):\n    total = i\nprint(total)', 'range(1, 10)-ը 10-ը չի ներառում → range(1, 11)։ total = i → total += i։', 'total = 0\nfor i in range(1, 11):\n    total += i\nprint(total)'],
    ['str', 'Պետք է հաշվի տողի մեծատառերի քանակը։', 'def count_upper(s):\n    count = 0\n    for ch in s:\n        if ch.isupper:\n            count += 1\n        return count', 'isupper()-ը մեթոդ է՝ պետք են փակագծեր։ return-ը ցիկլի ներսում է, պետք է դուրս բերել։', 'def count_upper(s):\n    count = 0\n    for ch in s:\n        if ch.isupper():\n            count += 1\n    return count'],
    ['list', 'Պետք է վերադարձնի ցուցակի թվերի միջինը։', 'def average(nums):\n    total = 0\n    for x in nums:\n        total += x\n    return total / len(x)', 'len(x) → len(nums) (x-ը թիվ է)։ Դատարկ ցուցակի դեպքում 0-ի բաժանում կլինի՝ ստուգել if not nums։', 'def average(nums):\n    if not nums:\n        return 0\n    total = 0\n    for x in nums:\n        total += x\n    return total / len(nums)'],
    ['list', 'Պետք է տպի ամեն անունը իր ինդեքսով։', 'names = ["Ani", "Aram", "Mariam"]\nfor i in range(1, len(names) + 1):\n    print(i, names[i])', 'Ինդեքսները 0-ից len − 1 են․ names[3] → IndexError։ Պետք է range(len(names))։', 'names = ["Ani", "Aram", "Mariam"]\nfor i in range(len(names)):\n    print(i, names[i])'],
    ['dict', 'Պետք է տպի ամենաբարձր միավոր ստացած ուսանողի անունը։', 'scores = {"Ani": 90, "Aram": 75}\nbest = 0\nfor name in scores:\n    if scores[name] > best:\n        best = name\nprint(best)', 'best-ում պահվում է անունը, իսկ հետո այն համեմատվում է թվի հետ → TypeError։ Միավորը և անունը պետք է առանձին պահել։', 'scores = {"Ani": 90, "Aram": 75}\nbest_score = -1\nbest_name = ""\nfor name in scores:\n    if scores[name] > best_score:\n        best_score = scores[name]\n        best_name = name\nprint(best_name)'],
    ['dict', 'Պետք է set-ին ավելացնի 4 և տպի set-ը։', 's = {1, 2, 3}\ns.append(4)\nprint(s[0])', 'set-ը append չունի՝ add(4)։ set-ը ինդեքս չունի՝ s[0] → TypeError, պետք է տպել ամբողջը՝ print(s)։', 's = {1, 2, 3}\ns.add(4)\nprint(s)'],
    ['func', 'Պետք է վերադարձնի ողջույնի տողը և տպի այն։', 'def greet(name):\n    message = "Barev, " + name\nprint(greet("Ani"))\nprint(message)', 'Ֆունկցիան return չունի → տպում է None։ message-ը local է, ֆունկցիայից դուրս չկա → NameError։', 'def greet(name):\n    message = "Barev, " + name\n    return message\nprint(greet("Ani"))'],
    ['func', 'lambda-ով պետք է տպի ցուցակի տարրերի քառակուսիները։', 'nums = [1, 2, 3]\nsquares = map(lambda x: x * 2, nums)\nprint(squares)', 'x * 2-ը կրկնապատկում է, քառակուսին x ** 2 է։ map-ը օբյեկտ է վերադարձնում՝ պետք է list(squares)։', 'nums = [1, 2, 3]\nsquares = map(lambda x: x ** 2, nums)\nprint(list(squares))'],
    ['rec', 'Պետք է ռեկուրսիվ վերադարձնի Ֆիբոնաչիի n-րդ թիվը։', 'def fib(n):\n    if n == 0:\n        return 0\n    return fib(n - 1) + fib(n - 2)', 'fib(1)-ը կանչում է fib(0) և fib(-1), իսկ բացասականների համար կանգառ չկա → RecursionError։ Base case՝ if n <= 1: return n։', 'def fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)'],
    ['rec', 'Պետք է ռեկուրսիվ վերադարձնի ցուցակի տարրերի գումարը։', 'def list_sum(lst):\n    if len(lst) == 0:\n        return 0\n    return lst[0] + list_sum(lst)', 'Ռեկուրսիվ կանչը նույն ցուցակով է՝ անվերջ ռեկուրսիա։ Պետք է ավելի փոքր ցուցակ՝ list_sum(lst[1:])։', 'def list_sum(lst):\n    if len(lst) == 0:\n        return 0\n    return lst[0] + list_sum(lst[1:])'],
    ['err', 'Պետք է «Hello» ավելացնի ֆայլի հին պարունակության վերջից։', 'f = open("log.txt", "w")\nf.write("Hello")', '"w"-ն ջնջում է հին պարունակությունը՝ պետք է "a"։ Ֆայլը չի փակվում՝ with կամ f.close()։ Նոր տողի համար՝ "\\n"։', 'with open("log.txt", "a") as f:\n    f.write("Hello\\n")'],
    ['err', 'Պետք է ստանա տարիքը և տպի՝ մեծահասակ է (18+), թե ոչ։', 'age = input()\nif age >= 18\n    print("Մեծահասակ")\nelse:\n    print("Անչափահաս")', 'if-ի վերջում «:» չկա → SyntaxError։ input()-ը str է, թվի հետ համեմատելու համար՝ int(input())։', 'age = int(input())\nif age >= 18:\n    print("Մեծահասակ")\nelse:\n    print("Անչափահաս")'],
    ['ops', 'Պետք է ստուգի՝ թիվը զույգ է, թե կենտ։', 'n = int(input())\nif n % 2 = 0:\n    print("Զույգ")\nelse\n    print("Կենտ")', '= վերագրում է, համեմատելու համար՝ ==։ else-ից հետո պետք է «:»։', 'n = int(input())\nif n % 2 == 0:\n    print("Զույգ")\nelse:\n    print("Կենտ")']
  ];

  const out = { mc: [], open: [], code: [], debug: [] };
  MC.forEach(([topic, code, o, a, why]) => out.mc.push({ t: 'mc', p: 3, q: Q, code, o, a, why, topic }));
  MC_T.forEach(([topic, q, o, a, why]) => out.mc.push({ t: 'mc', p: 3, q, o, a, why, topic }));
  OPEN.forEach(([topic, q, ans]) => out.open.push({ t: 'open', p: 4, q, ans, topic }));
  CODE.forEach(([topic, q, ans, ex]) => out.code.push({ t: 'code', p: 8, q, ans, ex, topic }));
  DEBUG.forEach(([topic, q, code, ans, fix]) => out.debug.push({ t: 'debug', p: 5, q: 'Գտեք սխալները, գրեք ուղղված տարբերակը և կարճ բացատրեք։\n' + q, code, ans, fix, topic }));
  ACP.registerBank('pyextra', out);
})();
