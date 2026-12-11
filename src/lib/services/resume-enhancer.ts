import type { JobAnalysis } from "@/types/job";
import type { LinkedInProfile } from "@/types/profile";
import type {
  EnhanceFocus,
  GeneratedResume,
  MatchAnalysis,
  ResumeLanguage,
} from "@/types/resume";
import { generateJSON, isAIEnabled } from "@/lib/ai/client";
import { normalizeResumeGenerationResponse } from "@/lib/ai/normalize-response";
import {
  buildResumeEnhancePrompt,
  getEnhanceSystemPrompt,
} from "@/lib/ai/prompts";
import {
  computeMatchAnalysisFromResume,
  enhanceResumeLocally,
} from "@/lib/services/match-analysis";
import { mergeGeneratedResume } from "@/lib/services/resume-merge";

export interface EnhanceResumeInput {
  resume: GeneratedResume;
  profile: LinkedInProfile;
  jobAnalysis: JobAnalysis;
  matchAnalysis: MatchAnalysis;
  language: ResumeLanguage;
  focus?: EnhanceFocus;
}

export interface EnhanceResumeResult {
  generatedResume: GeneratedResume;
  matchAnalysis: MatchAnalysis;
}

export async function enhanceResume(
  input: EnhanceResumeInput,
): Promise<EnhanceResumeResult> {
  const focus = input.focus ?? "all";
  const localEnhanced = enhanceResumeLocally(
    input.resume,
    input.matchAnalysis,
    input.jobAnalysis,
    input.language,
    focus,
  );

  if (!isAIEnabled()) {
    return {
      generatedResume: localEnhanced,
      matchAnalysis: computeMatchAnalysisFromResume(
        localEnhanced,
        input.jobAnalysis,
        input.language,
      ),
    };
  }

  try {
    const result = await generateJSON<Record<string, unknown>>(
      getEnhanceSystemPrompt(focus),
      buildResumeEnhancePrompt({ ...input, focus }),
    );

    const normalized = normalizeResumeGenerationResponse(result);
    const generatedResume = mergeGeneratedResume(
      normalized.optimizedResume,
      input.resume,
      localEnhanced,
    );

    const matchAnalysis =
      normalized.matchAnalysis.matchScore > 0
        ? normalized.matchAnalysis
        : computeMatchAnalysisFromResume(
            generatedResume,
            input.jobAnalysis,
            input.language,
          );

    return { generatedResume, matchAnalysis };
  } catch {
    return {
      generatedResume: localEnhanced,
      matchAnalysis: computeMatchAnalysisFromResume(
        localEnhanced,
        input.jobAnalysis,
        input.language,
      ),
    };
  }
}
