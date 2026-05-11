const mongoose = require('mongoose');
const { Document, Flashcard, QuizResult } = require('../models');

/**
 * Get dashboard analytics for the authenticated user
 * Uses MongoDB aggregation for efficient counts and stats
 * GET /api/analytics/dashboard
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next
 */
const getDashboard = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.userId);

    // Run aggregations in parallel
    const [
      docStats,
      flashcardStats,
      quizStats,
      recentDocs,
      recentQuizzes
    ] = await Promise.all([
      // Total documents count
      Document.countDocuments({ userId }),

      // Flashcard stats: total and favorited
      Flashcard.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            favorited: {
              $sum: { $cond: [{ $eq: ['$isFavorite', true] }, 1, 0] }
            }
          }
        }
      ]),

      // Quiz stats: count and average score
      QuizResult.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            averageScore: { $avg: { $multiply: [{ $divide: ['$score', '$total'] }, 100] } }
          }
        }
      ]),

      // Recent documents (last 5)
      Document.find({ userId })
        .select('_id originalName uploadedAt')
        .sort({ uploadedAt: -1 })
        .limit(5)
        .lean(),

      // Recent quizzes (last 5)
      QuizResult.find({ userId })
        .select('_id documentId score total takenAt')
        .populate('documentId', 'originalName')
        .sort({ takenAt: -1 })
        .limit(5)
        .lean()
    ]);

    // Extract values from aggregation results
    const totalDocuments = docStats;
    const totalFlashcards = flashcardStats[0]?.total || 0;
    const flashcardsFavorited = flashcardStats[0]?.favorited || 0;
    const quizzesTaken = quizStats[0]?.count || 0;
    const averageScore = quizStats[0]?.averageScore
      ? Math.round(quizStats[0].averageScore * 10) / 10
      : 0;

    // Format and merge recent activity
    const formattedDocs = recentDocs.map(doc => ({
      type: 'document',
      id: doc._id,
      title: doc.originalName,
      date: doc.uploadedAt
    }));

    const formattedQuizzes = recentQuizzes.map(quiz => ({
      type: 'quiz',
      id: quiz._id,
      title: quiz.documentId?.originalName || 'Unknown Document',
      score: quiz.score,
      total: quiz.total,
      date: quiz.takenAt
    }));

    // Merge and sort by date, take last 5
    const recentActivity = [...formattedDocs, ...formattedQuizzes]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    res.json({
      success: true,
      analytics: {
        totalDocuments,
        totalFlashcards,
        flashcardsFavorited,
        quizzesTaken,
        averageScore,
        recentActivity
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get full details of a quiz result
 * GET /api/analytics/quiz/:quizId
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next
 */
const getQuizResult = async (req, res, next) => {
  try {
    const { quizId } = req.params;
    const userId = req.user.userId;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(quizId)) {
      const error = new Error('Invalid quiz ID format');
      error.status = 400;
      throw error;
    }

    // Find quiz result with document info
    const quizResult = await QuizResult.findOne({
      _id: quizId,
      userId
    }).populate('documentId', 'originalName');

    if (!quizResult) {
      const error = new Error('Quiz result not found');
      error.status = 404;
      throw error;
    }

    res.json({
      success: true,
      quiz: {
        id: quizResult._id,
        document: quizResult.documentId,
        score: quizResult.score,
        total: quizResult.total,
        percentage: Math.round((quizResult.score / quizResult.total) * 100),
        takenAt: quizResult.takenAt,
        questions: quizResult.questions
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard,
  getQuizResult
};
