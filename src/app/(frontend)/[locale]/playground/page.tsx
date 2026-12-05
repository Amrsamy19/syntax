import type { Metadata } from "next";
import PlaygroundClient from "@/components/PlaygroundClient";
import { getDocsData } from "@/lib/docsService";
import type { Locale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Playground | Syntax",
  description: "Write and run JavaScript and TypeScript code in an interactive browser sandbox.",
};

export default async function PlaygroundPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const typedLocale = (locale === "ar" ? "ar" : "en") as Locale;
  const { languages } = await getDocsData(typedLocale, false);

  return <PlaygroundClient locale={typedLocale} languages={languages} />;
}
