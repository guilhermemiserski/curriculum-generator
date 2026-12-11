import type { GeneratedResume, ResumeLanguage } from "@/types/resume";

export interface DateRange {
  startDate: string;
  endDate: string;
}

const PT_MONTH_TO_NUM: Record<string, string> = {
  jan: "01",
  fev: "02",
  mar: "03",
  abr: "04",
  mai: "05",
  jun: "06",
  jul: "07",
  ago: "08",
  set: "09",
  out: "10",
  nov: "11",
  dez: "12",
};

const EN_MONTH_TO_NUM: Record<string, string> = {
  jan: "01",
  feb: "02",
  mar: "03",
  apr: "04",
  may: "05",
  jun: "06",
  jul: "07",
  aug: "08",
  sep: "09",
  oct: "10",
  nov: "11",
  dec: "12",
};

const NUM_TO_PT_MONTH = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

const NUM_TO_EN_MONTH = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

const PRESENT_PATTERN = /^(atual|present|current|hoje|now|today)$/i;

export function isPresentDate(value: string): boolean {
  return PRESENT_PATTERN.test(value.trim());
}

export function dateTokenToMonthValue(token: string): string {
  const trimmed = token.trim();
  if (!trimmed || isPresentDate(trimmed)) {
    return "";
  }

  const slashMatch = trimmed.match(/^([a-z]{3})\/(\d{4})$/i);
  if (slashMatch) {
    const month =
      PT_MONTH_TO_NUM[slashMatch[1].toLowerCase()] ??
      EN_MONTH_TO_NUM[slashMatch[1].toLowerCase()];
    if (month) {
      return `${slashMatch[2]}-${month}`;
    }
  }

  const isoMonthMatch = trimmed.match(/^(\d{4})-(\d{2})$/);
  if (isoMonthMatch) {
    return trimmed;
  }

  const numericMatch = trimmed.match(/^(\d{1,2})\/(\d{4})$/);
  if (numericMatch) {
    return `${numericMatch[2]}-${numericMatch[1].padStart(2, "0")}`;
  }

  const namedMatch = trimmed.match(/^([A-Za-z]{3,9})\s+(\d{4})$/);
  if (namedMatch) {
    const monthKey = namedMatch[1].slice(0, 3).toLowerCase();
    const month =
      EN_MONTH_TO_NUM[monthKey] ?? PT_MONTH_TO_NUM[monthKey];
    if (month) {
      return `${namedMatch[2]}-${month}`;
    }
  }

  const yearOnly = trimmed.match(/^(\d{4})$/);
  if (yearOnly) {
    return `${yearOnly[1]}-01`;
  }

  return "";
}

export function monthValueToDateLabel(
  value: string,
  preferPt = true,
): string {
  const match = value.match(/^(\d{4})-(\d{2})$/);
  if (!match) {
    return value;
  }

  const monthIndex = Number.parseInt(match[2], 10) - 1;
  if (monthIndex < 0 || monthIndex > 11) {
    return value;
  }

  if (preferPt) {
    return `${NUM_TO_PT_MONTH[monthIndex]}/${match[1]}`;
  }

  return `${NUM_TO_EN_MONTH[monthIndex]}/${match[1]}`;
}

export function getPresentLabel(language: ResumeLanguage): string {
  return language === "pt" ? "Atual" : "Present";
}

export function normalizePeriodToLanguage(
  period: string,
  language: ResumeLanguage,
): string {
  const trimmed = period.trim();
  if (!trimmed) {
    return trimmed;
  }

  const preferPt = language === "pt";
  const parsed = parsePeriodString(trimmed);
  if (!parsed) {
    const singleMonth = dateTokenToMonthValue(trimmed);
    if (singleMonth) {
      return monthValueToDateLabel(singleMonth, preferPt);
    }
    return trimmed;
  }

  const startMonth = dateTokenToMonthValue(parsed.startDate);
  const startLabel = startMonth
    ? monthValueToDateLabel(startMonth, preferPt)
    : parsed.startDate;

  if (isPresentDate(parsed.endDate)) {
    return formatExperiencePeriod(startLabel, getPresentLabel(language));
  }

  const endMonth = dateTokenToMonthValue(parsed.endDate);
  const endLabel = endMonth
    ? monthValueToDateLabel(endMonth, preferPt)
    : parsed.endDate;

  return formatExperiencePeriod(startLabel, endLabel);
}

export function parseExperiencePeriodForEditor(
  period: string,
  language: ResumeLanguage = "en",
): {
  startMonth: string;
  endMonth: string;
  isCurrent: boolean;
} {
  const trimmed = period.trim();
  if (!trimmed) {
    return {
      startMonth: "",
      endMonth: "",
      isCurrent: false,
    };
  }

  if (isPresentDate(trimmed)) {
    return {
      startMonth: "",
      endMonth: "",
      isCurrent: true,
    };
  }

  const parsed = parsePeriodString(trimmed);
  if (parsed) {
    const isCurrent = isPresentDate(parsed.endDate);
    return {
      startMonth: dateTokenToMonthValue(parsed.startDate),
      endMonth: isCurrent ? "" : dateTokenToMonthValue(parsed.endDate),
      isCurrent,
    };
  }

  const singleMonth = dateTokenToMonthValue(trimmed);
  return {
    startMonth: singleMonth,
    endMonth: "",
    isCurrent: false,
  };
}

export function buildExperiencePeriodFromEditor(input: {
  startMonth: string;
  endMonth: string;
  isCurrent: boolean;
  language: ResumeLanguage;
}): string {
  const preferPt = input.language === "pt";
  const startLabel = input.startMonth
    ? monthValueToDateLabel(input.startMonth, preferPt)
    : "";

  let endLabel = "";
  if (input.isCurrent) {
    endLabel = getPresentLabel(input.language);
  } else if (input.endMonth) {
    endLabel = monthValueToDateLabel(input.endMonth, preferPt);
  }

  return formatExperiencePeriod(startLabel, endLabel);
}

export function parseGraduationMonthForEditor(period: string): string {
  const trimmed = period.trim();
  if (!trimmed) {
    return "";
  }

  if (/[–\-—]/.test(trimmed)) {
    const endPart = trimmed.split(/[–\-—]/).pop()?.trim() ?? "";
    return dateTokenToMonthValue(endPart);
  }

  return dateTokenToMonthValue(trimmed);
}

export function formatGraduationMonthFromEditor(
  value: string,
  language: ResumeLanguage,
): string {
  if (!value) {
    return "";
  }

  return monthValueToDateLabel(value, language === "pt");
}

export function isPlaceholderDate(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return (
    normalized.length === 0 ||
    normalized === "unknown" ||
    normalized === "n/a" ||
    normalized === "not provided"
  );
}

export function normalizePresentDate(end: string, preferPt = false): string {
  const trimmed = end.trim();
  if (PRESENT_PATTERN.test(trimmed)) {
    return preferPt ? "Atual" : "Present";
  }
  return trimmed;
}

export function extractDateRangeFromText(text: string): DateRange | null {
  const patterns = [
    /\(([a-z]{3}\/\d{4})\s*[–\-—to]+\s*(atual|present|current|hoje|[a-z]{3}\/\d{4})\)/i,
    /([a-z]{3}\/\d{4})\s*[–\-—to]+\s*(atual|present|current|hoje|[a-z]{3}\/\d{4})/i,
    /(\d{1,2}\/\d{4})\s*[–\-—to]+\s*(\d{1,2}\/\d{4}|atual|present|current|hoje)/i,
    /([A-Za-z]{3,9}\s+\d{4})\s*[–\-—to]+\s*([A-Za-z]{3,9}\s+\d{4}|atual|present|current|hoje)/i,
    /(\d{4})\s*[–\-—to]+\s*(\d{4}|atual|present|current|hoje)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (!match) {
      continue;
    }

    const preferPt = /atual|hoje/i.test(match[2]);
    return {
      startDate: match[1].trim(),
      endDate: normalizePresentDate(match[2], preferPt),
    };
  }

  return null;
}

export function parsePeriodString(period: string): DateRange | null {
  const trimmed = period.trim();
  if (!trimmed || trimmed.toLowerCase().includes("unknown")) {
    return null;
  }

  const match = trimmed.match(/^(.+?)\s*[–\-—]\s*(.+)$/);
  if (!match) {
    return null;
  }

  const startDate = match[1].trim();
  const endDate = match[2].trim();

  if (isPlaceholderDate(startDate)) {
    return null;
  }

  return {
    startDate,
    endDate: normalizePresentDate(endDate, /atual|hoje/i.test(endDate)),
  };
}

export function stripDatePrefixFromText(text: string): string {
  return text
    .replace(
      /^\s*\([a-z]{3}\/\d{4}\s*[–\-—]\s*(?:atual|present|current|hoje|[a-z]{3}\/\d{4})\)\s*/i,
      "",
    )
    .replace(
      /^\s*[a-z]{3}\/\d{4}\s*[–\-—]\s*(?:atual|present|current|hoje|[a-z]{3}\/\d{4})\s*[:\-–—]?\s*/i,
      "",
    )
    .trim();
}

export function resolveExperienceDates(input: {
  startDate?: string;
  endDate?: string;
  period?: string;
  description?: string;
  responsibilities?: string[];
  achievements?: string[];
  language?: ResumeLanguage;
  preferPt?: boolean;
}): DateRange {
  const language = input.language ?? (input.preferPt ? "pt" : "en");
  const defaultEnd = getPresentLabel(language);

  const start = input.startDate?.trim() ?? "";
  const end = input.endDate?.trim() ?? "";

  if (!isPlaceholderDate(start)) {
    return {
      startDate: start,
      endDate: isPlaceholderDate(end)
        ? defaultEnd
        : normalizePresentDate(end, language === "pt"),
    };
  }

  if (input.period) {
    const trimmed = input.period.trim();
    const fromPeriod = parsePeriodString(trimmed);
    if (fromPeriod) {
      return fromPeriod;
    }

    const singleMonth = dateTokenToMonthValue(trimmed);
    if (singleMonth) {
      return {
        startDate: monthValueToDateLabel(singleMonth, language === "pt"),
        endDate: "",
      };
    }
  }

  const sources = [
    input.description ?? "",
    ...(input.responsibilities ?? []),
    ...(input.achievements ?? []),
  ];

  for (const source of sources) {
    const extracted = extractDateRangeFromText(source);
    if (extracted) {
      return extracted;
    }
  }

  return {
    startDate: "",
    endDate: "",
  };
}

export function formatExperiencePeriod(startDate: string, endDate: string): string {
  if (isPlaceholderDate(startDate)) {
    return isPlaceholderDate(endDate) ? "" : endDate;
  }

  if (isPlaceholderDate(endDate)) {
    return startDate;
  }

  return `${startDate} – ${endDate}`;
}

export function cleanExperienceBullets(bullets: string[]): string[] {
  return bullets
    .map((bullet) => stripDatePrefixFromText(bullet))
    .filter((bullet) => bullet.length > 0);
}

export function fixGeneratedResumeDates(
  resume: GeneratedResume,
  language: ResumeLanguage = "en",
): GeneratedResume {
  return {
    ...resume,
    experience: resume.experience.map((entry) => {
      const editorParsed = parseExperiencePeriodForEditor(
        entry.period,
        language,
      );

      if (editorParsed.startMonth || editorParsed.isCurrent) {
        return {
          ...entry,
          period: normalizePeriodToLanguage(
            buildExperiencePeriodFromEditor({
              ...editorParsed,
              language,
            }),
            language,
          ),
          bullets: cleanExperienceBullets(entry.bullets),
        };
      }

      const dates = resolveExperienceDates({
        period: entry.period,
        responsibilities: entry.bullets,
        language,
      });

      return {
        ...entry,
        period: normalizePeriodToLanguage(
          formatExperiencePeriod(dates.startDate, dates.endDate),
          language,
        ),
        bullets: cleanExperienceBullets(entry.bullets),
      };
    }),
  };
}
