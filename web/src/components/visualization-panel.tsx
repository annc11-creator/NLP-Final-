import type { VisualizationPayload } from "@/lib/analysis/types";

interface VisualizationPanelProps {
  visualizations: VisualizationPayload;
}

function scoreToPercent(score: number): number {
  return Math.round(((Math.max(-1, Math.min(1, score)) + 1) / 2) * 100);
}

export function VisualizationPanel({ visualizations }: VisualizationPanelProps) {
  const maxMentions = Math.max(1, ...visualizations.mentionFrequency.map((entry) => entry.mentions));

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Visualizations</h2>

      <section className="mt-4 space-y-3">
        <h3 className="text-sm font-medium text-slate-800">Per-company sentiment</h3>
        {visualizations.sentimentBars.map((row) => {
          const width = scoreToPercent(row.score);
          const barColor =
            row.label === "positive" ? "bg-emerald-500" : row.label === "negative" ? "bg-rose-500" : "bg-slate-500";

          return (
            <div key={row.company} className="space-y-1">
              <div className="flex justify-between text-xs text-slate-700">
                <span>{row.company}</span>
                <span>
                  {row.label} ({row.score.toFixed(2)})
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full rounded-full ${barColor}`} style={{ width: `${width}%` }} />
              </div>
            </div>
          );
        })}
      </section>

      <section className="mt-6 space-y-3">
        <h3 className="text-sm font-medium text-slate-800">Mention frequency</h3>
        {visualizations.mentionFrequency.map((row) => {
          const width = Math.round((row.mentions / maxMentions) * 100);

          return (
            <div key={row.company} className="space-y-1">
              <div className="flex justify-between text-xs text-slate-700">
                <span>{row.company}</span>
                <span>{row.mentions}</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-sky-500" style={{ width: `${width}%` }} />
              </div>
            </div>
          );
        })}
      </section>

      <section className="mt-6 space-y-2">
        <h3 className="text-sm font-medium text-slate-800">Keyword map</h3>
        <div className="flex flex-wrap gap-2">
          {visualizations.keywordCloud.map((entry) => (
            <span
              key={entry.term}
              className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700"
              style={{ fontSize: `${Math.max(11, Math.min(18, 10 + entry.weight * 0.45))}px` }}
            >
              {entry.term}
            </span>
          ))}
        </div>
      </section>
    </article>
  );
}
