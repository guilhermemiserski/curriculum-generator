import type { LinkedInProfile } from "@/types/profile";
import type { JobAnalysis } from "@/types/job";
import type {
  GeneratedResume,
  MatchAnalysis,
  ResumeGenerationResult,
  ResumeLanguage,
} from "@/types/resume";
import { generateJSON, isAIEnabled } from "@/lib/ai/client";
import {
  getRoleTypeLabel,
  getSeniorityLabel,
} from "@/lib/ai/language";
import { normalizeResumeGenerationResponse } from "@/lib/ai/normalize-response";
import {
  enrichProfileFromSource,
  mergeGeneratedResume,
} from "@/lib/services/resume-merge";
import {
  cleanExperienceBullets,
  formatExperiencePeriod,
  resolveExperienceDates,
} from "@/lib/utils/experience-dates";
import {
  RESUME_GENERATION_SYSTEM,
  buildResumeGenerationPrompt,
} from "@/lib/ai/prompts";

function profileToResume(
  profile: LinkedInProfile,
  language: ResumeLanguage = "en",
): GeneratedResume {
  return {
    fullName: profile.fullName,
    headline: profile.headline,
    contact: {
      email: profile.contact.email,
      phone: profile.contact.phone,
      location: profile.contact.location,
      linkedIn: profile.contact.linkedIn,
      github: profile.contact.github,
      portfolio: profile.contact.portfolio,
    },
    professionalSummary: profile.summary,
    experience: profile.experience.map((exp) => {
      const dates = resolveExperienceDates({
        startDate: exp.startDate,
        endDate: exp.endDate,
        description: exp.description,
        responsibilities: exp.responsibilities,
        achievements: exp.achievements,
        language,
      });

      return {
        company: exp.company,
        title: exp.title,
        period: formatExperiencePeriod(dates.startDate, dates.endDate),
        location: exp.location,
        bullets: cleanExperienceBullets([
          ...exp.responsibilities,
          ...exp.achievements,
        ]),
        technologies: exp.technologies,
      };
    }),
    skills: profile.skills,
    education: profile.education.map((edu) => ({
      institution: edu.institution,
      degree: edu.field ? `${edu.degree} in ${edu.field}` : edu.degree,
      period:
        edu.startDate && edu.endDate
          ? `${edu.startDate} – ${edu.endDate}`
          : undefined,
    })),
    certifications: profile.certifications,
  };
}

function optimizeResumeLocally(
  profile: LinkedInProfile,
  jobAnalysis: JobAnalysis,
  language: ResumeLanguage,
): GeneratedResume {
  const original = profileToResume(profile, language);
  const prioritySkills = [
    ...jobAnalysis.requiredSkills,
    ...jobAnalysis.preferredSkills,
  ];

  const seniority = getSeniorityLabel(profile.inferred.seniorityLevel, language);
  const roleType = getRoleTypeLabel(jobAnalysis.roleType, language);

  const summaryEn = `${seniority} ${roleType} with ${profile.inferred.yearsOfExperience}+ years of experience building scalable applications. Strong expertise in ${prioritySkills.slice(0, 5).join(", ")}. Proven track record delivering high-impact technical solutions with measurable business outcomes.`;
  const summaryPt = `${seniority} ${roleType} com ${profile.inferred.yearsOfExperience}+ anos de experiência desenvolvendo aplicações escaláveis. Forte expertise em ${prioritySkills.slice(0, 5).join(", ")}. Histórico comprovado de entrega de soluções técnicas de alto impacto com resultados mensuráveis.`;

  const sortedExperience = [...original.experience].sort((a, b) => {
    const scoreA = a.technologies.filter((t) =>
      prioritySkills.some((p) => p.toLowerCase() === t.toLowerCase()),
    ).length;
    const scoreB = b.technologies.filter((t) =>
      prioritySkills.some((p) => p.toLowerCase() === t.toLowerCase()),
    ).length;
    return scoreB - scoreA;
  });

  const optimizedBullets = sortedExperience.map((exp) => ({
    ...exp,
    bullets: exp.bullets.map((bullet) => {
      const matchedTech = exp.technologies.filter((t) =>
        prioritySkills.some((p) => p.toLowerCase() === t.toLowerCase()),
      );
      if (matchedTech.length > 0 && !bullet.includes(matchedTech[0])) {
        return bullet;
      }
      return bullet;
    }),
  }));

  const reorderedSkills = [...original.skills].map((cat) => ({
    ...cat,
    skills: [...cat.skills].sort((a, b) => {
      const aMatch = prioritySkills.some((p) => p.toLowerCase() === a.toLowerCase());
      const bMatch = prioritySkills.some((p) => p.toLowerCase() === b.toLowerCase());
      if (aMatch && !bMatch) return -1;
      if (!aMatch && bMatch) return 1;
      return 0;
    }),
  }));

  return {
    ...original,
    professionalSummary: language === "pt" ? summaryPt : summaryEn,
    experience: optimizedBullets,
    skills: reorderedSkills,
  };
}

function computeMatchAnalysis(
  profile: LinkedInProfile,
  jobAnalysis: JobAnalysis,
  language: ResumeLanguage,
): MatchAnalysis {
  const candidateSkills = new Set<string>();
  profile.skills.forEach((cat) =>
    cat.skills.forEach((s) => candidateSkills.add(s.toLowerCase())),
  );
  profile.experience.forEach((exp) =>
    exp.technologies.forEach((t) => candidateSkills.add(t.toLowerCase())),
  );

  const required = jobAnalysis.requiredSkills;
  const matchingSkills = required.filter((skill) =>
    candidateSkills.has(skill.toLowerCase()),
  );
  const missingSkills = required.filter(
    (skill) => !candidateSkills.has(skill.toLowerCase()),
  );

  const matchScore =
    required.length > 0
      ? Math.round((matchingSkills.length / required.length) * 100)
      : 75;

  const improvementSuggestions: string[] = [];
  if (missingSkills.length > 0) {
    improvementSuggestions.push(
      language === "pt"
        ? `Destaque experiência relacionada com: ${missingSkills.slice(0, 3).join(", ")}`
        : `Surface related experience for: ${missingSkills.slice(0, 3).join(", ")}`,
    );
  }
  improvementSuggestions.push(
    ...(language === "pt"
      ? [
          "Enfatize métricas de impacto mensurável nos bullets de experiência",
          "Priorize tecnologias relevantes para a vaga na seção de habilidades",
          "Adapte o resumo profissional às palavras-chave da vaga",
        ]
      : [
          "Emphasize measurable impact metrics in experience bullets",
          "Prioritize job-relevant technologies in skills section",
          "Tailor professional summary to target role keywords",
        ]),
  );

  const atsFeedback: string[] = [];
  if (matchScore < 70) {
    atsFeedback.push(
      language === "pt"
        ? "Faltam palavras-chave críticas para matching ATS"
        : "Missing critical keywords for ATS matching",
    );
  }
  if (missingSkills.length > 3) {
    atsFeedback.push(
      language === "pt"
        ? "Várias habilidades obrigatórias não estão em destaque"
        : "Several required skills not prominently featured",
    );
  }
  atsFeedback.push(
    language === "pt"
      ? "A estrutura do currículo é compatível com ATS, com seções padrão"
      : "Resume structure is ATS-friendly with standard sections",
  );

  return {
    matchScore,
    matchingSkills,
    missingSkills,
    improvementSuggestions,
    atsFeedback,
    keywordCoverage: jobAnalysis.atsKeywords.map((keyword) => ({
      keyword,
      present: candidateSkills.has(keyword.toLowerCase()),
    })),
  };
}

export async function generateOptimizedResume(
  profile: LinkedInProfile,
  jobAnalysis: JobAnalysis,
  language: ResumeLanguage,
  roleFocus?: string,
  sourceText?: string,
): Promise<ResumeGenerationResult> {
  const enrichedProfile = sourceText?.trim()
    ? enrichProfileFromSource(profile, sourceText)
    : profile;
  const originalResume = profileToResume(enrichedProfile, language);
  const localOptimized = optimizeResumeLocally(
    enrichedProfile,
    jobAnalysis,
    language,
  );

  if (!isAIEnabled()) {
    const matchAnalysis = computeMatchAnalysis(
      enrichedProfile,
      jobAnalysis,
      language,
    );
    return {
      originalResume,
      optimizedResume: localOptimized,
      matchAnalysis,
      jobAnalysis: JSON.stringify(jobAnalysis),
    };
  }

  try {
    const result = await generateJSON<Record<string, unknown>>(
      RESUME_GENERATION_SYSTEM,
      buildResumeGenerationPrompt({
        profile: enrichedProfile,
        jobAnalysis,
        language,
        roleFocus,
      }),
    );

    const normalized = normalizeResumeGenerationResponse(result);
    const optimizedResume = mergeGeneratedResume(
      normalized.optimizedResume,
      originalResume,
      localOptimized,
    );
    const mergedOriginal = mergeGeneratedResume(
      normalized.originalResume,
      originalResume,
      originalResume,
    );
    const matchAnalysis =
      normalized.matchAnalysis.matchScore > 0
        ? normalized.matchAnalysis
        : computeMatchAnalysis(enrichedProfile, jobAnalysis, language);

    return {
      originalResume: mergedOriginal,
      optimizedResume,
      matchAnalysis,
      jobAnalysis: JSON.stringify(jobAnalysis),
    };
  } catch {
    const matchAnalysis = computeMatchAnalysis(
      enrichedProfile,
      jobAnalysis,
      language,
    );
    return {
      originalResume,
      optimizedResume: localOptimized,
      matchAnalysis,
      jobAnalysis: JSON.stringify(jobAnalysis),
    };
  }
}
