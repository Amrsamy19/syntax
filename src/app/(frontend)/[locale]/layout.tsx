import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import DocsShell from "@/components/DocsShell";
import { getDocsData, SUPPORTED_LOCALES, type Locale } from "@/lib/docsService";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!SUPPORTED_LOCALES.includes(locale as Locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;
  const { languages, sections, topics } = await getDocsData(typedLocale, false);

  return (
    <DocsShell
      locale={typedLocale}
      languages={languages}
      sections={sections}
      topics={topics}
    >
      {children}
    </DocsShell>
  );
}
