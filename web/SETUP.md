# Setup Guide

This guide will help you set up the Finance RAG Analyzer project locally.

## Prerequisites

- **Node.js**: Version 18 or higher (check with `node --version`)
- **npm**: Comes with Node.js (check with `npm --version`)
- **Git**: For cloning the repository
- **OpenAI Account**: For API access

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/shuaiyy-ux/nlp_final.git
cd nlp_final/web
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Next.js for the web framework
- OpenAI SDK for AI integration
- pdf-parse for PDF processing
- Tailwind CSS for styling
- TypeScript and ESLint for development

### 3. Environment Setup

#### Get OpenAI API Key
1. Visit [OpenAI Platform](https://platform.openai.com/account/api-keys)
2. Sign up or log in to your account
3. Create a new API key
4. Copy the key (it starts with `sk-`)

#### Configure Environment Variables
1. Copy the environment template:
   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local` and add your API key:
   ```
   OPENAI_API_KEY="your_actual_api_key_here"
   ```

   Optional variables (with defaults):
   ```
   OPENAI_ANALYSIS_MODEL="gpt-4.1-mini"
   OPENAI_EMBEDDING_MODEL="text-embedding-3-small"
   ```

## Running the Application

### Development Mode
```bash
npm run dev
```

- Starts the development server on http://localhost:3000
- Hot reloading enabled for code changes
- Access the app in your browser

### Production Build
```bash
npm run build
npm start
```

- Builds optimized production assets
- Starts production server

## Testing

Run the test suite:
```bash
npm run test
```

- Tests core analysis logic without calling OpenAI
- Covers document processing and retrieval ranking

## Troubleshooting

### Common Issues

**"Module not found" errors**
- Run `npm install` again
- Check Node.js version (≥18)

**OpenAI API errors**
- Verify API key is correct and has credits
- Check `.env.local` file exists and is properly formatted

**Port 3000 already in use**
- Kill existing process: `lsof -ti:3000 | xargs kill -9`
- Or use different port: `npm run dev -- -p 3001`

**PDF parsing fails**
- Ensure uploaded files are valid PDF/TXT
- Check file size (max ~60KB text content)

### Development Tips

- Use browser developer tools to inspect network requests
- Check terminal output for server-side errors
- API responses are logged in browser console
- Test with small PDF files first

## Deployment

For Vercel deployment:
1. Push code to GitHub
2. Connect repository to Vercel
3. Set root directory to `web`
4. Add environment variables in Vercel dashboard
5. Deploy

See README.md for more deployment details.