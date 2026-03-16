import { NextResponse } from "next/server";

import { analyzeDocument } from "@/lib/analysis/document";
import { createLlmClient } from "@/lib/openai/client";
import { extractTextFromFile } from "@/lib/server/extract-text";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "A PDF or TXT file is required." }, { status: 400 });
    }

    const text = await extractTextFromFile(file);
    const result = await analyzeDocument({
      filename: file.name,
      text,
      llm: createLlmClient(),
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Analysis failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
