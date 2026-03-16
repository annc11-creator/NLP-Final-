import type { SentimentLabel, SourceType } from "@/lib/analysis/types";

const SENTIMENT_MAP: Record<string, SentimentLabel> = {
  bull: "positive",
  bullish: "positive",
  good: "positive",
  positive: "positive",
  up: "positive",
  bearish: "negative",
  bad: "negative",
  down: "negative",
  negative: "negative",
  mixed: "neutral",
  neutral: "neutral",
  flat: "neutral",
};

const SOURCE_MAP: Record<string, SourceType> = {
  filing: "financial_report",
  financial: "financial_report",
  financial_report: "financial_report",
  financialreport: "financial_report",
  report: "financial_report",
  article: "news",
  finance_news: "news",
  financenews: "news",
  market_news: "news",
  marketnews: "news",
  news: "news",
  post: "discussion",
  discussion: "discussion",
  forum: "discussion",
  forumthread: "discussion",
  thread: "discussion",
};

export function normalizeSentimentLabel(value: unknown): SentimentLabel {
  const normalized = String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");

  return SENTIMENT_MAP[normalized] ?? "neutral";
}

export function normalizeSourceType(value: unknown): SourceType {
  const normalized = String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z_]/g, "");

  return SOURCE_MAP[normalized] ?? "news";
}

export function normalizeNumber(value: unknown, fallback: number, min: number, max: number): number {
  const parsed = typeof value === "number" ? value : Number.parseFloat(String(value ?? ""));

  if (!Number.isFinite(parsed)) {
    return fallback;
  }

  return Math.max(min, Math.min(max, parsed));
}

function normalizeKey(key: string): string {
  if (key.endsWith("_")) {
    return key.slice(0, -1);
  }

  return key;
}

export function normalizeLlmJson(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeLlmJson(item));
  }

  if (value && typeof value === "object") {
    const source = value as Record<string, unknown>;
    const normalizedObject: Record<string, unknown> = {};

    for (const [rawKey, rawValue] of Object.entries(source)) {
      const key = normalizeKey(rawKey);
      normalizedObject[key] = normalizeLlmJson(rawValue);
    }

    if ("sentimentLabel" in normalizedObject) {
      normalizedObject.sentimentLabel = normalizeSentimentLabel(normalizedObject.sentimentLabel);
    }

    if ("overallSentimentLabel" in normalizedObject) {
      normalizedObject.overallSentimentLabel = normalizeSentimentLabel(normalizedObject.overallSentimentLabel);
    }

    if ("sourceType" in normalizedObject) {
      normalizedObject.sourceType = normalizeSourceType(normalizedObject.sourceType);
    }

    if ("sourceConfidence" in normalizedObject) {
      normalizedObject.sourceConfidence = normalizeNumber(normalizedObject.sourceConfidence, 0.65, 0, 1);
    }

    if ("overallSentimentScore" in normalizedObject) {
      normalizedObject.overallSentimentScore = normalizeNumber(normalizedObject.overallSentimentScore, 0, -1, 1);
    }

    if ("sentimentScore" in normalizedObject) {
      normalizedObject.sentimentScore = normalizeNumber(normalizedObject.sentimentScore, 0, -1, 1);
    }

    if ("confidence" in normalizedObject) {
      normalizedObject.confidence = normalizeNumber(normalizedObject.confidence, 0.6, 0, 1);
    }

    return normalizedObject;
  }

  return value;
}
