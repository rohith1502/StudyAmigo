const fs = require('fs');
const pdfParse = require('pdf-parse');

/**
 * Extract and clean text from a PDF file
 * @param {string} filePath - Path to the PDF file
 * @returns {Promise<string>} - Cleaned text content (max 15000 chars)
 */
async function extractTextFromPDF(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);

    // Clean whitespace: collapse multiple spaces/newlines, trim
    let text = data.text
      .replace(/\s+/g, ' ')     // Collapse all whitespace to single spaces
      .replace(/\n+/g, '\n')    // Normalize newlines
      .trim();

    // Limit to 15000 characters for context window
    if (text.length > 15000) {
      text = text.substring(0, 15000) + '... [truncated]';
    }

    return text;
  } catch (error) {
    console.error('PDF parsing error:', error.message);
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
}

module.exports = {
  extractTextFromPDF
};
