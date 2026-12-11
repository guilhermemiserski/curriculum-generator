import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseProfile } from "@/lib/services/profile-parser";
import { analyzeJobDescription } from "@/lib/services/job-analyzer";
import { generateOptimizedResume } from "@/lib/services/resume-generator";
import { fixGeneratedResumeDates } from "@/lib/utils/experience-dates";
import { withAuth } from "@/lib/auth/api";
import type { ResumeLanguage, ResumeTemplate } from "@/types/resume";
import type { LinkedInProfile } from "@/types/profile";

export async function POST(request: Request) {
  return withAuth(async (user) => {
    try {
      const body = (await request.json()) as {
        profileUrl?: string;
        profileText?: string;
        resumeText?: string;
        profile?: LinkedInProfile;
        sourceText?: string;
        jobDescription?: string;
        language?: ResumeLanguage;
        template?: ResumeTemplate;
        roleFocus?: string;
      };

      if (!body.jobDescription?.trim()) {
        return NextResponse.json(
          { error: "Job description is required" },
          { status: 400 },
        );
      }

      const profile =
        body.profile ??
        (await parseProfile(
          body.profileText ?? "",
          body.resumeText,
          body.profileUrl,
        ));

      const jobAnalysis = await analyzeJobDescription(body.jobDescription);
      const language = body.language ?? jobAnalysis.detectedLanguage ?? "en";
      const template = body.template ?? "classic";

      const result = await generateOptimizedResume(
        profile,
        jobAnalysis,
        language,
        body.roleFocus,
        body.sourceText ?? body.profileText ?? body.resumeText,
      );

      const optimizedResume = fixGeneratedResumeDates(
        result.optimizedResume,
        language,
      );
      const originalResume = fixGeneratedResumeDates(
        result.originalResume,
        language,
      );

      const saved = await prisma.resume.create({
        data: {
          userId: user.id,
          title: `${profile.fullName} — ${jobAnalysis.title}`,
          linkedInUrl: body.profileUrl,
          jobTitle: jobAnalysis.title,
          companyName: jobAnalysis.company,
          roleFocus: body.roleFocus,
          language,
          template,
          profileData: JSON.stringify(profile),
          jobAnalysis: JSON.stringify(jobAnalysis),
          originalResume: JSON.stringify(originalResume),
          generatedResume: JSON.stringify(optimizedResume),
          matchAnalysis: JSON.stringify(result.matchAnalysis),
        },
      });

      return NextResponse.json({
        id: saved.id,
        ...result,
        originalResume,
        optimizedResume,
        jobAnalysis,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Generation failed";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  });
}

export async function GET() {
  return withAuth(async (user) => {
    const resumes = await prisma.resume.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      resumes: resumes.map((r) => ({
        id: r.id,
        title: r.title,
        jobTitle: r.jobTitle,
        companyName: r.companyName,
        language: r.language,
        template: r.template,
        matchScore: r.matchAnalysis
          ? (JSON.parse(r.matchAnalysis) as { matchScore: number }).matchScore
          : null,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
    });
  });
}
