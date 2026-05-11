const mongoose = require('mongoose');

/**
 * Question result within a quiz
 * @typedef {Object} QuestionResult
 * @property {string} question - The question text
 * @property {string[]} options - Array of answer options
 * @property {number} correctIndex - Index of the correct answer
 * @property {number} selectedIndex - Index of user's selected answer
 * @property {string} explanation - Explanation for the correct answer
 */

/**
 * Quiz Result Schema
 * @typedef {Object} QuizResult
 * @property {mongoose.Types.ObjectId} userId - Reference to the User who took the quiz
 * @property {mongoose.Types.ObjectId} documentId - Reference to the source Document
 * @property {number} score - Number of correct answers
 * @property {number} total - Total number of questions
 * @property {Date} takenAt - When the quiz was taken
 * @property {QuestionResult[]} questions - Detailed results for each question
 */
const quizResultSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: [true, 'Document ID is required']
  },
  score: {
    type: Number,
    required: [true, 'Score is required'],
    min: [0, 'Score cannot be negative']
  },
  total: {
    type: Number,
    required: [true, 'Total questions is required'],
    min: [1, 'Total must be at least 1']
  },
  takenAt: {
    type: Date,
    default: Date.now
  },
  questions: [{
    question: {
      type: String,
      required: [true, 'Question text is required']
    },
    options: [{
      type: String,
      required: [true, 'Option text is required']
    }],
    correctIndex: {
      type: Number,
      required: [true, 'Correct answer index is required'],
      min: [0, 'Index cannot be negative']
    },
    selectedIndex: {
      type: Number,
      required: [true, 'Selected answer index is required'],
      min: [0, 'Index cannot be negative']
    },
    explanation: {
      type: String,
      default: ''
    }
  }]
});

/**
 * Compound index for user's quiz history by document
 */
quizResultSchema.index({ userId: 1, documentId: 1, takenAt: -1 });

/**
 * Index for recent quiz results
 */
quizResultSchema.index({ userId: 1, takenAt: -1 });

/**
 * Index for individual quiz lookup by ID with user verification
 */
quizResultSchema.index({ _id: 1, userId: 1 });

module.exports = mongoose.model('QuizResult', quizResultSchema);
