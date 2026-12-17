/* Python final: question bank and 40 seeded variants.
   The bank and variant() below are copied VERBATIM from pyexam.html (made with the teacher).
   Do not edit, reorder or append to these arrays: every variant number depends on their exact
   order and length. tests/run.sh checks that variants 1-40 match the old page exactly. */
(function () {
/* ===== QUESTION BANK ===== */
const MC=[
["print(7 // 2 + 7 % 2)",["3","4","3.5","5"],1,"7 // 2 = 3, 7 % 2 = 1 → 4"],
["x = [1, 2, 3]\ny = x\ny.append(4)\nprint(len(x))",["3","4","Error","None"],1,"y-ն և x-ը նույն ցուցակն են"],
["print(bool(\"\") or not 0)",["False","True","0","Error"],1,"False or True → True"],
["count = 0\nfor i in range(1, 10, 3):\n    count += 1\nprint(count)",["3","4","9","10"],0,"1, 4, 7"],
["d = {\"a\": 1, \"b\": 2}\nd[\"a\"] = 5\nprint(len(d), d[\"a\"])",["2 1","3 5","2 5","Error"],2,"key-ը նույնն է, արժեքն է փոխվում"],
["s = {1, 2, 2, 3, 3, 3}\nprint(len(s))",["6","3","1","Error"],1,"set-ը կրկնություններ չի պահում"],
["x = 10\nwhile x > 3:\n    x -= 4\nprint(x)",["2","3","-2","6"],0,"10 → 6 → 2"],
["nums = [3, 1, 2]\nr = nums.sort()\nprint(r)",["[1, 2, 3]","None","[3, 1, 2]","Error"],1,".sort()-ը վերադարձնում է None"],
["t = (1, 2, 3)\nt[0] = 9\nprint(t)",["(9, 2, 3)","(1, 2, 3)","TypeError","None"],2,"tuple-ը immutable է"],
["print(list(range(5, 0, -2)))",["[5, 3, 1]","[5, 4, 3, 2, 1]","[]","[5, 3, 1, -1]"],0,"5, 3, 1 (0-ը չի ներառվում)"],
["print(\"abc\" * 2 + \"d\")",["abcabcd","abcd2","Error","abc2d"],0,"տողը կրկնվում է 2 անգամ"],
["f = lambda x, y: x * y + 1\nprint(f(3, 4))",["13","12","7","Error"],0,"3*4+1 = 13"],
["print(list(map(lambda x: x ** 2, [1, 2, 3])))",["[1, 4, 9]","[2, 4, 6]","[1, 2, 3]","14"],0,"ամեն տարր քառակուսի"],
["print(list(filter(lambda x: x > 2, [1, 5, 2, 8])))",["[5, 8]","[1, 2]","[True, False]","[5, 2, 8]"],0,"մնում են > 2-ները"],
["def f(n):\n    if n == 0:\n        return 0\n    return n + f(n - 1)\nprint(f(4))",["10","4","0","24"],0,"4+3+2+1+0"],
["x = 5\nif x > 2 and x < 5:\n    print(\"A\")\nelif x == 5 or x < 0:\n    print(\"B\")\nelse:\n    print(\"C\")",["A","B","C","A B"],1,"x < 5 կեղծ է, իսկ x == 5 ճիշտ"],
["a = [1, 2]\nb = [1, 2]\nprint(a == b, a is b)",["True True","True False","False False","False True"],1,"արժեքները հավասար են, օբյեկտները տարբեր"],
["try:\n    print(10 / 0)\nexcept ZeroDivisionError:\n    print(\"err\")\nfinally:\n    print(\"end\")",["err","err end","end","Error"],1,"except, ապա finally"],
["def f():\n    print(\"hi\")\nx = f()\nprint(x)",["hi","hi None","None","Error"],1,"return չկա → None"],
["print(len({\"a\": [1, 2, 3], \"b\": 4}))",["2","4","5","1"],0,"2 key"],
["s = \"Python\"\nprint(s[1:4], s[-1])",["yth n","Pyt n","yth o","ytho n"],0,"ինդեքս 1,2,3 և վերջինը"],
["n = 0\nfor i in range(3):\n    for j in range(i):\n        n += 1\nprint(n)",["3","6","9","0"],0,"0 + 1 + 2"],
["x = [1, 2, 3, 4]\nprint(x[::-1][1])",["3","2","4","1"],0,"[4,3,2,1]-ի 1-ին ինդեքսը"],
["d = {}\nfor ch in \"aba\":\n    d[ch] = d.get(ch, 0) + 1\nprint(d)",["{'a': 2, 'b': 1}","{'a': 1, 'b': 1}","{'aba': 1}","Error"],0,"տառերի հաշվարկ"],
["print(type((5)), type((5,)))",["int tuple","tuple tuple","int int","Error"],0,"(5,)-ը tuple է, (5)-ը թիվ"],
["i = 0\nwhile True:\n    i += 2\n    if i > 5:\n        break\nprint(i)",["6","5","4","8"],0,"2, 4, 6 → break"],
["for i in range(5):\n    if i == 2:\n        continue\n    if i == 4:\n        break\n    print(i, end=\" \")",["0 1 3","0 1 2 3","0 1","0 1 3 4"],0,"2-ը բաց է թողնվում, 4-ում կանգ"],
["print(sorted([3, 1, 2], reverse=True))",["[3, 2, 1]","[1, 2, 3]","None","[2, 1, 3]"],0,"նվազման կարգ"]
].map(([code,o,a,why])=>({t:"mc",p:3,q:"Ի՞նչ կտպի հետևյալ կոդը։",code,o,a,why}));
MC.push({t:"mc",p:3,q:"Տվյալների ո՞ր տեսակն է պահում միայն չկրկնվող տարրեր։",o:["list","tuple","set","dict"],a:2,why:"set"},
{t:"mc",p:3,q:"Ո՞ր տեսակն է անփոփոխելի (immutable)։",o:["list","set","tuple","dict"],a:2,why:"tuple"});

const OPEN=[
["Բացատրեք break և continue բառերի տարբերությունը։ Բերեք օրինակ։","break-ը դուրս է գալիս ցիկլից, continue-ն բաց է թողնում ընթացիկ քայլը և անցնում հաջորդին։"],
["Նշեք list, tuple և set տեսակների առնվազն երկու տարբերություն։","list/set mutable են, tuple-ը immutable։ set-ը չունի կրկնություններ և կարգ/ինդեքս, list/tuple-ը ունեն կարգ և թույլ են տալիս կրկնություններ։ [] () {}"],
["Ի՞նչ է try / except / finally-ն։ Բերեք օրինակ։","try-ում կոդ, որը կարող է սխալ տալ, except-ը բռնում է սխալը, որ ծրագիրը չկանգնի, finally-ն աշխատում է միշտ։"],
["Ի՞նչ տարբերություն կա map() և filter() ֆունկցիաների միջև։ Օրինակ lambda-ով։","map-ը կիրառում է ֆունկցիան ամեն տարրի վրա (list(map(lambda x:x*2,l))), filter-ը թողնում է միայն այն տարրերը, որոնց համար պայմանը True է։"],
["Ի՞նչ է nested (ներդրված) ֆունկցիան։ Բերեք օրինակ։","Ֆունկցիա մեկ այլ ֆունկցիայի ներսում, որը կարող է օգտագործել արտաքին ֆունկցիայի փոփոխականները։"],
["Ինչպե՞ս բացել ֆայլ, կարդալ և գրել։ Ի՞նչ են \"r\", \"w\", \"a\" ռեժիմները։","open(name, mode), with open(...) as f: f.read()/f.write(). r - կարդալ, w - գրել (ջնջում է հինը), a - ավելացնել վերջից։ with-ը ինքն է փակում։"],
["Ի՞նչ է lambda ֆունկցիան։ Ինչո՞վ է տարբերվում def-ից։","Անանուն մեկ տողանի ֆունկցիա, մեկ արտահայտությամբ, որի արդյունքն ավտոմատ վերադարձվում է։ def-ն ունի անուն, շատ տող, return։"],
["Ի՞նչ է ռեկուրսիան։ Ի՞նչ է base case-ը, և ի՞նչ կլինի առանց դրա։","Ֆունկցիան կանչում է ինքն իրեն։ base case-ը կանգառի պայմանն է։ Առանց դրա անվերջ կանչ և RecursionError։"],
["Ի՞նչ է dict-ը։ Ինչպե՞ս ավելացնել, ջնջել key և ստուգել՝ key կա՞։","key:value զույգեր, key-երը եզակի են։ d[k]=v, del d[k], if k in d, d.get(k)։"],
["Ի՞նչ տարբերություն կա == և is օպերատորների միջև։","== համեմատում է արժեքները, is ստուգում է՝ նույն օբյեկտն է հիշողության մեջ։"],
["Բացատրեք and, or, not օպերատորները օրինակներով։","and - երկուսն էլ True, or - գոնե մեկը True, not - շրջում է արժեքը։"],
["Ե՞րբ է նպատակահարմար for, իսկ ե՞րբ while։","for - երբ գիտենք քանակը կամ անցնում ենք հավաքածուի վրայով, while - երբ կրկնում ենք մինչև պայմանը կեղծ դառնա (քանակը անհայտ է)։"],
["Բացատրեք range(start, stop, step) պարամետրերը օրինակով։","start-ը ներառված է, stop-ը չի ներառվում, step-ը քայլն է, կարող է բացասական լինել։ range(2,8,2) → 2 4 6"],
["Ի՞նչ է debug անելը։ Նշեք երեք տարածված սխալ։","Սխալներ գտնել և ուղղել։ IndentationError, NameError, TypeError, IndexError, ZeroDivisionError, տրամաբանական սխալներ (= vs +=, return ցիկլի ներսում)։"],
["Ո՞րն է print-ի և return-ի տարբերությունը։ Ի՞նչ է վերադարձնում ֆունկցիան առանց return-ի։","print-ը ցույց է տալիս էկրանին, return-ը վերադարձնում է արժեքը կանչողին և ավարտում ֆունկցիան։ Առանց return՝ None։"],
["Ի՞նչ տարբերություն կա list.sort()-ի և sorted()-ի միջև։","sort()-ը փոխում է հենց ցուցակը և վերադարձնում None, sorted()-ը վերադարձնում է նոր դասավորված ցուցակ, իսկ հինը չի փոխվում։"],
["Ի՞նչ է mutable և immutable տվյալը։ Բերեք օրինակներ։","mutable-ը կարելի է փոխել ստեղծվելուց հետո (list, dict, set), immutable-ը՝ ոչ (int, str, tuple)։"],
["Ի՞նչ է *args-ը և **kwargs-ը։","*args-ը ընդունում է անորոշ քանակի դիրքային արգումենտներ (tuple), **kwargs-ը՝ անվանված արգումենտներ (dict)։"],
["Ի՞նչ է local և global փոփոխականը։","local-ը հասանելի է միայն ֆունկցիայի ներսում, global-ը ամբողջ ծրագրում։ global բառով կարելի է ֆունկցիայում փոխել global փոփոխականը։"],
["Ինչպե՞ս գտնել ցուցակի ամենամեծ տարրը առանց max()-ի։ Բացատրեք քայլերը։","Վերցնում ենք առաջին տարրը որպես max, անցնում ցուցակով և եթե տարրը մեծ է, թարմացնում max-ը։"]
].map(([q,ans])=>({t:"open",p:4,q,ans}));

const CODE=[
["Գրեք ծրագիր, որը ստանում է n և *-երով տպում բուրգ։\nn = 4\n   *\n  ***\n *****\n*******","n = int(input())\nfor i in range(1, n + 1):\n    print(\" \" * (n - i) + \"*\" * (2 * i - 1))"],
["Գրեք remove_duplicates(lst), որը հեռացնում է կրկնվողները՝ պահպանելով հերթականությունը (առանց set)։\n[3, 1, 3, 2, 1] → [3, 1, 2]","def remove_duplicates(lst):\n    result = []\n    for x in lst:\n        if x not in result:\n            result.append(x)\n    return result"],
["Բոլոր թվերը կրկնվում են 2 անգամ, բացի մեկից։ dict-ով գտեք մեկ անգամ հանդիպողը։\nnums = [4, 1, 2, 1, 2] → 4","counts = {}\nfor x in nums:\n    counts[x] = counts.get(x, 0) + 1\nfor k in counts:\n    if counts[k] == 1:\n        print(k)"],
["Գրեք is_anagram(a, b)։\n\"listen\", \"silent\" → True","def is_anagram(a, b):\n    return sorted(a) == sorted(b)\n# կամ dict-ով հաշվել տառերը"],
["Գրեք flatten(lst) ռեկուրսիվ ֆունկցիա։\n[1, [2, [3, 4]], 5] → [1, 2, 3, 4, 5]","def flatten(lst):\n    result = []\n    for x in lst:\n        if isinstance(x, list):\n            result += flatten(x)\n        else:\n            result.append(x)\n    return result"],
["Տպեք n x n շախմատային պատկեր # և . նշաններով։\nn = 4\n#.#.\n.#.#\n#.#.\n.#.#","for i in range(n):\n    row = \"\"\n    for j in range(n):\n        row += \"#\" if (i + j) % 2 == 0 else \".\"\n    print(row)"],
["Հաշվեք՝ տողում ամեն բառը քանի անգամ է հանդիպում (dict)։\n\"a b a c b a\" → {'a': 3, 'b': 2, 'c': 1}","counts = {}\nfor w in text.split():\n    counts[w] = counts.get(w, 0) + 1\nprint(counts)"],
["Տպեք 1-ից 50 բոլոր պարզ թվերը և դրանց քանակը։","count = 0\nfor n in range(2, 51):\n    prime = True\n    for i in range(2, n):\n        if n % i == 0:\n            prime = False\n            break\n    if prime:\n        print(n)\n        count += 1\nprint(count)"],
["students = {\"Ani\": 85, \"Aram\": 60, \"Mariam\": 95, \"David\": 45}\nՏպեք ≥70 միավորով անունները, միջինը և լավագույնի անունը։","for name in students:\n    if students[name] >= 70:\n        print(name)\nprint(sum(students.values()) / len(students))\nbest = max(students, key=students.get)\nprint(best)"],
["Գրեք sum_digits(n) ռեկուրսիվ ֆունկցիա (առանց ցիկլի)։\nsum_digits(1234) → 10","def sum_digits(n):\n    if n < 10:\n        return n\n    return n % 10 + sum_digits(n // 10)"],
["Մորզեի բառարանով գրեք encode(word)։\nmorse = {\"s\": \"...\", \"o\": \"---\"}\nencode(\"sos\") → \"... --- ...\"","def encode(word):\n    result = []\n    for ch in word:\n        result.append(morse[ch])\n    return \" \".join(result)"],
["Ստանալ n և for-ով հաշվել 1-ից n զույգ թվերի գումարը։\n10 → 30","n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    if i % 2 == 0:\n        total += i\nprint(total)"],
["numbers = [5, 12, 7, 12, 3, 5, 20, 7]\nset-ով հեռացրեք կրկնվողները, դասավորեք աճման կարգով, տպեք ամենամեծն ու ամենափոքրը։","u = sorted(set(numbers))\nprint(u)\nprint(u[-1], u[0])"],
["is_prime(n) ֆունկցիա, հետո filter()-ով և lambda-ով ստացեք 1-30 պարզ թվերը։","def is_prime(n):\n    if n < 2:\n        return False\n    for i in range(2, n):\n        if n % i == 0:\n            return False\n    return True\nprint(list(filter(lambda x: is_prime(x), range(1, 31))))"],
["Ցուցակից հեռացրեք բոլոր զույգ թվերը (նոր ցուցակով)։\n[2, 4, 5, 6, 7] → [5, 7]","result = []\nfor x in nums:\n    if x % 2 != 0:\n        result.append(x)\nprint(result)"],
["Գրեք ծրագիր, որը try/except-ով թիվ է ստանում օգտվողից, մինչև ճիշտ ամբողջ թիվ մուտքագրի։","while True:\n    try:\n        n = int(input())\n        break\n    except ValueError:\n        print(\"Սխալ է, նորից փորձեք\")"],
["Գրեք count_vowels(s), որը հաշվում է ձայնավորները (a e i o u)։\n\"programming\" → 3","def count_vowels(s):\n    count = 0\n    for ch in s.lower():\n        if ch in \"aeiou\":\n            count += 1\n    return count"],
["Տպեք թվերի եռանկյունի.\nn = 4\n1\n1 2\n1 2 3\n1 2 3 4","for i in range(1, n + 1):\n    for j in range(1, i + 1):\n        print(j, end=\" \")\n    print()"],
["Գրեք ֆունկցիա, որը ֆայլում գրում է 1-ից 10 թվերը (ամեն մեկը նոր տողում), հետո կարդում և տպում դրանց գումարը։","with open(\"n.txt\", \"w\") as f:\n    for i in range(1, 11):\n        f.write(str(i) + \"\\n\")\ntotal = 0\nwith open(\"n.txt\") as f:\n    for line in f:\n        total += int(line)\nprint(total)"],
["Գրեք ռեկուրսիվ reverse(s), որը շրջում է տողը։\n\"abc\" → \"cba\"","def reverse(s):\n    if len(s) <= 1:\n        return s\n    return reverse(s[1:]) + s[0]"]
].map(([q,ans])=>({t:"code",p:8,q,ans}));
const CODE_EX=[
"i-րդ տողում կա n − i բացատ և 2·i − 1 աստղ։ Ցիկլը անցնում է 1-ից n, և ամեն տողում տպում ենք նախ բացատները, հետո աստղերը։",
"Ստեղծում ենք դատարկ result և ավելացնում ենք տարրը միայն եթե այն դեռ result-ում չկա։ Այդպես պահպանվում է առաջին հանդիպման հերթականությունը։",
"dict-ում հաշվում ենք՝ ամեն թիվը քանի անգամ է հանդիպում (get(x, 0) + 1), հետո գտնում ենք այն key-ը, որի արժեքը 1 է։",
"Երկու բառը անագրամ են, եթե ունեն նույն տառերը նույն քանակով։ Դասավորելուց (sorted) հետո դրանք նույնն են։ Կարելի է նաև dict-ով հաշվել տառերը և համեմատել։",
"Անցնում ենք տարրերով․ եթե տարրը ցուցակ է, ռեկուրսիվ կանչում ենք flatten և ավելացնում արդյունքը, այլապես ավելացնում ենք հենց տարրը։",
"Երկու ներդրված ցիկլ՝ տողեր (i) և սյուներ (j)։ Եթե (i + j)-ն զույգ է՝ '#', կենտ՝ '.'։ Ամեն տողը կառուցում ենք և տպում։",
"split()-ով տողը բաժանում ենք բառերի, հետո dict-ում ամեն բառի արժեքը մեծացնում ենք 1-ով (get(w, 0) + 1)։",
"Թիվը պարզ է, եթե 2-ից մինչև n − 1 ոչ մի թվի չի բաժանվում։ break-ը կանգնեցնում է ստուգումը առաջին բաժանարարի վրա։ Ամեն պարզի դեպքում տպում ենք և count-ը մեծացնում։",
"Անցնում ենք dict-ով և տպում ≥ 70 միավորով անունները։ Միջինը՝ sum(values) / len, լավագույնը՝ max key=students.get-ով (կամ ցիկլով պահում ենք ամենամեծը)։",
"n % 10-ը վերջին թվանշանն է, n // 10-ը հեռացնում է այն։ Base case՝ մեկ թվանշան (n < 10) → վերադարձնում ենք n։",
"Ամեն տառի համար բառարանից վերցնում ենք կոդը, հավաքում ցուցակում և միացնում բացատով (\" \".join)։",
"Անցնում ենք 1-ից n (range(1, n + 1)) և եթե i % 2 == 0, ավելացնում total-ին։ Կարելի է նաև range(2, n + 1, 2)։",
"set()-ը հեռացնում է կրկնվողները, sorted()-ը տալիս է աճող ցուցակ։ Ամենափոքրը առաջինն է [0], ամենամեծը՝ վերջինը [-1]։",
"is_prime-ը False է վերադարձնում n < 2-ի և բաժանարար գտնելու դեպքում։ filter-ը թողնում է միայն այն թվերը, որոնց համար lambda-ն True է, list()-ը դարձնում է ցուցակ։",
"Ստեղծում ենք նոր ցուցակ և ավելացնում միայն կենտերը (x % 2 != 0)։ Ցիկլի ընթացքում հին ցուցակից remove անելը տարրեր է բաց թողնում։",
"Անվերջ while True ցիկլ․ try-ում int(input()), հաջողության դեպքում break։ ValueError-ի դեպքում տպում ենք հաղորդագրություն, և ցիկլը կրկնվում է։",
"Անցնում ենք ամեն տառով (lower()-ով, որ մեծատառերն էլ հաշվվեն), և եթե տառը \"aeiou\"-ի մեջ է, count += 1։",
"Արտաքին ցիկլը տողերն են (1-ից n), ներքինը նույն տողում տպում է 1-ից i (end=\" \"), հետո print()-ը անցնում է նոր տող։",
"\"w\" ռեժիմով գրում ենք թվերը, ամեն մեկից հետո \"\\n\"։ Հետո բացում ենք կարդալու համար, ամեն տողը int() ենք դարձնում և գումարում։ with-ը ֆայլը ինքն է փակում։",
"Base case՝ 0 կամ 1 տառ ունեցող տողը հենց ինքն է։ Այլապես շրջում ենք մնացածը (s[1:]) և վերջում կցում առաջին տառը (s[0])։"
];
CODE.forEach((c,i)=>{c.ex=CODE_EX[i]});

const DEBUG=[
["Ֆունկցիան պետք է ստուգի՝ թիվը պարզ է։","def is_prime(n):\n    for i in range(2, n):\n        if n % i == 0:\n            return True\n    return False","True/False-ը տեղերով են, և պետք է n < 2 → False։"],
["Պետք է հեռացնի զույգերը և տպի [5]։","nums = [2, 4, 5, 6, 8]\nfor x in nums:\n    if x % 2 == 0:\n        nums.remove(x)\nprint(nums)","Ցիկլի ընթացքում remove անելը տարրեր է բաց թողնում ([4, 5, 8])։ Պետք է նոր ցուցակ ստեղծել։"],
["Պետք է բառը Մորզեի կոդի վերածի։","def encode(word):\n    result = \"\"\n    for ch in word:\n        result = morse[ch] + \" \"\n    return result","= → += , այլապես մնում է միայն վերջին տառը։"],
["Պետք է տպի 1-ից 5։","i = 1\nwhile i <= 5:\n    print(i)\ni += 1","i += 1-ը ցիկլից դուրս է → անվերջ ցիկլ։ Պետք է ներս տանել։"],
["Պետք է վերադարձնի զույգերի գումարը։","def even_sum(nums):\n    total = 0\n    for x in nums:\n        if x % 2 == 0:\n            total += x\n        return total","return-ը ցիկլի ներսում է, պետք է դուրս բերել։"],
["Պետք է հաշվի ֆակտորիալը։","def factorial(n):\n    if n == 0:\n        return 0\n    return n * factorial(n - 1)","base case-ը պետք է 1 վերադարձնի։"],
["Պետք է վերադարձնի դրական թվերի գումարը։","def positive_sum(numbers):\n    total = 0\n    for num in numbers:\n        if num > 0:\n            total = num\n    return total","total = num → total += num։"],
["Պետք է տպի 1-ից n ներառյալ թվերի գումարը։","n = 5\ntotal = 0\nfor i in range(1, n):\n    total += i\nprint(total)","range(1, n)-ը n-ը չի ներառում → range(1, n + 1)։"],
["Պետք է տպի ամենամեծ տարրը։","nums = [-5, -2, -9]\nbiggest = 0\nfor x in nums:\n    if x > biggest:\n        biggest = x\nprint(biggest)","Սկզբնական 0-ն սխալ է բացասական թվերի համար → biggest = nums[0]։"],
["Պետք է դասավորի և տպի ամենափոքրը։","nums = [5, 3, 8]\nsorted_nums = nums.sort()\nprint(sorted_nums[0])","sort()-ը վերադարձնում է None → sorted(nums) կամ nums.sort(); nums[0]։"],
["Պետք է տպի 70-ից բարձր միավորներ ունեցողներին։","students = {\"Ani\": 85, \"Aram\": 60}\nfor s in students.value:\n    if s >= 70:\n        print(s)","values()-ը մեթոդ է, ու պետք է անունը տպել՝ for name in students: if students[name] >= 70: print(name)։"],
["Պետք է հաշվի տառերի քանակը։","def count_letters(s):\n    d = {}\n    for ch in s:\n        d[ch] += 1\n    return d","Առաջին անգամ key չկա → KeyError։ d[ch] = d.get(ch, 0) + 1։"],
["Պետք է վերադարձնի ռեկուրսիվ թվանշանների գումարը։","def sum_digits(n):\n    return n % 10 + sum_digits(n // 10)","base case չկա → անվերջ ռեկուրսիա։ if n < 10: return n։"],
["Պետք է անսխալ բաժանի, իսկ 0-ի դեպքում տպի «Սխալ»։","try:\n    x = int(input())\n    print(10 / x)\nexcept ValueError:\n    print(\"Սխալ\")","ZeroDivisionError-ը բռնված չէ → except ZeroDivisionError ավելացնել։"],
["Պետք է տպի զույգ թվերի ցուցակը։","nums = [1, 2, 3, 4]\nevens = filter(lambda x: x % 2 == 1, nums)\nprint(evens)","Պայմանը պետք է == 0 լինի, և list() փաթաթել՝ print(list(evens))։"]
].map(([q,code,ans])=>({t:"debug",p:5,q:"Գտեք սխալները, գրեք ուղղված տարբերակը և կարճ բացատրեք։\n"+q,code,ans}));
const DEBUG_FIX=[
"def is_prime(n):\n    if n < 2:\n        return False\n    for i in range(2, n):\n        if n % i == 0:\n            return False\n    return True",
"nums = [2, 4, 5, 6, 8]\nresult = []\nfor x in nums:\n    if x % 2 != 0:\n        result.append(x)\nprint(result)",
"def encode(word):\n    result = \"\"\n    for ch in word:\n        result += morse[ch] + \" \"\n    return result.strip()",
"i = 1\nwhile i <= 5:\n    print(i)\n    i += 1",
"def even_sum(nums):\n    total = 0\n    for x in nums:\n        if x % 2 == 0:\n            total += x\n    return total",
"def factorial(n):\n    if n == 0:\n        return 1\n    return n * factorial(n - 1)",
"def positive_sum(numbers):\n    total = 0\n    for num in numbers:\n        if num > 0:\n            total += num\n    return total",
"n = 5\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)",
"nums = [-5, -2, -9]\nbiggest = nums[0]\nfor x in nums:\n    if x > biggest:\n        biggest = x\nprint(biggest)",
"nums = [5, 3, 8]\nsorted_nums = sorted(nums)\nprint(sorted_nums[0])",
"students = {\"Ani\": 85, \"Aram\": 60}\nfor name in students:\n    if students[name] >= 70:\n        print(name)",
"def count_letters(s):\n    d = {}\n    for ch in s:\n        d[ch] = d.get(ch, 0) + 1\n    return d",
"def sum_digits(n):\n    if n < 10:\n        return n\n    return n % 10 + sum_digits(n // 10)",
"try:\n    x = int(input())\n    print(10 / x)\nexcept ValueError:\n    print(\"Սխալ\")\nexcept ZeroDivisionError:\n    print(\"Սխալ\")",
"nums = [1, 2, 3, 4]\nevens = filter(lambda x: x % 2 == 0, nums)\nprint(list(evens))"
];
DEBUG.forEach((d,i)=>{d.fix=DEBUG_FIX[i]});

/* Same seeded generator as the old page (ACP.rng / ACP.pickN are identical copies). */
const rng = ACP.rng, pickN = ACP.pickN;
function variant(k){
  const r=rng(k+7);
  const d=pickN(DEBUG,3,r).map((q,i)=>({...q,p:i===2?6:5}));
  return [...pickN(MC,4,r),...pickN(OPEN,8,r),...pickN(CODE,5,r),...d];
}

ACP.registerBank('python', { variant: variant, MC: MC, OPEN: OPEN, CODE: CODE, DEBUG: DEBUG });
})();
