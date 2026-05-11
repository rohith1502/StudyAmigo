/**
 * Mongoose Models Index
 * Central export point for all database models
 */

const User = require('./User');
const Document = require('./Document');
const Flashcard = require('./Flashcard');
const QuizResult = require('./QuizResult');
const InterviewSession = require('./InterviewSession');

module.exports = {
  User,
  Document,
  Flashcard,
  QuizResult,
  InterviewSession
};
