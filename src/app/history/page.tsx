"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { useLocale } from "@/lib/i18n/locale-context";

interface ResumeSummary {
  id: string;
  title: string;
  jobTitle: string | null;
  companyName: string | null;
  language: string;
  template: string;
  matchScore: number | null;
  createdAt: string;
}

export default function HistoryPage() {
  const { labels } = useLocale();
  const t = labels.history;
  const [resumes, setResumes] = useState<ResumeSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = () => {
    fetch("/api/resume/generate")
      .then((res) => res.json())
      .then((data: { resumes: ResumeSummary[] }) => {
        setResumes(data.resumes ?? []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const deleteResume = async (id: string) => {
    if (!confirm(t.deleteConfirm)) return;
    await fetch(`/api/resume/${id}`, { method: "DELETE" });
    setResumes((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-slate-900">{t.title}</h1>
      <p className="mt-1 text-slate-600">{t.subtitle}</p>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>{t.savedResumes}</CardTitle>
          <CardDescription>
            {resumes.length}{" "}
            {resumes.length === 1 ? t.savedCount : t.savedCountPlural}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
          ) : resumes.length === 0 ? (
            <div className="py-12 text-center">
              <FileText className="mx-auto h-12 w-12 text-slate-300" />
              <p className="mt-4 text-slate-600">{t.noSaved}</p>
              <Link href="/generate" className="mt-4 inline-block">
                <Button>{t.generateResume}</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {resumes.map((resume) => (
                <div
                  key={resume.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 p-4"
                >
                  <Link href={`/resume/${resume.id}`} className="flex-1">
                    <p className="font-medium text-slate-900">{resume.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                      <span>{formatDate(new Date(resume.createdAt))}</span>
                      {resume.jobTitle && <span>• {resume.jobTitle}</span>}
                      <Badge variant="outline">{resume.language.toUpperCase()}</Badge>
                      <Badge variant="outline">{resume.template}</Badge>
                    </div>
                  </Link>
                  <div className="flex items-center gap-3">
                    {resume.matchScore !== null && (
                      <Badge
                        variant={
                          resume.matchScore >= 80
                            ? "success"
                            : resume.matchScore >= 60
                              ? "warning"
                              : "destructive"
                        }
                      >
                        {resume.matchScore}%
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteResume(resume.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
