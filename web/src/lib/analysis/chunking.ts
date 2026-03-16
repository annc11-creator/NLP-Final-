import type { Chunk } from "@/lib/analysis/types";

interface ChunkOptions {
  maxChars?: number;
  overlapChars?: number;
}

export function normalizeText(text: string): string {
  return text.replace(/\r/g, "").replace(/\t/g, " ").replace(/\u0000/g, "").replace(/\n{3,}/g, "\n\n").trim();
}

export function chunkText(text: string, options: ChunkOptions = {}): Chunk[] {
  const maxChars = options.maxChars ?? 1600;
  const overlapChars = options.overlapChars ?? 220;
  const normalized = normalizeText(text);

  if (!normalized) {
    return [];
  }

  const paragraphs = normalized.split(/\n\n+/);
  const chunks: Chunk[] = [];
  let buffer = "";
  let cursor = 0;
  let chunkIndex = 0;

  for (const paragraph of paragraphs) {
    const candidate = buffer ? `${buffer}\n\n${paragraph}` : paragraph;

    if (candidate.length <= maxChars) {
      buffer = candidate;
      continue;
    }

    if (buffer) {
      const start = cursor;
      const end = start + buffer.length;
      chunks.push({ id: `chunk-${chunkIndex++}`, content: buffer, start, end });
      cursor = Math.max(0, end - overlapChars);
      buffer = paragraph;
      continue;
    }

    let paragraphCursor = 0;
    while (paragraphCursor < paragraph.length) {
      const slice = paragraph.slice(paragraphCursor, paragraphCursor + maxChars);
      const start = cursor + paragraphCursor;
      const end = start + slice.length;
      chunks.push({ id: `chunk-${chunkIndex++}`, content: slice, start, end });
      paragraphCursor += Math.max(1, maxChars - overlapChars);
    }

    cursor += paragraph.length;
    buffer = "";
  }

  if (buffer) {
    const start = cursor;
    const end = start + buffer.length;
    chunks.push({ id: `chunk-${chunkIndex++}`, content: buffer, start, end });
  }

  return chunks;
}
