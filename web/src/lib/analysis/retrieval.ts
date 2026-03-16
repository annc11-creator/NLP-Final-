import type { Chunk, RetrievedChunk } from "@/lib/analysis/types";

export function cosineSimilarity(left: number[], right: number[]): number {
  if (left.length !== right.length || left.length === 0) {
    return 0;
  }

  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;

  for (let index = 0; index < left.length; index += 1) {
    dot += left[index] * right[index];
    leftNorm += left[index] * left[index];
    rightNorm += right[index] * right[index];
  }

  if (leftNorm === 0 || rightNorm === 0) {
    return 0;
  }

  return dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm));
}

export function rankChunksBySimilarity(
  queryEmbedding: number[],
  chunkEmbeddings: number[][],
  chunks: Chunk[],
  limit = 6,
): RetrievedChunk[] {
  return chunks
    .map((chunk, index) => ({
      id: chunk.id,
      excerpt: chunk.content,
      score: cosineSimilarity(queryEmbedding, chunkEmbeddings[index] ?? []),
    }))
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
}
