// ─── Card-quote audit: known-suspect list ───────────────────────────
// A 2026-09-29 audit found that many of the `quote` fields below were
// slogan-summaries or textbook paraphrases attributed to the thinker
// rather than sentences they actually wrote. Foucault (psychology
// chapter 5), Socrates and Sen have been fixed. The following IDs are
// still suspect on the ENGLISH side; the HE side has not been audited
// yet and may contain either the same paraphrase in translation, or
// a translation of a translation. Do NOT add new content (dialogues,
// share pages, marketing copy) that quotes these entries verbatim
// until the individual card has been verified against the primary
// source and its provenance comment updated.
//
// Also: many dialogue `source` blocks reuse or paraphrase the same
// lines. When cleaning a card, check the corresponding dialogues too.
//
// Red-flag suspects (22 remaining after Socrates + Sen fixes):
//   plato, russell, aristotle, gettier, popper, thomson, bostrom,
//   mill-econ, samuelson, walras, sandel, jevons, kahneman, ricardo,
//   piketty, aquinas, pareto, rawls, nozick, hayek
// Yellow (compressed / word-changed / needs check):
//   aurelius, mill, nietzsche, berkeley, friedman, adler
//
// Cleanup track: see the 2026-09-29 chat log for full audit tables and
// path decisions. When you fix one, remove it from the lists above and
// add a provenance comment above its entry describing what changed.
const THINKERS = [
  {
    id: 'socrates',
    name: 'סוקרטס',
    era: '470–399 לפנה"ס',
    emoji: '🦉',
    image: './images/socrates.webp',
    // Bio and quote replaced 2026-09-29 in the card-quote audit. The
    // prior quote, "הייתי חכם אם ידעתי שאינני יודע דבר.", is a paraphrase
    // of "I know that I know nothing", itself a tradition-quote that
    // does not appear verbatim in Plato — see Apology 21d where
    // Socrates actually says "I neither know nor think that I know."
    // Replaced with the trial line from Apology 38a, which is (a)
    // verified verbatim, (b) already used by the onboarding taste at
    // index.html:15818, so the card and the taste now agree in HE.
    // The philosophy chapter 1 dialogue at ~19367 still uses a
    // different HE translation of the same English sentence; that
    // inconsistency belongs to the dialogue-source audit track.
    bio: 'הפילוסוף האתונאי הגדול שלא כתב דבר, אך שינה את פני המחשבה המערבית. ידוע בשיטת הדיאלוג הסוקרטית ובמה שאמר במשפטו בהגנה על החיים הפילוסופיים, המתועד בכתב ההגנה של אפלטון (סעיף 38a).',
    quote: '"חיים שלא נבחנים אינם ראויים שיחיו אותם."',
  },
  {
    id: 'plato',
    name: 'אפלטון',
    image: './images/plato.webp',
    era: '428–348 לפנה"ס',
    emoji: '🏛',
    bio: 'תלמידו של סוקרטס ומאסטר האלגוריה. פיתח את תורת האידיאות - העולם שאנו רואים הוא רק צל של המציאות האמיתית.',
    quote: '"העיון הפילוסופי הוא שחרור הנשמה מכבלי הגוף."',
  },
  {
    id: 'russell',
    name: 'ברטרנד ראסל',
    image: './images/russell.webp',
    era: '1872–1970',
    emoji: '📐',
    bio: 'פילוסוף בריטי, מתמטיקאי וחתן פרס נובל. ראה בפילוסופיה כלי לבחינה ביקורתית של חיינו ועולמנו, ולחיים בחוסר וודאות.',
    quote: '"הפילוסוף הוא מי שיכול לשאת את חוסר הוודאות."',
  },
  {
    id: 'wittgenstein',
    name: 'ויטגנשטיין',
    image: './images/wittgenstein.webp',
    era: '1889–1951',
    emoji: '🔤',
    bio: 'אחד הפילוסופים המשפיעים של המאה ה-20. טען שגבולות שפתנו הם גבולות עולמנו, ושמרבית הבעיות הפילוסופיות נובעות מבלבול לשוני.',
    quote: '"גבולות שפתי הם גבולות עולמי."',
  },
  {
    id: 'aurelius',
    name: 'מרקוס אורליוס',
    image: './images/aurelius.webp',
    era: '121–180 לספירה',
    emoji: '👑',
    bio: 'קיסר רומי ופילוסוף סטואי. כתב "מחשבות לעצמי" - יומן אישי שהפך לאחד הספרים הנקראים ביותר בעולם - כהדרכה עצמית בחיים טובים.',
    quote: '"האושר בחייך תלוי באיכות מחשבותיך."',
  },
  {
    id: 'aristotle',
    name: 'אריסטו',
    image: './images/aristotle.webp',
    era: '384–322 לפנה"ס',
    emoji: '🌿',
    bio: 'תלמידו של אפלטון שמרד במורהו. יצר את הלוגיקה הפורמלית, חקר את הטבע, המדינה והאתיקה - אחד הרוחות הגדולות בהיסטוריה.',
    quote: '"הפלא הוא ראשיתה של הפילוסופיה."',
  },
  {
    id: 'descartes',
    name: 'דקארט',
    era: '1596–1650',
    image: './images/descartes.webp',
    emoji: '🔭',
    bio: 'אבי הפילוסופיה המודרנית. חיפש בסיס ודאי לכל הידע - ומצא אותו במחשבה עצמה: "אני חושב, משמע אני קיים."',
    quote: '"אני חושב, משמע אני קיים."',
  },
  {
    id: 'kant',
    name: 'עמנואל קאנט',
    era: '1724–1804',
    image: './images/kant.webp',
    emoji: '⚖️',
    bio: 'פילוסוף גרמני שנחשב לאחד הגדולים בכל הזמנים. יצר את הציווי הקטגורי - עיקרון מוסרי אוניברסלי שאינו תלוי בתוצאות אלא בחובה. חי חיים שגרתיים להפליא - הסתובב בקניגסברג יום יום באותה שעה עד שכינו אותו "שעון העיר".',
    quote: '"פעל רק לפי אותו כלל שתוכל לרצות שיהפוך לחוק אוניברסלי."',
  },
  {
    id: 'mill',
    name: 'ג\'ון סטיוארט מיל',
    era: '1806–1873',
    image: './images/mill.webp',
    emoji: '🌻',
    bio: 'פילוסוף בריטי ומייסד האוטיליטריזם המודרני. ילד פלא שקרא יוונית בגיל שלוש - וסבל מדיכאון קשה בגיל 20. פיתח את עקרון האושר המרבי: מוסרי הוא מה שמקדם את הרווחה הכוללת.',
    quote: '"עדיף להיות סוקרטס לא מרוצה מאשר שוטה מרוצה."',
  },
  {
    id: 'hobbes',
    name: 'תומאס הובס',
    era: '1588–1679',
    image: './images/hobbes.webp',
    emoji: '👑',
    subject: 'philosophy',
    bio: 'פילוסוף אנגלי, מחבר "לוויתן". חי בצל מלחמת האזרחים האנגלית ופחד כל חייו מפני הכאוס שבאנרכיה. טען שבני אדם במצב טבעי יחיו חיים "בודדים, עניים, מגעילים, חייתיים וקצרים" - ולכן זקוקים לשלטון חזק שיבטיח ביטחון.',
    quote: '"לוותר על החירות הטבעית ולהעבירה לריבון - זהו המחיר של השלום."',
  },
  {
    id: 'rousseau',
    name: 'ז\'אן ז\'אק רוסו',
    era: '1712–1778',
    image: './images/rousseau.webp',
    emoji: '🌿',
    subject: 'philosophy',
    bio: 'פילוסוף שוויצרי-צרפתי שעיצב את מחשבת הנאורות ואת רוח המהפכה. טען שהאדם נולד חופשי אך כבול בכבלי הציוויליזציה, ושהקניין הפרטי הוא שהחל את אי-השוויון. הציע כי שלטון לגיטימי מגלם את "הרצון הכללי" של העם.',
    quote: '"האדם נולד חופשי, ובכל מקום הוא בשלשלאות."',
  },
  {
    id: 'nietzsche',
    name: 'פרידריך ניטשה',
    era: '1844–1900',
    image: './images/nietzsche.webp',
    emoji: '⚡',
    bio: 'פילוסוף גרמני, מבקר המוסר הנוקב ביותר בתולדות הפילוסופיה. לא שאל "מה מוסרי?" אלא "מאיפה בא המוסר?" - וגילה שמאחורי ערכים "נעלים" לעיתים מסתתרים כוח, טינה, ורצון לשלוט. מת לאחר שנות מחלה קשות, אחרי שאחותו ניכסה כתביו לצרכים לאומניים שהיה שונא.',
    quote: '"אין עובדות מוסריות. יש רק פרשנות מוסרית של עובדות."',
  },
  {
    id: 'hume',
    name: 'דייוויד יום',
    era: '–1776',
    image: './images/hume.webp',
    emoji: '🌊',
    bio: 'פילוסוף סקוטי ואחד האמפיריציסטים הרדיקליים ביותר. טען שכל הידע מקורו בתפיסה החושית - ושהשכל לבדו אינו מסוגל להיות מקור לידיעה על העולם. הביקורת שלו על הסיבתיות ועל האינדוקציה לא זכתה למענה מלא עד היום.',
    quote: '"הרגל הוא המנחה הגדול של החיים האנושיים."',
  },
  {
    id: 'gettier',
    name: 'אדמונד גטייה',
    era: '1927–2021',
    image: './images/gettier.webp',
    emoji: '⚙️',
    bio: 'פילוסוף אמריקאי שכתב שלושה עמודים בשנת 1963 - ושינה 2500 שנות פילוסופיה. המאמר "האם אמונה אמיתית מוצדקת היא ידע?" שבר את הנוסחה של אפלטון. גטייה עצמו כמעט לא פרסם דבר לאחר מכן.',
    quote: '"אמונה אמיתית מוצדקת - ועדיין לא ידע."',
  },
  {
    id: 'popper',
    name: 'קרל פופר',
    era: '1902–1994',
    image: './images/popper.webp',
    emoji: '🔬',
    bio: 'פילוסוף אוסטרי-בריטי שהציע את הקריטריון המדעי של הפרכה. לפי פופר, לא מה שמאמת תיאוריה הופך אותה למדעית - אלא מה שיכול להפריך אותה. ביקורתו על פסיכואנליזה ומרקסיזם כ"לא מדעיים" עוררה ויכוח חריף.',
    quote: '"המדע לא מתקדם על ידי אימות - אלא על ידי הפרכה."',
  },
  {
    id: 'spinoza',
    name: 'ברוך שפינוזה',
    era: '1632–1677',
    image: './images/spinoza.webp',
    emoji: '✡️',
    bio: 'פילוסוף הולנדי-יהודי שהוחרם מקהילתו בגיל 23 בשל רעיונותיו המהפכניים. פיתח את המונאיזם - הרעיון שאלוהים והטבע הם ישות אחת (Deus sive Natura). "האתיקה" שלו, שנכתבה כמערכת גיאומטרית, היא אחד הטקסטים הפילוסופיים המרשימים ביותר שנכתבו.',
    quote: '"האדם החופשי לא חושב על דבר פחות מאשר על המוות, וחכמתו היא עיון לא על המוות אלא על החיים."',
  },
  {
    id: 'berkeley',
    name: 'ג\'ורג\' ברקלי',
    era: '1685–1753',
    image: './images/berkeley.webp',
    emoji: '👁️',
    bio: 'פילוסוף אירי וביסקופ אנגליקני שטען כי לחומר אין קיום עצמאי. פיתח את האידיאליזם הסובייקטיבי - esse est percipi ("להיות זה להיתפס"). על אף שנראה קיצוני, תורתו נועדה להגן על הדת מפני המטריאליזם.',
    quote: '"קיומו של דבר שנתפס על ידי החושים אינו דבר שונה מהיתפסותו."',
  },
  {
    id: 'bostrom',
    name: 'ניק בוסטרום',
    era: '1973–',
    image: './images/bostrom.webp',
    emoji: '🖥️',
    bio: 'פילוסוף שוודי, מייסד מכון עתיד האנושות באוקספורד. ידוע בטיעון הסימולציה (2003) - ייתכן שאנו חיים בתוך סימולציה ממוחשבת - ובעבודתו על סיכוני הקיום של האנושות.',
    quote: '"אם ציביליזציות פוסט-אנושיות מריצות מספר רב של סימולציות, אזי מרבית המוחות בעלי חוויות כשלנו חיים בתוך סימולציה."'
  },
  {
    id: 'thomson',
    name: 'ג\'ודית ג\'רביס תומסון',
    era: '1929–2020',
    image: './images/thomson.webp',
    emoji: '🦉',
    bio: 'פילוסופית אמריקאית מהמובילות בתחום האתיקה. ידועה בניסוי המחשבתי "בעיית הקרונית" שפרסמה ב-1967 - אחד הכלים הפדגוגיים הנפוצים ביותר בפילוסופיה המוסרית.',
    quote: '"העובדה שאתה עלול לגרום נזק לאחד אינה הופכת אותך למי שאסור לו לסייע לחמישה."'
  },
  // Chapter 5: Freedom of Choice. Spinoza, Hume, Kant already defined above.
  {
    id: 'laplace',
    name: 'פייר-סימון לפלס',
    era: '1749–1827',
    image: './images/laplace.webp',
    emoji: '🌌',
    bio: 'מתמטיקאי ואסטרונום צרפתי שניסח את הגרסה החדה ביותר של הדטרמיניזם. ב-1814 תיאר תבונה שיודעת ברגע אחד את כל המיקומים והכוחות ויכולה לחשב מכאן את כל העתיד — ניסוי מחשבתי שאילץ דורות של הוגים לשאול אם לבחירה האנושית יש בכלל מקום בחשבון הזה.',
    quote: '"עלינו להתייחס אל המצב הנוכחי של היקום כאל התוצאה של מצבו הקודם וכאל הסיבה למצב שיבוא אחריו."'
  },
  {
    id: 'sartre',
    name: 'ז\'אן-פול סארטר',
    era: '1905–1980',
    image: './images/sartre.webp',
    emoji: '🚬',
    bio: 'פילוסוף אקזיסטנציאליסט צרפתי שטען שבני אדם אינם נולדים עם מהות קבועה אלא יוצרים את עצמם דרך בחירותיהם. סיסמתו "הקיום קודם למהות" והטענה שאנחנו "נידונים לחופש" עיצבו דור של חשיבה על אחריות ועל אמונה כוזבת. סירב לקבל את פרס נובל לספרות ב-1964.',
    quote: '"האדם נידון להיות חופשי."'
  },
  // Libet quote on this card is from his 1999 essay "Do We Have Free
  // Will?" (Journal of Consciousness Studies 6:47-57) — verifiably his
  // own phrasing of the conscious-veto thesis. The dialogue's source
  // block quotes a longer verified passage from the 1985 BBS paper.
  // Same provenance pattern as Foucault / economics entries — see
  // CLAUDE.md § Source attributions for the paraphrase-swap policy.
  {
    id: 'libet',
    name: 'בנג\'מין ליבט',
    era: '1916–2007',
    image: './images/libet.webp',
    emoji: '🧠',
    bio: 'חוקר מוח אמריקאי שהביא את הדיון בחופש הבחירה למעבדה. ניסויו מ-1983 מדד את פעילות המוח לפני החלטות מודעות, ומצא שההכנה מתחילה כשליש שנייה לפני שהאדם יודע. ליבט עצמו דחה את הקריאה הדטרמיניסטית החזקה, והציע שהתודעה שומרת על יכולת וטו בחלון שבין המודעות לביצוע.',
    quote: '"תפקידו של הרצון החופשי המודע הוא, אם כן, לא ליזום פעולה רצונית, אלא לקבוע אם הפעולה אכן תתבצע."'
  },
  // Psychology thinkers
  {
    id: 'wundt',
    name: 'וילהלם וונדט',
    era: '1832–1920',
    emoji: '🧪',
    image: './images/wundt.webp',
    subject: 'psychology',
    bio: 'הפסיכולוג הגרמני שהקים ב-1879 את המעבדה הפסיכולוגית הראשונה בעולם, בלייפציג. הכריז שהנפש היא מושא לחקירה מדעית - ולא לספקולציה פילוסופית. השיטה שלו נזנחה; הרעיון שלו כובש עד היום.',
    quote: '"הספר שאני מגיש כאן לציבור הוא ניסיון להתוות תחום חדש של מדע."',
    match: {
      gender: 'm',
      title: 'אבי הפסיכולוגיה הניסויית',
      trait: 'אתם סומכים על מה שאפשר לבדוק',
      traitLine: 'אתם מעדיפים לבדוק מאשר לנחש. רעיון על בני אדם שווה רק כמו הראיות שמאחוריו.',
      traitFirst: 'רק מה שאפשר לבדוק משכנע אותי.',
      beliefs: [
        { title: 'למדוד את הנפש', body: 'הוא הכניס את הנפש למעבדה, עם שעונים ובדיקות מדויקות.' },
        { title: 'למצוא את אבני הבניין', body: 'כל חוויה אפשר לפרק לחלקים פשוטים: תחושה, רגש.' },
        { title: 'לדעת את הגבולות', body: 'שפה, מיתוס ותרבות אי אפשר למדוד בשעון. חוקרים אותם דרך ההיסטוריה.' },
      ],
      storyTitle: 'החולמני שבנה מעבדה',
      timeline: [
        { label: '1832', text: 'נולד ליד מנהיים שבגרמניה. תלמיד חולמני שנאלץ לחזור על שנה בבית הספר.' },
        { label: '1858', text: 'אחרי לימודי רפואה הוא נעשה עוזר של המדען המפורסם הלמהולץ.' },
        { label: '1879', text: 'בלייפציג הוא פותח את המעבדה הראשונה בעולם שכולה מוקדשת לנפש.' },
        { label: 'בהמשך', text: 'התלמידים שלו לוקחים את הרעיון הביתה ופותחים מעבדות בכל העולם.' },
      ],
      fit: 'כמוכם, הוא לא הסתפק בדעות. הוא בנה דרך לבדוק אותן.',
      views: {
        // Wundt's side of each tagged psychology hook. Shown next to the
        // user's `why` line on the match-reasons screen. Never quoted.
        psy_measure: 'הנפש היא מושא למדידה, בדיוק כמו גוף.',
        psy_stream:  'התודעה מורכבת מחלקים פשוטים שאפשר לפרק.',
        psy_cb2:     'התודעה היא רכבת של יחידות, לא נהר.',
        psy_aware:   'מה שאפשר לדווח עליו במעבדה, אפשר למדוד.',
      },
    },
  },
  {
    id: 'james',
    name: 'ויליאם ג\'יימס',
    era: '1842–1910',
    emoji: '🌊',
    // James crosses two subjects. In psychology ch1 he's the stream-of-
    // consciousness thinker; in philosophy ch7 ("God, Faith and Proof")
    // he's the pragmatist arguing the right to believe without proof.
    // Same person, one id. Kahneman-shape multi-subject entry: `image`
    // is the psychology fallback (his primary bucket), `images{}` holds
    // the per-subject portrait, `subject` stays psychology as primary.
    image: './images/james.webp',
    images: {
      psychology: './images/james.webp',
      philosophy: './images/james-philo.webp',
    },
    subject: 'psychology',
    subjects: ['psychology', 'philosophy'],
    bio: 'פילוסוף-פסיכולוג אמריקאי מהרווארד. טען כנגד וונדט שהתודעה איננה שרשרת של רגעים בדידים - היא נהר. הגה את המושג "זרם התודעה" וייסד את הפסיכולוגיה הפונקציונלית: לא ממה עשויה התודעה, אלא מה היא עושה.',
    quote: '"התודעה אינה מצטיירת לעצמה כקטועה לחתיכות. אין בה דבר שאפשר לחבר - היא זורמת."',
  },
  {
    id: 'freud',
    name: 'זיגמונד פרויד',
    era: '1856–1939',
    emoji: '🛋',
    image: './images/freud.webp',
    subject: 'psychology',
    bio: 'רופא אוסטרי מווינה שהמציא את הפסיכואנליזה בסוף המאה ה-19. גילה שרוב הפעילות הנפשית מתרחשת מתחת לפני השטח, בלא-מודע, ומשפיעה על כל התנהגות מודעת. הפך את התפיסה המערבית של עצמנו על פיה.',
    quote: '"החלוקה של הנפשי לחלק מודע ולחלק לא-מודע היא הנחת היסוד של הפסיכואנליזה."',
  },
  {
    id: 'jung',
    name: 'קרל גוסטב יונג',
    era: '1875–1961',
    emoji: '🌀',
    image: './images/jung.webp',
    subject: 'psychology',
    bio: 'פסיכולוג שוויצרי, תלמידו הבכיר של פרויד ולימים יריבו. טען שמתחת ללא-מודע האישי קיים לא-מודע קולקטיבי - שכבה משותפת לכל בני האדם, המכילה ארכיטיפים שחוזרים במיתוסים, חלומות וסיפורים בכל התרבויות.',
    quote: '"בנוסף לתודעה הישירה שלנו, קיימת מערכת נפשית שנייה בעלת אופי קולקטיבי, אוניברסלי ובלתי-אישי, שהיא זהה בכל היחידים."',
  },
  {
    id: 'skinner',
    name: 'ב.פ. סקינר',
    era: '1904–1990',
    emoji: '🐦',
    image: './images/skinner.webp',
    subject: 'psychology',
    bio: 'פסיכולוג אמריקאי מהרווארד שהוביל את מהפכת הביהביוריזם הרדיקלי. טען שכל הדיבור על "נפש" פנימית הוא ספקולציה חסרת-תוחלת - הפסיכולוגיה יכולה להיות מדע רק אם תמדוד התנהגות נצפית ואת תוצאותיה: חיזוקים ועונשים.',
    quote: '"אדם אינו פועל על העולם, העולם פועל עליו."',
  },
  {
    id: 'rogers',
    name: 'קרל רוג\'רס',
    era: '1902–1987',
    emoji: '🌱',
    image: './images/rogers.webp',
    subject: 'psychology',
    bio: 'פסיכולוג אמריקאי, מייסד הפסיכולוגיה ההומניסטית. דחה גם את פרויד (שראה באדם קורבן של דחפים מודחקים) וגם את סקינר (שראה בו מכונה ביולוגית) - וטען שהאדם הוא סובייקט של חייו, שיש בו נטייה פנימית לצמוח כשמספקים לו את התנאים המתאימים.',
    quote: '"מוטב לתפוס זאת כנטייה לקראת הגשמה, לקראת מימוש עצמי, הכוללת לא רק את שימורו של האורגניזם אלא גם את פיתוחו."',
  },
  // Psychology chapter 6 — "Can a person really change?" Rogers, Winnicott,
  // Beck and Frankl already defined elsewhere in this array. Breuer and
  // Miller are new.
  //
  // Breuer quote is from the Preliminary Communication (1893), the paper
  // Breuer co-wrote with Freud that first described the talking cure.
  // Verified direct line — Hysterics-suffer-mainly-from-reminiscences is
  // the most-cited sentence in the history of psychoanalysis and is
  // present verbatim in that paper. See CLAUDE.md § Source attributions.
  {
    id: 'breuer',
    name: 'יוזף ברויר',
    era: '1842–1925',
    emoji: '💬',
    image: './images/breuer.webp',
    subject: 'psychology',
    bio: 'רופא אוסטרי שהטיפול שלו בחולה שהוא כינה אנה או., בין 1880 ל-1882, הניב את מה שהיא עצמה כינתה "הטיפול בדיבור" — הצורה הקדומה ביותר של פסיכואנליזה. פרויד, שלמד את השיטה מברויר, פיתח אותה אחר כך לתיאוריה שלו. ברויר נסוג מהפסיכואנליזה כשהיא עברה להעמיד את המיניות במרכז; התובנה שלו שהתסמינים נסוגים כשמקורם מדוּבּר נותרה בעינה.',
    quote: '"ההיסטריות סובלות בעיקר מזיכרונות."',
  },
  // Miller quote is from Miller/Hubble/Duncan, "Supershrinks: What Is the
  // Secret of Their Success?", Psychotherapy Networker, 2007 — verified
  // direct line, matches the attribution. The dialogue source block uses
  // the same paper (replacing the docx's uncited "working principle"
  // paraphrase). See CLAUDE.md § Source attributions.
  {
    id: 'miller',
    name: 'סקוט ד. מילר',
    era: '1960–',
    emoji: '📊',
    image: './images/miller.webp',
    subject: 'psychology',
    bio: 'פסיכותרפיסט וחוקר אמריקאי שהוציא את השאלה "מה עובד בטיפול?" מהתיאוריה והכניס אותה למדידה. ממייסדי המרכז הבינלאומי למצוינות קלינית; עבודתו על טיפול מונחה-משוב, על מדידת תוצאות, ועל ממצא ה"סופר-מטפלים" — לפיו המטפלים הטובים ביותר הם אלה שבאופן עקבי מבקשים משוב מהמטופל ופועלים לפיו — שינתה את הדרך שבה חושבים על איכות טיפולית מחוץ לאסכולה כזו או אחרת.',
    quote: '"המטפלים הטובים ביותר מקדישים יותר זמן לבקש משוב מהמטופל — וחשוב מכך, לפעול לפיו — מהמטפלים הפחות יעילים."',
  },
  // Psychology chapter 2 — "What drives us?"
  {
    id: 'adler',
    name: 'אלפרד אדלר',
    era: '1870–1937',
    emoji: '⬆️',
    image: './images/adler.webp',
    subject: 'psychology',
    bio: 'פסיכולוג אוסטרי, מקורב לפרויד ולימים יריבו. עמד בראש האגודה הפסיכואנליטית של וינה עד פרישתו הסוערת ב-1911. טען שהמנוע הנסתר של האדם אינו מיני אלא הרצון להפסיק להרגיש קטן - הוא כינה זאת "שאיפה לעליונות".',
    quote: '"להיות אדם פירושו לחוש נחיתות שדוחפת ללא הרף אל ההתגברות עליה."',
  },
  {
    id: 'maslow',
    name: 'אברהם מאסלו',
    era: '1908–1970',
    emoji: '🔺',
    image: './images/maslow.webp',
    subject: 'psychology',
    bio: 'פסיכולוג אמריקאי שביקש להסביר מדוע אותו אדם רוצה דברים שונים בשלבים שונים בחייו. סידר את הצרכים האנושיים לפירמידה עולה, ממה שנחוץ לחיים ועד למימוש עצמי, וטען שצורך שמסופק מפסיק להניע.',
    quote: '"מה שאדם יכול להיות, עליו להיות."',
  },
  {
    id: 'frankl',
    name: 'ויקטור פרנקל',
    era: '1905–1997',
    emoji: '✡️',
    // Frankl crosses two subjects (Kahneman-shape entry): primary is
    // psychology; the philosophy bonus4 ("A Good Year") also opens on
    // him. `image` is the psychology fallback; `images[]` holds the
    // per-subject portrait so _thinkerImage(t, 'philosophy') resolves
    // to the philosophy variant with its --frame-philosophy ring.
    image: './images/frankl.webp',
    images: {
      psychology: './images/frankl.webp',
      philosophy: './images/frankl-philo.webp',
    },
    subject: 'psychology',
    subjects: ['psychology', 'philosophy'],
    bio: 'פסיכיאטר וינאי שניצל ממחנות ההשמדה של הנאצים. פיתח את הלוגותרפיה, "האסכולה הווינאית השלישית", וטען שהמניע העמוק ביותר של האדם אינו סיפוק דחפים או שאיפה לכוח, אלא חיפוש אחר משמעות.',
    quote: '"הכל אפשר ליטול מאדם חוץ מדבר אחד: החירות האחרונה, לבחור את עמדתו בכל נסיבות שהן."',
  },
  {
    id: 'fromm',
    name: 'אריך פרום',
    era: '1900–1980',
    emoji: '🕊️',
    image: './images/fromm.webp',
    subject: 'psychology',
    bio: 'פסיכואנליטיקאי גרמני-יהודי שברח מגרמניה הנאצית לארה"ב. הפך את השאלה על ראשה: אם החירות היקרה כל כך, למה אנשים מוסרים אותה מרצון? הראה שהחופש עשוי להיות מכביד, ושהאדם המודרני קונה הקלה במחיר של אוטונומיה.',
    quote: '"החירות, אף שהביאה לו עצמאות ותבונה, הפכה אותו למבודד, ובשל כך לחרד וחסר אונים."',
  },
  {
    id: 'deci',
    name: 'אדוארד דצ\'י',
    era: '1942–',
    emoji: '🎯',
    image: './images/deci.webp',
    subject: 'psychology',
    bio: 'פסיכולוג אמריקאי שחקר מוטיבציה במעבדה. גילה עם ראיאן שתגמול חיצוני על משימה שאוהבים דווקא מזיז את הסיבה לפעולה מבפנים החוצה, ובהמשך זיהה שלושה צרכים בסיסיים: אוטונומיה, מסוגלות ושייכות.',
    quote: '"במקום לשאול איך אני יכול להניע אנשים, עלינו לשאול כיצד ליצור את התנאים שבהם אנשים יניעו את עצמם."',
  },
  // Psychology chapter 3 — "Where does who I am come from?"
  {
    id: 'bowlby',
    name: 'ג\'ון בולבי',
    era: '1907–1990',
    emoji: '🔗',
    image: './images/bowlby.webp',
    subject: 'psychology',
    bio: 'פסיכיאטר ופסיכואנליטיקאי בריטי, מייסד תיאוריית ההתקשרות. עבד עם ילדים שגדלו במוסדות אחרי מלחמת העולם השנייה, וגילה שקשר יציב עם דמות מטפלת בשנתיים הראשונות מעצב את דפוס היחסים לאורך כל החיים. הפך את "הצורך באמא" מפינוק לביולוגיה.',
    quote: '"קשרים אינטימיים לבני אדם אחרים הם הציר שסביבו סובבים חייו של אדם, לא רק בינקות ובילדות, אלא לאורך שנות הבגרות ועד זקנה."',
  },
  {
    id: 'winnicott',
    name: 'דונלד ויניקוט',
    era: '1896–1971',
    emoji: '🧸',
    image: './images/winnicott.webp',
    subject: 'psychology',
    bio: 'רופא ילדים ופסיכואנליטיקאי בריטי. הציע את המושג "אם טובה דיה", שנחוצה לילד לא מתוך שלמות אלא מתוך כישלון מדוד בזמן הנכון. הכישלון הקטן הוא מה שמאפשר לילד לפתח את היכולת להתמודד לבד.',
    quote: '"האם הטובה דיה מתחילה בהתאמה כמעט מלאה לצורכי תינוקה, וככל שהזמן עובר היא מתאימה עצמה פחות ופחות, בהדרגה, בהתאם ליכולתו הגדלה של התינוק להתמודד עם כישלונה."',
  },
  {
    id: 'erikson',
    name: 'אריק אריקסון',
    era: '1902–1994',
    emoji: '🪜',
    image: './images/erikson.webp',
    subject: 'psychology',
    bio: 'פסיכולוג התפתחותי גרמני-אמריקאי. הרחיב את פרויד בכיוון אחד מכריע: העיצוב הנפשי אינו נגמר בילדות. הציע שמונה שלבי חיים, מלידה עד זקנה, שבכל אחד יש משבר לפתור. מי שלא פותר משבר, נושא אותו הלאה.',
    quote: '"ילדים בריאים לא יפחדו מהחיים, אם למבוגרים שסביבם יש די שלמות כדי לא לפחד מהמוות."',
  },
  {
    id: 'kohut',
    name: 'היינץ קוהוט',
    era: '1913–1981',
    emoji: '👁️',
    image: './images/kohut.webp',
    subject: 'psychology',
    bio: 'פסיכואנליטיקאי אמריקאי יליד וינה, מייסד פסיכולוגיית העצמי. טען שהעצמי אינו נבנה מתוך אימות פנימי, אלא מתוך היראות בעיני אדם אחר. "הניצוץ בעין ההורה" הוא התנאי הבסיסי להתפתחות תחושת ערך.',
    quote: '"הניצוץ בעיניה של האם, המשקף את תצוגתו של הילד."',
  },
  {
    id: 'bandura',
    name: 'אלברט בנדורה',
    era: '1925–2021',
    emoji: '🎭',
    image: './images/bandura.webp',
    subject: 'psychology',
    bio: 'פסיכולוג קנדי-אמריקאי מסטנפורד. הראה שאדם לומד לא רק מהתנאה, אלא בעיקר מהתבוננות באחרים. ניסוי הבובה "בובו" ב-1961 הוכיח שילדים מחקים אלימות שראו אצל מבוגר. הציע את הדגם השלישי אחרי פרויד וסקינר: לא דחפים, לא חיזוקים, אלא למידה חברתית.',
    quote: '"הלמידה הייתה מפרכת, שלא לומר מסוכנת, לו היו בני אדם נאלצים להסתמך רק על תוצאות מעשיהם שלהם. למרבה המזל, רוב ההתנהגות האנושית נלמדת בהתבוננות, דרך מודלים."',
  },
  // Psychology chapter 4 — "Why are we locked into patterns?"
  {
    id: 'klein',
    name: 'מלאני קליין',
    era: '1882–1960',
    emoji: '🪆',
    image: './images/klein.webp',
    subject: 'psychology',
    bio: 'פסיכואנליטיקאית ילידת וינה שפעלה בלונדון. חלוצת הפסיכואנליזה של ילדים דרך משחק. פיתחה את תיאוריית יחסי אובייקט: אנחנו סופגים לתוכנו דמויות של האנשים החשובים בחיינו, והן ממשיכות לפעול בפנים גם עשרות שנים אחרי.',
    quote: '"תודה קשורה קשר הדוק לאמון בדמויות טובות. דרך תהליכי ההשלכה וההפנמה, דרך עושר פנימי שניתן החוצה ומופנם בחזרה, מתרחשים העשרה והעמקה של האני."',
  },
  {
    id: 'anna-freud',
    name: 'אנה פרויד',
    era: '1895–1982',
    emoji: '🛡️',
    image: './images/anna-freud.webp',
    subject: 'psychology',
    bio: 'פסיכואנליטיקאית ילידת וינה, בתו הצעירה של זיגמונד פרויד ופסיכואנליטיקאית בזכות עצמה. הפנתה את הזרקור מהדחפים אל האני, ומיפתה מערכת שלמה של מנגנוני הגנה, אסטרטגיות אוטומטיות שהנפש מפעילה כדי להרחיק חרדה.',
    quote: '"ספר זה עוסק בבעיה אחת: הדרכים והאמצעים שבהם האני מרחיק מעליו אי-נעימות וחרדה, ומפעיל שליטה על התנהגות אימפולסיבית, על רגשות ועל דחפים."',
  },
  {
    id: 'beck',
    name: 'אהרון בק',
    era: '1921–2021',
    emoji: '💭',
    image: './images/beck.webp',
    subject: 'psychology',
    bio: 'פסיכיאטר אמריקאי שהוכשר כפסיכואנליטיקאי וגילה בקליניקה תופעה חדשה: בין האירוע לרגש עוברת מחשבה מהירה, כמעט בלתי מורגשת. פיתח את הטיפול הקוגניטיבי (CBT), שהפך לטיפול הנחקר ביותר בעולם על דיכאון וחרדה, והציב את הפסיכותרפיה על בסיס אמפירי.',
    quote: '"הטיפול הקוגניטיבי מבקש להקל על מצוקות נפשיות באמצעות תיקון תפיסות שגויות ואותות פנימיים. תיקון אמונות שגויות מפחית תגובות מוגזמות."',
  },
  {
    id: 'van-der-kolk',
    name: 'בסל ון דר קולק',
    era: '1943–',
    emoji: '🫀',
    image: './images/van-der-kolk.webp',
    subject: 'psychology',
    bio: 'פסיכיאטר וחוקר טראומה הולנדי-אמריקאי. הראה שטראומה אינה רק זיכרון של אירוע, אלא חותם שהיא מותירה על הגוף ועל מערכת האזעקה שלו. ספרו "נרשם בגוף" הפך לרב-מכר עצום, ובד בבד גם שנוי במחלוקת בקהילה המדעית.',
    quote: '"טראומה אינה רק אירוע שהתרחש בעבר. היא גם החותם שהותירה החוויה על הנפש, על המוח ועל הגוף. לחותם הזה יש השלכות מתמשכות על האופן שבו האורגניזם מצליח לשרוד בהווה."',
  },
  // The Hebrew quote below is a translation of the English source line
  // (Richard Howard, "Madness and Civilization", 1965, Preface to the
  // 1961 edition) — not drawn from Aharon Amir's 1972 Hebrew translation,
  // which we did not consult. The attribution names the source book,
  // not a specific Hebrew edition, so the app does not falsely claim
  // Amir's phrasing.
  //
  // Provenance note: the chapter-5 source documents originally cited the
  // paraphrase "השיגעון אינו עובדה טבעית, אלא עובדה תרבותית" / "Madness
  // is not a natural fact, but a cultural fact." That line reads like
  // Foucault but does not appear in Howard's 1965 abridged translation
  // or Khalfa/Murphy's 2006 full translation — it circulates as a
  // scholarly gloss. Verified during the 2026-09-29 chapter-5 build and
  // replaced (here and in the dialogue's source block) with the
  // verifiable Preface line. If those documents resurface, do not
  // reintroduce the paraphrase.
  {
    id: 'foucault',
    name: 'מישל פוקו',
    era: '1926–1984',
    emoji: '🗂️',
    image: './images/foucault.webp',
    subject: 'psychology',
    bio: 'פילוסוף והיסטוריון צרפתי. חקר איך חברות מחליטות מה נחשב שיגעון, פשע או מחלה, ואיך ההחלטות האלה משתנות עם הזמן. בספרו "תולדות השיגעון" (1961) הראה שהגבול בין נורמלי לפתולוגי אינו נתון טבעי, אלא נקבע בידי בני אדם ומשתנה עם התרבות.',
    quote: '"שפת הפסיכיאטריה, שהיא מונולוג של התבונה על השיגעון, יכלה להיווצר רק בתוך שתיקה כזו."',
  },
  // Economics thinkers
  {
    id: 'mill-econ',
    name: 'ג\'ון סטיוארט מיל',
    era: '1806–1873',
    emoji: '🌻',
    image: './images/mill1.webp',
    subject: 'economics',
    bio: 'פילוסוף וכלכלן בריטי. הבחין בין חוקי הייצור (טבעיים) לחוקי החלוקה (חברתיים) - הבחנה ששינתה את ההיסטוריה של החשיבה הכלכלית.',
    quote: '"השאלה לעתיד היא לא איך לייצר יותר - אלא איך לחלק טוב יותר."',
  },
  {
    id: 'smith',
    name: 'אדם סמית',
    era: '1723–1790',
    emoji: '🏭',
    image: './images/smith.webp',
    subject: 'economics',
    bio: 'הכלכלן הסקוטי שהניח את היסודות לכלכלה המודרנית. ידוע במטאפורת "היד הנעלמה" - שוק חופשי המתואם את עצמו ללא תכנון מרכזי.',
    quote: '"אין זה מנדיבותו של הקצב, של מבשל השכר, או של האופה, שאנו מצפים לארוחת הערב שלנו, אלא מהתחשבותם באינטרסים שלהם."',
  },
  {
    id: 'locke',
    name: 'ג\'ון לוק',
    era: '1632–1704',
    emoji: '📜',
    image: './images/locke.webp',
    subject: 'philosophy',
    bio: 'הפילוסוף האנגלי שניסח את הבסיס הפילוסופי לזכות הקניין הפרטי - לא כהסכם חברתי אלא כזכות טבעית הנובעת מבעלות האדם על עצמו.',
    quote: '"לכל אדם יש קניין באישיותו עצמה... עמל גופו ועבודת ידיו הם, כפי שניתן לומר, שלו במלואם."',
  },
  {
    id: 'samuelson',
    name: 'פול סמואלסון',
    era: '1915–2009',
    emoji: '📊',
    image: './images/samuelson.webp',
    subject: 'economics',
    bio: 'הכלכלן האמריקאי הראשון לזכות בפרס נובל לכלכלה (1970). ספרו "כלכלה" (1948) הגדיר את הדיסציפלינה למשך עשורים.',
    quote: '"כלכלה היא חקר האופן שבו אנשים ואומות בוחרים להעסיק משאבים יצרניים נדירים..."',
  },
  {
    id: 'marx',
    name: 'קרל מרקס',
    era: '1818–1883',
    emoji: '⚙️',
    image: './images/marx.webp',
    subject: 'economics',
    bio: 'הפילוסוף והכלכלן הגרמני שביקר את הקפיטליזם מהיסוד. ב"הקפיטל" פיתח את תורת ערך העבודה וניתח את מנגנוני הניצול המובנים בייצור הקפיטליסטי.',
    quote: '"ההיסטוריה של כל החברה שהתקיימה עד כה היא היסטוריה של מאבקי מעמדות."',
  },
  {
    id: 'walras',
    name: 'לאון וולראס',
    era: '1834–1910',
    emoji: '🔢',
    image: './images/walras.webp',
    subject: 'economics',
    bio: 'הכלכלן השוויצרי שייסד את הכלכלה הנאו-קלאסית. פיתח את תורת שיווי המשקל הכללי - הרעיון שניתן לתאר מתמטית כיצד כל השווקים בכלכלה מגיעים לאיזון בו-זמנית.',
    quote: '"המחירים הם פתרון של מערכת משוואות סימולטנית."',
  },
  {
    id: 'sandel',
    name: 'מייקל סנדל',
    era: '1953–',
    emoji: '🏛️',
    image: './images/sandel.webp',
    subject: 'economics',
    bio: 'פילוסוף פוליטי אמריקאי מהרווארד. ידוע בביקורתו על הקפיטליזם וטיעונו שיש ספירות של חיים - חינוך, בריאות, דמוקרטיה - שבהן כסף לא אמור לקבוע.',
    quote: '"השוק אינו כלי ניטרלי - הוא מחדיר ערכים מסוימים לתחומים שבהם ערכים אחרים חשובים יותר."',
  },
  {
    id: 'keynes',
    name: 'ג\'ון מיינרד קיינס',
    era: '1883–1946',
    emoji: '💰',
    image: './images/keynes.webp',
    subject: 'economics',
    bio: 'הכלכלן הבריטי שטען שהשוק לא תמיד מתקן את עצמו ושמדינות חייבות להוציא כסף במשברים.',
    quote: '"בטווח הארוך, כולנו מתים."',
  },
  {
    id: 'friedman',
    name: 'מילטון פרידמן',
    era: '1912–2006',
    emoji: '🗽',
    image: './images/friedman.webp',
    subject: 'economics',
    bio: 'הכלכלן האמריקאי מאוניברסיטת שיקגו שטען שהשוק החופשי הוא יסוד החירות האנושית.',
    quote: '"אין ארוחת חינם."',
  },
  {
    id: 'sen',
    name: 'אמרטיה סן',
    era: '1933–',
    emoji: '🌍',
    image: './images/sen.webp',
    subject: 'economics',
    // Quote replaced 2026-09-29 in the card-quote audit. The prior
    // quote, "פיתוח הוא חירות." ("Development is freedom."), is a
    // slogan-reformatting of Sen's 1999 book title "Development as
    // Freedom" — not a sentence Sen wrote. Replaced with a verified
    // Sen line from the same book, cited widely and verbatim.
    bio: 'הכלכלן ההודי, חתן פרס נובל, שטען שפיתוח אמיתי אינו גידול ב-GDP אלא הרחבת היכולות של אנשים.',
    quote: '"רעב המוני מעולם לא התרחש בהיסטוריה בדמוקרטיה מתפקדת."',
  },
  {
    id: 'jevons',
    name: 'ויליאם סטנלי ג\'בונס',
    era: '1835–1882',
    emoji: '💎',
    image: './images/jevons.webp',
    subject: 'economics',
    bio: 'הכלכלן האנגלי שגילה את "התועלת השולית" - שערך מגיע לא מעבודה, אלא מהרצון של היחידה הבאה.',
    quote: '"ערך הוא יחס סובייקטיבי שאדם מקנה לדבר."',
  },
  {
    id: 'marshall',
    name: 'אלפרד מרשל',
    era: '1842–1924',
    emoji: '✂️',
    image: './images/marshall.webp',
    subject: 'economics',
    bio: 'הכלכלן הבריטי שאיחד את ההיצע והביקוש לדיאגרמה אחת - והניח את היסוד לכלכלה המודרנית.',
    quote: '"אנחנו יכולים להתווכח אם זה הסכין העליון או התחתון של המספריים שחותך פיסת נייר. אבל ברור שיש צורך בשני הסכינים."',
  },
  {
    id: 'kahneman',
    name: 'דניאל קהנמן',
    era: '1934–2024',
    emoji: '🧠',
    // Per-subject portraits: `image` is the fallback (used when the
    // rendering context's subject has no entry in `images[]`). Every
    // Kahneman-facing surface knows its subject and resolves via
    // _thinkerImage(t, subject) — see index.html and
    // generate-share-cards.mjs. Files deliberately suffixed so no
    // filename carries implicit-subject meaning.
    image: './images/kahneman-econ.webp',
    images: {
      economics:  './images/kahneman-econ.webp',
      psychology: './images/kahneman-psy.webp',
    },
    subject: 'economics',
    // Kahneman was a psychologist by training whose Nobel was in economics.
    // Primary bucket is economics (his Nobel context, frame color); the
    // subjects[] array lets dialogues in either bucket reference him without
    // tripping the validator's single-subject mismatch check.
    subjects: ['economics', 'psychology'],
    bio: 'הפסיכולוג הישראלי-אמריקאי שזכה בפרס נובל לכלכלה ב-2002 על הצגת ההטיות הקוגניטיביות שמשפיעות על החלטות כלכליות.',
    quote: '"הפסד של 100 דולר מורגש בערך פי שניים יותר מרווח של 100 דולר."',
  },
  {
    id: 'ricardo',
    name: 'דייוויד ריקרדו',
    era: '1772–1823',
    emoji: '🌾',
    image: './images/ricardo.webp',
    subject: 'economics',
    bio: 'הכלכלן הבריטי שניסח את חוק התפוקה השולית הפוחתת ואת תאוריית חלוקת ההכנסות בין מעמדות.',
    quote: '"כשמוסיפים יותר ויותר עבודה לאותה כמות של אדמה - היחידה הנוספת של עבודה תוסיף פחות תפוקה מהקודמת."',
  },
  {
    id: 'piketty',
    name: 'תומאס פיקטי',
    era: '1971–',
    emoji: '📊',
    image: './images/piketty.webp',
    subject: 'economics',
    bio: 'הכלכלן הצרפתי שמדד את ההון על פני 300 שנה, וגילה את הנוסחה r > g - תשואת ההון גדולה תמיד מקצב הצמיחה.',
    quote: '״כאשר תשואת ההון חורגת באופן מתמשך משיעור הצמיחה של הכלכלה - עושר תורשתי גדל מהר יותר מהכלכלה כולה.״',
  },
  {
    id: 'aquinas',
    name: 'תומאס אקווינס',
    era: '1225–1274',
    emoji: '✝️',
    // Aquinas crosses two subjects. In economics he's the just-price
    // thinker; in philosophy ch7 ("God, Faith and Proof") he's the
    // cosmological-argument thinker. Kahneman-shape multi-subject
    // entry: single id, `image` is the fallback (economics file, matching
    // his primary subject), `images{}` holds the per-subject portrait,
    // `subject` stays economics as primary (where he debuted), and
    // `subjects` lists both so the validator doesn't flag a philosophy
    // dialogue referencing an economics-only id.
    image: './images/aquinas.webp',
    images: {
      economics:  './images/aquinas.webp',
      philosophy: './images/aquinas-philo.webp',
    },
    subject: 'economics',
    subjects: ['economics', 'philosophy'],
    bio: 'נזיר דומיניקני ופילוסוף מימי הביניים שניסח את הרעיון של "המחיר הצודק", וקבע שלא כל מה שחוקי בשוק הוא צודק.',
    quote: '״למכור דבר ביותר מערכו האמיתי הוא חטא, אפילו אם אין חוק שאוסר זאת.״',
  },
  {
    id: 'pareto',
    name: 'וילפרדו פארטו',
    era: '1848–1923',
    emoji: '⚖️',
    image: './images/pareto.webp',
    subject: 'economics',
    bio: 'הכלכלן האיטלקי שניסה להפריד את הכלכלה משאלות מוסר, וניסח את מושג "יעילות פארטו" שהפך לבסיס הכלכלה המודרנית.',
    quote: '״מצב כלכלי הוא אופטימלי כאשר אי אפשר לשפר את רווחתו של אדם אחד בלי להפחית את רווחתו של אדם אחר.״',
  },
  {
    id: 'rawls',
    name: 'ג\'ון רולס',
    era: '1921–2002',
    emoji: '⚖️',
    image: './images/rawls.webp',
    // R36b item 3 — per-subject art slot wired. The `images` map is
    // consulted by _thinkerImage(t, subject) before falling back to
    // `image`. The economics file (`./images/rawls-econ.webp`) does
    // not exist yet — until it's created, `_thinkerImage` returns a
    // 404-ing URL on the economics side, which is intentional so
    // the missing-art state is visually loud. Needed asset: 670×1200
    // webp (same house settings as the other blue economics cards).
    images: {
      philosophy: './images/rawls.webp',
      economics:  './images/rawls-econ.webp',
    },
    subject: 'economics',
    subjects: ['economics', 'philosophy'],
    bio: 'הפילוסוף האמריקאי שניסח את "מסך הבערות", ניסוי מחשבתי שמנסה להגדיר חברה צודקת מבלי לדעת מה יהיה מיקומך בה.',
    quote: '״רק מאחורי מסך של בערות, נוכל לבחור עקרונות צדק אמיתיים.״',
  },
  {
    id: 'nozick',
    name: 'רוברט נוזיק',
    era: '1938–2002',
    emoji: '🗽',
    image: './images/nozick.webp',
    images: {
      philosophy: './images/nozick.webp',
      economics:  './images/nozick-econ.webp',
    },
    subject: 'economics',
    subjects: ['economics', 'philosophy'],
    bio: 'הפילוסוף האמריקאי הליברטריאני שניסח את "צדק כזכאות" כתגובה לרולס: צדק נמדד בתהליך, לא בתוצאה.',
    quote: '״מצב צודק הוא כל מצב שהושג בדרכים צודקות.״',
  },
  {
    id: 'hayek',
    name: 'פרידריך הייק',
    era: '1899–1992',
    emoji: '🌬️',
    image: './images/hayek.webp',
    subject: 'economics',
    bio: 'הכלכלן האוסטרי-בריטי שטען שהמושג "צדק חברתי" חסר משמעות: לא ניתן לכנות תוצאה של תהליך ספונטני "צודקת" או "לא צודקת".',
    quote: '״צדק יכול להיות תכונה של התנהגות אנושית, אך לא של מצב שאיש לא יצר במכוון.״',
  },
  // ─── Economics chapter 5 — "Growth and Development" ───
  {
    id: 'solow',
    name: 'רוברט סולו',
    era: '1924–2023',
    emoji: '📈',
    image: './images/solow.webp',
    subject: 'economics',
    bio: 'כלכלן אמריקאי חתן פרס נובל. הראה על בסיס נתוני ארה"ב מ־1909 עד 1949 שאת רוב הצמיחה הכלכלית אי אפשר להסביר בהצטברות הון, ושהשארית הלא־מוסברת, שכונתה מאוחר יותר "שארית סולו", מגלמת את הטכנולוגיה ואת הפרודוקטיביות. זכה בפרס נובל ב־1987.',
    quote: '"אני משתמש בביטוי \'שינוי טכנולוגי\' כקיצור לכל סוג של תזוזה בפונקציית הייצור."',
  },
  {
    id: 'romer',
    name: 'פול רומר',
    era: '1955–',
    emoji: '💡',
    image: './images/romer.webp',
    subject: 'economics',
    bio: 'כלכלן אמריקאי חתן פרס נובל. ענה על השאלה שסולו השאיר פתוחה, מאיפה מגיעה הטכנולוגיה, על ידי הכנסת הרעיונות אל תוך המודל הכלכלי. רעיונות נוצרים על ידי אנשים המגיבים לתמריצים, ובניגוד להון פיזי הם אינם יריבים: נוסחה אחת יכולה לשרת מיליון מפעלים בעת ובעונה אחת. זכה בפרס נובל ב־2018.',
    quote: '"צמיחה כלכלית מתרחשת בכל פעם שאנשים לוקחים משאבים ומסדרים אותם מחדש בדרכים בעלות ערך רב יותר."',
  },
  // North source-line note: the docx source for chapter 5 dialogue 3
  // smoothed the Nobel-lecture line — dropped "then" (×2), singularized
  // "activities" → "activity" (×4), and removed the "organizations —
  // firms —" parenthetical. The card and the dialogue's source block
  // both use the real Nobel-lecture wording (1993). Em-dashes are
  // preserved because they are North\'s punctuation, not editorial
  // prose — the "no em-dashes" project rule does not apply inside a
  // quoted source. If the docx surfaces again, do not reintroduce the
  // smoothed version.
  {
    id: 'north',
    name: 'דאגלס נורת',
    era: '1920–2015',
    emoji: '🎲',
    image: './images/north.webp',
    subject: 'economics',
    bio: 'היסטוריון כלכלי אמריקאי חתן פרס נובל. הגדיר את המוסדות כ"כללי המשחק", ובכללם חוקים פורמליים, נורמות בלתי־כתובות והאכיפה שלהם, וטען שהכללים האלה מסבירים מדוע ארצות מסוימות צומחות בעוד אחרות לא, גם כשאותה טכנולוגיה זמינה לכולן. זכה בפרס נובל ב־1993.',
    quote: '"אם המסגרת המוסדית מתגמלת פיראטיות, יקומו ארגונים פיראטיים; ואם המסגרת המוסדית מתגמלת פעילויות יצרניות, יקומו ארגונים — חברות — שיעסקו בפעילויות יצרניות."',
  },
  // Acemoglu entry covers the joint Acemoglu-and-Robinson dialogue
  // (chapter 5 dialogue 4) the same way the deci entry covers
  // Deci-and-Ryan in psychology chapter 2. The dialogue\'s thinker
  // display reads "אצ\'מוגלו ורובינסון" / "Acemoglu and Robinson",
  // thinkerId is \'acemoglu\', and Robinson has no separate card.
  {
    id: 'acemoglu',
    name: 'דארון אצ\'מוגלו',
    era: '1967–',
    emoji: '🗺️',
    image: './images/acemoglu.webp',
    subject: 'economics',
    bio: 'כלכלן טורקי־אמריקאי חתן פרס נובל. יחד עם מדען המדינה ג\'יימס רובינסון, חידד את הטענה של נורת על המוסדות בספרם "מדוע מדינות נכשלות" (2012), בהבחנה בין מוסדות מכילים, שמפזרים כוח כלכלי ופוליטי באופן רחב, לבין מוסדות מנצלים, המשרתים קבוצת עלית קטנה. טען שגם כאשר מוסדות מכילים יפיקו יותר עושר, העלית מתנגדת להם כי היא עלולה לאבד את מעמדה. זכה בפרס נובל ב־2024, יחד עם סיימון ג\'ונסון.',
    quote: '"הם חיים בעולם אחר, שעוצב על ידי מוסדות שונים."',
  },
  // Easterly source-line note: the docx wrote "efforts by those who
  // do care", but the real Easterly line (The White Man\'s Burden,
  // 2006) uses "efforts of those who do care". Card + dialogue source
  // both use the real wording. Do not reintroduce the "by" version.
  {
    id: 'easterly',
    name: 'ויליאם איסטרלי',
    era: '1957–',
    emoji: '🔍',
    image: './images/easterly.webp',
    subject: 'economics',
    bio: 'כלכלן אמריקאי. עבד במשך שנים בבנק העולמי והפך לאחד המבקרים החדים ביותר של סיוע לפיתוח. טען שהמערב הוציא טריליונים על תוכניות שנקבעו מלמעלה ולא הגיעו ליעדיהן, בעוד התערבויות זולות שבוצעו על ידי "מחפשים" מקומיים הגיעו לאנשים שהתוכניות לא הגיעו אליהם. הפיץ את ההבחנה בין מתכננים למחפשים בספרו "משא האדם הלבן" (2006).',
    quote: '"אנשים עניים מתים לא רק בגלל אדישות העולם לעוני שלהם, אלא גם בגלל מאמצים לא יעילים של אלה שכן איכפת להם."',
  },
  // Economics chapter 6 — "Behavioral Economics". Kahneman already defined
  // above (dual-subject entry, appears in psychology ch1 and economics ch6
  // dialogue 2 under the "Kahneman and Tversky" display). Simon, Thaler,
  // Shiller and Gigerenzer are new. No Tversky card (Kahneman-and-Tversky
  // uses the Deci-and-Ryan pattern). No Sunstein card (Thaler-and-Sunstein
  // dialogue reuses the thaler id, same pattern).
  //
  // Simon card quote: canonical bounded-rationality statement from
  // Models of Man (1957), p. 198. The docx's dialogue source cited
  // Simon's 1978 Nobel lecture with a smoothed satisficing summary;
  // card + dialogue source both now use the Models of Man line.
  //
  // Thaler card quote: opening sentence of "Mental Accounting Matters"
  // (JBDM, 1999). Replaces the docx's smoothed two-sentence paraphrase
  // of Thaler's mental-accounting examples from Misbehaving (2015).
  //
  // Shiller card quote: the headline finding from the 1981 AER paper
  // "Do Stock Prices Move Too Much", restored to the published abstract
  // wording (docx had dropped "far" and "real").
  //
  // Gigerenzer card quote: verbatim definition of a heuristic from
  // Gigerenzer and Gaissmaier, "Heuristic Decision Making" (Annual
  // Review of Psychology, 2011). Replaces the docx's version, which
  // was explicitly labelled "based on" Rationality for Mortals and
  // was therefore a paraphrase.
  {
    id: 'simon',
    name: 'הרברט סיימון',
    era: '1916–2001',
    emoji: '🧩',
    image: './images/simon.webp',
    subject: 'economics',
    bio: 'כלכלן, פסיכולוג וחלוץ הבינה המלאכותית האמריקאי שחתר תחת ההנחה שבני אדם ממקסמים. טבע את המונחים "רציונליות חסומה" ו"הסתפקות": מחפשים עד שמוצאים משהו מספיק טוב, ואז עוצרים, לא כפשרה מתוך חולשה אלא כנוהל יעיל. פרס נובל בכלכלה, 1978.',
    quote: '"יכולת המוח האנושי לנסח ולפתור בעיות מורכבות קטנה מאוד ביחס לגודל הבעיות שפתרונן נדרש כדי לנהוג באופן רציונלי אובייקטיבי בעולם האמיתי."',
  },
  {
    id: 'thaler',
    name: 'ריצ\'רד תיילר',
    era: '1945–',
    emoji: '🪙',
    image: './images/thaler.webp',
    subject: 'economics',
    bio: 'הכלכלן האמריקאי שהכניס את הפסיכולוגיה אל תוך הכלכלה. חקר את "אפקט הבעלות", שלפיו אנשים דורשים יותר כסף כדי לוותר על חפץ ממה שהם מוכנים לשלם כדי לקנותו, ואת "החשבונאות המנטלית", שבה כסף מחולק בראש לקופות עם כללים שונים. יחד עם כאס סנסטיין פיתח את רעיון ה"דחיפה": עיצוב הסביבה כך שבחירות שמשרתות אותנו יהיו הקלות ביותר. פרס נובל בכלכלה, 2017.',
    quote: '"חשבונאות מנטלית היא מכלול הפעולות הקוגניטיביות שבהן אנשים ומשקי בית משתמשים כדי לארגן, להעריך ולעקוב אחר פעילויות פיננסיות."',
  },
  {
    id: 'veblen',
    name: 'תורסטיין וובלן',
    era: '1857–1929',
    emoji: '💎',
    image: './images/veblen.webp',
    subject: 'economics',
    bio: 'כלכלן וסוציולוג אמריקאי שראה בצריכה סימן חברתי. בספרו "תורת המעמד הפנוי" (1899) טבע את המושג "צריכה ראוותנית": קנייה של דברים יקרים כדי להציג מעמד, ולא רק כדי להשתמש בהם.',
    quote: '"כדי לזכות בהערכת הזולת ולשמור עליה, אין די בכך שיהיה לאדם עושר או כוח. העושר או הכוח צריכים להיות מוצגים לראווה, שכן הערכה ניתנת רק על סמך ראיות."',
  },
  {
    id: 'galbraith',
    name: 'ג\'ון קנת\' גלברייט',
    era: '1908–2006',
    emoji: '📺',
    image: './images/galbraith.webp',
    subject: 'economics',
    bio: 'כלכלן אמריקאי ממוצא קנדי, פרופסור בהרווארד ויועץ של הנשיא קנדי. בספרו "החברה האמידה" (1958) טען שחברות עשירות מייצרות את הרצונות שהן מספקות, ונעשות עשירות בסחורות פרטיות ועניות בשירותים ציבוריים.',
    quote: '"ככל שחברה נעשית אמידה יותר, הרצונות נוצרים יותר ויותר על ידי התהליך שבו הם מסופקים."',
  },
  {
    id: 'shiller',
    name: 'רוברט שילר',
    era: '1946–',
    emoji: '🎢',
    image: './images/shiller.webp',
    subject: 'economics',
    bio: 'הכלכלן האמריקאי שהראה שמחירי מניות נעים הרבה יותר ממה שהעובדות מצדיקות, פי חמישה עד שלושה עשר. חיבר את הפסיכולוגיה לכלכלת שווקים, ופרסם את "Irrational Exuberance" ב-2000, רגע לפני התפוצצות בועת הדוט-קום, ובמהדורת 2005 התריע על שוק הדיור. פרס נובל בכלכלה, 2013.',
    quote: '"מדדי התנודתיות של מחירי המניות במאה האחרונה נראים גבוהים מדי בהרבה, פי חמישה עד שלושה עשר ממה שאפשר לייחס למידע חדש על דיבידנדים ריאליים עתידיים."',
  },
  {
    id: 'gigerenzer',
    name: 'גרד גיגרנצר',
    era: '1947–',
    emoji: '🧭',
    image: './images/gigerenzer.webp',
    subject: 'economics',
    bio: 'הפסיכולוג הגרמני שחלק על הגישה של כהנמן וטברסקי. טען שקיצורי דרך קוגניטיביים אינם פגם אלא כלי: היוריסטיקה שמתעלמת מרוב המידע עשויה להיות מדויקת ויעילה יותר משיטות מורכבות, אם היא מותאמת לסביבה שבה היא פועלת. מנהל ותיק במכון מקס פלנק בברלין, מחבר "רציונליות לבני תמותה" (2008).',
    quote: '"היוריסטיקה היא אסטרטגיה שמתעלמת מחלק מהמידע, במטרה לקבל החלטות מהר יותר, בחיסכון רב יותר ו/או במדויק יותר משיטות מורכבות יותר."',
  },
  // ───── Economics chapter 7 — "Money and Crises". Minsky (D1), Bagehot
  // (D2), Fisher (D3), Reinhart-and-Rogoff (D5) are new; Friedman (D4) is
  // reused from chapter 1. D6 is the chapter summary (thinkerId: null,
  // isSummary: true), no card. Reinhart and Rogoff share one card using
  // the Rogoff portrait (./images/rogoff.webp) until a joint illustration
  // lands — same Deci-and-Ryan / Kahneman-and-Tversky pattern used
  // elsewhere, with a combined display name on the dialogue thinker.
  //
  // Source-quote provenance on the three verified-and-corrected sources:
  //   Minsky  → attribution shifted from Can "It" Happen Again? (1982, as the
  //             docx had it) to John Maynard Keynes (Columbia University
  //             Press, 1975, p. 126), the only verifiable source for the
  //             "Stability, even of an expansion, is destabilizing…" line.
  //             The 1982 attribution the docx carried is a secondary-source
  //             error, repeated across the web. "the more adventuresome"
  //             restored (dropped in some citations).
  //   Bagehot → short form with ellipsis; the quote is in Lombard Street ch
  //             II (Project Gutenberg lines 1230–1232). The docx had "a
  //             monetary market" — Bagehot writes "the money market"
  //             throughout the book (and the book's subtitle is "A
  //             Description of the Money Market"); corrected to his
  //             wording, trailing clause "when a foreign drain is added to
  //             a domestic drain" cut with a Unicode ellipsis.
  //   Fisher  → "key" → "chief secret" (per the 1933 Econometrica paper,
  //             §17 p. 344, verified from the FRASER-hosted scan); "Here is
  //             the great paradox" → "Then we have the great paradox" (per
  //             source); mid-sentence "mass effect of the stampede"
  //             clause cut with an ellipsis to preserve the two signature
  //             sentences cleanly.
  // Bernanke, Reinhart+Rogoff and the FCIC quotes are verified direct and
  // ship as the docx has them. No em-dashes in any copy.
  {
    id: 'minsky',
    name: 'היימן מינסקי',
    era: '1919–1996',
    emoji: '🌊',
    image: './images/minsky.webp',
    subject: 'economics',
    bio: 'הכלכלן האמריקאי שטען שהמשברים הפיננסיים אינם זעזועים חיצוניים אלא תוצר פנימי של השקט שקדם להם. פיתח את "השערת חוסר היציבות הפיננסית" והבחין בין מימון מגודר, ספקולטיבי ופונזי. נותר בשולי הזרם המרכזי כמעט כל חייו, ושמו חזר לכותרות ב-2008, כש"רגע מינסקי" הפך למונח שגור.',
    quote: '״יציבות, גם של התרחבות, היא מערערת יציבות, משום שהמימון הנועז יותר של השקעות משתלם למובילים, והאחרים הולכים בעקבותיהם.״',
  },
  {
    id: 'bagehot',
    name: 'וולטר בייג\'הוט',
    era: '1826–1877',
    emoji: '🏛️',
    image: './images/bagehot.webp',
    subject: 'economics',
    bio: 'עורך העיתון "האקונומיסט" במאה התשע עשרה, שניסח את תפקידו של הבנק המרכזי כמלווה של מוצא אחרון: ברגע של פאניקה יש ללוות בהיקף גדול, בריבית גבוהה ונגד ביטחונות טובים, כדי להציל בנקים נזילים ולהפיל חדלי פירעון. ספרו "לומברד סטריט" (1873) נותר הטקסט המכונן של פעולת בנק מרכזי במשבר.',
    quote: '״הלוואות גדולות מאוד בריבית גבוהה מאוד הן התרופה הטובה ביותר למחלה החמורה ביותר של שוק הכסף…״',
  },
  {
    id: 'fisher',
    name: 'אירווינג פישר',
    era: '1867–1947',
    emoji: '📉',
    image: './images/fisher.webp',
    subject: 'economics',
    bio: 'הכלכלן האמריקאי שימים ספורים לפני התרסקות 1929 הצהיר שהמניות הגיעו ל"רמה גבוהה קבועה", והפסיד את כל הונו. ארבע שנים לאחר מכן פרסם את "התיאוריה של דפלציית חוב במשבר גדול", שהסבירה את המנגנון שהרס אותו: חוב גדול וירידת מחירים ניזונים זה מזה, והמאמץ של כל פרט להקטין את חובו מכביד עליו עוד יותר.',
    quote: '״עצם המאמץ של פרטים להקל את נטל חובותיהם מגדיל אותו… ואז עומד בפנינו הפרדוקס הגדול שהוא, לדעתי, הסוד המרכזי של רוב, אם לא כל, השפל הגדול: ככל שהחייבים משלמים יותר, כך הם חייבים יותר.״',
  },
  {
    id: 'reinhart-rogoff',
    name: 'ריינהרט ורוגוף',
    era: '1955– · 1953–',
    emoji: '🔁',
    image: './images/rogoff.webp',
    subject: 'economics',
    bio: 'קרמן ריינהרט וקנת\' רוגוף אספו נתונים על 66 מדינות לאורך שמונה מאות שנה, והראו שדפוס המשברים הפיננסיים חוזר על עצמו: הון זורם פנימה, חוב מצטבר, מחירי נכסים עולים, ואז מגיע ההסבר למה "הפעם זה שונה". בספרם מ-2009 פירקו את האמונה שמדינות עשירות חסינות ממשברים בנקאיים.',
    quote: '״משפט המפתח ב״הפעם זה שונה״ טמון באמונה המושרשת שהמשברים הפיננסיים הם דברים שקורים לאנשים אחרים, במדינות אחרות, בזמנים אחרים.״',
  },
  // ───── Philosophy chapter 7 — "God, Faith and Proof". Anselm (D1),
  // Leibniz (D4), Kierkegaard (D5) are new; Aquinas (D2) gained a second
  // subject bucket via the multi-subject rewrite above (economics →
  // economics+philosophy, kahneman pattern); Hume (D3) and James (D6)
  // are already defined above — Hume keeps his single-subject entry;
  // James gained a second subject bucket via the rewrite above
  // (psychology → psychology+philosophy, same pattern). D7 is the
  // chapter summary (thinkerId: null, isSummary: true), no card.
  {
    id: 'anselm',
    name: 'אנסלם מקנטרברי',
    era: '1033–1109',
    emoji: '🕊️',
    image: './images/anselm.webp',
    bio: 'נזיר בנדיקטיני וארכיבישוף מקנטרברי. ניסח במנחיו "פרוסלוגיון" (1078) את הטיעון שהתקבל שמו "האונטולוגי": אלוהים הוא "זה שאין להעלות על הדעת גדול ממנו", ועצם ההגדרה הזו מחייבת לדעתו שהוא קיים. הטיעון עורר מחלוקת כבר בחייו, והוא עדיין נדון עד היום.',
    quote: '״וְהִנֵּה בְּוַדַּאי, זֶה שֶׁאֵין לְהַעֲלוֹת עַל הַדַּעַת גָּדוֹל מִמֶּנּוּ אֵינוֹ יָכוֹל לִהְיוֹת בַּשֵּׂכֶל בִּלְבַד.״',
  },
  {
    id: 'leibniz',
    name: 'גוטפריד וילהלם לייבניץ',
    era: '1646–1716',
    emoji: '⚖️',
    image: './images/leibniz.webp',
    bio: 'פילוסוף ומתמטיקאי גרמני, אחד הפולימתים הגדולים של המאה השבע עשרה. פיתח במקביל לניוטון את החשבון הדיפרנציאלי, ובפילוסופיה ניסה להסביר את הסבל בעולם בטענה שאלוהים, בשל טובו ויכולתו, בחר לברוא את "העולם הטוב ביותר האפשרי". וולטר לעג לרעיון ב"קנדיד" (1759), והוויכוח על טענת הטיאודיציאה לא נפסק מאז.',
    quote: '״העולם הנוכחי הוא הטוב ביותר שבין העולמות האפשריים.״',
  },
  {
    id: 'kierkegaard',
    name: 'סרן קירקגור',
    era: '1813–1855',
    emoji: '🪜',
    image: './images/kierkegaard.webp',
    bio: 'פילוסוף דני, נחשב לאבי האקזיסטנציאליזם. חלק על ההרגל להציג את האמונה כמסקנה הגיונית ממה שהתגלה בעולם. בספריו "חיל ורעדה" (1843) ו"פחד ורעד" טען שהאמונה היא "קפיצה": מעשה של הפרט, לא ראיה, ודווקא כשהנתונים אינם מכריעים היא נדרשת.',
    quote: '״האמונה היא דווקא אותו פרדוקס: שהפרט כפרט עומד מעל לכלל.״',
  },
  // ───── Psychology chapter 7 — "Whom does therapy serve?" (new in ch7).
  // Lacan: D1 + D2. Frances: D4. Illouz: D5. Han: D6. Foucault (D3) is
  // reused from the ch5 entry above. All four carry subject:'psychology'
  // explicitly (default-bucket is philosophy — index.html:19370).
  {
    id: 'lacan',
    name: 'ז\'אק לאקאן',
    era: '1901–1981',
    emoji: '🪞',
    image: './images/lacan.webp',
    subject: 'psychology',
    bio: 'פסיכואנליטיקאי צרפתי, מהדמויות המשפיעות ביותר בפסיכואנליזה אחרי פרויד. קרא ל"חזרה לפרויד" מתוך טענה שהפסיכואנליזה האמריקאית הפכה אותו לכלי להסתגלות ולחיזוק ה"אני". טען שהלא-מודע מובנה כשפה, ושה"אני" הוא דימוי ולא המרכז של האדם. סמינר שלו, שהתקיים בפריז במשך קרוב לשלושים שנה, הפך לדיאלוג המכונן של הפסיכואנליזה הצרפתית.',
    quote: '״הלא-מודע מובנה כשפה.״',
  },
  {
    id: 'frances',
    name: 'אלן פרנסס',
    era: '1942–',
    emoji: '📘',
    image: './images/frances.webp',
    subject: 'psychology',
    bio: 'פסיכיאטר אמריקאי שעמד בראש הצוות שכתב את DSM-IV (1994), ספר האבחנות הפסיכיאטרי המרכזי בעולם. בעשור שלאחר מכן התייצב כאחד המבקרים החריפים של ההרחבה שהתרחשה בהגדרת ההפרעות הנפשיות, כולל בעבודתו שלו. בספרו "להציל את הנורמלי" (2013) טבע את המונח "אינפלציית אבחון".',
    quote: '״חלקו וידוי אשמה, חלקו כתב אישום, וחלקו זעקה.״',
  },
  {
    id: 'illouz',
    name: 'אווה אילוז',
    era: '1961–',
    emoji: '📈',
    image: './images/illouz.webp',
    subject: 'psychology',
    bio: 'סוציולוגית ישראלית ילידת מרוקו, פרופסורה באוניברסיטה העברית בירושלים. חוקרת כיצד שפת הרגש והשפה הכלכלית מעצבות זו את זו. בספרה "אינטימיות קרה: עלייתו של הקפיטליזם הרגשי" (2007) טבעה את המונח "קפיטליזם רגשי": תרבות שבה הרגש הפך למשאב שמנהלים, משפרים ומציגים.',
    quote: '״קפיטליזם רגשי הוא תרבות שבה השיח והמעשה הרגשיים והכלכליים מעצבים אלה את אלה.״',
  },
  {
    id: 'han',
    name: 'ביונג-צ\'ול האן',
    era: '1959–',
    emoji: '🔥',
    image: './images/han.webp',
    subject: 'psychology',
    bio: 'פילוסוף קוריאני-גרמני, מרצה באוניברסיטה לאמנויות של ברלין. ממשיך את הביקורת של פוקו, אך טוען שחברת המשמעת התחלפה בחברת הישגים: במקום איסורים חיצוניים, האדם מנצל את עצמו מרצון בשם ה"אפשרות". בספרו "חברת העייפות" (2010) תיאר שחיקה ודיכאון לא כפגמים אישיים, אלא כסימפטומים של משטר שבו אין נקודה שבה מותר לעצור.',
    quote: '״סובייקט ההישגים מנצל את עצמו עד שהוא נשחק עד תום. בכך, הוא ממש חירות שהורסת את עצמה.״',
  },
  // Psychology bonusPsy2 ("Can You Trust the Crowd?") — three new
  // thinkers. Surowiecki's "Wisdom of Crowds" is quoted in D5 as the
  // source for the chapter's framing, but he has no thinker card and
  // D5 is a no-thinker day.
  {
    id: 'galton',
    name: 'פרנסיס גלטון',
    era: '1822–1911',
    emoji: '🐂',
    image: './images/galton.webp',
    subject: 'psychology',
    bio: 'מדען וסטטיסטיקאי בריטי, ממקימי הסטטיסטיקה המודרנית. ב-1907 פרסם ב-Nature את ניתוח 787 הניחושים ביריד חקלאי של משקל שור, והראה שהחציון של הניחושים קלע כמעט למשקל האמיתי. ההמחשה הזו, שנודעה כ"קול העם" (Vox Populi), עומדת ביסוד הרעיון המודרני של חוכמת ההמונים.',
    quote: '"לפי העיקרון הדמוקרטי של \'קול אחד, ערך אחד\', האומדן האמצעי מבטא את קול העם."',
  },
  {
    id: 'asch',
    name: 'סולומון אש',
    era: '1907–1996',
    emoji: '📏',
    image: './images/asch.webp',
    subject: 'psychology',
    bio: 'פסיכולוג חברתי פולני-אמריקאי. בשנות ה-50 של המאה ה-20 ערך את ניסויי הקווים המפורסמים, שבהם הראה שאנשים מוכנים להסכים עם תשובה שגויה של הקבוצה אפילו כשהעדות החושית ברורה. הניסויים הפכו לאחת ההמחשות הקלאסיות לכוחה של השפעה חברתית ולחולשתה של השיפוט העצמאי בתוך קבוצה.',
    quote: '"שצעירים נבונים למדי ובעלי כוונות טובות מוכנים לקרוא ללבן שחור, זהו עניין מדאיג."',
  },
  {
    id: 'festinger',
    name: 'ליאון פסטינגר',
    era: '1919–1989',
    emoji: '🌀',
    image: './images/festinger.webp',
    subject: 'psychology',
    bio: 'פסיכולוג חברתי אמריקאי, מנסח תיאוריית הדיסוננס הקוגניטיבי. ב-1954 חדר עם עמיתיו לקבוצת מאמיני "מבול" ותיעד כיצד חברי הקבוצה הגיבו לכישלון הנבואה. ב-1957 פרסם את "A Theory of Cognitive Dissonance", שהציב את הדיסוננס כאחד המושגים המרכזיים של הפסיכולוגיה החברתית במחצית השנייה של המאה ה-20.',
    quote: '"אדם בעל שכנוע עמוק הוא אדם שקשה לשנות את דעתו."',
  },
  // Philosophy bonus3 ("The Philosophy of GTA") — two new thinkers.
  // Nguyen (D3) + Morgan Luck (D6). Nietzsche (D4) is reused from the
  // existing entry above.
  {
    id: 'nguyen',
    name: 'ק. ת\'י נגוין',
    era: '1973–',
    emoji: '🎮',
    image: './images/nguyen.webp',
    subject: 'philosophy',
    bio: 'פילוסוף אמריקאי־וייטנאמי, פרופסור באוניברסיטת יוטה. חוקר משחקים, אמון וקהילות, ומציע לראות במשחקים צורה אמנותית ייחודית: אמנות של פעולה. ספרו "Games: Agency as Art" (2020) טוען שבמשחקים אנחנו מאמצים זהויות ומטרות זמניות לשם ההנאה שבפעולה, ושזוהי מתנה שאין לה מקבילה באמנויות אחרות.',
    quote: '"במשחקים רבים איננו משחקים כדי לנצח. במקום זאת, אנחנו מאמצים עניין זמני בניצחון למען החוויה של השאיפה אליו."',
  },
  {
    id: 'morgan-luck',
    name: 'מורגן לאק',
    era: 'בן זמננו',
    emoji: '🕹️',
    image: './images/morgan-luck.webp',
    subject: 'philosophy',
    bio: 'פילוסוף אוסטרלי, מרצה באוניברסיטת צ\'רלס סטרט. חוקר אתיקה של משחקי וידאו ופילוסופיה של הבידור. במאמרו "The Gamer\'s Dilemma" (2009) הוא ניסח דילמה שהפכה לאבן יסוד בשדה: מדוע נראה לנו שרצח וירטואלי מותר אך מעשים וירטואליים אחרים אסורים, ומהו ההבדל המוסרי שמצדיק את ההבחנה?',
    quote: '"יש שיטענו כי רצח וירטואלי אינו אי־מוסרי יותר מלקיחת רגלי במשחק שחמט."',
  },
  // Psychology bonusPsyPower ("Does Power Change Us?") — four new thinkers.
  // Source: ~/Downloads/thinkers-power.json (authored by Omer Roth).
  { id: 'kipnis',    name: 'דיוויד קיפניס',  era: '1924–1999', emoji: '👔', image: './images/kipnis.webp',    subject: 'psychology', bio: 'פסיכולוג חברתי אמריקאי שלימד באוניברסיטת טמפל, והיה מחלוצי הפסיכולוגיה של הכוח. במחקר שלו מ-1972, "האם כוח משחית?", הוא נתן לסטודנטים סמכות על עובדים מדומים, ומצא שהכוח שינה את הדרך שבה הם ראו את הכפופים להם.', quote: '"לא נמצאה תמיכה בניבוי שהשליטה בכוח תעלה את הדימוי העצמי."' },
  { id: 'zimbardo',  name: 'פיליפ זימבארדו', era: '1933–2024', emoji: '🕶️', image: './images/zimbardo.webp',  subject: 'psychology', bio: 'פסיכולוג אמריקאי ופרופסור ותיק בסטנפורד, שנודע בזכות ניסוי הכלא של סטנפורד מ-1971, אחד המחקרים המפורסמים והמבוקרים ביותר בפסיכולוגיה. בספרו "אפקט לוציפר" (2007) טען שמצבים יכולים להוביל אנשים רגילים לפגוע באחרים, ובהמשך הקים פרויקט שמטרתו לטפח גבורה יומיומית.', quote: '"הקו בין טוב לרע חדיר. כל אחד מאיתנו יכול לחצות אותו."' },
  { id: 'keltner',   name: 'דאכר קלטנר',    era: '1962–',     emoji: '🤝', image: './images/keltner.webp',   subject: 'psychology', bio: 'פסיכולוג אמריקאי מאוניברסיטת קליפורניה בברקלי, ומנהל מייסד של מרכז Greater Good שם. הוא חוקר רגשות, טוב לב וכוח, ייעץ לפיקסאר בסרט "הקול בראש", ובספרו "פרדוקס הכוח" (2016) טען שאנחנו משיגים כוח בזכות אמפתיה, אבל עלולים לאבד אותה אחרי שהוא בידינו.', quote: '"כוח הוא היכולת לחולל שינוי בעולם באמצעות השפעה על אחרים."' },
  { id: 'milgram',   name: 'סטנלי מילגרם',  era: '1933–1984', emoji: '⚡', image: './images/milgram.webp',   subject: 'psychology', bio: 'פסיכולוג חברתי אמריקאי שכחוקר צעיר בייל, בתחילת שנות ה-60, ערך את ניסויי הציות שהראו עד כמה רחוק אנשים רגילים מוכנים ללכת כשבעל סמכות אומר להם להמשיך. הוא ערך גם את מחקר "העולם הקטן", שממנו צמח הרעיון של שש דרגות של הפרדה.', quote: '"אנשים רגילים, שפשוט עושים את עבודתם ובלי שום עוינות מיוחדת מצידם, יכולים להפוך לסוכנים בתהליך הרסני נורא."' },
  // Six thinkers for the three new bonus chapters (philosophy bonus4,
  // psychology bonusPsy4, economics bonusEcon4). Quotes verified against
  // primary or interview sources (citation after the quote).
  { id: 'epicurus', name: 'אפיקורוס', era: '341–270 לפנה"ס', emoji: '🌿', image: './images/epicurus.webp', subject: 'philosophy', bio: 'פילוסוף יווני, מייסד האסכולה האפיקוראית ב"גן" באתונה. לימד שתכלית החיים היא הנאה, אבל לא במובן הנפוץ היום. הוא התכוון להעדר כאב גופני והפרעה נפשית, מצב של שלווה פנימית שקרא לו אטאראקסיה.', quote: '"אם ברצונך להעשיר את פיתוקלס, אל תוסיף לעושרו, אלא הפחת מתשוקותיו." (מצוטט אצל סנקה, אגרות לוקיליוס, 21.7)' },
  { id: 'seneca',   name: 'לוקיוס אננאוס סנקה', era: 'כ-4 לפנה"ס – 65 לספירה', emoji: '⌛', image: './images/seneca.webp', subject: 'philosophy', bio: 'פילוסוף סטואי רומי, מחזאי ויועץ הקיסר נירון. בחיבור "על קוצר החיים" טען שהחיים ארוכים מספיק אם לא מבזבזים אותם, ושאנשים שומרים על רכושם ומוסרים את הזמן שלהם בקלות.', quote: '"אין לנו זמן מועט לחיות, אלא שאנחנו מבזבזים חלק גדול ממנו." (על קוצר החיים, פרק 1)' },
  { id: 'mischel', name: 'וולטר מישל', era: '1930–2018', emoji: '🍬', image: './images/mischel.webp', subject: 'psychology', bio: 'פסיכולוג אמריקאי, מחברם של "ניסויי המרשמלו" בסטנפורד. הראה שילדים שהצליחו לדחות סיפוקים השתמשו באסטרטגיות חשיבה: הסיחו את הדעת, שינו את המשמעות של הפיתוי. כוח הרצון, לדבריו, הוא מיומנות קוגניטיבית הניתנת ללמידה.', quote: '"לא משנה עד כמה קשה לכם לעמוד בפיתויים, יש דרכים לחזק את השליטה העצמית אם יש לכם מוטיבציה להשתמש בהן." (ראיון ל-Science News על "ניסוי המרשמלו", 2014)' },
  { id: 'prochaska', name: 'ג\'יימס פרוצ\'סקה', era: '1942–', emoji: '🔄', image: './images/prochaska.webp', subject: 'psychology', bio: 'פסיכולוג אמריקאי מאוניברסיטת רוד איילנד. פיתח יחד עם קולגיו את המודל הטרנסתאורטי של שינוי התנהגות, שמתאר שינוי כתהליך בעל חמישה שלבים ולא כאירוע חד-פעמי. החזרות לאחור, לפי המודל שלו, הן חלק נורמלי מהמסע.', quote: '"האופן שבו אנשים משנים בכוונה התנהגויות ממכרות, עם טיפול ובלעדיו, אינו מובן היטב למדעני ההתנהגות." (פרוצ\'סקה, דיקלמנטה ונורקרוס, "In Search of How People Change", American Psychologist, 1992)' },
  { id: 'fama',    name: 'יוג\'ין פאמה',   era: '1939–', emoji: '📈', image: './images/fama.webp',    subject: 'economics', bio: 'כלכלן אמריקאי מאוניברסיטת שיקגו וחתן פרס נובל לכלכלה 2013. ניסח את השערת השוק היעיל: מחירי נכסים משקפים את המידע הזמין, ולכן קשה מאוד לחזות שינויי מחיר באופן עקבי. מחקריו היוו בסיס לקרנות המדד (אינדקס) שהפכו לפופולריות ביותר.', quote: '"שוק שבו המחירים תמיד \'משקפים במלואו\' את המידע הזמין נקרא \'יעיל\'." (פאמה, "Efficient Capital Markets", 1970)' },
  { id: 'buffett', name: 'וורן באפט', era: '1930–', emoji: '💼', image: './images/buffett.webp', subject: 'economics', bio: 'משקיע ואיש עסקים אמריקאי, יושב ראש ברקשייר האת\'אוויי. במשך עשרות שנים השיג תשואות חריגות על השוק בעזרת גישת "השקעת ערך" שלמד מבנג\'מין גרהם. ב-2007 הציע הימור של מיליון דולר שקרן מדד זולה תביס את קרנות הגידור במשך עשר שנים, וניצח.', quote: '"מחיר הוא מה שאתם משלמים. ערך הוא מה שאתם מקבלים." (מכתב שנתי לבעלי מניות ברקשייר, 2008)' },
];

const THINKERS_EN = [
  // Socrates bio/quote replaced 2026-09-29 in the card-quote audit.
  // Prior quote "I know that I know nothing" is a widely-repeated
  // tradition line that does not appear verbatim in Plato — closest
  // real passage is Apology 21d ("I neither know nor think that I
  // know"), verified there. Replaced with the trial line from Apology
  // 38a, which is (a) verified verbatim, (b) already used by the
  // onboarding taste at index.html:15817, so the card and the taste
  // now match. See the matching HE entry above for the full note.
  { id:'socrates', name:'Socrates', era:'470–399 BCE', emoji:'🦉', image:'./images/socrates.webp', bio:'The great Athenian philosopher who wrote nothing yet transformed Western thought. Famous for the Socratic method of dialogue and for what he said in defense of the philosophical life at his trial, recorded in Plato\'s "Apology" (38a).', quote:'"The unexamined life is not worth living."' },
  { id:'plato', name:'Plato', image:'./images/plato.webp', era:'428–348 BCE', emoji:'🏛', bio:'Student of Socrates and master of allegory. Developed the Theory of Forms - the world we perceive is only a shadow of true reality. Founded the Academy, the first institution of higher learning in the Western world.', quote:'"Philosophical inquiry is the liberation of the soul."' },
  { id:'russell', name:'Bertrand Russell', image:'./images/russell.webp', era:'1872–1970', emoji:'📐', bio:'British philosopher, mathematician, and Nobel laureate. Saw philosophy as a critical tool for examining life and the world - and for learning to live with uncertainty rather than false certainty.', quote:'"The philosopher is one who can live with uncertainty."' },
  { id:'wittgenstein', name:'Wittgenstein', image:'./images/wittgenstein.webp', era:'1889–1951', emoji:'🔤', bio:'One of the most influential philosophers of the 20th century. Claimed the limits of our language are the limits of our world - and that most philosophical problems dissolve once we clarify what we are actually saying.', quote:'"The limits of my language mean the limits of my world."' },
  { id:'aurelius', name:'Marcus Aurelius', image:'./images/aurelius.webp', era:'121–180 CE', emoji:'👑', bio:'Roman emperor and Stoic philosopher. Wrote the Meditations - a private journal of daily reminders - as self-discipline for living well. One of history\'s most powerful men who genuinely tried to live by his philosophy.', quote:'"The happiness of your life depends upon the quality of your thoughts."' },
  { id:'aristotle', name:'Aristotle', image:'./images/aristotle.webp', era:'384–322 BCE', emoji:'🌿', bio:'Student of Plato who ultimately broke with his teacher. Created formal logic, empirical biology, and political philosophy. Defined happiness as eudaimonia - flourishing through reason and virtue.', quote:'"Wonder is the beginning of philosophy."' },
  { id:'descartes', name:'Descartes', era:'1596–1650', image:'./images/descartes.webp', emoji:'🕯️', bio:'Father of modern philosophy. Sought a foundation for knowledge that could withstand radical doubt - and found it in the thinking self: "I think, therefore I am."', quote:'"I think, therefore I am."' },
  { id:'kant', name:'Immanuel Kant', era:'1724–1804', image:'./images/kant.webp', emoji:'⚖️', bio:'German philosopher considered one of the greatest of all time. Created the categorical imperative - a universal moral principle grounded in reason, not consequences. Famously lived by an unvarying daily schedule in Königsberg.', quote:'"Act only according to that maxim whereby you can will it to become a universal law."' },
  { id:'mill', name:'John Stuart Mill', era:'1806–1873', image:'./images/mill.webp', emoji:'🌻', bio:'British philosopher and founder of modern utilitarianism. A child prodigy who read Greek at three, and suffered a severe breakdown at 20. Developed the greatest happiness principle and championed individual liberty.', quote:'"It is better to be Socrates dissatisfied than a fool satisfied."' },
  { id:'hobbes', name:'Thomas Hobbes', era:'1588–1679', image:'./images/hobbes.webp', emoji:'👑', subject:'philosophy', bio:'English philosopher and author of Leviathan. Lived through the English Civil War and feared chaos above all. Argued that humans in a state of nature would live lives "solitary, poor, nasty, brutish, and short" - and so need a strong sovereign to guarantee security.', quote:'"To give up natural liberty and transfer it to a sovereign - this is the price of peace."' },
  { id:'rousseau', name:'Jean-Jacques Rousseau', era:'1712–1778', image:'./images/rousseau.webp', emoji:'🌿', subject:'philosophy', bio:'Swiss-French philosopher who shaped Enlightenment thought and the spirit of revolution. Argued that man is born free but everywhere lies in the chains of civilization, and that private property began inequality. Proposed that legitimate rule expresses the "general will" of the people.', quote:'"Man is born free, and everywhere he is in chains."' },
  { id:'nietzsche', name:'Friedrich Nietzsche', era:'1844–1900', image:'./images/nietzsche.webp', emoji:'⚡', bio:'German philosopher and the most incisive critic of morality in philosophical history. Did not ask "what is moral?" but "where does morality come from?" - and found resentment lurking behind many noble-sounding values.', quote:'"There are no moral facts. There is only moral interpretation of facts."' },
  { id:'hume', name:'David Hume', era:'1711–1776', image:'./images/hume.webp', emoji:'🌊', bio:'Scottish philosopher and one of the most radical empiricists. Argued that all knowledge flows from experience and that reason alone can prove nothing about the world. His problem of induction remains philosophically unsolved.', quote:'"Custom is the great guide of human life."' },
  { id:'gettier', name:'Edmund Gettier', era:'1927–2021', image:'./images/gettier.webp', emoji:'⚙️', bio:'American philosopher who upended 2500 years of epistemology with a three-page paper in 1963. His counterexamples to the justified-true-belief analysis of knowledge sparked a debate that has never fully closed.', quote:'"Justified true belief - and still not knowledge."' },
  { id:'popper', name:'Karl Popper', era:'1902–1994', image:'./images/popper.webp', emoji:'🔬', bio:'Austrian-British philosopher who proposed the falsifiability criterion for science. A theory is scientific not because it is confirmed but because it can be refuted. His critique of Freud and Marx as unscientific remains provocative.', quote:'"Science does not progress through verification - but through falsification."' },
  { id:'spinoza', name:'Baruch Spinoza', era:'1632–1677', image:'./images/spinoza.webp', emoji:'✡️', bio:'Dutch-Jewish philosopher excommunicated from his community at age 23 for his revolutionary ideas. Developed monism - the idea that God and Nature are one substance (Deus sive Natura). His Ethics, written as a geometric system, is one of the most architecturally impressive texts in all of philosophy.', quote:'"The free man thinks of nothing less than of death, and his wisdom is a meditation not on death but on life."' },
  { id:'berkeley', name:'George Berkeley', era:'1685–1753', image:'./images/berkeley.webp', emoji:'👁️', bio:'Irish philosopher and Anglican bishop who argued that matter has no independent existence. Developed subjective idealism - esse est percipi ("to be is to be perceived"). Though it seems extreme, his theory was designed to defend religion against materialism, and received unexpected support from quantum physics.', quote:'"The existence of a thing perceived by the senses is nothing different from its being perceived."' },
  { id:'thomson', name:'Judith Jarvis Thomson', era:'1929–2020', image:'./images/thomson.webp', emoji:'🦉', bio:'American moral philosopher best known for the Trolley Problem thought experiment (1967), one of the most widely used tools in ethics. Her work on rights and personal identity reshaped analytic philosophy.', quote:'"The fact that you may cause harm to one does not make it impermissible for you to save five."' },
  { id:'bostrom', name:'Nick Bostrom', era:'1973–', image:'./images/bostrom.webp', emoji:'🖥️', bio:'Swedish philosopher and founding director of the Future of Humanity Institute at Oxford. Best known for the simulation argument (2003) and his work on existential risks to humanity.', quote:'"If posthuman civilizations run a large number of simulations of their forebears, then the vast majority of all minds having experiences like ours live inside a simulation."' },
  // Chapter 5: Freedom of Choice. Spinoza, Hume, Kant already defined above.
  { id:'laplace', name:'Pierre-Simon Laplace', era:'1749–1827', image:'./images/laplace.webp', emoji:'🌌', bio:'A French mathematician and astronomer who formulated the strictest version of determinism. In 1814 he described an intellect that, knowing all positions and forces at a single moment, could compute the entire future — a thought experiment that forced generations to ask whether human choice is anything more than a line in that calculation.', quote:'"We ought to regard the present state of the universe as the effect of its anterior state and as the cause of the one which is to follow."' },
  { id:'sartre', name:'Jean-Paul Sartre', era:'1905–1980', image:'./images/sartre.webp', emoji:'🚬', bio:'French existentialist philosopher who argued that human beings are not born with a fixed essence but create themselves through their choices. His slogan "existence precedes essence" and his claim that we are "condemned to be free" shaped a generation of thinking about responsibility and bad faith. Refused the Nobel Prize for Literature in 1964.', quote:'"Man is condemned to be free."' },
  // Libet quote is a verified direct passage from the 1985 BBS paper
  // ("Unconscious Cerebral Initiative…"). Same provenance pattern as the
  // economics / Foucault entries — the dialogue's source block quotes a
  // longer line from the same paper. See CLAUDE.md § Source attributions.
  { id:'libet', name:'Benjamin Libet', era:'1916–2007', image:'./images/libet.webp', emoji:'🧠', bio:'American neuroscientist whose 1983 experiment brought the free-will debate into the laboratory. He measured brain activity before conscious decisions and found that preparation begins about a third of a second before a person is aware of deciding. Libet himself rejected the strong deterministic reading, proposing that conscious will retains a veto in the window between awareness and action.', quote:'"The role of conscious free will would be, then, not to initiate a voluntary act, but rather to control whether the act takes place."' },
  // Economics thinkers
  { id:'mill-econ', name:'John Stuart Mill', era:'1806–1873', image:'./images/mill1.webp', emoji:'🌻', subject:'economics', bio:'British philosopher and economist. Distinguished between the laws of production (natural) and the laws of distribution (social) - a distinction that changed the history of economic thought.', quote:'"The question for the future is not how to produce more - but how to distribute better."' },
  { id:'smith', name:'Adam Smith', era:'1723–1790', emoji:'🏭', image:'./images/smith.webp', subject:'economics', bio:'The Scottish economist who laid the foundations of modern economics. Famous for the "invisible hand" metaphor - a self-coordinating free market without central planning.', quote:'"It is not from the benevolence of the butcher, the brewer, or the baker that we expect our dinner, but from their regard to their own interest."' },
  { id:'locke', name:'John Locke', era:'1632–1704', emoji:'📜', image:'./images/locke.webp', subject:'philosophy', bio:'The English philosopher who formulated the philosophical basis for private property - not as a social agreement but as a natural right derived from a person\'s ownership of themselves.', quote:'"Every man has a property in his own person… the labour of his body, and the work of his hands, we may say, are properly his."' },
  { id:'samuelson', name:'Paul Samuelson', era:'1915–2009', emoji:'📊', image:'./images/samuelson.webp', subject:'economics', bio:'The first American economist to win the Nobel Prize in Economics (1970). His textbook "Economics" (1948) defined the discipline for decades.', quote:'"Economics is the study of how people and nations choose to employ scarce productive resources - labor, capital, land - to produce commodities and distribute them for consumption."' },
  { id:'marx', name:'Karl Marx', era:'1818–1883', emoji:'⚙️', image:'./images/marx.webp', subject:'economics', bio:'The German philosopher and economist who critiqued capitalism from its foundations. In Capital he developed the labor theory of value and analyzed the mechanisms of exploitation built into capitalist production.', quote:'"The history of all hitherto existing society is the history of class struggles."' },
  { id:'walras', name:'Léon Walras', era:'1834–1910', emoji:'🔢', image:'./images/walras.webp', subject:'economics', bio:'The Swiss economist who founded neo-classical economics. Developed the theory of general equilibrium - the idea that it is possible to describe mathematically how all markets in the economy reach balance simultaneously.', quote:'"Prices are the solution to a system of simultaneous equations."' },
  { id:'sandel', name:'Michael Sandel', era:'1953–', emoji:'🏛️', image:'./images/sandel.webp', subject:'economics', bio:'American political philosopher at Harvard. Known for his critique of capitalism and his argument that there are spheres of life - education, health, democracy - where money should not decide.', quote:'"The market is not a neutral tool - it injects certain values into domains where other values matter more."' },
  { id:'keynes', name:'John Maynard Keynes', era:'1883–1946', emoji:'💰', image:'./images/keynes.webp', subject:'economics', bio:'The British economist who argued that the market does not always correct itself and that governments must spend money during crises.', quote:'"In the long run, we are all dead."' },
  { id:'friedman', name:'Milton Friedman', era:'1912–2006', emoji:'🗽', image:'./images/friedman.webp', subject:'economics', bio:'The American economist from the University of Chicago who argued that the free market is the foundation of human freedom.', quote:'"There\'s no such thing as a free lunch."' },
  // Sen quote replaced 2026-09-29 in the card-quote audit. Prior quote
  // "Development is freedom." is a slogan-reformat of Sen's 1999 book
  // title "Development as Freedom" — not a sentence he wrote. Replaced
  // with a verified line from the same book. See matching HE entry
  // above for provenance detail.
  { id:'sen', name:'Amartya Sen', era:'1933–', emoji:'🌍', image:'./images/sen.webp', subject:'economics', bio:'The Indian economist and Nobel laureate who argued that real development is not GDP growth but the expansion of people\'s capabilities.', quote:'"No famine has ever taken place in the history of the world in a functioning democracy."' },
  { id:'jevons', name:'William Stanley Jevons', era:'1835–1882', emoji:'💎', image:'./images/jevons.webp', subject:'economics', bio:'The English economist who discovered "marginal utility" - that value comes not from labor, but from the desire for the next unit.', quote:'"Value is a subjective relation that a person attributes to a thing."' },
  { id:'marshall', name:'Alfred Marshall', era:'1842–1924', emoji:'✂️', image:'./images/marshall.webp', subject:'economics', bio:'The British economist who united supply and demand into one diagram - and laid the foundation for modern economics.', quote:'"We might as well dispute whether it is the upper or the under blade of a pair of scissors that cuts a piece of paper. But it is clear that both blades are needed."' },
  { id:'kahneman', name:'Daniel Kahneman', era:'1934–2024', emoji:'🧠', image:'./images/kahneman-econ.webp', images:{ economics:'./images/kahneman-econ.webp', psychology:'./images/kahneman-psy.webp' }, subject:'economics', subjects:['economics','psychology'], bio:'The Israeli-American psychologist who won the Nobel Prize in Economics in 2002 for revealing the cognitive biases that influence economic decisions.', quote:'"A loss of $100 is felt about twice as strongly as a gain of $100."' },
  { id:'ricardo', name:'David Ricardo', era:'1772–1823', emoji:'🌾', image:'./images/ricardo.webp', subject:'economics', bio:'The British economist who formulated the law of diminishing marginal returns and the theory of income distribution between classes.', quote:'"As more and more labor is added to the same quantity of land - the additional unit of labor will add less production than the previous one."' },
  { id:'piketty', name:'Thomas Piketty', era:'1971–', emoji:'📊', image:'./images/piketty.webp', subject:'economics', bio:'The French economist who measured capital over 300 years, and discovered the formula r > g - the rate of return on capital is always greater than the rate of growth.', quote:'"When the rate of return on capital significantly exceeds the growth rate of the economy - inherited wealth grows faster than the entire economy."' },
  { id:'aquinas', name:'Thomas Aquinas', era:'1225–1274', emoji:'✝️', image:'./images/aquinas.webp', images:{ economics:'./images/aquinas.webp', philosophy:'./images/aquinas-philo.webp' }, subject:'economics', subjects:['economics','philosophy'], bio:'A Dominican friar and medieval philosopher who formulated the idea of "the just price," and declared that not everything legal in the market is just.', quote:'"To sell something for more than its real value is a sin, even if no law forbids it."' },
  { id:'pareto', name:'Vilfredo Pareto', era:'1848–1923', emoji:'⚖️', image:'./images/pareto.webp', subject:'economics', bio:'The Italian economist who tried to separate economics from moral questions, and formulated the concept of "Pareto efficiency" which became the foundation of modern economics.', quote:'"An economic state is optimal when it is impossible to improve the welfare of one person without reducing the welfare of another."' },
  { id:'rawls', name:'John Rawls', era:'1921–2002', emoji:'⚖️', image:'./images/rawls.webp', images:{ philosophy:'./images/rawls.webp', economics:'./images/rawls-econ.webp' }, subject:'economics', subjects:['economics','philosophy'], bio:'The American philosopher who formulated "the veil of ignorance," a thought experiment that tries to define a just society without knowing what your position in it will be.', quote:'"Only behind a veil of ignorance can we choose true principles of justice."' },
  { id:'nozick', name:'Robert Nozick', era:'1938–2002', emoji:'🗽', image:'./images/nozick.webp', images:{ philosophy:'./images/nozick.webp', economics:'./images/nozick-econ.webp' }, subject:'economics', subjects:['economics','philosophy'], bio:'The American libertarian philosopher who formulated "justice as entitlement" as a response to Rawls: justice is measured by process, not by outcome.', quote:'"A just situation is any situation that was achieved through just means."' },
  { id:'hayek', name:'Friedrich Hayek', era:'1899–1992', emoji:'🌬️', image:'./images/hayek.webp', subject:'economics', bio:'The Austrian-British economist who argued that the concept of "social justice" is meaningless: the outcome of a spontaneous process cannot be called "just" or "unjust."', quote:'"Justice can be a property of human behavior, but not of a state that no one intentionally created."' },
  // Economics chapter 5 — "Growth and Development"
  { id:'solow',    name:'Robert Solow',        era:'1924–2023', emoji:'📈', image:'./images/solow.webp',    subject:'economics', bio:'An American economist and Nobel laureate. Showed with U.S. data from 1909 to 1949 that most economic growth cannot be explained by the accumulation of capital, and that the unexplained remainder, later called "the Solow residual", captures technology and productivity. Received the Nobel Prize in 1987.',                                                                                                                    quote:'"I am using the phrase \'technical change\' as a shorthand expression for any kind of shift in the production function."' },
  { id:'romer',    name:'Paul Romer',          era:'1955–',     emoji:'💡', image:'./images/romer.webp',    subject:'economics', bio:'An American economist and Nobel laureate. Answered the question Solow left open, where does technology come from, by placing ideas inside the economic model. Ideas are produced by people responding to incentives, and unlike physical capital they are non-rival: a single formula can serve a million factories at once. Received the Nobel Prize in 2018.',                                                                          quote:'"Economic growth occurs whenever people take resources and rearrange them in ways that are more valuable."' },
  // North source-line note: the docx source for chapter 5 dialogue 3
  // smoothed the Nobel-lecture line (dropped "then" ×2, singularized
  // "activities" → "activity" ×4, removed the "organizations — firms —"
  // parenthetical). The card + dialogue both use the real 1993 wording.
  // Em-dashes preserved: they are North's punctuation, not our prose.
  { id:'north',    name:'Douglass North',      era:'1920–2015', emoji:'🎲', image:'./images/north.webp',    subject:'economics', bio:'An American economic historian and Nobel laureate. Defined institutions as "the rules of the game", including formal laws, unwritten norms, and their enforcement, and argued that these rules explain why some countries grow while others do not, even when the same technology is available to everyone. Received the Nobel Prize in 1993.',                                                                            quote:'"If the institutional framework rewards piracy then piratical organizations will come into existence; and if the institutional framework rewards productive activities then organizations – firms – will come into existence to engage in productive activities."' },
  // Acemoglu entry covers the joint Acemoglu-and-Robinson dialogue
  // (chapter 5 dialogue 4), Deci-and-Ryan pattern. Dialogue's thinker
  // display: "Acemoglu and Robinson"; thinkerId: 'acemoglu'.
  { id:'acemoglu', name:'Daron Acemoglu',      era:'1967–',     emoji:'🗺️', image:'./images/acemoglu.webp', subject:'economics', bio:'A Turkish-American economist and Nobel laureate. Together with the political scientist James Robinson, sharpened North\'s argument about institutions in the book "Why Nations Fail" (2012), distinguishing between inclusive institutions, which spread economic and political power widely, and extractive ones, which serve a small elite. Argued that even when inclusive institutions would produce more wealth, elites resist them because they would lose their position. Received the Nobel Prize in 2024, together with Simon Johnson.', quote:'"They live in a different world shaped by different institutions."' },
  // Easterly source-line note: docx wrote "efforts by those who do
  // care"; the real book (The White Man's Burden, 2006) uses "efforts
  // of those who do care". Real wording used on card + in dialogue.
  { id:'easterly', name:'William Easterly',    era:'1957–',     emoji:'🔍', image:'./images/easterly.webp', subject:'economics', bio:'An American economist. Worked for years at the World Bank and became one of the sharpest critics of development aid. Argued that the West spent trillions on top-down plans that missed their targets, while cheap interventions delivered by local "searchers" reached people the plans did not. Popularized the distinction between planners and searchers in "The White Man\'s Burden" (2006).',                                                            quote:'"Poor people die not only because of the world\'s indifference to their poverty, but also because of ineffective efforts of those who do care."' },
  // Economics chapter 6 — "Behavioral Economics". Kahneman already defined
  // above (dual-subject). Simon, Thaler, Shiller, Gigerenzer are new.
  // Deci-and-Ryan pattern used for both Kahneman-and-Tversky (dialogue 2)
  // and Thaler-and-Sunstein (dialogue 4) — no Tversky or Sunstein card.
  // See the matching HE entries above for the full provenance notes on
  // the four card quotes (Simon → Models of Man 1957; Thaler → Mental
  // Accounting Matters 1999; Shiller → the 1981 AER paper, with "far"
  // and "real" restored; Gigerenzer → Heuristic Decision Making 2011,
  // replacing the docx's explicitly-paraphrased "based on" line).
  { id:'simon',      name:'Herbert Simon',    era:'1916–2001', emoji:'🧩', image:'./images/simon.webp',      subject:'economics', bio:'An American economist, psychologist and AI pioneer who overturned the assumption that human beings maximize. Coined the terms "bounded rationality" and "satisficing": we search until we find something good enough, and then we stop, not as a compromise born of weakness but as an efficient procedure. Received the Nobel Prize in Economics in 1978.',                                                                                                                 quote:'"The capacity of the human mind for formulating and solving complex problems is very small compared with the size of the problems whose solution is required for objectively rational behavior in the real world."' },
  { id:'thaler',     name:'Richard Thaler',   era:'1945–',     emoji:'🪙', image:'./images/thaler.webp',     subject:'economics', bio:'The American economist who brought psychology into economics. Studied the "endowment effect", by which people demand more money to give up an object than they will pay to acquire it, and "mental accounting", in which money is divided in the head into separate pots with different rules. Together with Cass Sunstein developed the idea of the "nudge": designing the environment so that the choices that serve us are the easy ones. Received the Nobel Prize in Economics in 2017.', quote:'"Mental accounting is the set of cognitive operations used by individuals and households to organize, evaluate, and keep track of financial activities."' },
  { id:'veblen',     name:'Thorstein Veblen', era:'1857–1929', emoji:'💎', image:'./images/veblen.webp',    subject:'economics', bio:'American economist and sociologist who looked at consumption as a social signal. In The Theory of the Leisure Class (1899) he coined "conspicuous consumption": buying expensive things to display status, not only to use them.',                                                                                                                      quote:'"In order to gain and to hold the esteem of men it is not sufficient merely to possess wealth or power. The wealth or power must be put in evidence, for esteem is awarded only on evidence."' },
  { id:'galbraith',  name:'John Kenneth Galbraith', era:'1908–2006', emoji:'📺', image:'./images/galbraith.webp', subject:'economics', bio:'Canadian-born American economist, Harvard professor and adviser to President Kennedy. In The Affluent Society (1958) he argued that rich societies create the very wants they satisfy, and end up rich in private goods but poor in public services.',                                                                                      quote:'"As a society becomes increasingly affluent, wants are increasingly created by the process by which they are satisfied."' },
  { id:'shiller',    name:'Robert Shiller',   era:'1946–',     emoji:'🎢', image:'./images/shiller.webp',    subject:'economics', bio:'The American economist who showed that stock prices move far more than the facts justify, five to thirteen times more. Linked psychology to market economics and published "Irrational Exuberance" in 2000, just before the dot-com bubble burst, and in its 2005 edition warned about the housing market. Received the Nobel Prize in Economics in 2013.',                                                                                                                                                                                                                               quote:'"Measures of stock price volatility over the past century appear to be far too high, five to thirteen times too high, to be attributed to new information about future real dividends."' },
  { id:'gigerenzer', name:'Gerd Gigerenzer',  era:'1947–',     emoji:'🧭', image:'./images/gigerenzer.webp', subject:'economics', bio:'The German psychologist who disputed Kahneman and Tversky\'s approach. Argued that cognitive shortcuts are not flaws but tools: a heuristic that ignores most of the information can be more accurate and more efficient than complex methods, when it is matched to the environment in which it operates. Long-time director at the Max Planck Institute in Berlin and author of "Rationality for Mortals" (2008).',                                                                                                                                               quote:'"A heuristic is a strategy that ignores part of the information, with the goal of making decisions more quickly, frugally, and/or accurately than more complex methods."' },
  // Economics chapter 7 — "Money and Crises". Minsky, Bagehot, Fisher
  // are new; Friedman reused from ch1; Reinhart-and-Rogoff share one card
  // using the Rogoff portrait until a joint illustration lands. D6 is the
  // chapter summary (no card). Full source-quote provenance on each of
  // the three corrected lines is in the matching HE entries above.
  { id:'minsky',          name:'Hyman Minsky',          era:'1919–1996', emoji:'🌊',  image:'./images/minsky.webp',  subject:'economics', bio:'The American economist who argued that financial crises are not external shocks but an internal product of the calm that preceded them. Developed the "financial instability hypothesis" and distinguished between hedge, speculative, and Ponzi finance. Remained on the margins of the mainstream almost all his life; his name returned to the headlines in 2008, when "the Minsky moment" became a common term.', quote:'"Stability, even of an expansion, is destabilizing in that the more adventuresome financing of investment pays off to the leaders, and others follow."' },
  { id:'bagehot',         name:'Walter Bagehot',        era:'1826–1877', emoji:'🏛️', image:'./images/bagehot.webp', subject:'economics', bio:'Nineteenth-century editor of The Economist, who defined the central bank\'s role as the lender of last resort: at the moment of panic, lend generously, at a high rate, against good collateral, to save illiquid banks while letting insolvent ones fall. His book "Lombard Street" (1873) remains the founding text on how a central bank should act in a crisis.', quote:'"Very large loans at very high rates are the best remedy for the worst malady of the money market…"' },
  { id:'fisher',          name:'Irving Fisher',         era:'1867–1947', emoji:'📉', image:'./images/fisher.webp',  subject:'economics', bio:'The American economist who, days before the 1929 crash, publicly declared that stock prices had reached "a permanently high plateau" and lost his entire fortune. Four years later he published "The Debt-Deflation Theory of Great Depressions", which explained the mechanism that ruined him: a large debt and a fall in prices feed each other, and each individual\'s effort to reduce their debt makes it heavier.', quote:'"The very effort of individuals to lessen their burden of debts increases it… Then we have the great paradox which, I submit, is the chief secret of most, if not all, great depressions: The more the debtors pay, the more they owe."' },
  { id:'reinhart-rogoff', name:'Reinhart and Rogoff',   era:'1955– · 1953–', emoji:'🔁', image:'./images/rogoff.webp', subject:'economics', bio:'Carmen Reinhart and Kenneth Rogoff collected data on 66 countries across eight hundred years and showed that the pattern of financial crises repeats itself: capital flows in, debt accumulates, asset prices rise, and then comes the explanation of why "this time is different". Their 2009 book dismantled the belief that rich countries are immune to banking crises.', quote:'"The essence of the this-time-is-different syndrome is the firmly held belief that financial crises are things that happen to other people, in other countries, at other times."' },
  // Philosophy chapter 7 — "God, Faith and Proof". Anselm (D1), Leibniz (D4),
  // Kierkegaard (D5) are new; Aquinas (D2) and James (D6) gained a second
  // subject bucket via the multi-subject rewrites above (Kahneman pattern:
  // single id, images{} map, primary subject preserved, subjects[] carries
  // both buckets). Hume is single-subject and reused unchanged.
  { id:'anselm',      name:'Anselm of Canterbury',       era:'1033–1109', emoji:'🕊️', image:'./images/anselm.webp',      bio:'A Benedictine monk and Archbishop of Canterbury. In his "Proslogion" (1078) he formulated what later became known as the "ontological argument": God is "that than which nothing greater can be conceived", and the definition itself requires his existence. The argument was already contested in his own lifetime, and it is still debated today.',                                                                                                                                                             quote:'"Certainly that than which a greater cannot be conceived cannot exist in the understanding alone."' },
  { id:'leibniz',     name:'Gottfried Wilhelm Leibniz',  era:'1646–1716', emoji:'⚖️', image:'./images/leibniz.webp',     bio:'A German philosopher and mathematician, one of the great polymaths of the seventeenth century. Developed the differential calculus in parallel with Newton, and in philosophy tried to explain suffering in the world by arguing that God, because of his goodness and ability, chose to create "the best of all possible worlds". Voltaire mocked the idea in "Candide" (1759), and the debate over theodicy has not stopped since.',                               quote:'"The present world is the best of all possible worlds."' },
  { id:'kierkegaard', name:'Søren Kierkegaard',          era:'1813–1855', emoji:'🪜', image:'./images/kierkegaard.webp', bio:'A Danish philosopher, considered the father of existentialism. He contested the habit of presenting faith as a logical conclusion from what is revealed in the world. In "Fear and Trembling" (1843) he argued that faith is a "leap": an act of the individual, not evidence, and that it is precisely when the data do not decide the matter that faith is called for.',                                                                                                              quote:'"Faith is precisely this paradox, that the single individual as the single individual is higher than the universal."' },
  // Psychology thinkers
  { id:'wundt',   name:'Wilhelm Wundt',    era:'1832–1920', emoji:'🧪', image:'./images/wundt.webp',   subject:'psychology', bio:'The German psychologist who founded the world\'s first psychological laboratory, in Leipzig in 1879. Declared that the mind is a subject for scientific inquiry - not for philosophical speculation. His method was abandoned; his idea still rules.',                                                                                                                                                                            quote:'"The book which I here present to the public is an attempt to mark out a new domain of science."',
    match: {
      gender: 'm',
      title: 'Father of experimental psychology',
      trait: 'You trust what you can test',
      traitLine: "You'd rather check than guess. An idea about people is only as good as the evidence behind it.",
      traitFirst: 'I trust what I can test.',
      beliefs: [
        { title: 'Measure the mind', body: 'He brought the mind into the lab, with clocks and careful tests.' },
        { title: 'Find the building blocks', body: 'Every experience can be split into simple parts: a sense, a feeling.' },
        { title: 'Know the limits', body: "Language, myth and culture can't be timed. Study them through history." },
      ],
      storyTitle: 'The daydreamer who built a lab',
      timeline: [
        { label: '1832', text: 'Born near Mannheim, Germany. A dreamy pupil, he had to repeat a year of school.' },
        { label: '1858', text: 'After medical school, he becomes assistant to the famous scientist Helmholtz.' },
        { label: '1879', text: 'In Leipzig he opens the first lab in the world just for the mind.' },
        { label: 'Later', text: 'His students carry the idea home and open labs across the world.' },
      ],
      fit: "Like you, he didn't settle for opinions. He built a way to check them.",
      views: {
        psy_measure: 'The mind is a subject for measurement, just like the body.',
        psy_stream:  'Consciousness is made of simple parts that can be taken apart.',
        psy_cb2:     'Consciousness is a train of units, not a river.',
        psy_aware:   "What you can report in the lab, you can measure.",
      },
    },
  },
  { id:'james',   name:'William James',    era:'1842–1910', emoji:'🌊', image:'./images/james.webp',   images:{ psychology:'./images/james.webp', philosophy:'./images/james-philo.webp' }, subject:'psychology', subjects:['psychology','philosophy'], bio:'An American philosopher-psychologist at Harvard. Argued against Wundt that consciousness is not a chain of discrete moments - it is a river. Coined the term "stream of consciousness" and founded functional psychology: not what consciousness is made of, but what it does.',                                                                                                                                    quote:'"Consciousness does not appear to itself chopped up in bits. It is nothing jointed - it flows."' },
  { id:'freud',   name:'Sigmund Freud',    era:'1856–1939', emoji:'🛋', image:'./images/freud.webp',   subject:'psychology', bio:'An Austrian physician from Vienna who invented psychoanalysis in the late 19th century. Discovered that most mental activity happens beneath the surface, in the unconscious, shaping every conscious act. Overturned the Western picture of the self.',                                                                                                                                                             quote:'"The division of the psychical into what is conscious and what is unconscious is the fundamental premise of psycho-analysis."' },
  { id:'jung',    name:'Carl Gustav Jung', era:'1875–1961', emoji:'🌀', image:'./images/jung.webp',    subject:'psychology', bio:'A Swiss psychologist, Freud\'s senior student and later his rival. Argued that beneath the personal unconscious lies a collective unconscious - a layer shared by all humans, holding archetypes that recur across myths, dreams, and stories in every culture.',                                                                                                                                                    quote:'"In addition to our immediate consciousness, there exists a second psychic system of a collective, universal, and impersonal nature which is identical in all individuals."' },
  { id:'skinner', name:'B. F. Skinner',    era:'1904–1990', emoji:'🐦', image:'./images/skinner.webp', subject:'psychology', bio:'An American psychologist at Harvard who led the radical-behaviorist revolution. Argued that all talk of an inner "mind" is empty speculation - psychology can only be a science if it measures observable behavior and its consequences: reinforcements and punishments.',                                                                                                                                                quote:'"A person does not act upon the world, the world acts upon him."' },
  { id:'rogers',  name:'Carl Rogers',      era:'1902–1987', emoji:'🌱', image:'./images/rogers.webp',  subject:'psychology', bio:'An American psychologist, founder of humanistic psychology. Rejected both Freud (who saw the person as a victim of repressed drives) and Skinner (who saw a biological machine) - and argued that the person is the subject of their own life, with an inner tendency to grow when given the right conditions.',                                                                                                     quote:'"It is perhaps best conceptualized as a tendency toward fulfillment, toward actualization, involving not only the maintenance but also the enhancement of the organism."' },
  // Psychology chapter 6 — "Can a person really change?" Rogers, Winnicott,
  // Beck and Frankl already defined elsewhere in this array. Breuer and
  // Miller are new.
  //
  // Breuer quote is from the 1893 Preliminary Communication he co-wrote
  // with Freud — verified direct line, the most-cited sentence in the
  // history of psychoanalysis. See CLAUDE.md § Source attributions.
  { id:'breuer',  name:'Josef Breuer',     era:'1842–1925', emoji:'💬', image:'./images/breuer.webp',   subject:'psychology', bio:'Austrian physician whose treatment of a patient he called Anna O., between 1880 and 1882, produced what she herself named "the talking cure" — the earliest form of psychoanalysis. Freud, who learned the method from Breuer, later developed it into his own theory. Breuer stepped back from psychoanalysis as it moved toward sexuality as its central explanation; his insight that symptoms yield when their origin is spoken survived.', quote:'"Hysterics suffer mainly from reminiscences."' },
  // Miller quote is from Miller/Hubble/Duncan, "Supershrinks: What Is the
  // Secret of Their Success?", Psychotherapy Networker, 2007 — verified
  // direct line, matches the dialogue source block attribution.
  { id:'miller',  name:'Scott D. Miller',  era:'1960–',     emoji:'📊', image:'./images/miller.webp',   subject:'psychology', bio:'American psychotherapist and researcher who moved the question "what works in therapy?" out of theory and into measurement. Co-founder of the International Center for Clinical Excellence; his work on feedback-informed treatment, outcome measurement, and the "Supershrinks" finding — that the best therapists are the ones who most consistently ask for and act on client feedback — reshaped how therapy quality is thought about outside any single school.', quote:'"The best therapists spend more time asking for feedback — and more importantly, acting on it — than less effective therapists."' },
  // Psychology chapter 2 — "What drives us?"
  { id:'adler',   name:'Alfred Adler',     era:'1870–1937', emoji:'⬆️', image:'./images/adler.webp',    subject:'psychology', bio:'An Austrian psychologist, once close to Freud and later his rival. Headed the Vienna Psychoanalytic Society until his stormy departure in 1911. Argued that the hidden engine of a person is not sexual but the wish to stop feeling small - what he called "the striving for superiority".',                                                                                                                              quote:'"To be human means to feel inferior, which presses ceaselessly toward its own conquest."' },
  { id:'maslow',  name:'Abraham Maslow',   era:'1908–1970', emoji:'🔺', image:'./images/maslow.webp',   subject:'psychology', bio:'An American psychologist who sought to explain why the same person wants different things at different stages of life. Ordered human needs into an ascending pyramid, from what is necessary for life up to self-actualization, and argued that a need that is satisfied ceases to motivate.',                                                                                                                            quote:'"What a man can be, he must be."' },
  { id:'frankl',  name:'Viktor Frankl',    era:'1905–1997', emoji:'✡️', image:'./images/frankl.webp', subjects:['psychology','philosophy'], images:{ psychology:'./images/frankl.webp', philosophy:'./images/frankl-philo.webp' },   subject:'psychology', bio:'A Viennese psychiatrist who survived the Nazi death camps. Developed logotherapy, "the third Viennese school," and argued that the deepest engine of a person is not drive-satisfaction or the wish for power, but the search for meaning.',                                                                                                                                                                             quote:'"Everything can be taken from a man but one thing: the last of the human freedoms, to choose one\'s attitude in any given set of circumstances."' },
  { id:'fromm',   name:'Erich Fromm',      era:'1900–1980', emoji:'🕊️', image:'./images/fromm.webp',    subject:'psychology', bio:'A German-Jewish psychoanalyst who fled Nazi Germany for the United States. Turned the question upside down: if freedom is so precious, why do people give it up willingly? Showed that freedom can be a burden, and that the modern person buys relief at the price of autonomy.',                                                                                                                                          quote:'"Freedom, though it has brought him independence and rationality, has made him isolated and, thereby, anxious and powerless."' },
  { id:'deci',    name:'Edward Deci',      era:'1942–',     emoji:'🎯', image:'./images/deci.webp',     subject:'psychology', bio:'An American psychologist who studied motivation in the laboratory. Discovered with Ryan that external reward for a task one loves actually pushes the reason for action from within to without, and later identified three basic needs: autonomy, competence, and relatedness.',                                                                                                                                          quote:'"Instead of asking how I can motivate people, we should ask how to create the conditions in which people will motivate themselves."' },
  // Psychology chapter 3 — "Where does who I am come from?"
  { id:'bowlby',    name:'John Bowlby',       era:'1907–1990', emoji:'🔗', image:'./images/bowlby.webp',    subject:'psychology', bio:'A British psychiatrist and psychoanalyst, founder of attachment theory. Worked with children who grew up in institutions after World War II, and discovered that a stable bond with a caregiving figure in the first two years shapes the pattern of relationships across life. Turned "the need for mother" from indulgence into biology.',                                                                             quote:'"Intimate attachments to other human beings are the hub around which a person\'s life revolves, not only when he is an infant or a toddler, but throughout his adolescence and his years of maturity as well, and on into old age."' },
  { id:'winnicott', name:'D. W. Winnicott',   era:'1896–1971', emoji:'🧸', image:'./images/winnicott.webp', subject:'psychology', bio:'A British pediatrician and psychoanalyst. Proposed the concept of the "good-enough mother," needed by the child not through perfection but through measured failure at the right time. The small failure is what enables the child to develop the capacity to cope alone.',                                                                                                                                              quote:'"The good-enough mother starts off with an almost complete adaptation to her infant\'s needs, and as time proceeds she adapts less and less completely, gradually, according to the infant\'s growing ability to deal with her failure."' },
  { id:'erikson',   name:'Erik Erikson',      era:'1902–1994', emoji:'🪜', image:'./images/erikson.webp',   subject:'psychology', bio:'A German-American developmental psychologist. Extended Freud in one decisive direction: psychological shaping does not end in childhood. Proposed eight life stages, from birth to old age, each carrying a crisis to resolve. Whoever does not resolve a crisis carries it forward.',                                                                                                                                    quote:'"Healthy children will not fear life if their elders have integrity enough not to fear death."' },
  { id:'kohut',     name:'Heinz Kohut',       era:'1913–1981', emoji:'👁️', image:'./images/kohut.webp',     subject:'psychology', bio:'An American psychoanalyst born in Vienna, founder of self psychology. Argued that the self is not built from internal validation but from being seen in another person\'s eyes. "The gleam in the parent\'s eye" is the basic condition for developing a sense of worth.',                                                                                                                                               quote:'"The gleam in the mother\'s eye, which mirrors the child\'s exhibitionistic display."' },
  { id:'bandura',   name:'Albert Bandura',    era:'1925–2021', emoji:'🎭', image:'./images/bandura.webp',   subject:'psychology', bio:'A Canadian-American psychologist at Stanford. Showed that a person learns not only through conditioning, but mainly through observing others. The 1961 Bobo doll experiment proved that children imitate the violence they saw in an adult. Proposed the third model after Freud and Skinner: not drives, not reinforcements, but social learning.',                                                                     quote:'"Learning would be exceedingly laborious, not to mention hazardous, if people had to rely solely on the effects of their own actions to inform them what to do. Fortunately, most human behavior is learned observationally through modeling."' },
  // Psychology chapter 4 — "Why are we locked into patterns?"
  { id:'klein',        name:'Melanie Klein',        era:'1882–1960', emoji:'🪆', image:'./images/klein.webp',        subject:'psychology', bio:'A Vienna-born, London-based psychoanalyst. Pioneer of child psychoanalysis through play. Developed object relations theory: we absorb inside us figures of the important people in our lives, and they continue to operate within us for decades after.',                                                                                                                                                                                     quote:'"Gratitude is closely bound up with trust in good figures. Through processes of projection and introjection, through inner wealth given out and taken back in, an enrichment and deepening of the ego takes place."' },
  { id:'anna-freud',   name:'Anna Freud',           era:'1895–1982', emoji:'🛡️', image:'./images/anna-freud.webp',   subject:'psychology', bio:'A Vienna-born psychoanalyst, Sigmund Freud\'s youngest daughter and a psychoanalyst in her own right. Turned the spotlight from the drives to the ego, and mapped an entire system of defense mechanisms, automatic strategies the mind activates in order to keep anxiety at a distance.',                                                                                                                                                     quote:'"This book is concerned with one problem only: the ways and means by which the ego wards off unpleasure and anxiety, and exercises control over impulsive behavior, affects and instinctive urges."' },
  { id:'beck',         name:'Aaron Beck',           era:'1921–2021', emoji:'💭', image:'./images/beck.webp',         subject:'psychology', bio:'An American psychiatrist trained as a psychoanalyst who discovered in the clinic a new phenomenon: between the event and the emotion passes a fast thought, almost imperceptible. Developed cognitive therapy (CBT), which became the most-researched treatment for depression and anxiety, and placed psychotherapy on an empirical footing.',                                                                                              quote:'"Cognitive therapy seeks to alleviate psychological stresses by correcting faulty conceptions and self-signals. By correcting erroneous beliefs we can lower excessive reactions."' },
  { id:'van-der-kolk', name:'Bessel van der Kolk',  era:'1943–',     emoji:'🫀', image:'./images/van-der-kolk.webp', subject:'psychology', bio:'A Dutch-American psychiatrist and trauma researcher. Showed that trauma is not only a memory of an event, but an imprint it leaves on the body and on its alarm system. His book "The Body Keeps the Score" became an enormous bestseller, and at the same time also controversial in the scientific community.',                                                                                                                             quote:'"Trauma is not just an event that took place sometime in the past; it is also the imprint left by that experience on mind, brain, and body. This imprint has ongoing consequences for how the human organism manages to survive in the present."' },
  // Psychology chapter 5 — "What is suffering and what is a symptom?"
  // Foucault quote is from the Preface to the 1961 edition of Histoire
  // de la folie, in Richard Howard's 1965 abridged English translation
  // "Madness and Civilization". See the matching Hebrew entry above for
  // the full provenance note (paraphrase-vs-verified quote correction
  // made 2026-09-29 during the chapter-5 build).
  { id:'foucault',     name:'Michel Foucault',      era:'1926–1984', emoji:'🗂️', image:'./images/foucault.webp',     subject:'psychology', bio:'A French philosopher and historian. Studied how societies decide what counts as madness, crime, or illness, and how those decisions shift over time. In his book "History of Madness" (1961) he showed that the line between normal and pathological is not a fact of nature but is set by human beings, and shifts with culture.',                                                                                                                            quote:'"The language of psychiatry, which is a monologue by reason about madness, could only have come into existence in such a silence."' },
  // Psychology chapter 7 — "Whom does therapy serve?" (new in ch7).
  // Lacan: D1 + D2. Frances: D4. Illouz: D5. Han: D6. Foucault (D3) is
  // reused from the ch5 entry above. All four carry subject:'psychology'
  // explicitly.
  { id:'lacan',    name:'Jacques Lacan',    era:'1901–1981', emoji:'🪞', image:'./images/lacan.webp',           subject:'psychology', bio:'A French psychoanalyst, among the most influential figures in psychoanalysis after Freud. Called for a "return to Freud" with the claim that American psychoanalysis had turned him into a tool for adaptation and ego-strengthening. Argued that the unconscious is structured like a language, and that the "ego" is an image, not the person\'s centre. His seminar, held in Paris for nearly thirty years, became the founding dialogue of French psychoanalysis.',                                                                                                                                                 quote:'"The unconscious is structured like a language."' },
  { id:'frances',  name:'Allen Frances',    era:'1942–',     emoji:'📘', image:'./images/frances.webp',         subject:'psychology', bio:'An American psychiatrist who headed the task force that wrote the DSM-IV (1994), the central psychiatric diagnostic manual in the world. In the decade that followed he became one of the sharpest critics of the expansion that occurred in the definition of mental disorders, including in his own work. In his book "Saving Normal" (2013) he coined the term "diagnostic inflation".',                                                                                                                                                                                      quote:'"Part confession, part indictment, and part cry."' },
  { id:'illouz',   name:'Eva Illouz',       era:'1961–',     emoji:'📈', image:'./images/illouz.webp',      subject:'psychology', bio:'An Israeli sociologist born in Morocco, professor at the Hebrew University of Jerusalem. Studies how the language of emotion and the language of the market shape each other. In her book "Cold Intimacies: The Making of Emotional Capitalism" (2007) she coined the term "emotional capitalism": a culture in which emotion has become a resource that is managed, improved and displayed.',                                                                                                                                                                            quote:'"Emotional capitalism is a culture in which emotional and economic discourses and practices mutually shape each other."' },
  { id:'han',      name:'Byung-Chul Han',   era:'1959–',     emoji:'🔥', image:'./images/han.webp',  subject:'psychology', bio:'A Korean-German philosopher, lecturer at the Berlin University of the Arts. Continues the critique of Foucault, but argues that disciplinary society has been replaced by an achievement society: in place of external prohibitions, the person exploits himself willingly in the name of "possibility". In his book "The Burnout Society" (2010) he described burnout and depression not as personal failures, but as symptoms of a regime in which there is no point at which one is permitted to stop.',                                       quote:'"The achievement-subject exploits itself until it burns out. In the process, it actualizes a self-destructive freedom."' },
  // Psychology bonusPsy2 ("Can You Trust the Crowd?") — three new thinkers.
  { id:'galton',    name:'Francis Galton',  era:'1822–1911', emoji:'🐂', image:'./images/galton.webp',    subject:'psychology', bio:'A British scientist and statistician, one of the founders of modern statistics. In 1907 he published in Nature his analysis of 787 guesses at a country fair of an ox\'s weight, and showed that the median of the guesses came within a percent of the true weight. That demonstration, known as "Vox Populi," sits at the root of the modern idea of the wisdom of crowds.', quote:'"According to the democratic principle of \'one vote one value,\' the middlemost estimate expresses the vox populi."' },
  { id:'asch',      name:'Solomon Asch',    era:'1907–1996', emoji:'📏', image:'./images/asch.webp',      subject:'psychology', bio:'A Polish-American social psychologist. In the 1950s he conducted his famous line-comparison experiments, showing that people will agree with a wrong group answer even when the perceptual evidence is clear. The experiments became one of the classic illustrations of the power of social influence and the fragility of independent judgment inside a group.', quote:'"That reasonably intelligent and well-meaning young people are willing to call white black is a matter of concern."' },
  { id:'festinger', name:'Leon Festinger',  era:'1919–1989', emoji:'🌀', image:'./images/festinger.webp', subject:'psychology', bio:'An American social psychologist, author of the theory of cognitive dissonance. In 1954 he infiltrated with colleagues a doomsday group and documented how its members reacted when the prophecy failed. In 1957 he published "A Theory of Cognitive Dissonance," which placed dissonance among the central concepts of social psychology in the second half of the 20th century.', quote:'"A man with a conviction is a hard man to change."' },
  // Philosophy bonus3 ("The Philosophy of GTA") — two new thinkers.
  // Nguyen (D3) + Morgan Luck (D6). Nietzsche (D4) is reused from the
  // existing entry above.
  { id:'nguyen',      name:'C. Thi Nguyen', era:'1973–',     emoji:'🎮', image:'./images/nguyen.webp',      subject:'philosophy', bio:'An American-Vietnamese philosopher, professor at the University of Utah. Works on games, trust, and communities, and proposes that games are a distinct art form: an art of agency. His book "Games: Agency as Art" (2020) argues that in games we take on temporary identities and goals for the sake of the struggle itself, a gift with no parallel in the other arts.', quote:'"In many games, we do not play in order to win. Instead, we take on a temporary interest in winning for the sake of the struggle itself."' },
  { id:'morgan-luck', name:'Morgan Luck',   era:'contemporary', emoji:'🕹️', image:'./images/morgan-luck.webp', subject:'philosophy', bio:'An Australian philosopher, senior lecturer at Charles Sturt University. Works on the ethics of video games and the philosophy of entertainment. In his paper "The Gamer\'s Dilemma" (2009) he formulated the puzzle that has become a touchstone in the field: why do we take virtual murder to be permissible while treating other virtual acts as forbidden, and what morally relevant difference could justify the distinction?', quote:'"Virtual murder, some would argue, is no more immoral than taking a pawn in a game of chess."' },
  // Psychology bonusPsyPower ("Does Power Change Us?") — four new thinkers.
  // Source: ~/Downloads/thinkers-power.json (authored by Omer Roth).
  { id:'kipnis',    name:'David Kipnis',       era:'1924–1999', emoji:'👔', image:'./images/kipnis.webp',    subject:'psychology', bio:'An American social psychologist who taught at Temple University and became one of the pioneers of the psychology of power. In his 1972 study "Does Power Corrupt?" he gave students authority over simulated workers, and found that power changed how they saw the people under them.', quote:'"No support was found for the prediction that the control of power would elevate self-esteem."' },
  { id:'zimbardo',  name:'Philip Zimbardo',    era:'1933–2024', emoji:'🕶️', image:'./images/zimbardo.webp',  subject:'psychology', bio:'An American psychologist and longtime Stanford professor, known for the 1971 Stanford Prison Experiment, one of the most famous and most criticized studies in psychology. In The Lucifer Effect (2007) he argued that situations can lead ordinary people to do harm, and later founded a project to train everyday heroism.', quote:'"That line between good and evil is permeable. Any of us can move across it."' },
  { id:'keltner',   name:'Dacher Keltner',     era:'1962–',     emoji:'🤝', image:'./images/keltner.webp',   subject:'psychology', bio:'An American psychologist at the University of California, Berkeley, and founding director of its Greater Good Science Center. He studies emotions, kindness and power, advised Pixar on the film Inside Out, and in The Power Paradox (2016) argued that we gain power through empathy but may lose that empathy once we have it.', quote:'"Power is about making a difference in the world by influencing others."' },
  { id:'milgram',   name:'Stanley Milgram',    era:'1933–1984', emoji:'⚡', image:'./images/milgram.webp',   subject:'psychology', bio:'An American social psychologist who, as a young researcher at Yale in the early 1960s, ran the obedience experiments that showed how far ordinary people would go when an authority told them to continue. He also ran the "small world" study behind the idea of six degrees of separation.', quote:'"Ordinary people, simply doing their jobs, and without any particular hostility on their part, can become agents in a terrible destructive process."' },
  // EN entries for the six thinkers added above in THINKERS. Quotes
  // verified against primary or interview sources (citation after the
  // quote).
  { id:'epicurus', name:'Epicurus',       era:'341–270 BCE', emoji:'🌿', image:'./images/epicurus.webp', subject:'philosophy', bio:'Greek philosopher, founder of the Epicurean school in the Garden at Athens. Taught that the aim of life is pleasure, but by that he meant freedom from bodily pain and mental disturbance, a state of inner calm he called ataraxia.', quote:'"If you wish to make Pythocles rich, do not add to his money, but subtract from his desires." (quoted by Seneca, Epistulae Morales, Letter 21.7)' },
  { id:'seneca',   name:'Seneca',         era:'c. 4 BCE – 65 CE', emoji:'⌛', image:'./images/seneca.webp', subject:'philosophy', bio:'Roman Stoic philosopher, dramatist and advisor to the emperor Nero. In On the Shortness of Life he argued that life is long enough if we do not waste it, and that people guard their money but give away their time freely.', quote:'"It is not that we have a short time to live, but that we waste much of it." (On the Shortness of Life, chapter 1)' },
  { id:'mischel',   name:'Walter Mischel',    era:'1930–2018', emoji:'🍬', image:'./images/mischel.webp',   subject:'psychology', bio:'American psychologist best known for the Stanford marshmallow experiment. He showed that children who delayed gratification used cognitive strategies: they distracted themselves and reframed the meaning of the temptation. Willpower, for Mischel, is a cognitive skill that can be learned.', quote:'"No matter how bad you are at resisting temptations, there are ways to enhance self-control if you\'re motivated to use them." (Science News interview on The Marshmallow Test, 2014)' },
  { id:'prochaska', name:'James Prochaska',   era:'1942–',     emoji:'🔄', image:'./images/prochaska.webp', subject:'psychology', bio:'American psychologist at the University of Rhode Island. Co-developed the transtheoretical model of behavior change, which describes change as a five-stage process rather than a one-shot event. Setbacks, in this model, are a normal part of the journey.', quote:'"How people intentionally change addictive behaviors with and without treatment is not well understood by behavioral scientists." (Prochaska, DiClemente & Norcross, "In Search of How People Change," American Psychologist, 1992)' },
  { id:'fama',    name:'Eugene Fama',    era:'1939–', emoji:'📈', image:'./images/fama.webp',    subject:'economics', bio:'American economist at the University of Chicago and 2013 Nobel laureate in economics. Formulated the efficient-market hypothesis: asset prices reflect available information, so consistently predicting price changes is very hard. His work underpinned the rise of low-cost index funds.', quote:'"A market in which prices always \'fully reflect\' available information is called \'efficient\'." (Fama, "Efficient Capital Markets: A Review of Theory and Empirical Work," Journal of Finance, 1970)' },
  { id:'buffett', name:'Warren Buffett', era:'1930–', emoji:'💼', image:'./images/buffett.webp', subject:'economics', bio:'American investor and businessman, chairman of Berkshire Hathaway. For decades he delivered unusual returns using the "value investing" approach he learned from Benjamin Graham. In 2007 he placed a million-dollar bet that a cheap index fund would beat hedge funds over ten years, and won.', quote:'"Price is what you pay. Value is what you get." (Berkshire Hathaway shareholder letter, 2008)' },
];
