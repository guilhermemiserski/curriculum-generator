"use client";

import type { GeneratedResume } from "@/types/resume";
import { ResumePreview } from "@/components/resume/resume-preview";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";

interface ResumeComparisonProps {
  original: GeneratedResume;
  optimized: GeneratedResume;
}

function countBullets(resume: GeneratedResume): number {
  return resume.experience.reduce((acc, exp) => acc + exp.bullets.length, 0);
}

function countSkills(resume: GeneratedResume): number {
  return resume.skills.reduce((acc, cat) => acc + cat.skills.length, 0);
}

export function ResumeComparison({
  original,
  optimized,
}: ResumeComparisonProps) {
  const improvements = [
    {
      label: "Summary Length",
      before: `${original.professionalSummary.length} chars`,
      after: `${optimized.professionalSummary.length} chars`,
      improved: optimized.professionalSummary.length >= original.professionalSummary.length * 0.8,
    },
    {
      label: "Experience Bullets",
      before: String(countBullets(original)),
      after: String(countBullets(optimized)),
      improved: countBullets(optimized) >= countBullets(original),
    },
    {
      label: "Skills Listed",
      before: String(countSkills(original)),
      after: String(countSkills(optimized)),
      improved: countSkills(optimized) >= countSkills(original),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {improvements.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-slate-200 bg-white p-4"
          >
            <p className="text-sm font-medium text-slate-600">{item.label}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-slate-400">{item.before}</span>
              <ArrowRight className="h-4 w-4 text-indigo-500" />
              <span className="font-semibold">{item.after}</span>
              {item.improved && (
                <Badge variant="success" className="ml-auto">
                  Improved
                </Badge>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-slate-700">Original Resume</h3>
            <Badge variant="outline">Before</Badge>
          </div>
          <div className="max-h-[800px] overflow-y-auto rounded-xl border border-slate-200 shadow-sm">
            <ResumePreview resume={original} compact />
          </div>
        </div>
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-slate-700">AI-Optimized Resume</h3>
            <Badge variant="success">After</Badge>
          </div>
          <div className="max-h-[800px] overflow-y-auto rounded-xl border-2 border-indigo-200 shadow-sm">
            <ResumePreview resume={optimized} compact />
          </div>
        </div>
      </div>
    </div>
  );
}
