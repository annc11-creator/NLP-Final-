import OpenAI from "openai";

import {
  companyDetailDraftSchema,
  documentAnalysisDraftSchema,
  parseJsonObject,
} from "@/lib/analysis/schemas";
import type {
  CompanyDetailDraft,
  DetailedCompanyAnalysis,
  DocumentLlmDraft,
  RetrievedChunk,
} from "@/lib/analysis/types";

export interface LlmClient {
  analyzeDocument(input: { filename: string; text: string }): Promise<DocumentLlmDraft>;
  embedTexts(texts: string[]): Promise<number[][]>;
  analyzeCompany(input: {
    company: string;
    summary: string;
    contexts: RetrievedChunk[];
  }): Promise<CompanyDetailDraft>;
}

function requireEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function createOpenAiClient(): OpenAI {
  return new OpenAI({ apiKey: requireEnv("OPENAI_API_KEY") });
}

export function createLlmClient(): LlmClient {
  const client = createOpenAiClient();
  const analysisModel = process.env.OPENAI_ANALYSIS_MODEL ?? "gpt-4.1-mini";
  const embeddingModel = process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small";

  return {
    async analyzeDocument({ filename, text }) {
      const completion = await client.chat.completions.create({
        model: analysisModel,
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are a finance document analyst. Return JSON only. Classify the uploaded text as financial_report, news, or discussion. Extract only companies explicitly mentioned. For each company, assign a company-specific sentiment label and score from -1 to 1 based on what the text says about that specific firm, not the overall article. Keep evidence snippets short and verbatim. Keep keywords concise.",
          },
          {
            role: "user",
            content: [
              `Filename: ${filename}`,
              "Return JSON with fields:",
              "sourceType, sourceConfidence, summary, overallSentimentLabel, overallSentimentScore, globalKeywords, companies[].",
              "Each company must include: name, sentimentLabel, sentimentScore, reasoning, keywords, evidenceSnippets.",
              "Text:",
              text,
            ].join("\n\n"),
          },
        ],
      });

      const message = completion.choices[0]?.message.content ?? "{}";
      return parseJsonObject(message, documentAnalysisDraftSchema);
    },

    async embedTexts(texts) {
      const response = await client.embeddings.create({
        model: embeddingModel,
        input: texts,
      });

      return response.data.map((item) => item.embedding);
    },

    async analyzeCompany({ company, summary, contexts }) {
      const completion = await client.chat.completions.create({
        model: analysisModel,
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are a finance research analyst. Return JSON only. Base your answer strictly on the retrieved context. If evidence is mixed, explain why and score accordingly.",
          },
          {
            role: "user",
            content: [
              `Company: ${company}`,
              `Existing summary: ${summary}`,
              "Retrieved evidence snippets:",
              ...contexts.map(
                (context, index) => `Context ${index + 1} (score ${context.score.toFixed(3)}): ${context.excerpt}`,
              ),
              "Return JSON with fields: verdict, sentimentLabel, sentimentScore, confidence, opportunities, risks, keyTakeaways.",
            ].join("\n\n"),
          },
        ],
      });

      const message = completion.choices[0]?.message.content ?? "{}";
      return parseJsonObject(message, companyDetailDraftSchema);
    },
  };
}
