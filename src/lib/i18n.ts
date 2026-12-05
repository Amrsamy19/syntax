import type { DifficultyLevel, TemplateSectionKey } from "@/data/docsData";

export type Locale = "en" | "ar";

export const SUPPORTED_LOCALES: Locale[] = ["en", "ar"];

const LANGUAGE_LABELS: Record<string, Record<Locale, string>> = {
  js: { en: "JavaScript", ar: "جافاسكربت" },
  ts: { en: "TypeScript", ar: "تايب سكربت" },
  py: { en: "Python", ar: "بايثون" },
  react: { en: "React", ar: "رياكت" },
  next: { en: "Next.js", ar: "نيكست" },
  tw: { en: "Tailwind CSS", ar: "تيلويند" },
  html: { en: "HTML & CSS", ar: "HTML و CSS" },
  go: { en: "Go", ar: "جو" },
  rs: { en: "Rust", ar: "رست" },
  sql: { en: "SQL", ar: "SQL" },
};

export function getLanguageDisplayName(code: string, locale: Locale): string {
  return LANGUAGE_LABELS[code]?.[locale] ?? code.toUpperCase();
}

export const templateSectionLabels: Record<Locale, Record<TemplateSectionKey, string>> = {
  en: {
    "what-it-is": "What it is",
    syntax: "Syntax",
    example: "Example",
    "common-mistakes": "Common mistakes",
    "see-also": "See also",
  },
  ar: {
    "what-it-is": "ما هو",
    syntax: "الصيغة",
    example: "مثال عملي",
    "common-mistakes": "أخطاء شائعة",
    "see-also": "انظر أيضاً",
  },
};

export const difficultyLabels: Record<Locale, Record<DifficultyLevel, string>> = {
  en: {
    Beginner: "Beginner",
    Intermediate: "Intermediate",
    Advanced: "Advanced",
  },
  ar: {
    Beginner: "مبتدئ",
    Intermediate: "متوسط",
    Advanced: "متقدم",
  },
};

export const uiCopy: Record<
  Locale,
  {
    skipToContent: string;
    docsNav: string;
    playgroundNav: string;
    playgroundTitle: string;
    playgroundSubtitle: string;
    clearCode: string;
    starterTemplate: string;
    searchNav: string;
    searchPlaceholderHeader: string;
    heroEyebrow: string;
    heroTitleTop: string;
    heroTitleBottom: string;
    heroSubtitle: string;
    searchPlaceholder: string;
    languagesKicker: string;
    chooseLanguage: string;
    languagesSub: string;
    comingSoon: string;
    inProgress: string;
    topicSingular: string;
    topicPlural: string;
    startHereKicker: string;
    essentialTopics: string;
    browseAll: string;
    structureKicker: string;
    howWritten: string;
    whatToExpect: string;
    homeBreadcrumb: string;
    documentationSuffix: string;
    browseTopicsKicker: string;
    explorePrefix: string;
    exploreSub: string;
    comingSoonHeadingPrefix: string;
    comingSoonBodyPrefix: string;
    comingSoonBodySuffix: string;
    exploreJs: string;
    learnedProgressSuffix: string;
    draftBannerText: string;
    exitPreview: string;
    lastUpdatedPrefix: string;
    editThisPage: string;
    onThisPage: string;
    browseDocs: string;
    docLanguageLabel: string;
    playgroundLanguageLabel: string;
    wasHelpful: string;
    thanksFeedback: string;
    yes: string;
    no: string;
    markLearned: string;
    learned: string;
    copy: string;
    copied: string;
    showOutput: string;
    hideOutput: string;
    runCode: string;
    runningCode: string;
    playgroundOutput: string;
    tryIt: string;
    resetCode: string;
    readMode: string;
    playboxHint: string;
    outputLabel: string;
    consoleOutputHint: string;
    checkUnderstanding: string;
    correctAnswer: string;
    incorrectAnswer: string;
    quickCheckPrefix: string;
    quickCheckOptionA: string;
    quickCheckOptionB: string;
    previous: string;
    next: string;
    officialReferences: string;
    footerTagline: string;
    footerHome: string;
    footerAdmin: string;
    searchInputPlaceholder: string;
    searchRecent: string;
    searchSuggested: string;
    searchNoResultsPrefix: string;
    searchNoResultsHint: string;
    searchNavHint: string;
    searchOpenHint: string;
    searchCloseHint: string;
    notFoundBadge: string;
    notFoundTitle: string;
    notFoundBody: string;
    backHome: string;
    dayStreak: string;
    nextUp: string;
    predictOutput: string;
    predictPlaceholder: string;
    checkPrediction: string;
    predictionMatch: string;
    predictionMiss: string;
    compareMode: string;
    singleMode: string;
    compareDiffHint: string;
    challengeKicker: string;
    runTests: string;
    runningTests: string;
    showSolution: string;
    hideSolution: string;
    testsPassed: string;
    testsFailed: string;
    shareSnippet: string;
    linkCopied: string;
    presetsLabel: string;
    ranInMs: string;
    bookmark: string;
    bookmarked: string;
    savedFilter: string;
    cheatSheetsNav: string;
    cheatSheetsTitle: string;
    cheatSheetsSubtitle: string;
    diagramPrev: string;
    diagramNext: string;
    diagramReset: string;
    diagramStepPrefix: string;
    loadingPython: string;
    exportSnap: string;
    openInPlayground: string;
    printCheatSheet: string;
    searchCheatSheets: string;
    tryPlayground: string;
    homeTryKicker: string;
    homeTryTitle: string;
    homeTrySubtitle: string;
    homeFeaturesKicker: string;
    homeFeaturesTitle: string;
  }
> = {
  en: {
    skipToContent: "Skip to content",
    docsNav: "Docs",
    playgroundNav: "Playground",
    playgroundTitle: "Code Playground",
    playgroundSubtitle: "Write JavaScript or TypeScript, run it in a safe browser sandbox, and inspect the output.",
    clearCode: "Clear",
    starterTemplate: "Starter",
    searchNav: "Search",
    searchPlaceholderHeader: "Search docs...",
    heroEyebrow: "Clear docs for modern languages",
    heroTitleTop: "Programming, explained",
    heroTitleBottom: "simply.",
    heroSubtitle:
      "Focused, practical documentation that helps you understand the code — not just copy it.",
    searchPlaceholder: "What do you want to understand?",
    languagesKicker: "Languages",
    chooseLanguage: "Choose a language",
    languagesSub: "Browse by concept, from foundations to advanced patterns.",
    comingSoon: "Coming soon",
    inProgress: "In progress",
    topicSingular: "topic",
    topicPlural: "topics",
    startHereKicker: "Start here",
    essentialTopics: "Essential topics",
    browseAll: "Browse all topics",
    structureKicker: "A consistent structure",
    howWritten: "How every topic is written",
    whatToExpect: "Know what to expect, wherever you begin.",
    homeBreadcrumb: "Home",
    documentationSuffix: "documentation",
    browseTopicsKicker: "Browse topics",
    explorePrefix: "Explore",
    exploreSub: "Each topic stands on its own and links to related concepts.",
    comingSoonHeadingPrefix: "Start with JavaScript or TypeScript while we finish",
    comingSoonBodyPrefix: "Every",
    comingSoonBodySuffix:
      "topic will follow the same five-part structure: What it is, Syntax, Example, Common mistakes, and See also.",
    exploreJs: "Explore JavaScript",
    learnedProgressSuffix: "learned",
    draftBannerText: "You are viewing a draft",
    exitPreview: "Exit preview",
    lastUpdatedPrefix: "Last updated",
    editThisPage: "Edit this page",
    onThisPage: "On this page",
    browseDocs: "Browse docs",
    docLanguageLabel: "Documentation language",
    playgroundLanguageLabel: "Language",
    wasHelpful: "Was this helpful?",
    thanksFeedback: "Thanks for the feedback!",
    yes: "Yes",
    no: "No",
    markLearned: "Mark as learned",
    learned: "Learned",
    copy: "Copy",
    copied: "Copied",
    showOutput: "Show expected output",
    hideOutput: "Hide output",
    runCode: "Run code",
    runningCode: "Running...",
    playgroundOutput: "Console output:",
    tryIt: "Edit & try",
    resetCode: "Reset",
    readMode: "Done editing",
    playboxHint: "Edit the code below and press Ctrl+Enter or click Run code.",
    outputLabel: "Output:",
    consoleOutputHint: "See console output above",
    checkUnderstanding: "Check your understanding",
    correctAnswer: "Correct! ",
    incorrectAnswer: "Not quite — ",
    quickCheckPrefix: "Quick check: When should you use",
    quickCheckOptionA: "Follow the pattern shown in Syntax and Example above.",
    quickCheckOptionB: "Skip error checks and reuse global variables everywhere.",
    previous: "Previous",
    next: "Next",
    officialReferences: "Official references",
    footerTagline: "Programming, explained simply.",
    footerHome: "Home",
    footerAdmin: "Admin",
    searchInputPlaceholder: "Search docs (e.g. functions, generics, types)...",
    searchRecent: "Recent",
    searchSuggested: "Suggested",
    searchNoResultsPrefix: "No results for",
    searchNoResultsHint: "Try a topic, concept, or language name.",
    searchNavHint: "Navigate",
    searchOpenHint: "Open",
    searchCloseHint: "Close",
    notFoundBadge: "Topic not found",
    notFoundTitle: "This topic does not exist yet.",
    notFoundBody: "We could not find that documentation page. Head back home or press ⌘K to search.",
    backHome: "Back to home",
    dayStreak: "day streak",
    nextUp: "Next up",
    predictOutput: "Predict output",
    predictPlaceholder: "Type expected output...",
    checkPrediction: "Check",
    predictionMatch: "Spot on! That matches the output.",
    predictionMiss: "Close! Try running the code to compare.",
    compareMode: "Compare JS | TS",
    singleMode: "Single view",
    compareDiffHint: "Highlighted lines show what TypeScript adds.",
    challengeKicker: "Interactive Challenge",
    runTests: "Run tests",
    runningTests: "Testing...",
    showSolution: "Show solution",
    hideSolution: "Hide solution",
    testsPassed: "All tests passed!",
    testsFailed: "Some tests did not pass yet.",
    shareSnippet: "Share",
    linkCopied: "Link copied",
    presetsLabel: "Preset",
    ranInMs: "Ran in",
    bookmark: "Bookmark",
    bookmarked: "Saved",
    savedFilter: "Saved",
    cheatSheetsNav: "Cheat Sheets",
    cheatSheetsTitle: "Quick Cheat Sheets",
    cheatSheetsSubtitle: "Copyable syntax references for JavaScript, TypeScript, and Python.",
    diagramPrev: "Previous step",
    diagramNext: "Next step",
    diagramReset: "Reset",
    diagramStepPrefix: "Step",
    loadingPython: "Loading Python runtime...",
    exportSnap: "Snap PNG",
    openInPlayground: "Playground",
    printCheatSheet: "Print",
    searchCheatSheets: "Filter cheat sheets...",
    tryPlayground: "Open Playground",
    homeTryKicker: "Try it live",
    homeTryTitle: "Learn by running real code",
    homeTrySubtitle: "Pick a quick snippet, run it in your browser, and see what happens immediately.",
    homeFeaturesKicker: "Built for flow",
    homeFeaturesTitle: "A calmer, more playful way to learn",
  },
  ar: {
    skipToContent: "تخطي إلى المحتوى",
    docsNav: "التوثيق",
    playgroundNav: "ساحة التجربة",
    playgroundTitle: "ساحة تجربة الكود",
    playgroundSubtitle: "اكتب كود جافاسكربت أو تايب سكربت وشغّله بأمان في المتصفح مع تلوين الصيغة وعرض المخرجات فوراً.",
    clearCode: "مسح",
    starterTemplate: "مثال جاهز",
    searchNav: "بحث",
    searchPlaceholderHeader: "ابحث في التوثيق...",
    heroEyebrow: "توثيق واضح للغات البرمجة الحديثة",
    heroTitleTop: "البرمجة، مشروحة",
    heroTitleBottom: "ببساطة.",
    heroSubtitle:
      "توثيق عملي ومركز يساعدك على فهم الشيفرة البرمجية — وليس مجرد نسخها.",
    searchPlaceholder: "ماذا تريد أن تفهم اليوم؟",
    languagesKicker: "اللغات",
    chooseLanguage: "اختر لغة البرمجة",
    languagesSub: "تصفح حسب المفهوم، من الأساسيات حتى الأنماط المتقدمة.",
    comingSoon: "قريباً",
    inProgress: "قيد الإعداد",
    topicSingular: "موضوع",
    topicPlural: "مواضيع",
    startHereKicker: "ابدأ من هنا",
    essentialTopics: "مواضيع أساسية",
    browseAll: "تصفح جميع المواضيع",
    structureKicker: "بنية موحدة",
    howWritten: "كيف يُكتب كل موضوع",
    whatToExpect: "اعرف ما تتوقعه أينما بدأت.",
    homeBreadcrumb: "الرئيسية",
    documentationSuffix: "توثيق",
    browseTopicsKicker: "تصفح المواضيع",
    explorePrefix: "استكشف",
    exploreSub: "كل موضوع مستقل بذاته ويرتبط بالمفاهيم ذات الصلة.",
    comingSoonHeadingPrefix: "ابدأ بجافاسكربت أو تايب سكربت ريثما ننهي",
    comingSoonBodyPrefix: "سيتبع كل موضوع في",
    comingSoonBodySuffix:
      "البنية الموحدة من خمسة أقسام: ما هو، الصيغة، مثال عملي، أخطاء شائعة، وانظر أيضاً.",
    exploreJs: "استكشف جافاسكربت",
    learnedProgressSuffix: "مكتمل",
    draftBannerText: "أنت تشاهد مسودة",
    exitPreview: "إنهاء المعاينة",
    lastUpdatedPrefix: "آخر تحديث",
    editThisPage: "تعديل هذه الصفحة",
    onThisPage: "في هذه الصفحة",
    browseDocs: "تصفح التوثيق",
    docLanguageLabel: "لغة التوثيق",
    playgroundLanguageLabel: "اللغة",
    wasHelpful: "هل كان هذا مفيداً؟",
    thanksFeedback: "شكراً لملاحظاتك!",
    yes: "نعم",
    no: "لا",
    markLearned: "تحديد كمكتمل",
    learned: "تم التعلم",
    copy: "نسخ",
    copied: "تم النسخ",
    showOutput: "عرض المخرجات المتوقعة",
    hideOutput: "إخفاء المخرجات",
    runCode: "تشغيل الكود",
    runningCode: "جاري التشغيل...",
    playgroundOutput: "مخرجات وحدة التحكم:",
    tryIt: "تعديل وتجربة",
    resetCode: "إعادة ضبط",
    readMode: "إنهاء التعديل",
    playboxHint: "عدّل الكود أدناه واضغط Ctrl+Enter أو زر تشغيل الكود.",
    outputLabel: "المخرجات:",
    consoleOutputHint: "راجع مخرجات وحدة التحكم أعلاه",
    checkUnderstanding: "اختبر فهمك",
    correctAnswer: "إجابة صحيحة! ",
    incorrectAnswer: "ليست دقيقة — ",
    quickCheckPrefix: "اختبار سريع: متى تستخدم",
    quickCheckOptionA: "اتبع النمط الموضح في قسم الصيغة والمثال أعلاه.",
    quickCheckOptionB: "تجاهل فحص الأخطاء وأعد استخدام المتغيرات العامة في كل مكان.",
    previous: "السابق",
    next: "التالي",
    officialReferences: "المراجع الرسمية",
    footerTagline: "البرمجة، مشروحة ببساطة.",
    footerHome: "الرئيسية",
    footerAdmin: "لوحة التحكم",
    searchInputPlaceholder: "ابحث في التوثيق (مثل الدوال، الأنواع، المتغيرات)...",
    searchRecent: "الأخيرة",
    searchSuggested: "مقترحة",
    searchNoResultsPrefix: "لا توجد نتائج لـ",
    searchNoResultsHint: "جرّب اسم موضوع أو مفهوم أو لغة برمجة.",
    searchNavHint: "تنقّل",
    searchOpenHint: "فتح",
    searchCloseHint: "إغلاق",
    notFoundBadge: "الموضوع غير موجود",
    notFoundTitle: "هذا الموضوع غير موجود بعد.",
    notFoundBody: "لم نتمكن من العثور على هذه الصفحة. عد إلى الرئيسية أو اضغط ⌘K للبحث.",
    backHome: "العودة للرئيسية",
    dayStreak: "أيام متتالية",
    nextUp: "التالي",
    predictOutput: "توقّع المخرجات",
    predictPlaceholder: "اكتب المخرجات المتوقعة...",
    checkPrediction: "تحقّق",
    predictionMatch: "إجابة دقيقة! تطابق المخرجات الفعلية.",
    predictionMiss: "قريب! جرّب تشغيل الكود للمقارنة.",
    compareMode: "مقارنة JS | TS",
    singleMode: "عرض واحد",
    compareDiffHint: "الأسطر المظللة توضح ما تضيفه تايب سكربت.",
    challengeKicker: "تحدٍ تفاعلي",
    runTests: "تشغيل الاختبارات",
    runningTests: "جارٍ الاختبار...",
    showSolution: "عرض الحل",
    hideSolution: "إخفاء الحل",
    testsPassed: "نجحت جميع الاختبارات!",
    testsFailed: "بعض الاختبارات لم تنجح بعد.",
    shareSnippet: "مشاركة",
    linkCopied: "تم نسخ الرابط",
    presetsLabel: "نموذج جاهز",
    ranInMs: "نُفّذ خلال",
    bookmark: "حفظ",
    bookmarked: "محفوظ",
    savedFilter: "المحفوظة",
    cheatSheetsNav: "ملخصات سريعة",
    cheatSheetsTitle: "ملخصات الصياغة السريعة",
    cheatSheetsSubtitle: "مراجع سريعة قابلة للنسخ لجافاسكربت وتايب سكربت وبايثون.",
    diagramPrev: "الخطوة السابقة",
    diagramNext: "الخطوة التالية",
    diagramReset: "إعادة",
    diagramStepPrefix: "خطوة",
    loadingPython: "جارٍ تحميل بيئة بايثون...",
    exportSnap: "تصدير صورة",
    openInPlayground: "ساحة التجربة",
    printCheatSheet: "طباعة",
    searchCheatSheets: "تصفية الملخصات...",
    tryPlayground: "افتح ساحة التجربة",
    homeTryKicker: "جرّب مباشرة",
    homeTryTitle: "تعلّم بتشغيل كود حقيقي",
    homeTrySubtitle: "اختر مثالاً سريعاً وشغّله في المتصفح وشاهد النتيجة فوراً.",
    homeFeaturesKicker: "مصمم للفهم",
    homeFeaturesTitle: "طريقة أهدأ وأكثر متعة للتعلّم",
  },
};
