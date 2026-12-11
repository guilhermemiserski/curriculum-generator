import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { enhanceResume } from "@/lib/services/resume-enhancer";
import { fixGeneratedResumeDates } from "@/lib/utils/experience-dates";
import { withAuth } from "@/lib/auth/api";
import { findOwnedResume } from "@/lib/auth/resume-access";
import type {
  GeneratedResume,
  MatchAnalysis,
  ResumeLanguage,
  EnhanceFocus,
} from "@/types/resume";
import type { JobAnalysis } from "@/types/job";
import type { LinkedInProfile } from "@/types/profile";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  return withAuth(async (user) => {
    try {
      const { id } = await params;
      const body = (await request.json().catch(() => ({}))) as {
        focus?: EnhanceFocus;
      };
      const focus = body.focus ?? "all";
      const record = await findOwnedResume(id, user.id);

      if (!record) {
        return NextResponse.json({ error: "Resume not found" }, { status: 404 });
      }

      if (!record.jobAnalysis || !record.matchAnalysis) {
        return NextResponse.json(
          { error: "Match analysis is required to enhance this resume." },
          { status: 400 },
        );
      }

      const resume = JSON.parse(record.generatedResume) as GeneratedResume;
      const profile = JSON.parse(record.profileData) as LinkedInProfile;
      const jobAnalysis = JSON.parse(record.jobAnalysis) as JobAnalysis;
      const matchAnalysis = JSON.parse(record.matchAnalysis) as MatchAnalysis;
      const language = (record.language === "pt" ? "pt" : "en") as ResumeLanguage;

      const result = await enhanceResume({
        resume,
        profile,
        jobAnalysis,
        matchAnalysis,
        language,
        focus,
      });

      await prisma.resume.update({
        where: { id },
        data: {
          generatedResume: JSON.stringify(
            fixGeneratedResumeDates(result.generatedResume, language),
          ),
          matchAnalysis: JSON.stringify(result.matchAnalysis),
        },
      });

      return NextResponse.json({
        id,
        generatedResume: fixGeneratedResumeDates(
          result.generatedResume,
          language,
        ),
        matchAnalysis: result.matchAnalysis,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to enhance resume";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  });
}
