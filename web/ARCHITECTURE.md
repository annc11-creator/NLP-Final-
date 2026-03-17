# Architecture Overview

## System Architecture

The Finance RAG Analyzer is built as a stateless web application using a modern full-stack architecture:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Browser       │    │   Next.js App   │    │   OpenAI API    │
│   (React)       │◄──►│   (Vercel)      │◄──►│   (GPT/Embed)   │
│                 │    │                 │    │                 │
│ - File Upload   │    │ - API Routes    │    │ - Classification │
│ - UI Display    │    │ - Text Processing│    │ - Extraction    │
│ - Visualization │    │ - RAG Logic     │    │ - Generation     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Core Components

### Frontend (Client-Side)
- **Framework**: Next.js 16 with App Router
- **UI Library**: React 19 with TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React hooks (useState)
- **File Handling**: Browser FormData API

### Backend (Server-Side)
- **Runtime**: Node.js on Vercel Edge Functions
- **API Framework**: Next.js API Routes
- **File Processing**: pdf-parse for PDF extraction
- **Text Processing**: Custom chunking and normalization
- **AI Integration**: OpenAI SDK

### AI Pipeline
- **Document Analysis**: GPT-4.1-mini for initial classification and extraction
- **Embeddings**: text-embedding-3-small for semantic search
- **RAG Implementation**: In-memory retrieval with cosine similarity
- **Response Parsing**: Zod schemas for structured JSON output

## Data Flow

1. **Upload Phase**:
   - User uploads PDF/TXT file
   - Browser sends FormData to `/api/analyze`
   - Server extracts text using pdf-parse

2. **Analysis Phase**:
   - Text normalization and chunking
   - OpenAI API call for document analysis
   - Company extraction and sentiment scoring
   - Keyword generation and visualization data

3. **Deep Analysis Phase** (Optional):
   - User selects company for detailed analysis
   - Text chunks embedded using OpenAI
   - Relevant chunks retrieved via similarity search
   - GPT generates detailed company insights

## Key Design Decisions

### Stateless Architecture
- No database or persistent storage
- All data kept in memory during session
- Enables free Vercel deployment
- Reduces complexity and costs

### RAG Implementation
- On-demand embedding computation
- In-memory vector storage
- Cosine similarity for retrieval
- Balances cost and performance

### API Design
- RESTful endpoints with JSON responses
- Error handling with structured responses
- Type-safe schemas with Zod validation

## Performance Considerations

- Document size limit: 60,000 characters
- API timeout: 30 seconds max
- Embedding batch processing for efficiency
- Client-side caching of analysis results

## Security

- Environment variables for API keys
- Input validation and sanitization
- No user data persistence
- CORS and rate limiting via Vercel