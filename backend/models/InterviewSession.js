const mongoose = require('mongoose');

/**
 * Interview Session Schema
 * Stores voice interview sessions with questions, answers, and AI-evaluated scores
 */
const interviewSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  topic: {
    type: String,
    required: [true, 'Interview topic is required'],
    trim: true
  },
  questions: [{
    question: {
      type: String,
      required: true
    },
    expectedKeywords: [{
      type: String
    }],
    userAnswer: {
      type: String,
      default: ''
    },
    scores: {
      correctness: {
        score: { type: Number, min: 0, max: 10, default: 0 },
        feedback: { type: String }
      },
      completeness: {
        score: { type: Number, min: 0, max: 10, default: 0 },
        feedback: { type: String }
      },
      clarity: {
        score: { type: Number, min: 0, max: 10, default: 0 },
        feedback: { type: String }
      },
      confidence: {
        score: { type: Number, min: 0, max: 10, default: 0 },
        feedback: { type: String }
      },
      starMethod: {
        score: { type: Number, min: 0, max: 10, default: 0 },
        feedback: { type: String }
      },
      keywords: {
        score: { type: Number, min: 0, max: 10, default: 0 },
        feedback: { type: String }
      },
      conciseness: {
        score: { type: Number, min: 0, max: 10, default: 0 },
        feedback: { type: String }
      }
    },
    overallScore: {
      type: Number,
      min: 0,
      max: 10,
      default: 0
    },
    fillerWordCount: {
      type: Number,
      default: 0
    },
    fillerWords: [{
      type: String
    }],
    quickTip: {
      type: String
    }
  }],
  overallSessionScore: {
    type: Number,
    min: 0,
    max: 10,
    default: 0
  },
  completedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

/**
 * Index for fetching user's interview sessions
 */
interviewSessionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('InterviewSession', interviewSessionSchema);
