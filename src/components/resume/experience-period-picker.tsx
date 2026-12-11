"use client";

import { Input } from "@/components/ui/input";
import { getEditorLabels } from "@/lib/i18n/editor-labels";
import {
  buildExperiencePeriodFromEditor,
  parseExperiencePeriodForEditor,
} from "@/lib/utils/experience-dates";
import type { ResumeLanguage } from "@/types/resume";

interface ExperiencePeriodPickerProps {
  period: string;
  language?: ResumeLanguage;
  onChange: (period: string) => void;
}

export function ExperiencePeriodPicker({
  period,
  language = "en",
  onChange,
}: ExperiencePeriodPickerProps) {
  const labels = getEditorLabels(language);
  const parsed = parseExperiencePeriodForEditor(period, language);

  const updatePeriod = (updates: {
    startMonth?: string;
    endMonth?: string;
    isCurrent?: boolean;
  }) => {
    const nextState = {
      startMonth:
        updates.startMonth !== undefined
          ? updates.startMonth
          : parsed.startMonth,
      endMonth:
        updates.endMonth !== undefined ? updates.endMonth : parsed.endMonth,
      isCurrent:
        updates.isCurrent !== undefined ? updates.isCurrent : parsed.isCurrent,
    };

    if (nextState.isCurrent) {
      nextState.endMonth = "";
    }

    onChange(
      buildExperiencePeriodFromEditor({
        ...nextState,
        language,
      }),
    );
  };

  return (
    <div className="mt-3 grid gap-3 md:grid-cols-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">
          {labels.startDate}
        </label>
        <Input
          type="month"
          value={parsed.startMonth}
          onChange={(event) => updatePeriod({ startMonth: event.target.value })}
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">
          {labels.endDate}
        </label>
        <Input
          type="month"
          value={parsed.endMonth}
          disabled={parsed.isCurrent}
          onChange={(event) => updatePeriod({ endMonth: event.target.value })}
        />
      </div>
      <div className="flex items-end pb-2">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            checked={parsed.isCurrent}
            onChange={(event) =>
              updatePeriod({ isCurrent: event.target.checked })
            }
          />
          {labels.currentRole}
        </label>
      </div>
    </div>
  );
}
