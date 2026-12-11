import { NextResponse } from "next/server";
import { analyzeJobDescription } from "@/lib/services/job-analyzer";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { jobDescription?: string };

    if (!body.jobDescription?.trim()) {
      return NextResponse.json(
        { error: "Job description is required" },
        { status: 400 },
      );
    }

    const analysis = await analyzeJobDescription(body.jobDescription);
    return NextResponse.json({ analysis });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Analysis failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
