/* Corpus · dialogue hooks v2 (chat) · psychology chapter 1 + economics chapter 1 · HE + EN
   Same format as hooks.js (philosophy). Load AFTER hooks.js: this file merges into
   DIALOGUE_HOOKS, HOOK_OPTIONS and HOOK_SPEAKERS. Answer keys are prefixed (psy_, eco_)
   so they never collide with philosophy keys. No em-dashes. Hebrew addresses the reader in the plural. */

(function () {
const L = (s, he, en) => ({ s, he, en });
const SP = {
  wundt:     { he: "וונדט",      en: "Wundt",     chibi: "./images/chibis/hooks/wundt.png" },
  james:     { he: "ג׳יימס",     en: "James",     chibi: "./images/chibis/hooks/james.png" },
  freud:     { he: "פרויד",      en: "Freud",     chibi: "./images/chibis/hooks/freud.png" },
  jung:      { he: "יונג",       en: "Jung",      chibi: "./images/chibis/hooks/jung.png" },
  skinner:   { he: "סקינר",      en: "Skinner",   chibi: "./images/chibis/hooks/skinner.png" },
  rogers:    { he: "רוג׳רס",     en: "Rogers",    chibi: "./images/chibis/hooks/rogers.png" },
  samuelson: { he: "סמואלסון",   en: "Samuelson", chibi: "./images/chibis/hooks/samuelson.png" },
  smith:     { he: "אדם סמית",   en: "Adam Smith", chibi: "./images/chibis/hooks/smith.png" },
  marx:      { he: "מרקס",       en: "Marx",      chibi: "./images/chibis/hooks/marx.png" },
  keynes:    { he: "קיינס",      en: "Keynes",    chibi: "./images/chibis/hooks/keynes.png" },
  friedman:  { he: "פרידמן",     en: "Friedman",  chibi: "./images/chibis/hooks/friedman.png" },
  sen:       { he: "סן",         en: "Sen",       chibi: "./images/chibis/hooks/sen.png" }
};
// O(he, en) returns {he, en}. Options can carry an optional 3rd arg
// { lean: { thinkerId: +1|-1, ... }, why: { he, en } }. `lean` is used by
// computeThinkerMatch to score which thinker the user leans toward; `why`
// is the user-side one-liner shown on the match-reasons screen. Hebrew
// why lines are gender-neutral (past tense 1st-sing or nominal phrases).
const O = (he, en, opts) => ({ he, en, ...(opts || {}) });
const OPT = {
  /* psychology — options with lean/why feed computeThinkerMatch. Jung is
     not reachable as a first match yet: his only tagged touches are
     psy_measure A (anti-Jung) and psy_cb4 (A or B), so his max score tops
     out at 50% of the shrunk gate. When Jung gets `match` content, add
     Jung-separating tags on more asks. */
  psy_measure: [
    O("כן, כמו כל דבר אחר", "Yes, like anything else",
      { lean: { wundt: +1, freud: -1, jung: -1, rogers: -1 },
        why: { he: "אפשר לחקור רגשות.", en: "Feelings can be studied." } }),
    O("לא, הנפש לא ניתנת למדידה", "No, the mind can't be measured",
      { lean: { wundt: -1, james: +1, freud: +1 },
        why: { he: "חלק מהדברים חומקים מהמעבדה.", en: "Some things escape the lab." } }),
    O("רק חלק ממנה", "Only part of it")
  ],
  psy_stream: [
    O("מחשבה אחת ברורה", "One clear thought",
      { lean: { wundt: +1, james: -1 },
        why: { he: "מחשבות מגיעות אחת-אחת.", en: "Thoughts come one at a time." } }),
    O("כמה דברים בבת אחת", "Several things at once",
      { lean: { james: +1, wundt: -1 },
        why: { he: "הראש שלי נהר, לא אטומים.", en: "My mind is a river, not atoms." } }),
    O("קשה להגיד, זה כל הזמן משתנה", "Hard to say, it keeps changing",
      { lean: { james: +1, wundt: -1 },
        why: { he: "זה זורם מהר מדי לתייג.", en: "It moves too fast to label." } })
  ],
  psy_aware: [
    O("כולה, חשבתי על הכל", "All of it, I thought it through",
      { lean: { freud: -1, wundt: +1 },
        why: { he: "החלטתי בידיעה מלאה.", en: "I know what I'm doing." } }),
    O("רובה", "Most of it"),
    O("בכנות, אין לי מושג", "Honestly, no idea",
      { lean: { freud: +1 },
        why: { he: "לא לגמרי ברור לי למה עשיתי את זה.", en: "I don't fully know why I did it." } })
  ],
  // psy_story: untagged on purpose. Every option is Jung-aligned by design,
  // so a lean would just give Jung a free touch every time. psy_cb4 already
  // separates Jung from Freud.
  psy_story:   [ O("גיבור שיוצא למסע", "A hero who sets out on a journey"), O("חלש שמנצח חזק", "The weak beating the strong"), O("מישהו שמוצא את עצמו", "Someone who finds themselves") ],
  psy_phone: [
    O("כמה פעמים", "A few times"),
    O("הרבה", "A lot",
      { lean: { skinner: +1 },
        why: { he: "היד שלי נשלחת לשם מעצמה.", en: "My hand reaches without me asking." } }),
    O("אין לי מושג", "No idea")
  ],
  // psy_told: untagged. Options A and C are both Rogers-aligned (conditions
  // of worth vs rare self-direction), so tagging gives Rogers a free touch
  // either way. psy_cb6 separates self-listening from listening to others.
  psy_told:    [ O("כן, הרבה פעמים", "Yes, many times"), O("פה ושם", "Here and there"), O("לא, תמיד בחרתי לבד", "No, I always chose for myself") ],
  psy_drive: [
    O("מה שבתוכי", "What's inside me",
      { lean: { freud: +1, rogers: +1, james: +1, skinner: -1 },
        why: { he: "מה שחשוב מתחיל מבפנים.", en: "What matters starts inside." } }),
    O("מה שסביבי", "What's around me",
      { lean: { skinner: +1, freud: -1, rogers: -1, james: -1 },
        why: { he: "העולם מעצב אותי.", en: "My world shapes me." } }),
    O("שניהם", "Both")
  ],
  psy_cb1: [ O("עדיין אותה תשובה", "Same answer"), O("שיניתי דעה", "I changed my mind") ],
  psy_cb2: [
    O("נהר", "A river",
      { lean: { james: +1, wundt: -1 },
        why: { he: "הוא זורם, לא נעצר.", en: "It flows, it doesn't stop." } }),
    O("עדיין רכבת", "Still a train",
      { lean: { wundt: +1, james: -1 },
        why: { he: "המחשבות שלי עוצרות בתחנות.", en: "I think in stations." } })
  ],
  psy_cb3: [
    O("אותה תשובה", "Same answer",
      { lean: { freud: -1 },
        why: { he: "רובי עדיין באור.", en: "Most of me is still in the light." } }),
    O("כנראה פחות מודעת ממה שחשבתי", "Probably less conscious than I thought",
      { lean: { freud: +1 },
        why: { he: "יש עוד מתחת למים.", en: "There's more under the water." } })
  ],
  psy_cb4: [
    O("שלי", "Mine",
      { lean: { freud: +1, jung: -1 },
        why: { he: "הסיפור שלי בא ממני.", en: "My story came from me." } }),
    O("של כולם", "Everyone's",
      { lean: { jung: +1, freud: -1 },
        why: { he: "כולנו חולקים את הסיפורים האלה.", en: "We share these stories." } })
  ],
  psy_cb5: [
    O("אני", "Me",
      { lean: { skinner: -1, rogers: +1 },
        why: { he: "אני בחרתי, לא הצליל.", en: "I chose, not the ping." } }),
    O("כנראה החיזוק", "Probably the reinforcement",
      { lean: { skinner: +1, rogers: -1 },
        why: { he: "הגמול הזיז לי את היד.", en: "The reward moved my hand." } })
  ],
  psy_cb6: [
    O("לעצמי", "Myself",
      { lean: { rogers: +1 },
        why: { he: "הקול שלי נשמע לי חזק יותר עכשיו.", en: "I hear my own voice more now." } }),
    O("עדיין לאחרים", "Still others",
      { lean: { rogers: -1 },
        why: { he: "קולות אחרים עדיין מובילים.", en: "Other voices still lead." } })
  ],
  psy_cb7: [ O("אותה תשובה", "Same answer"), O("אני רואה את זה אחרת עכשיו", "I see it differently now") ],
  /* economics — TODO: tag lean + why on each option. Pending review with partner.
     Example shape: O("...", "...", { lean: { smith: +1, marx: -1 }, why: { he, en } }). */
  eco_scarce:  [ O("כסף", "Money"), O("זמן", "Time"), O("אנרגיה", "Energy") ],
  eco_baker:   [ O("לשרת את השכונה", "To serve the neighborhood"), O("להתפרנס", "To make a living"), O("שניהם", "Both") ],
  eco_quit:    [ O("כן, בקלות", "Yes, easily"), O("רק אם יש לי חסכונות", "Only if I have savings"), O("לא באמת", "Not really") ],
  eco_crisis:  [ O("מחכים שהשוק יתקן את עצמו", "Wait for the market to fix itself"), O("המדינה צריכה להוציא כסף", "The state should spend money"), O("חוסכים כמה שיותר", "Save as much as possible") ],
  eco_danger:  [ O("יותר מדי מדינה", "Too much state"), O("יותר מדי שוק", "Too much market"), O("תלוי", "It depends") ],
  eco_same:    [ O("כן, אותו כסף", "Yes, same money"), O("לא בהכרח", "Not necessarily"), O("תלוי איפה הם גרים", "Depends where they live") ],
  eco_value:   [ O("חירות", "Freedom"), O("שוויון", "Equality"), O("יציבות", "Stability") ],
  eco_cb1: [ O("עדיין אותו דבר", "Still the same"), O("שיניתי דעה", "I changed my mind") ],
  eco_cb2: [ O("כן, בתנאים מסוימים", "Yes, under certain conditions"), O("לא משוכנעים", "Not convinced") ],
  eco_cb3: [ O("כן, ברוב המקרים", "Yes, mostly"), O("לא תמיד", "Not always") ],
  eco_cb4: [ O("אותה תשובה", "Same answer"), O("הייתי עונה אחרת", "I'd answer differently") ],
  eco_cb5: [ O("כן", "Yes"), O("לא מספיק", "Not enough") ],
  eco_cb6: [ O("מה אנשים יכולים לעשות", "What people can actually do"), O("עדיין GDP", "Still GDP") ],
  eco_cb7: [ O("אותו דבר", "The same"), O("אחשוב פעמיים על כל ויתור", "I'll think twice about every trade-off") ]
};
const ASK = (key, then, write = true) => ({ ask: key, options: key, write, then });
const BR = (key, cases) => ({ branch: true, when: key, cases });
const CH = "./images/chibis/hooks/";

const H = {

/* ════════════════ PSYCHOLOGY · CHAPTER 1 ════════════════ */
"psychology-1-1": {
  open: [
    L("wundt", "לייפציג, 1879. אני עומד להקים את המעבדה הראשונה בעולם לחקר הנפש.", "Leipzig, 1879. I'm about to open the world's first laboratory for studying the mind."),
    L("wundt", "שאלה אחת לפני שמתחילים: <b>אפשר למדוד את הנפש?</b>", "One question before we start: <b>can the mind be measured?</b>"),
    ASK("psy_measure", {
      "0": [ L("wundt", "אתם חושבים כמוני. <b>תכף תראו איך ניסיתי.</b>", "You think like me. <b>You're about to see how I tried.</b>") ],
      "1": [ L("wundt", "זה בדיוק מה שכולם אמרו לי. <b>תכף תראו למה לא הקשבתי.</b>", "That's exactly what everyone told me. <b>You're about to see why I didn't listen.</b>") ],
      "2": [ L("wundt", "תשובה זהירה. <b>אולי זהירה מדי, אולי בדיוק נכונה.</b>", "A careful answer. <b>Maybe too careful, maybe exactly right.</b>") ],
      own: [ L("wundt", "מעניין. <b>בואו נבדוק את זה במעבדה.</b>", "Interesting. <b>Let's test it in the lab.</b>") ] })
  ],
  callback: [
    L("wundt", "בהתחלה עניתם: <b>״{psy_measure}״</b>.", "At the start you answered: <b>“{psy_measure}”</b>."),
    L("wundt", "ועכשיו, כשאתם יודעים שהשיטה שלי נכשלה, אבל הרעיון ניצח?", "And now that you know my method failed, but the idea won?"),
    ASK("psy_cb1", {
      "0": [ L("wundt", "אז אתם כבר חושבים כמו פסיכולוגים.", "Then you already think like a psychologist.") ],
      "1": [ L("wundt", "בדיוק ככה עובד מדע. <b>בודקים, ומשנים דעה.</b>", "That's exactly how science works. <b>You test, and you change your mind.</b>") ] }, false)
  ],
  tease: {
    next: "psychology-1-2", title: O("התודעה זורמת, היא לא נשברת", "Consciousness Flows, It Doesn't Break"), images: [ CH + "james.png" ], key: "psy_stream",
    chat: [
      L("wundt", "בדיאלוג הבא, אמריקאי אחד יגיד שכל מה שעשיתי במעבדה הוא טעות.", "In the next dialogue, an American will say everything I did in the lab was a mistake."),
      L("james", "נסו משהו: <b>מה עובר לכם בראש ממש עכשיו?</b>", "Try something: <b>what's going through your head right now?</b>"),
      ASK("psy_stream", {
        "0": [ L("james", "אחת? <b>תבדקו שוב בעוד שנייה.</b>", "Just one? <b>Check again in a second.</b>") ],
        "1": [ L("james", "בדיוק. <b>זה מה שוונדט לא הצליח למדוד.</b>", "Exactly. <b>That's what Wundt couldn't measure.</b>") ],
        "2": [ L("james", "תיארתם את הרעיון שלי <b>לפני ששמעתם אותו.</b>", "You just described my idea <b>before hearing it.</b>") ],
        own: [ L("james", "זה בדיוק החומר שאני עובד איתו.", "That's exactly the material I work with.") ] }),
      L("james", "שמרתי את התשובה. <b>בדיאלוג הבא נראה למה היא חשובה.</b>", "I've saved your answer. <b>In the next dialogue, we'll see why it matters.</b>")
    ],
    lock: O("{psy_stream}", "{psy_stream}"),
    push: O("ויליאם ג׳יימס קרא מה עבר לכם בראש: ״{psy_stream}״. יש לו מה להגיד על זה.", "William James read what was going through your head: “{psy_stream}”. He has something to say about it.")
  }
},
"psychology-1-2": {
  open: [
    L("james", "שאלתי מה עובר לכם בראש. עניתם: <b>״{psy_stream}״</b>.", "I asked what was going through your head. You answered: <b>“{psy_stream}”</b>."),
    BR("psy_stream", {
      "0": [ L("james", "וונדט היה שמח. <b>אני חושב שזה לא כל הסיפור.</b>", "Wundt would be pleased. <b>I don't think that's the whole story.</b>") ],
      "1": [ L("james", "<b>זה זרם, לא אטומים.</b>", "<b>That's a stream, not atoms.</b>") ],
      "2": [ L("james", "משתנה כל הזמן. <b>זה בדיוק מה שאני קורא לו זרם.</b>", "Always changing. <b>That's exactly what I call a stream.</b>") ],
      own: [ L("james", "תשובה משלכם. <b>נראה אם וונדט היה מצליח לפרק אותה.</b>", "Your own answer. <b>Let's see if Wundt could break it apart.</b>") ] }),
    L("james", "בואו נתחיל.", "Let's begin.")
  ],
  callback: [
    L("james", "בהתחלה עניתם: <b>״{psy_stream}״</b>.", "At the start you answered: <b>“{psy_stream}”</b>."),
    L("james", "ועכשיו? <b>התודעה שלכם היא רכבת או נהר?</b>", "And now? <b>Is your consciousness a train or a river?</b>"),
    ASK("psy_cb2", {
      "0": [ L("james", "ברוכים הבאים לזרם.", "Welcome to the stream.") ],
      "1": [ L("james", "וונדט היה מרוצה. <b>ומדעי המוח אולי ייתנו לו קצת צדק.</b>", "Wundt would be pleased. <b>And neuroscience might prove him a little right.</b>") ] }, false)
  ],
  tease: {
    next: "psychology-1-3", title: O("רוב הנפש חבויה מתחת לפני המים", "Most of the Mind Lies Beneath the Surface"), images: [ CH + "freud.png" ], key: "psy_aware",
    chat: [
      L("james", "בדיאלוג הבא, רופא מווינה יגיד שרוב מה שקורה בנפש בכלל לא מגיע לזרם.", "In the next dialogue, a doctor from Vienna will say most of the mind never reaches the stream at all."),
      L("freud", "חשבו על החלטה גדולה שקיבלתם.", "Think of a big decision you made."),
      L("freud", "<b>כמה ממנה הייתה מודעת?</b>", "<b>How much of it was conscious?</b>"),
      ASK("psy_aware", {
        "0": [ L("freud", "כולה? <b>זה מה שכולם אומרים.</b>", "All of it? <b>That's what everyone says.</b>") ],
        "1": [ L("freud", "רובה. <b>נבדוק.</b>", "Most of it. <b>We'll see.</b>") ],
        "2": [ L("freud", "כנות נדירה. <b>זו התחלה טובה.</b>", "Rare honesty. <b>That's a good start.</b>") ],
        own: [ L("freud", "מעניין. <b>ומה מתחת לזה?</b>", "Interesting. <b>And what's beneath that?</b>") ] }),
      L("freud", "שמרתי. <b>בדיאלוג הבא נראה מה מסתתר מתחת למים.</b>", "Saved. <b>In the next dialogue, we'll see what's hiding under the water.</b>")
    ],
    lock: O("{psy_aware}", "{psy_aware}"),
    push: O("פרויד קרא את התשובה שלכם: ״{psy_aware}״. הוא חושב שיש מתחת לזה עוד.", "Freud read your answer: “{psy_aware}”. He thinks there's more beneath it.")
  }
},
"psychology-1-3": {
  open: [
    L("freud", "שאלתי כמה מההחלטה שלכם הייתה מודעת. עניתם: <b>״{psy_aware}״</b>.", "I asked how much of your decision was conscious. You answered: <b>“{psy_aware}”</b>."),
    BR("psy_aware", {
      "0": [ L("freud", "אם כך, אתם האדם הראשון שפגשתי <b>שהקרחון שלו כולו מעל המים.</b>", "Then you're the first person I've met <b>whose iceberg is entirely above water.</b>") ],
      "1": [ L("freud", "<b>ומה עם החלק שלא?</b>", "<b>And the part that wasn't?</b>") ],
      "2": [ L("freud", "זו התשובה הכי פרוידיאנית ששמעתי.", "That's the most Freudian answer I've heard.") ],
      own: [ L("freud", "תשובה שלכם. <b>בואו נראה מה מתחתיה.</b>", "Your own answer. <b>Let's see what's beneath it.</b>") ] }),
    L("freud", "בואו נצלול.", "Let's dive in.")
  ],
  callback: [
    L("freud", "בהתחלה עניתם: <b>״{psy_aware}״</b>.", "At the start you answered: <b>“{psy_aware}”</b>."),
    L("freud", "ועכשיו, אחרי הקרחון?", "And now, after the iceberg?"),
    ASK("psy_cb3", {
      "0": [ L("freud", "אולי. <b>או שהלא-מודע פשוט טוב מאוד בעבודה שלו.</b>", "Maybe. <b>Or the unconscious is just very good at its job.</b>") ],
      "1": [ L("freud", "ברוכים הבאים לפסיכואנליזה.", "Welcome to psychoanalysis.") ] }, false)
  ],
  tease: {
    next: "psychology-1-4", title: O("הלא-מודע המשותף", "The Shared Unconscious"), images: [ CH + "jung.png" ], key: "psy_story",
    chat: [
      L("freud", "התלמיד האהוב שלי, יונג, עומד לחלוק עליי.", "My favorite student, Jung, is about to break with me."),
      L("jung", "חשבו על סיפור שתמיד עובד עליכם.", "Think of a kind of story that always gets you."),
      ASK("psy_story", {
        "0": [ L("jung", "הגיבור. <b>הוא היה כאן הרבה לפני כל סרט.</b>", "The hero. <b>He was here long before any movie.</b>") ],
        "1": [ L("jung", "דוד וגוליית. <b>סיפור בן אלפי שנים.</b>", "David and Goliath. <b>A story thousands of years old.</b>") ],
        "2": [ L("jung", "זה המסע שאני קורא לו אינדיבידואציה.", "That's the journey I call individuation.") ],
        own: [ L("jung", "סיפור משלכם. <b>בואו נראה כמה הוא באמת שלכם.</b>", "Your own story. <b>Let's see how much of it is really yours.</b>") ] }),
      L("jung", "בדיאלוג הבא אראה לכם <b>למה הוא עובד על כולם.</b>", "In the next dialogue I'll show you <b>why it works on everyone.</b>")
    ],
    lock: O("{psy_story}", "{psy_story}"),
    push: O("יונג קרא את הסיפור שלכם: ״{psy_story}״. הוא יודע למה הוא עובד עליכם.", "Jung read your story: “{psy_story}”. He knows why it works on you.")
  }
},
"psychology-1-4": {
  open: [
    L("jung", "אמרתם שהסיפור שתמיד עובד עליכם הוא: <b>״{psy_story}״</b>.", "You said the story that always gets you is: <b>“{psy_story}”</b>."),
    L("jung", "פרויד היה אומר שזה מהילדות שלכם. <b>אני חושב שזה ישן בהרבה.</b>", "Freud would say it comes from your childhood. <b>I think it's much older.</b>")
  ],
  callback: [
    L("jung", "בהתחלה בחרתם: <b>״{psy_story}״</b>.", "At the start you picked: <b>“{psy_story}”</b>."),
    L("jung", "ועכשיו, הסיפור הזה שלכם, או של כל האנושות?", "And now, is that story yours, or all of humanity's?"),
    ASK("psy_cb4", {
      "0": [ L("jung", "אולי. <b>אבל כולם מזהים אותו.</b>", "Maybe. <b>But everyone recognizes it.</b>") ],
      "1": [ L("jung", "אז פגשתם את הלא-מודע הקולקטיבי.", "Then you've met the collective unconscious.") ] }, false)
  ],
  tease: {
    next: "psychology-1-5", title: O("תשכחו מהנפש. תסתכלו על ההתנהגות", "Forget the Mind. Look at Behavior"), images: [ CH + "skinner.png" ], key: "psy_phone",
    chat: [
      L("skinner", "ארכיטיפים, לא-מודע. <b>כל זה ספקולציה.</b>", "Archetypes, the unconscious. <b>All speculation.</b>"),
      L("skinner", "אני מאמין רק במה שאפשר לראות. <b>כמה פעמים פתחתם את הטלפון היום בלי לתכנן?</b>", "I only believe what can be observed. <b>How many times did you open your phone today without planning to?</b>"),
      ASK("psy_phone", {
        "0": [ L("skinner", "תספרו מחר. <b>ותופתעו.</b>", "Count tomorrow. <b>You'll be surprised.</b>") ],
        "1": [ L("skinner", "כנות. <b>ואני יודע בדיוק למה.</b>", "Honest. <b>And I know exactly why.</b>") ],
        "2": [ L("skinner", "בדיוק. <b>ההתנהגות קורית בלי לשאול אתכם.</b>", "Exactly. <b>The behavior happens without asking you.</b>") ],
        own: [ L("skinner", "נרשם.", "Noted.") ] }),
      L("skinner", "בדיאלוג הבא אראה לכם <b>מי באמת מחליט מתי אתם פותחים אותו.</b>", "In the next dialogue I'll show you <b>who really decides when you open it.</b>")
    ],
    lock: O("{psy_phone}", "{psy_phone}"),
    push: O("סקינר יודע כמה פעמים פתחתם את הטלפון היום. הוא יודע גם למה.", "Skinner knows how many times you opened your phone today. He also knows why.")
  }
},
"psychology-1-5": {
  open: [
    L("skinner", "שאלתי כמה פעמים פתחתם את הטלפון היום. עניתם: <b>״{psy_phone}״</b>.", "I asked how many times you opened your phone today. You answered: <b>“{psy_phone}”</b>."),
    L("skinner", "אני לא צריך לדעת מה חשבתם. <b>מספיק לי לדעת מה קיבלתם בכל פעם.</b>", "I don't need to know what you were thinking. <b>I only need to know what you got each time.</b>")
  ],
  callback: [
    L("skinner", "בהתחלה עניתם: <b>״{psy_phone}״</b>.", "At the start you answered: <b>“{psy_phone}”</b>."),
    L("skinner", "ועכשיו, מי החליט לפתוח: אתם, או החיזוק?", "And now, who decided to open it: you, or the reinforcement?"),
    ASK("psy_cb5", {
      "0": [ L("skinner", "אז בפעם הבאה, <b>תספרו.</b>", "Then next time, <b>count.</b>") ],
      "1": [ L("skinner", "ברוכים הבאים לקופסה שלי.", "Welcome to my box.") ] }, false)
  ],
  tease: {
    next: "psychology-1-6", title: O("לכל אדם יש חוכמה משלו", "Everyone Has Their Own Wisdom"), images: [ CH + "rogers.png" ], key: "psy_told",
    chat: [
      L("rogers", "סקינר רואה בכם מכונה. <b>אני רואה בכם אדם.</b>", "Skinner sees you as a machine. <b>I see you as a person.</b>"),
      L("rogers", "מישהו אמר לכם פעם <b>מה אתם צריכים להיות?</b>", "Has anyone ever told you <b>what you should be?</b>"),
      ASK("psy_told", {
        "0": [ L("rogers", "אז אולי למדתם להקשיב להם <b>יותר מלעצמכם.</b>", "Then maybe you learned to listen to them <b>more than to yourself.</b>") ],
        "1": [ L("rogers", "רובנו גדלנו ככה.", "Most of us grew up that way.") ],
        "2": [ L("rogers", "נדיר. <b>אני רוצה לשמוע איך.</b>", "Rare. <b>I'd like to hear how.</b>") ],
        own: [ L("rogers", "תודה ששיתפתם.", "Thank you for sharing.") ] }),
      L("rogers", "בדיאלוג הבא <b>נקשיב רק לכם.</b>", "In the next dialogue, <b>we'll listen only to you.</b>")
    ],
    lock: O("{psy_told}", "{psy_told}"),
    push: O("קרל רוג׳רס קרא מה כתבתם: ״{psy_told}״. הוא רוצה רק להקשיב.", "Carl Rogers read what you wrote: “{psy_told}”. He only wants to listen.")
  }
},
"psychology-1-6": {
  open: [
    L("rogers", "אמרתם: <b>״{psy_told}״</b>.", "You said: <b>“{psy_told}”</b>."),
    L("rogers", "אני לא הולך לפרש את זה, ולא לתקן את זה. <b>רק להקשיב.</b>", "I'm not going to interpret that, or fix it. <b>Just listen.</b>")
  ],
  callback: [
    L("rogers", "בהתחלה אמרתם: <b>״{psy_told}״</b>.", "At the start you said: <b>“{psy_told}”</b>."),
    L("rogers", "ועכשיו, למי אתם מקשיבים יותר?", "And now, who do you listen to more?"),
    ASK("psy_cb6", {
      "0": [ L("rogers", "זה כל מה שקיוויתי.", "That's all I hoped for.") ],
      "1": [ L("rogers", "זה בסדר. <b>צמיחה לוקחת זמן.</b>", "That's okay. <b>Growth takes time.</b>") ] }, false)
  ],
  tease: {
    next: "psychology-1-7", finale: true, title: O("סיום הפרק", "Chapter finale"),
    images: [ CH + "wundt.png", CH + "james.png", CH + "freud.png", CH + "jung.png", CH + "skinner.png", CH + "rogers.png" ], key: "psy_drive",
    chat: [
      L("james", "פגשתם שישה הוגים.", "You've met six thinkers."),
      L("freud", "כל אחד מאיתנו רואה בכם משהו אחר.", "Each of us sees something different in you."),
      L("rogers", "<b>מה מניע אתכם יותר: מה שבתוככם, או מה שסביבכם?</b>", "<b>What drives you more: what's inside you, or what's around you?</b>"),
      ASK("psy_drive", {
        "0": [ L("freud", "אני איתכם. <b>רק שרובו לא מודע.</b>", "I'm with you. <b>Except most of it is unconscious.</b>") ],
        "1": [ L("skinner", "סוף סוף.", "Finally.") ],
        "2": [ L("rogers", "תשובה של מי שמקשיב לעצמו.", "The answer of someone who listens to themselves.") ],
        own: [ L("jung", "תשובה שאף אחד מאיתנו לא נתן.", "An answer none of us gave.") ] }),
      L("james", "שמרנו. <b>בסיום הפרק נחזור לזה.</b>", "Saved. <b>We'll come back to it at the end of the chapter.</b>")
    ],
    lock: O("{psy_drive}", "{psy_drive}"),
    push: O("מבפנים או מבחוץ? בחרתם ״{psy_drive}״. סיום הפרק מחכה לכם.", "Inside or outside? You chose “{psy_drive}”. The chapter finale is waiting.")
  }
},
"psychology-1-7": {
  open: [
    L("james", "בחרתם: <b>״{psy_drive}״</b>.", "You chose: <b>“{psy_drive}”</b>."),
    BR("psy_drive", {
      "0": [ L("freud", "גם אני חושב ככה.", "I think so too.") ],
      "1": [ L("skinner", "סוף סוף מישהו מסכים איתי.", "Finally, someone agrees with me.") ],
      "2": [ L("rogers", "תשובה של מי שמקשיב לעצמו.", "The answer of someone who listens to themselves.") ],
      own: [ L("jung", "תשובה שאף אחד מאיתנו לא נתן.", "An answer none of us gave.") ] }),
    L("james", "בואו נסכם את מה שגיליתם.", "Let's sum up what you've discovered.")
  ],
  callback: [
    L("wundt", "בתחילת הפרק שאלתי אם אפשר למדוד את הנפש. עניתם: <b>״{psy_measure}״</b>.", "At the start of the chapter I asked if the mind can be measured. You answered: <b>“{psy_measure}”</b>."),
    L("wundt", "ועכשיו, אחרי שישה הוגים?", "And now, after six thinkers?"),
    ASK("psy_cb7", {
      "0": [ L("wundt", "אז בחרתם בה. <b>אחרי בדיקה.</b>", "Then you chose it. <b>After testing it.</b>") ],
      "1": [ L("rogers", "זה כל הפרק. <b>אין תשובה אחת.</b>", "That's the whole chapter. <b>There's no single answer.</b>") ] }, false)
  ]
},

/* ════════════════ ECONOMICS · CHAPTER 1 ════════════════ */
"economics-1-1": {
  open: [
    L("samuelson", "כלכלה היא לא כסף. <b>היא בחירה תחת מחסור.</b>", "Economics isn't about money. <b>It's about choice under scarcity.</b>"),
    L("samuelson", "<b>מה המשאב שהכי חסר לכם?</b>", "<b>What resource are you shortest on?</b>"),
    ASK("eco_scarce", {
      "0": [ L("samuelson", "כמו כמעט כולם. <b>תכף תראו שזה לא כל הסיפור.</b>", "Like almost everyone. <b>You'll soon see that's not the whole story.</b>") ],
      "1": [ L("samuelson", "זמן. <b>המשאב היחיד שגם מיליארדר לא יכול לקנות.</b>", "Time. <b>The one resource even a billionaire can't buy.</b>") ],
      "2": [ L("samuelson", "אנרגיה. <b>וכל ״כן״ שלכם הוא גם ״לא״.</b>", "Energy. <b>And every “yes” of yours is also a “no”.</b>") ],
      own: [ L("samuelson", "מעניין. <b>גם על זה חלה הכלכלה.</b>", "Interesting. <b>Economics applies to that too.</b>") ] })
  ],
  callback: [
    L("samuelson", "בהתחלה אמרתם שהכי חסר לכם: <b>״{eco_scarce}״</b>.", "At the start you said you're shortest on: <b>“{eco_scarce}”</b>."),
    L("samuelson", "ועכשיו, כשאתם יודעים שכל ״כן״ הוא גם ״לא״?", "And now that you know every “yes” is also a “no”?"),
    ASK("eco_cb1", {
      "0": [ L("samuelson", "אז אתם יודעים בדיוק מה עולה לכם הכי הרבה.", "Then you know exactly what costs you the most.") ],
      "1": [ L("samuelson", "בדיוק ככה חושב כלכלן.", "That's exactly how an economist thinks.") ] }, false)
  ],
  tease: {
    next: "economics-1-2", title: O("הסדר שאף אחד לא תכנן", "The Order No One Planned"), images: [ CH + "smith.png" ], key: "eco_baker",
    chat: [
      L("samuelson", "בדיאלוג הבא, פילוסוף סקוטי יסביר איך עיר שלמה מקבלת לחם בלי שאף אחד תכנן את זה.", "In the next dialogue, a Scottish philosopher will explain how a whole city gets its bread without anyone planning it."),
      L("smith", "שאלה: <b>האופה שלכם קם בבוקר כדי...</b>", "A question: <b>your baker gets up in the morning to...</b>"),
      ASK("eco_baker", {
        "0": [ L("smith", "נחמד. <b>אבל לא על זה הייתי בונה.</b>", "Lovely. <b>But I wouldn't build on that.</b>") ],
        "1": [ L("smith", "בדיוק. <b>ובכל זאת, הוא משרת אתכם.</b>", "Exactly. <b>And yet, he serves you.</b>") ],
        "2": [ L("smith", "תשובה של מי שקרא גם את הספר השני שלי.", "The answer of someone who's read my other book too.") ],
        own: [ L("smith", "מעניין.", "Interesting.") ] }),
      L("smith", "בדיאלוג הבא אראה לכם <b>את היד הנעלמה.</b>", "In the next dialogue I'll show you <b>the invisible hand.</b>")
    ],
    lock: O("{eco_baker}", "{eco_baker}"),
    push: O("אדם סמית קרא את התשובה שלכם על האופה: ״{eco_baker}״. יש לו מה להגיד על זה.", "Adam Smith read your answer about the baker: “{eco_baker}”. He has something to say about it.")
  }
},
"economics-1-2": {
  open: [
    L("smith", "שאלתי למה האופה קם בבוקר. עניתם: <b>״{eco_baker}״</b>.", "I asked why the baker gets up in the morning. You answered: <b>“{eco_baker}”</b>."),
    BR("eco_baker", {
      "0": [ L("smith", "נחמד. <b>אבל לא על זה הייתי בונה עיר.</b>", "Lovely. <b>But I wouldn't build a city on it.</b>") ],
      "1": [ L("smith", "בדיוק. <b>ותכף תראו למה זה טוב לכם.</b>", "Exactly. <b>And you'll soon see why that's good for you.</b>") ],
      "2": [ L("smith", "אתם צודקים יותר ממה שרוב הקוראים שלי הבינו.", "You're more right than most of my readers understood.") ],
      own: [ L("smith", "תשובה משלכם. <b>בואו נבדוק אותה בשוק.</b>", "Your own answer. <b>Let's test it in the market.</b>") ] }),
    L("smith", "בואו נצא לשוק.", "Let's go to the market.")
  ],
  callback: [
    L("smith", "בהתחלה עניתם: <b>״{eco_baker}״</b>.", "At the start you answered: <b>“{eco_baker}”</b>."),
    L("smith", "ועכשיו, <b>אינטרס עצמי טוב לחברה?</b>", "And now, <b>is self-interest good for society?</b>"),
    ASK("eco_cb2", {
      "0": [ L("smith", "בדיוק. <b>צדק, תחרות וחירות.</b>", "Exactly. <b>Justice, competition and freedom.</b>") ],
      "1": [ L("smith", "גם מרקס לא. <b>תכף תפגשו אותו.</b>", "Neither was Marx. <b>You're about to meet him.</b>") ] }, false)
  ],
  tease: {
    next: "economics-1-3", title: O("מה שסמית לא ראה", "What Smith Didn't See"), images: [ CH + "marx.png" ], key: "eco_quit",
    chat: [
      L("marx", "סמית ראה אופה ולקוח. <b>אני ראיתי ילדים בני 8 במפעלים.</b>", "Smith saw a baker and a customer. <b>I saw 8-year-olds in factories.</b>"),
      L("marx", "<b>אתם יכולים להתפטר מחר בבוקר?</b>", "<b>Could you quit your job tomorrow morning?</b>"),
      ASK("eco_quit", {
        "0": [ L("marx", "אז אתם חופשיים. <b>רוב העולם לא.</b>", "Then you're free. <b>Most of the world isn't.</b>") ],
        "1": [ L("marx", "בדיוק. <b>החופש שלכם תלוי בחשבון הבנק.</b>", "Exactly. <b>Your freedom depends on your bank account.</b>") ],
        "2": [ L("marx", "אז החופש שלכם לעזוב <b>קיים רק על הנייר.</b>", "Then your freedom to leave <b>exists only on paper.</b>") ],
        own: [ L("marx", "מעניין.", "Interesting.") ] }),
      L("marx", "בדיאלוג הבא <b>נדבר על מי באמת חופשי בשוק.</b>", "In the next dialogue <b>we'll talk about who's really free in the market.</b>")
    ],
    lock: O("{eco_quit}", "{eco_quit}"),
    push: O("מרקס קרא את התשובה שלכם: ״{eco_quit}״. הוא רוצה לדבר על החופש שלכם.", "Marx read your answer: “{eco_quit}”. He wants to talk about your freedom.")
  }
},
"economics-1-3": {
  open: [
    L("marx", "שאלתי אם תוכלו להתפטר מחר. עניתם: <b>״{eco_quit}״</b>.", "I asked if you could quit tomorrow. You answered: <b>“{eco_quit}”</b>."),
    L("marx", "בואו נבדוק מה זה אומר על השוק.", "Let's see what that says about the market.")
  ],
  callback: [
    L("marx", "בהתחלה עניתם: <b>״{eco_quit}״</b>.", "At the start you answered: <b>“{eco_quit}”</b>."),
    L("marx", "ועכשיו, <b>השוק הוא מיקוח בין שווים?</b>", "And now, <b>is the market a bargain between equals?</b>"),
    ASK("eco_cb3", {
      "0": [ L("marx", "סמית היה מסכים. <b>אני לא.</b>", "Smith would agree. <b>I don't.</b>") ],
      "1": [ L("marx", "זו כל התיאוריה שלי, <b>בשתי מילים.</b>", "That's my whole theory, <b>in two words.</b>") ] }, false)
  ],
  tease: {
    next: "economics-1-4", title: O("כשהשוק לא חוזר לאיזון", "When the Market Doesn't Recover"), images: [ CH + "keynes.png" ], key: "eco_crisis",
    chat: [
      L("keynes", "1929. הבורסה קורסת. <b>אחד מכל ארבעה מובטל.</b>", "1929. The stock market crashes. <b>One in four is unemployed.</b>"),
      L("keynes", "<b>מה הייתם עושים?</b>", "<b>What would you do?</b>"),
      ASK("eco_crisis", {
        "0": [ L("keynes", "כמו כל הכלכלנים בזמני. <b>זה לא עבד.</b>", "Like every economist of my day. <b>It didn't work.</b>") ],
        "1": [ L("keynes", "בדיוק מה שאני הצעתי.", "Exactly what I proposed.") ],
        "2": [ L("keynes", "הגיוני לכל אחד לבד. <b>הרסני כשכולם עושים את זה.</b>", "Sensible for one person. <b>Disastrous when everyone does it.</b>") ],
        own: [ L("keynes", "מעניין.", "Interesting.") ] }),
      L("keynes", "בדיאלוג הבא אראה לכם <b>למה בטווח הארוך כולנו מתים.</b>", "In the next dialogue I'll show you <b>why in the long run we are all dead.</b>")
    ],
    lock: O("{eco_crisis}", "{eco_crisis}"),
    push: O("קיינס קרא מה הייתם עושים במשבר: ״{eco_crisis}״. יש לו תשובה.", "Keynes read what you'd do in the crisis: “{eco_crisis}”. He has an answer.")
  }
},
"economics-1-4": {
  open: [
    L("keynes", "שאלתי מה הייתם עושים ב-1929. עניתם: <b>״{eco_crisis}״</b>.", "I asked what you'd do in 1929. You answered: <b>“{eco_crisis}”</b>."),
    BR("eco_crisis", {
      "0": [ L("keynes", "זה מה שאמרו כולם. <b>בואו נראה כמה זמן חיכו.</b>", "That's what everyone said. <b>Let's see how long they waited.</b>") ],
      "1": [ L("keynes", "אתם קיינסיאנים. <b>בואו נראה למה.</b>", "You're a Keynesian. <b>Let's see why.</b>") ],
      "2": [ L("keynes", "ואם כולם יחסכו? <b>בואו נראה מה קורה.</b>", "And if everyone saves? <b>Let's see what happens.</b>") ],
      own: [ L("keynes", "תשובה משלכם. <b>בואו נבדוק אותה מול 1929.</b>", "Your own answer. <b>Let's test it against 1929.</b>") ] })
  ],
  callback: [
    L("keynes", "בהתחלה עניתם: <b>״{eco_crisis}״</b>.", "At the start you answered: <b>“{eco_crisis}”</b>."),
    L("keynes", "ועכשיו, במשבר הבא?", "And now, in the next crisis?"),
    ASK("eco_cb4", {
      "0": [ L("keynes", "פרידמן יבדוק אתכם <b>בדיאלוג הבא.</b>", "Friedman will test you <b>in the next dialogue.</b>") ],
      "1": [ L("keynes", "טוב. <b>בדיוק על זה התווכחו הכלכלנים אחרי 1929.</b>", "Good. <b>That's exactly what economists argued about after 1929.</b>") ] }, false)
  ],
  tease: {
    next: "economics-1-5", title: O("השוק כשומר על החירות", "The Market as Guardian of Freedom"), images: [ CH + "friedman.png" ], key: "eco_danger",
    chat: [
      L("friedman", "קיינס סומך על המדינה. <b>אני פחות.</b>", "Keynes trusts the state. <b>I trust it less.</b>"),
      L("friedman", "<b>מה מסוכן יותר: יותר מדי מדינה, או יותר מדי שוק?</b>", "<b>What's more dangerous: too much state, or too much market?</b>"),
      ASK("eco_danger", {
        "0": [ L("friedman", "אנחנו נסתדר.", "We'll get along.") ],
        "1": [ L("friedman", "קיינס היה גאה בכם. <b>אני אנסה לשכנע.</b>", "Keynes would be proud. <b>I'll try to convince you.</b>") ],
        "2": [ L("friedman", "תשובה של כלכלן.", "An economist's answer.") ],
        own: [ L("friedman", "מעניין.", "Interesting.") ] }),
      L("friedman", "בדיאלוג הבא אראה לכם <b>מה הקשר בין השוק לחירות שלכם.</b>", "In the next dialogue I'll show you <b>how the market connects to your freedom.</b>")
    ],
    lock: O("{eco_danger}", "{eco_danger}"),
    push: O("מילטון פרידמן קרא את התשובה שלכם: ״{eco_danger}״. הוא רוצה לדבר על החירות שלכם.", "Milton Friedman read your answer: “{eco_danger}”. He wants to talk about your freedom.")
  }
},
"economics-1-5": {
  open: [
    L("friedman", "שאלתי מה מסוכן יותר. עניתם: <b>״{eco_danger}״</b>.", "I asked what's more dangerous. You answered: <b>“{eco_danger}”</b>."),
    L("friedman", "בואו נדבר על חירות.", "Let's talk about freedom.")
  ],
  callback: [
    L("friedman", "בהתחלה עניתם: <b>״{eco_danger}״</b>.", "At the start you answered: <b>“{eco_danger}”</b>."),
    L("friedman", "ועכשיו, <b>שוק חופשי שומר על החירות?</b>", "And now, <b>does a free market protect freedom?</b>"),
    ASK("eco_cb5", {
      "0": [ L("friedman", "אז אנחנו מסכימים.", "Then we agree.") ],
      "1": [ L("friedman", "סן יסכים איתכם. <b>תכף תפגשו אותו.</b>", "Sen would agree with you. <b>You're about to meet him.</b>") ] }, false)
  ],
  tease: {
    next: "economics-1-6", title: O("מה הכלכלה באמת מודדת?", "What Does Economics Really Measure?"), images: [ CH + "sen.png" ], key: "eco_same",
    chat: [
      L("sen", "שני אנשים מרוויחים בדיוק אותו סכום.", "Two people earn exactly the same amount."),
      L("sen", "<b>האם הם חיים באותה רמה?</b>", "<b>Do they live equally well?</b>"),
      ASK("eco_same", {
        "0": [ L("sen", "זה בדיוק מה שה-GDP חושב.", "That's exactly what GDP thinks.") ],
        "1": [ L("sen", "בדיוק. <b>כסף זה לא כל הסיפור.</b>", "Exactly. <b>Money isn't the whole story.</b>") ],
        "2": [ L("sen", "אתם כבר חושבים כמוני.", "You already think like me.") ],
        own: [ L("sen", "מעניין.", "Interesting.") ] }),
      L("sen", "בדיאלוג הבא אראה לכם <b>מה הכלכלה באמת צריכה למדוד.</b>", "In the next dialogue I'll show you <b>what economics should really measure.</b>")
    ],
    lock: O("{eco_same}", "{eco_same}"),
    push: O("אמרטיה סן קרא את התשובה שלכם: ״{eco_same}״. יש לו מה להוסיף.", "Amartya Sen read your answer: “{eco_same}”. He has something to add.")
  }
},
"economics-1-6": {
  open: [
    L("sen", "שאלתי אם שני אנשים עם אותו שכר חיים אותו דבר. עניתם: <b>״{eco_same}״</b>.", "I asked if two people with the same pay live the same. You answered: <b>“{eco_same}”</b>."),
    L("sen", "בואו נפגוש אותם.", "Let's meet them.")
  ],
  callback: [
    L("sen", "בהתחלה עניתם: <b>״{eco_same}״</b>.", "At the start you answered: <b>“{eco_same}”</b>."),
    L("sen", "ועכשיו, <b>מה הייתם מודדים?</b>", "And now, <b>what would you measure?</b>"),
    ASK("eco_cb6", {
      "0": [ L("sen", "זו בדיוק גישת היכולות.", "That's exactly the capability approach.") ],
      "1": [ L("sen", "כלי טוב. <b>רק אל תתבלבלו בינו לבין המטרה.</b>", "A good tool. <b>Just don't confuse it with the goal.</b>") ] }, false)
  ],
  tease: {
    next: "economics-1-7", finale: true, title: O("סיום הפרק", "Chapter finale"),
    images: [ CH + "samuelson.png", CH + "smith.png", CH + "marx.png", CH + "keynes.png", CH + "friedman.png", CH + "sen.png" ], key: "eco_value",
    chat: [
      L("samuelson", "פגשתם שישה כלכלנים.", "You've met six economists."),
      L("smith", "כל אחד מאיתנו היה עונה אחרת על השאלה הבאה.", "Each of us would answer the next question differently."),
      L("keynes", "<b>מה חשוב יותר בכלכלה: חירות, שוויון או יציבות?</b>", "<b>What matters most in an economy: freedom, equality or stability?</b>"),
      ASK("eco_value", {
        "0": [ L("friedman", "אני איתכם.", "I'm with you.") ],
        "1": [ L("marx", "סוף סוף.", "Finally.") ],
        "2": [ L("keynes", "בדיוק.", "Exactly.") ],
        own: [ L("sen", "תשובה שאף אחד מאיתנו לא נתן.", "An answer none of us gave.") ] }),
      L("samuelson", "שמרנו. <b>בסיום הפרק נחזור לזה.</b>", "Saved. <b>We'll come back to it at the end of the chapter.</b>")
    ],
    lock: O("{eco_value}", "{eco_value}"),
    push: O("חירות, שוויון או יציבות? בחרתם ״{eco_value}״. סיום הפרק מחכה לכם.", "Freedom, equality or stability? You chose “{eco_value}”. The chapter finale is waiting.")
  }
},
"economics-1-7": {
  open: [
    L("samuelson", "בחרתם: <b>״{eco_value}״</b>.", "You chose: <b>“{eco_value}”</b>."),
    BR("eco_value", {
      "0": [ L("friedman", "גם אני.", "Me too.") ],
      "1": [ L("marx", "סוף סוף מישהו מסכים איתי.", "Finally, someone agrees with me.") ],
      "2": [ L("keynes", "בטווח הארוך, <b>יציבות היא מה שנשאר.</b>", "In the long run, <b>stability is what's left.</b>") ],
      own: [ L("sen", "תשובה שאף אחד מאיתנו לא נתן.", "An answer none of us gave.") ] }),
    L("samuelson", "בואו נראה איך כל אחד מאיתנו ענה.", "Let's see how each of us answered.")
  ],
  callback: [
    L("samuelson", "בתחילת הפרק אמרתם שהכי חסר לכם: <b>״{eco_scarce}״</b>.", "At the start of the chapter you said you're shortest on: <b>“{eco_scarce}”</b>."),
    L("samuelson", "ועכשיו, אחרי שישה כלכלנים?", "And now, after six economists?"),
    ASK("eco_cb7", {
      "0": [ L("samuelson", "אז אתם כבר יודעים מה הוא שווה.", "Then you already know what it's worth.") ],
      "1": [ L("samuelson", "זה כל מה שרציתי. <b>כל ״כן״ הוא גם ״לא״.</b>", "That's all I wanted. <b>Every “yes” is also a “no”.</b>") ] }, false)
  ]
}
};

if (typeof window !== "undefined") {
  window.DIALOGUE_HOOKS = Object.assign(window.DIALOGUE_HOOKS || {}, H);
  window.HOOK_OPTIONS = Object.assign(window.HOOK_OPTIONS || {}, OPT);
  window.HOOK_SPEAKERS = Object.assign(window.HOOK_SPEAKERS || {}, SP);
}
})();
