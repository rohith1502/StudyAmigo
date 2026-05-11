const express = require('express');
const {
  uploadDocument,
  getAllDocuments,
  getDocument,
  deleteDocument,
  chatDocument
} = require('../controllers/documentController');
const { getFlashcardsByDocument } = require('../controllers/flashcardController');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

/**
 * All document routes require authentication
 */
router.use(authMiddleware);

/**
 * POST /api/documents/upload
 * Upload and process a PDF document
 * Authentication: Required (Bearer token)
 * Body: multipart/form-data with 'document' field
 */
router.post('/upload', upload.single('document'), uploadDocument);

/**
 * GET /api/documents
 * Get all documents for the authenticated user
 * Sorted by upload date descending
 * Authentication: Required (Bearer token)
 */
router.get('/', getAllDocuments);

/**
 * GET /api/documents/:id
 * Get a single document by ID
 * Validates ObjectId and verifies ownership
 * Authentication: Required (Bearer token)
 */
router.get('/:id', validateObjectId('id'), getDocument);

/**
 * GET /api/documents/:id/flashcards
 * Get flashcards for a specific document
 * Authentication: Required (Bearer token)
 */
router.get('/:id/flashcards', validateObjectId('id'), getFlashcardsByDocument);

/**
 * POST /api/documents/:id/chat
 * Chat with document using AI
 * Takes user message, returns AI response based on document content
 * Authentication: Required (Bearer token)
 */
router.post('/:id/chat', validateObjectId('id'), chatDocument);

/**
 * GET /api/documents/:id/summary
 * Generate or retrieve AI summary of document
 * Uses Groq API to generate summary if not cached
 * Authentication: Required (Bearer token)
 */
router.get('/:id/summary', validateObjectId('id'), async (req, res) => {
  try {
    const Document = require('../models/Document');
    const { callGroq, MODEL_CONFIG } = require('../utils/groq');
    
    const doc = await Document.findOne({ _id: req.params.id, userId: req.user.userId });
    if (!doc) return res.status(404).json({ error: 'Not found' });
    
    // Return cached summary if exists
    if (doc.summary) return res.json({ summary: doc.summary });
    
    // Generate new summary using Groq
    const systemPrompt = 'You are a study assistant. Generate a clear, structured summary with key concepts, main topics, and important definitions.';
    const userPrompt = `Summarize this document:\n\n${doc.extractedText?.slice(0, 6000) || 'No text available.'}`;
    
    const summary = await callGroq(userPrompt, systemPrompt, MODEL_CONFIG.smart);
    
    // Save to database
    doc.summary = summary;
    await doc.save();
    
    res.json({ summary });
  } catch (error) {
    console.error('Summary generation error:', error);
    res.status(500).json({ error: 'Failed to generate summary' });
  }
});

/**
 * DELETE /api/documents/:id
 * Delete a document (DB + file)
 * Validates ObjectId and verifies ownership
 * Authentication: Required (Bearer token)
 */
router.delete('/:id', validateObjectId('id'), deleteDocument);

module.exports = router;
