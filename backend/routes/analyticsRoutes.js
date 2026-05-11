const express = require('express');
const { getDashboard, getQuizResult } = require('../controllers/analyticsController');
const authMiddleware = require('../middleware/auth');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

/**
 * All analytics routes require authentication
 */
router.use(authMiddleware);

/**
 * GET /api/analytics/dashboard
 * Get dashboard statistics and recent activity
 * Returns aggregated stats for documents, flashcards, and quizzes
 */
router.get('/dashboard', getDashboard);

/**
 * GET /api/analytics/quiz/:quizId
 * Get full details of a specific quiz result
 * Requires valid ObjectId parameter
 */
router.get('/quiz/:id', validateObjectId('id'), getQuizResult);

module.exports = router;
