import type { CompanyAnalysis } from "@/lib/analysis/types";

interface CompanyListProps {
  companies: CompanyAnalysis[];
  deepAnalyzingCompany: string | null;
  onDeepAnalyze: (companyName: string) => void;
}

export function CompanyList({ companies, deepAnalyzingCompany, onDeepAnalyze }: CompanyListProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Companies</h2>
      <div className="mt-4 space-y-4">
        {companies.map((company) => (
          <div key={company.name} className="rounded-lg border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">{company.name}</h3>
                <p className="text-sm text-slate-600">
                  {company.sentimentLabel} ({company.sentimentScore.toFixed(2)}) · mentions {company.mentionCount}
                </p>
              </div>
              <button
                aria-busy={deepAnalyzingCompany === company.name}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={Boolean(deepAnalyzingCompany)}
                onClick={() => onDeepAnalyze(company.name)}
                type="button"
              >
                {deepAnalyzingCompany === company.name ? "Analyzing..." : "Deep analysis"}
              </button>
            </div>
            <p className="mt-3 text-sm text-slate-700">{company.reasoning}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {company.keywords.map((keyword) => (
                <span key={keyword} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
