
# GapFinder AI

## 1. Project Overview
GapFinder AI is an AI-powered study assistant that helps students understand study materials, ask questions about PDF documents, and find relevant information quickly.

## 2. Problem Statement
Students spend considerable time searching through study materials. They may struggle to identify important topics and understand complex concepts.

## 3. Proposed Solution
GapFinder AI allows students to upload PDF study materials and ask questions. It uses Retrieval-Augmented Generation (RAG) to retrieve relevant document sections and generate answers.

## 4. Technologies Used
- Next.js
- TypeScript
- React
- Google Gemini API
- Vercel AI SDK
- PDF.js
- Google Embedding Model

## 5. RAG Architecture

### Document Ingestion
The student uploads a PDF. PDF.js extracts its text.

### Chunking
The extracted text is divided into smaller chunks of approximately 1000 characters, with 200 characters of overlap.

### Embeddings
Google's gemini-embedding-001 model converts document chunks into numerical vectors.

### Retrieval
The question is converted into an embedding. Cosine similarity identifies the three most relevant document chunks.

### Generation
The retrieved sections are sent to Gemini to generate a simple and relevant answer.

## 6. System Workflow
1. Student uploads a PDF.
2. System extracts PDF text.
3. Text is divided into chunks.
4. Embeddings are generated.
5. Student enters a question.
6. Relevant chunks are retrieved.
7. Gemini generates an answer.

## 7. Limitations
- Embeddings are regenerated for each question.
- Document embeddings are stored temporarily in server memory during a request.
- Scanned PDFs require OCR support.
- Large PDF documents are limited by the application.

## 8. Future Enhancements
- Persistent vector database integration.
- Student performance tracking.
- Automatic quiz generation.
- Knowledge gap identification.
- Personalized learning recommendations.

## 9. Conclusion
GapFinder AI demonstrates how Retrieval-Augmented Generation can help students access information from their study materials and improve their learning experience.
