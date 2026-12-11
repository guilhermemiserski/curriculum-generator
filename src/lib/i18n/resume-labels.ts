import type { ResumeLanguage } from "@/types/resume";

export interface ResumeSectionLabels {
  professionalSummary: string;
  experience: string;
  skills: string;
  education: string;
  certifications: string;
  technologies: string;
}

const LABELS: Record<ResumeLanguage, ResumeSectionLabels> = {
  en: {
    professionalSummary: "Professional Summary",
    experience: "Experience",
    skills: "Skills",
    education: "Education",
    certifications: "Certifications",
    technologies: "Technologies",
  },
  pt: {
    professionalSummary: "Resumo Profissional",
    experience: "Experiência",
    skills: "Habilidades",
    education: "Formação Acadêmica",
    certifications: "Certificações",
    technologies: "Tecnologias",
  },
};

export function getResumeLabels(language: ResumeLanguage = "en"): ResumeSectionLabels {
  return LABELS[language];
}
