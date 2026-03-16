import type { DocumentAnalysis } from "@/lib/analysis/types";

interface SummaryCardProps {
  analysis: DocumentAnalysis;
}

export function SummaryCard({ analysis }: SummaryCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Analysis summary</h2>
      <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-slate-500">Source type</dt>
          <dd className="font-medium text-slate-900">{analysis.sourceType}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Confidence</dt>
          <dd className="font-medium text-slate-900">{analysis.sourceConfidence.toFixed(2)}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Overall sentiment</dt>
          <dd className="font-medium text-slate-900">
            {analysis.overallSentimentLabel} ({analysis.overallSentimentScore.toFixed(2)})
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-sm leading-6 text-slate-700">{analysis.summary}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {analysis.globalKeywords.map((keyword) => (
          <span key={keyword} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
            {keyword}
          </span>
        ))}
      </div>
    </article>
  );
}
