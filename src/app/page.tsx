"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  FileCheck,
  FileText,
  Shield,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/lib/i18n/locale-context";

const FEATURE_ICONS = [
  FileText,
  Target,
  Shield,
  BarChart3,
  FileCheck,
  Zap,
] as const;

export default function LandingPage() {
  const { labels } = useLocale();
  const t = labels.landing;

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-indigo-50/80 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-3xl text-center animate-fade-in">
            <Badge className="mb-4 max-w-full whitespace-normal text-center text-xs sm:mb-6 sm:text-sm">
              {t.badge}
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl md:text-5xl lg:text-6xl">
              {t.heroTitle}
              <span className="mt-1 block text-indigo-600 sm:mt-0">
                {t.heroHighlight}
              </span>
            </h1>
            <p className="mt-4 text-base text-slate-600 sm:mt-6 sm:text-lg">
              {t.heroDescription}
            </p>
            <div className="mt-8 flex w-full flex-col items-stretch gap-3 sm:mt-10 sm:flex-row sm:items-center sm:justify-center sm:gap-4">
              <Link href="/register" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto">
                  <Sparkles className="h-5 w-5" />
                  {t.generateCta}
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/login?redirect=/dashboard" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  {t.dashboardCta}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white py-10 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
            {t.stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-bold text-indigo-600">{stat.value}</p>
                <p className="mt-1 text-sm text-slate-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900">
              {t.featuresTitle}
            </h2>
            <p className="mt-4 text-slate-600">{t.featuresSubtitle}</p>
          </div>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {t.features.map((feature, index) => {
              const Icon = FEATURE_ICONS[index];
              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                    <Icon className="h-5 w-5 text-indigo-600" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">
                {t.howItWorksTitle}
              </h2>
              <p className="mt-4 text-slate-600">{t.howItWorksSubtitle}</p>
              <ol className="mt-8 space-y-4">
                {t.steps.map((step, i) => (
                  <li key={step} className="flex items-start gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="pt-1 text-slate-700">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-8">
              <div className="space-y-4">
                <div className="rounded-lg bg-white p-4 shadow-sm">
                  <p className="text-xs font-medium uppercase text-slate-500">
                    {t.before}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">{t.beforeExample}</p>
                </div>
                <div className="flex justify-center">
                  <ArrowRight className="h-5 w-5 text-indigo-500" />
                </div>
                <div className="rounded-lg border-2 border-indigo-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-medium uppercase text-indigo-600">
                    {t.after}
                  </p>
                  <p className="mt-2 text-sm text-slate-700">{t.afterExample}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-slate-900">{t.ctaTitle}</h2>
          <p className="mt-4 text-slate-600">{t.ctaSubtitle}</p>
          <Link href="/register" className="mt-8 inline-block">
            <Button size="lg">
              {t.ctaButton}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-slate-500 sm:px-6 lg:px-8">
          {t.footer}
        </div>
      </footer>
    </div>
  );
}
