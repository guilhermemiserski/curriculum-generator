import type { LinkedInProfile } from "@/types/profile";
import type { GeneratedResume } from "@/types/resume";

function isPlaceholderName(name: string): boolean {
  const normalized = name.trim().toLowerCase();
  return (
    normalized.length === 0 ||
    normalized === "unknown" ||
    normalized === "n/a" ||
    normalized === "not provided"
  );
}

export function extractNameFromText(text: string): string | null {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  for (const line of lines.slice(0, 8)) {
    if (line.length < 4 || line.length > 70) {
      continue;
    }
    if (/^[\w.+-]+@[\w.-]+\.\w+$/.test(line)) {
      continue;
    }
    if (/^\+?\d[\d\s().-]{7,}$/.test(line)) {
      continue;
    }
    if (/linkedin|github|http|www\.|curriculum|curriculo|resume|cv\b/i.test(line)) {
      continue;
    }
    if (/^[A-ZÀ-Ú][a-zà-ú]+(?:\s+[A-ZÀ-Ú][a-zà-ú]+){1,4}$/.test(line)) {
      return line;
    }
    if (/^[A-ZÀ-Ú\s'.-]{4,50}$/.test(line) && line.split(/\s+/).length >= 2) {
      return line
        .split(/\s+/)
        .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
        .join(" ");
    }
  }

  return null;
}

export function enrichProfileFromSource(
  profile: LinkedInProfile,
  sourceText: string,
): LinkedInProfile {
  const extractedName = extractNameFromText(sourceText);

  return {
    ...profile,
    fullName: isPlaceholderName(profile.fullName)
      ? extractedName ?? profile.fullName
      : profile.fullName,
    headline:
      profile.headline.trim() ||
      `${profile.inferred.seniorityLevel} ${profile.inferred.primaryStack.slice(0, 3).join(", ")}`.trim(),
    summary:
      profile.summary.trim() ||
      profile.experience
        .map((exp) => exp.description)
        .filter(Boolean)
        .slice(0, 1)
        .join(" "),
  };
}

export function mergeGeneratedResume(
  aiResume: GeneratedResume,
  profileResume: GeneratedResume,
  optimizedFallback: GeneratedResume,
): GeneratedResume {
  return {
    fullName: isPlaceholderName(aiResume.fullName)
      ? profileResume.fullName
      : aiResume.fullName,
    headline:
      aiResume.headline.trim() ||
      optimizedFallback.headline.trim() ||
      profileResume.headline,
    contact: {
      email: aiResume.contact.email || profileResume.contact.email,
      phone: aiResume.contact.phone || profileResume.contact.phone,
      location: aiResume.contact.location || profileResume.contact.location,
      linkedIn: aiResume.contact.linkedIn || profileResume.contact.linkedIn,
      github: aiResume.contact.github || profileResume.contact.github,
      portfolio: aiResume.contact.portfolio || profileResume.contact.portfolio,
    },
    professionalSummary:
      aiResume.professionalSummary.trim() ||
      optimizedFallback.professionalSummary.trim() ||
      profileResume.professionalSummary,
    experience:
      aiResume.experience.length > 0
        ? aiResume.experience
        : optimizedFallback.experience.length > 0
          ? optimizedFallback.experience
          : profileResume.experience,
    skills:
      aiResume.skills.some((cat) => cat.skills.length > 0)
        ? aiResume.skills
        : optimizedFallback.skills.some((cat) => cat.skills.length > 0)
          ? optimizedFallback.skills
          : profileResume.skills,
    education:
      aiResume.education.length > 0
        ? aiResume.education
        : profileResume.education,
    certifications:
      aiResume.certifications.length > 0
        ? aiResume.certifications
        : profileResume.certifications,
  };
}
