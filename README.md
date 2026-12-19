# ACT Practise

Practice papers for the ACT College final exams (group CS-10C, December 2026).

**Live site: https://act-exam-practise.vercel.app**
Plain HTML, CSS and JavaScript: no build step, no server code, no tracking. Progress is saved in the browser (`localStorage`, keys start with `acp-`).

| Subject | What you get |
|---|---|
| Python | 40 variants × 20 questions, 90 minutes. The same variants as the old `pyexam.html`, which still works. Program and Debug questions have a **Run** button (real Python 3.13 in the browser). Lessons: theory and a quiz for 8 topics, made of the final's own questions. **New paper without repeats** (`#/python/fresh`): same structure, built from the questions the student has seen least (`acp-python-seen`); topic quizzes pick the same way. Variants 1–40 are unchanged, so they share questions. 87 **extra questions** (`data/python-extra.js`, written in the teacher's style, not from the teacher's set, marked "Extra question" in the feedback) are used only by the new paper, topic quizzes and flashcards; every output, program and fix is run with Python 3 by `tests/python-extra.sh`. |
| Operating Systems | 40 variants × 10 questions (multiple choice, short answer, a problem, a task in a simulated terminal), 90 minutes, Armenian or English. |
| Armenian (Հայոց լեզու) | Spelling from the textbook exercises: 14 topics, each with a rule card and a quiz, plus a mixed test (10–40 questions, optional timer). |
| Mathematics | Mock final, 20 questions × 100 points, 90 or 75 minutes, Armenian or English. Part I stereometry (10 true/false × 2, 2 multiple choice × 5, one section problem × 20 split into build / figure / length / area or perimeter), Part II algebra (4 multiple choice × 5, 3 open exercises × 10). 40 fixed variants plus any seed (`#/math/1234`). A theory page and a 12-question practice for each lesson, a step-by-step "how to solve a section problem" page, a mistakes list and a score chart. |
| Physics | Mock final in the structure of the teacher's sample: 10 questions (1 multiple choice, 2 missing words, 2 definitions, 5 problem-book problems), Armenian or English. Theory and a quiz for §1–§21 and Newton's laws, a formula sheet, a mistakes list. |
| Intro to CS (C) | Mock final in the structure of the teacher's template: 10 questions (4 number systems, 2 "what does this code print", 4 functions to write), Armenian or English. Variant 1 is the template itself. Theory and a quiz for 11 topics, a step-by-step number converter, memory pictures for the pointer questions, a mistakes list and a score chart. |
| English, Web | Shown as "opens later". |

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
js/crun.js          the C runner (xcc in WebAssembly, @basthon/xcc-wasm 0.2.0, MIT, from jsDelivr on first Run)
js/engine.js        the exam page: question types, scoring, timer, results
js/subjects.js      the list of subjects shown on the home page
js/app.js           the pages and the router
sw.js               offline copy (service worker); manifest.webmanifest + icons/ for "install as an app"
data/python-lessons.js  Python topics, theory and ids for the Python bank (data/python.js stays verbatim)
data/web.js             Web App Development (HTML + CSS): questions, lessons, papers
data/python.js      Python variants (the same as in pyexam.html)
data/python-extra.js  87 extra Python questions in the same style (never in variants 1-40)
js/config.js        Supabase URL + public key for accounts (empty = no accounts)
js/cloud.js         accounts: sign-in, syncing, teacher/admin queries (loaded only when configured)
supabase/schema.sql database tables and access rules for accounts
docs/ACCOUNTS-SETUP.md  how to turn accounts on
data/os.js          OS question bank
data/armenian.js    Armenian exercises, rule cards and quiz builder
js/mathkit.js       Math answer checker, exact forms, 3D section geometry, SVG figures, KaTeX loader
data/math-geo.js    stereometry: true/false, multiple choice, section problems built from coordinates
data/math-alg.js    algebra: multiple choice and open exercises, each with its own check
data/math.js        Math lessons, theory guide, paper builder (exact final structure, total 100)
data/physics.js     Physics topics, theory, problem-book items, paper builder
data/c.js           Intro to CS (C): number systems, code output, functions to write, theory, paper builder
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

## Mathematics

- **Formulas** are LaTeX between `$...$` and are drawn by KaTeX 0.16, loaded from cdn.jsdelivr.net the first time a Math page opens.
- **Open answers** are checked by value, so equivalent forms count: `2√5`, `sqrt(20)` and `4.47` are all accepted (to 0.01). Sets, coordinate lists, intervals with unions (`(-∞, -4] ∪ (3, +∞)`) and factored polynomials are compared as such.
- The reader also takes the way answers are written by hand: a decimal comma (`12,5`), labels and units (`S = 12,5 սմ²`, `|AB| = 6`, `M(2; 0; -1)`), `x = 1 կամ x = 2`, `{1; 2}`, `x = ±2`, `∅`, and inequalities instead of intervals (`-4 ≤ x < 3`, `x ≤ -4 կամ x > 3`). Wrong values are still wrong.
- Under every answer box there are buttons for √ π ∞ ∪ ≤ ≥ ² ± ∅. Enter moves to the next box; in practice mode it checks the question. A wrong final answer can still earn marks: the student compares with the steps and sets a self-grade from 0 to 10.
- **Section problem** (question 13): (a) the construction is self-graded 0–5 against the model steps, (b) the figure is picked from a list, (c) and (d) are numbers checked automatically. The split 5 + 5 + 5 + 5 is the `SPLIT` constant in `data/math-geo.js`.
- Every section is computed from the solid's coordinates (plane through three points, cut with every edge), so the figure, its name and its lengths come from the same numbers.
- The questions are written in the style of the course, not copied from any teacher's paper.
- **Paper topics** follow the teacher's structure sheet: questions 14–17 come only from powers and roots, logarithms, 2D vectors and the circle equation (`PAPER_MC_T` in `data/math.js`); questions 18–20 from inequalities (rational, quadratic, modulus), cubic factoring, simplifying, exponential and logarithmic equations, circle / tangent / vectors. The other items (Vieta, Bézout, domain, 3D coordinates…) stay in the lessons for practice.

## Physics

`data/physics.js`: textbook «Ֆիզիկա 10», chapters I–V (§1–§21), plus Newton's laws (topics `n1`–`n3`; their
textbook § numbers are not known yet, so they are shown without one). The paper follows the teacher's sample
(`SECTIONS`): Part 1 one multiple-choice question, Part 2 two sentences with a missing word, Part 3 two
definitions or laws (self-graded against the model answer), Part 4 five problems from the problem book, labelled
"Խնդիր N — Խնդրագրքից", in the book's order, at least one on Newton's laws. Points per question (10) were not on the sample: our estimate.
The time, 90 minutes, is from the user (every exam is 90 minutes, Armenian 60). The teacher's sample questions are in the bank word for word.
Numbers are generated from parameters, and every item has a `verify()` that recomputes the answer another way.
g = 10 m/s². A numeric answer is accepted within ±1%, with or without the unit, with a dot or a comma; a missing
word is accepted with or without the article (-ը/-ն), and "count mine" covers other spellings. Graphs (`x(t)`,
`v(t)`) are drawn from the same numbers as the answer.
Pages: overview, a paper (`#/physics/7`), theory and a quiz per topic (`#/physics/t/12`, `#/physics/t/n2`), the
formula sheet (`#/physics/formulas`, printable) and "My mistakes". The section quizzes also use the numeric
problems, true/false and the problems in parts, which are not on the paper.

## Intro to CS (C)

`data/c.js` follows the teacher's "Computer Science Final Exam" template (`SECTIONS`): Part A four number-system
questions (largest signed byte, decimal → 8-bit binary, a negative number in two's complement, hex → binary),
Part B two "what will be the output" snippets, Part C four functions to write (a loop over numbers, an array, a
string changed in place, a new string with `malloc`). Variant 1 (`#/c/1`) is the template word for word; other
variants pick, for each slot, a question of the same kind. The points are given by the teacher
(18 Dec): number systems 5, code output 8, problems 10, 12, 12 and 15 — 85 in all, scaled to 100 on the site (`RAW`
in `data/c.js`; each question shows both). The time is 90 minutes (from the user).
- Part A answers are computed from the number; binary answers must have 8 bits (16 for two-byte questions),
  spaces and `0b` are fine, a missing leading zero gets a hint. The 64-bit assumption: int 4, pointer 8 bytes.
- Part B outputs come from a small JavaScript model of each snippet; whitespace differences are ignored. Pointer
  questions show a memory picture (boxes per line, made-up addresses) after the answer.
- Part C is self-graded against the model solution, with a table of test calls and expected outputs. Its
  questions have **Run** and **Run the tests** buttons: real C (the xcc compiler in WebAssembly, `js/crun.js`,
  loaded from jsDelivr on first use, about 0.5 MB). Each test is a fresh program: the standard headers, the
  student's code, then the test call; a compile error shows the line; a run stops after 10 seconds.
  WebAssembly is 32-bit (a pointer is 4 bytes), so Part B has no Run button: its answers assume a 64-bit
  computer. All 27 model solutions pass their 102 tests in this compiler, and 77 of the 80 Part B outputs match
  it; the other 3 are the `sizeof` of a pointer questions, where 64-bit gives the exam's answer.
Pages: overview, a paper (`#/c/7`), theory and a quiz per topic (`#/c/t/neg`), the number converter
(`#/c/convert`) and "My mistakes".

## Web App Development (HTML + CSS)

`data/web.js`. The topics are the teacher's "Exam prep" list (tags, page structure, forms, tables, selectors, box
model, position, transition/transform, animation, units and fonts) and its spinner + table homework. The teacher
did not give the test's format, so the paper's structure is **our estimate** (REVIEW.md): Part A 6 HTML multiple choice × 4,
Part B 6 CSS multiple choice × 4, Part C 6 "write the tag or property" × 3, Part D 2 "read the code" × 7, Part E
1 "write HTML/CSS" × 20 (self-marked against the model, with a live preview in a sandboxed frame), 90 minutes
(the time is from the user).
Each topic has a lesson and a quiz; `#/web/play` is a live HTML/CSS editor that can start from a lesson's example.
Where the notes had a slip (`@keyframe`, `san-serif`, "z-index 0 default") the lessons teach the correct form.

## Study tools

- **Exam calendar** (home page): choose your group; each class shows its exam date and the days left. The next
  exam is shown in big numbers with a **study plan** for each day until it: the subject's topics, weakest first
  (then the ones not tried yet), a full paper every third day, and a full rehearsal on the last day. The plan is
  made again every day from the latest results; ticked days are kept in `acp-plan`. Dates are in `ACP.GROUPS` (`js/subjects.js`); only dates we were given are
  there (CS-10C: Physics 25 Dec, C 28 Dec), the rest say "date not known yet".
- **Weak topics** (home page and each subject page): topics under 80%, summed from the per-topic points every
  result stores (`tp` in an attempt; `ACP.topicStats`). Deleting a result removes its points too.
- **All mistakes** (`#/mistakes`): wrongly answered questions of every subject, by topic, with "retry". A question
  leaves the list when answered right. Lists: `acp-<subject>-wrong`.
- **Flashcards** (`#/cards`): cards made from questions with one short answer (C number systems and outputs,
  Physics true/false, missing words and definitions, Math true/false, OS, Armenian spelling, Python outputs and
  theory). Spaced repetition: boxes 0–4, reviews after 1, 3, 7, 16 days; a missed card goes back to box 0.
- **Python lessons** (`data/python-lessons.js`): gives each question of `data/python.js` an id and a topic by its
  position (the Python bank itself is untouched); theory in Armenian and English for 8 topics.
- **Backup** (Settings): export a file, import it on another device; importing merges the results.
- **Progress** (each subject page): the mock papers' scores over time (Armenian: every test), last, best, the
  average of the last 5 and the change since the first; hover or Tab to a point for its date and paper; also as a table.
- **Focus mode**: in exam mode a paper hides the site's header and footer, and leaving it (Back, a link, closing
  the tab) asks first, because the timer keeps running. The button in the paper's bar turns it on or off.
- **Keyboard shortcuts**: press `?` anywhere (or the link in the footer / Settings). New: `N` / `P` move to the
  next / previous question.
- **Text size** (Settings): normal, large, larger.
- **Daily goal and streak** (home page; goal in Settings: off, 10, 20 or 40 questions, default 20): a checked
  practice question, an answered question of a submitted paper and a rated flashcard count 1 (`acp-daily`, per
  Yerevan day, 120 days kept). The streak counts days in a row with the goal met; today does not break it until it is over.
- **Install as an app / offline**: `manifest.webmanifest`, `sw.js` (network first for the site's files, cached copy
  when offline; fonts and KaTeX cached). Python and C Run need the internet.

## Results

Results stay in the browser (`localStorage`, keys `acp-…`). On the home page each recent result has a × button:
it deletes that result from this device (its best score is recalculated, and a finished paper starts fresh).
Topic quizzes keep their best score under `t-<topic>`, papers under the variant number.

## Accounts (optional)

Off until `js/config.js` has a Supabase URL and key: see [docs/ACCOUNTS-SETUP.md](docs/ACCOUNTS-SETUP.md).
When on, a **Sign in** button appears in the header (`#/account`). The site still works fully without an account.

- **Sign in** with Google or email + password; password reset by email.
- **Sync:** after sign-in the device's progress is merged with the account's copy (the same data as the backup file,
  without unfinished papers) and pushed back a few seconds after each change. Every submitted paper or quiz is also stored
  as a row for the teacher. A result the student deletes disappears from their devices, but the teacher and admin still
  see it, marked "deleted by the student".
- **Teacher panel** (`#/teacher`): the students of the teacher's groups, last activity, results, average,
  this week's practice and weakest topic. Click a student for each subject, weak topics, practice by day and every result.
- **Admin panel** (`#/admin`): every account. The admin sets the role (student / teacher / admin), a student's group,
  and a teacher's groups.
- **Who sees what** is enforced by the database's row level security (`supabase/schema.sql`), not by the page.
- Signing out asks whether to also remove the account's progress from the device (for shared computers).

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
sh tests/math.sh                                                              # 200 Math papers have the exact structure and total 100; every answer is recomputed; KaTeX parses every formula
sh tests/physics.sh                                                           # 200 Physics papers in the teacher's structure; every answer recomputed a second way; ±1% checker; problem-book answers; the sample's wording; KaTeX
sh tests/run.sh tests/python-lessons.js js/engine.js data/python.js data/python-extra.js data/python-lessons.js js/subjects.js   # every Python question has a topic; 40 papers tagged, unchanged, no extra question in them
sh tests/python-extra.sh                                                      # extra Python questions run with real Python 3
sh tests/web.sh                                                               # Web: every question checked, 60 papers × 21 questions × 100 points, short-answer judging
sh tests/c.sh                                                                 # 200 C papers in the template's structure; variant 1 = the template; Part A recomputed by hand-style steps; output checker; tests for every function; KaTeX
```

`tests/math.sh`, `tests/physics.sh` and `tests/c.sh` download KaTeX once into `tests/vendor/` (not committed).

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
- [ ] Math: formulas render; question 13 shows the solid with hidden edges dashed and the section hatched in red; a typed answer like `2√5` is accepted; the self-grade slider changes the score; the section walkthrough reveals one step at a time.
- [ ] Phone (about 360 px wide): nothing cut off, buttons easy to tap.
- [ ] Reload in the middle of a test: answers are still there.
