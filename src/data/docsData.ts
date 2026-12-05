// ============================================================================
// Payload CMS Collection-Shaped Data (Languages, Sections, Topics, Snippets)
// Every programming language organizes topics into: basics, intermediate, advanced.
// ============================================================================

import {
  extraLanguages,
  extraSections,
  extraTopics,
} from "./catalogExpansion";

export type Language =
  | "js"
  | "ts"
  | "py"
  | "react"
  | "next"
  | "tw"
  | "html"
  | "go"
  | "rs"
  | "sql";
export type LanguageSlug =
  | "javascript"
  | "typescript"
  | "python"
  | "react"
  | "nextjs"
  | "tailwind"
  | "html-css"
  | "go"
  | "rust"
  | "sql";
export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";
export type TopicStatus = "draft" | "published";
export type TierSlug = "basics" | "intermediate" | "advanced";

export type TemplateSectionKey =
  | "what-it-is"
  | "syntax"
  | "example"
  | "common-mistakes"
  | "see-also";

export const templateSections: { key: TemplateSectionKey; label: string }[] = [
  { key: "what-it-is", label: "What it is" },
  { key: "syntax", label: "Syntax" },
  { key: "example", label: "Example" },
  { key: "common-mistakes", label: "Common mistakes" },
  { key: "see-also", label: "See also" },
];

export type Token = {
  text: string;
  kind?: "keyword" | "string" | "number" | "comment" | "function";
};

export type RichTextBlock = {
  id: string;
  type: "richText";
  section: TemplateSectionKey;
  paragraphs: string[];
};

export type CodeBlockData = {
  id: string;
  type: "code";
  section: TemplateSectionKey;
  filename: string;
  jsCode: Token[][];
  tsCode: Token[][];
  jsPlain?: string;
  tsPlain?: string;
  jsHtml?: string;
  tsHtml?: string;
  highlightedLines: number[];
  expectedOutput?: string;
};

export type CalloutBlock = {
  id: string;
  type: "callout";
  section: TemplateSectionKey;
  variant: "tip" | "note" | "gotcha";
  title: string;
  body: string;
};

export type SnippetRefBlock = {
  id: string;
  type: "snippetRef";
  section: TemplateSectionKey;
  title: string;
  language: Language;
  code: string;
  html?: string;
  expectedOutput?: string;
};

export type CheckpointBlock = {
  id: string;
  type: "checkpoint";
  section: TemplateSectionKey;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type ChallengeTestCase = {
  label: string;
  assertion: string;
};

export type ChallengeBlock = {
  id: string;
  type: "challenge";
  section: TemplateSectionKey;
  title: string;
  prompt: string;
  language: Language;
  starterCode: string;
  solutionCode: string;
  testCases: ChallengeTestCase[];
};

export type DiagramKind = "event-loop" | "closures" | "type-narrowing";

export type DiagramBlock = {
  id: string;
  type: "diagram";
  section: TemplateSectionKey;
  kind: DiagramKind;
  title?: string;
};

export type TopicBlock =
  | RichTextBlock
  | CodeBlockData
  | CalloutBlock
  | SnippetRefBlock
  | CheckpointBlock
  | ChallengeBlock
  | DiagramBlock;

export type LanguageRecord = {
  slug: LanguageSlug;
  shortCode: Language;
  name: string;
  accentToken: string;
  tagline: string;
  description: string;
  status: "published" | "coming-soon";
};

export type SectionRecord = {
  slug: string;
  title: string;
  language: Language;
  order: number;
};

export type TopicReference = {
  label: string;
  url: string;
};

export type Topic = {
  slug: string;
  language: Language;
  sectionSlug: string;
  title: string;
  summary: string;
  difficulty: DifficultyLevel;
  readTime: string;
  lastUpdated: string;
  status: TopicStatus;
  order: number;
  relatedTopicSlugs: string[];
  references?: TopicReference[];
  blocks: TopicBlock[];
};

export type SnippetRecord = {
  id: string;
  title: string;
  language: Language;
  code: string;
  expectedOutput: string;
};

export const languageSlugToCode: Record<LanguageSlug, Language> = {
  javascript: "js",
  typescript: "ts",
  python: "py",
  react: "react",
  nextjs: "next",
  tailwind: "tw",
  "html-css": "html",
  go: "go",
  rust: "rs",
  sql: "sql",
};

export const languageCodeToSlug: Record<Language, LanguageSlug> = {
  js: "javascript",
  ts: "typescript",
  py: "python",
  react: "react",
  next: "nextjs",
  tw: "tailwind",
  html: "html-css",
  go: "go",
  rs: "rust",
  sql: "sql",
};

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ============================================================================
// Languages Collection
// ============================================================================
export const initialLanguages: LanguageRecord[] = [
  {
    slug: "javascript",
    shortCode: "js",
    name: "JavaScript",
    accentToken: "--js",
    tagline: "The language of the web",
    description: "The language of the web, explained from first principles.",
    status: "published",
  },
  {
    slug: "typescript",
    shortCode: "ts",
    name: "TypeScript",
    accentToken: "--ts",
    tagline: "JavaScript, with types",
    description: "JavaScript with types for clearer, safer programs.",
    status: "published",
  },
  {
    slug: "python",
    shortCode: "py",
    name: "Python",
    accentToken: "--py",
    tagline: "Simple & expressive",
    description: "A friendly language for data, automation, and the web.",
    status: "published",
  },
  ...extraLanguages,
];

// ============================================================================
// Sections Collection (Basics, Intermediate, Advanced for every language)
// ============================================================================
export const initialSections: SectionRecord[] = [
  { slug: "basics", title: "Basics", language: "js", order: 1 },
  { slug: "intermediate", title: "Intermediate", language: "js", order: 2 },
  { slug: "advanced", title: "Advanced", language: "js", order: 3 },

  { slug: "basics", title: "Basics", language: "ts", order: 1 },
  { slug: "intermediate", title: "Intermediate", language: "ts", order: 2 },
  { slug: "advanced", title: "Advanced", language: "ts", order: 3 },

  { slug: "basics", title: "Basics", language: "py", order: 1 },
  { slug: "intermediate", title: "Intermediate", language: "py", order: 2 },
  { slug: "advanced", title: "Advanced", language: "py", order: 3 },
  ...extraSections,
];

export const initialSnippets: SnippetRecord[] = [
  {
    id: "snip-const-let",
    title: "const vs let reassignment",
    language: "js",
    code: 'const name = "Syntax";\nlet score = 0;\nscore += 10;\nconsole.log(name, score);',
    expectedOutput: "Syntax 10",
  },
  {
    id: "snip-ts-interface",
    title: "Typed user profile",
    language: "ts",
    code: 'interface User {\n  id: string;\n  role: "admin" | "author";\n}\nconst editor: User = { id: "u_1", role: "author" };',
    expectedOutput: '{ id: "u_1", role: "author" }',
  },
];

// ============================================================================
// Shared References for all 12 topics across JS & TS
// ============================================================================
const sharedRefs: Record<string, TopicReference[]> = {
  "variables-and-constants": [
    { label: "MDN: const statement", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const" },
    { label: "MDN: let statement", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let" },
  ],
  functions: [
    { label: "MDN: Functions guide", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions" },
    { label: "MDN: Arrow functions", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions" },
  ],
  "objects-and-arrays": [
    { label: "MDN: Working with objects", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects" },
    { label: "MDN: Array reference", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array" },
  ],
  enums: [
    { label: "TypeScript Handbook: Enums", url: "https://www.typescriptlang.org/docs/handbook/enums.html" },
    { label: "MDN: Object.freeze()", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze" },
  ],
  scope: [
    { label: "MDN: Closures & lexical scope", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures" },
    { label: "MDN: Block statement", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/block" },
  ],
  modules: [
    { label: "MDN: JavaScript Modules", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules" },
    { label: "TypeScript Handbook: Modules", url: "https://www.typescriptlang.org/docs/handbook/2/modules.html" },
  ],
  "error-handling": [
    { label: "MDN: try...catch", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch" },
    { label: "MDN: Error reference", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error" },
  ],
  "types-and-interfaces": [
    { label: "TypeScript Handbook: Everyday Types", url: "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html" },
    { label: "TypeScript Handbook: Object Types", url: "https://www.typescriptlang.org/docs/handbook/2/objects.html" },
  ],
  "promises-and-async": [
    { label: "MDN: Using Promises", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises" },
    { label: "MDN: async function", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function" },
  ],
  "type-narrowing": [
    { label: "TypeScript Handbook: Narrowing", url: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html" },
    { label: "MDN: typeof operator", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof" },
  ],
  generics: [
    { label: "TypeScript Handbook: Generics", url: "https://www.typescriptlang.org/docs/handbook/2/generics.html" },
    { label: "TypeScript Handbook: Creating Types", url: "https://www.typescriptlang.org/docs/handbook/2/types-from-types.html" },
  ],
  "utility-types": [
    { label: "TypeScript Reference: Utility Types", url: "https://www.typescriptlang.org/docs/handbook/utility-types.html" },
    { label: "TypeScript Handbook: Mapped Types", url: "https://www.typescriptlang.org/docs/handbook/2/mapped-types.html" },
  ],
};

export const topicReferences: Record<string, TopicReference[]> = Object.fromEntries(
  (["js", "ts"] as const).flatMap((lang) =>
    Object.entries(sharedRefs).map(([slug, refs]) => [`${lang}:${slug}`, refs])
  )
);

type TopicBlueprint = {
  slug: string;
  sectionSlug: TierSlug;
  difficulty: DifficultyLevel;
  order: number;
  readTime: string;
  relatedTopicSlugs: string[];
  jsTitle: string;
  tsTitle: string;
  jsSummary: string;
  tsSummary: string;
  whatItIs: string[];
  syntaxText: string;
  exampleText: string;
  gotcha: string;
  tsNote?: string;
  filename: string;
  jsCode: Token[][];
  tsCode: Token[][];
  exampleJsCode: Token[][];
  exampleTsCode: Token[][];
};

const blueprints: TopicBlueprint[] = [
  // ---- BASICS (4) ----
  {
    slug: "variables-and-constants",
    sectionSlug: "basics",
    difficulty: "Beginner",
    order: 1,
    readTime: "6 min read",
    relatedTopicSlugs: ["functions", "scope"],
    jsTitle: "Variables & constants",
    tsTitle: "Variables & constants",
    jsSummary: "Store and work with values in your programs using const and let.",
    tsSummary: "Store typed values with inference and explicit annotations.",
    whatItIs: [
      "Think of a variable as a labeled container. You put a value inside, give it a clear name, and refer to that name whenever you need the value.",
      "Modern code uses const for values that stay fixed and let for values that change over time.",
    ],
    syntaxText: "Start with const or let, choose a descriptive name, and assign a value with the equals sign.",
    exampleText: "Here, score changes as the player earns points, while playerName stays fixed.",
    gotcha: "Reassigning a const variable throws a TypeError at runtime. Declare it with let if its value must change.",
    filename: "variables",
    jsCode: [
      [{ text: "const", kind: "keyword" }, { text: " greeting = " }, { text: '"Hello, world!"', kind: "string" }, { text: ";" }],
      [{ text: "let", kind: "keyword" }, { text: " count = " }, { text: "1", kind: "number" }, { text: ";" }],
      [{ text: "count = count + " }, { text: "1", kind: "number" }, { text: ";" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(greeting, count);" }],
    ],
    tsCode: [
      [{ text: "const", kind: "keyword" }, { text: " greeting: " }, { text: "string", kind: "keyword" }, { text: " = " }, { text: '"Hello, world!"', kind: "string" }, { text: ";" }],
      [{ text: "let", kind: "keyword" }, { text: " count: " }, { text: "number", kind: "keyword" }, { text: " = " }, { text: "1", kind: "number" }, { text: ";" }],
      [{ text: "count = count + " }, { text: "1", kind: "number" }, { text: ";" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(greeting, count);" }],
    ],
    exampleJsCode: [
      [{ text: "const", kind: "keyword" }, { text: " playerName = " }, { text: '"Maya"', kind: "string" }, { text: ";" }],
      [{ text: "let", kind: "keyword" }, { text: " score = " }, { text: "0", kind: "number" }, { text: ";" }],
      [{ text: "score = score + " }, { text: "10", kind: "number" }, { text: ";" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(playerName, score);" }],
    ],
    exampleTsCode: [
      [{ text: "const", kind: "keyword" }, { text: " playerName: " }, { text: "string", kind: "keyword" }, { text: " = " }, { text: '"Maya"', kind: "string" }, { text: ";" }],
      [{ text: "let", kind: "keyword" }, { text: " score: " }, { text: "number", kind: "keyword" }, { text: " = " }, { text: "0", kind: "number" }, { text: ";" }],
      [{ text: "score = score + " }, { text: "10", kind: "number" }, { text: ";" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(playerName, score);" }],
    ],
  },
  {
    slug: "functions",
    sectionSlug: "basics",
    difficulty: "Beginner",
    order: 2,
    readTime: "8 min read",
    relatedTopicSlugs: ["variables-and-constants", "objects-and-arrays"],
    jsTitle: "Functions",
    tsTitle: "Functions",
    jsSummary: "Create reusable blocks of logic that accept inputs and return results.",
    tsSummary: "Write typed functions with explicit parameter and return types.",
    whatItIs: [
      "A function is a named recipe you can run whenever you need it instead of repeating the same steps.",
      "Functions accept inputs called parameters and optionally send back a value with return.",
    ],
    syntaxText: "Write functions with the function keyword or as compact arrow functions.",
    exampleText: "This helper calculates a discounted price and logs the final total.",
    gotcha: "Forgetting the return keyword inside a curly-brace function causes it to return undefined.",
    filename: "functions",
    jsCode: [
      [{ text: "function", kind: "keyword" }, { text: " " }, { text: "greet", kind: "function" }, { text: "(name) {" }],
      [{ text: "  return", kind: "keyword" }, { text: " `Hello, ${name}!`;" }],
      [{ text: "}" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "greet", kind: "function" }, { text: "(" }, { text: '"Sam"', kind: "string" }, { text: "));" }],
    ],
    tsCode: [
      [{ text: "function", kind: "keyword" }, { text: " " }, { text: "greet", kind: "function" }, { text: "(name: " }, { text: "string", kind: "keyword" }, { text: "): " }, { text: "string", kind: "keyword" }, { text: " {" }],
      [{ text: "  return", kind: "keyword" }, { text: " `Hello, ${name}!`;" }],
      [{ text: "}" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "greet", kind: "function" }, { text: "(" }, { text: '"Sam"', kind: "string" }, { text: "));" }],
    ],
    exampleJsCode: [
      [{ text: "const", kind: "keyword" }, { text: " " }, { text: "applyDiscount", kind: "function" }, { text: " = (price, percent) => price - price * (percent / " }, { text: "100", kind: "number" }, { text: ");" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "applyDiscount", kind: "function" }, { text: "(" }, { text: "80", kind: "number" }, { text: ", " }, { text: "25", kind: "number" }, { text: "));" }],
    ],
    exampleTsCode: [
      [{ text: "const", kind: "keyword" }, { text: " " }, { text: "applyDiscount", kind: "function" }, { text: " = (price: " }, { text: "number", kind: "keyword" }, { text: ", percent: " }, { text: "number", kind: "keyword" }, { text: "): " }, { text: "number", kind: "keyword" }, { text: " => price - price * (percent / " }, { text: "100", kind: "number" }, { text: ");" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "applyDiscount", kind: "function" }, { text: "(" }, { text: "80", kind: "number" }, { text: ", " }, { text: "25", kind: "number" }, { text: "));" }],
    ],
  },
  {
    slug: "objects-and-arrays",
    sectionSlug: "basics",
    difficulty: "Beginner",
    order: 3,
    readTime: "7 min read",
    relatedTopicSlugs: ["functions", "types-and-interfaces"],
    jsTitle: "Objects & arrays",
    tsTitle: "Objects & arrays",
    jsSummary: "Model structured records with objects and ordered lists with arrays.",
    tsSummary: "Type object properties and homogeneous arrays safely.",
    whatItIs: [
      "Objects group related properties under named keys. Arrays store ordered lists of items you can iterate over or transform.",
      "Together, objects and arrays let you model almost any real-world data structure.",
    ],
    syntaxText: "Use curly braces {} for objects and square brackets [] for arrays.",
    exampleText: "Array methods like filter create new arrays without mutating the original list.",
    gotcha: "const prevents reassigning the variable itself, but properties inside a const object can still be modified.",
    filename: "collections",
    jsCode: [
      [{ text: "const", kind: "keyword" }, { text: " user = { name: " }, { text: '"Sam"', kind: "string" }, { text: ", role: " }, { text: '"editor"', kind: "string" }, { text: " };" }],
      [{ text: "const", kind: "keyword" }, { text: " tags = [" }, { text: '"js"', kind: "string" }, { text: ", " }, { text: '"docs"', kind: "string" }, { text: "];" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(user.name, tags[" }, { text: "0", kind: "number" }, { text: "]);" }],
    ],
    tsCode: [
      [{ text: "const", kind: "keyword" }, { text: " user: { name: " }, { text: "string", kind: "keyword" }, { text: "; role: " }, { text: "string", kind: "keyword" }, { text: " } = { name: " }, { text: '"Sam"', kind: "string" }, { text: ", role: " }, { text: '"editor"', kind: "string" }, { text: " };" }],
      [{ text: "const", kind: "keyword" }, { text: " tags: " }, { text: "string", kind: "keyword" }, { text: "[] = [" }, { text: '"ts"', kind: "string" }, { text: ", " }, { text: '"docs"', kind: "string" }, { text: "];" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(user.name, tags[" }, { text: "0", kind: "number" }, { text: "]);" }],
    ],
    exampleJsCode: [
      [{ text: "const", kind: "keyword" }, { text: " tasks = [{ title: " }, { text: '"Write docs"', kind: "string" }, { text: ", done: " }, { text: "true", kind: "keyword" }, { text: " }, { title: " }, { text: '"Ship"', kind: "string" }, { text: ", done: " }, { text: "false", kind: "keyword" }, { text: " }];" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(tasks." }, { text: "filter", kind: "function" }, { text: "((t) => !t.done));" }],
    ],
    exampleTsCode: [
      [{ text: "type", kind: "keyword" }, { text: " Task = { title: " }, { text: "string", kind: "keyword" }, { text: "; done: " }, { text: "boolean", kind: "keyword" }, { text: " };" }],
      [{ text: "const", kind: "keyword" }, { text: " tasks: Task[] = [{ title: " }, { text: '"Write docs"', kind: "string" }, { text: ", done: " }, { text: "true", kind: "keyword" }, { text: " }, { title: " }, { text: '"Ship"', kind: "string" }, { text: ", done: " }, { text: "false", kind: "keyword" }, { text: " }];" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(tasks." }, { text: "filter", kind: "function" }, { text: "((t) => !t.done));" }],
    ],
  },
  {
    slug: "enums",
    sectionSlug: "basics",
    difficulty: "Beginner",
    order: 4,
    readTime: "5 min read",
    relatedTopicSlugs: ["variables-and-constants", "types-and-interfaces"],
    jsTitle: "Constants & enum pattern",
    tsTitle: "Enums",
    jsSummary: "Group a fixed set of named constants with Object.freeze in JavaScript.",
    tsSummary: "Define a named set of related constants for clearer intent.",
    whatItIs: [
      "An enum groups a fixed set of named constants, such as order statuses or user roles, so you never pass raw magic strings.",
      "TypeScript provides the enum keyword natively, while plain JavaScript achieves the same safety with Object.freeze.",
    ],
    tsNote: "Enums are native to TypeScript; in plain JavaScript, use a frozen object via Object.freeze().",
    syntaxText: "String-valued members are easiest to read in logs and network payloads.",
    exampleText: "Pass a status member into a helper to verify whether an item is published.",
    gotcha: "Numeric enums start at 0 by default and can shift if you reorder members. Prefer string values.",
    filename: "enums",
    jsCode: [
      [{ text: "const", kind: "keyword" }, { text: " Status = Object." }, { text: "freeze", kind: "function" }, { text: "({ Draft: " }, { text: '"draft"', kind: "string" }, { text: ", Published: " }, { text: '"published"', kind: "string" }, { text: " });" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(Status.Published);" }],
    ],
    tsCode: [
      [{ text: "enum", kind: "keyword" }, { text: " Status { Draft = " }, { text: '"draft"', kind: "string" }, { text: ", Published = " }, { text: '"published"', kind: "string" }, { text: " }" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(Status.Published);" }],
    ],
    exampleJsCode: [
      [{ text: "const", kind: "keyword" }, { text: " Status = Object." }, { text: "freeze", kind: "function" }, { text: "({ Draft: " }, { text: '"draft"', kind: "string" }, { text: ", Published: " }, { text: '"published"', kind: "string" }, { text: " });" }],
      [{ text: "const", kind: "keyword" }, { text: " " }, { text: "isLive", kind: "function" }, { text: " = (s) => s === Status.Published;" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "isLive", kind: "function" }, { text: "(Status.Published));" }],
    ],
    exampleTsCode: [
      [{ text: "enum", kind: "keyword" }, { text: " Status { Draft = " }, { text: '"draft"', kind: "string" }, { text: ", Published = " }, { text: '"published"', kind: "string" }, { text: " }" }],
      [{ text: "const", kind: "keyword" }, { text: " " }, { text: "isLive", kind: "function" }, { text: " = (s: Status): " }, { text: "boolean", kind: "keyword" }, { text: " => s === Status.Published;" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "isLive", kind: "function" }, { text: "(Status.Published));" }],
    ],
  },

  // ---- INTERMEDIATE (4) ----
  {
    slug: "scope",
    sectionSlug: "intermediate",
    difficulty: "Intermediate",
    order: 5,
    readTime: "5 min read",
    relatedTopicSlugs: ["variables-and-constants", "functions"],
    jsTitle: "Scope",
    tsTitle: "Scope",
    jsSummary: "Understand where variables are visible and accessible in your code.",
    tsSummary: "Control variable visibility and lexical closures with block scope.",
    whatItIs: [
      "Scope determines which parts of your program can see and use a variable. Variables declared inside a function or block stay private to that region.",
      "Keeping variables in the smallest scope possible prevents accidental name collisions.",
    ],
    syntaxText: "Variables declared with let and const are block-scoped to the nearest curly braces.",
    exampleText: "Inner functions remember variables from outer functions — a pattern called a closure.",
    gotcha: "Avoid var in modern code: it ignores block boundaries like if statements and leaks into the enclosing function.",
    filename: "scope",
    jsCode: [
      [{ text: "const", kind: "keyword" }, { text: " appName = " }, { text: '"Syntax"', kind: "string" }, { text: ";" }],
      [{ text: "if", kind: "keyword" }, { text: " (" }, { text: "true", kind: "keyword" }, { text: ") { " }, { text: "const", kind: "keyword" }, { text: " local = " }, { text: '"inside"', kind: "string" }, { text: "; console." }, { text: "log", kind: "function" }, { text: "(appName, local); }" }],
    ],
    tsCode: [
      [{ text: "const", kind: "keyword" }, { text: " appName: " }, { text: "string", kind: "keyword" }, { text: " = " }, { text: '"Syntax"', kind: "string" }, { text: ";" }],
      [{ text: "if", kind: "keyword" }, { text: " (" }, { text: "true", kind: "keyword" }, { text: ") { " }, { text: "const", kind: "keyword" }, { text: " local: " }, { text: "string", kind: "keyword" }, { text: " = " }, { text: '"inside"', kind: "string" }, { text: "; console." }, { text: "log", kind: "function" }, { text: "(appName, local); }" }],
    ],
    exampleJsCode: [
      [{ text: "function", kind: "keyword" }, { text: " " }, { text: "createCounter", kind: "function" }, { text: "() { " }, { text: "let", kind: "keyword" }, { text: " n = " }, { text: "0", kind: "number" }, { text: "; " }, { text: "return", kind: "keyword" }, { text: " () => ++n; }" }],
      [{ text: "const", kind: "keyword" }, { text: " next = " }, { text: "createCounter", kind: "function" }, { text: "(); console." }, { text: "log", kind: "function" }, { text: "(next(), next());" }],
    ],
    exampleTsCode: [
      [{ text: "function", kind: "keyword" }, { text: " " }, { text: "createCounter", kind: "function" }, { text: "(): () => " }, { text: "number", kind: "keyword" }, { text: " { " }, { text: "let", kind: "keyword" }, { text: " n = " }, { text: "0", kind: "number" }, { text: "; " }, { text: "return", kind: "keyword" }, { text: " () => ++n; }" }],
      [{ text: "const", kind: "keyword" }, { text: " next = " }, { text: "createCounter", kind: "function" }, { text: "(); console." }, { text: "log", kind: "function" }, { text: "(next(), next());" }],
    ],
  },
  {
    slug: "modules",
    sectionSlug: "intermediate",
    difficulty: "Intermediate",
    order: 6,
    readTime: "6 min read",
    relatedTopicSlugs: ["functions", "types-and-interfaces"],
    jsTitle: "Modules",
    tsTitle: "Modules",
    jsSummary: "Organize code across files using ES module import and export.",
    tsSummary: "Organize typed code across files using import, export, and export type.",
    whatItIs: [
      "Modules let you split large programs into focused files. Each file has its own scope and explicitly chooses what to share with export.",
      "TypeScript extends standard ES modules so you can export and import types alongside runtime values.",
    ],
    syntaxText: "Use export to expose functions or types, and import to bring them into another file.",
    exampleText: "Here a module exports a formatter function (and its User type in TypeScript).",
    gotcha: "Circular imports between two files can leave values undefined at startup. Keep shared helpers or types in a separate file.",
    filename: "modules",
    jsCode: [
      [{ text: "export", kind: "keyword" }, { text: " " }, { text: "function", kind: "keyword" }, { text: " " }, { text: "formatUser", kind: "function" }, { text: "(user) { " }, { text: "return", kind: "keyword" }, { text: " `${user.name} (${user.role})`; }" }],
    ],
    tsCode: [
      [{ text: "export", kind: "keyword" }, { text: " " }, { text: "type", kind: "keyword" }, { text: " User = { name: " }, { text: "string", kind: "keyword" }, { text: "; role: " }, { text: "string", kind: "keyword" }, { text: " };" }],
      [{ text: "export", kind: "keyword" }, { text: " " }, { text: "function", kind: "keyword" }, { text: " " }, { text: "formatUser", kind: "function" }, { text: "(user: User): " }, { text: "string", kind: "keyword" }, { text: " { " }, { text: "return", kind: "keyword" }, { text: " `${user.name} (${user.role})`; }" }],
    ],
    exampleJsCode: [
      [{ text: "const", kind: "keyword" }, { text: " " }, { text: "formatUser", kind: "function" }, { text: " = (u) => `${u.name} (${u.role})`;" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "formatUser", kind: "function" }, { text: "({ name: " }, { text: '"Ada"', kind: "string" }, { text: ", role: " }, { text: '"admin"', kind: "string" }, { text: " }));" }],
    ],
    exampleTsCode: [
      [{ text: "type", kind: "keyword" }, { text: " User = { name: " }, { text: "string", kind: "keyword" }, { text: "; role: " }, { text: "string", kind: "keyword" }, { text: " };" }],
      [{ text: "const", kind: "keyword" }, { text: " " }, { text: "formatUser", kind: "function" }, { text: " = (u: User): " }, { text: "string", kind: "keyword" }, { text: " => `${u.name} (${u.role})`;" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "formatUser", kind: "function" }, { text: "({ name: " }, { text: '"Ada"', kind: "string" }, { text: ", role: " }, { text: '"admin"', kind: "string" }, { text: " }));" }],
    ],
  },
  {
    slug: "error-handling",
    sectionSlug: "intermediate",
    difficulty: "Intermediate",
    order: 7,
    readTime: "6 min read",
    relatedTopicSlugs: ["promises-and-async", "functions"],
    jsTitle: "Error handling",
    tsTitle: "Error handling",
    jsSummary: "Catch and recover from unexpected failures with try, catch, and finally.",
    tsSummary: "Safely narrow unknown caught errors and recover with try/catch.",
    whatItIs: [
      "Programs encounter invalid input, offline networks, and missing files. Error handling lets you catch these problems gracefully instead of crashing.",
      "With try/catch blocks, you isolate risky code and decide how to recover or inform the user.",
    ],
    syntaxText: "Wrap risky code in try, handle failures in catch, and narrow unknown error values safely.",
    exampleText: "Throw a clear Error when validating invalid inputs like division by zero.",
    gotcha: "Empty catch blocks silently hide bugs. Always log the error, show feedback, or rethrow it.",
    filename: "errors",
    jsCode: [
      [{ text: "try", kind: "keyword" }, { text: " { JSON." }, { text: "parse", kind: "function" }, { text: "(" }, { text: '"bad json"', kind: "string" }, { text: "); } " }, { text: "catch", kind: "keyword" }, { text: " (err) { console." }, { text: "log", kind: "function" }, { text: "(err.message); }" }],
    ],
    tsCode: [
      [{ text: "try", kind: "keyword" }, { text: " { JSON." }, { text: "parse", kind: "function" }, { text: "(" }, { text: '"bad json"', kind: "string" }, { text: "); } " }, { text: "catch", kind: "keyword" }, { text: " (err: " }, { text: "unknown", kind: "keyword" }, { text: ") { console." }, { text: "log", kind: "function" }, { text: "(err " }, { text: "instanceof", kind: "keyword" }, { text: " Error ? err.message : " }, { text: '"Error"', kind: "string" }, { text: "); }" }],
    ],
    exampleJsCode: [
      [{ text: "function", kind: "keyword" }, { text: " " }, { text: "divide", kind: "function" }, { text: "(a, b) { " }, { text: "if", kind: "keyword" }, { text: " (b === " }, { text: "0", kind: "number" }, { text: ") " }, { text: "throw", kind: "keyword" }, { text: " " }, { text: "new", kind: "keyword" }, { text: " Error(" }, { text: '"Zero"' , kind: "string" }, { text: "); " }, { text: "return", kind: "keyword" }, { text: " a / b; }" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "divide", kind: "function" }, { text: "(" }, { text: "10", kind: "number" }, { text: ", " }, { text: "2", kind: "number" }, { text: "));" }],
    ],
    exampleTsCode: [
      [{ text: "function", kind: "keyword" }, { text: " " }, { text: "divide", kind: "function" }, { text: "(a: " }, { text: "number", kind: "keyword" }, { text: ", b: " }, { text: "number", kind: "keyword" }, { text: "): " }, { text: "number", kind: "keyword" }, { text: " { " }, { text: "if", kind: "keyword" }, { text: " (b === " }, { text: "0", kind: "number" }, { text: ") " }, { text: "throw", kind: "keyword" }, { text: " " }, { text: "new", kind: "keyword" }, { text: " Error(" }, { text: '"Zero"', kind: "string" }, { text: "); " }, { text: "return", kind: "keyword" }, { text: " a / b; }" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "divide", kind: "function" }, { text: "(" }, { text: "10", kind: "number" }, { text: ", " }, { text: "2", kind: "number" }, { text: "));" }],
    ],
  },
  {
    slug: "types-and-interfaces",
    sectionSlug: "intermediate",
    difficulty: "Intermediate",
    order: 8,
    readTime: "7 min read",
    relatedTopicSlugs: ["objects-and-arrays", "type-narrowing"],
    jsTitle: "Data shapes & JSDoc",
    tsTitle: "Types & interfaces",
    jsSummary: "Document and validate expected object shapes in plain JavaScript.",
    tsSummary: "Describe the shape of objects and data with confidence.",
    whatItIs: [
      "Naming the exact shape an object must have prevents misspelled properties and wrong value types before code ships.",
      "TypeScript uses interface and type declarations; plain JavaScript can document the same contracts using JSDoc comments.",
    ],
    tsNote: "In plain JavaScript, interfaces are not part of runtime syntax—use JSDoc @typedef or runtime checks.",
    syntaxText: "Define an interface or type alias with required and optional (?) fields.",
    exampleText: "Optional properties let callers omit fields like bio safely.",
    gotcha: "Forgetting to check an optional property before calling string methods on it can throw an undefined error.",
    filename: "shapes",
    jsCode: [
      [{ text: "/** @typedef {{ title: string, minutes: number }} Article */", kind: "comment" }],
      [{ text: "const", kind: "keyword" }, { text: " article = { title: " }, { text: '"Types"', kind: "string" }, { text: ", minutes: " }, { text: "7", kind: "number" }, { text: " };" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(article);" }],
    ],
    tsCode: [
      [{ text: "interface", kind: "keyword" }, { text: " Article { title: " }, { text: "string", kind: "keyword" }, { text: "; minutes: " }, { text: "number", kind: "keyword" }, { text: "; }" }],
      [{ text: "const", kind: "keyword" }, { text: " article: Article = { title: " }, { text: '"Types"', kind: "string" }, { text: ", minutes: " }, { text: "7", kind: "number" }, { text: " };" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(article);" }],
    ],
    exampleJsCode: [
      [{ text: "const", kind: "keyword" }, { text: " " }, { text: "printAuthor", kind: "function" }, { text: " = (a) => (a.bio ? `${a.name}: ${a.bio}` : a.name);" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "printAuthor", kind: "function" }, { text: "({ name: " }, { text: '"Ada"', kind: "string" }, { text: " }));" }],
    ],
    exampleTsCode: [
      [{ text: "interface", kind: "keyword" }, { text: " Author { name: " }, { text: "string", kind: "keyword" }, { text: "; bio?: " }, { text: "string", kind: "keyword" }, { text: "; }" }],
      [{ text: "const", kind: "keyword" }, { text: " " }, { text: "printAuthor", kind: "function" }, { text: " = (a: Author): " }, { text: "string", kind: "keyword" }, { text: " => (a.bio ? `${a.name}: ${a.bio}` : a.name);" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "printAuthor", kind: "function" }, { text: "({ name: " }, { text: '"Ada"', kind: "string" }, { text: " }));" }],
    ],
  },

  // ---- ADVANCED (4) ----
  {
    slug: "promises-and-async",
    sectionSlug: "advanced",
    difficulty: "Advanced",
    order: 9,
    readTime: "9 min read",
    relatedTopicSlugs: ["error-handling", "generics"],
    jsTitle: "Promises & async",
    tsTitle: "Promises & async",
    jsSummary: "Handle network requests and delayed operations cleanly with async/await.",
    tsSummary: "Type asynchronous results with Promise<T> and async/await.",
    whatItIs: [
      "A Promise represents a value that will arrive in the future—either succeeding or failing.",
      "The async and await keywords let you write asynchronous code that reads like normal top-to-bottom statements.",
    ],
    syntaxText: "Mark a function with async so you can await any Promise inside it.",
    exampleText: "Promise.resolve creates an already-resolved Promise for quick testing.",
    gotcha: "Forgetting await gives you a pending Promise object instead of the resolved value.",
    filename: "async",
    jsCode: [
      [{ text: "async", kind: "keyword" }, { text: " " }, { text: "function", kind: "keyword" }, { text: " " }, { text: "loadValue", kind: "function" }, { text: "() { " }, { text: "return", kind: "keyword" }, { text: " " }, { text: "await", kind: "keyword" }, { text: " Promise." }, { text: "resolve", kind: "function" }, { text: "(" }, { text: "42", kind: "number" }, { text: "); }" }],
      [{ text: "loadValue", kind: "function" }, { text: "().then(console.log);" }],
    ],
    tsCode: [
      [{ text: "async", kind: "keyword" }, { text: " " }, { text: "function", kind: "keyword" }, { text: " " }, { text: "loadValue", kind: "function" }, { text: "(): Promise<" }, { text: "number", kind: "keyword" }, { text: "> { " }, { text: "return", kind: "keyword" }, { text: " " }, { text: "await", kind: "keyword" }, { text: " Promise." }, { text: "resolve", kind: "function" }, { text: "(" }, { text: "42", kind: "number" }, { text: "); }" }],
      [{ text: "loadValue", kind: "function" }, { text: "().then(console.log);" }],
    ],
    exampleJsCode: [
      [{ text: "Promise." }, { text: "all", kind: "function" }, { text: "([Promise." }, { text: "resolve", kind: "function" }, { text: "(" }, { text: '"A"', kind: "string" }, { text: "), Promise." }, { text: "resolve", kind: "function" }, { text: "(" }, { text: '"B"', kind: "string" }, { text: ")]).then(console.log);" }],
    ],
    exampleTsCode: [
      [{ text: "Promise." }, { text: "all", kind: "function" }, { text: "<" }, { text: "string", kind: "keyword" }, { text: ">([Promise." }, { text: "resolve", kind: "function" }, { text: "(" }, { text: '"A"', kind: "string" }, { text: "), Promise." }, { text: "resolve", kind: "function" }, { text: "(" }, { text: '"B"', kind: "string" }, { text: ")]).then(console.log);" }],
    ],
  },
  {
    slug: "type-narrowing",
    sectionSlug: "advanced",
    difficulty: "Advanced",
    order: 10,
    readTime: "6 min read",
    relatedTopicSlugs: ["types-and-interfaces", "generics"],
    jsTitle: "Runtime type checks",
    tsTitle: "Type narrowing",
    jsSummary: "Inspect dynamic values safely at runtime using typeof, Array.isArray, and in.",
    tsSummary: "Refine broad union types into specific, safe values using runtime checks.",
    whatItIs: [
      "When a value can have more than one shape, runtime checks like typeof and in let your code branch safely.",
      "In TypeScript, these standard JavaScript checks automatically narrow the variable's type inside each branch.",
    ],
    syntaxText: "Use typeof for primitives and the in operator for object properties.",
    exampleText: "Format either a number or a string cleanly using typeof.",
    gotcha: "typeof null returns \"object\" in JavaScript. Always check value !== null before reading object properties.",
    filename: "narrowing",
    jsCode: [
      [{ text: "function", kind: "keyword" }, { text: " " }, { text: "pad", kind: "function" }, { text: "(v) { " }, { text: "return", kind: "keyword" }, { text: " " }, { text: "typeof", kind: "keyword" }, { text: " v === " }, { text: '"number"', kind: "string" }, { text: " ? String(v) : v." }, { text: "trim", kind: "function" }, { text: "(); }" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "pad", kind: "function" }, { text: "(" }, { text: "7", kind: "number" }, { text: "), " }, { text: "pad", kind: "function" }, { text: "(" }, { text: '"  hi "', kind: "string" }, { text: "));" }],
    ],
    tsCode: [
      [{ text: "function", kind: "keyword" }, { text: " " }, { text: "pad", kind: "function" }, { text: "(v: " }, { text: "string", kind: "keyword" }, { text: " | " }, { text: "number", kind: "keyword" }, { text: "): " }, { text: "string", kind: "keyword" }, { text: " { " }, { text: "return", kind: "keyword" }, { text: " " }, { text: "typeof", kind: "keyword" }, { text: " v === " }, { text: '"number"', kind: "string" }, { text: " ? String(v) : v." }, { text: "trim", kind: "function" }, { text: "(); }" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "pad", kind: "function" }, { text: "(" }, { text: "7", kind: "number" }, { text: "), " }, { text: "pad", kind: "function" }, { text: "(" }, { text: '"  hi "', kind: "string" }, { text: "));" }],
    ],
    exampleJsCode: [
      [{ text: "const", kind: "keyword" }, { text: " " }, { text: "area", kind: "function" }, { text: " = (s) => (" }, { text: '"radius"', kind: "string" }, { text: " " }, { text: "in", kind: "keyword" }, { text: " s ? Math.PI * s.radius ** " }, { text: "2", kind: "number" }, { text: " : s.side * s.side);" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "area", kind: "function" }, { text: "({ side: " }, { text: "4", kind: "number" }, { text: " }));" }],
    ],
    exampleTsCode: [
      [{ text: "type", kind: "keyword" }, { text: " Shape = { radius: " }, { text: "number", kind: "keyword" }, { text: " } | { side: " }, { text: "number", kind: "keyword" }, { text: " };" }],
      [{ text: "const", kind: "keyword" }, { text: " " }, { text: "area", kind: "function" }, { text: " = (s: Shape): " }, { text: "number", kind: "keyword" }, { text: " => (" }, { text: '"radius"', kind: "string" }, { text: " " }, { text: "in", kind: "keyword" }, { text: " s ? Math.PI * s.radius ** " }, { text: "2", kind: "number" }, { text: " : s.side * s.side);" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "area", kind: "function" }, { text: "({ side: " }, { text: "4", kind: "number" }, { text: " }));" }],
    ],
  },
  {
    slug: "generics",
    sectionSlug: "advanced",
    difficulty: "Advanced",
    order: 11,
    readTime: "10 min read",
    relatedTopicSlugs: ["types-and-interfaces", "utility-types"],
    jsTitle: "Reusable helper patterns",
    tsTitle: "Generics",
    jsSummary: "Write flexible, reusable wrapper functions that work across any value type.",
    tsSummary: "Write flexible, reusable functions and types that preserve exact type information.",
    whatItIs: [
      "Generics act like parameters for types. Instead of locking a helper to string or number, you use a placeholder like <T>.",
      "Plain JavaScript functions already accept any value dynamically, while TypeScript generics preserve exact type safety.",
    ],
    tsNote: "Type parameters like <T> are TypeScript-only; JavaScript functions accept any value dynamically.",
    syntaxText: "Place <T> right after the function or type name to declare a type parameter.",
    exampleText: "Wrap any value inside a Box and unwrap it cleanly.",
    gotcha: "Don't add a generic parameter if it is only used once in the signature; a concrete type or union is simpler.",
    filename: "generics",
    jsCode: [
      [{ text: "function", kind: "keyword" }, { text: " " }, { text: "first", kind: "function" }, { text: "(items) { " }, { text: "return", kind: "keyword" }, { text: " items[" }, { text: "0", kind: "number" }, { text: "]; }" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "first", kind: "function" }, { text: "([" }, { text: '"a"', kind: "string" }, { text: ", " }, { text: '"b"', kind: "string" }, { text: "]));" }],
    ],
    tsCode: [
      [{ text: "function", kind: "keyword" }, { text: " " }, { text: "first", kind: "function" }, { text: "<T>(items: T[]): T | " }, { text: "undefined", kind: "keyword" }, { text: " { " }, { text: "return", kind: "keyword" }, { text: " items[" }, { text: "0", kind: "number" }, { text: "]; }" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "first", kind: "function" }, { text: "([" }, { text: '"a"', kind: "string" }, { text: ", " }, { text: '"b"', kind: "string" }, { text: "]));" }],
    ],
    exampleJsCode: [
      [{ text: "const", kind: "keyword" }, { text: " scoreBox = { value: " }, { text: "42", kind: "number" }, { text: " };" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(scoreBox.value);" }],
    ],
    exampleTsCode: [
      [{ text: "type", kind: "keyword" }, { text: " Box<T> = { value: T };" }],
      [{ text: "const", kind: "keyword" }, { text: " scoreBox: Box<" }, { text: "number", kind: "keyword" }, { text: "> = { value: " }, { text: "42", kind: "number" }, { text: " };" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(scoreBox.value);" }],
    ],
  },
  {
    slug: "utility-types",
    sectionSlug: "advanced",
    difficulty: "Advanced",
    order: 12,
    readTime: "7 min read",
    relatedTopicSlugs: ["types-and-interfaces", "generics"],
    jsTitle: "Object transformation helpers",
    tsTitle: "Utility types",
    jsSummary: "Merge partial updates and transform objects cleanly without mutation.",
    tsSummary: "Transform existing types with Partial, Pick, Omit, and Record.",
    whatItIs: [
      "Updating records cleanly often means merging partial changes without mutating the original object.",
      "TypeScript adds built-in utility types like Partial<T> and Omit<T, Keys> so you never duplicate field definitions.",
    ],
    tsNote: "Utility types exist only at compile time in TypeScript; at runtime both languages use object spread ({ ...user, ...changes }).",
    syntaxText: "Combine object spread with Partial<T> to accept safe partial updates.",
    exampleText: "Update a user's name while keeping their existing id and email intact.",
    gotcha: "Omit<T, \"typo\"> does not warn if the key name is misspelled. Double-check key strings or use Pick.",
    filename: "utilities",
    jsCode: [
      [{ text: "const", kind: "keyword" }, { text: " " }, { text: "updateUser", kind: "function" }, { text: " = (user, changes) => ({ ...user, ...changes });" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "updateUser", kind: "function" }, { text: "({ id: " }, { text: "1", kind: "number" }, { text: ", name: " }, { text: '"Kai"', kind: "string" }, { text: " }, { name: " }, { text: '"Maya"', kind: "string" }, { text: " }));" }],
    ],
    tsCode: [
      [{ text: "type", kind: "keyword" }, { text: " User = { id: " }, { text: "number", kind: "keyword" }, { text: "; name: " }, { text: "string", kind: "keyword" }, { text: " };" }],
      [{ text: "const", kind: "keyword" }, { text: " " }, { text: "updateUser", kind: "function" }, { text: " = (user: User, changes: Partial<User>): User => ({ ...user, ...changes });" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(" }, { text: "updateUser", kind: "function" }, { text: "({ id: " }, { text: "1", kind: "number" }, { text: ", name: " }, { text: '"Kai"', kind: "string" }, { text: " }, { name: " }, { text: '"Maya"', kind: "string" }, { text: " }));" }],
    ],
    exampleJsCode: [
      [{ text: "const", kind: "keyword" }, { text: " base = { id: " }, { text: "1", kind: "number" }, { text: ", role: " }, { text: '"author"', kind: "string" }, { text: " };" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "({ ...base, role: " }, { text: '"admin"', kind: "string" }, { text: " });" }],
    ],
    exampleTsCode: [
      [{ text: "type", kind: "keyword" }, { text: " RoleMap = Record<" }, { text: "string", kind: "keyword" }, { text: ", " }, { text: "string", kind: "keyword" }, { text: ">;" }],
      [{ text: "const", kind: "keyword" }, { text: " roles: RoleMap = { maya: " }, { text: '"admin"', kind: "string" }, { text: " };" }],
      [{ text: "console." }, { text: "log", kind: "function" }, { text: "(roles);" }],
    ],
  },
];

function buildTopic(bp: TopicBlueprint, lang: Language): Topic {
  const blocks: TopicBlock[] = [
    {
      id: `${lang}-${bp.slug}-what`,
      type: "richText",
      section: "what-it-is",
      paragraphs: bp.whatItIs,
    },
    ...(bp.tsNote
      ? [
          {
            id: `${lang}-${bp.slug}-note`,
            type: "callout" as const,
            section: "what-it-is" as const,
            variant: "note" as const,
            title: "JS / TS comparison",
            body: bp.tsNote,
          },
        ]
      : []),
    {
      id: `${lang}-${bp.slug}-syntax-text`,
      type: "richText",
      section: "syntax",
      paragraphs: [bp.syntaxText],
    },
    {
      id: `${lang}-${bp.slug}-syntax-code`,
      type: "code",
      section: "syntax",
      filename: bp.filename,
      jsCode: bp.jsCode,
      tsCode: bp.tsCode,
      highlightedLines: [1],
    },
    {
      id: `${lang}-${bp.slug}-example-text`,
      type: "richText",
      section: "example",
      paragraphs: [bp.exampleText],
    },
    {
      id: `${lang}-${bp.slug}-example-code`,
      type: "code",
      section: "example",
      filename: `${bp.filename}-example`,
      jsCode: bp.exampleJsCode,
      tsCode: bp.exampleTsCode,
      highlightedLines: [1],
    },
    {
      id: `${lang}-${bp.slug}-gotcha`,
      type: "callout",
      section: "common-mistakes",
      variant: "gotcha",
      title: "Gotcha",
      body: bp.gotcha,
    },
  ];

  if (bp.slug === "promises-and-async") {
    blocks.push({
      id: `${lang}-diagram-event-loop`,
      type: "diagram",
      section: "what-it-is",
      kind: "event-loop",
    });
  } else if (bp.slug === "scope") {
    blocks.push({
      id: `${lang}-diagram-closures`,
      type: "diagram",
      section: "what-it-is",
      kind: "closures",
    });
  } else if (lang === "ts" && bp.slug === "type-narrowing") {
    blocks.push({
      id: `${lang}-diagram-narrowing`,
      type: "diagram",
      section: "what-it-is",
      kind: "type-narrowing",
    });
  }

  if (bp.slug === "variables-and-constants") {
    blocks.push({
      id: `${lang}-challenge-variables`,
      type: "challenge",
      section: "example",
      language: lang,
      title: lang === "ts" ? "Fix the typed counter" : "Fix the counter variable",
      prompt:
        lang === "ts"
          ? "Change const count to let count: number = 0 so it can increment to 2."
          : "Change const count to let count = 0 so it can increment to 2.",
      starterCode:
        lang === "ts"
          ? `const count: number = 0;\ncount += 2;`
          : `const count = 0;\ncount += 2;`,
      solutionCode:
        lang === "ts"
          ? `let count: number = 0;\ncount += 2;`
          : `let count = 0;\ncount += 2;`,
      testCases: [{ label: "count equals 2", assertion: "count === 2" }],
    });
  } else if (bp.slug === "functions") {
    blocks.push({
      id: `${lang}-challenge-functions`,
      type: "challenge",
      section: "example",
      language: lang,
      title: lang === "ts" ? "Complete the typed multiply helper" : "Complete the multiply helper",
      prompt: "Update multiply(a, b) so it returns a * b instead of a + b.",
      starterCode:
        lang === "ts"
          ? `function multiply(a: number, b: number): number {\n  return a + b;\n}`
          : `function multiply(a, b) {\n  return a + b;\n}`,
      solutionCode:
        lang === "ts"
          ? `function multiply(a: number, b: number): number {\n  return a * b;\n}`
          : `function multiply(a, b) {\n  return a * b;\n}`,
      testCases: [
        { label: "multiply(3, 4) === 12", assertion: "multiply(3, 4) === 12" },
        { label: "multiply(5, 0) === 0", assertion: "multiply(5, 0) === 0" },
      ],
    });
  }

  return {
    slug: bp.slug,
    language: lang,
    sectionSlug: bp.sectionSlug,
    title: lang === "js" ? bp.jsTitle : bp.tsTitle,
    summary: lang === "js" ? bp.jsSummary : bp.tsSummary,
    difficulty: bp.difficulty,
    readTime: bp.readTime,
    lastUpdated: "January 18, 2026",
    status: "published",
    order: bp.order,
    relatedTopicSlugs: bp.relatedTopicSlugs,
    references: sharedRefs[bp.slug] ?? [],
    blocks,
  };
}

import { pythonTopics } from "./pythonData";

export const initialTopics: Topic[] = [
  ...blueprints.map((bp) => buildTopic(bp, "js")),
  ...blueprints.map((bp) => buildTopic(bp, "ts")),
  ...pythonTopics,
  ...extraTopics,
];
