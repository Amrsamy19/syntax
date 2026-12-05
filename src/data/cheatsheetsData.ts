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
const sum = nums.reduce((acc, n) => acc + n, 0);
console.log({ doubled, evens, sum });`,
  },
  {
    id: "js-destructuring",
    language: "js",
    title: { en: "Destructuring & Spread", ar: "التفكيك والانتشار" },
    description: {
      en: "Unpack object properties or array items and clone/merge cleanly.",
      ar: "استخراج خصائص الكائنات أو عناصر المصفوفات ودمجها بوضوح.",
    },
    code: `const user = { name: "Lina", role: "dev" };
const { name, role = "guest" } = user;
const updated = { ...user, active: true };
const [first, ...rest] = [10, 20, 30];
console.log(name, role, updated, first, rest);`,
  },
  {
    id: "js-async",
    language: "js",
    title: { en: "Async / Await & Promise.all", ar: "Async / Await والوعود المتوازية" },
    description: {
      en: "Run independent async tasks concurrently and catch errors safely.",
      ar: "تشغيل المهام غير المتزامنة بالتوازي والتقاط الأخطاء بأمان.",
    },
    code: `async function loadAll() {
  const [a, b] = await Promise.all([
    Promise.resolve("Users"),
    Promise.resolve("Topics"),
  ]);
  console.log(a, b);
}
loadAll();`,
  },
  {
    id: "js-map-set",
    language: "js",
    title: { en: "Map & Set", ar: "Map و Set" },
    description: {
      en: "Deduplicate values with Set and store key-value pairs with Map.",
      ar: "إزالة التكرار عبر Set وتخزين الأزواج المفتاح-القيمة عبر Map.",
    },
    code: `const unique = [...new Set(["js", "ts", "js"])];
const counts = new Map([["js", 12], ["ts", 12]]);
console.log(unique, counts.get("ts"));`,
  },
  {
    id: "ts-utilities",
    language: "ts",
    title: { en: "TypeScript Utility Types", ar: "الأنواع المساعدة في تايب سكربت" },
    description: {
      en: "Derive partial, picked, omitted, and record types from interfaces.",
      ar: "اشتقاق أنواع جزئية أو منتقاة أو سجلات من الواجهات الموجودة.",
    },
    code: `interface User {
  id: string;
  name: string;
  email: string;
}
type UserPatch = Partial<User>;
type UserPreview = Pick<User, "id" | "name">;
type UserWithoutEmail = Omit<User, "email">;
const preview: UserPreview = { id: "u1", name: "Noor" };
console.log(preview);`,
  },
  {
    id: "ts-generics",
    language: "ts",
    title: { en: "Generics & keyof Constraints", ar: "الأنواع العامة وقيود keyof" },
    description: {
      en: "Write reusable functions that preserve exact caller property types.",
      ar: "كتابة دوال قابلة لإعادة الاستخدام تحافظ على دقة أنواع الخصائص.",
    },
    code: `function getProp<T, K extends keyof T>(
  obj: T,
  key: K
): T[K] {
  return obj[key];
}
console.log(getProp({ lang: "ts", topics: 12 }, "lang"));`,
  },
  {
    id: "ts-narrowing",
    language: "ts",
    title: { en: "Type Narrowing & Guards", ar: "تضييق الأنواع والحراس" },
    description: {
      en: "Refine union types safely using typeof, in, and custom type predicates.",
      ar: "تضييق أنواع الاتحاد بأمان باستخدام typeof وin ودوال الفحص.",
    },
    code: `function formatValue(val: string | number): string {
  if (typeof val === "number") return val.toFixed(2);
  return val.trim().toUpperCase();
}
console.log(formatValue(" syntax "), formatValue(3.5));`,
  },
  {
    id: "ts-unions",
    language: "ts",
    title: { en: "Discriminated Unions", ar: "الاتحادات المميّزة" },
    description: {
      en: "Model state machines cleanly using a shared literal tag field.",
      ar: "نمذجة حالات التطبيق بوضوح عبر حقل تمييز مشترك.",
    },
    code: `type Result = { ok: true; data: string } | { ok: false; error: string };
function printResult(r: Result) {
  console.log(r.ok ? r.data : r.error);
}
printResult({ ok: true, data: "Loaded" });`,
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
lookup = {n: f"num-{n}" for n in nums}
print(squares, lookup[2])`,
  },
  {
    id: "py-dicts-sets",
    language: "py",
    title: { en: "Dictionaries & Sets", ar: "القواميس والمجموعات" },
    description: {
      en: "Safe key lookups with .get() and set union/intersection operators.",
      ar: "قراءة المفاتيح بأمان عبر .get() وعمليات المجموعات.",
    },
    code: `user = {"name": "Omar", "lang": "py"}
print(user.get("role", "learner"))
a, b = {"py", "ts"}, {"py", "js"}
print(a & b, a | b)`,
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
    done: bool = False

print(Task("Learn Python"))`,
  },
  {
    id: "py-exceptions",
    language: "py",
    title: { en: "Exceptions & Try / Except", ar: "الاستثناءات و Try / Except" },
    description: {
      en: "Catch specific exceptions cleanly with fallback values.",
      ar: "التقاط الاستثناءات المحددة بوضوح مع قيم بديلة آمنة.",
    },
    code: `def parse_int(raw: str, fallback: int = 0) -> int:
    try:
        return int(raw)
    except ValueError:
        return fallback

print(parse_int("42"), parse_int("bad", -1))`,
  },
];
