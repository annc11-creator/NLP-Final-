import { chunkText } from "@/lib/analysis/chunking";
import { rankChunksBySimilarity } from "@/lib/analysis/retrieval";
import type { DetailedCompanyAnalysis } from "@/lib/analysis/types";
import type { LlmClient } from "@/lib/openai/client";

const MAX_DETAIL_CHUNKS = 18;
const TOP_MATCHES = 6;

function fallbackDeepAnalysis(company: string, summary: string, snippets: string[]): DetailedCompanyAnalysis {
  const joined = `${summary}\n${snippets.join("\n")}`.toLowerCase();
  const positiveHits = (joined.match(/beat|growth|strong|upside|improve|record|surge|upgrade|positive/g) ?? [])
    .length;
  const negativeHits =
    (joined.match(/risk|downside|decline|weak|miss|pressure|drop|cut|negative|concern/g) ?? []).length;
  const rawScore = positiveHits - negativeHits;
  const sentimentScore = Math.max(-1, Math.min(1, rawScore / 6));
  const sentimentLabel = sentimentScore > 0.15 ? "positive" : sentimentScore < -0.15 ? "negative" : "neutral";

  return {
    company,
    verdict:
      "Deep LLM analysis temporarily unavailable. Returned a heuristic estimate from retrieved evidence. Retry for full model-backed analysis.",
    sentimentLabel,
    sentimentScore,
    confidence: 0.45,
    opportunities: sentimentScore >= 0 ? ["Potential upside signals detected in recent context"] : [],
    risks: sentimentScore <= 0 ? ["Potential downside signals detected in recent context"] : [],
    keyTakeaways: [
      "Fallback mode was used due to model or embedding failure.",
      `Computed sentiment is ${sentimentLabel} from local evidence patterns.`,
    ],
    retrievedChunks: snippets.map((excerpt, index) => ({
      id: `fallback-${index}`,
      excerpt,
      score: 0,
    })),
  };
}

export async function analyzeCompanyDetail(options: {
  company: string;
  summary: string;
  text: string;
  llm: LlmClient;
}): Promise<DetailedCompanyAnalysis> {
  const chunks = chunkText(options.text).filter((chunk) => chunk.content.length > 40);
  const companyChunks = chunks.filter((chunk) =>
    chunk.content.toLowerCase().includes(options.company.toLowerCase()),
  );
  const candidateChunks = (companyChunks.length > 0 ? companyChunks : chunks).slice(0, MAX_DETAIL_CHUNKS);

  let retrievedChunks = candidateChunks.slice(0, TOP_MATCHES).map((chunk) => ({
    id: chunk.id,
    excerpt: chunk.content,
    score: 0,
  }));

  try {
    const embeddings = await options.llm.embedTexts([
      `Detailed sentiment and financial impact analysis for ${options.company}`,
      ...candidateChunks.map((chunk) => chunk.content),
    ]);

    const [queryEmbedding, ...chunkEmbeddings] = embeddings;
    retrievedChunks = rankChunksBySimilarity(queryEmbedding, chunkEmbeddings, candidateChunks, TOP_MATCHES);
  } catch {
    return fallbackDeepAnalysis(
      options.company,
      options.summary,
      retrievedChunks.map((chunk) => chunk.excerpt),
    );
  }

  let draft;

  try {
    draft = await options.llm.analyzeCompany({
      company: options.company,
      summary: options.summary,
      contexts: retrievedChunks,
    });
  } catch {
    return fallbackDeepAnalysis(
      options.company,
      options.summary,
      retrievedChunks.map((chunk) => chunk.excerpt),
    );
  }

  return {
    company: options.company,
    verdict: draft.verdict,
    sentimentLabel: draft.sentimentLabel,
    sentimentScore: draft.sentimentScore,
    confidence: draft.confidence,
    opportunities: draft.opportunities,
    risks: draft.risks,
    keyTakeaways: draft.keyTakeaways,
    retrievedChunks,
  };
}
