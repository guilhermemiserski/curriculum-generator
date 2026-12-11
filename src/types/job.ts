export type RoleType =
  | "Software Engineer"
  | "Frontend Engineer"
  | "Backend Engineer"
  | "Full Stack Engineer"
  | "DevOps Engineer"
  | "Platform Engineer"
  | "Data Engineer"
  | "Tech Lead"
  | "Engineering Manager";

export interface JobAnalysis {
  title: string;
  company?: string;
  requiredSkills: string[];
  preferredSkills: string[];
  atsKeywords: string[];
  seniorityExpectation: string;
  roleType: RoleType;
  responsibilities: string[];
  technicalExpectations: string[];
  softSkills: string[];
  industrySignals: string[];
  detectedLanguage: "en" | "pt";
  rawDescription: string;
}
