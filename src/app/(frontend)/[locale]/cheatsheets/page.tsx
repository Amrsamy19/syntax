import { notFound } from "next/navigation";
import CheatSheetsClient from "@/components/CheatSheetsClient";
import { CHEAT_SHEETS } from "@/data/cheatsheetsData";
import { SUPPORTED_LOCALES, type Locale } from "@/lib/i18n";
import { highlightCode } from "@/lib/shiki";

export const dynamic = "force-dynamic";

export default async function CheatSheetsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!SUPPORTED_LOCALES.includes(locale as Locale)) notFound();

  const typedLocale = locale as Locale;
  const highlightedEntries = await Promise.all(
    CHEAT_SHEETS.map(async (card) => [
      card.id,
      await highlightCode(card.code, card.language),
    ] as const)
  );

  const highlightedHtml = Object.fromEntries(highlightedEntries);

  return <CheatSheetsClient locale={typedLocale} highlightedHtml={highlightedHtml} />;
}
