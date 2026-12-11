import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function detectLanguage(text: string): "en" | "pt" {
  const ptIndicators =
    /\b(experiência|experiencia|habilidades|formação|formacao|empresa|desenvolvedor|engenheiro|vaga|requisitos|português|portugues|são paulo|sao paulo|brasil|atual|resumo|certificações|certificacoes|competências|competencias|graduação|graduacao|pós-graduação|tecnólogo|analista|pleno|sênior|senior|júnior|junior)\b/i;
  const enIndicators =
    /\b(experience|skills|education|responsibilities|requirements|bachelor|master's|software engineer|developer|present|professional summary)\b/i;

  const ptScore = (text.match(ptIndicators) ?? []).length;
  const enScore = (text.match(enIndicators) ?? []).length;

  if (ptScore > enScore) {
    return "pt";
  }

  return "en";
}
