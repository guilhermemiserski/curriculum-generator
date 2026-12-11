export type SeniorityLevel =
  | "Junior"
  | "Mid-Level"
  | "Senior"
  | "Staff"
  | "Principal"
  | "Lead";

export interface ContactInfo {
  email?: string;
  phone?: string;
  location?: string;
  linkedIn?: string;
  github?: string;
  portfolio?: string;
  website?: string;
  blog?: string;
}

export interface ExperienceEntry {
  company: string;
  title: string;
  startDate: string;
  endDate: string;
  location?: string;
  description: string;
  responsibilities: string[];
  achievements: string[];
  technologies: string[];
  projects?: string[];
}

export interface EducationEntry {
  institution: string;
  degree: string;
  field?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
}

export interface CertificationEntry {
  name: string;
  issuer: string;
  date?: string;
}

export interface SkillCategory {
  category: string;
  skills: string[];
}

export interface LinkedInProfile {
  fullName: string;
  headline: string;
  summary: string;
  contact: ContactInfo;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  certifications: CertificationEntry[];
  skills: SkillCategory[];
  recommendations?: string[];
  volunteer?: string[];
  publications?: string[];
  awards?: string[];
  openSource?: string[];
  inferred: {
    seniorityLevel: SeniorityLevel;
    primaryStack: string[];
    yearsOfExperience: number;
    domainExpertise: string[];
    leadershipSignals: string[];
    architectureExperience: boolean;
    technicalDepth: "Low" | "Medium" | "High";
  };
}
