"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Plus,
  Trash2,
  Video,
  Loader2,
  SlidersHorizontal,
  BarChart3,
  AlertCircle,
  Gauge,
} from "lucide-react";

interface CustomCriterion {
  id: string;
  name: string;
  description: string;
}

interface CriterionResult {
  name: string;
  score: number;
}

interface AnalysisResult {
  severity: number;
  criteria: CriterionResult[];
}

// Severity: higher is worse (0 = good, 100 = bad)
function severityColor(severity: number): string {
  if (severity >= 70) return "text-red-500";
  if (severity >= 40) return "text-amber-500";
  return "text-emerald-500";
}

function severityBarColor(severity: number): string {
  if (severity >= 70) return "[&>div]:bg-red-500";
  if (severity >= 40) return "[&>div]:bg-amber-500";
  return "[&>div]:bg-emerald-500";
}

function severityCardColor(severity: number): string {
  if (severity >= 70) return "border-red-500/50 bg-red-500/5";
  if (severity >= 40) return "border-amber-500/50 bg-amber-500/5";
  return "border-emerald-500/50 bg-emerald-500/5";
}

function severityLabel(severity: number): { label: string; variant: "default" | "secondary" | "destructive" | "outline" } {
  if (severity >= 70) return { label: "High Severity", variant: "destructive" };
  if (severity >= 40) return { label: "Moderate", variant: "secondary" };
  return { label: "Low Severity", variant: "default" };
}

export default function Home() {
  const [videoUrl, setVideoUrl] = useState("");
  const [customCriteria, setCustomCriteria] = useState<CustomCriterion[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function addCriterion() {
    setCustomCriteria((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: "", description: "" },
    ]);
  }

  function removeCriterion(id: string) {
    setCustomCriteria((prev) => prev.filter((c) => c.id !== id));
  }

  function updateCriterion(id: string, field: "name" | "description", value: string) {
    setCustomCriteria((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  }

  async function handleAnalyze() {
    if (!videoUrl.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    const validCriteria = customCriteria.filter(
      (c) => c.name.trim() && c.description.trim()
    );

    try {
      const res = await fetch("http://localhost:3001/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          video_url: videoUrl.trim(),
          custom_criteria: validCriteria.map((c) => ({
            name: c.name.trim(),
            description: c.description.trim(),
          })),
          ignore_criteria: [],
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || `Request failed with status ${res.status}`);
      }

      const data: AnalysisResult = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  const { label: sevLabel, variant: sevVariant } = result
    ? severityLabel(result.severity)
    : { label: "", variant: "default" as const };

  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-6 py-12 space-y-8">
        {/* Header */}
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <Video className="size-6 text-primary" strokeWidth={1.5} />
            <h1 className="text-2xl font-semibold tracking-tight">Mocra SDK Demo</h1>
          </div>
          <p className="text-muted-foreground text-sm pl-9">
            AI video observability — input an AI video and have it analyzed in real time.
          </p>
        </div>

        <Separator />

        {/* Video Input */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Video className="size-4 text-muted-foreground" strokeWidth={1.5} />
            <Label className="text-sm font-medium">Video URL</Label>
          </div>
          <Input
            placeholder="https://example.com/video.mp4"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            className="font-mono text-sm"
          />
        </div>

        {/* Custom Criteria */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="size-4 text-muted-foreground" strokeWidth={1.5} />
              <Label className="text-sm font-medium">Custom Criteria</Label>
              {customCriteria.length > 0 && (
                <Badge variant="secondary" className="text-xs font-normal">
                  {customCriteria.length}
                </Badge>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={addCriterion}
              className="gap-1.5 text-xs h-8"
            >
              <Plus className="size-3.5" />
              Add criterion
            </Button>
          </div>

          {customCriteria.length === 0 && (
            <p className="text-xs text-muted-foreground py-1">
              No custom criteria added. The default criteria will be used.
            </p>
          )}

          {customCriteria.length > 0 && (
            <div className="space-y-3">
              {customCriteria.map((criterion, index) => (
                <Card key={criterion.id} className="border-border">
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-1 space-y-2.5">
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">
                            Criterion {index + 1} — Name
                          </Label>
                          <Input
                            placeholder="e.g. Motion Blur"
                            value={criterion.name}
                            onChange={(e) =>
                              updateCriterion(criterion.id, "name", e.target.value)
                            }
                            className="h-8 text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">Description</Label>
                          <Input
                            placeholder="e.g. The video should not have excessive motion blur"
                            value={criterion.description}
                            onChange={(e) =>
                              updateCriterion(criterion.id, "description", e.target.value)
                            }
                            className="h-8 text-sm"
                          />
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeCriterion(criterion.id)}
                        className="size-8 mt-0.5 text-muted-foreground hover:text-destructive shrink-0"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Analyze Button */}
        <Button
          onClick={handleAnalyze}
          disabled={!videoUrl.trim() || loading}
          className="w-full gap-2"
          size="lg"
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Analyzing video…
            </>
          ) : (
            <>
              <BarChart3 className="size-4" strokeWidth={1.5} />
              Analyze video
            </>
          )}
        </Button>

        {/* Error */}
        {error && (
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="size-4 text-destructive mt-0.5 shrink-0" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-4">
            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gauge className="size-4 text-muted-foreground" strokeWidth={1.5} />
                <h2 className="text-sm font-medium">Analysis Results</h2>
              </div>
              <Badge variant={sevVariant}>{sevLabel}</Badge>
            </div>

            {/* Overall severity */}
            <Card className={severityCardColor(result.severity)}>
              <CardHeader className="pb-3 pt-4">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Overall Severity Score
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-4 space-y-2.5">
                <div className="flex items-end justify-between">
                  <span className={`text-4xl font-bold tabular-nums ${severityColor(result.severity)}`}>
                    {Math.round(result.severity)}
                  </span>
                  <span className="text-muted-foreground text-sm mb-1">/ 100</span>
                </div>
                <Progress
                  value={result.severity}
                  className={`h-1.5 bg-muted ${severityBarColor(result.severity)}`}
                />
              </CardContent>
            </Card>

            {/* Per-criterion scores */}
            {result.criteria.length > 0 && (
              <div className="space-y-2.5">
                {result.criteria.map((criterion) => (
                  <Card key={criterion.name}>
                    <CardContent className="pt-4 pb-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{criterion.name}</span>
                        <span className={`text-sm font-semibold tabular-nums ${severityColor(criterion.score)}`}>
                          {Math.round(criterion.score)}<span className="text-muted-foreground font-normal">/100</span>
                        </span>
                      </div>
                      <Progress
                        value={criterion.score}
                        className={`h-1 bg-muted ${severityBarColor(criterion.score)}`}
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
