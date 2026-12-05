import type { Language } from "@/data/docsData";
import type { Locale } from "@/lib/i18n";

export type CheatSheetCard = {
  id: string;
  language: Language;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  code: string;
};

export const CHEAT_SHEETS: CheatSheetCard[] = [
  {
    id: "js-arrays",
    language: "js",
    title: { en: "Array Essentials", ar: "أساسيات المصفوفات" },
    description: {
      en: "Transform, filter, and reduce arrays without mutating the original.",
      ar: "تحويل وتصفية وتجميع المصفوفات دون تعديل الأصلية.",
    },
    code: `const nums = [1, 2, 3, 4];
const doubled = nums.map((n) => n * 2);
const evens = nums.filter((n) => n % 2 === 0);
const sum = nums.reduce((acc, n) => acc + n, 0);`,
  },
  {
    id: "js-async",
    language: "js",
    title: { en: "Async / Await & Try-Catch", ar: "Async / Await ومعالجة الأخطاء" },
    description: {
      en: "Handle asynchronous calls and parallel promises cleanly.",
      ar: "التعامل مع الاستدعاءات غير المتزامنة والوعود المتوازية بوضوح.",
    },
    code: `async function loadAll() {
  try {
    const [a, b] = await Promise.all([fetchA(), fetchB()]);
    return { a, b };
  } catch (err) {
    console.error(err);
  }
}`,
  },
  {
    id: "ts-utilities",
    language: "ts",
    title: { en: "TypeScript Utility Types", ar: "الأنواع المساعدة في تايب سكربت" },
    description: {
      en: "Derive flexible object shapes from existing interfaces.",
      ar: "اشتقاق أشكال كائنات مرنة من الواجهات الموجودة.",
    },
    code: `interface User { id: string; name: string; email: string; }
type UserPatch = Partial<User>;
type UserPreview = Pick<User, "id" | "name">;
type UserWithoutEmail = Omit<User, "email">;
type RoleMap = Record<"admin" | "member", string[]>;`,
  },
  {
    id: "ts-generics",
    language: "ts",
    title: { en: "Generics & Constraints", ar: "الأنواع العامة والقيود" },
    description: {
      en: "Write reusable functions that preserve exact caller types.",
      ar: "كتابة دوال قابلة لإعادة الاستخدام تحافظ على دقة الأنواع.",
    },
    code: `function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}`,
  },
  {
    id: "py-comprehensions",
    language: "py",
    title: { en: "Comprehensions & F-Strings", ar: "القوائم المختصرة والنصوص المنسقة" },
    description: {
      en: "Concise list/dict transformations and formatted strings in Python.",
      ar: "تحويلات القوائم والقواميس المختصرة وتنسيق النصوص في بايثون.",
    },
    code: `nums = [1, 2, 3, 4]
squares = [n ** 2 for n in nums if n % 2 == 0]
lookup = {n: f"num-{n}" for n in nums}`,
  },
  {
    id: "py-dataclasses",
    language: "py",
    title: { en: "Type Hints & Dataclasses", ar: "تلميحات الأنواع و Dataclasses" },
    description: {
      en: "Clean structured data models with automatic __init__ and __repr__.",
      ar: "نماذج بيانات منظمة مع دوال تهيئة وتمثيل تلقائية.",
    },
    code: `from dataclasses import dataclass

@dataclass
class Task:
    title: str
    done: bool = False`,
  },
];
