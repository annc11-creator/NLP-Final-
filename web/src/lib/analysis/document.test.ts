import { describe, expect, it } from "vitest";

import { analyzeDocument } from "@/lib/analysis/document";
import { analyzeCompanyDetail } from "@/lib/analysis/detail";
import type { LlmClient } from "@/lib/openai/client";

const sampleText = [
  "NVIDIA raised its data center revenue outlook after another strong quarter driven by AI demand.",
  "IBM, however, warned that consulting bookings remain soft and margins may tighten in the second half.",
  "Analysts said Cisco could benefit from enterprise network refresh demand, although short-term orders were mixed.",
].join("\n\n");

const fakeLlm: LlmClient = {
  async analyzeDocument() {
    return {
      sourceType: "news",
      sourceConfidence: 0.96,
      summary: "The article is positive for NVIDIA, mixed for Cisco, and negative for IBM.",
      overallSentimentLabel: "neutral",
      overallSentimentScore: 0.1,
      globalKeywords: ["ai", "demand", "margins", "bookings"],
      companies: [
        {
          name: "NVIDIA",
          sentimentLabel: "positive",
          sentimentScore: 0.82,
          reasoning: "The article highlights strong AI demand and improved revenue outlook.",
          keywords: ["ai", "revenue", "demand"],
          evidenceSnippets: [],
        },
        {
          name: "IBM",
          sentimentLabel: "negative",
          sentimentScore: -0.61,
          reasoning: "The article points to soft bookings and margin pressure.",
          keywords: ["bookings", "margins", "consulting"],
          evidenceSnippets: [],
        },
      ],
    };
  },
  async embedTexts(texts) {
    return texts.map((text, index) => {
      if (index === 0) {
        return [1, 0, 0];
      }

      if (text.includes("NVIDIA")) {
        return [0.9, 0.1, 0];
      }

      if (text.includes("IBM")) {
        return [0.2, 0.8, 0];
      }

      return [0.3, 0.3, 0.4];
    });
  },
  async analyzeCompany({ company, contexts }) {
    return {
      verdict: `${company} benefits from the strongest retrieved evidence in the selected context set of ${contexts.length} chunks.`,
      sentimentLabel: "positive",
      sentimentScore: 0.74,
      confidence: 0.81,
      opportunities: ["AI demand"],
      risks: ["Valuation"],
      keyTakeaways: ["Momentum remains strong"],
    };
  },
};

describe("analyzeDocument", () => {
  it("enriches company results with mention counts and evidence", async () => {
    const result = await analyzeDocument({
      filename: "sample.txt",
      text: sampleText,
      llm: fakeLlm,
    });

    expect(result.sourceType).toBe("news");
    expect(result.companies).toHaveLength(2);
    expect(result.companies[0].name).toBe("NVIDIA");
    expect(result.companies[0].mentionCount).toBe(1);
    expect(result.companies[0].evidenceSnippets[0]).toContain("NVIDIA");
    expect(result.visualizations.sentimentBars).toHaveLength(2);
    expect(result.analysisContext.chunks.length).toBeGreaterThan(0);
  });
});

describe("analyzeCompanyDetail", () => {
  it("retrieves the most relevant chunks and returns detailed analysis", async () => {
    const result = await analyzeCompanyDetail({
      company: "NVIDIA",
      summary: "Positive momentum for NVIDIA.",
      text: sampleText,
      llm: fakeLlm,
    });

    expect(result.company).toBe("NVIDIA");
    expect(result.sentimentLabel).toBe("positive");
    expect(result.retrievedChunks[0].excerpt).toContain("NVIDIA");
    expect(result.keyTakeaways).toContain("Momentum remains strong");
  });

  it("falls back gracefully when deep LLM step fails", async () => {
    const fallbackLlm: LlmClient = {
      ...fakeLlm,
      async analyzeCompany() {
        throw new Error("temporary upstream error");
      },
    };

    const result = await analyzeCompanyDetail({
      company: "NVIDIA",
      summary: "Positive momentum for NVIDIA.",
      text: sampleText,
      llm: fallbackLlm,
    });

    expect(result.verdict).toContain("heuristic");
    expect(result.retrievedChunks.length).toBeGreaterThan(0);
    expect(["positive", "negative", "neutral"]).toContain(result.sentimentLabel);
  });
});
