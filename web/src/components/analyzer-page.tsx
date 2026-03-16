"use client";

import { useState } from "react";

import { CompanyList } from "@/components/company-list";
import { DetailedAnalysisPanel } from "@/components/detailed-analysis-panel";
import { RawDebugPanel } from "@/components/raw-debug-panel";
import { SummaryCard } from "@/components/summary-card";
import { VisualizationPanel } from "@/components/visualization-panel";
import type { DetailedCompanyAnalysis, DocumentAnalysis } from "@/lib/analysis/types";

interface ErrorState {
  message: string;
}

export function AnalyzerPage() {
  const [analysis, setAnalysis] = useState<DocumentAnalysis | null>(null);
  const [detail, setDetail] = useState<DetailedCompanyAnalysis | null>(null);
  const [analyzeRaw, setAnalyzeRaw] = useState<unknown>(null);
  const [detailRaw, setDetailRaw] = useState<unknown>(null);
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [deepAnalyzingCompany, setDeepAnalyzingCompany] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<ErrorState | null>(null);

  async function handleAnalyze(formData: FormData) {
    setIsAnalyzing(true);
    setError(null);
    setDetail(null);
    setSelectedCompany(null);
    setDeepAnalyzingCompany(null);
    setStatusMessage("Analyzing uploaded document...");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as DocumentAnalysis | { error: string };
      setAnalyzeRaw(payload);

      if (!response.ok || "error" in payload) {
        setAnalysis(null);
        setError({ message: "error" in payload ? payload.error : "Analysis failed." });
        setStatusMessage(null);
        return;
      }

      setAnalysis(payload);
      setStatusMessage("Document analysis completed. Select a company for deep analysis.");
    } catch {
      setError({ message: "Network error while analyzing document." });
      setStatusMessage(null);
    } finally {
      setIsAnalyzing(false);
    }
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isAnalyzing) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    void handleAnalyze(formData);
  }

  async function fetchCompanyDetail(company: string) {
    if (!analysis) {
      return;
    }

    if (deepAnalyzingCompany) {
      return;
    }

    setSelectedCompany(company);
    setDetail(null);
    setError(null);
    setDeepAnalyzingCompany(company);
    setStatusMessage(`Running deep analysis for ${company}...`);

    try {
      const response = await fetch("/api/company-analysis", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          company,
          summary: analysis.summary,
          text: analysis.analysisContext.text,
        }),
      });

      const payload = (await response.json()) as DetailedCompanyAnalysis | { error: string };
      setDetailRaw(payload);

      if (!response.ok || "error" in payload) {
        setError({ message: "error" in payload ? payload.error : "Detailed analysis failed." });
        setStatusMessage(null);
        return;
      }

      setDetail(payload);
      setStatusMessage(`Deep analysis completed for ${company}.`);
    } catch {
      setError({ message: "Network error while running deep analysis." });
      setStatusMessage(null);
    } finally {
      setDeepAnalyzingCompany(null);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-6 py-10">
      <section className="space-y-3">
        <h1 className="text-3xl font-semibold text-slate-900">Finance document analyzer</h1>
        <p className="max-w-3xl text-sm text-slate-600">
          Upload a PDF or TXT finance document. The app classifies the source, extracts mentioned companies,
          scores sentiment per company, and supports deeper RAG analysis on click.
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          <input
            accept=".pdf,.txt"
            className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            name="file"
            disabled={isAnalyzing || Boolean(deepAnalyzingCompany)}
            required
            type="file"
          />
          <button
            aria-busy={isAnalyzing}
            className="w-fit rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isAnalyzing || Boolean(deepAnalyzingCompany)}
            type="submit"
          >
            {isAnalyzing ? "Analyzing document..." : "Analyze document"}
          </button>
        </form>
        {statusMessage ? <p className="mt-3 text-sm text-sky-700">{statusMessage}</p> : null}
        {error ? <p className="mt-3 text-sm text-red-600">{error.message}</p> : null}
      </section>

      {analysis ? (
        <section className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
          <div className="space-y-6">
            <SummaryCard analysis={analysis} />

            <CompanyList
              companies={analysis.companies}
              deepAnalyzingCompany={deepAnalyzingCompany}
              onDeepAnalyze={fetchCompanyDetail}
            />
          </div>

          <aside className="space-y-6">
            <VisualizationPanel visualizations={analysis.visualizations} />
            <DetailedAnalysisPanel
              detail={detail}
              isPending={Boolean(deepAnalyzingCompany)}
              loadingCompany={deepAnalyzingCompany}
              selectedCompany={selectedCompany}
            />
            <RawDebugPanel analyzeRaw={analyzeRaw} detailRaw={detailRaw} />
          </aside>
        </section>
      ) : null}
    </main>
  );
}
