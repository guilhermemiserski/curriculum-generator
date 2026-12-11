"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  History,
  Sparkles,
  TrendingUp,
} from "lucide-react";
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
  matchScore: number | null;
  createdAt: string;
}

export default function DashboardPage() {
  const { labels } = useLocale();
  const t = labels.dashboard;
  const [resumes, setResumes] = useState<ResumeSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/resume/generate")
      .then((res) => res.json())
      .then((data: { resumes: ResumeSummary[] }) => {
        setResumes(data.resumes ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const avgScore =
    resumes.length > 0
      ? Math.round(
          resumes.reduce((acc, r) => acc + (r.matchScore ?? 0), 0) /
            resumes.length,
        )
      : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.title}</h1>
          <p className="mt-1 text-slate-600">{t.subtitle}</p>
        </div>
        <Link href="/generate">
          <Button>
            <Sparkles className="h-4 w-4" />
            {t.newResume}
          </Button>
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{t.totalResumes}</CardDescription>
            <CardTitle className="text-3xl">{resumes.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{t.avgMatchScore}</CardDescription>
            <CardTitle className="text-3xl text-indigo-600">
              {avgScore > 0 ? `${avgScore}%` : "—"}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{t.applicationsReady}</CardDescription>
            <CardTitle className="text-3xl">{resumes.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              {t.recentResumes}
            </CardTitle>
            <CardDescription>{t.recentDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-slate-500">{t.loading}</p>
            ) : resumes.length === 0 ? (
              <div className="py-12 text-center">
                <FileText className="mx-auto h-12 w-12 text-slate-300" />
                <p className="mt-4 text-slate-600">{t.noResumes}</p>
                <Link href="/generate" className="mt-4 inline-block">
                  <Button variant="outline" size="sm">
                    {t.createFirst}
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {resumes.slice(0, 5).map((resume) => (
                  <Link
                    key={resume.id}
                    href={`/resume/${resume.id}`}
                    className="flex items-center justify-between rounded-lg border border-slate-200 p-4 transition-colors hover:bg-slate-50"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{resume.title}</p>
                      <p className="text-sm text-slate-500">
                        {formatDate(new Date(resume.createdAt))}
                      </p>
                    </div>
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
                          {resume.matchScore}% {t.match}
                        </Badge>
                      )}
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              {t.quickActions}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/generate" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Sparkles className="h-4 w-4" />
                {t.generateNew}
              </Button>
            </Link>
            <Link href="/history" className="block">
              <Button variant="outline" className="w-full justify-start">
                <History className="h-4 w-4" />
                {t.viewHistory}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
