import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { GeneratedResume, MatchAnalysis } from "@/types/resume";
import type { LinkedInProfile } from "@/types/profile";
import type { JobAnalysis } from "@/types/job";
import { fixGeneratedResumeDates } from "@/lib/utils/experience-dates";
import { withAuth } from "@/lib/auth/api";
import { findOwnedResume } from "@/lib/auth/resume-access";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  return withAuth(async (user) => {
    const { id } = await params;
    const resume = await findOwnedResume(id, user.id);

    if (!resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: resume.id,
      title: resume.title,
      linkedInUrl: resume.linkedInUrl,
      jobTitle: resume.jobTitle,
      companyName: resume.companyName,
      roleFocus: resume.roleFocus,
      language: resume.language,
      template: resume.template,
      profile: JSON.parse(resume.profileData) as LinkedInProfile,
      jobAnalysis: resume.jobAnalysis
        ? (JSON.parse(resume.jobAnalysis) as JobAnalysis)
        : null,
      originalResume: resume.originalResume
        ? (JSON.parse(resume.originalResume) as GeneratedResume)
        : null,
      generatedResume: fixGeneratedResumeDates(
        JSON.parse(resume.generatedResume) as GeneratedResume,
        resume.language === "pt" ? "pt" : "en",
      ),
      matchAnalysis: resume.matchAnalysis
        ? (JSON.parse(resume.matchAnalysis) as MatchAnalysis)
        : null,
      createdAt: resume.createdAt,
      updatedAt: resume.updatedAt,
    });
  });
}

export async function PUT(request: Request, { params }: RouteParams) {
  return withAuth(async (user) => {
    const { id } = await params;
    const existing = await findOwnedResume(id, user.id);

    if (!existing) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    const body = (await request.json()) as {
      generatedResume?: GeneratedResume;
      title?: string;
    };

    const resume = await prisma.resume.update({
      where: { id },
      data: {
        ...(body.generatedResume
          ? { generatedResume: JSON.stringify(body.generatedResume) }
          : {}),
        ...(body.title ? { title: body.title } : {}),
      },
    });

    return NextResponse.json({ id: resume.id, success: true });
  });
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  return withAuth(async (user) => {
    const { id } = await params;
    const existing = await findOwnedResume(id, user.id);

    if (!existing) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    await prisma.resume.delete({ where: { id } });
    return NextResponse.json({ success: true });
  });
}
