"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResumeComparison } from "@/components/resume/resume-comparison";
import type { GeneratedResume } from "@/types/resume";

export default function ComparePage() {
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [original, setOriginal] = useState<GeneratedResume | null>(null);
  const [optimized, setOptimized] = useState<GeneratedResume | null>(null);

  const loadData = useCallback(async () => {
    const response = await fetch(`/api/resume/${id}`);
    const data = await response.json();
    if (response.ok) {
      setOriginal(data.originalResume);
      setOptimized(data.generatedResume);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!original || !optimized) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-slate-600">Comparison data not available</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href={`/resume/${id}`}>
        <Button variant="ghost" size="sm" className="mb-4">
          <ArrowLeft className="h-4 w-4" />
          Back to Resume
        </Button>
      </Link>
      <h1 className="text-2xl font-bold text-slate-900">Version Comparison</h1>
      <p className="mt-1 text-slate-600">
        Side-by-side view of your original and AI-optimized resume.
      </p>
      <div className="mt-8">
        <ResumeComparison original={original} optimized={optimized} />
      </div>
    </div>
  );
}
