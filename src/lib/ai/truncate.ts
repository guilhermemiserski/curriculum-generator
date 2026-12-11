import type { JobAnalysis } from "@/types/job";
import type { LinkedInProfile } from "@/types/profile";
import type { GeneratedResume, MatchAnalysis } from "@/types/resume";

/** ~4 chars per token; keep user payloads small for Groq free-tier TPM limits. */
export function truncateText(text: string, maxChars = 8000): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) {
    return trimmed;
  }

  const headSize = Math.floor(maxChars * 0.65);
  const tailSize = maxChars - headSize - 30;

  return `${trimmed.slice(0, headSize)}\n\n[...content truncated...]\n\n${trimmed.slice(-tailSize)}`;
}

export function compactProfileForPrompt(profile: LinkedInProfile): Record<string, unknown> {
  return {
    fullName: profile.fullName,
    headline: profile.headline,
    summary: truncateText(profile.summary, 600),
    contact: profile.contact,
    experience: profile.experience.map((entry) => ({
      company: entry.company,
      title: entry.title,
      startDate: entry.startDate,
      endDate: entry.endDate,
      location: entry.location,
      responsibilities: entry.responsibilities.slice(0, 6),
      achievements: entry.achievements.slice(0, 4),
      technologies: entry.technologies.slice(0, 12),
    })),
    education: profile.education.slice(0, 6),
    certifications: profile.certifications.slice(0, 6),
    skills: profile.skills.slice(0, 10),
    inferred: profile.inferred,
  };
}

export function compactJobAnalysisForPrompt(
  analysis: JobAnalysis,
): Record<string, unknown> {
  return {
    title: analysis.title,
    company: analysis.company,
    requiredSkills: analysis.requiredSkills.slice(0, 20),
    preferredSkills: analysis.preferredSkills.slice(0, 15),
    atsKeywords: analysis.atsKeywords.slice(0, 25),
    seniorityExpectation: analysis.seniorityExpectation,
    roleType: analysis.roleType,
    responsibilities: analysis.responsibilities.slice(0, 8),
    technicalExpectations: analysis.technicalExpectations.slice(0, 10),
    softSkills: analysis.softSkills.slice(0, 8),
    detectedLanguage: analysis.detectedLanguage,
  };
}

export function dedupeSourceText(
  profileText: string,
  resumeText?: string,
): string {
  const parts = [profileText.trim(), resumeText?.trim() ?? ""].filter(Boolean);
  if (parts.length <= 1) {
    return truncateText(parts[0] ?? "");
  }

  const [first, second] = parts;
  if (first === second || first.includes(second) || second.includes(first)) {
    return truncateText(first.length >= second.length ? first : second);
  }

  return truncateText(`${first}\n\n${second}`);
}

export function compactResumeForPrompt(
  resume: GeneratedResume,
): Record<string, unknown> {
  return {
    fullName: resume.fullName,
    headline: resume.headline,
    professionalSummary: truncateText(resume.professionalSummary, 800),
    experience: resume.experience.map((entry) => ({
      company: entry.company,
      title: entry.title,
      period: entry.period,
      bullets: entry.bullets.slice(0, 6),
      technologies: entry.technologies.slice(0, 12),
    })),
    skills: resume.skills.slice(0, 10),
    education: resume.education.slice(0, 4),
  };
}

export function compactMatchAnalysisForPrompt(
  analysis: MatchAnalysis,
): Record<string, unknown> {
  return {
    matchScore: analysis.matchScore,
    matchingSkills: analysis.matchingSkills.slice(0, 15),
    missingSkills: analysis.missingSkills.slice(0, 15),
    improvementSuggestions: analysis.improvementSuggestions.slice(0, 8),
    atsFeedback: analysis.atsFeedback.slice(0, 6),
    missingKeywords: analysis.keywordCoverage
      .filter((entry) => !entry.present)
      .slice(0, 20)
      .map((entry) => entry.keyword),
  };
}
