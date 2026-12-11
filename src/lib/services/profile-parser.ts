import type { LinkedInProfile } from "@/types/profile";
import { generateJSON, isAIEnabled } from "@/lib/ai/client";
import { normalizeProfileResponse } from "@/lib/ai/normalize-response";
import {
  PROFILE_PARSE_SYSTEM,
  buildProfileParsePrompt,
} from "@/lib/ai/prompts";
import { dedupeSourceText } from "@/lib/ai/truncate";
import { extractNameFromText } from "@/lib/services/resume-merge";

export async function parseProfile(
  profileText: string,
  resumeText?: string,
  profileUrl?: string,
): Promise<LinkedInProfile> {
  const sourceText = dedupeSourceText(profileText, resumeText);

  if (!sourceText.trim()) {
    throw new Error(
      "Paste your profile content or upload a resume (PDF/DOCX).",
    );
  }

  if (!isAIEnabled()) {
    throw new Error(
      "Groq API key is required to parse profile data. Get a free key at console.groq.com and set GROQ_API_KEY in .env.",
    );
  }

  const result = await generateJSON<Record<string, unknown>>(
    PROFILE_PARSE_SYSTEM,
    buildProfileParsePrompt(profileUrl ?? "", sourceText),
  );

  const profile = normalizeProfileResponse(result, profileUrl);
  const extractedName = extractNameFromText(sourceText);

  if (
    extractedName &&
    (!profile.fullName.trim() || profile.fullName.trim().toLowerCase() === "unknown")
  ) {
    profile.fullName = extractedName;
  }

  return profile;
}
