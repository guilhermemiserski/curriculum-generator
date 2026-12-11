import { NextResponse } from "next/server";
import { generatePDF, generateDOCX } from "@/lib/services/export";
import { fixGeneratedResumeDates } from "@/lib/utils/experience-dates";
import { withAuth } from "@/lib/auth/api";
import { findOwnedResume } from "@/lib/auth/resume-access";
import type { GeneratedResume } from "@/types/resume";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  return withAuth(async (user) => {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") ?? "pdf";

    const record = await findOwnedResume(id, user.id);
    if (!record) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    const language = record.language === "pt" ? "pt" : "en";
    const resume = fixGeneratedResumeDates(
      JSON.parse(record.generatedResume) as GeneratedResume,
      language,
    );
    const filename = `${resume.fullName.replace(/\s+/g, "_")}_Resume`;

    if (format === "json") {
      return NextResponse.json(resume, {
        headers: {
          "Content-Disposition": `attachment; filename="${filename}.json"`,
        },
      });
    }

    if (format === "docx") {
      const buffer = await generateDOCX(resume, language);
      return new NextResponse(new Uint8Array(buffer), {
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "Content-Disposition": `attachment; filename="${filename}.docx"`,
        },
      });
    }

    const pdfBytes = generatePDF(resume, language);
    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}.pdf"`,
      },
    });
  });
}
