const express = require('express');
const { submitQuiz } = require('../controllers/quizController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

/**
 * All quiz routes require authentication
 */
router.use(authMiddleware);

/**
 * POST /api/quiz/submit
 * Submit a completed quiz with answers
 * Body: { documentId, questions: [{question, options[], correctIndex, selectedIndex}] }
 */
router.post('/submit', submitQuiz);

module.exports = router;
