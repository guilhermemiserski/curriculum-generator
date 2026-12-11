import type { SkillCategory } from "./profile";

export type ResumeLanguage = "en" | "pt";
export type ResumeTemplate = "classic" | "modern" | "minimal" | "technical";

export interface ResumeExperience {
  company: string;
  title: string;
  period: string;
  location?: string;
  bullets: string[];
  technologies: string[];
}

export interface ResumeEducation {
  institution: string;
  degree: string;
  period?: string;
  details?: string;
}

export interface ResumeCertification {
  name: string;
  issuer: string;
  date?: string;
}

export interface GeneratedResume {
  fullName: string;
  headline: string;
  contact: {
    email?: string;
    phone?: string;
    location?: string;
    linkedIn?: string;
    github?: string;
    portfolio?: string;
  };
  professionalSummary: string;
  experience: ResumeExperience[];
  skills: SkillCategory[];
  education: ResumeEducation[];
  certifications: ResumeCertification[];
  additionalSections?: {
    title: string;
    items: string[];
  }[];
}

export interface MatchAnalysis {
  matchScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  improvementSuggestions: string[];
  atsFeedback: string[];
  keywordCoverage: {
    keyword: string;
    present: boolean;
  }[];
}

export interface ResumeGenerationInput {
  profileData: string;
  jobDescription: string;
  language: ResumeLanguage;
  template: ResumeTemplate;
  roleFocus?: string;
  existingResumeText?: string;
}

export interface ResumeGenerationResult {
  originalResume: GeneratedResume;
  optimizedResume: GeneratedResume;
  matchAnalysis: MatchAnalysis;
  jobAnalysis: string;
}

export type EnhanceFocus = "improvements" | "ats" | "all";
