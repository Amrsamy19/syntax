import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      topicSlug?: string;
      language?: "js" | "ts";
      helpful?: "yes" | "no";
      locale?: "en" | "ar";
    };

    if (!body.topicSlug || !body.language || !body.helpful) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const payload = await getPayload({ config });
    await payload.create({
      collection: "feedback",
      data: {
        topicSlug: body.topicSlug,
        language: body.language,
        helpful: body.helpful,
        locale: body.locale === "ar" ? "ar" : "en",
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to save feedback" }, { status: 500 });
  }
}
