import type { EnhanceFocus, MatchAnalysis, ResumeLanguage } from "@/types/resume";
import { getEditorLabels } from "@/lib/i18n/editor-labels";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Sparkles,
  Target,
  XCircle,
} from "lucide-react";

interface MatchAnalysisPanelProps {
  analysis: MatchAnalysis;
  language?: ResumeLanguage;
  onEnhanceImprovements?: () => void;
  onEnhanceAts?: () => void;
  enhancingFocus?: EnhanceFocus | null;
}

export function MatchAnalysisPanel({
  analysis,
  language = "en",
  onEnhanceImprovements,
  onEnhanceAts,
  enhancingFocus = null,
}: MatchAnalysisPanelProps) {
  const labels = getEditorLabels(language);
  const isEnhancingImprovements = enhancingFocus === "improvements";
  const isEnhancingAts = enhancingFocus === "ats";
  const isEnhancing = enhancingFocus !== null;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-indigo-600" />
            {labels.matchScore}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-4">
            <span className="text-4xl font-bold text-slate-900">
              {analysis.matchScore}%
            </span>
            <div className="flex-1 pb-2">
              <Progress value={analysis.matchScore} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {labels.matchingSkills}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {analysis.matchingSkills.length > 0 ? (
              analysis.matchingSkills.map((skill) => (
                <Badge key={skill} variant="success">
                  {skill}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-slate-500">{labels.noSkillMatches}</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <XCircle className="h-4 w-4 text-red-500" />
            {labels.missingSkills}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {analysis.missingSkills.length > 0 ? (
              analysis.missingSkills.map((skill) => (
                <Badge key={skill} variant="destructive">
                  {skill}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-slate-500">{labels.allSkillsCovered}</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-base">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            {labels.improvementSuggestions}
          </CardTitle>
          {onEnhanceImprovements && (
            <Button
              size="sm"
              onClick={onEnhanceImprovements}
              disabled={isEnhancing}
            >
              {isEnhancingImprovements ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {labels.enhancing}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {labels.applyImprovements}
                </>
              )}
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {analysis.improvementSuggestions.map((suggestion, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                {suggestion}
              </li>
            ))}
          </ul>
          {onEnhanceImprovements && (
            <p className="mt-4 text-xs text-slate-500">
              {labels.improvementsHint}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-base">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            {labels.atsFeedback}
          </CardTitle>
          {onEnhanceAts && (
            <Button
              size="sm"
              onClick={onEnhanceAts}
              disabled={isEnhancing}
            >
              {isEnhancingAts ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {labels.optimizing}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {labels.applyAtsFixes}
                </>
              )}
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {analysis.atsFeedback.map((feedback, i) => (
              <li key={i} className="text-sm text-slate-600">
                {feedback}
              </li>
            ))}
          </ul>
          {analysis.keywordCoverage.some((entry) => !entry.present) && (
            <div className="mt-4">
              <p className="text-xs font-medium uppercase text-slate-500">
                {labels.missingAtsKeywords}
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {analysis.keywordCoverage
                  .filter((entry) => !entry.present)
                  .slice(0, 12)
                  .map((entry) => (
                    <Badge key={entry.keyword} variant="outline">
                      {entry.keyword}
                    </Badge>
                  ))}
              </div>
            </div>
          )}
          {onEnhanceAts && (
            <p className="mt-4 text-xs text-slate-500">
              {labels.atsHint}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
