
import { NextResponse } from "next/server";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

export async function POST(request: Request) {
  try {
    const { question, pdfText } = await request.json();

    if (!question || !question.trim()) {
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

    const prompt = pdfText
      ? `You are GapFinder AI, a student study assistant.
Answer the student's question using the provided PDF content.
Explain in simple words. If the answer is not in the PDF, say so.

PDF CONTENT:
${pdfText.slice(0, 30000)}

STUDENT QUESTION:
${question}`
      : `You are GapFinder AI, a helpful student study assistant.
Explain clearly in simple words.

STUDENT QUESTION:
${question}`;

    const { text } = await generateText({
      model: google("gemini-3.5-flash-lite"),
      prompt,
    });

    return NextResponse.json({ answer: text });
  } catch (error) {
    console.error("GapFinder AI Error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}
