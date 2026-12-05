import { notFound } from "next/navigation";
import CheatSheetsClient from "@/components/CheatSheetsClient";
import DocsShell from "@/components/DocsShell";
import { getDocsData } from "@/lib/docsService";
import { SUPPORTED_LOCALES, type Locale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function CheatSheetsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!SUPPORTED_LOCALES.includes(locale as Locale)) notFound();

  const typedLocale = locale as Locale;
  const bundle = await getDocsData(typedLocale);

  return (
    <DocsShell
      locale={typedLocale}
      languages={bundle.languages}
      sections={bundle.sections}
      topics={bundle.topics}
    >
      <CheatSheetsClient locale={typedLocale} />
    </DocsShell>
  );
}
