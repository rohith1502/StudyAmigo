const express = require('express');
const {
  getAllFlashcards,
  toggleFavorite,
  deleteFlashcard,
  getFlashcardsByDocument,
  generateFlashcards,
} = require('../controllers/flashcardController');
const authMiddleware = require('../middleware/auth');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

/**
 * All flashcard routes require authentication
 */
router.use(authMiddleware);

/**
 * GET /api/flashcards
 * Get all flashcards for the authenticated user
 * Query params: documentId, favorite
 */
router.get('/', getAllFlashcards);

/**
 * PATCH /api/flashcards/:id/favorite
 * Toggle favorite status for a flashcard
 */
router.patch('/:id/favorite', validateObjectId('id'), toggleFavorite);

/**
 * DELETE /api/flashcards/:id
 * Delete a flashcard
 */
router.delete('/:id', validateObjectId('id'), deleteFlashcard);

/**
 * GET /api/flashcards/document/:documentId
 * Get flashcards for a specific document
 */
router.get('/document/:documentId', validateObjectId('documentId'), getFlashcardsByDocument);

/**
 * POST /api/flashcards/document/:documentId/generate
 * Generate AI flashcards for a document
 */
router.post('/document/:documentId/generate', validateObjectId('documentId'), generateFlashcards);

module.exports = router;
