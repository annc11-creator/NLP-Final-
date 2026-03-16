import { PDFParse } from "pdf-parse";

export async function extractTextFromFile(file: File): Promise<string> {
  const extension = file.name.split(".").pop()?.toLowerCase();
  const arrayBuffer = await file.arrayBuffer();

  if (extension === "txt") {
    return Buffer.from(arrayBuffer).toString("utf8");
  }

  if (extension === "pdf") {
    const parser = new PDFParse({ data: Buffer.from(arrayBuffer) });

    try {
      const parsed = await parser.getText();
      return parsed.text;
    } finally {
      await parser.destroy();
    }
  }

  throw new Error("Unsupported file type. Only PDF and TXT are allowed.");
}
