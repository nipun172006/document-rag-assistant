# Document RAG Assistant

[![CI](https://github.com/nipun172006/document-rag-assistant/actions/workflows/ci.yml/badge.svg)](https://github.com/nipun172006/document-rag-assistant/actions/workflows/ci.yml)

A full-stack retrieval-augmented generation application for asking questions
over uploaded PDF and CSV files. It turns document content into embeddings,
retrieves relevant passages, and gives those passages to an LLM as evidence for
its answer.

## What it demonstrates

- Multi-file PDF and CSV ingestion with a 10 MB per-file limit
- Overlapping document chunking with LangChain
- Hugging Face embeddings stored in Qdrant
- Top-six semantic retrieval for each question
- Groq-based answer generation with a grounded-answer prompt
- Source passages returned alongside each answer for verification
- React/Vite upload and chat interface

## Architecture

```text
React + Vite client
  -> Express upload/question API
  -> PDF or CSV parsing
  -> overlapping text chunks
  -> Hugging Face embeddings
  -> Qdrant vector collection
  -> top-six retrieval
  -> Groq answer generation
```

## RAG pipeline

1. **Parse** PDF pages or CSV rows into LangChain documents.
2. **Chunk** documents into 1,000-character sections with 200-character
   overlap.
3. **Embed and store** chunks with
   `sentence-transformers/all-MiniLM-L6-v2` and Qdrant.
4. **Retrieve** the six chunks most similar to the user’s question.
5. **Generate** an answer from those chunks and return the supporting passages
   to the interface.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Axios |
| Backend | Node.js, Express, Multer |
| Parsing and chunking | LangChain, `pdf-parse`, `csv-parse` |
| Embeddings | Hugging Face Inference API |
| Vector database | Qdrant Cloud |
| Generation | Groq API |

## Run locally

Prerequisites:

- Node.js 20 or newer
- Groq and Hugging Face API credentials
- A Qdrant Cloud cluster

Configure and start the backend:

```bash
cd backend
npm install
cp .env.example .env
npm start
```

In a second terminal, start the frontend:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The backend defaults to
`http://localhost:5001`.

There is no maintained public demo URL at present; local setup is the supported
way to evaluate the project.

## Environment variables

Backend variables are documented in [`backend/.env.example`](backend/.env.example):

- `PORT`
- `GROQ_API_KEY`
- `HUGGINGFACE_API_KEY`
- `QDRANT_URL`
- `QDRANT_API_KEY`

The frontend uses `VITE_API_URL`; it is safe to expose only this public API URL,
never provider secrets.

## Validation

```bash
cd backend && npm test
cd ../frontend && npm run lint && npm run build
```

## Project structure

```text
backend/
  server.js             Upload and question API
  utils/                Parsing, chunking, retrieval, and generation
  test/                 Local unit tests that do not call paid providers
frontend/
  src/App.jsx           Upload and chat interface
```

## Limitations and responsible use

- A grounding prompt reduces unsupported answers but cannot guarantee that an
  LLM will never hallucinate. Always compare an answer with the returned source
  passages.
- Retrieval quality depends on document extraction, chunk boundaries, embedding
  quality, and the query. Relevant evidence can be missed.
- All documents currently share one Qdrant collection, so this prototype does
  not provide per-user or per-workspace isolation.
- Uploaded files remain on the backend filesystem until the environment is
  cleaned up. Do not upload confidential or personal data.
- The API has no authentication or rate limiting and is intended for local
  learning and portfolio evaluation, not production use.
