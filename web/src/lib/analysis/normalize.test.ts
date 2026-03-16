import { describe, expect, it } from "vitest";

import { normalizeLlmJson, normalizeSentimentLabel, normalizeSourceType } from "@/lib/analysis/normalize";

describe("normalizeSentimentLabel", () => {
  it("maps common variants to supported labels", () => {
    expect(normalizeSentimentLabel("Positive")).toBe("positive");
    expect(normalizeSentimentLabel("bearish")).toBe("negative");
    expect(normalizeSentimentLabel("mixed")).toBe("neutral");
  });
});

describe("normalizeSourceType", () => {
  it("maps variants to source enums", () => {
    expect(normalizeSourceType("financial report")).toBe("financial_report");
    expect(normalizeSourceType("market_news")).toBe("news");
    expect(normalizeSourceType("forum thread")).toBe("discussion");
  });
});

describe("normalizeLlmJson", () => {
  it("normalizes keys with trailing underscores and sentiment text", () => {
    const normalized = normalizeLlmJson({
      sentimentLabel_: "Positive",
      sourceType: "financial report",
      sourceConfidence: "0.91",
      company: {
        sentimentLabel_: "bearish",
        sentimentScore: "-1.4",
      },
    }) as {
      sentimentLabel: string;
      sourceType: string;
      sourceConfidence: number;
      company: { sentimentLabel: string; sentimentScore: number };
    };

    expect(normalized.sentimentLabel).toBe("positive");
    expect(normalized.sourceType).toBe("financial_report");
    expect(normalized.sourceConfidence).toBeCloseTo(0.91, 5);
    expect(normalized.company.sentimentLabel).toBe("negative");
    expect(normalized.company.sentimentScore).toBe(-1);
  });
});
