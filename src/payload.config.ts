import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import path from "node:path";
import { buildConfig } from "payload";
import { Feedback } from "./collections/Feedback";
import { Languages } from "./collections/Languages";
import { Sections } from "./collections/Sections";
import { Snippets } from "./collections/Snippets";
import { Topics } from "./collections/Topics";
import { Users } from "./collections/Users";

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: "— Syntax Admin",
    },
    components: {
      actions: ["/src/components/admin/SyntaxAdminGraphics#SyntaxAdminThemeToggle"],
      graphics: {
        Logo: "/src/components/admin/SyntaxAdminGraphics#SyntaxAdminLogo",
        Icon: "/src/components/admin/SyntaxAdminGraphics#SyntaxAdminIcon",
      },
    },
  },
  collections: [Users, Languages, Sections, Topics, Snippets, Feedback],
  editor: lexicalEditor({}),
  secret: process.env.PAYLOAD_SECRET || "syntax-dev-secret-change-in-production-32chars",
  typescript: {
    outputFile: path.resolve(process.cwd(), "src/payload-types.ts"),
  },
  db: postgresAdapter({
    push: process.env.PAYLOAD_DB_PUSH === "true",
    pool: {
      connectionString:
        process.env.DATABASE_URI ||
        process.env.DATABASE_URL ||
        "postgresql://postgres:postgres@127.0.0.1:5432/syntax",
    },
  }),
  localization: {
    locales: [
      { label: "English", code: "en" },
      { label: "العربية", code: "ar", rtl: true },
    ],
    defaultLocale: "en",
    fallback: true,
  },
});
