# Finance RAG Analyzer

This project is a stateless finance document analyzer built for Vercel free tier.

It supports:

- PDF and TXT upload
- Source classification: `financial_report`, `news`, `discussion`
- Per-company extraction and per-company sentiment scoring
- Automatic summary and visualization payload generation
- On-demand detailed company analysis using lightweight RAG
- No database and no persistent storage

## Architecture

- Single Next.js app with App Router
- API route handlers run server-side on Vercel
- OpenAI handles classification, extraction, summarization, and detailed analysis
- Embeddings are computed on demand and used in memory only for retrieval
- The client keeps the analyzed document text in memory between the initial analysis and the company drilldown request

## Local Development

1. Copy `.env.example` to `.env.local`
2. Set `OPENAI_API_KEY`
3. Install dependencies
4. Start the dev server

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Tests

```bash
npm run test
```

The tests cover the core stateless analysis pipeline and retrieval ranking logic without calling OpenAI.

## Vercel Deployment

Because the app is inside the `web` directory, set the Vercel Root Directory to `web`.

Required environment variables:

- `OPENAI_API_KEY`
- `OPENAI_ANALYSIS_MODEL` optional, defaults to `gpt-4.1-mini`
- `OPENAI_EMBEDDING_MODEL` optional, defaults to `text-embedding-3-small`

Notes:

- Deployment can stay on Vercel free tier.
- There is no persistence layer.
- OpenAI API usage is not free; only hosting is kept lightweight and deployment-friendly.
- Deep analysis is on demand to reduce model and embedding cost.
