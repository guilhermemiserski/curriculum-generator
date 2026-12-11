import type { GeneratedResume, ResumeLanguage } from "@/types/resume";
import { getResumeLabels } from "@/lib/i18n/resume-labels";
import { cn } from "@/lib/utils";

interface ResumePreviewProps {
  resume: GeneratedResume;
  language?: ResumeLanguage;
  className?: string;
  compact?: boolean;
}

export function ResumePreview({
  resume,
  language = "en",
  className,
  compact = false,
}: ResumePreviewProps) {
  const labels = getResumeLabels(language);

  return (
    <div
      className={cn(
        "bg-white text-slate-900",
        compact ? "p-6 text-xs" : "p-10 text-sm",
        className,
      )}
    >
      <div className="border-b border-slate-200 pb-4 text-center">
        <h1 className={cn("font-bold", compact ? "text-lg" : "text-2xl")}>
          {resume.fullName}
        </h1>
        <p className="mt-1 text-slate-600">{resume.headline}</p>
        <p className="mt-2 text-xs text-slate-500">
          {[
            resume.contact.email,
            resume.contact.phone,
            resume.contact.location,
            resume.contact.linkedIn,
            resume.contact.github,
          ]
            .filter(Boolean)
            .join("  •  ")}
        </p>
      </div>

      <section className="mt-6">
        <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-700">
          {labels.professionalSummary}
        </h2>
        <p className="mt-2 leading-relaxed text-slate-700">
          {resume.professionalSummary}
        </p>
      </section>

      <section className="mt-6">
        <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-700">
          {labels.experience}
        </h2>
        {resume.experience.map((exp, i) => (
          <div key={i} className="mt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-semibold">{exp.title}</h3>
        {exp.period ? (
              <span className="text-xs text-slate-500">{exp.period}</span>
            ) : null}
            </div>
            <p className="text-sm font-medium text-slate-600">
              {exp.company}
              {exp.location ? ` — ${exp.location}` : ""}
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-700">
              {exp.bullets.map((bullet, j) => (
                <li key={j}>{bullet}</li>
              ))}
            </ul>
            {exp.technologies.length > 0 && (
              <p className="mt-2 text-xs text-slate-500">
                {labels.technologies}: {exp.technologies.join(", ")}
              </p>
            )}
          </div>
        ))}
      </section>

      <section className="mt-6">
        <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-700">
          {labels.skills}
        </h2>
        <div className="mt-2 space-y-1">
          {resume.skills.map((cat, i) => (
            <p key={i}>
              <span className="font-semibold">{cat.category}:</span>{" "}
              {cat.skills.join(", ")}
            </p>
          ))}
        </div>
      </section>

      {resume.education.length > 0 && (
        <section className="mt-6">
          <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-700">
            {labels.education}
          </h2>
          {resume.education.map((edu, i) => (
            <div key={i} className="mt-2">
              <p className="font-semibold">{edu.degree}</p>
              <p className="text-slate-600">
                {edu.institution}
                {edu.period ? ` — ${edu.period}` : ""}
              </p>
            </div>
          ))}
        </section>
      )}

      {resume.certifications.length > 0 && (
        <section className="mt-6">
          <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-700">
            {labels.certifications}
          </h2>
          {resume.certifications.map((cert, i) => (
            <p key={i} className="mt-2">
              {cert.name} — {cert.issuer}
              {cert.date ? ` (${cert.date})` : ""}
            </p>
          ))}
        </section>
      )}
    </div>
  );
}
