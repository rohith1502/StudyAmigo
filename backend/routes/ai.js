const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  generateFlashcards,
  generateQuiz,
  chatWithDocument,
  analyzeResume,
  explainConcept
} = require('../controllers/aiController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

/**
 * Rate limiter for AI routes: 20 requests per minute
 */
const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20,
  message: {
    success: false,
    message: 'Too many AI requests. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * All AI routes require authentication and rate limiting
 */
router.use(authMiddleware);
router.use(aiRateLimiter);

/**
 * POST /api/ai/flashcards
 * Generate flashcards from document
 * Body: { documentId, count=10 }
 */
router.post('/flashcards', generateFlashcards);

/**
 * POST /api/ai/quiz
 * Generate quiz questions from document
 * Body: { documentId, count=5 }
 */
router.post('/quiz', generateQuiz);

/**
 * POST /api/ai/chat
 * Chat with document context
 * Body: { documentId, message, history=[{role,content}] }
 */
router.post('/chat', chatWithDocument);

/**
 * POST /api/ai/resume-analysis
 * Analyze resume document
 * Body: { documentId }
 */
router.post('/resume-analysis', analyzeResume);

/**
 * POST /api/ai/explain
 * Explain a concept from document
 * Body: { documentId, concept }
 */
router.post('/explain', explainConcept);

module.exports = router;
