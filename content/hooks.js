/* Corpus · dialogue hooks v2 (chat) · philosophy chapter 1 · HE + EN
   Approved copy. Replaces hooks.js v1.

   Chat item types:
     line    { s:'<speaker>', he:'…', en:'…' }
     ask     { ask:'<answerKey>', options:'<optionsKey>', write:true|false,
               then:{ "0":[items], "1":[items], …, own:[items] } }   // own = written answer
     branch  { branch:true, when:'<answerKey>', cases:{ "0":[items], …, own:[items] } } // reacts to a stored answer; missing case = nothing
   Tokens in text: {key} = stored answer label in the CURRENT language
     (option index -> HOOK_OPTIONS label; written -> stored text).
     {key|lc} = same, first letter lowercased (EN only; HE unchanged).
     {other}  = first HOOK_OPTIONS.success label that differs from the user's success answer
                (index 0 if the answer was written).
   Text may contain <b>…</b>. Hebrew addresses the reader in the plural. No em-dashes. */

const HOOK_SPEAKERS = {
  socrates:     { he: "סוקרטס",        en: "Socrates",        chibi: "./images/onb-thinkers/socrates-curious.png" },
  plato:        { he: "אפלטון",        en: "Plato",           chibi: "./images/chibis/hooks/plato.png" },
  russell:      { he: "ראסל",          en: "Russell",         chibi: "./images/chibis/hooks/russell.png" },
  wittgenstein: { he: "ויטגנשטיין",    en: "Wittgenstein",    chibi: "./images/chibis/hooks/wittgenstein.png" },
  marcus:       { he: "מרקוס אורליוס", en: "Marcus Aurelius", chibi: "./images/chibis/hooks/marcus.png" },
  laches:       { he: "לכס",           en: "Laches",          chibi: "./images/chibis/hooks/laches.png", color: "#C0392B", bg: "#FDECEA" },
  nicias:       { he: "ניקיאס",        en: "Nicias",          chibi: "./images/chibis/hooks/nicias.png", color: "#2E7CE2", bg: "#EAF2FD" }
};

// TODO: thinker-match tagging. Add optional { lean: { thinkerId: +1|-1 }, why: { he, en } }
// to each option where a thinker's view is unambiguous. Pending review with partner;
// psychology ch1 is already tagged in content/hooks-psy-eco.js.
const HOOK_OPTIONS = {
  val:     [ { he: "צריך לעבוד קשה", en: "You must work hard" }, { he: "המשפחה קודמת לכל", en: "Family comes before everything" }, { he: "לא מדברים על כסף", en: "We don't talk about money" } ],
  how:     [ { he: "בחרתי בו בעצמי", en: "I chose it myself" }, { he: "הוא פשוט תמיד היה שם", en: "It was just always there" } ],
  courage: [ { he: "לא לפחד", en: "Not being afraid" }, { he: "לא לסגת, גם כשמפחיד", en: "Not backing down, even when it's frightening" }, { he: "לדעת ממה באמת כדאי לפחד", en: "Knowing what is really worth fearing" } ],
  cave:    [ { he: "אין דרך לדעת", en: "There's no way to know" }, { he: "מנסים לצאת מהמערה", en: "Try to get out of the cave" }, { he: "שואלים מאיפה הצללים מגיעים", en: "Ask where the shadows come from" } ],
  belief:  [ { he: "אנשים הם טובים ביסודם", en: "People are basically good" }, { he: "עבודה קשה תמיד משתלמת", en: "Hard work always pays off" }, { he: "המשפחה קודמת לכל", en: "Family comes first" } ],
  success: [ { he: "כסף", en: "Money" }, { he: "שקט נפשי", en: "Peace of mind" }, { he: "חופש לבחור", en: "Freedom to choose" } ],
  jam:     [ { he: "כעס על הנהגים", en: "Anger at the other drivers" }, { he: "לחץ, אני מריץ תרחישים בראש", en: "Stress, I'm running scenarios in my head" }, { he: "השלמה, זה מה יש", en: "Acceptance, it is what it is" } ],
  truth:   [ { he: "האמת, גם אם היא כואבת", en: "The truth, even if it hurts" }, { he: "השלווה", en: "Peace" }, { he: "תלוי במצב", en: "It depends" } ],
  cb1: [ { he: "הוא עדיין שלי", en: "It's still mine" }, { he: "צריך לחשוב עליו שוב", en: "I need to rethink it" } ],
  cb2: [ { he: "עדיין אותה הגדרה", en: "Same definition" }, { he: "כבר לא בטוחים", en: "Not so sure anymore" } ],
  cb3: [ { he: "עדיין אותה תשובה", en: "Same answer" }, { he: "הייתי עונה אחרת", en: "I'd answer differently" } ],
  cb4: [ { he: "שלי, אחרי בדיקה", en: "Mine, after checking" }, { he: "אולי זה קיר", en: "Maybe it's a wall" } ],
  cb5: [ { he: "כנראה שלא", en: "Probably not" }, { he: "כן, ועדיין צדקתי", en: "Yes, and I was still right" } ],
  cb6: [ { he: "כנראה אותו דבר", en: "Probably the same" }, { he: "אנסה משהו אחר", en: "I'll try something else" } ],
  cb7: [ { he: "הוא עדיין שלי", en: "It's still mine" }, { he: "אני רואה אותו אחרת עכשיו", en: "I see it differently now" } ]
};

const HOOK_UI = {
  writeIn:     { he: "✎ לכתוב בעצמי", en: "✎ Write my own" },
  placeholder: { he: "התשובה שלכם...", en: "Your answer..." },
  writeNote:   { he: "תשובות כתובות נשמרות וחוזרות בהמשך", en: "Written answers are saved and come back later" },
  save:        { he: "שמירה", en: "Save" },
  chooseReply: { he: "בחרו תשובה", en: "Choose an answer" },
  continue:    { he: "המשך", en: "Continue" },
  nextDialogue:{ he: "לדיאלוג הבא", en: "Next dialogue" },
  toFinale:    { he: "לסיום הפרק", en: "To the chapter finale" },
  later:       { he: "אחר כך", en: "Later" },
  pushPreview: { he: "כך תיראה ההתראה, בשעה שבחרתם", en: "This is how the notification will look, at the time you chose" },
  nextEyebrow: { he: "הדיאלוג הבא", en: "Next dialogue" },
  finaleEyebrow:{ he: "סיום הפרק", en: "Chapter finale" },
  lockTitle:   { he: "התשובה שלכם נשמרה", en: "Your answer is saved" }
};

const L = (s, he, en) => ({ s, he, en });

const DIALOGUE_HOOKS = {

  /* ─── Dialogue 1 · Socrates · Why Do We Even Need Philosophy? ─── */
  "philosophy-1-1": {
    open: [
      L("socrates", "בחרו ערך אחד שגדלתם איתו.", "Pick one value you grew up with."),
      { ask: "val", options: "val", write: true, then: {} },
      L("socrates", "ומתי בחרתם בו?", "And when did you choose it?"),
      { ask: "how", options: "how", write: false, then: {
        "0": [ L("socrates", "נבדוק את זה <b>בעוד 5 דקות.</b>", "We'll check that <b>in 5 minutes.</b>") ],
        "1": [ L("socrates", "כמו רוב האנשים. <b>בדיוק על זה שילמתי בחיים שלי.</b>", "Like most people. <b>That is exactly what I paid for with my life.</b>") ] } }
    ],
    // highlight the chosen value inside the existing explanation page (only when an option was chosen, not written)
    highlight: {
      section: "explanation", key: "val",
      match: [ { he: "צריך לעבוד קשה", en: "you must work hard" }, { he: "המשפחה קודמת לכל", en: "family comes before everything" }, { he: "לא מדברים על כסף", en: "we don't talk about money" } ],
      tag: { he: "זה הערך שבחרתם", en: "This is the value you picked" },
      tagHowAlways: { he: ", ואמרתם שהוא פשוט תמיד היה שם", en: ", and you said it was just always there" }
    },
    callback: [
      { branch: true, when: "how", cases: {
        "0":  [ L("socrates", "בהתחלה בחרתם: ״{val}״, ואמרתם שבחרתם בו בעצמכם.", "At the start you picked \"{val}\", and said you chose it yourself.") ],
        "1":  [ L("socrates", "בהתחלה בחרתם: ״{val}״, ואמרתם שהוא פשוט תמיד היה שם.", "At the start you picked \"{val}\", and said it was just always there.") ] } },
      L("socrates", "ועכשיו, אחרי שבחנתם אותו?", "And now that you've examined it?"),
      { ask: "cb1", options: "cb1", write: false, then: {
        "0": [ L("socrates", "אז עכשיו הוא באמת שלכם. <b>זה ההבדל בין הרגל לבחירה.</b>", "Then now it's truly yours. <b>That's the difference between a habit and a choice.</b>") ],
        "1": [ L("socrates", "זה בדיוק מה שקרה לאתונאים שדיברתי איתם. <b>זו ההתחלה של פילוסופיה.</b>", "That's exactly what happened to the Athenians I talked to. <b>That's where philosophy begins.</b>") ] } }
    ],
    tease: {
      next: "philosophy-1-2",
      title: { he: "החוצפה לא לדעת", en: "The Audacity of Not Knowing" },
      images: [ "./images/chibis/hooks/laches.png", "./images/onb-thinkers/socrates-point.png", "./images/chibis/hooks/nicias.png" ],
      key: "courage",
      chat: [
        L("socrates", "בדיאלוג הבא אני פוגש שני מצביאים. אנשים שחיו אומץ כל חייהם.", "In the next dialogue I meet two generals. Men who lived courage all their lives."),
        L("laches", "אומץ? זה פשוט. <b>אני יודע בדיוק מה זה.</b>", "Courage? Simple. <b>I know exactly what it is.</b>"),
        L("nicias", "גם אני. ואני לא בטוח ששנינו מסכימים.", "So do I. And I'm not sure we agree."),
        L("socrates", "ואתם? <b>אומץ הוא...</b>", "And you? <b>Courage is...</b>"),
        { ask: "courage", options: "courage", write: true, then: {
          "0": [ L("socrates", "מעניין. אף אחד מהשניים לא יגיד את זה.", "Interesting. Neither of them will say that.") ],
          "1": [ L("laches", "סוף סוף מישהו שמבין! <b>זה בדיוק מה שאני אומר.</b>", "Finally, someone who gets it! <b>That is exactly what I say.</b>") ],
          "2": [ L("nicias", "בדיוק! <b>זו ההגדרה שלי.</b>", "Exactly! <b>That is my definition.</b>") ],
          own: [ L("laches", "הגדרה משלכם? <b>נראה אם היא שורדת מול סוקרטס.</b>", "Your own definition? <b>Let's see if it survives Socrates.</b>") ] } },
        L("socrates", "שמרתי את התשובה שלכם. <b>בדיאלוג הבא נראה אם היא מחזיקה.</b>", "I've saved your answer. <b>In the next dialogue, we'll see if it holds.</b>")
      ],
      lock: { he: "אומץ הוא {courage}", en: "Courage is {courage|lc}" },
      push: { he: "סוקרטס קרא את ההגדרה שלכם לאומץ: ״{courage}״. יש לו שאלה אחת אליכם.", en: "Socrates read your definition of courage: “{courage}”. He has one question for you." }
    }
  },

  /* ─── Dialogue 2 · Socrates · The Audacity of Not Knowing ─── */
  "philosophy-1-2": {
    open: [
      L("socrates", "בדיאלוג הקודם אמרתם שאומץ הוא <b>״{courage}״</b>.", "Last time you said courage is <b>“{courage}”</b>."),
      { branch: true, when: "courage", cases: {
        "0": [ L("laches", "<b>זה לא אומץ, זו טיפשות.</b>", "<b>That's not courage, that's foolishness.</b>") ],
        "1": [ L("laches", "בדיוק מה שאני חושב!", "Exactly what I think!") ],
        "2": [ L("nicias", "בדיוק מה שאני חושב!", "Exactly what I think!") ],
        own: [ L("laches", "הגדרה מעניינת. <b>אבל אני יודע טוב יותר.</b>", "Interesting definition. <b>But I know better.</b>") ] } },
      L("socrates", "אז בואו נבדוק את שלושתכם. <b>מתחילים.</b>", "So let's test all three of you. <b>Here we go.</b>")
    ],
    callback: [
      L("socrates", "בהתחלה אמרתם שאומץ הוא <b>״{courage}״</b>.", "At the start you said courage is <b>“{courage}”</b>."),
      L("socrates", "ועכשיו, אחרי שלכס וניקיאס נפלו?", "And now, after Laches and Nicias fell apart?"),
      { ask: "cb2", options: "cb2", write: false, then: {
        "0": [ L("socrates", "אז היא עמדה במבחן. <b>או שעוד לא בדקנו מספיק.</b>", "Then it passed the test. <b>Or we haven't checked hard enough.</b>") ],
        "1": [ L("socrates", "מצוין. <b>מכאן מתחילה החוכמה.</b>", "Excellent. <b>That is where wisdom begins.</b>") ] } }
    ],
    tease: {
      next: "philosophy-1-3",
      title: { he: "משל המערה", en: "The Allegory of the Cave" },
      images: [ "./images/chibis/hooks/plato.png" ],
      key: "cave",
      chat: [
        L("socrates", "התלמיד שלי, אפלטון, ישאל אתכם שאלה מטרידה.", "My student, Plato, will ask you a disturbing question."),
        L("plato", "נולדתם במערה. כל חייכם ראיתם רק צללים על הקיר.", "You were born in a cave. All your life you've seen only shadows on the wall."),
        L("plato", "<b>איך הייתם יודעים שזו לא המציאות?</b>", "<b>How would you know this isn't reality?</b>"),
        { ask: "cave", options: "cave", write: true, then: {
          "0": [ L("plato", "בדיוק מה שהאסירים שלי חושבים.", "Exactly what my prisoners think.") ],
          "1": [ L("plato", "אמיץ.", "Brave.") ],
          "2": [ L("plato", "זו כבר התחלה של פילוסופיה.", "That's already the start of philosophy.") ],
          own: [ L("plato", "תשובה שלא שמעתי קודם.", "An answer I haven't heard before.") ] } },
        L("plato", "שמרתי אותה. <b>בדיאלוג הבא אראה לכם לאן היא מובילה.</b>", "I've saved it. <b>In the next dialogue I'll show you where it leads.</b>")
      ],
      lock: { he: "{cave}", en: "{cave}" },
      push: { he: "אפלטון קרא את התשובה שלכם: ״{cave}״. יש לו מה להגיד על זה.", en: "Plato read your answer: “{cave}”. He has something to say about it." }
    }
  },

  /* ─── Dialogue 3 · Plato · The Allegory of the Cave ─── */
  "philosophy-1-3": {
    open: [
      L("plato", "אמרתם: <b>״{cave}״</b>.", "You said: <b>“{cave}”</b>."),
      { branch: true, when: "cave", cases: {
        "0": [ L("plato", "זה בדיוק מה שהאסירים שלי חושבים.", "That's exactly what my prisoners think.") ],
        "1": [ L("plato", "אמיץ. תכף תראו מה קורה למי שמנסה.", "Brave. You're about to see what happens to those who try.") ],
        "2": [ L("plato", "זו כבר פילוסופיה. בואו נראה לאן היא מובילה.", "That's already philosophy. Let's see where it leads.") ],
        own: [ L("plato", "תשובה משלכם. בואו נראה אם היא מחזיקה בתוך המערה.", "Your own answer. Let's see if it holds inside the cave.") ] } },
      L("plato", "היכנסו למערה.", "Enter the cave.")
    ],
    callback: [
      L("plato", "בהתחלה אמרתם: <b>״{cave}״</b>.", "At the start you said: <b>“{cave}”</b>."),
      L("plato", "ועכשיו, כשאתם יודעים מה קרה לאסיר שיצא?", "And now that you know what happened to the prisoner who left?"),
      { ask: "cb3", options: "cb3", write: false, then: {
        "0": [ L("plato", "אז אתם מוכנים לצאת מהמערה.", "Then you're ready to leave the cave.") ],
        "1": [ L("plato", "שיניתם דעה. <b>זה אומר שיצאתם קצת מהמערה.</b>", "You changed your mind. <b>That means you've stepped a little out of the cave.</b>") ] } }
    ],
    tease: {
      next: "philosophy-1-4",
      title: { he: "הכלא של הוודאות", en: "The Prison of Certainty" },
      images: [ "./images/chibis/hooks/russell.png" ],
      key: "belief",
      chat: [
        L("russell", "אפלטון דיבר על מערה. <b>אני אדבר על כלא עשוי זכוכית.</b>", "Plato spoke of a cave. <b>I'll speak of a prison made of glass.</b>"),
        L("russell", "איזו אמונה שלכם הכי קשה לכם לדמיין שאינה נכונה?", "Which of your beliefs is hardest to imagine being wrong?"),
        { ask: "belief", options: "belief", write: true, then: {
          "0": [ L("russell", "בחירה מעניינת.", "Interesting choice.") ],
          "1": [ L("russell", "בחירה מעניינת.", "Interesting choice.") ],
          "2": [ L("russell", "בחירה מעניינת.", "Interesting choice.") ],
          own: [ L("russell", "אמונה אישית. אלה הכי מעניינות.", "A personal belief. Those are the most interesting.") ] } },
        L("russell", "בדיאלוג הבא <b>נבדוק אם היא קיר.</b> רק לבדוק.", "In the next dialogue <b>we'll check whether it's a wall.</b> Just check.")
      ],
      lock: { he: "{belief}", en: "{belief}" },
      push: { he: "ראסל רוצה לבדוק את ״{belief}״. רק לבדוק.", en: "Russell wants to examine “{belief}”. Just examine it." }
    }
  },

  /* ─── Dialogue 4 · Russell · The Prison of Certainty ─── */
  "philosophy-1-4": {
    open: [
      L("russell", "<b>״{belief}״</b>. אולי זה נכון.", "<b>“{belief}”</b>. It may well be true."),
      L("russell", "אבל מאיפה האמונה הזו הגיעה? <b>בואו נבדוק.</b>", "But where did this belief come from? <b>Let's check.</b>")
    ],
    callback: [
      L("russell", "בהתחלה בחרתם: <b>״{belief}״</b>.", "At the start you picked: <b>“{belief}”</b>."),
      L("russell", "ועכשיו, זו אמונה שלכם או קיר?", "And now, is it your belief, or a wall?"),
      { ask: "cb4", options: "cb4", write: false, then: {
        "0": [ L("russell", "אז בחרתם בה במודע. <b>זה כל ההבדל.</b>", "Then you chose it consciously. <b>That's the whole difference.</b>") ],
        "1": [ L("russell", "לראות את הקיר זה הצעד הראשון <b>לצאת מהכלא.</b>", "Seeing the wall is the first step <b>out of the prison.</b>") ] } }
    ],
    tease: {
      next: "philosophy-1-5",
      title: { he: "האם אנחנו מבינים על מה אנחנו מדברים?", en: "Do We Understand What We're Talking About?" },
      images: [ "./images/chibis/hooks/wittgenstein.png" ],
      key: "success",
      chat: [
        L("wittgenstein", "ראסל היה המורה שלי. <b>אני אראה לו שחלק מהשאלות הגדולות הן בכלל לא שאלות.</b>", "Russell was my teacher. <b>I'll show him that some of the big questions aren't questions at all.</b>"),
        L("wittgenstein", "השלימו את המשפט: הצלחה היא...", "Finish the sentence: success is..."),
        { ask: "success", options: "success", write: true, then: {
          "0": [ L("wittgenstein", "מעניין.", "Interesting.") ],
          "1": [ L("wittgenstein", "מעניין.", "Interesting.") ],
          "2": [ L("wittgenstein", "מעניין.", "Interesting.") ],
          own: [ L("wittgenstein", "הגדרה משלכם. מעניין.", "Your own definition. Interesting.") ] } },
        L("wittgenstein", "יש לכם חבר שבטוח שהצלחה היא משהו אחר לגמרי. <b>בדיאלוג הבא נראה מי צודק.</b>", "You have a friend who's sure success is something else entirely. <b>In the next dialogue, we'll see who's right.</b>")
      ],
      lock: { he: "הצלחה היא {success}", en: "Success is {success|lc}" },
      push: { he: "ויטגנשטיין: ״כתבתם שהצלחה היא {success}. בואו נבדוק מה בדיוק אמרתם.״", en: "Wittgenstein: “You wrote that success is {success|lc}. Let's check what exactly you said.”" }
    }
  },

  /* ─── Dialogue 5 · Wittgenstein · Do We Understand What We're Talking About? ─── */
  "philosophy-1-5": {
    open: [
      L("wittgenstein", "אמרתם: <b>הצלחה היא {success}</b>.", "You said: <b>success is {success|lc}</b>."),
      L("wittgenstein", "חבר שלכם עונה: ״ממש לא, הצלחה היא {other}.״", "Your friend replies: “No way, success is {other|lc}.”"),
      L("wittgenstein", "מי צודק? <b>אולי אף אחד. בואו נגלה למה.</b>", "Who's right? <b>Maybe neither. Let's find out why.</b>")
    ],
    callback: [
      L("wittgenstein", "בהתחלה אמרתם שהצלחה היא <b>{success}</b>.", "At the start you said success is <b>{success|lc}</b>."),
      L("wittgenstein", "ועכשיו, אתם והחבר שלכם בכלל מדברים על אותו דבר?", "And now, are you and your friend even talking about the same thing?"),
      { ask: "cb5", options: "cb5", write: false, then: {
        "0": [ L("wittgenstein", "אז חצי מהוויכוח <b>נעלם.</b>", "Then half the argument <b>just disappeared.</b>") ],
        "1": [ L("wittgenstein", "אולי. אבל קודם תגדירו <b>מה זו הצלחה.</b>", "Maybe. But first, define <b>what success is.</b>") ] } }
    ],
    tease: {
      next: "philosophy-1-6",
      title: { he: "פילוסופיה כדרך חיים", en: "Philosophy as a Way of Life" },
      images: [ "./images/chibis/hooks/marcus.png" ],
      key: "jam",
      chat: [
        L("marcus", "כל זה יפה, אבל האם זה עוזר לחיות? <b>שלטתי ברומא, ויש לי תשובה.</b>", "All very nice, but does it help you live? <b>I ruled Rome, and I have an answer.</b>"),
        L("marcus", "אתם תקועים בפקק בדרך לפגישה חשובה. מה עולה בכם?", "You're stuck in traffic on the way to an important meeting. What comes up in you?"),
        { ask: "jam", options: "jam", write: true, then: {
          "0": [ L("marcus", "כנה.", "Honest.") ],
          "1": [ L("marcus", "כנה.", "Honest.") ],
          "2": [ L("marcus", "רוב האנשים לא מגיעים לזה.", "Most people never get there.") ],
          own: [ L("marcus", "כנה.", "Honest.") ] } },
        L("marcus", "בדיאלוג הבא אראה לכם <b>מה מזה באמת בשליטתכם.</b>", "In the next dialogue I'll show you <b>what part of it is truly in your control.</b>")
      ],
      lock: { he: "{jam}", en: "{jam}" },
      push: { he: "מרקוס אורליוס יודע מה עולה בכם בפקק. יש לו עצה של קיסר.", en: "Marcus Aurelius knows what comes up in you in traffic. He has an emperor's advice." }
    }
  },

  /* ─── Dialogue 6 · Marcus Aurelius · Philosophy as a Way of Life ─── */
  "philosophy-1-6": {
    open: [
      L("marcus", "בפקק עלה בכם: <b>״{jam}״</b>.", "In traffic, what came up in you was: <b>“{jam}”</b>."),
      L("marcus", "הפקק לא בשליטתכם. מה שעולה בכם, כן. <b>ואת זה אפשר לאמן.</b>", "The traffic isn't in your control. What comes up in you is. <b>And that can be trained.</b>")
    ],
    callback: [
      L("marcus", "בהתחלה אמרתם שבפקק עולה בכם <b>״{jam}״</b>.", "At the start you said that in traffic, what comes up is <b>“{jam}”</b>."),
      L("marcus", "ובפקק הבא?", "And in the next traffic jam?"),
      { ask: "cb6", options: "cb6", write: false, then: {
        "0": [ L("marcus", "כנות. <b>גם לי זה לקח שנים.</b>", "Honesty. <b>It took me years too.</b>") ],
        "1": [ L("marcus", "זה בדיוק התרגיל. <b>כל ערב, מחדש.</b>", "That's exactly the exercise. <b>Every evening, again.</b>") ] } }
    ],
    tease: {
      next: "philosophy-1-7",
      finale: true,
      title: { he: "סיום הפרק", en: "Chapter finale" },
      images: [ "./images/onb-thinkers/socrates-curious.png", "./images/chibis/hooks/plato.png", "./images/chibis/hooks/russell.png", "./images/chibis/hooks/wittgenstein.png", "./images/chibis/hooks/marcus.png" ],
      key: "truth",
      chat: [
        L("socrates", "פגשתם חמישה הוגים.", "You've met five thinkers."),
        L("marcus", "כל אחד מאיתנו היה עונה אחרת על השאלה הבאה.", "Each of us would answer the next question differently."),
        L("plato", "<b>מה חשוב יותר: לדעת את האמת, או להיות שלווים?</b>", "<b>What matters more: knowing the truth, or being at peace?</b>"),
        { ask: "truth", options: "truth", write: true, then: {
          "0": [ L("socrates", "אני איתכם.", "I'm with you.") ],
          "1": [ L("marcus", "גם אני.", "Me too.") ],
          "2": [ L("wittgenstein", "תלוי מה אתם מתכוונים ב״אמת״.", "Depends what you mean by “truth”.") ],
          own: [ L("russell", "תשובה שאף אחד מאיתנו לא נתן.", "An answer none of us gave.") ] } },
        L("socrates", "שמרנו את התשובה. <b>בסיום הפרק נחזור אליה.</b>", "We've saved your answer. <b>We'll come back to it at the end of the chapter.</b>")
      ],
      lock: { he: "{truth}", en: "{truth}" },
      push: { he: "אמת או שלווה? בחרתם ״{truth}״. סיום הפרק מחכה לכם.", en: "Truth or peace? You chose “{truth}”. The chapter finale is waiting." }
    }
  },

  /* ─── Dialogue 7 · Chapter finale (no teaser) ─── */
  "philosophy-1-7": {
    open: [
      L("socrates", "אמרתם: <b>״{truth}״</b>.", "You said: <b>“{truth}”</b>."),
      { branch: true, when: "truth", cases: {
        "0": [ L("russell", "גם אני הייתי בוחר באמת.", "I would have chosen truth too.") ],
        "1": [ L("marcus", "גם אני בחרתי בשלווה, כל ערב מחדש.", "I chose peace too, every evening anew.") ],
        "2": [ L("wittgenstein", "תלוי מה אתם מתכוונים ב״אמת״.", "Depends what you mean by “truth”.") ],
        own: [ L("plato", "תשובה שאף אחד מאיתנו לא נתן.", "An answer none of us gave.") ] } },
      L("socrates", "בואו נסכם את מה שגיליתם.", "Let's sum up what you've discovered.")
    ],
    // chapter-level callback to the value from dialogue 1
    callback: [
      L("socrates", "בתחילת הפרק בחרתם ערך: <b>״{val}״</b>.", "At the start of the chapter you picked a value: <b>“{val}”</b>."),
      { branch: true, when: "how", cases: {
        "0": [],
        "1": [ L("socrates", "ואמרתם שהוא פשוט תמיד היה שם.", "And you said it was just always there.") ] } },
      L("socrates", "ועכשיו, אחרי חמישה הוגים?", "And now, after five thinkers?"),
      { ask: "cb7", options: "cb7", write: false, then: {
        "0": [ L("socrates", "אז עכשיו הוא באמת שלכם. <b>בחרתם בו.</b>", "Then now it's truly yours. <b>You chose it.</b>") ],
        "1": [ L("socrates", "זה כל מה שרציתי מכם. <b>להמשיך לשאול.</b>", "That's all I wanted from you. <b>To keep asking.</b>") ] } }
    ]
  }
};

if (typeof window !== "undefined") { window.DIALOGUE_HOOKS = DIALOGUE_HOOKS; window.HOOK_UI = HOOK_UI; window.HOOK_OPTIONS = HOOK_OPTIONS; window.HOOK_SPEAKERS = HOOK_SPEAKERS; }
