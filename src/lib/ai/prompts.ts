import type { ResumeLanguage, MatchAnalysis, GeneratedResume } from "@/types/resume";
import type { JobAnalysis } from "@/types/job";
import type { LinkedInProfile } from "@/types/profile";
import { getLanguageDirective } from "@/lib/ai/language";
import {
  compactJobAnalysisForPrompt,
  compactMatchAnalysisForPrompt,
  compactProfileForPrompt,
  compactResumeForPrompt,
  truncateText,
} from "@/lib/ai/truncate";

export const PROFILE_PARSE_SYSTEM = `You are an expert technical recruiter and resume parser.
Extract complete structured profile data from career profile content or resume text.

EXTRACTION RULES:
- Extract EVERY job, education entry, certification, and skill mentioned in the source
- Preserve exact company names, job titles, dates, locations, and contact details
- Split long role descriptions into responsibilities and achievements when possible
- Extract technologies from bullets, project lists, and skills sections
- If skills are only mentioned inside experience, still populate the skills array
- Parse Portuguese and English resumes (Experiência, Formação, Habilidades, etc.)
- Parse Portuguese date formats like "mar/2025 – atual" and "ago/2022 – mar/2025"
- Put dates in startDate and endDate fields — do NOT leave them in bullet text only
- Do NOT skip partial entries — include all documented roles even if details are sparse
- Infer seniority, years of experience, and primary stack ONLY from documented roles

Return valid JSON with a top-level "profile" object:
{
  "profile": {
    "fullName": "string",
    "headline": "string",
    "summary": "string",
    "contact": { "email": "string", "phone": "string", "location": "string", "linkedIn": "string", "github": "string", "portfolio": "string" },
    "experience": [{ "company": "string", "title": "string", "startDate": "string", "endDate": "string", "location": "string", "description": "string", "responsibilities": ["string"], "achievements": ["string"], "technologies": ["string"] }],
    "education": [{ "institution": "string", "degree": "string", "field": "string", "startDate": "string", "endDate": "string" }],
    "certifications": [{ "name": "string", "issuer": "string", "date": "string" }],
    "skills": [{ "category": "string", "skills": ["string"] }],
    "inferred": { "seniorityLevel": "Junior|Mid-Level|Senior|Staff|Principal|Lead", "primaryStack": ["string"], "yearsOfExperience": 0, "domainExpertise": ["string"], "leadershipSignals": ["string"], "architectureExperience": false, "technicalDepth": "Low|Medium|High" }
  }
}`;

export const JOB_ANALYSIS_SYSTEM = `You are an ATS optimization specialist and senior technical recruiter.
Analyze job descriptions for technology roles and extract structured hiring signals.

Return valid JSON with a top-level "analysis" object:
{
  "analysis": {
    "title": "string",
    "company": "string",
    "requiredSkills": ["string"],
    "preferredSkills": ["string"],
    "atsKeywords": ["string"],
    "seniorityExpectation": "string",
    "roleType": "Software Engineer|Frontend Engineer|Backend Engineer|Full Stack Engineer|DevOps Engineer|Platform Engineer|Data Engineer|Tech Lead|Engineering Manager",
    "responsibilities": ["string"],
    "technicalExpectations": ["string"],
    "softSkills": ["string"],
    "industrySignals": ["string"],
    "detectedLanguage": "en|pt"
  }
}`;

export const RESUME_GENERATION_SYSTEM = `You are a senior technical recruiter, ATS specialist, and career writer for technology roles.

Generate a complete, ATS-friendly, impact-oriented resume tailored to the target job.

COMPLETENESS RULES:
1. Include ALL documented experience, education, certifications, and skills from the source profile
2. If a section is missing but expected for the target role, fill it using industry standards for that seniority and role type
3. Write 3-5 strong bullets per role when enough source detail exists; expand thin bullets using documented technologies and responsibilities
4. Always include a professional summary tailored to the target job
5. Organize skills into categories aligned with the job (Frontend, Backend, Cloud, Databases, DevOps, Testing, Architecture, Methodologies, Soft Skills)
6. Prioritize job-required and preferred skills based on documented experience

ACCURACY RULES:
- Do NOT invent employers, degrees, certifications, or employment dates
- Do NOT claim skills with no supporting evidence in the profile or source text
- You MAY use standard professional phrasing for documented work
- You MAY infer reasonable role-appropriate bullets from documented responsibilities and technologies
- Quantify impact only when supported by source data; otherwise use outcome-focused language without fake numbers

WRITING RULES:
- Use Action + Technology + Outcome + Business Impact for experience bullets
- Clean single-column ATS structure — no columns, icons, or graphics
- Return valid JSON with originalResume, optimizedResume, and matchAnalysis`;

export function buildProfileParsePrompt(
  profileUrl: string,
  sourceText: string,
): string {
  return JSON.stringify({
    profileUrl,
    sourceText: truncateText(sourceText, 8000),
    instruction:
      "Extract every detail from sourceText. Return JSON with a top-level profile object.",
  });
}

export function buildJobAnalysisPrompt(jobDescription: string): string {
  return JSON.stringify({
    jobDescription: truncateText(jobDescription, 6000),
    instruction:
      "Return JSON with a top-level analysis object matching the JobAnalysis schema.",
  });
}

export function buildResumeGenerationPrompt(input: {
  profile: LinkedInProfile;
  jobAnalysis: JobAnalysis;
  language: ResumeLanguage;
  roleFocus?: string;
}): string {
  const languageDirective = getLanguageDirective(input.language);

  return JSON.stringify({
    profile: compactProfileForPrompt(input.profile),
    jobAnalysis: compactJobAnalysisForPrompt(input.jobAnalysis),
    outputLanguage: input.language,
    languageDirective,
    roleFocus: input.roleFocus ?? "",
    instruction: [
      languageDirective,
      "Return JSON with originalResume, optimizedResume, and matchAnalysis.",
      "Use only the profile data provided — do not require extra source text.",
      "optimizedResume must be complete, single-language, and role-tailored.",
    ].join(" "),
  });
}

export const RESUME_ENHANCE_SYSTEM = `You are an ATS resume optimizer. Improve an existing resume using match analysis feedback.

ENHANCEMENT GOALS:
1. Apply every improvement suggestion provided
2. Surface documented experience for missing skills — add bullets that connect existing roles to missing keywords
3. Weave missing ATS keywords naturally into summary and experience bullets
4. Strengthen bullets with Action + Technology + Outcome format
5. Reorder skills to prioritize job-required technologies already present
6. Keep all existing employers, dates, education, and certifications

RULES:
- Do NOT invent employers, degrees, or certifications
- Do NOT add skills with zero supporting evidence in the profile or current resume
- You MAY expand bullets and summary using documented work and related technologies
- Keep the entire resume in the requested output language

Return valid JSON with optimizedResume and matchAnalysis.`;

export const RESUME_ATS_ENHANCE_SYSTEM = `You are an ATS optimization specialist. Improve resume keyword coverage and parsing compatibility.

ATS ENHANCEMENT GOALS:
1. Resolve every ATS Optimization Feedback item provided
2. Add missing ATS keywords naturally into headline, summary, skills, and experience bullets
3. Use exact job-posting keywords where the candidate has supporting experience
4. Keep standard ATS-friendly section structure — no columns, icons, or graphics
5. Prioritize keyword placement in summary and most recent role

RULES:
- Do NOT invent employers, degrees, or certifications
- Do NOT add keywords with zero supporting evidence in the profile or resume
- Keep the entire resume in the requested output language

Return valid JSON with optimizedResume and matchAnalysis.`;

export function buildResumeEnhancePrompt(input: {
  resume: GeneratedResume;
  profile: LinkedInProfile;
  jobAnalysis: JobAnalysis;
  matchAnalysis: MatchAnalysis;
  language: ResumeLanguage;
  focus?: "improvements" | "ats" | "all";
}): string {
  const languageDirective = getLanguageDirective(input.language);
  const focus = input.focus ?? "all";

  const focusInstruction =
    focus === "ats"
      ? "Focus ONLY on ATS Optimization Feedback and missingKeywords. Maximize keyword coverage and ATS parsing compatibility."
      : focus === "improvements"
        ? "Focus ONLY on improvementSuggestions and missingSkills. Strengthen bullets and surface related experience."
        : "Address improvementSuggestions, missingSkills, ATS feedback, and missingKeywords.";

  return JSON.stringify({
    currentResume: compactResumeForPrompt(input.resume),
    profile: compactProfileForPrompt(input.profile),
    jobAnalysis: compactJobAnalysisForPrompt(input.jobAnalysis),
    matchAnalysis: compactMatchAnalysisForPrompt(input.matchAnalysis),
    outputLanguage: input.language,
    languageDirective,
    focus,
    instruction: [
      languageDirective,
      focusInstruction,
      "Return JSON with optimizedResume (full enhanced resume) and updated matchAnalysis.",
    ].join(" "),
  });
}

export function getEnhanceSystemPrompt(
  focus: "improvements" | "ats" | "all",
): string {
  if (focus === "ats") {
    return RESUME_ATS_ENHANCE_SYSTEM;
  }
  return RESUME_ENHANCE_SYSTEM;
}
