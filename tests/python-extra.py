"""Runs every extra Python question (data/python-extra.js) with real Python 3:
   MC: the code's output (or the error name) must be the right option and no other option;
   programs: the model answer gives the example's output; debug: the fix works and the buggy code does not.
   Run: sh tests/python-extra.sh"""
import contextlib, io, json, os, sys, tempfile, builtins

data = json.load(open(sys.argv[1]))
errors = []

def run(code, inputs=(), pre=''):
    out = io.StringIO(); feed = iter(inputs)
    old_input = builtins.input
    builtins.input = lambda *a: next(feed)
    g = {}
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(pre + code, '<q>', 'exec'), g)
        err = None
    except BaseException as e:  # noqa
        err = type(e).__name__
    finally:
        builtins.input = old_input
    return out.getvalue(), err, g

# --- multiple choice: what does it print
for i, q in enumerate(data['mc']):
    if not q.get('code'):
        continue
    sys.setrecursionlimit(200)
    printed, err, _ = run(q['code'])
    sys.setrecursionlimit(1000)
    got = err if err else ' '.join(printed.split())
    norm = [' '.join(o.split()) for o in q['o']]
    if got not in norm:
        errors.append(f'mc {i}: prints {got!r}, options {norm}')
    elif norm.index(got) != q['a']:
        errors.append(f'mc {i}: prints {got!r} = option {norm.index(got)}, key says {q["a"]}')
    if len(set(norm)) != 4:
        errors.append(f'mc {i}: repeated option')
for i, q in enumerate(data['mc']):
    if len(q['o']) != 4 or not (0 <= q['a'] < 4):
        errors.append(f'mc {i}: bad options')

# --- programs: (pre-code, inputs, check on (printed, globals))
tmp = tempfile.mkdtemp(); os.chdir(tmp)
open('names.txt', 'w').write('Ani\nAram\nMariam\nArsen\n')
C = [
    ('', ['3'], lambda p, g: p.split('\n')[:3] == ['1 2 3 ', '2 4 6 ', '3 6 9 ']),
    ('', ['12345'], lambda p, g: p.strip() == '5'),
    ('', ['7'], lambda p, g: p.split() == ['0', '1', '1', '2', '3', '5', '8']),
    ('', [], lambda p, g: g['is_palindrome']('level') is True and g['is_palindrome']('hello') is False),
    ('', ['I love Python programming'], lambda p, g: p.strip() == 'programming'),
    ('', [], lambda p, g: g['capitalize_words']('hello world') == 'Hello World'),
    ('', [], lambda p, g: g['second_max']([4, 9, 2, 9, 7]) == 7),
    ('nums = [1, 2, 3, 4]\n', [], lambda p, g: p.strip() == '[4, 3, 2, 1]'),
    ('', [], lambda p, g: g['merge_sorted']([1, 4, 7], [2, 3, 8]) == [1, 2, 3, 4, 7, 8] and g['merge_sorted']([], [1]) == [1]),
    ('words = ["apple", "avocado", "banana"]\n', [], lambda p, g: p.strip() == "{'a': ['apple', 'avocado'], 'b': ['banana']}"),
    ('names = ["Ani", "Aram"]\nages = [19, 20]\n', [], lambda p, g: p.strip() == "{'Ani': 19, 'Aram': 20}"),
    ('', [], lambda p, g: g['calc'](6, 3, '/') == 2.0 and g['calc'](1, 0, '/') == 'Սխալ' and g['calc'](2, 3, '*') == 6 and g['calc'](2, 3, '-') == -1),
    ('', [], lambda p, g: p.strip() == '[32.0, 212.0, 98.6]'),
    ('', [], lambda p, g: g['power'](2, 5) == 32 and g['power'](7, 0) == 1),
    ('', [], lambda p, g: callable(g['count_down'])),
    ('', ['6', '3'], lambda p, g: p.strip() == '2.0'),
    ('', [], lambda p, g: p.split() == ['Ani', 'Aram', 'Arsen', '4']),
]
if len(C) != len(data['code']):
    errors.append(f'code: {len(data["code"])} programs, {len(C)} checks')
for i, (q, (pre, inp, ok)) in enumerate(zip(data['code'], C)):
    printed, err, g = run(q['ans'], inp, pre)
    try:
        good = not err and ok(printed, g)
    except Exception as e:
        good = False; err = type(e).__name__
    if not good:
        errors.append(f'code {i}: model answer fails ({err}) printed {printed[:80]!r}')
# extra checks with other inputs
p, e, _ = run(data['code'][1]['ans'], ['0']);   p2, e2, _ = run(data['code'][1]['ans'], ['-907'])
if p.strip() != '1' or p2.strip() != '3': errors.append('code 1: digits of 0 / -907 wrong')
p, e, _ = run(data['code'][15]['ans'], ['a', '1']); p2, e2, _ = run(data['code'][15]['ans'], ['5', '0'])
if p.strip() != 'Թիվ չէ' or p2.strip() != '0-ի բաժանել չի կարելի': errors.append('code 15: error branches wrong')
buf = io.StringIO()
with contextlib.redirect_stdout(buf): run(data['code'][14]['ans'])[2]['count_down'](3)
if buf.getvalue().split() != ['3', '2', '1', 'Start']: errors.append('code 14: count_down output ' + repr(buf.getvalue()))

# --- debug: (pre, inputs, check) applied to the fix; the buggy code must fail the same check
D = [
    ('', [], lambda p, g: p.strip() == '55'),
    ('', [], lambda p, g: g['count_upper']('HeLLo') == 3),
    ('', [], lambda p, g: g['average']([2, 4, 6]) == 4 and g['average']([]) == 0),
    ('', [], lambda p, g: p.split('\n')[:3] == ['0 Ani', '1 Aram', '2 Mariam']),
    ('', [], lambda p, g: p.strip() == 'Ani'),
    ('', [], lambda p, g: p.strip() == '{1, 2, 3, 4}'),
    ('', [], lambda p, g: p.strip() == 'Barev, Ani'),
    ('', [], lambda p, g: p.strip() == '[1, 4, 9]'),
    ('', [], lambda p, g: [g['fib'](k) for k in range(8)] == [0, 1, 1, 2, 3, 5, 8, 13]),
    ('', [], lambda p, g: g['list_sum']([1, 2, 3]) == 6),
    ('', [], lambda p, g: open('log.txt').read().endswith('Hello\n')),
    ('', ['20'], lambda p, g: p.strip() == 'Մեծահասակ'),
    ('', ['7'], lambda p, g: p.strip() == 'Կենտ'),
]
if len(D) != len(data['debug']):
    errors.append(f'debug: {len(data["debug"])} items, {len(D)} checks')
for i, (q, (pre, inp, ok)) in enumerate(zip(data['debug'], D)):
    for which in ('fix', 'code'):
        open('log.txt', 'w').write('old\n')
        sys.setrecursionlimit(300)
        printed, err, g = run(q[which], inp, pre)
        try:
            good = not err and bool(ok(printed, g))
        except BaseException as e:
            good = False
        sys.setrecursionlimit(1000)
        if which == 'fix' and not good:
            errors.append(f'debug {i}: the fix does not work ({err}) {printed[:60]!r}')
        if which == 'code' and good:
            errors.append(f'debug {i}: the buggy code already works')

for k in ('mc', 'open', 'code', 'debug'):
    for i, q in enumerate(data[k]):
        if q.get('topic') not in ('ops', 'loops', 'str', 'list', 'dict', 'func', 'rec', 'err'):
            errors.append(f'{k} {i}: topic {q.get("topic")}')
if errors:
    print('FAIL (%d)' % len(errors)); print('\n'.join(errors)); sys.exit(1)
print('OK: extra Python questions, MC %d (outputs run), theory %d, programs %d (run), debug %d (fix runs, bug fails)'
      % (len(data['mc']), len(data['open']), len(data['code']), len(data['debug'])))
