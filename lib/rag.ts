
import { embed, embedMany } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY!,
});

export type TextChunk = {
  id: number;
  text: string;
};

export type EmbeddedChunk = TextChunk & {
  embedding: number[];
};

export function splitIntoChunks(
  text: string,
  chunkSize = 1000,
  overlap = 200
): TextChunk[] {
  if (chunkSize <= 0 || overlap < 0 || overlap >= chunkSize) {
    throw new Error("Invalid chunk size or overlap.");
  }

  const cleanText = text.replace(/\s+/g, " ").trim();
  if (!cleanText) return [];

  const chunks: TextChunk[] = [];
  let start = 0;

  while (start < cleanText.length) {
    const end = Math.min(start + chunkSize, cleanText.length);

    chunks.push({
      id: chunks.length,
      text: cleanText.slice(start, end),
    });

    if (end === cleanText.length) break;
    start += chunkSize - overlap;
  }

  return chunks;
}

export async function generateChunkEmbeddings(
  text: string
): Promise<EmbeddedChunk[]> {
  const chunks = splitIntoChunks(text);
  if (chunks.length === 0) return [];

  const { embeddings } = await embedMany({
    model: google.embeddingModel("gemini-embedding-001"),
    values: chunks.map((chunk) => chunk.text),
  });

  return chunks.map((chunk, index) => ({
    ...chunk,
    embedding: embeddings[index],
  }));
}

export async function generateQueryEmbedding(
  question: string
): Promise<number[]> {
  const { embedding } = await embed({
    model: google.embeddingModel("gemini-embedding-001"),
    value: question,
  });

  return embedding;
}

export function cosineSimilarity(
  a: number[],
  b: number[]
): number {
  if (a.length !== b.length || a.length === 0) return 0;

  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] ** 2;
    magB += b[i] ** 2;
  }

  const denominator = Math.sqrt(magA) * Math.sqrt(magB);
  return denominator === 0 ? 0 : dot / denominator;
}

export function retrieveRelevantChunks(
  queryEmbedding: number[],
  chunks: EmbeddedChunk[],
  topK = 3
): EmbeddedChunk[] {
  return chunks
    .map((chunk) => ({
      ...chunk,
      score: cosineSimilarity(queryEmbedding, chunk.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
