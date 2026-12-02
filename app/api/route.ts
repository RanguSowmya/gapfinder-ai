
import { NextResponse } from "next/server";
import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

import {
  generateChunkEmbeddings,
  generateQueryEmbedding,
  retrieveRelevantChunks,
} from "@/lib/rag";

export const runtime = "nodejs";

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY!,
});

export async function POST(request: Request) {
  try {
    const { question, pdfText } = await request.json();

    if (typeof question !== "string" || !question.trim()) {
      return NextResponse.json(
        { error: "Please enter a question." },
        { status: 400 }
      );
    }

    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return NextResponse.json(
        { error: "Google API key is missing." },
        { status: 500 }
      );
    }

    if (
      pdfText !== undefined &&
      typeof pdfText !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid PDF text." },
        { status: 400 }
      );
    }

    if (typeof pdfText === "string" && pdfText.length > 50000) {
      return NextResponse.json(
        { error: "PDF text is too large. Please upload a smaller PDF." },
        { status: 413 }
      );
    }

    let context = "";

    if (typeof pdfText === "string" && pdfText.trim()) {
      const chunks = await generateChunkEmbeddings(pdfText);

      if (chunks.length > 0) {
        const questionEmbedding =
          await generateQueryEmbedding(question);

        const relevantChunks = retrieveRelevantChunks(
          questionEmbedding,
          chunks,
          3
        );

        context = relevantChunks
          .map((chunk) => chunk.text)
          .join("\n\n");
      }
    }

    const prompt = context
      ? `You are GapFinder AI, a helpful study assistant.
Answer using the relevant PDF sections.
Explain in simple English with examples.
If the answer is not available in the sections, say so.

PDF SECTIONS:
${context}

QUESTION:
${question}`
      : `You are GapFinder AI, a helpful study assistant.
Answer in simple English with examples.

QUESTION:
${question}`;

    const result = await generateText({
      model: google("gemini-3.5-flash-lite"),
      prompt,
    });

    return NextResponse.json({ answer: result.text });
  } catch (error) {
    console.error("GapFinder AI error:", error);

    return NextResponse.json(
      {
        error: error instanceof Error
          ? error.message
          : "Something went wrong.",
      },
      { status: 500 }
    );
  }
}
