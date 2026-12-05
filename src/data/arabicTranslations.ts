import {
  extraArabicLanguages,
  extraArabicReferenceLabels,
  extraArabicTopics,
} from "./catalogExpansion";
import type { TemplateSectionKey } from "./docsData";
import { pythonArabicReferenceLabels, pythonArabicTopics } from "./pythonData";

export const arabicLanguages: Record<
  string,
  { name: string; tagline: string; description: string }
> = {
  javascript: {
    name: "جافاسكربت",
    tagline: "لغة الويب الأساسية",
    description: "لغة الويب، مشروحة من المبادئ الأساسية وبأسلوب مبسط.",
  },
  typescript: {
    name: "تايب سكربت",
    tagline: "جافاسكربت، مع الأنواع",
    description: "جافاسكربت مع نظام أنواع لكتابة برامج أوضح وأكثر أماناً.",
  },
  python: {
    name: "بايثون",
    tagline: "بسيطة وقوية",
    description: "لغة مرنة وسهلة لعلوم البيانات والأتمتة وتطبيقات الويب.",
  },
  ...extraArabicLanguages,
};

export const arabicSections: Record<string, string> = {
  basics: "الأساسيات",
  intermediate: "المستوى المتوسط",
  advanced: "المستوى المتقدم",
};

export const arabicSnippets: Record<string, string> = {
  "const vs let reassignment": "إعادة تعيين المتغيرات بين const و let",
  "Typed user profile": "ملف مستخدم معرّف بالأنواع",
};

export type ArabicTopicTranslation = {
  title: string;
  summary: string;
  richTextBySection?: Partial<Record<TemplateSectionKey, string>>;
  calloutsBySection?: Partial<Record<TemplateSectionKey, { title: string; body: string }>>;
};

const sharedArabicBodies: Record<
  string,
  {
    jsTitle: string;
    tsTitle: string;
    jsSummary: string;
    tsSummary: string;
    whatItIs: string;
    syntax: string;
    example: string;
    gotcha: string;
    note?: string;
    refs: string[];
  }
> = {
  "variables-and-constants": {
    jsTitle: "المتغيرات والثوابت",
    tsTitle: "المتغيرات والثوابت",
    jsSummary: "تخزين القيم والعمل معها في برامجك باستخدام const و let.",
    tsSummary: "تخزين القيم المعرّفة بالأنواع مع الاستنتاج التلقائي والتصريح الصريح.",
    whatItIs:
      "تخيّل المتغير كصندوق يحمل اسماً واضحاً؛ تضع بداخله قيمة ثم تستخدم اسمه متى احتجت إلى تلك القيمة.\n\nيستخدم الكود الحديث const للقيم الثابتة و let للقيم التي تتغير مع الوقت.",
    syntax: "ابدأ بـ const أو let، واختر اسماً معبّراً، ثم أسند القيمة بعلامة المساواة.",
    example: "في هذا المثال تتغير قيمة score مع زيادة النقاط، بينما يبقى playerName ثابتاً.",
    gotcha: "إعادة تعيين متغير const يسبب خطأ TypeError أثناء التشغيل. استخدم let إذا كانت القيمة ستتغير.",
    refs: ["MDN: عبارة const", "MDN: عبارة let"],
  },
  functions: {
    jsTitle: "الدوال (Functions)",
    tsTitle: "الدوال (Functions)",
    jsSummary: "إنشاء كتل برمجية قابلة لإعادة الاستخدام تستقبل مدخلات وتُرجع نتائج.",
    tsSummary: "كتابة دوال بأنواع واضحة للمعاملات والقيمة المرجعة.",
    whatItIs:
      "الدالة هي وصفة برمجية مسماة يمكنك تشغيلها متى احتجت إليها بدلاً من تكرار نفس الخطوات.\n\nتستقبل الدوال مدخلات وتُرجع نتيجة باستخدام return.",
    syntax: "اكتب الدوال باستخدام function أو كدوال سهمية مختصرة.",
    example: "تحسب هذه الدالة السعر بعد الخصم وتطبع النتيجة النهائية.",
    gotcha: "نسيان كلمة return داخل دالة محاطة بأقواس معقوفة يجعلها تُرجع undefined.",
    refs: ["MDN: دليل الدوال", "MDN: الدوال السهمية"],
  },
  "objects-and-arrays": {
    jsTitle: "الكائنات والمصفوفات",
    tsTitle: "الكائنات والمصفوفات",
    jsSummary: "تمثيل البيانات المهيكلة بالكائنات والقوائم المرتبة بالمصفوفات.",
    tsSummary: "تعريف أنواع خصائص الكائنات والمصفوفات بأمان.",
    whatItIs:
      "تجمع الكائنات الخصائص المترابطة تحت مفاتيح مسماة، بينما تخزن المصفوفات قوائم مرتبة.\n\nمعاً يتيحان لك تمثيل أي بنية بيانات تقريباً.",
    syntax: "استخدم الأقواس المعقوفة {} للكائنات والأقواس المربعة [] للمصفوفات.",
    example: "تُنشئ دوال المصفوفات مثل filter مصفوفة جديدة دون تعديل الأصلية.",
    gotcha: "تمنع const إعادة تعيين المتغير نفسه، لكن خصائص الكائن بداخله قابلة للتعديل.",
    refs: ["MDN: العمل مع الكائنات", "MDN: مرجع المصفوفات"],
  },
  enums: {
    jsTitle: "نمط الثوابت والتعدادات",
    tsTitle: "التعدادات (Enums)",
    jsSummary: "تجميع مجموعة ثابتة من الثوابت المسماة باستخدام Object.freeze.",
    tsSummary: "تعريف مجموعة مسماة من الثوابت المترابطة لوضوح أكبر.",
    whatItIs:
      "يجمع التعداد مجموعة ثابتة من القيم المسماة مثل حالات النشر أو الأدوار بدلاً من النصوص العشوائية.\n\nتوفّر تايب سكربت enum مباشرة، بينما تستخدم جافاسكربت Object.freeze.",
    note: "التعدادات أصلية في تايب سكربت؛ في جافاسكربت استخدم كائناً مجمداً عبر Object.freeze().",
    syntax: "القيم النصية هي الأسهل في القراءة داخل السجلات والطلبات.",
    example: "مرّر قيمة من Status للتحقق مما إذا كان العنصر منشوراً.",
    gotcha: "التعدادات الرقمية تبدأ من 0 وقد تتغير عند إعادة الترتيب؛ فضّل القيم النصية.",
    refs: ["دليل تايب سكربت: التعدادات", "MDN: Object.freeze()"],
  },
  scope: {
    jsTitle: "النطاق (Scope)",
    tsTitle: "النطاق (Scope)",
    jsSummary: "فهم الأماكن التي تكون فيها المتغيرات مرئية ومتاحة في الشيفرة.",
    tsSummary: "التحكم في رؤية المتغيرات والإغلاقات ضمن نطاق الكتلة.",
    whatItIs:
      "يحدّد النطاق الأجزاء التي يمكنها رؤية المتغير واستخدامه؛ فالمتغيرات داخل دالة أو كتلة تبقى خاصة بها.\n\nإبقاء المتغيرات في أصغر نطاق يمنع تضارب الأسماء.",
    syntax: "المتغيرات المعرّفة بـ let و const تتبع نطاق الكتلة داخل أقرب أقواس معقوفة.",
    example: "تتذكر الدوال الداخلية متغيرات الدالة الخارجية عبر الإغلاق (Closure).",
    gotcha: "تجنب var لأنها تتجاهل حدود الكتل مثل if وقد تتسرب للنطاق الأعلى.",
    refs: ["MDN: الإغلاق والنطاق", "MDN: عبارة الكتلة"],
  },
  modules: {
    jsTitle: "الوحدات (Modules)",
    tsTitle: "الوحدات (Modules)",
    jsSummary: "تنظيم الكود عبر الملفات باستخدام import و export القياسية.",
    tsSummary: "تنظيم الشيفرة والأنواع عبر الملفات باستخدام import و export type.",
    whatItIs:
      "تتيح الوحدات تقسيم البرامج الكبيرة إلى ملفات مركزة، حيث يختار كل ملف ما يشاركه عبر export.\n\nتدعم تايب سكربت تصدير واستيراد الأنواع بجانب القيم.",
    syntax: "استخدم export لإتاحة الدوال أو الأنواع، و import لاستخدامها في ملف آخر.",
    example: "يصدّر المثال دالة تنسيق المستخدم مع نوع User.",
    gotcha: "الاستيراد الدائري قد يترك قيماً غير معرّفة عند التشغيل؛ افصل الأنواع المشتركة في ملف مستقل.",
    refs: ["MDN: وحدات جافاسكربت", "دليل تايب سكربت: الوحدات"],
  },
  "error-handling": {
    jsTitle: "معالجة الأخطاء",
    tsTitle: "معالجة الأخطاء",
    jsSummary: "التقاط الأعطال غير المتوقعة والتعافي منها باستخدام try و catch.",
    tsSummary: "تضييق نوع الخطأ المجهول (unknown) بأمان داخل try/catch.",
    whatItIs:
      "تواجه البرامج مدخلات غير صالحة أو انقطاع الشبكة. معالجة الأخطاء تحمي البرنامج من التوقف المفاجئ.\n\nباستخدام try/catch يمكنك عزل الكود الحساس والتعافي بأمان.",
    syntax: "ضع الكود المعرض للخطأ داخل try، وتعامل مع الفشل داخل catch.",
    example: "ارمِ Error واضحاً عند التحقق من مدخلات غير صالحة مثل القسمة على صفر.",
    gotcha: "ترك كتلة catch فارغة يخفي الأخطاء بصمت؛ سجّل الخطأ أو أظهر تنبيهاً دائماً.",
    refs: ["MDN: try...catch", "MDN: مرجع Error"],
  },
  "types-and-interfaces": {
    jsTitle: "بنية البيانات و JSDoc",
    tsTitle: "الأنواع والواجهات",
    jsSummary: "توثيق والتحقق من أشكال الكائنات المتوقعة في جافاسكربت.",
    tsSummary: "وصف بنية الكائنات والبيانات بدقة وثقة قبل التشغيل.",
    whatItIs:
      "تحديد شكل الكائن مسبقاً يمنع الأخطاء الإملائية والقيم الخاطئة قبل نشر الكود.\n\nتستخدم تايب سكربت interface و type، بينما تستخدم جافاسكربت تعليقات JSDoc.",
    note: "في جافاسكربت التقليدية لا توجد واجهات وقت التشغيل؛ استخدم JSDoc @typedef أو فحوصات وقت التشغيل.",
    syntax: "عرّف interface أو type مع خصائص إلزامية وأخرى اختيارية (?).",
    example: "الخصائص الاختيارية مثل bio? تسمح بتمرير الكائن بدونها بأمان.",
    gotcha: "نسيان فحص الخاصية الاختيارية قبل استدعاء دوال النصوص عليها يسبب خطأ undefined.",
    refs: ["دليل تايب سكربت: الأنواع اليومية", "دليل تايب سكربت: أنواع الكائنات"],
  },
  "promises-and-async": {
    jsTitle: "الوعود و async/await",
    tsTitle: "الوعود و async/await",
    jsSummary: "التعامل مع طلبات الشبكة والعمليات المؤجلة بسلاسة باستخدام async/await.",
    tsSummary: "تحديد أنواع النتائج غير المتزامنة باستخدام Promise<T> و async/await.",
    whatItIs:
      "يمثل الوعد (Promise) قيمة ستصل مستقبلاً إما بالنجاح أو الفشل.\n\nتسمح الكلمتان async و await بكتابة كود غير متزامن يُقرأ بوضوح من الأعلى للأسفل.",
    syntax: "أضف async قبل الدالة لتتمكن من استخدام await أمام أي Promise.",
    example: "تُنشئ Promise.resolve وعداً مكتملاً لاختبار النتائج بسرعة.",
    gotcha: "نسيان await يعطيك كائن Promise معلقاً بدلاً من القيمة الناتجة.",
    refs: ["MDN: استخدام الوعود", "MDN: دالة async"],
  },
  "type-narrowing": {
    jsTitle: "فحص الأنواع وقت التشغيل",
    tsTitle: "تضييق الأنواع (Narrowing)",
    jsSummary: "فحص القيم الديناميكية بأمان باستخدام typeof و Array.isArray و in.",
    tsSummary: "تحديد النوع الدقيق من نوع متعدد الاحتمالات باستخدام فحوصات وقت التشغيل.",
    whatItIs:
      "عندما تقبل القيمة أكثر من شكل، تساعدك فحوصات typeof و in على التفرع بأمان.\n\nفي تايب سكربت تضيق هذه الفحوصات النوع تلقائياً داخل كل فرع.",
    syntax: "استخدم typeof للأنواع الأولية ومعامل in لخصائص الكائنات.",
    example: "تنسيق رقم أو نص بسلاسة باستخدام typeof.",
    gotcha: "تُرجع typeof null القيمة \"object\" في جافاسكربت؛ تحقق من value !== null أولاً.",
    refs: ["دليل تايب سكربت: تضييق الأنواع", "MDN: معامل typeof"],
  },
  generics: {
    jsTitle: "أنماط الدوال المرنة",
    tsTitle: "الأنواع العامة (Generics)",
    jsSummary: "كتابة دوال مساعدة مرنة تعمل مع أي نوع قيمة في جافاسكربت.",
    tsSummary: "كتابة دوال وأنواع مرنة وقابلة لإعادة الاستخدام مع الحفاظ على دقة النوع.",
    whatItIs:
      "تعمل الأنواع العامة كمعاملات للأنواع؛ فبدلاً من حصر دالة في نوع واحد تستخدم رمزاً مثل <T>.\n\nتقبل دوال جافاسكربت أي نوع ديناميكياً، بينما تحفظ Generics دقة النوع في تايب سكربت.",
    note: "معاملات الأنواع <T> خاصة بتايب سكربت؛ دوال جافاسكربت تقبل أي قيمة ديناميكياً.",
    syntax: "ضع <T> مباشرة بعد اسم الدالة أو النوع لتعريف معامل نوع عام.",
    example: "تغليف أي قيمة داخل Box واسترجاعها بوضوح.",
    gotcha: "لا تضف معامل نوع عام إذا استُخدم مرة واحدة فقط؛ النوع المباشر أو الاتحاد أبسط.",
    refs: ["دليل تايب سكربت: الأنواع العامة", "دليل تايب سكربت: إنشاء أنواع من أنواع"],
  },
  "utility-types": {
    jsTitle: "مساعدات تحويل الكائنات",
    tsTitle: "الأنواع المساعدة (Utility types)",
    jsSummary: "دمج التعديلات الجزئية وتحويل الكائنات بدون تعديل الأصل.",
    tsSummary: "تحويل الأنواع الموجودة باستخدام Partial و Pick و Omit و Record.",
    whatItIs:
      "تحديث البيانات بأمان يعني دمج التغييرات الجزئية دون تعديل الكائن الأصلي.\n\nتضيف تايب سكربت أنواعاً مساعدة مثل Partial<T> و Omit<T, Keys> لتجنب تكرار الحقول.",
    note: "الأنواع المساعدة تعمل وقت الترجمة في تايب سكربت؛ وقت التشغيل تستخدم اللغتان نشر الكائنات ({ ...user, ...changes }).",
    syntax: "ادمج نشر الكائنات مع Partial<T> لقبول تحديثات جزئية آمنة.",
    example: "تحديث اسم المستخدم مع الإبقاء على المعرف وبقيه الحقول.",
    gotcha: "لا تحذر Omit<T, \"typo\"> عند خطأ إملائي في اسم المفتاح؛ راجع الأسماء بدقة.",
    refs: ["مرجع تايب سكربت: الأنواع المساعدة", "دليل تايب سكربت: الأنواع المعينة"],
  },
};

export const arabicTopics: Record<string, ArabicTopicTranslation> = {
  ...Object.fromEntries(
    (["js", "ts"] as const).flatMap((lang) =>
      Object.entries(sharedArabicBodies).map(([slug, data]) => [
        `${lang}:${slug}`,
        {
          title: lang === "js" ? data.jsTitle : data.tsTitle,
          summary: lang === "js" ? data.jsSummary : data.tsSummary,
          richTextBySection: {
            "what-it-is": data.whatItIs,
            syntax: data.syntax,
            example: data.example,
          },
          calloutsBySection: {
            ...(data.note ? { "what-it-is": { title: "مقارنة JS / TS", body: data.note } } : {}),
            "common-mistakes": { title: "تنبيه", body: data.gotcha },
          },
        } satisfies ArabicTopicTranslation,
      ])
    )
  ),
  ...pythonArabicTopics,
  ...extraArabicTopics,
};

export const arabicReferenceLabels: Record<string, string[]> = {
  ...Object.fromEntries(
    (["js", "ts"] as const).flatMap((lang) =>
      Object.entries(sharedArabicBodies).map(([slug, data]) => [`${lang}:${slug}`, data.refs])
    )
  ),
  ...pythonArabicReferenceLabels,
  ...extraArabicReferenceLabels,
};
