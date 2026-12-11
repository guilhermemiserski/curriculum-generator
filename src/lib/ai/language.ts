import type { ResumeLanguage } from "@/types/resume";

export function getLanguageDirective(language: ResumeLanguage): string {
  if (language === "pt") {
    return [
      "OUTPUT LANGUAGE: Brazilian Portuguese (pt-BR).",
      "Every string in optimizedResume MUST be written entirely in Portuguese.",
      "Translate all English source content to Portuguese.",
      "Do NOT mix English and Portuguese anywhere in the resume.",
      "Keep standard tech terms as commonly used in Brazil (React, AWS, Docker, Kubernetes, etc.).",
      "Use formal Brazilian Portuguese suitable for tech hiring.",
    ].join(" ");
  }

  return [
    "OUTPUT LANGUAGE: English (en-US).",
    "Every string in optimizedResume MUST be written entirely in English.",
    "Translate all Portuguese source content to English.",
    "Do NOT mix English and Portuguese anywhere in the resume.",
    "Use professional American English suitable for tech hiring.",
  ].join(" ");
}

export function getSeniorityLabel(
  seniority: string,
  language: ResumeLanguage,
): string {
  if (language === "en") {
    return seniority;
  }

  const map: Record<string, string> = {
    Junior: "Júnior",
    "Mid-Level": "Pleno",
    Senior: "Sênior",
    Staff: "Staff",
    Principal: "Principal",
    Lead: "Líder Técnico",
  };

  return map[seniority] ?? seniority;
}

export function getRoleTypeLabel(
  roleType: string,
  language: ResumeLanguage,
): string {
  if (language === "en") {
    return roleType;
  }

  const map: Record<string, string> = {
    "Software Engineer": "Engenheiro de Software",
    "Frontend Engineer": "Engenheiro Frontend",
    "Backend Engineer": "Engenheiro Backend",
    "Full Stack Engineer": "Engenheiro Full Stack",
    "DevOps Engineer": "Engenheiro DevOps",
    "Platform Engineer": "Engenheiro de Plataforma",
    "Data Engineer": "Engenheiro de Dados",
    "Tech Lead": "Líder Técnico",
    "Engineering Manager": "Gerente de Engenharia",
  };

  return map[roleType] ?? roleType;
}
