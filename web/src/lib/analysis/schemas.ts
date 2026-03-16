import { z } from "zod";

import { normalizeLlmJson } from "@/lib/analysis/normalize";

export const sentimentLabelSchema = z.enum(["positive", "negative", "neutral"]);
export const sourceTypeSchema = z.enum(["financial_report", "news", "discussion"]);

export const companyDraftSchema = z.object({
  name: z.string().min(1),
  sentimentLabel: sentimentLabelSchema,
  sentimentScore: z.number().min(-1).max(1),
  reasoning: z.string().min(1),
  keywords: z.array(z.string().min(1)).max(8).optional().default([]),
  evidenceSnippets: z.array(z.string().min(1)).max(3).optional().default([]),
});

export const documentAnalysisDraftSchema = z.object({
  sourceType: sourceTypeSchema,
  sourceConfidence: z.number().min(0).max(1),
  summary: z.string().min(1),
  overallSentimentLabel: sentimentLabelSchema,
  overallSentimentScore: z.number().min(-1).max(1),
  globalKeywords: z.array(z.string().min(1)).max(15).optional().default([]),
  companies: z.array(companyDraftSchema).min(1).max(20),
});

export const companyDetailDraftSchema = z.object({
  verdict: z.string().min(1),
  sentimentLabel: sentimentLabelSchema,
  sentimentScore: z.number().min(-1).max(1),
  confidence: z.number().min(0).max(1),
  opportunities: z.array(z.string().min(1)).max(6),
  risks: z.array(z.string().min(1)).max(6),
  keyTakeaways: z.array(z.string().min(1)).max(6),
});

export function parseJsonObject<T>(raw: string, schema: z.ZodSchema<T>): T {
  const normalized = raw.trim();
  const start = normalized.indexOf("{");
  const end = normalized.lastIndexOf("}");

  if (start === -1 || end === -1 || end < start) {
    throw new Error("LLM did not return a JSON object.");
  }

  const parsed = JSON.parse(normalized.slice(start, end + 1));
  return schema.parse(normalizeLlmJson(parsed));
}
