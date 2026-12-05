import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const exit = searchParams.get("exit");
  const slug = searchParams.get("slug");
  const locale = searchParams.get("locale") || "en";
  const lang = searchParams.get("language") || "javascript";
  const section = searchParams.get("section") || "the-basics";

  const draft = await draftMode();
  if (exit === "1") {
    draft.disable();
    redirect(`/${locale}`);
  }

  draft.enable();
  if (slug) {
    redirect(`/${locale}/${lang}/${section}/${slug}`);
  }
  redirect(`/${locale}`);
}
