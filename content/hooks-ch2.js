/* Corpus · dialogue hooks v2 (chat) · CHAPTER 2 · philosophy + psychology + economics · HE + EN
   Same format as hooks.js / hooks-psy-eco.js. Load AFTER them: this file merges into
   DIALOGUE_HOOKS, HOOK_OPTIONS and HOOK_SPEAKERS. Answer keys are prefixed (ph2_, psy2_, eco2_)
   so they never collide with chapter 1 keys. No em-dashes. Hebrew addresses the reader in the plural.
   Living people (Harries, Sandel, Deci, Ryan) never speak: the subject guide or a neighbouring
   thinker introduces their ideas instead. */

(function () {
const L = (s, he, en) => ({ s, he, en });
const CH = "./images/chibis/hooks/";
// 9 of 10 ch2 chibis landed; Fromm stays on the round-avatar fallback
// (pointing at the existing thinker portrait at images/fromm.webp) until
// his chibi arrives — the chat engine styles `avatar:true` entries as
// 44×44 circles instead of the floor-standing chibi shape.
const AV = "./images/";
const SP = {
  /* philosophy (socrates is defined in hooks.js) */
  aristotle: { he: "אריסטו",  en: "Aristotle", chibi: CH + "aristotle.png" },
  kant:      { he: "קאנט",    en: "Kant",      chibi: CH + "kant.png" },
  mill:      { he: "מיל",     en: "Mill",      chibi: CH + "mill.png" },
  nietzsche: { he: "ניטשה",   en: "Nietzsche", chibi: CH + "nietzsche.png" },
  /* psychology (freud is defined in hooks-psy-eco.js) */
  adler:     { he: "אדלר",    en: "Adler",     chibi: CH + "adler.png" },
  maslow:    { he: "מאסלו",   en: "Maslow",    chibi: CH + "maslow.png" },
  frankl:    { he: "פרנקל",   en: "Frankl",    chibi: CH + "frankl.png" },
  fromm:     { he: "פרום",    en: "Fromm",     chibi: AV + "fromm.webp", avatar: true },
  /* economics (smith, marx are defined in hooks-psy-eco.js) */
  jevons:    { he: "ג׳בונס",  en: "Jevons",    chibi: CH + "jevons.png" },
  marshall:  { he: "מרשל",    en: "Marshall",  chibi: CH + "marshall.png" },
  /* philosophy · trolley-teaser poster speaker */
  thomson:   { he: "תומסון",  en: "Thomson",   chibi: CH + "thomson.png" }
};
const O = (he, en) => ({ he, en });
const OPT = {
  /* philosophy */
  ph2_friend:  [ O("להגיד את האמת, גם אם זה יכאב", "Tell the truth, even if it hurts"), O("להגיד מה שהוא רוצה לשמוע", "Say what they want to hear"), O("לא להתערב", "Stay out of it") ],
  ph2_good:    [ O("להרגיש מאושרים", "Feeling happy"), O("להיות אנשים טובים", "Being a good person"), O("להגשים דברים", "Achieving things") ],
  ph2_lie:     [ O("כן, ברור", "Yes, obviously"), O("לא, אסור לשקר", "No, never lie"), O("הייתי שותק", "I'd stay silent") ],
  ph2_evening: [ O("כן, ברור", "Yes, of course"), O("תלוי כמה קשה לו", "Depends how bad it is"), O("לא, גם לי מגיע ערב", "No, I need my evening too") ],
  ph2_humble:  [ O("אנשים טובים", "Good people"), O("החלשים", "The weak"), O("אף אחד, זה פשוט נכון", "No one, it's just true") ],
  ph2_lever:   [ O("כן, מסיטים", "Yes, pull it"), O("לא, לא נוגעים", "No, don't touch it"), O("לא יכול להחליט", "I can't decide") ],
  ph2_who:     [ O("מי אני צריך להיות", "Who I should be"), O("מה אני חייב לעשות", "What I must do"), O("מה תהיה התוצאה", "What the result will be") ],
  ph2_cb1: [ O("כן, יש תשובה נכונה", "Yes, there's a right answer"), O("לא, זה תלוי", "No, it depends") ],
  ph2_cb2: [ O("תחושה", "A feeling"), O("דרך חיים", "A way of living") ],
  ph2_cb3: [ O("כן", "Yes"), O("לא", "No") ],
  ph2_cb4: [ O("רק התוצאות", "Only results"), O("גם המניע חשוב", "Motives matter too") ],
  ph2_cb5: [ O("כן, הוא עדיין יכול להיות נכון", "Yes, it can still be true"), O("כבר לא", "Not anymore") ],
  ph2_cb6: [ O("כן, אותו חשבון", "Yes, same math"), O("לא, זה שונה", "No, that's different") ],
  ph2_cb7: [ O("אותה תשובה", "Same answer"), O("הייתי חושב על זה אחרת", "I'd think it through differently") ],
  /* psychology */
  psy2_party:   [ O("באמת סתם עייפות", "Really just tired"), O("אולי קצת קנאה", "Maybe a little jealousy"), O("אין לי מושג", "No idea") ],
  psy2_small:   [ O("עבדתי קשה כדי לנצח את זה", "Worked hard to beat it"), O("התרחקתי מזה", "Stayed away from it"), O("זה עדיין מציק לי", "It still bothers me") ],
  psy2_need:    [ O("יציבות וביטחון", "Stability"), O("שייכות, אנשים", "Belonging"), O("צמיחה", "Growth") ],
  psy2_meaning: [ O("מישהו שצריך אותי", "Someone who needs me"), O("מטרה שחשובה לי", "A goal I care about"), O("עוד לא מצאתי", "Nothing yet") ],
  psy2_free:    [ O("מרגש", "Exciting"), O("מציף", "Overwhelming"), O("שניהם", "Both") ],
  psy2_paid:    [ O("כן, עוד יותר", "Yes, even more"), O("אותו דבר", "The same"), O("אולי פחות", "Maybe less") ],
  psy2_engine:  [ O("מה שחסר לי", "What's missing"), O("משמעות", "Meaning"), O("החופש לבחור", "Being free to choose") ],
  psy2_cb1: [ O("אני", "Me"), O("כנראה מה שמתחת", "Probably what's beneath") ],
  psy2_cb2: [ O("ממה שהיה", "From what happened"), O("ממה שאני רוצה להיות", "From who I want to be") ],
  psy2_cb3: [ O("הוא מפסיק להניע אותי", "It stops driving me"), O("ארצה עוד ממנו", "I'll want more of it") ],
  psy2_cb4: [ O("מה אני רוצה מהחיים", "What I want from life"), O("מה החיים דורשים ממני", "What life asks of me") ],
  psy2_cb5: [ O("כן, הם שלי", "Yes, they're mine"), O("חלק הגיעו מבחוץ", "Some came from outside") ],
  psy2_cb6: [ O("כן, ואמשיך לאהוב", "Yes, and keep loving it"), O("הייתי שומר על מה שאני אוהב", "I'd protect what I love") ],
  psy2_cb7: [ O("אותה תשובה", "Same answer"), O("אני רואה את זה אחרת עכשיו", "I see it differently now") ],
  /* economics */
  eco2_water:  [ O("המים", "Water"), O("היהלום", "Diamonds"), O("תלוי את מי שואלים", "Depends who's asking") ],
  eco2_profit: [ O("מהמכונות", "The machines"), O("מהסיכון של הבעלים", "The owner's risk"), O("מהעבודה שלי", "My work") ],
  eco2_burger: [ O("עדיין מעולה", "Still great"), O("הרבה פחות טוב", "Much less good"), O("לא הייתי מצליח לאכול", "I couldn't eat it") ],
  eco2_coffee: [ O("בית הקפה", "The café"), O("אני, הלקוח", "Me, the customer"), O("שניהם", "Both") ],
  eco2_blood:  [ O("כן, יותר", "Yes, more"), O("אותו דבר", "The same"), O("אולי פחות", "Maybe less") ],
  eco2_coin:   [ O("כן, זה הוגן", "Yes, it's fair"), O("לא", "No"), O("רק בשביל הכיף", "Only for fun") ],
  eco2_value:  [ O("העבודה שמושקעת בו", "The work in it"), O("כמה אנשים רוצים אותו", "How much people want it"), O("יש דברים שאסור לתמחר", "Some things shouldn't have a price") ],
  eco2_cb1: [ O("העבודה שמושקעת בו", "The work in it"), O("מי שרוצה אותו", "The person who wants it") ],
  eco2_cb2: [ O("כן, ברובו", "Yes, mostly"), O("לא, זה מורכב יותר", "No, it's more complicated") ],
  eco2_cb3: [ O("בדבר עצמו", "In the thing"), O("בי", "In me") ],
  eco2_cb4: [ O("שני הלהבים", "Both blades"), O("עדיין אחד יותר מהשני", "Still one more than the other") ],
  eco2_cb5: [ O("כמעט הכל", "Almost everything"), O("לא, יש דברים שלא", "No, some things shouldn't be") ],
  eco2_cb6: [ O("כן, הרבה יותר", "Yes, much more"), O("לא אצלי", "Not for me") ],
  eco2_cb7: [ O("אותה תשובה", "Same answer"), O("אני רואה את זה אחרת עכשיו", "I see it differently now") ]
};
const ASK = (key, then, write = true) => ({ ask: key, options: key, write, then });
const BR = (key, cases) => ({ branch: true, when: key, cases });

const H = {
/* ════════════════ PHILOSOPHY · CHAPTER 2 · מה צריך לעשות? ════════════════ */
"philosophy-2-1": {
  open: [
    L("socrates", "בפרק הקודם שאלנו מה אנחנו יודעים. עכשיו שאלה קשה יותר: <b>מה צריך לעשות?</b>", "Last chapter we asked what we know. Now a harder question: <b>what should we do?</b>"),
    L("socrates", "חבר קרוב מבקש עצה על קשר שלדעתכם הוא טעות גדולה.", "A close friend asks your advice about a relationship you think is a big mistake."),
    L("socrates", "<b>מה אתם עושים?</b>", "<b>What do you do?</b>"),
    ASK("ph2_friend", {
      "0": [ L("socrates", "אמיץ. <b>ואם הוא ייפגע ולא ידבר איתכם?</b>", "Brave. <b>And if he's hurt and stops talking to you?</b>") ],
      "1": [ L("socrates", "נעים לשניכם. <b>אבל האם עזרתם לו?</b>", "Pleasant for both of you. <b>But did you help him?</b>") ],
      "2": [ L("socrates", "גם שתיקה היא בחירה. <b>ואולי בגידה קטנה.</b>", "Silence is a choice too. <b>Maybe a small betrayal.</b>") ],
      own: [ L("socrates", "תשובה משלכם. <b>בואו נראה אם היא מחזיקה.</b>", "Your own answer. <b>Let's see if it holds.</b>") ] }),
    L("socrates", "אין כאן תשובה נכונה ברורה. <b>וזו בדיוק בעיה מוסרית.</b>", "There's no clear right answer here. <b>That's exactly what a moral problem is.</b>")
  ],
  callback: [
    L("socrates", "בהתחלה בחרתם: <b>״{ph2_friend}״</b>.", "At the start you chose: <b>“{ph2_friend}”</b>."),
    L("socrates", "ועכשיו, יש לבעיה כזו תשובה נכונה אחת?", "And now, does a problem like this have one right answer?"),
    ASK("ph2_cb1", {
      "0": [ L("socrates", "קאנט יסכים איתכם. <b>תכף תפגשו אותו.</b>", "Kant would agree with you. <b>You'll meet him soon.</b>") ],
      "1": [ L("socrates", "אז אתם כבר בוויכוח של השבוע. <b>שלושה פילוסופים, שלוש תשובות.</b>", "Then you're already in this week's argument. <b>Three philosophers, three answers.</b>") ] }, false)
  ],
  tease: {
    next: "philosophy-2-2", title: O("אריסטו: מה הם חיים טובים?", "Aristotle: What Is a Good Life?"), images: [ CH + "aristotle.png" ], key: "ph2_good",
    chat: [
      L("socrates", "בדיאלוג הבא, התלמיד של התלמיד שלי ישאל שאלה אחרת לגמרי.", "In the next dialogue, my student's student will ask a completely different question."),
      L("aristotle", "לא ״מה לעשות?״, אלא ״איך לחיות?״.", "Not “what should I do?”, but “how should I live?”."),
      L("aristotle", "<b>מה הופך חיים לחיים טובים?</b>", "<b>What makes a life a good life?</b>"),
      ASK("ph2_good", {
        "0": [ L("aristotle", "תחושה טובה. <b>אבל האם היא מספיקה לחיים שלמים?</b>", "A good feeling. <b>But is it enough for a whole life?</b>") ],
        "1": [ L("aristotle", "אז אתם כבר בחצי הדרך אליי.", "Then you're already halfway to me.") ],
        "2": [ L("aristotle", "להגשים מה? <b>זו השאלה שחשובה.</b>", "Achieve what? <b>That's the question that matters.</b>") ],
        own: [ L("aristotle", "תשובה משלכם. <b>נשים אותה ליד שלי.</b>", "Your own answer. <b>We'll set it next to mine.</b>") ] }),
      L("aristotle", "שמרתי. <b>בדיאלוג הבא אגיד לכם מה לדעתי חסר בה.</b>", "Saved. <b>In the next dialogue I'll tell you what I think it's missing.</b>")
    ],
    lock: O("{ph2_good}", "{ph2_good}"),
    push: O("אריסטו קרא מה לדעתכם הופך חיים לטובים: ״{ph2_good}״. יש לו מילה בשביל זה.", "Aristotle read what you think makes a life good: “{ph2_good}”. He has a word for it.")
  }
},
"philosophy-2-2": {
  open: [
    L("aristotle", "שאלתי מה הופך חיים לטובים. עניתם: <b>״{ph2_good}״</b>.", "I asked what makes a life good. You answered: <b>“{ph2_good}”</b>."),
    BR("ph2_good", {
      "0": [ L("aristotle", "אושר הוא רגע. <b>אני שואל על חיים שלמים.</b>", "Happiness is a moment. <b>I'm asking about a whole life.</b>") ],
      "1": [ L("aristotle", "זה כמעט מה שאני קורא לו <b>אאודיימוניה.</b>", "That's close to what I call <b>eudaimonia.</b>") ],
      "2": [ L("aristotle", "הגשמה, כן. <b>אבל של מה בדיוק?</b>", "Achievement, yes. <b>But of what, exactly?</b>") ],
      own: [ L("aristotle", "תשובה משלכם. <b>בואו נבחן אותה מול שלי.</b>", "Your own answer. <b>Let's test it against mine.</b>") ] }),
    L("aristotle", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("aristotle", "בהתחלה אמרתם: <b>״{ph2_good}״</b>.", "At the start you said: <b>“{ph2_good}”</b>."),
    L("aristotle", "ועכשיו, חיים טובים הם תחושה, או דרך חיים?", "And now, is a good life a feeling, or a way of living?"),
    ASK("ph2_cb2", {
      "0": [ L("aristotle", "תחושה חולפת. <b>מה שנבנה בהרגל נשאר.</b>", "A feeling passes. <b>What you build by habit stays.</b>") ],
      "1": [ L("aristotle", "זו בדיוק אאודיימוניה. <b>שגשוג, לא רק הנאה.</b>", "That's exactly eudaimonia. <b>Flourishing, not just pleasure.</b>") ] }, false)
  ],
  tease: {
    next: "philosophy-2-3", title: O("קאנט: מה שצריך לעשות", "Kant: What You Must Do"), images: [ CH + "kant.png" ], key: "ph2_lie",
    chat: [
      L("aristotle", "בדיאלוג הבא, פרופסור מגרמניה יגיד שלא משנה מי אתם. <b>משנה רק מה החובה.</b>", "In the next dialogue, a German professor will say it doesn't matter who you are. <b>Only what duty demands.</b>"),
      L("kant", "רוצח דופק בדלת ושואל איפה מסתתר החבר שלכם.", "A murderer knocks on your door and asks where your friend is hiding."),
      L("kant", "<b>אתם משקרים לו?</b>", "<b>Do you lie to him?</b>"),
      ASK("ph2_lie", {
        "0": [ L("kant", "כמעט כולם עונים ככה. <b>אני לא.</b>", "Almost everyone says that. <b>I don't.</b>") ],
        "1": [ L("kant", "אתם מעטים מאוד. <b>ואני ביניהם.</b>", "You're one of very few. <b>And I'm one of them.</b>") ],
        "2": [ L("kant", "שתיקה חכמה. <b>אבל האם היא כנה?</b>", "Clever silence. <b>But is it honest?</b>") ],
        own: [ L("kant", "נבדוק אותה מול כלל אחד.", "We'll test it against one rule.") ] }),
      L("kant", "שמרתי. <b>בדיאלוג הבא תשמעו למה התשובה שלי כל כך קשוחה.</b>", "Saved. <b>In the next dialogue you'll hear why my answer is so strict.</b>")
    ],
    lock: O("{ph2_lie}", "{ph2_lie}"),
    push: O("קאנט קרא מה תעשו מול הרוצח בדלת: ״{ph2_lie}״. יש לו תשובה קשוחה משלו.", "Kant read what you'd do with the murderer at the door: “{ph2_lie}”. He has a strict answer of his own.")
  }
},
"philosophy-2-3": {
  open: [
    L("kant", "שאלתי אם תשקרו לרוצח בדלת. עניתם: <b>״{ph2_lie}״</b>.", "I asked if you'd lie to the murderer at the door. You answered: <b>“{ph2_lie}”</b>."),
    BR("ph2_lie", {
      "0": [ L("kant", "רוב האנשים יסכימו איתכם. <b>תכף תשמעו למה אני לא.</b>", "Most people would agree with you. <b>You're about to hear why I don't.</b>") ],
      "1": [ L("kant", "אז אתם חושבים כמוני. <b>תכף תראו כמה רחוק זה הולך.</b>", "Then you think like me. <b>You're about to see how far it goes.</b>") ],
      "2": [ L("kant", "שתיקה נשמעת כמו פתרון. <b>נראה אם היא עומדת במבחן.</b>", "Silence sounds like a way out. <b>Let's see if it passes the test.</b>") ],
      own: [ L("kant", "בואו נבדוק אותה מול חוק אחד, אוניברסלי.", "Let's test it against one universal law.") ] }),
    L("kant", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("kant", "בהתחלה עניתם: <b>״{ph2_lie}״</b>.", "At the start you answered: <b>“{ph2_lie}”</b>."),
    L("kant", "ועכשיו, הייתם רוצים שהתשובה שלכם תהפוך לחוק לכולם?", "And now, would you want your answer to become a law for everyone?"),
    ASK("ph2_cb3", {
      "0": [ L("kant", "אז הרגע השתמשתם בציווי הקטגורי.", "Then you've just used the categorical imperative.") ],
      "1": [ L("kant", "אז מצאתם את החלק הכי קשה במוסר שלי.", "Then you've found the hardest part of my ethics.") ] }, false)
  ],
  tease: {
    next: "philosophy-2-4", title: O("מיל: מה שמביא הכי הרבה אושר", "Mill: The Greatest Happiness"), images: [ CH + "mill.png" ], key: "ph2_evening",
    chat: [
      L("kant", "בדיאלוג הבא, אנגלי אחד יגיד שהמניע לא משנה בכלל. <b>רק התוצאות.</b>", "In the next dialogue, an Englishman will say motives don't matter at all. <b>Only results.</b>"),
      L("mill", "יש לכם ערב פנוי. חבר עובר משבר ומבקש שתבואו.", "You have a free evening. A friend in crisis asks you to come over."),
      L("mill", "<b>אתם הולכים?</b>", "<b>Do you go?</b>"),
      ASK("ph2_evening", {
        "0": [ L("mill", "יפה. <b>ואתם יודעים למה זו הבחירה הנכונה?</b>", "Good. <b>And do you know why it's the right choice?</b>") ],
        "1": [ L("mill", "אתם כבר מחשבים. <b>זו בדיוק השיטה שלי.</b>", "You're already calculating. <b>That's exactly my method.</b>") ],
        "2": [ L("mill", "גם האושר שלכם נספר. <b>בדיוק כמו של כל אחד אחר.</b>", "Your happiness counts too. <b>Exactly as much as anyone's.</b>") ],
        own: [ L("mill", "נספור את זה יחד.", "We'll count it together.") ] }),
      L("mill", "שמרתי. <b>בדיאלוג הבא נעשה את החשבון.</b>", "Saved. <b>In the next dialogue we'll do the math.</b>")
    ],
    lock: O("{ph2_evening}", "{ph2_evening}"),
    push: O("מיל קרא מה תעשו עם הערב הפנוי: ״{ph2_evening}״. הוא עשה את החשבון.", "Mill read what you'd do with your free evening: “{ph2_evening}”. He did the math.")
  }
},
"philosophy-2-4": {
  open: [
    L("mill", "שאלתי על הערב הפנוי והחבר במשבר. עניתם: <b>״{ph2_evening}״</b>.", "I asked about the free evening and the friend in crisis. You answered: <b>“{ph2_evening}”</b>."),
    BR("ph2_evening", {
      "0": [ L("mill", "קאנט היה אומר שזו חובה. <b>אני אומר שזה פשוט מפחית סבל.</b>", "Kant would call it duty. <b>I'd say it simply reduces suffering.</b>") ],
      "1": [ L("mill", "״תלוי כמה קשה לו״ <b>זה כבר חישוב של אושר.</b>", "“Depends how bad it is” <b>is already a calculation of happiness.</b>") ],
      "2": [ L("mill", "גם זה חישוב. <b>השאלה רק מי מפסיד יותר.</b>", "That's a calculation too. <b>The question is who loses more.</b>") ],
      own: [ L("mill", "בואו נשקלל את זה.", "Let's weigh it up.") ] }),
    L("mill", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("mill", "בהתחלה עניתם: <b>״{ph2_evening}״</b>.", "At the start you answered: <b>“{ph2_evening}”</b>."),
    L("mill", "ועכשיו, מה קובע אם פעולה נכונה?", "And now, what decides whether an action is right?"),
    ASK("ph2_cb4", {
      "0": [ L("mill", "אז אנחנו מסכימים.", "Then we agree.") ],
      "1": [ L("kant", "סוף סוף מישהו מקשיב לי.", "Finally, someone listens to me.") ] }, false)
  ],
  tease: {
    next: "philosophy-2-5", title: O("ניטשה: מאיפה בא המוסר שלנו?", "Nietzsche: Where Does Our Morality Come From?"), images: [ CH + "nietzsche.png" ], key: "ph2_humble",
    chat: [
      L("mill", "בדיאלוג הבא, גרמני אחד יגיד שכל מה שדיברנו עליו השבוע הומצא.", "In the next dialogue, a German will say everything we discussed this week was invented."),
      L("nietzsche", "״ענווה היא מעלה.״", "“Humility is a virtue.”"),
      L("nietzsche", "<b>מי לדעתכם המציא את זה?</b>", "<b>Who do you think invented that?</b>"),
      ASK("ph2_humble", {
        "0": [ L("nietzsche", "אנשים טובים? <b>ומי החליט מה זה טוב?</b>", "Good people? <b>And who decided what good means?</b>") ],
        "1": [ L("nietzsche", "אתם כבר קוראים אותי.", "You're already reading me.") ],
        "2": [ L("nietzsche", "שום דבר לא ״פשוט נכון״. <b>לכל דבר יש היסטוריה.</b>", "Nothing is “just true”. <b>Everything has a history.</b>") ],
        own: [ L("nietzsche", "חשוד משלכם. <b>מעניין.</b>", "Your own suspect. <b>Interesting.</b>") ] }),
      L("nietzsche", "שמרתי. <b>בדיאלוג הבא אציג לכם חשוד אחר.</b>", "Saved. <b>In the next dialogue I'll show you another suspect.</b>")
    ],
    lock: O("{ph2_humble}", "{ph2_humble}"),
    push: O("ניטשה קרא מי לדעתכם המציא את הענווה: ״{ph2_humble}״. יש לו חשוד אחר.", "Nietzsche read who you think invented humility: “{ph2_humble}”. He has another suspect.")
  }
},
"philosophy-2-5": {
  open: [
    L("nietzsche", "שאלתי מי המציא את הענווה. עניתם: <b>״{ph2_humble}״</b>.", "I asked who invented humility. You answered: <b>“{ph2_humble}”</b>."),
    BR("ph2_humble", {
      "0": [ L("nietzsche", "בואו נראה מי החליט מה נחשב ״טוב״.", "Let's see who decided what counts as “good”.") ],
      "1": [ L("nietzsche", "אז אתם מוכנים לשמוע את ההמשך.", "Then you're ready for the rest.") ],
      "2": [ L("nietzsche", "אז בואו נחפור מאיפה זה הגיע.", "Then let's dig into where it came from.") ],
      own: [ L("nietzsche", "בואו נבדוק את החשוד שלכם.", "Let's check your suspect.") ] }),
    L("nietzsche", "בואו נחפור.", "Let's dig.")
  ],
  callback: [
    L("nietzsche", "בהתחלה אמרתם: <b>״{ph2_humble}״</b>.", "At the start you said: <b>“{ph2_humble}”</b>."),
    L("nietzsche", "ועכשיו, אם למוסר יש היסטוריה, הוא עדיין יכול להיות נכון?", "And now, if morality has a history, can it still be true?"),
    ASK("ph2_cb5", {
      "0": [ L("socrates", "מחשבה זהירה. <b>מאיפה רעיון הגיע לא קובע אם הוא נכון.</b>", "A careful thought. <b>Where an idea came from doesn't decide if it's true.</b>") ],
      "1": [ L("nietzsche", "אז אתם חופשיים. <b>וזה כבד יותר ממה שזה נשמע.</b>", "Then you're free. <b>And that's heavier than it sounds.</b>") ] }, false)
  ],
  tease: {
    next: "philosophy-2-6", title: O("דילמת הקרונית", "The Trolley Problem"), images: [ CH + "thomson.png" ], key: "ph2_lever",
    chat: [
      L("nietzsche", "מספיק תיאוריה. <b>בדיאלוג הבא, מבחן.</b>", "Enough theory. <b>In the next dialogue, a test.</b>"),
      L("thomson", "קרונית דוהרת לעבר חמישה אנשים. אתם עומדים ליד ידית.", "A trolley is racing toward five people. You're standing next to a lever."),
      L("thomson", "אם תמשכו אותה, הקרונית תסטה למסילה שבה עומד אדם אחד. <b>אתם מושכים?</b>", "If you pull it, the trolley turns onto a track with one person. <b>Do you pull it?</b>"),
      ASK("ph2_lever", {
        "0": [ L("thomson", "כמו רוב האנשים. <b>חכו לגרסה השנייה.</b>", "Like most people. <b>Wait for the second version.</b>") ],
        "1": [ L("thomson", "תשובה נדירה. <b>נראה אם תישארו עקביים.</b>", "A rare answer. <b>Let's see if you stay consistent.</b>") ],
        "2": [ L("thomson", "כנות. <b>רוב האנשים מחליטים מהר מדי.</b>", "Honest. <b>Most people decide too fast.</b>") ],
        own: [ L("thomson", "נבדוק אותה מחר.", "We'll test it tomorrow.") ] }),
      L("thomson", "שמרתי. <b>בדיאלוג הבא יש גרסה שנייה.</b>", "Saved. <b>In the next dialogue there's a second version.</b>")
    ],
    lock: O("{ph2_lever}", "{ph2_lever}"),
    push: O("על הידית אמרתם: ״{ph2_lever}״. מחכה לכם גרסה שנייה של הדילמה.", "About the lever you said: “{ph2_lever}”. A second version of the dilemma is waiting.")
  }
},
"philosophy-2-6": {
  open: [
    L("thomson", "על הידית אמרתם: <b>״{ph2_lever}״</b>.", "About the lever you said: <b>“{ph2_lever}”</b>."),
    BR("ph2_lever", {
      "0": [ L("thomson", "עכשיו הגרסה השנייה. <b>בלי ידית.</b>", "Now the second version. <b>No lever.</b>") ],
      "1": [ L("thomson", "עקביים. <b>בואו נראה אם זה מחזיק גם על הגשר.</b>", "Consistent. <b>Let's see if it holds on the bridge too.</b>") ],
      "2": [ L("thomson", "אולי הגרסה השנייה תעזור להחליט.", "Maybe the second version will help you decide.") ],
      own: [ L("thomson", "בואו נראה אם זה מחזיק גם על הגשר.", "Let's see if it holds on the bridge too.") ] }),
    L("thomson", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("thomson", "על הידית אמרתם: <b>״{ph2_lever}״</b>.", "About the lever you said: <b>“{ph2_lever}”</b>."),
    L("thomson", "ועל הגשר? <b>הייתם דוחפים?</b>", "And on the bridge? <b>Would you push?</b>"),
    ASK("ph2_cb6", {
      "0": [ L("mill", "עקבי. <b>חמישה זה יותר מאחד.</b>", "Consistent. <b>Five is more than one.</b>") ],
      "1": [ L("kant", "כי אדם הוא אף פעם לא רק אמצעי.", "Because a person is never just a means.") ] }, false)
  ],
  tease: {
    next: "philosophy-2-7", finale: true, title: O("סיום הפרק", "Chapter finale"),
    images: [ CH + "aristotle.png", CH + "kant.png", CH + "mill.png", CH + "nietzsche.png" ], key: "ph2_who",
    chat: [
      L("socrates", "פגשתם ארבעה פילוסופים, וכל אחד שאל שאלה אחרת.", "You've met four philosophers, and each asked a different question."),
      L("socrates", "<b>איזו שאלה הכי חשובה לכם?</b>", "<b>Which question matters most to you?</b>"),
      ASK("ph2_who", {
        "0": [ L("aristotle", "אופי. <b>ממנו הכל מתחיל.</b>", "Character. <b>Everything starts there.</b>") ],
        "1": [ L("kant", "חובה. <b>בלי תירוצים.</b>", "Duty. <b>No excuses.</b>") ],
        "2": [ L("mill", "תוצאות. <b>כי אנשים אמיתיים חיים אותן.</b>", "Results. <b>Because real people live them.</b>") ],
        own: [ L("nietzsche", "שאלה משלכם. <b>בדיוק מה שרציתי.</b>", "Your own question. <b>Exactly what I wanted.</b>") ] }),
      L("socrates", "שמרנו. <b>בסיום הפרק נחזור לזה.</b>", "Saved. <b>We'll come back to it at the end of the chapter.</b>")
    ],
    lock: O("{ph2_who}", "{ph2_who}"),
    push: O("אופי, חובה או תוצאות? בחרתם ״{ph2_who}״. סיום הפרק מחכה לכם.", "Character, duty or results? You chose “{ph2_who}”. The chapter finale is waiting.")
  }
},
"philosophy-2-7": {
  open: [
    L("socrates", "בחרתם: <b>״{ph2_who}״</b>.", "You chose: <b>“{ph2_who}”</b>."),
    BR("ph2_who", {
      "0": [ L("aristotle", "אז אתם איתי.", "Then you're with me.") ],
      "1": [ L("kant", "אז אתם איתי.", "Then you're with me.") ],
      "2": [ L("mill", "אז אתם איתי.", "Then you're with me.") ],
      own: [ L("nietzsche", "אף אחד מהם לא צדק לגמרי. <b>יפה.</b>", "None of them was entirely right. <b>Good.</b>") ] }),
    L("socrates", "בואו נסכם את מה שגיליתם.", "Let's sum up what you've discovered.")
  ],
  callback: [
    L("socrates", "בתחילת הפרק, החבר שלכם ביקש עצה. בחרתם: <b>״{ph2_friend}״</b>.", "At the start of the chapter, your friend asked for advice. You chose: <b>“{ph2_friend}”</b>."),
    L("socrates", "ועכשיו, אחרי ארבעה פילוסופים?", "And now, after four philosophers?"),
    ASK("ph2_cb7", {
      "0": [ L("socrates", "אז עכשיו אתם יודעים גם למה.", "Then now you also know why.") ],
      "1": [ L("socrates", "זה כל הפרק. <b>לבחון, לא רק לבחור.</b>", "That's the whole chapter. <b>To examine, not just to choose.</b>") ] }, false)
  ]
},

/* ════════════════ PSYCHOLOGY · CHAPTER 2 · מה מניע אותנו? ════════════════ */
"psychology-2-1": {
  open: [
    L("freud", "חבר קרוב מקבל קידום. אתם שמחים בשבילו, כותבים מזל טוב.", "A close friend gets promoted. You're happy for him and send congratulations."),
    L("freud", "ואז מחליטים לא להגיע למסיבה. אתם אומרים לעצמכם שאתם עייפים.", "Then you decide to skip the party. You tell yourself you're tired."),
    L("freud", "<b>מה הסיבה האמיתית?</b>", "<b>What's the real reason?</b>"),
    ASK("psy2_party", {
      "0": [ L("freud", "זה מה שכולם אומרים לעצמם. <b>בואו נסתכל קצת יותר עמוק.</b>", "That's what everyone tells themselves. <b>Let's look a little deeper.</b>") ],
      "1": [ L("freud", "כנות נדירה. <b>רוב האנשים קוברים את זה.</b>", "Rare honesty. <b>Most people bury that.</b>") ],
      "2": [ L("freud", "יפה. <b>זו בדיוק הנקודה שלי.</b>", "Good. <b>That's exactly my point.</b>") ],
      own: [ L("freud", "תשובה משלכם. <b>בואו נראה מה מתחתיה.</b>", "Your own answer. <b>Let's see what's beneath it.</b>") ] })
  ],
  callback: [
    L("freud", "בהתחלה אמרתם: <b>״{psy2_party}״</b>.", "At the start you said: <b>“{psy2_party}”</b>."),
    L("freud", "ועכשיו, מי מחליט: אתם, או מה שמתחת?", "And now, who decides: you, or what's beneath?"),
    ASK("psy2_cb1", {
      "0": [ L("freud", "אולי. <b>או שהדובר פשוט משכנע מאוד.</b>", "Maybe. <b>Or the spokesperson is just very convincing.</b>") ],
      "1": [ L("freud", "״האני אינו אדון בביתו שלו.״ <b>ברוכים הבאים.</b>", "“The ego is not master in its own house.” <b>Welcome.</b>") ] }, false)
  ],
  tease: {
    next: "psychology-2-2", title: O("אדלר: הרצון לא להרגיש קטנים", "Adler: The Wish Not to Feel Small"), images: [ CH + "adler.png" ], key: "psy2_small",
    chat: [
      L("freud", "בדיאלוג הבא, אדלר יגיד שזיהיתי את המנוע הלא נכון.", "In the next dialogue, Adler will say I identified the wrong engine."),
      L("adler", "חשבו על התחום שבו הרגשתם הכי קטנים כשהייתם ילדים.", "Think of the area where you felt smallest as a kid."),
      L("adler", "<b>מה עשיתם עם זה?</b>", "<b>What did you do with it?</b>"),
      ASK("psy2_small", {
        "0": [ L("adler", "בדיוק. <b>לזה אני קורא פיצוי.</b>", "Exactly. <b>That's what I call compensation.</b>") ],
        "1": [ L("adler", "גם התרחקות היא כיוון. <b>נראה לאן.</b>", "Staying away is a direction too. <b>Let's see where to.</b>") ],
        "2": [ L("adler", "אז זה עדיין מניע אתכם. <b>נראה לאן.</b>", "Then it's still driving you. <b>Let's see where to.</b>") ],
        own: [ L("adler", "שמרתי את זה בזהירות.", "I've kept it carefully.") ] }),
      L("adler", "בדיאלוג הבא אראה לכם <b>למה דווקא שם נמצא הכוח שלכם.</b>", "In the next dialogue I'll show you <b>why that's exactly where your strength is.</b>")
    ],
    lock: O("{psy2_small}", "{psy2_small}"),
    push: O("אדלר קרא מה עשיתם עם המקום שבו הרגשתם קטנים: ״{psy2_small}״. הוא חושב שמשם בא הכוח שלכם.", "Adler read what you did with the place you felt small: “{psy2_small}”. He thinks that's where your strength comes from.")
  }
},
"psychology-2-2": {
  open: [
    L("adler", "שאלתי מה עשיתם עם המקום שבו הרגשתם הכי קטנים. עניתם: <b>״{psy2_small}״</b>.", "I asked what you did with the place you felt smallest. You answered: <b>“{psy2_small}”</b>."),
    BR("psy2_small", {
      "0": [ L("adler", "פרויד היה מחפש מה דחף אתכם. <b>אני שואל לאן רציתם להגיע.</b>", "Freud would look for what pushed you. <b>I ask where you wanted to get to.</b>") ],
      "1": [ L("adler", "גם מי שמתרחק בוחר מטרה. <b>בואו נגלה איזו.</b>", "Even someone who stays away chooses a goal. <b>Let's find out which.</b>") ],
      "2": [ L("adler", "זה לא סימן לחולשה. <b>זה המנוע.</b>", "That's not a sign of weakness. <b>It's the engine.</b>") ],
      own: [ L("adler", "בואו נראה לאן זה מוביל.", "Let's see where it leads.") ] }),
    L("adler", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("adler", "בהתחלה אמרתם: <b>״{psy2_small}״</b>.", "At the start you said: <b>“{psy2_small}”</b>."),
    L("adler", "ועכשיו, מה מניע אתכם יותר: מה שקרה לכם, או מי שאתם רוצים להיות?", "And now, what drives you more: what happened to you, or who you want to become?"),
    ASK("psy2_cb2", {
      "0": [ L("freud", "אני מסכים.", "I agree.") ],
      "1": [ L("adler", "אז אתם חושבים כמוני. <b>לא ״מה קרה לך״, אלא ״לאן אתה חותר״.</b>", "Then you think like me. <b>Not “what happened to you”, but “where are you heading”.</b>") ] }, false)
  ],
  tease: {
    next: "psychology-2-3", title: O("מאסלו: מה שמניע אתכם משתנה", "Maslow: What Drives You Changes"), images: [ CH + "maslow.png" ], key: "psy2_need",
    chat: [
      L("adler", "בדיאלוג הבא, אמריקאי אחד יסדר את התנועה כלפי מעלה בשכבות.", "In the next dialogue, an American will arrange the upward movement into layers."),
      L("maslow", "<b>מה הכי חסר לכם עכשיו, בתקופה הזו?</b>", "<b>What's missing for you most right now, in this period of your life?</b>"),
      ASK("psy2_need", {
        "0": [ L("maslow", "אז זו השכבה שבה אתם נמצאים.", "Then that's the layer you're on.") ],
        "1": [ L("maslow", "אנשים. <b>אחד הצרכים העמוקים ביותר.</b>", "People. <b>One of the deepest needs.</b>") ],
        "2": [ L("maslow", "צמיחה. <b>זה הראש של הסולם שלי.</b>", "Growth. <b>That's the top of my ladder.</b>") ],
        own: [ L("maslow", "תשובה משלכם. <b>נמצא לה מקום.</b>", "Your own answer. <b>We'll find its place.</b>") ] }),
      L("maslow", "שמרתי. <b>בדיאלוג הבא תגלו למה זה, ולא מה שיש לכם, מה שמניע אתכם.</b>", "Saved. <b>In the next dialogue you'll see why this, not what you have, is what drives you.</b>")
    ],
    lock: O("{psy2_need}", "{psy2_need}"),
    push: O("מאסלו קרא מה הכי חסר לכם עכשיו: ״{psy2_need}״. לדעתו זה בדיוק מה שמניע אתכם.", "Maslow read what's missing for you most right now: “{psy2_need}”. He says that's exactly what drives you.")
  }
},
"psychology-2-3": {
  open: [
    L("maslow", "שאלתי מה הכי חסר לכם עכשיו. עניתם: <b>״{psy2_need}״</b>.", "I asked what's missing for you most right now. You answered: <b>“{psy2_need}”</b>."),
    BR("psy2_need", {
      "0": [ L("maslow", "כשזה חסר, קשה לחשוב על כל דבר אחר. <b>וזה טבעי לגמרי.</b>", "When that's missing, it's hard to think about anything else. <b>That's completely natural.</b>") ],
      "1": [ L("maslow", "אז שבחים בעבודה לא יזיזו אתכם הרבה עכשיו. <b>אנשים כן.</b>", "Then praise at work won't move you much right now. <b>People will.</b>") ],
      "2": [ L("maslow", "אז השכבות שמתחת כנראה מסופקות. <b>וזה מה שמשחרר אתכם לגדול.</b>", "Then the layers below are probably met. <b>That's what frees you to grow.</b>") ],
      own: [ L("maslow", "בואו נמצא לזה מקום בסולם.", "Let's find its place on the ladder.") ] }),
    L("maslow", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("maslow", "בהתחלה אמרתם: <b>״{psy2_need}״</b>.", "At the start you said: <b>“{psy2_need}”</b>."),
    L("maslow", "ועכשיו, מה יקרה כשתקבלו את זה?", "And now, what happens once you get it?"),
    ASK("psy2_cb3", {
      "0": [ L("maslow", "בדיוק. <b>צורך שמסופק מפסיק להניע.</b>", "Exactly. <b>A satisfied need stops driving you.</b>") ],
      "1": [ L("maslow", "אולי. <b>המחקר אומר שהסולם שלי פחות נוקשה ממה שחשבתי.</b>", "Maybe. <b>Research says my ladder is less rigid than I thought.</b>") ] }, false)
  ],
  tease: {
    next: "psychology-2-4", title: O("פרנקל: האדם מחפש משמעות", "Frankl: Man's Search for Meaning"), images: [ CH + "frankl.png" ], key: "psy2_meaning",
    chat: [
      L("maslow", "בדיאלוג הבא, אדם שאיבד הכל יראה שהסולם הוא לא כל הסיפור.", "In the next dialogue, a man who lost everything will show that the ladder isn't the whole story."),
      L("frankl", "חשבו על משהו קשה שאתם נושאים עכשיו.", "Think of something hard you're carrying right now."),
      L("frankl", "<b>מה הופך אותו לנסבל?</b>", "<b>What makes it bearable?</b>"),
      ASK("psy2_meaning", {
        "0": [ L("frankl", "מישהו שמחכה לכם. <b>זה כוח עצום.</b>", "Someone waiting for you. <b>That's an enormous strength.</b>") ],
        "1": [ L("frankl", "משימה שעוד לא הושלמה. <b>היא מחזיקה אנשים.</b>", "A task that isn't finished yet. <b>It holds people up.</b>") ],
        "2": [ L("frankl", "זו תשובה כנה. <b>נחפש את זה יחד.</b>", "That's an honest answer. <b>We'll look for it together.</b>") ],
        own: [ L("frankl", "שמרו על זה.", "Hold on to that.") ] }),
      L("frankl", "שמרתי. <b>בדיאלוג הבא אספר לכם מה למדתי במקום שבו לא נשאר כלום.</b>", "Saved. <b>In the next dialogue I'll tell you what I learned in a place where nothing was left.</b>")
    ],
    lock: O("{psy2_meaning}", "{psy2_meaning}"),
    push: O("פרנקל קרא מה הופך את הקושי שלכם לנסבל: ״{psy2_meaning}״. הוא כתב על זה ספר.", "Frankl read what makes your hard thing bearable: “{psy2_meaning}”. He wrote a book about it.")
  }
},
"psychology-2-4": {
  open: [
    L("frankl", "שאלתי מה הופך משהו קשה לנסבל. עניתם: <b>״{psy2_meaning}״</b>.", "I asked what makes something hard bearable. You answered: <b>“{psy2_meaning}”</b>."),
    BR("psy2_meaning", {
      "0": [ L("frankl", "אדם שמחכה לכם. <b>זו אחת הדרכים שמצאתי למשמעות.</b>", "A person waiting for you. <b>That's one of the paths to meaning I found.</b>") ],
      "1": [ L("frankl", "עבודה שעוד לא הושלמה. <b>זו דרך נוספת.</b>", "Work that isn't finished yet. <b>That's another path.</b>") ],
      "2": [ L("frankl", "לפעמים צריך להפוך את השאלה: <b>לא מה אתם רוצים מהחיים, אלא מה החיים מבקשים מכם.</b>", "Sometimes the question needs turning around: <b>not what you want from life, but what life asks of you.</b>") ],
      own: [ L("frankl", "זו הסיבה שלכם. <b>אף אחד לא יכול לקחת אותה.</b>", "That's your reason. <b>No one can take it from you.</b>") ] }),
    L("frankl", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("frankl", "בהתחלה אמרתם: <b>״{psy2_meaning}״</b>.", "At the start you said: <b>“{psy2_meaning}”</b>."),
    L("frankl", "ועכשיו, איזו שאלה מועילה לכם יותר?", "And now, which question is more useful to you?"),
    ASK("psy2_cb4", {
      "0": [ L("frankl", "שאלה טבעית. <b>נסו גם את ההפוכה מדי פעם.</b>", "A natural question. <b>Try the reverse one now and then.</b>") ],
      "1": [ L("frankl", "זו השאלה שהחזיקה אותי.", "That's the question that kept me going.") ] }, false)
  ],
  tease: {
    next: "psychology-2-5", title: O("פרום: מנוס מחופש", "Fromm: Escape from Freedom"), images: [ CH + "fromm.png" ], key: "psy2_free",
    chat: [
      L("frankl", "בדיאלוג הבא, פרום ישאל למה אנשים מוסרים מרצונם את החירות שכתבתי עליה.", "In the next dialogue, Fromm will ask why people willingly hand over the freedom I wrote about."),
      L("fromm", "אתם יכולים לגור בכל מקום, לעבוד בכל עבודה, לחיות כל דרך חיים.", "You could live anywhere, do any job, live any kind of life."),
      L("fromm", "<b>איך זה מרגיש?</b>", "<b>How does that feel?</b>"),
      ASK("psy2_free", {
        "0": [ L("fromm", "מרגש. <b>ובכל זאת רוב האנשים בוחרים את הדרך הנפוצה.</b>", "Exciting. <b>And yet most people pick the most common path.</b>") ],
        "1": [ L("fromm", "על זה בדיוק כתבתי.", "That's exactly what I wrote about.") ],
        "2": [ L("fromm", "זה המתח של העידן המודרני.", "That's the tension of the modern age.") ],
        own: [ L("fromm", "תשובה שלכם. <b>או שמא?</b>", "Your own answer. <b>Or is it?</b>") ] }),
      L("fromm", "שמרתי. <b>בדיאלוג הבא נראה מה אנשים עושים כשהחופש כבד מדי.</b>", "Saved. <b>In the next dialogue we'll see what people do when freedom feels too heavy.</b>")
    ],
    lock: O("{psy2_free}", "{psy2_free}"),
    push: O("פרום קרא איך כל החופש הזה מרגיש לכם: ״{psy2_free}״. יש לו תיאוריה על זה.", "Fromm read how all that freedom feels to you: “{psy2_free}”. He has a theory about it.")
  }
},
"psychology-2-5": {
  open: [
    L("fromm", "שאלתי איך מרגיש חופש בלי גבולות. עניתם: <b>״{psy2_free}״</b>.", "I asked how unlimited freedom feels. You answered: <b>“{psy2_free}”</b>."),
    BR("psy2_free", {
      "0": [ L("fromm", "יפה. <b>אז בואו נבדוק מה אתם עושים איתו.</b>", "Good. <b>Then let's check what you do with it.</b>") ],
      "1": [ L("fromm", "ומה שאנשים עושים אחר כך <b>מפתיע.</b>", "And what people do next <b>is surprising.</b>") ],
      "2": [ L("fromm", "״חופש מ״ קל. <b>״חופש ל״ זה הקשה.</b>", "“Freedom from” is easy. <b>“Freedom to” is the hard part.</b>") ],
      own: [ L("fromm", "בואו נבדוק כמה ממנה באמת שלכם.", "Let's check how much of it is really yours.") ] }),
    L("fromm", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("fromm", "בהתחלה אמרתם: <b>״{psy2_free}״</b>.", "At the start you said: <b>“{psy2_free}”</b>."),
    L("fromm", "ועכשיו, הדברים שאתם רוצים, הם באמת שלכם?", "And now, the things you want, are they really yours?"),
    ASK("psy2_cb5", {
      "0": [ L("fromm", "אולי. <b>שווה לבדוק מדי פעם.</b>", "Maybe. <b>Worth checking now and then.</b>") ],
      "1": [ L("fromm", "לראות את זה זה כבר חופש.", "Seeing that is already freedom.") ] }, false)
  ],
  tease: {
    next: "psychology-2-6", title: O("כשמשלמים על מה שכבר אוהבים", "When You Get Paid for What You Love"), images: [ CH + "freud.png" ], key: "psy2_paid",
    chat: [
      L("fromm", "בדיאלוג הבא, שני חוקרים יכניסו את השאלה שלי למעבדה.", "In the next dialogue, two researchers will take my question into the lab."),
      L("fromm", "חשבו על משהו שאתם אוהבים לעשות בחינם.", "Think of something you love doing for free."),
      L("fromm", "<b>אם היו משלמים לכם עליו, הייתם אוהבים אותו יותר?</b>", "<b>If someone paid you for it, would you love it more?</b>"),
      ASK("psy2_paid", {
        "0": [ L("fromm", "זה מה שרוב האנשים מנחשים.", "That's what most people guess.") ],
        "1": [ L("fromm", "נראה מה קרה לסטודנטים שקיבלו כסף.", "Let's see what happened to the students who got paid.") ],
        "2": [ L("fromm", "האינטואיציה שלכם חדה.", "Your intuition is sharp.") ],
        own: [ L("fromm", "נבדוק את זה מול הניסוי.", "We'll check it against the experiment.") ] }),
      L("fromm", "שמרתי. <b>בדיאלוג הבא, ניסוי מ-1971 עם תשובה.</b>", "Saved. <b>In the next dialogue, an experiment from 1971 has an answer.</b>")
    ],
    lock: O("{psy2_paid}", "{psy2_paid}"),
    push: O("אמרתם אם הייתם אוהבים יותר משהו שמשלמים לכם עליו: ״{psy2_paid}״. לניסוי מ-1971 יש תשובה.", "You said whether you'd love it more if paid: “{psy2_paid}”. An experiment from 1971 has an answer.")
  }
},
"psychology-2-6": {
  open: [
    L("freud", "שאלנו אם כסף יגרום לכם לאהוב יותר את מה שאתם כבר אוהבים. עניתם: <b>״{psy2_paid}״</b>.", "We asked if money would make you love what you already love even more. You answered: <b>“{psy2_paid}”</b>."),
    BR("psy2_paid", {
      "0": [ L("freud", "רוב האנשים מנחשים ככה. <b>המעבדה מצאה את ההפך.</b>", "Most people guess that. <b>The lab found the opposite.</b>") ],
      "1": [ L("freud", "בואו נראה מה קרה כשהכסף נעלם.", "Let's see what happened when the money disappeared.") ],
      "2": [ L("freud", "האינטואיציה שלכם צדקה. <b>הנה ההוכחה.</b>", "Your intuition was right. <b>Here's the proof.</b>") ],
      own: [ L("freud", "בואו נשים את זה מול הניסוי.", "Let's put that against the experiment.") ] }),
    L("freud", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("freud", "בהתחלה אמרתם: <b>״{psy2_paid}״</b>.", "At the start you said: <b>“{psy2_paid}”</b>."),
    L("freud", "ועכשיו, הייתם לוקחים את הכסף?", "And now, would you take the money?"),
    ASK("psy2_cb6", {
      "0": [ L("freud", "אפשר. <b>תלוי מה הכסף אומר לכם: ״אתם טובים בזה״, או ״תעשו את זה בשבילי״.</b>", "Possible. <b>It depends what the money tells you: “you're good at this”, or “do it for me”.</b>") ],
      "1": [ L("freud", "אז הבנתם מה זו אוטונומיה.", "Then you've understood autonomy.") ] }, false)
  ],
  tease: {
    next: "psychology-2-7", finale: true, title: O("סיום הפרק", "Chapter finale"),
    images: [ CH + "freud.png", CH + "adler.png", CH + "maslow.png", CH + "frankl.png", CH + "fromm.png" ], key: "psy2_engine",
    chat: [
      L("freud", "פגשתם שישה הוגים ושישה מנועים.", "You've met six thinkers and six engines."),
      L("freud", "<b>מה הכי מניע אתכם?</b>", "<b>What drives you most?</b>"),
      ASK("psy2_engine", {
        "0": [ L("maslow", "אז אתם יודעים איפה אתם בסולם.", "Then you know where you are on the ladder.") ],
        "1": [ L("frankl", "זה המנוע שנשאר כשכל השאר כבה.", "That's the engine that's left when everything else goes out.") ],
        "2": [ L("fromm", "אז שמרו עליו. <b>קל למסור אותו.</b>", "Then guard it. <b>It's easy to give away.</b>") ],
        own: [ L("freud", "אולי. <b>או שזה מה שהדובר שלכם אומר.</b>", "Maybe. <b>Or that's what your spokesperson says.</b>") ] }),
      L("freud", "שמרנו. <b>בסיום הפרק נחזור לזה.</b>", "Saved. <b>We'll come back to it at the end of the chapter.</b>")
    ],
    lock: O("{psy2_engine}", "{psy2_engine}"),
    push: O("מה הכי מניע אתכם? בחרתם ״{psy2_engine}״. סיום הפרק מחכה לכם.", "What drives you most? You chose “{psy2_engine}”. The chapter finale is waiting.")
  }
},
"psychology-2-7": {
  open: [
    L("freud", "בחרתם: <b>״{psy2_engine}״</b>.", "You chose: <b>“{psy2_engine}”</b>."),
    BR("psy2_engine", {
      "0": [ L("maslow", "הסולם שלי מסכים.", "My ladder agrees.") ],
      "1": [ L("frankl", "זו הבחירה שלכם. <b>אף אחד לא יכול לקחת אותה.</b>", "That's your choice. <b>No one can take it.</b>") ],
      "2": [ L("fromm", "והחופש הזה הוא גם אחריות.", "And that freedom is also a responsibility.") ],
      own: [ L("adler", "מנוע משלכם. <b>יפה.</b>", "An engine of your own. <b>Good.</b>") ] }),
    L("freud", "בואו נסכם את מה שגיליתם.", "Let's sum up what you've discovered.")
  ],
  callback: [
    L("freud", "בתחילת הפרק, על המסיבה של החבר, אמרתם: <b>״{psy2_party}״</b>.", "At the start of the chapter, about your friend's party, you said: <b>“{psy2_party}”</b>."),
    L("freud", "ועכשיו, אחרי שישה הוגים?", "And now, after six thinkers?"),
    ASK("psy2_cb7", {
      "0": [ L("freud", "אז אתם מכירים את עצמכם. <b>או שהדובר שלכם טוב מאוד.</b>", "Then you know yourself. <b>Or your spokesperson is very good.</b>") ],
      "1": [ L("freud", "זה כל הפרק. <b>לשאול גם ״למה עשיתי את זה?״.</b>", "That's the whole chapter. <b>To also ask “why did I do that?”.</b>") ] }, false)
  ]
},

/* ════════════════ ECONOMICS · CHAPTER 2 · מהו ערך? ════════════════ */
"economics-2-1": {
  open: [
    L("smith", "מים: בלעדיהם אי אפשר לחיות. יהלום: אפשר לחיות בלעדיו בלי בעיה.", "Water: you can't live without it. A diamond: you can live without it just fine."),
    L("smith", "<b>מה שווה יותר?</b>", "<b>Which is worth more?</b>"),
    ASK("eco2_water", {
      "0": [ L("smith", "בשימוש, כן. <b>אז למה הם כמעט בחינם?</b>", "In use, yes. <b>So why is it almost free?</b>") ],
      "1": [ L("smith", "במחיר, כן. <b>אז למה הוא כמעט לא מועיל?</b>", "In price, yes. <b>So why is it almost useless?</b>") ],
      "2": [ L("smith", "התשובה הזו הייתה חוסכת לכלכלנים מאה שנה.", "That answer would have saved economists a hundred years.") ],
      own: [ L("smith", "תשובה משלכם. <b>בואו נבדוק אותה.</b>", "Your own answer. <b>Let's test it.</b>") ] })
  ],
  callback: [
    L("smith", "בהתחלה אמרתם: <b>״{eco2_water}״</b>.", "At the start you said: <b>“{eco2_water}”</b>."),
    L("smith", "ועכשיו, מאיפה בא ערך?", "And now, where does value come from?"),
    ASK("eco2_cb1", {
      "0": [ L("smith", "אז אנחנו מסכימים. <b>בינתיים.</b>", "Then we agree. <b>For now.</b>") ],
      "1": [ L("smith", "שמרו את המחשבה הזו. <b>ב-1871 שלושה אנשים יסכימו איתכם.</b>", "Hold that thought. <b>In 1871, three men will agree with you.</b>") ] }, false)
  ],
  tease: {
    next: "economics-2-2", title: O("מרקס: ערך עודף", "Marx: Surplus Value"), images: [ CH + "marx.png" ], key: "eco2_profit",
    chat: [
      L("smith", "בדיאלוג הבא, מרקס ייקח את הרעיון שלי ויהפוך אותו נגדי.", "In the next dialogue, Marx will take my idea and turn it against me."),
      L("marx", "אתם מקבלים 100 שקלים על יום עבודה. המפעל מרוויח מהעבודה שלכם 500.", "You get paid $100 for a day's work. The factory makes $500 from your work."),
      L("marx", "<b>מאיפה מגיעים ה-400 הנוספים?</b>", "<b>Where do the other 400 come from?</b>"),
      ASK("eco2_profit", {
        "0": [ L("marx", "מכונות? <b>מישהו בנה אותן.</b>", "Machines? <b>Someone built them.</b>") ],
        "1": [ L("marx", "סיכון שווה משהו. <b>אבל 400?</b>", "Risk is worth something. <b>But 400?</b>") ],
        "2": [ L("marx", "אתם כבר קראתם את הקפיטל.", "You've already read Capital.") ],
        own: [ L("marx", "נבדוק את זה מול החשבון שלי.", "We'll check it against my math.") ] }),
      L("marx", "שמרתי. <b>בדיאלוג הבא אראה לכם את החשבון.</b>", "Saved. <b>In the next dialogue I'll show you the math.</b>")
    ],
    lock: O("{eco2_profit}", "{eco2_profit}"),
    push: O("מרקס קרא מאיפה לדעתכם מגיע הרווח: ״{eco2_profit}״. יש לו תשובה משלו.", "Marx read where you think the profit comes from: “{eco2_profit}”. He has his own answer.")
  }
},
"economics-2-2": {
  open: [
    L("marx", "שאלתי מאיפה מגיעים ה-400 הנוספים. עניתם: <b>״{eco2_profit}״</b>.", "I asked where the other 400 come from. You answered: <b>“{eco2_profit}”</b>."),
    BR("eco2_profit", {
      "0": [ L("marx", "מכונה היא עבודה מוקפאת. <b>תכף תראו.</b>", "A machine is frozen labor. <b>You'll see.</b>") ],
      "1": [ L("marx", "בואו נראה כמה מזה הוא סיכון, <b>וכמה הוא עבודה שלא שולמה.</b>", "Let's see how much of it is risk, <b>and how much is unpaid work.</b>") ],
      "2": [ L("marx", "אז בואו נעשה את החשבון יחד.", "Then let's do the math together.") ],
      own: [ L("marx", "בואו נשים את זה מול החשבון שלי.", "Let's set it against my math.") ] }),
    L("marx", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("marx", "בהתחלה אמרתם: <b>״{eco2_profit}״</b>.", "At the start you said: <b>“{eco2_profit}”</b>."),
    L("marx", "ועכשיו, רווח הוא עבודה שלא שולמה?", "And now, is profit unpaid work?"),
    ASK("eco2_cb2", {
      "0": [ L("marx", "אז השאלה היא מה עושים עם זה.", "Then the question is what to do about it.") ],
      "1": [ L("smith", "הכלכלנים של 1871 יסכימו איתכם. <b>מסיבות אחרות.</b>", "The economists of 1871 will agree with you. <b>For different reasons.</b>") ] }, false)
  ],
  tease: {
    next: "economics-2-3", title: O("ג׳בונס: המהפכה השולית", "Jevons: The Marginal Revolution"), images: [ CH + "jevons.png" ], key: "eco2_burger",
    chat: [
      L("marx", "בדיאלוג הבא, אנגלי אחד יגיד שכל היסודות שלי שגויים.", "In the next dialogue, an Englishman will say my whole foundation is wrong."),
      L("jevons", "אתם מאוד רעבים. ההמבורגר הראשון מדהים.", "You're very hungry. The first burger is amazing."),
      L("jevons", "<b>ומה עם הרביעי?</b>", "<b>And the fourth?</b>"),
      ASK("eco2_burger", {
        "0": [ L("jevons", "מרשים. <b>החמישי ישבור אתכם.</b>", "Impressive. <b>The fifth will get you.</b>") ],
        "1": [ L("jevons", "אותו המבורגר. <b>פחות ערך.</b>", "Same burger. <b>Less value.</b>") ],
        "2": [ L("jevons", "אז הערך שלו בשבילכם אפס. <b>אותו המבורגר.</b>", "Then its value to you is zero. <b>Same burger.</b>") ],
        own: [ L("jevons", "נרשם. <b>זו בדיוק התיאוריה שלי.</b>", "Noted. <b>That's my whole theory.</b>") ] }),
      L("jevons", "שמרתי. <b>בדיאלוג הבא תראו איך המבורגר אחד הפיל את הכלכלה הקלאסית.</b>", "Saved. <b>In the next dialogue you'll see how one burger brought down classical economics.</b>")
    ],
    lock: O("{eco2_burger}", "{eco2_burger}"),
    push: O("ג׳בונס קרא איך טעים לכם ההמבורגר הרביעי: ״{eco2_burger}״. זו כל התיאוריה שלו.", "Jevons read how the fourth burger tastes to you: “{eco2_burger}”. That's his whole theory.")
  }
},
"economics-2-3": {
  open: [
    L("jevons", "שאלתי על ההמבורגר הרביעי. עניתם: <b>״{eco2_burger}״</b>.", "I asked about the fourth burger. You answered: <b>“{eco2_burger}”</b>."),
    BR("eco2_burger", {
      "0": [ L("jevons", "גם לכם יש גבול. <b>תכף תראו למה הוא חשוב.</b>", "You have a limit too. <b>You'll see why it matters.</b>") ],
      "1": [ L("jevons", "ההמבורגר לא השתנה. <b>אתם כן.</b>", "The burger didn't change. <b>You did.</b>") ],
      "2": [ L("jevons", "אז הערך לא בהמבורגר. <b>הוא בכם.</b>", "Then the value isn't in the burger. <b>It's in you.</b>") ],
      own: [ L("jevons", "בואו נראה מה זה אומר על ערך.", "Let's see what that says about value.") ] }),
    L("jevons", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("jevons", "בהתחלה אמרתם: <b>״{eco2_burger}״</b>.", "At the start you said: <b>“{eco2_burger}”</b>."),
    L("jevons", "ועכשיו, הערך נמצא בדבר, או בכם?", "And now, is value in the thing, or in you?"),
    ASK("eco2_cb3", {
      "0": [ L("smith", "סוף סוף מישהו בצד שלי.", "Finally, someone on my side.") ],
      "1": [ L("jevons", "ברוכים הבאים לכלכלה המודרנית.", "Welcome to modern economics.") ] }, false)
  ],
  tease: {
    next: "economics-2-4", title: O("מרשל: היצע, ביקוש והמחיר", "Marshall: Supply, Demand and Price"), images: [ CH + "marshall.png" ], key: "eco2_coffee",
    chat: [
      L("jevons", "בדיאלוג הבא, מרשל יגיד שגם סמית וגם אני צדקנו בחצי.", "In the next dialogue, Marshall will say both Smith and I were half right."),
      L("marshall", "<b>מי קובע את המחיר של קפה: בית הקפה, או אתם?</b>", "<b>Who decides the price of a coffee: the café, or you?</b>"),
      ASK("eco2_coffee", {
        "0": [ L("marshall", "אז למה הם מורידים מחיר כשאין לקוחות?", "Then why do they lower it when there are no customers?") ],
        "1": [ L("marshall", "אז למה אתם לא יכולים לשלם שני שקלים?", "Then why can't you pay two dollars?") ],
        "2": [ L("marshall", "הרגע סיימתם מלחמה של חמישים שנה.", "You've just ended a fifty-year war.") ],
        own: [ L("marshall", "נבדוק את זה עם זוג מספריים.", "We'll check it with a pair of scissors.") ] }),
      L("marshall", "שמרתי. <b>בדיאלוג הבא אראה לכם את המספריים.</b>", "Saved. <b>In the next dialogue I'll show you the scissors.</b>")
    ],
    lock: O("{eco2_coffee}", "{eco2_coffee}"),
    push: O("מרשל קרא מי לדעתכם קובע את מחיר הקפה: ״{eco2_coffee}״. יש לו זוג מספריים להראות לכם.", "Marshall read who you think sets the price of coffee: “{eco2_coffee}”. He has a pair of scissors to show you.")
  }
},
"economics-2-4": {
  open: [
    L("marshall", "שאלתי מי קובע את מחיר הקפה. עניתם: <b>״{eco2_coffee}״</b>.", "I asked who sets the price of a coffee. You answered: <b>“{eco2_coffee}”</b>."),
    BR("eco2_coffee", {
      "0": [ L("marshall", "בית הקפה מחליט, אבל רק עד שאתם מפסיקים לקנות.", "The café decides, but only until you stop buying.") ],
      "1": [ L("marshall", "אתם מחליטים, אבל רק עד שהם מפסיקים למכור.", "You decide, but only until they stop selling.") ],
      "2": [ L("marshall", "אז בואו נראה איפה שניכם נפגשים.", "Then let's see where the two of you meet.") ],
      own: [ L("marshall", "בואו נשרטט את זה.", "Let's draw it.") ] }),
    L("marshall", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("marshall", "בהתחלה אמרתם: <b>״{eco2_coffee}״</b>.", "At the start you said: <b>“{eco2_coffee}”</b>."),
    L("marshall", "ועכשיו, איזה להב של המספריים חותך את הנייר?", "And now, which blade of the scissors cuts the paper?"),
    ASK("eco2_cb4", {
      "0": [ L("marshall", "בדיוק. <b>היצע וביקוש, יחד.</b>", "Exactly. <b>Supply and demand, together.</b>") ],
      "1": [ L("marshall", "לפעמים, בטווח הקצר. <b>בטווח הארוך צריך את שניהם.</b>", "Sometimes, in the short run. <b>In the long run you need both.</b>") ] }, false)
  ],
  tease: {
    next: "economics-2-5", title: O("האם לכל דבר יש מחיר?", "Can Everything Have a Price?"), images: [ CH + "smith.png" ], key: "eco2_blood",
    chat: [
      L("marshall", "בדיאלוג הבא, פילוסוף מהרווארד ישאל אם יש דברים שבכלל לא צריך לתמחר.", "In the next dialogue, a philosopher from Harvard will ask whether some things shouldn't have a price at all."),
      L("marshall", "<b>אם היו משלמים לכם 100 שקלים על תרומת דם, הייתם תורמים יותר?</b>", "<b>If you were paid $100 to donate blood, would you donate more?</b>"),
      ASK("eco2_blood", {
        "0": [ L("marshall", "זה מה שרוב הכלכלנים היו מצפים.", "That's what most economists would expect.") ],
        "1": [ L("marshall", "אז אצלכם הכסף לא משנה את המעשה.", "Then for you, money doesn't change the act.") ],
        "2": [ L("marshall", "זה בדיוק מה שמטריד אותו.", "That's exactly what worries him.") ],
        own: [ L("marshall", "נבדוק את זה מחר.", "We'll check it tomorrow.") ] }),
      L("marshall", "שמרתי. <b>בדיאלוג הבא נראה מה כסף עושה למעשה טוב.</b>", "Saved. <b>In the next dialogue we'll see what money does to a good deed.</b>")
    ],
    lock: O("{eco2_blood}", "{eco2_blood}"),
    push: O("אמרתם אם הייתם תורמים יותר דם תמורת כסף: ״{eco2_blood}״. מחכה לכם שאלה על מה שכסף לא יכול לקנות.", "You said whether you'd donate more blood for money: “{eco2_blood}”. A question about what money can't buy is waiting.")
  }
},
"economics-2-5": {
  open: [
    L("smith", "על תרומת דם תמורת כסף אמרתם: <b>״{eco2_blood}״</b>.", "About donating blood for money you said: <b>“{eco2_blood}”</b>."),
    BR("eco2_blood", {
      "0": [ L("smith", "זה ההיגיון של השוק. <b>אבל לא תמיד כך זה עובד.</b>", "That's market logic. <b>But it doesn't always work that way.</b>") ],
      "1": [ L("smith", "אצלכם המעשה נשאר אותו מעשה. <b>לא אצל כולם.</b>", "For you, the act stays the same. <b>Not for everyone.</b>") ],
      "2": [ L("smith", "זו בדיוק השאלה: <b>כסף יכול לשנות את המשמעות של מעשה.</b>", "That's exactly the question: <b>money can change what an act means.</b>") ],
      own: [ L("smith", "בואו נבדוק את זה.", "Let's test it.") ] }),
    L("smith", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("smith", "בהתחלה אמרתם: <b>״{eco2_blood}״</b>.", "At the start you said: <b>“{eco2_blood}”</b>."),
    L("smith", "ועכשיו, הכל צריך להיות למכירה?", "And now, should everything be for sale?"),
    ASK("eco2_cb5", {
      "0": [ L("smith", "גם אני כתבתי ספר שלם על מוסר, <b>לא רק על שווקים.</b>", "Even I wrote a whole book about morality, <b>not only about markets.</b>") ],
      "1": [ L("smith", "אז מצאתם את הקו. <b>החלק הקשה הוא לשרטט אותו.</b>", "Then you've found the line. <b>The hard part is drawing it.</b>") ] }, false)
  ],
  tease: {
    next: "economics-2-6", title: O("כשהמוח מטעה אותנו", "When the Brain Fools Us"), images: [ CH + "smith.png" ], key: "eco2_coin",
    chat: [
      L("smith", "בדיאלוג הבא, שני פסיכולוגים ישראלים ישאלו אם אנחנו בכלל רציונליים.", "In the next dialogue, two Israeli psychologists will ask whether we're rational at all."),
      L("smith", "הטלת מטבע: עץ, אתם מקבלים 100 שקלים. פלי, אתם משלמים 100.", "A coin toss: heads, you win $100. Tails, you pay 100."),
      L("smith", "<b>משחקים?</b>", "<b>Do you play?</b>"),
      ASK("eco2_coin", {
        "0": [ L("smith", "מתמטית, צדקתם. <b>אתם נדירים יותר ממה שנדמה לכם.</b>", "Mathematically, you're right. <b>You're rarer than you think.</b>") ],
        "1": [ L("smith", "כמו רוב האנשים. <b>למרות שהמשחק הוגן.</b>", "Like most people. <b>Even though the game is fair.</b>") ],
        "2": [ L("smith", "כיף משנה את החשבון, נכון?", "Fun changes the math, doesn't it?") ],
        own: [ L("smith", "נבדוק את זה מחר.", "We'll check it tomorrow.") ] }),
      L("smith", "שמרתי. <b>בדיאלוג הבא תראו למה רוב האנשים מסרבים.</b>", "Saved. <b>In the next dialogue you'll see why most people refuse.</b>")
    ],
    lock: O("{eco2_coin}", "{eco2_coin}"),
    push: O("על הטלת המטבע אמרתם: ״{eco2_coin}״. מחכה לכם הסבר למה רוב האנשים מסרבים.", "About the coin toss you said: “{eco2_coin}”. An explanation of why most people refuse is waiting.")
  }
},
"economics-2-6": {
  open: [
    L("smith", "הצעתי לכם הטלת מטבע הוגנת. עניתם: <b>״{eco2_coin}״</b>.", "I offered you a fair coin toss. You answered: <b>“{eco2_coin}”</b>."),
    BR("eco2_coin", {
      "0": [ L("smith", "רוב האנשים היו מסרבים. <b>תכף תראו למה.</b>", "Most people would refuse. <b>You're about to see why.</b>") ],
      "1": [ L("smith", "למרות שהמשחק הוגן. <b>תכף תראו מה עצר אתכם.</b>", "Even though the game is fair. <b>You're about to see what stopped you.</b>") ],
      "2": [ L("smith", "אז ההפסד הרגיש לכם קטן יותר. <b>נבין למה.</b>", "Then the loss felt smaller to you. <b>Let's see why.</b>") ],
      own: [ L("smith", "בואו נבדוק את זה.", "Let's test it.") ] }),
    L("smith", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("smith", "בהתחלה אמרתם: <b>״{eco2_coin}״</b>.", "At the start you said: <b>“{eco2_coin}”</b>."),
    L("smith", "ועכשיו, הפסד של 100 כואב יותר מרווח של 100?", "And now, does losing 100 hurt more than winning 100 feels good?"),
    ASK("eco2_cb6", {
      "0": [ L("smith", "כמו כמעט כולם. <b>ושווקים יודעים את זה.</b>", "Like almost everyone. <b>And markets know it.</b>") ],
      "1": [ L("smith", "אז אתם חריגים. <b>או שעוד לא הפסדתם מספיק.</b>", "Then you're an exception. <b>Or you haven't lost enough yet.</b>") ] }, false)
  ],
  tease: {
    next: "economics-2-7", finale: true, title: O("סיום הפרק", "Chapter finale"),
    images: [ CH + "smith.png", CH + "marx.png", CH + "jevons.png", CH + "marshall.png" ], key: "eco2_value",
    chat: [
      L("smith", "פגשתם שישה הוגים, וכל אחד ענה אחרת על אותה שאלה.", "You've met six thinkers, and each gave a different answer to the same question."),
      L("marshall", "<b>מה קובע ערך?</b>", "<b>What decides value?</b>"),
      ASK("eco2_value", {
        "0": [ L("marx", "סוף סוף.", "Finally.") ],
        "1": [ L("jevons", "ברוכים הבאים לכלכלה המודרנית.", "Welcome to modern economics.") ],
        "2": [ L("smith", "יש דברים שגם השוק לא אמור לגעת בהם.", "Some things even the market shouldn't touch.") ],
        own: [ L("marshall", "אולי שוב שני הלהבים.", "Maybe both blades again.") ] }),
      L("smith", "שמרנו. <b>בסיום הפרק נחזור לזה.</b>", "Saved. <b>We'll come back to it at the end of the chapter.</b>")
    ],
    lock: O("{eco2_value}", "{eco2_value}"),
    push: O("מה קובע ערך? בחרתם ״{eco2_value}״. סיום הפרק מחכה לכם.", "What decides value? You chose “{eco2_value}”. The chapter finale is waiting.")
  }
},
"economics-2-7": {
  open: [
    L("smith", "בחרתם: <b>״{eco2_value}״</b>.", "You chose: <b>“{eco2_value}”</b>."),
    BR("eco2_value", {
      "0": [ L("marx", "אז העבודה היא המקור.", "Then labor is the source.") ],
      "1": [ L("jevons", "אז הערך בעיני המתבונן.", "Then value is in the eye of the beholder.") ],
      "2": [ L("smith", "אז יש גבול לשוק.", "Then the market has a limit.") ],
      own: [ L("marshall", "תשובה שאף אחד מאיתנו לא נתן.", "An answer none of us gave.") ] }),
    L("smith", "בואו נסכם את מה שגיליתם.", "Let's sum up what you've discovered.")
  ],
  callback: [
    L("smith", "בתחילת הפרק שאלתי: מים או יהלום? אמרתם: <b>״{eco2_water}״</b>.", "At the start of the chapter I asked: water or diamonds? You said: <b>“{eco2_water}”</b>."),
    L("smith", "ועכשיו, אחרי שישה הוגים?", "And now, after six thinkers?"),
    ASK("eco2_cb7", {
      "0": [ L("smith", "אז עכשיו אתם יודעים גם למה.", "Then now you also know why.") ],
      "1": [ L("marshall", "זה כל הפרק. <b>ערך הוא ויכוח, לא מספר.</b>", "That's the whole chapter. <b>Value is an argument, not a number.</b>") ] }, false)
  ]
}
};

if (typeof window !== "undefined") {
  window.DIALOGUE_HOOKS = Object.assign(window.DIALOGUE_HOOKS || {}, H);
  window.HOOK_OPTIONS = Object.assign(window.HOOK_OPTIONS || {}, OPT);
  window.HOOK_SPEAKERS = Object.assign(window.HOOK_SPEAKERS || {}, SP);
}
})();
