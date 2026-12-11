"use client";

import { useState } from "react";
import type { GeneratedResume, ResumeLanguage } from "@/types/resume";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getEditorLabels } from "@/lib/i18n/editor-labels";
import { ExperiencePeriodPicker } from "@/components/resume/experience-period-picker";
import { ResumePreview } from "@/components/resume/resume-preview";
import {
  formatGraduationMonthFromEditor,
  parseGraduationMonthForEditor,
} from "@/lib/utils/experience-dates";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";

interface ResumeEditorProps {
  resume: GeneratedResume;
  language?: ResumeLanguage;
  onChange: (resume: GeneratedResume) => void;
}

export function ResumeEditor({
  resume,
  language = "en",
  onChange,
}: ResumeEditorProps) {
  const [view, setView] = useState<"edit" | "preview">("edit");
  const labels = getEditorLabels(language);

  const updateField = <K extends keyof GeneratedResume>(
    field: K,
    value: GeneratedResume[K],
  ) => {
    onChange({ ...resume, [field]: value });
  };

  const updateExperienceBullet = (
    expIndex: number,
    bulletIndex: number,
    value: string,
  ) => {
    const experience = [...resume.experience];
    const bullets = [...experience[expIndex].bullets];
    bullets[bulletIndex] = value;
    experience[expIndex] = { ...experience[expIndex], bullets };
    updateField("experience", experience);
  };

  const addExperienceBullet = (expIndex: number) => {
    const experience = [...resume.experience];
    experience[expIndex] = {
      ...experience[expIndex],
      bullets: [...experience[expIndex].bullets, ""],
    };
    updateField("experience", experience);
  };

  const removeExperienceBullet = (expIndex: number, bulletIndex: number) => {
    const experience = [...resume.experience];
    experience[expIndex] = {
      ...experience[expIndex],
      bullets: experience[expIndex].bullets.filter((_, i) => i !== bulletIndex),
    };
    updateField("experience", experience);
  };

  if (view === "preview") {
    return (
      <div>
        <div className="mb-4 flex justify-end">
          <Button variant="outline" size="sm" onClick={() => setView("edit")}>
            <Pencil className="h-4 w-4" />
            {labels.edit}
          </Button>
        </div>
        <div className="rounded-xl border border-slate-200 shadow-sm">
          <ResumePreview resume={resume} language={language} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={() => setView("preview")}>
          <Eye className="h-4 w-4" />
          {labels.livePreview}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">{labels.fullName}</label>
          <Input
            value={resume.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">{labels.headline}</label>
          <Input
            value={resume.headline}
            onChange={(e) => updateField("headline", e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">
          {labels.professionalSummary}
        </label>
        <Textarea
          value={resume.professionalSummary}
          onChange={(e) => updateField("professionalSummary", e.target.value)}
          rows={4}
        />
        <p className="mt-1 text-xs text-slate-500">{labels.summaryTip}</p>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-700">
          {labels.experience}
        </h3>
        <div className="space-y-6">
          {resume.experience.map((exp, expIndex) => (
            <div
              key={expIndex}
              className="rounded-lg border border-slate-200 p-4"
            >
              <div className="grid gap-3 md:grid-cols-2">
                <Input
                  value={exp.title}
                  placeholder={labels.jobTitle}
                  onChange={(e) => {
                    const experience = [...resume.experience];
                    experience[expIndex] = {
                      ...experience[expIndex],
                      title: e.target.value,
                    };
                    updateField("experience", experience);
                  }}
                />
                <Input
                  value={exp.company}
                  placeholder={labels.company}
                  onChange={(e) => {
                    const experience = [...resume.experience];
                    experience[expIndex] = {
                      ...experience[expIndex],
                      company: e.target.value,
                    };
                    updateField("experience", experience);
                  }}
                />
              </div>
              <ExperiencePeriodPicker
                period={exp.period}
                language={language}
                onChange={(period) => {
                  const experience = [...resume.experience];
                  experience[expIndex] = {
                    ...experience[expIndex],
                    period,
                  };
                  updateField("experience", experience);
                }}
              />
              <div className="mt-3 space-y-2">
                {exp.bullets.map((bullet, bulletIndex) => (
                  <div key={bulletIndex} className="flex gap-2">
                    <Textarea
                      value={bullet}
                      rows={2}
                      className="flex-1"
                      onChange={(e) =>
                        updateExperienceBullet(
                          expIndex,
                          bulletIndex,
                          e.target.value,
                        )
                      }
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        removeExperienceBullet(expIndex, bulletIndex)
                      }
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addExperienceBullet(expIndex)}
                >
                  <Plus className="h-4 w-4" />
                  {labels.addBullet}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-700">
          {labels.education}
        </h3>
        <div className="space-y-4">
          {resume.education.map((edu, eduIndex) => (
            <div
              key={eduIndex}
              className="rounded-lg border border-slate-200 p-4"
            >
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    {labels.degree}
                  </label>
                  <Input
                    value={edu.degree}
                    placeholder={labels.degree}
                    onChange={(e) => {
                      const education = [...resume.education];
                      education[eduIndex] = {
                        ...education[eduIndex],
                        degree: e.target.value,
                      };
                      updateField("education", education);
                    }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    {labels.institution}
                  </label>
                  <Input
                    value={edu.institution}
                    placeholder={labels.institution}
                    onChange={(e) => {
                      const education = [...resume.education];
                      education[eduIndex] = {
                        ...education[eduIndex],
                        institution: e.target.value,
                      };
                      updateField("education", education);
                    }}
                  />
                </div>
              </div>
              <div className="mt-3">
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  {labels.graduation}
                </label>
                <Input
                  type="month"
                  value={parseGraduationMonthForEditor(edu.period ?? "")}
                  onChange={(e) => {
                    const education = [...resume.education];
                    education[eduIndex] = {
                      ...education[eduIndex],
                      period: formatGraduationMonthFromEditor(
                        e.target.value,
                        language,
                      ),
                    };
                    updateField("education", education);
                  }}
                />
              </div>
              <div className="mt-3 flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    updateField(
                      "education",
                      resume.education.filter((_, i) => i !== eduIndex),
                    );
                  }}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              updateField("education", [
                ...resume.education,
                { institution: "", degree: "", period: "" },
              ]);
            }}
          >
            <Plus className="h-4 w-4" />
            {labels.addEducation}
          </Button>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-700">
          {labels.skills}
        </h3>
        <Textarea
          value={resume.skills
            .map((cat) => `${cat.category}: ${cat.skills.join(", ")}`)
            .join("\n")}
          rows={6}
          onChange={(e) => {
            const skills = e.target.value
              .split("\n")
              .filter(Boolean)
              .map((line) => {
                const [category, ...rest] = line.split(":");
                return {
                  category: category.trim(),
                  skills: rest.join(":").split(",").map((s) => s.trim()).filter(Boolean),
                };
              });
            updateField("skills", skills);
          }}
        />
        <p className="mt-1 text-xs text-slate-500">{labels.skillsFormat}</p>
      </div>
    </div>
  );
}
