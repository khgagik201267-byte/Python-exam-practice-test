# ACT Practise

Practice papers for the ACT College final exams (group CS-10C, December 2026).

**Live site: https://act-exam-practise.vercel.app**
Plain HTML, CSS and JavaScript: no build step, no server code, no tracking. Progress is saved in the browser (`localStorage`, keys start with `acp-`).

| Subject | What you get |
|---|---|
| Python | 40 variants × 20 questions, 90 minutes. The same variants as the old `pyexam.html`, which still works. Program and Debug questions have a **Run** button (real Python 3.13 in the browser). |
| Operating Systems | 40 variants × 10 questions (multiple choice, short answer, a problem, a task in a simulated terminal), 90 minutes, Armenian or English. |
| Armenian (Հայոց լեզու) | Spelling from the textbook exercises: 14 topics, each with a rule card and a quiz, plus a mixed test (10–40 questions, optional timer). |
| C, Math, English, Physics, Web | Shown as "opens later". |

## Run it locally

- **Double-click `index.html`.** Everything works from the file, including saving progress.
- Or serve the folder: `python3 -m http.server 8000`, then open <http://localhost:8000>.

The site is deployed on Vercel straight from this repository; there is nothing to build.

## Files

```
index.html          the site (hash routes: #/, #/python, #/os/3, #/armenian, #/armenian/t/gh, ...)
pyexam.html         the original Python page, kept unchanged
css/style.css       all styles (light and dark)
js/core.js          storage, settings, seeded random numbers, helpers
js/i18n.js          every interface text in Armenian and English
js/terminal.js      the simulated Linux terminal for the OS tasks
js/pyrun.js         the Python runner (Pyodide, loaded from the jsDelivr CDN on first Run)
js/engine.js        the exam page: question types, scoring, timer, results
js/subjects.js      the list of subjects shown on the home page
js/app.js           the pages and the router
data/python.js      Python variants (the same as in pyexam.html)
data/os.js          OS question bank
data/armenian.js    Armenian exercises, rule cards and quiz builder
tests/              checks you can run on a Mac (below)
REVIEW.md           Armenian items to check against the textbook
```

## Python runner

Every Python Program and Debug question has a Run panel, in practice and exam mode alike, because the real exam has a compiler.

- It runs real CPython 3.13 (Pyodide 0.29.5) in a background worker. The first Run downloads about 10 MB from cdn.jsdelivr.net, so it needs internet once; after that the browser caches it.
- `input()` reads from the **Input** box, one value per line. Errors print the same traceback as real Python.
- A program is stopped after 10 seconds, or as soon as it prints more than 100,000 characters (an endless loop).
- Editor keys: Enter keeps the indent (+4 after `:`), Tab / Shift+Tab indent and unindent, Backspace removes 4 spaces, Ctrl+Enter runs.
- The answer is still marked by the student (full / half / zero) after comparing with the model solution, which can be run too.

## Add a question

### Operating Systems (`data/os.js`)

Copy an existing line in the right list and give it a new unique id. Texts are `T('Armenian', 'English')`.

- **Multiple choice** (`MC`, helper `m`): the **right answer is always written first**; the order is shuffled on each variant.
  ```js
  m('k9', 'kernel', T('Հարց', 'Question'), [T('Ճիշտ', 'Right'), T('Սխալ 1', 'Wrong 1'), T('Սխալ 2', 'Wrong 2'), T('Սխալ 3', 'Wrong 3')], T('Բացատրություն', 'Why'));
  ```
- **Short answer** (`SHORT`, helper `s`): the fourth argument lists every accepted answer.
  ```js
  s('sa9', 'perm', T('Գրեք 755-ը տառերով։', 'Write 755 in letters.'), ['rwxr-xr-x', '-rwxr-xr-x'], T('7 = rwx, 5 = r-x։', '7 = rwx, 5 = r-x.'), { mono: true });
  ```
- Problems (`PROB`) and terminal tasks (`TERM`) follow the entries already there. A terminal task has `steps`, a `setup`, the `checks` that grade it and a `solution`; the OS test runs every solution to prove the task can be finished.

### Armenian (`data/armenian.js`)

Each exercise is one entry in `EX`. Write every word with its answer in square brackets:

| Write | Means |
|---|---|
| `աս[ֆ]ալտ` | the gap takes ֆ |
| `կե[ր]կե[ր]ուն` | two gaps in one word |
| `[-]` | no letter goes in the gap |
| `հարճ?` | answer not confirmed: shows "⚠ unverified", still scores |
| `ա[խ]տ (հիվանդություն){Ախտ = հիվանդություն։}` | `{...}` is the explanation shown after answering |

Words are separated by ` | `; words inside a row by `, `. Example of a "pick the letter" exercise:

```js
{ id: 'A-30', book: 'A', ex: 30, page: '38–39', photo: [4, 5], topic: 'gh', kind: 'letter', opts: 'ղ խ',
  instr: 'Արտագրե՛ք՝ կետերի փոխարեն ըստ անհրաժեշտության գրելով ղ կամ խ։',
  words: `տա[խ]տակ | տա[ղ]տուկ? | բա[խ]տ | ...` },
```

Other kinds: `rows` (pick every row where all words take `target`), `count` (how many words in a row take `target`),
`fill` (a text with drop-downs) and `tf` (right or wrong). Copy an existing entry of the same kind.
Rows that could not be read go in `left: [2, 5]`, so they are listed and not invented.

After any change, run the tests.

## Tests

On a Mac, from the project folder (they use the JavaScript engine built into macOS):

```sh
sh tests/python-identity.sh                                                   # 40 Python variants identical to pyexam.html
sh tests/run.sh tests/os-bank.js js/engine.js data/os.js                      # 40 OS variants add up to 100, every terminal task solvable
sh tests/run.sh tests/armenian-bank.js js/engine.js data/armenian.js          # every Armenian quiz adds up to 100; right = full marks, wrong = 0
```

Each prints `OK: ...` or the first problem it found.

## Manual checklist before the exam

- [ ] Home: first visit asks you to pick subjects; the sliding switches turn subjects on and off; "Change subjects" works later.
- [ ] Language button switches the whole site, also in the middle of an exam, without losing answers.
- [ ] Light, dark and system theme all readable.
- [ ] Python: a variant opens, the timer runs, Submit shows the score; `/pyexam.html` still opens the old page.
- [ ] Python Run: output appears; `input()` reads the Input box; an error shows a traceback; `while True: pass` stops after 10 s and the next Run still works; works from a double-clicked `index.html` too.
- [ ] OS: the terminal task accepts commands (`mkdir`, `chmod`, `ls -l` ...), Reset works, the score is out of 100.
- [ ] Armenian, each question type: pick the letter, pick the rows (all-or-nothing, with per-row feedback), how many words, fill the text, right or wrong.
- [ ] Armenian answers accept «և» and «եւ» the same way, and ignore upper/lower case.
- [ ] Practice mode checks a letter at once; exam mode shows results only after Submit.
- [ ] Results list each mistake with the correct word and a link to the rule; "Retry mistakes only" opens a paper of just those.
- [ ] Mixed test with the timer on submits by itself when time runs out; with the timer off there is no clock.
- [ ] "⚠ unverified" badge appears on the items listed in REVIEW.md.
- [ ] Phone (about 360 px wide): nothing cut off, buttons easy to tap.
- [ ] Reload in the middle of a test: answers are still there.
