"use client";

import { Globe } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-context";
import { cn } from "@/lib/utils";
import type { SiteLocale } from "@/lib/i18n/site-labels";

const OPTIONS: { value: SiteLocale; label: string }[] = [
  { value: "en", label: "EN" },
  { value: "pt", label: "PT" },
];

interface LanguageToggleProps {
  compact?: boolean;
}

export function LanguageToggle({ compact = false }: LanguageToggleProps) {
  const { locale, setLocale } = useLocale();

  return (
    <div
      className={cn(
        "flex shrink-0 items-center rounded-lg border border-slate-200 bg-white p-0.5",
        compact && "scale-95 sm:scale-100",
      )}
      role="group"
      aria-label="Language"
    >
      {!compact && (
        <Globe className="ml-2 hidden h-4 w-4 text-slate-400 sm:block" aria-hidden="true" />
      )}
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => setLocale(option.value)}
          className={cn(
            "rounded-md font-semibold transition-colors",
            compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1 text-xs",
            locale === option.value
              ? "bg-indigo-600 text-white"
              : "text-slate-600 hover:text-slate-900",
          )}
          aria-pressed={locale === option.value}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
