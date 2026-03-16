import { NextResponse } from "next/server";
import { z } from "zod";

import { analyzeCompanyDetail } from "@/lib/analysis/detail";
import { createLlmClient } from "@/lib/openai/client";

export const runtime = "nodejs";
export const maxDuration = 30;

const requestSchema = z.object({
  company: z.string().min(1),
  summary: z.string().min(1),
  text: z.string().min(80),
});

export async function POST(request: Request) {
  try {
    const payload = requestSchema.parse(await request.json());
    const result = await analyzeCompanyDetail({
      company: payload.company,
      summary: payload.summary,
      text: payload.text,
      llm: createLlmClient(),
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Detailed analysis failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
