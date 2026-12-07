// ─── economicsData: bilingual content for economics subject ──────────────────
const economicsData = {
  weeks: [
    {
      id: 1,
      title: 'היסודות', titleEn: 'The Foundations',
      subtitle: 'שאלות בסיסיות, תשובות מפתיעות', subtitleEn: 'Basic questions, surprising answers',
      days: [
        { id: 1, title: 'השאלות שאין מהן מנוס', titleEn: 'The Inescapable Questions', thinker: 'פול סמואלסון', thinkerEn: 'Paul Samuelson', thinkerId: 'samuelson', xp: 50, sections: [
          {
            type: 'idea',
            title: 'השאלות שאין מהן מנוס', titleEn: 'The Inescapable Questions',
            content: 'ב-1948 פרסם כלכלן בן 33 בשם פול סמואלסון ספר שישנה את האופן שבו לומדים כלכלה.</p><p>ההגדרה שלו הייתה רדיקלית בפשטותה: <strong>כלכלה היא המדע של בחירה תחת מחסור.</strong></p><p>לא כסף, לא שווקים, לא קפיטליזם. כל חברה - מהשבט הקדמון עד הציוויליזציה המודרנית - חייבת לענות על שלוש שאלות: <strong>מה לייצר? איך לייצר? עבור מי לייצר?</strong></p><p>ולמה הן בלתי נמנעות? כי המשאבים מוגבלים, והרצונות אינסופיים.',
            contentEn: 'In 1948, a 33-year-old economist named Paul Samuelson published a book that would change how economics is learned.</p><p>His definition was radical in its simplicity: <strong>economics is the science of choice under scarcity.</strong></p><p>Not money, not markets, not capitalism. Every society - from the primitive tribe to modern civilization - must answer three questions: <strong>What to produce? How to produce? For whom to produce?</strong></p><p>And why are they unavoidable? Because resources are limited, and desires are infinite.',
          },
          {
            type: 'source',
            title: 'סמואלסון על כלכלה', titleEn: 'Samuelson on Economics',
            quote: '״כלכלה היא המדע של איך בני אדם וחברות בוחרים להעסיק משאבי ייצור מוגבלים - שיש להם שימושים אלטרנטיביים - לייצר סחורות שונות ולחלק אותן לצריכה.״',
            quoteEn: '"Economics is the science of how human beings and societies choose to employ scarce productive resources - which have alternative uses - to produce various commodities and to distribute them for consumption."',
            attr: 'פול סמואלסון, Economics: An Introductory Analysis, 1948',
            attrEn: 'Paul Samuelson, Economics: An Introductory Analysis, 1948',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'המושג החזק ביותר שסמואלסון הציע הוא <strong>עלות אלטרנטיבית</strong>: לא מה שאתה משלם - אלא מה שאתה מוותר עליו.</p><p>תחשוב על אדם שמחליט ללמוד לתואר שני שנתיים. התשובה הנאיבית: שכר הלימוד עולה 80,000 שקלים. התשובה הסמואלסונית: אם היה מרוויח 200,000 שקלים בשנה - העלות האמיתית היא 480,000 שקלים.</p><p><strong>דוגמה מהחיים:</strong> חבר מציע לבוא לסרט. נראה שזה 50 שקלים על הכרטיס. אבל סמואלסון היה אומר: זה רק חלק. העלות האמיתית היא מה שלא תעשה באותן 3 שעות.</p><p><strong>כל "כן" הוא גם "לא".</strong>',
            contentEn: 'The most powerful concept Samuelson offered is <strong>opportunity cost</strong>: not what you pay - but what you give up.</p><p>Think of a person who decides to study for a Master\'s degree for two years. The naive answer: tuition costs $80,000. The Samuelsonian answer: if they would have earned $200,000 a year - the true cost is $480,000.</p><p><strong>A life example:</strong> A friend offers to come to a movie. It seems the cost is $50 for the ticket. But Samuelson would say: that\'s only part. The real cost is what you won\'t do in those 3 hours.</p><p><strong>Every "yes" is also a "no."</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'יש בהגדרה של סמואלסון משהו מטריד.</p><p>שלוש השאלות - מה, איך, עבור מי - קיימות בכל חברה. <strong>חברה קומוניסטית עונה עליהן (המדינה מחליטה), שבטית (המסורת מחליטה), קפיטליסטית (השוק מחליט).</strong></p><p>זה אומר שהשאלה האמיתית של הכלכלה היא לא "מה זה שוק?" אלא <strong>"איך אנחנו עונים על השאלות הללו?"</strong></p><p>וכאן סמואלסון פתח את הוויכוח שילווה את כל הפרק. <strong>חמשת ההוגים הבאים - סמית, מרקס, קיינס, פרידמן, סן - כל אחד ייתן תשובה אחרת.</strong>',
            contentEn: 'There is something disturbing in Samuelson\'s definition.</p><p>The three questions - what, how, for whom - exist in every society. <strong>A communist society answers them (the state decides), a tribal one (tradition decides), a capitalist one (the market decides).</strong></p><p>This means the real question of economics is not "what is the market?" but <strong>"how do we answer these questions?"</strong></p><p>And here Samuelson opened the debate that will accompany the whole chapter. <strong>The five thinkers to come - Smith, Marx, Keynes, Friedman, Sen - each will give a different answer.</strong>',
          },
          {
            type: 'quiz',
            question: 'סטודנט אומר: "אני לא חושב שיש לי בעיה כלכלית. אני לא רעב, יש לי בית. כלכלה לא רלוונטית לחיים שלי." איך סמואלסון היה מגיב לטענה הזו?',
            questionEn: 'A student says: "I don\'t think I have an economic problem. I\'m not hungry, I have a home. Economics is not relevant to my life." How would Samuelson respond to this claim?',
            options: [
              'גם אדם עשיר חי בתוך מחסור - של זמן, אנרגיה ואפשרויות',
              'אתה צודק - כלכלה רלוונטית רק לעניים',
              'תחכה - כשתהיה לך משפחה, תבין מה זה צרכים'
            ],
            optionsEn: [
              'Even a rich person lives within scarcity - of time, energy, and possibilities',
              'You\'re right - economics is only relevant to the poor',
              'Wait - when you have a family, you\'ll understand what needs are'
            ],
            correctIndex: 0,
            explanation: 'סמואלסון הראה שמחסור אינו רק מחסור בכסף. לכל אחד יש משאב מוגבל אחד לפחות: זמן. אדם בן 30 שיש לו עוד כ-60 שנה לחיות חייב לבחור איך לבלות אותן - וכל בחירה היא ויתור. <strong>הבעיה הכלכלית קיימת בחיים של כל אדם, גם של מיליארדר.</strong>',
            explanationEn: 'Samuelson showed that scarcity is not just scarcity of money. Everyone has at least one limited resource: time. A 30-year-old with about 60 years left to live must choose how to spend them - and every choice is a forgoing. <strong>The economic problem exists in every person\'s life, even a billionaire\'s.</strong>',
            short: 'גם לעשירים יש מחסור: לפחות בזמן.',
            shortEn: 'Even the rich face scarcity: at least of time.',
          },
          {
            type: 'quiz',
            question: 'מנכ"ל מציע לעובדת מקצועית שכר של 30,000 שקלים בחודש בעבודה תובענית מאוד. היא מסרבת. עמית שלו אומר: "היא לא הגיונית - מי מסרב ל-30,000?" איך סמואלסון היה מסביר את ההחלטה שלה?',
            questionEn: 'A CEO offers a professional woman a salary of $30,000 a month in a very demanding job. She refuses. His colleague says: "She\'s not rational - who refuses 30,000?" How would Samuelson explain her decision?',
            options: [
              'היא לא הגיונית - צריך לקבל הצעות עם שכר טוב',
              'היא ערכה חישוב של עלות אלטרנטיבית: זמן, איכות חיים וערכים',
              'היא בטח מקבלת כסף ממקור אחר - אחרת זה לא הגיוני'
            ],
            optionsEn: [
              'She\'s not rational - one should accept good salary offers',
              'She made an opportunity cost calculation: time, quality of life, and values',
              'She must be getting money from another source - otherwise it doesn\'t make sense'
            ],
            correctIndex: 1,
            explanation: 'השכר הוא לא העלות היחידה - הוא הרווח. היא חשבה כמה הג\'וב הזה יעלה לה: שעות, סטרס, זמן שלא תהיה עם הילדים ופגיעה בבריאות. <strong>אם העלות האלטרנטיבית של ההזדמנות גבוהה מהרווח המוניטרי, ההחלטה הרציונלית היא לסרב.</strong>',
            explanationEn: 'The salary is not the only cost - it is the gain. She thought about what this job would cost her: hours, stress, time not with the children, and harm to her health. <strong>If the opportunity cost of the opportunity is greater than the monetary gain, the rational decision is to refuse.</strong>',
            short: 'היא שקלה את העלות האלטרנטיבית: זמן, בריאות ומשפחה.',
            shortEn: 'She weighed the opportunity cost: time, health and family.',
          },
          {
            type: 'quiz',
            question: 'מישהו אומר: "כלכלה היא רק על שווקים וכסף. למה זה רלוונטי למי שלא בעולם העסקים?" מה הייתה התשובה הסמואלסונית הקלאסית?',
            questionEn: 'Someone says: "Economics is only about markets and money. Why is this relevant to someone not in the business world?" What would the classical Samuelsonian response be?',
            options: [
              'אתה צודק - כלכלה רלוונטית רק לעולם העסקים',
              'כלכלה לא רלוונטית לחיי היומיום - אלא רק לתיאוריה',
              'כלכלה היא לימוד של בחירה תחת מחסור - וזה מקיף את כל החיים'
            ],
            optionsEn: [
              'You\'re right - economics is only relevant to the business world',
              'Economics is not relevant to daily life - only to theory',
              'Economics is the study of choice under scarcity - and that encompasses all of life'
            ],
            correctIndex: 2,
            explanation: 'ההגדרה של סמואלסון פתחה את הכלכלה לעולם רחב בהרבה ממסחר וכסף. כל בחירה היא כלכלית - כי כל בחירה כוללת ויתור. הזמן שלך, מערכות היחסים שלך והקריירה שלך - כולם דורשים בחירה תחת מחסור. <strong>כלכלה היא לא תחום של עסקים - היא מערכת חשיבה על החיים.</strong>',
            explanationEn: 'Samuelson\'s definition opened economics to a much broader world than commerce and money. Every choice is economic - because every choice includes a forgoing. Your time, your relationships, and your career - all require choice under scarcity. <strong>Economics is not a field of business - it is a system of thinking about life.</strong>',
            short: 'כלכלה היא בחירה תחת מחסור, וזה כל החיים.',
            shortEn: 'Economics is choice under scarcity, and that\'s all of life.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 2, title: 'הסדר שאף אחד לא תכנן', titleEn: 'The Order That No One Planned', thinker: 'אדם סמית', thinkerEn: 'Adam Smith', thinkerId: 'smith', xp: 50, sections: [
          {
            type: 'idea',
            title: 'הסדר שאף אחד לא תכנן', titleEn: 'The Order That No One Planned',
            content: 'לונדון, 1776. באותה שנה שאמריקה הכריזה על עצמאות, פילוסוף סקוטי בשם אדם סמית פרסם ספר באורך 900 עמודים: <em>"עושר העמים"</em>.</p><p>הרעיון המרכזי שלו פשוט כל כך שקשה להבין כמה היה רדיקלי: <strong>אדם שפועל לטובת עצמו, גם בלי לכוון לכך, גורם רווחה לחברה.</strong></p><p>עד אז, האמונה הרווחת הייתה הפוכה. אנשים חשבו שכלכלה חייבת להיות מתוכננת מלמעלה - על ידי המלך או הכנסייה. אם תיתן לאנשים לפעול חופשי, יתפתח כאוס.</p><p>סמית הסתכל סביבו וראה משהו אחר. לונדון לא הייתה מתוכננת, ובכל זאת - אנשים קיבלו לחם בכל בוקר. הכוח שיצר את הסדר הזה הוא מה שסמית קרא לו <strong>"היד הנעלמה"</strong>.',
            contentEn: 'London, 1776. The same year America declared its independence, a Scottish philosopher named Adam Smith published a 900-page book: <em>"The Wealth of Nations"</em>.</p><p>His central idea is so simple it\'s hard to grasp how radical it was: <strong>a person acting in their own interest, even without intending to, causes welfare for society.</strong></p><p>Until then, the prevailing belief was the opposite. People thought economics had to be planned from above - by the king or the church. If you let people act freely, chaos would develop.</p><p>Smith looked around and saw something else. London was not planned, and yet - people got bread every morning. The force that created this order is what Smith called <strong>"the invisible hand"</strong>.',
          },
          {
            type: 'source',
            title: 'היד הנעלמה', titleEn: 'The Invisible Hand',
            quote: '״איננו מצפים לארוחת הערב שלנו מנדיבותו של הקצב או האופה - אלא מהדאגה שלהם לאינטרס שלהם.״',
            quoteEn: '"It is not from the benevolence of the butcher or the baker that we expect our dinner - but from their regard to their own interest."',
            attr: 'אדם סמית, עושר העמים, 1776',
            attrEn: 'Adam Smith, The Wealth of Nations, 1776',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'האופה לא קם בבוקר וחושב "מה אעשה היום בשביל עירי האהובה?" הוא קם וחושב: "איך אתפרנס היום?"</p><p>ובכל זאת - הוא משרת אותך. כי אם הלחם שלו לא טוב, תעבור לאופה אחר. <strong>התחרות מאלצת אותו להיות שימושי, גם אם הוא רק חושב על עצמו.</strong></p><p><strong>דוגמה מהחיים:</strong> תחשוב על הסלולר שאתה מחזיק. אלפי אנשים - מהנדסים בסין, מעצבים בקליפורניה, נהגי משאית בגרמניה - פעלו כל אחד לטובת עצמו. איש מהם לא חשב עליך. אבל הם שירתו אותך - כי זה הדבר שהיה הכי טוב להם.',
            contentEn: 'The baker doesn\'t wake up thinking "what shall I do today for my beloved city?" He wakes up thinking: "how will I make a living today?"</p><p>And yet - he serves you. Because if his bread isn\'t good, you\'ll go to another baker. <strong>Competition forces him to be useful, even if he only thinks about himself.</strong></p><p><strong>A life example:</strong> Think of the smartphone you\'re holding. Thousands of people - engineers in China, designers in California, truck drivers in Germany - each acted in their own interest. None of them thought about you. But they served you - because that was the thing best for themselves.',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'אבל סמית לא היה תמים. הוא לא טען שכל אנוכיות תורמת לחברה. הוא טען שזה קורה רק בתוך מסגרת של <strong>צדק, תחרות וחירות</strong>.</p><p>בלי צדק - חוזים לא נאכפים, השוק קורס. בלי תחרות - אופה אחד יכול לעשות מה שירצה. בלי חירות בחירה - אין שוק כלל.</p><p><strong>הוא לא היה "אבי השוק הפראי".</strong> הוא היה פילוסוף מוסרי שחשד עמוקות במונופולים וכתב: "אנשים בעלי אותו מקצוע מעולם לא נפגשים, אפילו לבילוי, מבלי שהשיחה תסתיים בקנוניה נגד הציבור."</p><p>ומכאן הוויכוח של כל הפרק. <strong>כל ההוגים הבאים - מרקס, קיינס, פרידמן, סן - מגיבים לסמית.</strong>',
            contentEn: 'But Smith was not naive. He didn\'t claim that all selfishness contributes to society. He claimed this happens only within a framework of <strong>justice, competition, and freedom</strong>.</p><p>Without justice - contracts aren\'t enforced, the market collapses. Without competition - one baker can do whatever he wants. Without freedom of choice - there is no market at all.</p><p><strong>He was not "the father of the wild market."</strong> He was a moral philosopher who was deeply suspicious of monopolies and wrote: "People of the same trade seldom meet together, even for merriment, without the conversation ending in a conspiracy against the public."</p><p>And from here, the debate of the whole chapter. <strong>All the thinkers to come - Marx, Keynes, Friedman, Sen - respond to Smith.</strong>',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "אדם סמית טען שאנוכיות זה טוב - שאם כל אחד יחשוב על עצמו, החברה תהיה טובה יותר." האם זו קריאה מדויקת של סמית?',
            questionEn: 'A friend says: "Adam Smith argued that selfishness is good - that if everyone thinks only of themselves, society will be better off." Is this an accurate reading of Smith?',
            options: [
              'כן - סמית האמין שאנוכיות היא תמיד טובה',
              'לא - אנוכיות תורמת לרווחה רק במסגרת של צדק ותחרות',
              'לא - סמית האמין שאנוכיות היא רעה ויש לדכא אותה'
            ],
            optionsEn: [
              'Yes - Smith believed selfishness is always good',
              'No - selfishness contributes to welfare only within a framework of justice and competition',
              'No - Smith believed selfishness is evil and should be suppressed'
            ],
            correctIndex: 1,
            explanation: 'סמית לא היה נאיבי. הוא כתב: "חברה לא יכולה להתקיים בלי צדק." אנוכיות תורמת לרווחה רק בתוך מסגרת של כללי משחק הוגנים, מערכת משפט שאוכפת חוזים ותחרות אמיתית. בלי אלה, אנוכיות הופכת להרסנית. <strong>סמית עצמו חשד במונופולים ודיבר על "נטיית הסוחרים להתאחד נגד הציבור".</strong>',
            explanationEn: 'Smith was not naive. He wrote: "Society cannot subsist without justice." Selfishness contributes to welfare only within a framework of fair rules, a legal system that enforces contracts, and real competition. Without these, selfishness becomes destructive. <strong>Smith himself was suspicious of monopolies and spoke of "merchants\' tendency to unite against the public".</strong>',
            short: 'אינטרס עצמי עובד רק בתוך צדק ותחרות.',
            shortEn: 'Self-interest works only within justice and competition.',
          },
          {
            type: 'quiz',
            question: 'ממשלה מחליטה לקבוע מחיר מקסימלי על לחם - 5 שקלים - כדי לעזור לעניים. הסוחרים אומרים שזה לא רווחי להם. איך סמית היה צופה את ההמשך?',
            questionEn: 'A government decides to set a maximum price on bread - $5 - to help the poor. The merchants say it is not profitable for them. How would Smith predict what follows?',
            options: [
              'הסוחרים יקטינו את הייצור - ייווצר מחסור ושוק שחור',
              'הממשלה תצליח להוריד את המחיר בלי השלכות',
              'הסוחרים יקבלו את ההפסד וימשיכו לאפות'
            ],
            optionsEn: [
              'The merchants will reduce production - a shortage and black market will form',
              'The government will succeed in lowering the price without consequences',
              'The merchants will accept the loss and continue baking'
            ],
            correctIndex: 0,
            explanation: 'סמית היה אומר שכשמתערבים במנגנון המחיר, התוצאה לרוב הפוכה מהמתוכננת. אם אופה מפסיד על כל לחם - הוא יאפה פחות, וייווצר מחסור. אנשים יהיו מוכנים לשלם יותר בשוק השחור. <strong>במקום שלעניים יהיה לחם זול - לא יהיה להם לחם בכלל.</strong>',
            explanationEn: 'Smith would say that when one intervenes in the price mechanism, the result is usually the opposite of what was intended. If a baker loses on every loaf - he will bake less, and a shortage will form. People will be willing to pay more on the black market. <strong>Instead of the poor having cheap bread - they will have no bread at all.</strong>',
            short: 'מחיר מקסימלי מוביל למחסור ולשוק שחור.',
            shortEn: 'A price cap leads to shortages and a black market.',
          },
          {
            type: 'quiz',
            question: 'סמית כתב שני ספרים גדולים: תיאוריית הרגשות המוסריים (1759) על אמפתיה וחמלה, ועושר העמים (1776) על אנוכיות וכלכלה. הם נראים סותרים. מה ניתן להסיק מכך שאותו אדם כתב את שניהם?',
            questionEn: 'Smith wrote two great books: The Theory of Moral Sentiments (1759) on empathy and compassion, and The Wealth of Nations (1776) on selfishness and economics. They seem contradictory. What can be inferred from the fact that the same person wrote both?',
            options: [
              'סמית התבלבל בסוף חייו ושינה את דעתו',
              'סמית כתב את הספרים ביחד עם עוזרים שלא הסכימו',
              'סמית ראה את האדם כמורכב: גם אמפתיה וגם אינטרס עצמי'
            ],
            optionsEn: [
              'Smith got confused at the end of his life and changed his mind',
              'Smith wrote the books with assistants who disagreed',
              'Smith saw man as complex: both empathy and self-interest'
            ],
            correctIndex: 2,
            explanation: 'הסתירה היא רק לכאורה. סמית האמין שיש באדם שני כוחות: <strong>אמפתיה (שעובדת בקשרים אישיים) ואינטרס עצמי (שעובד בשוק האנונימי)</strong>. שני הספרים הם שני צדדים של אותה מטבע. סמית לא היה כלכלן מנותק - הוא היה פילוסוף מוסרי. נחזור לזה בפרק על המוסר.',
            explanationEn: 'The contradiction is only apparent. Smith believed man has two forces: <strong>empathy (which works in personal relations) and self-interest (which works in the anonymous market)</strong>. Both books are two sides of the same coin. Smith was not a detached economist - he was a moral philosopher. We will return to this in the chapter on morality.',
            short: 'סמית ראה באדם גם אמפתיה וגם אינטרס עצמי.',
            shortEn: 'Smith saw people as both empathetic and self-interested.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 3, title: 'מה שסמית לא ראה', titleEn: 'What Smith Did Not See', thinker: 'קרל מרקס', thinkerEn: 'Karl Marx', thinkerId: 'marx', xp: 50, sections: [
          {
            type: 'idea',
            title: 'מה שסמית לא ראה', titleEn: 'What Smith Did Not See',
            content: 'לונדון, אמצע המאה ה-19. תשעים שנה אחרי שסמית פרסם את <em>"עושר העמים"</em>, גרמני בשם קרל מרקס יושב בספרייה הבריטית - ורואה משהו אחר לגמרי.</p><p>סמית ראה אופה ולקוח שמחליפים לחם בכסף לתועלת שניהם. מרקס ראה את הפועלים במפעלי הטקסטיל באנגליה: ילדים בני 8 שעובדים 14 שעות ביום, גברים שמתים בני 30 משחפת. <strong>כל זה במדינה שנחשבה הכי "מתקדמת" כלכלית בעולם.</strong></p><p>ומרקס שאל: איך זה אפשרי? סמית הבטיח שאם כל אחד יפעל לטובת עצמו, החברה תהיה טובה יותר. אבל החברה התעשרה - ובאותו זמן, מיליונים חיו בעוני נורא.</p><p>תשובת מרקס: <strong>סמית טעה בהנחת היסוד. השוק אינו מנגנון נייטרלי. הוא מערכת כוח.</strong>',
            contentEn: 'London, mid-19th century. Ninety years after Smith published <em>"The Wealth of Nations"</em>, a German named Karl Marx sits in the British Library - and sees something completely different.</p><p>Smith saw a baker and a customer exchanging bread for money to mutual benefit. Marx saw the workers in England\'s textile mills: 8-year-old children working 14 hours a day, men dying at 30 of tuberculosis. <strong>All this in the country considered the most economically "advanced" in the world.</strong></p><p>And Marx asked: how is this possible? Smith promised that if everyone acted in their own interest, society would be better off. But society grew rich - and at the same time, millions lived in terrible poverty.</p><p>Marx\'s answer: <strong>Smith was wrong in his foundational assumption. The market is not a neutral mechanism. It is a system of power.</strong>',
          },
          {
            type: 'source',
            title: 'החופש הכפול', titleEn: 'The Double Freedom',
            quote: '״הפועל חופשי לבחור את מי לעבוד אצלו. אבל אין לו ברירה אחרת - לא יש לו דבר למכור פרט לכוח-העבודה שלו.״',
            quoteEn: '"The worker is free to choose whom to work for. But he has no other choice - he has nothing to sell other than his own labor-power."',
            attr: 'קרל מרקס, הקפיטל, 1867',
            attrEn: 'Karl Marx, Das Kapital, 1867',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'סמית אמר: בשוק החופשי, אנשים מתמקחים כשווים. שניהם חופשיים לקבל או לדחות.</p><p>מרקס אמר: זה נכון רק למראית עין. כשעובד פוגש בעל-הון, הם לא שווים. <strong>בעל-ההון יכול לחכות חודש בלי הסכם; העובד לא יכול לחכות אפילו יום. הוא רעב.</strong></p><p>החופש "לעזוב את העבודה" אינו חופש אמיתי כשהאלטרנטיבה היא רעב. <strong>העובד "מסכים" - אבל זו הסכמה של מי שאין לו אופציה אחרת.</strong></p><p><strong>דוגמה מהחיים:</strong> שליח באפליקציה. החברה אומרת לו: "אתה עצמאי, חופשי לעזוב". מבחינה חוקית - כן. בפועל - אם אין לו כסף לחודש הבא, אין לו ברירה. <strong>זה לא שוק חופשי. זה מבנה של כוח שמתחפש לשוק חופשי.</strong>',
            contentEn: 'Smith said: in the free market, people bargain as equals. Both are free to accept or refuse.</p><p>Marx said: this is only true on the surface. When a worker meets a capital-holder, they are not equals. <strong>The capital-holder can wait a month without an agreement; the worker cannot wait even a day. He is hungry.</strong></p><p>The freedom "to leave the job" is not real freedom when the alternative is starvation. <strong>The worker "agrees" - but this is the agreement of one who has no other option.</strong></p><p><strong>A life example:</strong> A delivery rider on an app. The company tells him: "You are independent, free to leave." Legally - yes. In practice - if he has no money for next month, he has no choice. <strong>This is not a free market. This is a structure of power disguised as a free market.</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'מרקס לא טען שזה רק בגלל "אנשים רעים". הוא טען משהו עמוק יותר: <strong>הקפיטליזם עצמו - כמערכת - מוליד את הניצול.</strong></p><p>בעל-מפעל שמשלם לעובדיו "הוגן יותר" - יפסיד למתחרה שמשלם פחות. <strong>התחרות, שסמית ראה בה כוח חיובי, אצל מרקס היא הכוח שדוחף את כולם כלפי מטה.</strong></p><p>ויש למרקס תובנה רחבה יותר: <strong>הקפיטליזם נראה לנו "טבעי" - אבל הוא תופעה היסטורית.</strong> לפני 500 שנה היה פיאודליזם. לפני 2,000 שנה - עבדות. כל מערכת נראתה למי שחי בה כ"הסדר הטבעי", עד שהוחלפה.</p><p>זו הייתה התרומה הגדולה שלו, גם למי שלא מסכים עם המסקנות הפוליטיות. <strong>הוא הפך את הכלכלה משאלה של מנגנון טכני לשאלה של שיקול מוסרי וחברתי.</strong>',
            contentEn: 'Marx did not claim it is only because of "bad people." He claimed something deeper: <strong>capitalism itself - as a system - gives birth to exploitation.</strong></p><p>A factory owner who pays his workers "more fairly" - will lose to his competitor who pays less. <strong>Competition, which Smith saw as a positive force, for Marx is the force that pushes everyone downward.</strong></p><p>And Marx has a broader insight: <strong>capitalism seems "natural" to us - but it is a historical phenomenon.</strong> 500 years ago there was feudalism. 2,000 years ago - slavery. Every system seemed to those living in it as "the natural order," until it was replaced.</p><p>This was his great contribution, even for those who disagree with his political conclusions. <strong>He turned economics from a question of technical mechanism to a question of moral and social judgment.</strong>',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "השוק החופשי הוא הדרך הטבעית של בני אדם להתמקח. תמיד היה ככה ותמיד יהיה." איך מרקס היה מערער על הטענה הזו?',
            questionEn: 'A friend says: "The free market is the natural way for human beings to bargain. It has always been this way and always will be." How would Marx challenge this claim?',
            options: [
              'קפיטליזם הוא תופעה היסטורית עם התחלה - וייתכן גם סוף',
              'הוא צודק - קפיטליזם הוא הסדר הנצחי של הטבע',
              'אין דבר כזה "שוק" - הכל אשליה'
            ],
            optionsEn: [
              'Capitalism is a historical phenomenon with a beginning - and possibly an end',
              'He is right - capitalism is the eternal order of nature',
              'There is no such thing as "the market" - it is all an illusion'
            ],
            correctIndex: 0,
            explanation: 'מרקס היה היסטוריון. הוא ראה שלפני 500 שנה היה פיאודליזם, ולפני 2,000 שנה - עבדות. כל מערכת כלכלית נראתה למי שחי בה כ"הסדר הטבעי" - עד שהוחלפה. <strong>הקפיטליזם דומה: הוא התחיל עם המהפכה התעשייתית.</strong> לטעון שהוא נצחי זה לבלבל בין "מה שיש כרגע" ל"מה שחייב להיות תמיד".',
            explanationEn: 'Marx was a historian. He saw that 500 years ago there was feudalism, and 2,000 years ago - slavery. Every economic system seemed to those living in it as "the natural order" - until it was replaced. <strong>Capitalism is similar: it began with the Industrial Revolution.</strong> To claim it is eternal is to confuse "what exists now" with "what must always be."',
            short: 'לקפיטליזם יש התחלה היסטורית, ואולי גם סוף.',
            shortEn: 'Capitalism has a historical beginning, and maybe an end.',
          },
          {
            type: 'quiz',
            question: 'סמית אמר שהשוק החופשי מוביל לרווחה ציבורית. מה הטיעון העיקרי של מרקס נגד זה?',
            questionEn: 'Smith said that the free market leads to public welfare. What is Marx\'s main argument against this?',
            options: [
              'סמית טעה כי השוק החופשי בכלל לא קיים',
              'השוק אינו זירת מיקוח בין שווים - בעל-ההון והפועל אינם שווים',
              'סמית טעה כי כסף הוא רע - וצריך לבטל אותו'
            ],
            optionsEn: [
              'Smith was wrong because the free market doesn\'t exist at all',
              'The market is not an arena of bargaining between equals - the capital-holder and the worker are not equals',
              'Smith was wrong because money is evil - and should be abolished'
            ],
            correctIndex: 1,
            explanation: 'מרקס לא טען שהשוק לא קיים או שכסף הוא "רע". הוא טען שסמית פספס משהו קריטי: <strong>המתמקחים אינם שווים מלכתחילה.</strong> בעל-ההון יכול לחכות; הפועל לא יכול. ולכן "ההסכמה החופשית" של הפועל לעבוד בתנאים גרועים אינה באמת חופשית. השוק לא יוצר אי-שוויון - <strong>הוא חושף ומנציח אי-שוויון שכבר קיים.</strong>',
            explanationEn: 'Marx did not claim the market doesn\'t exist or that money is "evil." He claimed Smith missed something critical: <strong>the bargainers are not equals to begin with.</strong> The capital-holder can wait; the worker cannot. Therefore the worker\'s "free agreement" to work under bad conditions is not really free. The market does not create inequality - <strong>it exposes and perpetuates inequality that already exists.</strong>',
            short: 'בעל ההון יכול לחכות, הפועל לא. הם לא שווים.',
            shortEn: 'The capitalist can wait, the worker can\'t. They\'re not equals.',
          },
          {
            type: 'quiz',
            question: 'סטודנט אומר: "פועלים מקבלים שכר תמורת עבודתם. אם הם לא היו מרוצים, הם היו עוזבים. אין כאן ניצול." איך מרקס היה משיב?',
            questionEn: 'A student says: "Workers receive wages for their work. If they weren\'t satisfied, they would leave. There is no exploitation here." How would Marx respond?',
            options: [
              'אתה צודק - אם הם נשארים, סימן שזה הוגן',
              'הפועלים תמיד מנוצלים - אין שום הבדל בין עבודות',
              'החופש "לעזוב" אינו חופש אמיתי כשהאלטרנטיבה היחידה היא רעב'
            ],
            optionsEn: [
              'You\'re right - if they stay, it\'s a sign it\'s fair',
              'Workers are always exploited - there is no difference between jobs',
              'The freedom "to leave" is not a real freedom when the only alternative is starvation'
            ],
            correctIndex: 2,
            explanation: 'זו הביקורת המרכזית של מרקס. <strong>החופש החוקי "לעזוב את העבודה" אינו חופש אמיתי כשאין לאדם מספיק הון כדי להמתין.</strong> הוא יחזור לעבוד באותם תנאים - או יגווע ברעב. "ההסכמה" שלו אינה אישור לתנאים - היא תוצאה של כורח כלכלי. סמית הניח חופש בחירה; מרקס הראה שהחופש הזה תיאורטי בלבד עבור מי שתלוי לחלוטין בשכר העבודה שלו.',
            explanationEn: 'This is Marx\'s central critique. <strong>The legal freedom "to leave the job" is not a real freedom when a person has not enough capital to wait.</strong> He will return to work under the same conditions - or starve. His "agreement" is not approval of the conditions - it is the result of economic compulsion. Smith assumed freedom of choice; Marx showed that this freedom is only theoretical for one who is fully dependent on their wage labor.',
            short: 'חופש לעזוב הוא לא חופש כשהחלופה היא רעב.',
            shortEn: 'Freedom to leave isn\'t freedom when the alternative is hunger.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 4, title: 'כשהשוק לא חוזר לאיזון', titleEn: 'When Balance Breaks', thinker: 'ג\'ון מיינרד קיינס', thinkerEn: 'John Maynard Keynes', thinkerId: 'keynes', xp: 50, sections: [
          {
            type: 'idea',
            title: 'כשהשוק לא חוזר לאיזון', titleEn: 'When Balance Breaks',
            content: 'אוקטובר 1929. הבורסה בניו יורק קורסת. תוך שנתיים, אדם אחד מתוך ארבעה בארה"ב מובטל. <strong>המשבר הגדול.</strong></p><p>הכלכלנים הקלאסיים - תלמידיו של סמית - אמרו: תחכו. השוק יתקן את עצמו. כשהשכר ירד מספיק, מעסיקים יחזרו לשכור.</p><p>אבל זה לא קרה. שנה, שנתיים, שלוש - והכלכלה רק החמירה.</p><p>באנגליה ישב כלכלן בן 50 בשם ג\'ון מיינרד קיינס וצפה בכישלון התיאוריה הקלאסית. ב-1936 הוא פרסם ספר שיהפוך אותו לכלכלן המשפיע ביותר של המאה.</p><p>הטענה שלו הייתה רדיקלית: <strong>השוק לא תמיד מתקן את עצמו.</strong> הוא יכול להישאר תקוע באבטלה גבוהה - אולי לנצח.',
            contentEn: 'October 1929. The New York Stock Exchange crashes. Within two years, one in four people in the US is unemployed. <strong>The Great Depression.</strong></p><p>The classical economists - Smith\'s disciples - said: wait. The market will correct itself. When wages drop enough, employers will hire again.</p><p>But it didn\'t happen. One year, two, three - and the economy only got worse.</p><p>In England, a 50-year-old economist named John Maynard Keynes sat watching the failure of classical theory. In 1936 he published a book that would make him the most influential economist of the century.</p><p>His claim was radical: <strong>the market does not always correct itself.</strong> It can remain stuck in high unemployment - perhaps forever.',
          },
          {
            type: 'source',
            title: 'בטווח הארוך', titleEn: 'In the Long Run',
            quote: '״בטווח הארוך, כולנו מתים. הכלכלנים מציבים לעצמם משימה קלה מדי, חסרת תועלת מדי, אם בעונת הסערה הם רק יכולים לומר לנו שכאשר הסערה תעבור, הים יהיה שוב שטוח.״',
            quoteEn: '"In the long run we are all dead. Economists set themselves too easy, too useless a task if in tempestuous seasons they can only tell us that when the storm is long past the ocean is flat again."',
            attr: 'ג\'ון מיינרד קיינס, A Tract on Monetary Reform, 1923',
            attrEn: 'John Maynard Keynes, A Tract on Monetary Reform, 1923',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'הכלכלנים הקלאסיים אמרו: אל תדאגו לאבטלה - השוק יתקן את עצמו. בעוד חמש שנים, או עשר, האיזון יחזור.</p><p>קיינס ענה: <strong>בטווח הארוך כולנו מתים.</strong> אם לשוק ייקח עשר שנים לתקן את עצמו - אנחנו לא יכולים לחכות. באותן עשר שנים, מיליונים יסבלו.</p><p>ולפי קיינס, הבעיה עוד יותר עמוקה: כשאנשים פוחדים, הם חוסכים. כשחוסכים, קונים פחות. כשקונים פחות, מפעלים מפטרים. ועובדים מובטלים קונים עוד פחות. <strong>ספירלה שמזינה את עצמה.</strong></p><p>איך יוצאים ממנה? לפי קיינס, מישהו צריך להוציא כסף. ואם הפרטים פוחדים - <strong>המדינה תוציא.</strong></p><p><strong>דוגמה מהחיים:</strong> משבר הקורונה 2020. עסקים נסגרו, אנשים פוטרו, הביקוש קרס. ממשלות הוציאו מאות מיליארדים על מענקים. החוב הציבורי קפץ - והכלכלה התחילה לזוז שוב. <strong>זה היה קיינס בפעולה.</strong>',
            contentEn: 'The classical economists said: don\'t worry about unemployment - the market will correct itself. In five years, or ten, balance will return.</p><p>Keynes answered: <strong>in the long run we are all dead.</strong> If it takes the market ten years to correct itself - we cannot wait. In those ten years, millions will suffer.</p><p>And according to Keynes, the problem is even deeper: when people fear, they save. When they save, they buy less. When they buy less, factories fire workers. And unemployed workers buy even less. <strong>A spiral that feeds itself.</strong></p><p>How do you get out of it? According to Keynes, someone has to spend money. And if individuals are afraid - <strong>the state will spend.</strong></p><p><strong>A life example:</strong> The COVID crisis of 2020. Businesses closed, people were fired, demand collapsed. Governments spent hundreds of billions on grants. Public debt jumped - and the economy started moving again. <strong>This was Keynes in action.</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'קיינס לא היה אנטי-שוק. הוא היה כלכלן ליברלי שאהב את השוק - אבל ראה את גבולותיו.</p><p>ההצעה שלו הייתה דרך שלישית בין סמית למרקס: <strong>לתת לשוק לעבוד - אבל להוסיף לו מנגנון חירום.</strong> בזמנים רגילים - המדינה זזה הצידה. בזמני משבר - המדינה נכנסת ומפעילה את הכלכלה.</p><p>אחרי מלחמת העולם השנייה, רוב המדינות המערביות אימצו את הגישה הזו במשך כ-30 שנה - עד שפרידמן ערער עליה.</p><p>אבל ההישג הגדול של קיינס לא נעלם. הוא הראה <strong>שכלכלה אינה מנגנון אוטומטי. היא תוצר של החלטות אנושיות.</strong> השאלה איננה "האם להתערב?" אלא <strong>"מתי, איך, וכמה?"</strong>',
            contentEn: 'Keynes was not anti-market. He was a liberal economist who loved the market - but saw its limits.</p><p>His proposal was a third way between Smith and Marx: <strong>let the market work - but add to it an emergency mechanism.</strong> In normal times - the state steps aside. In times of crisis - the state enters and activates the economy.</p><p>After World War II, most Western countries adopted this approach for about 30 years - until Friedman challenged it.</p><p>But Keynes\'s great achievement did not vanish. He showed <strong>that economics is not an automatic mechanism. It is a product of human decisions.</strong> The question is not "should we intervene?" but <strong>"when, how, and how much?"</strong>',
          },
          {
            type: 'quiz',
            question: 'במשבר הגדול, האבטלה בארה"ב הגיעה ל-25%. כלכלן קלאסי אומר: "תחכו - השוק יתקן את עצמו." איך קיינס היה מגיב?',
            questionEn: 'In the Great Depression, unemployment in the US reached 25%. A classical economist says: "Wait - the market will correct itself." How would Keynes respond?',
            options: [
              'הוא צודק - צריך לחכות שהשוק יחזור לאיזון בעצמו',
              'אין שום דבר שאפשר לעשות במשבר כזה',
              'לפעמים השוק נתקע - והמתנה משמעותה שנים של סבל מיותר'
            ],
            optionsEn: [
              'He is right - we should wait for the market to return to balance on its own',
              'There is nothing that can be done in such a crisis',
              'Sometimes the market gets stuck - and waiting means years of unnecessary suffering'
            ],
            correctIndex: 2,
            explanation: 'קיינס הראה שאיזון של אבטלה גבוהה הוא איזון יציב - הוא לא מתפרק לבד. בלי התערבות, המשבר יכול להימשך שנים. ובמהלך השנים האלה, מיליוני אנשים חיים בעוני. <strong>הקלאסיקנים מציעים סבלנות; קיינס מציע פעולה.</strong>',
            explanationEn: 'Keynes showed that an equilibrium of high unemployment is a stable equilibrium - it does not break apart on its own. Without intervention, the crisis can last for years. And during those years, millions of people live in poverty. <strong>The classicals propose patience; Keynes proposes action.</strong>',
            short: 'השוק יכול להיתקע, והמתנה פירושה שנים של סבל.',
            shortEn: 'Markets can get stuck, and waiting means years of suffering.',
          },
          {
            type: 'quiz',
            question: 'ממשלה במשבר כלכלי לוקחת הלוואה גדולה ומוציאה אותה על בניית כבישים ובתי ספר. חבר אומר: "זה לא הגיוני - איך אפשר לפתור משבר על ידי לקיחת חוב?" איך קיינס היה מסביר את ההיגיון?',
            questionEn: 'A government in economic crisis takes a large loan and spends it on building roads and schools. A friend says: "It doesn\'t make sense - how can you solve a crisis by taking debt?" How would Keynes explain the logic?',
            options: [
              'הידיד צודק - חוב תמיד מחמיר את המצב',
              'ההוצאה הציבורית יוצרת ביקוש שמפעיל מחדש את הכלכלה',
              'ההוצאה נועדה רק לפרסום פוליטי'
            ],
            optionsEn: [
              'The friend is right - debt always makes things worse',
              'Public spending creates demand that re-activates the economy',
              'The spending is just for political publicity'
            ],
            correctIndex: 1,
            explanation: 'ההיגיון הקיינסיאני: כשפרטים פוחדים, הם חוסכים. כשכולם חוסכים, אף אחד לא קונה, ומפעלים מפטרים עובדים. <strong>המדינה היא הצרכן האחרון שיכול להזיז את הכלכלה.</strong> היא מוציאה - עובדים מקבלים שכר - הם קונים - מפעלים מייצרים. החוב הוא השקעה במנוע, לא ויתור.',
            explanationEn: 'The Keynesian logic: when individuals fear, they save. When everyone saves, no one buys, and factories fire workers. <strong>The state is the last consumer that can move the economy.</strong> It spends - workers receive wages - they buy - factories produce. Debt is investment in the engine, not a concession.',
            short: 'כשכולם חוסכים, המדינה היא הקונה שמניע את הכלכלה.',
            shortEn: 'When everyone saves, the state is the buyer that restarts the economy.',
          },
          {
            type: 'quiz',
            question: 'סמית טען שהשוק יוצר רווחה כשנותנים לו לפעול. מה ההתערבות הקיינסיאנית בטענה הזו?',
            questionEn: 'Smith argued that the market creates welfare when we let it operate. What is the Keynesian intervention in this claim?',
            options: [
              'השוק יוצר רווחה רוב הזמן - אבל לא תמיד, ואז נדרשת התערבות',
              'סמית טעה לחלוטין - כלכלה זה לא על שוק כלל',
              'השוק לא יוצר רווחה - תמיד צריך תכנון מרכזי'
            ],
            optionsEn: [
              'The market creates welfare most of the time - but not always, and then intervention is needed',
              'Smith was completely wrong - economics isn\'t about the market at all',
              'The market doesn\'t create welfare - central planning is always needed'
            ],
            correctIndex: 0,
            explanation: 'קיינס לא ביטל את סמית. הוא הוסיף סייג חשוב: <strong>השוק עובד טוב - בזמנים רגילים. במשברים, הוא יכול להיכשל.</strong> ההצעה שלו אינה לבטל את השוק, אלא להוסיף לו מנגנון חירום. בזמנים טובים - תנו לשוק לעבוד. בזמני משבר - תנו למדינה להפעיל את הכלכלה. זוהי "הדרך השלישית" בין סמית למרקס.',
            explanationEn: 'Keynes did not abolish Smith. He added an important caveat: <strong>the market works well - in normal times. In crises, it can fail.</strong> His proposal is not to abolish the market, but to add to it an emergency mechanism. In good times - let the market work. In times of crisis - let the state activate the economy. This is the "third way" between Smith and Marx.',
            short: 'השוק עובד רוב הזמן, אבל במשבר צריך התערבות.',
            shortEn: 'Markets work most of the time, but crises need intervention.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 5, title: 'השוק כשומר על החירות', titleEn: 'Markets and Freedom', thinker: 'מילטון פרידמן', thinkerEn: 'Milton Friedman', thinkerId: 'friedman', xp: 50, sections: [
          {
            type: 'idea',
            title: 'השוק כשומר על החירות', titleEn: 'Markets and Freedom',
            content: 'שיקגו, אמצע המאה ה-20. שלושים שנה אחרי שקיינס לימד את העולם שהמדינה חייבת להתערב, מתחיל לעלות קול אחר. כלכלן בשם מילטון פרידמן, באוניברסיטת שיקגו, יוצא נגד הדומיננטיות הקיינסיאנית.</p><p>הוא ראה משהו שקיינס לא הדגיש: <strong>השוק החופשי אינו רק מנגנון ליעילות כלכלית - הוא יסוד של החירות האנושית.</strong></p><p>הטיעון של פרידמן: <strong>כשהמדינה שולטת בכלכלה, היא שולטת גם בחיים האישיים.</strong> אם הממשלה מחליטה מה לייצר, איך לייצר ועבור מי - היא בעצם מחליטה איך אתה תחיה.</p><p>פרידמן הסתכל על ברית המועצות וראה לא רק חוסר יעילות, אלא אובדן חירות. ואז הכריז: <strong>חופש כלכלי וחופש פוליטי אינם נפרדים. אם תאבד את האחד - תאבד את השני.</strong>',
            contentEn: 'Chicago, mid-20th century. Thirty years after Keynes taught the world that the state must intervene, another voice begins to rise. An economist named Milton Friedman, at the University of Chicago, comes out against Keynesian dominance.</p><p>He saw something Keynes did not emphasize: <strong>the free market is not just a mechanism for economic efficiency - it is a foundation of human freedom.</strong></p><p>Friedman\'s argument: <strong>when the state controls the economy, it also controls personal lives.</strong> If the government decides what to produce, how to produce, and for whom - it essentially decides how you will live.</p><p>Friedman looked at the Soviet Union and saw not just inefficiency, but loss of freedom. Then he declared: <strong>economic freedom and political freedom are inseparable. If you lose one - you\'ll lose the other.</strong>',
          },
          {
            type: 'source',
            title: 'כלכלה וחירות', titleEn: 'Economy and Freedom',
            quote: '״כשהמדינה שולטת באמצעי הפרנסה של אזרחיה, היא שולטת בכל מה שהם יכולים לעשות, לומר או לחשוב.״',
            quoteEn: '"When the state controls the means of livelihood of its citizens, it controls everything they can do, say, or think."',
            attr: 'מילטון פרידמן, Capitalism and Freedom, 1962',
            attrEn: 'Milton Friedman, Capitalism and Freedom, 1962',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'הטיעון של פרידמן מבוסס על תובנה פשוטה: <strong>בשוק חופשי יש לך אפשרויות. בכלכלה מתוכננת - אין.</strong></p><p>אם אתה לא אוהב את המעסיק שלך, אתה יכול לעבור למעסיק אחר. אם אתה לא אוהב את החנות, אתה יכול לקנות במקום אחר. <strong>התחרות נותנת לך כוח</strong> - כי הספקים נאלצים להתחשב בך, אחרת תלך למתחרה.</p><p>בכלכלה מתוכננת, אין למי ללכת. המדינה היא המעסיק, המדינה היא החנות, המדינה היא הכל. <strong>אתה תלוי בה לחלוטין.</strong></p><p><strong>דוגמה מהחיים:</strong> דמיין סופר במדינה שבה הממשלה שולטת בכל ההוצאות לאור. הוא רוצה לכתוב ספר ביקורתי כלפי הממשלה. מי יפרסם אותו? ההוצאה היחידה היא של המדינה - שהיא בעצמה המבוקרת. <strong>בלי שוק חופשי - אין חופש ביטוי פומבי.</strong>',
            contentEn: 'Friedman\'s argument is based on a simple insight: <strong>in a free market, you have options. In a planned economy - there are none.</strong></p><p>If you don\'t like your employer, you can move to another. If you don\'t like the store, you can buy somewhere else. <strong>Competition gives you power</strong> - because suppliers must take you into account, otherwise you\'ll go to a competitor.</p><p>In a planned economy, there\'s no one to go to. The state is the employer, the state is the store, the state is everything. <strong>You are completely dependent on it.</strong></p><p><strong>A life example:</strong> Imagine an author in a country where the government controls all publishing houses. He wants to write a book critical of the government. Who will publish it? The only publisher is the state - which is itself the one being criticized. <strong>Without a free market - there is no public freedom of expression.</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'הצד החזק של פרידמן: כל המדינות הדמוקרטיות הן גם כלכלות שוק. הקשר בין חירות כלכלית לפוליטית אינו רק תיאוריה - הוא תופעה היסטורית.</p><p>אבל יש גם צד בעייתי. פרידמן הניח שחופש פירושו פשוט היעדר התערבות מצד המדינה. ומה עם מי שאין לו משאבים?</p><p>מבקריו טענו: אדם בלי כסף בשוק חופשי הוא <strong>אדם בלי חירות בפועל</strong> - הוא לא יכול לבחור איפה לגור, מה לאכול, איך לטפל בילדיו. <strong>חופש שמותנה בכסף הוא חופש לעשירים בלבד.</strong> סן ייקח את הביקורת הזו ויעמיק אותה.</p><p>אבל פרידמן היה משיב: <strong>טוב יותר חירות שאינה שלמה מאשר היעדר חירות לחלוטין.</strong> בשוק החופשי יש סיכוי לצאת מהעוני; בעריצות - אין סיכוי לצאת מאף מקום.',
            contentEn: 'Friedman\'s strong side: all democratic countries are also market economies. The connection between economic and political freedom is not just theory - it is a historical phenomenon.</p><p>But there is also a problematic side. Friedman assumed that freedom simply means absence of state intervention. And what about those who have no resources?</p><p>His critics argued: a person without money in a free market is <strong>a person without freedom in practice</strong> - he can\'t choose where to live, what to eat, how to care for his children. <strong>Freedom conditioned on money is freedom for the wealthy only.</strong> Sen will take this critique and deepen it.</p><p>But Friedman would have answered: <strong>better an incomplete freedom than no freedom at all.</strong> In a free market there is a chance to escape poverty; in tyranny - there is no chance to escape anywhere.',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "כלכלה זה רק על יעילות. לא קשור לחירות." איך פרידמן היה מערער על הטענה הזו?',
            questionEn: 'A friend says: "Economics is just about efficiency. It has nothing to do with freedom." How would Friedman challenge this claim?',
            options: [
              'כלכלה ופוליטיקה אינן נפרדות - מי ששולט בכלכלה שולט בחיים',
              'הוא צודק - כלכלה היא תחום נפרד מערכים פוליטיים',
              'כלכלה היא רק על כסף, לא על שום ערך עמוק יותר'
            ],
            optionsEn: [
              'Economics and politics are not separate - whoever controls the economy controls life',
              'He\'s right - economics is a field separate from political values',
              'Economics is only about money, not about any deeper value'
            ],
            correctIndex: 0,
            explanation: 'הטענה המרכזית של פרידמן: <strong>חופש כלכלי הוא הבסיס לחופש פוליטי.</strong> כשהמדינה שולטת באמצעי הפרנסה שלך - באיזו עבודה תעבוד ובאיזו דירה תגור - היא שולטת בחיים שלך, ואז גם חופש הביטוי שלך הופך לתיאורטי בלבד.',
            explanationEn: 'Friedman\'s central claim: <strong>economic freedom is the foundation of political freedom.</strong> When the state controls your means of livelihood - what job you\'ll work in and what apartment you\'ll live in - it controls your life, and then even your freedom of expression becomes merely theoretical.',
            short: 'מי ששולט בפרנסה שלכם שולט בחיים שלכם.',
            shortEn: 'Whoever controls your livelihood controls your life.',
          },
          {
            type: 'quiz',
            question: 'קיינס טען שהמדינה חייבת להתערב במשברים כלכליים. איזו תגובה אופיינית לפרידמן?',
            questionEn: 'Keynes argued that the state must intervene in economic crises. What is a typical response from Friedman?',
            options: [
              'קיינס צדק - התערבות ממשלתית תמיד עוזרת',
              'ההתערבות הממשלתית גורמת לבעיות יותר ממה שהיא פותרת',
              'המדינה צריכה להתערב עוד יותר ממה שקיינס הציע'
            ],
            optionsEn: [
              'Keynes was right - government intervention always helps',
              'Government intervention causes more problems than it solves',
              'The state needs to intervene even more than Keynes proposed'
            ],
            correctIndex: 1,
            explanation: 'פרידמן טען שגם המשבר הגדול נגרם בעיקר על ידי טעויות של הבנק המרכזי האמריקאי - ולא על ידי כשל מולד של השוק. <strong>ההתערבות הממשלתית, גם בכוונות טובות, יוצרת עיוותים שמחמירים את המצב.</strong> הפתרון אינו עוד התערבות - אלא כללים יציבים וקבועים שמאפשרים לשוק לתפקד.',
            explanationEn: 'Friedman argued that even the Great Depression was caused mainly by mistakes of the American central bank - not by an inherent failure of the market. <strong>Government intervention, even with good intentions, creates distortions that worsen the situation.</strong> The solution is not more intervention - but stable, fixed rules that allow the market to function.',
            short: 'פרידמן: התערבות, גם בכוונה טובה, מחמירה את המצב.',
            shortEn: 'Friedman: intervention, even well-meant, makes things worse.',
          },
          {
            type: 'quiz',
            question: 'מרקס טען שהשוק מנצל את הפועלים. פרידמן ראה את העניין אחרת. מה הוויכוח?',
            questionEn: 'Marx argued that the market exploits workers. Friedman saw the matter differently. What\'s the debate?',
            options: [
              'פרידמן הסכים עם מרקס - השוק תמיד מנצל',
              'הם הסכימו לחלוטין - שני הוגים זהים בעמדתם',
              'פרידמן ראה את השוק כמשחרר - נותן בחירה גם לחלשים'
            ],
            optionsEn: [
              'Friedman agreed with Marx - the market always exploits',
              'They agreed completely - both thinkers identical in their position',
              'Friedman saw the market as liberating - giving choice even to the weak'
            ],
            correctIndex: 2,
            explanation: 'זו המחלוקת הבסיסית ביותר. <strong>מרקס ראה את הפועל כמי שאין לו ברירה</strong> - מוכרח לעבוד או לרעוב. <strong>פרידמן ראה את הפועל כמי שיש לו אופציות</strong> הודות לתחרות בין מעסיקים, חופש לעזוב וחופש להתפתח. שני ההוגים מסתכלים על אותה מציאות בדיוק ורואים דברים הפוכים - וזהו לב הוויכוח הכלכלי-פוליטי של המאה ה-20.',
            explanationEn: 'This is the most basic dispute. <strong>Marx saw the worker as having no choice</strong> - forced to work or starve. <strong>Friedman saw the worker as having options</strong> thanks to competition between employers, freedom to leave, and freedom to develop. The two thinkers look at exactly the same reality and see opposite things - and this is the heart of the economic-political debate of the 20th century.',
            short: 'מרקס ראה פועל בלי ברירה, פרידמן ראה פועל עם אפשרויות.',
            shortEn: 'Marx saw a worker without choice, Friedman one with options.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 6, title: 'מה הכלכלה באמת מודדת?', titleEn: 'What Economics Measures', thinker: 'אמרטיה סן', thinkerEn: 'Amartya Sen', thinkerId: 'sen', xp: 50, sections: [
          {
            type: 'idea',
            title: 'מה הכלכלה באמת מודדת?', titleEn: 'What Economics Measures',
            content: 'בנגל, הודו, 1943. ילד בן תשע בשם אמרטיה סן רואה משהו שלא יעזוב אותו לעולם: <strong>הרעב הגדול.</strong> בין שניים לשלושה מיליון בני אדם מתים מרעב.</p><p>אבל ההלם של הילד הוא לא רק מהמוות - אלא ממשהו אחר.</p><p><strong>לא היה מחסור באוכל.</strong> הייצור החקלאי בבנגל באותה שנה היה תקין. היה אוכל - אבל לאנשים לא היה כסף לקנותו. הצבא הבריטי אצר מזון לחיילים, ייצא כמויות לחזיתות אחרות, והחרים סירות. המחירים זינקו, ומיליונים מתו ליד אוכל שעמד באסם.</p><p>הילד גדל והפך לכלכלן. <strong>רעב, הוא הראה, אינו תוצאה של חוסר באוכל - הוא תוצאה של חוסר ביכולת לרכוש אותו.</strong></p><p>ולאחר מכן הרחיב את התובנה לטענה גדולה יותר: <strong>כל הכלכלה מודדת את הדברים הלא נכונים.</strong> GDP, צמיחה, שכר - אלה רק כלים. אבל מהי התכלית?',
            contentEn: 'Bengal, India, 1943. A nine-year-old boy named Amartya Sen sees something that will never leave him: <strong>the Great Famine.</strong> Between two and three million people die of hunger.</p><p>But the boy\'s shock is not just from the death - but from something else.</p><p><strong>There was no shortage of food.</strong> Agricultural production in Bengal that year was normal. There was food - but people had no money to buy it. The British army hoarded food for soldiers, exported quantities to other fronts, and confiscated boats. Prices skyrocketed, and millions died next to food sitting in granaries.</p><p>The boy grew up and became an economist. <strong>Hunger, he showed, is not the result of lack of food - it is the result of lack of ability to purchase it.</strong></p><p>And then he expanded the insight into a bigger claim: <strong>all of economics measures the wrong things.</strong> GDP, growth, wages - these are just tools. But what is the purpose?',
          },
          {
            type: 'source',
            title: 'פיתוח כחירות', titleEn: 'Development as Freedom',
            quote: '״הפיתוח יכול להיראות כתהליך של הרחבת היכולות של אנשים לחיות חיים שיש להם סיבה לרצות בהם.״',
            quoteEn: '"Development can be seen as a process of expanding the capabilities of people to live lives they have reason to want."',
            attr: 'אמרטיה סן, Development as Freedom, 1999',
            attrEn: 'Amartya Sen, Development as Freedom, 1999',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'הרעיון המרכזי של סן הוא <strong>גישת היכולות</strong>. הוא הציע שנמדוד הצלחה כלכלית לא דרך מה שיש לאדם - אלא דרך מה שהוא יכול לעשות בפועל.</p><p>הכלכלה הקלאסית מודדת בעיקר GDP. כשהוא עולה, המדינה "מצליחה". אבל סן אומר שההסתכלות הזו מייצרת עיוורון. <strong>ה-GDP סופר כסף וייצור, אבל אינו סופר את היכולת הממשית של בני אדם לפעול.</strong></p><p><strong>דוגמה מהחיים:</strong> שני אנשים מקבלים 5,000 שקלים בחודש.</p><p>הראשון: צעיר בריא בעיר עם תחבורה ציבורית, חינוך חינם, בריאות ציבורית. הוא יכול לחיות, ללמוד, להתפתח.</p><p>השני: קשיש חולה בכפר נידח, בלי תחבורה ובלי בריאות נגישה. רוב כספו הולך על תרופות.</p><p><strong>שניהם מקבלים אותו סכום. אבל היכולות שלהם שונות לחלוטין.</strong>',
            contentEn: 'Sen\'s central idea is the <strong>capabilities approach</strong>. He proposed that we measure economic success not through what a person has - but through what they can actually do.</p><p>Classical economics mainly measures GDP. When it rises, the country "succeeds." But Sen says this view creates blindness. <strong>GDP counts money and production, but does not count the actual capabilities of human beings to act.</strong></p><p><strong>A life example:</strong> Two people receive $5,000 a month.</p><p>The first: a healthy young person in a city with public transportation, free education, public healthcare. He can live, study, develop.</p><p>The second: a sick elderly man in a remote village, without transportation or accessible healthcare. Most of his money goes to medicine.</p><p><strong>Both receive the same amount. But their capabilities are completely different.</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'ההישג של סן שינה את העולם. בעקבות עבודתו, האו"ם פיתח את <strong>מדד הפיתוח האנושי (HDI)</strong> - מדידה שלוקחת בחשבון לא רק GDP, אלא גם תוחלת חיים והשכלה.</p><p>אבל יש לסן עוד תובנה - שמשנה את האופן שבו חושבים על פרידמן. סן ניתח את כל המקרים של רעב המוני במאה ה-20 - וגילה שלא היה בהם אף מקרה אחד של דמוקרטיה מתפקדת. <strong>הדמוקרטיה היא מנגנון הגנה מפני רעב.</strong></p><p>ובזה סן סוגר את הפרק. סמואלסון הגדיר את השאלות, סמית הציע מנגנון, מרקס גילה את הכוח, קיינס פתר משברים, פרידמן הגן על החירות.</p><p><strong>סן שאל שאלה אחרת: לאן אנחנו רוצים שכל זה ייקח אותנו?</strong> הכלכלה אינה מטרה. <strong>היא רק כלי. המטרה היא חיים שאדם בוחר לחיות.</strong>',
            contentEn: 'Sen\'s achievement changed the world. Following his work, the UN developed the <strong>Human Development Index (HDI)</strong> - a measurement that takes into account not only GDP, but also life expectancy and education.</p><p>But Sen has another insight - one that changes how we think about Friedman. Sen analyzed all the cases of mass famine in the 20th century - and discovered that not one of them occurred in a functioning democracy. <strong>Democracy is a protection mechanism against famine.</strong></p><p>And with this Sen closes the chapter. Samuelson defined the questions, Smith proposed a mechanism, Marx discovered the power, Keynes solved crises, Friedman defended freedom.</p><p><strong>Sen asked a different question: where do we want all this to take us?</strong> Economics is not a goal. <strong>It is just a tool. The goal is lives a person chooses to live.</strong>',
          },
          {
            type: 'quiz',
            question: 'מדינה צומחת ב-7% בשנה לאורך עשור וה-GDP (התוצר המקומי הגולמי) שלה גדל, אבל אחוז הנשים שלמדו באוניברסיטה לא השתנה כלל. איך סן היה מעריך את ההצלחה הכלכלית הזו?',
            questionEn: 'A country grows at 7% a year for a decade and its GDP grows, but the percentage of women who studied at university did not change at all. How would Sen evaluate this economic success?',
            options: [
              'הצלחה חלקית בלבד - צמיחה ללא הרחבת יכולות אינה מהווה פיתוח אמיתי',
              'אי-הצלחה - אם הצמיחה לא רחבה, היא לא משמעותית כלל',
              'הצלחה גדולה - הכלכלה צומחת בקצב מהיר'
            ],
            optionsEn: [
              'Only partial success - growth without expanding capabilities is not real development',
              'A failure - if growth is not broad, it has no meaning at all',
              'A great success - the economy is growing rapidly'
            ],
            correctIndex: 0,
            explanation: 'סן היה אומר שצמיחה כלכלית (עליית ה-GDP) היא כלי, לא יעד. <strong>אם המדינה צומחת אך היכולות הבסיסיות של חצי מאזרחיה אינן מתרחבות, הצמיחה לא הגיעה אליהם.</strong> המספרים היבשים שקריים - הם מסתירים את הכישלון של הפיתוח האנושי האמיתי.',
            explanationEn: 'Sen would say that economic growth (GDP growth) is a tool, not a goal. <strong>If a country grows but the basic capabilities of half its citizens are not expanding, the growth has not reached them.</strong> The dry numbers are misleading - they hide the failure of true human development.',
            short: 'צמיחה היא כלי. בלי הרחבת יכולות, זה לא פיתוח.',
            shortEn: 'Growth is a tool. Without wider capabilities, it isn\'t development.',
          },
          {
            type: 'quiz',
            question: 'בבנגל של 1943, מיליוני אנשים מתו ברעב באזור שייצר מספיק אוכל לכל אוכלוסייתו. איך סן הסביר את הסיטואציה הזו?',
            questionEn: 'In Bengal of 1943, millions of people died of hunger in a region that produced enough food for its entire population. How did Sen explain this situation?',
            options: [
              'הייתה בעיה לוגיסטית - האוכל פשוט לא הגיע למקום הנכון',
              'תמיד יש רעב בזמן מלחמות - אין כאן מה להסביר',
              'הרעב נגרם מחוסר ב"זכאויות" - ולא מחוסר פיזי באוכל'
            ],
            optionsEn: [
              'There was a logistical problem - the food simply did not reach the right place',
              'There is always famine in wartime - there\'s nothing to explain here',
              'The famine was caused by a lack of "entitlements" - not by a physical lack of food'
            ],
            correctIndex: 2,
            explanation: 'זו התובנה המכוננת של סן: <strong>רעב אינו בעיה של ייצור, אלא בעיה של גישה ונגישות.</strong> האוכל היה קיים באסמים, אבל לאנשים לא הייתה יכולת לקנות אותו בגלל אינפלציה, אובדן מקומות עבודה והחרמה צבאית בריטית של אספקה וכלי תחבורה. זכאויות - היכולת החוקית והכלכלית לרכוש, לגדל או לקבל מזון - הן הקריטריון האמיתי, ולא נפח הייצור.',
            explanationEn: 'This is Sen\'s founding insight: <strong>famine is not a problem of production, but a problem of access.</strong> The food existed in granaries, but people had no ability to buy it because of inflation, loss of jobs, and British military confiscation of supplies and transportation. Entitlements - the legal and economic ability to purchase, grow, or receive food - are the real criterion, not the volume of production.',
            short: 'האוכל היה קיים. לאנשים לא הייתה גישה אליו.',
            shortEn: 'The food existed. People had no access to it.',
          },
          {
            type: 'quiz',
            question: 'פרידמן אמר ששוק חופשי מבטיח חירות. סן הוסיף הסתייגות לטענה הזו. מהי ההסתייגות?',
            questionEn: 'Friedman said that a free market guarantees freedom. Sen added a caveat to this claim. What is the caveat?',
            options: [
              'שוק חופשי לעולם אינו מבטיח חירות בשום מצב',
              'חירות פורמלית בלבד אינה מספיקה - נדרשת יכולת ממשית לפעול',
              'סן הסכים לחלוטין עם פרידמן - אין ביניהם שום הסתייגות'
            ],
            optionsEn: [
              'A free market never guarantees freedom under any circumstances',
              'Formal freedom alone is not enough - actual capability to act is required',
              'Sen completely agreed with Friedman - there is no caveat between them'
            ],
            correctIndex: 1,
            explanation: 'זו ההסתייגות המרכזית של סן: יש הבדל בין <strong>חופש פורמלי</strong> (המצב שבו החוק והשוק לא מונעים ממך משהו באופן רשמי) לבין <strong>חופש ממשי</strong> (המצב שבו יש לך את המשאבים, הבריאות וההשכלה לפעול). אדם רעב חופשי בשוק החופשי לקנות אוכל - אך אין לו חירות ממשית לבצע זאת כי אין לו כסף. <strong>חירות אמיתית דורשת בניית יכולות בסיסיות.</strong>',
            explanationEn: 'This is Sen\'s central caveat: there is a difference between <strong>formal freedom</strong> (the situation where law and the market do not officially prevent you from something) and <strong>actual freedom</strong> (the situation where you have the resources, health, and education to act). A hungry person is free in the free market to buy food - but he has no actual freedom to do so because he has no money. <strong>True freedom requires building basic capabilities.</strong>',
            short: 'חופש על הנייר לא מספיק. צריך יכולת ממשית לפעול.',
            shortEn: 'Freedom on paper isn\'t enough. You need the real ability to act.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 7, title: 'מה זאת בכלל כלכלה?', titleEn: 'What is Economics Anyway?', thinker: 'סיכום פרק', thinkerEn: 'Chapter Summary', thinkerId: null, xp: 50, isSummary: true, sections: [
          {
            type: 'idea',
            title: 'מה זאת בכלל כלכלה?', titleEn: 'What is Economics Anyway?',
            content: 'התחלנו את הפרק בשאלה פשוטה: <strong>מה זאת בכלל כלכלה?</strong></p><p>עכשיו, אחרי שישה דיאלוגים, ברור שזו לא שאלה תמימה. כי <strong>הכלכלה אינה תחום טכני של מספרים וגרפים - היא שדה ויכוח על איך לארגן חברה אנושית.</strong>',
            contentEn: 'We began the chapter with a simple question: <strong>what is economics anyway?</strong></p><p>Now, after six dialogues, it\'s clear this is not an innocent question. Because <strong>economics is not a technical field of numbers and graphs - it is a field of debate about how to organize human society.</strong>',
          },
          {
            type: 'source',
            isRecap: true,
            title: 'המסע שעברנו', titleEn: 'The Journey We Traveled',
            quote: '״סמואלסון הגדיר את השאלה. סמית הציע מנגנון. מרקס גילה את הכוח. קיינס פתר משברים. פרידמן הגן על החירות. סן שאל לאן כל זה לוקח אותנו.״',
            quoteEn: '"Samuelson defined the question. Smith proposed a mechanism. Marx discovered the power. Keynes solved crises. Friedman defended freedom. Sen asked where all of this is taking us."',
            attr: 'סיכום פרק 1',
            attrEn: 'Chapter 1 Summary',
            content: '<strong>סמואלסון</strong> הגדיר את השאלה: כל חברה חייבת לענות על שלוש שאלות - מה לייצר, איך לייצר, ועבור מי לייצר.</p><p><strong>סמית</strong> הציע מנגנון: השוק. אנשים שפועלים לטובת עצמם יוצרים רווחה לכולם. <strong>מרקס</strong> ערער: השוק אינו נייטרלי - הוא מבנה של כוח. החופש "לעזוב" אינו אמיתי כשהאלטרנטיבה היא רעב.</p><p><strong>קיינס</strong> הראה שהשוק לא תמיד מתקן את עצמו, ובמשברים המדינה חייבת להתערב. <strong>פרידמן</strong> ערער: חופש כלכלי הוא יסוד החירות. כשהמדינה שולטת בכלכלה, היא שולטת בחיים.</p><p><strong>סן</strong> סגר את הפרק: GDP אינו מטרה. <strong>המטרה היא חיים שאדם בוחר לחיות.</strong>',
            contentEn: '<strong>Samuelson</strong> defined the question: every society must answer three questions - what to produce, how to produce, and for whom to produce.</p><p><strong>Smith</strong> proposed a mechanism: the market. People acting in their own interest create welfare for everyone. <strong>Marx</strong> challenged: the market is not neutral - it is a structure of power. The freedom "to leave" is not real when the alternative is starvation.</p><p><strong>Keynes</strong> showed that the market does not always correct itself, and in crises the state must intervene. <strong>Friedman</strong> challenged: economic freedom is the foundation of liberty. When the state controls the economy, it controls life.</p><p><strong>Sen</strong> closed the chapter: GDP is not a goal. <strong>The goal is lives a person chooses to live.</strong>',
          },
          {
            type: 'explanation',
            title: 'מה למדנו בעצם', titleEn: 'What We Actually Learned',
            content: 'הוויכוח על "מה זאת בכלל כלכלה?" נראה טכני. אבל הוא לא.</p><p><strong>כל הוגה ענה אחרת לא בגלל שאחד מהם טעה - אלא כי הם החזיקו בערכים אחרים.</strong> סמית הדגיש חירות. מרקס - שוויון. קיינס - יציבות. פרידמן - חירות מכפייה. סן - יכולות אנושיות.</p><p><strong>אין תשובה אחת ל"מה זאת כלכלה?"</strong> יש מסגרת ויכוח שמשתרעת מ-1776 עד היום.',
            contentEn: 'The debate over "what is economics anyway?" looks technical. But it isn\'t.</p><p><strong>Each thinker answered differently not because one of them was wrong - but because they held different values.</strong> Smith emphasized freedom. Marx - equality. Keynes - stability. Friedman - freedom from coercion. Sen - human capabilities.</p><p><strong>There is no single answer to "what is economics?"</strong> There is a framework of debate that stretches from 1776 to today.',
          },
          {
            type: 'depth',
            title: 'השאלה לפרק הבא', titleEn: 'The Question for the Next Chapter',
            content: 'אבל יש שאלה אחת שכל ההוגים שלנו דרכו עליה בלי לעצור בה: <strong>מה ערכו של דבר?</strong></p><p>למה כוס מים זולה ויהלום יקר? מה הופך משהו ליקר?</p><p>זו השאלה של פרק 2.',
            contentEn: 'But there is one question all of our thinkers stepped over without stopping at it: <strong>what is the value of a thing?</strong></p><p>Why is a glass of water cheap and a diamond expensive? What makes something expensive?</p><p>This is the question of Chapter 2.',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "כלכלה היא תחום מדעי, נטול ערכים." איך הפרק כולו ערער על הטענה הזו?',
            questionEn: 'A friend says: "Economics is a scientific, value-free field." How did the entire chapter challenge this claim?',
            options: [
              'הכלכלה מתעסקת בערכים כי כל מענה לשאלות "מה, איך, ועבור מי" מבוסס על ערכים',
              'החבר צודק - כלכלה היא רק עניין טכני של מספרים',
              'רק סן ערער על זה - שאר ההוגים הסכימו'
            ],
            optionsEn: [
              'Economics deals with values because every answer to the questions "what, how, and for whom" is based on values',
              'The friend is right - economics is just a technical matter of numbers',
              'Only Sen challenged this - the other thinkers agreed'
            ],
            correctIndex: 0,
            explanation: 'זו התובנה המרכזית של הפרק. <strong>השאלות הבסיסיות של הכלכלה הן ערכיות, גם אם הן נראות טכניות.</strong> "מה לייצר?" דורש החלטה אילו צרכים חשובים יותר. "איך לייצר?" דורש החלטה על תנאי עובדים. "עבור מי?" דורש החלטה על חלוקה הוגנת. <strong>אין דרך להתחמק מערכים - רק להסתיר אותם מאחורי נוסחאות.</strong>',
            explanationEn: 'This is the central insight of the chapter. <strong>The basic questions of economics are value-based, even if they look technical.</strong> "What to produce?" requires a decision about which needs are more important. "How to produce?" requires a decision about workers\' conditions. "For whom?" requires a decision about fair distribution. <strong>There is no way to escape values - only to hide them behind formulas.</strong>',
            short: 'כל תשובה ל׳מה, איך ולמי׳ נשענת על ערכים.',
            shortEn: 'Every answer to \'what, how, for whom\' rests on values.',
          },
          {
            type: 'quiz',
            question: 'פוליטיקאי אומר: "אנחנו צריכים מומחים כלכליים שיגידו לנו מה לעשות - הם יודעים את התשובות." איך תגיב לפי מה שלמדנו?',
            questionEn: 'A politician says: "We need economic experts to tell us what to do - they know the answers." How would you respond based on what we learned?',
            options: [
              'הפוליטיקאי צודק - מומחים יודעים יותר טוב',
              'אין "מומחה אובייקטיבי" - לכל מומחה יש הנחות ערכיות שעומדות בבסיס המלצותיו',
              'מומחים יכולים לעזור רק במשברים, לא בהחלטות יומיומיות'
            ],
            optionsEn: [
              'The politician is right - experts know better',
              'There is no "objective expert" - every expert has value assumptions that underlie their recommendations',
              'Experts can help only in crises, not in everyday decisions'
            ],
            correctIndex: 1,
            explanation: 'כל הוגי הפרק היו "מומחים". סמית, מרקס, קיינס, פרידמן, סן - כולם הסיקו מסקנות הפוכות מאותן עובדות. <strong>למה?</strong> כי הם החזיקו בערכים שונים. <strong>כשפוליטיקאי או מומחה אומר "זו ההמלצה הכלכלית" - שווה לשאול: על איזה ערכים היא מבוססת?</strong> פרידמן ימליץ להוריד מסים. סן ימליץ להגדיל השקעה בחינוך. אותה מציאות - מסקנות הפוכות.',
            explanationEn: 'All the thinkers in the chapter were "experts." Smith, Marx, Keynes, Friedman, Sen - all reached opposite conclusions from the same facts. <strong>Why?</strong> Because they held different values. <strong>When a politician or expert says "this is the economic recommendation" - it\'s worth asking: which values is it based on?</strong> Friedman would recommend lowering taxes. Sen would recommend increasing investment in education. Same reality - opposite conclusions.',
            short: 'אין מומחה אובייקטיבי. כל המלצה נשענת על ערכים.',
            shortEn: 'There\'s no objective expert. Every recommendation rests on values.',
          },
          {
            type: 'quiz',
            question: 'בכלכלן מסוים אתה רואה דגש על: יציבות, התערבות ממשלתית במשברים, וחשש משווקים שנעצרים בחוסר ביקוש. על מי מההוגים בפרק מדובר?',
            questionEn: 'In a certain economist you see an emphasis on: stability, government intervention in crises, and concern about markets that halt due to lack of demand. Which of the thinkers in the chapter is being described?',
            options: [
              'אדם סמית - האב המייסד של הליברליזם הכלכלי',
              'מילטון פרידמן - המגן הגדול של השוק החופשי',
              'ג\'ון מיינרד קיינס - שראה משברים כמתמשכים והציע פעולה ממשלתית'
            ],
            optionsEn: [
              'Adam Smith - the founding father of economic liberalism',
              'Milton Friedman - the great defender of the free market',
              'John Maynard Keynes - who saw crises as prolonged and proposed government action'
            ],
            correctIndex: 2,
            explanation: 'קיינס. <strong>הוא טען שהשוק יכול להישאר תקוע באבטלה גבוהה לאורך זמן</strong> - וההמתנה לתיקון עצמי משמעה בזבוז של חיי אדם. הפתרון שלו: כשהפרטים פוחדים והביקוש קורס, המדינה צריכה להוציא כסף ולעורר את הכלכלה. הגישה הזו שלטה ברוב המדינות המערביות אחרי מלחמת העולם השנייה - עד שפרידמן ערער עליה.',
            explanationEn: 'Keynes. <strong>He argued that the market can remain stuck in high unemployment for a long time</strong> - and waiting for self-correction means wasting human lives. His solution: when individuals fear and demand collapses, the state must spend money and stimulate the economy. This approach dominated most Western countries after World War II - until Friedman challenged it.',
            short: 'קיינס: שווקים נתקעים, והמדינה צריכה להוציא כסף.',
            shortEn: 'Keynes: markets get stuck, and the state must spend.',
          },
          { type: 'quiz_summary' },
        ] },
      ],
    },
    {
      id: 2,
      title: 'ערך ומחיר', titleEn: 'Value and Price',
      subtitle: 'מה שווה דבר - ומי קובע?', subtitleEn: 'What is something worth - and who decides?',
      days: [
        { id: 1, title: 'פרדוקס המים והיהלום', titleEn: 'The Paradox of Water and Diamonds', thinker: 'אדם סמית', thinkerEn: 'Adam Smith', thinkerId: 'smith', xp: 50, sections: [
          {
            type: 'idea',
            title: 'פרדוקס המים והיהלום', titleEn: 'The Paradox of Water and Diamonds',
            content: 'נחזור לסמית - אבל הפעם עם שאלה אחרת.</p><p>ב-1776, באותו ספר שבו הציע את "היד הנעלמה", סמית הצביע על משהו מוזר: <strong>דברים חיוניים לחיים - זולים. דברים מותרות - יקרים.</strong></p><p>מים. בלעדיהם לא חיים. ובכל זאת - כמעט חינם. יהלומים. מיותרים לחלוטין. ובכל זאת - שווים הון.</p><p><strong>איך זה אפשרי?</strong> מה שווה ערך באמת - אם לא דברים שאנחנו חייבים?</p><p>זו הייתה השאלה שפתחה את הוויכוח הגדול של הפרק: <strong>מה קובע ערך?</strong>',
            contentEn: 'We return to Smith - but this time with a different question.</p><p>In 1776, in the same book where he proposed "the invisible hand," Smith pointed to something strange: <strong>things essential for life - are cheap. Luxury items - are expensive.</strong></p><p>Water. Without it we cannot live. And yet - almost free. Diamonds. Completely unnecessary. And yet - worth a fortune.</p><p><strong>How is this possible?</strong> What truly has value - if not things we must have?</p><p>This was the question that opened the great debate of the chapter: <strong>what determines value?</strong>',
          },
          {
            type: 'source',
            title: 'ערך-שימוש וערך-חליפין', titleEn: 'Use-Value and Exchange-Value',
            quote: '״אין דבר מועיל יותר ממים, אך אין כמעט דבר שיכול להירכש תמורתם. יהלום, לעומת זאת, כמעט חסר ערך-שימוש - אך כמות עצומה של סחורות אחרות ניתן לרכוש תמורתו.״',
            quoteEn: '"Nothing is more useful than water, but it will purchase scarce anything. A diamond, on the contrary, has scarce any value in use; but a very great quantity of other goods may frequently be had in exchange for it."',
            attr: 'אדם סמית, עושר העמים, ספר ראשון, פרק 4, 1776',
            attrEn: 'Adam Smith, The Wealth of Nations, Book One, Chapter 4, 1776',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'סמית הבחין בין שני סוגי ערך:</p><p><strong>ערך-שימוש:</strong> כמה הדבר מועיל. מים שווים הרבה, יהלום שווה מעט.</p><p><strong>ערך-חליפין:</strong> באיזה מחיר ניתן להחליף אותו. מים שווים מעט, יהלום שווה הרבה.</p><p>הפרדוקס: <strong>שני הערכים סותרים זה את זה.</strong></p><p>סמית הציע תשובה: <strong>ערך-חליפין נקבע על ידי כמות העבודה שנדרשת כדי לייצר את הדבר.</strong> מים - קל להשיג, מעט עבודה, מחיר נמוך. יהלומים - צריך לחפור עמוק, לעבד, להוביל - הרבה עבודה, מחיר גבוה.</p><p><strong>דוגמה מהחיים:</strong> תחשוב על כוס קפה. היא לא חיונית. ובכל זאת - עולה 18 שקלים. למה? כי מאחוריה עומדים חקלאי שגידל את הפולים, סוחר שייבא, מפעל שקלה אותם, ועובד שהכין לך אותה בעמדה. <strong>המחיר משקף את כל העבודה הזו.</strong>',
            contentEn: 'Smith distinguished between two types of value:</p><p><strong>Use-value:</strong> how useful something is. Water is worth a lot, a diamond is worth little.</p><p><strong>Exchange-value:</strong> at what price it can be exchanged. Water is worth little, a diamond is worth a lot.</p><p>The paradox: <strong>the two values contradict each other.</strong></p><p>Smith proposed an answer: <strong>exchange-value is determined by the amount of labor required to produce the item.</strong> Water - easy to obtain, little labor, low price. Diamonds - must be dug deep, processed, transported - much labor, high price.</p><p><strong>A life example:</strong> Think of a cup of coffee. It\'s not essential. And yet - it costs $18. Why? Because behind it stand a farmer who grew the beans, a trader who imported them, a factory that roasted them, and a worker who prepared it for you at the counter. <strong>The price reflects all this labor.</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'תיאוריית ערך-העבודה הייתה הרעיון הדומיננטי בכלכלה במשך 100 שנה. סמית ניסח אותה, מרקס לקח אותה לקיצון - וב-1871 היא קרסה.</p><p><strong>יש בה בעיה גדולה:</strong> לא כל מה שנדרשת לו עבודה - שווה. אם אדם יחפור 100 שנים כדי לייצר אבנים אדומות מיותרות - האם הן יהיו שוות יותר מיהלום שנמצא במקרה ברחוב?</p><p>ברור שלא. <strong>כי הערך לא מגיע רק מהעבודה - הוא מגיע גם ממה שאחרים רוצים.</strong> אבל אם זה כך, אולי העבודה היא בכלל לא המקור של הערך?</p><p>זה הוויכוח שמרקס יקח עוד צעד אחד - ושאחריו תפרוץ "המהפכה השולית" שתשנה הכל.',
            contentEn: 'The labor theory of value was the dominant idea in economics for 100 years. Smith formulated it, Marx took it to an extreme - and in 1871 it collapsed.</p><p><strong>It has a major problem:</strong> not everything that requires labor - is valuable. If a person digs for 100 years to produce useless red stones - are they worth more than a diamond found by chance on the street?</p><p>Obviously not. <strong>Because value doesn\'t come only from labor - it also comes from what others want.</strong> But if so, perhaps labor is not the source of value at all?</p><p>This is the debate Marx will take one step further - and after which "the marginal revolution" will erupt and change everything.',
          },
          {
            type: 'quiz',
            question: 'לפי סמית, למה כוס מים זולה ויהלום יקר?',
            questionEn: 'According to Smith, why is a glass of water cheap and a diamond expensive?',
            options: [
              'כי יהלומים נדירים יותר ממים',
              'כי נדרשת הרבה יותר עבודה כדי לחפור ולעבד יהלום',
              'כי אנשים אוהבים יהלומים יותר ממים'
            ],
            optionsEn: [
              'Because diamonds are rarer than water',
              'Because much more labor is required to dig and process a diamond',
              'Because people love diamonds more than water'
            ],
            correctIndex: 1,
            explanation: '<strong>ערך-חליפין, לפי סמית, נקבע על ידי כמות העבודה שנדרשת.</strong> מים זולים כי קל להשיג אותם; יהלומים יקרים כי צריך לחפור, לעבד ולהוביל. נדירות וטעם אישי - סמית לא ראה בהם את הגורם המכריע. הגורם המכריע הוא כמות העבודה.',
            explanationEn: '<strong>Exchange-value, according to Smith, is determined by the amount of labor required.</strong> Water is cheap because it\'s easy to obtain; diamonds are expensive because they need to be dug, processed, and transported. Rarity and personal taste - Smith did not see them as the decisive factor. The deciding factor is the amount of labor.',
            short: 'לפי סמית, הערך נקבע לפי כמות העבודה.',
            shortEn: 'For Smith, value is set by the amount of labor.',
          },
          {
            type: 'quiz',
            question: 'תחשוב על אדם שמשקיע 100 שעות בעבודה לעצב פסל מחימר זול. בשוק, הפסל נמכר ב-50 שקלים. לפי תיאוריית ערך-העבודה של סמית, מה הבעיה?',
            questionEn: 'Think of a person who invests 100 hours of work designing a sculpture from cheap clay. In the market, the sculpture sells for $50. According to Smith\'s labor theory of value, what is the problem?',
            options: [
              'הפסל אמור להיות שווה הרבה יותר - לפי כמות העבודה',
              'אין בעיה - שוק חופשי קובע מה ששוק חופשי קובע',
              'הפסל אמור להיות שווה פחות - כי החימר זול'
            ],
            optionsEn: [
              'The sculpture should be worth much more - based on the amount of labor',
              'There is no problem - the free market determines what the free market determines',
              'The sculpture should be worth less - because the clay is cheap'
            ],
            correctIndex: 0,
            explanation: 'זו בדיוק החולשה בתיאוריה של סמית. <strong>אם ערך נקבע על ידי עבודה - אז 100 שעות עבודה צריכות לקבוע מחיר גבוה.</strong> אבל בשוק, אנשים פשוט לא מוכנים לשלם. זה רומז שיש משהו אחר שקובע ערך - והוא לא רק העבודה. כאן ייכנס לתמונה מרקס, ואחריו "המהפכה השולית".',
            explanationEn: 'This is precisely the weakness in Smith\'s theory. <strong>If value is determined by labor - then 100 hours of work should set a high price.</strong> But in the market, people simply aren\'t willing to pay. This hints that there is something else that determines value - and it\'s not just labor. This is where Marx will enter the picture, and after him "the marginal revolution."',
            short: '100 שעות עבודה ונמכר ב-50: העבודה לבד לא קובעת ערך.',
            shortEn: '100 hours of work, sold for $50: labor alone doesn\'t set value.',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "ערך הוא דבר אובייקטיבי - תלוי בכמה משאבים וזמן הושקעו בייצור." איך תגיב לפי מה שלמדנו?',
            questionEn: 'A friend says: "Value is something objective - it depends on how many resources and time were invested in production." How would you respond based on what we learned?',
            options: [
              'החבר צודק לחלוטין - זו עמדת סמית והיא נכונה',
              'החבר טועה לחלוטין - ערך הוא רק עניין סובייקטיבי',
              'זו עמדת סמית, אבל מאז 1871 הכלכלה מבינה שזה לא מספיק'
            ],
            optionsEn: [
              'The friend is completely right - this is Smith\'s position and it is correct',
              'The friend is completely wrong - value is purely subjective',
              'This is Smith\'s position, but since 1871 economics has understood that it\'s not enough'
            ],
            correctIndex: 2,
            explanation: 'החבר מבטא את עמדת סמית - שערך טמון בחפץ עצמו, בעבודה שמושקעת בו. <strong>זו הייתה הגישה הדומיננטית במשך 100 שנה - עד "המהפכה השולית" של 1871, שהראתה שערך תלוי לא רק במה שמושקע, אלא גם בכמה אנשים רוצים את הדבר ברגע נתון.</strong> נגיע לזה בדיאלוג 3.',
            explanationEn: 'The friend expresses Smith\'s position - that value resides in the object itself, in the labor invested in it. <strong>This was the dominant approach for 100 years - until "the marginal revolution" of 1871, which showed that value depends not only on what is invested, but also on how much people want the item at a given moment.</strong> We\'ll get to this in Dialogue 3.',
            short: 'זו עמדת סמית, אבל מאז 1871 יודעים שהיא לא מספיקה.',
            shortEn: 'That\'s Smith\'s view, but since 1871 we know it\'s not enough.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 2, title: 'ערך עודף', titleEn: 'Surplus Value', thinker: 'קרל מרקס', thinkerEn: 'Karl Marx', thinkerId: 'marx', xp: 50, sections: [
          {
            type: 'idea',
            title: 'ערך עודף', titleEn: 'Surplus Value',
            content: 'מרקס לקח את תיאוריית ערך-העבודה של סמית - והפנה אותה כנגד הקפיטליזם עצמו.</p><p>ההיגיון שלו פשוט ואכזרי. אם <strong>ערך נוצר רק על ידי עבודה</strong> (כפי שסמית טען), אז המקור היחיד לערך במפעל הוא העובד.</p><p>המכונה? מישהו ייצר אותה - עבודה. החומרים? מישהו כרה והוביל אותם - עבודה. הבניין? מישהו בנה אותו - עבודה.</p><p><strong>הון, לעצמו, לא יוצר שום דבר. הוא רק עבודה מוקפאת מן העבר.</strong></p><p>אז למה הפועל מקבל 100 שקלים על יום עבודה - והמפעל גורף 500? <strong>מאיפה מגיעים ה-400 הנוספים?</strong></p><p>תשובת מרקס הייתה הפצצה הגדולה של הקפיטל: <strong>הם מגיעים מהפועל. מהעבודה שלו, שלא שולמה לו.</strong> זה ה"ערך העודף".',
            contentEn: 'Marx took Smith\'s labor theory of value - and turned it against capitalism itself.</p><p>His logic is simple and ruthless. If <strong>value is created only by labor</strong> (as Smith claimed), then the only source of value in a factory is the worker.</p><p>The machine? Someone produced it - labor. The materials? Someone mined and transported them - labor. The building? Someone built it - labor.</p><p><strong>Capital, on its own, creates nothing. It is just frozen labor from the past.</strong></p><p>So why does the worker receive $100 for a day\'s work - while the factory rakes in 500? <strong>Where do the additional 400 come from?</strong></p><p>Marx\'s answer was the great bombshell of Capital: <strong>they come from the worker. From his labor, which was not paid to him.</strong> This is "surplus value."',
          },
          {
            type: 'source',
            title: 'ערך עודף', titleEn: 'Surplus Value',
            quote: '״הקפיטליסט שילם את הערך של כוח-העבודה. אבל כוח-העבודה, כשנעשה בו שימוש, יוצר ערך גדול יותר ממה ששולם עליו. ההפרש - הערך העודף - שייך לקפיטליסט.״',
            quoteEn: '"The capitalist paid the value of labor-power. But labor-power, when used, creates a value greater than what was paid for it. The difference - surplus value - belongs to the capitalist."',
            attr: 'קרל מרקס, הקפיטל, כרך ראשון, 1867',
            attrEn: 'Karl Marx, Capital, Volume One, 1867',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'הקפיטליסט שילם <strong>את הערך של כוח-העבודה</strong> - כלומר, כמה עולה לפועל לחיות יום נוסף (אוכל, דיור, וכו\'). נניח: 100 שקלים.</p><p>אבל הפועל, כשהוא עובד, <strong>לא מייצר רק 100 שקלים של ערך.</strong> ב-3 שעות עבודה הוא כבר מכסה את ה-100 שלו. ובשאר היום - 5 שעות נוספות - הוא ממשיך לייצר ערך. <strong>הערך הזה הולך לקפיטליסט.</strong></p><p>זה ה"ערך העודף". <strong>רווח אינו "פרס על השקעה" - הוא עבודה לא משולמת.</strong></p><p><strong>דוגמה מהחיים:</strong> אתה עובד 8 שעות במחסן של אמזון. בשעה הראשונה אתה כבר ייצרת ערך שמכסה את היומון שלך. בשעות 2-8 - אתה ממשיך לייצר. הערך הזה - מאות אלפי דולרים ברבעון - הופך לרווח של בעלי המניות.',
            contentEn: 'The capitalist paid <strong>the value of labor-power</strong> - meaning, how much it costs the worker to live one more day (food, housing, etc.). Let\'s say: $100.</p><p>But the worker, when working, <strong>doesn\'t produce only $100 of value.</strong> In 3 hours of work he already covers his 100. And for the rest of the day - 5 additional hours - he continues to produce value. <strong>That value goes to the capitalist.</strong></p><p>This is "surplus value." <strong>Profit is not "a reward for investment" - it is unpaid labor.</strong></p><p><strong>A life example:</strong> You work 8 hours in an Amazon warehouse. In the first hour you already produced value that covers your daily wage. In hours 2-8 - you continue to produce. That value - hundreds of thousands of dollars per quarter - becomes profit for the shareholders.',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'זו הפצצה האידיאולוגית של הקפיטל. <strong>רווח אינו עניין מוסרי או טכני. הוא תוצאה מתמטית של ניצול.</strong></p><p>הקפיטליסט אינו "אדם רע". הוא פועל לפי הגיון המערכת. אם לא ינצל ערך עודף - מתחרהו יעשה זאת, ויפיל אותו. <strong>המערכת כולה בנויה על שאיבת ערך עודף מעובדים.</strong></p><p>אבל יש חולשה אחת מהותית בכל הטיעון של מרקס. הוא בנוי על הנחה אחת: <strong>שערך מגיע רק מעבודה.</strong> בדיאלוג הבא נראה איך, ב-1871, שלושה כלכלנים פרצו את ההנחה הזו והקימו תיאוריה חדשה - <strong>"המהפכה השולית"</strong> - שתפיל את הבסיס של תיאוריית ערך-העבודה.</p><p>ובכל זאת, גם בלי תיאוריית ערך-העבודה, השאלה ששאל מרקס - <strong>מהיכן בא הרווח?</strong> - נשאלת עד היום.',
            contentEn: 'This is the ideological bombshell of Capital. <strong>Profit is not a moral or technical matter. It is a mathematical result of exploitation.</strong></p><p>The capitalist is not "a bad person." He acts according to the logic of the system. If he doesn\'t extract surplus value - his competitor will, and will drive him out. <strong>The entire system is built on the extraction of surplus value from workers.</strong></p><p>But there is one fundamental weakness in Marx\'s whole argument. It is built on one assumption: <strong>that value comes only from labor.</strong> In the next dialogue we\'ll see how, in 1871, three economists broke that assumption and built a new theory - <strong>"the marginal revolution"</strong> - which would topple the foundation of the labor theory of value.</p><p>And yet, even without the labor theory of value, the question Marx asked - <strong>where does profit come from?</strong> - is still being asked today.',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "רווח הוא פרס על השקעה - בלי בעלי-הון שמסכנים את כספם, לא יהיו מפעלים." איך מרקס היה מערער על הטענה הזו?',
            questionEn: 'A friend says: "Profit is a reward for investment - without capital-holders who risk their money, there would be no factories." How would Marx challenge this claim?',
            options: [
              'ההון עצמו הוא תוצר של עבודה - והרווח הוא הפער בין מה שהעובדים יצרו לבין מה ששולם להם',
              'הוא צודק - בלי השקעה אין כלכלה',
              'רווח הוא תוצאה של מחירי השוק, לא של פעילות המפעל'
            ],
            optionsEn: [
              'Capital itself is a product of labor - and profit is the gap between what workers produced and what was paid to them',
              'He is right - without investment there is no economy',
              'Profit is a result of market prices, not of factory activity'
            ],
            correctIndex: 0,
            explanation: 'מרקס היה מצביע על דבר אחד: <strong>המכונות, החומרים והבניין הם גם הם תוצר של עבודה - עבודה מוקפאת מן העבר.</strong> ההון לעצמו אינו יוצר שום דבר. רק העובד החי יוצר ערך חדש. <strong>לכן הרווח אינו פרס על "סיכון" או "השקעה" - הוא הפער בין מה שהעובד יצר לבין מה ששילמו לו.</strong>',
            explanationEn: 'Marx would point to one thing: <strong>the machines, materials, and building are also a product of labor - frozen labor from the past.</strong> Capital on its own creates nothing. Only the living worker creates new value. <strong>Therefore profit is not a reward for "risk" or "investment" - it is the gap between what the worker created and what was paid to him.</strong>',
            short: 'גם ההון הוא עבודה מוקפאת. הרווח הוא עבודה שלא שולמה.',
            shortEn: 'Capital is frozen labor too. Profit is unpaid labor.',
          },
          {
            type: 'quiz',
            question: 'חברה גדולה מעבירה את כל הייצור שלה מארה"ב לבנגלדש, שם השכר נמוך פי 20. הרווח שלה זינק. הבעלים מסבירים: "אנחנו פשוט מנהלים עסק יעיל." מה מרקס היה אומר?',
            questionEn: 'A large company moves all its production from the US to Bangladesh, where wages are 20 times lower. Its profit soared. The owners explain: "We are simply running an efficient business." What would Marx say?',
            options: [
              'זו תוצאה טבעית של כלכלה גלובלית',
              'הניצול לא נעלם - הוא רק עבר מקום',
              'זה לא ניצול אם הפועלים הבנגלים הסכימו מרצונם'
            ],
            optionsEn: [
              'This is a natural result of a global economy',
              'Exploitation has not disappeared - it has only changed location',
              'It is not exploitation if the Bangladeshi workers agreed freely'
            ],
            correctIndex: 1,
            explanation: '<strong>המבנה לא השתנה - רק המיקום.</strong> ה"ערך העודף" שזורם לבעלים גדל, פשוט כי שלמים עכשיו פחות לעובדים. ו"ההסכמה החופשית" של הפועל הבנגלי? לפי מרקס, היא לא חופש אמיתי - הוא חתם כי האלטרנטיבה היא רעב.',
            explanationEn: '<strong>The structure has not changed - only the location.</strong> The "surplus value" flowing to the owners grew, simply because workers are now paid less. And the "free agreement" of the Bangladeshi worker? According to Marx, it is not real freedom - he signed because the alternative is starvation.',
            short: 'הניצול לא נעלם, הוא רק עבר מקום.',
            shortEn: 'The exploitation didn\'t vanish, it just moved.',
          },
          {
            type: 'quiz',
            question: 'אם תיאוריית ערך-העבודה של סמית ומרקס אינה נכונה (כפי שטענה המהפכה השולית של 1871), האם זה אומר שמרקס לא רלוונטי היום?',
            questionEn: 'If Smith and Marx\'s labor theory of value is not correct (as the 1871 marginal revolution claimed), does that mean Marx is not relevant today?',
            options: [
              'כן - אם הבסיס שלו נפל, גם המסקנות נופלות',
              'השאלה לא רלוונטית - מרקס היה רק היסטוריון',
              'לא - השאלה ששאל "מאיפה בא הרווח?" עדיין נשאלת בכלכלה המודרנית'
            ],
            optionsEn: [
              'Yes - if his foundation fell, the conclusions also fall',
              'The question is not relevant - Marx was only a historian',
              'No - the question he asked "where does profit come from?" is still being asked in modern economics'
            ],
            correctIndex: 2,
            explanation: 'הבסיס המתמטי של מרקס (תיאוריית ערך-העבודה) אכן נפל. <strong>אבל השאלה היותר עמוקה - מהיכן בא הרווח? - לא נפלה.</strong> היום כלכלנים בודקים את אותה שאלה בכלים אחרים: למה שכר העובדים בארה"ב לא עלה מ-1980 בעוד התפוקה גדלה פי 4? למה רווחי החברות הגדולות זינקו? <strong>מרקס פתח שאלה שעדיין מטרידה אותנו - גם אם התשובה שלו לא הייתה הכי מדויקת.</strong>',
            explanationEn: 'Marx\'s mathematical foundation (the labor theory of value) did fall. <strong>But the deeper question - where does profit come from? - did not fall.</strong> Today economists examine the same question with other tools: why have US wages not risen since 1980 while productivity grew fourfold? Why have profits of large companies soared? <strong>Marx opened a question that still troubles us - even if his answer was not the most accurate.</strong>',
            short: 'התיאוריה נפלה, אבל השאלה ׳מאיפה בא הרווח?׳ נשארה.',
            shortEn: 'The theory fell, but \'where does profit come from?\' remains.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 3, title: 'המהפכה השולית', titleEn: 'The Marginal Revolution', thinker: 'ויליאם סטנלי ג\'בונס', thinkerEn: 'William Stanley Jevons', thinkerId: 'jevons', xp: 50, sections: [
          {
            type: 'idea',
            title: 'המהפכה השולית', titleEn: 'The Marginal Revolution',
            content: '1871. שלושה כלכלנים - <strong>ויליאם סטנלי ג\'בונס</strong> באנגליה, <strong>קרל מנגר</strong> באוסטריה, ו<strong>לאון וולראס</strong> בשווייץ - מפרסמים, <strong>בלי לתאם ביניהם</strong>, את אותה תובנה.</p><p>זה לא צירוף מקרים. זה היה הרעיון שהיה באוויר.</p><p>התובנה: <strong>תיאוריית ערך-העבודה של סמית ומרקס שגויה.</strong></p><p>ערך לא מגיע מעבודה. הוא לא תכונה של חפץ. הוא לא משהו אובייקטיבי שאפשר למדוד.</p><p><strong>ערך מגיע מהאדם שמסתכל על החפץ.</strong> מהרצון שלו. מהצורך שלו ברגע מסוים.</p><p>זה נשמע פשוט. אבל זו הייתה רעידת אדמה. <strong>כל הכלכלה הקלאסית קרסה ביום אחד.</strong>',
            contentEn: '1871. Three economists - <strong>William Stanley Jevons</strong> in England, <strong>Carl Menger</strong> in Austria, and <strong>Léon Walras</strong> in Switzerland - publish, <strong>without coordinating with one another</strong>, the same insight.</p><p>This is not a coincidence. It was the idea that was in the air.</p><p>The insight: <strong>the labor theory of value of Smith and Marx is wrong.</strong></p><p>Value does not come from labor. It is not a property of an object. It is not something objective that can be measured.</p><p><strong>Value comes from the person looking at the object.</strong> From their desire. From their need at a particular moment.</p><p>It sounds simple. But it was an earthquake. <strong>All of classical economics collapsed in a single day.</strong>',
          },
          {
            type: 'source',
            title: 'ערך סובייקטיבי', titleEn: 'Subjective Value',
            quote: '״ערך הוא יחס סובייקטיבי שאדם מקנה לדבר. הוא אינו תכונה של הדבר עצמו - הוא תוצאה של החשיבות שיש לדבר עבור הסיפוק של אדם מסוים.״',
            quoteEn: '"Value is a subjective relation that a person attributes to a thing. It is not a property of the thing itself - it is the result of the importance the thing has for the satisfaction of a particular person."',
            attr: 'ויליאם סטנלי ג\'בונס, תיאוריה של הכלכלה הפוליטית, 1871',
            attrEn: 'William Stanley Jevons, Theory of Political Economy, 1871',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'ג\'בונס פתר את פרדוקס המים והיהלום של סמית בצורה גאונית. הוא הציע את המושג <strong>"תועלת שולית"</strong>.</p><p>תועלת שולית היא התועלת של היחידה <strong>הבאה</strong> - לא של היחידה הראשונה.</p><p>תחשוב על מים. במדבר, אחרי 24 שעות ללא שתייה - <strong>כוס המים הראשונה שלך שווה הון.</strong> כוס המים השנייה - עדיין שווה הרבה. הכוס העשירית - לא משנה הרבה. הכוס המאה - היית מעדיף שמישהו יקח אותה.</p><p><strong>אותה כוס מים. אותו ערך-שימוש לכאורה. ערך-חליפין שונה לחלוטין.</strong></p><p>הסיבה: <strong>ערך תלוי בכמות שיש לך כבר.</strong> מים - יש בשפע, כך שהכוס הבאה כמעט לא שווה. יהלומים - יש מעט, כך שיהלום נוסף שווה הרבה.</p><p><strong>דוגמה מהחיים:</strong> ארוחת הבוקר הראשונה ביום - חשובה. ארוחת הצהריים - נחמדה. ארוחת הערב הרביעית באותו יום - תהיה גועלית. <strong>אותו אוכל. ערך מתחלף לפי הכמות שכבר אכלת.</strong>',
            contentEn: 'Jevons solved Smith\'s paradox of water and diamonds brilliantly. He proposed the concept of <strong>"marginal utility"</strong>.</p><p>Marginal utility is the utility of the <strong>next</strong> unit - not of the first unit.</p><p>Think about water. In the desert, after 24 hours without drinking - <strong>your first glass of water is worth a fortune.</strong> The second glass - still worth a lot. The tenth glass - doesn\'t matter much. The hundredth glass - you\'d prefer someone took it away.</p><p><strong>The same glass of water. The same use-value, supposedly. Completely different exchange-value.</strong></p><p>The reason: <strong>value depends on how much you already have.</strong> Water - exists in abundance, so the next glass is hardly worth anything. Diamonds - there are few, so an additional diamond is worth a lot.</p><p><strong>A life example:</strong> Your first meal of the day - important. Lunch - nice. The fourth dinner on the same day - would be disgusting. <strong>The same food. Value shifts based on how much you\'ve already eaten.</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'המהפכה השולית שינתה את הכלכלה לנצח.</p><p><strong>מסמית ומרקס:</strong> ערך הוא תכונה של חפץ. הוא נמצא בו, ונקבע על ידי העבודה שהושקעה בו.</p><p><strong>מג\'בונס ולחבריו:</strong> ערך הוא יחס בין אדם לחפץ. הוא נמצא <strong>בעיני המתבונן</strong>, ונקבע על ידי הרצון שלו ברגע נתון.</p><p>ההשלכות עצומות. אם ערך הוא סובייקטיבי - <strong>אין דבר כזה "מחיר צודק".</strong> מחיר שצרכן מוכן לשלם - זה המחיר הנכון, לרגע הזה.</p><p>זה הבסיס של הכלכלה המודרנית. <strong>כל ספר לימוד היום מתחיל מתועלת שולית.</strong> אבל גם פתח שאלות חדשות - שאלות שילוו אותנו בדיאלוגים הבאים.',
            contentEn: 'The marginal revolution changed economics forever.</p><p><strong>From Smith and Marx:</strong> value is a property of an object. It resides in it, and is determined by the labor invested in it.</p><p><strong>From Jevons and his colleagues:</strong> value is a relation between a person and an object. It resides <strong>in the eye of the beholder</strong>, and is determined by their desire at a given moment.</p><p>The implications are enormous. If value is subjective - <strong>there is no such thing as a "just price."</strong> The price a consumer is willing to pay - is the right price, for this moment.</p><p>This is the foundation of modern economics. <strong>Every textbook today begins with marginal utility.</strong> But it also opened new questions - questions that will accompany us in the coming dialogues.',
          },
          {
            type: 'quiz',
            question: 'חברה מציגה חולצה בחנות במחיר 100 שקלים. אותה חולצה בדיוק - אריג, גזרה, ייצור - נמכרת בחנות אחרת ב-500 שקלים, רק בגלל מותג יוקרה. לפי הגישה השולית, מי קובע מהו הערך האמיתי של החולצה?',
            questionEn: 'A company displays a shirt in a store at $100. The exact same shirt - fabric, cut, production - is sold in another store for $500, just because of a luxury brand. According to the marginal approach, who determines the true value of the shirt?',
            options: [
              'הממשלה - שצריכה לפקח שמחירים לא יהיו מנופחים',
              'החולצה עצמה - לפי כמה עבודה הושקעה בייצורה',
              'הצרכן - אם מישהו מוכן לשלם 500, זה הערך האמיתי לרגע הזה'
            ],
            optionsEn: [
              'The government - which should regulate so that prices are not inflated',
              'The shirt itself - based on how much labor was invested in its production',
              'The consumer - if someone is willing to pay $500, that is the true value for this moment'
            ],
            correctIndex: 2,
            explanation: 'זה ליבת המהפכה השולית. <strong>ערך אינו תכונה של החולצה - הוא יחס בין הצרכן לחפץ.</strong> אם הצרכן מוכן לשלם 500 בגלל המותג - אז 500 הוא הערך, לרגע הזה. הגישה הזו רדיקלית: אין "מחיר אובייקטיבי" של החולצה. יש רק מה שמישהו מוכן לשלם תמורתה.',
            explanationEn: 'This is the heart of the marginal revolution. <strong>Value is not a property of the shirt - it is a relation between the consumer and the object.</strong> If the consumer is willing to pay $500 because of the brand - then $500 is the value, for this moment. This approach is radical: there is no "objective price" of the shirt. There is only what someone is willing to pay for it.',
            short: 'ערך הוא לא תכונה של החולצה, אלא כמה מוכנים לשלם.',
            shortEn: 'Value isn\'t in the shirt, it\'s what someone will pay.',
          },
          {
            type: 'quiz',
            question: 'אדם רעב נכנס למסעדה ומזמין המבורגר. את הראשון הוא טורף בהנאה גדולה. המבורגר שני - עדיין מספק. את השלישי הוא בקושי גומר. את הרביעי - הוא משאיר חצי. איזה מושג מסביר מה קרה כאן?',
            questionEn: 'A hungry person enters a restaurant and orders a hamburger. He devours the first one with great pleasure. The second hamburger - still satisfying. He barely finishes the third. He leaves half of the fourth. What concept explains what happened here?',
            options: [
              'שינוי מצב רוח - אנשים פשוט מתעייפים מאוכל',
              'תועלת שולית פוחתת - כל המבורגר נוסף שווה לו פחות',
              'בעיית האיכות - אולי ההמבורגרים האחרונים פחות טעימים'
            ],
            optionsEn: [
              'Change of mood - people just get tired of food',
              'Diminishing marginal utility - each additional hamburger is worth less to him',
              'Quality issue - perhaps the later hamburgers were less tasty'
            ],
            correctIndex: 1,
            explanation: 'זה התרחיש הקלאסי של <strong>תועלת שולית פוחתת</strong>. ההמבורגר עצמו לא השתנה - היכולת שלך ליהנות ממנו כן. <strong>התועלת של היחידה הבאה תלויה בכמה כבר יש לך.</strong> אותו עיקרון מסביר למה כוס המים העשירית שווה פחות מהראשונה, ולמה השעה השלישית של עבודה נוספת ביום מעייפת יותר מהשעה הראשונה.',
            explanationEn: 'This is the classic scenario of <strong>diminishing marginal utility</strong>. The hamburger itself did not change - your ability to enjoy it did. <strong>The utility of the next unit depends on how much you already have.</strong> The same principle explains why the tenth glass of water is worth less than the first, and why the third hour of additional work in a day is more tiring than the first hour.',
            short: 'תועלת שולית פוחתת: כל המבורגר נוסף שווה פחות.',
            shortEn: 'Diminishing marginal utility: each extra burger is worth less.',
          },
          {
            type: 'quiz',
            question: 'אם ערך הוא סובייקטיבי - מה שאני מוכן לשלם - האם מרקס היה מסכים שאין יותר ניצול בקפיטליזם? איך אפשר לשלב את שתי הגישות?',
            questionEn: 'If value is subjective - what I\'m willing to pay - would Marx agree that there is no more exploitation in capitalism? How can the two approaches be combined?',
            options: [
              'שתי השאלות שונות - איך נקבע מחיר היא שאלה אחת, איך מתחלק הרווח היא שאלה אחרת',
              'המהפכה השולית הוכיחה שמרקס טעה לחלוטין - אין ניצול',
              'צריך לוותר על תועלת שולית ולחזור לתיאוריית ערך-העבודה'
            ],
            optionsEn: [
              'The two questions are different - how a price is determined is one question, how profit is distributed is another',
              'The marginal revolution proved Marx was completely wrong - there is no exploitation',
              'We need to abandon marginal utility and return to the labor theory of value'
            ],
            correctIndex: 0,
            explanation: 'זו תובנה מתוחכמת. <strong>המהפכה השולית פתרה איך נקבע מחיר - לא איך מתחלק הרווח.</strong> גם אם מחיר חולצה הוא 500 שקלים כי הצרכן מוכן לשלם - עדיין נשארת השאלה: כמה מתוך ה-500 הולך לעובד שתפר, וכמה לבעלי המניות? <strong>שתי השאלות נפרדות, ושתיהן עדיין רלוונטיות בכלכלה המודרנית.</strong>',
            explanationEn: 'This is a sophisticated insight. <strong>The marginal revolution solved how a price is determined - not how profit is distributed.</strong> Even if the price of a shirt is $500 because the consumer is willing to pay - there still remains the question: how much of the $500 goes to the worker who sewed it, and how much to the shareholders? <strong>The two questions are separate, and both are still relevant in modern economics.</strong>',
            short: 'איך נקבע מחיר ואיך מתחלק הרווח הן שתי שאלות שונות.',
            shortEn: 'How price is set and how profit is split are different questions.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 4, title: 'היצע, ביקוש, והמחיר', titleEn: 'Supply, Demand, and Price', thinker: 'אלפרד מרשל', thinkerEn: 'Alfred Marshall', thinkerId: 'marshall', xp: 50, sections: [
          {
            type: 'idea',
            title: 'היצע, ביקוש, והמחיר', titleEn: 'Supply, Demand, and Price',
            content: 'בסוף המאה ה-19, הכלכלה הייתה במלחמה.</p><p>מצד אחד עמדו סמית ומרקס: <strong>ערך מגיע מעבודה.</strong> מצד שני עמדו ג\'בונס, מנגר ווולראס: <strong>ערך מגיע מתועלת שולית - מהרצון של הצרכן.</strong></p><p>מי צודק? מי קובע את המחיר - היצרן או הצרכן?</p><p>ב-1890, כלכלן בריטי בשם <strong>אלפרד מרשל</strong> פרסם את אחד הספרים החשובים בהיסטוריה של הכלכלה: <em>"עקרונות הכלכלה"</em>. וסיים את הוויכוח באלגנטיות.</p><p><strong>שני הצדדים צודקים. ושני הצדדים תופסים רק חצי מהתמונה.</strong></p><p><strong>המחיר אינו נקבע על ידי היצרן, ולא על ידי הצרכן. הוא נקבע במפגש ביניהם.</strong></p><p>מרשל שרטט שני קווים על דף - אחד עולה (היצע), אחד יורד (ביקוש). הם נפגשים בנקודה אחת. <strong>בנקודה הזו נמצא המחיר.</strong></p><p>זו הייתה דיאגרמה. אבל היא שינתה את הכלכלה לעולמים.',
            contentEn: 'At the end of the 19th century, economics was at war.</p><p>On one side stood Smith and Marx: <strong>value comes from labor.</strong> On the other side stood Jevons, Menger, and Walras: <strong>value comes from marginal utility - from the consumer\'s desire.</strong></p><p>Who is right? Who determines the price - the producer or the consumer?</p><p>In 1890, a British economist named <strong>Alfred Marshall</strong> published one of the most important books in the history of economics: <em>"Principles of Economics."</em> And ended the debate with elegance.</p><p><strong>Both sides are right. And both sides capture only half of the picture.</strong></p><p><strong>The price is not determined by the producer, nor by the consumer. It is determined in the meeting between them.</strong></p><p>Marshall drew two lines on a page - one rising (supply), one falling (demand). They meet at one point. <strong>At that point lies the price.</strong></p><p>It was a diagram. But it changed economics forever.',
          },
          {
            type: 'source',
            title: 'שני הכוחות', titleEn: 'The Two Forces',
            quote: '״אנחנו יכולים להתווכח אם זה הסכין העליון או התחתון של המספריים שחותך פיסת נייר. אבל ברור שיש צורך בשני הסכינים. כך גם המחיר נקבע על ידי שני כוחות - היצע וביקוש - ולא על ידי אחד מהם.״',
            quoteEn: '"We might as well dispute whether it is the upper or the under blade of a pair of scissors that cuts a piece of paper. But it is clear that both blades are needed. So too the price is determined by two forces - supply and demand - and not by one of them."',
            attr: 'אלפרד מרשל, עקרונות הכלכלה, 1890',
            attrEn: 'Alfred Marshall, Principles of Economics, 1890',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'תחשוב על שוק הירקות.</p><p><strong>ביקוש:</strong> כמה אתה מוכן לשלם על מלפפון? אם הוא עולה 1 שקל - תקנה 5. אם 10 שקלים - תקנה אחד. אם 50 שקלים - לא תקנה בכלל. <strong>ככל שהמחיר עולה - אתה רוצה פחות.</strong> זה קו יורד.</p><p><strong>היצע:</strong> כמה החקלאי מוכן לייצר? אם הוא מקבל 1 שקל - לא משתלם לו, לא ייצר. אם 10 שקלים - ייצר כמות סבירה. אם 50 שקלים - ייצר כמה שיוכל. <strong>ככל שהמחיר עולה - הוא רוצה לייצר יותר.</strong> זה קו עולה.</p><p><strong>איפה תיסגר העסקה?</strong> במחיר שבו שני הקווים נפגשים. נגיד: 7 שקלים. <strong>במחיר הזה, הכמות שאתה רוצה לקנות שווה לכמות שהחקלאי רוצה למכור.</strong> שיווי משקל.',
            contentEn: 'Think of the vegetable market.</p><p><strong>Demand:</strong> How much are you willing to pay for a cucumber? If it costs $1 - you\'ll buy 5. If $10 - you\'ll buy one. If $50 - you won\'t buy at all. <strong>The higher the price - the less you want.</strong> This is a falling line.</p><p><strong>Supply:</strong> How much is the farmer willing to produce? If he gets $1 - it\'s not worth it, he won\'t produce. If $10 - he\'ll produce a reasonable amount. If $50 - he\'ll produce as much as he can. <strong>The higher the price - the more he wants to produce.</strong> This is a rising line.</p><p><strong>Where will the deal close?</strong> At the price where the two lines meet. Let\'s say: $7. <strong>At this price, the quantity you want to buy equals the quantity the farmer wants to sell.</strong> Equilibrium.',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'הגאונות של מרשל היא בפשטות. הוא לא המציא היצע. הוא לא המציא ביקוש. הוא רק <strong>חיבר אותם בדיאגרמה אחת</strong>.</p><p>אבל הדיאגרמה הזו פתרה את הוויכוח של 150 שנה.</p><p><strong>סמית ומרקס דיברו על צד ההיצע</strong> - על העבודה שמושקעת בייצור. הם צדקו: בלי עבודה, אין סחורה.</p><p><strong>ג\'בונס וחבריו דיברו על צד הביקוש</strong> - על התועלת שהצרכן מקבל. הם צדקו: בלי רצון לקנות, אין מחיר.</p><p><strong>מרשל הראה ששניהם צודקים - ושהמחיר הוא היחס ביניהם.</strong> לא תכונה של החפץ. לא רצון של הצרכן. <strong>מפגש.</strong></p><p>זה הבסיס של כל ספר כלכלה היום. <strong>בכל מקום שאתה רואה מחיר - אתה רואה נקודת מפגש בין היצע לביקוש.</strong>',
            contentEn: 'Marshall\'s genius is in simplicity. He didn\'t invent supply. He didn\'t invent demand. He just <strong>connected them in one diagram</strong>.</p><p>But that diagram solved a 150-year debate.</p><p><strong>Smith and Marx spoke about the supply side</strong> - about the labor invested in production. They were right: without labor, there is no commodity.</p><p><strong>Jevons and his colleagues spoke about the demand side</strong> - about the utility the consumer receives. They were right: without the desire to buy, there is no price.</p><p><strong>Marshall showed that both are right - and that the price is the relation between them.</strong> Not a property of the object. Not the desire of the consumer. <strong>A meeting.</strong></p><p>This is the foundation of every economics textbook today. <strong>Everywhere you see a price - you see a meeting point between supply and demand.</strong>',
          },
          {
            type: 'quiz',
            question: 'ידיעה בעיתון: "בעקבות שריפות יער ענק, מחיר העגבניות הוכפל." איך מרשל היה מסביר את העלייה הזו?',
            questionEn: 'A newspaper headline: "Following massive forest fires, the price of tomatoes has doubled." How would Marshall explain this rise?',
            options: [
              'ההיצע ירד - פחות עגבניות בשוק, אבל הביקוש זהה, אז נקודת המפגש זזה למחיר גבוה יותר',
              'הביקוש לעגבניות עלה - אנשים פתאום רוצים יותר עגבניות',
              'החקלאים הסכימו ביניהם להעלות מחירים'
            ],
            optionsEn: [
              'Supply fell - fewer tomatoes in the market, but demand is the same, so the meeting point moves to a higher price',
              'Demand for tomatoes rose - people suddenly want more tomatoes',
              'The farmers agreed among themselves to raise prices'
            ],
            correctIndex: 0,
            explanation: 'זו דוגמה קלאסית של שינוי במחיר. <strong>השריפות פגעו בייצור - קו ההיצע נסוג שמאלה (פחות עגבניות יוצעו בכל מחיר).</strong> הביקוש לא השתנה - אנשים עדיין רוצים עגבניות. <strong>כשקו ההיצע זז ונקודת המפגש משתנה - המחיר חייב לעלות.</strong> זה אותו עיקרון שמסביר למה דלק התייקר במלחמת אוקראינה, ולמה דירות יקרות באזורי ביקוש.',
            explanationEn: 'This is a classic example of a price change. <strong>The fires damaged production - the supply curve retreated to the left (fewer tomatoes offered at every price).</strong> Demand did not change - people still want tomatoes. <strong>When the supply curve moves and the meeting point shifts - the price must rise.</strong> This is the same principle that explains why fuel became more expensive in the Ukraine war, and why apartments are expensive in high-demand areas.',
            short: 'ההיצע ירד והביקוש לא, אז המחיר עלה.',
            shortEn: 'Supply fell while demand didn\'t, so the price rose.',
          },
          {
            type: 'quiz',
            question: 'חברה חדשה משיקה אפליקציה בחינם. עשרות אלפי משתמשים נרשמים. אחרי שנה, החברה גובה 50 שקלים לחודש. הרבה משתמשים נשארים בלי בעיה. מה זה אומר על הביקוש לאפליקציה?',
            questionEn: 'A new company launches a free app. Tens of thousands of users sign up. After a year, the company charges $50 a month. Many users stay without issue. What does this say about the demand for the app?',
            options: [
              'הביקוש שלהם רגיש מאוד למחיר - לכן הם נשארו',
              'הביקוש שלהם לא רגיש למחיר - הם רוצים אותה מאוד',
              'אין קשר בין מחיר לביקוש לפי מרשל'
            ],
            optionsEn: [
              'Their demand is very sensitive to price - that\'s why they stayed',
              'Their demand is not sensitive to price - they really want it',
              'There is no connection between price and demand according to Marshall'
            ],
            correctIndex: 1,
            explanation: '<strong>כשמשתמשים נשארים גם אחרי שמחיר עולה - סימן שהביקוש שלהם "נוקשה".</strong> הם זקוקים לאפליקציה, או שאין להם תחליף. <strong>קו הביקוש שלהם הוא תלול - שינוי במחיר לא משפיע הרבה על כמות שהם רוצים.</strong> זה ההפך מ"ביקוש גמיש" - כשאנשים זזים מהר בין מוצרים בעקבות שינויי מחיר.',
            explanationEn: '<strong>When users stay even after the price rises - it\'s a sign that their demand is "rigid".</strong> They need the app, or have no alternative. <strong>Their demand curve is steep - a change in price doesn\'t affect much the quantity they want.</strong> This is the opposite of "elastic demand" - when people move quickly between products following price changes.',
            short: 'הם נשארו כי הביקוש שלהם לא רגיש למחיר.',
            shortEn: 'They stayed because their demand isn\'t price-sensitive.',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "אם הצרכנים היו מסרבים לקנות בייגלים ב-15 שקלים, המאפיות היו נאלצות להוריד מחיר." האם מרשל היה מסכים?',
            questionEn: 'A friend says: "If consumers refused to buy bagels at $15, the bakeries would be forced to lower the price." Would Marshall agree?',
            options: [
              'לא - מחיר נקבע רק על ידי היצרן',
              'כן - אבל רק אם הממשלה תתערב',
              'כן - אם כל הצרכנים יסרבו, הביקוש קורס וכוח השוק חוזר אליהם'
            ],
            optionsEn: [
              'No - price is determined only by the producer',
              'Yes - but only if the government intervenes',
              'Yes - if all consumers refuse, demand collapses and market power returns to them'
            ],
            correctIndex: 2,
            explanation: 'זה לב התיאוריה של מרשל. <strong>כוח הצרכן הוא לא ויכוח על מחיר אחד - הוא קולקטיבי.</strong> אם מספיק צרכנים מסרבים - קו הביקוש נסוג. <strong>נקודת המפגש זזה לכיוון מחיר נמוך יותר.</strong> זו הסיבה שחרמות צרכנים יכולים לעבוד, ולמה תחרות בין מאפיות מורידה מחירים.',
            explanationEn: 'This is the heart of Marshall\'s theory. <strong>Consumer power is not a debate over a single price - it is collective.</strong> If enough consumers refuse - the demand curve retreats. <strong>The meeting point moves toward a lower price.</strong> This is why consumer boycotts can work, and why competition between bakeries lowers prices.',
            short: 'כשמספיק צרכנים מסרבים, הביקוש יורד והמחיר איתו.',
            shortEn: 'When enough consumers refuse, demand falls and price follows.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 5, title: 'האם הכל ניתן למחיר?', titleEn: 'Can Everything Be Priced?', thinker: 'מייקל סנדל', thinkerEn: 'Michael Sandel', thinkerId: 'sandel', xp: 50, sections: [
          {
            type: 'idea',
            title: 'האם הכל ניתן למחיר?', titleEn: 'Can Everything Be Priced?',
            content: 'עד עכשיו, כל הוגי הפרק שלנו דיברו על דבר אחד: <strong>איך נקבע מחיר.</strong> סמית טען שזה העבודה. מרקס - הניצול. ג\'בונס - התועלת השולית. מרשל - נקודת המפגש.</p><p>כולם, בדרך כלשהי, האמינו שכלכלה היא ניטרלית - שיש לה כללים פנימיים שעובדים במנותק מערכים.</p><p>ב-2012, פילוסוף אמריקאי בשם <strong>מייקל סנדל</strong>, מאוניברסיטת הרווארד, פרסם ספר שערער על כל זה. <em>"מה שכסף לא יכול לקנות"</em>.</p><p>הטענה שלו פשוטה וקשה: <strong>לא כל דבר צריך להיות בשוק.</strong> ויש דברים שכשמכניסים אותם לשוק - <strong>הופכים אותם למשהו אחר.</strong></p><p>כליה. ידידות. הצבעה. שירה. אנחנו יכולים לתת להם מחיר. השאלה היא - <strong>האם צריך?</strong>',
            contentEn: 'Until now, all the thinkers in our chapter spoke about one thing: <strong>how a price is determined.</strong> Smith argued it\'s labor. Marx - exploitation. Jevons - marginal utility. Marshall - the meeting point.</p><p>All of them, in some way, believed that economics is neutral - that it has internal rules that work independently of values.</p><p>In 2012, an American philosopher named <strong>Michael Sandel</strong>, from Harvard University, published a book that challenged all of this. <em>"What Money Can\'t Buy."</em></p><p>His claim is simple and hard: <strong>not everything should be in the market.</strong> And there are things that, when brought into the market - <strong>become something else.</strong></p><p>A kidney. Friendship. A vote. Poetry. We can give them a price. The question is - <strong>should we?</strong>',
          },
          {
            type: 'source',
            title: 'חברת שוק', titleEn: 'Market Society',
            quote: '״אנחנו עברנו מלהיות כלכלת שוק - שבה השוק הוא כלי שירות שימושי - להיות חברת שוק - שבה הכל למכירה. ההבדל אינו כלכלי. הוא מוסרי.״',
            quoteEn: '"We have drifted from being a market economy - where the market is a useful tool - to being a market society - where everything is for sale. The difference is not economic. It is moral."',
            attr: 'מייקל סנדל, מה שכסף לא יכול לקנות, 2012',
            attrEn: 'Michael Sandel, What Money Can\'t Buy, 2012',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'סנדל מזהה שתי בעיות מרכזיות עם הכנסת כל דבר לשוק.</p><p><strong>הראשונה: השוק לא ניטרלי.</strong> הוא משפיע על מה שהוא נוגע בו. תחשוב על תרומת דם. כשאנשים תורמים בלי תמורה - זה מעשה של נדיבות. אם תתחיל לשלם 100 שקלים על תרומה - <strong>התרומה תהפוך לעבודה.</strong> המשמעות שלה תשתנה. אנשים נדיבים אולי יפסיקו לתרום, כי "זה כבר לא אותו דבר".</p><p><strong>השנייה: שוק מחריף אי-שוויון.</strong> אם הכל הופך לסחורה - אם אפשר לקנות גישה לחינוך טוב יותר, בריאות טובה יותר, או פטור משירות צבאי - <strong>כסף הופך לא רק לאמצעי, אלא לכוח שמעצב את חייך כליל.</strong> מי שיש לו כסף יכול לקנות יותר. מי שאין לו - נדחק החוצה.</p><p><strong>דוגמה מהחיים:</strong> מקום נכים בחניון. חוקי, רק לבעלי תעודה. אבל בעיר אחת בארה"ב הציעו: שלם 50 דולר וחנה במקום הזה גם בלי תעודה. <strong>חוקי. רווחי. ובכל זאת - משהו פה לא בסדר.</strong> סנדל היה אומר: כסף לא היה צריך להיכנס לכאן.',
            contentEn: 'Sandel identifies two main problems with bringing every thing into the market.</p><p><strong>First: the market is not neutral.</strong> It influences what it touches. Think of blood donation. When people donate without compensation - it is an act of generosity. If you start paying $100 for a donation - <strong>the donation will turn into work.</strong> Its meaning will change. Generous people may stop donating, because "it\'s no longer the same thing."</p><p><strong>Second: the market amplifies inequality.</strong> If everything becomes a commodity - if you can buy access to better education, better healthcare, or exemption from military service - <strong>money becomes not just a means, but a force that shapes your entire life.</strong> Those who have money can buy more. Those who don\'t - get pushed out.</p><p><strong>A life example:</strong> A disabled parking spot. Legal, only for permit holders. But in one city in the US they proposed: pay $50 and park in that spot even without a permit. <strong>Legal. Profitable. And yet - something is wrong here.</strong> Sandel would say: money should not have entered here.',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'סנדל לא נגד שוק. הוא כלכלן ליברלי. הוא מאמין ששוק חופשי הוא כלי טוב למזון, לבגדים, לרוב הסחורות.</p><p><strong>הביקורת שלו מצומצמת ועמוקה:</strong> יש תחומים בחיים שבהם <strong>מחיר הופך אותם למשהו אחר.</strong> קשר אנושי. אזרחות. כבוד הדדי.</p><p>זה מחזיר אותנו לכל הוויכוח של פרק 2. <strong>המחיר אינו רק "מספר".</strong> הוא משפיע על המהות של מה שהוא מתמחר. אם תיתן לכליה מחיר - היא הופכת מ"מתנת חיים" ל"מצרך". אם תיתן להצבעה מחיר - היא הופכת מ"זכות פוליטית" ל"שירות".</p><p><strong>השאלה אינה אם השוק יכול לתמחר את הכל. השאלה היא - האם הוא צריך?</strong>',
            contentEn: 'Sandel is not against the market. He is a liberal economist. He believes the free market is a good tool for food, clothing, most goods.</p><p><strong>His critique is narrow and deep:</strong> there are areas of life where <strong>a price turns them into something else.</strong> Human connection. Citizenship. Mutual respect.</p><p>This brings us back to the entire debate of Chapter 2. <strong>A price is not just a "number."</strong> It affects the essence of what it prices. If you give a kidney a price - it changes from "a gift of life" to "a commodity." If you give a vote a price - it changes from "a political right" to "a service."</p><p><strong>The question is not whether the market can price everything. The question is - should it?</strong>',
          },
          {
            type: 'quiz',
            question: 'בית חולים מציע: "תרום כליה - תקבל 50,000 שקלים." מספר התורמים יורד באופן ניכר. למה, לפי סנדל?',
            questionEn: 'A hospital offers: "Donate a kidney - receive $50,000." The number of donors drops significantly. Why, according to Sandel?',
            options: [
              'הכנסת כסף שינתה את משמעות התרומה מ"מעשה של נדיבות" ל"עסקה כלכלית"',
              'הסכום נמוך מדי - צריך להציע יותר כסף',
              'אנשים תורמים רק בלחץ חברתי - בלי לחץ אין תרומה'
            ],
            optionsEn: [
              'Bringing in money changed the meaning of the donation from "an act of generosity" to "an economic transaction"',
              'The amount is too low - they should offer more money',
              'People donate only under social pressure - without pressure, no donation'
            ],
            correctIndex: 0,
            explanation: 'זו הליבה של סנדל. <strong>השוק לא ניטרלי - הוא משנה את משמעות הדבר שהוא נוגע בו.</strong> תרומה ללא תמורה מבטאת ערכים של נדיבות וסולידריות. כשהיא הופכת לעסקה ב-50,000 שקלים, היא מאבדת את האופי המוסרי שלה. <strong>תורמים שהיו עושים את זה מתוך ערכים - מפסיקים, כי "זה כבר לא אותו דבר".</strong>',
            explanationEn: 'This is the heart of Sandel. <strong>The market is not neutral - it changes the meaning of the thing it touches.</strong> A donation without compensation expresses values of generosity and solidarity. When it becomes a $50,000 transaction, it loses its moral character. <strong>Donors who would do it out of values - stop, because "it\'s no longer the same thing."</strong>',
            short: 'הכסף הפך נדיבות לעסקה, ושינה את משמעות התרומה.',
            shortEn: 'Money turned generosity into a deal and changed what giving means.',
          },
          {
            type: 'quiz',
            question: 'בעיר מסוימת מאפשרים לשלם 1,000 דולר בשנה ולקבל גישה לנתיב מהיר בכביש שלא נחסם. הכלכלן הליברלי אומר: "זה רק יעיל. מי שמעריך את הזמן יותר, ישלם." מה תהיה התגובה של סנדל?',
            questionEn: 'In a certain city, residents can pay $1,000 a year to access a fast lane on a road that is otherwise blocked. The liberal economist says: "This is just efficient. Those who value time more will pay." What would Sandel\'s response be?',
            options: [
              'הוא יסכים - זו דוגמה לשוק חופשי שעובד טוב',
              'הוא יציע פתרון אמצע - שכל אחד יוכל לנסוע ב-30 קמ"ש בכל נתיב',
              'הוא יחלוק לא על היעילות, אלא על המוסר - נתיב מהיר לעשירים בלבד מעצים אי-שוויון'
            ],
            optionsEn: [
              'He\'ll agree - this is an example of a free market working well',
              'He\'ll propose a compromise - that everyone be allowed to drive 30 kph in any lane',
              'He won\'t dispute the efficiency, but the morality - a fast lane for the wealthy only deepens inequality'
            ],
            correctIndex: 2,
            explanation: 'סנדל אינו נגד יעילות. <strong>הוא נגד מצב שבו כסף הופך לכוח שמעצב את החיים - כולל גישה לדרכים ציבוריות.</strong> כשמי שיש לו כסף מקבל גישה לנתיבים מהירים, ומי שאין לו תקוע - <strong>השוק לא רק מתחלק לפי כסף, הוא יוצר חוויית חיים שונה לחלוטין לעשירים ולעניים.</strong> וזה לא רק עניין יעילות, אלא עניין של ערכים אזרחיים.',
            explanationEn: 'Sandel is not against efficiency. <strong>He is against a situation where money becomes a force that shapes life - including access to public roads.</strong> When those with money get access to fast lanes, and those without are stuck - <strong>the market doesn\'t just divide by money, it creates a completely different life experience for the rich and the poor.</strong> And this is not just an efficiency matter, but a matter of civic values.',
            short: 'סנדל לא חולק על היעילות, אלא על אי-השוויון שהיא יוצרת.',
            shortEn: 'Sandel doesn\'t dispute efficiency, but the inequality it creates.',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "אם אנשים מסכימים מרצונם לבצע עסקה - אז זה בסדר. אין כאן בעיה." איך סנדל היה מערער על הטיעון הזה?',
            questionEn: 'A friend says: "If people agree freely to a transaction - then it\'s fine. There\'s no problem here." How would Sandel challenge this argument?',
            options: [
              'הסכמה חופשית אינה תמיד הסכמה אמיתית - כפי שמרקס הראה בעבר',
              'שני הטיעונים נכונים - גם הסכמה לא חופשית באמת, וגם השוק משחית',
              'יש דברים שעצם הכנסתם לשוק משחיתה את ערכם - גם אם שני הצדדים מסכימים'
            ],
            optionsEn: [
              'Free agreement is not always true agreement - as Marx showed earlier',
              'Both arguments are right - both that agreement isn\'t really free, and that the market corrupts',
              'There are things whose mere introduction into the market corrupts their value - even if both sides agree'
            ],
            correctIndex: 1,
            explanation: 'סנדל בעצם משלב שני טיעונים. <strong>ראשית</strong> - בהמשך למרקס, "ההסכמה" של מי שאין לו ברירה אינה באמת חופשית. <strong>שנית</strong> - גם אם ההסכמה חופשית, יש דברים שעצם הכנסתם לשוק משנה את אופיים. <strong>שתי הביקורות עומדות יחד.</strong> אהבה הניתנת תמורת כסף - אולי הסכמה, אבל זה כבר לא אהבה. הצבעה הניתנת תמורת כסף - אולי הסכמה, אבל זה כבר לא דמוקרטיה.',
            explanationEn: 'Sandel essentially combines two arguments. <strong>First</strong> - following Marx, "the agreement" of one who has no choice is not really free. <strong>Second</strong> - even if the agreement is free, there are things whose mere entry into the market changes their character. <strong>Both critiques stand together.</strong> Love given for money - maybe agreement, but it\'s no longer love. A vote given for money - maybe agreement, but it\'s no longer democracy.',
            short: 'גם ההסכמה לא תמיד חופשית, וגם השוק משנה את הדבר עצמו.',
            shortEn: 'Consent isn\'t always free, and the market changes the thing itself.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 6, title: 'כשהמוח מטעה אותנו', titleEn: 'When the Mind Deceives Us', thinker: 'דניאל קהנמן', thinkerEn: 'Daniel Kahneman', thinkerId: 'kahneman', xp: 50, sections: [
          {
            type: 'idea',
            title: 'כשהמוח מטעה אותנו', titleEn: 'When the Mind Deceives Us',
            content: 'עד עכשיו, כל הוגי הפרק הניחו דבר אחד: <strong>שבני אדם רציונליים.</strong> שכשאתה עומד לקנות משהו, אתה שוקל בצורה הגיונית כמה הוא שווה לך, ומשלם לפי זה. השוק עובד - כי אנחנו עובדים בצורה צפויה.</p><p>ב-1979, שני פסיכולוגים ישראלים - <strong>דניאל קהנמן ועמוס טברסקי</strong> - פרסמו מאמר אקדמי שערער על ההנחה הזו. השם שלו: <em>"תיאוריית הסיכוי"</em>. וזה הפך אותם למהפכנים של הכלכלה ההתנהגותית.</p><p>הטענה שלהם: <strong>בני אדם לא רציונליים בצורה שיטתית.</strong> המוח שלנו לא מחשב ערך כמו מחשב. הוא משתמש בקיצורים. הוא נופל באותם פחים. ובאופן צפוי.</p><p><strong>אם הערך הוא סובייקטיבי</strong> (כפי שטענה המהפכה השולית), <strong>והמוח האנושי שיוצר את הסובייקטיביות הזו עובד בצורה שיטתית לא רציונלית</strong> - אז הרבה ממה שחשבנו על הכלכלה צריך להשתנות.',
            contentEn: 'Until now, all the thinkers in the chapter assumed one thing: <strong>that human beings are rational.</strong> That when you\'re about to buy something, you logically weigh how much it\'s worth to you, and pay accordingly. The market works - because we work predictably.</p><p>In 1979, two Israeli psychologists - <strong>Daniel Kahneman and Amos Tversky</strong> - published an academic paper that challenged this assumption. Its name: <em>"Prospect Theory."</em> And it made them the revolutionaries of behavioral economics.</p><p>Their claim: <strong>human beings are systematically irrational.</strong> Our brain doesn\'t calculate value like a computer. It uses shortcuts. It falls into the same traps. And predictably.</p><p><strong>If value is subjective</strong> (as the marginal revolution claimed), <strong>and the human brain that creates this subjectivity works in a systematically irrational way</strong> - then much of what we thought about economics needs to change.',
          },
          {
            type: 'source',
            title: 'סלידה מהפסד', titleEn: 'Loss Aversion',
            quote: '״הפסד של 100 דולר מורגש בערך פי שניים יותר מרווח של 100 דולר. זו אחת התגליות החשובות שלנו: אנחנו לא סוחרים סימטריים - אנחנו שונאים הפסד הרבה יותר ממה שאנחנו אוהבים רווח.״',
            quoteEn: '"A loss of $100 is felt about twice as strongly as a gain of $100. This is one of our most important discoveries: we are not symmetrical traders - we hate loss far more than we love gain."',
            attr: 'דניאל קהנמן, לחשוב מהר, לחשוב לאט, 2011',
            attrEn: 'Daniel Kahneman, Thinking, Fast and Slow, 2011',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'קהנמן וטברסקי גילו עשרות הטיות שיטתיות במוח האנושי. נראה שתיים מהחשובות.</p><p><strong>הראשונה: סלידה מהפסד.</strong> אני מציע לך משחק: זריקת מטבע. אם תזכה - תקבל 100 שקלים. אם תפסיד - תיתן לי 100 שקלים. תשחק?</p><p>רוב האנשים - לא. <strong>אבל מבחינה מתמטית, זה משחק הוגן.</strong> התוחלת היא אפס. למה מסרבים? כי הפסד של 100 שקלים כואב יותר משהרווח של 100 שקלים משמח. <strong>הפסד נראה כפול בערכו.</strong></p><p><strong>השנייה: אפקט העיגון.</strong> המוח לא מעריך מחיר באופן מוחלט - הוא משווה למשהו. בעיקר, <strong>למחיר הראשון שהוא ראה</strong>. אם נראה לך חולצה במחיר 199 שקלים, ואחר כך חולצה זהה ב-99 - השנייה תרגיש זול. <strong>גם אם 99 שקלים זה עדיין הרבה כסף לחולצה.</strong> המחיר הראשון הופך ל"עוגן".</p><p>זו לא חולשה אישית. <strong>אלה תכונות שיטתיות של המוח האנושי.</strong>',
            contentEn: 'Kahneman and Tversky discovered dozens of systematic biases in the human brain. Let\'s look at two of the most important.</p><p><strong>First: loss aversion.</strong> I offer you a game: a coin toss. If you win - you receive $100. If you lose - you give me $100. Will you play?</p><p>Most people - won\'t. <strong>But mathematically, this is a fair game.</strong> The expected value is zero. Why do they refuse? Because losing $100 hurts more than gaining $100 feels good. <strong>Loss appears double its value.</strong></p><p><strong>Second: the anchoring effect.</strong> The brain doesn\'t evaluate price in absolute terms - it compares to something. Mostly, <strong>to the first price it saw.</strong> If you see a shirt priced at $199, and then the same shirt at 99 - the second will feel cheap. <strong>Even if $99 is still a lot of money for a shirt.</strong> The first price becomes an "anchor."</p><p>This is not a personal weakness. <strong>These are systematic features of the human brain.</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'הכלכלה ההתנהגותית של קהנמן וטברסקי לא ביטלה את המהפכה השולית. <strong>היא שינתה את ההבנה שלנו לגבי איך הצרכן מחליט.</strong></p><p>ג\'בונס וחבריו: ערך הוא סובייקטיבי, אבל הצרכן רציונלי.</p><p>קהנמן וטברסקי: <strong>ערך הוא סובייקטיבי, אבל הצרכן לא רציונלי בצורה צפויה.</strong></p><p>ההשלכות עצומות. <strong>כל תעשיית השיווק והפרסום המודרנית מבוססת על ניצול ההטיות הללו</strong> - מ"מבצעים מוגבלים" שמעוררים סלידת הפסד, ועד תפריטים שמשתמשים בעיגון.</p><p>זה מחזיר אותנו לשאלה הגדולה. <strong>אם המוח שלנו לא מקבל החלטות רציונליות, ואם השוק יכול לנצל את ההטיות שלנו - האם המחיר באמת משקף את "מה שאנחנו רוצים"?</strong></p><p>או שהמחיר משקף <strong>מה ששכנעו אותנו לרצות</strong>?',
            contentEn: 'Kahneman and Tversky\'s behavioral economics did not nullify the marginal revolution. <strong>It changed our understanding of how the consumer decides.</strong></p><p>Jevons and his colleagues: value is subjective, but the consumer is rational.</p><p>Kahneman and Tversky: <strong>value is subjective, but the consumer is irrational in a predictable way.</strong></p><p>The implications are enormous. <strong>The entire modern marketing and advertising industry is built on exploiting these biases</strong> - from "limited time offers" that trigger loss aversion, to menus that use anchoring.</p><p>This brings us back to the big question. <strong>If our brain doesn\'t make rational decisions, and if the market can exploit our biases - does the price really reflect "what we want"?</strong></p><p>Or does the price reflect <strong>what we were persuaded to want</strong>?',
          },
          {
            type: 'quiz',
            question: 'מסעדה מוסיפה לתפריט מנת יוקרה ב-450 שקלים, שכמעט אף אחד לא מזמין. בעקבותיה, המנה ב-180 שקלים - שלפני כן נראתה יקרה - פתאום מרגישה "סבירה". מה קורה כאן?',
            questionEn: 'A restaurant adds a luxury dish to the menu priced at $450, that almost no one orders. Following that, the $180 dish - which previously seemed expensive - suddenly feels "reasonable." What\'s happening here?',
            options: [
              'אפקט עיגון - המנה ב-450 שקלים יצרה נקודת ייחוס שגרמה ל-180 להיראות זול',
              'אנשים פשוט אוהבים מנות יוקרה',
              'המסעדה הורידה את המחיר של המנה השנייה'
            ],
            optionsEn: [
              'The anchoring effect - the $450 dish created a reference point that made $180 seem cheap',
              'People just love luxury dishes',
              'The restaurant lowered the price of the second dish'
            ],
            correctIndex: 0,
            explanation: 'טכניקה קלאסית בתפריטים. <strong>המנה ב-450 שקלים לא נועדה להימכר - היא נועדה לשמש כעוגן.</strong> היא הופכת את כל שאר התפריט לזול יחסית. הצרכן חושב שהוא קונה "באמצע", אבל בעצם הוא קונה במחיר שהוגדר ככזה רק בגלל שהמסעדה הציבה עוגן גבוה במכוון. <strong>זה לא רמאות - אלה ניצול שיטתי של איך המוח האנושי עובד.</strong>',
            explanationEn: 'A classic technique in menus. <strong>The $450 dish wasn\'t meant to be sold - it was meant to serve as an anchor.</strong> It makes everything else on the menu relatively cheap. The consumer thinks they\'re buying "in the middle," but actually they\'re buying at a price that was defined as such only because the restaurant deliberately set a high anchor. <strong>This isn\'t fraud - it\'s systematic exploitation of how the human brain works.</strong>',
            short: 'אפקט עיגון: המנה היקרה גרמה לשאר להיראות זולות.',
            shortEn: 'Anchoring: the pricey dish made the rest look cheap.',
          },
          {
            type: 'quiz',
            question: 'חבר טוען: "המהפכה השולית הוכיחה שערך הוא מה שצרכן מוכן לשלם. אז שוק חופשי הוא תמיד הוגן." איך קהנמן היה מערער על הטענה הזו?',
            questionEn: 'A friend argues: "The marginal revolution proved that value is what a consumer is willing to pay. So a free market is always fair." How would Kahneman challenge this claim?',
            options: [
              'הוא יסכים - אם הצרכן מסכים לשלם, זה הוגן',
              'הוא יחלוק - הצרכן לא רציונלי, ולכן "מה הוא מוכן לשלם" הוא לא בהכרח "מה שווה לו"',
              'הוא יציע פיקוח ממשלתי על מחירים'
            ],
            optionsEn: [
              'He\'d agree - if the consumer agrees to pay, it\'s fair',
              'He\'d disagree - the consumer is not rational, so "what he\'s willing to pay" is not necessarily "what it\'s worth to him"',
              'He\'d propose government regulation of prices'
            ],
            correctIndex: 1,
            explanation: 'זו הביקורת המרכזית של הכלכלה ההתנהגותית על המהפכה השולית. <strong>"מוכן לשלם" אינו זהה ל"שווה לי".</strong> הצרכן מושפע מסלידה מהפסד, מעוגן, מ"מבצעים" שמייצרים תחושת דחיפות. <strong>הוא יכול לשלם 500 שקלים על משהו ששווה לו באמת 100, פשוט כי המוח שלו עובד עליו.</strong> השאלה היא לא רק "האם הסכים?" אלא "האם הסכים בצורה רציונלית?"',
            explanationEn: 'This is the central critique of behavioral economics on the marginal revolution. <strong>"Willing to pay" is not the same as "worth to me."</strong> The consumer is influenced by loss aversion, by anchoring, by "deals" that create a sense of urgency. <strong>He can pay $500 on something truly worth $100 to him, simply because his brain is being worked on.</strong> The question is not just "Did he agree?" but "Did he agree rationally?"',
            short: 'מה שמוכנים לשלם הוא לא בהכרח מה ששווה לנו.',
            shortEn: 'What you\'re willing to pay isn\'t necessarily what it\'s worth to you.',
          },
          {
            type: 'quiz',
            question: 'כתבת מאמר עיתון: "המוח לא מקבל החלטות רציונליות. אז שוק חופשי לא יכול להיות הוגן." חבר אומר: "זה מוגזם. אם המוח לא רציונלי, גם בכלכלה מתוכננת לא נקבל החלטות טובות יותר." מי צודק לפי הדיאלוג?',
            questionEn: 'A newspaper article writes: "The brain doesn\'t make rational decisions. So a free market cannot be fair." A friend says: "That\'s exaggerated. If the brain isn\'t rational, we won\'t make better decisions in a planned economy either." Who is right according to the dialogue?',
            options: [
              'החבר - אם המוח לא רציונלי, כל שיטה כלכלית תהיה לא רציונלית',
              'הכתבת - המוח האנושי הוא הבעיה רק בשוק חופשי',
              'שניהם תופסים חלק - המסקנה של קהנמן אינה "שוק לא יכול לעבוד", אלא "צריך להבין שהצרכן לא תמיד פועל לטובתו"'
            ],
            optionsEn: [
              'The friend - if the brain isn\'t rational, every economic system will be irrational',
              'The writer - the human brain is the problem only in a free market',
              'Both capture part of it - Kahneman\'s conclusion isn\'t "the market can\'t work," but "we need to understand that the consumer doesn\'t always act in their own interest"'
            ],
            correctIndex: 2,
            explanation: 'קהנמן לא טען שצריך לבטל את השוק. <strong>הוא טען שצריך להבין את הצרכן טוב יותר.</strong> המסקנה האמיתית של הכלכלה ההתנהגותית היא דקה: השוק לא "לא הוגן" - אבל הוא יכול לנצל הטיות. <strong>התשובה אינה לבטל שוק, אלא לעצב מערכות בצורה שמפצה על ההטיות</strong> - למשל, ברירות מחדל שעוזרות לאנשים להחליט טוב יותר. <strong>השוק הוא כלי, וכמו כל כלי, הוא יכול להיות שימושי או מזיק.</strong>',
            explanationEn: 'Kahneman did not claim that we should abolish the market. <strong>He claimed that we need to understand the consumer better.</strong> The real conclusion of behavioral economics is subtle: the market isn\'t "unfair" - but it can exploit biases. <strong>The answer isn\'t to abolish the market, but to design systems in a way that compensates for biases</strong> - for example, default settings that help people decide better. <strong>The market is a tool, and like any tool, it can be useful or harmful.</strong>',
            short: 'קהנמן לא אמר לבטל את השוק, אלא להבין את ההטיות.',
            shortEn: 'Kahneman didn\'t say abolish markets, but understand our biases.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 7, title: 'מהו ערך?', titleEn: 'What is Value?', thinker: 'סיכום פרק', thinkerEn: 'Chapter Summary', thinkerId: null, xp: 50, isSummary: true, sections: [
          {
            type: 'idea',
            title: 'מהו ערך?', titleEn: 'What is Value?',
            content: 'התחלנו את הפרק בשאלה פשוטה: <strong>מה קובע ערך?</strong> למה כוס מים זולה, ויהלום יקר?</p><p>עכשיו, אחרי שישה דיאלוגים, ברור שזו לא שאלה תמימה. כי <strong>כל תשובה לשאלה הזו היא גם תשובה על איך החברה צריכה להיראות.</strong>',
            contentEn: 'We began the chapter with a simple question: <strong>what determines value?</strong> Why is a glass of water cheap, and a diamond expensive?</p><p>Now, after six dialogues, it\'s clear this is not an innocent question. Because <strong>every answer to this question is also an answer about how society should look.</strong>',
          },
          {
            type: 'source',
            isRecap: true,
            title: 'המסע שעברנו', titleEn: 'The Journey We Traveled',
            quote: '״סמית: ערך מגיע מעבודה. מרקס: ולכן הקפיטליזם הוא ניצול. ג\'בונס: ערך מגיע מתועלת - מהרצון של הצרכן. מרשל: בעצם, ערך הוא מפגש בין שניהם. סנדל: אבל יש דברים שאין להם מחיר. קהנמן: ובכלל, הצרכן לא רציונלי.״',
            quoteEn: '"Smith: value comes from labor. Marx: and therefore capitalism is exploitation. Jevons: value comes from utility - from the consumer\'s desire. Marshall: actually, value is a meeting between the two. Sandel: but there are things that have no price. Kahneman: and besides, the consumer is not rational."',
            attr: 'סיכום פרק 2',
            attrEn: 'Chapter 2 Summary',
            content: '<strong>סמית</strong> הציע שערך מגיע מהעבודה שמושקעת בייצור. <strong>מרקס</strong> לקח את התובנה לקיצון: אם זה כך, אז כל הון הוא עבודה גנובה.</p><p><strong>ג\'בונס</strong> הפך את הוויכוח על פיו ב-1871. ערך לא נמצא בחפץ - הוא נמצא <strong>בעיני המתבונן</strong>. <strong>מרשל</strong> סגר את הוויכוח ב-1890: שני הצדדים צודקים. <strong>המחיר הוא נקודת המפגש בין יצרן לצרכן.</strong></p><p>ואז הגיעו <strong>סנדל וקהנמן</strong> ושאלו שאלות אחרות. סנדל: <strong>לא הכל צריך להיות בשוק.</strong> קהנמן: <strong>אפילו כשאנחנו בשוק, אנחנו לא רציונליים.</strong>',
            contentEn: '<strong>Smith</strong> proposed that value comes from the labor invested in production. <strong>Marx</strong> took the insight to an extreme: if that\'s the case, then all capital is stolen labor.</p><p><strong>Jevons</strong> turned the debate on its head in 1871. Value isn\'t in the object - it\'s <strong>in the eye of the beholder</strong>. <strong>Marshall</strong> closed the debate in 1890: both sides are right. <strong>The price is the meeting point between producer and consumer.</strong></p><p>Then came <strong>Sandel and Kahneman</strong> and asked different questions. Sandel: <strong>not everything should be in the market.</strong> Kahneman: <strong>even when we\'re in the market, we\'re not rational.</strong>',
          },
          {
            type: 'explanation',
            title: 'מה למדנו בעצם', titleEn: 'What We Actually Learned',
            content: 'הוויכוח על "מה זה ערך?" נראה טכני. אבל הוא לא.</p><p><strong>כל תשובה לשאלה הזו טוענת משהו על איך החברה צריכה להיראות.</strong> סמית ומרקס מיקמו את מקור הערך בעבודה - וזה הוביל לוויכוח על קפיטליזם וניצול. ג\'בונס וחבריו מיקמו אותו בצרכן - וזה הוביל לכלכלה הניאו-קלאסית של ימינו. סנדל הזכיר שיש דברים שלא צריכים להיות בשוק בכלל. קהנמן הזכיר שהצרכן עצמו אינו רציונלי.</p><p><strong>אין תשובה אחת ל"מה זה ערך?"</strong> יש מסגרת ויכוח שמשתרעת מ-1776 עד היום.',
            contentEn: 'The debate over "what is value?" looks technical. But it isn\'t.</p><p><strong>Every answer to this question claims something about how society should look.</strong> Smith and Marx located the source of value in labor - which led to the debate over capitalism and exploitation. Jevons and his colleagues located it in the consumer - which led to the neo-classical economics of our days. Sandel reminded us that there are things that shouldn\'t be in the market at all. Kahneman reminded us that the consumer himself is not rational.</p><p><strong>There is no single answer to "what is value?"</strong> There is a framework of debate that stretches from 1776 to today.',
          },
          {
            type: 'depth',
            title: 'השאלה לפרק הבא', titleEn: 'The Question for the Next Chapter',
            content: 'אבל יש שאלה אחת שמלווה אותנו מתחת לפני השטח של כל הוויכוח. <strong>מהיכן באמת בא הרווח?</strong></p><p>ראינו את מרקס טוען שהוא בא מעבודה לא משולמת של הפועל. ראינו את ג\'בונס טוען שהוא בא מהפער בין מחיר לעלות. אבל לא ענינו על השאלה הגדולה יותר: <strong>מי באמת יוצר את הערך - בעל ההון או הפועל? איך אנחנו אמורים לחלק את העושר ביניהם?</strong></p><p>זו השאלה של פרק 3: <strong>הון ועבודה.</strong>',
            contentEn: 'But there is one question that accompanies us beneath the surface of the entire debate. <strong>Where does profit really come from?</strong></p><p>We saw Marx claim it comes from the worker\'s unpaid labor. We saw Jevons claim it comes from the gap between price and cost. But we didn\'t answer the bigger question: <strong>who truly creates value - the capital-holder or the worker? How should we divide wealth between them?</strong></p><p>This is the question of Chapter 3: <strong>Capital and Labor.</strong>',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "כלכלה היא תחום מדעי, ניטרלי. לכן \'מה זה ערך\' היא שאלה טכנית בלבד." איך פרק 2 כולו ערער על הטענה הזו?',
            questionEn: 'A friend says: "Economics is a scientific, neutral field. Therefore \'what is value\' is just a technical question." How did all of Chapter 2 challenge this claim?',
            options: [
              'כל תשובה ל"מה זה ערך" טוענת גם משהו על איך החברה צריכה להיראות',
              'החבר צודק - כלכלה היא רק עניין טכני',
              'רק קהנמן ערער על זה - שאר ההוגים הסכימו'
            ],
            optionsEn: [
              'Every answer to "what is value" also claims something about how society should look',
              'The friend is right - economics is just a technical matter',
              'Only Kahneman challenged this - the other thinkers agreed'
            ],
            correctIndex: 0,
            explanation: 'זו התובנה המרכזית של הפרק. <strong>כשסמית אמר "ערך מגיע מעבודה" - הוא לא רק תיאר. הוא הצדיק את הקפיטליזם כשיטה ראויה.</strong> כשמרקס לקח את אותו רעיון לקיצון, הוא הוקיע את אותה שיטה. <strong>שאלות "טכניות" של ערך הן בעצם שאלות פוליטיות בתחפושת.</strong> אין דרך לדבר על כלכלה בלי לדבר על ערכים.',
            explanationEn: 'This is the central insight of the chapter. <strong>When Smith said "value comes from labor" - he didn\'t just describe. He justified capitalism as a worthy system.</strong> When Marx took the same idea to an extreme, he condemned the same system. <strong>"Technical" questions of value are actually political questions in disguise.</strong> There is no way to talk about economics without talking about values.',
            short: 'כל תשובה ל׳מה זה ערך׳ היא גם עמדה על החברה.',
            shortEn: 'Every answer to \'what is value\' is also a view of society.',
          },
          {
            type: 'quiz',
            question: 'חבר טוען: "תיאוריית ערך-העבודה של סמית ומרקס נפלה ב-1871, אז אין סיבה להמשיך לדבר עליה." האם זה נכון?',
            questionEn: 'A friend argues: "Smith and Marx\'s labor theory of value fell in 1871, so there\'s no reason to keep talking about it." Is this correct?',
            options: [
              'כן - מה שנפל מדעית, צריך לזרוק',
              'לא - השאלות שהם פתחו ("מהיכן בא הרווח?", "האם השוק הוגן?") עדיין נשאלות',
              'אין דרך לדעת - צריך לחכות לעוד מחקרים'
            ],
            optionsEn: [
              'Yes - what fell scientifically should be discarded',
              'No - the questions they opened ("where does profit come from?", "is the market fair?") are still being asked',
              'There\'s no way to know - we need more research'
            ],
            correctIndex: 1,
            explanation: '<strong>הבסיס המתמטי של תיאוריית ערך-העבודה אכן נפל.</strong> אבל השאלות העמוקות שמרקס פתח - לא נפלו עם זה. <strong>למה שכר העובדים לא עולה כשהתפוקה גדלה? למה רווחי החברות הגדולות זינקו? למה אי-שוויון מתרחב?</strong> את השאלות האלה אנחנו עדיין שואלים היום - גם בלי לקבל את התיאוריה הספציפית של מרקס. <strong>לפעמים שאלה טובה שורדת תשובה רעה.</strong>',
            explanationEn: '<strong>The mathematical foundation of the labor theory of value did fall.</strong> But the deep questions Marx opened did not fall with it. <strong>Why don\'t workers\' wages rise when productivity grows? Why have the profits of large companies soared? Why is inequality expanding?</strong> These are the questions we still ask today - even without accepting Marx\'s specific theory. <strong>Sometimes a good question survives a bad answer.</strong>',
            short: 'התיאוריה נפלה, אבל השאלות שלה עדיין נשאלות.',
            shortEn: 'The theory fell, but its questions are still asked.',
          },
          {
            type: 'quiz',
            question: 'באיזה מובן סנדל וקהנמן, למרות ההבדלים ביניהם, מצביעים על אותה בעיה בכלכלה הניאו-קלאסית?',
            questionEn: 'In what sense do Sandel and Kahneman, despite their differences, point to the same problem in neo-classical economics?',
            options: [
              'שניהם טוענים שצריך לבטל את השוק החופשי',
              'שניהם טוענים שהמהפכה השולית הייתה טעות מוחלטת',
              'שניהם מערערים על ההנחה ש"מה שצרכן מוכן לשלם" משקף את "מה ששווה לו באמת"'
            ],
            optionsEn: [
              'Both argue that the free market should be abolished',
              'Both argue that the marginal revolution was a complete mistake',
              'Both challenge the assumption that "what a consumer is willing to pay" reflects "what it\'s really worth to him"'
            ],
            correctIndex: 2,
            explanation: 'זו תובנה חשובה. <strong>שניהם מתחילים מאותה נקודה - מה שצרכן מוכן לשלם הוא לא בהכרח מה ששווה לו.</strong> סנדל מסיבה מוסרית: יש דברים שעצם הכנסתם לשוק משחיתה אותם (אהבה, הצבעה, כליה). קהנמן מסיבה פסיכולוגית: הצרכן מושפע מהטיות שיטתיות (סלידה מהפסד, עיגון). <strong>שני הוגים מאוד שונים - אבל שניהם חולקים על הלב של הכלכלה הניאו-קלאסית: שהמחיר משקף תועלת אמיתית.</strong>',
            explanationEn: 'This is an important insight. <strong>Both start from the same point - what a consumer is willing to pay is not necessarily what it\'s worth to him.</strong> Sandel for a moral reason: there are things whose mere entry into the market corrupts them (love, voting, kidney). Kahneman for a psychological reason: the consumer is influenced by systematic biases (loss aversion, anchoring). <strong>Two very different thinkers - but both disagree with the heart of neo-classical economics: that the price reflects real utility.</strong>',
            short: 'שניהם מפקפקים בכך שמחיר משקף ערך אמיתי.',
            shortEn: 'Both doubt that price reflects true value.',
          },
          { type: 'quiz_summary' },
        ] },
      ],
    },
        {
          "id": "bonusEcon1",
          "title": "משבר הנפט",
          "titleEn": "The Oil Crisis",
          "subtitle": "מה זינוק מחיר הנפט ב-2026 מלמד על כל הכלכלה",
          "subtitleEn": "What the 2026 oil price spike teaches about all of economics",
          "isBonus": true,
          "isLibraryOnly": true,
          "subject": "economics",
          "xp": 100,
          "days": [
            {
              "id": 0,
              "title": "מאחורי הכותרת",
              "titleEn": "Behind the Headline",
              "thinker": "",
              "thinkerEn": "",
              "thinkerId": null,
              "xp": 0,
              "sections": [
                {
                  "type": "idea",
                  "title": "מאחורי הכותרת",
                  "titleEn": "Behind the headline",
                  "content": "בסוף פברואר 2026 פרצה מלחמת ארה\"ב-ישראל מול איראן, ותוך ימים מחיר הנפט בעולם זינק בכמעט 50 אחוז, מכ-72 דולר לחבית אל מעל 100, מחשש שמיצרי הורמוז, שדרכם עובר כחמישית מהנפט העולמי, ייחסמו. כעבור שבועות המחיר ירד בחזרה. אבל מתחת לכותרת הזו מסתתר כמעט כל מה שיש בכלכלה: למה מחירים קופצים, מי מרוויח, מי משלם, ומה בכלל הופך מחיר ל\"צודק\". בפרק הזה ניקח אירוע אמיתי אחד ונפרק אותו דרך עיניהם של חמישה כלכלנים, כל אחד ושאלה אחרת על אותו מחיר. הכלכלה היא העדשה, לא הפוליטיקה.",
                  "contentEn": "In late February 2026, the US-Israel war against Iran broke out, and within days the price of oil worldwide jumped by nearly 50 percent, from around 72 dollars a barrel to over 100, on fears that the Strait of Hormuz, through which about a fifth of the world's oil passes, would be blocked. Weeks later, the price came back down. But beneath that headline lies almost everything there is in economics: why prices jump, who profits, who pays, and what even makes a price \"just.\" In this chapter we take one real event and break it down through the eyes of five economists, each with a different question about the same price. Economics is the lens here, not politics."
                },
                {
                  "type": "idea",
                  "title": "מה נחקור בפרק?",
                  "titleEn": "What will we explore in this chapter?",
                  "content": "<strong>דיאלוג 1 | סמית והפחד:</strong> למה מחיר הנפט זינק בכמעט 50 אחוז, עוד לפני שטיפת נפט אחת הפסיקה לזרום? נראה איך השוק מתמחר פחד וציפיות.\n\n<strong>דיאלוג 2 | ג'בונס והשוליים:</strong> רק חמישית מהנפט הייתה בסיכון, אז למה כל הנפט בעולם התייקר? נגלה למה הערך נקבע בשוליים.\n\n<strong>דיאלוג 3 | אקווינס והצדק:</strong> כשמחיר הדלק מזנק במלחמה, זה מחיר צודק או ניצול של מצוקה? נבחן אם בכלל קיים \"מחיר צודק\".\n\n<strong>דיאלוג 4 | ריקרדו והרֵנטה:</strong> כל הכסף הנוסף הלך לאנשהו. מי התעשר מהמשבר בלי להרים אצבע?\n\n<strong>דיאלוג 5 | סן והיכולות:</strong> הנפט אף פעם לא נעלם, אז מי באמת שילם את המחיר? נסיים בשאלה האנושית מכולן.",
                  "contentEn": "<strong>Dialogue 1 | Smith and fear:</strong> Why did the price of oil jump by nearly 50 percent, before a single drop of oil had even stopped flowing? We will see how the market prices in fear and expectations.\n\n<strong>Dialogue 2 | Jevons and the margin:</strong> Only a fifth of the oil was at risk, so why did all the world's oil grow more expensive? We will discover why value is set at the margin.\n\n<strong>Dialogue 3 | Aquinas and justice:</strong> When fuel prices spike in war, is it a just price or exploitation of distress? We will examine whether a \"just price\" exists at all.\n\n<strong>Dialogue 4 | Ricardo and rent:</strong> All the extra money went somewhere. Who got rich from the crisis without lifting a finger?\n\n<strong>Dialogue 5 | Sen and capabilities:</strong> The oil never actually vanished, so who really paid the price? We close with the most human question of all."
                }
              ]
            },
            {
              "id": 1,
              "title": "הפחד שמזיז מחירים",
              "titleEn": "The Fear That Moves Prices",
              "thinker": "אדם סמית",
              "thinkerEn": "Adam Smith",
              "thinkerId": "smith",
              "xp": 50,
              "sections": [
                {
                  "type": "idea",
                  "title": "הרעיון של היום",
                  "titleEn": "Today's idea",
                  "content": "בסוף פברואר 2026 פרצה מלחמת ארה\"ב-ישראל מול איראן. תוך ימים ספורים מחיר חבית נפט (ברנט) זינק מכ-72 דולר אל מעל 100 דולר, עלייה של כ-49 אחוז, ובשיא טיפס לכיוון 120 דולר.\n\nאבל שים לב לפרט אחד: באותם ימים, אף בור נפט לא נסגר. אף מיכלית לא טבעה. כמות הנפט שזרמה בעולם בפועל כמעט לא השתנתה. אז למה המחיר קפץ כל כך מהר?\n\nהתשובה נמצאת אצל אדם סמית, שב-1776 ניסח את הרעיון המפורסם של <strong>\"</strong><strong>היד הנעלמה</strong><strong>\"</strong>: שוק שבו כל אדם פועל מתוך האינטרס שלו, ובכל זאת התוצאה הכוללת מתאמת היצע וביקוש מעצמה, בלי שאף אחד מכוון אותה.\n\nסמית הבחין בין שני מחירים. יש <strong>\"</strong><strong>מחיר טבעי</strong><strong>\"</strong>, המחיר שמכסה את עלות הייצור האמיתית. ויש <strong>\"</strong><strong>מחיר שוק</strong><strong>\"</strong>, המחיר בפועל היום. וכשהקונים חוששים שלא יהיה מספיק מהמצרך, מחיר השוק יכול לטפס הרבה מעל המחיר הטבעי, גם לפני שנוצר מחסור אמיתי. <strong>המחיר לא משקר. הוא פשוט מתמחר את החשש</strong><strong>.</strong>",
                  "contentEn": "In late February 2026, the US-Israel war against Iran broke out. Within a few days, the price of a barrel of oil (Brent) jumped from around 72 dollars to over 100 dollars, a rise of about 49 percent, and at its peak it climbed toward 120 dollars.\n\nBut notice one detail: during those days, not a single oil well shut down. No tanker sank. The amount of oil actually flowing through the world barely changed. So why did the price jump so fast?\n\nThe answer lies with Adam Smith, who in 1776 formulated the famous idea of the <strong>\"invisible hand\"</strong>: a market in which every person acts out of their own self-interest, and yet the collective outcome coordinates supply and demand on its own, without anyone steering it.\n\nSmith distinguished between two prices. There is a <strong>\"natural price,\"</strong> the price that covers the true cost of production. And there is a <strong>\"market price,\"</strong> the actual price today. When buyers worry that there will not be enough of a good, the market price can climb far above the natural price, even before a real shortage exists. <strong>The price is not lying. It is simply pricing in the concern.</strong>",
                  "image": "images/bonus/economics/dialog1-idea.webp"
                },
                {
                  "type": "source",
                  "title": "קטע מקור",
                  "titleEn": "Source text",
                  "quote": "\"כאשר הכמות של מצרך כלשהו המובא לשוק נופלת מן הביקוש האפקטיבי, חלק מן הקונים, ובלבד שלא יישארו בלעדיו, יהיו מוכנים לשלם יותר. תחרות תתחיל מיד ביניהם, ומחיר השוק יעלה מעל המחיר הטבעי, בהתאם לגודל המחסור או לעוצמת הלהיטות של המתחרים.\"",
                  "quoteEn": "\"When the quantity of any commodity which is brought to market falls short of the effectual demand... a competition will immediately begin among them, and the market price will rise more or less above the natural price, according as either the greatness of the deficiency, or the wealth and wanton luxury of the competitors, happen to animate more or less the eagerness of the competition.\"",
                  "attr": "- אדם סמית, \"עושר העמים\", ספר ראשון, פרק 7 (על המחיר הטבעי ומחיר השוק), 1776",
                  "attrEn": "- Adam Smith, \"The Wealth of Nations,\" Book I, Chapter 7 (Of the Natural and Market Price of Commodities), 1776"
                },
                {
                  "type": "explanation",
                  "title": "הסבר",
                  "titleEn": "Explanation",
                  "content": "סמית כתב על מחסור אמיתי: כשמגיע לשוק פחות ממה שאנשים רוצים, הקונים מתחרים זה בזה ומציעים יותר, והמחיר עולה. ככל שהמצרך חיוני יותר, כך הלהיטות גדולה יותר, וכך המחיר מזנק חזק יותר.\n\n<strong>דוגמה מהחיים</strong><strong>:</strong> חשוב על תחילת מגפת הקורונה ב-2020. ברגע שעלה חשש ממחסור עתידי, אנשים מיהרו לאגור מסכות, ג'ל אלכוהול ונייר טואלט, והמדפים התרוקנו. אף אחד לא ידע בוודאות מה יקרה, אבל כל אחד מתוך הדאגה שלו רצה להבטיח לעצמו מלאי עכשיו. במוצרים שלא היו מפוקחים, כמו מסכות וג'ל, המחיר זינק. <strong>לא בגלל שכבר היה מחסור, אלא בגלל שכולם חששו שיהיה</strong><strong>.</strong>\n\nזה בדיוק מה שקרה לנפט. כ-20 אחוז מהנפט בעולם עובר דרך מיצרי הורמוז, מעבר ימי צר ליד איראן. ברגע שעלה חשש שהמיצרים ייחסמו, סוחרים, חברות תעופה ומדינות מיהרו להבטיח לעצמם דלק עכשיו, מחשש שמחר יהיה יקר יותר או לא יהיה בכלל. כל אחד פעל מתוך האינטרס שלו, והיד הנעלמה תרגמה את מיליוני הפעולות האלה למחיר אחד שקפץ מעלה. המחיר הגבוה לא שיקף נפט שנעלם. הוא שיקף נפט שאנשים חששו שייעלם.\n\nההפרש הזה, בין המחיר הטבעי למחיר שמשקף סיכון עתידי, נקרא בכלכלה המודרנית <strong>פרמיית סיכון</strong>. זו התוספת שאנשים מוכנים לשלם כדי לא להיתקע בלי המצרך אם התרחיש הגרוע יקרה.",
                  "contentEn": "Smith wrote about real scarcity: when less reaches the market than people want, buyers compete with one another and offer more, and the price rises. The more essential the good, the greater the eagerness, and the harder the price jumps.\n\n<strong>A real-life example:</strong> Think about the start of the COVID pandemic in 2020. The moment a fear of future shortage appeared, people rushed to stock up on masks, hand sanitizer and toilet paper, and the shelves emptied. No one knew for certain what would happen, but each person, out of their own worry, wanted to secure a supply now. For goods that were not price-regulated, like masks and sanitizer, the price soared. <strong>Not because there was already a shortage, but because everyone was worried there would be.</strong>\n\nThis is exactly what happened with oil. About 20 percent of the world's oil passes through the Strait of Hormuz, a narrow sea passage next to Iran. The moment a concern arose that the strait might be blocked, traders, airlines and governments rushed to secure fuel for themselves now, worried that tomorrow it would be more expensive or unavailable altogether. Each one acted out of self-interest, and the invisible hand translated those millions of actions into a single price that jumped upward. The high price did not reflect oil that had vanished. It reflected oil that people were worried would vanish.\n\nThis gap, between the natural price and a price that reflects future risk, is called in modern economics a <strong>risk premium</strong>. It is the extra amount people are willing to pay so as not to be left without the good if the worst-case scenario occurs.",
                  "image": "images/bonus/economics/dialog1-explanation.webp"
                },
                {
                  "type": "depth",
                  "title": "העומק שמאחורי הרעיון",
                  "titleEn": "The depth behind the idea",
                  "content": "כאן מתחבא הרעיון העמוק באמת. אם בסוף הורמוז לא נחסם, והנפט המשיך לזרום, האם המחיר הגבוה היה \"טעות\"?\n\nלפי סמית, לא. המחיר עשה בדיוק את העבודה שלו. מחיר גבוה הוא אות. הוא אומר לצרכנים לחסוך בדלק, ואומר ליצרנים בעולם לשאוב יותר. ואכן, מדינות אופ\"ק הגדילו תפוקה בתגובה. המחיר תיאם את התנהגות כל השחקנים בלי שאף ועדה מרכזית ציוותה עליהם דבר. הוא היה ההערכה הטובה ביותר של השוק בהינתן המידע שהיה קיים באותו רגע, גם אם בדיעבד התרחיש הגרוע לא התממש.\n\nזה הקו שמחבר את סמית להייק. הייק יוסיף מאוחר יותר טענה חדה: <strong>המחיר הוא לא רק תוצאה של היצע וביקוש, אלא מנגנון להעברת מידע</strong><strong>.</strong> אף אדם בודד לא יודע הכל על מצב הנפט בעולם. אבל כשכל אחד פועל לפי הידיעה הקטנה שלו, המחיר אוסף את כל פיסות המידע והציפיות הפזורות, ומגלם אותן במספר אחד שכולם יכולים לקרוא. בזמן משבר, זו אחת הסיבות שמחירים זזים כל כך מהר: הם לא מחכים שהאירוע יקרה, הם מתמחרים את ההסתברות שהוא יקרה.",
                  "contentEn": "Here is where the truly deep idea hides. If in the end Hormuz was not blocked, and the oil kept flowing, was the high price a \"mistake\"?\n\nAccording to Smith, no. The price did exactly its job. A high price is a signal. It tells consumers to conserve fuel, and tells producers around the world to pump more. And indeed, OPEC countries increased output in response. The price coordinated the behavior of all the players without any central committee ordering them to do anything. It was the market's best estimate given the information that existed at that moment, even if in hindsight the worst-case scenario never materialized.\n\nThis is the line that connects Smith to Hayek. Hayek would later add a sharp claim: <strong>the price is not only a result of supply and demand, but a mechanism for transmitting information.</strong> No single person knows everything about the state of oil in the world. But when each person acts on their own small piece of knowledge, the price gathers all the scattered fragments of information and expectations, and embeds them into a single number that everyone can read. In times of crisis, this is one of the reasons prices move so fast: they do not wait for the event to happen, they price the probability that it will.",
                  "image": "images/bonus/economics/dialog1-depth.webp"
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "בשבוע הראשון של המלחמה מחיר הנפט זינק בעשרות אחוזים, למרות שכמות הנפט שזרמה בפועל כמעט לא השתנתה. כיצד אדם סמית היה מסביר את הקפיצה?",
                  "questionEn": "In the first week of the war, the price of oil jumped by tens of percent, even though the amount of oil actually flowing barely changed. How would Adam Smith explain the jump?",
                  "options": [
                    "הקונים חששו ממחסור עתידי והתחרו זה בזה על הדלק, וכך מחיר השוק טיפס מעל המחיר הטבעי עוד לפני מחסור בפועל",
                    "השוק טעה, ומכיוון שלא היה מחסור אמיתי, המחיר היה מנותק מהמציאות",
                    "רק התערבות ממשלתית יכלה להעלות את המחיר כל כך מהר"
                  ],
                  "optionsEn": [
                    "Buyers worried about a future shortage and competed with one another over the fuel, so the market price climbed above the natural price even before an actual shortage",
                    "The market was wrong, and since there was no real shortage, the price was disconnected from reality",
                    "Only government intervention could have raised the price so fast"
                  ],
                  "correctIndex": 0,
                  "explanation": "זה לב הרעיון של סמית. מחיר השוק לא נקבע רק לפי הכמות הקיימת היום, אלא לפי הלהיטות של הקונים. כשמצרך חיוני כמו נפט נמצא בסיכון, החשש מהמחסור מספיק כדי להצית תחרות בין קונים ולהקפיץ את המחיר. המחיר גילם את הציפייה, לא את המחסור עצמו.",
                  "explanationEn": "This is the heart of Smith's idea. The market price is set not only by the quantity available today, but by the eagerness of the buyers. When an essential good like oil is at risk, the concern about a shortage is enough to ignite competition among buyers and send the price up. The price embodied the expectation, not the shortage itself."
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "חבר טוען: \"אם בסוף מיצרי הורמוז לא נחסמו, אז כל ההתייקרות הייתה בלון מנופח, פאניקה מיותרת שלא שיקפה כלום.\" כיצד תגיב לו לפי הגישה של סמית?",
                  "questionEn": "A friend argues: \"If in the end the Strait of Hormuz was not blocked, then the whole price increase was an inflated bubble, pointless panic that reflected nothing.\" How would you respond, based on Smith's approach?",
                  "options": [
                    "הוא צודק, מחיר שעולה בלי מחסור אמיתי הוא תמיד עיוות שיש לתקן",
                    "הוא טועה, המחיר היה ההערכה הטובה ביותר של השוק בהינתן המידע באותו רגע, והוא מילא תפקיד אמיתי: לעודד חיסכון ולתמרץ יצרנים לשאוב יותר",
                    "הוא צודק, כי רק אירוע שקרה בפועל יכול להצדיק שינוי מחיר"
                  ],
                  "optionsEn": [
                    "He is right, a price that rises without a real shortage is always a distortion that should be corrected",
                    "He is wrong, the price was the market's best estimate given the information at that moment, and it played a real role: encouraging conservation and incentivizing producers to pump more",
                    "He is right, because only an event that actually happened can justify a change in price"
                  ],
                  "correctIndex": 1,
                  "explanation": "מחיר אינו נבואה, הוא הערכת הסתברות. גם אם התרחיש הגרוע לא התממש, המחיר הגבוה עשה עבודה ממשית בזמן אמת: הוא תיאם את התנהגות הצרכנים והיצרנים מול סיכון אמיתי. לשפוט אותו בדיעבד, אחרי שכבר ידוע שהכל הסתדר, זו הטיה. ברגע ההחלטה, המידע היה חלקי, והפרמיה על הסיכון הייתה רציונלית.",
                  "explanationEn": "A price is not a prophecy, it is a probability estimate. Even if the worst-case scenario did not materialize, the high price did real work in real time: it coordinated the behavior of consumers and producers against a genuine risk. To judge it in hindsight, after it is already known that everything worked out, is a bias. At the moment of decision, the information was partial, and the premium on the risk was rational."
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "מהי הדרך המדויקת ביותר לתאר מה \"עושה\" מחיר הנפט בזמן משבר, לפי הקו שמחבר את סמית להייק?",
                  "questionEn": "What is the most precise way to describe what the price of oil \"does\" during a crisis, according to the line that connects Smith to Hayek?",
                  "options": [
                    "המחיר הוא פקודה שקובע מנהל השוק כדי לשמור על יציבות",
                    "המחיר הוא מספר אקראי שמשתנה לפי מצב הרוח של הסוחרים",
                    "המחיר הוא מנגנון שאוסף פיסות מידע וציפיות הפזורות בין מיליוני אנשים, ומגלם אותן במספר אחד שמתאם את כולם"
                  ],
                  "optionsEn": [
                    "The price is a command set by a market manager in order to maintain stability",
                    "The price is a random number that changes according to the mood of the traders",
                    "The price is a mechanism that gathers fragments of information and expectations scattered among millions of people, and embeds them into a single number that coordinates everyone"
                  ],
                  "correctIndex": 2,
                  "explanation": "זו התרומה שמחברת את שני ההוגים. סמית הראה שהמחיר נע לפי להיטות הקונים. הייק הוסיף שהמחיר הוא בעצם אמצעי תקשורת: אף אחד לא מחזיק בתמונה המלאה, אבל המחיר מסכם את כל הידע המבוזר ומשדר אותו לכולם. לכן בזמן משבר מחירים זזים כל כך מהר, הם מתמחרים מידע וציפיות, לא רק את ההווה.",
                  "explanationEn": "This is the contribution that connects the two thinkers. Smith showed that the price moves according to the eagerness of buyers. Hayek added that the price is essentially a means of communication: no one holds the full picture, but the price sums up all the distributed knowledge and broadcasts it to everyone. That is why prices move so fast during a crisis, they price in information and expectations, not just the present."
                },
                {
                  "type": "quiz_summary"
                }
              ]
            },
            {
              "id": 2,
              "title": "כשהשוליים קובעים הכל",
              "titleEn": "When the Margin Rules",
              "thinker": "ויליאם סטנלי ג'בונס",
              "thinkerEn": "William Stanley Jevons",
              "thinkerId": "jevons",
              "xp": 50,
              "sections": [
                {
                  "type": "idea",
                  "title": "הרעיון של היום",
                  "titleEn": "Today's idea",
                  "content": "בדיאלוג הקודם סמית הסביר שמחיר הנפט קפץ כי השוק מתמחר פחד וציפיות. אבל יש מספר אחד שראוי לעצור עליו: רק כ-20 אחוז מהנפט בעולם עובר דרך הורמוז, כלומר רק חמישית הייתה בכלל בסיכון. אז למה מחיר כל הנפט בעולם זינק בכמעט 50 אחוז? איך איום על חמישית מקפיץ את המחיר של השלם?\n\nאת התשובה נתן ויליאם סטנלי ג'בונס, שב-1871, יחד עם עוד שני כלכלנים בלי שתיאמו ביניהם, חולל את מה שנקרא המהפכה השולית. הרעיון: הערך של דבר אינו תכונה שלו עצמו, הוא סובייקטיבי. הוא שווה לכמה ששווה היחידה הבאה, וזה תלוי בכמה כבר יש.\n\nג'בונס פתר בזה חידה עתיקה, פרדוקס המים והיהלום: מים חיוניים לחיים אבל זולים, יהלומים חסרי תועלת אבל יקרים. למה? כי מים יש בשפע, אז הכוס הבאה כמעט לא שווה. יהלומים יש מעט, אז היהלום הבא שווה הון. את הערך של היחידה הבאה הוא כינה תועלת שולית. והנקודה החשובה: התועלת השולית רגישה מאוד לנדירות.",
                  "contentEn": "In the previous dialogue, Smith explained that the oil price jumped because the market prices in fear and expectations. But there is one number worth pausing on: only about 20 percent of the world's oil passes through Hormuz, meaning only a fifth was ever at risk. So why did the price of all the world's oil jump by nearly 50 percent? How does a threat to a fifth send the price of the whole soaring?\n\nThe answer came from William Stanley Jevons, who in 1871, together with two other economists who never coordinated with one another, launched what became known as the marginal revolution. The idea: the value of a thing is not a property of the thing itself, it is subjective. It is worth whatever the <strong>next unit</strong> is worth, and that depends on how much you already have.\n\nWith this, Jevons solved an ancient puzzle, the water-diamond paradox: water is essential to life yet cheap, diamonds are useless yet expensive. Why? Because water is abundant, so the next glass is worth almost nothing. Diamonds are scarce, so the next one is worth a fortune. The value of that next unit he called <strong>marginal utility</strong>. <strong>And here is the key point: marginal utility is extremely sensitive to scarcity.</strong>",
                  "image": "images/bonus/economics/dialog2-idea.webp"
                },
                {
                  "type": "source",
                  "title": "קטע מקור",
                  "titleEn": "Source text",
                  "quote": "\"ערך הוא יחס סובייקטיבי שאדם מקנה לדבר. הוא אינו תכונה של הדבר עצמו, הוא תוצאה של החשיבות שיש לדבר עבור הסיפוק של אדם מסוים.\"",
                  "quoteEn": "\"Value is a subjective relation that a person assigns to a thing. It is not a property of the thing itself, it is the result of the importance the thing has for the satisfaction of a particular person.\"",
                  "attr": "- ויליאם סטנלי ג'בונס, \"תיאוריה של הכלכלה הפוליטית\", 1871",
                  "attrEn": "- William Stanley Jevons, \"The Theory of Political Economy,\" 1871"
                },
                {
                  "type": "explanation",
                  "title": "הסבר",
                  "titleEn": "Explanation",
                  "content": "כשיש שפע ממשהו, היחידה הבאה זולה. כשהוא הולך ואוזל, אותה יחידה בדיוק הופכת יקרה. הדבר לא השתנה, מצב הנדירות השתנה.\n\nדוגמה מהחיים: חשוב על סוללת הטלפון. כשהיא ב-100 אחוז, אין שום מחשבה לפני שמשתמשים בה, האחוז הבא לא שווה כלום. אבל כשהיא ב-8 אחוז ואין מטען באופק, אותו אחוז בדיוק נעשה יקר מפז: מעמעמים מסך, סוגרים אפליקציות, שומרים על כל טיפה. ה\"ערך לאחוז\" לא השתנה פיזית, רק הנדירות. זו תועלת שולית בפעולה.\n\nעכשיו החל את זה על הנפט. בדרך כלל לעולם יש כרית נוחה של נפט, אז החבית הבאה זולה יחסית, אנחנו בחלק ה\"שפע\" של העקומה. אבל ברגע שהורמוז, הברז שמספק חמישית מהנפט, אוים בסגירה, הכרית פתאום נראתה דקה. אף חבית לא אבדה בפועל, אבל העולם זז מ\"שפע\" לכיוון \"נדירות\". וקרוב לנדירות, הערך של כל חבית שנשארה, החבית השולית, מזנק. איום על חמישית לא הוריד את הערך בחמישית, הוא דחף את הנפט במעלה מצוק התועלת השולית.\n\nולמה זה מייקר את כל הנפט ולא רק את החלק שבסיכון? כי כל הנפט הוא תחליף זה לזה, והמחיר בשוק נקבע לפי החבית השולית. כשהחבית השולית מתייקרת, כל החביות מתייקרות איתה.",
                  "contentEn": "When there is plenty of something, the next unit is cheap. When it starts running low, that very same unit becomes expensive. The thing did not change, the state of scarcity changed.\n\n<strong>A real-life example:</strong> Think about a phone battery. At 100 percent, there is no second thought before using it, the next percent is worth nothing. But at 8 percent with no charger in sight, that same percent becomes precious: you dim the screen, close apps, guard every drop. The \"value per percent\" did not change physically, only the scarcity did. That is marginal utility in action.\n\nNow apply this to oil. Normally the world has a comfortable cushion of oil, so the next barrel is relatively cheap, we are on the \"abundant\" part of the curve. But the moment Hormuz, the tap supplying a fifth of the oil, was threatened with closure, the cushion suddenly looked thin. Not a single barrel was actually lost, but the world moved from \"abundance\" toward \"scarcity.\" And near scarcity, the value of every remaining barrel, the marginal barrel, soars. <strong>A threat to a fifth did not lower the value by a fifth, it pushed oil up the cliff of marginal utility.</strong>\n\nAnd why does this raise the price of all the oil, not only the part at risk? Because all oil is a substitute for the rest, and the market price is set by the marginal barrel. When the marginal barrel gets more expensive, every barrel gets more expensive with it.",
                  "image": "images/bonus/economics/dialog2-explanation.webp"
                },
                {
                  "type": "depth",
                  "title": "העומק שמאחורי הרעיון",
                  "titleEn": "The depth behind the idea",
                  "content": "כאן מסתתר ההסבר העמוק לאלימות של מחירי סחורות. הביקוש לנפט קשיח, אי אפשר פשוט להפסיק לנסוע לעבודה או לחמם את הבית. אז כשההיצע מתהדק ולו במעט סביב השוליים, המחיר חייב לזוז הרבה כדי לאזן את השוק. איום קטן בכמות, תזוזה ענקית במחיר. זו לא הגזמה של השוק, זו המתמטיקה של השוליים.\n\nוזה משלים את סמית מדיאלוג 1. סמית הסביר שהמחיר גילם את הפחד. ג'בונס מסביר למה הפחד תורגם למספר כל כך גדול: כי קרוב לנדירות, התועלת השולית יושבת על צוק. הפחד דחף את הנפט אל שפת הצוק, והשוליות עשתה את השאר.\n\nויש כאן זרע לשאלה הבאה. אם הערך הוא סובייקטיבי, רק מה שמישהו מוכן לשלם, האם בכלל קיים מחיר \"יקר מדי\" או \"לא הוגן\"? ג'בונס היה אומר לא, אין מחיר אובייקטיבי, יש רק מה שמשלמים. אקווינס, בדיאלוג הבא, יחלוק על כך נחרצות.",
                  "contentEn": "Here lies the deep explanation for the violence of commodity prices. Demand for oil is rigid, you cannot simply stop driving to work or heating your home. So when supply tightens even slightly around the margin, the price has to move a great deal to balance the market. A small threat to quantity, a huge move in price. <strong>This is not the market overreacting, it is the mathematics of the margin.</strong>\n\nAnd this completes Smith from Dialogue 1. Smith explained that the price embodied the fear. Jevons explains why the fear translated into such a large number: because near scarcity, marginal utility sits on a cliff. The fear pushed oil to the edge of the cliff, and marginality did the rest.\n\nAnd here is a seed for the next question. If value is subjective, only what someone is willing to pay, is there even such a thing as a price that is \"too high\" or \"unfair\"? Jevons would say no, there is no objective price, there is only what people pay. Aquinas, in the next dialogue, will firmly disagree.",
                  "image": "images/bonus/economics/dialog2-depth.webp"
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "שני חברים מתווכחים. האחד אומר: \"הגיוני שמחיר הנפט יעלה בערך בחמישית, כי חמישית ממנו אוימה.\" לפי ג'בונס, היכן הוא טועה?",
                  "questionEn": "Two friends are arguing. One says: \"It makes sense that the oil price would rise by about a fifth, since a fifth of it was threatened.\" According to Jevons, where is he wrong?",
                  "options": [
                    "הוא צודק לגמרי, איום על חמישית מהנפט מעלה את המחיר בדיוק בחמישית",
                    "הוא טועה, כי בפועל אבדה הרבה יותר מחמישית מהנפט במשבר",
                    "הערך נקבע בשוליים, ולכן איום קטן מקפיץ את המחיר הרבה מעבר לחלקו"
                  ],
                  "optionsEn": [
                    "He is entirely right, a threat to a fifth of the oil raises the price by exactly a fifth",
                    "He is wrong, because in practice far more than a fifth of the oil was lost in the crisis",
                    "Value is set at the margin, so a small threat sends the price far beyond its share"
                  ],
                  "correctIndex": 2,
                  "explanation": "האינטואיציה הליניארית (חמישית סיכון, חמישית עלייה) מפספסת את כל הרעיון. הערך נקבע אצל היחידה השולית, ושם הוא רגיש לנדירות. איום קטן דוחף את הנפט במעלה המצוק, והמחיר זז הרבה מעבר לגודל האיום.",
                  "explanationEn": "The linear intuition (a fifth at risk, a fifth rise) misses the whole idea. Value is set at the marginal unit, and there it is sensitive to scarcity. A small threat pushes oil up the cliff, and the price moves far beyond the size of the threat."
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "אדם נתקע במדבר עם עשר כוסות מים. את הראשונה ישתה מיד, ובעשירית כנראה ירחץ פנים. אם תיוותר לו רק כוס אחת, מה יקרה לערך שהוא מייחס לה?",
                  "questionEn": "A person is stranded in the desert with ten cups of water. The first they drink at once, and with the tenth they would probably wash their face. If only one cup remained, what would happen to the value they place on it?",
                  "options": [
                    "הוא יישאר זהה, כי מים הם מים בכל כמות שנותרה",
                    "הוא יזנק, כי היחידה האחרונה היקרה ביותר בשיא הנדירות",
                    "הוא יירד, כי נשאר לו פחות מים ליהנות מהם"
                  ],
                  "optionsEn": [
                    "It would stay the same, since water is water in any remaining amount",
                    "It would soar, as the last unit is the most precious at peak scarcity",
                    "It would drop, since there is less water left for them to enjoy"
                  ],
                  "correctIndex": 1,
                  "explanation": "זה בדיוק העיקרון. ערך אינו תכונה קבועה של המים, אלא יחס שתלוי בכמה נשאר. ככל שמתקרבים לאפס, היחידה הבאה נעשית יקרה יותר. אותו היגיון בדיוק הניע את מחיר הנפט.",
                  "explanationEn": "This is exactly the principle. Value is not a fixed property of the water, but a relation that depends on how much is left. The closer to zero, the more precious the next unit becomes. That very logic drove the price of oil."
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "חברה מתמחרת תיק יד זהה בדיוק לזה של מתחרתה פי עשרה, רק בזכות שם המותג, ואנשים קונים. כיצד היה ג'בונס מסביר זאת?",
                  "questionEn": "A company prices a handbag identical to its competitor's at ten times the price, purely on the strength of the brand name, and people buy it. How would Jevons explain this?",
                  "options": [
                    "הערך הוא יחס בין הקונה לחפץ, וזה מה שמוכנים לשלם עכשיו",
                    "המחיר שגוי ומנופח, שהרי הערך האמיתי הוא עלות הייצור",
                    "רק פיקוח ממשלתי יכול לקבוע את הערך הנכון של התיק"
                  ],
                  "optionsEn": [
                    "Value is a relation between buyer and thing, and this is what they will pay now",
                    "The price is wrong and inflated, since the true value is the cost of production",
                    "Only government oversight can set the correct value of the bag"
                  ],
                  "correctIndex": 0,
                  "explanation": "אין \"ערך אמיתי\" נסתר בתוך החפץ. הערך הוא מה שמישהו מקנה לו. אם הקונה מוכן לשלם פי עשרה בזכות המותג, זה הערך עבורו עכשיו. בדיוק התובנה שאקווינס יתנגד לה בדיאלוג הבא.",
                  "explanationEn": "There is no hidden \"true value\" inside the object. Value is what someone assigns to it. If the buyer is willing to pay ten times more for the brand, that is its value to them now. Exactly the insight Aquinas will resist in the next dialogue."
                },
                {
                  "type": "quiz_summary"
                }
              ]
            },
            {
              "id": 3,
              "title": "מחיר צודק או ניצול",
              "titleEn": "Just Price or Exploitation",
              "thinker": "תומאס אקווינס",
              "thinkerEn": "Thomas Aquinas",
              "thinkerId": "aquinas",
              "xp": 50,
              "sections": [
                {
                  "type": "idea",
                  "title": "הרעיון של היום",
                  "titleEn": "Today's idea",
                  "content": "בדיאלוגים הקודמים ראינו מה השפיע על מחיר הנפט. סמית הסביר למה הוא קפץ, וג'בונס למה כל הנפט התייקר כשרק חלק ממנו אוים. בשני המקרים המחיר יצא רציונלי ויעיל, עשה בדיוק את עבודתו. אבל יש מילה אחת שאיש מהם לא נגע בה: צדק.\n\nבמרץ 2026, נהג שעמד בתחנת דלק שילם הרבה יותר על אותו ליטר בנזין. הדלק לא השתנה. רק המלחמה השתנתה. האם זה מחיר הוגן, או ניצול של מצוקה?\n\n700  שנה לפני שבכלל היה שוק נפט, תומאס אקווינס שאל בדיוק את השאלה הזאת. אקווינס היה נזיר דומיניקני איטלקי במאה ה-13, פילוסוף ותאולוג. הוא לא היה כלכלן, כי הכלכלה כתחום עוד לא נולדה. אבל הוא הניח על השולחן את אחת מהשאלות החדות בכל הכלכלה: האם קיים <strong>\"</strong><strong>מחיר צודק</strong><strong>\"</strong>?\n\nהרעיון שלו: לכל מצרך יש <strong>מחיר טבעי</strong>, מחיר שמשקף את העלות האמיתית של הייצור פלוס רווח סביר. מחיר שמזנק הרבה מעבר לזה רק מפני שלקונה אין ברירה הוא, לדעת אקווינס, חטא. <strong>לא כל מה שחוקי בשוק הוא צודק</strong><strong>.</strong>",
                  "contentEn": "In the previous dialogues we saw what shaped the price of oil. Smith explained why it jumped, and Jevons explained why all the oil grew more expensive when only part of it was threatened. Both described a rational price doing its job, and Jevons even declared that there is no such thing as a \"just price,\" only what people are willing to pay. But there is one word they both left out: justice.\n\nIn March 2026, a driver standing at a gas station paid far more for the same liter of fuel. The fuel did not change. Only the war changed. Is that a just price, or exploitation of distress?\n\n700 years before there was even an oil market, Thomas Aquinas asked exactly this question. Aquinas was an Italian Dominican friar in the 13th century, a philosopher and theologian. He was not an economist, because economics as a field had not yet been born. But he put on the table one of the sharpest questions in all of economics: is there such a thing as a <strong>\"just price\"</strong>?\n\nHis idea: every good has a <strong>natural price</strong>, a price that reflects the true cost of production plus a reasonable profit. A price that jumps far beyond that only because the buyer has no choice is, in Aquinas's view, a sin. <strong>Not everything that is legal in the market is just.</strong>",
                  "image": "images/bonus/economics/dialog3-idea.webp"
                },
                {
                  "type": "source",
                  "title": "קטע מקור",
                  "titleEn": "Source text",
                  "quote": "\"למכור דבר ביותר מערכו, או לקנותו בפחות מערכו, הוא כשלעצמו עוול ובלתי מוסרי.\"",
                  "quoteEn": "\"To sell a thing for more than its worth, or to buy it for less than its worth, is in itself unjust and unlawful.\"",
                  "attr": "- תומאס אקווינס, \"סומה תאולוגיקה\", חלק שני, שאלה 77, המאה ה-13",
                  "attrEn": "- Thomas Aquinas, \"Summa Theologica,\" Second Part of the Second Part, Question 77, 13th century"
                },
                {
                  "type": "explanation",
                  "title": "הסבר",
                  "titleEn": "Explanation",
                  "content": "אקווינס לא חשב שמחיר הוא רק עניין של היצע וביקוש. הוא חשב שיש למחיר גם ממד מוסרי. והוא הבחין בין שני מצבים שחשוב לא לבלבל ביניהם.\n\nמצב ראשון, <strong>גלגול עלות לגיטימי</strong><strong>:</strong> אם תחנת הדלק עצמה משלמת יותר לספק, כי מחיר הנפט הסיטונאי עלה, אז המחיר הטבעי באמת עלה. להעביר את העלייה הזו ללקוח זה הוגן. הסוחר לא מרוויח יותר, הוא רק מכסה עלות אמיתית שגדלה.\n\nמצב שני, <strong>ניצול מצוקה</strong><strong>:</strong> אם הסוחר מוסיף עוד ועוד למחיר, לא כי העלות שלו עלתה, אלא כי הוא יודע שבמלחמה אנשים ישלמו כל מחיר על דלק, זה כבר משהו אחר. כאן הוא לא מכסה עלות, הוא גובה פרמיה על הייאוש של הקונה.\n\n<strong>דוגמה מהחיים</strong><strong>:</strong> בזמן חירום, כשהחשמל נופל, מוכר מציע פתאום גנרטור בפי שלושה מהמחיר הרגיל. לא מפני שהגנרטור התייקר אצלו, אלא מפני שהוא יודע שאנשים מבוהלים ישלמו. בארה\"ב יש חוקים נגד \"הפקעת מחירים\" (price gouging) בדיוק בשביל המצב הזה. <strong>אקווינס היה קורא לזה בשמו: חטא</strong><strong>.</strong>\n\nוכאן אקווינס מציב אתגר ישיר לסמית ולג'בונס. הם תיארו מחיר שמתאם היצע וביקוש, וקבעו שאין \"מחיר צודק\", יש רק מה שמשלמים. אקווינס שואל: יפה, אבל כשמשפחה משלמת על דלק כדי להגיע לעבודה ולבית חולים סכום שכמעט אינה יכולה לעמוד בו, האם זה \"תיאום\", או שמישהו פשוט מתעשר על חשבון מצוקה?",
                  "contentEn": "Aquinas did not think a price was only a matter of supply and demand. He thought a price also has a moral dimension. And he distinguished between two situations that are important not to confuse.\n\nThe first, <strong>legitimate cost pass-through:</strong> if the gas station itself pays more to its supplier, because the wholesale price of oil rose, then the natural price really did rise. Passing that increase on to the customer is just. The seller does not earn more, he only covers a real cost that grew.\n\nThe second, <strong>exploitation of distress:</strong> if the seller keeps adding more and more to the price, not because his cost rose, but because he knows that in wartime people will pay any price for fuel, that is something else. Here he is not covering a cost, he is charging a premium on the buyer's desperation.\n\n<strong>A real-life example:</strong> during an emergency, when the power goes out, a seller suddenly offers a generator at three times the usual price. Not because the generator got more expensive for him, but because he knows frightened people will pay. In the US there are laws against \"price gouging\" for exactly this situation. <strong>Aquinas would call it by its name: a sin.</strong>\n\nAnd here Aquinas poses a direct challenge to Smith and Jevons. They described a price that coordinates supply and demand, and declared there is no \"just price,\" only what people pay. Aquinas asks: fine, but when a family pays a sum they can barely afford for fuel just to get to work and to the hospital, is that \"coordination,\" or is someone simply growing rich off distress?",
                  "image": "images/bonus/economics/dialog3-explanation.webp"
                },
                {
                  "type": "depth",
                  "title": "העומק שמאחורי הרעיון",
                  "titleEn": "The depth behind the idea",
                  "content": "כאן מתחבא הוויכוח הגדול. מי שממשיך את הקו של סמית וג'בונס יגן דווקא על המחיר הגבוה. הטענה: מחיר גבוה הוא שמרסן את הצריכה, מפנה את הדלק המועט למי שהכי זקוק לו, ומתמרץ ספקים להזרים עוד. כלומר המחיר הגבוה לא רק \"יקר\", הוא מחלק משאב נדיר בצורה יעילה.\n\nאקווינס היה מקשיב, ועונה במשפט אחד: יעילות אינה צדק. נכון שהמחיר הגבוה יעיל ומסדר את השוק. אבל יעיל וצודק הם לא אותו דבר. אדם שמשלם הון על דלק כי אחרת לא יגיע לעבודה לא באמת \"מסכים\" מרצון חופשי. הסכמה מתוך מצוקה אינה הסכמה אמיתית.\n\nזו בדיוק נקודת המחלוקת שתלווה את שאר הפרק. סמית וג'בונס מסתכלים על המחיר ושואלים \"האם הוא יעיל, נכון לשוק?\". אקווינס מסתכל על אותו מחיר בדיוק ושואל \"האם הוא צודק?\" שתי השאלות לגיטימיות, והן לא תמיד נותנות את אותה תשובה.",
                  "contentEn": "Here lies the great debate. Whoever follows the line of Smith and Jevons would actually defend the high price. The claim: a high price restrains consumption, channels the scarce fuel to those who need it most, and incentivizes suppliers to bring more. In other words, the high price is not merely \"expensive,\" it distributes a scarce resource efficiently.\n\nAquinas would listen, and answer in a single sentence: <strong>efficiency is not justice.</strong> True, the high price is efficient and orders the market. But efficient and just are not the same thing. A person who pays a fortune for fuel because otherwise he cannot get to work does not truly \"agree\" out of free will. Agreement out of distress is not real agreement.\n\nThis is exactly the point of contention that will accompany the rest of the chapter. Smith and Jevons look at the price and ask \"is it efficient, is it right for the market?\". Aquinas looks at the very same price and asks \"is it just?\". Both questions are legitimate, and they do not always give the same answer.",
                  "image": "images/bonus/economics/dialog3-depth.webp"
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "בזמן המלחמה, שתי תחנות דלק העלו מחירים. תחנה א' העלתה בדיוק בגובה העלייה במחיר הסיטונאי ששילמה לספק. תחנה ב' העלתה הרבה מעבר לכך, כי ידעה שנהגים נואשים ישלמו. כיצד אקווינס היה מבחין בין השתיים?",
                  "questionEn": "During the war, two gas stations raised prices. Station A raised it exactly by the increase in the wholesale price it paid its supplier. Station B raised it far beyond that, because it knew desperate drivers would pay. How would Aquinas distinguish between the two?",
                  "options": [
                    "תחנה א' רק גלגלה עלות אמיתית שגדלה, ותחנה ב' גבתה פרמיה על הייאוש",
                    "שתיהן חטאו, כי כל העלאת מחיר בעת מצוקה היא ניצול אסור",
                    "שתיהן הוגנות, כי בשוק חופשי כל מחיר מוסכם הוא צודק"
                  ],
                  "optionsEn": [
                    "Station A only passed on a real cost that grew, while Station B charged a premium on desperation",
                    "Both sinned, since any price increase in a time of distress is forbidden exploitation",
                    "Both are just, since in a free market any agreed price is just"
                  ],
                  "correctIndex": 0,
                  "explanation": "אקווינס לא נגד כל עליית מחיר. גלגול עלות אמיתית הוגן, ניצול הייאוש של הקונה הוא החטא. זה הגבול.",
                  "explanationEn": "Aquinas is not against every price increase. Passing on a real cost is just, exploiting the buyer's desperation is the sin. That is the line."
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "חבר אומר: \"אם המחיר הגבוה גרם לאנשים לחסוך בדלק והביא ספקים להזרים עוד, סימן שהוא צודק.\" כיצד אקווינס היה עונה?",
                  "questionEn": "A friend says: \"If the high price made people conserve fuel and brought suppliers to deliver more, that is a sign it is just.\" How would Aquinas respond?",
                  "options": [
                    "נכון, מחיר שמסדר את השוק ביעילות הוא בהגדרה גם צודק",
                    "מחיר יכול להיות יעיל ועדיין לא צודק, כי יעילות לא שואלת מי משלם ובאיזה כאב",
                    "נכון, אבל רק אם הממשלה אישרה את גובה המחיר מראש"
                  ],
                  "optionsEn": [
                    "Correct, a price that organizes the market efficiently is by definition also just",
                    "A price can be efficient and still not be just, because efficiency does not ask who pays and at what pain",
                    "Correct, but only if the government approved the price level in advance"
                  ],
                  "correctIndex": 1,
                  "explanation": "סמית מודד יעילות, אקווינס מודד צדק. מחיר יכול לתאם שוק בצורה מושלמת ובו זמנית למוטט את מי שהכי זקוק לו. אלה שתי שאלות שונות.",
                  "explanationEn": "Smith measures efficiency, Aquinas measures justice. A price can coordinate a market perfectly and at the same time crush the one who needs it most. These are two different questions."
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "חבר טוען: \"אם נהג הסכים מרצונו לשלם את המחיר הגבוה על הדלק, אז המחיר צודק, נקודה.\" מה היה אקווינס עונה?",
                  "questionEn": "A friend argues: \"If a driver agreed of his own free will to pay the high price for fuel, then the price is just, period.\" What would Aquinas answer?",
                  "options": [
                    "נכון, עצם ההסכמה מרצון פותרת את שאלת הצדק",
                    "צדק נקבע רק לפי החוק, לא לפי הסכמת הצדדים",
                    "הסכמה מתוך מצוקה אינה בחירה חופשית, אלא כניעה למצב"
                  ],
                  "optionsEn": [
                    "Correct, the act of agreeing freely settles the question of justice",
                    "Justice is determined only by law, not by the agreement of the parties",
                    "Agreement out of distress is not a free choice, but submission to circumstance"
                  ],
                  "correctIndex": 2,
                  "explanation": "אדם שחייב דלק כדי להגיע לבית חולים לא באמת מתמקח. הסכמה תחת לחץ קיומי אינה הסכמה אמיתית, ולכן התשלום עצמו לא הופך את המחיר להוגן.",
                  "explanationEn": "A person who needs fuel to get to a hospital is not really bargaining. Agreement under existential pressure is not real agreement, so the payment itself does not make the price just."
                },
                {
                  "type": "quiz_summary"
                }
              ]
            },
            {
              "id": 4,
              "title": "מי מתעשר מהמשבר",
              "titleEn": "Who Profits From Crisis",
              "thinker": "דייוויד ריקרדו",
              "thinkerEn": "David Ricardo",
              "thinkerId": "ricardo",
              "xp": 50,
              "sections": [
                {
                  "type": "idea",
                  "title": "הרעיון של היום",
                  "titleEn": "Today's idea",
                  "content": "סמית הסביר למה המחיר קפץ. אקווינס שאל אם הוא צודק. עכשיו דייוויד ריקרדו שואל שאלה אחרת לגמרי: כשמחיר הנפט זינק בעשרות אחוזים, כל הכסף הנוסף הזה הלך לאנשהו. מישהו קיבל אותו. מי?\n\nריקרדו, כלכלן בריטי מתחילת המאה ה-19, לימד שכל כלכלה מחלקת את העוגה שלה בין שלושה: מי שבבעלותו קרקע ומשאבים, מי שבבעלותו הון, ומי שעובד. והתובנה החדה ביותר שלו: בעל משאב נדיר יכול להתעשר בלי להרים אצבע, רק מעצם זה שהוא הבעלים ברגע שהמשאב מתייקר. את הרווח הזה הוא כינה רֵנטה.\n\nקרקע הייתה המשאב הנדיר של ימי ריקרדו. הנפט הוא הקרקע של זמננו. כשהמלחמה דחפה את מחיר החבית מכ-72 דולר אל מעל 100, כל מי שכבר היו בבעלותו בארות נפט פעילות הרוויח הון, לא כי שאב יותר או עבד קשה יותר, אלא פשוט כי המחיר עלה. זו רֵנטה ריקרדיאנית טהורה: רווח שנוצר מבעלות, לא ממאמץ.",
                  "contentEn": "Smith explained why the price jumped. Aquinas asked whether it was just. Now David Ricardo asks an entirely different question: when the price of oil soared by tens of percent, all that extra money went somewhere. Someone received it. Who?\n\nRicardo, a British economist of the early 19th century, taught that every economy divides its pie among three groups: those who own land and resources, those who own capital, and those who work. And his sharpest insight: the owner of a scarce resource can grow rich <strong>without lifting a finger</strong>, simply by being the owner the moment the resource becomes more valuable. This gain he called <strong>rent</strong>.\n\nLand was the scarce resource of Ricardo's day. Oil is the land of our era. When the war pushed the price of a barrel from around 72 dollars to over 100, anyone who already owned producing oil wells made a fortune, not because they pumped more or worked harder, but simply because the price rose. <strong>This is pure Ricardian rent: profit created by ownership, not by effort.</strong>",
                  "image": "images/bonus/economics/dialog4-idea.webp"
                },
                {
                  "type": "source",
                  "title": "קטע מקור",
                  "titleEn": "Source text",
                  "quote": "\"תוצרת האדמה, כל מה שנוצר על ידי שילוב של עבודה, מכונות והון, מתחלקת בין שלוש מעמדות בחברה: בעלי האדמה, בעלי ההון, והעובדים. לקבוע את החוקים השולטים בחלוקה הזו היא המשימה העיקרית של הכלכלה הפוליטית.\"",
                  "quoteEn": "\"The produce of the earth, all that is derived from its surface by the united application of labour, machinery, and capital, is divided among three classes of the community: the proprietors of land, the owners of capital, and the labourers. To determine the laws which regulate this distribution is the principal problem in Political Economy.\"",
                  "attr": "- דייוויד ריקרדו, \"עקרונות הכלכלה הפוליטית והמיסוי\", 1817",
                  "attrEn": "- David Ricardo, \"On the Principles of Political Economy and Taxation,\" 1817"
                },
                {
                  "type": "explanation",
                  "title": "הסבר",
                  "titleEn": "Explanation",
                  "content": "ריקרדו שם לב לדבר מטריד: בעל הקרקע מתעשר בלי לתרום דבר. ככל שהביקוש למשאב נדיר עולה, מחירו עולה, והבעלים גורף את ההפרש, בלי להוסיף עבודה, סיכון או תוצרת.\n\nדוגמה מהחיים: קח שדה נפט שעולה לו כ-30 דולר להפיק חבית. לפני המלחמה הוא מכר אותה ב-72, רווח של 42 דולר לחבית. בזמן המלחמה אותה חבית בדיוק נמכרה ב-110, רווח של 80 דולר. הבעלים לא עשה שום דבר אחרת: אותן בארות, אותם עובדים, אותו נפט. אבל המלחמה כמעט הכפילה את הרווח שלו על כל חבית. אותם 38 דולר נוספים לא נוצרו ממאמץ, הם נוצרו מהפחד בשוק, ונפלו בחיקו של מי שבמקרה החזיק בנפט באותו רגע.\n\nוזה מחדד את מה שאקווינס הרגיש בדיאלוג 3. המחיר הגבוה לא תגמל עבודה קשה יותר או סיכון גדול יותר, הוא תגמל בעלות בתזמון הנכון. לכן \"רווח בלתי צפוי\" מרגיש שונה מרווח רגיל: הוא לא הורווח, הוא נחת.",
                  "contentEn": "Ricardo noticed something troubling: the landowner grows rich without contributing a thing. As demand for a scarce resource rises, its price rises, and the owner pockets the difference, without adding any labor, risk, or output.\n\n<strong>A real-life example:</strong> Take an oil field that costs about 30 dollars to produce a barrel. Before the war it sold that barrel for 72, a profit of 42 dollars per barrel. During the war the very same barrel sold for 110, a profit of 80 dollars. The owner did nothing different: the same wells, the same workers, the same oil. But the war nearly doubled the profit on every barrel. Those extra 38 dollars were not created by effort, they were created by the fear in the market, and they fell to whoever happened to be holding oil at that moment.\n\nAnd this sharpens what Aquinas sensed in Dialogue 3. The high price did not reward harder work or greater risk, it rewarded ownership at the right moment. <strong>That is why a \"windfall\" feels different from ordinary profit: it was not earned through work, it fell into the owner's lap at the right moment.</strong>",
                  "image": "images/bonus/economics/dialog4-explanation.webp"
                },
                {
                  "type": "depth",
                  "title": "העומק שמאחורי הרעיון",
                  "titleEn": "The depth behind the idea",
                  "content": "כאן התובנה המבנית של ריקרדו. ברגע נתון העוגה קבועה. אז כשבעלי המשאב גורפים פרוסה גדולה יותר (רֵנטה), נשאר פחות לכל השאר. משבר נפט הוא בעצם העברה: הכסף עובר מהצרכנים, ששילמו יותר, אל בעלי הנפט, שגרפו את הרֵנטה. לא נוצר ערך חדש בעולם, הוא רק זז ממקום למקום.\n\nונקודה אחרונה חשובה. הרֵנטה הזו הייתה זמנית, כי הנדירות עצמה הייתה מבוססת פחד, בדיוק כפי שראינו בדיאלוג 1. ברגע שהחשש מהורמוז דעך והמחיר ירד, הרֵנטה התאדתה. כלומר הזינוק יצר גל עתק של עושר לא מורווח, שהופיע ונעלם יחד עם הפאניקה.\n\nריקרדו ענה על חצי מהשאלה: מי הרוויח. החצי השני, מי שילם על הרווח הזה, מחכה לנו בדיאלוג של סן.",
                  "contentEn": "Here is Ricardo's structural insight. At any given moment the pie is fixed. So when the resource owners take a larger slice (rent), less remains for everyone else. An oil crisis is essentially a <strong>transfer</strong>: the money moves from consumers, who paid more, to the oil owners, who reaped the rent. No new value was created in the world, it merely moved from one place to another.\n\nAnd one last important point. This rent was temporary, because the scarcity itself was based on fear, exactly as we saw in Dialogue 1. The moment the worry over Hormuz faded and the price fell, the rent evaporated. In other words, the spike created an enormous wave of unearned wealth that appeared and vanished together with the panic.\n\nRicardo answered half the question: who profited. The other half, who paid for that profit, awaits us in the dialogue on Sen.",
                  "image": "images/bonus/economics/dialog4-depth.webp"
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "חבר אומר: \"יצרני הנפט הרוויחו הון במשבר, סימן שהם עבדו קשה והשקיעו יותר מכולם.\" לפי ריקרדו, היכן הוא טועה?",
                  "questionEn": "A friend says: \"The oil producers made a fortune in the crisis, that is a sign they worked hard and invested more than anyone.\" According to Ricardo, where is he wrong?",
                  "options": [
                    "הרווח בא מעצם הבעלות על משאב שהתייקר, לא ממאמץ או השקעה",
                    "הוא צודק, רווחי השיא הם פרי המאמץ וההשקעה שלהם",
                    "הוא טועה, כי בפועל הם דווקא ייצרו פחות נפט מהרגיל"
                  ],
                  "optionsEn": [
                    "The profit came from owning a resource that grew dearer, not from effort or investment",
                    "He is right, the record profits are the fruit of their effort and investment",
                    "He is wrong, because in practice they actually produced less oil than usual"
                  ],
                  "correctIndex": 0,
                  "explanation": "זו הרֵנטה. אותן בארות, אותו נפט, רק מחיר גבוה יותר. הרווח לא בא מעבודה או מסיכון, אלא מעצם ההחזקה במשאב כשהוא התייקר.",
                  "explanationEn": "This is rent. The same wells, the same oil, only a higher price. The profit came not from labor or risk, but from merely holding the resource as it grew more expensive."
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "בעל מאפייה מעלה מחיר כי הקמח והחשמל התייקרו לו. בעל באר נפט מרוויח יותר כי מחיר הנפט קפץ. במה שונה הרווח של השני מהראשון?",
                  "questionEn": "A bakery owner raises prices because his flour and electricity got more expensive. An oil-well owner earns more because the price of oil jumped. How is the second one's profit different from the first?",
                  "options": [
                    "אין הבדל, שניהם פשוט הגיבו לעליית מחירים בשוק",
                    "דווקא הרווח של המאפייה הוא הבעייתי, לא של בעל הבאר",
                    "המאפייה כיסתה עלות שגדלה, ובעל הבאר גרף הפרש בלי שעלותו השתנתה"
                  ],
                  "optionsEn": [
                    "There is no difference, both simply responded to rising market prices",
                    "It is actually the bakery's profit that is the problem, not the well owner's",
                    "The bakery covered a cost that grew, while the well owner reaped a margin without any change in his costs"
                  ],
                  "correctIndex": 2,
                  "explanation": "ההבדל הוא בין כיסוי עלות לבין רֵנטה. אצל המאפייה העלות באמת גדלה. אצל בעל הבאר העלות לא זזה, רק המחיר, וכל ההפרש נפל בחיקו בלי מאמץ.",
                  "explanationEn": "The difference is between covering a cost and rent. For the bakery, the cost truly rose. For the well owner, the cost did not move, only the price, so the entire difference fell into his lap without effort."
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "שנה אחרי המשבר, מחיר הנפט חזר לרמתו, ורווחי העתק של היצרנים נעלמו. מה זה מלמד על הרֵנטה שגרפו?",
                  "questionEn": "A year after the crisis, the price of oil returned to its old level, and the producers' record profits vanished. What does this teach about the rent they reaped?",
                  "options": [
                    "שהיא הייתה קבועה ובטוחה, כי רֵנטה תמיד נשארת",
                    "שהיא נבעה מהפחד הזמני, ולכן דעכה יחד איתו",
                    "שהיא עברה אל העובדים בשדות במקום אל הבעלים"
                  ],
                  "optionsEn": [
                    "That it was stable and secure, since rent always remains",
                    "That it stemmed from the temporary fear, and so faded along with it",
                    "That it passed to the field workers instead of the owners"
                  ],
                  "correctIndex": 1,
                  "explanation": "הרֵנטה כאן נשענה כולה על החשש מהורמוז, לא על מחסור אמיתי. ברגע שהפחד דעך, ההפרש שגרפו הבעלים נעלם איתו. עושר שהופיע ונמוג עם הפאניקה.",
                  "explanationEn": "This rent rested entirely on the worry over Hormuz, not on a real shortage. The moment the fear faded, the margin the owners reaped vanished with it. Wealth that appeared and dissolved with the panic."
                },
                {
                  "type": "quiz_summary"
                }
              ]
            },
            {
              "id": 5,
              "title": "מי באמת שילם",
              "titleEn": "Who Really Paid",
              "thinker": "אמרטיה סן",
              "thinkerEn": "Amartya Sen",
              "thinkerId": "sen",
              "xp": 50,
              "sections": [
                {
                  "type": "idea",
                  "title": "הרעיון של היום",
                  "titleEn": "Today's idea",
                  "content": "ראינו למה המחיר עלה (סמית), למה כל הנפט התייקר (ג'בונס), אם זה צודק (אקווינס), ומי התעשר (ריקרדו). נשארה שאלה אחת, והיא האנושית מכולן: מי באמת שילם?\n\nבנגל, הודו, 1943. ילד בן תשע בשם אמרטיה סן רואה משהו שלא יעזוב אותו לעולם, הרעב הגדול. בין שניים לשלושה מיליון בני אדם מתים מרעב. אבל ההלם של הילד הוא לא רק מהמוות, אלא ממשהו אחר: לא היה מחסור באוכל. הייצור החקלאי באותה שנה היה תקין. היה אוכל, אבל לאנשים לא היה כסף לקנותו. המחירים זינקו, ומיליונים מתו ליד אוכל שעמד באסם.\n\nהילד גדל והפך לכלכלן, וניסח תובנה ששינתה את הכלכלה: רעב אינו תוצאה של חוסר באוכל, אלא של חוסר ביכולת לרכוש אותו.\n\nעכשיו חזור לדיאלוג 1. הנפט מעולם לא נעלם, אף באר לא נסגרה. בדיוק כמו האוכל בבנגל. משבר הנפט של 2026 לא היה מחסור בנפט, הוא היה קריסה ביכולת של חלק מהאנשים להרשות אותו לעצמם. אותו היגיון אכזרי בדיוק.",
                  "contentEn": "We saw why the price rose (Smith), why all the oil grew more expensive (Jevons), whether it was just (Aquinas), and who got rich (Ricardo). One question remains, and it is the most human of all: who actually paid?\n\nBengal, India, 1943. A nine-year-old boy named Amartya Sen sees something that will never leave him, the Great Famine. Between two and three million people die of hunger. But the boy's shock is not only from the death, it is from something else: <strong>there was no food shortage.</strong> Agricultural output that year was normal. There was food, but people had no money to buy it. Prices soared, and millions died beside food that sat in storehouses.\n\nThe boy grew up to become an economist, and formulated an insight that changed economics: famine is not the result of a lack of food, but of a lack of the ability to acquire it.\n\nNow go back to Dialogue 1. The oil never vanished, not a single well shut down. Exactly like the food in Bengal. The 2026 oil crisis was not a shortage of oil, <strong>it was a collapse in some people's ability to afford it.</strong> The very same brutal logic.",
                  "image": "images/bonus/economics/dialog5-idea.webp"
                },
                {
                  "type": "source",
                  "title": "קטע מקור",
                  "titleEn": "Source text",
                  "quote": "\"הפיתוח יכול להיראות כתהליך של הרחבת היכולות של אנשים לחיות חיים שיש להם סיבה לרצות בהם.\"",
                  "quoteEn": "\"Development can be seen as a process of expanding the capabilities of people to live lives they have reason to want.\"",
                  "attr": "- אמרטיה סן, Development as Freedom, 1999",
                  "attrEn": "- Amartya Sen, Development as Freedom, 1999"
                },
                {
                  "type": "explanation",
                  "title": "הסבר",
                  "titleEn": "Explanation",
                  "content": "הרעיון המרכזי של סן הוא גישת היכולות: למדוד הצלחה כלכלית לא לפי מה שיש לאדם, אלא לפי מה שהוא יכול לעשות בפועל. הכותרת \"הנפט התייקר ב-49 אחוז\" היא מספר ממוצע אחד, אבל אותה התייקרות עצמה משפיעה אחרת לגמרי על אנשים שונים, והממוצע מסתיר את ההבדל.\n\nדוגמה מהחיים: שתי משפחות משלמות בדיוק את אותו מחיר חדש על דלק. הראשונה, בעלת הכנסה נוחה, סופגת את העלייה, אולי מוותרת על טיול אחד. השנייה, משפחה שחיה ממילא על הקצה, ותלויה ברכב כדי להגיע לעבודה ולמרפאה. אותה התייקרות בדיוק היא \"מטרד קטן\" עבור האחת, ו\"לא מצליחה לסגור את החודש, לא מגיעה לעבודה, מוותרת על התור לרופא\" עבור השנייה. המחיר זהה לשתיהן, אבל הפגיעה ביכולת לחיות שונה לחלוטין.\n\nזה מה שהמספר הכותרתי מחביא. ולכן סן אומר: אל תמדוד את המשבר לפי המחיר הממוצע או לפי ה-GDP. מדוד אותו לפי מה שקרה ליכולת הממשית של אנשים לחיות: להגיע לעבודה, לחמם את הבית, להגיע לטיפול.",
                  "contentEn": "Sen's central idea is the <strong>capabilities approach</strong>: to measure economic success not by what a person has, but by what they can actually do. The headline \"oil rose 49 percent\" is a single average number, but that very same increase affects different people completely differently, and the average hides the difference.\n\n<strong>A real-life example:</strong> Two families pay exactly the same new price for fuel. The first, with a comfortable income, absorbs the rise, perhaps gives up one trip. The second, a family already living on the edge, depends on its car to get to work and to the clinic. The same increase is a \"minor annoyance\" for one, and \"can't make the month, can't get to work, gives up the doctor's appointment\" for the other. The price is identical for both, but the harm to their ability to live is completely different.\n\nThis is what the headline number hides. And so Sen says: do not measure the crisis by the average price or by GDP. <strong>Measure it by what happened to people's real ability to live:</strong> to get to work, to heat the home, to reach care.",
                  "image": "images/bonus/economics/dialog5-explanation.webp"
                },
                {
                  "type": "depth",
                  "title": "העומק שמאחורי הרעיון",
                  "titleEn": "The depth behind the idea",
                  "content": "כאן סן סוגר את כל הפרק. כל ההוגים לפניו הסתכלו על המחיר: סמית למה זז, ג'בונס למה כל כך הרבה, אקווינס אם הוא צודק, ריקרדו מי הרוויח ממנו. סן מסיט את המבט לגמרי: הפסיקו לבהות במחיר, הביטו באנשים. המדד האמיתי של משבר אינו המספר על המסך, אלא האם אנשים עדיין יכולים לחיות חיים שיש להם סיבה לרצות בהם.\n\nויש כאן גם תקווה. סן בדק את מקרי הרעב ההמוני במאה ה-20, וגילה שאף אחד מהם לא קרה במדינה דמוקרטית מתפקדת. במקום שבו אנשים יכולים להשמיע קול ולדרוש מענה, החברה רואה את הנפגעים ופועלת לפני האסון. ההגנה העמוקה ביותר על החלש בזמן משבר אינה מנגנון המחיר, אלא חברה שמסתכלת עליו.\n\nהנפט חזר, המחיר ירד, הרֵנטה התאדתה. אבל עבור המשפחה שבקושי עברה את אותם חודשים, המשבר מעולם לא היה על חבית נפט. הוא היה על השאלה אם היא יכולה להמשיך לחיות את חייה. וזה, אומר סן, המספר היחיד שאי פעם באמת נספר.",
                  "contentEn": "Here Sen closes the entire chapter. Every thinker before him looked at the price: Smith at why it moved, Jevons at why so much, Aquinas at whether it was just, Ricardo at who profited from it. Sen shifts the gaze entirely: stop staring at the price, look at the people. <strong>The true measure of a crisis is not the number on the screen, but whether people can still live lives they have reason to want.</strong>\n\nAnd there is hope here too. Sen examined the cases of mass famine in the 20th century, and found that none of them happened in a functioning democracy. Where people can raise their voice and demand a response, society sees those who are harmed and acts before catastrophe. The deepest protection for the vulnerable in a crisis is not the price mechanism, but a society that looks at them.\n\nThe oil returned, the price fell, the rent evaporated. But for the family that barely made it through those months, the crisis was never about a barrel of oil. It was about whether it could go on living its life. And that, Sen says, is the only number that ever truly counted.",
                  "image": "images/bonus/economics/dialog5-depth.webp"
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "חבר אומר: \"בעצם לא היה משבר נפט אמיתי, כי הנפט המשיך לזרום ואף באר לא נסגרה.\" כיצד היה סן מגיב, על סמך מה שראה בבנגל?",
                  "questionEn": "A friend says: \"There was no real oil crisis, because the oil kept flowing and not a single well shut down.\" How would Sen respond, based on what he saw in Bengal?",
                  "options": [
                    "משבר אינו רק היעדר המשאב, אלא קריסה ביכולת של אנשים להרשות אותו",
                    "הוא צודק, אם הנפט לא נעלם אז לא היה משבר אמיתי",
                    "הוא צודק, כי משבר נמדד רק לפי כמות המשאב שאבדה"
                  ],
                  "optionsEn": [
                    "A crisis is not only the absence of the resource, but a collapse in people's ability to afford it",
                    "He is right, if the oil did not vanish then there was no real crisis",
                    "He is right, because a crisis is measured only by how much of the resource was lost"
                  ],
                  "correctIndex": 0,
                  "explanation": "זו תובנת בנגל. שם היה אוכל, ובכל זאת מיליונים מתו כי לא יכלו לקנותו. הנפט ב-2026 לא נעלם, אבל היכולת של חלק מהאנשים להרשות אותו כן קרסה. זה המשבר.",
                  "explanationEn": "This is the Bengal insight. There, food existed, yet millions died because they could not buy it. The oil in 2026 did not vanish, but some people's ability to afford it did collapse. That is the crisis."
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "שתי משפחות ספגו בדיוק את אותה התייקרות בדלק. אחת בקושי הרגישה, השנייה לא הצליחה לסגור את החודש. מה, לפי סן, צריך למדוד כדי להבין את המשבר?",
                  "questionEn": "Two families absorbed exactly the same rise in fuel prices. One barely felt it, the other could not make the month. What, according to Sen, should be measured to understand the crisis?",
                  "options": [
                    "את המחיר הממוצע, שהיה זהה לשתיהן",
                    "את היכולת הממשית של כל משפחה לחיות, שנפגעה בצורה שונה",
                    "את ה-GDP, שמסכם את כל הכלכלה במספר אחד"
                  ],
                  "optionsEn": [
                    "The average price, which was identical for both",
                    "Each family's real ability to live, which was harmed differently",
                    "The GDP, which sums up the whole economy in a single number"
                  ],
                  "correctIndex": 1,
                  "explanation": "זו גישת היכולות. אותו מחיר עצמו משפיע אחרת על אנשים שונים. המספר הממוצע מחביא את הפער, ורק מבט על מה שאנשים יכולים לעשות בפועל חושף מי באמת נפגע.",
                  "explanationEn": "This is the capabilities approach. The same price itself affects different people differently. The average number hides the gap, and only looking at what people can actually do reveals who was truly harmed."
                },
                {
                  "type": "quiz",
                  "intro": "",
                  "introEn": "",
                  "question": "חבר אומר: \"המחיר ירד בחזרה, אז המשבר נגמר וזהו.\" כיצד היה סן מערער על כך?",
                  "questionEn": "A friend says: \"The price came back down, so the crisis is over, end of story.\" How would Sen challenge this?",
                  "options": [
                    "הוא צודק, ברגע שהמחיר חוזר לקדמותו המשבר נגמר לגמרי",
                    "הוא צודק, כי כלכלה נמדדת רק לפי מחירים בשוק",
                    "מי שנדחף לחוב או ויתר על צרכים בזמן המשבר נשא נזק שלא נמחק כשהמחיר ירד"
                  ],
                  "optionsEn": [
                    "He is right, the moment the price returns to normal the crisis is completely over",
                    "He is right, because an economy is measured only by market prices",
                    "Whoever was pushed into debt or gave up necessities during the crisis bore a harm that was not erased when the price fell"
                  ],
                  "correctIndex": 2,
                  "explanation": "בשביל סן המחיר אינו התכלית. משפחה שנכנסה לחוב או ויתרה על טיפול כדי לעבור את החודשים האלה ספגה פגיעה ביכולת לחיות, ופגיעה כזו אינה מתאדה ברגע שהמחיר יורד. המדד האמיתי הוא האנשים, לא המספר.",
                  "explanationEn": "For Sen, the price is not the goal. A family that went into debt or gave up care to get through those months suffered harm to its ability to live, and such harm does not evaporate the moment the price drops. The real measure is the people, not the number."
                },
                {
                  "type": "quiz_summary"
                }
              ]
            }
          ]
        },
    {
        id: 'bonusEcon2',
        title: 'האם הבינה המלאכותית תיקח את העבודה שלך?',
        titleEn: 'Will AI Take Your Job?',
        subtitle: 'מה חמישה כלכלנים יכולים ללמד אותנו על AI ועבודה',
        subtitleEn: 'What five economists can teach us about AI and work',
        isBonus: true,
        isLibraryOnly: true,
        subject: "economics",
        xp: 100,
        days: [
          {
            id: 0,
            title: 'פתיחה: האם מכונות באמת לוקחות עבודות?',
            titleEn: 'Opening: Are Machines Really Taking Jobs?',
            thinker: '',
            thinkerEn: '',
            thinkerId: null,
            xp: 0,
            sections: [
              {
                type: 'idea',
                title: 'על מה הפרק הזה?',
                titleEn: 'What is this chapter about?',
                content: 'בכל מקום שואלים אם הבינה המלאכותית תיקח את העבודה שלנו. לפי מחקר של גולדמן זקס מספטמבר 2026, <strong>ההשפעה על התעסוקה במשק כולו מוגבלת עד כה, אבל בענפים מסוימים, כמו מוקדי שירות, התעסוקה נמוכה בהרבה מהמגמה הצפויה</strong>. בקנדה, מחקר של הלשכה הסטטיסטית מסוף אוקטובר 2026 לא מצא עדות רחבה לכך שהבינה המלאכותית צמצמה את הגיוס, אך <strong>החשש מפני עבודות בתחילת הדרך נשאר</strong>.\n\nהחשש עצמו אינו חדש. <strong>הוא ישן מבינה מלאכותית, ומהמחשב עצמו</strong>.\n\nבפרק הזה נפגוש חמישה כלכלנים שניסו לענות על השאלה במשך יותר ממאתיים שנה, ונראה מה הם עדיין יכולים ללמד אותנו על הרגע הנוכחי.',
                contentEn: 'Everywhere you look, people are asking whether AI will take our jobs. According to a Goldman Sachs study from September 2026, <strong>the effect on employment across the economy has been limited so far, but in certain sectors, such as call centers, employment is well below the expected trend</strong>. In Canada, a Statistics Canada study from late October 2026 found no broad evidence that AI has reduced hiring, though <strong>the worry about entry-level jobs remains</strong>.\n\nThe fear itself is not new. <strong>It is older than AI, and older than the computer</strong>.\n\nIn this chapter we meet five economists who have tried to answer the question for more than two hundred years, and see what they can still teach us about the present moment.'
              },
              {
                type: 'idea',
                title: 'מה נחקור?',
                titleEn: 'What will we explore?',
                content: '<strong>דייוויד ריקרדו:</strong> האם מכונות יכולות לפגוע בעובדים, גם כשהן משפרות את הרווחים של בעליהן?\n\n<strong>קרל מרקס:</strong> של מי המכונה, ולכן מי מרוויח ממנה?\n\n<strong>ג\'ון מיינרד קיינס:</strong> ומה אם המכונות דווקא ישחררו אותנו מהצורך לעבוד כל כך הרבה?\n\n<strong>הרברט סיימון:</strong> למה כל כך קשה לחזות מה מכונות יעשו?\n\n<strong>דארון אסמוגלו:</strong> האם הכיוון שבו הטכנולוגיה מתפתחת הוא בחירה?\n\nבסוף הפרק נחזור לשאלה שבה פתחנו: <strong>האם הבינה המלאכותית תיקח את העבודה שלך, ואיזה חלק מהתשובה תלוי בנו?</strong>',
                contentEn: '<strong>David Ricardo:</strong> Can machines hurt workers, even when they improve their owners\' profits?\n\n<strong>Karl Marx:</strong> Whose machine is it, and therefore who profits from it?\n\n<strong>John Maynard Keynes:</strong> What if machines actually free us from having to work so much?\n\n<strong>Herbert Simon:</strong> Why is it so hard to predict what machines will do?\n\n<strong>Daron Acemoglu:</strong> Is the direction technology takes a choice?\n\nAt the end of the chapter we return to the question we started with: <strong>will AI take your job, and how much of the answer depends on us?</strong>'
              }
            ]
          },
          {
            id: 1,
            title: 'ריקרדו: האם מכונות יכולות לפגוע בעובדים?',
            titleEn: 'Ricardo: Can Machines Hurt Workers?',
            thinker: 'דייוויד ריקרדו',
            thinkerEn: 'David Ricardo',
            thinkerId: 'ricardo',
            xp: 50,
            sections: [
              {
                type: 'idea',
                title: 'הרעיון של היום',
                titleEn: 'Today\'s Idea',
                content: 'בשנה האחרונה בכל מקום נשאלת השאלה: האם בינה מלאכותית תיקח את העבודה שלנו? לפי מחקר של גולדמן זקס מספטמבר 2026, ההשפעה על התעסוקה במשק כולו מוגבלת עד כה, אבל בענפים מסוימים, כמו מוקדי שירות, התעסוקה נמוכה בהרבה מהמגמה הצפויה.\n\nהחשש הזה אינו חדש. לפני יותר ממאתיים שנה שאל את אותה שאלה דייוויד ריקרדו, <strong>כלכלן בריטי ומי שנחשב לאחד הגדולים בין תומכי השוק החופשי</strong>.\n\nוהתשובה שלו הפתיעה: <strong>הוא שינה את דעתו</strong>.',
                contentEn: 'Over the past year the question has come up everywhere: will AI take our jobs? According to a Goldman Sachs study from September 2026, the effect on employment across the economy has been limited so far, but in certain sectors, such as call centers, employment is well below the expected trend.\n\nThis fear is not new. More than two hundred years ago, David Ricardo, <strong>a British economist regarded as one of the greatest defenders of the free market</strong>, asked the very same question.\n\nAnd his answer was surprising: <strong>he changed his mind</strong>.'
              },
              {
                type: 'source',
                title: 'קטע מקור',
                titleEn: 'Source Text',
                quote: '"הדעה שמחזיקים בה הפועלים, שהשימוש במכונות מזיק לעיתים קרובות לאינטרסים שלהם, אינה מבוססת על דעה קדומה וטעות, אלא תואמת את העקרונות הנכונים של הכלכלה המדינית."',
                quoteEn: '"That the opinion entertained by the labouring class, that the employment of machinery is frequently detrimental to their interests, is not founded on prejudice and error, but is conformable to the correct principles of political economy."',
                attr: 'דייוויד ריקרדו, "עקרונות הכלכלה המדינית והמיסוי", פרק 31, 1821',
                attrEn: 'David Ricardo, On the Principles of Political Economy and Taxation, Chapter 31, 1821'
              },
              {
                type: 'explanation',
                title: 'הסבר',
                titleEn: 'Explanation',
                content: 'בתחילת דרכו האמין ריקרדו שמכונות שחוסכות עבודה הן תועלת לכולם. ב-1821, במהדורה השלישית של ספרו, הוסיף פרק חדש וכתב שהוא טעה.\n\nהנה ההיגיון שלו, בצורה פשוטה. דמיינו מאפייה: במקום לשכור עוד שלושה אופים, בעליה קונה תנור אוטומטי. הכסף שהלך על התנור לא הלך לשכר.\n\nאם בעל מפעל משקיע חלק מהכסף בבניית מכונה, <strong>נשאר פחות כסף לשכר. בטווח הקצר, פחות עובדים יקבלו עבודה</strong>.\n\nהרווח של בעל המפעל יכול להישאר כפי שהיה, או לעלות. אבל הביקוש לעובדים יורד, ואיתו גם התוצר הכולל, לפחות בטווח הקצר.\n\nריקרדו כתב את הפרק כמה שנים אחרי שפועלים בצפון אנגליה ניפצו מכונות אריגה, בתנועה שנודעה כלודיטים. הוא התייחס לחששם ברצינות.\n\nריקרדו הסיק ש<strong>העובדים אינם טועים כשהם חוששים ממכונות</strong>. החשש שלהם מבוסס. הוא לא אמר שזה כך תמיד, אלא שזה כך "לעיתים קרובות".\n\nוהחשיבות של הרעיון: <strong>כלכלן שתמך בשוק חופשי הודה שהשוק לא מבטיח שכולם ירוויחו מההתקדמות</strong>.',
                contentEn: 'Early in his career, Ricardo believed that labor-saving machines benefit everyone. In 1821, in the third edition of his book, he added a new chapter and wrote that he had been wrong.\n\nHere is his logic, in simple form. Imagine a bakery: instead of hiring three more bakers, its owner buys an automatic oven. The money that went into the oven did not go into wages.\n\nIf a factory owner invests part of his money in building a machine, <strong>there is less money left for wages. In the short run, fewer workers get jobs</strong>.\n\nThe factory owner\'s profit can stay the same, or even rise. But demand for workers falls, and with it total output, at least in the short run.\n\nRicardo wrote the chapter a few years after workers in northern England smashed weaving machines, in a movement known as the Luddites. He took their fear seriously.\n\nRicardo concluded that <strong>workers are not wrong to fear machines</strong>. Their fear is well founded. He did not say it is always so, but that it is so "frequently."\n\nAnd here is why the idea matters: <strong>an economist who supported the free market admitted that the market does not guarantee that everyone will gain from progress</strong>.'
              },
              {
                type: 'depth',
                title: 'העומק שמאחורי הרעיון',
                titleEn: 'The Depth Behind the Idea',
                content: 'אבל האם ריקרדו צדק בטווח הארוך? ההיסטוריה מראה תמונה מורכבת.\n\nמכונות הוזילו מוצרים, מה שהגדיל את הביקוש להם ויצר ענפים חדשים, ובסופו של דבר התעסוקה גדלה. אלא ש<strong>היסטוריונים מצביעים על עשורים בתקופת המהפכה התעשייתית שבהם התפוקה לעובד עלתה והשכר כמעט לא</strong>.\n\nכלומר, "בטווח הארוך" עשוי להיות ארוך מאוד, ובינתיים אנשים אמיתיים משלמים את המחיר. גם ריקרדו הבין שבהמשך, כשהרווחים מושקעים מחדש, התוצר יכול לגדול. השאלה שלו הייתה מה קורה למי שנפל בדרך. <strong>פועל אריגה בן חמישים אינו הופך בקלות למתכנת</strong>.\n\nובעידן ה-AI, כשהמכונה חושבת ולא רק מזיזה דברים, השאלה חריפה אף יותר.\n\nואולי הלקח הגדול הוא ש<strong>השאלה אינה "האם טכנולוגיה טובה או רעה", אלא "מי מרוויח ומי משלם, ומתי"</strong>.\n\nבדיאלוג הבא קרל מרקס יוסיף שאלה: למי שייכת המכונה, ולכן למי שייכים הרווחים?',
                contentEn: 'But was Ricardo right in the long run? History shows a mixed picture.\n\nMachines made goods cheaper, which increased demand for them and created new industries, and in the end employment grew. But <strong>historians point to decades during the Industrial Revolution in which output per worker rose and wages barely did</strong>.\n\nIn other words, "the long run" can be very long, and in the meantime real people pay the price. Even Ricardo understood that later on, when profits are reinvested, output can grow. His question was what happens to those who fall along the way. <strong>A fifty-year-old weaver does not easily become a programmer</strong>.\n\nAnd in the age of AI, when the machine thinks and does not only move things, the question is even sharper.\n\nPerhaps the great lesson is that <strong>the question is not "is technology good or bad," but "who gains and who pays, and when"</strong>.\n\nIn the next dialogue, Karl Marx adds a question: who owns the machine, and therefore who owns the profits?'
              },
              {
                type: 'quiz',
                question: 'מה שינה ריקרדו בדעתו ב-1821?',
                questionEn: 'What did Ricardo change his mind about in 1821?',
                options: ['הוא הפסיק לתמוך בשוק חופשי', 'הוא הודה שמכונות עלולות לפגוע בעובדים, ושהחשש שלהם מבוסס', 'הוא טען שמכונות אינן משפיעות על התעסוקה'],
                optionsEn: ['He stopped supporting the free market', 'He admitted that machines can hurt workers, and that their fear is well founded', 'He argued that machines do not affect employment'],
                correctIndex: 1,
                explanation: 'ריקרדו האמין בתחילה שמכונות הן תועלת לכולם. ב-1821 כתב שהחשש של הפועלים אינו דעה קדומה אלא תואם את העקרונות הכלכליים הנכונים.',
                explanationEn: 'Ricardo originally believed machines benefit everyone. In 1821 he wrote that the workers\' fear is not prejudice but conforms to the correct principles of economics.'
              },
              {
                type: 'quiz',
                question: 'מדוע לפי ריקרדו מכונה יכולה להפחית את הביקוש לעובדים?',
                questionEn: 'According to Ricardo, why can a machine reduce demand for workers?',
                options: ['משום שהכסף שמושקע בבניית המכונה אינו משמש לתשלום שכר', 'משום שמכונות אינן מייצרות כלום', 'משום שהעובדים מסרבים לעבוד לצד מכונות'],
                optionsEn: ['Because the money invested in building the machine is not used to pay wages', 'Because machines produce nothing', 'Because workers refuse to work alongside machines'],
                correctIndex: 0,
                explanation: 'אם בעל המפעל מקצה כסף למכונה, נשאר פחות לשכר, ולכן בטווח הקצר פחות עובדים מועסקים, גם אם הרווח של בעל המפעל נשמר.',
                explanationEn: 'If the factory owner allocates money to a machine, less is left for wages, so in the short run fewer workers are employed, even if the owner\'s profit is maintained.'
              },
              {
                type: 'quiz',
                question: 'מהי ההסתייגות המרכזית לטענה של ריקרדו?',
                questionEn: 'What is the main reservation about Ricardo\'s claim?',
                options: ['שמכונות לא הועילו לאף אחד', 'שבטווח הארוך מכונות מוזילות מוצרים ויוצרות ענפים חדשים, אך "הטווח הארוך" עשוי להיות ארוך, ואנשים משלמים את המחיר בינתיים', 'שריקרדו התנגד לכל טכנולוגיה'],
                optionsEn: ['That machines did not help anyone', 'That in the long run machines make goods cheaper and create new industries, but "the long run" can be long, and people pay the price in the meantime', 'That Ricardo opposed all technology'],
                correctIndex: 1,
                explanation: 'ההיסטוריה מראה שהתעסוקה גדלה בסופו של דבר, אבל גם תקופות ארוכות שבהן העובדים לא נהנו מההתקדמות.',
                explanationEn: 'History shows that employment did eventually grow, but also long periods in which workers did not share in the progress.'
              },
              { type: 'quiz_summary' }
            ]
          },
          {
            id: 2,
            title: 'מרקס: של מי המכונה?',
            titleEn: 'Marx: Whose Machine Is It?',
            thinker: 'קרל מרקס',
            thinkerEn: 'Karl Marx',
            thinkerId: 'marx',
            xp: 50,
            sections: [
              {
                type: 'idea',
                title: 'הרעיון של היום',
                titleEn: 'Today\'s Idea',
                content: 'ריקרדו הודה שמכונות עלולות לפגוע בעובדים, לפחות בטווח הקצר. אבל קרל מרקס, פילוסוף וכלכלן גרמני מהמאה ה-19, שאל שאלה אחרת: <strong>לא "האם המכונה טובה או רעה", אלא "של מי היא"</strong>.\n\nכשחברה מכניסה בינה מלאכותית ומצמצמת עלויות, <strong>מי מקבל את החיסכון? העובדים, הלקוחות או הבעלים?</strong>\n\nעל כך עסק מרקס בספרו הגדול, "הקפיטל".',
                contentEn: 'Ricardo admitted that machines can hurt workers, at least in the short run. But Karl Marx, a 19th-century German philosopher and economist, asked a different question: <strong>not "is the machine good or bad," but "whose is it"</strong>.\n\nWhen a company brings in AI and cuts costs, <strong>who gets the savings? The workers, the customers, or the owners?</strong>\n\nMarx addressed this in his great work, Capital.'
              },
              {
                type: 'source',
                title: 'קטע מקור',
                titleEn: 'Source Text',
                quote: '"אפשר היה לכתוב היסטוריה שלמה של ההמצאות שנעשו מאז 1830, למטרה היחידה לספק להון נשק נגד מרידות מעמד הפועלים."',
                quoteEn: '"It would be possible to write quite a history of the inventions, made since 1830, for the sole purpose of supplying capital with weapons against the revolts of the working-class."',
                attr: 'קרל מרקס, "הקפיטל", כרך א\', פרק 15, 1867',
                attrEn: 'Karl Marx, Capital, Volume 1, Chapter 15, 1867'
              },
              {
                type: 'explanation',
                title: 'הסבר',
                titleEn: 'Explanation',
                content: 'מרקס לא טען שמכונות הן רעות. להפך, הוא ראה בהן כוח אדיר שיכול לחסוך עבודה.\n\nאבל לטענתו, <strong>כשהמכונה שייכת לבעל ההון, הוא הוא שמחליט איך להשתמש בה</strong>.\n\nחזרו למאפייה: בעליה קונה תנור אוטומטי. הוא יכול לקצר לכולם את יום העבודה ולהשאיר את השכר. אבל הוא יכול גם לפטר שניים ולהשאיר לעצמו את הרווח.\n\nמרקס טען ש<strong>בכלכלה שבה הרווח הוא המניע, הבחירה השנייה היא הסבירה יותר</strong>.\n\nבימיו של מרקס, מכונות אפשרו להחליף בעלי מקצוע מיומנים בפועלים לא מיומנים, ואפילו בילדים, בשכר נמוך בהרבה.\n\nהוא הוסיף עוד תובנה: אנשים שנפלטו מהעבודה יוצרים "צבא עתודה" של מובטלים. הנוכחות שלהם מקשה על העובדים שנשארו לדרוש שכר גבוה, כי תמיד יש מי שמוכן לעבוד תמורת פחות.\n\nוכך, לפי מרקס, המכונה אינה רק כלי ייצור. <strong>היא גם כלי כוח: היא משנה את מאזן הכוחות בין מי שמעסיק למי שמועסק</strong>.',
                contentEn: 'Marx did not claim that machines are bad. On the contrary, he saw in them an enormous power that can save labor.\n\nBut, he argued, <strong>when the machine belongs to the owner of capital, it is the owner who decides how to use it</strong>.\n\nBack to the bakery: its owner buys an automatic oven. He can shorten everyone\'s workday and keep the wages. But he can also fire two people and keep the profit for himself.\n\nMarx argued that <strong>in an economy where profit is the driving motive, the second choice is the more likely one</strong>.\n\nIn Marx\'s day, machines made it possible to replace skilled tradesmen with unskilled workers, and even with children, at far lower wages.\n\nHe added another insight: people pushed out of work form a "reserve army" of the unemployed. Their presence makes it harder for the remaining workers to demand higher wages, because there is always someone willing to work for less.\n\nAnd so, according to Marx, the machine is not only a tool of production. <strong>It is also a tool of power: it shifts the balance of power between employer and employee</strong>.'
              },
              {
                type: 'depth',
                title: 'העומק שמאחורי הרעיון',
                titleEn: 'The Depth Behind the Idea',
                content: 'לפי פרשנות נפוצה, מרקס חזה שמצבם של העובדים יידרדר, ושהמערכת תקרוס. זה לא קרה. בהמשך המאה ה-19 והמאה ה-20 השכר הריאלי במדינות עשירות עלה בהרבה, בין השאר בזכות איגודי עובדים וחקיקה.\n\nוגם הקביעה שהמצאות נעשות רק כדי להכניע עובדים היא מוגזמת: מכונות נוצרות ממניעים רבים, ובהם סקרנות וצורך אמיתי.\n\nועם זאת, <strong>השאלה של מרקס נשארת חיה: מי מקבל את הרווחים של טכנולוגיה חדשה?</strong> כמה חברות מחזיקות היום את מערכות הבינה המלאכותית החזקות ביותר, וזה מחזיר את השאלה הישנה על בעלות.\n\nואולי <strong>הוויכוח האמיתי אינו על המכונה אלא על הכללים: מי קובע איך מתחלקים הרווחים, ובאיזה מנגנון</strong>.\n\nמרקס סבר שרק שינוי בבעלות על אמצעי הייצור יפתור זאת. רבים חולקים: <strong>אפשר לחלק רווחים גם בלי לבטל את הקניין הפרטי, למשל באמצעות מסים, איגודי עובדים ומניות לעובדים</strong>.\n\nלכן כדאי לשאול לא רק מה המכונה יכולה לעשות, אלא גם מי יושב מאחוריה.\n\nבדיאלוג הבא קיינס יציע תשובה אופטימית יותר: אולי המכונות ישחררו אותנו מהצורך לעבוד כל כך הרבה.',
                contentEn: 'According to a common interpretation, Marx predicted that workers\' conditions would deteriorate and that the system would collapse. That did not happen. Over the rest of the 19th century and the 20th, real wages in wealthy countries rose substantially, partly thanks to labor unions and legislation.\n\nAnd the claim that inventions are made only to subdue workers is an exaggeration: machines are created from many motives, including curiosity and genuine need.\n\nStill, <strong>Marx\'s question remains alive: who receives the gains of a new technology?</strong> A handful of companies today hold the most powerful AI systems, which brings the old question of ownership back.\n\nPerhaps <strong>the real debate is not about the machine but about the rules: who decides how the gains are shared, and through what mechanism</strong>.\n\nMarx believed that only a change in the ownership of the means of production would solve this. Many disagree: <strong>gains can be shared without abolishing private property, for example through taxes, labor unions, and employee ownership</strong>.\n\nSo it is worth asking not only what the machine can do, but also who is sitting behind it.\n\nIn the next dialogue, Keynes offers a more optimistic answer: perhaps machines will free us from having to work so much.'
              },
              {
                type: 'quiz',
                question: 'מהי השאלה המרכזית של מרקס לגבי מכונות?',
                questionEn: 'What is Marx\'s central question about machines?',
                options: ['האם מכונות מהירות יותר מבני אדם', 'האם צריך לאסור מכונות', 'של מי המכונה, ולכן מי מחליט איך להשתמש בה ומי מקבל את הרווחים'],
                optionsEn: ['Whether machines are faster than humans', 'Whether machines should be banned', 'Whose machine it is, and therefore who decides how to use it and who receives the gains'],
                correctIndex: 2,
                explanation: 'מרקס לא התנגד למכונות. הוא טען שכאשר הן שייכות לבעל ההון, הוא מחליט איך להשתמש בהן, ולכן הן משנות גם את יחסי הכוחות.',
                explanationEn: 'Marx did not oppose machines. He argued that when they belong to the owner of capital, the owner decides how to use them, and so they also change the balance of power.'
              },
              {
                type: 'quiz',
                question: 'מהו "צבא העתודה" של מרקס?',
                questionEn: 'What is Marx\'s "reserve army"?',
                options: ['קבוצת עובדים בלתי מיומנים שמרקס הצדיק', 'אנשים שנפלטו מהעבודה, ושהימצאותם מקשה על העובדים שנשארו לדרוש שכר גבוה', 'יחידה צבאית שמגנה על מפעלים'],
                optionsEn: ['A group of unskilled workers whom Marx defended', 'People pushed out of work, whose presence makes it harder for the remaining workers to demand higher wages', 'A military unit that protects factories'],
                correctIndex: 1,
                explanation: 'כשיש הרבה מובטלים, העובדים המועסקים מתקשים לדרוש שכר גבוה, כי יש מי שמוכן לעבוד תמורת פחות.',
                explanationEn: 'When there are many unemployed people, employed workers find it hard to demand higher wages, because someone is willing to work for less.'
              },
              {
                type: 'quiz',
                question: 'איזו ביקורת על מרקס נכונה?',
                questionEn: 'Which criticism of Marx is correct?',
                options: ['שהוא חזה שמצב העובדים יידרדר והמערכת תקרוס, אך השכר הריאלי עלה ברוב המדינות העשירות', 'שהשכר הריאלי במדינות עשירות לא עלה אחרי תקופתו, בניגוד לצפי שלו', 'שהוא התעלם לחלוטין מהשפעת מכונות'],
                optionsEn: ['That he predicted workers\' conditions would deteriorate and the system would collapse, yet real wages rose in most wealthy countries', 'That real wages in wealthy countries did not rise after his time, contrary to his expectation', 'That he completely ignored the effect of machines'],
                correctIndex: 0,
                explanation: 'בהמשך המאה ה-19 והמאה ה-20 השכר הריאלי במדינות עשירות עלה בהרבה, בין השאר בזכות איגודי עובדים וחקיקה.',
                explanationEn: 'Over the rest of the 19th century and the 20th, real wages in wealthy countries rose substantially, partly thanks to labor unions and legislation.'
              },
              { type: 'quiz_summary' }
            ]
          },
          {
            id: 3,
            title: 'קיינס: ומה אם המכונות ישחררו אותנו?',
            titleEn: 'Keynes: What If Machines Free Us?',
            thinker: 'ג\'ון מיינרד קיינס',
            thinkerEn: 'John Maynard Keynes',
            thinkerId: 'keynes',
            xp: 50,
            sections: [
              {
                type: 'idea',
                title: 'הרעיון של היום',
                titleEn: 'Today\'s Idea',
                content: 'ריקרדו חשש שמכונות יפגעו בעובדים, ומרקס שאל מי הבעלים שלהן. ג\'ון מיינרד קיינס, כלכלן בריטי, שאל שאלה שלישית: <strong>ומה אם בסוף המכונות דווקא ישחררו אותנו?</strong>\n\nב-1930, בעיצומו של השפל הגדול, כתב קיינס מאמר שנקרא "האפשרויות הכלכליות של נכדינו". הוא ניסה לדמיין איך ייראה העולם בעוד מאה שנה.\n\n<strong>המאה הזאת מסתיימת ב-2030</strong>.',
                contentEn: 'Ricardo feared that machines would hurt workers, and Marx asked who owns them. John Maynard Keynes, a British economist, asked a third question: <strong>what if, in the end, machines actually free us?</strong>\n\nIn 1930, in the depths of the Great Depression, Keynes wrote an essay called "Economic Possibilities for our Grandchildren." He tried to imagine what the world would look like a hundred years later.\n\n<strong>That century ends in 2030</strong>.'
              },
              {
                type: 'source',
                title: 'קטע מקור',
                titleEn: 'Source Text',
                quote: '"אנחנו לוקים במחלה חדשה, ששמה אולי טרם נשמע בפני חלק מהקוראים, אך עוד נשמע עליה רבות בשנים הבאות: אבטלה טכנולוגית. הכוונה לאבטלה שנוצרת כשהגילוי של דרכים לחסוך בעבודה מקדים את הקצב שבו אנחנו מוצאים שימושים חדשים לעבודה."',
                quoteEn: '"We are being afflicted with a new disease of which some readers may not yet have heard the name, but of which they will hear a great deal in the years to come: namely, technological unemployment. This means unemployment due to our discovery of means of economising the use of labour outrunning the pace at which we can find new uses for labour."',
                attr: 'ג\'ון מיינרד קיינס, "האפשרויות הכלכליות של נכדינו", 1930',
                attrEn: 'John Maynard Keynes, Economic Possibilities for our Grandchildren, 1930'
              },
              {
                type: 'explanation',
                title: 'הסבר',
                titleEn: 'Explanation',
                content: 'קיינס הכיר את הפחד מאבטלה טכנולוגית, והוא אף נתן לו שם. אבל הוא סבר שמדובר ב<strong>"שלב זמני של חוסר התאמה"</strong>. הוא כתב זאת כשהאבטלה הייתה גבוהה מאוד, ובכל זאת היה אופטימי.\n\nלדעתו, בעתיד הרחוק התועלת של המכונות תהיה גדולה בהרבה מהנזק. הוא צפה ש<strong>בתוך מאה שנה רמת החיים במדינות המתקדמות תהיה גבוהה פי ארבעה עד פי שמונה</strong>.\n\nואם הכול כל כך גבוה, כמה נצטרך לעבוד? קיינס חשב ש<strong>"משמרות של שלוש שעות או שבוע עבודה של חמש עשרה שעות" יספיקו כדי לספק את רוב האנשים</strong>.\n\nהוא הבחין בין שני סוגי צרכים. צרכים מוחלטים הם דברים שאנחנו זקוקים להם, כמו אוכל ורהיטים. צרכים יחסיים הם דברים שאנחנו רוצים כדי להרגיש טובים יותר מאחרים. את הראשונים אפשר לסיים, חשב קיינס, ובעקבות זאת נוכל לעבוד פחות.',
                contentEn: 'Keynes knew the fear of technological unemployment, and he even gave it a name. But he believed it was only a <strong>"temporary phase of maladjustment"</strong>. He wrote this when unemployment was very high, and was optimistic all the same.\n\nIn his view, in the distant future the benefit of machines would be far greater than the harm. He predicted that <strong>within a hundred years the standard of living in the advanced countries would be four to eight times higher</strong>.\n\nAnd if everything is that much higher, how much will we need to work? Keynes thought that <strong>"three-hour shifts or a fifteen-hour week" would be enough to satisfy most people</strong>.\n\nHe distinguished between two kinds of needs. Absolute needs are things we require, like food and furniture. Relative needs are things we want in order to feel better than others. The first can be satisfied, Keynes thought, and as a result we will be able to work less.'
              },
              {
                type: 'depth',
                title: 'העומק שמאחורי הרעיון',
                titleEn: 'The Depth Behind the Idea',
                content: 'מה קרה בפועל? בחלק הראשון קיינס צדק: רמת החיים במדינות עשירות אכן עלתה בהרבה, ושעות העבודה השבועיות ירדו לעומת תחילת המאה ה-20.\n\nאבל <strong>שבוע של חמש עשרה שעות לא הגיע, ורוב האנשים עדיין עובדים כארבעים שעות בשבוע</strong>.\n\nלמה? ייתכן ש<strong>קיינס העריך בחסר את הצרכים היחסיים: כשכולם עשירים יותר, אנחנו רוצים עוד, כדי להישאר מעל האחרים</strong>. וייתכן שהרווחים לא התחלקו בצורה שמאפשרת לכולם לעבוד פחות.\n\nוזה מחזיר אותנו לשאלה של מרקס: גם כשיש יותר, השאלה היא מי נהנה.\n\nובעידן הבינה המלאכותית, השאלה של קיינס חוזרת. <strong>אם הפריון יעלה, האם נעבוד פחות, או נרצה יותר? זו שאלה של ערכים, לא רק של כלכלה</strong>.\n\nקיינס עצמו הזהיר שהמעבר לעולם של פנאי לא יהיה קל, כי רבים אינם יודעים מה לעשות בזמן פנוי.\n\nבדיאלוג הבא הרברט סיימון ינסה לחזות, כמו קיינס, מה יעשו מכונות. ונראה כמה קשה לחזות.',
                contentEn: 'What happened in practice? On the first part, Keynes was right: the standard of living in wealthy countries did rise enormously, and weekly working hours fell compared with the early 20th century.\n\nBut <strong>the fifteen-hour week never arrived, and most people still work around forty hours a week</strong>.\n\nWhy? Perhaps <strong>Keynes underestimated relative needs: when everyone is richer, we want more, in order to stay ahead of others</strong>. And perhaps the gains were not distributed in a way that lets everyone work less.\n\nThis brings us back to Marx\'s question: even when there is more, the question is who enjoys it.\n\nAnd in the age of AI, Keynes\'s question returns. <strong>If productivity rises, will we work less, or want more? That is a question of values, not only of economics</strong>.\n\nKeynes himself warned that the transition to a world of leisure would not be easy, because many people do not know what to do with free time.\n\nIn the next dialogue, Herbert Simon tries to predict, like Keynes, what machines will do. And we will see how hard prediction is.'
              },
              {
                type: 'quiz',
                question: 'מה סבר קיינס לגבי אבטלה טכנולוגית?',
                questionEn: 'What did Keynes believe about technological unemployment?',
                options: ['שהיא קבועה ותחמיר עם הזמן', 'שהיא בעיה זמנית, ושבעתיד הרחוק המכונות יעלו את רמת החיים ויאפשרו לעבוד פחות', 'שהיא אינה קיימת'],
                optionsEn: ['That it is permanent and will worsen over time', 'That it is a temporary problem, and that in the distant future machines will raise the standard of living and allow us to work less', 'That it does not exist'],
                correctIndex: 1,
                explanation: 'קיינס כינה זאת "שלב זמני של חוסר התאמה". הוא צפה שבתוך מאה שנה רמת החיים תעלה פי ארבעה עד פי שמונה, ושיספיקו שעות עבודה מועטות.',
                explanationEn: 'Keynes called it a "temporary phase of maladjustment." He predicted that within a hundred years the standard of living would rise four to eight times, and that few working hours would suffice.'
              },
              {
                type: 'quiz',
                question: 'מה ההבדל בין צרכים מוחלטים ליחסיים אצל קיינס?',
                questionEn: 'What is the difference between absolute and relative needs in Keynes?',
                options: ['צרכים מוחלטים הם דברים שמנסים להשיג כדי להרגיש טובים יותר מאחרים, ויחסיים הם אוכל ורהיטים', 'אין הבדל', 'צרכים מוחלטים הם מה שאנחנו זקוקים לו וניתן לסיימו, ויחסיים הם מה שאנחנו רוצים כדי להרגיש טובים יותר מאחרים'],
                optionsEn: ['Absolute needs are things we strive for in order to feel better than others, and relative needs are food and furniture', 'There is no difference', 'Absolute needs are what we require and can be satisfied, and relative needs are what we want in order to feel better than others'],
                correctIndex: 2,
                explanation: 'קיינס חשב שאת הצרכים המוחלטים אפשר לסיים, ולכן נוכל לעבוד פחות. הצרכים היחסיים, לעומת זאת, אינם נגמרים.',
                explanationEn: 'Keynes thought absolute needs can be satisfied, and so we will be able to work less. Relative needs, by contrast, never run out.'
              },
              {
                type: 'quiz',
                question: 'מדוע לא הגיע שבוע של חמש עשרה שעות כפי שצפה קיינס?',
                questionEn: 'Why did the fifteen-hour week that Keynes predicted not arrive?',
                options: ['ייתכן שהצרכים היחסיים לא נגמרים, והרווחים לא התחלקו בצורה שמאפשרת לכולם לעבוד פחות', 'משום שרמת החיים לא עלתה', 'משום שמכונות הפסיקו לחסוך עבודה'],
                optionsEn: ['Perhaps relative needs never run out, and the gains were not distributed in a way that lets everyone work less', 'Because the standard of living did not rise', 'Because machines stopped saving labor'],
                correctIndex: 0,
                explanation: 'רמת החיים עלתה, אבל כשכולם עשירים יותר, אנחנו רוצים עוד, והרווחים אינם מתחלקים בהכרח שווה.',
                explanationEn: 'The standard of living rose, but when everyone is richer, we want more, and the gains are not necessarily shared equally.'
              },
              { type: 'quiz_summary' }
            ]
          },
          {
            id: 4,
            title: 'סיימון: למה כל כך קשה לחזות מה מכונות יעשו?',
            titleEn: 'Simon: Why Is It So Hard to Predict?',
            thinker: 'הרברט סיימון',
            thinkerEn: 'Herbert Simon',
            thinkerId: 'simon',
            xp: 50,
            sections: [
              {
                type: 'idea',
                title: 'הרעיון של היום',
                titleEn: 'Today\'s Idea',
                content: 'קיינס ניסה לחזות את העתיד, ושגה בחלק ממנו. עכשיו נפגוש מי שניסה לעשות זאת בצורה מדויקת יותר, ושגה בדרך אחרת.\n\nהרברט סיימון, שזכה בפרס נובל לכלכלה ב-1978 ונחשב <strong>לאחד מאבות הבינה המלאכותית</strong>, כתב ב-1960 משפט שנשמע מוכר מאוד בימינו.\n\n<strong>כל כותרת שמבטיחה שבתוך כמה שנים מכונות יעשו את כל העבודות שלנו מזכירה אותו</strong>. מה קרה לו?',
                contentEn: 'Keynes tried to predict the future, and got part of it wrong. Now we meet someone who tried to do it more precisely, and went wrong in a different way.\n\nHerbert Simon, who won the Nobel Prize in Economics in 1978 and is considered <strong>one of the fathers of artificial intelligence</strong>, wrote a sentence in 1960 that sounds very familiar today.\n\n<strong>Every headline that promises that within a few years machines will do all our jobs echoes it</strong>. What happened to him?'
              },
              {
                type: 'source',
                title: 'קטע מקור',
                titleEn: 'Source Text',
                quote: '"מבחינה טכנולוגית, כפי שטענתי קודם, מכונות יהיו מסוגלות, בתוך עשרים שנה, לעשות כל עבודה שאדם יכול לעשות."',
                quoteEn: '"Technologically, as I have argued, machines will be capable, within twenty years, of doing any work that a man can do."',
                attr: 'הרברט סיימון, "The New Science of Management Decision", 1960',
                attrEn: 'Herbert Simon, The New Science of Management Decision, 1960'
              },
              {
                type: 'explanation',
                title: 'הסבר',
                titleEn: 'Explanation',
                content: 'סיימון ידע על מה הוא מדבר: הוא בנה בעצמו תוכנות מוקדמות של בינה מלאכותית. ובכל זאת, <strong>ב-1980 מכונות לא עשו כל עבודה של אדם, וגם היום הן לא עושות</strong>.\n\nשני דברים הוא לא הביא בחשבון.\n\nהראשון: הוא העריך יתר על המידה כמה מהר המכונות יתקדמו. התחום נתקל בקשיים שלא נראו מראש.\n\nהשני, והמעניין יותר: סיימון עצמו כתב באותו הקשר ש<strong>יכולת אינה זהה להחלפה</strong>. מכונה שמסוגלת לעשות משימה לא בהכרח תחליף עובד, אם היא יקרה מדי, או אם היא עושה רק חלק מהעבודה.\n\nהוא אפילו חישב: מחשב ששכירותו עשרת אלפים דולר בחודש כדאי רק אם הוא מחליף כעשרה עובדים בניהול ביניים.\n\nדוגמה: כשהוצבו כספומטים, צפו שהם יחסלו את הפקידים בבנקים. אבל בארצות הברית מספר הפקידים דווקא גדל במשך שנים רבות, כי הכספומט הוזיל את פתיחת הסניפים, והפקידים עסקו יותר בשירות ובמכירות.\n\nהסיבה: <strong>עבודה היא אוסף של משימות, ומכונה מחליפה משימות, לא תמיד משרות</strong>.',
                contentEn: 'Simon knew what he was talking about: he himself built some of the earliest AI programs. And yet, <strong>in 1980 machines were not doing every human job, and they still are not today</strong>.\n\nThere are two things he did not take into account.\n\nThe first: he overestimated how fast machines would advance. The field ran into difficulties that were not visible in advance.\n\nThe second, and the more interesting: Simon himself wrote in the same context that <strong>capability is not the same as replacement</strong>. A machine that can do a task will not necessarily replace a worker, if it is too expensive, or if it does only part of the job.\n\nHe even calculated it: a computer that rents for ten thousand dollars a month is worthwhile only if it replaces about ten workers in middle management.\n\nAn example: when ATMs were introduced, people expected them to wipe out bank tellers. But in the United States the number of tellers actually grew for many years, because the ATM made opening branches cheaper, and tellers spent more time on service and sales.\n\nThe reason: <strong>a job is a bundle of tasks, and a machine replaces tasks, not always jobs</strong>.'
              },
              {
                type: 'depth',
                title: 'העומק שמאחורי הרעיון',
                titleEn: 'The Depth Behind the Idea',
                content: 'סיימון צדק לפחות בדבר אחד: <strong>הוא סבר שבני אדם ישמרו על יתרון בעבודות שדורשות טיפול גמיש בסביבה פיזית, ובשירות פנים אל פנים</strong>. גם היום רובוטים מתקשים בהרבה בעבודות פיזיות גמישות.\n\nאבל הסדר שבו התקדמו הדברים הפתיע: מכונות כבר כותבות טקסטים ותוכנה, משימות שרבים חשבו שיישארו אנושיות עוד זמן רב. כלומר, גם כשמנחשים נכון חלק מהתמונה, קשה לדעת מה יגיע ראשון.\n\nמה הלקח? לא שהבינה המלאכותית של היום היא הבטחה ריקה. ייתכן מאוד שהפעם זה שונה. הלקח הוא ש<strong>תחזיות על "כמה זמן" ו"אילו משרות" שגויות באופן שיטתי, גם כשהן באות ממומחים גדולים</strong>.\n\nיש כאן גם קשר לפרק על כלכלה התנהגותית: סיימון הוא מי שהציג את הרציונליות המוגבלת, והיא תקפה גם לכלכלנים כשהם חוזים את העתיד. מי שמבטיח תאריך מדויק, מנחש.\n\nומכאן שהשאלה הנכונה פחות "מה המכונה יכולה לעשות", ויותר <strong>"אילו משימות היא תחליף, ואילו תיצור"</strong>.\n\nבדיאלוג האחרון דארון אסמוגלו ישאל בדיוק את זה: האם הטכנולוגיה מחליפה משימות או יוצרת חדשות, והאם זו בחירה.',
                contentEn: 'Simon was right in at least one respect: <strong>he believed humans would keep an advantage in jobs that require flexible handling of a physical environment, and in face-to-face service</strong>. Even today, robots struggle far more with flexible physical work.\n\nBut the order in which things advanced was surprising: machines already write text and software, tasks many thought would stay human for a long time. In other words, even when you guess part of the picture right, it is hard to know what will arrive first.\n\nWhat is the lesson? Not that today\'s AI is an empty promise. It may well be different this time. The lesson is that <strong>forecasts about "how long" and "which jobs" are systematically wrong, even when they come from great experts</strong>.\n\nThere is also a link here to the chapter on behavioral economics: Simon is the one who introduced bounded rationality, and it applies to economists too when they predict the future. Whoever promises an exact date is guessing.\n\nSo the right question is less "what can the machine do," and more <strong>"which tasks will it replace, and which will it create"</strong>.\n\nIn the final dialogue, Daron Acemoglu asks exactly that: does technology replace tasks or create new ones, and is it a choice?'
              },
              {
                type: 'quiz',
                question: 'מה סיימון לא הביא בחשבון בתחזית של 1960?',
                questionEn: 'What did Simon fail to take into account in his 1960 prediction?',
                options: ['שמכונה שמסוגלת לעשות משימה לא בהכרח תחליף עובד, ושהמכונות יתקדמו לאט ממה שציפה', 'שמכונות לא ידעו לחשב', 'שאין עוד עובדים'],
                optionsEn: ['That a machine capable of a task will not necessarily replace a worker, and that machines would advance more slowly than he expected', 'That machines would not know how to calculate', 'That there would be no more workers'],
                correctIndex: 0,
                explanation: 'סיימון העריך יתר על המידה את המהירות, וגם כתב בעצמו שיכולת אינה זהה להחלפה, כי עלות ומשימות חלקיות משפיעות.',
                explanationEn: 'Simon overestimated the speed, and also wrote himself that capability is not the same as replacement, because cost and partial tasks matter.'
              },
              {
                type: 'quiz',
                question: 'מה לימדה הדוגמה של הכספומטים?',
                questionEn: 'What did the ATM example teach?',
                options: ['שמכונה תמיד מחסלת את המשרה שהיא מחליפה', 'שמכונה מחליפה משימות, ולא תמיד משרות, ולפעמים משרות גדלות בגלל הוזלה', 'שכספומטים אינם עובדים'],
                optionsEn: ['That a machine always eliminates the job it replaces', 'That a machine replaces tasks, not always jobs, and sometimes jobs grow because of cost reductions', 'That ATMs do not work'],
                correctIndex: 1,
                explanation: 'הכספומט הוזיל את פתיחת הסניפים, והפקידים עסקו יותר בשירות ובמכירות, ולכן המשרות לא נעלמו מיד.',
                explanationEn: 'The ATM made opening branches cheaper, and tellers spent more time on service and sales, so the jobs did not disappear right away.'
              },
              {
                type: 'quiz',
                question: 'מהו הלקח מהתחזית של סיימון?',
                questionEn: 'What is the lesson from Simon\'s prediction?',
                options: ['שהבינה המלאכותית היא הבטחה ריקה', 'שאסור לדבר על העתיד', 'שתחזיות על "כמה זמן" ו"אילו משרות" שגויות באופן שיטתי, גם כשהן של מומחים, ושכדאי לשאול אילו משימות מוחלפות'],
                optionsEn: ['That AI is an empty promise', 'That one should not talk about the future', 'That forecasts about "how long" and "which jobs" are systematically wrong, even when made by experts, and that it is worth asking which tasks are replaced'],
                correctIndex: 2,
                explanation: 'הלקח אינו שהטכנולוגיה חסרת כוח, אלא שהתחזיות המדויקות קשות, והשאלה הטובה יותר היא אילו משימות מוחלפות ואילו נוצרות.',
                explanationEn: 'The lesson is not that the technology is powerless, but that precise predictions are hard, and the better question is which tasks are replaced and which are created.'
              },
              { type: 'quiz_summary' }
            ]
          },
          {
            id: 5,
            title: 'אסמוגלו: האם הכיוון של הטכנולוגיה הוא בחירה?',
            titleEn: 'Acemoglu: Is the Direction of Technology a Choice?',
            thinker: 'דארון אסמוגלו',
            thinkerEn: 'Daron Acemoglu',
            thinkerId: 'acemoglu',
            xp: 50,
            sections: [
              {
                type: 'idea',
                title: 'הרעיון של היום',
                titleEn: 'Today\'s Idea',
                content: 'ריקרדו חשש שמכונות יפגעו בעובדים. מרקס שאל של מי המכונה. קיינס קיווה שהן ישחררו אותנו, וסיימון הראה כמה קשה לחזות. עכשיו נחזור לשאלה שבה פתחנו: האם הבינה המלאכותית תיקח את העבודה שלך?\n\nדארון אסמוגלו, כלכלן טורקי-אמריקאי מ-MIT שזכה בפרס נובל לכלכלה ב-2024, טוען ש<strong>השאלה הזאת מנוסחת לא נכון</strong>.\n\nלדעתו, <strong>הטכנולוגיה אינה כוח טבע עם כיוון אחד. יש לה כיוונים שונים, ואת הכיוון אפשר לבחור</strong>.',
                contentEn: 'Ricardo feared machines would hurt workers. Marx asked whose machine it is. Keynes hoped they would free us, and Simon showed how hard prediction is. Now we return to the question we started with: will AI take your job?\n\nDaron Acemoglu, a Turkish-American economist at MIT who won the Nobel Prize in Economics in 2024, argues that <strong>this question is framed wrongly</strong>.\n\nIn his view, <strong>technology is not a force of nature with a single direction. It has different directions, and the direction can be chosen</strong>.'
              },
              {
                type: 'source',
                title: 'קטע מקור',
                titleEn: 'Source Text',
                quote: '"אוטומציה תמיד מקטינה את חלקה של העבודה בערך המוסף, ועשויה להפחית את הביקוש לעבודה גם כשהיא מעלה את הפריון."',
                quoteEn: '"Automation always reduces the labor share in value added and may reduce the demand for labor even as it raises productivity."',
                attr: 'דארון אסמוגלו ופסקואל רסטרפו, "Automation and New Tasks", 2019',
                attrEn: 'Daron Acemoglu and Pascual Restrepo, Automation and New Tasks, 2019'
              },
              {
                type: 'explanation',
                title: 'הסבר',
                titleEn: 'Explanation',
                content: 'אסמוגלו ורסטרפו מבחינים בין שני כוחות שפועלים בו זמנית.\n\nהכוח הראשון הוא <strong>"אפקט ההחלפה": כשמכונה מבצעת משימה שבעבר ביצע אדם, העובד מאבד אותה</strong>. זה מה שחששו ממנו ריקרדו ומרקס.\n\nהכוח השני הוא <strong>"אפקט היצירה מחדש": טכנולוגיה יוצרת גם משימות חדשות שבהן בני אדם יכולים לתרום</strong>. לפני כמאה שנה לא היו מתכנתים, ולפני עשרים שנה לא היו מנהלי רשתות חברתיות.\n\nהשאלה אם העבודה תיעלם תלויה ביחס בין שני הכוחות. כשהיצירה מחדש חזקה, העבודה גדלה. כשההחלפה חזקה ממנה, העבודה נפגעת, גם אם התוצר עולה.\n\nכלומר, <strong>ההשפעה של הבינה המלאכותית אינה גזרה, אלא תוצאה של בחירות של חברות, ממשלות ומשתמשים</strong>.\n\nאסמוגלו מזהיר מסוג של אוטומציה שהוא מכנה "בינונית": היא מחליפה עובדים, אבל כמעט אינה מעלה את הפריון. דוגמה אחת היא קופות עצמיות בחנויות.',
                contentEn: 'Acemoglu and Restrepo distinguish between two forces that operate at the same time.\n\nThe first force is the <strong>"displacement effect": when a machine performs a task that a person used to perform, the worker loses it</strong>. This is what Ricardo and Marx feared.\n\nThe second force is the <strong>"reinstatement effect": technology also creates new tasks in which humans can contribute</strong>. A century ago there were no programmers, and twenty years ago there were no social media managers.\n\nWhether work disappears depends on the balance between the two forces. When reinstatement is strong, work grows. When displacement is stronger, work suffers, even if output rises.\n\nIn other words, <strong>the impact of AI is not a decree, but the result of choices made by companies, governments, and users</strong>.\n\nAcemoglu warns against a kind of automation he calls "so-so": it replaces workers, but barely raises productivity. One example is self-checkout machines in stores.'
              },
              {
                type: 'depth',
                title: 'העומק שמאחורי הרעיון',
                titleEn: 'The Depth Behind the Idea',
                content: 'מכאן הטענה המרכזית של אסמוגלו וסיימון ג\'ונסון בספרם "כוח והתקדמות": <strong>התקדמות טכנולוגית אינה מבטיחה שגשוג משותף. זה תלוי באילו כיוונים בוחרים לפתח, ומי מחליט</strong>.\n\nוהוא מציע דוגמה: לפי הטענה שלו, <strong>חברות רבות מעדיפות לפתח טכנולוגיות שמחליפות עובדים, ולא שמסייעות להם</strong>, ובין הסיבות גם מסים נמוכים יותר על הון מאשר על עבודה.\n\nויש גם ביקורת. לא ברור כמה אפשר באמת לכוון טכנולוגיה, ומי היה אמור לעשות זאת. וייתכן שדווקא ניסיון לכוון יפגע בחדשנות.\n\nאפשר לראות שהדיאלוגים של הפרק משלימים זה את זה. ריקרדו הראה שהחשש מבוסס. מרקס שאל מי מרוויח. קיינס שאל מה נעשה עם התועלת. סיימון הזהיר מתחזיות. ואסמוגלו אומר שהתשובה תלויה בבחירות שלנו.\n\nמה זה אומר עבורך? ייתכן ש<strong>השאלה האישית אינה אם העבודה תיעלם, אלא אילו מהמשימות שלך יוחלפו, ואילו יהפכו חשובות יותר, כמו שיפוט, אחריות ויחסי אנוש</strong>.\n\nוכך, האם הבינה המלאכותית תיקח את העבודה שלך? אולי חלק ממנה. השאלה החשובה היא אילו משימות יוחלפו, אילו חדשות ייווצרו, ומי יחליט.',
                contentEn: 'From here comes the central claim of Acemoglu and Simon Johnson in their book Power and Progress: <strong>technological progress does not guarantee shared prosperity. It depends on which directions we choose to develop, and who decides</strong>.\n\nHe offers an example: according to his claim, <strong>many companies prefer to develop technologies that replace workers rather than help them</strong>, and among the reasons is that capital is taxed less than labor.\n\nThere is also criticism. It is not clear how much technology can really be steered, or who would be supposed to do it. And an attempt to steer it might harm innovation.\n\nYou can see that the dialogues in this chapter complement each other. Ricardo showed that the fear is well founded. Marx asked who profits. Keynes asked what we do with the benefit. Simon warned against forecasts. And Acemoglu says the answer depends on our choices.\n\nWhat does this mean for you? Perhaps <strong>the personal question is not whether your job will disappear, but which of your tasks will be replaced, and which will become more important, such as judgment, responsibility, and human relationships</strong>.\n\nSo, will AI take your job? Perhaps part of it. The important question is which tasks will be replaced, which new ones will be created, and who will decide.'
              },
              {
                type: 'quiz',
                question: 'מהו "אפקט ההחלפה" ומהו "אפקט היצירה מחדש"?',
                questionEn: 'What are the "displacement effect" and the "reinstatement effect"?',
                options: ['החלפה היא יצירת משרות חדשות, ויצירה מחדש היא פיטורים', 'שניהם אותו דבר', 'החלפה היא שמכונה מבצעת משימה שבעבר ביצע אדם, ויצירה מחדש היא שטכנולוגיה יוצרת משימות חדשות שבהן בני אדם תורמים'],
                optionsEn: ['Displacement is the creation of new jobs, and reinstatement is layoffs', 'They are the same thing', 'Displacement is a machine performing a task a person used to perform, and reinstatement is technology creating new tasks in which humans contribute'],
                correctIndex: 2,
                explanation: 'שני הכוחות פועלים בו זמנית, וההשפעה על התעסוקה תלויה ביחס ביניהם.',
                explanationEn: 'Both forces operate at the same time, and the effect on employment depends on the balance between them.'
              },
              {
                type: 'quiz',
                question: 'מהי אוטומציה "בינונית" לפי אסמוגלו?',
                questionEn: 'What is "so-so" automation according to Acemoglu?',
                options: ['אוטומציה שמחליפה עובדים אך כמעט אינה מעלה את הפריון', 'אוטומציה שמעלה מאוד את הפריון', 'אוטומציה שאינה עובדת'],
                optionsEn: ['Automation that replaces workers but barely raises productivity', 'Automation that raises productivity greatly', 'Automation that does not work'],
                correctIndex: 0,
                explanation: 'אוטומציה כזאת פוגעת בעובדים בלי להביא תועלת גדולה למשק, למשל קופות עצמיות בחנויות.',
                explanationEn: 'This kind of automation hurts workers without bringing a large benefit to the economy, for example self-checkout machines in stores.'
              },
              {
                type: 'quiz',
                question: 'מהי הטענה המרכזית של אסמוגלו וג\'ונסון ב"כוח והתקדמות"?',
                questionEn: 'What is the central claim of Acemoglu and Johnson in Power and Progress?',
                options: ['שטכנולוגיה תמיד מביאה שגשוג לכולם', 'שהתקדמות טכנולוגית אינה מבטיחה שגשוג משותף, ושהכיוון שבו היא מתפתחת הוא בחירה', 'שאסור לפתח טכנולוגיה חדשה'],
                optionsEn: ['That technology always brings prosperity to everyone', 'That technological progress does not guarantee shared prosperity, and that the direction it develops in is a choice', 'That no new technology should be developed'],
                correctIndex: 1,
                explanation: 'התוצאות תלויות באילו טכנולוגיות מפתחים, ומי מחליט. הכיוון אינו כורח.',
                explanationEn: 'The results depend on which technologies are developed, and who decides. The direction is not inevitable.'
              },
              { type: 'quiz_summary' }
            ]
          }
        ]
      },
    {
      id: 3,
      title: 'הון ועבודה',
      titleEn: 'Capital and Labor',
      subtitle: 'מי באמת יוצר את הערך?',
      subtitleEn: 'Who really creates value?',
      days: [
        { id: 1, title: 'מהו הון?', titleEn: 'What is Capital?', thinker: 'אדם סמית', thinkerEn: 'Adam Smith', thinkerId: 'smith', xp: 50, sections: [
          {
            type: 'idea',
            title: 'מהו הון?', titleEn: 'What is Capital?',
            content: 'עד עכשיו דיברנו על כלכלה. אבל לא הגדרנו דבר אחד שהוא מרכזי בה: <strong>מהו הון?</strong></p><p>המילה הזו מוטחת בכל מקום. הון פוליטי. הון אנושי. הון עצמי. בנק להון השקעות. ובכל זאת - מה היא בעצם אומרת?</p><p>ב-1776, אדם סמית הציע הגדרה ברורה: <strong>הון הוא כל דבר שאדם משתמש בו כדי לייצר עוד דברים.</strong></p><p>תחשוב על אופה. הקמח שלו - לא הון, הוא חומר גלם. הלחם שלו - לא הון, הוא תוצר. אבל <strong>התנור שלו, החנות שלו, השם הטוב של המאפייה</strong> - אלה הון. הם דברים שהוא משתמש בהם פעם אחר פעם כדי לייצר עוד לחם.</p><p>סמית הגדיר שלושה גורמי ייצור: <strong>קרקע, עבודה, והון.</strong> האדמה שעליה האופה בנה את החנות. העבודה שלו ושל עוזריו. וההון - הכלים שמאפשרים את כל זה.</p><p>זו ההגדרה הקלאסית. <strong>וזה הבסיס לכל הוויכוח שיבוא אחר כך.</strong>',
            contentEn: 'Until now we\'ve been talking about economics. But we haven\'t defined one thing that is central to it: <strong>what is capital?</strong></p><p>The word is thrown around everywhere. Political capital. Human capital. Equity capital. Investment bank. And yet - what does it actually mean?</p><p>In 1776, Adam Smith offered a clear definition: <strong>capital is anything a person uses to produce more things.</strong></p><p>Think of a baker. His flour - not capital, it\'s raw material. His bread - not capital, it\'s the product. But <strong>his oven, his shop, the good reputation of the bakery</strong> - these are capital. They are things he uses again and again to produce more bread.</p><p>Smith defined three factors of production: <strong>land, labor, and capital.</strong> The land on which the baker built his shop. The labor of him and his assistants. And capital - the tools that enable all of it.</p><p>This is the classical definition. <strong>And this is the foundation for every debate that follows.</strong>',
          },
          {
            type: 'source',
            title: 'ההון', titleEn: 'Capital',
            quote: '״החלק של מלאי האדם שממנו הוא מצפה לקבל הכנסה - הוא ההון שלו. ההון הוא חלק מן המלאי, אבל המלאי כולל גם דברים שאדם שומר לצריכה ישירה.״',
            quoteEn: '"That part of a man\'s stock from which he expects to derive an income - is his capital. Capital is part of his stock, but stock also includes things a person keeps for direct consumption."',
            attr: 'אדם סמית, עושר העמים, ספר שני, פרק 1, 1776',
            attrEn: 'Adam Smith, The Wealth of Nations, Book Two, Chapter 1, 1776',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'סמית הבחין בין שני סוגי הון.</p><p><strong>הון קבוע (Fixed Capital):</strong> דברים שנשארים לאורך זמן ומשמשים לייצור. תנור. מכונה. בניין. הם לא נצרכים - הם <strong>מאפשרים צריכה</strong>.</p><p><strong>הון חוזר (Circulating Capital):</strong> דברים שעוברים דרך תהליך הייצור ויוצאים ממנו. חומרי גלם, כסף ששווה לקנות חומרי גלם, סחורות בתהליך. הם <strong>מתחלפים בכל סבב</strong>.</p><p>ההבחנה הזו חשובה כי <strong>הון קבוע דורש השקעה ראשונית גבוהה אבל מחזיר ערך לאורך שנים</strong>. הון חוזר הוא תזרים - נכנס, יוצא, נכנס שוב.</p><p><strong>דוגמה מהחיים:</strong> מסעדה קטנה. <strong>הון קבוע:</strong> המטבח, התנורים, הכיסאות, הציוד. <strong>הון חוזר:</strong> המוצרים שמהם מבשלים, התשלום לעובדים, השכירות החודשית. הראשון יורד בערכו אט-אט. השני מתחלף בכל יום.',
            contentEn: 'Smith distinguished between two types of capital.</p><p><strong>Fixed Capital:</strong> things that remain over time and are used for production. An oven. A machine. A building. They are not consumed - they <strong>enable consumption</strong>.</p><p><strong>Circulating Capital:</strong> things that pass through the production process and exit from it. Raw materials, money used to buy raw materials, goods in process. They <strong>change over with each cycle</strong>.</p><p>This distinction is important because <strong>fixed capital requires high initial investment but returns value over years</strong>. Circulating capital is a flow - in, out, in again.</p><p><strong>A life example:</strong> A small restaurant. <strong>Fixed capital:</strong> the kitchen, the ovens, the chairs, the equipment. <strong>Circulating capital:</strong> the products from which they cook, the wages to workers, the monthly rent. The first depreciates slowly. The second turns over every day.',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'הגדרה כל כך פשוטה הציבה את כל היסוד שבעקבותיו כתבו ריקרדו, מרקס, ופיקטי. אבל היא גם הסתירה משהו.</p><p><strong>אם הון הוא "דברים שמייצרים עוד דברים" - מאיפה הם באו?</strong></p><p>ריקרדו ענה: הם <strong>באו מעבודה קודמת</strong>. מישהו פעם חפר, ייצר, בנה. <strong>הון הוא בעצם עבודה מוקפאת.</strong></p><p>מרקס לקח את התובנה לקיצון: אם הון הוא רק "עבודה מוקפאת" - <strong>למה בעלי ההון מקבלים רווח על מה שעובדים יצרו?</strong></p><p>זה ויכוח שלא נסגר עד היום.',
            contentEn: 'Such a simple definition laid the foundation for all that Ricardo, Marx, and Piketty would later write. But it also hid something.</p><p><strong>If capital is "things that produce more things" - where did they come from?</strong></p><p>Ricardo answered: they <strong>came from prior labor</strong>. Someone once dug, produced, built. <strong>Capital is in essence frozen labor.</strong></p><p>Marx took the insight to an extreme: if capital is just "frozen labor" - <strong>why do capital owners receive profit on what workers created?</strong></p><p>This is a debate that has not been settled to this day.',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "קניתי דירה - עכשיו יש לי הון." האם הוא צודק לפי סמית?',
            questionEn: 'A friend says: "I bought an apartment - now I have capital." Is he right according to Smith?',
            options: [
              'תלוי - אם הוא גר בה, היא לא הון. אם הוא משכיר אותה, היא כן',
              'כן - כל נכס שאדם רוכש הוא הון',
              'לא - דירות לעולם אינן הון, רק כלים תעשייתיים'
            ],
            optionsEn: [
              'It depends - if he lives in it, it\'s not capital. If he rents it out, it is',
              'Yes - every asset a person acquires is capital',
              'No - apartments are never capital, only industrial tools'
            ],
            correctIndex: 0,
            explanation: 'סמית הגדיר הון כ<strong>דבר שאדם משתמש בו כדי לייצר הכנסה</strong>. דירה שאדם גר בה - היא חלק מהמלאי שלו, אבל היא נצרכת (הוא משתמש בה לעצמו). <strong>דירה שמושכרת - היא הון</strong>, כי היא מייצרת זרם הכנסה. אותו נכס פיזית, אבל סטטוס כלכלי שונה לחלוטין לפי השימוש.',
            explanationEn: 'Smith defined capital as <strong>a thing a person uses to produce income</strong>. An apartment a person lives in - is part of his stock, but it\'s consumed (he uses it for himself). <strong>An apartment that is rented out - is capital</strong>, because it produces a stream of income. The same asset physically, but a completely different economic status based on its use.',
          },
          {
            type: 'quiz',
            question: 'בית קפה רוכש מכונת אספרסו ב-50,000 שקלים, וקופסה של פולי קפה ב-200 שקלים. שני הפריטים נדרשים לעסק. איך סמית היה מסווג כל אחד מהם?',
            questionEn: 'A café acquires an espresso machine for $50,000, and a box of coffee beans for $200. Both items are required for the business. How would Smith classify each?',
            options: [
              'שניהם הון חוזר - הם משתתפים בייצור',
              'המכונה הון קבוע (משמשת לאורך שנים), הפולים הון חוזר (מתחלפים בכל סבב ייצור)',
              'שניהם הון קבוע - הם נדרשים לעסק'
            ],
            optionsEn: [
              'Both are circulating capital - they participate in production',
              'The machine is fixed capital (serves for years), the beans are circulating capital (turn over with each production cycle)',
              'Both are fixed capital - they are required for the business'
            ],
            correctIndex: 1,
            explanation: 'זו ההבחנה המרכזית של סמית. <strong>הון קבוע נשאר במקום - הוא משמש פעם אחר פעם.</strong> <strong>הון חוזר עובר דרך התהליך ויוצא ממנו.</strong> המכונה תעבוד עוד עשור. הפולים ייגמרו השבוע. שני סוגי הון, שני זמני חיים שונים, שני אופני התנהגות פיננסי שונים.',
            explanationEn: 'This is Smith\'s central distinction. <strong>Fixed capital stays in place - it serves again and again.</strong> <strong>Circulating capital passes through the process and exits from it.</strong> The machine will work for another decade. The beans will be gone this week. Two types of capital, two different lifespans, two different financial behaviors.',
          },
          {
            type: 'quiz',
            question: 'בעל עסק קטן מתפאר: "השקעתי 200,000 שקלים ועכשיו אני מרוויח 30,000 בחודש." חבר אומר: "מאיפה בא הרווח הזה - מההון שלך או מהעבודה שלך?" איך סמית היה מתחיל לענות?',
            questionEn: 'A small business owner boasts: "I invested $200,000 and now I\'m earning 30,000 a month." A friend asks: "Where does that profit come from - from your capital or from your labor?" How would Smith begin to answer?',
            options: [
              'הרווח כולו מההון - מי שהשקיע מקבל פרס על ההשקעה',
              'הרווח כולו מהעבודה - ההון רק "ישב" שם',
              'ההון מעצמו לא יוצר רווח - הוא רק כלי. השאלה היא איך הון ועבודה משתלבים ליצור ערך'
            ],
            optionsEn: [
              'The profit is all from capital - whoever invested receives a reward for the investment',
              'The profit is all from labor - capital just "sat there"',
              'Capital by itself doesn\'t produce profit - it\'s only a tool. The question is how capital and labor combine to create value'
            ],
            correctIndex: 2,
            explanation: 'סמית פתח את השאלה הזו, אבל לא ענה עליה במלואה. <strong>ההון מעצמו לא יוצר רווח - הוא רק כלי, "עבודה מוקפאת" מהעבר.</strong> אבל לעובד גם נדרש הון כדי לעבוד. <strong>השאלה היא איך לחלק את הערך החדש שנוצר כשהשניים נפגשים.</strong> זו השאלה שריקרדו, מרקס ופיקטי יענו עליה בדרכים שונות - ושאנחנו נחקור בדיאלוגים הבאים.',
            explanationEn: 'Smith opened this question, but did not fully answer it. <strong>Capital by itself doesn\'t produce profit - it\'s only a tool, "frozen labor" from the past.</strong> But a worker also needs capital to work. <strong>The question is how to divide the new value created when the two meet.</strong> This is the question Ricardo, Marx, and Piketty will answer in different ways - and that we will explore in the coming dialogues.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 2, title: 'חוק התפוקה הפוחתת', titleEn: 'The Law of Diminishing Returns', thinker: 'דייוויד ריקרדו', thinkerEn: 'David Ricardo', thinkerId: 'ricardo', xp: 50, sections: [
          {
            type: 'idea',
            title: 'חוק התפוקה הפוחתת', titleEn: 'The Law of Diminishing Returns',
            content: 'תחשוב על שדה. חקלאי אחד עובד עליו, ומגדל 100 קילו חיטה.</p><p>הוא רוצה להגדיל את התפוקה. הוא מצרף עובד שני. <strong>בלי לשנות את גודל השדה.</strong> התפוקה עולה - אבל לא ל-200 קילו. נגיד, ל-180.</p><p>הוא מוסיף עובד שלישי. עכשיו הם מגדלים 240 קילו. הוא מוסיף רביעי - מגיעים ל-280. חמישי - 300.</p><p><strong>מה קורה כאן?</strong> כל עובד נוסף מוסיף <strong>פחות תפוקה</strong> מהקודם.</p><p>זה לא בגלל שהעובד החמישי "פחות חרוץ". זה בגלל שהשדה לא גמיש. <strong>אותו שדה. יותר אנשים. פחות מקום לעבוד.</strong></p><p>ב-1817, <strong>דייוויד ריקרדו</strong> ניסח את העיקרון הזה: <strong>חוק התפוקה השולית הפוחתת.</strong> הוא הראה שזה לא רק חוק חקלאי - זה חוק כלכלי אוניברסלי.',
            contentEn: 'Think of a field. One farmer works it, and grows 100 kilos of wheat.</p><p>He wants to increase production. He adds a second worker. <strong>Without changing the size of the field.</strong> Production rises - but not to 200 kilos. Let\'s say, to 180.</p><p>He adds a third worker. Now they grow 240 kilos. He adds a fourth - they reach 280. A fifth - 300.</p><p><strong>What\'s happening here?</strong> Each additional worker adds <strong>less production</strong> than the previous one.</p><p>It\'s not because the fifth worker is "less diligent." It\'s because the field isn\'t flexible. <strong>The same field. More people. Less room to work.</strong></p><p>In 1817, <strong>David Ricardo</strong> formulated this principle: <strong>the law of diminishing marginal returns.</strong> He showed that this is not just an agricultural law - it\'s a universal economic law.',
          },
          {
            type: 'source',
            title: 'חוק התפוקה הפוחתת', titleEn: 'The Law of Diminishing Returns',
            quote: '״כשמוסיפים יותר ויותר עבודה לאותה כמות של אדמה - היחידה הנוספת של עבודה תוסיף פחות תפוקה מהקודמת. זה החוק הבלתי נמנע של הייצור.״',
            quoteEn: '"As more and more labor is added to the same quantity of land - the additional unit of labor will add less production than the previous one. This is the inevitable law of production."',
            attr: 'דייוויד ריקרדו, עקרונות הכלכלה הפוליטית והמיסוי, 1817',
            attrEn: 'David Ricardo, Principles of Political Economy and Taxation, 1817',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'ריקרדו זיהה שהחוק הזה פועל בכל מקום שבו <strong>גורם ייצור אחד קבוע</strong> ואחרים גדלים.</p><p><strong>בחקלאות:</strong> השדה קבוע, אבל מוסיפים עובדים → תפוקה שולית פוחתת.</p><p><strong>במפעל:</strong> המכונה קבועה, אבל מוסיפים עובדים → תפוקה שולית פוחתת.</p><p><strong>במשרד:</strong> המשרד קבוע, אבל מוסיפים עובדים → תפוקה שולית פוחתת (פקקים אצל המדפסת, ישיבות שבאות זו אחר זו).</p><p><strong>דוגמה מהחיים:</strong> מסעדה עם 10 שולחנות. עובד אחד - יעיל מאוד, מטפל בכולם. שני עובדים - עוד יותר טוב. שלושה - מצוין. עשרה - הם פשוט מסתבכים אחד עם השני. <strong>התפוקה השולית של העובד העשירי קרובה לאפס, אולי שלילית.</strong></p><p>זה חוק שמסביר למה אי אפשר "פשוט להוסיף עוד עובדים" כדי להגדיל ייצור. <strong>בלי להגדיל גם את ההון או את הקרקע - הוספת עובדים מגיעה לתקרה.</strong>',
            contentEn: 'Ricardo identified that this law operates anywhere that <strong>one factor of production is fixed</strong> and the others grow.</p><p><strong>In agriculture:</strong> the field is fixed, but workers are added → diminishing marginal returns.</p><p><strong>In a factory:</strong> the machine is fixed, but workers are added → diminishing marginal returns.</p><p><strong>In an office:</strong> the office is fixed, but workers are added → diminishing marginal returns (queues at the printer, back-to-back meetings).</p><p><strong>A life example:</strong> A restaurant with 10 tables. One worker - very efficient, handles them all. Two workers - even better. Three - excellent. Ten - they just get in each other\'s way. <strong>The marginal productivity of the tenth worker is close to zero, perhaps negative.</strong></p><p>This is a law that explains why you can\'t "just add more workers" to increase production. <strong>Without also increasing capital or land - adding workers hits a ceiling.</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'ריקרדו הוציא את התובנה הזו מתחום החקלאות והפך אותה לעיקרון אוניברסלי. ומכאן הוא הסיק מסקנה דרמטית: <strong>לכלכלות יש גבול טבעי לצמיחה.</strong></p><p>האדמה הפורייה ביותר תתפס ראשונה. אחר כך יעבדו את האדמה הפחות פורייה. אחר כך את הירודה ביותר. <strong>כל יחידה נוספת תפיק פחות.</strong></p><p>לכן, טען ריקרדו, <strong>שכר העובדים יישאר נמוך לנצח.</strong> ככל שהאוכלוסייה גדלה ויותר עובדים נכנסים לשוק, הם יידרשו לעבוד באדמות פחות פוריות, ובסופו של דבר ירוויחו רק מספיק לחיות.</p><p>זה היה חזון פסימי שעיצב את הכלכלה במשך 100 שנה. המהפכה התעשייתית, ובהמשך החקלאית, הפריכה את התחזית הקודרת. אבל החוק עצמו - <strong>התפוקה השולית הפוחתת</strong> - נשאר תקף עד היום.',
            contentEn: 'Ricardo took this insight out of the agricultural domain and turned it into a universal principle. From this he drew a dramatic conclusion: <strong>economies have a natural limit to growth.</strong></p><p>The most fertile land will be claimed first. Then the less fertile land will be worked. Then the most inferior. <strong>Each additional unit will produce less.</strong></p><p>Therefore, Ricardo argued, <strong>workers\' wages will remain low forever.</strong> As the population grows and more workers enter the market, they will be required to work on less fertile lands, and ultimately will earn just enough to live.</p><p>This was a pessimistic vision that shaped economics for 100 years. The industrial revolution, and later the agricultural revolution, refuted the gloomy forecast. But the law itself - <strong>diminishing marginal returns</strong> - remained valid to this day.',
          },
          {
            type: 'quiz',
            question: 'מסעדה צריכה להגדיל את הייצור שלה. הבעלים שוקלים: להוסיף עוד מלצרים או להגדיל את גודל המסעדה. לפי ריקרדו, מתי הוספת עוד מלצרים בלי הגדלת המסעדה תפסיק להיות יעילה?',
            questionEn: 'A restaurant needs to increase its production. The owners consider: add more waiters or expand the size of the restaurant. According to Ricardo, when will adding more waiters without expanding the restaurant stop being efficient?',
            options: [
              'אף פעם - תמיד יותר עובדים = יותר ייצור',
              'רק כשהמלצרים נהיים עייפים',
              'כשהמלצרים מתחילים להפריע אחד לשני ולא מצליחים לטפל ביותר שולחנות'
            ],
            optionsEn: [
              'Never - more workers always = more production',
              'Only when the waiters get tired',
              'When the waiters start getting in each other\'s way and fail to handle more tables'
            ],
            correctIndex: 2,
            explanation: 'זו ההמחשה של חוק התפוקה הפוחתת. <strong>כל גורם ייצור קבוע</strong> (כאן: גודל המסעדה ומספר השולחנות) <strong>יוצר גבול עליון לתפוקה.</strong> המלצר העשירי לא פחות חרוץ מהראשון - אבל אין לו מקום פיזי לעבוד. הוא חוסם מסדרון, מחכה למטבח, מתחרה על אותו לקוח. <strong>התפוקה השולית שלו נמוכה כי השדה שלו "מלא".</strong>',
            explanationEn: 'This is the illustration of the law of diminishing returns. <strong>Every fixed factor of production</strong> (here: the size of the restaurant and the number of tables) <strong>creates an upper ceiling on production.</strong> The tenth waiter isn\'t less diligent than the first - but he has no physical space to work. He blocks a corridor, waits at the kitchen, competes for the same customer. <strong>His marginal productivity is low because his "field" is full.</strong>',
          },
          {
            type: 'quiz',
            question: 'חברת היי-טק רוצה להכפיל את התפוקה שלה. היא מחליטה להכפיל את מספר המהנדסים - אבל לא להגדיל את המשרד, להוסיף מחשבים, או לעדכן ציוד. לפי ריקרדו, מה יקרה?',
            questionEn: 'A tech company wants to double its production. It decides to double the number of engineers - but not to expand the office, add computers, or update equipment. According to Ricardo, what will happen?',
            options: [
              'התפוקה תוכפל - יותר מהנדסים = יותר עבודה',
              'התפוקה לא תוכפל - בלי להגדיל גם את שאר גורמי הייצור, הוספת עובדים מגיעה לתקרה',
              'התפוקה תרד - מהנדסים נוספים רק מבלבלים אחד את השני'
            ],
            optionsEn: [
              'Production will double - more engineers = more work',
              'Production won\'t double - without also increasing the other factors of production, adding workers hits a ceiling',
              'Production will fall - additional engineers just confuse each other'
            ],
            correctIndex: 1,
            explanation: 'זו ההשלכה המרכזית של החוק. <strong>כדי להגדיל באמת את התפוקה, צריך להגדיל את כל גורמי הייצור - לא רק את העבודה.</strong> אם החברה רק מוסיפה מהנדסים בלי להגדיל את התשתית, הם יידחקו בחללים קטנים, יחכו למחשבים, יתחרו על אותם המשאבים. <strong>התפוקה תעלה - אבל פחות ממה שמצופה.</strong> זו תובנה שמסבירה למה חברות שמכפילות צוות לא מכפילות תוצאות.',
            explanationEn: 'This is the central implication of the law. <strong>To really increase production, you need to increase all factors of production - not just labor.</strong> If the company only adds engineers without expanding infrastructure, they\'ll be crammed into small spaces, wait for computers, compete over the same resources. <strong>Production will rise - but less than expected.</strong> This is an insight that explains why companies that double their team don\'t double their results.',
          },
          {
            type: 'quiz',
            question: 'ריקרדו האמין ששכר העובדים יישאר נמוך לנצח. במאה ה-20, השכר הריאלי עלה פי כמה. איך נסביר את ההפרכה הזו?',
            questionEn: 'Ricardo believed that workers\' wages would remain low forever. In the 20th century, real wages rose several times over. How do we explain this refutation?',
            options: [
              'החוק עצמו נכון, אבל הוא הניח שגורמי הייצור (הון וטכנולוגיה) קבועים - והם לא נשארו קבועים',
              'ריקרדו פשוט טעה - חוק התפוקה הפוחתת לא נכון',
              'השכר עלה למרות החוק - בגלל איגודי עובדים בלבד'
            ],
            optionsEn: [
              'The law itself is correct, but he assumed that the factors of production (capital and technology) were fixed - and they didn\'t stay fixed',
              'Ricardo was simply wrong - the law of diminishing returns isn\'t true',
              'Wages rose despite the law - only because of labor unions'
            ],
            correctIndex: 0,
            explanation: 'ריקרדו הניח שהקרקע וההון לא ישתנו. <strong>הוא לא יכול היה לחזות שהמהפכה התעשייתית תכפיל ותשלש את התפוקה לעובד.</strong> הטכנולוגיה החליפה גורמי ייצור קודמים - טרקטור החליף עשרה אנשים בשדה, מכונה החליפה תופרת. <strong>התפוקה השולית הפוחתת עדיין פועלת, אבל היא פועלת ביחס לגורמים החדשים.</strong> כשטכנולוגיה משתפרת, כל החוק "מתחדש" עם בסיס גבוה יותר.',
            explanationEn: 'Ricardo assumed that land and capital wouldn\'t change. <strong>He couldn\'t have predicted that the industrial revolution would double and triple production per worker.</strong> Technology replaced previous factors of production - a tractor replaced ten people in the field, a machine replaced a seamstress. <strong>Diminishing marginal returns still operates, but it operates relative to the new factors.</strong> When technology improves, the entire law "renews itself" with a higher base.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 3, title: 'חלוקת ההכנסות', titleEn: 'The Distribution of Income', thinker: 'דייוויד ריקרדו', thinkerEn: 'David Ricardo', thinkerId: 'ricardo', xp: 50, sections: [
          {
            type: 'idea',
            title: 'חלוקת ההכנסות', titleEn: 'The Distribution of Income',
            content: 'בדיאלוג הקודם ראינו את ריקרדו מסביר איך הייצור עובד. עכשיו נראה את התובנה השנייה והנוקבת שלו: <strong>מה קורה לערך שנוצר.</strong></p><p>ריקרדו זיהה שכל כלכלה נחלקת ל<strong>שלוש קבוצות</strong> שמקבלות חלק מהעוגה:</p><p><strong>בעלי קרקעות</strong> - מקבלים שכר דירה (Rent).</p><p><strong>בעלי הון</strong> - מקבלים רווח (Profit).</p><p><strong>עובדים</strong> - מקבלים שכר (Wages).</p><p>הוויכוח הכלכלי כולו - מאז ריקרדו ועד היום - הוא על <strong>איך העוגה הזו מתחלקת</strong>.</p><p>ריקרדו ראה משהו מטריד: <strong>שלוש הקבוצות בסתירה מובנית.</strong> כשבעלי הקרקע מקבלים יותר - נשאר פחות לבעלי ההון ולעובדים. כשבעלי ההון מקבלים יותר - נשאר פחות לעובדים.</p><p><strong>זה לא ויכוח על "מי טוב יותר".</strong> זה ויכוח מבני, מתמטי. <strong>כשמישהו מקבל יותר, מישהו אחר מקבל פחות.</strong>',
            contentEn: 'In the previous dialogue we saw Ricardo explain how production works. Now we\'ll see his second and sharper insight: <strong>what happens to the value that is created.</strong></p><p>Ricardo identified that every economy is divided into <strong>three groups</strong> that receive a share of the pie:</p><p><strong>Landowners</strong> - receive rent.</p><p><strong>Capital owners</strong> - receive profit.</p><p><strong>Workers</strong> - receive wages.</p><p>The entire economic debate - from Ricardo until today - is about <strong>how this pie is divided</strong>.</p><p>Ricardo saw something disturbing: <strong>the three groups are in inherent contradiction.</strong> When landowners receive more - less remains for capital owners and workers. When capital owners receive more - less remains for workers.</p><p><strong>This isn\'t a debate about "who is better."</strong> It\'s a structural, mathematical debate. <strong>When someone gets more, someone else gets less.</strong>',
          },
          {
            type: 'source',
            title: 'בעיית החלוקה', titleEn: 'The Distribution Problem',
            quote: '״תוצרת האדמה - כל מה שנוצר על ידי שילוב של עבודה, מכונות והון - מתחלקת בין שלוש מעמדות בחברה: בעלי האדמה, בעלי ההון, והעובדים. לקבוע את החוקים השולטים בחלוקה הזו - היא המשימה העיקרית של הכלכלה הפוליטית.״',
            quoteEn: '"The produce of the earth - all that is created by the combined application of labor, machinery, and capital - is divided among three classes of the community: the proprietors of the land, the owners of capital, and the laborers. To determine the laws which regulate this distribution - is the principal problem of Political Economy."',
            attr: 'דייוויד ריקרדו, עקרונות הכלכלה הפוליטית והמיסוי, 1817',
            attrEn: 'David Ricardo, Principles of Political Economy and Taxation, 1817',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'ריקרדו זיהה שלכל קבוצה יש מנגנון משלה לקביעת ההכנסה:</p><p><strong>שכר דירה (לבעלי קרקע):</strong> ככל שהאדמה הטובה ביותר נתפסת, החקלאים חייבים לעבוד באדמה גרועה יותר. הם משלמים יותר ויותר על האדמה הטובה. <strong>בעלי הקרקע מתעשרים בלי לעשות דבר.</strong></p><p><strong>שכר (לעובדים):</strong> ככל שהאוכלוסייה גדלה, יש יותר עובדים שמתחרים על אותן משרות. השכר נוטה לרדת לרמה מינימלית - <strong>רק מה שצריך כדי לחיות.</strong></p><p><strong>רווח (לבעלי הון):</strong> מה שנשאר. וזה הולך וקטן.</p><p><strong>דוגמה מהחיים:</strong> בעיר היום. הדירות יקרות (שכר דירה גבוה לבעלי נדל"ן). השכר של עובדים שכירים לא עולה כמו שצריך. ובעלי עסקים מתלוננים על "שולי רווח מצומצמים". <strong>שלוש הקבוצות באמת בסתירה - בדיוק כפי שריקרדו אמר.</strong>',
            contentEn: 'Ricardo identified that each group has its own mechanism for determining income:</p><p><strong>Rent (for landowners):</strong> As the best land is taken, farmers must work on worse land. They pay more and more for the good land. <strong>Landowners get rich without doing anything.</strong></p><p><strong>Wages (for workers):</strong> As the population grows, there are more workers competing for the same jobs. Wages tend to fall to a minimal level - <strong>only what is needed to live.</strong></p><p><strong>Profit (for capital owners):</strong> What\'s left. And it keeps shrinking.</p><p><strong>A life example:</strong> In a city today. Apartments are expensive (high rent for property owners). The wages of salaried workers don\'t rise as they should. And business owners complain about "narrow profit margins." <strong>The three groups really are in contradiction - exactly as Ricardo said.</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'זו הייתה הפעם הראשונה שכלכלן ניסח את <strong>בעיית החלוקה</strong> באופן מפורש: לא רק "איך מייצרים?", אלא <strong>"מי מקבל מה?"</strong></p><p>המסקנה של ריקרדו הייתה דרמטית. <strong>הקפיטליזם, אם משאירים אותו לבד, יסיים בכך שבעלי הקרקעות יקבלו את כל העוגה.</strong> הרווח של בעלי ההון ילך וייעלם. הצמיחה תיעצר.</p><p>הפתרון שלו: <strong>סחר חופשי בינלאומי.</strong> ייבוא דגנים זולים יוריד את מחיר המזון, וכך את השכר, וכך יחזיר את הרווח לבעלי ההון.</p><p><strong>הוויכוח על חלוקה - מי מקבל כמה, ולמה - לא נסגר.</strong> הוא רק התעדכן בכל דור.',
            contentEn: 'This was the first time an economist explicitly formulated the <strong>problem of distribution</strong>: not just "how do we produce?", but <strong>"who gets what?"</strong></p><p>Ricardo\'s conclusion was dramatic. <strong>Capitalism, if left alone, will end up with landowners taking the entire pie.</strong> The profit of capital owners will diminish and disappear. Growth will halt.</p><p>His solution: <strong>free international trade.</strong> Importing cheap grains will lower the price of food, and thus wages, and thus return profit to capital owners.</p><p><strong>The debate over distribution - who gets how much, and why - has not been settled.</strong> It has only been updated in every generation.',
          },
          {
            type: 'quiz',
            question: 'באזור מרכז תל אביב, מחירי הנדל"ן עולים מדי שנה. מי, לפי ריקרדו, מרוויח הכי הרבה מהמצב הזה?',
            questionEn: 'In central Manhattan, real estate prices rise every year. Who, according to Ricardo, profits most from this situation?',
            options: [
              'בעלי הקרקעות - שמתעשרים בלי לעשות דבר',
              'העובדים שגרים שם - כי שכרם עולה עם המחירים',
              'בעלי העסקים שפועלים באזור - כי המקום פופולרי'
            ],
            optionsEn: [
              'The landowners - who get rich without doing anything',
              'The workers who live there - because their wages rise with the prices',
              'The business owners operating in the area - because the place is popular'
            ],
            correctIndex: 0,
            explanation: 'זו ההמחשה הטהורה של הרעיון של ריקרדו. <strong>בעלי קרקעות מרוויחים מעצם הבעלות שלהם - לא מעבודה, לא מהשקעה, לא מסיכון.</strong> ככל שהאזור מתפתח, הקרקע שלהם עולה בערכה. הם לא הוסיפו דבר - אבל הם מקבלים את החלק הגדול ביותר מההצלחה הכלכלית של האזור. <strong>זו הסתירה המבנית שריקרדו זיהה: מי שיש לו קרקע, מרוויח מהפיתוח של אחרים.</strong>',
            explanationEn: 'This is the pure illustration of Ricardo\'s idea. <strong>Landowners profit from their very ownership - not from labor, not from investment, not from risk.</strong> As the area develops, their land rises in value. They added nothing - but they receive the largest share of the area\'s economic success. <strong>This is the structural contradiction Ricardo identified: those who own land profit from the development of others.</strong>',
          },
          {
            type: 'quiz',
            question: 'מדינה מנסה לפתור את משבר הדיור על ידי בנייה מסיבית של דירות במחיר נמוך. בעלי דירות קיימים מתנגדים בתוקף. למה, לפי הניתוח של ריקרדו?',
            questionEn: 'A country tries to solve the housing crisis by mass-building apartments at low prices. Existing apartment owners strongly oppose. Why, according to Ricardo\'s analysis?',
            options: [
              'כי בעלי הדירות הם אנשים רעים שרוצים שיהיה חוסר',
              'כי הצעת דיור גדולה תוריד את שכר הדירה - וכך תקטין את הרווח של בעלי הנדל"ן הקיימים',
              'כי הם מודאגים מהאיכות של הדירות החדשות'
            ],
            optionsEn: [
              'Because apartment owners are bad people who want there to be shortage',
              'Because a large supply of housing will lower rent - and thus reduce the profit of existing real estate owners',
              'Because they are concerned about the quality of the new apartments'
            ],
            correctIndex: 1,
            explanation: 'ריקרדו הסביר שבעלי קרקעות מרוויחים בדיוק כי <strong>יש מחסור</strong> באדמה טובה. אם המחסור נעלם - הם מאבדים את הכוח שלהם. <strong>זו הסיבה האמיתית לקרבות פוליטיים סביב נדל"ן.</strong> זה לא "אנשים רעים" - זו לוגיקה כלכלית טהורה. בעלי נכסים קיימים נהנים מעלייה במחירים. הם יתנגדו לכל מהלך שיוריד אותם.',
            explanationEn: 'Ricardo explained that landowners profit precisely because <strong>there is shortage</strong> of good land. If the shortage disappears - they lose their power. <strong>This is the real reason for political battles around real estate.</strong> It\'s not "bad people" - it\'s pure economic logic. Existing property owners benefit from rising prices. They will oppose any move that lowers them.',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "ריקרדו תיאר את הכלכלה של 1817 - חקלאית, אנגלית, מוקדמת. זה לא רלוונטי היום." האם הוא צודק?',
            questionEn: 'A friend says: "Ricardo described the economy of 1817 - agricultural, English, early. It\'s not relevant today." Is he right?',
            options: [
              'כן - ריקרדו תיאר עולם שלא קיים יותר',
              'חצי-חצי - חלק מהרעיונות שלו עדיין נכונים, חלק לא',
              'לא - הסתירה שזיהה (בין בעלי קרקע, בעלי הון ועובדים) מתחדשת בכל דור עם שחקנים שונים'
            ],
            optionsEn: [
              'Yes - Ricardo described a world that no longer exists',
              'Half and half - some of his ideas are still correct, some are not',
              'No - the contradiction he identified (between landowners, capital owners and workers) renews itself in every generation with different players'
            ],
            correctIndex: 2,
            explanation: 'השמות השתנו, אבל הסתירה נשארה. <strong>בעלי קרקעות</strong> של 1817 = <strong>בעלי נדל"ן ופלטפורמות דיגיטליות</strong> של היום. <strong>בעלי הון</strong> של 1817 = <strong>בעלי מניות וקרנות הון</strong> של היום. <strong>עובדים</strong> של 1817 = <strong>עובדים שכירים</strong> של היום. <strong>המאבק על חלוקת העוגה לא נעצר</strong> - הוא רק עבר לזירות חדשות. סטרטאפים נאבקים בענקיות טק. מי שיש לו דירה נאבק במי שאין לו. <strong>זה ריקרדו, חי ב-2025.</strong>',
            explanationEn: 'The names changed, but the contradiction remained. <strong>Landowners</strong> of 1817 = <strong>real estate and digital platform owners</strong> of today. <strong>Capital owners</strong> of 1817 = <strong>shareholders and capital funds</strong> of today. <strong>Workers</strong> of 1817 = <strong>salaried workers</strong> of today. <strong>The struggle over the division of the pie hasn\'t stopped</strong> - it has only moved to new arenas. Startups battle tech giants. Those who own an apartment battle those who don\'t. <strong>This is Ricardo, alive in 2025.</strong>',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 4, title: 'מבנה ההון', titleEn: 'The Structure of Capital', thinker: 'קרל מרקס', thinkerEn: 'Karl Marx', thinkerId: 'marx', xp: 50, sections: [
          {
            type: 'idea',
            title: 'מבנה ההון', titleEn: 'The Structure of Capital',
            content: 'ראינו את ריקרדו מציג את שלוש המעמדות ואת הסתירה ביניהם. מרקס לקח את הניתוח הזה והעמיק אותו: <strong>הוא הסיר את "בעלי הקרקעות" מהסיפור.</strong></p><p>מרקס טען שב-1860, הסיפור האמיתי כבר אינו על קרקע. הוא על <strong>הון תעשייתי</strong>. ובמלחמה החדשה, יש רק <strong>שני שחקנים</strong>:</p><p><strong>בעלי ההון</strong> (בורגנות) - בעלי המפעלים, המכונות, ההון.</p><p><strong>פועלים</strong> (פרולטריון) - בעלי כוח-עבודה בלבד.</p><p>זה לא ויכוח על "כמה כל אחד מקבל". זה ויכוח על <strong>המבנה כולו</strong>.</p><p><strong>מה זה אומר שמישהו הוא "בעל הון"?</strong> זה אומר שיש לו אמצעי ייצור - מפעל, מכונה, אדמה. <strong>מה זה אומר שמישהו "פועל"?</strong> שאין לו אמצעי ייצור - רק הזמן והמרץ של גופו.</p><p><strong>ההון לא רק "מצטבר".</strong> הוא <strong>משכפל את עצמו.</strong> מי שיש לו - הולך ויש לו יותר. מי שאין לו - הולך ואין לו כלל.',
            contentEn: 'We saw Ricardo present the three classes and the contradiction between them. Marx took this analysis and deepened it: <strong>he removed "landowners" from the story.</strong></p><p>Marx argued that by 1860, the real story was no longer about land. It was about <strong>industrial capital</strong>. And in the new war, there are only <strong>two players</strong>:</p><p><strong>Capital owners</strong> (bourgeoisie) - owners of factories, machines, capital.</p><p><strong>Workers</strong> (proletariat) - owners of labor-power alone.</p><p>This isn\'t a debate about "how much each gets." It\'s a debate about <strong>the entire structure</strong>.</p><p><strong>What does it mean to be a "capital owner"?</strong> It means you have means of production - a factory, a machine, land. <strong>What does it mean to be a "worker"?</strong> That you have no means of production - only the time and energy of your body.</p><p><strong>Capital doesn\'t just "accumulate."</strong> It <strong>reproduces itself.</strong> Those who have - keep getting more. Those who don\'t - keep having less.',
          },
          {
            type: 'source',
            title: 'ההון כיחס חברתי', titleEn: 'Capital as Social Relation',
            quote: '״ההון אינו אדם, ואינו חפץ. הוא יחס חברתי בין אנשים, יחס הנקבע באמצעות חפצים. ההון יכול להתקיים רק במצב שבו רוב האנשים אינם מחזיקים באמצעי הייצור, ומוכרחים למכור את כוח-עבודתם.״',
            quoteEn: '"Capital is not a person, nor a thing. It is a social relation between people, a relation established through things. Capital can exist only in a state where most people do not hold means of production, and are compelled to sell their labor-power."',
            attr: 'קרל מרקס, הקפיטל, כרך ראשון, 1867',
            attrEn: 'Karl Marx, Capital, Volume One, 1867',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'מרקס זיהה שלושה מאפיינים של מבנה ההון:</p><p><strong>ראשון - ריכוזיות.</strong> ההון נוטה להצטבר אצל מעטים. מפעל גדול בולע מפעלים קטנים. בנק גדול בולע בנקים קטנים. <strong>התחרות עצמה גורמת לרכוז.</strong> מי שמייצר זול יותר - מנצח. וגדל. ובולע את הקטנים.</p><p><strong>שני - שעתוק.</strong> ההון משכפל את עצמו לאורך דורות. בעל הון מוריש לילדיו. הם מתחילים את החיים עם נכסים. הם משקיעים, מקבלים תשואה, ומורישים לילדיהם. <strong>המעמד נשמר על פני דורות.</strong> מי שנולד פועל - סביר שגם ילדיו יהיו פועלים.</p><p><strong>שלישי - תלות.</strong> הפועל "חופשי" לעזוב את העבודה. אבל לאן ילך? <strong>כדי לחיות, הוא חייב למכור את עבודתו למישהו שיש לו הון.</strong> "החופש" שלו הוא חופש לבחור איזה בעל-הון יעסיק אותו.</p><p><strong>דוגמה מהחיים:</strong> עובד בשכר מינימום באמזון. הוא "חופשי לעזוב" - אבל אם יעזוב, הוא יחפש עבודה ב-Walmart, ב-FedEx, או בחברה אחרת. <strong>בכל מקום, הוא יעמוד באותו מצב מבני.</strong> אין לו אופציה אמיתית להיות "לא-פועל".',
            contentEn: 'Marx identified three characteristics of the structure of capital:</p><p><strong>First - concentration.</strong> Capital tends to accumulate in the hands of the few. A large factory swallows small factories. A large bank swallows small banks. <strong>Competition itself causes concentration.</strong> Whoever produces more cheaply - wins. And grows. And swallows the small ones.</p><p><strong>Second - reproduction.</strong> Capital reproduces itself across generations. A capital owner bequeaths to his children. They start life with assets. They invest, receive returns, and bequeath to their children. <strong>The class is preserved across generations.</strong> Whoever is born a worker - likely their children will be workers too.</p><p><strong>Third - dependence.</strong> The worker is "free" to leave the job. But where will he go? <strong>To live, he must sell his labor to someone who has capital.</strong> His "freedom" is the freedom to choose which capital owner will employ him.</p><p><strong>A life example:</strong> A minimum-wage worker at Amazon. He is "free to leave" - but if he leaves, he\'ll look for work at Walmart, FedEx, or another company. <strong>Everywhere, he\'ll be in the same structural situation.</strong> He has no real option to be "not-a-worker."',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'מרקס לא תיאר אנשים - הוא תיאר <strong>מערכת</strong>.</p><p><strong>הקפיטליסט אינו "אדם רע".</strong> הוא פועל בלוגיקה של המערכת - אם לא יבלע מתחרים, יבלעו אותו. <strong>הפועל אינו "טיפש".</strong> הוא נולד בלי הון, ולכן ימות בלי הון.</p><p>זו הייתה הביקורת הגדולה של מרקס: <strong>המערכת אינה תוצאה של בחירות אישיות.</strong> היא תוצאה של מבנה. ולכן אי אפשר לפתור את הבעיה ברמת היחיד - רק ברמת המבנה.</p><p>גם אם רוב הכלכלנים היום דוחים את הפתרון של מרקס, <strong>הניתוח המבני שלו עדיין מטריד.</strong> למה אי-שוויון לא נסגר עם הקפיטליזם? למה מי שנולד עני, נשאר עני? <strong>פיקטי, בדיאלוג הבא, ייתן לנו תשובה אמפירית.</strong>',
            contentEn: 'Marx didn\'t describe people - he described a <strong>system</strong>.</p><p><strong>The capitalist isn\'t a "bad person."</strong> He acts within the logic of the system - if he doesn\'t swallow competitors, they will swallow him. <strong>The worker isn\'t "stupid."</strong> He was born without capital, and so he will die without capital.</p><p>This was Marx\'s great critique: <strong>the system isn\'t the result of individual choices.</strong> It\'s the result of structure. And therefore the problem can\'t be solved at the individual level - only at the structural level.</p><p>Even if most economists today reject Marx\'s solution, <strong>his structural analysis is still troubling.</strong> Why hasn\'t inequality been resolved with capitalism? Why does someone born poor stay poor? <strong>Piketty, in the next dialogue, will give us an empirical answer.</strong>',
          },
          {
            type: 'quiz',
            question: 'אדם נולד למשפחה ענייה, מנסה כל חייו להתקדם, אבל בקושי מצליח להחזיק את עצמו. החברה אומרת: "הוא לא ניסה מספיק. אם רק היה עובד קשה יותר, היה מצליח." איך מרקס היה מגיב?',
            questionEn: 'A person is born to a poor family, tries his whole life to advance, but barely manages to support himself. Society says: "He didn\'t try hard enough. If only he had worked harder, he would have succeeded." How would Marx respond?',
            options: [
              'הסיפור האישי לא רלוונטי - המבנה הוא שמכתיב את התוצאה, לא הבחירות',
              'החברה צודקת - בקפיטליזם, כל אחד יכול לעלות במעמד',
              'הוא היה מסכים - אם האדם היה משקיע יותר, היה מצליח'
            ],
            optionsEn: [
              'The personal story isn\'t relevant - structure dictates the outcome, not choices',
              'Society is right - in capitalism, anyone can rise in class',
              'He would agree - if the person had invested more, he would have succeeded'
            ],
            correctIndex: 0,
            explanation: 'זו ליבת הניתוח של מרקס. <strong>המערכת אינה תוצאה של בחירות אישיות.</strong> מי שנולד בלי הון מתחיל את חייו במצב מבני שונה לחלוטין ממי שנולד עם הון. הוא חייב למכור את עבודתו, הוא לא יכול להשקיע, ילדיו יירשו את אותו מצב. <strong>"לעבוד קשה" לא משנה את המבנה</strong> - זה רק ממקסם בתוך גבולותיו.',
            explanationEn: 'This is the heart of Marx\'s analysis. <strong>The system isn\'t the result of individual choices.</strong> Whoever is born without capital begins life in a completely different structural situation than someone born with capital. He must sell his labor, he cannot invest, his children will inherit the same situation. <strong>"Working hard" doesn\'t change the structure</strong> - it only maximizes within its boundaries.',
          },
          {
            type: 'quiz',
            question: 'חברת ענק רוכשת סטרטאפ קטן ומבטיחה: "אנחנו תומכים בעסקים קטנים, אנחנו רק רוצים לעזור להם לגדול." איך מרקס היה מסביר את התופעה?',
            questionEn: 'A mega-corporation acquires a small startup and promises: "We support small businesses, we just want to help them grow." How would Marx explain the phenomenon?',
            options: [
              'החברה אכן רוצה לעזור - זה עוזר לכל הכלכלה',
              'זה ניצול אישי של בעלי החברה הגדולה',
              'זה ביטוי של חוק הריכוזיות - ההון נוטה להתרכז במעטים, גם בלי "כוונות רעות"'
            ],
            optionsEn: [
              'The company really wants to help - it helps the whole economy',
              'It\'s personal exploitation by the owners of the large company',
              'It\'s an expression of the law of concentration - capital tends to concentrate in the few, even without "bad intentions"'
            ],
            correctIndex: 2,
            explanation: 'מרקס היה אומר: <strong>לא משנה מה כוונות בעלי החברה.</strong> המערכת בנויה כך שמי שגדול יבלע את הקטנים. <strong>התחרות עצמה דוחפת לכך</strong> - חברה גדולה יכולה לקנות זול יותר, להעסיק יותר, להשפיע יותר על השוק. <strong>התוצאה זהה גם אם הכוונות טהורות.</strong> זו לוגיקה מבנית, לא בחירה מוסרית.',
            explanationEn: 'Marx would say: <strong>It doesn\'t matter what the intentions of the company\'s owners are.</strong> The system is built so that the big swallow the small. <strong>Competition itself pushes toward this</strong> - a large company can buy more cheaply, employ more, influence the market more. <strong>The result is the same even if intentions are pure.</strong> This is structural logic, not a moral choice.',
          },
          {
            type: 'quiz',
            question: 'חבר טוען: "מרקס צדק לגבי הקפיטליזם במאה ה-19, אבל היום בעולם הסטרטאפים, כל אחד יכול לפתוח חברה ולהתעשר." איך מרקס היה עונה?',
            questionEn: 'A friend argues: "Marx was right about 19th-century capitalism, but today in the world of startups, anyone can open a company and get rich." How would Marx respond?',
            options: [
              'הוא היה מסכים - הקפיטליזם המודרני שונה לגמרי',
              'הוא היה שואל: כמה אנשים באמת מתעשרים? וכמה נשארים לעבוד שכר מינימום?',
              'הוא היה מבטל את הטענה - לא ניתן לפתוח חברה בלי הון מראש'
            ],
            optionsEn: [
              'He would agree - modern capitalism is completely different',
              'He would ask: how many people really get rich? And how many remain working minimum wage?',
              'He would dismiss the claim - you cannot open a company without capital in advance'
            ],
            correctIndex: 1,
            explanation: 'מרקס לא היה מכחיש שיש "סיפורי הצלחה". <strong>אבל הוא היה מתעקש על המבנה, לא על החריגים.</strong> אכן, מעטים יוצאי דופן מצליחים לעלות. <strong>אבל הרוב נשאר במקום.</strong> עולם הסטרטאפים יוצר כמה מיליארדרים - והרבה פועלים. <strong>אמזון יצרה את ג\'ף בזוס. אבל היא יצרה מיליון עובדי מחסן בשכר מינימום.</strong> הסיפור של המעטים לא מבטל את המבנה.',
            explanationEn: 'Marx wouldn\'t deny that there are "success stories." <strong>But he would insist on the structure, not the exceptions.</strong> Indeed, few exceptional individuals manage to rise. <strong>But the majority remains in place.</strong> The startup world creates a few billionaires - and many workers. <strong>Amazon created Jeff Bezos. But it created a million minimum-wage warehouse workers.</strong> The story of the few doesn\'t negate the structure.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 5, title: 'r > g', titleEn: 'r > g', thinker: 'תומאס פיקטי', thinkerEn: 'Thomas Piketty', thinkerId: 'piketty', xp: 50, sections: [
          {
            type: 'idea',
            title: 'r > g', titleEn: 'r > g',
            content: 'ב-2013, כלכלן צרפתי בשם <strong>תומאס פיקטי</strong> פרסם ספר של 700 עמודים בשם <em>"ההון במאה ה-21"</em>. הוא הפך לרב-מכר עולמי. למה?</p><p>כי הוא עשה משהו שאף כלכלן לא עשה לפניו: <strong>הוא מדד את ההון.</strong> במשך 15 שנה אסף נתוני מיסים ועושר מ-30 מדינות, על פני 300 שנה.</p><p>ומצא תבנית אחת, שמופיעה שוב ושוב, כמעט בכל מקום: <strong>r > g.</strong></p><p><strong>r</strong> = שיעור התשואה על הון. כמה הון מרוויח לבעליו (השכרת דירות, השקעה במניות, ריביות).</p><p><strong>g</strong> = שיעור הצמיחה של הכלכלה כולה - כמה הכלכלה גדלה משנה לשנה.</p><p>ובמשך 300 שנה, <strong>r תמיד היה גדול מ-g.</strong> ההון תמיד צמח מהר יותר מהכלכלה.</p><p>המסקנה: <strong>אם יש לך הון - אתה מתעשר. אם אתה רק עובד - אתה נשאר מאחור.</strong> וזה לא במקרה - זו הלוגיקה המתמטית של הקפיטליזם.',
            contentEn: 'In 2013, a French economist named <strong>Thomas Piketty</strong> published a 700-page book titled <em>"Capital in the Twenty-First Century."</em> It became a global bestseller. Why?</p><p>Because he did something no economist had done before: <strong>he measured capital.</strong> Over 15 years he collected tax and wealth data from 30 countries, over 300 years.</p><p>And found one pattern, appearing again and again, almost everywhere: <strong>r > g.</strong></p><p><strong>r</strong> = the rate of return on capital. How much capital earns for its owner (rental income, stock investments, interest).</p><p><strong>g</strong> = the growth rate of the entire economy - how much the economy grows year to year.</p><p>And for 300 years, <strong>r was always greater than g.</strong> Capital always grew faster than the economy.</p><p>The conclusion: <strong>if you have capital - you get richer. If you only work - you stay behind.</strong> And this isn\'t by chance - it\'s the mathematical logic of capitalism.',
          },
          {
            type: 'source',
            title: 'r > g', titleEn: 'r > g',
            quote: '״כאשר תשואת ההון חורגת באופן מתמשך משיעור הצמיחה של הכלכלה - עושר תורשתי גדל מהר יותר מהתפוקה וההכנסה של החברה. די לבעלי הון לחסוך חלק קטן מתשואותיהם, כדי שההון שלהם יגדל מהר יותר מהכלכלה כולה.״',
            quoteEn: '"When the rate of return on capital significantly exceeds the growth rate of the economy - inherited wealth grows faster than the output and income of society. It suffices for capital holders to save a small portion of their returns for their capital to grow more quickly than the entire economy."',
            attr: 'תומאס פיקטי, ההון במאה ה-21, 2013',
            attrEn: 'Thomas Piketty, Capital in the Twenty-First Century, 2013',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'הרעיון של פיקטי פשוט, אבל יש לו השלכה דרמטית: <strong>אם יש לך הון, ההון עובד בשבילך. אם אין לך, אתה חייב לעבוד כדי לבנות הון.</strong></p><p>זה לא פילוסופיה - זו מתמטיקה.</p><p><strong>יוסי</strong> הוא עובד שכיר. הוא חוסך 50,000 שקלים בשנה. אחרי 20 שנה - מיליון שקלים. <strong>המיליון הזה הגיע מ-20 שנות עבודה.</strong></p><p><strong>דנה</strong> ירשה מיליון שקלים והשקיעה אותם בנדל"ן ומניות. <strong>המיליון של דנה - הון שמייצר עוד הון.</strong></p><p>עוברות 20 שנה. <strong>יוסי</strong> ממשיך לעבוד, ומגיע ל-2 מיליון. <strong>דנה</strong> לא עבדה - אבל ההון שלה גדל ב-7% בשנה, והיא עומדת על 4 מיליון.</p><p><strong>שניהם התחילו עם מיליון. אבל יוסי עבד 20 שנה כדי להכפיל. דנה לא עשתה כלום - והכפילה פי 4.</strong></p><p>זה לא בגלל ש"דנה חכמה יותר". זו פשוט המתמטיקה של <strong>r > g</strong>: <strong>תשואת ההון (7%) גבוהה מקצב הצמיחה של השכר (3%).</strong>',
            contentEn: 'Piketty\'s idea is simple, but it has a dramatic implication: <strong>if you have capital, capital works for you. If you don\'t, you must work to build capital.</strong></p><p>This isn\'t philosophy - it\'s mathematics.</p><p><strong>Yossi</strong> is a salaried employee. He saves $50,000 a year. After 20 years - one million dollars. <strong>That million came from 20 years of work.</strong></p><p><strong>Dana</strong> inherited one million dollars and invested them in real estate and stocks. <strong>Dana\'s million - capital that produces more capital.</strong></p><p>Twenty years pass. <strong>Yossi</strong> keeps working, reaches 2 million. <strong>Dana</strong> didn\'t work - but her capital grew at 7% per year, and she stands at 4 million.</p><p><strong>Both started with a million. But Yossi worked 20 years to double it. Dana did nothing - and quadrupled it.</strong></p><p>This isn\'t because "Dana is smarter." It\'s simply the mathematics of <strong>r > g</strong>: <strong>the rate of return on capital (7%) is higher than the rate of wage growth (3%).</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'פיקטי הציג משהו שמרקס רק חזה: <strong>אי-שוויון אינו מקרי. הוא מבני.</strong></p><p>אבל פיקטי הוסיף שתי תובנות חדשות.</p><p><strong>ראשית, הוא הראה שזה לא תמיד היה כך.</strong> במאה ה-20, בין שתי מלחמות העולם, אי-שוויון ירד דרמטית. למה? <strong>כי שתי מלחמות עולם, מהפכה, ומיסים גבוהים על עשירים הרסו את ההון של העשירים.</strong> המאה ה-20 הייתה חריגה - לא הנורמה ההיסטורית.</p><p><strong>שנית, הוא הראה שזה לא חייב להישאר ככה.</strong> אם חברה מטילה מיסים גבוהים על העשירים, או משקיעה יותר בחינוך כללי, היא יכולה לעכב את r. <strong>r > g אינו גזירת גורל - הוא תוצאה של בחירות פוליטיות.</strong></p><p>הספר של פיקטי שינה את השיח. <strong>כל אחד שמדבר היום על "אי-שוויון" או על "פער שכר" - מצטט אותו, גם אם לא יודע זאת.</strong>',
            contentEn: 'Piketty presented something that Marx only foresaw: <strong>inequality isn\'t accidental. It\'s structural.</strong></p><p>But Piketty added two new insights.</p><p><strong>First, he showed it wasn\'t always like this.</strong> In the 20th century, between the two world wars, inequality dropped dramatically. Why? <strong>Because two world wars, revolution, and high taxes on the rich destroyed the capital of the wealthy.</strong> The 20th century was the exception - not the historical norm.</p><p><strong>Second, he showed it doesn\'t have to stay this way.</strong> If a society imposes high taxes on the wealthy, or invests more in general education, it can slow r. <strong>r > g isn\'t an act of fate - it\'s the result of political choices.</strong></p><p>Piketty\'s book changed the conversation. <strong>Anyone today who talks about "inequality" or "the wage gap" - quotes him, even if they don\'t know it.</strong>',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "אם אתה רוצה להתעשר, פשוט תעבוד קשה יותר ותחסוך יותר." איך פיקטי היה מערער על זה?',
            questionEn: 'A friend says: "If you want to get rich, just work harder and save more." How would Piketty challenge this?',
            options: [
              'הוא היה מראה שלאורך זמן, מי שיש לו הון מתחיל לייצר הון מעצמו - לעובד אין דרך לדבוק בקצב הזה',
              'הוא היה מסכים - חסכון הוא הדרך היחידה',
              'הוא היה אומר שעבודה היא חסרת תועלת לחלוטין'
            ],
            optionsEn: [
              'He would show that over time, those who have capital begin to produce capital on their own - a worker has no way to keep up with that pace',
              'He would agree - saving is the only way',
              'He would say that work is completely useless'
            ],
            correctIndex: 0,
            explanation: 'זו הליבה של r > g. <strong>חסכון יוצר הון - אבל בקצב איטי.</strong> העובד חוסך מהשכר, ולכן ההון שלו צומח בקצב של g. <strong>אבל מי שכבר יש לו הון - צובר אותו בקצב של r, גבוה יותר.</strong> התוצאה: גם אם העובד חוסך 30% מהכנסתו, הוא לא יצליח לעקוף את מי שכבר יש לו הון. <strong>זה לא עניין של חריצות - זה מתמטי.</strong>',
            explanationEn: 'This is the core of r > g. <strong>Saving creates capital - but at a slow pace.</strong> The worker saves from his wage, so his capital grows at the rate of g. <strong>But those who already have capital - accumulate it at the rate of r, which is higher.</strong> The result: even if the worker saves 30% of his income, he won\'t manage to overtake those who already have capital. <strong>This isn\'t a matter of diligence - it\'s mathematical.</strong>',
          },
          {
            type: 'quiz',
            question: 'באיזו תקופה היסטורית, לפי פיקטי, אי-שוויון ירד באופן חריג?',
            questionEn: 'In which historical period, according to Piketty, did inequality drop exceptionally?',
            options: [
              'בעידן הקפיטליזם המוקדם - המאה ה-18',
              'במאה ה-20 - בין שתי מלחמות העולם',
              'במאה ה-19 - בזכות המהפכה התעשייתית'
            ],
            optionsEn: [
              'In early capitalism - the 18th century',
              'In the 20th century - between the two world wars',
              'In the 19th century - thanks to the industrial revolution'
            ],
            correctIndex: 1,
            explanation: 'זו אחת התובנות הכי חשובות של פיקטי - <strong>המאה ה-20 הייתה חריגה, לא הכלל.</strong> <strong>שתי מלחמות עולם הרסו הון פיזית.</strong> מהפכות (סובייטית, סינית) הלאימו הון. <strong>מיסים שהגיעו ל-90% על העשירים</strong> מימנו את שיקום אירופה. אחרי המלחמות, אי-שוויון התחיל לעלות שוב - וכיום הוא חוזר לרמות של 1900. <strong>מה שאנחנו תופסים כ"נורמלי" (שכר ביניים, מעמד ביניים יציב), היה תקופה חריגה ולא הכלל ההיסטורי.</strong>',
            explanationEn: 'This is one of Piketty\'s most important insights - <strong>the 20th century was an exception, not the rule.</strong> <strong>Two world wars destroyed capital physically.</strong> Revolutions (Soviet, Chinese) nationalized capital. <strong>Taxes that reached 90% on the wealthy</strong> financed Europe\'s reconstruction. After the wars, inequality began to rise again - and today it\'s returning to 1900 levels. <strong>What we perceive as "normal" (middle-class wages, a stable middle class), was an exceptional period, not the historical rule.</strong>',
          },
          {
            type: 'quiz',
            question: 'חבר טוען: "אי-שוויון הוא טבעי. תמיד יהיה - אין מה לעשות נגד זה." איך פיקטי היה מערער על זה?',
            questionEn: 'A friend argues: "Inequality is natural. It will always exist - there\'s nothing to do about it." How would Piketty challenge this?',
            options: [
              'הוא היה מסכים - באמת אי אפשר לעשות שום דבר',
              'הוא היה אומר שאי-שוויון הוא בעיה רק אם הוא רוצה להיות בעיה',
              'הוא היה מראה שהמאה ה-20 הוכיחה שאי-שוויון יכול לרדת - דרך מיסים, חינוך, ובחירות פוליטיות'
            ],
            optionsEn: [
              'He would agree - really nothing can be done',
              'He would say that inequality is only a problem if it wants to be a problem',
              'He would show that the 20th century proved inequality can decline - through taxes, education, and political choices'
            ],
            correctIndex: 2,
            explanation: 'זו הליבה של פיקטי. <strong>r > g אינו חוק טבע - הוא תוצאה של מבנה כלכלי שניתן לשנות.</strong> במאה ה-20, אי-שוויון ירד בזכות מיסים גבוהים על העשירים, השקעה מסיבית בחינוך ציבורי, ומדיניות רווחה. <strong>פיקטי לא טוען שאי-שוויון נעלם לבד - הוא טוען שצריך בחירות פוליטיות פעילות כדי לעכב אותו.</strong> האדישות היא הבחירה שמאפשרת לאי-שוויון לצמוח.',
            explanationEn: 'This is the heart of Piketty. <strong>r > g isn\'t a law of nature - it\'s the result of an economic structure that can be changed.</strong> In the 20th century, inequality declined thanks to high taxes on the wealthy, massive investment in public education, and welfare policy. <strong>Piketty doesn\'t claim that inequality disappears on its own - he claims that active political choices are needed to slow it down.</strong> Indifference is the choice that allows inequality to grow.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 6, title: 'הון ועבודה', titleEn: 'Capital and Labor', thinker: 'סיכום פרק', thinkerEn: 'Chapter Summary', thinkerId: null, xp: 50, isSummary: true, sections: [
          {
            type: 'idea',
            title: 'הון ועבודה', titleEn: 'Capital and Labor',
            content: 'התחלנו את הפרק בשאלה: <strong>מי באמת יוצר את הערך - בעל ההון או העובד?</strong></p><p>עכשיו, אחרי חמישה דיאלוגים, אנחנו רואים שזו לא רק שאלה כלכלית. <strong>זו שאלה על איך החברה מתפקדת - ועל מי באמת מרוויח מהמערכת.</strong>',
            contentEn: 'We began the chapter with a question: <strong>who really creates value - the capital owner or the worker?</strong></p><p>Now, after five dialogues, we see that this isn\'t just an economic question. <strong>It\'s a question about how society functions - and about who really profits from the system.</strong>',
          },
          {
            type: 'source',
            isRecap: true,
            title: 'המסע שעברנו', titleEn: 'The Journey We Traveled',
            quote: '״סמית: הון הוא כלי. ריקרדו: התפוקה השולית פוחתת - ולכן יש סתירה בין הקבוצות. מרקס: ההון משכפל את עצמו, וזו לוגיקה מבנית. פיקטי: r > g - הנתונים מוכיחים.״',
            quoteEn: '"Smith: capital is a tool. Ricardo: marginal productivity diminishes - therefore there is contradiction between groups. Marx: capital reproduces itself, and this is structural logic. Piketty: r > g - the data proves it."',
            attr: 'סיכום פרק 3',
            attrEn: 'Chapter 3 Summary',
            content: '<strong>סמית</strong> הגדיר: הון הוא דברים שאנשים משתמשים בהם כדי לייצר עוד דברים. הוא הון קבוע (מכונות, בניינים) או הון חוזר (חומרי גלם). <strong>הוא בעצם עבודה מוקפאת מן העבר.</strong></p><p><strong>ריקרדו</strong> הראה שני דברים: <strong>חוק התפוקה השולית הפוחתת</strong> (כל עובד נוסף מוסיף פחות), ו<strong>הסתירה המבנית</strong> בין בעלי קרקעות, בעלי הון ועובדים. <strong>כשמישהו מקבל יותר, מישהו אחר מקבל פחות.</strong></p><p><strong>מרקס</strong> העמיק את הניתוח: ההון אינו רק "דבר" - הוא <strong>יחס חברתי</strong>. מי שיש לו אמצעי ייצור, מקבל רווח. מי שאין לו, חייב למכור את עבודתו. <strong>המבנה משכפל את עצמו לאורך דורות.</strong></p><p><strong>פיקטי</strong>, 150 שנה אחרי מרקס, נתן הוכחה אמפירית: על פני 300 שנה, <strong>r > g.</strong> ההון תמיד צמח מהר יותר מהכלכלה. <strong>אי-שוויון אינו מקרי - הוא מבני.</strong>',
            contentEn: '<strong>Smith</strong> defined: capital is things people use to produce more things. It is fixed capital (machines, buildings) or circulating capital (raw materials). <strong>It is essentially frozen labor from the past.</strong></p><p><strong>Ricardo</strong> showed two things: <strong>the law of diminishing marginal returns</strong> (each additional worker adds less), and <strong>the structural contradiction</strong> between landowners, capital owners, and workers. <strong>When someone gets more, someone else gets less.</strong></p><p><strong>Marx</strong> deepened the analysis: capital is not just a "thing" - it is a <strong>social relation</strong>. Those who own means of production receive profit. Those who don\'t, must sell their labor. <strong>The structure reproduces itself across generations.</strong></p><p><strong>Piketty</strong>, 150 years after Marx, provided empirical proof: over 300 years, <strong>r > g.</strong> Capital always grew faster than the economy. <strong>Inequality isn\'t accidental - it\'s structural.</strong>',
          },
          {
            type: 'explanation',
            title: 'מה למדנו בעצם', titleEn: 'What We Actually Learned',
            content: 'הוויכוח על "מי מקבל מה" נראה טכני. אבל הוא לא.</p><p><strong>כל הוגה הציג שלב של אותה בעיה.</strong> סמית הציג את גורמי הייצור. ריקרדו זיהה את הסתירה. מרקס תיאר את המבנה. פיקטי הוכיח את התוצאה.</p><p><strong>יש להם תזה משותפת אחת:</strong> הקפיטליזם, אם משאירים אותו ללא התערבות, מוביל לריכוז הון אצל מעטים. <strong>לא בגלל "אנשים רעים" - בגלל המבנה.</strong></p><p>אבל הם נחלקו על השאלה: <strong>האם זה בסדר?</strong>',
            contentEn: 'The debate over "who gets what" looks technical. But it isn\'t.</p><p><strong>Each thinker presented a stage of the same problem.</strong> Smith presented the factors of production. Ricardo identified the contradiction. Marx described the structure. Piketty proved the outcome.</p><p><strong>They share one common thesis:</strong> capitalism, if left without intervention, leads to the concentration of capital in the hands of the few. <strong>Not because of "bad people" - because of structure.</strong></p><p>But they disagreed on the question: <strong>is this okay?</strong>',
          },
          {
            type: 'depth',
            title: 'השאלה לפרק הבא', titleEn: 'The Question for the Next Chapter',
            content: 'ראינו איך הון ועבודה מתחלקים. ראינו שהחלוקה אינה שווה. <strong>השאלה הבאה היא: האם זה צודק?</strong></p><p>האם אדם שעובד 40 שנה צריך להרוויח פחות מאדם שירש מיליון בגיל 20? האם זו הוגנות? איזו חלוקה תהיה צודקת?</p><p>זו השאלה של פרק 4: <strong>צדק כלכלי.</strong> מאקווינס דרך פארטו ועד רולס - מה הופך חברה לצודקת?',
            contentEn: 'We saw how capital and labor are distributed. We saw that the distribution isn\'t equal. <strong>The next question is: is it just?</strong></p><p>Should a person who works for 40 years earn less than someone who inherited a million at age 20? Is that fair? What distribution would be just?</p><p>This is the question of Chapter 4: <strong>economic justice.</strong> From Aquinas through Pareto to Rawls - what makes a society just?',
          },
          {
            type: 'quiz',
            question: 'מה ראו גם סמית וגם מרקס שערערו עליו השוליסטים בפרק 2?',
            questionEn: 'What did both Smith and Marx believe that the marginalists challenged in Chapter 2?',
            options: [
              'שערך מגיע מעבודה',
              'ששלוש קבוצות (קרקע, הון, עבודה) מתחלקות בהכנסה',
              'שהון מצטבר אצל מעטים'
            ],
            optionsEn: [
              'That value comes from labor',
              'That three groups (land, capital, labor) divide the income',
              'That capital accumulates in the hands of the few'
            ],
            correctIndex: 0,
            explanation: '<strong>גם סמית וגם מרקס האמינו שערך מגיע מעבודה</strong> - הם רק נחלקו על מי מקבל אותו. השוליסטים, ב-1871, הראו שערך מגיע מ<strong>תועלת</strong> של הצרכן, לא מעבודה. אבל בפרק 3 ראינו שגם אם תיאוריית ערך-העבודה נפלה - <strong>השאלה על חלוקה מבנית עדיין רלוונטית, כפי שפיקטי הוכיח 200 שנה אחרי.</strong>',
            explanationEn: '<strong>Both Smith and Marx believed that value comes from labor</strong> - they only disagreed about who receives it. The marginalists, in 1871, showed that value comes from the <strong>utility</strong> of the consumer, not from labor. But in Chapter 3 we saw that even though the labor theory of value fell - <strong>the question about structural distribution is still relevant, as Piketty proved 200 years later.</strong>',
          },
          {
            type: 'quiz',
            question: 'מרקס ופיקטי הגיעו למסקנה דומה - שההון מתרכז אצל מעטים - אבל בכלים שונים. במה הם נבדלים?',
            questionEn: 'Marx and Piketty reached a similar conclusion - that capital concentrates in the hands of the few - but with different tools. How are they different?',
            options: [
              'הם הגיעו לאותה מסקנה בדיוק אותם כלים',
              'מרקס דיבר על מבנה תיאורטי, פיקטי הציג נתונים אמפיריים',
              'פיקטי הפריך את מרקס לחלוטין'
            ],
            optionsEn: [
              'They reached the same conclusion with exactly the same tools',
              'Marx spoke about a theoretical structure, Piketty presented empirical data',
              'Piketty completely refuted Marx'
            ],
            correctIndex: 1,
            explanation: '<strong>מרקס פיתח תיאוריה</strong> מתוך ניתוח לוגי של הקפיטליזם. <strong>פיקטי, 150 שנה אחריו, אסף נתונים אמיתיים</strong> מ-30 מדינות על פני 300 שנה. הוא לא רק טען - הוא הראה. <strong>בגלל זה הספר של פיקטי הצליח לעורר ויכוח גם בקרב מי שדחה את מרקס.</strong> קל לדחות תיאוריה. קשה לדחות נתונים.',
            explanationEn: '<strong>Marx developed a theory</strong> from a logical analysis of capitalism. <strong>Piketty, 150 years later, collected real data</strong> from 30 countries over 300 years. He didn\'t just argue - he showed. <strong>That\'s why Piketty\'s book managed to spark debate even among those who rejected Marx.</strong> It\'s easy to reject a theory. It\'s hard to reject data.',
          },
          {
            type: 'quiz',
            question: 'ריקרדו זיהה סתירה בין שלוש קבוצות - בעלי קרקע, בעלי הון, ועובדים. מרקס פישט את זה לשתי קבוצות בלבד. למה?',
            questionEn: 'Ricardo identified a contradiction between three groups - landowners, capital owners, and workers. Marx simplified it to just two groups. Why?',
            options: [
              'כי מרקס לא הבין את ריקרדו',
              'כי שתי קבוצות פשוט נשמע יותר טוב',
              'כי במאה ה-19, ההון התעשייתי הפך משמעותי יותר מהקרקע - והקרקע איבדה את מרכזיותה'
            ],
            optionsEn: [
              'Because Marx didn\'t understand Ricardo',
              'Because two groups simply sounds better',
              'Because in the 19th century, industrial capital became more significant than land - and land lost its centrality'
            ],
            correctIndex: 2,
            explanation: '<strong>בזמנו של ריקרדו (1817), הקרקע עדיין הייתה גורם ייצור מרכזי</strong> - הכלכלה האנגלית הייתה חקלאית בעיקרה. <strong>כשמרקס כתב ב-1867, המהפכה התעשייתית כבר שינתה הכל.</strong> מפעלים החליפו שדות. <strong>הסיפור האמיתי עבר מבעלי קרקעות לבעלי מפעלים.</strong>',
            explanationEn: '<strong>In Ricardo\'s time (1817), land was still a central factor of production</strong> - the English economy was primarily agricultural. <strong>When Marx wrote in 1867, the industrial revolution had already changed everything.</strong> Factories replaced fields. <strong>The real story moved from landowners to factory owners.</strong>',
          },
          { type: 'quiz_summary' },
        ] },
      ],
    },
    {
        id: 'bonusEcon3',
        title: 'הכלכלה של הבלאק פריידי',
        titleEn: 'The Economics of Black Friday',
        subtitle: 'חמישה רעיונות כלכליים מאחורי יום הקניות הגדול',
        subtitleEn: 'Five economic ideas behind the biggest shopping day',
        isBonus: true,
        subject: "economics",
        xp: 100,
        days: [
          {
            id: 0,
            title: 'הכלכלה של הבלאק פריידי',
            titleEn: 'The Economics of Black Friday',
            thinker: '',
            thinkerEn: '',
            thinkerId: null,
            xp: 0,
            sections: [
              {
                type: 'idea',
                title: 'על מה הפרק הזה?',
                titleEn: 'What Is This Chapter About?',
                content: 'ביום שישי האחרון היה הבלאק פריידי, יום קניות שהתחיל בארצות הברית והפך לתופעה עולמית. לפי נתוני Adobe, בבלאק פריידי 2026 הוציאו האמריקאים כ-13.1 מיליארד דולר בקניות אונליין ביום אחד, שיא של כל הזמנים. עכשיו, כשהמבצעים מאחורינו, אפשר לשאול בקור רוח: <strong>האם קיבלנו ערך, או רק הרגשנו שקיבלנו?</strong>\n\nהפרק הזה לא ילמד אתכם מה לקנות. הוא ישתמש ביום הקניות כעדשה ל<strong>חמישה רעיונות כלכליים גדולים</strong> על הדרך שבה אנחנו מחליטים איך להוציא כסף.',
                contentEn: 'Last Friday was Black Friday, a shopping day that began in the United States and became a global phenomenon. According to Adobe, on Black Friday 2026 Americans spent about $13.1 billion shopping online in a single day, an all-time record. Now that the sales are behind us, we can ask in cold blood: <strong>did we get value, or did we only feel that we did?</strong>\n\nThis chapter will not teach you what to buy. It uses the shopping day as a lens on <strong>five big economic ideas</strong> about how we make decisions with money.',
              },
              {
                type: 'explanation',
                title: 'מה נחקור?',
                titleEn: 'What Will We Explore?',
                content: '• אדם סמית\': למה בכלל יש מבצעים? • וובלן: האם אנחנו קונים כדי להשתמש או כדי להראות? • גלברייט: מי קובע מה אנחנו רוצים? • ת\'יילר: למה "50% הנחה" מרגיש כמו ניצחון? • סיימון: למה אי אפשר באמת להשוות הכול?\n\nבסוף הפרק תהיה לכם דרך לבדוק, לפני הקנייה הבאה, <strong>אם מה שנראה כמו עסקה הוא עסקה</strong>.',
                contentEn: '• Adam Smith: Why are there sales at all? • Veblen: Do we buy to use or to show? • Galbraith: Who decides what we want? • Thaler: Why does "50% off" feel like a victory? • Simon: Why can\'t we really compare everything?\n\nBy the end of the chapter, you will have a way to check, before your next purchase, <strong>whether something that looks like a deal really is one</strong>.',
              }
            ]
          },
          {
            id: 1,
            title: 'אדם סמית\': למה בכלל יש מבצעים?',
            titleEn: 'Adam Smith: Why Are There Sales at All?',
            thinker: 'אדם סמית\'',
            thinkerEn: 'Adam Smith',
            thinkerId: 'smith',
            xp: 50,
            sections: [
              {
                type: 'idea',
                title: 'הרעיון של היום',
                titleEn: 'Today\'s Idea',
                content: 'בימים האחרונים חנויות הציעו הנחות של עשרות אחוזים. לפני שנשאל אם הן היו אמיתיות, נשאל שאלה בסיסית יותר: למה מישהו מוכן להוריד מחיר בכלל?\n\nאדם סמית\', הכלכלן הסקוטי שנחשב לאבי הכלכלה המודרנית, טען שהתשובה מתחילה בשאלה אחת: <strong>את מי כל המערכת הזאת משרתת?</strong>',
                contentEn: 'In recent days, stores offered discounts of tens of percent. Before we ask whether they were real, let\'s ask a more basic question: why would anyone be willing to lower a price at all?\n\nAdam Smith, the Scottish economist regarded as the father of modern economics, argued that the answer begins with one question: <strong>whom does this whole system serve?</strong>',
              },
              {
                type: 'source',
                title: 'קטע מקור',
                titleEn: 'Source Passage',
                quote: '"הצריכה היא התכלית היחידה של כל ייצור; ואת טובת היצרן יש לשקול רק במידה שהיא נחוצה לקידום טובת הצרכן."',
                quoteEn: '"Consumption is the sole end and purpose of all production; and the interest of the producer ought to be attended to, only so far as it may be necessary for promoting that of the consumer."',
                attr: 'אדם סמית\', "עושר העמים", 1776, ספר רביעי, פרק 8',
                attrEn: 'Adam Smith, The Wealth of Nations, 1776, Book IV, Chapter 8',
              },
              {
                type: 'explanation',
                title: 'הסבר',
                titleEn: 'Explanation',
                content: 'לפני סמית\' רווחה גישה שנקראת <strong>מרקנטיליזם</strong>: עושרה של מדינה נמדד בכמות הזהב שהיא צוברת, ולכן כדאי לעודד ייצוא ולהגביל יבוא. סמית\' הפך את הסדר. לדעתו <strong>הייצור הוא רק אמצעי</strong>, והמטרה היא שאנשים יוכלו לצרוך ולחיות טוב יותר. הרעיון נשמע מובן מאליו היום, אבל הוא היה מהפכני. אם המטרה היא הצרכן, הכלכלה אינה משחק של מדינות שמתחרות על זהב, אלא דרך שבה אנשים רגילים משפרים את חייהם.\n\nמכאן התחרות. כשכמה מוכרים רוצים את אותו קונה, <strong>מי שלא יוריד מחיר יאבד אותו</strong>. הקונה נהנה, אף שאיש לא התכוון לטובתו. זה מה שסמית\' כינה, במקום אחר, "<strong>היד הנעלמה</strong>": התנהגות שמונעת מאינטרס אישי מייצרת תוצאה שמועילה לכולם, בלי שאיש תכנן אותה. סמית\' כתב שאנחנו לא מצפים לארוחת הערב מרחמיו של הקצב, אלא מדאגתו לאינטרס של עצמו.\n\nבמובן הזה, יום הקניות הגדול מדגים את סמית\' יפה: חנויות נלחמות על הכסף שלנו, והמחירים נלחצים כלפי מטה.\n\nויש כאן עוד נקודה של סמית\': <strong>המחיר אינו מספר שרירותי</strong>. מוכר שמבקש יותר מדי נשאר עם מלאי, ומוכר שמבקש פחות מדי מפסיד כסף. התחרות היא שמכוונת אותו למחיר שמשקף את העלות ואת הביקוש.',
                contentEn: 'Before Smith, a view called <strong>mercantilism</strong> prevailed: a country\'s wealth was measured by the amount of gold it accumulated, so it made sense to encourage exports and restrict imports. Smith reversed the order. In his view, <strong>production is only a means</strong>, and the goal is for people to be able to consume and live better. The idea sounds obvious today, but it was revolutionary. If the goal is the consumer, then the economy is not a game of countries competing for gold, but a way for ordinary people to improve their lives.\n\nFrom here comes competition. When several sellers want the same buyer, <strong>the one who does not lower his price will lose him</strong>. The buyer benefits, even though no one intended his good. This is what Smith called, elsewhere, "<strong>the invisible hand</strong>": behavior driven by self-interest produces an outcome that benefits everyone, without anyone planning it. Smith wrote that we do not expect our dinner from the benevolence of the butcher, but from his regard to his own interest.\n\nIn this sense, the big shopping day illustrates Smith nicely: stores fight for our money, and prices are pushed down.\n\nAnd here is another point from Smith: <strong>a price is not an arbitrary number</strong>. A seller who asks too much is left with unsold stock, and a seller who asks too little loses money. Competition is what steers him to a price that reflects cost and demand.',
              },
              {
                type: 'depth',
                title: 'העומק שמאחורי הרעיון',
                titleEn: 'The Depth Behind the Idea',
                content: 'אבל סמית\' לא היה תמים. הוא כתב שאנשים מאותו מקצוע כמעט אף פעם לא נפגשים, אפילו לבידור, בלי ששיחתם תסתיים בקנוניה נגד הציבור או בתחבולה להעלאת מחירים. כלומר, <strong>תחרות אינה מובטחת</strong>: מוכרים מנסים להימנע ממנה, ולכן גם מדינות מחוקקות נגד קרטלים. סמית\' ראה בכך תפקיד לחוק, ולא רק לשוק. וגם מבצע אינו רק תחרות על מחיר: הוא כלי שמשכנע אותנו להיכנס לחנות מסוימת, ושם נקנים עוד כמה דברים בדרך.\n\nויש שאלה פתוחה יותר. <strong>סמית\' הניח שהקונה יודע מה הוא רוצה ומה מחיר הוגן</strong>. לדוגמה, האם אנחנו באמת יודעים מה המחיר ה"רגיל" של מוצר שאנחנו עומדים לקנות? ההוגים הבאים בפרק יערערו על ההנחה הזאת.\n\nבדיאלוג הבא נפגוש את וובלן, שיטען שלא תמיד קונים כדי להשתמש במוצר.',
                contentEn: 'But Smith was not naive. He wrote that people of the same trade seldom meet together, even for merriment and diversion, without the conversation ending in a conspiracy against the public or in some contrivance to raise prices. In other words, <strong>competition is not guaranteed</strong>: sellers try to avoid it, which is why states also legislate against cartels. Smith saw in this a role for the law, and not only for the market. And a sale is not only competition on price: it is a tool that persuades us to enter a particular store, where a few more things get bought on the way.\n\nAnd there is a more open question. <strong>Smith assumed that the buyer knows what he wants and what a fair price is</strong>. For example, do we really know what the "regular" price is of a product we are about to buy? The thinkers who come next in this chapter will challenge that assumption.\n\nIn the next dialogue we will meet Veblen, who will argue that we do not always buy in order to use the product.',
              },
              {
                type: 'quiz',
                question: 'לפי סמית\', מהי התכלית של הייצור?',
                questionEn: 'According to Smith, what is the purpose of production?',
                options: ['צבירה של כמה שיותר זהב וכסף בתוך המדינה', 'צריכה ורווחת הצרכן', 'רווחי היצרנים'],
                optionsEn: ['Accumulating as much gold and silver in the country as possible', 'Consumption and the consumer\'s well-being', 'The producers\' profits'],
                correctIndex: 1,
                explanation: 'לפי סמית\', הייצור הוא אמצעי, והמטרה היא שהצרכן יחיה טוב יותר.',
                explanationEn: 'According to Smith, production is a means, and the goal is for the consumer to live better.',
              },
              {
                type: 'quiz',
                question: 'איך תחרות בין מוכרים משרתת את הקונה?',
                questionEn: 'How does competition between sellers serve the buyer?',
                options: ['מוכרים מורידים מחיר כדי לא לאבד קונים', 'הממשלה קובעת את המחירים', 'מוכרים מתאמים ביניהם מחירים כדי לשמור על יציבות בשוק'],
                optionsEn: ['Sellers lower prices so as not to lose buyers', 'The government sets the prices', 'Sellers coordinate prices among themselves to keep the market stable'],
                correctIndex: 0,
                explanation: 'כשכמה מוכרים רוצים את אותו קונה, הם נאלצים להוריד מחיר, והקונה מרוויח.',
                explanationEn: 'When several sellers want the same buyer, they are forced to lower prices, and the buyer gains.',
              },
              {
                type: 'quiz',
                question: 'מה הזהיר סמית\' לגבי מוכרים?',
                questionEn: 'What did Smith warn about regarding sellers?',
                options: ['שהם לא מבינים מה הצרכנים באמת צריכים ורוצים', 'שתחרות תמיד פוגעת בהם', 'שהם נוטים להתאגד כדי להעלות מחירים'],
                optionsEn: ['That they do not understand what consumers really need and want', 'That competition always harms them', 'That they tend to band together to raise prices'],
                correctIndex: 2,
                explanation: 'סמית\' ידע שמוכרים מעדיפים להימנע מתחרות, ולכן התחרות אינה מובטחת מאליה.',
                explanationEn: 'Smith knew that sellers prefer to avoid competition, so competition is not guaranteed on its own.',
              },
              { type: 'quiz_summary' }
            ]
          },
          {
            id: 2,
            title: 'וובלן: האם אנחנו קונים כדי להשתמש או כדי להראות?',
            titleEn: 'Veblen: Do We Buy to Use or to Show?',
            thinker: 'תורסטיין וובלן',
            thinkerEn: 'Thorstein Veblen',
            thinkerId: 'veblen',
            xp: 50,
            sections: [
              {
                type: 'idea',
                title: 'הרעיון של היום',
                titleEn: 'Today\'s Idea',
                content: 'סמית\' ראה בצרכן מי שקונה מה שהוא צריך. תורסטיין וובלן, כלכלן וסוציולוג אמריקאי, שאל שאלה מטרידה יותר: <strong>מה אם חלק מהקנייה אינו נועד לשימוש בכלל, אלא כדי שיראו אותנו?</strong>',
                contentEn: 'Smith saw the consumer as someone who buys what he needs. Thorstein Veblen, an American economist and sociologist, asked a more troubling question: <strong>what if part of our buying is not meant for use at all, but so that we will be seen?</strong>',
              },
              {
                type: 'source',
                title: 'קטע מקור',
                titleEn: 'Source Passage',
                quote: '"כדי לזכות בהערכת הזולת ולשמור עליה, אין די בכך שיהיה לאדם עושר או כוח. העושר או הכוח צריכים להיות מוצגים לראווה, שכן הערכה ניתנת רק על סמך ראיות."',
                quoteEn: '"In order to gain and to hold the esteem of men it is not sufficient merely to possess wealth or power. The wealth or power must be put in evidence, for esteem is awarded only on evidence."',
                attr: 'תורסטיין וובלן, "תורת המעמד הפנוי", 1899',
                attrEn: 'Thorstein Veblen, The Theory of the Leisure Class, 1899',
              },
              {
                type: 'explanation',
                title: 'הסבר',
                titleEn: 'Explanation',
                content: 'וובלן טבע את המושג "<strong>צריכה ראוותנית</strong>": קנייה של דברים יקרים בעיקר כדי לסמן מעמד. שעון, תיק או נעליים עושים גם עבודה מעשית, אבל חלק מהמחיר משלמים על המסר שהם משדרים. זה לא תמיד מודע. רוב האנשים לא אומרים לעצמם "אקנה כדי להרשים", אלא פשוט מרגישים שמוצר מסוים "מתאים להם".\n\nוובלן כתב בסוף המאה ה-19, בתקופה שבה משפחות עשירות באמריקה בנו אחוזות וערכו נשפים מפוארים. הוא ראה בכך <strong>מערכת סימנים</strong>: מי שמבזבז בלי צורך מוכיח שאינו חייב לחסוך.\n\nכלכלנים שבאו אחריו קראו "<strong>מוצר וובלן</strong>" למוצר שהביקוש אליו עולה כשהמחיר עולה. זה מנוגד לחוק הביקוש הרגיל, שלפיו מחיר גבוה יותר מקטין את הקנייה. כאן <strong>המחיר הגבוה הוא חלק מהערך</strong>: הוא מה שמוכיח שהמוצר נדיר. כך אפשר להבין גם מוצר שמוכרים אותו בכוונה בכמות מוגבלת: המחסור הוא חלק מהמסר.\n\nמה זה אומר על הנחות? במוצרים רגילים הנחה מושכת קונים. אבל במוצר שנקנה כדי לסמן מעמד, <strong>הנחה עלולה לפגוע בו</strong>: ככל שהוא נגיש ליותר אנשים, הוא מסמן פחות. חלק ממותגי היוקרה נמנעים לכן ממבצעים.\n\nומה לגבי כולנו? גם בקנייה רגילה, חלק מהתענוג הוא לספר לחברים שמצאנו עסקה, לפרסם את הקנייה או לפתוח חבילה מול המצלמה. ההנחה עצמה הופכת לסיפור שמעניק לנו <strong>מעמד של קונה חכם</strong>, ולפעמים חשוב לנו לא פחות מהמוצר.',
                contentEn: 'Veblen coined the term "<strong>conspicuous consumption</strong>": buying expensive things mainly in order to signal status. A watch, a bag or shoes also do practical work, but part of the price pays for the message they send. This is not always conscious. Most people do not tell themselves "I\'ll buy this to impress," but simply feel that a certain product "suits them."\n\nVeblen wrote at the end of the nineteenth century, at a time when wealthy families in America built mansions and held lavish balls. He saw in this <strong>a system of signs</strong>: whoever spends without need proves that he does not have to save.\n\nEconomists who came after him called a "<strong>Veblen good</strong>" a product whose demand rises as its price rises. This contradicts the usual law of demand, according to which a higher price reduces buying. Here <strong>the high price is part of the value</strong>: it is what proves that the product is rare. This also helps us understand a product that is deliberately sold in limited quantities: the scarcity is part of the message.\n\nWhat does this mean for discounts? For ordinary goods, a discount attracts buyers. But for a product bought to signal status, <strong>a discount may hurt it</strong>: the more people can reach it, the less it signals. This is why some luxury brands avoid sales.\n\nAnd what about the rest of us? Even in ordinary shopping, part of the pleasure is telling friends that we found a deal, posting the purchase, or opening a package in front of the camera. The discount itself becomes a story that gives us <strong>the status of a smart shopper</strong>, and sometimes it matters to us no less than the product.',
              },
              {
                type: 'depth',
                title: 'העומק שמאחורי הרעיון',
                titleEn: 'The Depth Behind the Idea',
                content: 'וובלן כתב בנימה ביקורתית וקצת סאטירית, והטענה שלו קשה למדידה. נראה שהיא חזקה במיוחד במוצרים שרואים אותם בפומבי, כמו בגדים ורכב, ופחות במוצרים שנשארים בבית.\n\nאבל השאלה שהוא השאיר חשובה, והיא רלוונטית במיוחד בעידן הרשתות: <strong>כמה ממה שאנחנו קונים נועד לעיניים של אחרים?</strong> וכשאנחנו מרגישים שמצאנו עסקה, האם זה בגלל המוצר, או בגלל מה שהוא יגיד עלינו? וובלן עצמו לא הציע חוק, אלא מבט: לפעמים שווה לשאול מי אמור לראות את מה שקנינו.\n\nבדיאלוג הבא נשאל שאלה מוקדמת עוד יותר: מאיפה מגיעים הרצונות עצמם. גלברייט יטען שלא תמיד מאיתנו.',
                contentEn: 'Veblen wrote in a critical and somewhat satirical tone, and his claim is hard to measure. It seems especially strong for products that are seen in public, such as clothes and cars, and less so for products that stay at home.\n\nBut the question he left behind is important, and especially relevant in the age of social networks: <strong>how much of what we buy is meant for the eyes of others?</strong> And when we feel we found a deal, is it because of the product, or because of what it will say about us? Veblen himself did not offer a law, but a way of looking: sometimes it is worth asking who is supposed to see what we bought.\n\nIn the next dialogue we will ask an even earlier question: where do wants themselves come from. Galbraith will argue that they do not always come from us.',
              },
              {
                type: 'quiz',
                question: 'מהי "צריכה ראוותנית"?',
                questionEn: 'What is "conspicuous consumption"?',
                options: ['קנייה כדי לחסוך כסף', 'קנייה של מוצרים שימושיים בלבד, שיש בהם צורך בחיי היומיום', 'קנייה בעיקר כדי לסמן מעמד'],
                optionsEn: ['Buying in order to save money', 'Buying only products that are truly useful in everyday life', 'Buying mainly in order to signal status'],
                correctIndex: 2,
                explanation: 'צריכה ראוותנית היא קנייה שחלק גדול מערכה הוא המסר שהיא משדרת לאחרים.',
                explanationEn: 'Conspicuous consumption is buying in which a large part of the value is the message it sends to others.',
              },
              {
                type: 'quiz',
                question: 'למה הנחה עלולה לפגוע במוצר יוקרה?',
                questionEn: 'Why might a discount hurt a luxury product?',
                options: ['כי המוכר מרוויח פחות', 'כי ככל שהמוצר נגיש ליותר אנשים, הוא מסמן פחות מעמד', 'כי הקונים לא אוהבים מבצעים'],
                optionsEn: ['Because the seller earns less', 'Because the more people can reach the product, the less status it signals', 'Because buyers do not like sales'],
                correctIndex: 1,
                explanation: 'כשהערך של המוצר הוא חלקית בנדירותו, הנחה שמרחיבה את מעגל הקונים מחלישה אותו.',
                explanationEn: 'When part of a product\'s value is its rarity, a discount that widens the circle of buyers weakens it.',
              },
              {
                type: 'quiz',
                question: 'מהו "מוצר וובלן"?',
                questionEn: 'What is a "Veblen good"?',
                options: ['מוצר שהביקוש אליו עולה כשהמחיר עולה', 'מוצר שהמחיר שלו לא משתנה', 'מוצר שנמכר רק בחנויות יוקרה, במחיר שהמותג קובע מראש'],
                optionsEn: ['A product whose demand rises as its price rises', 'A product whose price does not change', 'A product sold only in luxury stores, at a price set by the brand'],
                correctIndex: 0,
                explanation: 'במוצר וובלן המחיר הגבוה הוא חלק מהערך, ולכן ביקוש יכול לעלות יחד איתו.',
                explanationEn: 'For a Veblen good the high price is part of the value, so demand can rise along with it.',
              },
              { type: 'quiz_summary' }
            ]
          },
          {
            id: 3,
            title: 'גלברייט: מי קובע מה אנחנו רוצים?',
            titleEn: 'Galbraith: Who Decides What We Want?',
            thinker: 'ג\'ון קנת\' גלברייט',
            thinkerEn: 'John Kenneth Galbraith',
            thinkerId: 'galbraith',
            xp: 50,
            sections: [
              {
                type: 'idea',
                title: 'הרעיון של היום',
                titleEn: 'Today\'s Idea',
                content: 'עד עכשיו הנחנו שאנחנו יודעים מה אנחנו רוצים, והשאלה היא רק כמה זה עולה ומה זה אומר עלינו. ג\'ון קנת\' גלברייט, כלכלן אמריקאי ממוצא קנדי, שאל שאלה מוקדמת יותר: <strong>מאיפה מגיעים הרצונות עצמם?</strong>',
                contentEn: 'Until now we assumed that we know what we want, and that the only question is how much it costs and what it says about us. John Kenneth Galbraith, an American economist of Canadian origin, asked an earlier question: <strong>where do wants themselves come from?</strong>',
              },
              {
                type: 'source',
                title: 'קטע מקור',
                titleEn: 'Source Passage',
                quote: '"ככל שחברה נעשית אמידה יותר, הרצונות נוצרים יותר ויותר על ידי התהליך שבו הם מסופקים."',
                quoteEn: '"As a society becomes increasingly affluent, wants are increasingly created by the process by which they are satisfied."',
                attr: 'ג\'ון קנת\' גלברייט, "החברה האמידה", 1958, פרק 11, "אפקט התלות"',
                attrEn: 'John Kenneth Galbraith, The Affluent Society, 1958, Ch. 11, "The Dependence Effect"',
              },
              {
                type: 'explanation',
                title: 'הסבר',
                titleEn: 'Explanation',
                content: 'גלברייט קרא לזה "<strong>אפקט התלות</strong>": רצונות שתלויים בייצור שמספק אותם. אדם רעב לא צריך פרסומת כדי לרצות אוכל. אבל כשהצרכים הבסיסיים מסופקים, והבית כבר מלא, חלק גדול מהרצונות החדשים נולדים בדיוק מהפרסום, מהמודעה ומההצעה.\n\nגלברייט כתב בשנות החמישים, כשהפרסום בטלוויזיה היה חדש ומבהיל. הוא טען שכשחברה מפסיקה לדאוג לצרכים בסיסיים, <strong>היא צריכה להמציא רצונות חדשים כדי להמשיך לצמוח</strong>, ושהמשק תלוי בכך שנמשיך לרצות עוד.\n\nעכשיו תחשבו על שבוע של מבצעים. מיילים, באנרים, ספירות לאחור והודעות "הזדמנות אחרונה". ייתכן שלא חשבנו על טלוויזיה חדשה עד שראינו את המודעה. <strong>הרצון הגיע יחד עם ההצעה, ולא לפניה.</strong> המבצע מוסיף שכבה נוספת: <strong>הוא יוצר דחיפות</strong>. הרצון כבר אינו "אולי יום אחד", אלא "עכשיו, עד חצות".\n\nמכאן הגיע גלברייט למסקנה רחבה: אם חלק מהרצונות נוצרים על ידי הייצור עצמו, אי אפשר למדוד הצלחה כלכלית רק בכמות הסחורה שנמכרה ובמספר הקניות שנעשו. הוא התלונן על חברה <strong>עשירה בסחורות פרטיות ועניה בשירותים ציבוריים</strong>, כמו חינוך ותשתיות. לדעתו, חברה שמוכנה לקנות עוד מכשיר חדש אבל מהססת לממן בית ספר טוב, סדר העדיפויות שלה הוא בחלקו תוצר של פרסום.',
                contentEn: 'Galbraith called this "<strong>the dependence effect</strong>": wants that depend on the production that satisfies them. A hungry person does not need an advertisement to want food. But once basic needs are met, and the house is already full, a large share of new wants are born precisely from the advertising, the ad and the offer.\n\nGalbraith wrote in the 1950s, when television advertising was new and startling. He argued that when a society stops worrying about basic needs, <strong>it has to invent new wants in order to keep growing</strong>, and that the economy depends on our continuing to want more.\n\nNow think about a week of sales. Emails, banners, countdowns and "last chance" messages. It is possible that we did not think about a new television until we saw the ad. <strong>The want came together with the offer, not before it.</strong> The sale adds another layer: <strong>it creates urgency</strong>. The want is no longer "maybe someday," but "now, until midnight."\n\nFrom here Galbraith reached a broad conclusion: if some wants are created by production itself, economic success cannot be measured only by the amount of goods sold and the number of purchases made. He complained about a society <strong>rich in private goods and poor in public services</strong>, such as education and infrastructure. In his view, a society that is willing to buy another new gadget but hesitates to fund a good school has priorities that are, in part, a product of advertising.',
              },
              {
                type: 'depth',
                title: 'העומק שמאחורי הרעיון',
                titleEn: 'The Depth Behind the Idea',
                content: 'פרידריך האייק, כלכלן אוסטרי ויריב אידאולוגי של גלברייט, השיב בביקורת מפורסמת. לטענתו, העובדה שרצון נוצר בתהליך חברתי <strong>אינה הופכת אותו לפחות אמיתי</strong>. גם הטעם שלנו במוזיקה או באמנות נוצר בתרבות, ואיש לא יטען שהוא מזויף. לדעת האייק, אם נתייחס לכל רצון שנוצר מחוץ לנו כרצון לא אמיתי, נצטרך להכחיש כמעט כל רצון שיש לבני אדם.\n\nגם גלברייט עצמו לא טען שהצרכנים טיפשים. הוא טען שהמערכת מייצרת צורך שאנחנו אחר כך מתייחסים אליו כאילו נולד איתנו.\n\nבין השניים נשארת שאלה פתוחה: <strong>איפה עובר הגבול בין השפעה לבין יצירת רצון?</strong> ואם אנחנו יכולים לסרב, כמה באמת חופשיים לסרב כשהמסר מגיע אלינו כל היום, בטלפון, בתיבת המייל ובדרך לעבודה?\n\nבדיאלוג הבא ת\'יילר ייכנס לראש של הקונה ויסביר למה הנחה מרגישה כמו ניצחון.',
                contentEn: 'Friedrich Hayek, an Austrian economist and an ideological rival of Galbraith, responded with a famous critique. In his view, the fact that a want is created in a social process <strong>does not make it any less real</strong>. Our taste in music or art is also created in a culture, and no one would claim it is fake. In Hayek\'s view, if we treat every want that is formed outside us as an unreal want, we would have to deny almost every want that human beings have.\n\nGalbraith himself also did not claim that consumers are stupid. He claimed that the system produces a need that we then treat as though we were born with it.\n\nBetween the two, an open question remains: <strong>where is the line between influencing a want and creating one?</strong> And if we can refuse, how free are we really to refuse when the message reaches us all day, on the phone, in the inbox and on the way to work?\n\nIn the next dialogue, Thaler will enter the buyer\'s head and explain why a discount feels like a victory.',
              },
              {
                type: 'quiz',
                question: 'מהו "אפקט התלות" אצל גלברייט?',
                questionEn: 'What is the "dependence effect" in Galbraith?',
                options: ['רצונות שנוצרים על ידי התהליך שמספק אותם', 'תלות של יצרנים בצרכנים, שקובעים מה ייוצר בסופו של דבר', 'תלות של מדינות זו בזו'],
                optionsEn: ['Wants created by the process that satisfies them', 'Producers\' dependence on consumers, who decide what will be produced', 'Countries\' dependence on one another'],
                correctIndex: 0,
                explanation: 'לפי גלברייט, כשהחברה עשירה, חלק מהרצונות נוצרים על ידי הייצור והפרסום עצמם.',
                explanationEn: 'According to Galbraith, when a society is affluent, some wants are created by production and advertising themselves.',
              },
              {
                type: 'quiz',
                question: 'איזו דוגמה מתאימה ביותר לאפקט התלות?',
                questionEn: 'Which example best fits the dependence effect?',
                options: ['אדם קונה אוכל כי הוא רעב', 'אדם קונה מטרייה כי פתאום מתחיל לרדת גשם בדרך לעבודה', 'אדם קונה מוצר שלא חשב עליו עד שראה פרסומת'],
                optionsEn: ['A person buys food because he is hungry', 'A person buys an umbrella because it suddenly starts raining on the way to work', 'A person buys a product he had not thought about until he saw an ad'],
                correctIndex: 2,
                explanation: 'הרצון הופיע בעקבות ההצעה ולא לפניה, וזה בדיוק מה שגלברייט תיאר.',
                explanationEn: 'The want appeared following the offer and not before it, which is exactly what Galbraith described.',
              },
              {
                type: 'quiz',
                question: 'מהי הביקורת של האייק על גלברייט?',
                questionEn: 'What is Hayek\'s criticism of Galbraith?',
                options: ['שפרסום אסור בחוק', 'שמקור חברתי של רצון אינו הופך אותו לפחות אמיתי', 'שאנשים אינם מושפעים מפרסום'],
                optionsEn: ['That advertising is illegal', 'That a social origin of a want does not make it any less real', 'That people are not influenced by advertising'],
                correctIndex: 1,
                explanation: 'האייק טען שגם רצונות שנוצרו בתרבות, כמו טעם באמנות, הם אמיתיים.',
                explanationEn: 'Hayek argued that wants created in a culture, such as taste in art, are also real.',
              },
              { type: 'quiz_summary' }
            ]
          },
          {
            id: 4,
            title: 'ת\'יילר: למה "50% הנחה" מרגיש כמו ניצחון?',
            titleEn: 'Thaler: Why Does "50% Off" Feel Like a Victory?',
            thinker: 'ריצ\'רד ת\'יילר',
            thinkerEn: 'Richard Thaler',
            thinkerId: 'thaler',
            xp: 50,
            sections: [
              {
                type: 'idea',
                title: 'הרעיון של היום',
                titleEn: 'Today\'s Idea',
                content: 'הרצון נוצר, והמחיר מוצג. עכשיו נשאל מה קורה בראש ברגע שאנחנו מחליטים אם עסקה טובה. ריצ\'רד ת\'יילר, כלכלן אמריקאי וזוכה פרס נובל לכלכלה ב-2017, בנה על כך תיאוריה שלמה.',
                contentEn: 'The want is created, and the price is displayed. Now let\'s ask what happens in the head at the moment we decide whether a deal is good. Richard Thaler, an American economist and winner of the 2017 Nobel Prize in Economics, built an entire theory on this.',
              },
              {
                type: 'source',
                title: 'קטע מקור',
                titleEn: 'Source Passage',
                quote: '"מפותח כאן מודל חדש של התנהגות צרכנים, המשלב פסיכולוגיה קוגניטיבית וכלכלה מיקרו."',
                quoteEn: '"A new model of consumer behavior is developed using a hybrid of cognitive psychology and microeconomics."',
                attr: 'ריצ\'רד ת\'יילר, "חשבונאות מנטלית ובחירת צרכנים", 1985',
                attrEn: 'Richard Thaler, "Mental Accounting and Consumer Choice," 1985',
              },
              {
                type: 'explanation',
                title: 'הסבר',
                titleEn: 'Explanation',
                content: 'לפי הכלכלה הקלאסית, קונה שואל שאלה אחת: האם המוצר שווה לי יותר ממה שהוא עולה? ת\'יילר הוסיף שאלה שנייה. מה ההפרש בין המחיר ששילמתי למחיר ש"אמור" להיות? את ההפרש הזה הוא קרא "<strong>תועלת עסקה</strong>": ההנאה, או הכאב, שבעסקה עצמה.\n\nבניסוי מפורסם שלו, שבו שאלו אנשים על בירה קרה בחוף, הם היו מוכנים לשלם יותר על אותה בירה בחוף כשהיא נקנתה ממלון יוקרתי מאשר ממכולת קטנה ומוזנחת. הבירה זהה, ו<strong>המחיר ה"הוגן" בראש השתנה</strong>. ת\'יילר הסביר: במלון אנחנו מצפים למחיר גבוה, ולכן הוא כואב פחות. במכולת אותו מחיר מרגיש כמו עוול.\n\nעכשיו נחזור להנחות. "היה 400, עכשיו 200" יוצר <strong>מחיר ייחוס</strong> גבוה, ומולו ההנחה נראית ענקית. אנחנו מרגישים שניצחנו, גם אם המוצר שווה לנו 200 בלבד, ואולי גם בלי לבדוק אם המחיר "הקודם" היה אמיתי. הנחה של 50% על מוצר שלא תכננו לקנות עדיין מרגישה כמו רווח, אף שבפועל הוצאנו כסף שלא התכוונו להוציא. <strong>ההרגשה היא של חיסכון, והחשבון בבנק מספר סיפור אחר.</strong>',
                contentEn: 'According to classical economics, a buyer asks one question: is the product worth more to me than what it costs? Thaler added a second question. What is the difference between the price I paid and the price that "should" be? He called this difference "<strong>transaction utility</strong>": the pleasure, or the pain, in the deal itself.\n\nIn a famous experiment of his, in which people were asked about a cold beer on the beach, they were willing to pay more for the same beer when it was bought from a fancy resort hotel than from a small, run-down grocery store. The beer is the same, and <strong>the "fair" price in the head changed</strong>. Thaler explained: at the hotel we expect a high price, so it hurts less. At the grocery store the same price feels like an injustice.\n\nNow back to discounts. "Was 400, now 200" creates a high <strong>reference price</strong>, and against it the discount looks huge. We feel that we won, even if the product is worth only 200 to us, and perhaps even without checking whether the "previous" price was real. A 50% discount on a product we did not plan to buy still feels like a gain, even though in practice we spent money we had not intended to spend. <strong>The feeling is one of saving, and the bank account tells a different story.</strong>',
              },
              {
                type: 'depth',
                title: 'העומק שמאחורי הרעיון',
                titleEn: 'The Depth Behind the Idea',
                content: 'ובדיוק כאן יש בעיה. ארגון הצרכנים הבריטי Which? עקב ב-2023 אחרי 227 מוצרים בשבועיים של בלאק פריידי, ומצא ש-<strong>92% מהמבצעים היו באותו מחיר או זולים יותר במועדים אחרים בשנה</strong>. זה מחקר בריטי אחד, אבל הוא מראה שהמחיר "הקודם" לא תמיד אמיתי.\n\nת\'יילר גם תיאר "<strong>חשבונאות מנטלית</strong>", שהוא רעיון פשוט וחזק: אנחנו מחלקים כסף לחשבונות בראש, ו"כסף שחסכנו בהנחה" מרגיש כמו כסף חינם, אז מוציאים אותו על עוד קנייה. לכן אנשים נוטים להוציא בקלות רבה יותר כסף שקיבלו כמתנה או כבונוס מכסף שהרוויחו בעבודה, אף שהכסף זהה. זו אינה חולשת אופי, אלא אופן העבודה הרגיל של המוח.\n\nמה עושים? <strong>בודקים היסטוריית מחיר לפני הקנייה</strong>, ומשווים בין המחיר הסופי למחיר הרגיל שבדקנו בעצמנו, ולא למחיר שהחנות מציגה כ"קודם". ההנחה אולי אמיתית, ואולי לא. גם הממצאים של ת\'יילר חזקים בניסויים, אבל קשה לדעת כמה הם משפיעים על כל קנייה אמיתית.\n\nבדיאלוג האחרון סיימון יסביר למה קשה לנו לבדוק, ומה אפשר לעשות בקשר לזה.',
                contentEn: 'And right here lies a problem. The British consumer organization Which? tracked 227 products in 2023 during the two weeks of Black Friday, and found that <strong>92% of the deals were the same price or cheaper at other times of the year</strong>. This is one British study, but it shows that the "previous" price is not always real.\n\nThaler also described "<strong>mental accounting</strong>," a simple and powerful idea: we divide money into accounts in our heads, and "money we saved on a discount" feels like free money, so we spend it on another purchase. This is why people tend to spend money they received as a gift or a bonus more easily than money they earned at work, even though the money is the same. This is not a weakness of character, but the normal way the mind works.\n\nWhat do we do? <strong>We check the price history before buying</strong>, and compare the final price to the regular price we checked ourselves, and not to the price the store presents as "previous." The discount may be real, and may not. Thaler\'s findings are also strong in experiments, but it is hard to know how much they affect every real purchase.\n\nIn the final dialogue, Simon will explain why it is hard for us to check, and what can be done about it.',
              },
              {
                type: 'quiz',
                question: 'מהי "תועלת עסקה" אצל ת\'יילר?',
                questionEn: 'What is "transaction utility" in Thaler?',
                options: ['הערך של המוצר בשימוש', 'ההנאה מהעסקה עצמה: ההפרש בין המחיר ששילמנו למחיר הייחוס שבראש', 'הרווח של המוכר'],
                optionsEn: ['The value of the product in use', 'The pleasure of the deal itself: the difference between the price we paid and the reference price in our head', 'The seller\'s profit'],
                correctIndex: 1,
                explanation: 'תועלת עסקה היא ההרגשה של "עשיתי עסקה טובה", שנובעת מההפרש בין המחיר ששילמנו למחיר שציפינו לו.',
                explanationEn: 'Transaction utility is the feeling of "I made a good deal," which stems from the difference between the price we paid and the price we expected.',
              },
              {
                type: 'quiz',
                question: 'למה מחיר "לפני" חשוב בבלאק פריידי?',
                questionEn: 'Why is the "before" price important on Black Friday?',
                options: ['הוא מראה את עלות הייצור', 'החוק מחייב להציג אותו', 'הוא יוצר מחיר ייחוס שמולו ההנחה נראית גדולה'],
                optionsEn: ['It shows the cost of production', 'The law requires it to be displayed', 'It creates a reference price against which the discount looks big'],
                correctIndex: 2,
                explanation: 'מחיר הייחוס משפיע על התחושה שקיבלנו עסקה טובה, גם כשהמחיר הסופי זהה.',
                explanationEn: 'The reference price affects the feeling that we got a good deal, even when the final price is the same.',
              },
              {
                type: 'quiz',
                question: 'מה מצא ארגון Which? בבדיקה של 2023?',
                questionEn: 'What did the organization Which? find in its 2023 check?',
                options: ['שרוב המבצעים היו באותו מחיר או זולים יותר במועדים אחרים בשנה', 'שכל ההנחות מזויפות', 'שבלאק פריידי הוא הזמן הזול ביותר בשנה'],
                optionsEn: ['That most deals were the same price or cheaper at other times of the year', 'That all the discounts are fake', 'That Black Friday is the cheapest time of the year'],
                correctIndex: 0,
                explanation: 'מבין 227 מוצרים שנבדקו בבריטניה, 92% מהמבצעים היו באותו מחיר או זולים יותר במועדים אחרים.',
                explanationEn: 'Of 227 products checked in the UK, 92% of the deals were the same price or cheaper at other times.',
              },
              { type: 'quiz_summary' }
            ]
          },
          {
            id: 5,
            title: 'סיימון: למה אי אפשר באמת להשוות הכול?',
            titleEn: 'Simon: Why Can\'t We Really Compare Everything?',
            thinker: 'הרברט סיימון',
            thinkerEn: 'Herbert Simon',
            thinkerId: 'simon',
            xp: 50,
            sections: [
              {
                type: 'idea',
                title: 'הרעיון של היום',
                titleEn: 'Today\'s Idea',
                content: 'ראינו שיש רצונות שנוצרים מבחוץ, מחירי ייחוס שמטעים, ומעמד שמסתתר בקנייה. אבל למה אנחנו לא פשוט בודקים? הרברט סיימון, חתן פרס נובל לכלכלה ב-1978, ענה שיש לכך סיבה פשוטה: אי אפשר.',
                contentEn: 'We saw that some wants are created from the outside, that reference prices mislead, and that status hides in buying. But why don\'t we simply check? Herbert Simon, winner of the 1978 Nobel Prize in Economics, answered that there is a simple reason: we can\'t.',
              },
              {
                type: 'source',
                title: 'קטע מקור',
                titleEn: 'Source Passage',
                quote: '"כנראה שיצורים חיים מסתגלים מספיק טוב כדי \'להסתפק\'; הם אינם, בדרך כלל, \'ממקסמים\'."',
                quoteEn: '"Evidently, organisms adapt well enough to \'satisfice\'; they do not, in general, \'optimize.\'"',
                attr: 'הרברט סיימון, "בחירה רציונלית ומבנה הסביבה", 1956',
                attrEn: 'Herbert Simon, "Rational Choice and the Structure of the Environment," 1956',
              },
              {
                type: 'explanation',
                title: 'הסבר',
                titleEn: 'Explanation',
                content: 'הכלכלה הקלאסית הניחה שאנשים משווים את כל האפשרויות ובוחרים את הטובה ביותר. סיימון טען שזה לא ריאלי. יש לנו זמן מוגבל, מידע חלקי וכוח חישוב קטן. הוא קרא לזה "<strong>רציונליות מוגבלת</strong>".\n\nלכן אנחנו לא ממקסמים. <strong>אנחנו מסתפקים</strong>: קובעים סף של "מספיק טוב" ובוחרים את הראשון שעומד בו. סיימון קרא לזה satisficing, מצירוף המילים satisfy ו-suffice. הוא עסק גם בשחמט: אפילו מחשב־על לא יכול לבדוק את כל המהלכים האפשריים, ולכן שחקן טוב משתמש ב<strong>כללי אצבע</strong> ובהכרעות מהירות.\n\nעכשיו תחשבו על בלאק פריידי. מאות מבצעים, מאות אתרים, ולפעמים שעון עצר או הודעה על מלאי מוגבל. הסביבה מקצרת עוד יותר את הזמן שלנו, ואז אנחנו נשענים על כללי אצבע כמו "50% זה בטח טוב". ויש מי שמנצל בדיוק את הכללים האלה. ככל שיש יותר אפשרויות, קשה יותר לבחור, ולפעמים אנחנו פשוט מוותרים על ההשוואה. וכך אנחנו נשארים עם <strong>תחושה של בחירה, בלי בדיקה אמיתית</strong>.\n\nזה לא תמיד שלילי. מי שמחליט מהר בעזרת כלל אצבע טוב חוסך זמן, ו<strong>זמן הוא גם משאב כלכלי</strong>. השאלה היא רק אם הכלל שלנו טוב, ואם בחרנו אותו בעצמנו.',
                contentEn: 'Classical economics assumed that people compare all the options and choose the best one. Simon argued that this is unrealistic. We have limited time, partial information and little computing power. He called this "<strong>bounded rationality</strong>."\n\nSo we do not maximize. <strong>We satisfice</strong>: we set a threshold of "good enough" and choose the first option that meets it. Simon called this satisficing, from the words satisfy and suffice. He also studied chess: even a supercomputer cannot check all the possible moves, so a good player uses <strong>rules of thumb</strong> and quick judgments.\n\nNow think about Black Friday. Hundreds of deals, hundreds of sites, and sometimes a countdown clock or a notice of limited stock. The environment shortens our time even further, and then we lean on rules of thumb like "50% is probably good." And there are those who exploit exactly these rules. The more options there are, the harder it is to choose, and sometimes we simply give up on comparing. And so we are left with <strong>a feeling of choice, without a real check</strong>.\n\nThis is not always negative. Someone who decides quickly using a good rule of thumb saves time, and <strong>time is also an economic resource</strong>. The only question is whether our rule is a good one, and whether we chose it ourselves.',
              },
              {
                type: 'depth',
                title: 'העומק שמאחורי הרעיון',
                titleEn: 'The Depth Behind the Idea',
                content: 'יש ביקורת על סיימון: אומרים שהמושג "מספיק טוב" מעורפל, כי הסף עצמו נקבע איכשהו. אבל זה גם היתרון שלו. <strong>הסף יכול להיקבע מראש</strong>, ובקור רוח. בניגוד לדימוי של "אדם כלכלי" קר ומחושב, סיימון תיאר בני אדם כפי שהם: מוגבלים, עסוקים, ובכל זאת מצליחים להתמודד.\n\nוזו המסקנה המעשית. אם הסביבה תלחץ עלינו, <strong>כדאי להחליט לפני שנכנסים לאתר</strong>: מה אנחנו צריכים, כמה אנחנו מוכנים לשלם, ומה המחיר הרגיל. אפשר לרשום רשימה, לקבוע תקציב כולל, ולהוסיף כלל פשוט: <strong>אם לא תכננו את זה לפני שנכנסנו, מחכים יום</strong>.\n\nחזרנו לשאלת הפרק. סמית\': השוק מיועד לצרכן. וובלן: חלק מהקנייה נועד לעיניים של אחרים. גלברייט: חלק מהרצונות נוצרים מבחוץ. ת\'יילר: ההנחה מרגישה כמו ניצחון. סיימון: יש גבול למה שאפשר להשוות, בגלל מגבלות של זמן, מידע וכוח חישוב.\n\nאז האם קנייה בבלאק פריידי היא עסקה טובה? <strong>זה תלוי כמה מההחלטה קיבלנו לפני שנכנסנו לאתר.</strong>',
                contentEn: 'There is criticism of Simon: people say that the concept of "good enough" is vague, because the threshold itself is set somehow. But that is also its advantage. <strong>The threshold can be set in advance</strong>, and in cold blood. Contrary to the image of a cold, calculating "economic man," Simon described people as they are: limited, busy, and yet managing to cope.\n\nAnd this is the practical conclusion. If the environment is going to pressure us, <strong>it is worth deciding before entering the site</strong>: what do we need, how much are we willing to pay, and what is the regular price. We can write a list, set a total budget, and add a simple rule: <strong>if we did not plan this before we came in, we wait a day</strong>.\n\nWe have returned to the chapter\'s question. Smith: the market is meant for the consumer. Veblen: part of the buying is meant for the eyes of others. Galbraith: some wants are created from the outside. Thaler: the discount feels like a victory. Simon: there is a limit to what we can compare, because of limits on time, information and processing power.\n\nSo is buying on Black Friday a good deal? <strong>It depends on how much of the decision we made before we entered the site.</strong>',
              },
              {
                type: 'quiz',
                question: 'מהו satisficing אצל סיימון?',
                questionEn: 'What is satisficing in Simon?',
                options: ['חיפוש הפתרון הטוב ביותר האפשרי, אחרי השוואה של כל האפשרויות הקיימות', 'הימנעות מקבלת החלטות', 'בחירה באפשרות הראשונה שעומדת בסף של "מספיק טוב"'],
                optionsEn: ['Searching for the best possible solution after comparing all the available options', 'Avoiding making decisions', 'Choosing the first option that meets a threshold of "good enough"'],
                correctIndex: 2,
                explanation: 'מי שמסתפק קובע סף ובוחר את הראשון שעומד בו, במקום להשוות הכול.',
                explanationEn: 'Someone who satisfices sets a threshold and chooses the first option that meets it, instead of comparing everything.',
              },
              {
                type: 'quiz',
                question: 'למה אנשים לא ממקסמים, לפי סיימון?',
                questionEn: 'Why don\'t people maximize, according to Simon?',
                options: ['כי יש להם מגבלות של זמן, מידע ויכולת עיבוד', 'כי הם עצלנים', 'כי אין להם העדפות'],
                optionsEn: ['Because they have limits of time, information and processing ability', 'Because they are lazy', 'Because they have no preferences'],
                correctIndex: 0,
                explanation: 'רציונליות מוגבלת פירושה שהמוח מוגבל, ולכן ההחלטה מבוססת על קיצורי דרך.',
                explanationEn: 'Bounded rationality means that the mind is limited, so decisions are based on shortcuts.',
              },
              {
                type: 'quiz',
                question: 'איזו הנחיה מתאימה ביותר לכל ההוגים בפרק?',
                questionEn: 'Which guideline best fits all the thinkers in the chapter?',
                options: ['לא לקנות בכלל', 'להחליט מראש מה צריך ומה התקציב, ולבדוק את המחיר הרגיל', 'לקנות כשההנחה הכי גדולה'],
                optionsEn: ['Not to buy at all', 'To decide in advance what is needed and what the budget is, and to check the regular price', 'To buy when the discount is the biggest'],
                correctIndex: 1,
                explanation: 'ההחלטה הטובה ביותר מתקבלת לפני שנכנסים ללחץ, כשיש זמן לבדוק.',
                explanationEn: 'The best decision is made before entering the pressure, when there is time to check.',
              },
              { type: 'quiz_summary' }
            ]
          }
        ]
    },
    {
      id: 4,
      title: 'צדק כלכלי',
      titleEn: 'Economic Justice',
      subtitle: 'מתי חלוקה כלכלית היא צודקת?',
      subtitleEn: 'When is an economic distribution just?',
      days: [
        { id: 1, title: 'המחיר הצודק', titleEn: 'The Just Price', thinker: 'תומאס אקווינס', thinkerEn: 'Thomas Aquinas', thinkerId: 'aquinas', xp: 50, sections: [
          {
            type: 'idea',
            title: 'המחיר הצודק', titleEn: 'The Just Price',
            content: 'נחזור אחורה, הרבה לפני סמית ומרקס, אל <strong>המאה ה-13.</strong></p><p>תומאס אקווינס היה נזיר דומיניקני באיטליה, פילוסוף ותאולוג. הוא לא היה כלכלן, כי הכלכלה כתחום עוד לא הומצאה. אבל הוא שאל את אחת השאלות החשובות ביותר על כלכלה: <strong>האם יש "מחיר צודק"?</strong></p><p>ב-1265 הוא כתב כך. בעולם שהאמין שיש סדר מוסרי לכל דבר, לחיים, למוות, לחתונה, <strong>מדוע נחשוב שלמחיר אין צדק משלו?</strong></p><p>הרעיון שלו: <strong>לכל מוצר יש "מחיר טבעי", מחיר שמשקף את העלות האמיתית של הייצור</strong> (חומרים, עבודה, רווח סביר). מחיר שגבוה מזה הוא <strong>חטא</strong>, ולא בגלל שזה לא חוקי, אלא <strong>כי זה ניצול של אדם שצריך משהו.</strong></p><p>זו הייתה אחת הפעמים הראשונות בהיסטוריה שמישהו אמר: <strong>לא כל מה שחוקי בשוק הוא צודק.</strong>',
            contentEn: 'Let\'s go back, long before Smith and Marx, to the <strong>13th century.</strong></p><p>Thomas Aquinas was a Dominican friar in Italy, a philosopher and theologian. He wasn\'t an economist, because economics as a field hadn\'t yet been invented. But he asked one of the most important questions about economics: <strong>is there a "just price"?</strong></p><p>In 1265 he wrote: in a world that believed there was a moral order to everything, to life, to death, to marriage, <strong>why would we think that price has no justice of its own?</strong></p><p>His idea: <strong>every product has a "natural price," a price that reflects the true cost of production</strong> (materials, labor, reasonable profit). A price higher than that is <strong>a sin</strong>, not because it\'s illegal, but <strong>because it\'s exploitation of a person who needs something.</strong></p><p>This was one of the first times in history that someone said: <strong>not everything legal in the market is just.</strong>',
          },
          {
            type: 'source',
            title: 'המחיר הצודק', titleEn: 'The Just Price',
            quote: '״למכור דבר ביותר מערכו האמיתי הוא חטא, אפילו אם אין חוק שאוסר זאת. שכן הרצון לנצל את צרכיו של חברך אינו ראוי לאדם המוסרי.״',
            quoteEn: '"To sell something for more than its real value is a sin, even if no law forbids it. For the desire to exploit your fellow\'s needs is unworthy of a moral person."',
            attr: 'תומאס אקווינס, סומה תאולוגיקה, שאלה 77, 1265',
            attrEn: 'Thomas Aquinas, Summa Theologica, Question 77, 1265',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'אקווינס לא חשב שמחיר הוא רק עניין של היצע וביקוש. <strong>הוא חשב שמחיר הוא עניין של מוסר.</strong></p><p>הוא הבחין בין <strong>מחיר רגיל</strong> ל<strong>מחיר שמנצל מצוקה</strong>.</p><p><strong>מחיר רגיל:</strong> אופה במשך שלוש שעות מכין לחם. הוא קונה קמח, חשמל, ומקדיש זמן. הוא מבקש 10 שקלים, סכום שיכסה את העלויות וייתן לו רווח סביר. <strong>זה צודק.</strong></p><p><strong>מחיר שמנצל מצוקה:</strong> באותה שכונה, אחרי מלחמה, אין לחם בשום מקום. אופה אחד שורד. הוא מבקש 50 שקלים על אותו לחם. <strong>הוא יכול. אנשים ישלמו, כי אין ברירה.</strong> אבל לפי אקווינס, <strong>זה חטא.</strong> הוא מנצל את הצורך של החלשים.',
            contentEn: 'Aquinas didn\'t think price was just a matter of supply and demand. <strong>He thought price was a matter of morality.</strong></p><p>He distinguished between <strong>a regular price</strong> and <strong>a price that exploits distress.</strong></p><p><strong>A regular price:</strong> A baker spends three hours making bread. He buys flour, electricity, and dedicates time. He asks for $10, a sum that covers costs and gives him reasonable profit. <strong>This is just.</strong></p><p><strong>A price that exploits distress:</strong> In that same neighborhood, after a war, there is no bread anywhere. One baker survives. He asks $50 for the same bread. <strong>He can. People will pay, because they have no choice.</strong> But according to Aquinas, <strong>this is a sin.</strong> He is exploiting the need of the weak.',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'הרעיון של אקווינס נראה מיושן. בעולם של היום, מחיר הוא פשוט מה שצרכן מוכן לשלם וייצרן מוכן לקבל. סמית הראה זאת ב-1776, ג\'בונס ב-1871, מרשל ב-1890.</p><p>אבל אקווינס פתח שאלה שלא נסגרה. <strong>כשהשוק "צודק" טכנית, האם הוא צודק מוסרית?</strong></p><p>חברה שאיפשרה למחירי דירות לזנק פי שלוש בעשור היא חברה צודקת? תרופות שמצילות חיים ועולות מאות אלפי שקלים, צודק? מים שמופרטים במדבר באפריקה ונמכרים במחיר שהמקומיים לא יכולים לשלם, צודק?</p><p>זו השאלה שתלווה אותנו לכל הפרק. <strong>אקווינס פתח אותה לפני 750 שנה, והיא עדיין נשארה פתוחה.</strong>',
            contentEn: 'Aquinas\'s idea seems outdated. In today\'s world, price is simply what a consumer is willing to pay and a producer is willing to receive. Smith showed this in 1776, Jevons in 1871, Marshall in 1890.</p><p>But Aquinas opened a question that has not been closed. <strong>When the market is "just" technically, is it just morally?</strong></p><p>A society that allowed housing prices to triple in a decade is a just society? Life-saving drugs that cost hundreds of thousands of dollars, just? Water that is privatized in the African desert and sold at a price the locals cannot pay, just?</p><p>This is the question that will accompany us throughout the chapter. <strong>Aquinas opened it 750 years ago, and it has remained open.</strong>',
          },
          {
            type: 'quiz',
            question: 'חברת תרופות פיתחה תרופה חיונית להצלת חיים. עלות הייצור היא 100 שקלים לכדור. החברה מוכרת אותו ב-50,000 שקלים, כי חולים שצריכים אותו ישלמו כל מחיר. איך אקווינס היה מגיב?',
            questionEn: 'A pharmaceutical company developed a life-saving drug. The production cost is $100 per pill. The company sells it for $50,000, because patients who need it will pay any price. How would Aquinas respond?',
            options: [
              'זה צודק, החברה השקיעה בפיתוח ומגיע לה רווח',
              'זה לא צודק, כי החברה מנצלת מצוקה רפואית, גם אם זה חוקי',
              'זה תלוי במחיר המתחרים בשוק'
            ],
            optionsEn: [
              'It\'s just, the company invested in development and deserves profit',
              'It\'s not just, because the company is exploiting medical distress, even if it\'s legal',
              'It depends on the price of competitors in the market'
            ],
            correctIndex: 1,
            explanation: 'זה בדיוק התרחיש שאקווינס דיבר עליו. <strong>חברה שדורשת מחיר גבוה רק בגלל שצרכן חייב לקנות מנצלת מצוקה.</strong> השאלה אינה אם זה חוקי או רווחי, אלא אם זה הוגן.',
            explanationEn: 'This is exactly the scenario Aquinas spoke about. <strong>A company that demands a high price just because the consumer must buy is exploiting distress.</strong> The question is not whether it\'s legal or profitable, but whether it\'s fair.',
          },
          {
            type: 'quiz',
            question: 'באיזה משני המצבים אקווינס היה רואה "מחיר צודק"?',
            questionEn: 'In which of the following would Aquinas see "a just price"?',
            options: [
              'אופה שמוכר לחם במחיר שמכסה עלויות פלוס רווח סביר, בלי לנצל מצב מצוקה',
              'שתי דירות זהות באותה שכונה, אחת ב-2 מיליון ואחת ב-4 מיליון',
              'סוחר ששואל "כמה אתה מוכן לשלם?" ומתאים את המחיר לכל לקוח לפי יכולתו'
            ],
            optionsEn: [
              'A baker who sells bread at a price covering costs plus reasonable profit, without exploiting distress',
              'Two identical apartments in the same neighborhood, one at 2 million and one at 4 million',
              'A merchant who asks "how much are you willing to pay?" and adjusts the price for each customer according to their ability'
            ],
            correctIndex: 0,
            explanation: '<strong>המחיר הצודק הוא זה שמשקף את העלות האמיתית של הייצור, ולא את מצב המצוקה של הקונה.</strong> אצל אקווינס, ניצול לקוח אינדיבידואלי הוא חמור במיוחד, כי הוא מבוסס על אסימטריית כוח.',
            explanationEn: '<strong>The just price is one that reflects the true cost of production, and not the state of distress of the buyer.</strong> For Aquinas, exploitation of an individual customer is especially severe, because it is based on power asymmetry.',
          },
          {
            type: 'quiz',
            question: 'חבר טוען: "אם שני אנשים הסכימו על מחיר מרצונם, אז זה צודק, נקודה." מה היה אקווינס עונה?',
            questionEn: 'A friend argues: "If two people agreed on a price of their own free will, then it\'s just, period." What would Aquinas answer?',
            options: [
              'נכון, הסכמה מרצון פותרת את שאלת הצדק',
              'הסכמה מרצון אינה מספיקה, כי לעיתים אנשים מסכימים רק כי אין להם בחירה',
              'צדק הוא רק עניין של חוק, לא של הסכמה'
            ],
            optionsEn: [
              'Correct, voluntary agreement resolves the question of justice',
              'Voluntary agreement is not enough, because sometimes people agree only because they have no choice',
              'Justice is only a matter of law, not of agreement'
            ],
            correctIndex: 1,
            explanation: 'זו הביקורת המרכזית של אקווינס. <strong>אדם שגוסס לא באמת "מסכים" בחופשיות לשלם אלפי שקלים על תרופה.</strong> הסכמה במצב של מצוקה אינה הסכמה אמיתית. הוויכוח הזה ילווה את הפרק כולו, ובמיוחד את המחלוקת בין רולס לנוזיק.',
            explanationEn: 'This is the central critique of Aquinas. <strong>A dying person doesn\'t really "agree" freely to pay thousands of dollars for a medicine.</strong> Agreement under conditions of distress is not real agreement. This debate will accompany the entire chapter, especially the disagreement between Rawls and Nozick.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 2, title: 'יעילות פארטו', titleEn: 'Pareto Efficiency', thinker: 'וילפרדו פארטו', thinkerEn: 'Vilfredo Pareto', thinkerId: 'pareto', xp: 50, sections: [
          {
            type: 'idea',
            title: 'יעילות פארטו', titleEn: 'Pareto Efficiency',
            content: 'אקווינס שאל אם השוק צודק מוסרית. <strong>פארטו ניסה לחמוק מהשאלה הזו לגמרי.</strong></p><p>ב-1906, הכלכלן האיטלקי <strong>וילפרדו פארטו</strong> הציע רעיון מהפכני. כלכלנים לא צריכים להתעסק במוסר, אמר. <strong>הם צריכים להתעסק רק ביעילות.</strong></p><p>מה זה אומר? לפי פארטו, חלוקה היא "יעילה" אם <strong>אי אפשר לשפר את מצבו של מישהו בלי להרע למישהו אחר.</strong></p><p>זו הגדרה גאונית, כי היא לא דורשת שום שיפוט ערכי. <strong>לא צריך להחליט מה צודק. רק לבדוק אם אפשר לעשות שיפור.</strong></p><p>נשמע פשוט. אבל הרעיון הזה הפך לבסיס של הכלכלה המודרנית כולה.',
            contentEn: 'Aquinas asked whether the market is morally just. <strong>Pareto tried to escape this question entirely.</strong></p><p>In 1906, the Italian economist <strong>Vilfredo Pareto</strong> proposed a revolutionary idea. Economists shouldn\'t deal with morality, he said. <strong>They should deal only with efficiency.</strong></p><p>What does this mean? According to Pareto, a distribution is "efficient" if <strong>you can\'t improve someone\'s situation without harming someone else.</strong></p><p>This is a brilliant definition because it doesn\'t require any value judgment. <strong>No need to decide what\'s just. Just check whether an improvement is possible.</strong></p><p>It sounds simple. But this idea became the foundation of all modern economics.',
          },
          {
            type: 'source',
            title: 'יעילות פארטו', titleEn: 'Pareto Efficiency',
            quote: '״מצב כלכלי הוא אופטימלי כאשר אי אפשר לשפר את רווחתו של אדם אחד בלי להפחית את רווחתו של אדם אחר. זו הגדרה אובייקטיבית, שאינה דורשת שיפוט מוסרי על מי ראוי לקבל יותר.״',
            quoteEn: '"An economic state is optimal when it is impossible to improve the welfare of one person without reducing the welfare of another. This is an objective definition, requiring no moral judgment about who deserves more."',
            attr: 'וילפרדו פארטו, מדריך לכלכלה פוליטית, 1906',
            attrEn: 'Vilfredo Pareto, Manual of Political Economy, 1906',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'הרעיון של פארטו נשמע פשוט, אבל יש לו השלכה מהותית.</p><p>נחשוב על חברה עם שני אנשים. <strong>לאסף יש 100,000 שקלים. לרון יש 100 שקלים.</strong> האם החלוקה הזו "יעילה" לפי פארטו?</p><p>התשובה המפתיעה: <strong>כן.</strong> היא יעילה. כי כדי לתת לרון יותר, נצטרך לקחת מאסף. <strong>זה ייטיב עם רון, אבל יזיק לאסף.</strong> ולכן, לפי פארטו, החלוקה הנוכחית אופטימלית.</p><p>מצד שני, מצב שבו לאסף יש 100,000 ולרון יש 50 שקלים, אבל יש 50 שקלים נוספים שיושבים בקופה ולא הולכים לאף אחד, <strong>זה לא יעיל.</strong> אפשר לתת את ה-50 לרון בלי להזיק לאסף.</p><p>ועכשיו אנחנו רואים את המגבלה של הרעיון. חלוקה שבה אדם אחד מחזיק בכל ההון, וכל האחרים עניים, היא "יעילה" לפי פארטו. אי אפשר לשפר אותה בלי שמישהו יפסיד.</p><p>זה גרם לפארטו להגיד דבר מהפכני: <strong>השאלה "האם זה צודק?" שונה מהשאלה "האם זה יעיל?". הכלכלן יכול לענות על השנייה. הראשונה היא לא העניין שלו.</strong>',
            contentEn: 'Pareto\'s idea sounds simple, but it has a substantial implication.</p><p>Let\'s think about a society with two people. <strong>Asaf has $100,000. Ron has $100.</strong> Is this distribution "efficient" according to Pareto?</p><p>The surprising answer: <strong>yes.</strong> It\'s efficient. Because to give Ron more, we\'d have to take from Asaf. <strong>That would benefit Ron, but harm Asaf.</strong> Therefore, according to Pareto, the current distribution is optimal.</p><p>On the other hand, a situation where Asaf has 100,000 and Ron has $50, but there are an additional $50 sitting in a fund and going to no one, <strong>this is not efficient.</strong> The 50 can be given to Ron without harming Asaf.</p><p>And now we see the limitation of the idea. A distribution where one person holds all the wealth, and everyone else is poor, is "efficient" according to Pareto. You can\'t improve it without someone losing.</p><p>This led Pareto to say something revolutionary: <strong>the question "is this just?" is different from the question "is this efficient?". The economist can answer the second. The first is not his concern.</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'יעילות פארטו הפכה לכלי הבסיסי של הכלכלה המודרנית. בכל ספר כלכלה בסיסי היום, היא מופיעה כאידיאל. <strong>חלוקה אופטימלית.</strong></p><p>אבל באותו זמן, היא ספגה ביקורות חריפות. <strong>כי היא מאפשרת לכלכלנים להגיד "השוק יעיל" בלי לדבר על אי שוויון, ניצול, או צדק.</strong></p><p>אם 99 אחוז מהעושר מרוכז בידי 1 אחוז של האנשים, הכלכלן הפארטיאני יכול להגיד "המצב יעיל" וללכת הביתה. <strong>כי לקחת מהעשירים יזיק להם.</strong> שאלת הצדק לא מעניינת אותו.</p><p>הוויכוח הזה הולך להיות מרכזי בפרק. <strong>רולס, נוזיק, סן, כל אחד מהם יגיב באופן אחר</strong> לטענה של פארטו שהכלכלן יכול להתחמק משאלת הצדק.</p><p>פארטו עצמו? הוא היה ברור. כלכלה היא מדע. <strong>שאלות מוסר הן לפילוסופים.</strong>',
            contentEn: 'Pareto efficiency became the foundational tool of modern economics. In every basic economics textbook today, it appears as the ideal. <strong>An optimal distribution.</strong></p><p>But at the same time, it absorbed harsh criticism. <strong>Because it allows economists to say "the market is efficient" without talking about inequality, exploitation, or justice.</strong></p><p>If 99 percent of wealth is concentrated in the hands of 1 percent of people, the Paretian economist can say "the situation is efficient" and go home. <strong>Because taking from the rich would harm them.</strong> The question of justice doesn\'t interest him.</p><p>This debate is going to be central to the chapter. <strong>Rawls, Nozick, Sen, each of them will respond differently</strong> to Pareto\'s claim that the economist can escape the question of justice.</p><p>Pareto himself? He was clear. Economics is a science. <strong>Questions of morality are for philosophers.</strong>',
          },
          {
            type: 'quiz',
            question: 'במדינה מסוימת, 95 אחוז מהעושר הלאומי מוחזק בידי אוליגרך בודד, בעוד שאר האזרחים חיים בעוני קיצוני. הממשלה שוקלת להטיל מס על האוליגרך כדי לחלק את הכסף לעניים. כיצד יגדיר כלכלן הפועל לפי הגישה המקורית של פארטו את המצב הנוכחי (לפני המס)?',
            questionEn: 'In a certain country, 95 percent of the national wealth is held by a single oligarch, while the rest of the citizens live in extreme poverty. The government considers imposing a tax on the oligarch to distribute the money to the poor. How would an economist working according to Pareto\'s original approach define the current situation (before the tax)?',
            options: [
              'המצב הנוכחי הוא יעיל, מכיוון שאי אפשר לשפר את מצבם של העניים בלי לפגוע ברווחת האוליגרך',
              'המצב הנוכחי אינו יעיל, מכיוון שחלוקה קיצונית כזו פוגעת בצמיחת השוק',
              'המצב הנוכחי אינו יעיל, מכיוון שכסף בידי אדם אחד לא מייצר תועלת שולית'
            ],
            optionsEn: [
              'The current situation is efficient, because it is impossible to improve the situation of the poor without harming the welfare of the oligarch',
              'The current situation is not efficient, because such an extreme distribution harms market growth',
              'The current situation is not efficient, because money in the hands of one person doesn\'t produce marginal utility'
            ],
            correctIndex: 0,
            explanation: 'זו המורכבות של יעילות פארטו. <strong>הגישה אינה בוחנת הוגנות או אי שוויון.</strong> מכיוון שמס יפחית את רווחת האוליגרך, המהלך לא נחשב "שיפור פארטו", והמצב הקיים מוגדר ככלכלית "אופטימלי".',
            explanationEn: 'This is the complexity of Pareto efficiency. <strong>The approach does not examine fairness or inequality.</strong> Since a tax would reduce the oligarch\'s welfare, the move is not considered a "Pareto improvement," and the existing situation is defined as economically "optimal."',
          },
          {
            type: 'quiz',
            question: 'חברה מייצרת אלפי זוגות נעליים שיושבים במחסן, מעלים אבק ולא נמכרים. מנהל המחסן מציע: "בואו נחלק את הנעליים בחינם לאנשים חסרי בית". כיצד תוגדר חלוקת הנעליים לפי פארטו?',
            questionEn: 'A company manufactures thousands of pairs of shoes that sit in a warehouse, gathering dust and not selling. The warehouse manager suggests: "Let\'s distribute the shoes for free to homeless people." How would the distribution of shoes be defined according to Pareto?',
            options: [
              'המהלך לא יעיל, כי הוא נעשה ללא תמורה ופוגע בהיגיון של השוק',
              'המהלך הוא "שיפור פארטו", כי הוא משפר את מצבם של חסרי הבית בלי לפגוע ברווחתו של אף אדם אחר',
              'המהלך הוא חטא מוסרי לפי דוקטרינת "המחיר הצודק" של אקווינס'
            ],
            optionsEn: [
              'The move is not efficient, because it is done without compensation and harms the logic of the market',
              'The move is a "Pareto improvement," because it improves the situation of the homeless without harming the welfare of anyone else',
              'The move is a moral sin according to Aquinas\'s "just price" doctrine'
            ],
            correctIndex: 1,
            explanation: 'מוצרים שיושבים במחסן בלי שימוש הם חוסר יעילות. <strong>חלוקתם לאנשים שזקוקים להם משפרת את מצבם, בלי לפגוע באף אחד.</strong> זהו שיפור פארטו קלאסי.',
            explanationEn: 'Goods that sit in a warehouse without use are inefficiency. <strong>Distributing them to people who need them improves their situation, without harming anyone.</strong> This is a classic Pareto improvement.',
          },
          {
            type: 'quiz',
            question: 'ידיד הלומד כלכלה אומר: "כשאני קובע שהשוק הגיע ליעילות פארטו, הוכחתי מדעית שהגענו לחלוקה הצודקת והמוסרית ביותר." כיצד תגיב?',
            questionEn: 'A friend studying economics says: "When I determine that the market has reached Pareto efficiency, I have scientifically proven that we have reached the most just and moral distribution." How would you respond?',
            options: [
              'הידיד צודק, יעילות פארטו היא הכלי האובייקטיבי שהוכיח ששוק חופשי פותר את שאלת המוסר',
              'הידיד טועה חלקית, פארטו האמין שהשוק צודק רק אם הממשלה מחלקת הון מראש בצורה שווה',
              'הידיד טועה, פארטו הפריד בין מדע הכלכלה (יעילות) לפילוסופיה (צדק); מצב יעיל יכול להיות בלתי צודק בעליל'
            ],
            optionsEn: [
              'The friend is right, Pareto efficiency is the objective tool that proves a free market solves the question of morality',
              'The friend is partly wrong, Pareto believed that the market is just only if the government distributes capital equally in advance',
              'The friend is wrong, Pareto separated economic science (efficiency) from philosophy (justice); a Pareto-efficient situation can be obviously unjust'
            ],
            correctIndex: 2,
            explanation: 'פארטו עשה מהלך מודע כדי לנתק את הכלכלה מהדיון המוסרי. <strong>תפקיד הכלכלן הוא לבדוק יעילות, לא הוגנות.</strong> השאלה אם חלוקה צודקת היא ערכית, לא כלכלית.',
            explanationEn: 'Pareto made a conscious move to detach economics from the moral discussion. <strong>The economist\'s role is to examine efficiency, not fairness.</strong> The question of whether a distribution is just is a value question, not an economic one.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 3, title: 'מסך הבערות', titleEn: 'The Veil of Ignorance', thinker: 'ג\'ון רולס', thinkerEn: 'John Rawls', thinkerId: 'rawls', xp: 50, sections: [
          {
            type: 'idea',
            title: 'מסך הבערות', titleEn: 'The Veil of Ignorance',
            content: 'פארטו אמר שכלכלה לא מתעסקת בצדק. רולס אמר את ההיפך הגמור: <strong>צדק הוא השאלה הראשונה במעלה.</strong></p><p>ב-1971, הפילוסוף האמריקאי <strong>ג\'ון רולס</strong> פרסם את הספר <em>"תיאוריית הצדק"</em>. הוא ניסה לענות על השאלה: <strong>איזו חלוקה כלכלית היא צודקת?</strong></p><p>הבעיה המרכזית, אמר רולס, היא שכל אדם שואל את השאלה הזו מהמיקום שלו. <strong>עשיר יחשוב שעשירים ראויים לעושר שלהם. עני יחשוב שצריך לחלק מחדש.</strong> אי אפשר להגיע לשיפוט אובייקטיבי.</p><p>אז רולס הציע ניסוי מחשבתי. <strong>דמיינו שאתם צריכים לעצב חברה, בלי לדעת מי אתם תהיו בה.</strong> אתם לא יודעים אם תהיו גברים או נשים, עשירים או עניים, חכמים או רגילים, חולים או בריאים. אתם מאחורי <strong>"מסך הבערות"</strong>.</p><p>עכשיו, איזה כללי חלוקה תבחרו?',
            contentEn: 'Pareto said that economics doesn\'t deal with justice. Rawls said the opposite: <strong>justice is the first question.</strong></p><p>In 1971, the American philosopher <strong>John Rawls</strong> published the book <em>"A Theory of Justice."</em> He tried to answer the question: <strong>which economic distribution is just?</strong></p><p>The main problem, Rawls said, is that every person asks this question from their own position. <strong>A rich person thinks the rich deserve their wealth. A poor person thinks there should be redistribution.</strong> It\'s impossible to reach an objective judgment.</p><p>So Rawls proposed a thought experiment. <strong>Imagine you have to design a society, without knowing who you will be in it.</strong> You don\'t know if you\'ll be a man or a woman, rich or poor, brilliant or average, healthy or sick. You\'re behind <strong>"the veil of ignorance."</strong></p><p>Now, what rules of distribution would you choose?',
          },
          {
            type: 'source',
            title: 'מסך הבערות', titleEn: 'The Veil of Ignorance',
            quote: '״כדי לחשוב על צדק באובייקטיביות, עלינו לדמיין את עצמנו במצב התחלתי, שבו אנו לא יודעים מה יהיו כישורינו, מעמדנו, או רכושנו. רק מאחורי מסך כזה של בערות, נוכל לבחור עקרונות צדק אמיתיים.״',
            quoteEn: '"To think about justice objectively, we must imagine ourselves in an initial state, where we don\'t know what our abilities, status, or property will be. Only behind such a veil of ignorance can we choose true principles of justice."',
            attr: 'ג\'ון רולס, תיאוריית הצדק, 1971',
            attrEn: 'John Rawls, A Theory of Justice, 1971',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'נחשוב על המשחק שרולס הציע. <strong>דמיין שאני שואל אותך לעצב חוקים לחברה.</strong> יש לך כוח לבחור איך לחלק את העושר, מי יקבל חינוך, מי יקבל בריאות.</p><p>אבל לפני שאתה בוחר, אני שואל אותך: <strong>מי אתה תהיה בחברה הזו?</strong> האם אתה תהיה בעל הון או עובד שכיר? יליד תל אביב או מהגר מאתיופיה? בריא או עם מוגבלות? <strong>אתה לא יודע.</strong></p><p>לפי רולס, רוב האנשים יבחרו עיקרון מרכזי: <strong>חברה צודקת היא חברה שגם החלש בה יכול לחיות בכבוד.</strong> לא כי אנחנו אלטרואיסטים, אלא כי כל אחד מאתנו עלול להיות החלש.</p><p>מכאן רולס פיתח <strong>שני עקרונות צדק:</strong> ראשית, לכל אדם יש זכויות יסוד שוות (חופש, ביטחון, השכלה). שנית, <strong>אי-שוויון כלכלי מותר רק אם הוא משפר את מצבם של החלשים ביותר.</strong></p><p>זה לא דורש שוויון מוחלט. <strong>הוא דורש שאי-שוויון יצדיק את עצמו על ידי תרומה לחלשים.</strong>',
            contentEn: 'Let\'s think about the game Rawls proposed. <strong>Imagine I ask you to design rules for a society.</strong> You have the power to choose how to distribute wealth, who gets education, who gets healthcare.</p><p>But before you choose, I ask you: <strong>who will you be in this society?</strong> Will you be a capital owner or a salaried worker? Born in New York or an immigrant from Ethiopia? Healthy or disabled? <strong>You don\'t know.</strong></p><p>According to Rawls, most people would choose a central principle: <strong>a just society is one in which even the weakest can live with dignity.</strong> Not because we are altruistic, but because each of us might be the weakest.</p><p>From this Rawls developed <strong>two principles of justice:</strong> first, every person has equal basic rights (freedom, security, education). Second, <strong>economic inequality is permitted only if it improves the situation of the weakest.</strong></p><p>This doesn\'t require absolute equality. <strong>It requires that inequality justify itself by contributing to the weakest.</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'הניסוי המחשבתי של רולס שינה את הפילוסופיה הפוליטית של המאה ה-20. <strong>לפניו, הוגים דיברו על "צדק" באופן מופשט. רולס נתן כלי קונקרטי לחשיבה.</strong></p><p>הניסוח שלו הפך לבסיס של רוב מדינות הרווחה המודרניות. הרעיון שעשירים יכולים להיות עשירים, אבל המדינה צריכה להגן על מי שנופל.</p><p>אבל היו הוגים שחלקו על זה. <strong>למה צריך להגן על החלשים? למה חופש לבחור איך לחיות לא מספיק?</strong> בדיאלוג הבא נפגוש את נוזיק, שיציג את הקריאה ההפוכה.',
            contentEn: 'Rawls\'s thought experiment changed the political philosophy of the 20th century. <strong>Before him, thinkers spoke of "justice" abstractly. Rawls gave a concrete tool for thinking.</strong></p><p>His formulation became the basis of most modern welfare states. The idea that the rich can be rich, but the state must protect those who fall.</p><p>But there were thinkers who disagreed. <strong>Why must we protect the weakest? Why isn\'t the freedom to choose how to live enough?</strong> In the next dialogue we will meet Nozick, who will present the opposite reading.',
          },
          {
            type: 'quiz',
            question: 'לפי ג\'ון רולס, מדוע בני אדם אינם מסוגלים להסכים על חוקי חלוקה צודקים והוגנים כאשר הם דנים בכך בחיי היומיום שלהם?',
            questionEn: 'According to John Rawls, why are humans unable to agree on just and fair distribution rules when they discuss them in their daily lives?',
            options: [
              'כי בני האדם הם מטבעם יצורים לא רציונליים לחלוטין, כפי שהוכיחה הכלכלה ההתנהגותית',
              'כי כל אדם שופט את המערכת מתוך המעמד, הרכוש והאינטרס האישי שלו בהווה',
              'כי הכלכלנים הוכיחו שכל חלוקה קיימת בשוק היא כבר יעילה לפי פארטו'
            ],
            optionsEn: [
              'Because humans are inherently irrational beings, as behavioral economics has proven',
              'Because every person judges the system from their current class, property, and personal interest',
              'Because economists have proven that every existing market distribution is already Pareto-efficient'
            ],
            correctIndex: 1,
            explanation: 'זו הבעיה שרולס זיהה. <strong>עשיר נוטה להאמין שהשוק חופשי וצודק, בעוד שאדם שנולד למצוקה רואה את המערכת כלא הוגנת.</strong> כדי לפתור את ההטיה הזו, רולס פיתח את "מסך הבערות".',
            explanationEn: 'This is the problem Rawls identified. <strong>A rich person tends to believe the market is free and just, while someone born into hardship sees the system as unfair.</strong> To solve this bias, Rawls developed the "veil of ignorance."',
          },
          {
            type: 'quiz',
            question: 'מדינה מסוימת מאפשרת ליזמי הייטק להרוויח מיליארדי שקלים ולשלם מיסי חברה נמוכים, אך ורק בתנאי שהטכנולוגיה שלהם מייצרת אלפי מקומות עבודה חדשים ומממנת מערכת בריאות ציבורית מעולה לכלל האזרחים. כיצד רולס היה בוחן את אי-השוויון הכלכלי הזה?',
            questionEn: 'A certain country allows tech entrepreneurs to earn billions of dollars and pay low corporate taxes, but only on the condition that their technology creates thousands of new jobs and finances an excellent public healthcare system for all citizens. How would Rawls examine this economic inequality?',
            options: [
              'המצב צודק, מכיוון שאי-השוויון הכלכלי מוצדק בכך שהוא משפר את מצבם של החלשים ביותר בחברה',
              'המצב אינו צודק, כיוון שרולס דרש שוויון מוחלט וקצבאות שוות לכל האזרחים ללא קשר לתרומתם',
              'המצב אינו צודק, כיוון שאקווינס הוכיח שרווח של מיליארדים הוא תמיד חטא מוסרי'
            ],
            optionsEn: [
              'The situation is just, because the economic inequality is justified by improving the situation of the weakest in society',
              'The situation is not just, because Rawls demanded absolute equality and equal allowances for all citizens regardless of their contribution',
              'The situation is not just, because Aquinas proved that earning billions is always a moral sin'
            ],
            correctIndex: 0,
            explanation: 'זהו "עיקרון ההפרשיות" המפורסם של רולס. <strong>הוא אינו דורש שוויון מוחלט, אלא שאי-שוויון יצדיק את עצמו על ידי תרומה לחלשים.</strong> תמריצים כלכליים מותרים, כל עוד הם משרתים את החלשים ביותר במערכת.',
            explanationEn: 'This is Rawls\'s famous "difference principle." <strong>He doesn\'t demand absolute equality, but that inequality justify itself through contribution to the weakest.</strong> Economic incentives are permitted, as long as they serve the weakest in the system.',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "אם נשווה בין פארטו לרולס, רולס בעצם מציע לנו כלי פילוסופי שמאפשר לזהות אילו מצבים מתוך כלל המצבים שיעילים-לפי-פארטו הם גם צודקים ומוסריים". האם החבר צודק?',
            questionEn: 'A friend says: "If we compare Pareto and Rawls, Rawls is essentially offering us a philosophical tool that allows us to identify which states, out of all the Pareto-efficient states, are also just and moral." Is the friend correct?',
            options: [
              'לא, כיוון שרולס טען שמצב יעיל-פארטו הוא בהכרח מצב לא צודק',
              'לא, כיוון שרולס האמין שהכלכלנים צריכים לקבוע את המוסר ולא הפילוסופים',
              'כן, רולס נותן לנו קריטריון לבחירה: מתוך כל החלופות היעילות בשוק, החלופה הצודקת היא זו שמטיבה ביותר עם השכבה החלשה'
            ],
            optionsEn: [
              'No, because Rawls claimed that a Pareto-efficient state is necessarily unjust',
              'No, because Rawls believed that economists should determine morality, not philosophers',
              'Yes, Rawls gives us a criterion for choosing: out of all the efficient alternatives in the market, the just alternative is the one that benefits the weakest stratum the most'
            ],
            correctIndex: 2,
            explanation: 'זו נקודת החיבור בין השניים. <strong>פארטו הראה שיש אינסוף מצבים יעילים, כולל כאלה לא הוגנים. רולס מגיע ואומר: יעילות אינה הכל.</strong> "מסך הבערות" עוזר לנו לבחור את המצב היעיל שהוא גם מוסרי, ושהיינו מסכימים לחיות בו גם אם היינו נופלים לתחתית.',
            explanationEn: 'This is the point of connection between the two. <strong>Pareto showed there are infinite efficient states, including unfair ones. Rawls comes and says: efficiency isn\'t everything.</strong> The "veil of ignorance" helps us choose the efficient state that is also moral, the one we would agree to live in even if we fell to the bottom.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 4, title: 'זכויות פרט', titleEn: 'Individual Rights', thinker: 'רוברט נוזיק', thinkerEn: 'Robert Nozick', thinkerId: 'nozick', xp: 50, sections: [
          {
            type: 'idea',
            title: 'זכויות פרט', titleEn: 'Individual Rights',
            content: 'רולס אמר שצדק הוא חלוקה הוגנת. <strong>נוזיק אמר שצדק הוא משהו אחר לגמרי.</strong></p><p>ב-1974, הפילוסוף האמריקאי <strong>רוברט נוזיק</strong>, עמית של רולס בהארוורד, פרסם את הספר <em>"אנרכיה, מדינה ואוטופיה"</em>. הוא היה תגובה ישירה לתיאוריית הצדק של רולס.</p><p>נוזיק טען: <strong>השאלה "מה החלוקה הצודקת?" היא השאלה הלא נכונה.</strong> השאלה הנכונה היא: <strong>איך החלוקה התרחשה?</strong></p><p>תחשוב על זה כך. אם תפסיק תהליך כלכלי בכל רגע ותסתכל על החלוקה, היא תיראה לא הוגנת. <strong>אבל אם כל פעולה בתהליך הייתה חופשית והוגנת, איך התוצאה יכולה להיות לא צודקת?</strong></p><p>נוזיק קרא לזה <strong>"צדק כזכאות"</strong>. אם השגת רכוש על ידי עבודה, על ידי הסכמה חופשית, או על ידי ירושה, <strong>הרכוש הוא שלך באופן צודק</strong>, בלי קשר לכמה הוא גדול וגם אם לאחרים יש הרבה פחות.</p><p>זו עמדה רדיקלית. <strong>היא אומרת שאין דבר כזה "חלוקה צודקת". יש רק היסטוריה צודקת.</strong>',
            contentEn: 'Rawls said that justice is a fair distribution. <strong>Nozick said that justice is something else entirely.</strong></p><p>In 1974, the American philosopher <strong>Robert Nozick</strong>, a colleague of Rawls at Harvard, published the book <em>"Anarchy, State, and Utopia."</em> It was a direct response to Rawls\'s theory of justice.</p><p>Nozick argued: <strong>the question "what is the just distribution?" is the wrong question.</strong> The right question is: <strong>how did the distribution come about?</strong></p><p>Think about it this way. If you stop an economic process at any moment and look at the distribution, it will look unfair. <strong>But if every action in the process was free and fair, how can the result be unjust?</strong></p><p>Nozick called this <strong>"justice as entitlement."</strong> If you acquired property through labor, through voluntary agreement, or through inheritance, <strong>the property is justly yours</strong>, regardless of how much it is and even if others have much less.</p><p>This is a radical position. <strong>It says that there is no such thing as a "just distribution." There is only a just history.</strong>',
          },
          {
            type: 'source',
            title: 'צדק כזכאות', titleEn: 'Justice as Entitlement',
            quote: '״מצב צודק הוא כל מצב שהושג בדרכים צודקות. אם אנשים השיגו את רכושם על ידי עבודה, סחר חופשי, או מתנה, הרכוש הוא שלהם, גם אם החלוקה נראית לא שווה. אין \'חלוקה צודקת\' שאליה צריך לכפות את הכלכלה.״',
            quoteEn: '"A just situation is any situation that was achieved through just means. If people acquired their property through labor, free trade, or gift, the property is theirs, even if the distribution looks unequal. There is no \'just distribution\' to which the economy must be forced."',
            attr: 'רוברט נוזיק, אנרכיה, מדינה ואוטופיה, 1974',
            attrEn: 'Robert Nozick, Anarchy, State, and Utopia, 1974',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'נוזיק הציג ניסוי מחשבתי מפורסם בשם <strong>"וילט צ\'יימברליין"</strong>.</p><p>נדמיין: שחקן כדורסל מפורסם, וילט צ\'יימברליין, חתום על חוזה. <strong>בכל משחק, כל אחד מהצופים יכול לבחור לשלם לו 25 סנט נוסף.</strong> מיליון אנשים בוחרים לשלם.</p><p>תוך עונה, צ\'יימברליין מגיע ל-250,000 דולר נוספים, <strong>בעוד שאר השחקנים מקבלים שכר רגיל.</strong> התוצאה: אי-שוויון כלכלי גדול.</p><p>עכשיו השאלה: <strong>האם המצב הזה צודק?</strong></p><p>לפי רולס: לא, כי האי-שוויון לא משרת את החלשים.</p><p>לפי נוזיק: <strong>כן.</strong> כל אחד מהאנשים בחר בחופשיות לשלם 25 סנט. אף אחד לא כפה עליהם. <strong>התוצאה היא פשוט סך כל הבחירות החופשיות שלהם.</strong> איך זה יכול להיות לא צודק?</p><p>נוזיק טען שזו הביקורת הקטלנית על רולס. <strong>אם נחלק מחדש את הכסף של צ\'יימברליין, אנחנו בעצם מבטלים את הבחירות החופשיות של מיליון אנשים.</strong> והבחירה החופשית, לא החלוקה, היא הצדק האמיתי.',
            contentEn: 'Nozick presented a famous thought experiment called <strong>"Wilt Chamberlain."</strong></p><p>Imagine: a famous basketball player, Wilt Chamberlain, signed to a contract. <strong>In each game, each viewer can choose to pay him an additional 25 cents.</strong> A million people choose to pay.</p><p>Within a season, Chamberlain reaches an additional $250,000, <strong>while the other players receive a regular salary.</strong> The result: great economic inequality.</p><p>Now the question: <strong>is this situation just?</strong></p><p>According to Rawls: no, because the inequality doesn\'t serve the weakest.</p><p>According to Nozick: <strong>yes.</strong> Each of the people chose freely to pay 25 cents. No one forced them. <strong>The result is simply the sum of all their free choices.</strong> How could it be unjust?</p><p>Nozick argued that this is the lethal critique of Rawls. <strong>If we redistribute Chamberlain\'s money, we are essentially canceling the free choices of a million people.</strong> And free choice, not distribution, is true justice.',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'נוזיק לא היה אדיש לעוני. הוא פשוט חשב שצדק לא מודד תוצאות, אלא תהליכים. <strong>מיסים שמטרתם חלוקה מחדש הם, מבחינתו, סוג של ניצול: לקיחת פרי עבודתו של אדם, גם אם זה לטובת אחרים.</strong></p><p>הוויכוח בין רולס לנוזיק הוא הוויכוח הפילוסופי המרכזי של המאה ה-20 על צדק כלכלי. <strong>הוא לא נסגר עד היום.</strong></p><p>אבל יש דרך שלישית. <strong>בדיאלוג הבא נפגוש את הייק, שיציע ביקורת שונה לחלוטין על שני המחנות.</strong>',
            contentEn: 'Nozick wasn\'t indifferent to poverty. He simply thought that justice doesn\'t measure outcomes, but processes. <strong>Taxes intended for redistribution are, from his perspective, a form of exploitation: taking a person\'s fruits of labor, even if for the benefit of others.</strong></p><p>The debate between Rawls and Nozick is the central philosophical debate of the 20th century on economic justice. <strong>It hasn\'t been settled to this day.</strong></p><p>But there is a third way. <strong>In the next dialogue, we will meet Hayek, who will offer a completely different critique of both camps.</strong>',
          },
          {
            type: 'quiz',
            question: 'יזם צעיר פיתח אפליקציה מצליחה, ובתוך שנה צבר הון של מיליוני שקלים לאחר שמיליוני משתמשים בחרו מרצונם החופשי לשלם חמישה שקלים כדי להוריד אותה. כיצד רוברט נוזיק היה מגדיר את העושר של היזם לעומת שאר האוכלוסייה?',
            questionEn: 'A young entrepreneur developed a successful app, and within a year accumulated wealth of millions of dollars after millions of users freely chose to pay five dollars to download it. How would Robert Nozick define the entrepreneur\'s wealth compared to the rest of the population?',
            options: [
              'המצב צודק לחלוטין, כיוון שההון הושג בדרך היסטורית של בחירות חופשיות ומרצון של הצרכנים',
              'המצב אינו צודק, כיוון שהאי-שוויון שנוצר אינו תורם לשכבות החלשות בחברה',
              'המצב אינו צודק, כיוון שאקווינס הוכיח שרווח מהיר כזה משנה את מהות המוצר לסחורה משוחדת'
            ],
            optionsEn: [
              'The situation is completely just, because the wealth was acquired through a historical path of free and voluntary choices by consumers',
              'The situation is not just, because the inequality created does not contribute to the weakest strata of society',
              'The situation is not just, because Aquinas proved that such rapid profit changes the nature of the product into corrupted goods'
            ],
            correctIndex: 0,
            explanation: 'זהו לב "הצדק כזכאות" של נוזיק. <strong>אם היזם השיג את רכושו באמצעות העברה צודקת (סחר חופשי ומרצון), הרכוש הוא שלו בזכות מלאה.</strong> רמת האי-שוויון הסופית אינה רלוונטית, רק התהליך שהוביל אליה.',
            explanationEn: 'This is the heart of Nozick\'s "justice as entitlement." <strong>If the entrepreneur acquired his property through just transfer (free and voluntary trade), the property is fully his by right.</strong> The final level of inequality is not relevant, only the process that led to it.',
          },
          {
            type: 'quiz',
            question: 'בניסוי "וילט צ\'יימברליין", נוזיק ניסה להראות:',
            questionEn: 'In the "Wilt Chamberlain" experiment, Nozick tried to show:',
            options: [
              'שלא ניתן לחלק עושר בשוק חופשי בלי לכפות כפייה',
              'שגם אם נתחיל מחברה שוויונית לחלוטין, בחירות חופשיות של אנשים יובילו תמיד לאי-שוויון, ולכן אי-שוויון אינו עדות לחוסר צדק',
              'שכוכבי ספורט תורמים תרומה ייחודית שמצדיקה את שכרם'
            ],
            optionsEn: [
              'That it is impossible to distribute wealth in a free market without coercion',
              'That even if we begin with a completely egalitarian society, free choices of people will always lead to inequality, and therefore inequality is not evidence of a lack of justice',
              'That sports stars contribute a unique contribution that justifies their salary'
            ],
            correctIndex: 1,
            explanation: 'זו הביקורת החדה של נוזיק על רולס. <strong>גם אם רולס מצליח לעצב חברה שוויונית מאחורי מסך הבערות, אנשים יפעלו בה בחופשיות ויובילו לאי-שוויון.</strong> לכן, לטענת נוזיק, לתבוע "חלוקה צודקת" משמעה לבטל ללא הרף את הבחירות החופשיות של אנשים.',
            explanationEn: 'This is Nozick\'s sharp critique of Rawls. <strong>Even if Rawls succeeds in designing an egalitarian society behind the veil of ignorance, people will act in it freely and lead to inequality.</strong> Therefore, according to Nozick, demanding a "just distribution" means constantly canceling people\'s free choices.',
          },
          {
            type: 'quiz',
            question: 'אם נשווה בין אדם סמית (מפרק 1) לבין רוברט נוזיק, מהו המכנה המשותף הפילוסופי המובהק ביותר ביניהם בהקשר של השוק החופשי?',
            questionEn: 'If we compare Adam Smith (from Chapter 1) with Robert Nozick, what is the most distinct philosophical common denominator between them in the context of the free market?',
            options: [
              'שניהם האמינו שהשוק החופשי צריך להיות מנוהל על ידי ועדות מומחים כדי להבטיח את מוסר המחירים',
              'שניהם קיבלו את הניתוח של מרקס לגבי הערך העודף אך חיפשו פתרון פוליטי מתון יותר',
              'שניהם רואים בחופש הפרט ובחילופין מרצון את הבסיס למערכת הכלכלית, ומסתייגים מהתערבות ממשלתית בחלוקת העושר'
            ],
            optionsEn: [
              'Both believed that the free market should be managed by expert committees to ensure the morality of prices',
              'Both accepted Marx\'s analysis of surplus value but sought a more moderate political solution',
              'Both see individual freedom and voluntary exchange as the basis for the economic system, and resist government intervention in the distribution of wealth'
            ],
            correctIndex: 2,
            explanation: 'נוזיק מעניק גיבוי פילוסופי לחופש הכלכלי שסמית תיאר. <strong>עבור סמית, השוק החופשי מייצר יעילות ועושר ("היד הנעלמה"). עבור נוזיק, אותם חילופין מרצון הם התנאי היחיד לצדק מוסרי.</strong> שניהם שוללים את זכותה של המדינה לכפות חלוקה.',
            explanationEn: 'Nozick gives philosophical backing to the economic freedom that Smith described. <strong>For Smith, the free market produces efficiency and wealth ("the invisible hand"). For Nozick, those same voluntary exchanges are the only condition for moral justice.</strong> Both deny the state\'s right to enforce distribution.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 5, title: 'הייק וצדק חברתי', titleEn: 'Hayek and Social Justice', thinker: 'פרידריך הייק', thinkerEn: 'Friedrich Hayek', thinkerId: 'hayek', xp: 50, sections: [
          {
            type: 'idea',
            title: 'הייק וצדק חברתי', titleEn: 'Hayek and Social Justice',
            content: 'נוזיק אמר שרולס טועה. <strong>הייק אמר שכל השאלה מוטעית.</strong></p><p>ב-1976, הכלכלן האוסטרי-בריטי <strong>פרידריך הייק</strong>, זוכה נובל בכלכלה, פרסם את הספר <em>"חוק, חקיקה וחירות"</em>. הוא טען טענה רדיקלית: <strong>המושג "צדק חברתי" הוא טעות לוגית.</strong></p><p>הסיבה? <strong>צדק הוא תכונה של פעולות, לא של מצבים.</strong> אדם יכול לפעול בצדק או בעוול. גשם שמרטיב אדם אחד ולא אחר, לא יכול להיות "לא צודק". הוא פשוט קרה.</p><p>לפי הייק, <strong>השוק הוא כמו מזג האוויר.</strong> הוא לא פועל. הוא תהליך ספונטני, תוצאה של מיליוני פעולות נפרדות של מיליוני אנשים. <strong>אי אפשר לקרוא לתוצאה של השוק "צודקת" או "לא צודקת", כי השוק לא מחליט כלום.</strong></p><p>זה הופך את כל השאלה של רולס לחסרת משמעות. <strong>"איזו חלוקה צודקת?" זה כמו לשאול "איזו עוצמת רוח צודקת?".</strong> השאלה לא נכונה.',
            contentEn: 'Nozick said that Rawls was wrong. <strong>Hayek said that the whole question is misguided.</strong></p><p>In 1976, the Austrian-British economist <strong>Friedrich Hayek</strong>, Nobel laureate in economics, published the book <em>"Law, Legislation and Liberty."</em> He made a radical claim: <strong>the concept of "social justice" is a logical error.</strong></p><p>Why? <strong>Justice is a property of actions, not of states.</strong> A person can act justly or unjustly. Rain that wets one person and not another cannot be "unjust." It simply happened.</p><p>According to Hayek, <strong>the market is like the weather.</strong> It doesn\'t act. It is a spontaneous process, the result of millions of separate actions by millions of people. <strong>You can\'t call the outcome of the market "just" or "unjust," because the market doesn\'t decide anything.</strong></p><p>This makes the whole question of Rawls meaningless. <strong>"Which distribution is just?" is like asking "which wind strength is just?".</strong> The question is wrong.',
          },
          {
            type: 'source',
            title: 'צדק חברתי', titleEn: 'Social Justice',
            quote: '״אי-שוויון של תוצאות בשוק החופשי אינו לא צודק, כי איש לא תיכנן אותו. צדק יכול להיות תכונה של התנהגות אנושית, אך לא של מצב שאיש לא יצר במכוון. כשאנו דורשים \'צדק חברתי\', אנו דורשים שמישהו ינסה לחקות את התוצאה של מיליוני בחירות חופשיות, וזה בלתי אפשרי.״',
            quoteEn: '"Inequality of outcomes in the free market is not unjust, because no one planned it. Justice can be a property of human behavior, but not of a state that no one intentionally created. When we demand \'social justice,\' we are demanding that someone try to mimic the outcome of millions of free choices, and this is impossible."',
            attr: 'פרידריך הייק, חוק, חקיקה וחירות, כרך שני, 1976',
            attrEn: 'Friedrich Hayek, Law, Legislation and Liberty, Volume Two, 1976',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'נחשוב על משחק שח. שני שחקנים מומחים. אחד מנצח, השני מפסיד. <strong>האם זה צודק שאחד הפסיד?</strong></p><p>לפי הייק, השאלה מוטעית. <strong>המשחק היה הוגן</strong> (אותם חוקים, אותו זמן לחשיבה). אבל <strong>התוצאה אינה "צודקת" או "לא צודקת"</strong>, היא פשוט תוצאה.</p><p>עכשיו דמיין שאמא של המפסיד תובעת: "חלקו מחדש את הניצחון! זה לא צודק שבני הפסיד!". <strong>זה נשמע מגוחך, נכון?</strong> כי אנחנו מבינים שתוצאת המשחק אינה משהו שמישהו "החליט", אלא תהליך.</p><p>לפי הייק, <strong>השוק עובד באותה צורה.</strong> עובד אחד מצליח, אחר נכשל, לא כי "השוק החליט" שאחד עדיף, אלא כי <strong>מיליוני בחירות של מיליוני אנשים יצרו את התוצאה הזו.</strong></p><p>אבל יש בעיה עמוקה יותר. <strong>אם המדינה מנסה לחלק מחדש בשם "צדק חברתי", היא חייבת להחליט מי "ראוי".</strong> והחלטה הזו תמיד תהיה שרירותית, <strong>כי אין דרך אובייקטיבית להעריך תרומה.</strong> הניסיון לכפות "צדק חברתי" דורש מהמדינה לקבל החלטות שרירותיות על מי ראוי, ולאכוף אותן בכוח על אנשים שלא בהכרח מסכימים.',
            contentEn: 'Let\'s think about a chess game. Two expert players. One wins, the other loses. <strong>Is it just that one lost?</strong></p><p>According to Hayek, the question is misguided. <strong>The game was fair</strong> (same rules, same time to think). But <strong>the outcome is not "just" or "unjust,"</strong> it is simply a result.</p><p>Now imagine that the mother of the loser demands: "Redistribute the victory! It\'s not just that my son lost!" <strong>It sounds ridiculous, right?</strong> Because we understand that the game\'s outcome is not something someone "decided," but a process.</p><p>According to Hayek, <strong>the market works the same way.</strong> One worker succeeds, another fails, not because "the market decided" that one is better, but because <strong>millions of choices by millions of people created this outcome.</strong></p><p>But there\'s a deeper problem. <strong>If the state tries to redistribute in the name of "social justice," it must decide who is "worthy."</strong> And that decision will always be arbitrary, <strong>because there\'s no objective way to evaluate contribution.</strong> The attempt to enforce "social justice" requires the state to make arbitrary decisions about who deserves what, and to enforce them by force on people who don\'t necessarily agree.',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'הביקורת של הייק היא לא מוסרית. <strong>היא נוגעת לגבולות הידע.</strong></p><p>נוזיק טען: "לחלוקה הזו אין הצדקה מוסרית". הייק טען: <strong>"אי אפשר בכלל לדעת איזו חלוקה צודקת".</strong> ההבדל מהותי. נוזיק מאמין שיש תשובה (תהליך הוגן), הייק חושב שאין דרך לדעת.</p><p>הסיבה: <strong>השוק קיים בדיוק כדי לתאם פעולות בלי שמישהו יידע הכל.</strong> ברגע שמישהו ינסה להחליט "מי ראוי לכמה", הוא בעצם דורש ידע שלא קיים.</p><p>הוויכוח הזה לא נסגר. <strong>אבל הייק הצליח לשנות איך אנשים חושבים על המילה "צדק".</strong>',
            contentEn: 'Hayek\'s critique isn\'t moral. <strong>It relates to the limits of knowledge.</strong></p><p>Nozick claimed: "This distribution has no moral justification." Hayek claimed: <strong>"It\'s not even possible to know which distribution is just."</strong> The difference is fundamental. Nozick believes there is an answer (a fair process). Hayek thinks there is no way to know.</p><p>The reason: <strong>the market exists precisely to coordinate actions without anyone knowing everything.</strong> The moment someone tries to decide "who deserves how much," they are demanding knowledge that doesn\'t exist.</p><p>This debate isn\'t settled. <strong>But Hayek succeeded in changing how people think about the word "justice."</strong>',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "שוק שמייצר מיליארדים לבעלי הון ומשאיר עובדים בעוני, הוא לא צודק". איך הייק היה מערער על הטענה הזו?',
            questionEn: 'A friend says: "A market that produces billions for capital owners and leaves workers in poverty is not just." How would Hayek challenge this claim?',
            options: [
              'השוק לא מחליט, ולכן אי אפשר לכנותו "צודק" או "לא צודק"',
              'הייק היה מסכים, אי שוויון תמיד מעיד על חוסר צדק',
              'הייק היה מציע מס גבוה על בעלי ההון'
            ],
            optionsEn: [
              'The market doesn\'t decide, so it can\'t be called "just" or "unjust"',
              'Hayek would agree, inequality always indicates a lack of justice',
              'Hayek would propose a high tax on capital owners'
            ],
            correctIndex: 0,
            explanation: 'זו הביקורת המהותית של הייק. <strong>השוק אינו "סוכן" שיכול לפעול בצדק או בעוול.</strong> הוא תוצאה של מיליוני פעולות נפרדות. לקרוא לתוצאה שלו "לא צודקת" זו טעות בשפה, בדיוק כמו לקרוא לרוח "לא צודקת".',
            explanationEn: 'This is Hayek\'s substantive critique. <strong>The market is not an "agent" that can act justly or unjustly.</strong> It is the result of millions of separate actions. Calling its outcome "unjust" is a linguistic error, just like calling the wind "unjust."',
          },
          {
            type: 'quiz',
            question: 'מה ההבדל המהותי בין הביקורת של נוזיק לזו של הייק על "צדק חברתי"?',
            questionEn: 'What is the fundamental difference between Nozick\'s and Hayek\'s critiques of "social justice"?',
            options: [
              'אין ביניהם הבדל, שניהם ליברטריאנים',
              'נוזיק נתן הצדקה מוסרית, הייק טען שהמושג חסר משמעות',
              'נוזיק התנגד לבחירה חופשית, הייק תמך בה'
            ],
            optionsEn: [
              'There is no difference between them, both are libertarians',
              'Nozick gave a moral justification, Hayek claimed the concept is meaningless',
              'Nozick opposed free choice, Hayek supported it'
            ],
            correctIndex: 1,
            explanation: 'זה ההבדל החשוב בין השניים. <strong>נוזיק נותן הצדקה חיובית לתוצאות השוק</strong> (אם התהליך היה הוגן, התוצאה צודקת). <strong>הייק נותן ביקורת שלילית על הכלי המוסרי</strong> (אנחנו פשוט לא יודעים מספיק כדי להחליט מהי חלוקה צודקת).',
            explanationEn: 'This is the important difference between the two. <strong>Nozick gives a positive justification for market outcomes</strong> (if the process was fair, the result is just). <strong>Hayek gives a negative critique of the moral tool</strong> (we simply don\'t know enough to decide what a just distribution is).',
          },
          {
            type: 'quiz',
            question: 'מדינה רוצה להגדיל מסים על מיליונרים כדי לממן מערכת חינוך טובה יותר. בהתבסס על הייק, מהי הביקורת הצפויה ביותר על המהלך?',
            questionEn: 'A country wants to increase taxes on millionaires to fund a better education system. Based on Hayek, what is the most expected critique of this move?',
            options: [
              'המהלך לא צודק כי הוא לוקח כסף מאנשים',
              'המהלך הוא בחירה פוליטית, לא "צדק חברתי"',
              'המהלך מצוין, יש לבצע אותו'
            ],
            optionsEn: [
              'The move is unjust because it takes money from people',
              'The move is a political choice, not "social justice"',
              'The move is excellent, it should be implemented'
            ],
            correctIndex: 1,
            explanation: 'הייק לא היה אומר שאסור למסות. <strong>הוא היה אומר שהשפה משנה.</strong> ניתן לטעון שמערכת חינוך טובה מועילה לחברה. אבל לקרוא לזה "צדק חברתי" זה להעמיד פנים שיש תשובה אובייקטיבית, כשבעצם זו בחירה ערכית.',
            explanationEn: 'Hayek wouldn\'t say that taxation is forbidden. <strong>He would say that the language matters.</strong> One can argue that a good education system benefits society. But calling it "social justice" is pretending there is an objective answer, when in fact it\'s a value choice.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 6, title: 'יכולות אנושיות', titleEn: 'Human Capabilities', thinker: 'אמרטיה סן', thinkerEn: 'Amartya Sen', thinkerId: 'sen', xp: 50, sections: [
          {
            type: 'idea',
            title: 'יכולות אנושיות', titleEn: 'Human Capabilities',
            content: 'ראינו את רולס, נוזיק והייק חולקים על השאלה: <strong>איזו חלוקה צודקת?</strong></p><p><strong>אמרטיה סן הציע לשנות את השאלה לגמרי.</strong></p><p>סן, הכלכלן ההודי שזכה בנובל ב-1998, טען שכל הוויכוח הקודם פספס משהו מרכזי. <strong>הוא דיבר על מה אנשים מקבלים. אבל לא על מה הם יכולים לעשות.</strong></p><p>תחשוב על שני אנשים שקיבלו אותה משכורת, 10,000 שקלים. <strong>הראשון בריא, בעל השכלה, חי בעיר עם תחבורה ציבורית.</strong> השני סובל ממחלה כרונית, בלי השכלה, גר בכפר נידח. <strong>האם החלוקה ביניהם שווה?</strong></p><p>טכנית כן. <strong>בפועל לא.</strong> הראשון יכול לעבוד, ללמוד, להתחתן, לטייל. השני בקושי משלם את הוצאות הרפואה שלו.</p><p>מכאן הרעיון של סן: <strong>צדק נמדד לא במה שיש לך, אלא במה שאתה מסוגל לעשות.</strong> הוא קרא לזה <strong>"גישת היכולות"</strong>. השאלה החשובה היא: <strong>איזה חיים אדם יכול לחיות?</strong> לא: כמה כסף הוא מחזיק.</p><p>זה משנה הכל. כי <strong>הון הוא רק אמצעי, לא מטרה.</strong> המטרה היא חיים שאדם בוחר לחיות.',
            contentEn: 'We saw Rawls, Nozick, and Hayek disagree on the question: <strong>which distribution is just?</strong></p><p><strong>Amartya Sen proposed to change the question entirely.</strong></p><p>Sen, the Indian economist who won the Nobel Prize in 1998, argued that the previous debate missed something central. <strong>It spoke about what people receive. But not about what they can do.</strong></p><p>Think about two people who received the same salary, $10,000. <strong>The first is healthy, educated, lives in a city with public transportation.</strong> The second suffers from a chronic illness, has no education, lives in a remote village. <strong>Is the distribution between them equal?</strong></p><p>Technically yes. <strong>In practice no.</strong> The first can work, study, marry, travel. The second barely pays his medical expenses.</p><p>From this comes Sen\'s idea: <strong>justice is measured not by what you have, but by what you are able to do.</strong> He called it <strong>"the capability approach."</strong> The important question is: <strong>what kind of life can a person live?</strong> Not: how much money does he hold.</p><p>This changes everything. Because <strong>wealth is just a means, not an end.</strong> The end is the life a person chooses to live.',
          },
          {
            type: 'source',
            title: 'גישת היכולות', titleEn: 'The Capability Approach',
            quote: '״השאלה החשובה ביותר אינה כמה משאבים יש לאדם, אלא איזה חיים הוא מסוגל לחיות. אדם עם אותה הכנסה אך בריאות לקויה, נכות, או חוסר השכלה, אינו במצב שווה לאדם בריא ומשכיל. צדק חברתי דורש לבחון את היכולות, לא רק את האמצעים.״',
            quoteEn: '"The most important question is not how many resources a person has, but what kind of life he is able to live. A person with the same income but poor health, disability, or lack of education, is not in an equal state to a healthy and educated person. Social justice requires examining capabilities, not just means."',
            attr: 'אמרטיה סן, פיתוח כחירות, 1999',
            attrEn: 'Amartya Sen, Development as Freedom, 1999',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'נחשוב על אדם בכיסא גלגלים שגר במדינה עשירה. <strong>יש לו 10,000 דולר בחודש.</strong> טכנית, הוא לא עני.</p><p>אבל אם המדינה לא בנתה רמפות, מעליות, או תחבורה נגישה, <strong>הכסף שלו לא יכול לקנות לו את היכולת לצאת מהבית.</strong> אם המעסיקים לא מקבלים אנשים עם מוגבלויות, <strong>הכסף לא יכול לקנות לו עבודה.</strong></p><p>לפי כל ההוגים הקודמים, האיש הזה בסדר. <strong>הוא קיבל את חלקו ההוגן.</strong> לפי סן, <strong>לא.</strong> סן היה אומר: "אתם מתייחסים לכסף כאל מטרה. הוא רק אמצעי. <strong>השאלה היא מה אנשים יכולים לעשות עם הכסף, ולא כמה כסף יש להם.</strong>"</p><p>סן זיהה שיש יכולות בסיסיות שכל אדם צריך להיות מסוגל לממש: <strong>בריאות, חינוך, השתתפות בקהילה, חופש בחירה אמיתי.</strong> חברה צודקת, לפי סן, <strong>לא חייבת לדאוג שלכל אחד יהיה אותו דבר. אבל היא כן חייבת לדאוג שלכל אחד תהיה אותה רמה בסיסית של יכולות.</strong>',
            contentEn: 'Let\'s think about a person in a wheelchair living in a wealthy country. <strong>He has $10,000 a month.</strong> Technically, he is not poor.</p><p>But if the country didn\'t build ramps, elevators, or accessible transportation, <strong>his money cannot buy him the capability to leave his home.</strong> If employers don\'t hire people with disabilities, <strong>the money cannot buy him a job.</strong></p><p>According to all the previous thinkers, this man is fine. <strong>He received his fair share.</strong> According to Sen, <strong>no.</strong> Sen would say: "You\'re treating money as the end. It\'s just a means. <strong>The question is what people can do with the money, not how much money they have.</strong>"</p><p>Sen identified that there are basic capabilities every person should be able to realize: <strong>health, education, participation in community, real freedom of choice.</strong> A just society, according to Sen, <strong>doesn\'t have to ensure that everyone has the same thing. But it does have to ensure that everyone has the same basic level of capabilities.</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'סן הציע פתרון שמשלב חלקים משלוש העמדות הקודמות.</p><p><strong>מרולס</strong> הוא לקח: יש זכויות יסוד שצריכות להיות שוות. אבל סן הגדיר אותן באופן ספציפי, כיכולות, לא כמשאבים.</p><p><strong>מנוזיק</strong> הוא לקח: חופש בחירה הוא קריטי. אבל סן הוסיף, <strong>חופש בלי יכולת הוא ריק.</strong> מה הטעם בחירות חופשית של אדם שלא יכול לקרוא?</p><p><strong>מהייק</strong> הוא לקח: אי אפשר להחליט מראש איזה חיים אנשים יבחרו. <strong>לכן ההתערבות לא צריכה להיות בחלוקת תוצאות, אלא בבניית יכולות.</strong></p><p>זו תרומה ייחודית. <strong>סן לא הציע עוד עמדה מתחרה, אלא דרך לחבר בין העמדות הקיימות.</strong>',
            contentEn: 'Sen offered a solution that combines parts from the three previous positions.</p><p><strong>From Rawls</strong> he took: there are basic rights that should be equal. But Sen defined them specifically, as capabilities, not as resources.</p><p><strong>From Nozick</strong> he took: free choice is critical. But Sen added, <strong>freedom without capability is empty.</strong> What\'s the point of free choice for a person who cannot read?</p><p><strong>From Hayek</strong> he took: it\'s impossible to decide in advance what kind of lives people will choose. <strong>Therefore intervention shouldn\'t be in distribution of outcomes, but in building capabilities.</strong></p><p>This is a unique contribution. <strong>Sen didn\'t propose another competing position, but a way to connect existing positions.</strong>',
          },
          {
            type: 'quiz',
            question: 'שני אזרחים במדינה מסוימת מקבלים מהממשלה קצבה חודשית זהה לחלוטין של 8,000 שקלים. האזרח הראשון הוא צעיר בריא ומשכיל, ואילו האזרח השני הוא קשיש סיעודי הזקוק לטיפול רפואי יקר סביב השעון. כיצד אמרטיה סן היה בוחן את מצבם הכלכלי?',
            questionEn: 'Two citizens in a certain country receive an identical monthly allowance of $8,000 from the government. The first citizen is a young, healthy and educated person, while the second citizen is an elderly bedridden person requiring expensive 24-hour medical care. How would Amartya Sen examine their economic situation?',
            options: [
              'החלוקה אינה שוויונית או צודקת, כיוון שעל אף שהאמצעים הכספיים שווים, היכולת הממשית של השני לתרגם את הכסף לחיים בכבוד נמוכה בהרבה',
              'החלוקה צודקת לחלוטין, כיוון שברגע שהכסף שחולק הוא שווה, השוק החופשי יביא את שניהם לאותה נקודת יעילות',
              'החלוקה אינה צודקת, כיוון שלפי הייק המדינה לעולם אינה רשאית להעניק קצבאות שוות לאנשים בעלי כישורים שונים'
            ],
            optionsEn: [
              'The distribution is not equal or just, because although the financial means are equal, the actual ability of the second to translate the money into a life of dignity is much lower',
              'The distribution is completely just, because once the money distributed is equal, the free market will bring both to the same point of efficiency',
              'The distribution is not just, because according to Hayek the state is never entitled to provide equal allowances to people with different abilities'
            ],
            correctIndex: 0,
            explanation: 'זהו לב הטיעון של סן. <strong>כסף הוא רק אמצעי.</strong> אדם חולה זקוק להרבה יותר משאבים כדי להגיע לאותה רמת יכולת בסיסית שאדם בריא משיג בקלות. <strong>שוויון בהכנסה אינו שוויון אמיתי בחירות.</strong>',
            explanationEn: 'This is the heart of Sen\'s argument. <strong>Money is only a means.</strong> A sick person needs much more resources to reach the same basic level of capability that a healthy person achieves easily. <strong>Equality in income is not real equality in freedoms.</strong>',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "הגישה של סן היא פשוט גרסה חזרתית של הסוציאליזם של מרקס. הוא רק רוצה שהמדינה תחלק את כל התוצאות הכלכליות בצורה שווה בין כולם". כיצד תערער על טענתו?',
            questionEn: 'A friend says: "Sen\'s approach is just a recycled version of Marx\'s socialism. He only wants the state to distribute all economic outcomes equally among everyone." How would you challenge his claim?',
            options: [
              'החבר צודק, סן אכן דרש לבטל את מנגנון השוק החופשי ולפקח על כל המחירים כמו אקווינס',
              'החבר טועה, כיוון שסן האמין שהמדינה לא צריכה להתערב בכלל, בהתאמה מוחלטת לעמדת נוזיק',
              'החבר טועה, סן הושפע מהייק ומנוזיק והדגיש שחופש בחירה הוא קריטי. המדינה לא צריכה להנדס את תוצאות החיים, אלא להבטיח את היכולות הבסיסיות לבחור'
            ],
            optionsEn: [
              'The friend is right, Sen did demand to abolish the free market mechanism and supervise all prices like Aquinas',
              'The friend is wrong, because Sen believed the state shouldn\'t intervene at all, in complete alignment with Nozick\'s position',
              'The friend is wrong. Sen was influenced by Hayek and Nozick and emphasized that free choice is critical. The state shouldn\'t engineer the outcomes of life, but ensure the basic capabilities to choose'
            ],
            correctIndex: 2,
            explanation: 'סן אינו סוציאליסט שמבקש שוויון בתוצאות. <strong>הוא מקבל מהייק ומנוזיק את החשיבות של חופש הבחירה.</strong> סן לא רוצה שהמדינה תחליט עבור האדם איזה חיים לחיות. הוא טוען שכדי שלחופש הזה יהיה ערך, המדינה חייבת לצייד את האדם ביכולות יסוד.',
            explanationEn: 'Sen isn\'t a socialist seeking equality of outcomes. <strong>He accepts from Hayek and Nozick the importance of free choice.</strong> Sen doesn\'t want the state to decide for the person what kind of life to live. He claims that for this freedom to have value, the state must equip the person with basic capabilities.',
          },
          {
            type: 'quiz',
            question: 'נמל תעופה מודרני מציע מערכת שלטונית מתקדמת, חנויות פטורות ממס, ומסלולים מהירים למי שמשלם כסף רב, אך אין בו אף מעלית, רמפה או שילוט נגיש לאנשים עם מוגבלויות. כיצד הגישות של פארטו וסן היו שופטות את המצב בנמל התעופה?',
            questionEn: 'A modern airport offers an advanced signage system, duty-free shops, and fast tracks for those who pay a lot of money, but it has no elevators, ramps, or accessible signage for people with disabilities. How would the approaches of Pareto and Sen judge the situation at the airport?',
            options: [
              'שניהם היו מסכימים שהמצב אינו יעיל ואינו צודק, ויש להרוס את נמל התעופה ולבנותו מחדש',
              'פארטו עשוי להגדיר את המצב כ"יעיל" (כי שינוי יפגע ברווחי החברות), בעוד שסן יגדיר אותו כ"לא צודק" כי הוא מונע מאנשים יכולת תנועה בסיסית',
              'פארטו יגדיר את המצב כלא יעיל, בעוד שסן יסכים איתו שהמצב צודק לחלוטין כל עוד העסקאות נעשו מרצון'
            ],
            optionsEn: [
              'Both would agree that the situation is neither efficient nor just, and the airport should be demolished and rebuilt',
              'Pareto might define the situation as "efficient" (because change would harm the profits of companies), while Sen would define it as "unjust" because it denies people basic capability of movement',
              'Pareto would define the situation as inefficient, while Sen would agree with him that the situation is completely just as long as transactions were made voluntarily'
            ],
            correctIndex: 1,
            explanation: 'עבור הכלכלן הפארטיאני, אם חנויות הנמל מרוויחות והנוסעים העשירים מרוצים, המערכת יכולה להיחשב יעילה. <strong>עבור סן, זהו עיוות מוסרי חריף.</strong> המערכת שוללת מקבוצה שלמה של בני אדם יכולת אנושית בסיסית של חופש תנועה והשתתפות במרחב הציבורי.',
            explanationEn: 'For the Paretian economist, if the airport shops are profitable and the wealthy passengers are satisfied, the system can be considered efficient. <strong>For Sen, this is a sharp moral distortion.</strong> The system denies an entire group of human beings the basic human capability of freedom of movement and participation in public space.',
          },
          { type: 'quiz_summary' },
        ] },
        { id: 7, title: 'צדק כלכלי', titleEn: 'Economic Justice', thinker: 'סיכום פרק', thinkerEn: 'Chapter Summary', thinkerId: null, xp: 50, isSummary: true, sections: [
          {
            type: 'idea',
            title: 'צדק כלכלי', titleEn: 'Economic Justice',
            content: 'התחלנו את הפרק בשאלה: <strong>האם החלוקה הכלכלית הנוכחית היא צודקת?</strong></p><p>עכשיו, אחרי שישה דיאלוגים, אנחנו רואים שזו לא שאלה אחת. <strong>זו שאלה שמתפצלת לשאלות רבות.</strong> איך מודדים צדק? לפי תהליך או תוצאה? לפי משאבים או יכולות? והאם יש בכלל תשובה אובייקטיבית?',
            contentEn: 'We began the chapter with a question: <strong>is the current economic distribution just?</strong></p><p>Now, after six dialogues, we see that this isn\'t one question. <strong>It\'s a question that splits into many.</strong> How do we measure justice? By process or outcome? By resources or capabilities? And is there even an objective answer?',
          },
          {
            type: 'source',
            isRecap: true,
            title: 'המסע שעברנו', titleEn: 'The Journey We Traveled',
            quote: '״אקווינס: יש מחיר צודק. פארטו: יעילות אינה צדק. רולס: צדק נמדד מאחורי מסך הבערות. נוזיק: צדק הוא תהליך, לא תוצאה. הייק: \'צדק חברתי\' חסר משמעות. סן: צדק הוא יכולות אנושיות.״',
            quoteEn: '"Aquinas: there is a just price. Pareto: efficiency is not justice. Rawls: justice is measured behind the veil of ignorance. Nozick: justice is process, not outcome. Hayek: \'social justice\' is meaningless. Sen: justice is human capabilities."',
            attr: 'סיכום פרק 4',
            attrEn: 'Chapter 4 Summary',
            content: '<strong>אקווינס</strong> פתח את השאלה לפני 750 שנה. הוא טען שיש "מחיר צודק" שמשקף את העלות האמיתית של ייצור, ומחיר שמנצל מצוקה הוא חטא, גם אם הוא חוקי. <strong>לא כל מה שחוקי בשוק הוא צודק.</strong></p><p><strong>פארטו</strong> ניסה להתחמק מהשאלה. הוא הציע "יעילות" כקריטריון אובייקטיבי במקום צדק. <strong>אבל יעילות יכולה לעמוד בכל חלוקה, אפילו הקיצונית ביותר.</strong></p><p><strong>רולס</strong> החזיר את שאלת הצדק למרכז. הוא הציע ניסוי מחשבתי, "מסך הבערות", שיאפשר לחשוב על צדק בלי הטיות אישיות. <strong>חברה צודקת היא חברה שגם החלש בה יכול לחיות בכבוד.</strong></p><p><strong>נוזיק</strong> הציע מסגרת הפוכה: צדק הוא בתהליך, לא בתוצאה. <strong>אם כל פעולה הייתה חופשית והוגנת, התוצאה צודקת, גם אם היא בלתי שוויונית.</strong></p><p><strong>הייק</strong> ערער על כל המסגרת. <strong>המושג "צדק חברתי" עצמו חסר משמעות,</strong> טען. השוק הוא תהליך ספונטני, ולא ניתן לכנות את תוצאתו "צודקת" או "לא צודקת".</p><p><strong>סן</strong> הציע ניסוח חדש. <strong>צדק אינו עניין של חלוקת משאבים, אלא של יכולות אנושיות.</strong> השאלה הנכונה היא לא "כמה יש לך", אלא "מה אתה יכול לעשות".',
            contentEn: '<strong>Aquinas</strong> opened the question 750 years ago. He argued that there is a "just price" reflecting the true cost of production, and that a price that exploits distress is a sin, even if it\'s legal. <strong>Not everything legal in the market is just.</strong></p><p><strong>Pareto</strong> tried to escape the question. He proposed "efficiency" as an objective criterion instead of justice. <strong>But efficiency can stand in any distribution, even the most extreme.</strong></p><p><strong>Rawls</strong> brought the question of justice back to the center. He proposed a thought experiment, "the veil of ignorance," that would allow thinking about justice without personal biases. <strong>A just society is one in which even the weakest can live with dignity.</strong></p><p><strong>Nozick</strong> proposed an opposite framework: justice is in the process, not in the outcome. <strong>If every action was free and fair, the result is just, even if it\'s unequal.</strong></p><p><strong>Hayek</strong> challenged the entire framework. <strong>The concept of "social justice" itself is meaningless,</strong> he argued. The market is a spontaneous process, and its outcome cannot be called "just" or "unjust."</p><p><strong>Sen</strong> proposed a new formulation. <strong>Justice is not about distribution of resources, but about human capabilities.</strong> The right question is not "how much do you have," but "what can you do."',
          },
          {
            type: 'explanation',
            title: 'מה למדנו בעצם', titleEn: 'What We Actually Learned',
            content: 'הוויכוח הזה לא נסגר. <strong>ואולי לא יכול להיסגר.</strong> כי כל הוגה הציג קריטריון אחר לבחינת צדק, וכל הקריטריונים לגיטימיים.</p><p><strong>מה כן השתנה</strong> הוא איך אנחנו מדברים על צדק. אחרי הפרק הזה, אי אפשר להגיד "השוק צודק" או "השוק לא צודק" באופן סתמי. <strong>חייבים לציין: לפי איזה קריטריון?</strong></p><p>זו תרומה משמעותית. הפרק הזה לא נתן לנו תשובה אחת לשאלת הצדק. <strong>הוא נתן לנו את הכלים לחשוב עליה ביושר.</strong>',
            contentEn: 'This debate is not closed. <strong>And perhaps it cannot be closed.</strong> Because each thinker presented a different criterion for examining justice, and all the criteria are legitimate.</p><p><strong>What did change</strong> is how we talk about justice. After this chapter, you cannot say "the market is just" or "the market is unjust" in a vague way. <strong>You must specify: according to which criterion?</strong></p><p>This is a significant contribution. This chapter didn\'t give us one answer to the question of justice. <strong>It gave us the tools to think about it honestly.</strong>',
          },
          {
            type: 'depth',
            title: 'השאלה לפרק הבא', titleEn: 'The Question for the Next Chapter',
            content: 'עד עכשיו, כל ההוגים בפרק הניחו דבר אחד: <strong>אנשים שוקלים את הבחירות שלהם באופן רציונלי.</strong> רולס מאחורי מסך הבערות. נוזיק במשחק וילט צ\'יימברליין. סן בבחירת חיים שראויים.</p><p>אבל מה אם זו הנחה שגויה? <strong>מה אם בני אדם לא רציונליים בכלל?</strong></p><p>זו השאלה של פרק 5: <strong>כלכלה התנהגותית.</strong> מקהנמן ועד תיילר, איך הטיות קוגניטיביות משנות את הבסיס של הכלכלה כולה.',
            contentEn: 'Until now, all the thinkers in the chapter assumed one thing: <strong>people weigh their choices rationally.</strong> Rawls behind the veil of ignorance. Nozick in the Wilt Chamberlain game. Sen in choosing lives worth living.</p><p>But what if this assumption is wrong? <strong>What if humans aren\'t rational at all?</strong></p><p>This is the question of Chapter 5: <strong>behavioral economics.</strong> From Kahneman to Thaler, how cognitive biases change the foundation of all economics.',
          },
          {
            type: 'quiz',
            question: 'אם נסכם את קווי המתאר של הפרק, איזה היגד מגדיר נכון את נקודת המחלוקת המרכזית בין ג\'ון רולס לבין רוברט נוזיק לגבי צדק כלכלי?',
            questionEn: 'If we summarize the contours of the chapter, which statement correctly defines the central point of disagreement between John Rawls and Robert Nozick regarding economic justice?',
            options: [
              'רולס טען שהשוק החופשי תמיד מגיע ליעילות מושלמת, בעוד שנוזיק דרש פיקוח על כל המחירים כמו אקווינס',
              'רולס התמקד באפיסטמולוגיה וחוסר ידע, בעוד שנוזיק ניסה לחשב את תשואת ההון ההיסטורית (r > g)',
              'רולס האמין שצדק נמדד בתוצאה הסופית וברשת הביטחון לחלש, בעוד שנוזיק האמין שצדק נמדד אך ורק בהיסטוריה של התהליך ובחופש הבחירה'
            ],
            optionsEn: [
              'Rawls argued that the free market always reaches perfect efficiency, while Nozick demanded supervision of all prices like Aquinas',
              'Rawls focused on epistemology and lack of knowledge, while Nozick tried to calculate historical capital return (r > g)',
              'Rawls believed that justice is measured by the final outcome and the safety net for the weak, while Nozick believed that justice is measured solely by the history of the process and freedom of choice'
            ],
            correctIndex: 2,
            explanation: 'זה ציר הוויכוח המרכזי של הפרק. <strong>עבור רולס, חברה אינה יכולה להיחשב צודקת אם התוצאה שלה מפקירה את החלשים ביותר.</strong> עבור נוזיק, אם המצב הושג ללא כפייה ובחירות חופשיות, התוצאה צודקת לחלוטין, וכל ניסיון לתקן אותה הוא עיוות מוסרי.',
            explanationEn: 'This is the central axis of the chapter\'s debate. <strong>For Rawls, a society cannot be considered just if its outcome abandons the weakest.</strong> For Nozick, if the situation was achieved without coercion and through free choices, the outcome is completely just, and any attempt to correct it is a moral distortion.',
          },
          {
            type: 'quiz',
            question: 'חבר אומר: "אני לא מבין את פרידריך הייק. המציאות מראה שיש פערים עצומים בשוק, אז איך הוא יכול להגיד שזה לא עוול חברתי?". כיצד תסביר לו את עמדתו של הייק על פי הסיכום?',
            questionEn: 'A friend says: "I don\'t understand Friedrich Hayek. Reality shows there are enormous gaps in the market, so how can he say it\'s not a social injustice?". How would you explain Hayek\'s position according to the summary?',
            options: [
              'הייק טען שצדק או עוול הם תכונות של התנהגות אנושית מכוונת. השוק הוא סדר ספונטני ללא מתכנן מרכזי, ולכן לייחס לו "צדק" או "רשעות" זו טעות לוגית, בדיוק כמו לגבי מזג האוויר',
              'הייק האמין שהשוק הוא אכן רשע ולא צודק, ולכן הוא קרא למדינה להלאים את כל הנכסים',
              'הייק טען שהפערים קיימים רק בגלל שהצרכנים אינם פועלים ברציונליות מושלמת'
            ],
            optionsEn: [
              'Hayek argued that justice or injustice are properties of intentional human behavior. The market is a spontaneous order without a central planner, so attributing "justice" or "evil" to it is a logical error, just like with the weather',
              'Hayek believed the market is indeed evil and unjust, so he called for the state to nationalize all assets',
              'Hayek argued that the gaps exist only because consumers don\'t act with perfect rationality'
            ],
            correctIndex: 0,
            explanation: 'זו האבחנה הייחודית של הייק. <strong>הוא אינו מכחיש את קיומם של פערים, אלא טוען שהמושג "צדק חברתי" הוא שיבוש מושגי.</strong> כיוון שאף אחד לא "החליט" את תוצאות השוק המבוזרות, אין טעם להגדיר אותן כעוול.',
            explanationEn: 'This is Hayek\'s unique distinction. <strong>He doesn\'t deny the existence of gaps, but argues that the concept of "social justice" is a conceptual distortion.</strong> Since no one "decided" the decentralized outcomes of the market, there\'s no point in defining them as injustice.',
          },
          {
            type: 'quiz',
            question: 'במאמר דעה בעיתון נכתב: "שוויון אמיתי אינו נמדד בחלוקה יבשה של קצבאות כספיות שוות לכולם, אלא ביצירת תנאי רקע המאפשרים לכל אדם, בריא או בעל מוגבלות, משכיל או חסר השכלה, לפתח את חייו וליצור לעצמו עתיד". איזה הוגה מהפרק מייצג בצורה המובהקת ביותר את השקפה זו?',
            questionEn: 'A newspaper op-ed states: "True equality is not measured by a dry distribution of equal monetary allowances to all, but by creating background conditions that enable every person, healthy or disabled, educated or uneducated, to develop their lives and create a future for themselves." Which thinker from the chapter most clearly represents this view?',
            options: [
              'וילפרדו פארטו, כיוון שהוא הגדיר את חלוקת הקצבאות כמצב שאינו אופטימלי בשוק',
              'תומאס אקווינס, כיוון שהוא קבע שקצבאות כספיות קבועות מהוות חטא דתי חמור',
              'אמרטיה סן, כיוון ש"גישת היכולות" שלו מדגישה שהכסף הוא רק אמצעי, והמטרה של חברה צודקת היא להבטיח את החופש הממשי של האדם לפעול ולתפקד'
            ],
            optionsEn: [
              'Vilfredo Pareto, because he defined the distribution of allowances as a state not optimal in the market',
              'Thomas Aquinas, because he ruled that fixed monetary allowances constitute a severe religious sin',
              'Amartya Sen, because his "capability approach" emphasizes that money is only a means, and the goal of a just society is to ensure the actual freedom of the person to act and function'
            ],
            correctIndex: 2,
            explanation: 'זה החידוש של סן. <strong>הוא מעתיק את הפוקוס מחלוקת משאבים אל חלוקת יכולות תפקוד ממשיות.</strong> חברה צודקת לפי סן לא מהנדסת את חיי האדם, אך מחויבת לוודא שיש לו את התשתית הבריאותית, החינוכית והנגישה כדי לממש את חופש הבחירה שלו בפועל.',
            explanationEn: 'This is Sen\'s innovation. <strong>He shifts the focus from distribution of resources to distribution of actual functioning capabilities.</strong> A just society according to Sen doesn\'t engineer the lives of people, but is obligated to ensure they have the health, educational, and accessibility infrastructure to actually realize their freedom of choice.',
          },
          { type: 'quiz_summary' },
        ] },
      ],
    },
    {
      id: 5,
      title: 'צמיחה ופיתוח',
      titleEn: 'Growth and Development',
      subtitle: 'שישה הוגים, שש שכבות של תשובה', subtitleEn: 'Six thinkers, six layers of an answer',
      days: [

// ─── Chapter 5, Dialogue 1 — Solow: Why don't rich countries come to a stop? ───
        { id: 1, title: 'למה הצמיחה נמשכת', titleEn: 'Why Growth Persists', thinker: 'רוברט סולו', thinkerEn: 'Robert Solow', thinkerId: 'solow', xp: 50, sections: [
          {
            type: 'idea',
            title: 'למה הצמיחה נמשכת', titleEn: 'Why Growth Persists',
            content: 'בפרק הקודם שאלנו מה צודק בתוך חברה. עכשיו נשאלת שאלה אחרת: <strong>למה יש חברות עשירות פי עשרים מאחרות?</strong></p><p>עד שנות ה-50 התשובה נראתה מובנת מאליה: הון. מי שצובר יותר מכונות, מפעלים ותשתיות, מייצר יותר. ולכן מדינה ענייה צריכה פשוט לחסוך ולהשקיע.</p><p><strong>רוברט סולו הראה שזה לא יכול לעבוד.</strong></p><p>הטיעון שלו נשען על עיקרון אחד: <strong>תשואה פוחתת להון</strong>. המכונה הראשונה במפעל משנה הכל. העשירית מוסיפה קצת. המאה כמעט לא מוסיפה דבר, ובינתיים גם היא נשחקת ודורשת תחזוקה.</p><p>ולכן, בשלב מסוים, כל ההשקעה החדשה הולכת רק על שמירה על הקיים. המשק מגיע ל<strong>מצב יציב</strong>, והצמיחה נעצרת.</p><p>אבל המשקים העשירים לא נעצרו. ומכאן השאלה: <strong>מה מניע אותם?</strong>',
            contentEn: 'In the previous chapter we asked what is just within a society. Now a different question arises: <strong>why are some societies twenty times richer than others?</strong></p><p>Until the 1950s the answer seemed self-evident: capital. Whoever accumulates more machines, factories and infrastructure produces more. And therefore a poor country simply needs to save and invest.</p><p><strong>Robert Solow showed that this cannot work.</strong></p><p>His argument rests on one principle: <strong>diminishing returns to capital</strong>. The first machine in a factory changes everything. The tenth adds a little. The hundredth adds almost nothing, and meanwhile it too wears out and requires maintenance.</p><p>And therefore, at a certain point, all the new investment goes only toward maintaining what already exists. The economy reaches a <strong>steady state</strong>, and growth comes to a stop.</p><p>But the rich economies did not come to a stop. And from here the question: <strong>what drives them?</strong>',
          },
          {
            type: 'source',
            title: 'שינוי טכנולוגי', titleEn: 'Technical Change',
            quote: '"אני משתמש בביטוי \'שינוי טכנולוגי\' כקיצור לכל סוג של הסטה בפונקציית הייצור. האטות, האצות, שיפורים בהשכלת כוח העבודה, וכל מיני דברים אחרים, כולם יופיעו כ\'שינוי טכנולוגי\'."',
            quoteEn: '"I am using the phrase \'technical change\' as a shorthand expression for any kind of shift in the production function. Slowdowns, speedups, improvements in the education of the labor force, and all sorts of things will appear as \'technical change\'."',
            attr: 'רוברט סולו, "שינוי טכנולוגי ופונקציית הייצור המצרפית", 1957',
            attrEn: 'Robert Solow, "Technical Change and the Aggregate Production Function", 1957',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'סולו לא הסתפק בתיאוריה, <strong>הוא מדד</strong>.</p><p>הוא לקח את נתוני המשק האמריקאי בין 1909 ל-1949, וחילק את הצמיחה בתפוקה לשעת עבודה לשניים: כמה ממנה מוסברת בהון שנצבר, וכמה לא.</p><p>התוצאה הפתיעה את כולם. <strong>רק כ-12.5 אחוז מהצמיחה הוסברו בהון. כל השאר, כ-87.5 אחוז, נשארו בלתי מוסברים.</strong></p><p>השארית הזו קיבלה שם: <strong>"השארית של סולו"</strong>, והיא מה שאנחנו מכנים היום פריון או טכנולוגיה.</p><p><strong>דוגמה שממחישה את זה:</strong> תנו לחקלאי עוד מחרשה, ועוד אחת, ועוד אחת. בשלב מסוים אין לו ידיים. אבל תנו לו זרע משופר, והתפוקה קופצת בלי שנוסף ולו כלי אחד. ההון לא גדל, מה שגדל הוא היכולת להפיק ממנו.',
            contentEn: 'Solow did not settle for theory, <strong>he measured</strong>.</p><p>He took the data of the American economy between 1909 and 1949, and divided the growth in output per hour worked into two: how much of it is explained by accumulated capital, and how much is not.</p><p>The result surprised everyone. <strong>Only about 12.5 percent of the growth was explained by capital. All the rest, about 87.5 percent, remained unexplained.</strong></p><p>This remainder was given a name: <strong>"the Solow residual"</strong>, and it is what we today call productivity or technology.</p><p><strong>An example that illustrates this:</strong> give a farmer another plough, and another, and another. At a certain point he has no more hands. But give him improved seed, and output jumps without a single tool being added. The capital did not grow, what grew is the ability to get something out of it.',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'וכאן נמצא הדבר המעניין ביותר בסולו, והוא גם מה שפותח את כל הפרק.</p><p><strong>הוא זיהה את המנוע המרכזי של הצמיחה, והודה שאין לו הסבר.</strong> בתוך המודל שלו, הטכנולוגיה היא <strong>אקסוגנית</strong>, כלומר נתונה מבחוץ. היא פשוט משתפרת עם הזמן, ואיש אינו יודע למה או כמה.</p><p>הכלכלן משה אברמוביץ ניסח את זה בצורה חריפה יותר וקרא לשארית <strong>"מדד לבורות שלנו"</strong>. כל מה שלא הצלחנו למדוד נכנס לתוכה: טכנולוגיה, השכלה, ניהול, ואפילו טעויות מדידה.</p><p>וצריך גם ביקורת. המודל חזה <strong>התכנסות</strong>: מדינות עניות, שבהן ההון נדיר, אמורות לצמוח מהר יותר ולהדביק את העשירות. בפועל זה קרה רק בחלקן. קוריאה הדביקה, וחלק גדול מאפריקה לא. המודל לא מסביר את הפער הזה.</p><p>ומה שכן החזיק, וזה לא מעט: <strong>ההבנה שצמיחה מתמשכת אינה באה מצבירה אלא משיפור.</strong> ועל כך קיבל נובל ב-1987.</p><p>ומכאן לדיאלוג הבא. סולו הראה שהטכנולוגיה היא המנוע, והשאיר אותה מחוץ למודל. פול רומר ישאל את השאלה הברורה: <strong>מאיפה היא מגיעה?</strong>',
            contentEn: 'And here lies the most interesting thing about Solow, and it is also what opens the whole chapter.</p><p><strong>He identified the central engine of growth, and admitted that he had no explanation for it.</strong> Within his model, technology is <strong>exogenous</strong>, that is, given from outside. It simply improves with time, and nobody knows why or by how much.</p><p>The economist Moses Abramovitz put it more sharply and called the residual <strong>"a measure of our ignorance"</strong>. Everything we did not manage to measure enters into it: technology, education, management, and even measurement errors.</p><p>And criticism is also needed. The model predicted <strong>convergence</strong>: poor countries, where capital is scarce, ought to grow faster and catch up with the rich ones. In practice this happened only in some of them. Korea caught up, and much of Africa did not. The model does not explain that gap.</p><p>And what did hold up, and it is not a little: <strong>the understanding that sustained growth does not come from accumulation but from improvement.</strong> And for this he received the Nobel in 1987.</p><p>And from here to the next dialogue. Solow showed that technology is the engine, and left it outside the model. Paul Romer will ask the obvious question: <strong>where does it come from?</strong>',
          },
          {
            type: 'quiz',
            question: 'לפי סולו, מדוע צבירת הון לבדה אינה יכולה לייצר צמיחה מתמשכת?',
            questionEn: 'According to Solow, why can the accumulation of capital alone not produce sustained growth?',
            options: [
              'משום שהון תמיד נשחק מהר יותר ממה שמספיקים לצבור',
              'משום שהון כלל אינו משפיע על התפוקה',
              'בגלל תשואה פוחתת, שבה כל יחידת הון נוספת מוסיפה פחות',
            ],
            optionsEn: [
              'Because capital always wears out faster than it can be accumulated',
              'Because capital does not affect output at all',
              'Because of diminishing returns, in which each additional unit of capital adds less',
            ],
            correctIndex: 2,
            explanation: 'המכונה הראשונה משנה הכל, והמאה כמעט לא מוסיפה דבר. בשלב מסוים כל ההשקעה החדשה הולכת רק על תחזוקת הקיים, והמשק מגיע למצב יציב.',
            explanationEn: 'The first machine changes everything, and the hundredth adds almost nothing. At a certain point all the new investment goes only toward maintaining what exists, and the economy reaches a steady state.',
          },
          {
            type: 'quiz',
            question: 'מה גילה סולו כשמדד את צמיחת המשק האמריקאי בין 1909 ל-1949?',
            questionEn: 'What did Solow discover when he measured the growth of the American economy between 1909 and 1949?',
            options: [
              'שרוב הצמיחה, כ-87 אחוז, הוסברה בהון שנצבר',
              'שרק כ-12.5 אחוז מהצמיחה הוסברו בהון, והשאר נותרו בלתי מוסברים',
              'שהצמיחה חולקה בערך שווה בשווה בין הון לגורמים אחרים',
            ],
            optionsEn: [
              'That most of the growth, about 87 percent, was explained by accumulated capital',
              'That only about 12.5 percent of the growth was explained by capital, and the rest remained unexplained',
              'That growth was divided roughly equally between capital and other factors',
            ],
            correctIndex: 1,
            explanation: 'זו הייתה התוצאה שהפתיעה את התחום. השארית הבלתי מוסברת, שנקראה "השארית של סולו", היא מה שאנחנו מכנים היום פריון או טכנולוגיה.',
            explanationEn: 'This was the result that surprised the field. The unexplained remainder, which was called "the Solow residual", is what we today call productivity or technology.',
          },
          {
            type: 'quiz',
            question: 'מה חריג בכך שסולו קרא לטכנולוגיה "אקסוגנית"?',
            questionEn: 'What is unusual about Solow calling technology "exogenous"?',
            options: [
              'שהוא טען שטכנולוגיה אינה משפיעה על הצמיחה כלל',
              'שהוא הסביר במדויק כיצד נוצרת טכנולוגיה חדשה',
              'שהוא זיהה את המנוע המרכזי של הצמיחה והשאיר אותו מחוץ למודל',
            ],
            optionsEn: [
              'That he argued technology does not affect growth at all',
              'That he explained precisely how new technology is created',
              'That he identified the central engine of growth and left it outside the model',
            ],
            correctIndex: 2,
            explanation: 'זו הכנות שפתחה את התחום כולו. סולו הראה שהטכנולוגיה מניעה את הצמיחה, והודה שאין לו הסבר מאיפה היא מגיעה. הכלכלן אברמוביץ אף כינה את השארית "מדד לבורות שלנו".',
            explanationEn: 'This is the honesty that opened the whole field. Solow showed that technology drives growth, and admitted that he had no explanation for where it comes from. The economist Abramovitz even called the residual "a measure of our ignorance".',
          },
          { type: 'quiz_summary' },
        ] },

// ─── Chapter 5, Dialogue 2 — Romer: Where do ideas come from? ───
        { id: 2, title: 'מאיפה מגיעים הרעיונות?', titleEn: 'Where do ideas come from?', thinker: 'פול רומר', thinkerEn: 'Paul Romer', thinkerId: 'romer', xp: 50, sections: [
          {
            type: 'idea',
            title: 'מאיפה מגיעים הרעיונות?', titleEn: 'Where do ideas come from?',
            content: 'סולו הראה שהטכנולוגיה היא המנוע, והשאיר אותה מחוץ למודל. <strong>פול רומר שאל את השאלה שנשארה פתוחה: מאיפה היא מגיעה?</strong></p><p>התשובה שלו נשמעת מובנת מאליה, אבל היא לא הייתה. טכנולוגיה אינה נופלת מהשמיים. <strong>היא תוצר של אנשים שמחפשים אותה, ומגיבים לתמריצים.</strong> חוקרים, יזמים וממציאים משקיעים זמן וכסף מפני שהם מצפים להרוויח.</p><p>ומכאן שם התיאוריה: <strong>צמיחה אנדוגנית</strong>. כלומר, הטכנולוגיה נוצרת בתוך המערכת הכלכלית ולא מחוצה לה. וכל מה שמשפיע על החוקרים, מדיניות מס, מימון מחקר, חינוך, משפיע בסופו של דבר על קצב הצמיחה.</p><p>אבל הטענה החזקה באמת היא אחרת: <strong>לרעיונות יש תכונה שאין לשום נכס אחר.</strong>',
            contentEn: 'Solow showed that technology is the engine, and left it outside the model. <strong>Paul Romer asked the question that remained open: where does it come from?</strong></p><p>His answer sounds self-evident, but it was not. Technology does not fall from the sky. <strong>It is the product of people who look for it, and who respond to incentives.</strong> Researchers, entrepreneurs and inventors invest time and money because they expect to profit.</p><p>And from here the name of the theory: <strong>endogenous growth</strong>. That is, technology is created inside the economic system and not outside it. And everything that affects researchers, tax policy, research funding, education, ultimately affects the rate of growth.</p><p>But the really strong claim is a different one: <strong>ideas have a property that no other asset has.</strong>',
          },
          {
            type: 'source',
            title: 'על צמיחה כלכלית', titleEn: 'On Economic Growth',
            quote: '"צמיחה כלכלית מתרחשת בכל פעם שאנשים לוקחים משאבים ומסדרים אותם מחדש בדרכים בעלות ערך רב יותר."',
            quoteEn: '"Economic growth occurs whenever people take resources and rearrange them in ways that are more valuable."',
            attr: 'פול רומר, "צמיחה כלכלית", האנציקלופדיה התמציתית לכלכלה',
            attrEn: 'Paul Romer, "Economic Growth", the Concise Encyclopedia of Economics',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'התכונה נקראת <strong>אי-יריבות</strong>, ובשפה פשוטה: רעיון שאפשר להשתמש בו במקומות רבים בו זמנית, בלי שייגמר.</p><p>מכונה יכולה לעבוד במפעל אחד בכל רגע. <strong>נוסחה יכולה לשמש מיליון מפעלים באותו רגע בדיוק.</strong> וכשהמיליון הראשון משתמשים בה, לא נשאר פחות ממנה למיליון הבא.</p><p><strong>דוגמה מהחיים:</strong> טיפול בהתייבשות באמצעות מים, מלח וסוכר ביחס מדויק. הרעיון עצמו פשוט, והוא הציל מיליוני ילדים. ברגע שמישהו גילה אותו, כל העולם יכול היה להשתמש בו, ולא היה צריך לגלות אותו שוב.</p><p>וכאן נשבר המנגנון של סולו. אצלו יש תשואה פוחתת: כל מכונה נוספת מוסיפה פחות. ברעיונות קורה ההפך: <strong>העלות לייצר את הרעיון הראשוני היא עצומה, אבל השכפול שלו לא עולה כמעט דבר.</strong> אפשר להפיק ממנו עוד ועוד בלי להשקיע מחדש. זו <strong>תשואה עולה</strong>.</p><p>ויש גם רובד שני: ידע מצטבר. כל רעיון קיים מוזיל את גילוי הרעיונות הבאים, כי אין צורך להתחיל מאפס.</p><p>ולכן, לפי רומר, <strong>אין סיבה שהצמיחה תיעצר.</strong>',
            contentEn: 'The property is called <strong>non-rivalry</strong>, and in plain language: an idea that can be used in many places at the same time, without running out.</p><p>A machine can work in one factory at any given moment. <strong>A formula can serve a million factories at exactly the same moment.</strong> And when the first million use it, there is no less of it left for the next million.</p><p><strong>A real-life example:</strong> treating dehydration with water, salt and sugar in a precise ratio. The idea itself is simple, and it saved millions of children. The moment someone discovered it, the whole world could use it, and there was no need to discover it again.</p><p>And here Solow\'s mechanism breaks. With him there are diminishing returns: each additional machine adds less. With ideas the opposite happens: <strong>the cost of producing the initial idea is enormous, but replicating it costs almost nothing.</strong> One can get more and more out of it without investing again. This is <strong>increasing returns</strong>.</p><p>And there is also a second layer: knowledge accumulates. Every existing idea makes discovering the next ideas cheaper, because there is no need to start from zero.</p><p>And therefore, according to Romer, <strong>there is no reason for growth to stop.</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'וכאן רומר נתקל בבעיה, והדרך שבה פתר אותה היא החלק המעניין ביותר.</p><p>אם אפשר להעתיק רעיון בחינם, אף אחד לא ישקיע ביצירתו. מי שיפתח תרופה בעשור של מחקר יגלה שביום למחרת כולם מייצרים אותה.</p><p>הפתרון: <strong>רעיונות חייבים להיות ניתנים להדרה חלקית.</strong> פטנטים, סודיות, יתרון של ראשונים. כלומר הממציא חייב לקבל כוח שוק זמני, אחרת לא ישתלם להמציא.</p><p>וזו מסקנה לא נוחה: <strong>מידה מסוימת של מונופול אינה תקלה בשוק, היא תנאי לצמיחה.</strong> והשאלה כמה בדיוק נשארה פתוחה. הגנה חלשה מדי מרתיעה ממציאים, וחזקה מדי חוסמת את מי שיבוא אחריהם.</p><p>וצריך ביקורת, והיא מכוונת בדיוק לרובד השני. אם ידע מצטבר ומוזיל את הגילוי הבא, היינו מצפים שהצמיחה תאיץ. מספר החוקרים בעולם גדל פי עשרות מאז שנות ה-50, וקצב הצמיחה לא האיץ. מחקר מ-2020 ניסח את זה כ<strong>"רעיונות נעשים קשים יותר למציאה"</strong>: נדרשים היום הרבה יותר משאבים כדי להשיג את אותו שיפור.</p><p>ורומר עצמו תקף את התחום שלו. במאמר מ-2015 הוא טען שכלכלנים משתמשים במתמטיקה כדי לטשטש במקום להבהיר. ועל כך קיבל נובל ב-2018.</p><p>ומכאן לדיאלוג הבא. סולו ורומר הסבירו את המנגנון. אבל אם רעיונות זמינים לכולם, למה מדינות מסוימות לא מאמצות אותם? <strong>דאגלס נורת יטען שהתשובה אינה בטכנולוגיה אלא בכללי המשחק.</strong>',
            contentEn: 'And here Romer ran into a problem, and the way he solved it is the most interesting part.</p><p>If an idea can be copied for free, nobody will invest in creating it. Whoever develops a drug over a decade of research will discover that the next day everyone is manufacturing it.</p><p>The solution: <strong>ideas must be partially excludable.</strong> Patents, secrecy, first-mover advantage. That is, the inventor must receive temporary market power, otherwise it will not be worth inventing.</p><p>And this is an uncomfortable conclusion: <strong>a certain degree of monopoly is not a malfunction in the market, it is a condition for growth.</strong> And the question of exactly how much has remained open. Protection that is too weak deters inventors, and protection that is too strong blocks whoever comes after them.</p><p>And criticism is needed, and it is directed exactly at the second layer. If knowledge accumulates and makes the next discovery cheaper, we would expect growth to accelerate. The number of researchers in the world has grown by tens of times since the 1950s, and the rate of growth did not accelerate. A study from 2020 put it as <strong>"ideas are getting harder to find"</strong>: far more resources are required today to achieve the same improvement.</p><p>And Romer himself attacked his own field. In a 2015 paper he argued that economists use mathematics in order to obscure rather than to clarify. And for this he received the Nobel in 2018.</p><p>And from here to the next dialogue. Solow and Romer explained the mechanism. But if ideas are available to everyone, why do some countries not adopt them? <strong>Douglass North will argue that the answer is not in technology but in the rules of the game.</strong>',
          },
          {
            type: 'quiz',
            question: 'מה הכוונה בכך שרעיונות הם "בלתי יריבים"?',
            questionEn: 'What is meant by saying that ideas are "non-rival"?',
            options: [
              'שאפשר להשתמש בהם במקומות רבים בו זמנית בלי שייגמרו',
              'שאין תחרות בין חוקרים על גילוי רעיונות חדשים',
              'שרעיונות אינם ניתנים להגנה משפטית בשום אופן',
            ],
            optionsEn: [
              'That they can be used in many places at the same time without running out',
              'That there is no competition between researchers over the discovery of new ideas',
              'That ideas cannot be legally protected in any way',
            ],
            correctIndex: 0,
            explanation: 'זו התכונה שמבדילה רעיון מכל נכס אחר. מכונה עובדת במקום אחד בכל רגע, ונוסחה יכולה לשמש מיליון מפעלים באותו רגע בלי שייוותר ממנה פחות.',
            explanationEn: 'This is the property that distinguishes an idea from any other asset. A machine works in one place at any moment, and a formula can serve a million factories at the same moment without any less of it remaining.',
          },
          {
            type: 'quiz',
            question: 'מדוע רומר טען שדרושה הגנה חלקית על רעיונות, כמו פטנטים?',
            questionEn: 'Why did Romer argue that partial protection of ideas, such as patents, is necessary?',
            options: [
              'כדי שהמדינה תוכל לגבות מסים על המצאות חדשות',
              'משום שבלי הגנה אף אחד לא ישקיע ביצירת רעיונות שאפשר להעתיק בחינם',
              'משום שרעיונות מאבדים מערכם כשמשתמשים בהם יותר מדי',
            ],
            optionsEn: [
              'So that the state can collect taxes on new inventions',
              'Because without protection nobody will invest in creating ideas that can be copied for free',
              'Because ideas lose their value when they are used too much',
            ],
            correctIndex: 1,
            explanation: 'זו הבעיה שרומר נאלץ לפתור. דווקא התכונה שהופכת רעיונות לכל כך יקרי ערך, היכולת להעתיק אותם, היא שמסכנת את התמריץ ליצור אותם מלכתחילה.',
            explanationEn: 'This is the problem Romer had to solve. Precisely the property that makes ideas so valuable, the ability to copy them, is what endangers the incentive to create them in the first place.',
          },
          {
            type: 'quiz',
            question: 'מהי הביקורת האמפירית המרכזית על תיאוריית הצמיחה האנדוגנית?',
            questionEn: 'What is the central empirical criticism of endogenous growth theory?',
            options: [
              'שמספר החוקרים גדל דרמטית, אך קצב הצמיחה לא האיץ בהתאם',
              'שרעיונות אינם משפיעים כלל על הצמיחה הכלכלית',
              'שמדינות ללא פטנטים צומחות מהר יותר מאשר מדינות עם פטנטים',
            ],
            optionsEn: [
              'That the number of researchers grew dramatically, but the rate of growth did not accelerate accordingly',
              'That ideas have no effect at all on economic growth',
              'That countries without patents grow faster than countries with patents',
            ],
            correctIndex: 0,
            explanation: 'אם ידע מצטבר ומוזיל את הגילוי הבא, היינו מצפים להאצה. מחקר מ-2020 ניסח את הפער כ"רעיונות נעשים קשים יותר למציאה", כלומר נדרשים יותר משאבים לאותו שיפור.',
            explanationEn: 'If knowledge accumulates and makes the next discovery cheaper, we would expect acceleration. A study from 2020 framed the gap as "ideas are getting harder to find", that is, more resources are required for the same improvement.',
          },
          { type: 'quiz_summary' },
        ] },

// ─── Chapter 5, Dialogue 3 — North: Why don't countries simply copy what works? ───
// Source-line note: docx smoothed North's 1993 Nobel-lecture wording
// (dropped "then" ×2, singularized "activities" → "activity" ×4,
// removed the "organizations – firms –" parenthetical). Card + source
// section below use the real wording, em-dashes preserved (they are
// North's punctuation). See thinkers.js `north` entry for full note.
        { id: 3, title: 'למה אי אפשר רק להעתיק?', titleEn: 'Why Copying Fails', thinker: 'דאגלס נורת', thinkerEn: 'Douglass North', thinkerId: 'north', xp: 50, sections: [
          {
            type: 'idea',
            title: 'למה אי אפשר רק להעתיק?', titleEn: 'Why Copying Fails',
            content: 'סולו ורומר הסבירו את המנגנון. <strong>אבל נשארה חידה: אם רעיונות זמינים לכולם, למה מדינות מסוימות לא מאמצות אותם?</strong></p><p>הידע כיצד לבנות מפעל יעיל, לנהל בנק או לזקק נפט אינו סוד. ובכל זאת הפערים בין מדינות נשארים עצומים.</p><p>דאגלס נורת, היסטוריון כלכלי אמריקאי, טען שהתשובה אינה בטכנולוגיה אלא <strong>בכללים</strong>.</p><p>הוא הגדיר <strong>מוסדות</strong> כ"כללי המשחק": האילוצים שבני אדם יצרו, שמעצבים את האינטראקציה ביניהם. ולא רק חוקים. מוסדות כוללים שלושה דברים: <strong>חוקים פורמליים, נורמות בלתי כתובות, והאכיפה של שניהם.</strong></p><p>וההבחנה המרכזית שלו: <strong>המוסדות הם כללי המשחק, והארגונים הם השחקנים.</strong>',
            contentEn: 'Solow and Romer explained the mechanism. <strong>But a puzzle remained: if ideas are available to everyone, why do some countries not adopt them?</strong></p><p>The knowledge of how to build an efficient factory, run a bank or refine oil is not a secret. And yet the gaps between countries remain enormous.</p><p>Douglass North, an American economic historian, argued that the answer is not in technology but <strong>in the rules</strong>.</p><p>He defined <strong>institutions</strong> as "the rules of the game": the constraints that human beings created, which shape the interaction between them. And not only laws. Institutions include three things: <strong>formal laws, unwritten norms, and the enforcement of both.</strong></p><p>And his central distinction: <strong>the institutions are the rules of the game, and the organizations are the players.</strong>',
          },
          {
            type: 'source',
            title: 'מסגרת מוסדית ותמריצים', titleEn: 'Institutional Framework and Incentives',
            quote: '"אם המסגרת המוסדית מתגמלת פיראטיות, יקומו ארגונים פיראטיים; ואם המסגרת המוסדית מתגמלת פעילויות יצרניות, יקומו ארגונים — חברות — שיעסקו בפעילויות יצרניות."',
            quoteEn: '"If the institutional framework rewards piracy then piratical organizations will come into existence; and if the institutional framework rewards productive activities then organizations – firms – will come into existence to engage in productive activities."',
            attr: 'דאגלס נורת, הרצאת פרס נובל, 1993',
            attrEn: 'Douglass North, Nobel Prize lecture, 1993',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'הנקודה החשובה בציטוט היא <strong>שאין בו שיפוט על אנשים</strong>. הוא לא אומר שבמקום אחד האנשים חרוצים ובאחר עצלים. הוא אומר <strong>שאותם אנשים בדיוק יעשו דברים שונים לגמרי, תלוי במה שמשתלם.</strong></p><p><strong>דוגמה מהחיים:</strong> אדם עם רעיון טוב לעסק, במקום שבו חוזים אינם נאכפים. הוא לא ישקיע, ולא מפני שאינו יזם. הוא יודע שאם יצליח, ייתכן שמישהו יפר את החוזה ולא תהיה לו דרך לגבות. הטכנולוגיה זמינה לו, והתמריץ לא.</p><p>ובאותו מקום בדיוק, פעילות אחרת כן משתלמת: קשרים, השפעה, שליטה במשאב קיים. <strong>אותה אנרגיה יזמית, מופנית לתפיסה במקום ליצירה.</strong></p><p>וזה מסביר למה ייעול של פתרונות לרוב נכשל. <strong>אפשר לייבא מכונות ואפשר לייבא חוקים, אבל אי אפשר לייבא אכיפה ונורמות.</strong>',
            contentEn: 'The important point in the quotation is that <strong>it contains no judgement about people</strong>. It does not say that in one place people are diligent and in another lazy. It says that <strong>exactly the same people will do entirely different things, depending on what pays.</strong></p><p><strong>A real-life example:</strong> a person with a good business idea, in a place where contracts are not enforced. He will not invest, and not because he is not an entrepreneur. He knows that if he succeeds, someone may break the contract and he will have no way to collect. The technology is available to him, and the incentive is not.</p><p>And in that very same place, other activity does pay: connections, influence, control of an existing resource. <strong>The same entrepreneurial energy, directed toward capture instead of creation.</strong></p><p>And this explains why the streamlining of solutions usually fails. <strong>One can import machines and one can import laws, but one cannot import enforcement and norms.</strong>',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'וכאן נורת מגיע לחלק הלא נוח, שהוא גם החשוב ביותר: <strong>תלות בנתיב</strong>.</p><p>השאלה המתבקשת היא למה מדינה עם מוסדות גרועים פשוט לא משנה אותם. והתשובה של נורת: <strong>מפני שמישהו מרוויח מהם.</strong></p><p>מוסדות אינם טעות שממתינה לתיקון. הם שיווי משקל שמישהו מחזיק בו, ולמי שמרוויח מהם יש גם הכוח למנוע את שינויים. ולכן מסלולים היסטוריים נוטים להנציח את עצמם, ומדינה שנכנסה למסלול של קיפאון מתקשה לצאת ממנו.</p><p>וצריך ביקורת רצינית. הטענה על מוסדות קשה למדידה, ויש בה סכנה של <strong>מעגליות</strong>. איך יודעים שהמוסדות של מדינה מסוימת טובים? כי היא עשירה. ולמה היא עשירה? כי המוסדות שלה טובים. כל עוד אין דרך להחליט מראש אילו מוסדות טובים, בלי להציץ בתוצאה, אי אפשר לבדוק אם הטענה נכונה בכלל.</p><p>ויש גם מקרה מטריד: סין צמחה עשורים בקצב חסר תקדים, בלי שלטון חוק במובן שנורת תיאר. נורת עצמו סייג וכתב שצמיחה בטווח קצר אפשרית גם במשטרים אוטוריטריים, ושרק צמיחה ארוכת טווח מחייבת שלטון חוק. האם סין תוכיח או תפריך אותו, טרם הוכרע.</p><p>ועל כך קיבל נובל ב-1993.</p><p>ומכאן לדיאלוג הבא. נורת טען שמוסדות קובעים. <strong>אצ\'מוגלו ורובינסון ישאלו אילו מוסדות בדיוק, ומאיפה הם הגיעו.</strong>',
            contentEn: 'And here North reaches the uncomfortable part, which is also the most important: <strong>path dependence</strong>.</p><p>The obvious question is why a country with bad institutions does not simply change them. And North\'s answer: <strong>because somebody profits from them.</strong></p><p>Institutions are not a mistake waiting to be corrected. They are an equilibrium that somebody is holding in place, and whoever profits from them also has the power to prevent their change. And therefore historical paths tend to perpetuate themselves, and a country that entered a path of stagnation has difficulty getting out of it.</p><p>And serious criticism is needed. The claim about institutions is hard to measure, and it carries a danger of <strong>circularity</strong>. How do we know that a particular country\'s institutions are good? Because it is rich. And why is it rich? Because its institutions are good. As long as there is no way to decide in advance which institutions are good, without peeking at the outcome, it is impossible to test whether the claim is true at all.</p><p>And there is also a troubling case: China grew for decades at an unprecedented rate, without the rule of law in the sense North described. North himself qualified this and wrote that short-term growth is possible under authoritarian regimes too, and that only long-term growth requires the rule of law. Whether China will prove him right or refute him has not yet been settled.</p><p>And for this he received the Nobel in 1993.</p><p>And from here to the next dialogue. North argued that institutions are decisive. <strong>Acemoglu and Robinson will ask which institutions exactly, and where they came from.</strong>',
          },
          {
            type: 'quiz',
            question: 'לפי נורת, מהם "מוסדות"?',
            questionEn: 'According to North, what are "institutions"?',
            options: [
              'הבניינים והארגונים הרשמיים של המדינה',
              'כללי המשחק: חוקים, נורמות בלתי כתובות, והאכיפה שלהם',
              'החברות הגדולות שפועלות במשק',
            ],
            optionsEn: [
              'The buildings and official organizations of the state',
              'The rules of the game: laws, unwritten norms, and their enforcement',
              'The large companies operating in the economy',
            ],
            correctIndex: 1,
            explanation: 'נורת הבחין בין השניים במפורש. המוסדות הם כללי המשחק, והארגונים הם השחקנים. והאכיפה היא החלק שהכי קל לפספס, כי חוק שאינו נאכף אינו משנה את התמריצים.',
            explanationEn: 'North distinguished between the two explicitly. The institutions are the rules of the game, and the organizations are the players. And enforcement is the part it is easiest to miss, because a law that is not enforced does not change the incentives.',
          },
          {
            type: 'quiz',
            question: 'אדם עם רעיון עסקי טוב חי במקום שבו חוזים אינם נאכפים. מה צפוי לפי נורת?',
            questionEn: 'A person with a good business idea lives in a place where contracts are not enforced. What is expected according to North?',
            options: [
              'הוא לא ישקיע, לא מחוסר יזמות אלא מפני שלא יוכל לגבות',
              'הוא יקים את העסק בכל זאת, שכן רעיון טוב מצליח בכל תנאי',
              'הוא יעבור מיד למדינה אחרת שבה החוקים טובים יותר',
            ],
            optionsEn: [
              'He will not invest, not from a lack of entrepreneurship but because he will not be able to collect',
              'He will set up the business anyway, since a good idea succeeds in any conditions',
              'He will immediately move to another country where the laws are better',
            ],
            correctIndex: 0,
            explanation: 'זו הנקודה של נורת, ואין בה שיפוט על אנשים. אותה אנרגיה יזמית קיימת, אבל היא מופנית לאן שמשתלם. כשיצירה אינה מוגנת, תפיסה נעשית משתלמת יותר.',
            explanationEn: 'This is North\'s point, and it contains no judgement about people. The same entrepreneurial energy exists, but it is directed to wherever it pays. When creation is not protected, capture becomes more worthwhile.',
          },
          {
            type: 'quiz',
            question: 'מהי "תלות בנתיב", ומדוע היא מסבירה שמוסדות גרועים נשמרים?',
            questionEn: 'What is "path dependence", and why does it explain that bad institutions are preserved?',
            options: [
              'שמוסדות משתנים באופן אקראי ואין דרך לחזות את התפתחותם',
              'שמסלולים היסטוריים מנציחים את עצמם, כי למי שמרוויח מהם יש כוח לשמרם',
              'שכל המדינות מתכנסות בסופו של דבר לאותם מוסדות',
            ],
            optionsEn: [
              'That institutions change randomly and there is no way to predict their development',
              'That historical paths perpetuate themselves, because whoever profits from them has the power to preserve them',
              'That all countries eventually converge on the same institutions',
            ],
            correctIndex: 1,
            explanation: 'זו התשובה לשאלה למה לא פשוט מתקנים. מוסדות גרועים הם אינם טעות שממתינה לתיקון, הם שיווי משקל שמישהו מחזיק בו, ובדרך כלל יש לו גם הכוח למנוע שינוי.',
            explanationEn: 'This is the answer to the question of why they are not simply fixed. Bad institutions are not a mistake waiting to be corrected, they are an equilibrium that somebody is holding in place, and usually he also has the power to prevent change.',
          },
          { type: 'quiz_summary' },
        ] },

// ─── Chapter 5, Dialogue 4 — Acemoglu and Robinson: Which rules, and for whom? ───
// Dual-author dialogue: thinkerId 'acemoglu' covers both, per the
// Deci/Ryan pattern in psychology chapter 2.
        { id: 4, title: 'אילו כללים, ולמי?', titleEn: 'Which rules, and for whom?', thinker: 'אצ\'מוגלו ורובינסון', thinkerEn: 'Acemoglu and Robinson', thinkerId: 'acemoglu', xp: 50, sections: [
          {
            type: 'idea',
            title: 'אילו כללים, ולמי?', titleEn: 'Which rules, and for whom?',
            content: 'נורת טען שמוסדות קובעים. <strong>דארון אצ\'מוגלו וג\'יימס רובינסון שאלו אילו מוסדות בדיוק</strong>, ופתחו את ספרם בדוגמה שנראית כמו ניסוי מעבדה.</p><p>העיר <strong>נוגאלס</strong> חצויה בגבול. צד אחד באריזונה, צד שני בסונורה שבמקסיקו. אותה גיאוגרפיה, אותו אקלים, אותם שורשים היסטוריים, ולעיתים אותן משפחות. <strong>ובכל זאת, ההכנסה, תוחלת החיים, החינוך והביטחון שונים באופן קיצוני.</strong></p><p>אם לא הגיאוגרפיה ולא התרבות, מה נשאר?</p><p>מכאן ההבחנה שלהם בין שני סוגי מוסדות. <strong>מכילים</strong>, שבהם רבים משתתפים, הקניין מוגן, וכל אחד יכול להקים עסק ולהצליח. ו<strong>מנצלים</strong>, שבהם קבוצה קטנה משתמשת בכוח המדינה לטובתה ומפיקה מהשאר.',
            contentEn: 'North argued that institutions are decisive. <strong>Daron Acemoglu and James Robinson asked which institutions exactly</strong>, and opened their book with an example that looks like a laboratory experiment.</p><p>The city of <strong>Nogales</strong> is divided by the border. One side in Arizona, the other side in Sonora, Mexico. The same geography, the same climate, the same historical roots, and sometimes the same families. <strong>And yet income, life expectancy, education and security differ radically.</strong></p><p>If not geography and not culture, what remains?</p><p>From here their distinction between two kinds of institutions. <strong>Inclusive</strong>, in which many participate, property is protected, and anyone can start a business and succeed. And <strong>extractive</strong>, in which a small group uses the power of the state for its own benefit and extracts from the rest.',
          },
          {
            type: 'source',
            title: 'שתי נוגאלס', titleEn: 'Two Nogaleses',
            quote: '"הם חיים בעולם אחר, שעוצב על ידי מוסדות שונים. המוסדות השונים האלה יוצרים תמריצים שונים מאוד עבור תושבי שתי הנוגאלסים, ועבור היזמים והעסקים שמוכנים להשקיע בהן."',
            quoteEn: '"They live in a different world shaped by different institutions. These different institutions create very disparate incentives for the inhabitants of the two Nogaleses, and for the entrepreneurs and businesses willing to invest there."',
            attr: 'דארון אצ\'מוגלו וג\'יימס רובינסון, "מדוע מדינות נכשלות", 2012',
            attrEn: 'Daron Acemoglu and James Robinson, "Why Nations Fail", 2012',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'ההבחנה אינה בין הרבה מדינה למעט מדינה. היא <strong>בשאלה את מי הכללים משרתים.</strong></p><p><strong>דוגמה מהחיים:</strong> שני אנשים פותחים עסק. הראשון יודע שאם יצליח, הרווח שלו. אם מישהו יפר חוזה, יש בית משפט. ואם יתחרה במישהו חזק, החוק יגן עליו. השני יודע שהצלחה בולטת מדי מזמינה תשומת לב: שותף שנכפה עליו, רישיון שנשלל, מכרז שנסגר מראש.</p><p><strong>שניהם מחשבים נכון. הם פשוט משחקים משחק אחר.</strong></p><p>והקשר למוסדות פוליטיים הוא הלב: לטענתם, קשה לשמור לאורך זמן על כללים כלכליים מכילים <strong>כשהכוח הפוליטי מרוכז ואינו מרוסן</strong>, מפני שמי שמחזיק בו יכול לשנות את הכללים לטובתו.',
            contentEn: 'The distinction is not between more state and less state. It is <strong>in the question of whom the rules serve.</strong></p><p><strong>A real-life example:</strong> two people open a business. The first knows that if he succeeds, the profit is his. If someone breaks a contract, there is a court. And if he competes with someone powerful, the law will protect him. The second knows that success that is too conspicuous invites attention: a partner forced upon him, a licence revoked, a tender closed in advance.</p><p><strong>Both are calculating correctly. They are simply playing a different game.</strong></p><p>And the connection to political institutions is the heart of it: in their view, it is hard to maintain inclusive economic rules over time <strong>when political power is concentrated and unrestrained</strong>, because whoever holds it can change the rules to his own advantage.',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'וכאן השאלה שהופכת את הטיעון לפוליטי: <strong>אם מוסדות מכילים מייצרים יותר עושר, למה האליטות לא פשוט עוברות אליהם?</strong></p><p>התשובה חדה. צמיחה אמיתית כרוכה ב<strong>הרס יוצר</strong>. טכנולוגיות חדשות מחליפות ישנות, ושחקנים חדשים מחליפים ותיקים. ומי שנמצא היום בראש יפסיד מזה, גם אם המשק כולו ירוויח.</p><p>כלומר <strong>ההתנגדות אינה טעות, היא חישוב נכון.</strong> ולכן מוסדות מנצלים נשמרים לא מבורות אלא מאינטרס.</p><p>וצריך ביקורת, והיא לא חלשה.</p><p><strong>ראשית,</strong> דוגמת נוגאלס שנויה במחלוקת. שני הצדדים אינם זהים כפי שמוצג: הצד המקסיקני גדול פי עשרה באוכלוסייתו, ויש שטוענים שהפער מוסבר יותר בהשתלבות בסחר מאשר בסוג המוסדות.</p><p><strong>שנית,</strong> הם דוחים את הגיאוגרפיה והתרבות כמעט לחלוטין, וזו עמדה חזקה מדי. ג\'ארד דיימונד ואחרים חולקים עליה בתוקף.</p><p><strong>ושלישית,</strong> סכנת המעגליות. אם מדינה צומחת נקרא למוסדותיה מכילים, ואם לא, מנצלים. וכך הטענה מתאימה לכל תוצאה בדיעבד, ואין דרך לבדוק אם היא נכונה.</p><p>ועל כך קיבלו נובל ב-2024, יחד עם סיימון ג\'ונסון.</p><p>ומכאן לדיאלוג הבא. כל מה שראינו עד כה מדד צמיחה בתוצר. <strong>אמרטיה סן ישאל אם זה בכלל מה שאנחנו מחפשים.</strong>',
            contentEn: 'And here the question that turns the argument political: <strong>if inclusive institutions produce more wealth, why do elites not simply switch to them?</strong></p><p>The answer is sharp. Real growth involves <strong>creative destruction</strong>. New technologies replace old ones, and new players replace established ones. And whoever is at the top today will lose from this, even if the economy as a whole gains.</p><p>That is, <strong>the resistance is not a mistake, it is a correct calculation.</strong> And therefore extractive institutions are preserved not out of ignorance but out of interest.</p><p>And criticism is needed, and it is not weak.</p><p><strong>First,</strong> the Nogales example is disputed. The two sides are not identical as presented: the Mexican side has ten times the population, and some argue that the gap is explained more by integration into trade than by the type of institutions.</p><p><strong>Second,</strong> they reject geography and culture almost entirely, and this is too strong a position. Jared Diamond and others disagree with it forcefully.</p><p><strong>And third,</strong> the danger of circularity. If a country grows we call its institutions inclusive, and if not, extractive. And so the claim fits any outcome in retrospect, and there is no way to test whether it is true.</p><p>And for this they received the Nobel in 2024, together with Simon Johnson.</p><p>And from here to the next dialogue. Everything we have seen so far measured growth in output. <strong>Amartya Sen will ask whether that is what we are looking for at all.</strong>',
          },
          {
            type: 'quiz',
            question: 'מה מייחד את דוגמת נוגאלס בטיעון של אצ\'מוגלו ורובינסון?',
            questionEn: 'What makes the Nogales example distinctive in Acemoglu and Robinson\'s argument?',
            options: [
              'ששני הצדדים חולקים גיאוגרפיה, אקלים ושורשים, ובכל זאת נבדלים מאוד',
              'שהיא מראה שגיאוגרפיה ואקלים הם הגורם המכריע לפערי עושר',
              'שהיא מוכיחה שתרבות משותפת מבטיחה תוצאות כלכליות דומות',
            ],
            optionsEn: [
              'That the two sides share geography, climate and roots, and yet differ greatly',
              'That it shows geography and climate are the decisive factor in wealth gaps',
              'That it proves a shared culture guarantees similar economic outcomes',
            ],
            correctIndex: 0,
            explanation: 'זה מה שהופך אותה לכמעט ניסוי. אם רוב הגורמים הרגילים זהים משני עברי הגבול, נשאר להסביר את הפער במשהו אחר, ולטענתם זה סוג המוסדות.',
            explanationEn: 'This is what makes it almost an experiment. If most of the usual factors are identical on both sides of the border, what remains is to explain the gap by something else, and in their view that is the type of institutions.',
          },
          {
            type: 'quiz',
            question: 'לפי אצ\'מוגלו ורובינסון, מדוע אליטות מתנגדות למוסדות מכילים, גם כשהם מייצרים יותר עושר?',
            questionEn: 'According to Acemoglu and Robinson, why do elites resist inclusive institutions, even when they produce more wealth?',
            options: [
              'מחוסר הבנה כלכלית של הקשר בין מוסדות לצמיחה',
              'משום שמוסדות מכילים מקטינים את התוצר הכולל של המשק',
              'משום שצמיחה כרוכה בהרס יוצר, ומי שבראש עלול להפסיד ממנה',
            ],
            optionsEn: [
              'From a lack of economic understanding of the connection between institutions and growth',
              'Because inclusive institutions reduce the total output of the economy',
              'Because growth involves creative destruction, and whoever is at the top may lose from it',
            ],
            correctIndex: 2,
            explanation: 'זו הנקודה שהופכת את הטיעון לפוליטי. ההתנגדות אינה בורות אלא חישוב נכון. שחקנים חדשים מחליפים ותיקים, ומי שמחזיק היום בכוח עלול לאבד אותו גם אם כולם ירוויחו.',
            explanationEn: 'This is the point that turns the argument political. The resistance is not ignorance but a correct calculation. New players replace established ones, and whoever holds power today may lose it even if everyone gains.',
          },
          {
            type: 'quiz',
            question: 'מהי סכנת המעגליות בטענה על מוסדות?',
            questionEn: 'What is the danger of circularity in the claim about institutions?',
            options: [
              'שהמוסדות משתנים במעגלים קבועים לאורך ההיסטוריה',
              'שמחליטים אם המוסדות מכילים לפי התוצאה, ואז מסבירים את התוצאה במוסדות',
              'שכל מדינה עוברת בהכרח ממוסדות מנצלים למכילים',
            ],
            optionsEn: [
              'That institutions change in fixed cycles throughout history',
              'That one decides whether institutions are inclusive according to the outcome, and then explains the outcome by the institutions',
              'That every country necessarily moves from extractive to inclusive institutions',
            ],
            correctIndex: 1,
            explanation: 'זו ביקורת רצינית על כל התחום. כשההגדרה של "מוסדות טובים" נקבעת לפי מי שהצליח, הטענה מתאימה לכל תוצאה בדיעבד, ואין דרך להעמיד אותה במבחן.',
            explanationEn: 'This is a serious criticism of the whole field. When the definition of "good institutions" is set according to who succeeded, the claim fits any outcome in retrospect, and there is no way to put it to the test.',
          },
          { type: 'quiz_summary' },
        ] },

// ─── Chapter 5, Dialogue 5 — Sen: Growth for the sake of what? ───
        { id: 5, title: 'צמיחה לשם מה?', titleEn: 'Growth for the sake of what?', thinker: 'אמרטיה סן', thinkerEn: 'Amartya Sen', thinkerId: 'sen', xp: 50, sections: [
          {
            type: 'idea',
            title: 'צמיחה לשם מה?', titleEn: 'Growth for the sake of what?',
            content: 'ארבעת הדיאלוגים עד כה שאלו מה מייצר צמיחה. <strong>אמרטיה סן שאל שאלה שקודמת להם: צמיחה לשם מה?</strong></p><p>הטענה שלו: התוצר אינו המטרה, הוא אמצעי. <strong>אנחנו לא רוצים כסף, אנחנו רוצים את מה שהכסף מאפשר.</strong> ולכן המדד הנכון לפיתוח אינו כמה יוצר, אלא מה אנשים באמת מסוגלים לעשות ולהיות.</p><p>מכאן <strong>גישת היכולות</strong>. מה שנמדד אינו ההכנסה אלא הטווח הממשי של החיים שפתוחים בפני אדם: להיות בריא, להשכיל, להשתתף, לנוע בבטחה.</p><p>ומכאן גם הגדרה מחודשת של עוני. <strong>לא הכנסה נמוכה, אלא שלילה של יכולות.</strong> אדם עני אינו רק מי שחסר לו כסף, אלא מי שהאפשרויות שלו חסומות.',
            contentEn: 'The four dialogues so far asked what produces growth. <strong>Amartya Sen asked a question that comes before them: growth for the sake of what?</strong></p><p>His claim: output is not the goal, it is a means. <strong>We do not want money, we want what money makes possible.</strong> And therefore the right measure of development is not how much is produced, but what people are actually able to do and to be.</p><p>From here the <strong>capability approach</strong>. What is measured is not income but the real range of lives open to a person: to be healthy, to be educated, to participate, to move about safely.</p><p>And from here also a redefinition of poverty. <strong>Not low income, but a deprivation of capabilities.</strong> A poor person is not only someone who lacks money, but someone whose possibilities are blocked.',
          },
          {
            type: 'source',
            title: 'הסרת חוסר חירות', titleEn: 'Removing Unfreedom',
            quote: '"פיתוח מחייב הסרה של מקורות מרכזיים לחוסר חירות: עוני וגם עריצות, הזדמנויות כלכליות דלות וגם קיפוח חברתי שיטתי, הזנחה של שירותים ציבוריים וגם חוסר סובלנות או פעלתנות יתר של מדינות מדכאות."',
            quoteEn: '"Development requires the removal of major sources of unfreedom: poverty as well as tyranny, poor economic opportunities as well as systematic social deprivation, neglect of public facilities as well as intolerance or overactivity of repressive states."',
            attr: 'אמרטיה סן, "פיתוח כחירות", 1999',
            attrEn: 'Amartya Sen, "Development as Freedom", 1999',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'ההבדל בין הכנסה ליכולת נשמע דק, והוא מעשי מאוד.</p><p><strong>דוגמה מהחיים:</strong> שני אנשים מרוויחים בדיוק אותו סכום. הראשון חי במקום שבו יש בית ספר ציבורי, מרפאה ותחבורה. השני חי במקום שבו אין. <strong>אותה הכנסה בדיוק, ושני טווחי חיים שונים לחלוטין.</strong></p><p>ההכנסה זהה, אבל מה שאפשר לעשות איתה שונה. ולכן, לפי סן, <strong>למדוד רק הכנסה זה למדוד את הכלי במקום את התוצאה.</strong></p><p>ומכאן גם המסקנה המעשית שלו. יחד עם הכלכלן מחבוב אל-חק, הוא פיתח ב-1990 את <strong>מדד הפיתוח האנושי</strong>, שמשלב הכנסה, תוחלת חיים והשכלה. לא מושלם, אבל תזכורת קבועה שהתוצר לבדו אינו התמונה.',
            contentEn: 'The difference between income and capability sounds subtle, and it is very practical.</p><p><strong>A real-life example:</strong> two people earn exactly the same sum. The first lives in a place where there is a public school, a clinic and transport. The second lives in a place where there is not. <strong>Exactly the same income, and two entirely different ranges of life.</strong></p><p>The income is identical, but what can be done with it differs. And therefore, according to Sen, <strong>to measure income alone is to measure the tool instead of the result.</strong></p><p>And from here also his practical conclusion. Together with the economist Mahbub ul Haq, he developed in 1990 the <strong>Human Development Index</strong>, which combines income, life expectancy and education. Not perfect, but a constant reminder that output alone is not the picture.',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'וכאן סן אינו סותר את מה שלמדנו בפרק, <strong>הוא ממסגר אותו מחדש</strong>.</p><p>סולו, רומר, נורת ואצ\'מוגלו הסבירו איך מייצרים צמיחה. <strong>סן מזכיר שהצמיחה נמדדת בסוף לפי מה שהיא אפשרה לאנשים לעשות.</strong></p><p>ויש לו גם טענה חדה יותר: <strong>חירויות אינן מותרות שמגיעות אחרי הפיתוח, הן חלק ממנו.</strong> הדוגמה המפורסמת שלו היא שרעב המוני אינו מתרחש בדמוקרטיה מתפקדת, לא מפני שיש בה יותר אוכל, אלא מפני שיש בה עיתונות ובחירות, ושלטון שלא יכול להרשות לעצמו להתעלם.</p><p>וצריך ביקורת, והיא ממשית.</p><p><strong>ראשית,</strong> סן סירב בכוונה לנסח רשימה סופית של יכולות. הוא טען שזה צריך להיקבע בדיון ציבורי. מרתה נוסבאום חלקה עליו וניסחה רשימה משלה, וגם היא ספגה ביקורת על כך שהיא כופה ערכים.</p><p><strong>ושנית, טענה מעשית:</strong> התוצר מתואם חזק כל כך עם בריאות, השכלה ותוחלת חיים, עד שבפועל הוויכוח משנה פחות ממה שנדמה. מי שמכוון לצמיחה מקבל את רוב שאר הדברים ממילא.</p><p>מה שכן נשאר: <strong>ברגע שהתוצר הופך למטרה במקום למדד, קל לשכוח בשביל מה התחלנו.</strong> ועל כך קיבל נובל ב-1998.</p><p>ומכאן לדיאלוג האחרון. הפרק הסביר למה מדינות צומחות. <strong>הדיאלוג הבא ישאל שאלה קשה יותר: האם אנחנו בכלל יודעים לגרום לזה לקרות?</strong>',
            contentEn: 'And here Sen does not contradict what we learned in the chapter, <strong>he reframes it</strong>.</p><p>Solow, Romer, North and Acemoglu explained how growth is produced. <strong>Sen reminds us that growth is measured in the end by what it enabled people to do.</strong></p><p>And he also has a sharper claim: <strong>freedoms are not a luxury that arrives after development, they are part of it.</strong> His famous example is that mass famine does not occur in a functioning democracy, not because there is more food in it, but because there is a free press and there are elections, and a government that cannot afford to ignore.</p><p>And criticism is needed, and it is substantial.</p><p><strong>First,</strong> Sen deliberately refused to formulate a final list of capabilities. He argued that this should be decided in public discussion. Martha Nussbaum disagreed with him and formulated a list of her own, and she too was criticized for imposing values.</p><p><strong>And second, a practical claim:</strong> output is so strongly correlated with health, education and life expectancy, that in practice the argument changes less than it seems. Whoever aims at growth gets most of the other things anyway.</p><p>What does remain: <strong>the moment output becomes the goal instead of the measure, it is easy to forget what we started for.</strong> And for this he received the Nobel in 1998.</p><p>And from here to the last dialogue. The chapter explained why countries grow. <strong>The next dialogue will ask a harder question: do we even know how to make it happen?</strong>',
          },
          {
            type: 'quiz',
            question: 'לפי סן, מהו עוני?',
            questionEn: 'According to Sen, what is poverty?',
            options: [
              'הכנסה הנמוכה מקו מסוים שנקבע בכל מדינה',
              'היעדר גישה לאשראי ולשירותים בנקאיים',
              'שלילה של יכולות, כלומר חסימה של מה שאדם מסוגל לעשות ולהיות',
            ],
            optionsEn: [
              'Income below a certain line set in each country',
              'A lack of access to credit and banking services',
              'A deprivation of capabilities, that is, a blocking of what a person is able to do and to be',
            ],
            correctIndex: 2,
            explanation: 'זו ההגדרה מחדש שסן הציע. הכנסה היא אמצעי, והשאלה היא מה היא מאפשרת בפועל. שני אנשים עם אותה הכנסה יכולים לעמוד מול טווחי חיים שונים לגמרי.',
            explanationEn: 'This is the redefinition Sen proposed. Income is a means, and the question is what it enables in practice. Two people with the same income can face entirely different ranges of life.',
          },
          {
            type: 'quiz',
            question: 'לפי סן, מדוע רעב המוני אינו מתרחש בדמוקרטיה מתפקדת?',
            questionEn: 'According to Sen, why does mass famine not occur in a functioning democracy?',
            options: [
              'משום שעיתונות חופשית ובחירות מחייבות את השלטון להגיב',
              'משום שבדמוקרטיות יש תמיד יותר מזון זמין לאוכלוסייה',
              'משום שדמוקרטיות עשירות יותר מכל שאר המשטרים',
            ],
            optionsEn: [
              'Because a free press and elections oblige the government to respond',
              'Because in democracies there is always more food available to the population',
              'Because democracies are richer than all other regimes',
            ],
            correctIndex: 0,
            explanation: 'זו הטענה שמחברת חירות לפיתוח. לא כמות המזון מכריעה אלא היכולת של הציבור לדרוש תגובה. חירות פוליטית אינה מותרות שמגיעה אחרי הפיתוח, היא חלק ממנו.',
            explanationEn: 'This is the claim that connects freedom to development. It is not the quantity of food that is decisive but the ability of the public to demand a response. Political freedom is not a luxury that arrives after development, it is part of it.',
          },
          {
            type: 'quiz',
            question: 'מהי הביקורת המעשית על גישת היכולות?',
            questionEn: 'What is the practical criticism of the capability approach?',
            options: [
              'שהיא מתעלמת לחלוטין מחשיבות הבריאות והחינוך',
              'שסן ניסח רשימה נוקשה מדי של יכולות שאינה מתאימה לכל תרבות',
              'שהתוצר מתואם חזק עם בריאות והשכלה, ולכן הוויכוח משנה פחות בפועל',
            ],
            optionsEn: [
              'That it ignores entirely the importance of health and education',
              'That Sen formulated too rigid a list of capabilities that does not suit every culture',
              'That output is strongly correlated with health and education, and therefore the argument matters less in practice',
            ],
            correctIndex: 2,
            explanation: 'זו ביקורת שקשה להתעלם ממנה. מדינות שצמחו כלכלית שיפרו ברובן גם תוחלת חיים והשכלה. ולגבי הרשימה, סן דווקא סירב לנסח אחת, ונוסבאום היא שניסתה להשלים את החסר.',
            explanationEn: 'This is a criticism that is hard to ignore. Countries that grew economically mostly improved life expectancy and education as well. And as for the list, Sen actually refused to formulate one, and it was Nussbaum who tried to fill the gap.',
          },
          { type: 'quiz_summary' },
        ] },

// ─── Chapter 5, Dialogue 6 — Easterly: Do we know how to make it happen? ───
// Source-line note: docx wrote "efforts by those who do care"; the real
// White Man's Burden (2006) has "efforts of those who do care". Card +
// source below use the real "of" wording. See thinkers.js `easterly`.
        { id: 6, title: 'אפשר להנדס צמיחה?', titleEn: 'Can Growth Be Engineered?', thinker: 'ויליאם איסטרלי', thinkerEn: 'William Easterly', thinkerId: 'easterly', xp: 50, sections: [
          {
            type: 'idea',
            title: 'אפשר להנדס צמיחה?', titleEn: 'Can Growth Be Engineered?',
            content: 'הפרק הסביר למה מדינות צומחות: טכנולוגיה, רעיונות, מוסדות, חירויות. <strong>אבל נשארה שאלה מעשית: האם אנחנו יודעים לגרום לזה לקרות?</strong></p><p>ויליאם איסטרלי, כלכלן אמריקאי שעבד שנים בבנק העולמי, טען שהתשובה ברובה שלילית. <strong>המערב הוציא טריליוני דולרים על סיוע לפיתוח, ורוב התוכניות הגדולות לא השיגו את יעדיהן.</strong></p><p>וההסבר שלו אינו שאכפת לנו פחות מדי. הוא הפוך: <strong>הבעיה היא בצורה שבה איכפת לנו.</strong></p><p>מכאן ההבחנה המפורסמת שלו בין שני סוגים. <strong>מתכננים</strong> מגיעים מלמעלה עם תוכנית כוללת, יעדים גדולים ותאריכי יעד. ו<strong>מחפשים</strong> מתחילים מלמטה, מבעיה קונקרטית, ומנסים למצוא מה עובד במקום הזה.</p><p>ובלשונו: <strong>המתכננים קובעים מה לספק, והמחפשים מגלים מה נדרש.</strong>',
            contentEn: 'The chapter explained why countries grow: technology, ideas, institutions, freedoms. <strong>But a practical question remained: do we know how to make it happen?</strong></p><p>William Easterly, an American economist who worked for years at the World Bank, argued that the answer is largely negative. <strong>The West spent trillions of dollars on development aid, and most of the large programmes did not achieve their goals.</strong></p><p>And his explanation is not that we care too little. It is the opposite: <strong>the problem is in the way we care.</strong></p><p>From here his famous distinction between two types. <strong>Planners</strong> arrive from above with a comprehensive plan, big targets and target dates. And <strong>searchers</strong> start from below, from a concrete problem, and try to find what works in this particular place.</p><p>And in his words: <strong>the planners determine what to supply, and the searchers find out what is in demand.</strong>',
          },
          {
            type: 'source',
            title: 'אדישות וחוסר יעילות', titleEn: 'Indifference and Ineffectiveness',
            quote: '"אנשים עניים מתים לא רק בגלל אדישות העולם לעוני שלהם, אלא גם בגלל מאמצים לא יעילים של אלה שכן איכפת להם."',
            quoteEn: '"Poor people die not only because of the world\'s indifference to their poverty, but also because of ineffective efforts of those who do care."',
            attr: 'ויליאם איסטרלי, "משא האדם הלבן", 2006',
            attrEn: 'William Easterly, "The White Man\'s Burden", 2006',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'ההבדל המרכזי אינו בכוונות אלא <strong>במשוב ובאחריות</strong>.</p><p><strong>דוגמה מהחיים:</strong> בעל מסעדה קטנה יודע תוך שבוע אם המנה עובדת. הלקוחות חוזרים או לא, והוא מתקן. סוכנות סיוע שמפעילה תוכנית בארץ רחוקה לרוב אינה מקבלת אות כזה. <strong>מי שנהנה מהתוכנית אינו זה שמממן אותה, ולכן אין מנגנון שמסמן כישלון.</strong></p><p>וזו הנקודה החדה של איסטרלי: <strong>התמריצים של הסוכנות מודדים כמה כסף הוצא, ולא מה השתנה.</strong></p><p>הוא הדגים את זה במספרים. מיליארדים הוצאו על יעדים גדולים, בעוד שתרופות למלריה שעולות סנטים בודדים לא הגיעו ליעדן. לא בגלל מחסור בכסף, אלא בגלל שהשרשרת שבין הכסף לאדם נשברה.',
            contentEn: 'The central difference is not in intentions but <strong>in feedback and accountability</strong>.</p><p><strong>A real-life example:</strong> the owner of a small restaurant knows within a week whether a dish works. The customers come back or they do not, and he corrects. An aid agency running a programme in a distant country usually does not receive such a signal. <strong>Whoever benefits from the programme is not the one who funds it, and therefore there is no mechanism that signals failure.</strong></p><p>And this is Easterly\'s sharp point: <strong>the agency\'s incentives measure how much money was spent, and not what changed.</strong></p><p>He illustrated this with numbers. Billions were spent on big targets, while malaria drugs costing a few cents did not reach their destination. Not because of a shortage of money, but because the chain between the money and the person was broken.',
          },
          {
            type: 'depth',
            title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
            content: 'וכאן היה ויכוח ציבורי חריף, וכדאי להביא את שני הצדדים.</p><p>ג\'פרי סאקס, היריב העיקרי שלו, טען שאיסטרלי מוטה לפסימיות. <strong>יש הצלחות גדולות שנולדו דווקא מתכנון:</strong> מיגור האבעבועות השחורות, המהפכה הירוקה, התפשטות האוריינות. ולטעון שתכנון לעולם נכשל זה להתעלם מהן.</p><p>והדרך שבה הוויכוח הוכרע היא החלק המעניין ביותר.</p><p>במקום להתווכח אם סיוע עובד באופן כללי, קבוצת חוקרים הציעה <strong>לבדוק התערבויות ספציפיות בניסויים מבוקרים</strong>, בדיוק כמו בניסוי תרופות. אבהיג\'יט בנרג\'י, אסתר דופלו ומייקל קרמר קיבלו על כך נובל ב-2019.</p><p>והתוצאות היו מפוכחות: <strong>חלק מההתערבויות עבדו מצוין, חלק לא עשו דבר, וחלק הזיקו.</strong> ובלי מדידה, איש לא היה יודע להבחין.</p><p>וצריך ביקורת גם על השיטה הזו. ניסוי שהצליח בכפר אחד לא בהכרח יצליח במדינה אחרת, וזו <strong>בעיית התוקף החיצוני</strong>. ובעיקר: אפשר לבדוק כך חלוקת ספרי לימוד או כילות נגד יתושים, ואי אפשר לבדוק כך מוסדות, משטר או אסטרטגיית צמיחה.</p><p>ומה שנשאר בסוף הפרק, וזה כן: <strong>אנחנו יודעים לא מעט על למה מדינות עשירות. אנחנו יודעים הרבה פחות איך להפוך מדינה ענייה לעשירה.</strong></p><p>ומכאן לפרק הבא. כל מה שראינו כאן הניח שאנשים מגיבים לתמריצים באופן צפוי. בפרק הבא נבדוק את ההנחה הזו עצמה.',
            contentEn: 'And here there was a fierce public argument, and it is worth bringing both sides.</p><p>Jeffrey Sachs, his main opponent, argued that Easterly is biased toward pessimism. <strong>There are great successes that were born precisely from planning:</strong> the eradication of smallpox, the green revolution, the spread of literacy. And to claim that planning always fails is to ignore them.</p><p>And the way the argument was settled is the most interesting part.</p><p>Instead of arguing about whether aid works in general, a group of researchers proposed <strong>testing specific interventions in controlled trials</strong>, exactly as in drug trials. Abhijit Banerjee, Esther Duflo and Michael Kremer received the Nobel for this in 2019.</p><p>And the results were sobering: <strong>some of the interventions worked excellently, some did nothing, and some did harm.</strong> And without measurement, nobody would have known how to tell the difference.</p><p>And criticism is needed of this method as well. An experiment that succeeded in one village will not necessarily succeed in another country, and this is the <strong>problem of external validity</strong>. And above all: one can test in this way the distribution of textbooks or bed nets against mosquitoes, and one cannot test in this way institutions, a regime or a growth strategy.</p><p>And what remains at the end of the chapter, and this does remain: <strong>we know quite a lot about why countries are rich. We know far less about how to make a poor country rich.</strong></p><p>And from here to the next chapter. Everything we saw here assumed that people respond to incentives in a predictable way. In the next chapter we will examine that assumption itself.',
          },
          {
            type: 'quiz',
            question: 'מה ההבדל בין "מתכננים" ל"מחפשים" לפי איסטרלי?',
            questionEn: 'What is the difference between "planners" and "searchers" according to Easterly?',
            options: [
              'מתכננים עובדים בממשלות, ומחפשים עובדים בחברות פרטיות בלבד',
              'מתכננים פועלים מלמעלה עם תוכנית כוללת, ומחפשים מתחילים מבעיה קונקרטית',
              'מתכננים משקיעים יותר כסף, ומחפשים משקיעים פחות',
            ],
            optionsEn: [
              'Planners work in governments, and searchers work in private companies only',
              'Planners operate from above with a comprehensive plan, and searchers start from a concrete problem',
              'Planners invest more money, and searchers invest less',
            ],
            correctIndex: 1,
            explanation: 'ההבדל אינו בכוונות ואף לא בגודל התקציב. הוא בכיוון: תוכנית כוללת שיורדת מלמעלה מול חיפוש פתרון לבעיה מוגדרת במקום מסוים.',
            explanationEn: 'The difference is not in intentions and not even in the size of the budget. It is in the direction: a comprehensive plan coming down from above, versus a search for a solution to a defined problem in a particular place.',
          },
          {
            type: 'quiz',
            question: 'לפי איסטרלי, מדוע סוכנויות סיוע מתקשות לתקן את עצמן?',
            questionEn: 'According to Easterly, why do aid agencies have difficulty correcting themselves?',
            options: [
              'משום שאין להן מספיק תקציב כדי לבחון את פעילותן',
              'משום שהעובדים בהן חסרי מוטיבציה לשפר את עבודתם',
              'משום שמי שנהנה מהתוכנית אינו מי שמממן אותה, ולכן אין משוב על כישלון',
            ],
            optionsEn: [
              'Because they do not have enough budget to examine their own activity',
              'Because their employees lack motivation to improve their work',
              'Because whoever benefits from the programme is not the one who funds it, and therefore there is no feedback on failure',
            ],
            correctIndex: 2,
            explanation: 'זו נקודת התמריצים. בעל עסק מקבל אות מיידי מהלקוחות. בסיוע, השרשרת שבין מי שמשלם למי שמקבל נשברת, והמדד הופך לכמה כסף הוצא ולא למה השתנה.',
            explanationEn: 'This is the point about incentives. A business owner receives an immediate signal from the customers. In aid, the chain between whoever pays and whoever receives is broken, and the measure becomes how much money was spent and not what changed.',
          },
          {
            type: 'quiz',
            question: 'מהי המגבלה המרכזית של ניסויים מבוקרים בכלכלת פיתוח?',
            questionEn: 'What is the central limitation of controlled trials in development economics?',
            options: [
              'שאי אפשר לבדוק בהם שום התערבות בשטח',
              'שהם מודדים רק עלויות ולא תוצאות',
              'שקשה להכליל מהם, ושאי אפשר לבדוק כך מוסדות או אסטרטגיות צמיחה',
            ],
            optionsEn: [
              'That no intervention in the field can be tested in them',
              'That they measure only costs and not results',
              'That it is hard to generalize from them, and that institutions or growth strategies cannot be tested this way',
            ],
            correctIndex: 2,
            explanation: 'זו בעיית התוקף החיצוני. מה שעבד בכפר אחד לא בהכרח יעבוד במקום אחר, ובעיקר, השיטה מתאימה להתערבויות ממוקדות ולא לשאלות הגדולות שהפרק הזה עסק בהן.',
            explanationEn: 'This is the problem of external validity. What worked in one village will not necessarily work elsewhere, and above all, the method suits focused interventions and not the big questions this chapter dealt with.',
          },
          { type: 'quiz_summary' },
        ] },

// ─── Chapter 5, Dialogue 7 — Summary: Why are some countries rich and others poor? ───
        { id: 7, title: 'עשירות ועניות', titleEn: 'Rich Countries, Poor Countries', thinker: 'סיכום פרק', thinkerEn: 'Chapter Summary', thinkerId: null, xp: 50, isSummary: true, sections: [
          {
            type: 'idea',
            title: 'עשירות ועניות', titleEn: 'Rich Countries, Poor Countries',
            content: 'פתחנו את הפרק בשאלה הגדולה ביותר בכלכלה: <strong>למה יש חברות עשירות פי עשרים מאחרות?</strong></p><p>שישה הוגים ענו עליה בשש רמות שונות, וכל אחד מהם חשף שהתשובה הקודמת לא הייתה מספיקה.',
            contentEn: 'We opened the chapter with the biggest question in economics: <strong>why are some societies twenty times richer than others?</strong></p><p>Six thinkers answered it at six different levels, and each of them revealed that the previous answer was not sufficient.',
          },
          {
            type: 'source',
            title: 'המסע שעברנו', titleEn: 'The Journey We Took',
            quote: '"סולו: הון לבדו נעצר, הטכנולוגיה מניעה. רומר: והטכנולוגיה מגיעה מרעיונות. נורת: אבל רעיונות מיושמים רק כשהכללים מתגמלים. אצ\'מוגלו ורובינסון: ואת הכללים קובעת הפוליטיקה. סן: וצמיחה נמדדת במה שהיא מאפשרת. איסטרלי: וגם כשיודעים, קשה לגרום לזה."',
            quoteEn: '"Solow: capital alone comes to a stop, technology drives. Romer: and technology comes from ideas. North: but ideas are applied only when the rules reward it. Acemoglu and Robinson: and the rules are set by politics. Sen: and growth is measured by what it makes possible. Easterly: and even when we know, it is hard to make it happen."',
            attr: 'סיכום פרק 5', attrEn: 'Summary of Chapter 5',
            content: '',
            contentEn: '',
          },
          {
            type: 'explanation',
            title: 'הסבר', titleEn: 'Explanation',
            content: 'סולו הראה שצבירת הון נעצרת בגלל תשואה פוחתת, ושרוב הצמיחה מגיעה מהשארית: <strong>טכנולוגיה ופריון</strong>.</p><p>רומר שאל מאיפה הטכנולוגיה מגיעה, והראה שרעיונות הם בלתי יריבים, ולכן מייצרים <strong>תשואה עולה</strong> במקום פוחתת.</p><p>נורת הצביע על החידה שנשארה: אם רעיונות זמינים לכולם, מדוע לא כולם מאמצים אותם. התשובה, <strong>כללי המשחק</strong>.</p><p>אצ\'מוגלו ורובינסון חידדו אילו כללים: <strong>מכילים או מנצלים</strong>, ולמה האליטות מתנגדות לשינוי גם כשכולם ירוויחו.</p><p>סן הזכיר שהתוצר הוא אמצעי ולא מטרה, <strong>ושפיתוח נמדד ביכולות ובחירויות</strong>.</p><p>איסטרלי סגר בשאלה המעשית: גם כשמבינים למה מדינות צומחות, <strong>קשה מאוד לגרום לזה לקרות מבחוץ.</strong>',
            contentEn: 'Solow showed that the accumulation of capital comes to a stop because of diminishing returns, and that most of the growth comes from the residual: <strong>technology and productivity</strong>.</p><p>Romer asked where technology comes from, and showed that ideas are non-rival, and therefore produce <strong>increasing returns</strong> rather than diminishing.</p><p>North pointed to the puzzle that remained: if ideas are available to everyone, why do not all adopt them. The answer, <strong>the rules of the game</strong>.</p><p>Acemoglu and Robinson sharpened which rules: <strong>inclusive or extractive</strong>, and why elites resist change even when everyone would gain.</p><p>Sen reminded us that output is a means and not a goal, <strong>and that development is measured in capabilities and freedoms</strong>.</p><p>Easterly closed with the practical question: even when one understands why countries grow, <strong>it is very hard to make it happen from outside.</strong>',
          },
          {
            type: 'explanation',
            title: 'מה למדנו בעצם', titleEn: 'What We Actually Learned',
            content: 'לפרק הזה יש מבנה של שכבות, וכל שכבה עמוקה מקודמתה.</p><p><strong>המכניקה</strong> (סולו, רומר): מה בפועל מייצר צמיחה. <strong>הכללים</strong> (נורת): מתי המכניקה מופעלת. <strong>הפוליטיקה</strong> (אצ\'מוגלו ורובינסון): מי קובע את הכללים ולמה הם נשמרים. <strong>והמטרה</strong> (סן): בשביל מה כל זה.</p><p>ומה שמאחד את כולם: <strong>אין מחסור בידע טכנולוגי בעולם.</strong> המכונות, הנוסחאות והשיטות זמינות כמעט בכל מקום. מה שאינו זמין באותה מידה הוא <strong>מסגרת שבה משתלם להשתמש בהן</strong>.</p><p>והתשובה הכנה לשאלת הפרק: <strong>אנחנו מבינים היטב למה מדינות עשירות. אנחנו מבינים הרבה פחות איך להפוך מדינה ענייה לעשירה.</strong> וזו לא אותה שאלה.',
            contentEn: 'This chapter has a structure of layers, and each layer is deeper than the one before it.</p><p><strong>The mechanics</strong> (Solow, Romer): what in practice produces growth. <strong>The rules</strong> (North): when the mechanics are activated. <strong>The politics</strong> (Acemoglu and Robinson): who sets the rules and why they are preserved. <strong>And the purpose</strong> (Sen): what all of this is for.</p><p>And what unites them all: <strong>there is no shortage of technological knowledge in the world.</strong> The machines, the formulas and the methods are available almost everywhere. What is not equally available is <strong>a framework in which it pays to use them</strong>.</p><p>And the honest answer to the chapter\'s question: <strong>we understand well why countries are rich. We understand far less how to turn a poor country into a rich one.</strong> And that is not the same question.',
          },
          {
            type: 'depth',
            title: 'השאלה לפרק הבא', titleEn: 'The Question for the Next Chapter',
            content: 'וכל הפרק הזה נשען על הנחה אחת שלא בדקנו: <strong>שאנשים מגיבים לתמריצים באופן צפוי.</strong></p><p>אבל האם אנחנו באמת רציונליים? זו השאלה של הפרק הבא.',
            contentEn: 'And this whole chapter rested on one assumption we did not examine: <strong>that people respond to incentives in a predictable way.</strong></p><p>But are we really rational? That is the question of the next chapter.',
          },
          {
            type: 'quiz',
            question: 'מהו הקו שמחבר בין סולו, רומר, נורת ואצ\'מוגלו?',
            questionEn: 'What is the line that connects Solow, Romer, North and Acemoglu?',
            options: [
              'כל אחד מהם הסביר את הצמיחה בשכבה עמוקה יותר מקודמו',
              'כולם טענו שצבירת הון היא הגורם המרכזי לצמיחה',
              'כולם דחו את חשיבות הטכנולוגיה בתהליך הפיתוח',
            ],
            optionsEn: [
              'Each of them explained growth at a deeper layer than the one before him',
              'All of them argued that the accumulation of capital is the central factor in growth',
              'All of them rejected the importance of technology in the development process',
            ],
            correctIndex: 0,
            explanation: 'הפרק בנוי כשכבות. סולו ורומר הסבירו את המכניקה, נורת את הכללים שמפעילים אותה, ואצ\'מוגלו ורובינסון את הפוליטיקה שקובעת את הכללים.',
            explanationEn: 'The chapter is built in layers. Solow and Romer explained the mechanics, North the rules that activate them, and Acemoglu and Robinson the politics that sets the rules.',
          },
          {
            type: 'quiz',
            question: 'מדינה ענייה מקבלת גישה מלאה לטכנולוגיה מתקדמת ובכל זאת אינה צומחת. מי מהוגי הפרק מסביר זאת בצורה הישירה ביותר?',
            questionEn: 'A poor country receives full access to advanced technology and still does not grow. Which of the chapter\'s thinkers explains this most directly?',
            options: [
              'נורת, שכן רעיונות מיושמים רק כשהכללים מתגמלים יישום',
              'סולו, שכן טכנולוגיה אינה משפיעה על הצמיחה',
              'סן, שכן צמיחה כלכלית אינה רצויה מלכתחילה',
            ],
            optionsEn: [
              'North, since ideas are applied only when the rules reward application',
              'Solow, since technology does not affect growth',
              'Sen, since economic growth is not desirable in the first place',
            ],
            correctIndex: 0,
            explanation: 'זו בדיוק החידה שנורת פתר. הטכנולוגיה זמינה, והתמריץ להשתמש בה אינו. כשחוזים אינם נאכפים וזכויות אינן מוגנות, ההשקעה פשוט אינה משתלמת.',
            explanationEn: 'This is exactly the puzzle North solved. The technology is available, and the incentive to use it is not. When contracts are not enforced and rights are not protected, the investment simply does not pay.',
          },
          {
            type: 'quiz',
            question: 'מהי המסקנה הכנה של הפרק לגבי מדיניות פיתוח?',
            questionEn: 'What is the chapter\'s honest conclusion regarding development policy?',
            options: [
              'שאנחנו יודעים בדיוק אילו צעדים יהפכו כל מדינה ענייה לעשירה',
              'שאנחנו מבינים היטב למה מדינות עשירות, ופחות איך להפוך ענייה לעשירה',
              'שמדיניות פיתוח מיותרת, שכן מדינות מתפתחות מעצמן בסופו של דבר',
            ],
            optionsEn: [
              'That we know exactly which steps will turn any poor country into a rich one',
              'That we understand well why countries are rich, and less how to turn a poor one into a rich one',
              'That development policy is unnecessary, since countries develop by themselves eventually',
            ],
            correctIndex: 1,
            explanation: 'זו ההבחנה שאיסטרלי חידד. להסביר תופעה בדיעבד ולגרום לה להתרחש הן שתי משימות שונות, ורק בראשונה התחום הצליח באמת.',
            explanationEn: 'This is the distinction Easterly sharpened. To explain a phenomenon in retrospect and to make it happen are two different tasks, and only in the first has the field truly succeeded.',
          },
          { type: 'quiz_summary' },
        ] },
      ],
    },
    {
      id: 6,
      title: 'כלכלה התנהגותית',
      titleEn: 'Behavioral Economics',
      days: [
          { id: 1, title: 'גבולות ההיגיון', titleEn: 'The Limits of Reason', thinker: 'הרברט סיימון', thinkerEn: 'Herbert Simon', thinkerId: 'simon', xp: 50, sections: [
            {
              type: 'idea',
              title: 'גבולות ההיגיון', titleEn: 'The Limits of Reason',
              content: 'המודל הכלכלי הקלאסי מניח משהו מסוים על בני אדם: שהם ממקסמים. שוקלים את כל האפשרויות, מעריכים את התוצאות, ובוחרים את הטובה ביותר.\n\nהרברט סיימון טען ש<strong>זה לא רק לא מדויק, זה בלתי אפשרי</strong>.\n\nוהטיעון שלו אינו על חולשת אופי. אין לנו את הזמן לסרוק את כל האפשרויות, אין לנו את המידע המלא, ואין לנו את יכולת החישוב. גם המחשב החזק ביותר לא היה מצליח, כי מספר האפשרויות ברוב ההחלטות האמיתיות עצום.\n\nמכאן המונח שלו: רציונליות חסומה. לא היעדר היגיון, אלא <strong>היגיון שפועל בתוך גבולות ממשיים</strong>.\n\nומה שאנחנו עושים במקום נקרא הסתפקות: <strong>מחפשים עד שמוצאים משהו מספיק טוב, ואז עוצרים</strong>. לא הטוב ביותר, אלא הראשון שעובר את הרף.',
              contentEn: 'The classical economic model assumes something particular about human beings: that they maximize. They weigh all the options, assess the outcomes, and choose the best one.\n\nHerbert Simon argued that <strong>this is not merely inaccurate, it is impossible</strong>.\n\nAnd his argument is not about weakness of character. We do not have the time to scan all the options, we do not have complete information, and we do not have the computational capacity. Even the most powerful computer would not manage it, because the number of options in most real decisions is enormous.\n\nFrom here his term: bounded rationality. Not an absence of reasoning, but <strong>reasoning that operates within real limits</strong>.\n\nAnd what we do instead is called satisficing: <strong>we search until we find something good enough, and then we stop</strong>. Not the best one, but the first one that clears the bar.',
            },
            {
              type: 'source',
              title: 'המגבלה של המוח', titleEn: 'The Limit of the Mind',
              quote: '״יכולת המוח האנושי לנסח ולפתור בעיות מורכבות קטנה מאוד ביחס לגודל הבעיות שפתרונן נדרש כדי לנהוג באופן רציונלי אובייקטיבי בעולם האמיתי.״',
              quoteEn: '"The capacity of the human mind for formulating and solving complex problems is very small compared with the size of the problems whose solution is required for objectively rational behavior in the real world."',
              attr: 'הרברט סיימון, \'מודלים של אדם\', 1957',
              attrEn: 'Herbert Simon, \'Models of Man\', 1957',
              content: '',
              contentEn: '',
            },
            {
              type: 'explanation',
              title: 'הסבר', titleEn: 'Explanation',
              content: 'דוגמה מהחיים: אדם שמחפש דירה. הוא לא בוחן את כל הדירות בעיר, וגם לא עשירית מהן. <strong>הוא קובע לעצמו רף, מספר חדרים, טווח מחירים, אזור, ולוקח את הראשונה שעומדת בו</strong>.\n\nוהוא לא טועה. לסרוק את כל השוק היה עולה לו יותר ממה שהיה מרוויח מכך, בזמן, בשכר דירה ובדירות שיתפסו בינתיים.\n\nוזו הנקודה שקל לפספס: <strong>ההסתפקות אינה כישלון של רציונליות, היא הצורה שרציונליות לובשת בעולם האמיתי</strong>.\n\nוזה משנה את מה שהמודל הקלאסי עושה. הוא אינו חוזה גרוע מפני שאנשים טיפשים. הוא חוזה גרוע מפני ש<strong>הוא מתאר יצור שאינו קיים: מי שיש לו מידע מלא וזמן אינסופי</strong>.',
              contentEn: 'A real-life example: a person looking for an apartment. He does not examine every apartment in the city, nor even a tenth of them. <strong>He sets himself a bar, a number of rooms, a price range, an area, and takes the first one that meets it</strong>.\n\nAnd he is not making a mistake. Scanning the whole market would have cost him more than he would have gained from it, in time, in rent, and in apartments taken by others in the meantime.\n\nAnd this is the point that is easy to miss: <strong>satisficing is not a failure of rationality, it is the form rationality takes in the real world</strong>.\n\nAnd this changes what the classical model is doing. It does not predict poorly because people are stupid. It predicts poorly because <strong>it describes a creature that does not exist: one who has complete information and infinite time</strong>.',
            },
            {
              type: 'depth',
              title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
              content: 'וכאן סיימון נתן דימוי שמחזיק את כל הפרק. הוא השווה את הרציונליות לזוג מספריים.\n\n<strong>להב אחד הוא המגבלות של המוח. הלהב השני הוא מבנה הסביבה שבה מתקבלת ההחלטה</strong>. ולחקור רק אחד מהם לא מסביר דבר, כי כדי לחתוך צריך את שניהם.\n\nוזו מסקנה מעשית מאוד, שתחזור בהמשך הפרק: אם הסביבה היא חצי מהמשוואה, <strong>אפשר לשנות התנהגות בלי לשנות את האדם</strong>. די לשנות את הסביבה שבה הוא בוחר.\n\nוצריך ביקורת, והיא הייתה חזקה בזמנו. כלכלנים רבים, ובראשם מילטון פרידמן, השיבו שזה לא משנה איך אנשים מחליטים בפועל. <strong>אם הם מתנהגים כאילו הם ממקסמים, המודל חוזה נכון, וזה כל מה שנדרש ממנו</strong>. שחקן ביליארד אינו פותר משוואות פיזיקה, ובכל זאת הכדור נופל בחור.\n\nויש ביקורת נוספת, הוגנת יותר: <strong>סיימון הצביע על הבעיה יותר משהציע חלופה</strong>. הוא הראה שאיננו ממקסמים, ולא נתן תיאוריה שלמה שתחליף אותה.\n\nועל כך קיבל נובל ב-1978.\n\nומכאן לדיאלוג הבא. סיימון הראה שאיננו ממקסמים. דניאל כהנמן ועמוס טברסקי יראו שגם הסטיות עצמן אינן אקראיות, אלא שיטתיות וצפויות.',
              contentEn: 'And here Simon offered an image that holds the whole chapter together. He compared rationality to a pair of scissors.\n\n<strong>One blade is the limitations of the mind. The second blade is the structure of the environment in which the decision is made</strong>. And studying only one of them explains nothing, because cutting requires both.\n\nAnd this is a very practical conclusion, one that will return later in the chapter: if the environment is half the equation, <strong>behavior can be changed without changing the person</strong>. It is enough to change the environment in which he chooses.\n\nAnd criticism is needed, and in its time it was strong. Many economists, foremost among them Milton Friedman, replied that it does not matter how people actually decide. <strong>If they behave as if they maximize, the model predicts correctly, and that is all that is required of it</strong>. A billiards player does not solve physics equations, and nevertheless the ball drops into the pocket.\n\nAnd there is a further criticism, a fairer one: <strong>Simon pointed to the problem more than he offered an alternative</strong>. He showed that we do not maximize, and did not provide a complete theory to replace it.\n\nAnd for this he received the Nobel in 1978.\n\nAnd from here to the next dialogue. Simon showed that we do not maximize. Daniel Kahneman and Amos Tversky will show that the deviations themselves are not random either, but systematic and predictable.',
            },
            {
              type: 'quiz',
              question: 'מה הכוונה ב"הסתפקות" לפי סיימון?',
              questionEn: 'What is meant by "satisficing" according to Simon?',
              options: ['חיפוש עד שמוצאים אפשרות שעוברת רף שנקבע מראש, ואז עצירה', 'ויתור על שאיפות והסכמה לקבל פחות ממה שמגיע', 'בחינה של כל האפשרויות ובחירה באופטימלית שבהן'],
              optionsEn: ['Searching until finding an option that clears a bar set in advance, and then stopping', 'Giving up on aspirations and agreeing to accept less than one deserves', 'Examining all the options and choosing the optimal one among them'],
              correctIndex: 0,
              explanation: 'זו אינה פשרה מתוך חולשה אלא נוהל יעיל. אדם שמחפש דירה קובע רף ולוקח את הראשונה שעומדת בו, כי סריקת כל השוק הייתה עולה יותר ממה שהייתה מניבה.',
              explanationEn: 'This is not a compromise born of weakness but an efficient procedure. A person looking for an apartment sets a bar and takes the first one that meets it, because scanning the whole market would have cost more than it would have yielded.',
            },
            {
              type: 'quiz',
              question: 'לפי סיימון, מדוע המודל הקלאסי חוזה לא טוב?',
              questionEn: 'According to Simon, why does the classical model predict poorly?',
              options: ['משום שאנשים אינם חכמים מספיק כדי לחשב נכון', 'משום שהוא מתאר יצור עם מידע מלא וזמן אינסופי, שאינו קיים', 'משום שאנשים אינם מעוניינים כלל לשפר את מצבם'],
              optionsEn: ['Because people are not clever enough to calculate correctly', 'Because it describes a creature with complete information and infinite time, which does not exist', 'Because people have no interest at all in improving their situation'],
              correctIndex: 1,
              explanation: 'הטענה אינה על טיפשות. היא שהמודל מתאר תנאים שאינם מתקיימים אף פעם, ולכן גם אדם חכם לחלוטין לא היה יכול לפעול לפיו.',
              explanationEn: 'The claim is not about stupidity. It is that the model describes conditions that never hold, and therefore even a perfectly clever person could not have acted according to it.',
            },
            {
              type: 'quiz',
              question: 'מהי משמעות דימוי המספריים של סיימון?',
              questionEn: 'What is the meaning of Simon\'s scissors image?',
              options: ['שהמוח והסביבה הם שני להבים, ואי אפשר להסביר החלטה בלי שניהם', 'שהחלטות טובות דורשות חיתוך מהיר בין אפשרויות', 'שכל החלטה מפצלת את האפשרויות לשתי קבוצות שוות'],
              optionsEn: ['That the mind and the environment are two blades, and a decision cannot be explained without both', 'That good decisions require cutting quickly between options', 'That every decision splits the options into two equal groups'],
              correctIndex: 0,
              explanation: 'זהו הדימוי שמחזיק את הפרק כולו. אם הסביבה היא חצי מהמשוואה, אפשר לשנות התנהגות בלי לשנות את האדם, פשוט על ידי שינוי התנאים שבהם הוא בוחר.',
              explanationEn: 'This is the image that holds the entire chapter together. If the environment is half the equation, behavior can be changed without changing the person, simply by changing the conditions in which he chooses.',
            },
            { type: 'quiz_summary' }
          ] },
          { id: 2, title: 'למה הפסד כואב יותר', titleEn: 'Why Losing Hurts More', thinker: 'כהנמן וטברסקי', thinkerEn: 'Kahneman and Tversky', thinkerId: 'kahneman', xp: 50, sections: [
            {
              type: 'idea',
              title: 'למה הפסד כואב יותר', titleEn: 'Why Losing Hurts More',
              content: 'סיימון הראה שאיננו ממקסמים. דניאל כהנמן ועמוס טברסקי הראו משהו חד יותר: <strong>גם הסטיות עצמן אינן אקראיות. הן שיטתיות, חוזרות, וניתנות לחיזוי</strong>.\n\nובמאמר מ-1979 הם הצביעו על הנחה שהמודל הקלאסי עושה בלי לומר אותה. התיאוריה הקלאסית מניחה שאנשים שוקלים מצבי עושר סופיים: כמה יהיה לי בסוף.\n\nוכהנמן וטברסקי הראו שאנחנו לא חושבים כך בכלל. <strong>אנחנו חושבים בשינויים מנקודת ייחוס</strong>: כמה יותר או פחות יהיה לי ממה שיש לי עכשיו, או ממה שציפיתי.\n\nומכאן הממצא המרכזי: האסימטריה. העקומה אינה סימטרית סביב נקודת הייחוס. <strong>הכאב מהפסד גדול בערך פי שניים מההנאה מרווח זהה</strong>.',
              contentEn: 'Simon showed that we do not maximize. Daniel Kahneman and Amos Tversky showed something sharper: <strong>the deviations themselves are not random either. They are systematic, recurring, and predictable</strong>.\n\nAnd in a 1979 paper they pointed to an assumption the classical model makes without saying it. Classical theory assumes that people weigh final states of wealth: how much I will have at the end.\n\nAnd Kahneman and Tversky showed that we do not think that way at all. <strong>We think in changes from a reference point</strong>: how much more or less I will have than I have now, or than I expected.\n\nAnd from here the central finding: the asymmetry. The curve is not symmetrical around the reference point. <strong>The pain of a loss is roughly twice the pleasure of an identical gain</strong>.',
            },
            {
              type: 'source',
              title: 'תורת הערך', titleEn: 'Prospect Theory',
              quote: '״הפסדים נראים גדולים מרווחים.״',
              quoteEn: '"Losses loom larger than gains."',
              attr: 'דניאל כהנמן ועמוס טברסקי, "תורת הערך: ניתוח של החלטה בתנאי סיכון", 1979',
              attrEn: 'Daniel Kahneman and Amos Tversky, "Prospect Theory: An Analysis of Decision under Risk", 1979',
              content: '',
              contentEn: '',
            },
            {
              type: 'explanation',
              title: 'הסבר', titleEn: 'Explanation',
              content: 'המשפט נשמע טכני, והוא אומר שני דברים פשוטים.\n\nראשית, נקודת הייחוס. שני עובדים מקבלים אותה העלאה בדיוק, 500 שקל. הראשון לא ציפה לכלום, והוא מרוצה. השני ציפה ל-1500, והוא מאוכזב. בסוף החודש ייכנס לשניהם אותו סכום, והחוויה הפוכה. ו<strong>המודל הקלאסי אינו יכול להסביר את זה, כי הוא שואל רק כמה כסף יש בסוף, ולא ממה מודדים אותו</strong>.ושנית, האסימטריה. הציעו לאדם הימור בהטלת מטבע: בעץ הוא מרוויח 150, בפלי הוא מפסיד 100. מבחינה חישובית זו עסקה טובה. ורוב האנשים מסרבים.\n\nהם לא טועים בחשבון, <strong>הם פשוט מרגישים את ה-100 חזק יותר מה-150</strong>.\n\nוזה מסביר הרבה: למה קשה למכור מניה בהפסד, למה נאחזים במה שכבר הושקע, ו<strong>למה שינוי מרגיש מסוכן גם כשהוא משתלם</strong>.',
              contentEn: 'The sentence sounds technical, and it says two simple things.\n\nFirst, the reference point. Two employees receive exactly the same raise, $500. The first expected nothing, and he is pleased. The second expected 1500, and he is disappointed. At the end of the month the same sum will land for both of them, and the experience is the opposite. And <strong>the classical model cannot explain this, because it asks only how much money there is at the end, and not what it is measured against</strong>.\n\nAnd second, the asymmetry. A person is offered a coin-flip gamble: on heads he gains 150, on tails he loses 100. Computationally this is a good deal. And most people refuse.\n\nThey are not making an arithmetic error, <strong>they simply feel the 100 more strongly than the 150</strong>.\n\nAnd this explains a great deal: why it is hard to sell a stock at a loss, why people cling to what has already been invested, and <strong>why change feels risky even when it pays</strong>.',
            },
            {
              type: 'depth',
              title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
              content: 'וכאן מגיעה התוצאה המערערת ביותר: מסגור.\n\nבניסוי מפורסם הוצגו למשתתפים שתי תוכניות להתמודדות עם התפרצות מחלה שבה 600 בני אדם בסכנה. הראשונה מצילה 200 בוודאות, והשנייה מצילה את כולם בהסתברות של שליש ואף אחד בשני שלישים. רוב המשתתפים בחרו בוודאי.\n\nואז תוארו אותן תוכניות בדיוק במילים אחרות: בראשונה 400 ימותו בוודאות, ובשנייה אף אחד לא ימות בהסתברות של שליש. הפעם רוב המשתתפים בחרו דווקא בהימור.\n\nוזו אותה תוצאה בדיוק. להציל 200 מתוך 600 פירושו ש-400 מתים.\n\nומה שהתהפך הוא נקודת הייחוס. <strong>"להציל" הופך את התוצאות לרווחים, ושם אנחנו מעדיפים את הוודאי. "ימותו" הופך אותן להפסדים, ושם אנחנו מוכנים להמר</strong> כדי להימנע מהם.\n\n<strong>אותם מספרים, אותן תוצאות, והכרעה הפוכה</strong>.\n\nוזו לא סתם טעות חישוב. זו בעיה עמוקה למודל הכלכלי. התיאוריה מניחה שלאנשים יש העדפות יציבות, שממתינות בפנים ורק צריך לחשוף אותן. ו<strong>אם ניסוח השאלה משנה את התשובה, אז חלק מההעדפה נוצר ברגע השאלה עצמה</strong>.\n\nוצריך ביקורת, והיא התחדדה בשנים האחרונות. חוקרים טענו ששנאת ההפסד קטנה ותלוית הקשר יותר ממה שנטען, ושבמצבים מסוימים היא נעלמת לגמרי. <strong>המקדם של פי שניים אינו קבוע טבע</strong>, והוא משתנה לפי גודל הסכום, ההקשר והניסיון.\n\nועל כך ניתן נובל ב-2002 לכהנמן. טברסקי נפטר ב-1996, ופרס נובל אינו מוענק לאחר המוות.\n\nומכאן לדיאלוג הבא. כהנמן וטברסקי היו פסיכולוגים שכתבו לכלכלנים. ריצ\'רד תיילר יהיה הכלכלן שהכניס את הממצאים האלה אל תוך הכלכלה עצמה.',
              contentEn: 'And here comes the most unsettling result: framing.\n\nIn a famous experiment, participants were presented with two programs for dealing with the outbreak of a disease in which 600 people are in danger. The first saves 200 with certainty, and the second saves everyone with a probability of one third and no one with a probability of two thirds. Most participants chose the certain option.\n\nAnd then exactly the same programs were described in different words: in the first, 400 will die with certainty, and in the second no one will die with a probability of one third. This time most participants chose the gamble instead.\n\nAnd this is exactly the same outcome. To save 200 out of 600 means that 400 die.\n\nAnd what was reversed is the reference point. <strong>"Save" turns the outcomes into gains, and there we prefer the certain. "Will die" turns them into losses, and there we are willing to gamble</strong> in order to avoid them.\n\n<strong>The same numbers, the same outcomes, and the opposite decision</strong>.\n\nAnd this is not merely a calculation error. It is a deep problem for the economic model. The theory assumes that people have stable preferences, waiting inside and only needing to be revealed. And <strong>if the wording of the question changes the answer, then part of the preference is created at the moment of the question itself</strong>.\n\nAnd criticism is needed, and it has sharpened in recent years. Researchers argued that loss aversion is smaller and more context-dependent than has been claimed, and that in certain situations it disappears entirely. <strong>The factor of two is not a constant of nature</strong>, and it varies with the size of the sum, the context and experience.\n\nAnd for this the Nobel was awarded in 2002 to Kahneman. Tversky died in 1996, and the Nobel Prize is not awarded posthumously.\n\nAnd from here to the next dialogue. Kahneman and Tversky were psychologists writing for economists. Richard Thaler will be the economist who brought these findings into economics itself.',
            },
            {
              type: 'quiz',
              question: 'אדם מקבל העלאה של 500 שקל ומרגיש מאוכזב, כי ציפה ל-1500. מה זה ממחיש?',
              questionEn: 'A person receives a raise of $500 and feels disappointed, because he expected 1500. What does this illustrate?',
              options: ['שאנחנו שוקלים שינויים מנקודת ייחוס, ולא סכומים סופיים', 'שהוא אינו מעריך נכון את שווי הכסף שקיבל', 'שההעלאה למעשה הקטינה את הכנסתו החודשית'],
              optionsEn: ['That we weigh changes from a reference point, and not final sums', 'That he does not correctly assess the value of the money he received', 'That the raise in fact reduced his monthly income'],
              correctIndex: 0,
              explanation: 'המודל הקלאסי מסתכל רק על הסכום שבסוף החודש. תורת הערך מסבירה למה אותה משכורת בדיוק יכולה להרגיש כהצלחה או ככישלון, תלוי מאיפה מודדים.',
              explanationEn: 'The classical model looks only at the sum at the end of the month. Prospect theory explains why exactly the same salary can feel like a success or like a failure, depending on where it is measured from.',
            },
            {
              type: 'quiz',
              question: 'מוצע הימור בהטלת מטבע: רווח של 150 או הפסד של 100. רוב האנשים מסרבים. מדוע?',
              questionEn: 'A coin-flip gamble is offered: a gain of 150 or a loss of 100. Most people refuse. Why?',
              options: ['משום שהם אינם מסוגלים לחשב את התוחלת של ההימור', 'משום שהם מעדיפים תמיד סכומים קטנים על פני גדולים', 'משום שההפסד האפשרי מורגש חזק יותר מהרווח האפשרי'],
              optionsEn: ['Because they are incapable of calculating the expected value of the gamble', 'Because they always prefer small sums over large ones', 'Because the possible loss is felt more strongly than the possible gain'],
              correctIndex: 2,
              explanation: 'זו שנאת ההפסד. העסקה משתלמת מבחינה חישובית, אבל האסימטריה הרגשית מכריעה. הכאב הצפוי מ-100 גדול מההנאה הצפויה מ-150.',
              explanationEn: 'This is loss aversion. The deal pays computationally, but the emotional asymmetry decides. The expected pain from 100 is greater than the expected pleasure from 150.',
            },
            {
              type: 'quiz',
              question: 'מדוע אפקט המסגור מערער את המודל הכלכלי הקלאסי?',
              questionEn: 'Why does the framing effect unsettle the classical economic model?',
              options: ['משום שהוא מוכיח שאנשים אינם מעוניינים לשפר את מצבם', 'משום שאם ניסוח השאלה משנה את התשובה, ההעדפה אינה יציבה מראש', 'משום שהוא מראה שכל ההחלטות מתקבלות באופן אקראי'],
              optionsEn: ['Because it proves that people have no interest in improving their situation', 'Because if the wording of the question changes the answer, the preference is not stable in advance', 'Because it shows that all decisions are made randomly'],
              correctIndex: 1,
              explanation: 'המודל מניח שהעדפות ממתינות בפנים ורק צריך לחשוף אותן. אם אותן תוצאות בדיוק מקבלות הכרעה הפוכה לפי הניסוח, חלק מההעדפה נוצר ברגע השאלה.',
              explanationEn: 'The model assumes that preferences wait inside and only need to be revealed. If exactly the same outcomes receive the opposite decision depending on the wording, part of the preference is created at the moment of the question.',
            },
            { type: 'quiz_summary' }
          ] },
          { id: 3, title: 'שווה יותר כשזה שלי', titleEn: 'Worth More Once It\'s Yours', thinker: 'ריצ\'רד תיילר', thinkerEn: 'Richard Thaler', thinkerId: 'thaler', xp: 50, sections: [
            {
              type: 'idea',
              title: 'שווה יותר כשזה שלי', titleEn: 'Worth More Once It\'s Yours',
              content: 'כהנמן וטברסקי היו פסיכולוגים שכתבו לכלכלנים. ריצ\'רד תיילר היה הכלכלן שהכניס את הממצאים שלהם אל תוך הכלכלה עצמה, ו<strong>הוא ניסח את ההבדל בצורה שנדבקה</strong>.\n\nספרי הלימוד, אמר תיילר, מתארים יצור שהוא כינה "אקון": מחשב לגמרי, עקבי, משקלל נכון. בעולם האמיתי יש בני אדם. הם מחשבים, אבל גם שוכחים, נאחזים ומתבלבלים.\n\nהטענה שלו לא הייתה שבני אדם טיפשים, אלא <strong>שהם שונים מהמודל בדרכים ניתנות לחיזוי</strong>.\n\nהתופעה הראשונה שמיפה: אפקט הבעלות. <strong>ברגע שמשהו שייך לנו, הוא נעשה שווה יותר בעינינו</strong>. החפץ לא השתנה. מה שהשתנה הוא <strong>שלוותר עליו נחווה מעכשיו כהפסד</strong>, ואת האסימטריה הזו פגשנו בדיאלוג הקודם.',
              contentEn: 'Kahneman and Tversky were psychologists writing for economists. Richard Thaler was the economist who brought their findings into economics itself, and <strong>he formulated the difference in a way that stuck</strong>.\n\nThe textbooks, said Thaler, describe a creature he called an "Econ": entirely calculating, consistent, weighing things correctly. In the real world there are human beings. They calculate, but they also forget, cling and get confused.\n\nHis claim was not that human beings are stupid, but that <strong>they differ from the model in predictable ways</strong>.\n\nThe first phenomenon he mapped: the endowment effect. <strong>The moment something belongs to us, it becomes worth more in our eyes</strong>. The object did not change. What changed is that <strong>giving it up is now experienced as a loss</strong>, and we already met that asymmetry in the previous dialogue.',
            },
            {
              type: 'source',
              title: 'חשבונאות מנטלית', titleEn: 'Mental Accounting',
              quote: '״חשבונאות מנטלית היא מכלול הפעולות הקוגניטיביות שבהן אנשים ומשקי בית משתמשים כדי לארגן, להעריך ולעקוב אחר פעילויות פיננסיות.״',
              quoteEn: '"Mental accounting is the set of cognitive operations used by individuals and households to organize, evaluate, and keep track of financial activities."',
              attr: 'ריצ\'רד תיילר, המאמר \'חשבונאות מנטלית\', 1999',
              attrEn: 'Richard Thaler, \'Mental Accounting Matters\', 1999',
              content: '',
              contentEn: '',
            },
            {
              type: 'explanation',
              title: 'הסבר', titleEn: 'Explanation',
              content: 'כיתה באוניברסיטת קורנל. מחלקים ספלים לחצי מהנוכחים, בהגרלה. וההגרלה היא כל העניין: מי שקיבל ספל לא קיבל אותו מפני שרצה אחד.\n\nחלק מהספלים נחתו אצל אנשים שלא ממש רצו אותם, ובאותו חדר יושבים אנשים בלי ספל שכן היו רוצים. בשביל זה בדיוק קיים מסחר. התיאוריה חזתה שכמחצית הספלים יחליפו ידיים.\n\nהמחזיקים נשאלו מה המחיר הנמוך ביותר שבו ימכרו. השאר נשאלו מה הגבוה ביותר שבו יקנו.\n\nהחציון של המוכרים: קצת יותר מחמישה דולר. החציון של הקונים: פחות משלושה. <strong>אותו ספל, פער של יותר מפי שניים, וכמעט אף עסקה לא נסגרה</strong>.\n\nאפשר היה לתלות את זה בבלבול, אלמלא הבקרה. החוקרים הריצו גם גרסה שבה חולקו אסימונים בשווי כסף ידוע, ושם המסחר זרם בדיוק כפי שהתיאוריה חוזה. <strong>הכללים היו ברורים. ההבדל היה בחפץ</strong>.\n\nלמחזיק, למכור את הספל פירושו לאבד אותו. ו<strong>אובדן נצרב חזק יותר מרכישה</strong>.',
              contentEn: 'A classroom at Cornell University. Mugs are handed out to half of those present, by lottery. And the lottery is the whole point: whoever received a mug did not receive it because he wanted one.\n\nSome of the mugs landed with people who did not really want them, and in that same room sit people with no mug who would have wanted one. This is exactly what trade exists for. The theory predicted that about half the mugs would change hands.\n\nThe holders were asked the lowest price at which they would sell. The rest were asked the highest at which they would buy.\n\nThe median for sellers: a little over five dollars. The median for buyers: under three. <strong>The same mug, a gap of more than double, and almost no deal closed</strong>.\n\nOne could have attributed this to confusion, were it not for the control. The researchers also ran a version in which tokens of a known cash value were handed out, and there trade flowed exactly as the theory predicts. <strong>The rules were clear. The difference was in the object</strong>.\n\nFor the holder, selling the mug means losing it. And <strong>a loss is etched more strongly than a purchase</strong>.',
            },
            {
              type: 'depth',
              title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
              content: 'התופעה השנייה מופיעה בציטוט: חשבונאות מנטלית.\n\nבתיאוריה, כסף הוא כסף. אפשר להזיז אותו בין שימושים בלי מחיר. <strong>תיילר הראה שבראש שלנו הוא מחולק לקופות, ולכל קופה יש כללים אחרים</strong>.\n\nאדם מקבל 500 שקל במתנה ומוציא אותם באותו שבוע על ארוחה יוקרתית. מהמשכורת שלו הוא לא היה מוציא 500 שקל על אותה ארוחה בדיוק. <strong>אותו סכום, שתי החלטות הפוכות, לפי הקופה שממנה הכסף בא</strong>.\n\nהביקורת ממשית. ג\'ון ליסט הראה שסוחרים מנוסים כמעט אינם מפגינים אפקט בעלות, ושהוא נשחק עם הניסיון בשוק. יש גם טענה שחלק מהפער נובע מאופן עריכת הניסוי ולא מהחפץ.\n\nמה שהחזיק: סקירה שאיגדה מאות מחקרים מצאה <strong>אפקט קיים ומשמעותי, אך תלוי מאוד בסוג החפץ</strong>. חזק בחפצי צריכה, חלש בכרטיסי הגרלה.\n\nנובל 2017.\n\nתיילר מיפה את הסטיות. מכאן הוא שאל שאלה מסוכנת יותר: <strong>אם אנחנו יודעים איך אנשים מחליטים, מותר לנו לעצב את הבחירה שלהם?</strong>',
              contentEn: 'The second phenomenon appears in the quotation: mental accounting.\n\nIn theory, money is money. It can be moved between uses at no cost. <strong>Thaler showed that in our heads it is divided into separate pots, and each pot has different rules</strong>.\n\nA person receives $500 as a gift and spends it that same week on an expensive meal. Out of his salary he would not have spent $500 on exactly the same meal. <strong>The same sum, two opposite decisions, according to the pot the money came from</strong>.\n\nThe criticism is real. John List showed that experienced traders barely display an endowment effect, and that it erodes with experience in the market. There is also an argument that part of the gap stems from the way the experiment was run and not from the object.\n\nWhat held: a review that pooled hundreds of studies found <strong>an effect that exists and is significant, but highly dependent on the type of object</strong>. Strong for consumer goods, weak for lottery tickets.\n\nNobel 2017.\n\nThaler mapped the deviations. From here he asked a more dangerous question: <strong>if we know how people decide, are we permitted to design their choices?</strong>',
            },
            {
              type: 'quiz',
              question: 'בניסוי הספלים, למה התרחשו כמעט אפס עסקאות?',
              questionEn: 'In the mug experiment, why did almost zero transactions occur?',
              options: ['משום שהספלים לא עניינו אף אחד מהמשתתפים', 'משום שהמשתתפים לא הבינו את כללי הניסוי', 'משום שהמחזיקים דרשו בערך פי שניים ממה שהקונים הסכימו לשלם, ולכן לא נמצא מחיר שמתאים לשני הצדדים'],
              optionsEn: ['Because the mugs did not interest any of the participants', 'Because the participants did not understand the rules of the experiment', 'Because the holders demanded roughly twice what the buyers agreed to pay, and therefore no price was found that suited both sides'],
              correctIndex: 2,
              explanation: 'זהו אפקט הבעלות. אותו ספל בדיוק, וההבדל היחיד הוא מי מחזיק בו. את האפשרות שהכללים לא היו ברורים החוקרים כבר שללו, כי בגרסה עם האסימונים המסחר זרם כצפוי.',
              explanationEn: 'This is the endowment effect. Exactly the same mug, and the only difference is who holds it. The possibility that the rules were unclear was already ruled out by the researchers, because in the version with the tokens trade flowed as expected.',
            },
            {
              type: 'quiz',
              question: 'אדם שומר כסף בקופה נפרדת ל"חופשה", ומסרב לגעת בה כשהמקרר מתקלקל, אף שאין לו כסף פנוי אחר. מה זה ממחיש?',
              questionEn: 'A person keeps money in a separate pot for a "vacation", and refuses to touch it when the refrigerator breaks down, even though he has no other free money. What does this illustrate?',
              options: ['חשבונאות מנטלית, כלומר חלוקת הכסף לקופות נפרדות בראש', 'שהוא מעריך חופשה יותר ממקרר תקין', 'שהכסף בקופת החופשה אינו נזיל וקשה למשוך אותו'],
              optionsEn: ['Mental accounting, that is, dividing money into separate pots in the head', 'That he values a vacation more than a working refrigerator', 'That the money in the vacation pot is illiquid and hard to withdraw'],
              correctIndex: 0,
              explanation: 'הכסף זהה בכל קופה, ומקרר מקולקל אינו נעשה פחות דחוף מפני שהכסף "מיועד" לדבר אחר. התיאוריה מניחה שכסף הוא כסף, ובפועל התווית שהדבקנו לו מכריעה.',
              explanationEn: 'The money is identical in every pot, and a broken refrigerator does not become less urgent because the money is "designated" for something else. The theory assumes that money is money, and in practice the label we attached to it decides.',
            },
            {
              type: 'quiz',
              question: 'מהי הביקורת המרכזית של ג\'ון ליסט על אפקט הבעלות?',
              questionEn: 'What is John List\'s central criticism of the endowment effect?',
              options: ['שסוחרים מנוסים כמעט אינם מפגינים אותו, והוא נשחק עם הניסיון', 'שהאפקט אינו קיים כלל בשום מצב שנבדק', 'שהאפקט חזק הרבה יותר ממה שתיילר טען'],
              optionsEn: ['That experienced traders barely display it, and that it erodes with experience', 'That the effect does not exist at all in any situation tested', 'That the effect is far stronger than Thaler claimed'],
              correctIndex: 0,
              explanation: 'זו ביקורת חשובה, כי היא נוגעת בשאלה עד כמה הממצא רלוונטי לשווקים אמיתיים. אם ניסיון שוחק את האפקט, ייתכן שהוא חזק בעיקר אצל מי שנתקל במצב לראשונה.',
              explanationEn: 'This is an important criticism, because it bears on the question of how relevant the finding is to real markets. If experience erodes the effect, it may be strong mainly for those encountering the situation for the first time.',
            },
            { type: 'quiz_summary' }
          ] },
          { id: 4, title: 'האתיקה של הדחיפה', titleEn: 'The Ethics of Nudging', thinker: 'תיילר וסנסטיין', thinkerEn: 'Thaler and Sunstein', thinkerId: 'thaler', xp: 50, sections: [
            {
              type: 'idea',
              title: 'האתיקה של הדחיפה', titleEn: 'The Ethics of Nudging',
              content: 'שלושת הדיאלוגים הקודמים מיפו סטיות. תיילר וכאס סנסטיין שאלו מה עושים עם הידע הזה, ובספרם מ-2008 הציעו תשובה שהפכה למדיניות ברחבי העולם.\n\nהרעיון: <strong>כל בחירה מוצגת בדרך מסוימת</strong>. יש סדר לאפשרויות, יש ברירת מחדל, ויש מה שנמצא בגובה העיניים. הם קראו לזה "ארכיטקטורת בחירה", וטענו שאי אפשר לוותר עליה.\n\nואם כך, <strong>אפשר לעצב אותה בכוונה כך שתסייע לאנשים</strong>.\n\nויש כאן תנאי קפדני: <strong>דחיפה אינה כפייה</strong>. שום אפשרות אינה נאסרת, ושום תמריץ כלכלי אינו משתנה מהותית. להציב פירות בגובה העיניים בקפיטריה זו דחיפה. לאסור משקאות מתוקים זו אינה דחיפה.',
              contentEn: 'The three previous dialogues mapped deviations. Thaler and Cass Sunstein asked what to do with this knowledge, and in their 2008 book they proposed an answer that became policy around the world.\n\nThe idea: <strong>every choice is presented in a particular way</strong>. There is an order to the options, there is a default, and there is what sits at eye level. They called this "choice architecture", and argued that it cannot be dispensed with.\n\nAnd if so, <strong>it can be designed deliberately so as to help people</strong>.\n\nAnd there is a strict condition here: <strong>a nudge is not coercion</strong>. No option is forbidden, and no economic incentive is substantially changed. Placing fruit at eye level in a cafeteria is a nudge. Banning sugary drinks is not a nudge.',
            },
            {
              type: 'source',
              title: 'מהי דחיפה', titleEn: 'What a Nudge Is',
              quote: '״דחיפה היא כל היבט של ארכיטקטורת הבחירה שמשנה את התנהגותם של אנשים באופן צפוי, בלי לאסור אף אפשרות ובלי לשנות משמעותית את התמריצים הכלכליים שלהם.״',
              quoteEn: '"A nudge is any aspect of the choice architecture that alters people\'s behavior in a predictable way without forbidding any options or significantly changing their economic incentives."',
              attr: 'ריצ\'רד תיילר וכאס סנסטיין, "דחיפה", 2008',
              attrEn: 'Richard Thaler and Cass Sunstein, "Nudge", 2008',
              content: '',
              contentEn: '',
            },
            {
              type: 'explanation',
              title: 'הסבר', titleEn: 'Explanation',
              content: 'הדוגמה החזקה ביותר היא חיסכון פנסיוני.\n\nבמודל הרגיל, עובד חדש צריך למלא טופס כדי להצטרף לתוכנית. במודל השני, הוא מצורף אוטומטית וצריך למלא טופס כדי לפרוש. אותה אפשרות בדיוק, אותו חופש, ואותו כסף.\n\nומחקר מפורסם מצא ש<strong>ההצטרפות כמעט הוכפלה: מפחות ממחצית העובדים לכשמונים ותשעים אחוז</strong>.\n\n<strong>ואיש לא נכפה. מי שרצה לפרוש יכול היה, בטופס אחד</strong>.\n\nוכאן הנקודה העקרונית: <strong>ברירת מחדל קיימת תמיד</strong>. גם כשאיש לא חשב עליה, מישהו קבע אותה, ולו במקרה. ולכן <strong>השאלה אינה אם תהיה ארכיטקטורת בחירה, אלא מי מעצב אותה ולטובת מי</strong>.',
              contentEn: 'The strongest example is pension saving.\n\nIn the ordinary model, a new employee has to fill in a form in order to join the plan. In the second model, he is enrolled automatically and has to fill in a form in order to opt out. Exactly the same option, the same freedom, and the same money.\n\nAnd a famous study found that <strong>enrollment almost doubled: from less than half of employees to some eighty or ninety percent</strong>.\n\nAnd <strong>no one was coerced. Whoever wanted to opt out could, with a single form</strong>.\n\nAnd here is the point of principle: <strong>a default always exists</strong>. Even when no one thought about it, someone set it, if only by accident. And therefore <strong>the question is not whether there will be choice architecture, but who designs it and for whose benefit</strong>.',
            },
            {
              type: 'depth',
              title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
              content: 'וכאן צריך ביקורת רצינית, בשלושה מישורים.\n\nהראשון, פטרנליזם, כלומר ההנחה שגוף אחר יודע טוב ממך מה טוב עבורך, ופועל לפי זה. ומכאן השאלה: מי קבע מה טוב עבורי? התשובה של תיילר וסנסטיין היא ש<strong>ממילא מישהו קובע, והשאלה היא רק אם במודע או במקרה</strong>. זו תשובה קוהרנטית, ולא כולם מקבלים אותה.\n\nהשני, אותו כלי עובד גם לרעה. תיילר עצמו קרא לזה "סחבת": ביטול מנוי שדורש שיחת טלפון, ביטוח שמסומן מראש, טופס שהוסבך בכוונה. <strong>בדיוק אותה טכניקה, בכיוון ההפוך</strong>.\n\nוהשלישי, האמפירי, והוא התחדד מאוד לאחרונה. ב-2022 פורסמו שתי מטא-אנליזות, כלומר מחקרים שמאגדים את תוצאותיהם של עשרות מחקרים קודמים כדי לראות מה עולה מכולם יחד. והן הגיעו למסקנות הפוכות.\n\nהראשונה מצאה אפקט בינוני. והשנייה תיקנה להטיית פרסום: כתבי עת נוטים לפרסם מחקרים שמצאו אפקט, ולהשאיר במגירה את אלה שלא מצאו דבר. ולכן <strong>התמונה שעולה מהספרות מוטה מעלה כבר מראש</strong>. וכשתיקנו לכך, האפקט הממוצע כמעט נעלם.\n\nוממצא נוסף מחזק את החשד: כשבודקים דחיפות שהופעלו בפועל על מיליוני אנשים, ולא בניסויים קטנים, האפקטים קטנים פי כמה.\n\nוהמסקנה המקובלת היום מפוכחת: ברירות מחדל בהחלטות גדולות ונדירות, כמו פנסיה או תרומת איברים, עובדות היטב. דחיפות מידע קטנות, פחות.\n\nויש ביקורת עמוקה יותר. חוקרים טענו ש<strong>ההתמקדות בדחיפה של יחידים הסיטה את תשומת הלב מהשינוי המבני</strong>. דוחפים אנשים למחזר, במקום להסדיר את מי שמייצר את האריזות.\n\nומכאן לדיאלוג הבא. עד כה עסקנו בפרט. רוברט שילר ישאל מה קורה כשכל הסטיות האלה מצטברות לשוק שלם.',
              contentEn: 'And here serious criticism is needed, on three levels.\n\nThe first, paternalism, that is, the assumption that another body knows better than you what is good for you, and acts accordingly. And from here the question: who decided what is good for me? Thaler and Sunstein\'s answer is that <strong>someone decides in any case, and the only question is whether consciously or by accident</strong>. That is a coherent answer, and not everyone accepts it.\n\nThe second, the same tool works in the harmful direction too. Thaler himself called this "sludge": a subscription cancellation that requires a phone call, insurance that is pre-checked, a form deliberately made complicated. <strong>Exactly the same technique, in the opposite direction</strong>.\n\nAnd the third, the empirical one, and it has sharpened considerably of late. In 2022 two meta-analyses were published, that is, studies that pool the results of dozens of earlier studies in order to see what emerges from all of them together. And they reached opposite conclusions.\n\nThe first found a moderate effect. And the second corrected for publication bias: journals tend to publish studies that found an effect, and to leave in the drawer those that found nothing. And therefore <strong>the picture emerging from the literature is already biased upward from the start</strong>. And when this was corrected for, the average effect almost disappeared.\n\nAnd a further finding strengthens the suspicion: when examining nudges actually applied to millions of people, rather than in small experiments, the effects are several times smaller.\n\nAnd the conclusion accepted today is sober: defaults in large and rare decisions, such as pensions or organ donation, work well. Small informational nudges, less so.\n\nAnd there is a deeper criticism. Researchers argued that <strong>the focus on nudging individuals diverted attention from structural change</strong>. People are nudged to recycle, instead of regulating whoever produces the packaging.\n\nAnd from here to the next dialogue. So far we have dealt with the individual. Robert Shiller will ask what happens when all these deviations accumulate into an entire market.',
            },
            {
              type: 'quiz',
              question: 'מה מבדיל "דחיפה" מרגולציה?',
              questionEn: 'What distinguishes a "nudge" from regulation?',
              options: ['דחיפה נעשית בידי גופים פרטיים, ורגולציה בידי המדינה', 'דחיפה עולה כסף רב, ורגולציה אינה עולה דבר', 'דחיפה אינה אוסרת אף אפשרות ואינה משנה מהותית תמריצים'],
              optionsEn: ['A nudge is carried out by private bodies, and regulation by the state', 'A nudge costs a great deal of money, and regulation costs nothing', 'A nudge does not forbid any option and does not substantially change incentives'],
              correctIndex: 2,
              explanation: 'זהו התנאי שמגדיר את המושג. פירות בגובה העיניים הם דחיפה, ואיסור על מכירת משקאות מתוקים אינו. החופש לבחור אחרת חייב להישאר זול וקל.',
              explanationEn: 'This is the condition that defines the concept. Fruit at eye level is a nudge, and a ban on selling sugary drinks is not. The freedom to choose otherwise must remain cheap and easy.',
            },
            {
              type: 'quiz',
              question: 'מדוע צירוף אוטומטי לפנסיה מעלה כל כך את שיעור ההצטרפות?',
              questionEn: 'Why does automatic enrollment in a pension raise the enrollment rate so much?',
              options: ['משום שהוא מגדיל את התשואה על החיסכון', 'משום שהוא מעביר את המאמץ הנדרש מההצטרפות אל הפרישה', 'משום שהוא אוסר על העובד לוותר על התוכנית'],
              optionsEn: ['Because it increases the return on the saving', 'Because it shifts the required effort from joining to opting out', 'Because it forbids the employee to give up the plan'],
              correctIndex: 1,
              explanation: 'אותו חופש בדיוק, ואותו כסף. מה שהשתנה הוא מי צריך למלא טופס. וזה מדגים שברירת המחדל אינה פרט טכני, אלא גורם מכריע בתוצאה.',
              explanationEn: 'Exactly the same freedom, and the same money. What changed is who has to fill in a form. And this demonstrates that the default is not a technical detail, but a decisive factor in the outcome.',
            },
            {
              type: 'quiz',
              question: 'מהי הביקורת האמפירית העדכנית על דחיפות?',
              questionEn: 'What is the current empirical criticism of nudges?',
              options: ['שהן יעילות באופן אחיד בכל תחום שנבדק', 'שהן פועלות רק כאשר הן מלוות בכפייה חוקית', 'שכשמנטרלים את הנטייה לפרסם רק מחקרים שמצאו אפקט, האפקט הממוצע כמעט נעלם'],
              optionsEn: ['That they are uniformly effective in every area tested', 'That they work only when accompanied by legal coercion', 'That when the tendency to publish only studies that found an effect is neutralized, the average effect almost disappears'],
              correctIndex: 2,
              explanation: 'התמונה התפצלה. ברירות מחדל בהחלטות גדולות ונדירות עובדות היטב ובקנה מידה גדול, בעוד שדחיפות מידע קטנות רבות לא שוחזרו, ורבות מהן נראו חזקות בעיקר בגלל מה שנבחר לפרסום.',
              explanationEn: 'The picture has split. Defaults in large and rare decisions work well and at scale, while many small informational nudges were not replicated, and many of them looked strong mainly because of what was selected for publication.',
            },
            { type: 'quiz_summary' }
          ] },
          { id: 5, title: 'כשההטיות מצטברות', titleEn: 'When Biases Scale Up', thinker: 'רוברט שילר', thinkerEn: 'Robert Shiller', thinkerId: 'shiller', xp: 50, sections: [
            {
              type: 'idea',
              title: 'כשההטיות מצטברות', titleEn: 'When Biases Scale Up',
              content: 'ארבעת הדיאלוגים עד כה עסקו באדם אחד. רוברט שילר שאל מה קורה כשמיליוני אנשים כאלה נפגשים בשוק אחד.\n\nולשאלה הזו הייתה תשובה מקובלת: לא קורה כלום. גם אם כל אחד סוטה מהמודל, <strong>הסטיות אינן באותו כיוון, ולכן הן מתקזזות זו בזו</strong>. ואם מניה מתומחרת נמוך מדי, מישהו יקנה אותה וירוויח, והקנייה הזו עצמה תעלה את המחיר. ולכן טעות אינה נשארת מונחת על השולחן.\n\nוזו ההנחה שהכלכלה עבדה לפיה: <strong>המחיר בשוק משקף בכל רגע את כל המידע הקיים</strong>. ההנחה הזו קיבלה שם, השערת השוק היעיל, והיא העמדה שהפרק הזה מתמודד איתה מתחילתו.\n\nו<strong>שילר בנה מבחן פשוט להפליא לטענה הזו</strong>.',
              contentEn: 'The four dialogues so far dealt with a single person. Robert Shiller asked what happens when millions of such people meet in one market.\n\nAnd this question had an accepted answer: nothing happens. Even if each person deviates from the model, <strong>the deviations are not in the same direction, and therefore they cancel each other out</strong>. And if a stock is priced too low, someone will buy it and profit, and that very purchase will raise the price. And therefore an error does not remain lying on the table.\n\nAnd this is the assumption economics worked by: <strong>the price in the market reflects at every moment all the information that exists</strong>. This assumption received a name, the efficient market hypothesis, and it is the position this chapter has been contending with from its start.\n\nAnd <strong>Shiller built a remarkably simple test of this claim</strong>.',
            },
            {
              type: 'source',
              title: 'תנודתיות עודפת', titleEn: 'Excess Volatility',
              quote: '״מדדי התנודתיות של מחירי המניות במאה האחרונה נראים גבוהים מדי בהרבה, פי חמישה עד שלושה עשר ממה שאפשר לייחס למידע חדש על דיבידנדים ריאליים עתידיים.״',
              quoteEn: '"Measures of stock price volatility over the past century appear to be far too high, five to thirteen times too high, to be attributed to new information about future real dividends."',
              attr: 'רוברט שילר, "האם מחירי מניות נעים יותר מדי", 1981',
              attrEn: 'Robert Shiller, "Do Stock Prices Move Too Much", 1981',
              content: '',
              contentEn: '',
            },
            {
              type: 'explanation',
              title: 'הסבר', titleEn: 'Explanation',
              content: 'מה שילר עשה. ערכה של מניה אמור לנבוע מהדיבידנדים שהחברה תחלק לבעליה בעתיד. ולכן הוא לקח את הדיבידנדים שחברות חילקו בפועל לאורך מאה שנה, חישב מהם מה היה אמור להיות המחיר, והשווה למה שהמחירים עשו באמת.\n\nוהפער היה דרמטי. סך הדיבידנדים ששולמו עלה לאט ובהדרגה, כמעט בקו ישר. ואילו <strong>המחירים קפצו וצנחו סביבו בעוצמה גדולה פי חמישה עד שלושה עשר</strong>.\n\nוהנקודה אינה שמשקיעים לא ניחשו נכון את העתיד. איש אינו יכול. הנקודה היא ש<strong>הדיבידנדים עצמם מעולם לא זזו בעוצמה כזו, ולכן קשה לתלות בהם את תנודות המחיר</strong>.\n\nולפי שילר, <strong>מה שכן זז הוא מצב הרוח</strong>. אופטימיות שמזינה את עצמה, פסימיות שמזינה את עצמה, וסיפורים שעוברים בין אנשים.\n\nומכאן שם ספרו מ-2000, "שגשוג לא רציונלי". הוא יצא ממש לפני התפוצצות בועת הדוט-קום, ובמהדורה מ-2005 הוא הזהיר מפני שוק הדיור.',
              contentEn: 'What Shiller did. The value of a stock is supposed to derive from the dividends the company will distribute to its owners in the future. And therefore he took the dividends that companies actually distributed over a hundred years, calculated from them what the price should have been, and compared it with what prices actually did.\n\nAnd the gap was dramatic. The total dividends paid rose slowly and gradually, almost in a straight line. Whereas <strong>actual prices jumped and plunged around it with an intensity five to thirteen times greater</strong>.\n\nAnd the point is not that investors failed to guess the future correctly. No one can. The point is that <strong>the dividends themselves never moved with such intensity, and therefore it is hard to pin the price swings on them</strong>.\n\nAnd according to Shiller, <strong>what did move is the mood</strong>. Optimism that feeds itself, pessimism that feeds itself, and stories that pass between people.\n\nAnd from here the title of his book from 2000, "Irrational Exuberance". It came out just before the dot-com bubble burst, and in the 2005 edition he warned about the housing market.',
            },
            {
              type: 'depth',
              title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
              content: 'וכאן צריך להביא את ההתנגדות, והיא באה מהאדם שניסח את השערת השוק היעיל.\n\nיוג\'ין פאמה, כלכלן מאוניברסיטת שיקגו, השיב ש<strong>תנודתיות עודפת אינה מוכיחה שמשקיעים אינם רציונליים</strong>. ייתכן שמה שמשתנה אינו מצב הרוח, אלא התשואה שמשקיעים דורשים כפיצוי על סיכון. בתקופות מפחידות אנשים דורשים יותר כדי להסכים להחזיק מניה, וכשהדרישה הזו עולה המחיר יורד, בלי שאיש התנהג בחוסר היגיון.\n\nוזו טענה שקשה להכריע בה, מפני שהפיצוי הזה אינו נמדד ישירות. היו גם השגות סטטיסטיות על המבחן עצמו, וחלק מהוויכוח נותר פתוח עד היום.\n\nוהפרט שמסכם את התחום: <strong>ב-2013 קיבלו פאמה ושילר את פרס נובל באותה שנה, על אותו נושא, ובמסקנות הפוכות</strong>.\n\nומה שמוסכם היום, גם על מי שדוחה את שילר: <strong>מחירים אינם נעים לפי העובדות בלבד</strong>. יש בשווקים תקופות של התלהבות שמזינה את עצמה, ויש רגעים שבהם היא נשברת.\n\nומכאן לפרק הבא. שילר הראה שהשוק נע יותר ממה שהעובדות מצדיקות. ובפרק הבא נשאל מה קורה כשהתנועה הזו הופכת לקריסה.',
              contentEn: 'And here the objection must be brought, and it comes from the man who formulated the efficient market hypothesis.\n\nEugene Fama, an economist from the University of Chicago, replied that <strong>excess volatility does not prove that investors are irrational</strong>. It may be that what changes is not the mood, but the return investors demand as compensation for risk. In frightening periods people demand more in order to agree to hold a stock, and when this demand rises the price falls, without anyone having behaved unreasonably.\n\nAnd this is a claim that is hard to settle, because this compensation is not measured directly. There were also statistical objections to the test itself, and part of the argument has remained open to this day.\n\nAnd the detail that sums up the field: <strong>in 2013 Fama and Shiller received the Nobel Prize in the same year, on the same subject, and with opposite conclusions</strong>.\n\nAnd what is agreed today, even by those who reject Shiller: <strong>prices do not move according to the facts alone</strong>. Markets have periods of enthusiasm that feeds itself, and there are moments at which it breaks.\n\nAnd from here to the next chapter. Shiller showed that the market moves more than the facts justify. And in the next chapter we will ask what happens when this movement turns into a collapse.',
            },
            {
              type: 'quiz',
              question: 'מה בדיוק השווה שילר במחקרו מ-1981?',
              questionEn: 'What exactly did Shiller compare in his 1981 study?',
              options: ['תשואות של משקיעים מקצועיים מול תשואת השוק הכללי', 'את תנודות המחירים מול תנודות הדיבידנדים ששולמו בפועל', 'את מחירי המניות בארצות הברית מול מדינות אחרות'],
              optionsEn: ['The returns of professional investors against the return of the market as a whole', 'The swings in prices against the swings in the dividends actually paid', 'Stock prices in the United States against other countries'],
              correctIndex: 1,
              explanation: 'זו הייתה השוואה בין שתי סדרות. הדיבידנדים בפועל עלו לאט ובהדרגה, והמחירים קפצו סביבם בעוצמה גדולה פי כמה. הטענה אינה שמשקיעים נכשלו בניבוי, אלא שהעובדות עצמן לא זזו מספיק.',
              explanationEn: 'This was a comparison between two series. The actual dividends rose slowly and gradually, and prices jumped around them with an intensity several times greater. The claim is not that investors failed at prediction, but that the facts themselves did not move enough.',
            },
            {
              type: 'quiz',
              question: 'מהי תשובתו הנגדית של פאמה לממצא התנודתיות העודפת?',
              questionEn: 'What is Fama\'s counter-answer to the finding of excess volatility?',
              options: ['שהנתונים של שילר היו שגויים', 'שמחירי מניות אינם קשורים כלל לדיבידנדים', 'שייתכן שמה שמשתנה הוא הפיצוי שמשקיעים דורשים על סיכון, ולא מצב הרוח'],
              optionsEn: ['That Shiller\'s data were wrong', 'That stock prices are not connected to dividends at all', 'That it may be that what changes is the compensation investors demand for risk, and not the mood'],
              correctIndex: 2,
              explanation: 'זו התנגדות רצינית. אם בתקופות מפחידות אנשים דורשים יותר כדי להסכים להחזיק מניה, המחירים יכולים לנוע חזק בלי שאיש פעל בחוסר היגיון. והקושי הוא שהפיצוי הנדרש אינו נמדד ישירות.',
              explanationEn: 'This is a serious objection. If in frightening periods people demand more in order to agree to hold a stock, prices can move sharply without anyone having acted unreasonably. And the difficulty is that the required compensation is not measured directly.',
            },
            {
              type: 'quiz',
              question: 'מה מלמד הפרט ששילר ופאמה קיבלו את פרס נובל באותה שנה?',
              questionEn: 'What does the detail that Shiller and Fama received the Nobel Prize in the same year teach?',
              options: ['שהשאלה אם השווקים יעילים טרם הוכרעה בתחום', 'ששניהם הגיעו בסופו של דבר לאותה מסקנה', 'שפרס נובל מוענק ללא קשר לאיכות המחקר'],
              optionsEn: ['That the question of whether markets are efficient has not yet been settled in the field', 'That both of them eventually reached the same conclusion', 'That the Nobel Prize is awarded regardless of the quality of the research'],
              correctIndex: 0,
              explanation: 'שני חוקרים, אותו נושא, מסקנות הפוכות, ואותו פרס באותה שנה. זה מלמד שהוויכוח על יעילות השווקים הוא ויכוח חי ולא שאלה סגורה.',
              explanationEn: 'Two researchers, the same subject, opposite conclusions, and the same prize in the same year. This teaches that the argument over market efficiency is a live argument and not a closed question.',
            },
            { type: 'quiz_summary' }
          ] },
          { id: 6, title: 'אולי אין טעות?', titleEn: 'Perhaps Not a Mistake?', thinker: 'גרד גיגרנצר', thinkerEn: 'Gerd Gigerenzer', thinkerId: 'gigerenzer', xp: 50, sections: [
            {
              type: 'idea',
              title: 'אולי אין טעות?', titleEn: 'Perhaps Not a Mistake?',
              content: 'חמשת הדיאלוגים עד כה בנו טיעון אחד: אנחנו סוטים מהמודל באופן שיטתי. גרד גיגרנצר, פסיכולוג גרמני, טוען שהטיעון הזה נשען על הנחה שלא נאמרה בקול.\n\nההנחה: <strong>שיש דרך אחת נכונה להחליט, ושכל מה ששונה ממנה הוא הטיה</strong>.\n\nוגיגרנצר חולק על ההנחה הזאת. <strong>קיצור דרך אינו פגם, הוא כלי</strong>. קיצור דרך אינו פגם, הוא כלי. והשאלה אינה אם הוא תואם לנוסחה, אלא אם הוא מתאים לסביבה שבה משתמשים בו.\n\nלכך הוא קרא רציונליות אקולוגית: התאמה בין הכלי לסביבה. ומכאן ש<strong>אותו קיצור דרך יכול להיות מבריק במקום אחד וכושל במקום אחר, ואין טעם לשפוט אותו בלי ההקשר</strong>.',
              contentEn: 'The five dialogues so far built a single argument: we deviate from the model systematically. Gerd Gigerenzer, a German psychologist, argues that this argument rests on an assumption that was never stated out loud.\n\nThe assumption: that <strong>there is one correct way to decide, and that anything different from it is a bias</strong>.\n\nAnd Gigerenzer disputes this assumption. <strong>A shortcut is not a flaw, it is a tool</strong>. And the question is not whether it matches the formula, but whether it suits the environment in which it is used.\n\nThis he called ecological rationality: a match between the tool and the environment. And from here it follows that <strong>the same shortcut can be brilliant in one place and fail in another, and there is no point in judging it without the context</strong>.',
            },
            {
              type: 'source',
              title: 'היוריסטיקה כאסטרטגיה', titleEn: 'Heuristics as Strategy',
              quote: '״היוריסטיקה היא אסטרטגיה שמתעלמת מחלק מהמידע, במטרה לקבל החלטות מהר יותר, בחיסכון רב יותר ו/או במדויק יותר משיטות מורכבות יותר.״',
              quoteEn: '"A heuristic is a strategy that ignores part of the information, with the goal of making decisions more quickly, frugally, and/or accurately than more complex methods."',
              attr: 'גרד גיגרנצר וולפגנג גייסמאייר, המאמר \'קבלת החלטות היוריסטית\', 2011',
              attrEn: 'Gerd Gigerenzer and Wolfgang Gaissmaier, \'Heuristic Decision Making\', 2011',
              content: '',
              contentEn: '',
            },
            {
              type: 'explanation',
              title: 'הסבר', titleEn: 'Explanation',
              content: 'הדוגמה הטובה ביותר היא תפיסת כדור.\n\nכדי לחשב איפה כדור ינחת צריך לפתור משוואות שמביאות בחשבון מהירות, זווית, רוח וסיבוב. איש אינו עושה את זה, וגם לא כלב.\n\nמה שעושים הוא פשוט: נועצים מבט בכדור ורצים כך שזווית המבט תישאר קבועה. <strong>מתעלמים כמעט מכל המידע, ומגיעים בדיוק למקום הנכון</strong>.\n\nו<strong>לקרוא לזה "הטיה" מפספס משהו: זה עובד</strong>.\n\nויש ממצא חד יותר, שגיגרנצר קרא לו "פחות זה יותר". בניסוי נשאלו סטודנטים גרמנים ואמריקאים איזו עיר אמריקאית גדולה יותר. הגרמנים הצליחו יותר.\n\nהסיבה: <strong>האמריקאים הכירו את שתי הערים והתלבטו. הגרמנים הכירו רק אחת מהן, ובחרו בה</strong>. ההיכרות עצמה הייתה מידע. <strong>ידיעה מועטה יותר הניבה תשובה טובה יותר</strong>.',
              contentEn: 'The best example is catching a ball.\n\nTo calculate where a ball will land one has to solve equations that take into account speed, angle, wind and spin. No one does this, and neither does a dog.\n\nWhat they do is simple: they fix their gaze on the ball and run so that the angle of gaze stays constant. <strong>They ignore almost all the information, and arrive at exactly the right place</strong>.\n\nAnd <strong>to call this a "bias" misses something: it works</strong>.\n\nAnd there is a sharper finding, which Gigerenzer called "less is more". In an experiment, German and American students were asked which American city is larger. The Germans did better.\n\nThe reason: <strong>the Americans knew both cities and hesitated. The Germans knew only one of them, and chose it</strong>. Recognition itself was information. <strong>Knowing less yielded a better answer</strong>.',
            },
            {
              type: 'depth',
              title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
              content: 'ולצד הביקורת של גיגרנצר, שתי ביקורות נוספות שסוגרות את הפרק.\n\nהראשונה, שחזור. חלק מהממצאים המפורסמים בתחום לא שוחזרו במחקרים מאוחרים. וכהנמן עצמו הודה בפומבי ש<strong>הסתמך יותר מדי על מחקרים קטנים מכדי לבסס מסקנות כה רחבות</strong>. זו הודאה נדירה, והיא מחזקת את התחום יותר משהיא מחלישה אותו.\n\nוהשנייה, פער בנייה. הכלכלה ההתנהגותית חזקה מאוד בהפרכה וחלשה יותר בבנייה. סיימון הצביע על הבעיה ב-1955, ו<strong>עד היום אין תיאוריה חלופית אחת ומוסכמת שמחליפה את המודל הקלאסי, אלא אוסף של תיקונים</strong>.\n\nומה שכן נשאר עומד, וזה לא מעט: <strong>ההנחה שאנשים ממקסמים תועלת באופן עקבי לא שרדה</strong>. המודל הקלאסי הוא עדיין כלי שימושי, אבל כבר לא תיאור של בני אדם.\n\nוגיגרנצר סוגר מעגל בלי לומר זאת. אם הרציונליות תלויה בסביבה, אז סיימון צדק כבר בהתחלה: <strong>המוח והסביבה הם שני להבים של אותם מספריים</strong>.',
              contentEn: 'And alongside Gigerenzer\'s criticism, two further criticisms that close the chapter.\n\nThe first, replication. Some of the famous findings in the field were not replicated in later studies. And Kahneman himself admitted publicly that <strong>he had relied too much on small studies to establish such sweeping conclusions</strong>. That is a rare admission, and it strengthens the field more than it weakens it.\n\nAnd the second, a construction gap. Behavioral economics is very strong at refutation and weaker at construction. Simon pointed to the problem in 1955, and <strong>to this day there is no single agreed alternative theory that replaces the classical model, only a collection of corrections</strong>.\n\nAnd what does remain standing, and it is not little: <strong>the assumption that people consistently maximize utility did not survive</strong>. The classical model is still a useful tool, but no longer a description of human beings.\n\nAnd Gigerenzer closes a circle without saying so. If rationality depends on the environment, then Simon was right from the beginning: <strong>the mind and the environment are two blades of the same pair of scissors</strong>.',
            },
            {
              type: 'quiz',
              question: 'אדם תופס כדור באוויר בלי לחשב דבר. לפי גיגרנצר, מה זה ממחיש?',
              questionEn: 'A person catches a ball in the air without calculating anything. According to Gigerenzer, what does this illustrate?',
              options: ['שהוא מבצע את החישוב בלא מודע ובמהירות רבה', 'שקיצור דרך פשוט יכול להיות יעיל יותר מהנוסחה המלאה', 'שתפיסת כדורים אינה דורשת שום עיבוד מנטלי'],
              optionsEn: ['That he performs the calculation unconsciously and very quickly', 'That a simple shortcut can be more effective than the full formula', 'That catching balls requires no mental processing at all'],
              correctIndex: 1,
              explanation: 'ההיוריסטיקה מתעלמת כמעט מכל המידע, ובכל זאת מגיעה למקום הנכון. לקרוא לה הטיה מפני שאינה הנוסחה מפספס את העיקר, שהיא עובדת.',
              explanationEn: 'The heuristic ignores almost all the information, and nevertheless arrives at the right place. To call it a bias because it is not the formula misses the main point, which is that it works.',
            },
            {
              type: 'quiz',
              question: 'בניסוי הערים, מדוע סטודנטים גרמנים ניחשו טוב יותר מאמריקאים לגבי ערים אמריקאיות?',
              questionEn: 'In the cities experiment, why did German students guess better than Americans about American cities?',
              options: ['משום שלמדו גיאוגרפיה ברמה גבוהה יותר', 'משום שניחשו באקראי וקיבלו תוצאה מוצלחת במקרה', 'משום שהכירו רק אחת מכל זוג, וההיכרות עצמה שימשה מידע'],
              optionsEn: ['Because they studied geography at a higher level', 'Because they guessed randomly and happened to get a successful result', 'Because they knew only one of each pair, and recognition itself served as information'],
              correctIndex: 2,
              explanation: 'זהו אפקט "פחות זה יותר". האמריקאים הכירו את שתי הערים והתלבטו, והגרמנים החזיקו בסימן פשוט ומדויק למדי. ידיעה מועטה הניבה תשובה טובה יותר.',
              explanationEn: 'This is the "less is more" effect. The Americans knew both cities and hesitated, and the Germans held a simple and reasonably accurate signal. Knowing less yielded a better answer.',
            },
            {
              type: 'quiz',
              question: 'מהו "פער הבנייה" שממנו סובלת הכלכלה ההתנהגותית?',
              questionEn: 'What is the "construction gap" from which behavioral economics suffers?',
              options: ['שהיא מסבירה רק התנהגות של קבוצות ולא של יחידים', 'שאין לה שום תמיכה אמפירית בממצאיה', 'שהיא חזקה בהפרכת המודל הקלאסי וחלשה בהצעת חלופה אחת מוסכמת'],
              optionsEn: ['That it explains only the behavior of groups and not of individuals', 'That it has no empirical support for its findings at all', 'That it is strong at refuting the classical model and weak at offering a single agreed alternative'],
              correctIndex: 2,
              explanation: 'סיימון הצביע על הבעיה ב-1955, ומאז הצטברו ממצאים רבים ותיקונים רבים, אך לא תיאוריה אחת שמחליפה את המודל. זו ביקורת מבנית ולא ביקורת על ממצא מסוים.',
              explanationEn: 'Simon pointed to the problem in 1955, and since then many findings and many corrections have accumulated, but not one theory that replaces the model. This is a structural criticism and not a criticism of a particular finding.',
            },
            { type: 'quiz_summary' }
          ] },
          { id: 7, title: 'האם אנחנו באמת רציונליים?', titleEn: 'Are we really rational?', thinker: 'סיכום פרק', thinkerEn: 'Chapter Summary', thinkerId: null, xp: 50, isSummary: true, sections: [
            {
              type: 'idea',
              title: 'האם אנחנו באמת רציונליים?', titleEn: 'Are we really rational?',
              content: 'פתחנו את הפרק בשאלה שנשמעת תיאורטית ואינה: האם אנחנו באמת רציונליים?\n\nשישה דיאלוגים אחר כך, <strong>התשובה אינה כן ואינה לא. היא שהשאלה עצמה הייתה מנוסחת לא נכון</strong>.',
              contentEn: 'We opened the chapter with a question that sounds theoretical and is not: are we really rational?\n\nSix dialogues later, <strong>the answer is neither yes nor no. It is that the question itself was wrongly formulated</strong>.',
            },
            {
              type: 'source',
              title: 'ששת ההוגים בשורה אחת כל אחד', titleEn: 'The Six Thinkers in One Line Each',
              quote: '״סיימון: איננו יכולים למקסם, אז אנחנו מסתפקים. כהנמן וטברסקי: והסטיות שיטתיות. תיילר: והן נכנסות לכלכלה. דחיפה: ואפשר לעצב סביבן. שילר: והן מצטברות לשוק שלם. גיגרנצר: ואולי הן בכלל לא טעויות.״',
              quoteEn: '"Simon: we cannot maximize, so we satisfice. Kahneman and Tversky: and the deviations are systematic. Thaler: and they enter economics. Nudge: and one can design around them. Shiller: and they accumulate into an entire market. Gigerenzer: and perhaps they are not mistakes at all."',
              attr: 'סיכום פרק 6',
              attrEn: 'Chapter 6 Summary',
              content: '',
              contentEn: '',
            },
            {
              type: 'explanation',
              title: 'הסבר', titleEn: 'Explanation',
              content: 'סיימון הראה שמיקסום אינו אפשרי, ושאנחנו מסתפקים במה שמספיק טוב.\n\nכהנמן וטברסקי הוסיפו שהסטיות אינן אקראיות: אנחנו שוקלים שינויים מנקודת ייחוס, והפסד מורגש חזק מרווח זהה.\n\nתיילר הכניס את זה לכלכלה, דרך אפקט הבעלות והחשבונאות המנטלית.\n\nהדחיפה שאלה מה עושים עם הידע הזה, והראתה שברירת מחדל קיימת תמיד.\n\nשילר הרים את זה מהפרט לשוק, והראה שמחירים נעים יותר ממה שהעובדות מצדיקות.\n\nגיגרנצר ערער על הכיוון כולו: קיצור דרך אינו פגם, הוא כלי שמתאים לסביבה מסוימת.\n\nמה שבאמת נפל בפרק הזה אינו ההיגיון האנושי, אלא הנחה מסוימת על אודותיו.\n\nהמודל הקלאסי הניח אדם שסורק את כל האפשרויות, מעריך אותן נכון, ובוחר בעקביות. <strong>אף אחד מששת ההוגים לא טען שאנשים טיפשים. כולם טענו שהאדם שהמודל מתאר פשוט אינו קיים</strong>.\n\nומכאן שתי מסקנות שמושכות לכיוונים הפוכים, ושתיהן נכונות.\n\nהאחת: <strong>הסטיות שיטתיות וצפויות, ולכן אפשר לחזות אותן, למדוד אותן, ולעצב סביבן</strong>. והשנייה: <strong>לא כל סטייה היא טעות, ולעיתים קיצור הדרך יעיל יותר מהחישוב המלא</strong>.\n\nומה שמחזיק את שתיהן יחד הוא הדימוי של סיימון: <strong>מוח וסביבה הם שני להבים. אין "רציונלי" במנותק מההקשר</strong>, וזו המסקנה שהפרק כולו הוביל אליה.',
              contentEn: 'Simon showed that maximizing is not possible, and that we settle for what is good enough.\n\nKahneman and Tversky added that the deviations are not random: we weigh changes from a reference point, and a loss is felt more strongly than an identical gain.\n\nThaler brought this into economics, through the endowment effect and mental accounting.\n\nThe nudge asked what to do with this knowledge, and showed that a default always exists.\n\nShiller lifted it from the individual to the market, and showed that prices move more than the facts justify.\n\nGigerenzer challenged the whole direction: a shortcut is not a flaw, it is a tool suited to a particular environment.\n\nWhat really fell in this chapter is not human reasoning, but a particular assumption about it.\n\nThe classical model assumed a person who scans all the options, assesses them correctly, and chooses consistently. <strong>None of the six thinkers argued that people are stupid. All of them argued that the person the model describes simply does not exist</strong>.\n\nAnd from here two conclusions that pull in opposite directions, and both are correct.\n\nThe one: <strong>the deviations are systematic and predictable, and therefore they can be predicted, measured, and designed around</strong>. And the second: <strong>not every deviation is a mistake, and at times the shortcut is more effective than the full calculation</strong>.\n\nAnd what holds both together is Simon\'s image: <strong>mind and environment are two blades. There is no "rational" detached from the context</strong>, and that is the conclusion the whole chapter led to.',
            },
            {
              type: 'depth',
              title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
              content: 'ושילר כבר הצביע קדימה. <strong>אם השוק נע יותר ממה שהעובדות מצדיקות, מה קורה כשהתנועה נשברת?</strong>\n\n<strong>מה גורם למשברים כלכליים, וכיצד המערכת קורסת?</strong> זו השאלה של הפרק הבא.',
              contentEn: 'And Shiller already pointed forward. <strong>If the market moves more than the facts justify, what happens when the movement breaks?</strong>\n\n<strong>What causes economic crises, and how does the system collapse?</strong> That is the question of the next chapter.',
            },
            {
              type: 'quiz',
              question: 'מהי המסקנה המדויקת ביותר של הפרק?',
              questionEn: 'What is the most precise conclusion of the chapter?',
              options: ['שבני אדם אינם מסוגלים לקבל החלטות טובות', 'שהאדם שהמודל הקלאסי מתאר אינו קיים, ולא שבני אדם טיפשים', 'שהמודל הכלכלי הקלאסי חסר תועלת ויש לזנוח אותו'],
              optionsEn: ['That human beings are incapable of making good decisions', 'That the person the classical model describes does not exist, and not that human beings are stupid', 'That the classical economic model is useless and should be abandoned'],
              correctIndex: 1,
              explanation: 'אף אחד מההוגים לא טען שאנשים טיפשים. הטענה היא שהמודל מתאר יצור עם מידע מלא, זמן אינסופי ועקביות מושלמת, וכזה אינו קיים.',
              explanationEn: 'None of the thinkers argued that people are stupid. The claim is that the model describes a creature with complete information, infinite time and perfect consistency, and such a creature does not exist.',
            },
            {
              type: 'quiz',
              question: 'אילו שניים מהוגי הפרק חלוקים ביותר על השאלה אם סטייה היא טעות?',
              questionEn: 'Which two of the chapter\'s thinkers are the most divided on the question of whether a deviation is a mistake?',
              options: ['כהנמן וגיגרנצר, כי האחד רואה בסטייה הטיה והשני כלי מותאם לסביבה', 'סיימון ותיילר, כי שניהם עסקו בחשבונאות מנטלית', 'סיימון ושילר, כי שניהם עסקו בשווקים פיננסיים'],
              optionsEn: ['Kahneman and Gigerenzer, because the one sees a deviation as a bias and the other as a tool suited to the environment', 'Simon and Thaler, because both dealt with mental accounting', 'Simon and Shiller, because both dealt with financial markets'],
              correctIndex: 0,
              explanation: 'זו נקודת המחלוקת החדה בפרק. אצל כהנמן יש נורמה לוגית שממנה סוטים, ואצל גיגרנצר השאלה היא רק אם הכלי מתאים לסביבה שבה הוא פועל.',
              explanationEn: 'This is the sharp point of disagreement in the chapter. For Kahneman there is a logical norm that is deviated from, and for Gigerenzer the question is only whether the tool suits the environment in which it operates.',
            },
            {
              type: 'quiz',
              question: 'מנהל רוצה להעלות את שיעור ההצטרפות לתוכנית הטבות. מה הפרק מציע?',
              questionEn: 'A manager wants to raise the enrollment rate in a benefits plan. What does the chapter suggest?',
              options: ['להסביר לעובדים בהרחבה מדוע התוכנית משתלמת', 'לשנות את ברירת המחדל להצטרפות אוטומטית, עם אפשרות קלה לפרישה', 'להגדיל משמעותית את התמריץ הכספי בתוכנית'],
              optionsEn: ['Explaining to employees at length why the plan is worthwhile', 'Changing the default to automatic enrollment, with an easy option to opt out', 'Substantially increasing the financial incentive in the plan'],
              correctIndex: 1,
              explanation: 'זה השיעור המעשי מהפרק. הסבר פונה לחלק ששוקל, וברירת המחדל פועלת גם בלי שיקול. החופש המלא לבחור אחרת נשמר ללא מאמץ, ומה שמשתנה הוא רק מה קורה אם לא עושים דבר.',
              explanationEn: 'This is the practical lesson of the chapter. An explanation addresses the part of us that deliberates, and the default works even without deliberation. The full freedom to choose otherwise is preserved without effort, and what changes is only what happens if one does nothing.',
            },
            { type: 'quiz_summary' }
          ] },
      ],
    },
    {
      id: 7,
      title: 'כסף ומשברים',
      titleEn: 'Money and Crises',
      days: [
          { id: 1, title: 'היציבות מולידה את הנפילה', titleEn: 'Stability Breeds the Fall', thinker: 'היימן מינסקי', thinkerEn: 'Hyman Minsky', thinkerId: 'minsky', xp: 50, sections: [
            {
              type: 'idea',
              title: 'היציבות מולידה את הנפילה', titleEn: 'Stability Breeds the Fall',
              content: 'שילר הראה שהשוק נע יותר ממה שהעובדות מצדיקות. היימן מינסקי שאל מה קורה כשהתנועה נשברת, ונתן תשובה מטרידה.\nההסבר המקובל למשבר הוא זעזוע חיצוני: מלחמה, מגפה, קפיצת מחירים. משהו מכה במערכת מבחוץ.\n<strong>מינסקי טען שזה הפוך</strong>. <strong>המשבר נוצר מבפנים, והדלק שלו הוא דווקא השקט שקדם לו</strong>.\nההיגיון פשוט ולא נוח. כשהכל יציב שנים ארוכות, מי שלקח סיכון הרוויח. הזהירים נשארו מאחור, והנועזים תוגמלו. ואז כולם לומדים את השיעור ומגדילים סיכון.\nהבנקים מרפים תנאי אשראי, כי שנים שלא היו חדלויות פירעון. הלווים מגדילים מינוף, כי המחירים רק עלו. ו<strong>לאט לאט המערכת נעשית שברירית, בלי שאיש עשה משהו יוצא דופן</strong>.',
              contentEn: 'Shiller showed that the market moves more than the facts justify. Hyman Minsky asked what happens when the movement breaks, and gave a disturbing answer.\nThe accepted explanation of a crisis is an external shock: a war, a pandemic, a jump in prices. Something strikes the system from outside.\n<strong>Minsky argued that it is the reverse</strong>. <strong>The crisis is created from within, and its fuel is precisely the calm that preceded it</strong>.\nThe logic is simple and uncomfortable. When everything is stable for many years, those who took risks profited. The cautious were left behind, and the bold were rewarded. Then everyone learns the lesson and takes on more risk.\nBanks loosen credit terms, because for years there have been no defaults. Borrowers increase their leverage, because prices have only gone up. And <strong>slowly the system becomes fragile, without anyone having done anything out of the ordinary</strong>.',
            },
            {
              type: 'source',
              title: 'מינסקי: כש׳יציבות׳ נעשית מסוכנת', titleEn: 'Minsky: when stability becomes dangerous',
              quote: '״יציבות, גם של התרחבות, היא מערערת יציבות, משום שהמימון הנועז יותר של השקעות משתלם למובילים, והאחרים הולכים בעקבותיהם.״',
              quoteEn: '"Stability, even of an expansion, is destabilizing in that the more adventuresome financing of investment pays off to the leaders, and others follow."',
              attr: 'היימן מינסקי, "ג\'ון מיינרד קיינס" (הוצאת אוניברסיטת קולומביה), 1975, עמוד 126',
              attrEn: 'Hyman Minsky, John Maynard Keynes (Columbia University Press), 1975, p. 126',
              content: '',
              contentEn: '',
            },
            {
              type: 'explanation',
              title: 'הסבר', titleEn: 'Explanation',
              content: 'מינסקי תיאר שלושה שלבים שדרכם עוברת המערכת, ואפשר להמחיש אותם בשלושה קונים של דירה.\nהראשון, <strong>מימון מגודר: ההכנסה מכסה גם את הריבית וגם את הקרן</strong>. הוא משלם משכנתה ממשכורת, וגם אם המחירים יירדו, ההחזר נמשך כרגיל.\nהשני, <strong>מימון ספקולטיבי: ההכנסה מכסה רק את הריבית</strong>. הקרן מגולגלת קדימה שוב ושוב, והוא תלוי בכך שהבנק ימשיך לתת לו אשראי.\nוהשלישי, <strong>מימון פונזי: ההכנסה אינה מכסה אפילו את הריבית</strong>. הוא מחזיק בנכס רק מפני שהוא מניח שהמחיר יעלה, ושימכור ברווח.\nוהנקודה החשובה: איש לא החליט לעבור משלב ראשון לשלישי. כל צעד נראה סביר בנפרד, מפני ששנים לא קרה כלום.\nוכשמספיק שחקנים מגיעים לשלב השלישי, די באירוע קטן. עצירה קטנה בעליית המחירים, והשלב השלישי קורס, ומושך איתו את השני.',
              contentEn: 'Minsky described three stages through which the system passes, and they can be illustrated with three home buyers.\nThe first, <strong>hedge finance: income covers both the interest and the principal</strong>. He pays a mortgage out of his salary, and even if prices fall, the payments continue as usual.\nThe second, <strong>speculative finance: income covers only the interest</strong>. The principal is rolled forward again and again, and he depends on the bank continuing to give him credit.\nAnd the third, <strong>Ponzi finance: income does not even cover the interest</strong>. He holds the asset only because he assumes the price will rise and he will sell at a profit.\nAnd the important point: no one decided to move from the first stage to the third. Each step looked reasonable on its own, because for years nothing happened.\nAnd when enough players reach the third stage, a small event is enough. A small pause in the rise in prices, and the third stage collapses, dragging the second down with it.',
            },
            {
              type: 'depth',
              title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
              content: 'וכאן מינסקי מגיע לנקודה הכי לא נוחה, והיא נוגעת למדיניות.\nאם המדינה מרככת את הנפילה, היא מצילה את המערכת. והיא גם מתגמלת בדיוק את מי שלקח את הסיכון שגרם לה. ומכאן ש<strong>ההצלה עצמה מכינה את המשבר הבא</strong>.\nזו אינה טענה נגד הצלה. מינסקי דווקא תמך בהתערבות, ובריסון מוסדי קבוע. אבל הוא התעקש ש<strong>יש כאן מחיר, ושמי שמתעלם ממנו יופתע שוב</strong>.\nומעמדו בתחום מלמד משהו. מינסקי נותר בשולי הזרם המרכזי כמעט כל חייו, בתקופה שבה מקובל היה לחשוב שהשווקים מייצבים את עצמם. הוא נפטר ב-1996, ורק ב-2008 שמו חזר לכותרות, כש"רגע מינסקי" הפך למונח שגור.\nוצריך ביקורת, והיא ממשית. התיאוריה שלו קשה לניסוח פורמלי ולבדיקה. היא חוזה שמשבר יגיע בסופו של דבר, בלי לומר מתי, וקשה להפריך טענה כזו. ויש הטוענים ש<strong>את 2008 מסבירים טוב יותר כשלים ספציפיים ברגולציה ובמדיניות, ולא מחזור בלתי נמנע</strong>.\nומכאן לדיאלוג הבא. מינסקי הסביר איך מגיעים לקצה. וולטר בייג\'הוט ישאל מה עושים ברגע שהפאניקה כבר כאן.',
              contentEn: 'And here Minsky reaches the most uncomfortable point, which concerns policy.\nIf the state softens the fall, it saves the system. And it also rewards precisely those who took the risk that caused the fall. Hence <strong>the rescue itself prepares the next crisis</strong>.\nThis is not an argument against rescue. Minsky in fact supported intervention, and permanent institutional restraint. But he insisted that <strong>there is a price here, and that whoever ignores it will be surprised again</strong>.\nAnd his standing in the field teaches something. Minsky remained on the margins of the mainstream almost all his life, in a period when it was customary to think that markets stabilize themselves. He died in 1996, and only in 2008 did his name return to the headlines, when "the Minsky moment" became a common term.\nAnd criticism is needed, and it is real. His theory is hard to formalize and to test. It predicts that a crisis will eventually come, without saying when, and such a claim is hard to refute. And some argue that <strong>2008 is better explained by specific failures of regulation and policy, and not by an unavoidable cycle</strong>.\nAnd so to the next dialogue. Minsky explained how we get to the edge. Walter Bagehot will ask what to do at the moment the panic is already here.',
            },
            {
              type: 'quiz',
              question: 'לפי מינסקי, מה מייצר את המשבר?',
              questionEn: 'According to Minsky, what produces the crisis?',
              options: ['תקופת שקט ארוכה, שבה סיכון משתלם והזהירות נשחקת', 'התערבות ממשלתית מוגזמת בשווקים', 'זעזוע חיצוני שמכה במערכת יציבה'],
              optionsEn: ['A long period of calm, in which risk pays off and caution wears away.', 'Excessive government intervention in markets.', 'An external shock that strikes a stable system.'],
              correctIndex: 0,
              explanation: 'זו ההיפוך שמינסקי הציע. כששנים ארוכות לא קורה כלום, מי שלקח סיכון הרוויח, והזהירים נשארו מאחור. השבריריות נבנית מבפנים, בלי שאיש עושה משהו חריג.',
              explanationEn: 'This is the reversal Minsky proposed. For many years nothing happens, those who took risks profited, and the cautious were left behind. The fragility is built from within, without anyone doing anything unusual.',
            },
            {
              type: 'quiz',
              question: 'אדם רוכש נכס כשההכנסה שלו מכסה רק את הריבית, והוא מגלגל את הקרן קדימה. באיזה שלב הוא נמצא?',
              questionEn: 'A person buys a property when their income covers only the interest, and they roll the principal forward. At which stage are they?',
              options: ['מימון ספקולטיבי, שכן הוא תלוי בהמשך הזמינות של האשראי', 'מימון פונזי, שכן הוא אינו מכסה דבר מהכנסתו', 'מימון מגודר, שכן הוא עומד בתשלומיו החודשיים'],
              optionsEn: ['Speculative finance, since they depend on the continued availability of credit.', 'Ponzi finance, since they cover nothing from their income.', 'Hedge finance, since they meet their monthly payments.'],
              correctIndex: 0,
              explanation: 'זהו השלב האמצעי. הוא עומד בריבית אך לא בקרן, ולכן שלומו תלוי בכך שמישהו ימשיך לממן אותו. אם האשראי נעצר, גם הוא נעצר.',
              explanationEn: 'This is the middle stage. They meet the interest but not the principal, and so their well-being depends on someone continuing to finance them. If credit stops, they stop too.',
            },
            {
              type: 'quiz',
              question: 'מהו הפרדוקס שמינסקי הצביע עליו בנוגע לחילוץ ממשברים?',
              questionEn: 'What is the paradox that Minsky pointed to regarding rescues from crises?',
              options: ['שחילוץ אינו משפיע כלל על התנהגות השחקנים בשוק', 'שחילוץ מציל את המערכת וגם מתגמל את מי שלקח את הסיכון', 'שחילוץ תמיד מחמיר את המשבר הנוכחי במקום להקל עליו'],
              optionsEn: ['That a rescue has no effect at all on the behavior of market players.', 'That a rescue saves the system and also rewards those who took the risk.', 'That a rescue always worsens the current crisis instead of easing it.'],
              correctIndex: 1,
              explanation: 'מינסקי לא התנגד לחילוץ, אבל התעקש שיש לו מחיר. מי שהסיכון שלו נגמר טוב יסיק שכדאי לקחת אותו שוב, ובכך ההצלה מכינה את התנאים למשבר הבא.',
              explanationEn: 'Minsky did not object to rescue, but insisted that it has a price. Those whose risk ended well will conclude that it is worth taking it again, and so the rescue prepares the conditions for the next crisis.',
            },
            { type: 'quiz_summary' }
          ] },
          { id: 2, title: 'רגע הפאניקה', titleEn: 'The Moment of Panic', thinker: 'וולטר בייג\'הוט', thinkerEn: 'Walter Bagehot', thinkerId: 'bagehot', xp: 50, sections: [
            {
              type: 'idea',
              title: 'רגע הפאניקה', titleEn: 'The Moment of Panic',
              content: 'מינסקי הסביר איך מגיעים לקצה. וולטר בייג\'הוט, עורך "האקונומיסט" במאה ה-19, שאל שאלה מעשית: מה עושים ברגע שהפאניקה כבר כאן?\nוהוא התחיל מבעיה שקל לפספס. <strong>בנק יכול לקרוס גם כשהוא בריא לגמרי</strong>.\nהסיבה פשוטה: הכסף שהופקד בבנק אינו יושב בכספת, הוא הולווה החוצה. ולכן, אם כל המפקידים יבואו באותו יום, אין בנק בעולם שיכול לשלם לכולם. גם בנק מצוין.\nומכאן ש<strong>פאניקה מגשימה את עצמה</strong>. מי שחושב שאחרים ירוצו לבנק, ירוץ בעצמו, וזו החלטה נכונה מבחינתו גם אם הבנק תקין.\nוהפתרון של בייג\'הוט: <strong>חייב להיות מישהו שמוכן להלוות דווקא כשאיש אחר אינו מוכן</strong>. מכאן נולד התפקיד שאנחנו מכירים היום כמלווה של מוצא אחרון, והוא תפקידו של הבנק המרכזי.',
              contentEn: 'Minsky explained how we reach the edge. Walter Bagehot, editor of The Economist in the nineteenth century, asked a practical question: what do you do at the moment the panic is already here?\nAnd he started from a problem that is easy to miss. <strong>A bank can collapse even when it is entirely healthy</strong>.\nThe reason is simple: the money deposited in a bank does not sit in a vault, it has been lent out. Therefore, if all the depositors come on the same day, there is no bank in the world that can pay everyone. Even an excellent bank.\nHence <strong>a panic is self-fulfilling</strong>. Whoever thinks that others will run to the bank will run themselves, and this is the right decision from their point of view even if the bank is sound.\nAnd Bagehot\'s solution: <strong>there must be someone willing to lend precisely when no one else is willing</strong>. From here was born the role we know today as the lender of last resort, which is the role of the central bank.',
            },
            {
              type: 'source',
              title: 'בייג׳הוט: מה עושים ברגע הפאניקה', titleEn: 'Bagehot: what to do at the moment of panic',
              quote: '״הלוואות גדולות מאוד בריבית גבוהה מאוד הן התרופה הטובה ביותר למחלה החמורה ביותר של שוק הכסף…״',
              quoteEn: '"Very large loans at very high rates are the best remedy for the worst malady of the money market…"',
              attr: 'וולטר בייג\'הוט, "לומברד סטריט", 1873',
              attrEn: 'Walter Bagehot, Lombard Street, 1873',
              content: '',
              contentEn: '',
            },
            {
              type: 'explanation',
              title: 'הסבר', titleEn: 'Explanation',
              content: 'הכלל שהשתרש מבייג\'הוט מורכב משלושה חלקים, ולכל אחד יש סיבה.\nהראשון, <strong>להלוות בנדיבות</strong>. חצי צעד מזין את הפאניקה. אם נדמה שהכסף עלול להיגמר, כולם ימהרו לקחת אותו, וזה בדיוק מה שרצינו למנוע.\nהשני, בריבית גבוהה. <strong>לא כעונש, אלא כמסננת</strong>. מי שיכול להסתדר בלי, לא יבוא. ומי שבא באמת זקוק.\nוהשלישי, <strong>כנגד ביטחונות טובים</strong>. וזה החלק החשוב מכולם, כי <strong>הוא מבדיל בין שני מצבים שנראים זהים מבחוץ</strong>.\nבנק חדל נזילות מחזיק נכסים טובים שאי אפשר למכור מהר. בנק חדל פירעון פשוט הפסיד את הכסף.\nוהכלל של בייג\'הוט מציל את הראשון ומניח לשני ליפול. מי שיש לו ביטחונות אמיתיים מקבל הלוואה, ומי שאין לו, לא.',
              contentEn: 'The rule that took root from Bagehot has three parts, and each has a reason.\nThe first, <strong>lend generously</strong>. A half-measure feeds the panic. If it seems that the money might run out, everyone will rush to take it, and this is exactly what we wanted to prevent.\nThe second, at a high interest rate. <strong>Not as a punishment, but as a filter</strong>. Whoever can manage without will not come. And whoever comes truly needs it.\nAnd the third, <strong>against good collateral</strong>. And this is the most important part of all, because <strong>it distinguishes between two situations that look identical from the outside</strong>.\nAn illiquid bank holds good assets that cannot be sold quickly. An insolvent bank has simply lost the money.\nAnd Bagehot\'s rule saves the first and lets the second fall. Whoever has real collateral receives a loan, and whoever does not, does not.',
            },
            {
              type: 'depth',
              title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
              content: 'וכאן צריך שלוש הערות, וכולן מפחיתות מהחגיגיות שבה מצטטים אותו.\nהראשונה: <strong>הכלל המשולש המפורסם הוא במידה רבה תמצות מאוחר</strong>. בספר עצמו בייג\'הוט הדגיש בעיקר את החלק הראשון, ושני האחרים מופיעים כהסתייגויות קצרות. ורוב הרעיון נוסח כבר ב-1802 בידי הנרי ת\'ורנטון, שבייג\'הוט לא הזכיר.\nוהשנייה, והיא הקשה מכולן: <strong>ברגע אמת כמעט בלתי אפשרי להבחין בין השניים</strong>. בפאניקה מחירי הנכסים קורסים, ולכן בנק שנראה חדל נזילות בבוקר יראה חדל פירעון בערב. הכלל ברור על הנייר, והשיפוט בשטח נעשה בלילה אחד.\nוהשלישית מחזירה אותנו למינסקי. <strong>אם כולם יודעים מראש שיצילו אותם, זה עצמו מעודד את הסיכון שמייצר את המשבר הבא</strong>.\nובכל זאת, יש ראיות שזה עובד. בשנות השפל הגדול נהגו סניפי הפדרל ריזרב במדיניות שונה זה מזה. באזור אטלנטה סיפקו נזילות בנדיבות, ובאזור סנט לואיס פחות. באזור הנדיב קרסו פחות בנקים, והתאוששות הגיעה מהר יותר. ב-2008 הפד, בראשות בן ברננקי, פעל לפי אותו עיקרון: הלווה בהיקף עצום, כנגד ביטחונות. ברננקי עצמו אמר אחרי המשבר שזה היה לפי ההנחיה של בייג\'הוט.\nומכאן לדיאלוג הבא. בייג\'הוט עסק ברגע הפאניקה. אירווינג פישר ישאל מה קורה בשנים שאחריו, כשכולם מנסים להחזיר חובות בו זמנית.',
              contentEn: 'And here three remarks are needed, and all of them reduce the solemnity with which he is quoted.\nThe first: <strong>the famous three-part rule is to a large extent a later summary</strong>. In the book itself Bagehot emphasized mainly the first part, and the other two appear as brief reservations. And most of the idea had already been formulated in 1802 by Henry Thornton, whom Bagehot did not mention.\nAnd the second, and it is the hardest of all: <strong>at the moment of truth it is almost impossible to tell the two apart</strong>. In a panic asset prices collapse, and so a bank that looks illiquid in the morning will look insolvent in the evening. The rule is clear on paper, and the judgment in the field is made in a single night.\nAnd the third brings us back to Minsky. <strong>If everyone knows in advance that they will be rescued, that itself encourages the risk that produces the next crisis</strong>.\nStill, there is evidence that it works. During the years of the Great Depression, the Federal Reserve\'s branches followed policies that differed from one another. In the Atlanta region they supplied liquidity generously, and in the St. Louis region less so. In the generous region fewer banks collapsed, and recovery came faster. In 2008 the Fed, headed by Ben Bernanke, acted on the same principle: it lent on an enormous scale, against collateral. Bernanke himself said after the crisis that this followed Bagehot\'s guidance.\nAnd so to the next dialogue. Bagehot dealt with the moment of panic. Irving Fisher will ask what happens in the years after it, when everyone tries to repay debts at the same time.',
            },
            {
              type: 'quiz',
              question: 'מדוע גם בנק בריא לגמרי עלול לקרוס בפאניקה?',
              questionEn: 'Why might even a completely healthy bank collapse in a panic?',
              options: ['משום שבנקים בריאים מחזיקים פחות מזומן מבנקים חולים', 'משום שבפאניקה הבנקים מאבדים את רישיונם', 'משום שהכסף שהופקד מולווה החוצה, ואי אפשר להחזיר לכולם בו זמנית'],
              optionsEn: ['Because healthy banks hold less cash than sick banks.', 'Because in a panic banks lose their licenses.', 'Because the money deposited is lent out, and it cannot be returned to everyone at the same time.'],
              correctIndex: 2,
              explanation: 'זו הנקודה שממנה בייג\'הוט מתחיל. הכסף אינו יושב בכספת, ולכן אין בנק בעולם שיעמוד בכך שכל המפקידים יגיעו באותו יום. וזה מה שהופך את הפאניקה למגשימה את עצמה.',
              explanationEn: 'This is the point from which Bagehot starts. The money does not sit in a vault, and so there is no bank in the world that can withstand all the depositors arriving on the same day. This is what makes the panic self-fulfilling.',
            },
            {
              type: 'quiz',
              question: 'מדוע בייג\'הוט דרש ריבית גבוהה על ההלוואות בזמן משבר?',
              questionEn: 'Why did Bagehot demand a high interest rate on loans during a crisis?',
              options: ['כדי להעניש את הבנקים שהגיעו למצב הזה', 'כדי שהבנק המרכזי ירוויח מהמשבר', 'כדי שרק מי שבאמת זקוק יבוא, ולא מי שיכול להסתדר בלי'],
              optionsEn: ['To punish the banks that reached this situation.', 'So that the central bank would profit from the crisis.', 'So that only those who truly need it would come, and not those who could manage without.'],
              correctIndex: 2,
              explanation: 'הריבית הגבוהה אינה עונש אלא מסננת. היא מבטיחה שההלוואות יגיעו למי שאין לו ברירה אחרת, ושהן לא יהפכו למתנה שכולם יבואו לקחת.',
              explanationEn: 'The high rate is not a punishment but a filter. It ensures that the loans reach those who have no other choice, and that they do not become a gift that everyone comes to collect.',
            },
            {
              type: 'quiz',
              question: 'מהו הקושי המרכזי ביישום הכלל של בייג\'הוט בזמן אמת?',
              questionEn: 'What is the main difficulty in applying Bagehot\'s rule in real time?',
              options: ['שהכלל דורש אישור של כל הבנקים במערכת', 'שקשה מאוד להבחין בין בנק חדל נזילות לבנק חדל פירעון', 'שהבנק המרכזי אינו מורשה חוקית להלוות בזמן משבר'],
              optionsEn: ['That the rule requires the approval of all the banks in the system.', 'That it is very hard to distinguish an illiquid bank from an insolvent bank.', 'That the central bank is not legally authorized to lend during a crisis.'],
              correctIndex: 1,
              explanation: 'על הנייר ההבחנה ברורה. בפועל, בפאניקה מחירי הנכסים קורסים, ולכן גם בנק שהיה יציב בבוקר עלול להיראות חדל פירעון בערב, וההכרעה מתקבלת בלילה אחד.',
              explanationEn: 'On paper the distinction is clear. In practice, in a panic asset prices collapse, and so even a bank that was stable in the morning may look insolvent in the evening, and the decision is made in a single night.',
            },
            { type: 'quiz_summary' }
          ] },
          { id: 3, title: 'כשההחזר מכאיב', titleEn: 'When Paying Back Hurts', thinker: 'אירווינג פישר', thinkerEn: 'Irving Fisher', thinkerId: 'fisher', xp: 50, sections: [
            {
              type: 'idea',
              title: 'כשההחזר מכאיב', titleEn: 'When Paying Back Hurts',
              content: 'בייג\'הוט עסק ברגע הפאניקה. אירווינג פישר שאל מה קורה בשנים שאחריו, והייתה לו סיבה אישית.\nבאוקטובר 1929, ימים ספורים לפני הקריסה, הוא הצהיר בפומבי שמחירי המניות הגיעו "לרמה גבוהה וקבועה". הוא עצמו קנה מניות בכסף מושאל. הוא איבד את כל הונו.\nוארבע שנים אחר כך פרסם את המאמר שהסביר בדיוק את המנגנון שהרס אותו.\nהטענה: שני גורמים מייצרים שפל גדול. <strong>חוב גדול מדי בהתחלה, וירידת מחירים מיד אחריו</strong>.\nו<strong>כל אחד מהם לבדו נסבל</strong>. חוב גדול בתקופה יציבה מתנהל. ירידת מחירים בלי חוב מכאיבה ועוברת. אבל <strong>כששניהם נפגשים, הם מזינים זה את זה</strong>.',
              contentEn: 'Bagehot dealt with the moment of panic. Irving Fisher asked what happens in the years after it, and he had a personal reason.\nIn October 1929, just days before the crash, he declared publicly that stock prices had reached "a permanently high plateau." He himself bought stocks with borrowed money. He lost his entire fortune.\nAnd four years later he published the paper that explained exactly the mechanism that ruined him.\nThe claim: two factors produce a great depression. <strong>Too much debt at the start, and a fall in prices immediately after it</strong>.\nAnd <strong>each of them alone is bearable</strong>. Large debt in a stable period can be managed. A fall in prices without debt hurts and passes. But <strong>when the two meet, they feed each other</strong>.',
            },
            {
              type: 'source',
              title: 'פישר: הפרדוקס של ההחזר', titleEn: 'Fisher: the repayment paradox',
              quote: '״עצם המאמץ של פרטים להקל את נטל חובותיהם מגדיל אותו… ואז עומד בפנינו הפרדוקס הגדול שהוא, לדעתי, הסוד המרכזי של רוב, אם לא כל, השפל הגדול: ככל שהחייבים משלמים יותר, כך הם חייבים יותר.״',
              quoteEn: '"The very effort of individuals to lessen their burden of debts increases it… Then we have the great paradox which, I submit, is the chief secret of most, if not all, great depressions: The more the debtors pay, the more they owe."',
              attr: 'אירווינג פישר, "התיאוריה של דפלציית חוב במשבר גדול", 1933',
              attrEn: 'Irving Fisher, "The Debt-Deflation Theory of Great Depressions", 1933',
              content: '',
              contentEn: '',
            },
            {
              type: 'explanation',
              title: 'הסבר', titleEn: 'Explanation',
              content: 'המפתח הוא ש<strong>חוב נקוב במספרים, והמספרים אינם יורדים כשהמחירים יורדים</strong>.\nדוגמה מהחיים: אדם לקח משכנתה על דירה. המחירים במשק יורדים, המשכורת שלו קטנה, והדירה שווה פחות. המשכנתה נשארת באותו סכום, ולכן היא מכבידה יותר מאי פעם. הוא לא עשה דבר, רק העולם סביבו השתנה.\nומה הוא עושה? מנסה להחזיר את החוב מהר. מוכר נכסים, מקצץ בהוצאות, נזהר.\n<strong>וזו בדיוק התגובה הנכונה עבורו</strong>.\nאלא שכולם עושים את זה באותו זמן. ואז המכירות מורידות מחירים עוד יותר, ההוצאות שנחתכות הן הכנסות של מישהו אחר, והנטל האמיתי של החוב גדל שוב.\nוזה הפרדוקס שבציטוט: כל אחד פועל נכון, וביחד הם מחמירים את המצב. <strong>המאמץ לצאת מהחוב שוקע אותם בו עמוק יותר</strong>.',
              contentEn: 'The key is that <strong>debt is denominated in numbers, and the numbers do not fall when prices fall</strong>.\nAn example from life: a person took a mortgage on an apartment. Prices in the economy fall, their salary shrinks, and the apartment is worth less. The mortgage stays the same amount, and so it weighs more than ever. They did nothing, only the world around them changed.\nAnd what do they do? They try to repay the debt quickly. They sell assets, cut spending, and become careful.\n<strong>And this is exactly the right response for them</strong>.\nExcept that everyone does this at the same time. Then the sales push prices down even further, the spending that is cut is someone else\'s income, and the real burden of the debt grows again.\nAnd this is the paradox in the quotation: each person acts correctly, and together they make the situation worse. <strong>The effort to get out of debt sinks them deeper into it</strong>.',
            },
            {
              type: 'depth',
              title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
              content: 'והמסקנה המעשית שפישר הסיק חדה: <strong>אם הבעיה היא שהמחירים ירדו מתחת לרמה שבה נלקחו החובות, צריך להחזיר אותם לשם</strong>. לא להמתין שהשוק יתקן לבד.\nאת הרעיון של פישר המשיכו אחרים. מינסקי כתב במפורש שהרעיון של פישר הוא נקודת המוצא שלו. וברננקי, שחקר את השפל הגדול, הראה ב-1983 שקריסת הבנקים העמיקה אותו כי פגעה באשראי, והמשיך כך את הקו של פישר.\nאבל הרעיון נדחק לשוליים עשרות שנים, <strong>ולא בגלל שהופרך</strong>. ימים לפני קריסת 1929 פישר הצהיר שהמניות הגיעו לרמה קבועה, ואז איבד את כל הונו. מאז נחשב לאיש שטעה בגדול, ומי שטעה בגדול לא שומעים. הכלכלנים פנו להסבר של קיינס על ביקוש, ורעיון החוב נשכח עד שמינסקי וברננקי החיו אותו.\nוצריך ביקורת. פישר הניח שחובות חייבים להיפרע. במשק מודרני יש <strong>פשיטת רגל, הסדרי חוב ומחיקות, ואלה שוברות את המעגל</strong>. בנוסף, ארצות הברית חוותה ירידת מחירים חדה ב-1920 בלי שפל גדול. הסברו של פישר הוא שבשנות העשרים הצטבר חוב גדול בהרבה, ושזה בדיוק ההבדל, אבל זו טענה שקשה לבדוק.\nומכאן לדיאלוג הבא. פישר האשים את החוב ואת ירידת המחירים. מילטון פרידמן ישאל שאלה מוקדמת יותר: למה בכלל המחירים ירדו כל כך?',
              contentEn: 'And the practical conclusion Fisher drew is sharp: <strong>if the problem is that prices have fallen below the level at which the debts were taken, they must be brought back there</strong>. Not wait for the market to correct itself.\nOthers carried Fisher\'s idea forward. Minsky wrote explicitly that Fisher\'s idea was his starting point. And Bernanke, who studied the Great Depression, showed in 1983 that the collapse of the banks deepened it by damaging credit, and so continued Fisher\'s line.\nBut the idea was pushed to the margins for decades, <strong>and not because it was refuted</strong>. Days before the 1929 crash Fisher declared that stocks had reached a permanent level, and then lost his entire fortune. From then on he was seen as a man who had been badly wrong, and a man who has been badly wrong is not listened to. Economists turned to Keynes\'s explanation, about demand, and the debt idea was forgotten until Minsky and Bernanke revived it.\nAnd criticism is needed. Fisher assumed that debts must be paid. In a modern economy there are <strong>bankruptcies, debt settlements, and write-offs, and these break the cycle</strong>. In addition, the United States experienced a sharp fall in prices in 1920 without a great depression. Fisher\'s explanation is that in the 1920s a much larger debt had accumulated, and that this is exactly the difference, but this is a claim that is hard to test.\nAnd so to the next dialogue. Fisher blamed the debt and the fall in prices. Milton Friedman will ask an earlier question: why did prices fall so much in the first place?',
            },
            {
              type: 'quiz',
              question: 'לפי פישר, מדוע ירידת מחירים מגדילה את נטל החוב?',
              questionEn: 'According to Fisher, why does a fall in prices increase the burden of debt?',
              options: ['משום שסכום החוב נשאר קבוע, בעוד ששווי הנכסים וההכנסות יורד', 'משום שהמדינה מחייבת להחזיר חובות מהר יותר', 'משום שהבנקים מעלים את הריבית בתקופות כאלה'],
              optionsEn: ['Because the amount of the debt remains fixed, while the value of assets and incomes falls.', 'Because the state requires debts to be repaid faster.', 'Because banks raise interest rates in such periods.'],
              correctIndex: 0,
              explanation: 'החוב נקוב במספרים, והמספרים אינם יורדים עם המחירים. הלווה לא השתנה, והעולם סביבו כן, ולכן אותו חוב בדיוק נעשה כבד יותר ביחס לכל השאר.',
              explanationEn: 'Debt is denominated in numbers, and the numbers do not fall with prices. The borrower did not change, and the world around them did, and so the very same debt becomes heavier relative to everything else.',
            },
            {
              type: 'quiz',
              question: 'מהו הפרדוקס המרכזי שפישר תיאר?',
              questionEn: 'What is the central paradox that Fisher described?',
              options: ['שמי שאינו מחזיר חוב מרוויח תמיד יותר ממי שמחזיר', 'שכל אחד פועל נכון כשהוא מקטין חוב, וביחד כולם מחמירים את המצב', 'שהחזרת חוב אינה משפיעה כלל על מצבו של הלווה'],
              optionsEn: ['That whoever does not repay debt always gains more than whoever repays.', 'That each person acts correctly when reducing debt, and together everyone worsens the situation.', 'That repaying debt has no effect at all on the borrower\'s situation.'],
              correctIndex: 1,
              explanation: 'זו נקודת המפתח. מכירת נכסים וקיצוץ בהוצאות הם צעדים נכונים ליחיד, אבל כשכולם עושים אותם בו זמנית, המחירים יורדים עוד, וההוצאה של האחד היא ההכנסה של האחר.',
              explanationEn: 'This is the key point. Selling assets and cutting spending are correct steps for an individual, but when everyone takes them at the same time, prices fall further, and one person\'s spending is another\'s income.',
            },
            {
              type: 'quiz',
              question: 'מדוע התיאוריה של פישר נדחקה לשוליים בזמנה?',
              questionEn: 'Why was Fisher\'s theory pushed to the margins in its time?',
              options: ['משום שהיא הייתה מורכבת מדי מכדי שכלכלנים יבינו אותה', 'משום שפישר איבד את אמינותו הציבורית אחרי תחזית שגויה ב-1929', 'משום שהוכח שהיא שגויה בניסויים מבוקרים'],
              optionsEn: ['Because it was too complex for economists to understand.', 'Because Fisher lost his public credibility after a mistaken forecast in 1929.', 'Because it was shown to be wrong in controlled experiments.'],
              correctIndex: 1,
              explanation: 'הרעיון לא הופרך, והאיש איבד את אוזניהם של שומעיו. זו תזכורת שרעיונות אינם מתקבלים רק לפי טיבם, אלא גם לפי מי שמשמיע אותם ומתי.',
              explanationEn: 'The idea was not refuted, and the man lost the ears of his listeners. It is a reminder that ideas are not accepted only according to their merit, but also according to who voices them and when.',
            },
            { type: 'quiz_summary' }
          ] },
          { id: 4, title: 'כשהמדינה שמטה את הקרקע', titleEn: 'When the State Pulled the Rug', thinker: 'מילטון פרידמן', thinkerEn: 'Milton Friedman', thinkerId: 'friedman', xp: 50, sections: [
            {
              type: 'idea',
              title: 'כשהמדינה שמטה את הקרקע', titleEn: 'When the State Pulled the Rug',
              content: 'פישר האשים את החוב ואת ירידת המחירים. מילטון פרידמן שאל שאלה אחרת: למה בכלל המחירים ירדו כל כך?\nיחד עם אנה שוורץ הוא אסף נתונים כספיים של כמעט מאה שנה, ופרסם ב-1963 ספר שהפך את ההסבר המקובל לשפל הגדול.\nוהממצא המרכזי: <strong>בין 1929 ל-1933 כמות הכסף במשק האמריקאי התכווצה בכשליש</strong>.\nוזו לא הייתה גזירת טבע. הפדרל ריזרב, שהוקם בדיוק כדי למנוע דבר כזה, עמד מנגד בזמן שארבעה גלי פאניקה בנקאית שטפו את המדינה.\nומכאן המסקנה שהפכה את התמונה: <strong>השפל הגדול לא הוכיח שהשוק החופשי נכשל</strong>. <strong>הוא הוכיח שהמוסד שאמור היה לייצב אותו נכשל</strong>.',
              contentEn: 'Fisher blamed the debt and the fall in prices. Milton Friedman asked a different question: why did prices fall so much in the first place?\nTogether with Anna Schwartz, he collected monetary data spanning nearly a hundred years, and in 1963 published a book that transformed the accepted explanation of the Great Depression.\nThe central finding: <strong>between 1929 and 1933, the money supply in the American economy shrank by about a third</strong>.\nAnd this was no act of nature. The Federal Reserve, created precisely to prevent such a thing, stood aside while four waves of bank panic swept the country.\nHence the conclusion that changed the picture: <strong>the Great Depression did not prove that the free market had failed</strong>. <strong>It proved that the institution meant to stabilize it had failed</strong>.',
            },
            {
              type: 'source',
              title: 'פרידמן: הכסף הצטמק', titleEn: 'Friedman: the money supply shrank',
              quote: '"באשר לשפל הגדול: אתם צודקים, אנחנו עשינו את זה. אנחנו מצטערים מאוד. אבל בזכותכם, לא נעשה את זה שוב."',
              quoteEn: '"Regarding the Great Depression. You\'re right, we did it. We\'re very sorry. But thanks to you, we won\'t do it again."',
              attr: 'בן ברננקי, בדברים שנשא לכבוד מילטון פרידמן ואנה שוורץ, 2002',
              attrEn: 'Ben Bernanke, remarks in honor of Milton Friedman and Anna Schwartz, 2002',
              content: '',
              contentEn: '',
            },
            {
              type: 'explanation',
              title: 'הסבר', titleEn: 'Explanation',
              content: 'מה בכלל אומר ש"כמות הכסף התכווצה בשליש"?\n<strong>רוב הכסף בעולם אינו שטרות, הוא פיקדונות בבנקים</strong>. וכשבנק קורס, הפיקדונות שבו פשוט נמחקים. <strong>לא עוברים למישהו אחר, נעלמים</strong>.\nדוגמה מהחיים: אדם שהחזיק אלף דולר בבנק שקרס גילה שאין לו אלף דולר. וגם השכן שלו, וגם החנווני שלו. וכשזה קורה באלפי בנקים, יש פחות כסף בכיסים של אנשים, ולכן הם יכולים לקנות פחות. החנויות והיצרנים מנסים למכור את אותם מוצרים לקהל עם פחות כסף, ולכן הם נאלצים להוריד מחירים כדי למכור בכלל. זו ירידת מחירים.\nוכאן זה מתחבר לפישר. <strong>ירידת המחירים שהעמיסה על החייבים לא נפלה מהשמיים</strong>. היא הייתה התוצאה של התכווצות הכסף.\nולמה הפד לא פעל? שלוש סיבות. מנהיגו החזק, בנג\'מין סטרונג, נפטר ב-1928. תקן הזהב: כל דולר היה מגובה בזהב, ולכן הפד לא יכול היה להדפיס כסף חופשי. בפאניקה הזהב יצא מהמדינה, והפד נאלץ להגביל כסף במקום להוסיף. והמוסד עצמו היה בן חמש עשרה שנה בלבד, ו<strong>לא הבין עד הסוף מה הכוח שבידיו</strong>.',
              contentEn: 'What does it even mean that "the money supply shrank by a third"?\n<strong>Most of the money in the world is not banknotes, it is deposits in banks</strong>. And when a bank collapses, the deposits in it are simply erased. <strong>They do not pass to someone else, they vanish</strong>.\nAn example from life: a person who held a thousand dollars in a bank that collapsed discovers that they no longer have a thousand dollars. Neither does their neighbor, nor their grocer. And when this happens in thousands of banks, there is less money in people\'s pockets, and so they can buy less. Stores and producers try to sell the same goods to customers with less money, and so they are forced to lower prices just to sell at all. That is a fall in prices.\nAnd here this connects to Fisher. <strong>The fall in prices that loaded the debtors was not dropped from the sky</strong>. It was the result of the shrinking of money.\nAnd why did the Fed not act? Three reasons. Its strong leader, Benjamin Strong, died in 1928. The gold standard: every dollar was backed by gold, and so the Fed could not print money freely. In a panic gold left the country, and the Fed was forced to restrict money instead of adding to it. And the institution itself was only fifteen years old, and <strong>did not fully understand the power in its hands</strong>.',
            },
            {
              type: 'depth',
              title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
              content: 'וכאן הסיפור נעשה נדיר בכלכלה, כי הייתה לו המשכיות אמיתית.\nברננקי, שהיה חוקר של השפל הגדול, מונה ליושב ראש הפד ב-2006. ובשנת 2008, כשהמערכת עמדה לקרוס, <strong>הוא עשה בדיוק את ההפך ממה שעשו קודמיו בשנות השלושים</strong>. הזרים נזילות בהיקפים חסרי תקדים, בדיוק כפי שבייג\'הוט היה ממליץ.\nוהתוצאה: המשבר היה חמור, ו<strong>המערכת הבנקאית לא התפוררה כפי שקרה בשנות השלושים</strong>. זה קרוב ככל האפשר למבחן בתחום שאין בו מעבדות.\nוצריך ביקורת, והיא בעיקר על ההמשך. פרידמן לא הסתפק באבחנה, והציע כלל: שהבנק המרכזי יגדיל את כמות הכסף בשיעור קבוע מדי שנה, ולא יתערב מעבר לכך. <strong>הכלל הזה נוסה ונכשל</strong>. התברר שקשה להגדיר מהו "כסף" בעולם פיננסי מתוחכם, והפד זנח את הגישה בשנות השמונים.\nומכאן לדיאלוג הבא. ארבעה הסברים שונים למשברים. קרמן ריינהרט וקנת\' רוגוף ישאלו למה, אם אנחנו מבינים את זה כל כך טוב, זה ממשיך לקרות.',
              contentEn: 'And here the story becomes rare in economics, because it had a real continuation.\nBernanke, who was a scholar of the Great Depression, was appointed chairman of the Fed in 2006. And in 2008, when the system was about to collapse, <strong>he did exactly the opposite of what his predecessors did in the 1930s</strong>. He flooded the system with liquidity on an unprecedented scale, just as Bagehot would have recommended.\nAnd the result: the crisis was severe, and <strong>the banking system did not disintegrate as it did in the 1930s</strong>. This is as close as possible to a test in a field that has no laboratories.\nAnd criticism is needed, and it is mainly about what came next. Friedman did not stop at the diagnosis, and proposed a rule: that the central bank increase the money supply at a fixed rate every year, and not intervene beyond that. <strong>This rule was tried and failed</strong>. It turned out that it is hard to define what "money" is in a sophisticated financial world, and the Fed abandoned the approach in the 1980s.\nAnd so to the next dialogue. Four different explanations for crises. Carmen Reinhart and Kenneth Rogoff will ask why, if we understand this so well, it keeps happening.',
            },
            {
              type: 'quiz',
              question: 'מה קורה לכמות הכסף במשק כשבנקים קורסים בהמוניהם?',
              questionEn: 'What happens to the money supply in the economy when banks collapse in large numbers?',
              options: ['הפיקדונות נמחקים, וכמות הכסף במשק קטנה בפועל', 'כמות הכסף אינה משתנה, רק הבעלות עליו', 'הכסף עובר לבנקים אחרים ששרדו את המשבר'],
              optionsEn: ['The deposits are erased, and the money supply in the economy actually shrinks.', 'The money supply does not change, only its ownership.', 'The money moves to other banks that survived the crisis.'],
              correctIndex: 0,
              explanation: 'רוב הכסף אינו שטרות אלא פיקדונות. כשבנק קורס, הפיקדונות אינם עוברים לאיש, הם נעלמים. וכשזה קורה באלפי בנקים, כמות הכסף במשק מתכווצת ממש.',
              explanationEn: 'Most money is not banknotes but deposits. When a bank collapses, the deposits do not pass to anyone, they vanish. And when this happens in thousands of banks, the money supply in the economy genuinely contracts.',
            },
            {
              type: 'quiz',
              question: 'כיצד ההסבר של פרידמן מתחבר להסבר של פישר?',
              questionEn: 'How does Friedman\'s explanation connect to Fisher\'s explanation?',
              options: ['שניהם מתארים את אותו מנגנון בדיוק במילים שונות', 'הם סותרים זה את זה לחלוטין, ואי אפשר לקבל את שניהם', 'פרידמן מסביר מה גרם לירידת המחירים שפישר תיאר'],
              optionsEn: ['Both describe exactly the same mechanism in different words.', 'They contradict each other entirely, and it is impossible to accept both.', 'Friedman explains what caused the fall in prices that Fisher described.'],
              correctIndex: 2,
              explanation: 'פישר הראה איך ירידת מחירים מכבידה על חובות, ופרידמן שאל מה גרם לירידה מלכתחילה. התשובה, התכווצות כמות הכסף, הופכת את השניים לשני חלקים של הסבר אחד.',
              explanationEn: 'Fisher showed how a fall in prices burdens debts, and Friedman asked what caused the fall in the first place. The answer, the contraction of the money supply, makes the two parts of a single explanation.',
            },
            {
              type: 'quiz',
              question: 'מהי הביקורת המרכזית על ההמלצה המעשית של פרידמן?',
              questionEn: 'What is the main criticism of Friedman\'s practical recommendation?',
              options: ['שהכלל להגדיל את כמות הכסף בשיעור קבוע נוסה ונכשל בפועל', 'שהיא התעלמה לחלוטין מקיומן של פאניקות בנקאיות', 'שהיא דרשה מהבנק המרכזי להתערב יותר מדי בשווקים'],
              optionsEn: ['That the rule of increasing the money supply at a fixed rate was tried and failed in practice.', 'That it entirely ignored the existence of bank panics.', 'That it required the central bank to intervene too much in markets.'],
              correctIndex: 0,
              explanation: 'האבחנה ההיסטורית של פרידמן התקבלה כמעט במלואה, והמרשם פחות. בעולם פיננסי מתוחכם קשה להגדיר מהו "כסף", והפד זנח את הגישה בשנות השמונים.',
              explanationEn: 'Friedman\'s historical diagnosis was accepted almost in full, and his prescription much less so. In a sophisticated financial world it is hard to define what "money" is, and the Fed abandoned the approach in the 1980s.',
            },
            { type: 'quiz_summary' }
          ] },
          { id: 5, title: 'הדפוס שחוזר שוב ושוב', titleEn: 'The Pattern That Keeps Returning', thinker: 'ריינהרט ורוגוף', thinkerEn: 'Reinhart and Rogoff', thinkerId: 'reinhart-rogoff', xp: 50, sections: [
            {
              type: 'idea',
              title: 'הדפוס שחוזר שוב ושוב', titleEn: 'The Pattern That Keeps Returning',
              content: 'ארבעה הסברים שונים למשברים. קרמן ריינהרט וקנת\' רוגוף שאלו שאלה אחרת: <strong>אם אנחנו מבינים את זה כל כך טוב, למה זה חוזר שוב ושוב?</strong>\nוכדי לענות, הם עשו משהו שאיש לא עשה לפניהם בהיקף כזה. הם <strong>אספו נתונים על 66 מדינות לאורך שמונה מאות שנים</strong>: חדלויות פירעון, פאניקות בנקאיות, גלי אינפלציה.\nוהתוצאה הייתה שהדפוס חוזר על עצמו בעקשנות. משתנים השמות, הטכנולוגיה והמכשירים הפיננסיים, והרצף נשאר כמעט זהה.\nושם הספר שלהם הוא הפואנטה. "הפעם זה שונה" הוא <strong>המשפט שנאמר לפני כל משבר, ודווקא הוא הסימן המובהק ביותר שהוא מתקרב</strong>.',
              contentEn: 'Four different explanations for crises. Carmen Reinhart and Kenneth Rogoff asked a different question: <strong>if we understand this so well, why does it keep coming back?</strong>\nAnd to answer, they did something no one had done before them on this scale. They <strong>collected data on 66 countries over eight hundred years</strong>: sovereign defaults, banking panics, waves of inflation.\nAnd the result was that the pattern repeats itself stubbornly. The names, the technology and the financial instruments change, and the sequence remains almost identical.\nAnd the title of their book is the punchline. "This time is different" is <strong>the sentence spoken before every crisis, and it is precisely the clearest sign that one is approaching</strong>.',
            },
            {
              type: 'source',
              title: 'ריינהרט ורוגוף: הדפוס שחוזר', titleEn: 'Reinhart and Rogoff: the pattern that returns',
              quote: '"מהותה של תסמונת \'הפעם זה שונה\' פשוטה. היא נטועה באמונה איתנה שמשברים פיננסיים הם דברים שקורים לאנשים אחרים, במדינות אחרות, בזמנים אחרים. משברים אינם קורים לנו, כאן ועכשיו."',
              quoteEn: '"The essence of the this-time-is-different syndrome is simple. It is rooted in the firmly held belief that financial crises are things that happen to other people, in other countries, at other times; crises do not happen to us, here, and now."',
              attr: 'קרמן ריינהרט וקנת\' רוגוף, "הפעם זה שונה", 2009',
              attrEn: 'Carmen Reinhart and Kenneth Rogoff, This Time Is Different, 2009',
              content: '',
              contentEn: '',
            },
            {
              type: 'explanation',
              title: 'הסבר', titleEn: 'Explanation',
              content: 'הרצף שהם תיארו כמעט תמיד נראה כך. <strong>הון זורם פנימה, החוב מצטבר, מחירי הנכסים עולים</strong>. ואז מופיע ההסבר למה הפעם הכללים הישנים אינם חלים.\nדוגמאות מהחיים, כולן אמיתיות: בשנות התשעים אמרו שהאינטרנט יצר "כלכלה חדשה" שבה מדדי הרווח הישנים אינם רלוונטיים. ב-2006 אמרו ש<strong>מחירי דיור בארצות הברית מעולם לא ירדו בכל המדינה בו זמנית</strong>, ולכן אינם יכולים לרדת. שני המשפטים נשמעו סבירים, ושניהם קדמו לקריסה.\nוממצא נוסף, מפוכח לא פחות: <strong>ההתאוששות ממשבר בנקאי איטית בהרבה מהמצופה</strong>. מחירי נכסים, תעסוקה ותוצר חוזרים לעצמם לאורך שנים, לא חודשים. והחוב הציבורי נוטה לצמוח דרמטית, בעיקר לא בגלל חילוצים, אלא מפני שהכנסות המדינה ממסים מתמוטטות.',
              contentEn: 'The sequence they described almost always looks like this. <strong>Capital flows in, debt accumulates, asset prices rise</strong>. And then comes the explanation of why this time the old rules do not apply.\nExamples from life, all real: in the 1990s it was said that the internet had created a "new economy" in which the old profit measures were irrelevant. In 2006 it was said that <strong>housing prices in the United States had never fallen across the whole country at once</strong>, and therefore could not fall. Both statements sounded reasonable, and both came before a collapse.\nAnd another finding, no less sobering: <strong>recovery from a banking crisis is far slower than expected</strong>. Asset prices, employment and output return to their former levels over years, not months. And public debt tends to grow dramatically, mainly not because of bailouts, but because the state\'s tax revenues collapse.',
            },
            {
              type: 'depth',
              title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
              content: 'ריינהרט ורוגוף הם הצד האמפירי של מינסקי. מינסקי הסביר למה משברים קורים, והם הראו כמה פעמים זה קרה.\nויש להם ממצא נוסף: <strong>מדינות שכבר קרסו נוטות לקרוס שוב</strong>. הם קוראים לזה "חוסר סבילות לחוב". מדינה עם היסטוריה של חדלות פירעון נקלעת למשבר גם ברמות חוב נמוכות יחסית, כי המלווים כבר לא סומכים עליה. יוון, למשל, בילתה כמחצית מהזמן מאז עצמאותה בחדלות פירעון או בהסדרי חוב.\nוהאמונה שהם פירקו בעיקר: שמדינות עשירות מחוסנות. עד 2008 חשבו שמשברים בנקאיים הם בעיה של שווקים מתעוררים. <strong>הנתונים הראו שהם פוקדים גם מדינות עשירות, ושם הם לא פחות חמורים</strong>.\nוצריך ביקורת. הנתונים מראים שהדפוס חוזר, אבל לא מתי, ולכן אי אפשר להשתמש בהם כדי לתזמן משבר. ולפעמים "הפעם זה שונה" נכון בחלקו: האינטרנט באמת שינה את הכלכלה. הבעיה היא כשהמשפט הזה הופך להוכחה שאפשר להתעלם מהחוב.\nומכאן לדיאלוג האחרון. ראינו חמישה הסברים. ב-2008 כולם נפגשו במקום אחד.',
              contentEn: 'Reinhart and Rogoff are the empirical side of Minsky. Minsky explained why crises happen, and they showed how many times it has happened.\nAnd they have another finding: <strong>countries that have already collapsed tend to collapse again</strong>. They call it "debt intolerance". A country with a history of default runs into a crisis even at relatively low debt levels, because lenders no longer trust it. Greece, for example, has spent about half of the time since its independence in default or in debt restructuring.\nAnd the belief they mainly dismantled: that rich countries are immune. Until 2008 people thought that banking crises were a problem of emerging markets. <strong>The data showed that they strike rich countries too, and there they are no less severe</strong>.\nAnd criticism is needed. The data show that the pattern repeats, but not when, and so they cannot be used to time a crisis. And sometimes "this time is different" is partly true: the internet really did change the economy. The problem is when that sentence becomes proof that the debt can be ignored.\nAnd so to the final dialogue. We have seen five explanations. In 2008 they all met in one place.',
            },
            {
              type: 'quiz',
              question: 'מדוע המשפט "הפעם זה שונה" הוא דווקא סימן אזהרה?',
              questionEn: 'Why is the sentence "this time is different" in fact a warning sign?',
              options: ['משום שכל משבר אכן שונה מקודמיו לחלוטין', 'משום שהוא נאמר תמיד על ידי מי שמנסה להונות אחרים', 'משום שהוא נאמר לפני כמעט כל משבר, והדפוס בכל זאת חוזר'],
              optionsEn: ['Because every crisis really is entirely different from its predecessors.', 'Because it is always said by those who are trying to deceive others.', 'Because it is said before almost every crisis, and the pattern returns nonetheless.'],
              correctIndex: 2,
              explanation: 'זו הפואנטה של הספר. ההסבר למה הכללים הישנים אינם חלים משתנה מדור לדור, והרצף של הון, חוב, עליית מחירים ושבר נשאר כמעט זהה.',
              explanationEn: 'This is the punchline of the book. The explanation of why the old rules do not apply changes from generation to generation, and the sequence of capital, debt, rising prices and a break remains almost identical.',
            },
            {
              type: 'quiz',
              question: 'לפי ריינהרט ורוגוף, מדוע החוב הציבורי גדל דרמטית אחרי משבר בנקאי?',
              questionEn: 'According to Reinhart and Rogoff, why does public debt grow dramatically after a banking crisis?',
              options: ['בעיקר מפני שהכנסות המדינה ממסים מתמוטטות', 'מפני שמדינות מנצלות משברים כדי להגדיל הוצאות', 'בעיקר בגלל חילוץ הבנקים בכספי ציבור'],
              optionsEn: ['Mainly because the state\'s tax revenues collapse.', 'Because states exploit crises to increase spending.', 'Mainly because of the bailout of banks with public money.'],
              correctIndex: 0,
              explanation: 'זה ממצא שמפתיע רבים. החילוצים בולטים בתקשורת, אבל החלק הגדול של הגידול בחוב מגיע מכך שהמשק מתכווץ ותקבולי המס יורדים יחד איתו.',
              explanationEn: 'This is a finding that surprises many. Bailouts are prominent in the media, but the large part of the growth in debt comes from the economy shrinking and tax receipts falling with it.',
            },
            {
              type: 'quiz',
              question: 'מה מלמדים ריינהרט ורוגוף על מדינות עשירות?',
              questionEn: 'What do Reinhart and Rogoff teach about rich countries?',
              options: ['שמשברים בנקאיים קורים רק במדינות שהיו בעבר בחדלות פירעון', 'שהן מחוסנות ממשברים בנקאיים בזכות מוסדות חזקים', 'שגם הן נפגעות ממשברים בנקאיים, ולא פחות קשה'],
              optionsEn: ['That banking crises occur only in countries that were in default in the past.', 'That they are immune to banking crises thanks to strong institutions.', 'That they too are hit by banking crises, and no less severely.'],
              correctIndex: 2,
              explanation: 'עד 2008 רבים חשבו שמשברים הם בעיה של שווקים מתעוררים. הנתונים לאורך מאות שנים הראו שהם פוקדים גם מדינות עשירות, וזו אחת הדרכים שבהן "הפעם זה שונה" מתגלה כטעות.',
              explanationEn: 'Until 2008 many thought that crises were a problem of emerging markets. The data over hundreds of years showed that they strike rich countries too, and this is one of the ways in which "this time is different" turns out to be a mistake.',
            },
            { type: 'quiz_summary' }
          ] },
          { id: 6, title: 'משבר אחד, כל ההסברים', titleEn: 'One Crisis, Every Explanation', thinker: 'סיכום פרק', thinkerEn: 'Chapter Summary', thinkerId: null, xp: 50, isSummary: true, sections: [
            {
              type: 'idea',
              title: 'משבר אחד, כל ההסברים', titleEn: 'One Crisis, Every Explanation',
              content: '15 בספטמבר 2008. בנק ההשקעות ליהמן ברדרס, שעמד על תילו מאז המאה ה-19, מגיש בקשה לפשיטת רגל. עם נכסים של יותר מ-600 מיליארד דולר, זו <strong>פשיטת הרגל הגדולה בתולדות ארצות הברית</strong>.\nוהדיאלוג הזה אינו על הוגה חדש. הוא על האירוע שבו כל חמשת ההסברים שראינו נפגשו.\nוהשרשרת הייתה כזו. משכנתאות ניתנו ללווים שסיכוייהם להחזיר היו נמוכים. המשכנתאות נארזו לניירות ערך, חברות הדירוג העניקו להם ציונים גבוהים, והם נמכרו למשקיעים בכל העולם.\nוכל המבנה נשען על הנחה אחת: <strong>שמחירי הדיור ימשיכו לעלות</strong>.',
              contentEn: 'September 15, 2008. The investment bank Lehman Brothers, which had stood since the nineteenth century, files for bankruptcy. With assets of more than 600 billion dollars, it is <strong>the largest bankruptcy in American history</strong>.\nAnd this dialogue is not about a new thinker. It is about the event in which all five explanations we have seen met.\nAnd the chain went like this. Mortgages were given to borrowers with a low chance of repaying. The mortgages were packaged into securities, the rating agencies gave them high grades, and they were sold to investors around the world.\nAnd the entire structure rested on one assumption: <strong>that housing prices would continue to rise</strong>.',
            },
            {
              type: 'source',
              title: 'ועדת החקירה: המשבר היה נמנע', titleEn: 'The commission: the crisis was avoidable',
              quote: '"מסקנתנו היא שהמשבר הפיננסי הזה היה ניתן למניעה. המשבר היה תוצאה של מעשים ומחדלים של בני אדם, ולא של איתני הטבע או של מודלים ממוחשבים שיצאו משליטה."',
              quoteEn: '"We conclude this financial crisis was avoidable. The crisis was the result of human action and inaction, not of Mother Nature or computer models gone haywire."',
              attr: 'ועדת החקירה של המשבר הפיננסי, דוח מסכם, 2011',
              attrEn: 'Financial Crisis Inquiry Commission, final report, 2011',
              content: '',
              contentEn: '',
            },
            {
              type: 'explanation',
              title: 'הסבר', titleEn: 'Explanation',
              content: 'וכאן אפשר לראות כל אחד מההוגים בפעולה.\nמינסקי: שני עשורים של יציבות קיבלו שם, "ההתמתנות הגדולה". ומשכנתה שהלווה יכול לעמוד בה רק אם מחיר הדירה יעלה היא בדיוק מה שמינסקי כינה <strong>מימון פונזי</strong>.\nריינהרט ורוגוף: המשפט שחזר שוב ושוב היה שמחירי הדיור בארצות הברית מעולם לא ירדו בכל המדינה בו זמנית. "<strong>הפעם זה שונה</strong>", בניסוחו המדויק.\nבייג\'הוט: כשהפאניקה פרצה, הפד הזרים נזילות בהיקפים עצומים. והשאלה הקשה ביותר הייתה ליהמן: חדל נזילות או חדל פירעון. גם היום חלוקים על התשובה.\nפרידמן: ברננקי, חוקר השפל הגדול, <strong>מנע את התכווצות הכסף שקרתה בשנות השלושים</strong>.\nופישר: <strong>מחירי הנכסים קרסו בעוד שהחוב נשאר קבוע</strong>, ומשקי בית קיצצו בהוצאות כדי להחזיר אותו, וזה אחד ההסברים המרכזיים לכך שההתאוששות ארכה שנים ולא חודשים\n.🔬 העומק שמאחורי הרעיון',
              contentEn: 'And here one can see each of the thinkers in action.\nMinsky: two decades of stability received a name, "the Great Moderation." And a mortgage that the borrower can sustain only if the price of the home rises is exactly what Minsky called <strong>Ponzi finance</strong>.\nReinhart and Rogoff: the sentence that was repeated again and again was that housing prices in the United States had never fallen across the whole country at once. "<strong>This time is different</strong>," in its precise formulation.\nBagehot: when the panic broke out, the Fed flooded the system with liquidity on an enormous scale. And the hardest question was Lehman: illiquid or insolvent. To this day there is disagreement over the answer.\nFriedman: Bernanke, the scholar of the Great Depression, <strong>prevented the contraction of the money supply that happened in the 1930s</strong>.\nAnd Fisher: <strong>asset prices collapsed while debt remained fixed</strong>, and households cut spending to repay it, which is one of the main explanations for why the recovery took years and not months.',
            },
            {
              type: 'depth',
              title: 'העומק שמאחורי הרעיון', titleEn: 'The Depth Behind the Idea',
              content: 'ומה השתנה מאז? לא מעט. דרישות ההון של הבנקים עלו משמעותית, הונהגו מבחני עמידות שנתיים, ונוצרו מנגנונים לפירוק מסודר של גוף שקורס. <strong>המערכת הבנקאית היום עמידה יותר מזו של 2007</strong>.\nומה לא השתנה? הבנקים לא הוקטנו, הם גדלו. חלק מהגדולים כמעט הכפילו את מאזניהם מאז.\nויש פרט אחד שמדגים את כל הפרק בבת אחת. ב-2018, אחרי עשור של רגיעה, הועלה הרף שמחייב מבחני עמידות של בנקים מ-50 מיליארד דולר ל-250 מיליארד. ב-2023 קרס בנק עמק הסיליקון, שהחזיק קצת יותר מ-200 מיליארד, ולכן לא נדרש למבחן.\nכלומר <strong>עשור של שקט הוביל להרפיית הכללים, וההרפיה הובילה לקריסה</strong>. זו בדיוק התזה של מינסקי, שהודגמה בזמן אמת.\nומה שנשאר בסוף הפרק: אנחנו מבינים את המנגנון טוב יותר מאי פעם. וזה עדיין לא אותו דבר כמו למנוע אותו.',
              contentEn: 'And what has changed since? Quite a lot. Banks\' capital requirements rose significantly, annual stress tests were introduced, and mechanisms were created for the orderly wind-down of a failing institution. <strong>The banking system today is more resilient than that of 2007</strong>.\nAnd what has not changed? The banks were not made smaller, they grew. Some of the largest have nearly doubled their balance sheets since.\nAnd there is one detail that demonstrates the whole chapter at once. In 2018, after a decade of calm, the threshold requiring banks to take stress tests was raised from 50 billion dollars to 250 billion. In 2023 Silicon Valley Bank collapsed. It held a little over 200 billion, and so it was not required to take the test.\nThat is, <strong>a decade of quiet led to a loosening of the rules, and the loosening led to a collapse</strong>. This is exactly Minsky\'s thesis, demonstrated in real time.\nAnd what remains at the end of the chapter: we understand the mechanism better than ever. And that is still not the same as preventing it.',
            },
            {
              type: 'quiz',
              question: 'על איזו הנחה נשען המבנה הפיננסי שקרס ב-2008?',
              questionEn: 'On what assumption did the financial structure that collapsed in 2008 rest?',
              options: ['שהריבית תישאר נמוכה לנצח', 'שמחירי הדיור ימשיכו לעלות', 'שחברות הדירוג יעניקו ציונים נמוכים לניירות מסוכנים'],
              optionsEn: ['That interest rates would stay low forever.', 'That housing prices would continue to rise.', 'That the rating agencies would give low grades to risky securities.'],
              correctIndex: 1,
              explanation: 'המשכנתאות, ניירות הערך שנבנו מהן והדירוגים שהוצמדו להם, כולם הניחו שהמחירים ימשיכו לעלות. ברגע שהעלייה נעצרה, כל השרשרת נשברה יחד.',
              explanationEn: 'The mortgages, the securities built from them, and the ratings attached to them all assumed that prices would continue to rise. The moment the rise stopped, the whole chain broke together.',
            },
            {
              type: 'quiz',
              question: 'לפי מינסקי, מדוע משכנתה שניתנה ללווה שיכול לעמוד בה רק אם מחיר הדירה יעלה היא מקרה קלאסי?',
              questionEn: 'According to Minsky, why is a mortgage given to a borrower who can sustain it only if the price of the home rises a classic case?',
              options: ['זהו מימון ספקולטיבי, שכן הלווה מגלגל את הקרן', 'זהו מימון פונזי, שכן הלווה תלוי כולו בעליית מחיר הנכס', 'זהו מימון מגודר, שכן יש נכס שמגבה את ההלוואה'],
              optionsEn: ['It is speculative finance, since the borrower rolls the principal forward.', 'It is Ponzi finance, since the borrower depends entirely on the rise in the asset\'s price.', 'It is hedge finance, since there is an asset backing the loan.'],
              correctIndex: 1,
              explanation: 'זה השלב השלישי שמינסקי תיאר. ההכנסה אינה מכסה את התשלומים, והכל תלוי בכך שהמחיר ימשיך לעלות. כשהעלייה נעצרת, השלב הזה קורס ראשון.',
              explanationEn: 'This is the third stage Minsky described. Income does not cover the payments, and everything depends on the price continuing to rise. When the rise stops, this stage collapses first.',
            },
            {
              type: 'quiz',
              question: 'מה מדגים המקרה של הרף שהועלה ב-2018 ושל קריסת הבנק ב-2023?',
              questionEn: 'What does the case of the threshold raised in 2018 and the bank collapse in 2023 demonstrate?',
              options: ['שבנקים קטנים מסוכנים יותר מבנקים גדולים', 'שרגולציה אינה משפיעה כלל על יציבות בנקים', 'שתקופת שקט הובילה להרפיית כללים, שהובילה לקריסה'],
              optionsEn: ['That small banks are riskier than large banks.', 'That regulation has no effect at all on the stability of banks.', 'That a period of quiet led to a loosening of rules, which led to a collapse.'],
              correctIndex: 2,
              explanation: 'זו התזה של מינסקי בזמן אמת. עשור ללא משבר יצר תחושה שהכללים מחמירים מדי, הרף הועלה, ובנק שהיה נבדק תחת הכלל הישן לא נבדק ונפל.',
              explanationEn: 'This is Minsky\'s thesis in real time. A decade without a crisis created a sense that the rules were too strict, the threshold was raised, and a bank that would have been tested under the old rule was not tested and fell.',
            },
            { type: 'quiz_summary' }
          ] },
      ],
    },
  ],
};
