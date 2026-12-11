import type { JobAnalysis } from "@/types/job";
import { detectLanguage } from "@/lib/utils";
import { generateJSON, isAIEnabled } from "@/lib/ai/client";
import { normalizeJobAnalysisResponse } from "@/lib/ai/normalize-response";
import { JOB_ANALYSIS_SYSTEM, buildJobAnalysisPrompt } from "@/lib/ai/prompts";

function extractKeywords(text: string): string[] {
  const techKeywords = [
    "React", "Angular", "Vue", "TypeScript", "JavaScript", "Python", "Java",
    "Node.js", "Django", "Flask", "Spring", "AWS", "GCP", "Azure", "Docker",
    "Kubernetes", "PostgreSQL", "MySQL", "MongoDB", "Redis", "GraphQL", "REST",
    "CI/CD", "GitHub Actions", "Jenkins", "Terraform", "Microservices",
    "Agile", "Scrum", "TDD", "SQL", "NoSQL", "Kafka", "RabbitMQ",
  ];

  return techKeywords.filter((keyword) =>
    text.toLowerCase().includes(keyword.toLowerCase()),
  );
}

function inferRoleType(text: string): JobAnalysis["roleType"] {
  const lower = text.toLowerCase();
  if (lower.includes("frontend") || lower.includes("front-end")) return "Frontend Engineer";
  if (lower.includes("backend") || lower.includes("back-end")) return "Backend Engineer";
  if (lower.includes("full stack") || lower.includes("fullstack")) return "Full Stack Engineer";
  if (lower.includes("devops") || lower.includes("sre")) return "DevOps Engineer";
  if (lower.includes("platform")) return "Platform Engineer";
  if (lower.includes("data engineer")) return "Data Engineer";
  if (lower.includes("tech lead") || lower.includes("technical lead")) return "Tech Lead";
  if (lower.includes("engineering manager")) return "Engineering Manager";
  return "Software Engineer";
}

function inferSeniority(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes("principal") || lower.includes("staff")) return "Staff/Principal";
  if (lower.includes("senior") || lower.includes("sr.")) return "Senior";
  if (lower.includes("lead")) return "Lead";
  if (lower.includes("junior") || lower.includes("jr.")) return "Junior";
  if (lower.includes("mid-level") || lower.includes("mid level")) return "Mid-Level";
  return "Mid-Level to Senior";
}

function createFallbackAnalysis(jobDescription: string): JobAnalysis {
  const keywords = extractKeywords(jobDescription);
  const lines = jobDescription
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 20);

  return {
    title: "Software Engineer",
    requiredSkills: keywords.slice(0, 8),
    preferredSkills: keywords.slice(8, 12),
    atsKeywords: keywords,
    seniorityExpectation: inferSeniority(jobDescription),
    roleType: inferRoleType(jobDescription),
    responsibilities: lines.slice(0, 5),
    technicalExpectations: keywords.slice(0, 6),
    softSkills: ["Communication", "Problem Solving", "Teamwork", "Ownership"],
    industrySignals: [],
    detectedLanguage: detectLanguage(jobDescription),
    rawDescription: jobDescription,
  };
}

export async function analyzeJobDescription(
  jobDescription: string,
): Promise<JobAnalysis> {
  if (!jobDescription.trim()) {
    throw new Error("Job description is required");
  }

  if (!isAIEnabled()) {
    return createFallbackAnalysis(jobDescription);
  }

  try {
    const result = await generateJSON<Record<string, unknown>>(
      JOB_ANALYSIS_SYSTEM,
      buildJobAnalysisPrompt(jobDescription),
    );
    return normalizeJobAnalysisResponse(result, jobDescription);
  } catch {
    return createFallbackAnalysis(jobDescription);
  }
}
