import type { JobAnalysis } from "@/types/job";
import type {
  CertificationEntry,
  ContactInfo,
  EducationEntry,
  ExperienceEntry,
  LinkedInProfile,
  SeniorityLevel,
  SkillCategory,
} from "@/types/profile";
import type {
  GeneratedResume,
  MatchAnalysis,
  ResumeCertification,
  ResumeEducation,
  ResumeExperience,
  ResumeGenerationResult,
} from "@/types/resume";
import {
  cleanExperienceBullets,
  formatExperiencePeriod,
  resolveExperienceDates,
} from "@/lib/utils/experience-dates";

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string");
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function unwrapKey<T>(
  raw: Record<string, unknown>,
  key: string,
): Record<string, unknown> {
  const nested = asRecord(raw[key]);
  if (nested) {
    return nested;
  }

  if ("fullName" in raw || "contact" in raw || "experience" in raw) {
    return raw;
  }

  throw new Error(`AI response did not contain ${key} data`);
}

function normalizeContact(raw: unknown, profileUrl?: string): ContactInfo {
  const contact = asRecord(raw) ?? {};
  return {
    email: asString(contact.email) || undefined,
    phone: asString(contact.phone) || undefined,
    location: asString(contact.location) || undefined,
    linkedIn:
      asString(contact.linkedIn ?? contact.linkedin) ||
      profileUrl?.trim() ||
      undefined,
    github: asString(contact.github) || undefined,
    portfolio: asString(contact.portfolio) || undefined,
    website: asString(contact.website) || undefined,
    blog: asString(contact.blog) || undefined,
  };
}

function normalizeExperience(raw: unknown): ExperienceEntry[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.map((entry) => {
    const item = asRecord(entry) ?? {};
    let responsibilities = asStringArray(item.responsibilities);
    let achievements = asStringArray(item.achievements);
    const bulletField = asStringArray(item.bullets);
    if (responsibilities.length === 0 && bulletField.length > 0) {
      responsibilities = bulletField;
    }

    const description = asString(item.description);

    if (responsibilities.length === 0 && achievements.length === 0 && description) {
      responsibilities = description
        .split(/\n|•|·|–|-(?=\s)/)
        .map((part) => part.trim())
        .filter((part) => part.length > 12);
      if (responsibilities.length === 0) {
        responsibilities = [description];
      }
    }

    const periodField = asString(item.period);
    const preferPt = /atual|hoje/i.test(
      `${periodField} ${description} ${responsibilities.join(" ")}`,
    );

    const dates = resolveExperienceDates({
      startDate: asString(item.startDate ?? item.start_date),
      endDate: asString(item.endDate ?? item.end_date),
      period: periodField,
      description,
      responsibilities,
      achievements,
      preferPt,
    });

    responsibilities = cleanExperienceBullets(responsibilities);
    achievements = cleanExperienceBullets(achievements);

    return {
      company: asString(item.company, "Unknown Company"),
      title: asString(item.title, "Unknown Role"),
      startDate: dates.startDate,
      endDate: dates.endDate,
      location: asString(item.location) || undefined,
      description,
      responsibilities,
      achievements,
      technologies: asStringArray(item.technologies),
      projects: asStringArray(item.projects),
    };
  });
}

function normalizeEducation(raw: unknown): EducationEntry[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.map((entry) => {
    const item = asRecord(entry) ?? {};
    return {
      institution: asString(item.institution, "Unknown Institution"),
      degree: asString(item.degree, "Degree"),
      field: asString(item.field) || undefined,
      startDate: asString(item.startDate ?? item.start_date) || undefined,
      endDate: asString(item.endDate ?? item.end_date) || undefined,
      description: asString(item.description) || undefined,
    };
  });
}

function normalizeCertifications(raw: unknown): CertificationEntry[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.map((entry) => {
    const item = asRecord(entry) ?? {};
    return {
      name: asString(item.name, "Certification"),
      issuer: asString(item.issuer, "Unknown"),
      date: asString(item.date) || undefined,
    };
  });
}

function normalizeSkills(raw: unknown): SkillCategory[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.map((entry) => {
    const item = asRecord(entry) ?? {};
    return {
      category: asString(item.category, "Skills"),
      skills: asStringArray(item.skills),
    };
  });
}

const SENIORITY_LEVELS: SeniorityLevel[] = [
  "Junior",
  "Mid-Level",
  "Senior",
  "Staff",
  "Principal",
  "Lead",
];

function normalizeSeniority(value: unknown): SeniorityLevel {
  const level = asString(value, "Mid-Level");
  return SENIORITY_LEVELS.includes(level as SeniorityLevel)
    ? (level as SeniorityLevel)
    : "Mid-Level";
}

function normalizeTechnicalDepth(
  value: unknown,
): "Low" | "Medium" | "High" {
  const depth = asString(value, "Medium");
  return depth === "Low" || depth === "High" ? depth : "Medium";
}

export function normalizeProfileResponse(
  raw: Record<string, unknown>,
  profileUrl?: string,
): LinkedInProfile {
  const source = unwrapKey(raw, "profile");
  const inferred = asRecord(source.inferred) ?? {};

  return {
    fullName: asString(source.fullName ?? source.full_name, "Unknown"),
    headline: asString(source.headline),
    summary: asString(source.summary),
    contact: normalizeContact(source.contact, profileUrl),
    experience: normalizeExperience(source.experience),
    education: normalizeEducation(source.education),
    certifications: normalizeCertifications(source.certifications),
    skills: normalizeSkills(source.skills),
    recommendations: asStringArray(source.recommendations),
    volunteer: asStringArray(source.volunteer),
    publications: asStringArray(source.publications),
    awards: asStringArray(source.awards),
    openSource: asStringArray(source.openSource ?? source.open_source),
    inferred: {
      seniorityLevel: normalizeSeniority(inferred.seniorityLevel),
      primaryStack: asStringArray(inferred.primaryStack ?? inferred.primary_stack),
      yearsOfExperience: asNumber(
        inferred.yearsOfExperience ?? inferred.years_of_experience,
        0,
      ),
      domainExpertise: asStringArray(
        inferred.domainExpertise ?? inferred.domain_expertise,
      ),
      leadershipSignals: asStringArray(
        inferred.leadershipSignals ?? inferred.leadership_signals,
      ),
      architectureExperience: Boolean(inferred.architectureExperience),
      technicalDepth: normalizeTechnicalDepth(inferred.technicalDepth),
    },
  };
}

const ROLE_TYPES: JobAnalysis["roleType"][] = [
  "Software Engineer",
  "Frontend Engineer",
  "Backend Engineer",
  "Full Stack Engineer",
  "DevOps Engineer",
  "Platform Engineer",
  "Data Engineer",
  "Tech Lead",
  "Engineering Manager",
];

function normalizeRoleType(value: unknown): JobAnalysis["roleType"] {
  const role = asString(value, "Software Engineer");
  return ROLE_TYPES.includes(role as JobAnalysis["roleType"])
    ? (role as JobAnalysis["roleType"])
    : "Software Engineer";
}

export function normalizeJobAnalysisResponse(
  raw: Record<string, unknown>,
  jobDescription: string,
): JobAnalysis {
  const source = unwrapKey(raw, "analysis");

  return {
    title: asString(source.title, "Software Engineer"),
    company: asString(source.company) || undefined,
    requiredSkills: asStringArray(source.requiredSkills ?? source.required_skills),
    preferredSkills: asStringArray(source.preferredSkills ?? source.preferred_skills),
    atsKeywords: asStringArray(source.atsKeywords ?? source.ats_keywords),
    seniorityExpectation: asString(
      source.seniorityExpectation ?? source.seniority_expectation,
      "Mid-Level",
    ),
    roleType: normalizeRoleType(source.roleType ?? source.role_type),
    responsibilities: asStringArray(source.responsibilities),
    technicalExpectations: asStringArray(
      source.technicalExpectations ?? source.technical_expectations,
    ),
    softSkills: asStringArray(source.softSkills ?? source.soft_skills),
    industrySignals: asStringArray(source.industrySignals ?? source.industry_signals),
    detectedLanguage:
      asString(source.detectedLanguage ?? source.detected_language) === "pt"
        ? "pt"
        : "en",
    rawDescription: jobDescription,
  };
}

function normalizeGeneratedResume(raw: unknown): GeneratedResume {
  const source = asRecord(raw) ?? {};

  return {
    fullName: asString(source.fullName ?? source.full_name, "Unknown"),
    headline: asString(source.headline),
    contact: normalizeContact(source.contact),
    professionalSummary: asString(
      source.professionalSummary ?? source.professional_summary,
    ),
    experience: normalizeExperience(source.experience).map(
      (entry): ResumeExperience => ({
        company: entry.company,
        title: entry.title,
        period: formatExperiencePeriod(entry.startDate, entry.endDate),
        location: entry.location,
        bullets: cleanExperienceBullets([
          ...entry.responsibilities,
          ...entry.achievements,
        ]),
        technologies: entry.technologies,
      }),
    ),
    skills: normalizeSkills(source.skills),
    education: normalizeEducation(source.education).map(
      (entry): ResumeEducation => ({
        institution: entry.institution,
        degree: entry.field ? `${entry.degree} in ${entry.field}` : entry.degree,
        period:
          entry.startDate && entry.endDate
            ? `${entry.startDate} – ${entry.endDate}`
            : undefined,
      }),
    ),
    certifications: normalizeCertifications(source.certifications).map(
      (entry): ResumeCertification => ({
        name: entry.name,
        issuer: entry.issuer,
        date: entry.date,
      }),
    ),
  };
}

function normalizeMatchAnalysis(raw: unknown): MatchAnalysis {
  const source = asRecord(raw) ?? {};

  const keywordCoverage = Array.isArray(source.keywordCoverage)
    ? source.keywordCoverage
        .map((entry) => {
          const item = asRecord(entry);
          if (!item) {
            return null;
          }
          return {
            keyword: asString(item.keyword),
            present: Boolean(item.present),
          };
        })
        .filter(
          (entry): entry is MatchAnalysis["keywordCoverage"][number] =>
            entry !== null && entry.keyword.length > 0,
        )
    : [];

  return {
    matchScore: Math.min(
      100,
      Math.max(0, asNumber(source.matchScore ?? source.match_score, 0)),
    ),
    matchingSkills: asStringArray(source.matchingSkills ?? source.matching_skills),
    missingSkills: asStringArray(source.missingSkills ?? source.missing_skills),
    improvementSuggestions: asStringArray(
      source.improvementSuggestions ?? source.improvement_suggestions,
    ),
    atsFeedback: asStringArray(source.atsFeedback ?? source.ats_feedback),
    keywordCoverage,
  };
}

export function normalizeResumeGenerationResponse(
  raw: Record<string, unknown>,
): Pick<
  ResumeGenerationResult,
  "originalResume" | "optimizedResume" | "matchAnalysis"
> {
  const source = asRecord(raw) ?? raw;

  if (
    !asRecord(source.optimizedResume) &&
    !asRecord(source.optimized_resume) &&
    (asRecord(source.originalResume) ||
      asRecord(source.original_resume) ||
      "fullName" in source ||
      "experience" in source)
  ) {
    const single = normalizeGeneratedResume(source);
    const matchAnalysis = normalizeMatchAnalysis(
      source.matchAnalysis ?? source.match_analysis,
    );
    return {
      originalResume: single,
      optimizedResume: single,
      matchAnalysis,
    };
  }

  const originalResume = normalizeGeneratedResume(
    source.originalResume ?? source.original_resume,
  );
  const optimizedResume = normalizeGeneratedResume(
    source.optimizedResume ??
      source.optimized_resume ??
      source.originalResume ??
      source.original_resume,
  );
  const matchAnalysis = normalizeMatchAnalysis(
    source.matchAnalysis ?? source.match_analysis,
  );

  return {
    originalResume,
    optimizedResume,
    matchAnalysis,
  };
}
