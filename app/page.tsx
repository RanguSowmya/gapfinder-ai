
"use client";

import { useState, type ChangeEvent } from "react";

export default function Home() {
  const [fileName, setFileName] = useState("");
  const [pdfText, setPdfText] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");

  // Extract text from uploaded PDF
  const handleFileChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError("PDF size must be less than 15 MB.");
      return;
    }

    setFileName(file.name);
    setPdfText("");
    setAnswer("");
    setError("");
    setUploadMessage("Reading your PDF...");
    setExtracting(true);

    try {
      const pdfjs = await import(
        "pdfjs-dist/legacy/build/pdf.mjs"
      );

      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
        import.meta.url
      ).toString();

      const arrayBuffer = await file.arrayBuffer();

      const pdf = await pdfjs.getDocument({
        data: arrayBuffer,
      }).promise;

      let extractedText = "";

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();

        const pageText = content.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ");

        extractedText += pageText + "\n";

        // Keep the text within a manageable size
        if (extractedText.length >= 50000) {
          extractedText = extractedText.slice(0, 50000);
          break;
        }
      }

      if (!extractedText.trim()) {
        throw new Error(
          "No readable text found. This may be a scanned PDF."
        );
      }

      setPdfText(extractedText);
      setUploadMessage(
        `PDF ready! ${pdf.numPages} pages processed.`
      );

    } catch (err) {
      console.error("PDF extraction error:", err);
      setFileName("");
      setPdfText("");
      setUploadMessage("");
      setError(
        err instanceof Error
          ? err.message
          : "Unable to read PDF."
      );
    } finally {
      setExtracting(false);
    }
  };

  // Ask Gemini AI
  const handleAsk = async () => {
    if (!question.trim()) return;

    if (fileName && !pdfText) {
      setError("Please wait until your PDF is processed.");
      return;
    }

    setLoading(true);
    setAnswer("");
    setError("");

    try {
      const response = await fetch("/api", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
          pdfText,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI request failed");
      }

      setAnswer(data.answer);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to AI"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">

      {/* Header */}
      <header className="bg-white border-b px-8 py-5 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-indigo-700">
            GapFinder AI
          </h1>
          <p className="text-sm text-gray-500">
            Your Personal AI Learning Assistant
          </p>
        </div>

        <div className="rounded-full bg-indigo-100 px-4 py-2 text-indigo-700">
          Student Dashboard
        </div>
      </header>

      <section className="max-w-6xl mx-auto p-8">

        <h2 className="text-3xl font-bold">
          Welcome to GapFinder AI 👋
        </h2>

        <p className="text-gray-500 mt-2">
          Understand better. Find your weak areas. Improve your learning.
        </p>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">

          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <p className="text-gray-500">Study Materials</p>
            <h3 className="text-3xl font-bold mt-3">
              {fileName ? "1" : "0"}
            </h3>
            <p className="text-sm text-indigo-600 mt-2">
              Upload your notes
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <p className="text-gray-500">Quiz Attempts</p>
            <h3 className="text-3xl font-bold mt-3">0</h3>
            <p className="text-sm text-green-600 mt-2">
              Practice regularly
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <p className="text-gray-500">Knowledge Gaps</p>
            <h3 className="text-3xl font-bold mt-3">
              Not analyzed
            </h3>
            <p className="text-sm text-orange-600 mt-2">
              Take a quiz to identify
            </p>
          </div>

        </div>

        {/* Upload and AI Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">

          {/* PDF Upload */}
          <div className="bg-white rounded-2xl shadow-sm p-7">

            <h3 className="text-xl font-bold">
              Upload Study Material
            </h3>

            <p className="text-gray-500 text-sm mt-2">
              Select your PDF study material.
            </p>

            <label className="mt-6 border-2 border-dashed border-indigo-300 rounded-xl p-8 flex flex-col items-center cursor-pointer hover:bg-indigo-50">

              <span className="text-4xl">📄</span>

              <span className="font-semibold mt-3">
                Choose your PDF file
              </span>

              <span className="text-xs text-gray-500 mt-2">
                PDF study materials
              </span>

              <input
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={handleFileChange}
                disabled={extracting}
              />

            </label>

            {fileName && (
              <p className="mt-4 text-sm text-green-700">
                Selected: {fileName}
              </p>
            )}

            {uploadMessage && (
              <p className="mt-3 text-sm text-indigo-700">
                {uploadMessage}
              </p>
            )}

          </div>

          {/* AI Assistant */}
          <div className="bg-white rounded-2xl shadow-sm p-7">

            <h3 className="text-xl font-bold">
              Ask Your AI Assistant
            </h3>

            <p className="text-gray-500 text-sm mt-2">
              Ask questions and get AI-powered explanations.
            </p>

            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Example: Explain machine learning..."
              className="w-full mt-6 p-4 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-400"
              rows={4}
            />

            <button
              type="button"
              onClick={handleAsk}
              disabled={!question.trim() || loading || extracting}
              className="mt-4 bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? "Thinking..." : "Ask AI →"}
            </button>

            {error && (
              <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-xl">
                <strong>AI Error:</strong> {error}
              </div>
            )}

            {answer && (
              <div className="mt-4 p-4 bg-indigo-50 rounded-xl">
                <h3 className="font-bold text-indigo-700">
                  AI Answer
                </h3>

                <p className="mt-2 whitespace-pre-wrap text-gray-800">
                  {answer}
                </p>
              </div>
            )}

          </div>

        </div>

        {/* Learning Journey */}
        <div className="bg-white rounded-2xl shadow-sm p-7 mt-8">

          <h3 className="text-xl font-bold">
            Your Learning Journey
          </h3>

          <p className="text-gray-500 mt-2">
            Learn, practice and discover topics that need improvement.
          </p>

          <div className="grid md:grid-cols-3 gap-4 mt-6">

            <div className="bg-indigo-50 p-5 rounded-xl">
              <span className="text-2xl">📚</span>
              <h4 className="font-semibold mt-2">Learn</h4>
              <p className="text-sm text-gray-500">
                Upload study materials.
              </p>
            </div>

            <div className="bg-green-50 p-5 rounded-xl">
              <span className="text-2xl">📝</span>
              <h4 className="font-semibold mt-2">Practice</h4>
              <p className="text-sm text-gray-500">
                Test your knowledge.
              </p>
            </div>

            <div className="bg-orange-50 p-5 rounded-xl">
              <span className="text-2xl">🎯</span>
              <h4 className="font-semibold mt-2">Improve</h4>
              <p className="text-sm text-gray-500">
                Find and fix weak areas.
              </p>
            </div>

          </div>

        </div>

      </section>
    </main>
  );
}
