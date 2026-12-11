import type { JobAnalysis } from "@/types/job";
import type { GeneratedResume, MatchAnalysis, ResumeLanguage } from "@/types/resume";

function resumeContainsTerm(resume: GeneratedResume, term: string): boolean {
  return JSON.stringify(resume).toLowerCase().includes(term.toLowerCase());
}

export function computeMatchAnalysisFromResume(
  resume: GeneratedResume,
  jobAnalysis: JobAnalysis,
  language: ResumeLanguage = "en",
): MatchAnalysis {
  const required = jobAnalysis.requiredSkills;
  const matchingSkills = required.filter((skill) =>
    resumeContainsTerm(resume, skill),
  );
  const missingSkills = required.filter(
    (skill) => !resumeContainsTerm(resume, skill),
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
      present: resumeContainsTerm(resume, keyword),
    })),
  };
}

export function enhanceResumeForAtsLocally(
  resume: GeneratedResume,
  matchAnalysis: MatchAnalysis,
  jobAnalysis: JobAnalysis,
  language: ResumeLanguage,
): GeneratedResume {
  const missingKeywords = matchAnalysis.keywordCoverage
    .filter((entry) => !entry.present)
    .map((entry) => entry.keyword);

  const topKeywords = missingKeywords.slice(0, 6);
  const roleKeywords = jobAnalysis.atsKeywords.slice(0, 5);

  let headline = resume.headline.trim();
  if (topKeywords.length > 0) {
    const keywordSuffix = topKeywords.slice(0, 3).join(" | ");
    if (!headline.toLowerCase().includes(topKeywords[0].toLowerCase())) {
      headline = headline
        ? `${headline} | ${keywordSuffix}`
        : `${jobAnalysis.roleType} | ${keywordSuffix}`;
    }
  }

  let professionalSummary = resume.professionalSummary.trim();
  const summaryKeywords = topKeywords.filter(
    (keyword) => !professionalSummary.toLowerCase().includes(keyword.toLowerCase()),
  );

  if (summaryKeywords.length > 0) {
    const suffix =
      language === "pt"
        ? ` Profissional com experiência em ${summaryKeywords.slice(0, 4).join(", ")}, alinhado aos requisitos ATS da vaga.`
        : ` Professional with experience in ${summaryKeywords.slice(0, 4).join(", ")}, aligned with job ATS requirements.`;
    professionalSummary = `${professionalSummary}${suffix}`.trim();
  }

  const experience = resume.experience.map((entry, index) => {
    const keywordsForRole = topKeywords.filter((keyword) => {
      const keywordLower = keyword.toLowerCase();
      const alreadyPresent = entry.bullets.some((bullet) =>
        bullet.toLowerCase().includes(keywordLower),
      );
      if (alreadyPresent) {
        return false;
      }

      return (
        entry.technologies.some(
          (tech) =>
            tech.toLowerCase().includes(keywordLower) ||
            keywordLower.includes(tech.toLowerCase()),
        ) || index === 0
      );
    });

    if (keywordsForRole.length === 0) {
      return entry;
    }

    const keyword = keywordsForRole[0];
    const bullet =
      language === "pt"
        ? `Aplicou ${keyword} em entregas técnicas como ${entry.title}, reforçando compatibilidade ATS com a vaga.`
        : `Applied ${keyword} in technical deliverables as ${entry.title}, improving ATS alignment with the target role.`;

    return {
      ...entry,
      bullets: [...entry.bullets, bullet],
      technologies: entry.technologies.includes(keyword)
        ? entry.technologies
        : [...entry.technologies, keyword],
    };
  });

  const existingSkills = new Set(
    resume.skills.flatMap((category) =>
      category.skills.map((skill) => skill.toLowerCase()),
    ),
  );

  const atsSkillCandidates = roleKeywords.filter(
    (keyword) => !existingSkills.has(keyword.toLowerCase()),
  );

  const skills = [...resume.skills];
  if (atsSkillCandidates.length > 0) {
    const categoryName =
      language === "pt" ? "Palavras-chave ATS" : "ATS Keywords";
    const existingCategory = skills.find(
      (category) => category.category === categoryName,
    );

    if (existingCategory) {
      existingCategory.skills = [
        ...new Set([...existingCategory.skills, ...atsSkillCandidates.slice(0, 8)]),
      ];
    } else {
      skills.unshift({
        category: categoryName,
        skills: atsSkillCandidates.slice(0, 8),
      });
    }
  }

  const promotedKeywords = new Set(
    roleKeywords.map((keyword) => keyword.toLowerCase()),
  );

  const reorderedSkills = skills.map((category) => ({
    ...category,
    skills: [...category.skills].sort((a, b) => {
      const aMatch = promotedKeywords.has(a.toLowerCase());
      const bMatch = promotedKeywords.has(b.toLowerCase());
      if (aMatch && !bMatch) {
        return -1;
      }
      if (!aMatch && bMatch) {
        return 1;
      }
      return 0;
    }),
  }));

  return {
    ...resume,
    headline,
    professionalSummary,
    experience,
    skills: reorderedSkills,
  };
}

export function enhanceResumeForImprovementsLocally(
  resume: GeneratedResume,
  matchAnalysis: MatchAnalysis,
  jobAnalysis: JobAnalysis,
  language: ResumeLanguage,
): GeneratedResume {
  const missingKeywords = matchAnalysis.keywordCoverage
    .filter((entry) => !entry.present)
    .map((entry) => entry.keyword)
    .slice(0, 5);

  let professionalSummary = resume.professionalSummary.trim();
  const keywordsToAdd = missingKeywords.filter(
    (keyword) => !professionalSummary.toLowerCase().includes(keyword.toLowerCase()),
  );

  if (keywordsToAdd.length > 0) {
    const suffix =
      language === "pt"
        ? ` Experiência comprovada com ${keywordsToAdd.slice(0, 3).join(", ")}.`
        : ` Proven experience with ${keywordsToAdd.slice(0, 3).join(", ")}.`;
    professionalSummary = `${professionalSummary}${suffix}`.trim();
  }

  const experience = resume.experience.map((entry) => {
    const relevantMissing = matchAnalysis.missingSkills.filter((skill) => {
      const skillLower = skill.toLowerCase();
      const alreadyMentioned = entry.bullets.some((bullet) =>
        bullet.toLowerCase().includes(skillLower),
      );
      if (alreadyMentioned) {
        return false;
      }

      return entry.technologies.some(
        (tech) =>
          tech.toLowerCase().includes(skillLower) ||
          skillLower.includes(tech.toLowerCase()),
      );
    });

    if (relevantMissing.length === 0) {
      return entry;
    }

    const skill = relevantMissing[0];
    const bullet =
      language === "pt"
        ? `Utilizou ${skill} para entregar soluções de alto impacto como ${entry.title} na ${entry.company}.`
        : `Leveraged ${skill} to deliver high-impact solutions as ${entry.title} at ${entry.company}.`;

    return {
      ...entry,
      bullets: [...entry.bullets, bullet],
      technologies: entry.technologies.includes(skill)
        ? entry.technologies
        : [...entry.technologies, skill],
    };
  });

  const existingSkills = new Set(
    resume.skills.flatMap((category) =>
      category.skills.map((skill) => skill.toLowerCase()),
    ),
  );

  const promotedSkills = [
    ...jobAnalysis.requiredSkills,
    ...jobAnalysis.preferredSkills,
  ].filter((skill) => existingSkills.has(skill.toLowerCase()));

  const skills = resume.skills.map((category) => ({
    ...category,
    skills: [...category.skills].sort((a, b) => {
      const aMatch = promotedSkills.some(
        (skill) => skill.toLowerCase() === a.toLowerCase(),
      );
      const bMatch = promotedSkills.some(
        (skill) => skill.toLowerCase() === b.toLowerCase(),
      );
      if (aMatch && !bMatch) {
        return -1;
      }
      if (!aMatch && bMatch) {
        return 1;
      }
      return 0;
    }),
  }));

  const headline =
    resume.headline.trim() ||
    `${jobAnalysis.roleType} | ${jobAnalysis.requiredSkills.slice(0, 3).join(", ")}`;

  return {
    ...resume,
    headline,
    professionalSummary,
    experience,
    skills,
  };
}

export function enhanceResumeLocally(
  resume: GeneratedResume,
  matchAnalysis: MatchAnalysis,
  jobAnalysis: JobAnalysis,
  language: ResumeLanguage,
  focus: "improvements" | "ats" | "all" = "all",
): GeneratedResume {
  if (focus === "improvements") {
    return enhanceResumeForImprovementsLocally(
      resume,
      matchAnalysis,
      jobAnalysis,
      language,
    );
  }

  if (focus === "ats") {
    return enhanceResumeForAtsLocally(
      resume,
      matchAnalysis,
      jobAnalysis,
      language,
    );
  }

  const withImprovements = enhanceResumeForImprovementsLocally(
    resume,
    matchAnalysis,
    jobAnalysis,
    language,
  );

  return enhanceResumeForAtsLocally(
    withImprovements,
    matchAnalysis,
    jobAnalysis,
    language,
  );
}
