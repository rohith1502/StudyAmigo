const { Document, QuizResult } = require('../models');
const { callGroq } = require('../utils/groq');
const mongoose = require('mongoose');

/**
 * Verify document ownership
 * @param {string} documentId - Document ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} - Document object
 * @throws {Error} - If document not found or unauthorized
 */
const verifyDocumentOwnership = async (documentId, userId) => {
  const document = await Document.findOne({
    _id: documentId,
    userId
  });

  if (!document) {
    const error = new Error('Document not found or unauthorized');
    error.status = 404;
    throw error;
  }

  return document;
};

/**
 * Generate explanation for a wrong answer
 * @param {string} question - The question text
 * @param {string} correctAnswer - The correct answer text
 * @returns {Promise<string>} - AI-generated explanation
 */
const generateExplanation = async (question, correctAnswer) => {
  const prompt = `In one sentence, explain why '${correctAnswer}' is right for: '${question}'`;
  try {
    return await callGroq(prompt);
  } catch (error) {
    console.error('Failed to generate explanation:', error.message);
    return `The correct answer is: ${correctAnswer}`;
  }
};

/**
 * Submit a quiz and calculate results
 * POST /api/quiz/submit
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next
 */
const submitQuiz = async (req, res, next) => {
  try {
    const { documentId, questions } = req.body;
    const userId = req.user.userId;

    // Validate input
    if (!documentId || !questions || !Array.isArray(questions)) {
      const error = new Error('documentId and questions array are required');
      error.status = 400;
      throw error;
    }

    // Verify document ownership
    await verifyDocumentOwnership(documentId, userId);

    // Calculate score
    let score = 0;
    const total = questions.length;
    const processedQuestions = [];

    for (const q of questions) {
      const isCorrect = q.selectedIndex === q.correctIndex;
      if (isCorrect) {
        score++;
      }

      // Prepare question result
      const questionResult = {
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        selectedIndex: q.selectedIndex,
        explanation: q.explanation || ''
      };

      // Generate AI explanation for wrong answers
      if (!isCorrect) {
        const correctAnswer = q.options[q.correctIndex];
        const aiExplanation = await generateExplanation(q.question, correctAnswer);
        questionResult.explanation = aiExplanation;
      }

      processedQuestions.push(questionResult);
    }

    // Save quiz result
    const quizResult = await QuizResult.create({
      userId,
      documentId,
      score,
      total,
      questions: processedQuestions
    });

    res.json({
      success: true,
      result: {
        id: quizResult._id,
        documentId: quizResult.documentId,
        score: quizResult.score,
        total: quizResult.total,
        percentage: Math.round((score / total) * 100),
        takenAt: quizResult.takenAt,
        questions: processedQuestions
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitQuiz
};
