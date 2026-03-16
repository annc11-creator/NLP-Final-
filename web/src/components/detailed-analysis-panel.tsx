import type { DetailedCompanyAnalysis } from "@/lib/analysis/types";

interface DetailedAnalysisPanelProps {
  detail: DetailedCompanyAnalysis | null;
  selectedCompany: string | null;
  isPending: boolean;
  loadingCompany: string | null;
}

export function DetailedAnalysisPanel({
  detail,
  selectedCompany,
  isPending,
  loadingCompany,
}: DetailedAnalysisPanelProps) {
  const showPlaceholder = !detail || selectedCompany !== detail.company;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Detailed analysis</h2>
      {showPlaceholder ? (
        <p className="mt-3 text-sm text-slate-600">
          {isPending && loadingCompany
            ? `Running deep analysis for ${loadingCompany}...`
            : "Select a company to run on-demand RAG analysis."}
        </p>
      ) : (
        <div className="mt-3 space-y-3 text-sm text-slate-700">
          <p>
            <span className="font-semibold text-slate-900">{detail.company}</span>: {detail.verdict}
          </p>
          <p>
            Sentiment: {detail.sentimentLabel} ({detail.sentimentScore.toFixed(2)}) · confidence {detail.confidence.toFixed(2)}
          </p>
          <div>
            <p className="font-medium text-slate-900">Key takeaways</p>
            <ul className="mt-2 list-disc pl-5">
              {detail.keyTakeaways.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-medium text-slate-900">Opportunities</p>
            <ul className="mt-2 list-disc pl-5">
              {detail.opportunities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-medium text-slate-900">Risks</p>
            <ul className="mt-2 list-disc pl-5">
              {detail.risks.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-medium text-slate-900">Top retrieved evidence</p>
            <ul className="mt-2 space-y-2">
              {detail.retrievedChunks.map((chunk) => (
                <li key={chunk.id} className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">score {chunk.score.toFixed(3)}</p>
                  <p>{chunk.excerpt}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </article>
  );
}
