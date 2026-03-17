# User Guide

Welcome to the Finance RAG Analyzer! This guide will help you use the application to analyze financial documents.

## Getting Started

1. Open your browser and navigate to the application URL
2. Ensure you have a financial document ready (PDF or TXT format)

## Uploading Documents

### Supported Formats
- **PDF files**: Financial reports, news articles, discussion transcripts
- **TXT files**: Plain text documents
- **Size limit**: Documents should contain at least 80 characters of analyzable text

### Upload Process
1. Click the "Choose File" button
2. Select your PDF or TXT file
3. Click "Analyze Document"
4. Wait for processing (may take 10-30 seconds)

## Understanding Results

### Initial Analysis Results

After upload, you'll see:

#### Document Summary
- **Source Type**: Classification (financial_report, news, discussion)
- **Overall Sentiment**: Positive/negative score (-1 to +1)
- **Summary**: AI-generated document overview
- **Global Keywords**: Key terms extracted from the document

#### Company Analysis
For each company mentioned:
- **Company Name**: Identified company
- **Sentiment Score**: How positive/negative the mentions are
- **Mention Count**: Number of times mentioned
- **Keywords**: Company-specific keywords
- **Evidence Snippets**: Sample text showing context

#### Visualizations
- **Sentiment Bar Chart**: Shows sentiment scores for each company
- **Mention Frequency Chart**: Shows how often each company is mentioned
- **Keyword Cloud**: Visual representation of important terms

## Deep Company Analysis

### How to Use
1. After initial analysis, scroll to the company list
2. Click on a company name you're interested in
3. Click "Analyze [Company Name]" button
4. Wait for detailed analysis (may take 15-45 seconds)

### What You'll Get
- **Detailed Summary**: In-depth analysis of the company
- **Key Insights**: Specific findings about the company
- **Risk Assessment**: Potential risks mentioned
- **Opportunity Analysis**: Growth opportunities identified
- **Supporting Evidence**: Relevant text snippets with context

## Tips for Best Results

### Document Preparation
- Use clear, well-formatted documents
- Avoid heavily scanned PDFs (text should be extractable)
- Focus on documents with clear company mentions
- English language works best

### Analysis Tips
- Start with smaller documents for faster processing
- Look for documents with multiple company mentions
- Use deep analysis for companies with significant coverage
- Compare sentiment scores across companies

## Troubleshooting

### Common Issues

**"Document too short" error**
- Ensure document has substantial text content
- Check that PDF text is properly extracted

**"Analysis failed" error**
- Check your internet connection
- Verify OpenAI API key is configured
- Try uploading a different document

**No companies detected**
- Document may not contain clear company names
- Try a different financial document
- Check document language (English preferred)

**Slow processing**
- Large documents take longer
- Complex formatting may slow PDF parsing
- Wait patiently or try a smaller document

### Performance Notes
- Processing time depends on document length
- Deep analysis uses more API calls (higher cost)
- Results are cached in your browser session

## Advanced Features

### Raw Data View
- Click "Raw Analysis Data" to see JSON responses
- Useful for debugging or advanced analysis
- Contains all extracted data and metadata

### Debug Panel
- Shows detailed processing information
- API request/response data
- Useful for troubleshooting issues

## Security & Privacy

- Documents are processed in memory only
- No data is stored permanently
- OpenAI API usage is billable
- Files are not retained after analysis

## Support

If you encounter issues:
1. Check this guide first
2. Try the troubleshooting steps
3. Review browser console for errors
4. Ensure your OpenAI API key is valid

For technical issues, see SETUP.md for configuration help.