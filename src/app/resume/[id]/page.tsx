"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Download,
  GitCompare,
  Loader2,
  Save,
  Sparkles,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ResumeEditor } from "@/components/resume/resume-editor";
import { ResumePreview } from "@/components/resume/resume-preview";
import { MatchAnalysisPanel } from "@/components/resume/match-analysis-panel";
import { getEditorLabels } from "@/lib/i18n/editor-labels";
import type { GeneratedResume, MatchAnalysis, ResumeLanguage, EnhanceFocus } from "@/types/resume";

type Tab = "editor" | "preview" | "analysis" | "ats";

export default function ResumeDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<Tab>("editor");
  const [resume, setResume] = useState<GeneratedResume | null>(null);
  const [originalResume, setOriginalResume] = useState<GeneratedResume | null>(
    null,
  );
  const [matchAnalysis, setMatchAnalysis] = useState<MatchAnalysis | null>(
    null,
  );
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState<ResumeLanguage>("en");
  const [enhancingFocus, setEnhancingFocus] = useState<EnhanceFocus | null>(null);
  const [enhanceError, setEnhanceError] = useState("");

  const loadResume = useCallback(async () => {
    const response = await fetch(`/api/resume/${id}`);
    const data = await response.json();
    if (response.ok) {
      setResume(data.generatedResume);
      setOriginalResume(data.originalResume);
      setMatchAnalysis(data.matchAnalysis);
      setTitle(data.title);
      setLanguage(data.language === "pt" ? "pt" : "en");
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadResume();
  }, [loadResume]);

  const saveResume = async () => {
    if (!resume) return;
    setSaving(true);
    await fetch(`/api/resume/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ generatedResume: resume }),
    });
    setSaving(false);
  };

  const exportResume = (format: "pdf" | "docx" | "json") => {
    window.open(`/api/resume/${id}/export?format=${format}`, "_blank");
  };

  const applyEnhancements = async (focus: EnhanceFocus) => {
    setEnhancingFocus(focus);
    setEnhanceError("");
    try {
      const response = await fetch(`/api/resume/${id}/enhance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focus }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Failed to enhance resume");
      }
      setResume(data.generatedResume);
      setMatchAnalysis(data.matchAnalysis);
      setTab("editor");
    } catch (err) {
      setEnhanceError(
        err instanceof Error ? err.message : "Failed to enhance resume",
      );
    } finally {
      setEnhancingFocus(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!resume) {
    const notFoundLabels = getEditorLabels(language);
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-slate-600">{notFoundLabels.resumeNotFound}</p>
        <Link href="/dashboard" className="mt-4 inline-block">
          <Button variant="outline">{notFoundLabels.backToDashboard}</Button>
        </Link>
      </div>
    );
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "editor", label: getEditorLabels(language).editorTab },
    { id: "preview", label: getEditorLabels(language).previewTab },
    { id: "analysis", label: getEditorLabels(language).analysisTab },
    { id: "ats", label: getEditorLabels(language).atsTab },
  ];

  const pageLabels = getEditorLabels(language);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {matchAnalysis && (
            <div className="mt-2 flex items-center gap-2">
              <Target className="h-4 w-4 text-indigo-600" />
              <Badge
                variant={
                  matchAnalysis.matchScore >= 80
                    ? "success"
                    : matchAnalysis.matchScore >= 60
                      ? "warning"
                      : "destructive"
                }
              >
                {matchAnalysis.matchScore}% {pageLabels.match}
              </Badge>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => applyEnhancements("all")}
            disabled={enhancingFocus !== null || !matchAnalysis}
          >
            {enhancingFocus === "all" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {pageLabels.applyAll}
          </Button>
          <Link href={`/resume/${id}/compare`}>
            <Button variant="outline" size="sm">
              <GitCompare className="h-4 w-4" />
              {pageLabels.compare}
            </Button>
          </Link>
          <Button variant="outline" size="sm" onClick={saveResume} disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {pageLabels.save}
          </Button>
          <Button size="sm" onClick={() => exportResume("pdf")}>
            <Download className="h-4 w-4" />
            {pageLabels.exportPdf}
          </Button>
        </div>
      </div>

      {enhanceError && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {enhanceError}
        </div>
      )}

      <div className="mt-6 flex gap-1 overflow-x-auto border-b border-slate-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.id
                ? "border-b-2 border-indigo-600 text-indigo-600"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "editor" && (
          <ResumeEditor
            resume={resume}
            language={language}
            onChange={setResume}
          />
        )}
        {tab === "preview" && (
          <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 shadow-sm">
            <ResumePreview resume={resume} language={language} />
          </div>
        )}
        {tab === "analysis" && matchAnalysis && (
          <div className="max-w-2xl">
            <MatchAnalysisPanel
              analysis={matchAnalysis}
              language={language}
              onEnhanceImprovements={() => applyEnhancements("improvements")}
              onEnhanceAts={() => applyEnhancements("ats")}
              enhancingFocus={enhancingFocus}
            />
          </div>
        )}
        {tab === "ats" && (
          <div className="mx-auto max-w-3xl">
            <div className="mb-4 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
              {pageLabels.atsPreviewNote}
            </div>
            <div className="rounded-xl border border-slate-200 bg-white font-mono text-sm shadow-sm">
              <ResumePreview resume={resume} language={language} compact />
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="font-semibold text-slate-900">{pageLabels.exportOptions}</h3>
        <p className="mt-1 text-sm text-slate-600">
          {pageLabels.exportDescription}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => exportResume("pdf")}>
            PDF
          </Button>
          <Button variant="outline" onClick={() => exportResume("docx")}>
            DOCX
          </Button>
          <Button variant="outline" onClick={() => exportResume("json")}>
            JSON
          </Button>
        </div>
      </div>
    </div>
  );
}
