/* Web App Development (HTML + CSS), CS-10C. The topics are the teacher's exam-prep list (q.txt in the
   "Exam prep" homework, with its spinner + table homework); the paper's structure and points are OUR
   estimate (the time, 90 minutes, is from the user) (REVIEW.md). Every right answer is standard HTML/CSS; where the notes had a slip
   (@keyframe, san-serif, z-index "0 default") the lesson teaches the correct form and says so. */
(function () {
  const T = (hy, en) => ({ hy, en });

  const TOPICS = {
    struct: T('Էջի կառուցվածքը և սեմանտիկ թեգեր', 'Page structure and semantic tags'),
    text: T('Վերնագրեր, տեքստ, հղումներ', 'Headings, text and links'),
    forms: T('Ֆորմաներ. input, label, button, select', 'Forms: input, label, button, select'),
    table: T('Աղյուսակներ', 'Tables'),
    sel: T('Սելեկտորներ', 'Selectors'),
    box: T('Box model և display', 'Box model and display'),
    pos: T('position և z-index', 'position and z-index'),
    fx: T('transition, transform, box-shadow', 'transition, transform, box-shadow'),
    anim: T('Անիմացիա և @keyframes', 'Animation and @keyframes'),
    units: T('Միավորներ և տառատեսակներ', 'Units and fonts')
  };
  const CHAPTERS = [
    { id: 'A', name: T('HTML', 'HTML'), topics: ['struct', 'text', 'forms', 'table'] },
    { id: 'B', name: T('CSS', 'CSS'), topics: ['sel', 'box', 'pos', 'fx', 'anim', 'units'] }
  ];
  const HTML_T = CHAPTERS[0].topics;

  const ALL = [];
  const push = q => { ALL.push(q); return q; };
  /* multiple choice: the first option is the right one (options are shuffled in a paper) */
  function mc(id, topic, q, o, why, code, lang) {
    return push({ id, topic, type: 'mc', section: HTML_T.includes(topic) ? 'mch' : 'mcc', q, o: o.map(x => typeof x === 'string' ? T(x, x) : x), a: 0, why, code: code || null, lang: lang || (code ? (HTML_T.includes(topic) ? 'html' : 'css') : null), mono: o.every(x => typeof x === 'string') });
  }
  /* read the code: multiple choice about a short piece of HTML/CSS */
  function rd(id, topic, q, code, lang, o, why) { const x = mc(id, topic, q, o, why, code, lang); x.section = 'read'; return x; }
  /* write the tag / attribute / property: a one-line answer.
     tag: < > / are ignored; otherwise spaces around : ; ( ) are ignored and the last ; is optional. */
  const norm = (s, tag) => { let v = String(s == null ? '' : s).trim().toLowerCase().replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
    if (tag) v = v.replace(/[<>\/]/g, ''); v = v.replace(/\s+/g, ' ').replace(/\s*([:;(),{}])\s*/g, '$1').replace(/;+$/, '').trim(); return v; };
  function sh(id, topic, q, accept, why, o) {
    o = o || {};
    return push({ id, topic, type: 'short', section: 'short', q, mono: true, accept, acceptShow: { hy: accept, en: accept },
      judge: a => accept.some(x => norm(x, o.tag) === norm(a, o.tag)),
      hintFor: o.hint || null, why });
  }
  /* write HTML/CSS: self-marked against the model, with a live preview */
  function build(id, topic, q, ans, ex) { return push({ id, topic, type: 'code', section: 'build', lang: 'html', q, ans, ex }); }

  /* ======================= HTML ======================= */
  /* --- page structure --- */
  mc('s-body', 'struct', T('Ո՞ր թեգի մեջ է գրվում այն ամենը, ինչ օգտատերը տեսնում է էջում։', 'Which tag holds everything the user sees on the page?'),
    ['<body>', '<head>', '<title>', '<meta>'], T('<head>-ը էջի մասին տեղեկություն է (վերնագիր, CSS, meta), տեսանելի բովանդակությունը <body>-ում է։', '<head> is information about the page (title, CSS, meta); the visible content is in <body>.'));
  mc('s-title', 'struct', T('Որտե՞ղ է գրվում <title> թեգը։', 'Where does the <title> tag go?'),
    [T('<head>-ի մեջ', 'Inside <head>'), T('<body>-ի մեջ', 'Inside <body>'), T('<header>-ի մեջ', 'Inside <header>'), T('</html>-ից հետո', 'After </html>')],
    T('<title>-ը ներդիրի (tab) անունն է՝ գրվում է <head>-ում։', '<title> is the name on the browser tab; it goes in <head>.'));
  mc('s-link', 'struct', T('Ինչպե՞ս են HTML էջին միացնում style.css ֆայլը։', 'How do you connect style.css to an HTML page?'),
    ['<link rel="stylesheet" href="style.css">', '<style src="style.css">', '<css href="style.css">', '<script href="style.css">'],
    T('Արտաքին CSS-ը միացվում է <link rel="stylesheet" href="..."> թեգով <head>-ում։', 'An external CSS file is connected with <link rel="stylesheet" href="..."> in <head>.'));
  mc('s-headtags', 'struct', T('Ո՞ր թեգերն են գրվում <head>-ում։', 'Which tags go in <head>?'),
    ['<link>, <title>, <meta>', '<header>, <main>, <footer>', '<h1>, <p>, <a>', '<nav>, <section>, <form>'],
    T('<head>՝ link (CSS, տառատեսակ), title, meta։ Մնացածը տեսանելի բովանդակություն է՝ <body>։', '<head>: link (CSS, fonts), title, meta. The rest is visible content: <body>.'));
  mc('s-order', 'struct', T('<body>-ի հիմնական մասերի ճիշտ հերթականությունը՝', 'The usual order of the main parts of <body>:'),
    ['header → main → footer', 'footer → main → header', 'main → header → footer', 'header → footer → main'],
    T('Վերևում header, մեջտեղում main (իր section-ներով), ներքևում footer։', 'header on top, main in the middle (with its sections), footer at the bottom.'));
  mc('s-nav', 'struct', T('Ո՞ր սեմանտիկ թեգն է նախատեսված նավիգացիայի (մենյուի) հղումների համար։', 'Which semantic tag is meant for the navigation (menu) links?'),
    ['<nav>', '<div>', '<link>', '<span>'], T('<nav>՝ navigation. սովորաբար <header>-ի մեջ՝ <a> հղումներով։', '<nav> = navigation, usually inside <header>, with <a> links.'));
  mc('s-semantic', 'struct', T('Ի՞նչ է նշանակում «սեմանտիկ թեգ»։', 'What does "semantic tag" mean?'),
    [T('Թեգ, որի անունը ասում է՝ ինչ է իր մեջ (header, nav, footer)', 'A tag whose name says what is inside it (header, nav, footer)'), T('Թեգ, որը գույն է փոխում', 'A tag that changes colour'), T('Թեգ միայն CSS-ի համար', 'A tag only for CSS'), T('Թեգ, որը JavaScript է պահանջում', 'A tag that needs JavaScript')],
    T('Սեմանտիկ թեգերը իմաստ ունեն՝ որոնողական համակարգերը և էկրանի ընթերցիչները հասկանում են էջը։ <div>-ը իմաստ չունի։', 'Semantic tags carry meaning: search engines and screen readers understand the page. <div> has no meaning.'));
  mc('s-notsem', 'struct', T('Ո՞րը սեմանտիկ թեգ ՉԷ։', 'Which one is NOT a semantic tag?'),
    ['<div>', '<article>', '<section>', '<footer>'], T('<div>-ը պարզապես տուփ է՝ առանց իմաստի։', '<div> is just a box with no meaning.'));
  mc('s-section', 'struct', T('Ինչո՞վ են սովորաբար բաժանում <main>-ը մասերի։', 'What is <main> usually divided into?'),
    ['<section>', '<head>', '<meta>', '<title>'], T('main → section. ամեն section-ը էջի առանձին մաս է (օրինակ՝ «Մեր մասին», «Գներ»)։', 'main → section: each section is one part of the page (e.g. "About", "Prices").'));
  mc('s-article', 'struct', T('Ո՞ր թեգն է հարմար ինքնուրույն բովանդակության համար, օրինակ՝ նորության կամ բլոգի գրառման։', 'Which tag fits a stand-alone piece of content, such as a news item or a blog post?'),
    ['<article>', '<span>', '<br>', '<meta>'], T('<article>՝ բովանդակություն, որը իմաստ ունի նաև առանձին։', '<article>: content that also makes sense on its own.'));
  mc('s-charset', 'struct', T('Ի՞նչ է անում <meta charset="UTF-8">-ը։', 'What does <meta charset="UTF-8"> do?'),
    [T('Նշում է կոդավորումը, որ տառերը (նաև հայերենը) ճիշտ երևան', 'Sets the encoding so the letters (Armenian too) show correctly'), T('Միացնում է տառատեսակ', 'Connects a font'), T('Տալիս է էջի վերնագիրը', 'Gives the page title'), T('Միացնում է CSS', 'Connects CSS')],
    T('UTF-8-ը ներառում է բոլոր լեզուների տառերը։', 'UTF-8 covers the letters of every language.'));
  mc('s-font', 'struct', T('Ինչպե՞ս են միացնում Google Fonts-ի տառատեսակը։', 'How do you connect a Google Fonts font?'),
    [T('<link>-ով <head>-ում, հետո font-family CSS-ում', 'With <link> in <head>, then font-family in CSS'), T('<font> թեգով <body>-ում', 'With a <font> tag in <body>'), T('<meta font="...">', '<meta font="...">'), T('<script>-ով', 'With <script>')],
    T('Տառատեսակը (font) նույնպես միացվում է <link>-ով, իսկ CSS-ում գրում ենք font-family: "Poppins", sans-serif;։', 'A font is also connected with <link>, then CSS uses font-family: "Poppins", sans-serif;.'));
  mc('s-viewport', 'struct', T('Ինչի՞ համար է <meta name="viewport" content="width=device-width, initial-scale=1">-ը։', 'What is <meta name="viewport" content="width=device-width, initial-scale=1"> for?'),
    [T('Որ էջը հեռախոսում ցույց տրվի սարքի լայնությամբ', 'So the page uses the device width on a phone'), T('Որ էջը արագ բեռնվի', 'So the page loads faster'), T('Որ նկարները մեծանան', 'So images get bigger'), T('Որ CSS-ը միանա', 'So CSS gets connected')],
    T('Առանց դրա հեռախոսը էջը ցույց է տալիս որպես լայն համակարգչային էջ՝ փոքրացված։', 'Without it a phone shows the page as a wide desktop page, zoomed out.'));

  /* --- headings, text, links --- */
  mc('t-h1', 'text', T('Ո՞ր թեգն է տալիս ամենամեծ վերնագիրը։', 'Which tag gives the biggest heading?'),
    ['<h1>', '<h6>', '<head>', '<header>'], T('h1-ից h6. h1-ը ամենամեծն ու ամենակարևորն է, h6-ը՝ ամենափոքրը։', 'h1 to h6: h1 is the biggest and most important, h6 the smallest.'));
  mc('t-h6', 'text', T('Ո՞ր վերնագիրն է ամենափոքրը։', 'Which heading is the smallest?'),
    ['<h6>', '<h1>', '<h0>', '<h9>'], T('Վերնագրերը միայն h1 … h6 են։', 'Headings are only h1 … h6.'));
  mc('t-oneh1', 'text', T('Քանի՞ <h1> է խորհուրդ տրվում ունենալ մեկ էջում։', 'How many <h1> should a page have?'),
    [T('Միայն մեկը', 'Only one'), T('Ճիշտ 6', 'Exactly 6'), T('Ամեն section-ում մեկ', 'One in every section'), T('Ոչ մեկ', 'None')],
    T('h1-ը էջի գլխավոր վերնագիրն է՝ մեկ հատ։ Մնացածի համար՝ h2, h3 …', 'h1 is the main title of the page: one. Use h2, h3 … for the rest.'));
  mc('t-spanp', 'text', T('Ո՞րն է ճիշտ <span>-ի և <p>-ի մասին։', 'Which is true about <span> and <p>?'),
    [T('span-ը inline է, p-ն՝ block', 'span is inline, p is block'), T('Երկուսն էլ block են', 'Both are block'), T('span-ը block է, p-ն՝ inline', 'span is block, p is inline'), T('Երկուսն էլ inline են', 'Both are inline')],
    T('block՝ սկսվում է նոր տողից և զբաղեցնում ամբողջ լայնությունը. inline՝ մնում է տողի մեջ։', 'block starts on a new line and takes the full width; inline stays inside the line.'));
  mc('t-block', 'text', T('Ո՞ր տարրն է լռելյայն սկսվում նոր տողից և զբաղեցնում ամբողջ լայնությունը։', 'Which element starts on a new line and takes the full width by default?'),
    ['<p>', '<span>', '<a>', '<strong>'], T('<p>, <div>, <h1>…, <section>՝ block։ <span>, <a>, <strong>՝ inline։', '<p>, <div>, <h1>…, <section> are block; <span>, <a>, <strong> are inline.'));
  mc('t-a', 'text', T('Ինչպե՞ս է գրվում հղումը about.html էջին։', 'How do you write a link to about.html?'),
    ['<a href="about.html">About</a>', '<link href="about.html">About</link>', '<a src="about.html">About</a>', '<button href="about.html">About</button>'],
    T('Հղում՝ <a href="...">։ <link>-ը տեսանելի հղում չէ, այն միացնում է ֆայլեր <head>-ում։', 'A link is <a href="...">. <link> is not a visible link; it connects files in <head>.'));
  mc('t-btna', 'text', T('Ո՞րն է <button>-ի և <a href="">-ի տարբերությունը։', 'What is the difference between <button> and <a href="">?'),
    [T('<a>-ն տանում է այլ հասցե, <button>-ը գործողություն է կատարում (ուղարկել ֆորման, JS)', '<a> goes to another address; <button> does an action (submits a form, runs JS)'), T('Ոչ մի տարբերություն', 'No difference'), T('<a>-ն աշխատում է միայն ֆորմայում', '<a> works only in a form'), T('<button>-ը միայն հղումների համար է', '<button> is only for links')],
    T('Գնալ ուրիշ էջ՝ <a>, անել ինչ-որ բան՝ <button>։', 'Going to another page: <a>. Doing something: <button>.'));

  /* --- forms --- */
  mc('f-default', 'forms', T('Ո՞րն է <button>-ի type-ը լռելյայն, եթե այն <form>-ի մեջ է։', 'What is a <button>\'s type by default inside a <form>?'),
    ['submit', 'button', 'reset', 'none'], T('Ֆորմայի մեջ type չգրված կոճակը ուղարկում է ֆորման (submit)։ Որ ոչինչ չանի՝ type="button"։', 'A button without type in a form submits it. To make it do nothing: type="button".'));
  mc('f-reset', 'forms', T('Ի՞նչ է անում <button type="reset">-ը։', 'What does <button type="reset"> do?'),
    [T('Վերադարձնում է ֆորմայի դաշտերը սկզբնական արժեքներին', 'Puts the form fields back to their starting values'), T('Ուղարկում է ֆորման', 'Sends the form'), T('Թարմացնում է էջը', 'Reloads the page'), T('Ջնջում է կոճակը', 'Removes the button')],
    T('button՝ ոչինչ (JS-ի համար), submit՝ ուղարկել, reset՝ մաքրել։', 'button: nothing (for JS), submit: send, reset: clear.'));
  mc('f-disabled', 'forms', T('Ի՞նչ է անում disabled ատրիբուտը կոճակի կամ input-ի վրա։', 'What does the disabled attribute do on a button or input?'),
    [T('Անջատում է՝ սեղմել/գրել չի լինում, և արժեքը չի ուղարկվում', 'Turns it off: it cannot be clicked/typed in, and its value is not sent'), T('Թաքցնում է', 'Hides it'), T('Դարձնում է պարտադիր', 'Makes it required'), T('Փոխում է գույնը կարմիր', 'Makes it red')], null);
  mc('f-password', 'forms', T('Ո՞ր input-ն է թաքցնում գրված տառերը (●●●)։', 'Which input hides the typed letters (●●●)?'),
    ['type="password"', 'type="text"', 'type="hidden"', 'type="secret"'], T('type="hidden"-ը ընդհանրապես չի երևում էջում. գաղտնաբառի համար՝ password։', 'type="hidden" is not shown at all; for a password use password.'));
  mc('f-radio', 'forms', T('Ո՞ր input-ով են ընտրում ՄԻԱՅՆ ՄԵԿ տարբերակ մի քանիսից։', 'Which input lets you choose ONLY ONE option of several?'),
    ['type="radio"', 'type="checkbox"', 'type="text"', 'type="file"'], T('radio՝ մեկը, checkbox՝ մի քանիսը։', 'radio: one; checkbox: several.'));
  mc('f-checkbox', 'forms', T('Ո՞ր input-ով կարելի է նշել մի քանի տարբերակ միաժամանակ։', 'Which input lets you tick several options at once?'),
    ['type="checkbox"', 'type="radio"', 'type="date"', 'type="number"'], null);
  mc('f-radioname', 'forms', T('Ե՞րբ են radio կոճակները խմբավորվում (ընտրվում է միայն մեկը)։', 'When do radio buttons form one group (only one can be chosen)?'),
    [T('Երբ ունեն նույն name-ը', 'When they have the same name'), T('Երբ ունեն նույն id-ն', 'When they have the same id'), T('Երբ ունեն նույն value-ն', 'When they have the same value'), T('Երբ ունեն նույն class-ը', 'When they have the same class')],
    T('Խումբը որոշում է name-ը։ id-ն պետք է յուրահատուկ լինի։', 'The group is set by name. An id must be unique.'));
  mc('f-placeholder', 'forms', T('Ո՞ր ատրիբուտն է ցույց տալիս մոխրագույն հուշում դատարկ դաշտում։', 'Which attribute shows a grey hint inside an empty field?'),
    ['placeholder', 'value', 'title', 'hint'], T('placeholder-ը անհետանում է, երբ սկսում ես գրել. value-ն իրական արժեք է։', 'placeholder disappears when you start typing; value is a real value.'));
  mc('f-required', 'forms', T('Ո՞ր ատրիբուտը թույլ չի տալիս ուղարկել ֆորման, քանի դեռ դաշտը դատարկ է։', 'Which attribute stops the form from being sent while the field is empty?'),
    ['required', 'disabled', 'placeholder', 'readonly'], null);
  mc('f-pattern', 'forms', T('Ի՞նչ է անում pattern ատրիբուտը։', 'What does the pattern attribute do?'),
    [T('Ստուգում է արժեքը կանոնով (regular expression)', 'Checks the value against a rule (a regular expression)'), T('Տալիս է հուշում', 'Gives a hint'), T('Փոխում է տառատեսակը', 'Changes the font'), T('Անջատում է դաշտը', 'Turns the field off')],
    T('Օրինակ՝ pattern="[0-9]{4}"՝ ճիշտ 4 թվանշան։', 'For example pattern="[0-9]{4}": exactly 4 digits.'));
  mc('f-labelfor', 'forms', T('<label for="email">-ը կապվում է…', '<label for="email"> is connected to…'),
    [T('id="email" ունեցող input-ին', 'the input with id="email"'), T('name="email" ունեցող input-ին', 'the input with name="email"'), T('class="email" ունեցող input-ին', 'the input with class="email"'), T('type="email" ունեցող input-ին', 'the input with type="email"')],
    T('label-ի for = input-ի id։ Label-ին սեղմելիս կուրսորը անցնում է դաշտ։', 'label for = input id. Clicking the label puts the cursor in the field.'));
  mc('f-labelwrap', 'forms', T('Ե՞րբ label-ը կաշխատի առանց for ատրիբուտի։', 'When does a label work without the for attribute?'),
    [T('Երբ input-ը label-ի ներսում է', 'When the input is inside the label'), T('Երբեք', 'Never'), T('Երբ input-ը label-ից առաջ է', 'When the input comes before the label'), T('Երբ label-ը ունի class', 'When the label has a class')],
    T('<label>Անուն <input type="text"></label>՝ կապը ավտոմատ է։', '<label>Name <input type="text"></label>: the link is automatic.'));
  mc('f-textarea', 'forms', T('Ո՞ր ատրիբուտներով են տալիս <textarea>-ի չափը։', 'Which attributes set the size of a <textarea>?'),
    ['cols, rows', 'width, height', 'size, lines', 'x, y'], T('cols՝ սյունակներ (լայնություն տառերով), rows՝ տողեր։', 'cols = columns (width in letters), rows = lines.'));
  mc('f-resize', 'forms', T('Ինչպե՞ս թույլ տալ textarea-ն մեծացնել միայն վերև-ներքև։', 'How do you let a textarea be resized only up and down?'),
    ['resize: vertical;', 'resize: horizontal;', 'resize: both;', 'resize: fixed;'], T('vertical՝ ուղղահայաց, horizontal՝ հորիզոնական, none՝ ընդհանրապես չի փոխվում։', 'vertical = up-down, horizontal = left-right, none = not at all.'));
  mc('f-selected', 'forms', T('Ո՞ր ատրիբուտն է <option>-ը դարձնում նախապես ընտրված։', 'Which attribute makes an <option> chosen from the start?'),
    ['selected', 'checked', 'default', 'active'], T('option-ի համար՝ selected, checkbox/radio-ի համար՝ checked։', 'For option: selected; for checkbox/radio: checked.'));
  mc('f-opthidden', 'forms', T('«Ընտրեք…» տարբերակը պետք է երևա դաշտում, բայց չլինի ցանկում։ Ո՞ր ատրիբուտն է այն թաքցնում ցանկից։', 'A "Choose…" option should show in the box but not in the list. Which attribute hides it from the list?'),
    ['hidden', 'disabled', 'selected', 'readonly'], T('Սովորաբար՝ <option value="" selected disabled hidden>Ընտրեք…</option>։ disabled-ը երևում է, բայց չի ընտրվում։', 'Usually <option value="" selected disabled hidden>Choose…</option>. disabled is shown but cannot be picked.'));
  mc('f-optdisabled', 'forms', T('Տարբերակը պետք է երևա ցանկում, բայց չընտրվի։ Ո՞ր ատրիբուտը։', 'An option should be visible in the list but not choosable. Which attribute?'),
    ['disabled', 'hidden', 'selected', 'required'], null);
  mc('f-email', 'forms', T('Ո՞ր input-ն է ինքը ստուգում, որ գրվածը էլ. հասցե է (կա @)։', 'Which input checks by itself that the text is an e-mail (has @)?'),
    ['type="email"', 'type="text"', 'type="mail"', 'type="tel"'], null);
  mc('f-tel', 'forms', T('Ո՞ր input type-ն է հեռախոսահամարի համար (հեռախոսում բացում է թվային ստեղնաշար)։', 'Which input type is for a phone number (opens the number keypad on a phone)?'),
    ['tel', 'phone', 'number', 'call'], T('type="phone" չկա, ճիշտը tel է։', 'There is no type="phone"; it is tel.'));
  mc('f-file', 'forms', T('Ո՞ր input-ով է օգտատերը ընտրում ֆայլ իր համակարգչից։', 'Which input lets the user choose a file from the computer?'),
    ['type="file"', 'type="upload"', 'type="image"', 'type="path"'], null);
  mc('f-name', 'forms', T('Ինչի՞ համար է input-ի name ատրիբուտը։', 'What is an input\'s name attribute for?'),
    [T('Այն բանալին է, որով արժեքը ուղարկվում է (name=value)', 'It is the key the value is sent with (name=value)'), T('CSS-ի համար', 'For CSS'), T('label-ը կապելու համար', 'To connect a label'), T('Մոխրագույն հուշման համար', 'For the grey hint')],
    T('Առանց name-ի դաշտի արժեքը ֆորմայի հետ չի ուղարկվում։ label-ը կապվում է id-ով։', 'Without name the field is not sent with the form. A label connects by id.'));

  /* --- tables --- */
  mc('b-tr', 'table', T('Ո՞ր թեգն է աղյուսակի տողը։', 'Which tag is a table row?'),
    ['<tr>', '<td>', '<th>', '<row>'], T('tr՝ table row, td՝ table data (բջիջ), th՝ table header (վերնագրի բջիջ)։', 'tr = table row, td = table data (a cell), th = table header (a header cell).'));
  mc('b-th', 'table', T('Ո՞ր բջիջն է լռելյայն թավ և կենտրոնացված (վերնագրի բջիջ)։', 'Which cell is bold and centred by default (a header cell)?'),
    ['<th>', '<td>', '<thead>', '<head>'], null);
  mc('b-colspan', 'table', T('Ինչպե՞ս մեկ բջիջը տարածել երկու սյունակի վրա։', 'How do you make one cell span two columns?'),
    ['colspan="2"', 'rowspan="2"', 'span="2"', 'cols="2"'], T('colspan՝ սյունակներ (հորիզոնական), rowspan՝ տողեր (ուղղահայաց)։', 'colspan = columns (across), rowspan = rows (down).'));
  mc('b-rowspan', 'table', T('Ինչպե՞ս մեկ բջիջը տարածել երկու տողի վրա։', 'How do you make one cell span two rows?'),
    ['rowspan="2"', 'colspan="2"', 'span="2"', 'rows="2"'], null);
  mc('b-border', 'table', T('<table border="2">-ը…', '<table border="2">…'),
    [T('Գծում է աղյուսակի և բջիջների եզրագծերը', 'draws borders around the table and its cells'), T('Աղյուսակը դարձնում է 2 սյունակ', 'makes the table 2 columns'), T('Տալիս է 2px լուսանցք', 'adds a 2px margin'), T('Ոչինչ չի անում', 'does nothing')],
    T('Հին, բայց աշխատող ատրիբուտ է։ CSS-ում՝ border: 2px solid; td-ի և th-ի վրա։', 'An old attribute that still works. In CSS: border: 2px solid; on td and th.'));

  /* ======================= CSS ======================= */
  /* --- selectors --- */
  mc('c-class', 'sel', T('Ո՞րն է class="title" տարրերի սելեկտորը։', 'Which selector picks the elements with class="title"?'),
    ['.title', '#title', 'title', '*title'], T('. ՝ class, # ՝ id, առանց նշանի՝ թեգի անուն։', '. = class, # = id, no sign = tag name.'));
  mc('c-id', 'sel', T('Ո՞րն է id="main" տարրի սելեկտորը։', 'Which selector picks the element with id="main"?'),
    ['#main', '.main', 'main', '@main'], null);
  mc('c-multi', 'sel', T('<p class="texts info">-ի վրա ո՞ր կանոններն են գործում։', 'Which rules apply to <p class="texts info">?'),
    [T('Թե՛ .texts, թե՛ .info', 'Both .texts and .info'), T('Միայն .texts', 'Only .texts'), T('Միայն .info', 'Only .info'), T('Ոչ մեկը. class-ում բացատ չի կարելի', 'Neither: a class cannot have a space')],
    T('Բացատով բաժանված՝ երկու class։ Այդպես ընդհանուր ոճը (.texts) դնում ենք մեկ անգամ, իսկ տարբերությունը՝ երկրորդ class-ով (.info, .price, .btn)։', 'A space separates two classes. So the shared style (.texts) is written once and the difference goes in a second class (.info, .price, .btn).'));
  mc('c-h2title', 'sel', T('Ի՞նչ է ընտրում h2.title սելեկտորը։', 'What does the selector h2.title pick?'),
    [T('title class ունեցող h2-երը', 'h2 elements that have the class title'), T('Բոլոր .title-ները h2-ի ներսում', 'every .title inside an h2'), T('Բոլոր h2-երը և բոլոր .title-ները', 'every h2 and every .title'), T('h2-ից հետո եկող .title-ը', 'the .title right after an h2')],
    T('Առանց բացատի՝ նույն տարրը. h2.title-ը միայն h2 է, որը ունի title class։ Ընդհանուրը՝ .title-ում, իսկ չափը՝ h2.title, h3.title …', 'No space = the same element: h2.title is an h2 that has the class title. Shared style in .title, the size in h2.title, h3.title …'));
  mc('c-plus', 'sel', T('Ի՞նչ է ընտրում h2 + p-ն։', 'What does h2 + p pick?'),
    [T('Միայն այն մեկ p-ն, որը անմիջապես գալիս է h2-ից հետո', 'Only the one p that comes right after the h2'), T('h2-ից հետո եկող բոլոր p-երը', 'every p after the h2'), T('h2-ի ներսի p-երը', 'the p elements inside the h2'), T('h2-ը և p-ն', 'the h2 and the p')],
    T('+ ՝ հաջորդ հարևանը (1 հատ, նույն ծնողում)։', '+ = the next sibling (one, same parent).'));
  mc('c-tilde', 'sel', T('Ի՞նչ է ընտրում h2 ~ p-ն։', 'What does h2 ~ p pick?'),
    [T('h2-ից հետո եկող բոլոր p-երը նույն ծնողի մեջ', 'every p that comes after the h2 in the same parent'), T('Միայն անմիջապես հաջորդ p-ն', 'only the p right after it'), T('h2-ից առաջ եկող p-երը', 'the p elements before the h2'), T('Էջի բոլոր p-երը', 'every p on the page')],
    T('~ ՝ բոլոր հաջորդ հարևանները (h2-ի ծնողի մեջ)։', '~ = all following siblings (inside the h2\'s parent).'));
  mc('c-child', 'sel', T('Ի՞նչ է ընտրում div > p-ն։', 'What does div > p pick?'),
    [T('p-երը, որոնք div-ի անմիջական երեխաներ են', 'p elements that are direct children of a div'), T('div-ի ներսի բոլոր p-երը, ցանկացած խորությամբ', 'every p inside a div, at any depth'), T('div-ից հետո եկող p-ն', 'the p after a div'), T('div-ը և p-ն', 'the div and the p')],
    T('> ՝ միայն երեխաները, ոչ թե թոռները։ Բացատ (div p)՝ բոլոր խորությունները։', '> = only children, not grandchildren. A space (div p) = any depth.'));
  mc('c-desc', 'sel', T('Ի՞նչ է ընտրում div p-ն (բացատով)։', 'What does div p (with a space) pick?'),
    [T('div-ի ներսի բոլոր p-երը, ցանկացած խորությամբ', 'every p inside a div, at any depth'), T('Միայն անմիջական երեխա p-երը', 'only direct child p elements'), T('div-ից հետո եկող p-երը', 'the p elements after a div'), T('div և p միասին', 'div and p together')], null);
  mc('c-star', 'sel', T('Ի՞նչ է ընտրում * սելեկտորը։', 'What does the * selector pick?'),
    [T('Բոլոր տարրերը', 'Every element'), T('Ոչ մի տարր', 'No element'), T('Միայն body-ն', 'Only body'), T('Միայն թեգերը առանց class-ի', 'Only tags without a class')],
    T('Դրա համար էլ reset-ը գրում են * { margin: 0; padding: 0; box-sizing: border-box; }։', 'That is why the reset is written * { margin: 0; padding: 0; box-sizing: border-box; }.'));
  mc('c-hover', 'sel', T('Ե՞րբ է գործում :hover-ը։', 'When does :hover apply?'),
    [T('Երբ մկնիկը տարրի վրա է', 'When the mouse is over the element'), T('Երբ տարրը սեղմված է ստեղնաշարով', 'When the element is chosen with the keyboard'), T('Երբ էջը բեռնվում է', 'When the page loads'), T('Միշտ', 'Always')], null);
  mc('c-focus', 'sel', T('Ե՞րբ է գործում :focus-ը։', 'When does :focus apply?'),
    [T('Երբ տարրը ընտրված է՝ օրինակ input-ում գրում ենք (կամ Tab-ով հասել ենք)', 'When the element is selected, e.g. we are typing in an input (or reached it with Tab)'), T('Երբ մկնիկը վրան է', 'When the mouse is over it'), T('Երբ տարրը թաքցված է', 'When the element is hidden'), T('Երբ էջը փակվում է', 'When the page closes')], null);
  mc('c-before', 'sel', T('Ի՞նչ է պետք, որ ::before-ը երևա։', 'What does ::before need in order to show?'),
    ['content: "";', 'display: before;', 'position: before;', 'visible: true;'], T('Առանց content-ի ::before-ը և ::after-ը չեն ստեղծվում։ Դատարկի համար՝ content: "";', 'Without content, ::before and ::after are not created. For an empty one: content: "";'));
  mc('c-beforewhere', 'sel', T('Որտե՞ղ է հայտնվում ::before-ը։', 'Where does ::before appear?'),
    [T('Տարրի ներսում՝ նրա բովանդակությունից առաջ', 'Inside the element, before its content'), T('Տարրից դուրս՝ նրանից առաջ', 'Outside the element, before it'), T('Էջի սկզբում', 'At the top of the page'), T('Տարրի ծնողի մեջ', 'In the element\'s parent')],
    T('::before՝ առաջին «երեխա», ::after՝ վերջին։ Մեկ : ՝ վիճակ (:hover), երկու :: ՝ կեղծ տարր։', '::before is like a first child, ::after a last one. One : = a state (:hover), two :: = a pseudo-element.'));

  /* --- box model, display --- */
  mc('x-bb', 'box', T('Ի՞նչ է անում box-sizing: border-box-ը։', 'What does box-sizing: border-box do?'),
    [T('width-ը ներառում է padding-ը և border-ը', 'width includes the padding and the border'), T('Ավելացնում է եզրագիծ', 'Adds a border'), T('Հանում է margin-ը', 'Removes the margin'), T('Տարրը դարձնում է block', 'Makes the element block')],
    T('content-box (լռելյայն)՝ width + padding + border։ border-box՝ ամբողջը width-ի մեջ։', 'content-box (default): width + padding + border. border-box: all of it inside width.'));
  mc('x-mp', 'box', T('Ո՞րն է margin-ի և padding-ի տարբերությունը։', 'What is the difference between margin and padding?'),
    [T('padding՝ եզրագծից ներս, margin՝ եզրագծից դուրս', 'padding is inside the border, margin is outside it'), T('Նույնն են', 'They are the same'), T('margin՝ ներս, padding՝ դուրս', 'margin inside, padding outside'), T('padding-ը միայն տեքստի համար է', 'padding is only for text')],
    T('Box model՝ content → padding → border → margin։ Ֆոնը երևում է padding-ի տակ, margin-ի տակ՝ ոչ։', 'Box model: content → padding → border → margin. The background shows under padding, not under margin.'));
  mc('x-reset', 'box', T('Ինչո՞ւ են գրում * { margin: 0; padding: 0; }։', 'Why do people write * { margin: 0; padding: 0; }?'),
    [T('Որ հանեն բրաուզերի լռելյայն հեռավորությունները', 'To remove the browser\'s default spacing'), T('Որ էջը արագանա', 'To make the page faster'), T('Որ թաքցնեն տարրերը', 'To hide elements'), T('Որ միացնեն տառատեսակ', 'To connect a font')],
    T('Բրաուզերը h1-ին, p-ին, body-ին իր margin-ն է տալիս. reset-ից հետո ամեն ինչ մենք ենք որոշում։', 'The browser gives h1, p and body its own margins; after the reset we decide everything.'));
  mc('x-none', 'box', T('Ի՞նչ է անում display: none-ը։', 'What does display: none do?'),
    [T('Թաքցնում է տարրը, և այն տեղ չի զբաղեցնում', 'Hides the element and it takes no space'), T('Թաքցնում է, բայց տեղը մնում է', 'Hides it but keeps its space'), T('Դարձնում է թափանցիկ 50%', 'Makes it 50% transparent'), T('Ջնջում է HTML-ից', 'Deletes it from the HTML')],
    T('visibility: hidden-ը թաքցնում է՝ տեղը պահելով։ display: none-ը՝ ամբողջությամբ։', 'visibility: hidden hides but keeps the space; display: none removes it from the layout.'));
  mc('x-ib', 'box', T('Ի՞նչ է display: inline-block-ը։', 'What is display: inline-block?'),
    [T('Մնում է տողի մեջ, բայց width/height-ը աշխատում են', 'Stays in the line, but width/height work'), T('Նույնը, ինչ block-ը', 'The same as block'), T('Թաքցնում է տարրը', 'Hides the element'), T('Դարձնում է flex', 'Makes it flex')], null);
  mc('x-inline', 'box', T('<span>-ին տվեցինք width: 200px; և ոչինչ չփոխվեց։ Ինչո՞ւ։', 'We gave a <span> width: 200px; and nothing changed. Why?'),
    [T('span-ը inline է՝ width/height-ը նրա վրա չեն գործում', 'span is inline: width/height do not apply to it'), T('px-ը սխալ միավոր է', 'px is the wrong unit'), T('span-ը չի կարելի ոճավորել', 'span cannot be styled'), T('Պետք է գրել 200 առանց px', 'You must write 200 without px')],
    T('Լուծում՝ display: inline-block կամ block։', 'Fix: display: inline-block or block.'));
  mc('x-flex', 'box', T('Ծնողին տվեցինք display: flex։ Ինչպե՞ս կդասավորվեն երեխաները։', 'The parent gets display: flex. How are the children placed?'),
    [T('Մեկ տողով՝ կողք կողքի', 'In one row, side by side'), T('Իրար տակ', 'One under another'), T('Կթաքցվեն', 'They are hidden'), T('Ցանցով՝ 3 սյունակ', 'In a grid of 3 columns')],
    T('flex-direction-ը լռելյայն row է։ Իրար տակ՝ flex-direction: column։', 'flex-direction is row by default. One under another: flex-direction: column.'));
  mc('x-iflex', 'box', T('Ո՞րն է display: flex-ի և display: inline-flex-ի տարբերությունը։', 'What is the difference between display: flex and display: inline-flex?'),
    [T('inline-flex կոնտեյները ինքը մնում է տողի մեջ, flex-ը՝ block է', 'An inline-flex container itself stays in the line; a flex one is block'), T('Ոչ մի տարբերություն', 'No difference'), T('inline-flex-ի երեխաները իրար տակ են', 'inline-flex children are one under another'), T('inline-flex-ը չի աշխատում', 'inline-flex does not work')], null);
  mc('x-grid', 'box', T('Ինչի՞ համար է display: grid-ը։', 'What is display: grid for?'),
    [T('Երեխաներին տողերով և սյունակներով դասավորելու համար', 'To place the children in rows and columns'), T('Միայն աղյուսակների համար', 'Only for tables'), T('Տարրը թաքցնելու համար', 'To hide the element'), T('Ֆոնին ցանց նկարելու համար', 'To draw a grid in the background')], null);

  /* --- position, z-index --- */
  mc('p-static', 'pos', T('Ո՞րն է position-ի լռելյայն արժեքը։', 'What is the default value of position?'),
    ['static', 'relative', 'absolute', 'fixed'], T('static՝ սովորական հոսք. top/left-ը և z-index-ը նրա վրա չեն գործում։', 'static = normal flow; top/left and z-index do not work on it.'));
  mc('p-abs', 'pos', T('position: absolute տարրը դիրքավորվում է…', 'An element with position: absolute is placed…'),
    [T('մոտակա ոչ static ծնողի նկատմամբ (եթե չկա՝ էջի)', 'relative to the nearest non-static ancestor (if none, the page)'), T('միշտ էկրանի նկատմամբ', 'always relative to the screen'), T('իր սովորական տեղի նկատմամբ', 'relative to its normal place'), T('միշտ body-ի կենտրոնում', 'always in the centre of body')],
    T('Դրա համար ծնողին տալիս ենք position: relative։', 'That is why we give the parent position: relative.'));
  mc('p-parent', 'pos', T('Ուզում ենք absolute «NEW» նշանը քարտի անկյունում։ Ի՞նչ տալ քարտին։', 'We want an absolute "NEW" badge in the corner of a card. What does the card need?'),
    ['position: relative;', 'position: static;', 'display: none;', 'z-index: 0;'], null);
  mc('p-fixed', 'pos', T('Ի՞նչ է անում position: fixed-ը։', 'What does position: fixed do?'),
    [T('Տարրը մնում է էկրանի նույն տեղում՝ նույնիսկ scroll անելիս', 'The element stays at the same place on the screen, even while scrolling'), T('Տարրը կպչում է ծնողին', 'Sticks the element to its parent'), T('Տարրը թաքցնում է', 'Hides the element'), T('Նույնն է, ինչ static-ը', 'The same as static')],
    T('fixed՝ էկրանի (viewport) նկատմամբ։ Օրինակ՝ «վերև» կոճակը ներքևի անկյունում։', 'fixed = relative to the screen (viewport). E.g. a "to top" button in the bottom corner.'));
  mc('p-sticky', 'pos', T('Ինչպե՞ս է աշխատում position: sticky; top: 0;-ն։', 'How does position: sticky; top: 0; work?'),
    [T('Սովորական է, մինչև scroll-ով հասնում է վերև, հետո կպչում է այնտեղ', 'Normal until scrolling brings it to the top, then it sticks there'), T('Միշտ fixed է', 'It is always fixed'), T('Թաքցնում է տարրը վերևում', 'Hides the element at the top'), T('Աշխատում է միայն աղյուսակներում', 'Works only in tables')], null);
  mc('p-rel', 'pos', T('position: relative; top: 10px;-ը…', 'position: relative; top: 10px;…'),
    [T('տեղաշարժում է տարրը 10px ներքև իր տեղից, տեղը մնում է զբաղված', 'moves the element 10px down from its place; its space stays'), T('տեղաշարժում է 10px վերև', 'moves it 10px up'), T('տարրը կպցնում է էջի վերևին', 'sticks it to the top of the page'), T('ոչինչ չի անում', 'does nothing')],
    T('top-ը հեռավորություն է վերևից՝ տարրը իջնում է։', 'top is a distance from the top: the element moves down.'));
  mc('p-z', 'pos', T('Երկու absolute տարր իրար վրա են։ Ո՞րը կերևա վերևում։', 'Two absolute elements overlap. Which one is on top?'),
    [T('Որի z-index-ն ավելի մեծ է', 'The one with the bigger z-index'), T('Որի z-index-ն ավելի փոքր է', 'The one with the smaller z-index'), T('Որը HTML-ում առաջինն է', 'The one first in the HTML'), T('Միշտ ավելի մեծը', 'Always the bigger one')],
    T('Մեծ z-index՝ ավելի մոտ մեզ։ Հավասարի դեպքում վերևում է HTML-ում ավելի ուշ եկողը։', 'Bigger z-index = closer to us. If equal, the one later in the HTML is on top.'));
  mc('p-zstatic', 'pos', T('z-index: 10; տվեցինք սովորական <div>-ին (position չունի), բայց չաշխատեց։ Ինչո՞ւ։', 'We gave z-index: 10; to a plain <div> (no position) and it did not work. Why?'),
    [T('position-ը static է. z-index-ը աշխատում է relative/absolute/fixed/sticky տարրերի վրա', 'Its position is static; z-index works on relative/absolute/fixed/sticky elements'), T('10-ը չափազանց մեծ է', '10 is too big'), T('Պետք է գրել 10px', 'You must write 10px'), T('z-index-ը չկա CSS-ում', 'There is no z-index in CSS')],
    T('(Flex/grid-ի երեխաների վրա էլ է աշխատում։)', '(It also works on flex/grid children.)'));

  /* --- transition, transform, box-shadow --- */
  mc('e-time', 'fx', T('Ո՞ր գրառումն է հավասար transition: 0.3s-ին։', 'Which one equals transition: 0.3s?'),
    ['transition: 300ms;', 'transition: 3s;', 'transition: 30ms;', 'transition: 0.3ms;'], T('0.3s = .3s = 300ms։', '0.3s = .3s = 300ms.'));
  mc('e-trans', 'fx', T('Ի՞նչ է անում transition-ը։', 'What does transition do?'),
    [T('Փոփոխությունը (օր.՝ :hover-ի ժամանակ) դարձնում է սահուն՝ տրված ժամանակում', 'Makes a change (e.g. on :hover) happen smoothly over the given time'), T('Տարրը պտտում է', 'Rotates the element'), T('Կրկնում է անիմացիան անվերջ', 'Repeats an animation forever'), T('Տարրը տեղափոխում է', 'Moves the element')], null);
  mc('e-translate', 'fx', T('Ո՞ր transform-ն է տեղաշարժում տարրը։', 'Which transform moves the element?'),
    ['translate()', 'rotate()', 'scale()', 'skew()'], T('translate՝ տեղափոխում (X, Y), rotate՝ պտտում, scale՝ մեծացնում/փոքրացնում։', 'translate = move (X, Y), rotate = turn, scale = make bigger/smaller.'));
  mc('e-scale', 'fx', T('Ի՞նչ է անում transform: scale(1.5)-ը։', 'What does transform: scale(1.5) do?'),
    [T('Տարրը դարձնում է 1.5 անգամ մեծ', 'Makes the element 1.5 times bigger'), T('Տեղաշարժում է 1.5px', 'Moves it 1.5px'), T('Պտտում է 1.5 աստիճան', 'Turns it 1.5 degrees'), T('Փոքրացնում է կիսով չափ', 'Makes it half as big')], null);
  mc('e-rotate', 'fx', T('Ի՞նչ է անում transform: rotateZ(90deg)-ը։', 'What does transform: rotateZ(90deg) do?'),
    [T('Պտտում է տարրը 90° ժամսլաքի ուղղությամբ', 'Turns the element 90° clockwise'), T('Պտտում է 90° ժամսլաքի հակառակ', 'Turns it 90° anticlockwise'), T('Տեղաշարժում է 90px', 'Moves it 90px'), T('Մեծացնում է 90%', 'Makes it 90% bigger')],
    T('rotate(90deg)-ը նույնն է, ինչ rotateZ(90deg)-ը։ Բացասական անկյուն՝ հակառակ ուղղություն։', 'rotate(90deg) is the same as rotateZ(90deg). A negative angle turns the other way.'));
  mc('e-shadow', 'fx', T('box-shadow: 4px 6px 10px 2px gray;-ում ի՞նչ է 10px-ը։', 'In box-shadow: 4px 6px 10px 2px gray; what is 10px?'),
    [T('Լղոզումը (blur)', 'The blur'), T('Տեղաշարժը X-ով', 'The X offset'), T('Տեղաշարժը Y-ով', 'The Y offset'), T('Տարածումը (spread)', 'The spread')],
    T('Հերթականություն՝ X Y blur spread color (և inset՝ սկզբում, եթե պետք է)։', 'Order: X Y blur spread colour (and inset first, if needed).'));
  mc('e-inset', 'fx', T('Ի՞նչ է անում inset բառը box-shadow-ում։', 'What does the word inset do in box-shadow?'),
    [T('Ստվերը նկարում է տուփի ներսում', 'Draws the shadow inside the box'), T('Ստվերը մեծացնում է', 'Makes the shadow bigger'), T('Ստվերը թաքցնում է', 'Hides the shadow'), T('Ստվերը դարձնում է կարմիր', 'Makes the shadow red')], null);
  mc('e-right', 'fx', T('Ինչպե՞ս տարրը տեղաշարժել 20px աջ՝ transform-ով։', 'How do you move an element 20px to the right with transform?'),
    ['transform: translateX(20px);', 'transform: translateY(20px);', 'transform: rotate(20px);', 'transform: scale(20px);'], null);

  /* --- animation --- */
  mc('a-kf', 'anim', T('Ո՞րն է անիմացիայի քայլերը սահմանելու ճիշտ գրառումը։', 'Which is the right way to define the steps of an animation?'),
    ['@keyframes', '@keyframe', '@animation', '@frames'], T('Ճիշտ է միայն @keyframes (s-ով)։ Նշումներում գրված է @keyframe՝ առանց s, այդպես չի աշխատի։', 'Only @keyframes (with s) is right. The notes say @keyframe without s; that does not work.'));
  mc('a-delay', 'anim', T('animation: loading 1s 0s linear infinite;-ում ի՞նչ է 0s-ը։', 'In animation: loading 1s 0s linear infinite; what is 0s?'),
    [T('Ուշացումը (delay)՝ որքան սպասել սկսելուց առաջ', 'The delay: how long to wait before starting'), T('Տևողությունը', 'The duration'), T('Կրկնությունների քանակը', 'The number of repeats'), T('Արագության կորը', 'The speed curve')],
    T('Առաջին ժամանակը՝ տևողություն (1s), երկրորդը՝ ուշացում (0s)։', 'The first time is the duration (1s), the second the delay (0s).'));
  mc('a-infinite', 'anim', T('Ի՞նչ է նշանակում infinite-ը animation-ում։', 'What does infinite mean in animation?'),
    [T('Կրկնվում է անվերջ', 'It repeats forever'), T('Շատ դանդաղ է', 'It is very slow'), T('Սկսվում է անմիջապես', 'It starts at once'), T('Գնում է հետ ու առաջ', 'It goes back and forth')],
    T('Հետ ու առաջ՝ animation-direction: alternate։', 'Back and forth is animation-direction: alternate.'));
  mc('a-steps', 'anim', T('Ինչպե՞ս են գրում @keyframes-ի քայլերը։', 'How are the steps of @keyframes written?'),
    [T('from / to կամ տոկոսներով՝ 0%, 50%, 100%', 'from / to, or percentages: 0%, 50%, 100%'), T('Միայն վայրկյաններով՝ 1s, 2s', 'Only in seconds: 1s, 2s'), T('Միայն թվերով՝ 1, 2, 3', 'Only numbers: 1, 2, 3'), T('Թեգերով', 'With tags')],
    T('from = 0%, to = 100%։', 'from = 0%, to = 100%.'));
  mc('a-linear', 'anim', T('Ի՞նչ է նշանակում linear-ը։', 'What does linear mean?'),
    [T('Ամբողջ ընթացքում նույն արագությունը', 'The same speed the whole time'), T('Սկզբում դանդաղ, հետո արագ', 'Slow at first, then fast'), T('Կրկնվում է անվերջ', 'Repeats forever'), T('Ուղիղ գծով շարժում', 'Moving in a straight line')],
    T('Լռելյայնը ease-ն է (սահուն սկիզբ և ավարտ)։ Պտտվող loader-ի համար linear-ն է լավը։', 'The default is ease (smooth start and end). For a spinning loader, linear is best.'));
  mc('a-name', 'anim', T('animation: spin 2s;-ը կաշխատի միայն եթե…', 'animation: spin 2s; works only if…'),
    [T('կա @keyframes spin { … }', 'there is a @keyframes spin { … }'), T('տարրն ունի class="spin"', 'the element has class="spin"'), T('կա transition', 'there is a transition'), T('տարրը absolute է', 'the element is absolute')],
    T('animation-ի անունը պետք է համընկնի @keyframes-ի անվան հետ։', 'The animation\'s name must match the @keyframes name.'));

  /* --- units, fonts --- */
  mc('u-rem', 'units', T('rem միավորը հաշվվում է…', 'The rem unit is relative to…'),
    [T('html (արմատ) տարրի font-size-ից', 'the font-size of the html (root) element'), T('ծնողի font-size-ից', 'the parent\'s font-size'), T('էկրանի լայնությունից', 'the screen width'), T('էկրանի բարձրությունից', 'the screen height')],
    T('Լռելյայն html-ի font-size-ը 16px է՝ 2rem = 32px։', 'By default html\'s font-size is 16px: 2rem = 32px.'));
  mc('u-em', 'units', T('em միավորը հաշվվում է…', 'The em unit is relative to…'),
    [T('տարրի font-size-ից (font-size-ի համար՝ ծնողի)', 'the element\'s font-size (for font-size itself: the parent\'s)'), T('միշտ html-ի font-size-ից', 'always html\'s font-size'), T('էկրանի լայնությունից', 'the screen width'), T('պիքսելներից՝ 1em = 1px', 'pixels: 1em = 1px')], null);
  mc('u-vw', 'units', T('Ի՞նչ է 100vw-ն։', 'What is 100vw?'),
    [T('Բրաուզերի պատուհանի ամբողջ լայնությունը', 'The full width of the browser window'), T('100 պիքսել', '100 pixels'), T('Ծնողի լայնությունը', 'The parent\'s width'), T('Էկրանի բարձրությունը', 'The screen height')], T('1vw = պատուհանի լայնության 1%-ը։', '1vw = 1% of the window width.'));
  mc('u-dvh', 'units', T('Ինչո՞վ է dvh-ն տարբերվում vh-ից։', 'How is dvh different from vh?'),
    [T('Հաշվի է առնում հեռախոսի բրաուզերի գոտիների թաքնվելը/երևալը (dynamic)', 'It follows the phone browser\'s bars hiding and showing (dynamic)'), T('Լայնություն է, ոչ բարձրություն', 'It is a width, not a height'), T('Միշտ 1px է', 'It is always 1px'), T('Աշխատում է միայն համակարգչում', 'It works only on a computer')],
    T('100dvh՝ իրականում տեսանելի բարձրությունը հեռախոսում։', '100dvh = the height really visible on a phone.'));
  mc('u-clamp', 'units', T('Ի՞նչ է անում font-size: clamp(1rem, 2vw, 2rem);-ը։', 'What does font-size: clamp(1rem, 2vw, 2rem); do?'),
    [T('Ուզում է 2vw, բայց ոչ պակաս 1rem-ից և ոչ ավել 2rem-ից', 'Wants 2vw, but never less than 1rem nor more than 2rem'), T('Միշտ 1rem', 'Always 1rem'), T('Միշտ 2rem', 'Always 2rem'), T('Գումարում է երեքը', 'Adds the three together')],
    T('clamp(MIN, ՑԱՆԿԱԼԻ, MAX)։', 'clamp(MIN, PREFERRED, MAX).'));
  mc('u-aspect', 'units', T('Ի՞նչ է անում aspect-ratio: 16 / 9;-ը։', 'What does aspect-ratio: 16 / 9; do?'),
    [T('Պահում է լայնության և բարձրության 16:9 հարաբերությունը', 'Keeps the width-to-height proportion 16:9'), T('Տալիս է 16px × 9px', 'Makes it 16px × 9px'), T('Բաժանում է 16 սյունակի', 'Splits it into 16 columns'), T('Փոխում է տառաչափը', 'Changes the font size')], null);
  mc('u-fontface', 'units', T('Ինչի՞ համար է @font-face-ը։', 'What is @font-face for?'),
    [T('Սեփական տառատեսակ ֆայլից միացնելու համար', 'To load your own font from a file'), T('Տառաչափը փոխելու համար', 'To change the font size'), T('Տեքստը թավ դարձնելու համար', 'To make text bold'), T('Էջի վերնագրի համար', 'For the page title')],
    T('@font-face { font-family: "MyFont"; src: url(myfont.woff2); }, հետո font-family: "MyFont";։', '@font-face { font-family: "MyFont"; src: url(myfont.woff2); }, then font-family: "MyFont";.'));
  mc('u-fallback', 'units', T('font-family: "Poppins", sans-serif;-ում ինչ է sans-serif-ը։', 'In font-family: "Poppins", sans-serif; what is sans-serif?'),
    [T('Պահեստային տառատեսակ, եթե Poppins-ը չբեռնվի', 'A fallback font if Poppins does not load'), T('Poppins-ի թավ տարբերակը', 'The bold version of Poppins'), T('Սխալ է, պետք է ջնջել', 'A mistake; it must be removed'), T('Տառաչափ', 'A font size')],
    T('Ճիշտ գրությունը sans-serif է (նշումներում՝ san-serif, s-ը պակաս է)։', 'The right spelling is sans-serif (the notes say san-serif, missing an s).'));

  /* ======================= Short answers ======================= */
  const tag = { tag: true };
  sh('w-h1', 'text', T('Գրեք ամենամեծ վերնագրի թեգը։', 'Write the tag of the biggest heading.'), ['h1'], null, tag);
  sh('w-tr', 'table', T('Գրեք աղյուսակի տողի թեգը։', 'Write the tag of a table row.'), ['tr'], null, tag);
  sh('w-colspan', 'table', T('Ո՞ր ատրիբուտն է բջիջը տարածում մի քանի սյունակի վրա։', 'Which attribute makes a cell span several columns?'), ['colspan'], null);
  sh('w-password', 'forms', T('input-ի ո՞ր type-ն է թաքցնում գրվածը։ Գրեք միայն արժեքը։', 'Which input type hides what is typed? Write only the value.'), ['password'], null);
  sh('w-required', 'forms', T('Ո՞ր ատրիբուտն է դաշտը դարձնում պարտադիր։', 'Which attribute makes a field required?'), ['required'], null);
  sh('w-for', 'forms', T('label-ի ո՞ր ատրիբուտն է այն կապում input-ի id-ին։', 'Which attribute of label connects it to an input\'s id?'), ['for'], null);
  sh('w-nav', 'struct', T('Գրեք նավիգացիայի սեմանտիկ թեգը։', 'Write the semantic tag for navigation.'), ['nav'], null, tag);
  sh('w-link', 'struct', T('Ո՞ր թեգով են միացնում CSS ֆայլը։', 'Which tag connects a CSS file?'), ['link'], null, tag);
  sh('w-placeholder', 'forms', T('Ո՞ր ատրիբուտն է ցույց տալիս մոխրագույն հուշում դատարկ input-ում։', 'Which attribute shows a grey hint in an empty input?'), ['placeholder'], null);
  sh('w-resetbtn', 'forms', T('button-ի type-ի ո՞ր արժեքն է մաքրում ֆորման։', 'Which value of a button\'s type clears the form?'), ['reset'], null);
  sh('w-rows', 'forms', T('textarea-ի ո՞ր ատրիբուտն է տալիս տեսանելի տողերի քանակը։', 'Which textarea attribute sets the number of visible lines?'), ['rows'], null);
  sh('w-selected', 'forms', T('option-ի ո՞ր ատրիբուտն է այն դարձնում նախապես ընտրված։', 'Which option attribute makes it chosen from the start?'), ['selected'], null);
  sh('w-static', 'pos', T('Գրեք position-ի լռելյայն արժեքը։', 'Write the default value of position.'), ['static'], null);
  sh('w-padding', 'box', T('Ո՞ր հատկությունն է տալիս հեռավորությունը բովանդակության և եզրագծի միջև։', 'Which property sets the space between the content and the border?'), ['padding'], null);
  sh('w-bb', 'box', T('Գրեք ամբողջ հայտարարությունը, որ width-ը ներառի padding-ը և border-ը։', 'Write the whole declaration that makes width include padding and border.'), ['box-sizing: border-box;'], null,
    { hint: a => /border-box/.test(String(a)) && !/box-sizing/.test(String(a)) ? T('Արժեքը ճիշտ է, գրեք նաև հատկությունը՝ box-sizing:', 'The value is right; also write the property: box-sizing:') : null });
  sh('w-none', 'box', T('display-ի ո՞ր արժեքն է թաքցնում տարրը (տեղ չզբաղեցնելով)։', 'Which value of display hides the element (taking no space)?'), ['none'], null);
  sh('w-z', 'pos', T('Ո՞ր հատկությունն է որոշում, թե որ տարրը կլինի մյուսի վրա։', 'Which property decides which element is on top of another?'), ['z-index'], null);
  sh('w-content', 'sel', T('Ո՞ր հատկությունն է պարտադիր ::before-ի համար։', 'Which property is required for ::before?'), ['content'], null);
  sh('w-child', 'sel', T('Ո՞ր նշանն է ընտրում միայն անմիջական երեխաներին (div ? p)։', 'Which symbol picks only direct children (div ? p)?'), ['>'], null);
  sh('w-next', 'sel', T('Ո՞ր նշանն է ընտրում միայն անմիջապես հաջորդ հարևանին (h2 ? p)։', 'Which symbol picks only the very next sibling (h2 ? p)?'), ['+'], null);
  sh('w-all', 'sel', T('Ո՞ր նշանն է ընտրում հաջորդ բոլոր հարևաններին (h2 ? p)։', 'Which symbol picks all following siblings (h2 ? p)?'), ['~'], null);
  sh('w-hover', 'sel', T('Գրեք կեղծ դասը (pseudo-class), որը գործում է, երբ մկնիկը տարրի վրա է։', 'Write the pseudo-class that applies when the mouse is over the element.'), [':hover'], null,
    { hint: a => String(a).trim() === 'hover' ? T('Մի մոռացեք «:» նշանը։', 'Do not forget the ":".') : null });
  sh('w-transition', 'fx', T('Ո՞ր հատկությունն է փոփոխությունը դարձնում սահուն։', 'Which property makes a change smooth?'), ['transition'], null);
  sh('w-scale', 'fx', T('Գրեք transform-ի արժեքը, որը տարրը 2 անգամ մեծացնում է։', 'Write the transform value that makes the element 2 times bigger.'), ['scale(2)'], null);
  sh('w-keyframes', 'anim', T('Գրեք կանոնը (@…), որով սահմանում են անիմացիայի քայլերը։', 'Write the rule (@…) that defines the steps of an animation.'), ['@keyframes'], null,
    { hint: a => /keyframe\b/.test(String(a)) ? T('keyframes՝ s-ով։', 'keyframes, with an s.') : String(a).trim() === 'keyframes' ? T('Սկսեք @ նշանով։', 'Start with the @ sign.') : null });
  sh('w-rem', 'units', T('Ո՞ր միավորն է հաշվվում html-ի font-size-ից։', 'Which unit is relative to html\'s font-size?'), ['rem'], null);
  sh('w-infinite', 'anim', T('Ո՞ր բառն է անիմացիան կրկնում անվերջ։', 'Which word makes an animation repeat forever?'), ['infinite'], null);

  /* ======================= Read the code ======================= */
  const SIB = '<h2>Title</h2>\n<p>A</p>\n<p>B</p>\n<div>\n  <p>C</p>\n</div>';
  rd('r-plus', 'sel', T('CSS՝ h2 + p { color: red; }։ Ո՞ր տեքստերը կլինեն կարմիր։', 'CSS: h2 + p { color: red; }. Which texts turn red?'), SIB, 'html',
    [T('Միայն A', 'Only A'), T('A և B', 'A and B'), T('A, B և C', 'A, B and C'), T('Ոչ մեկը', 'None')], T('+ ՝ միայն անմիջապես հաջորդ p-ն։', '+ picks only the very next p.'));
  rd('r-tilde', 'sel', T('CSS՝ h2 ~ p { color: red; }։ Ո՞ր տեքստերը կլինեն կարմիր։', 'CSS: h2 ~ p { color: red; }. Which texts turn red?'), SIB, 'html',
    [T('A և B', 'A and B'), T('Միայն A', 'Only A'), T('A, B և C', 'A, B and C'), T('Միայն C', 'Only C')], T('C-ն div-ի մեջ է՝ h2-ի հարևանը չէ։', 'C is inside the div, so it is not a sibling of the h2.'));
  rd('r-child', 'sel', T('CSS՝ div > p { color: red; }։ Ո՞ր տեքստերը կլինեն կարմիր։', 'CSS: div > p { color: red; }. Which texts turn red?'), '<div>\n  <p>A</p>\n  <section>\n    <p>B</p>\n  </section>\n</div>', 'html',
    [T('Միայն A', 'Only A'), T('A և B', 'A and B'), T('Միայն B', 'Only B'), T('Ոչ մեկը', 'None')], T('B-ն div-ի թոռն է (section-ի մեջ)։ div p-ն կընտրեր երկուսն էլ։', 'B is a grandchild of the div (inside section). div p would pick both.'));
  rd('r-content', 'box', T('Ո՞րն է .box-ի ամբողջ լայնությունը էկրանին (margin-ը չհաշված)։', 'What is the full width of .box on screen (not counting margin)?'), '.box {\n  width: 200px;\n  padding: 20px;\n  border: 5px solid black;\n}', 'css',
    ['250px', '200px', '225px', '240px'], T('Լռելյայն content-box՝ 200 + 2·20 + 2·5 = 250px։', 'Default content-box: 200 + 2·20 + 2·5 = 250px.'));
  rd('r-border', 'box', T('Ո՞րն է .box-ի ամբողջ լայնությունը էկրանին։', 'What is the full width of .box on screen?'), '* { box-sizing: border-box; }\n.box {\n  width: 200px;\n  padding: 20px;\n  border: 5px solid black;\n}', 'css',
    ['200px', '250px', '150px', '240px'], T('border-box՝ padding-ը և border-ը width-ի ներսում են։', 'border-box: the padding and border are inside the width.'));
  rd('r-corner', 'pos', T('Որտե՞ղ կհայտնվի .badge-ը։', 'Where does .badge appear?'), '.card { position: relative; }\n.badge {\n  position: absolute;\n  top: 0;\n  right: 0;\n}', 'css',
    [T('.card-ի վերին աջ անկյունում', 'In the top right corner of .card'), T('Էջի վերին աջ անկյունում', 'In the top right corner of the page'), T('.card-ի վերին ձախ անկյունում', 'In the top left corner of .card'), T('Իր սովորական տեղում', 'At its normal place')],
    T('absolute-ը դիրքավորվում է relative ծնողի նկատմամբ։', 'absolute is placed relative to the relative parent.'));
  rd('r-hover', 'fx', T('Ի՞նչ կլինի, երբ մկնիկը տանենք կոճակի վրա։', 'What happens when the mouse goes over the button?'), '.btn {\n  background: blue;\n  transition: 0.3s;\n}\n.btn:hover {\n  background: red;\n}', 'css',
    [T('0.3 վայրկյանում սահուն կդառնա կարմիր', 'It turns red smoothly over 0.3 seconds'), T('Անմիջապես կդառնա կարմիր', 'It turns red at once'), T('Կմնա կապույտ', 'It stays blue'), T('Կդառնա կարմիր 3 վայրկյանում', 'It turns red over 3 seconds')], null);
  rd('r-spinner', 'anim', T('Ի՞նչ կերևա էկրանին (տարրը ունի երկու class-ն էլ՝ circle animation)։', 'What shows on the screen (the element has both classes: circle animation)?'), '.circle {\n  width: 100px;\n  height: 100px;\n  border: 5px solid red;\n  border-bottom-color: transparent;\n  border-radius: 50%;\n}\n.animation {\n  animation: loading 1s 0s linear infinite;\n}\n@keyframes loading {\n  from { transform: rotateZ(0deg); }\n  to { transform: rotateZ(360deg); }\n}', 'css',
    [T('Կարմիր օղակ՝ ներքևի մասը բաց, անվերջ պտտվող (loader)', 'A red ring with its bottom open, spinning forever (a loader)'), T('Կարմիր քառակուսի, որը մեկ անգամ պտտվում է', 'A red square that turns once'), T('Կարմիր շրջան, որը մեծանում է', 'A red circle that grows'), T('Ոչինչ, քանի որ 0s է', 'Nothing, because of 0s')],
    T('border-radius: 50%՝ շրջան, transparent ներքևի եզր՝ բացվածք, 360deg / 1s / infinite՝ անվերջ պտույտ։', 'border-radius: 50% = circle, transparent bottom border = a gap, 360deg / 1s / infinite = endless spin.'));
  rd('r-toggle', 'anim', T('Կոճակը կանչում է այս ֆունկցիան։ Ի՞նչ է կատարվում ամեն սեղմելիս, եթե .animation-ը պտտում է տարրը։', 'The button calls this function. What happens on each click if .animation spins the element?'), '<div class="circle" id="toAnim"></div>\n<button onclick="load()">start/stop</button>\n<script>\n  function load() {\n    document.getElementById("toAnim").classList.toggle("animation");\n  }\n</script>', 'html',
    [T('Պտույտը միանում է, հաջորդ սեղմելիս՝ անջատվում', 'The spinning starts, and the next click stops it'), T('Ամեն սեղմելիս ավելի արագ է պտտվում', 'Each click makes it spin faster'), T('Միայն մեկ անգամ է միանում', 'It starts only once'), T('Տարրը ջնջվում է', 'The element is deleted')],
    T('toggle՝ class-ը կա՞ → հանում է, չկա՞ → ավելացնում։', 'toggle: if the class is there it is removed, if not it is added.'));
  rd('r-label', 'forms', T('Ի՞նչ կլինի «Email» բառին սեղմելիս։', 'What happens when you click the word "Email"?'), '<label for="mail">Email</label>\n<input id="email" type="email">', 'html',
    [T('Ոչինչ. for-ը և id-ն չեն համընկնում', 'Nothing: for and id do not match'), T('Կուրսորը կանցնի դաշտ', 'The cursor goes into the field'), T('Ֆորման կուղարկվի', 'The form is sent'), T('Դաշտը կմաքրվի', 'The field is cleared')], T('for="mail", իսկ id="email"։', 'for="mail" but id="email".'));
  rd('r-radio', 'forms', T('Քանի՞ տարբերակ կարելի է նշել միաժամանակ։', 'How many options can be chosen at the same time?'), '<input type="radio" name="size"> S\n<input type="radio" name="size"> M\n<input type="radio" name="color"> Red', 'html',
    [T('2՝ մեկը size-ից, մեկը color-ից', '2: one from size, one from color'), T('1', '1'), T('3', '3'), T('0', '0')], T('Ամեն name՝ առանձին խումբ։', 'Each name is its own group.'));
  rd('r-colspan', 'table', T('Ինչպե՞ս կերևա երկրորդ տողը։', 'How does the second row look?'), '<table border="2">\n  <tr>\n    <th>name</th>\n    <th>name</th>\n  </tr>\n  <tr>\n    <td colspan="2">adwdaw</td>\n  </tr>\n</table>', 'html',
    [T('Մեկ բջիջ՝ երկու սյունակի լայնությամբ', 'One cell as wide as two columns'), T('Երկու բջիջ', 'Two cells'), T('Մեկ բջիջ՝ երկու տողի բարձրությամբ', 'One cell two rows tall'), T('Աղյուսակը կկոտրվի', 'The table breaks')], null);
  rd('r-em', 'units', T('Ո՞րն է span-ի տառաչափը։', 'What is the span\'s font size?'), 'p { font-size: 20px; }\nspan { font-size: 2em; }\n/* <p>Hello <span>world</span></p> */', 'css',
    ['40px', '32px', '20px', '2px'], T('em՝ ծնողի (p) տառաչափից. 2 × 20 = 40px։', 'em uses the parent\'s (p) font size: 2 × 20 = 40px.'));
  rd('r-rem', 'units', T('Ո՞րն է h1-ի տառաչափը։', 'What is the h1\'s font size?'), 'html { font-size: 16px; }\nsection { font-size: 30px; }\nh1 { font-size: 2rem; }\n/* <section><h1>Hi</h1></section> */', 'css',
    ['32px', '60px', '16px', '2px'], T('rem՝ միշտ html-ից. 2 × 16 = 32px (section-ի 30px-ը չի ազդում)։', 'rem always uses html: 2 × 16 = 32px (section\'s 30px does not matter).'));
  rd('r-flex', 'box', T('Ինչպե՞ս կդասավորվեն երեք .item-ները։', 'How are the three .item elements placed?'), '.row { display: flex; }\n/* <div class="row">\n     <div class="item">1</div>\n     <div class="item">2</div>\n     <div class="item">3</div>\n   </div> */', 'css',
    [T('Կողք կողքի՝ 1 2 3', 'Side by side: 1 2 3'), T('Իրար տակ', 'One under another'), T('Իրար վրա', 'On top of each other'), T('Չեն երևա', 'Not shown')], null);
  rd('r-submit', 'forms', T('Ի՞նչ կանի «Save» կոճակը սեղմելիս։', 'What does the "Save" button do when clicked?'), '<form action="/save">\n  <input name="city" required>\n  <button>Save</button>\n</form>', 'html',
    [T('Կուղարկի ֆորման (եթե city-ն լրացված է)', 'Sends the form (if city is filled in)'), T('Ոչինչ, type չունի', 'Nothing, it has no type'), T('Կմաքրի ֆորման', 'Clears the form'), T('Կուղարկի նույնիսկ դատարկ', 'Sends it even when empty')],
    T('Ֆորմայի մեջ type-ը լռելյայն submit է, իսկ required-ը արգելում է դատարկ ուղարկելը։', 'In a form the type is submit by default, and required stops an empty send.'));

  /* ======================= Write HTML/CSS ======================= */
  build('k-login', 'forms', T('Գրեք մուտքի ֆորմա. «Email» label՝ կապված email դաշտին (for/id), գաղտնաբառի դաշտ, երկուսն էլ պարտադիր, և «Log in» ուղարկելու կոճակ։', 'Write a login form: an "Email" label connected to an email field (for/id), a password field, both required, and a "Log in" submit button.'),
    '<form>\n  <label for="email">Email</label>\n  <input type="email" id="email" name="email" placeholder="you@mail.com" required>\n\n  <label for="pass">Password</label>\n  <input type="password" id="pass" name="pass" required>\n\n  <button type="submit">Log in</button>\n</form>',
    T('Ստուգեք՝ for = id, type="email" և type="password", required երկուսի վրա, button type="submit" (կամ առանց type)։', 'Check: for = id, type="email" and type="password", required on both, button type="submit" (or no type).'));
  build('k-skeleton', 'struct', T('Գրեք էջի կմախքը՝ header (մեջը nav՝ 3 հղումով), main՝ երկու section-ով (յուրաքանչյուրում h2 և p), footer։', 'Write the page skeleton: header (with a nav of 3 links), main with two sections (each with an h2 and a p), footer.'),
    '<header>\n  <nav>\n    <a href="#">Home</a>\n    <a href="#about">About</a>\n    <a href="#contact">Contact</a>\n  </nav>\n</header>\n<main>\n  <section id="about">\n    <h2>About</h2>\n    <p>Who we are.</p>\n  </section>\n  <section id="contact">\n    <h2>Contact</h2>\n    <p>How to reach us.</p>\n  </section>\n</main>\n<footer>\n  <p>© 2026</p>\n</footer>',
    T('Կարևորը՝ սեմանտիկ թեգերը ճիշտ հերթականությամբ և ներդրվածությամբ։', 'What matters: the semantic tags in the right order and nesting.'));
  build('k-table', 'table', T('Գրեք border="2"-ով աղյուսակ. առաջին տողում երկու վերնագրի բջիջ (Name, Grade), երկրորդում՝ մեկ բջիջ, որը զբաղեցնում է երկու սյունակը։', 'Write a table with border="2": the first row has two header cells (Name, Grade), the second one cell that spans both columns.'),
    '<table border="2">\n  <tr>\n    <th>Name</th>\n    <th>Grade</th>\n  </tr>\n  <tr>\n    <td colspan="2">No results yet</td>\n  </tr>\n</table>', null);
  build('k-card', 'fx', T('Գրեք .card՝ ստվերով (box-shadow), որը մկնիկը վրան տանելիս սահուն (0.3s) բարձրանում է 5px և ստվերը մեծանում է։', 'Write a .card with a box-shadow that, on hover, smoothly (0.3s) moves up 5px and its shadow grows.'),
    '<style>\n  .card {\n    width: 200px;\n    padding: 20px;\n    border-radius: 8px;\n    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);\n    transition: 0.3s;\n  }\n  .card:hover {\n    transform: translateY(-5px);\n    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3);\n  }\n</style>\n<div class="card">Hover me</div>',
    T('translateY(-5px)՝ վերև (բացասական Y)։ transition-ը գրվում է հիմնական .card-ի վրա, ոչ թե :hover-ում, որ հետ գալն էլ սահուն լինի։', 'translateY(-5px) moves up (negative Y). The transition goes on .card itself, not in :hover, so the way back is smooth too.'));
  build('k-spinner', 'anim', T('Գրեք loader. 60px շրջան, 6px կապույտ եզրագիծ, որի վերին մասը թափանցիկ է, անվերջ պտտվում է՝ մեկ պտույտը 1 վայրկյանում, հավասար արագությամբ։', 'Write a loader: a 60px circle with a 6px blue border whose top part is transparent, spinning forever, one turn per second, at an even speed.'),
    '<style>\n  .loader {\n    width: 60px;\n    height: 60px;\n    border: 6px solid blue;\n    border-top-color: transparent;\n    border-radius: 50%;\n    animation: spin 1s linear infinite;\n  }\n  @keyframes spin {\n    from { transform: rotate(0deg); }\n    to { transform: rotate(360deg); }\n  }\n</style>\n<div class="loader"></div>',
    T('Ստուգեք՝ border-radius: 50%, transparent եզր, @keyframes (s-ով), linear infinite։', 'Check: border-radius: 50%, a transparent side, @keyframes (with s), linear infinite.'));
  build('k-select', 'forms', T('Գրեք պարտադիր select՝ «Ընտրեք խումբը» տարբերակով, որը երևում է սկզբում, բայց ընտրել և ցանկում տեսնել չի լինում, և 10A, 10B, 10C տարբերակներ։', 'Write a required select with a "Choose a group" option that shows at first but cannot be picked or seen in the list, and options 10A, 10B, 10C.'),
    '<select name="group" required>\n  <option value="" selected disabled hidden>Choose a group</option>\n  <option value="10A">10A</option>\n  <option value="10B">10B</option>\n  <option value="10C">10C</option>\n</select>',
    T('selected՝ երևում է սկզբում, disabled՝ չի ընտրվում, hidden՝ ցանկում չկա, value=""՝ որ required-ը աշխատի։', 'selected: shown first; disabled: cannot be picked; hidden: not in the list; value="" so required works.'));
  build('k-badge', 'pos', T('Գրեք .card՝ «NEW» նշանով (.badge) քարտի վերին աջ անկյունում։', 'Write a .card with a "NEW" badge (.badge) in the card\'s top right corner.'),
    '<style>\n  .card {\n    position: relative;\n    width: 220px;\n    height: 120px;\n    border: 1px solid #ccc;\n  }\n  .badge {\n    position: absolute;\n    top: 8px;\n    right: 8px;\n    padding: 2px 8px;\n    background: crimson;\n    color: white;\n  }\n</style>\n<div class="card">\n  <span class="badge">NEW</span>\n  Product\n</div>',
    T('Կարևորը՝ ծնողին relative, նշանին absolute + top/right։', 'What matters: relative on the parent, absolute + top/right on the badge.'));

  /* ---------- lessons ---------- */
  const GUIDE = {
    struct: { eli5: T('HTML էջը տուն է. <head>-ը փաստաթղթերն են (անուն, ոճ), <body>-ն՝ սենյակները, որոնք տեսնում են հյուրերը։ Սեմանտիկ թեգերը սենյակների ցուցանակներն են՝ «խոհանոց», «ննջասենյակ»։', 'An HTML page is a house: <head> is the paperwork (name, style), <body> the rooms guests see. Semantic tags are the room signs: "kitchen", "bedroom".'),
      formal: [T('html → head + body։ head → link (CSS, տառատեսակ), title, meta։', 'html → head + body. head → link (CSS, fonts), title, meta.'), T('body → header, main, footer։ main → section (և article)։ Նավիգացիան՝ nav։', 'body → header, main, footer. main → section (and article). Navigation: nav.'), T('Սեմանտիկ՝ nav, header, main, footer, section, article, form, table, h1, a։ Ոչ սեմանտիկ՝ div, span։', 'Semantic: nav, header, main, footer, section, article, form, table, h1, a. Not semantic: div, span.'), T('<meta charset="UTF-8">՝ տառերը, <meta name="viewport" …>՝ հեռախոսը։', '<meta charset="UTF-8"> for the letters, <meta name="viewport" …> for phones.')],
      code: '<!doctype html>\n<html lang="hy">\n  <head>\n    <meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>My site</title>\n    <link rel="stylesheet" href="style.css">\n  </head>\n  <body>\n    <header><nav><a href="#">Home</a></nav></header>\n    <main>\n      <section><h1>Hello</h1></section>\n    </main>\n    <footer>© 2026</footer>\n  </body>\n</html>', lang: 'html',
      traps: [T('<link>-ը CSS է միացնում, տեսանելի հղումը <a>-ն է։', '<link> connects CSS; a visible link is <a>.'), T('<header>-ը (էջի վերին մաս) և <head>-ը (տեղեկություն) տարբեր բաներ են։', '<header> (top of the page) and <head> (information) are different things.')] },
    text: { eli5: T('Վերնագրերը գրքի գլուխների պես են. h1-ը գրքի անունն է (մեկ հատ), h2-ը՝ գլուխները, h3-ը՝ ենթագլուխները։', 'Headings are like a book: h1 is the book title (one), h2 the chapters, h3 the sub-chapters.'),
      formal: [T('h1 … h6՝ h1 ամենամեծը, h6 ամենափոքրը. մեկ էջում մեկ h1։', 'h1 … h6: h1 the biggest, h6 the smallest; one h1 per page.'), T('block (p, div, h1, section)՝ նոր տողից, ամբողջ լայնությամբ։ inline (span, a, strong)՝ տողի մեջ։', 'block (p, div, h1, section): new line, full width. inline (span, a, strong): inside the line.'), T('<a href="...">՝ գնալ այլ հասցե։ <button>՝ գործողություն։', '<a href="...">: go to another address. <button>: an action.')],
      code: '<h1>Shop</h1>\n<h2>Phones</h2>\n<p>Price: <span class="price">300$</span></p>\n<a href="phones.html">See all</a>', lang: 'html',
      traps: [T('Մեծ տառի համար h1 չընտրեք. չափը CSS-ի գործն է, վերնագիրը՝ իմաստի։', 'Do not pick h1 just for big text: size is CSS\'s job, a heading is about meaning.')] },
    forms: { eli5: T('Ֆորման թղթե հայտի պես է. label-ը դաշտի անունն է, input-ը՝ դատարկ տեղը, button-ը՝ «Ուղարկել»։', 'A form is like a paper application: the label is the field\'s name, the input the blank, the button "Send".'),
      formal: [T('input type՝ text, email, password, tel, number, date, file, radio, checkbox։ Ատրիբուտներ՝ name, value, placeholder, required, disabled, pattern։', 'input type: text, email, password, tel, number, date, file, radio, checkbox. Attributes: name, value, placeholder, required, disabled, pattern.'), T('label for="X" ↔ input id="X"։ Կամ input-ը դնել label-ի ներս (առանց for)։', 'label for="X" ↔ input id="X". Or put the input inside the label (no for).'), T('button type՝ submit (ֆորմայում լռելյայն), button (ոչինչ), reset (մաքրել)։ disabled՝ անջատված։', 'button type: submit (the default in a form), button (nothing), reset (clear). disabled: switched off.'), T('textarea՝ cols, rows, CSS resize: vertical / horizontal / none։', 'textarea: cols, rows; CSS resize: vertical / horizontal / none.'), T('select → option՝ selected, disabled, hidden։ radio-ները խմբավորվում են նույն name-ով։', 'select → option: selected, disabled, hidden. Radios group by the same name.')],
      code: '<form>\n  <label for="name">Name</label>\n  <input id="name" name="name" type="text" required>\n\n  <label><input type="checkbox" name="news"> Send me news</label>\n\n  <select name="group" required>\n    <option value="" selected disabled hidden>Choose…</option>\n    <option>10C</option>\n  </select>\n\n  <textarea name="msg" cols="30" rows="4"></textarea>\n  <button type="submit">Send</button>\n  <button type="reset">Clear</button>\n</form>', lang: 'html',
      traps: [T('label-ի for-ը կապվում է id-ին, ոչ թե name-ին։', 'A label\'s for matches the id, not the name.'), T('Ֆորմայի մեջ type չունեցող կոճակը ուղարկում է ֆորման։', 'A button with no type inside a form submits it.'), T('type="phone" չկա՝ tel։', 'There is no type="phone": it is tel.')] },
    table: { eli5: T('Աղյուսակը տողերից է (tr), տողերը՝ բջիջներից (td, վերնագրի համար՝ th)։', 'A table is made of rows (tr), and rows of cells (td, or th for a header).'),
      formal: [T('table → tr → th / td։', 'table → tr → th / td.'), T('colspan="2"՝ բջիջը երկու սյունակի լայնությամբ, rowspan="2"՝ երկու տողի բարձրությամբ։', 'colspan="2": a cell two columns wide; rowspan="2": two rows tall.'), T('border="2"՝ եզրագծեր (CSS-ում՝ border td, th-ի վրա)։', 'border="2": borders (in CSS: border on td, th).')],
      code: '<table border="2">\n  <tr>\n    <th>name</th>\n    <th>name</th>\n  </tr>\n  <tr>\n    <td colspan="2">one wide cell</td>\n  </tr>\n</table>', lang: 'html',
      traps: [T('colspan-ը սյունակների համար է (հորիզոնական), rowspan-ը՝ տողերի (ուղղահայաց)։', 'colspan is for columns (across), rowspan for rows (down).')] },
    sel: { eli5: T('Սելեկտորը հասցե է՝ «ո՞ր տարրերին» է վերաբերում կանոնը։', 'A selector is an address: which elements the rule is for.'),
      formal: [T('.class, #id, tag, * (բոլորը)։ Մի քանի class՝ class="texts info"։ h2.title՝ h2, որը ունի title class։', '.class, #id, tag, * (everything). Several classes: class="texts info". h2.title: an h2 that has the class title.'), T('h2 + p՝ անմիջապես հաջորդ մեկ p-ն։ h2 ~ p՝ հաջորդ բոլոր p-երը նույն ծնողում։', 'h2 + p: the one p right after. h2 ~ p: all following p in the same parent.'), T('div > p՝ միայն երեխաները։ div p՝ բոլոր խորությունները։', 'div > p: children only. div p: any depth.'), T(':hover՝ մկնիկը վրան է, :focus՝ ընտրված է։ ::before / ::after՝ content: "" պարտադիր։', ':hover: the mouse is over it, :focus: it is selected. ::before / ::after need content: "".')],
      code: '.texts { font-family: "Poppins", sans-serif; }\n.title { font-weight: 700; }\nh2.title { font-size: 32px; }\nh2 + p { color: gray; }\n.btn:hover { background: navy; }\n.btn::before { content: "→ "; }', lang: 'css',
      traps: [T('h2.title (առանց բացատի) ≠ h2 .title (բացատով՝ .title-ը h2-ի ներսում)։', 'h2.title (no space) ≠ h2 .title (with a space: a .title inside an h2).'), T('+-ը միայն ՄԵԿ տարր է ընտրում։', '+ picks only ONE element.')] },
    box: { eli5: T('Ամեն տարր տուփ է. բովանդակություն → padding (ներսի փափուկ շերտ) → border (պատ) → margin (տարածություն հարևանների հետ)։', 'Every element is a box: content → padding (soft inside layer) → border (the wall) → margin (space to the neighbours).'),
      formal: [T('Reset՝ * { margin: 0; padding: 0; box-sizing: border-box; }։', 'Reset: * { margin: 0; padding: 0; box-sizing: border-box; }.'), T('content-box (լռելյայն)՝ իրական լայնություն = width + padding + border։ border-box՝ = width։', 'content-box (default): real width = width + padding + border. border-box: = width.'), T('display՝ block, inline, inline-block, flex, inline-flex, grid, none։', 'display: block, inline, inline-block, flex, inline-flex, grid, none.'), T('inline-ի վրա width/height չեն գործում։ flex՝ երեխաները մեկ տողով։', 'width/height do not work on inline. flex: children in one row.')],
      code: '* {\n  margin: 0;\n  padding: 0;\n  box-sizing: border-box;\n}\n.row { display: flex; gap: 12px; }\n.tag { display: inline-block; padding: 4px 8px; }', lang: 'css',
      traps: [T('display: none ≠ visibility: hidden (երկրորդը տեղը պահում է)։', 'display: none ≠ visibility: hidden (the second keeps its space).')] },
    pos: { eli5: T('static՝ բոլորը շարքում են կանգնած։ relative՝ քայլ ես անում քո տեղից։ absolute՝ թռնում ես ու կանգնում «relative» ծնողի նշած տեղում։ fixed՝ կպած ես էկրանի ապակուն։', 'static: everyone stands in line. relative: you step away from your spot. absolute: you jump to a spot measured from the "relative" parent. fixed: you are stuck to the screen glass.'),
      formal: [T('position՝ static (լռելյայն), relative, absolute, fixed, sticky։', 'position: static (default), relative, absolute, fixed, sticky.'), T('absolute՝ մոտակա ոչ static ծնողի նկատմամբ → ծնողին position: relative։', 'absolute: relative to the nearest non-static ancestor → give the parent position: relative.'), T('fixed՝ էկրանի նկատմամբ, sticky՝ սովորական, մինչև scroll-ով հասնի top-ին։', 'fixed: relative to the screen; sticky: normal until scrolling reaches top.'), T('z-index՝ մեծը վերևում. աշխատում է position ունեցող (ոչ static) տարրերի վրա։', 'z-index: bigger is on top; works on positioned (non-static) elements.')],
      code: '.card { position: relative; }\n.badge { position: absolute; top: 8px; right: 8px; z-index: 2; }\n.menu { position: sticky; top: 0; }\n.to-top { position: fixed; bottom: 16px; right: 16px; }', lang: 'css',
      traps: [T('Նշումներում «z-index: 0 (default)»՝ իրականում լռելյայն արժեքը auto է (գործնականում նման է 0-ի)։', 'The notes say "z-index: 0 (default)": the real default is auto (in practice it behaves much like 0).'), T('top: 10px-ը տարրը իջեցնում է, ոչ թե բարձրացնում։', 'top: 10px moves the element down, not up.')] },
    fx: { eli5: T('transition-ը ասում է «փոխվիր դանդաղ», transform-ը՝ «տեղափոխվիր, պտտվիր, մեծացիր», box-shadow-ը՝ ստվեր։', 'transition says "change slowly", transform says "move, turn, grow", box-shadow draws a shadow.'),
      formal: [T('transition: 0.3s (= 300ms = .3s)։ Գրեք հիմնական կանոնում, ոչ թե :hover-ում։', 'transition: 0.3s (= 300ms = .3s). Put it on the main rule, not in :hover.'), T('transform՝ translate(X, Y) / translateX / translateY, rotate(90deg) = rotateZ(90deg), scale(1.5)։', 'transform: translate(X, Y) / translateX / translateY, rotate(90deg) = rotateZ(90deg), scale(1.5).'), T('box-shadow: [inset] X Y blur spread color։', 'box-shadow: [inset] X Y blur spread colour.')],
      code: '.btn {\n  background: navy;\n  transition: 0.3s;\n}\n.btn:hover {\n  transform: scale(1.1) rotate(3deg);\n  box-shadow: 0 6px 12px 0 rgba(0, 0, 0, 0.3);\n}', lang: 'css',
      traps: [T('Մի քանի transform՝ մեկ տողով (transform: scale(1.1) rotate(3deg)). երկու առանձին transform տող գրելիս երկրորդը փոխարինում է առաջինին։', 'Several transforms go on one line (transform: scale(1.1) rotate(3deg)); a second transform line replaces the first.')] },
    anim: { eli5: T('@keyframes-ը մուլտֆիլմի նկարներն են (սկիզբ, մեջտեղ, վերջ), animation-ը՝ «ցույց տուր այդ մուլտը այսքան արագ, այսքան անգամ»։', '@keyframes are the cartoon\'s drawings (start, middle, end); animation says "play that cartoon this fast, this many times".'),
      formal: [T('animation: անուն տևողություն ուշացում արագության-կոր քանակ՝ animation: loading 1s 0s linear infinite;։', 'animation: name duration delay timing count: animation: loading 1s 0s linear infinite;.'), T('@keyframes անուն { from {…} to {…} } կամ 0% {…} 50% {…} 100% {…}։', '@keyframes name { from {…} to {…} } or 0% {…} 50% {…} 100% {…}.'), T('JS-ով միացնել/անջատել՝ element.classList.toggle("animation")։', 'Switch it on/off with JS: element.classList.toggle("animation").')],
      code: '.circle {\n  width: 100px;\n  height: 100px;\n  border: 5px solid red;\n  border-bottom-color: transparent;\n  border-radius: 50%;\n}\n.animation { animation: loading 1s 0s linear infinite; }\n@keyframes loading {\n  from { transform: rotateZ(0deg); }\n  to { transform: rotateZ(360deg); }\n}', lang: 'css',
      traps: [T('@keyframes՝ s-ով (նշումներում՝ @keyframe)։ Քայլերը՝ 0%, ոչ թե պարզապես 0։', '@keyframes with an s (the notes say @keyframe). Steps are 0%, not just 0.'), T('Առաջին ժամանակը տևողությունն է, երկրորդը՝ ուշացումը։', 'The first time is the duration, the second the delay.')] },
    units: { eli5: T('px՝ ֆիքսված քանոն։ rem՝ «էջի հիմնական տառի» չափով, em՝ «իմ ծնողի տառի» չափով, vw/dvh՝ էկրանի չափով։', 'px is a fixed ruler. rem is "the page\'s main letter" size, em "my parent\'s letter" size, vw/dvh the screen size.'),
      formal: [T('rem՝ html-ի font-size (լռելյայն 16px)։ em՝ տարրի (font-size-ի համար՝ ծնողի) font-size։', 'rem: html\'s font-size (16px by default). em: the element\'s font-size (for font-size: the parent\'s).'), T('vw՝ պատուհանի լայնության 1%, dvh՝ հեռախոսում իրական տեսանելի բարձրության 1%։', 'vw: 1% of the window width; dvh: 1% of the really visible height on a phone.'), T('clamp(MIN, ՑԱՆԿԱԼԻ, MAX), aspect-ratio: 16 / 9։', 'clamp(MIN, PREFERRED, MAX), aspect-ratio: 16 / 9.'), T('@font-face՝ սեփական տառատեսակ. font-family: "Poppins", sans-serif;՝ վերջինը պահեստային է։', '@font-face: your own font. font-family: "Poppins", sans-serif; the last one is the fallback.')],
      code: '@font-face {\n  font-family: "MyFont";\n  src: url("myfont.woff2");\n}\nbody { font-family: "MyFont", sans-serif; }\nh1 { font-size: clamp(1.5rem, 4vw, 3rem); }\n.hero { height: 100dvh; }\n.video { aspect-ratio: 16 / 9; }', lang: 'css',
      traps: [T('sans-serif (ոչ san-serif)։', 'sans-serif (not san-serif).'), T('em-ը բազմապատկվում է ներդրված տարրերում. rem-ը՝ ոչ։', 'em multiplies in nested elements; rem does not.')] }
  };

  /* ---------- the paper (OUR estimate: the teacher gave the topics, not the format) ---------- */
  const SECTIONS = [
    { id: 'mch', label: T('Մաս A · HTML (ընտրովի պատասխան)', 'Part A · HTML (multiple choice)'), n: 6, each: '4' },
    { id: 'mcc', label: T('Մաս B · CSS (ընտրովի պատասխան)', 'Part B · CSS (multiple choice)'), n: 6, each: '4' },
    { id: 'short', label: T('Մաս C · Գրեք թեգը կամ հատկությունը', 'Part C · Write the tag or property'), n: 6, each: '3' },
    { id: 'read', label: T('Մաս D · Կարդացեք կոդը', 'Part D · Read the code'), n: 2, each: '7' },
    { id: 'build', label: T('Մաս E · Գրեք HTML/CSS', 'Part E · Write HTML/CSS'), n: 1, each: '20' }
  ];
  const PTS = { mch: 4, mcc: 4, short: 3, read: 7, build: 20 };
  const TOTAL = 100, MINUTES = 90;   // every exam is 90 minutes (the user, 19 Dec)
  const byId = {}; ALL.forEach(q => { if (byId[q.id]) throw new Error('web: duplicate id ' + q.id); byId[q.id] = q; });
  const inTopic = tp => ALL.filter(q => q.topic === tp);
  function ready(q, pts, r) {
    const c = Object.assign({}, q, { pts });
    if (q.type === 'mc') { const order = ACP.shuffle(q.o.map((o, i) => i), r); c.o = order.map(i => q.o[i]); c.a = order.indexOf(q.a); }
    return c;
  }
  /* n questions from a list, spread over as many topics as possible */
  function spread(list, n, r) {
    const by = {}; ACP.shuffle(list, r).forEach(q => { (by[q.topic] = by[q.topic] || []).push(q); });
    const keys = ACP.shuffle(Object.keys(by), r); const out = [];
    while (out.length < n && keys.some(k => by[k].length)) keys.forEach(k => { if (out.length < n && by[k].length) out.push(by[k].shift()); });
    return out;
  }
  function paper(seed) {
    const r = ACP.rng(seed); const out = [];
    SECTIONS.forEach(s => spread(ALL.filter(q => q.section === s.id), s.n, r).forEach(q => out.push(ready(q, PTS[s.id], r))));
    if (out.length !== 21 || Math.abs(out.reduce((a, q) => a + q.pts, 0) - TOTAL) > 1e-9) throw new Error('web paper: wrong structure');
    return out;
  }
  function practice(ids, seed) {
    const r = ACP.rng(seed || 1);
    const qs = ACP.shuffle(ids.map(id => byId[id]).filter(Boolean), r);
    const pts = 100 / Math.max(1, qs.length);
    return qs.map(q => ready(q, pts, r));
  }
  /* flashcards: questions with one short right answer */
  function cards() {
    return ALL.filter(q => q.type === 'mc' && q.section !== 'read' || q.type === 'short').map(q => ({ id: 'web:' + q.id, topic: q.topic,
      front: `<p>${ACP.rich(ACP.L(q.q))}</p>`,
      back: `<p class="card-ans"><code>${ACP.esc(q.type === 'mc' ? ACP.L(q.o[q.a]) : q.accept[0])}</code></p>${q.why ? `<p class="card-why">${ACP.rich(ACP.L(q.why))}</p>` : ''}` }));
  }
  ACP.registerBank('web', { TOPICS, CHAPTERS, GUIDE, SECTIONS, TOTAL, MINUTES, PTS, ALL, byId, inTopic, paper, practice, cards, norm });
})();
