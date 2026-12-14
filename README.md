# PolicyAI – Policy Document Q&A and Compliance Evidence Assistant

A hackathon-ready MERN implementation of HCLTech Use Case 2.

## Features
- PDF, DOCX and TXT upload with title, version, effective date, approval status and visibility metadata.
- Text extraction with page-level PDF references, chunking and embeddings.
- Semantic retrieval and document-grounded Q&A using Groq.
- Source citations with document, version, page/section and passage.
- Version awareness and conflict warnings.
- Comparison of two documents/versions.
- Abstention when evidence is missing or weak.
- Document-level visibility filtering (demo role middleware).
- Audit logs and answer feedback.
- Evaluation endpoint and dashboard for retrieval, citation, grounding and abstention checks.

## Stack
- React + Vite + Tailwind CSS 3 + component CSS
- Node.js + Express
- MongoDB + Mongoose
- Groq API (`groq-sdk`)
- Transformers.js (`@xenova/transformers`) for local sentence embeddings
- Cosine similarity over embeddings stored with MongoDB chunks

> This project uses MongoDB-stored embeddings and application-side cosine similarity, not a dedicated FAISS service or MongoDB Atlas Vector Search index. This keeps the hackathon setup simple and portable.

## Requirements
- Node.js 18+
- MongoDB Atlas connection string or local MongoDB
- Groq API key
- Internet on first start to download the embedding model

## Setup

### 1. Backend
```bash
cd server
cp .env.example .env
# Set MONGO_URI and GROQ_API_KEY in .env
npm install
npm run dev
```

### 2. Frontend
Open a second terminal:
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Tailwind CSS is configured through `tailwind.config.js` and `postcss.config.js`; the existing page-specific styles and application logic are retained.

Open the Vite URL, usually http://localhost:5173.

## Demo access roles
The UI sends `X-Access-Role: admin` by default so the demo can manage all uploaded policies. Change the selector in the sidebar to `employee` to verify that restricted documents are hidden from retrieval and listing.

This is a hackathon demo access-control mechanism, not production authentication. In production, replace the role header with authenticated sessions/JWT and server-verified user roles.

## Important implementation notes
- Only approved documents are eligible for normal Q&A retrieval. Draft documents remain visible in document management but are excluded from normal answer context.
- The latest approved version is preferred when versions conflict. If multiple versions disagree or version status is unknown, the response includes a warning.
- Citations are created from retrieved stored chunks, never invented from LLM output.
- Low retrieval similarity or no eligible evidence triggers an abstention response.
- PDF citations use page numbers. DOCX/TXT citations use chunk/section references because these formats do not reliably provide page boundaries.
- The evaluation endpoint runs a small built-in synthetic test set. Treat results as demo metrics, not a statistically validated benchmark.

## API
- `GET /api/health`
- `POST /api/documents/upload` – multipart field `file`; metadata fields `title`, `version`, `effectiveDate`, `status`, `visibility`
- `GET /api/documents`
- `GET /api/documents/:id`
- `DELETE /api/documents/:id`
- `POST /api/chat/ask` – `{ "question": "...", "chatId": "optional" }`
- `GET /api/chat/history`
- `POST /api/compare` – `{ "documentA": "...", "documentB": "..." }`
- `POST /api/feedback` – `{ "chatId", "messageId", "rating", "comment" }`
- `GET /api/audit`
- `POST /api/evaluation/run`

## Suggested demo
1. Upload `Travel_Policy_v1.txt` and `Travel_Policy_v2.txt` from `sample-documents/`.
2. Ask: “When must travel expense claims be submitted?” – answer should cite v2.
3. Ask: “Are exceptions automatically approved?” – system should abstain if no evidence exists.
4. Compare the two Travel Policy versions.
5. Switch to employee role and test restricted documents if you upload one.
6. Open Audit & Feedback and Evaluation.

## Limitations
- This is a compact hackathon prototype, not a certified compliance product.
- OCR for scanned PDFs is not included.
- No binding legal/compliance decisions are made.
- Role selector is a demonstration-only access control.
- Large document collections may need a dedicated vector database and background job queue.
