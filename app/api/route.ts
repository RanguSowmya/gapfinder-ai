
import { NextResponse } from "next/server";
import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

import {
  generateChunkEmbeddings,
  generateQueryEmbedding,
  retrieveRelevantChunks,
} from "@/lib/rag";

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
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
        { error: "Gemini API key is missing." },
        { status: 500 }
      );
    }

    let context = "";

    if (typeof pdfText === "string" && pdfText.trim()) {
      const documentChunks =
        await generateChunkEmbeddings(pdfText);

      const questionEmbedding =
        await generateQueryEmbedding(question);

      const relevantChunks = retrieveRelevantChunks(
        questionEmbedding,
        documentChunks,
        3
      );

      context = relevantChunks
        .map((chunk) => chunk.text)
        .join("\n\n");
    }

    const prompt = context
      ? `You are GapFinder AI, a helpful study assistant.

Answer using the relevant PDF sections.
Explain in simple words and give examples when useful.
If the answer is not in the PDF sections, clearly say so.

RELEVANT PDF SECTIONS:
${context}

STUDENT QUESTION:
${question}`
      : `You are GapFinder AI, a helpful study assistant.
Answer in simple words and give examples when useful.

STUDENT QUESTION:
${question}`;

    const { text: answer } = await generateText({
      model: google("gemini-2.5-flash-lite"),
      prompt,
    });

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("RAG API Error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Something went wrong while processing your question.",
      },
      { status: 500 }
    );
  }
}
