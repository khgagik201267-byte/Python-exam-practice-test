/* Interface text in Armenian (default) and English. Question banks carry their own text.
   Use ACP.t('key', {var: value}); data fields that have {hy, en} go through ACP.L(). */
(function () {
  const STR = {
    hy: {
      appName: 'ACT Practise',
      appSub: 'Ամփոփիչ քննությունների փորձնական տարբերակներ',
      navHome: 'Գլխավոր', navSettings: 'Կարգավորումներ',
      langSwitch: 'English', langSwitchLabel: 'Switch to English',
      themeSystem: 'Համակարգի', themeLight: 'Լուսավոր', themeDark: 'Մուգ', themeLabel: 'Գունային ռեժիմ',
      skip: 'Անցնել բովանդակությանը',
      footer: 'Առաջընթացը պահվում է միայն այս սարքում։ Տեղափոխելու համար օգտվիր Կարգավորումների «Արտահանել» կոճակից։',

      homeTitle: 'Ամփոփիչ քննություններ',
      finalsLeft: 'Ամփոփիչ քննությունները՝ դեկտեմբերի 25–29։ Մնաց {n} օր։',
      finalsToday: 'Ամփոփիչ քննությունները սկսվում են այսօր։ Հաջողություն։',
      finalsNow: 'Ամփոփիչ քննություններն ընթացքի մեջ են։',
      finalsOver: 'Ամփոփիչ քննություններն ավարտվել են։',
      candidate: 'Ուսանողի անուն, ազգանուն', candidatePh: 'Օրինակ՝ Անի Սարգսյան',
      pickTitle: 'Ընտրիր քո առարկաները',
      pickLead: 'Միացրու այն առարկաները, որոնց պատրաստվում ես։ Ընտրությունը կարող ես փոխել ցանկացած պահի։',
      pickDone: 'Պատրաստ է', pickNone: 'Ընտրիր առնվազն մեկ առարկա։',
      myClasses: 'Իմ առարկաները', editClasses: 'Փոխել առարկաները',
      colSubject: 'Առարկա', colCategory: 'Կատեգորիա', colFormat: 'Ձևաչափ', colBest: 'Լավագույն', colDate: 'Ամսաթիվ', colVariant: 'Տարբերակ', colScore: 'Միավոր',
      open: 'Բացել', opensLater: 'Շուտով', availableLater: 'Այս առարկան կավելացվի շուտով։',
      catCore: 'Core · կշիռ 3', catPrimary: 'Primary · կշիռ 2', catApplied: 'Applied · կշիռ 1',
      recent: 'Վերջին արդյունքները', recentEmpty: 'Դեռ արդյունք չկա։ Բացիր առարկան և սկսիր որևէ տարբերակ։',
      variantN: 'Տարբերակ {v}', practiceSet: 'Արագ վարժանք',

      fmtExam: '{n} տարբերակ · {q} հարց · 100 միավոր · {m} րոպե',
      structure: 'Թեստի կառուցվածքը', colQuestions: 'Հարցեր', colType: 'Տեսակ', colPoints: 'Միավոր', total: 'Ընդամենը',
      mode: 'Ռեժիմ', modeExam: 'Քննություն', modeExamHint: 'Արդյունքը՝ հանձնելուց հետո',
      modePractice: 'Վարժանք', modePracticeHint: 'Ամեն հարց կարող ես ստուգել անմիջապես',
      chooseVariant: 'Ընտրիր տարբերակը', inProgress: 'ընթացքում', bestShort: 'լավագույն',
      topics: 'Թեմաներ', back: 'Հետ',

      answered: '{a}/{n} պատասխանված', timeLeft: 'Մնացած ժամանակ', submit: 'Հանձնել',
      confirmSubmit: '{n} հարց անպատասխան է։ Հանձնե՞լ այնուամենայնիվ։', confirmYes: 'Այո, հանձնել', confirmNo: 'Շարունակել լուծել',
      candidateLine: 'Ուսանող', dateLine: 'Ամսաթիվ', maxPoints: 'Առավելագույնը',
      instrExam: 'Պատասխանիր բոլոր հարցերին։ Ժամանակի ավարտին պատասխաններն ուղարկվում են ինքնաշխատ։ Արդյունքը կտեսնես հանձնելուց հետո։',
      instrPractice: 'Վարժանքի ռեժիմ․ ամեն հարցի տակ սեղմիր «Ստուգել»՝ արդյունքն ու բացատրությունն անմիջապես տեսնելու համար։',
      pts: '{p} միավոր', check: 'Ստուգել', answerFirst: 'Նախ պատասխանիր հարցին',
      correct: 'Ճիշտ է', wrong: 'Սխալ է', noAnswer: 'Պատասխան չկա', partly: 'Մասամբ ճիշտ է', compare: 'Համեմատիր քո պատասխանի հետ',
      rightAnswer: 'Ճիշտ պատասխանը', explanation: 'Բացատրություն', modelSolution: 'Ճիշտ լուծում', fixedCode: 'Ուղղված կոդ', whatWrong: 'Ինչն էր սխալը',
      selfFull: 'Ճիշտ էր · {p}', selfHalf: 'Մասամբ · {p}', selfZero: 'Սխալ էր · 0',
      selfHint: 'Գնահատիր տրամաբանությունը, ոչ թե սինտաքսը․ մոռացված «:»-ը, ներքաշման կամ անվան մանր սխալները չեն հաշվվում։ Այլ ճիշտ մոտեցումն էլ է ճիշտ։',
      answerPh: 'Գրեք պատասխանը այստեղ...', shortPh: 'Պատասխան',
      countMine: 'Իմ պատասխանն էլ է ճիշտ', countMineUndo: 'Չեղարկել',
      acceptedAlso: 'Ընդունելի են նաև՝',
      steps: 'Առաջադրանք', resetTerm: 'Սկսել նորից', resetTermConfirm: 'Տերմինալը կվերադառնա սկզբնական վիճակին։ Շարունակե՞լ։',
      checks: 'Ստուգումներ', checksPassed: '{a}/{b} ստուգում հաջող', termPh: 'գրիր հրամանը և սեղմիր Enter',
      termHelp: 'Գրիր help՝ հրամանների ցանկի համար։',
      skipQ: 'Բաց թողնել', skippedQ: 'Բաց թողնված', unskipQ: 'Վերադառնալ',
      result: 'Արդյունք', timeUsed: 'Ծախսված ժամանակ', sections: 'Բաժիններ', lostTopics: 'Որտեղ կորցրիր միավորներ', earned: 'Ստացած', lost: 'Կորցրած',
      pending: 'Գնահատիր ևս {n} գրավոր պատասխան՝ դրանց տակ գտնվող կոճակներով, որ միավորը ճշգրիտ լինի։', allGraded: 'Բոլոր պատասխանները գնահատված են։',
      msg85: 'Հիանալի արդյունք։', msg70: 'Լավ է։ Մի քիչ էլ, և պատրաստ ես։', msg50: 'Կեսից ավելին ճիշտ է։ Կրկնիր թույլ թեմաները։', msg0: 'Կրկնիր թեմաները և փորձիր նորից։',
      targetLine: 'Քո նպատակը՝ {t}։ Այս փորձը՝ {s}։',
      answeredSummary: 'Պատասխանել ես {a}/{n}, բաց ես թողել {s}։',
      nextVariant: 'Հաջորդ տարբերակը', retake: 'Լուծել նորից', allVariants: 'Բոլոր տարբերակները',
      retakeConfirm: 'Այս տարբերակի պատասխանները կջնջվեն։ Լավագույն արդյունքը կմնա։ Շարունակե՞լ։',
      timeUp: 'Ժամանակը սպառվեց։ Պատասխաններն ուղարկվեցին։',
      jumpTo: 'Անցնել հարց {n}-ին',

      settings: 'Կարգավորումներ', sLanguage: 'Լեզու', sTheme: 'Գունային ռեժիմ', sName: 'Անուն, ազգանուն', sClasses: 'Առարկաներ',
      sData: 'Տվյալներ', sDataLead: 'Առաջընթացը պահվում է այս դիտարկիչում։ Արտահանիր ֆայլը և ներմուծիր մյուս սարքում։',
      export: 'Արտահանել առաջընթացը', import: 'Ներմուծել ֆայլից', reset: 'Ջնջել ամբողջ առաջընթացը',
      resetConfirm: 'Կջնջվեն բոլոր արդյունքներն ու պատասխանները։ Կարգավորումները կմնան։ Շարունակե՞լ։',
      imported: 'Առաջընթացը ներմուծվեց։', importBad: 'Ֆայլը չհաջողվեց կարդալ։ Ընտրիր ACT Practise-ից արտահանված .json ֆայլ։',
      saved: 'Պահպանված է', resetDone: 'Առաջընթացը ջնջվեց։',
      notFound: 'Էջը չի գտնվել։', toHome: 'Գլխավոր էջ',

      gapN: 'Բաց թողնված տեղ {n}', rowsRight: '{n} շարքից {a}-ը ճիշտ ես գնահատել։', gapsRight: '{n} տեղից {a}-ը ճիշտ է։',
      rowAll: 'բոլոր բառերում', rowNotAll: 'ոչ բոլոր բառերում', rowWrongPick: 'պետք չէր նշել', rowMissed: 'պետք էր նշել',
      unchecked: 'չստուգված', uncheckedHint: 'Պատասխանը հանված է դասագրքի կանոնից, բայց դեռ ստուգված չէ։ Ճիշտ պատասխանը միավոր է բերում ինչպես մյուսները։',
      seeRule: 'Կանոնը', mistakes: 'Սխալներ', noMistakes: 'Սխալ չկա։ Կեցցե՛ս։', rightCount: 'Ճիշտ պատասխաններ',
      retryMistakes: 'Կրկնել միայն սխալները ({n})', wasCorrect: 'ճիշտ էր գրված', rightRows: 'Ճիշտ շարքերը',

      hyLead: 'Ուղղագրություն՝ դասագրքի վարժություններից։ {n} հարց, {t} թեմա։',
      hyMixed: 'Խառը թեստ', hyMixedLead: 'Հարցեր բոլոր թեմաներից՝ տարբեր տեսակի։ Ամեն անգամ հարցերն ու տարբերակները խառնվում են։',
      hyCount: 'Հարցերի քանակ', hyTimer: 'Ժամանակ', hyNoTimer: 'Առանց ժամանակի', hyMinutes: '{m} րոպե',
      hyStart: 'Սկսել', hyContinue: 'Շարունակել ընթացիկը', hyNew: 'Նոր թեստ', hyTopics: 'Թեմաներ ըստ տառերի',
      hyItems: '{n} հարց', hyAll: 'Բոլորը', hyRule: 'Կանոն', hyRuleSrc: 'Աղբյուր՝ {s}',
      hyNoRule: 'Այս կանոնի տեքստը լուսանկարներում չկա։ Ստորև՝ կարճ հիշեցում (ոչ դասագրքից) և վարժությունների բառերը։',
      hyNoRuleWords: 'Այս կանոնի տեքստը լուսանկարներում չկա։ Ստորև՝ վարժությունների բառերը՝ ըստ ճիշտ պատասխանի։',
      hyHintTitle: 'Կարճ հիշեցում (ոչ դասագրքից)', hyWords: 'Բառերը վարժություններից', hyNone: 'առանց տառի',
      hyQuiz: 'Վարժանք', hyQuizLead: 'Կանոնը կարդալուց հետո լուծիր հարցերը։ Վարժանքի ռեժիմում պատասխանը ստուգվում է անմիջապես։',
      hyTopicQuiz: 'Թեմա՝ {t}', hyMixedN: 'Խառը թեստ · {n} հարց', hyRetry: 'Սխալների կրկնություն',
      hyAnotherSet: 'Նոր հարցաշար', hyBackTopic: 'Թեմայի էջ', hyBackHome: 'Հայոց լեզու',
      hyUnverifiedNote: '⚠ նշանով հարցերի պատասխանը վերցված է կանոնից, բայց դեռ ստուգված չէ։ Միավորը հաշվվում է սովորականի պես։',
      hyKind: 'Թեստ', hyTopic: 'Թեմա', hyPage: 'էջ {p}', hyHasRule: 'Կա', hyFmt: '{t} թեմա · {n} հարց · խառը թեստ', hyTimerHint: 'Ժամանակը լրանալիս պատասխաններն ուղարկվում են ինքնաշխատ։',
      hyKeys: 'Ստեղնաշարով՝ գրիր տառը կամ սեղմիր 1–6, Enter՝ հաջորդ հարցը։'
    },
    en: {
      appName: 'ACT Practise',
      appSub: 'Final exam practice papers',
      navHome: 'Home', navSettings: 'Settings',
      langSwitch: 'Հայերեն', langSwitchLabel: 'Փոխել հայերենի',
      themeSystem: 'System', themeLight: 'Light', themeDark: 'Dark', themeLabel: 'Colour mode',
      skip: 'Skip to content',
      footer: 'Progress is saved on this device only. To move it, use Export in Settings.',

      homeTitle: 'Final examinations',
      finalsLeft: 'Finals run 25–29 December. {n} days left.',
      finalsToday: 'Finals start today. Good luck.',
      finalsNow: 'Finals are under way.',
      finalsOver: 'Finals are over.',
      candidate: 'Student name', candidatePh: 'e.g. Ani Sargsyan',
      pickTitle: 'Choose your classes',
      pickLead: 'Switch on the classes you are preparing for. You can change this at any time.',
      pickDone: 'Done', pickNone: 'Choose at least one class.',
      myClasses: 'My classes', editClasses: 'Change classes',
      colSubject: 'Subject', colCategory: 'Category', colFormat: 'Format', colBest: 'Best', colDate: 'Date', colVariant: 'Variant', colScore: 'Score',
      open: 'Open', opensLater: 'Opens later', availableLater: 'This class will be added soon.',
      catCore: 'Core · weight 3', catPrimary: 'Primary · weight 2', catApplied: 'Applied · weight 1',
      recent: 'Recent results', recentEmpty: 'No results yet. Open a class and start any variant.',
      variantN: 'Variant {v}', practiceSet: 'Quick practice',

      fmtExam: '{n} variants · {q} questions · 100 points · {m} minutes',
      structure: 'Structure of the paper', colQuestions: 'Questions', colType: 'Type', colPoints: 'Points', total: 'Total',
      mode: 'Mode', modeExam: 'Exam', modeExamHint: 'Results after you submit',
      modePractice: 'Practice', modePracticeHint: 'Check each answer straight away',
      chooseVariant: 'Choose a variant', inProgress: 'in progress', bestShort: 'best',
      topics: 'Topics', back: 'Back',

      answered: '{a} of {n} answered', timeLeft: 'Time left', submit: 'Submit',
      confirmSubmit: '{n} questions are unanswered. Submit anyway?', confirmYes: 'Yes, submit', confirmNo: 'Keep working',
      candidateLine: 'Student', dateLine: 'Date', maxPoints: 'Maximum',
      instrExam: 'Answer every question. When the time runs out your answers are submitted automatically. You see the result after you submit.',
      instrPractice: 'Practice mode: press “Check” under any question to see the result and the explanation straight away.',
      pts: '{p} points', check: 'Check', answerFirst: 'Answer the question first',
      correct: 'Correct', wrong: 'Wrong', noAnswer: 'No answer', partly: 'Partly correct', compare: 'Compare with your answer',
      rightAnswer: 'Correct answer', explanation: 'Explanation', modelSolution: 'Model solution', fixedCode: 'Fixed code', whatWrong: 'What was wrong',
      selfFull: 'Fully right · {p}', selfHalf: 'Partly · {p}', selfZero: 'Wrong · 0',
      selfHint: 'Grade the logic, not the syntax: a missing colon, indentation or a small naming slip does not count. A different correct approach is also correct.',
      answerPh: 'Write your answer here...', shortPh: 'Answer',
      countMine: 'My answer is also correct', countMineUndo: 'Undo',
      acceptedAlso: 'Also accepted:',
      steps: 'Task', resetTerm: 'Start again', resetTermConfirm: 'The terminal goes back to its starting state. Continue?',
      checks: 'Checks', checksPassed: '{a} of {b} checks passed', termPh: 'type a command and press Enter',
      termHelp: 'Type help for the list of commands.',
      skipQ: 'Skip', skippedQ: 'Skipped', unskipQ: 'Back to it',
      result: 'Result', timeUsed: 'Time used', sections: 'Sections', lostTopics: 'Where you lost points', earned: 'Earned', lost: 'Lost',
      pending: 'Grade {n} more written answers with the buttons under them to get an exact score.', allGraded: 'All answers are graded.',
      msg85: 'Excellent result.', msg70: 'Good. A little more and you are ready.', msg50: 'More than half is right. Review your weak topics.', msg0: 'Review the topics and try again.',
      targetLine: 'Your target: {t}. This attempt: {s}.',
      answeredSummary: 'You answered {a} of {n} and skipped {s}.',
      nextVariant: 'Next variant', retake: 'Retake', allVariants: 'All variants',
      retakeConfirm: 'Your answers for this variant will be cleared. Your best score stays. Continue?',
      timeUp: 'Time is up. Your answers were submitted.',
      jumpTo: 'Go to question {n}',

      settings: 'Settings', sLanguage: 'Language', sTheme: 'Colour mode', sName: 'Student name', sClasses: 'Classes',
      sData: 'Data', sDataLead: 'Progress is stored in this browser. Export a file and import it on your other device.',
      export: 'Export progress', import: 'Import from file', reset: 'Reset all progress',
      resetConfirm: 'All results and answers will be deleted. Settings stay. Continue?',
      imported: 'Progress imported.', importBad: 'Could not read that file. Choose a .json file exported from ACT Practise.',
      saved: 'Saved', resetDone: 'Progress was reset.',
      notFound: 'Page not found.', toHome: 'Home page',

      gapN: 'Gap {n}', rowsRight: 'You judged {a} of {n} rows correctly.', gapsRight: '{a} of {n} gaps are right.',
      rowAll: 'in every word', rowNotAll: 'not in every word', rowWrongPick: 'should not be ticked', rowMissed: 'should be ticked',
      unchecked: 'unverified', uncheckedHint: 'This answer was worked out from the textbook rule but is not confirmed yet. A correct answer scores like any other.',
      seeRule: 'Rule', mistakes: 'Mistakes', noMistakes: 'No mistakes. Well done.', rightCount: 'Correct answers',
      retryMistakes: 'Retry mistakes only ({n})', wasCorrect: 'it was spelled correctly', rightRows: 'Right rows',

      hyLead: 'Spelling, from the textbook exercises. {n} questions, {t} topics.',
      hyMixed: 'Mixed test', hyMixedLead: 'Questions from every topic, of every type. Questions and options are shuffled on each attempt.',
      hyCount: 'Questions', hyTimer: 'Time', hyNoTimer: 'No timer', hyMinutes: '{m} min',
      hyStart: 'Start', hyContinue: 'Continue current', hyNew: 'New test', hyTopics: 'Topics by letter',
      hyItems: '{n} questions', hyAll: 'All', hyRule: 'Rule', hyRuleSrc: 'Source: {s}',
      hyNoRule: 'The text of this rule is not in the photos. Below: a short reminder (not from the textbook) and the words from the exercises.',
      hyNoRuleWords: 'The text of this rule is not in the photos. Below: the words from the exercises, grouped by answer.',
      hyHintTitle: 'Short reminder (not from the textbook)', hyWords: 'Words from the exercises', hyNone: 'no letter',
      hyQuiz: 'Practice', hyQuizLead: 'Read the rule, then answer the questions. In practice mode each answer is checked straight away.',
      hyTopicQuiz: 'Topic: {t}', hyMixedN: 'Mixed test · {n} questions', hyRetry: 'Mistakes retry',
      hyAnotherSet: 'New set of questions', hyBackTopic: 'Topic page', hyBackHome: 'Armenian',
      hyUnverifiedNote: 'Questions marked ⚠ have an answer worked out from the rule but not confirmed yet. They score as usual.',
      hyKind: 'Test', hyTopic: 'Topic', hyPage: 'p. {p}', hyHasRule: 'Yes', hyFmt: '{t} topics · {n} questions · mixed test', hyTimerHint: 'When time runs out the answers are submitted automatically.',
      hyKeys: 'Keyboard: type the letter or press 1–6, Enter for the next question.'
    }
  };

  ACP.STR = STR;
  ACP.lang = function () { return ACP.settings().lang === 'en' ? 'en' : 'hy'; };
  ACP.t = function (key, vars) {
    let s = (STR[ACP.lang()] || {})[key];
    if (s == null) s = STR.en[key] != null ? STR.en[key] : key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => vars[k] != null ? vars[k] : m);
    return s;
  };
  /* A data field may be a plain string or {hy, en}. */
  ACP.L = function (v) {
    if (v == null) return '';
    if (typeof v !== 'object' || Array.isArray(v)) return v;
    const l = ACP.lang();
    return v[l] != null ? v[l] : (v.hy != null ? v.hy : v.en);
  };
})();
