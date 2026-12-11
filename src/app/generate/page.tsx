"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  CheckCircle2,
  FileUp,
  Loader2,
  Settings,
  Sparkles,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { LinkedInProfile } from "@/types/profile";
import type { JobAnalysis } from "@/types/job";
import type { ResumeLanguage, ResumeTemplate } from "@/types/resume";
import { useLocale } from "@/lib/i18n/locale-context";

const STEP_ICONS = [User, Briefcase, Settings, Sparkles] as const;

const ROLE_OPTIONS = [
  "Software Engineer",
  "Frontend Engineer",
  "Backend Engineer",
  "Full Stack Engineer",
  "Tech Lead",
  "Engineering Manager",
  "Platform Engineer",
  "Data Engineer",
];

const TEMPLATE_OPTIONS: ResumeTemplate[] = [
  "classic",
  "modern",
  "minimal",
  "technical",
];

export default function GeneratePage() {
  const router = useRouter();
  const { labels } = useLocale();
  const t = labels.generate;
  const steps = t.steps.map((label, index) => ({
    id: index + 1,
    label,
    icon: STEP_ICONS[index],
  }));
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [profileUrl, setProfileUrl] = useState("");
  const [profileText, setProfileText] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [profile, setProfile] = useState<LinkedInProfile | null>(null);

  const [jobDescription, setJobDescription] = useState("");
  const [jobAnalysis, setJobAnalysis] = useState<JobAnalysis | null>(null);

  const [language, setLanguage] = useState<ResumeLanguage>("en");
  const [template, setTemplate] = useState<ResumeTemplate>("classic");
  const [roleFocus, setRoleFocus] = useState("");

  const parseProfile = async () => {
    if (!profileText.trim() && !resumeFile) {
      setError(t.profileRequired);
      return;
    }

    setLoading(true);
    setError("");
    try {
      let response: Response;
      if (resumeFile) {
        const formData = new FormData();
        formData.append("profileUrl", profileUrl);
        formData.append("profileText", profileText);
        formData.append("resumeFile", resumeFile);
        response = await fetch("/api/profile/parse", {
          method: "POST",
          body: formData,
        });
      } else {
        response = await fetch("/api/profile/parse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profileUrl, profileText }),
        });
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setProfile(data.profile);
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.parseFailed);
    } finally {
      setLoading(false);
    }
  };

  const analyzeJob = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/job/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setJobAnalysis(data.analysis);
      setLanguage(data.analysis.detectedLanguage ?? "en");
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.analyzeFailed);
    } finally {
      setLoading(false);
    }
  };

  const generateResume = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/resume/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileUrl,
          profile,
          profileText,
          jobDescription,
          language,
          template,
          roleFocus: roleFocus || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      router.push(`/resume/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.generateFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">{t.title}</h1>
        <p className="mt-1 text-slate-600">{t.subtitle}</p>
      </div>

      <div className="mb-8 flex items-center justify-between">
        {steps.map((s, i) => {
          const Icon = s.icon;
          const isActive = step === s.id;
          const isComplete = step > s.id;
          return (
            <div key={s.id} className="flex flex-1 items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    isComplete
                      ? "bg-emerald-500 text-white"
                      : isActive
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {isComplete ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </div>
                <span
                  className={`mt-2 hidden text-xs sm:block ${
                    isActive ? "font-medium text-indigo-600" : "text-slate-500"
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`mx-2 h-0.5 flex-1 ${
                    step > s.id ? "bg-emerald-500" : "bg-slate-200"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-indigo-600" />
              {t.profileTitle}
            </CardTitle>
            <CardDescription>{t.profileDescription}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">
                {t.profileUrl}
              </label>
              <Input
                placeholder="https://linkedin.com/in/yourprofile"
                value={profileUrl}
                onChange={(e) => setProfileUrl(e.target.value)}
              />
              <p className="mt-1 text-xs text-slate-500">
                {t.profileUrlHint}
              </p>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">
                {t.profileContent}
              </label>
              <Textarea
                placeholder={t.profileContentPlaceholder}
                rows={10}
                value={profileText}
                onChange={(e) => setProfileText(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">
                {t.uploadResume}
              </label>
              <div className="flex items-center gap-3">
                <Input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) =>
                    setResumeFile(e.target.files?.[0] ?? null)
                  }
                />
                {resumeFile && (
                  <Badge variant="success">
                    <FileUp className="mr-1 h-3 w-3" />
                    {resumeFile.name}
                  </Badge>
                )}
              </div>
            </div>
            <Button onClick={parseProfile} disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.parsingProfile}
                </>
              ) : (
                t.continueToJob
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-indigo-600" />
              {t.jobTitle}
            </CardTitle>
            <CardDescription>{t.jobDescription}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile && (
              <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                {t.profileExtracted} <strong>{profile.fullName}</strong> —{" "}
                {profile.inferred.seniorityLevel},{" "}
                {profile.inferred.yearsOfExperience}+ {t.years}
              </div>
            )}
            <Textarea
              placeholder={t.jobPlaceholder}
              rows={12}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)}>
                {t.back}
              </Button>
              <Button
                onClick={analyzeJob}
                disabled={loading || !jobDescription.trim()}
                className="flex-1"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t.analyzing}
                  </>
                ) : (
                  t.analyzeContinue
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && jobAnalysis && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              {t.preferencesTitle}
            </CardTitle>
            <CardDescription>{t.preferencesDescription}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-lg border border-slate-200 p-4">
              <h4 className="font-medium text-slate-900">{t.jobAnalysisSummary}</h4>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge>{jobAnalysis.roleType}</Badge>
                <Badge variant="outline">{jobAnalysis.seniorityExpectation}</Badge>
                <Badge variant="outline">
                  {jobAnalysis.detectedLanguage === "pt" ? t.portuguese : t.english}
                </Badge>
              </div>
              <div className="mt-3">
                <p className="text-xs font-medium uppercase text-slate-500">
                  {t.requiredSkills}
                </p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {jobAnalysis.requiredSkills.map((skill) => (
                    <Badge key={skill} variant="success">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">{t.language}</label>
                <select
                  className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                  value={language}
                  onChange={(e) =>
                    setLanguage(e.target.value as ResumeLanguage)
                  }
                >
                  <option value="en">{t.english}</option>
                  <option value="pt">{t.portuguese}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">{t.template}</label>
                <select
                  className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                  value={template}
                  onChange={(e) =>
                    setTemplate(e.target.value as ResumeTemplate)
                  }
                >
                  {TEMPLATE_OPTIONS.map((templateOption) => (
                    <option key={templateOption} value={templateOption}>
                      {t.templates[templateOption]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                {t.roleFocus}
              </label>
              <select
                className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                value={roleFocus}
                onChange={(e) => setRoleFocus(e.target.value)}
              >
                <option value="">{t.roleFocusAuto}</option>
                {ROLE_OPTIONS.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(2)}>
                {t.back}
              </Button>
              <Button onClick={() => setStep(4)} className="flex-1">
                {t.reviewGenerate}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 4 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              {t.generateTitle}
            </CardTitle>
            <CardDescription>{t.generateDescription}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-indigo-50 p-4 text-sm text-indigo-900">
              <p className="font-medium">{t.readyToGenerate}</p>
              <ul className="mt-2 list-inside list-disc space-y-1 text-indigo-800">
                <li>
                  {t.profileLabel}: {profile?.fullName}
                </li>
                <li>
                  {t.targetLabel}: {jobAnalysis?.roleType}
                </li>
                <li>
                  {t.languageLabel}:{" "}
                  {language === "pt" ? t.portuguese : t.english}
                </li>
                <li>
                  {t.templateLabel}: {t.templates[template]}
                </li>
              </ul>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(3)}>
                {t.back}
              </Button>
              <Button
                onClick={generateResume}
                disabled={loading}
                className="flex-1"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t.generating}
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    {t.generateButton}
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
