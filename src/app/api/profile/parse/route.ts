import { NextResponse } from "next/server";
import { parseProfile } from "@/lib/services/profile-parser";
import { extractTextFromFile } from "@/lib/services/file-parser";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const profileUrl = String(formData.get("profileUrl") ?? "");
      const profileText = String(formData.get("profileText") ?? "");
      const file = formData.get("resumeFile") as File | null;

      let resumeText = "";
      if (file && file.size > 0) {
        const buffer = Buffer.from(await file.arrayBuffer());
        resumeText = await extractTextFromFile(buffer, file.type);
      }

      const profile = await parseProfile(profileText, resumeText, profileUrl);

      return NextResponse.json({ profile });
    }

    const body = (await request.json()) as {
      profileUrl?: string;
      profileText?: string;
      resumeText?: string;
    };

    const profile = await parseProfile(
      body.profileText ?? "",
      body.resumeText,
      body.profileUrl,
    );

    return NextResponse.json({ profile });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Parse failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
