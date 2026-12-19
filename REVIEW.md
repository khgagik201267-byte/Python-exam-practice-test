# Armenian module: what to check against the textbook

All Armenian questions were transcribed from the 20 textbook photos (kept locally in `armenian-source/`, not in git).
Nothing was guessed silently. This file lists everything that still needs a human look, in three parts:

1. Words and rows that were **left out** because the photo was unreadable (`[?]`).
2. Answers marked **check**: worked out from the book's rule, not confirmed by the book. They show a "⚠ unverified" badge on the site and are still scored normally.
3. Places where **your handwriting in the book** disagrees with the answer key.

To fix an item, edit `data/armenian.js` (see README.md, "Add an Armenian question") and run the Armenian test.

---

## 1. Left out: unreadable or not in the photos (`[?]`)

| Photo | Where | What is missing |
|---|---|---|
| 01 | Book A, Հ rule | Page number not visible. |
| 02 | Book A, test section ex. 18 | Instruction and rows 1–2 not in the photo. |
| 03 | Book A, ex. 32–33 | Page number not visible. Ex. 32 `փ....փ....ալ` left out: could be փրփրալ or փռփռալ. Ex. 33: only the first stanza of the poem is visible. |
| 04–05 | Book A, ex. 30–31 | Ex. 30: `կթ....ա`, `կ....տար` unclear. Ex. 31: rows 2 (`բա....տակ` unclear), 5 and 12 left out. |
| 07 | Book A, ex. 27–29 | Ex. 27: instruction and rows 1–5 not in the photo. `քաղ....ու` unclear. Ex. 28: `այծենակա....`, `գո....ի` unclear. Ex. 29: rows 2, 10, 11, 14 left out (`քար....իկ`, `թր....ոց`). |
| 08 | Book A, ex. 25 | `ան....ուդար....`: cannot tell ղ from դ in the photo. |
| 09 | Book A, ex. 23–24 | Ex. 23: first word `[?]ղ....ել` cut off. Ex. 24: rows 2 (`օ....ոց`) and 6 (`անգայ....`) left out. Middle of the Դ–Տ–Թ rule is hidden. |
| 10 | Book A, test section ex. 9–13 | Ex. 9: instruction not visible. Ex. 10 row 3, ex. 11 row 4, ex. 13 rows 2–5 (under a finger) left out. |
| 11 | Book A, ex. 21–22 | `ծի....`, `քաշկռտու....` unclear. Ex. 22: rows 5 and 7 left out. |
| 12 | Book A, ex. 19 | Instruction not visible. `թար....` left out. |
| 13 | Book A, Բ–Պ–Փ rule | The first line was partly hidden; the missing words are in [square brackets] on the site. |
| 14 | Book A, ex. 13–14 | Page number not visible. `Երմոն....`, `իր....` unclear. |
| 15 | Book B, ex. 8 | `աշտ....` unclear. |
| 16 | Book B, ex. 10 | Instruction not visible. `մթ....նկա` unclear. The page number reads "43", which conflicts with p. 24 on the other photos. |
| 17 | Book B, web copy | Rows 9 (`....վէ`) and 11 (`աշխ....ր`) unclear. |
| 18–19 | Book B, ex. 5 | Rows 3 (`ան....`), 4 (`ա....րոդպրոց`, `աշտ....`), 11 (`հ....կ ջ....կ հ....ն ա....կ`), 15 (`հով....կ`) left out. |

**Rule boxes not in any photo:** rest of Գ–Կ–Ք, middle of Ձ–Ծ–Ց, middle of Դ–Տ–Թ, and the rules for Օ/Ո, Է/Ե, Ը, Յո/Յա and Վ/Ֆ.
For the last five topics the site shows a short reminder (marked "not from the book") plus the word list from the exercises.

**Book titles:** not visible in the photos. The site calls them "Book A" and "Book B".

---

## 2. Answers marked "check" (34)

The book prints no answer key, and none of these words appear in a rule box's word list. Each letter was chosen by
standard Armenian spelling and is very likely right, but it has not been confirmed against the book's key or the
teacher. A "rows" or "count" question is "check" because one of its rows depends on a "check" word.

| Item id | Type | Word / question | Where |
|---|---|---|---|
| A-35-11 | letter | հեղհեղուկ | A · ex. 35 · photo 01 |
| A-32-14 | letter | կրճտացնել | A · ex. 32 · photo 03 |
| A-30-02 | letter | տաղտուկ | A · p. 38–39 · ex. 30 · photos 04, 05 |
| A-28-31 | letter | հարճ | A · p. 37 · ex. 28 · photo 07 |
| A-28-38 | letter | պճնանք | A · p. 37 · ex. 28 · photo 07 |
| A-28-39 | letter | պչրանք | A · p. 37 · ex. 28 · photo 07 |
| A-25-14 | letter | խցկել | A · p. 36 · ex. 25 · photo 08 |
| A-25-39 | letter | պախուրց | A · p. 36 · ex. 25 · photo 08 |
| A-21-42 | letter | փղձուկ | A · p. 34 · ex. 21 · photo 11 |
| A-18-08 | letter | արփի | A · p. 32 · ex. 18 · photo 13 |
| A-18-21 | letter | թպրտալ | A · p. 32 · ex. 18 · photo 13 |
| A-18-30 | letter | ոսկեծոփ | A · p. 32 · ex. 18 · photo 13 |
| A-19-26 | letter | խափշիկ | A · p. 33 · ex. 19 · photo 12 |
| A-13-20 | letter | մարմարիոն | A · ex. 13 · photo 14 |
| A-14-09 | letter | Արաքսյա | A · ex. 14 · photo 14 |
| B-9-12 | letter | հյուղե | B · ex. 9 · photo 15 |
| B-9-33 | letter | փողփողէջ | B · ex. 9 · photo 15 |
| B-10-23 | letter | թիկնօթոց | B · ex. 10 · photo 16 |
| B-11-12 | letter | անստգյուտ | B · ex. 11 · photo 16 |
| B-8-f1 | fill | the gap in Սևանհ(է)կի | B · ex. 8 · photos 15, 17 |
| A-29-rows | rows | ex. 29, the whole question | A · p. 37–38 · ex. 29 · photos 07, 04 |
| A-26-rows | rows | ex. 26, the whole question | A · p. 36 · ex. 26 · photo 08 |
| A-26-r13w2 | letter | խրձակապ | A · p. 36 · ex. 26 · photo 08 |
| A-20-rows | rows | ex. 20, the whole question | A · p. 33 · ex. 20 · photo 12 |
| A-20-r5w4 | letter | թափք | A · p. 33 · ex. 20 · photo 12 |
| B-5-rows | rows | ex. 5, the whole question | B · p. 24 · ex. 5 · photos 18, 19 |
| B-5-r6w3 | letter | լուսնէջք | B · p. 24 · ex. 5 · photos 18, 19 |
| B-5-r6w4 | letter | Երևանջէկ | B · p. 24 · ex. 5 · photos 18, 19 |
| B-6-rows | rows | ex. 6, the whole question | B · p. 24 · ex. 6 · photos 18–20 |
| B-6-r1w2 | letter | զարդաօղ | B · p. 24 · ex. 6 · photos 18–20 |
| B-7-rows | rows | ex. 7, the whole question | B · p. 24–25 · ex. 7 · photos 15, 17–19 |
| AT-10-r1 | count | row 1 (has թպրտալ) | A · test section p. 175 · ex. 10 · photo 10 |
| AT-19-r5 | count | row 5 | A · test section · ex. 19 · photo 02 |
| AT-20-r2 | count | row 2 (has հեղհեղուկ) | A · test section · ex. 20 · photo 02 |

On the site these show the ⚠ badge. To confirm one, remove the `?` after the word in `data/armenian.js`.
To correct one, change the letter in the brackets.

---

## 3. Your handwriting vs. the answer key

Your marks in the book were **not** copied into the answer key. Where they differ, the key follows the book's rule.

| Exercise | Item | Your answer (in the book) | Key on the site | Reason |
|---|---|---|---|---|
| A ex. 31 (photo 06) | row 1: Ա....թամար (կղզի), ապու....տ, դրա....տ, դժո....ք | circled (all խ) | not all խ | The island is Աղթամար with ղ (rule, p. 38). Only Tumanyan's ballad is «Ախթամար». |
| A ex. 31 (photo 06) | row 11: բա....ել, ժ....տել, Շահանդու....տ, հո....որտալ | not circled | all խ | բախել, ժխտել, Շահանդուխտ, հոխորտալ are all spelt with խ. |
| A ex. 31 (photo 06) | row 12 | not circled | all խ (check) | One word (`կթ....ա`) is unreadable, so this row is left out of the site anyway. |
| A ex. 19 (photo 12) | դար....ին | փ (?) | բ | դարբին is in the Բ rule list (p. 32). |
| A ex. 19 (photo 12) | ջրար....ի | crossed out | բ | Standard spelling ջրարբի (root արբ-, as in արբել). |
| A ex. 19 (photo 12) | թար.... | blank | left out | Unreadable in the photo (see part 1). |
| A ex. 19 (photo 12) | սր....ել | փ (?) | բ | սրբել is in the Բ rule list (p. 32). |
| B ex. 10 (photo 16) | հ....գուտ | ո | օ | հօգուտ: the ՀԻՇԵ՛Ք box on the same page ("Ճիշտ է՝ հօգուտ"). |
| B ex. 10 (photo 16) | ան....րեն | ո | օ | անօրեն: օրեն root after a prefix keeps օ. |
| B ex. 10 (photo 16) | ապ....րինի | ո | օ | ապօրինի: same օրեն root. |
| B ex. 10 (photo 16) | սառն....րակ | օ | ո | սառնորակ: ո after a consonant inside a compound (որակ). |
| B ex. 10 (photo 16) | հն....րյա | ո | օ | հնօրյա: օր root keeps օ in compounds. |
| B ex. 10 (photo 16) | գիշերուզ....ր | ո | օ | գիշերուզօր: օր root keeps օ. |
| B ex. 10 (photo 16) | հանապազ....րյա | ո | օ | հանապազօրյա: օր root keeps օ. |

Photo 20 (ex. 10, row 1, օ օ օ) agrees with the key, so there is nothing to compare there.

---

# Physics: what to check with the teacher

The paper now follows the teacher's sample (4 parts, 10 questions). The sample's questions are in the bank word
for word (`pn-3`, `pf-avg`, `pf-acc`, `pd-mpoint`, `pd-n2`, `pb-1`, `pb-10`, `pb-187`, `pb-190`, `pb-196`).
Not on the sample, so still to confirm:

| What | Where | Note |
|---|---|---|
| Points per question | `SECTIONS` in `data/physics.js` | The sample has no points: we use 10 each. **Time: 90 minutes (from the user, 19 Dec).** |
| The missing word in «միջին __________ արագություն» | `pf-avg` | We accept «ճանապարհային» (and the English "path"). If the textbook uses another word, add it to the list. |
| § numbers of Newton's laws | `TOPICS` `n1`–`n3` | Not in the guide we have (it lists §1–§23). Shown without a § number until known. |
| Model answers for the definitions | `def(...)` items | Written from the textbook's usual wording, not copied from the book. Students mark themselves, so a different correct wording still gets full marks. |
| Which problem-book problems can come up | `pb-*` items | We have the book's 1, 7, 8, 10–15, 17–19 and the sample's 187, 190, 196. Other assigned problems (2–6, 9, 16, 20–22, 125–128) are not in the bank: we do not have their texts. |
| English texts of the problem-book problems | `pb-*` items | Our translation; the Armenian text is the book's / the teacher's. |

# Intro to CS (C): what to check with the teacher

The paper follows the teacher's template (Part A 4, Part B 2, Part C 4). Variant 1 is the template word for word
(`a-r-s8max`, `a-d2b-124`, `a-tc-42`, `a-h2b-3C`, `b-alias-42-0`, `b-sizefn-int`, `c-sum`, `c-alleven`, `c-atob`,
`c-newatob`). Still to confirm:

| What | Where | Note |
|---|---|---|
| Points per question | `RAW` in `data/c.js` | **Given by the teacher (18 Dec):** number systems 5, code output 8, problems 10, 12, 12, 15 (85), scaled to 100. Which problem gets 10 and which 12 is our reading: the simplest first. |
| The time | `MINUTES` in `data/c.js` | **90 minutes (from the user, 19 Dec).** |
| Exam dates | `ACP.GROUPS` in `js/subjects.js` | Now from the college's "List of exams" sheet; see the exam calendar section below. |
| Topics outside the template | Part A octal and 16-bit items, Part B loops/strings/recursion | Added for practice in the template's style; the template itself has only the 10 questions above. |
| `foo(int *nums)` prints 2 | `b-sizefn-*` | Assumes a 64-bit computer (pointer 8 bytes, int 4), as agreed. On a 32-bit one it would print 1. |
| Function names in Part C | `c-*` items | The template does not name the functions; the names (`sum_to`, `all_even`, ...) are ours. The teacher checks by hand. |


# Exam calendar: what the sheet did not say

The dates come from the college's "List of exams" sheet (screenshots, 19 Dec): the credit tests (Ստուգարք) and the
exams (Քննություն). Only Computer Science 10A, 10B and 10C are on the site (the user chose this).

| What | Note |
|---|---|
| CS-10C Armenian and OS | Not on the sheet's visible rows (rows 1–3 of the Ստուգարք sheet were cut off; the user says nothing is there). The site says "the dates will be known soon". |
| CS-10C Web project, 24 Dec | From the user, not on the sheet (the sheet has the Web credit test on 23 Dec only). |
| "Computer Science" exam | Read as our C subject (Intro to CS), 28 Dec. |
| "Hour" column | Shown as "hour 1/2/3" exactly as on the sheet; we do not know the clock times. |
| Rooms | Not shown on the site. |
| 11th grade, Digital Art, Engineering | Not on the site; their subjects are not in ACT Practise. |

# Web App Development: what to check with the teacher

The topics come from the teacher's "Exam prep" list (q.txt) and homework (spinner + table). Not given:

| What | Where | Note |
|---|---|---|
| The test's format | `SECTIONS`, `PTS` in `data/web.js` | Our estimate: 6 HTML MC × 4, 6 CSS MC × 4, 6 short × 3, 2 read-the-code × 7, 1 write-HTML/CSS × 20. |
| The time | `MINUTES` in `data/web.js` | **90 minutes (from the user, 19 Dec).** |
| The project (CS-10C, 24 Dec) | — | From the user; no practice needed (the user, 19 Dec). |
| Slips in the notes | lessons | `@keyframe` → `@keyframes`, `san-serif` → `sans-serif`, "z-index: 0 (default)" → the default is `auto`. The site teaches the correct forms and says so. |
| JavaScript | — | The notes are HTML + CSS; only the homework's `classList.toggle` appears (one read-the-code question). |

# Python: extra questions (19 Dec)

A user reported repeating questions. No paper repeats a question inside itself, but the 40 variants draw 20 of the
same 85 teacher questions (two variants share about 5). The variants stay unchanged (identical to `pyexam.html`).

| What | Note |
|---|---|
| New paper without repeats | `#/python/fresh`: same structure (4 MC, 8 theory, 5 programs, 3 debug, 100 points, 90 min), least-seen questions first. |
| 87 extra questions | `data/python-extra.js`, **written for the site, not from the teacher's set** (the user asked for them, 19 Dec): MC 37, theory 20, programs 17, debug 13. Same topics as the lessons; nothing outside the teacher's topics (no list comprehensions, classes). Marked "Extra question (not from the teacher's set)" in the feedback. |
| Checked | Every MC output, program and debug fix was run with Python 3 (`tests/python-extra.sh`); each buggy debug code fails the same check. Theory model answers were checked by hand: worth a look by the teacher. |

# Accounts (19 Dec): to finish on your side

| What | Note |
|---|---|
| Supabase project | Not created yet: follow `docs/ACCOUNTS-SETUP.md`, then send the Project URL and the anon/publishable key (never the service_role key). |
| Google sign-in | Needs a Google Cloud OAuth client (steps in the guide). Until then the Google button shows "provider is not enabled". |
| First admin | One SQL line after you sign up (in the guide). |
| Tested | The whole flow (sign-up, sync, delete → kept for the teacher, sign-out/in, teacher and admin panels, a student blocked from the panels, a teacher blocked from other groups) was tested against a fake Supabase in the browser. The real database rules are in `supabase/schema.sql` (syntax checked with a PostgreSQL parser) and must be tried once on the real project. |
