const { Flashcard, Document } = require('../models');
const { callGroq, MODEL_CONFIG } = require('../utils/groq');

/**
 * Get flashcards by document ID
 * GET /api/documents/:documentId/flashcards
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next
 */
const getFlashcardsByDocument = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { documentId } = req.params;

    const flashcards = await Flashcard.find({
      userId,
      documentId,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: flashcards.length,
      flashcards,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all flashcards for user
 * GET /api/flashcards
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next
 */
const getAllFlashcards = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { documentId, favorite } = req.query;

    const query = { userId };
    if (documentId) query.documentId = documentId;
    if (favorite === 'true') query.isFavorite = true;

    const flashcards = await Flashcard.find(query)
      .populate('documentId', 'originalName')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: flashcards.length,
      flashcards,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle flashcard favorite status
 * PATCH /api/flashcards/:id/favorite
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next
 */
const toggleFavorite = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    const { isFavorite } = req.body;

    const flashcard = await Flashcard.findOneAndUpdate(
      { _id: id, userId },
      { isFavorite },
      { new: true }
    );

    if (!flashcard) {
      const error = new Error('Flashcard not found');
      error.status = 404;
      throw error;
    }

    res.json({
      success: true,
      flashcard,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a flashcard
 * DELETE /api/flashcards/:id
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next
 */
const deleteFlashcard = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    const flashcard = await Flashcard.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!flashcard) {
      const error = new Error('Flashcard not found');
      error.status = 404;
      throw error;
    }

    res.json({
      success: true,
      message: 'Flashcard deleted',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Generate flashcards using AI
 * POST /api/documents/:documentId/flashcards/generate
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next
 */
const generateFlashcards = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { documentId } = req.params;

    // Verify document exists and belongs to user
    const doc = await Document.findOne({ _id: documentId, userId });
    if (!doc) {
      const error = new Error('Document not found');
      error.status = 404;
      throw error;
    }

    // Get existing flashcards to avoid duplicates
    const existingFlashcards = await Flashcard.find({ documentId, userId });
    const existingQuestions = existingFlashcards.map(c => c.front).join('\n');

    // Generate flashcards using Groq with improved prompt
    const systemPrompt = `You are a study flashcard generator for university students.
Generate 15 flashcards from this document.

Each flashcard must be:
- question: A specific question from the PDF content.
  Must end with ?
  Types: definition ("What is X?"), concept ("How does X work?"),
  comparison ("What is the difference between X and Y?"),
  example ("Give an example of X")
  NEVER just a topic name like "Cloud Computing"

- answer: Clear 2-3 sentence answer directly from the PDF.

Return ONLY a raw JSON array. No markdown. No explanation.
[{"question":"...?","answer":"..."}]`;

    let userPrompt = `Here is the document content:\n${doc.extractedText?.slice(0, 8000)}\n\nGenerate flashcards strictly based on this content only.`;
    
    if (existingQuestions) {
      userPrompt += `\n\nAlready generated questions (do NOT repeat these):\n${existingQuestions}`;
    }

    const response = await callGroq(userPrompt, systemPrompt, MODEL_CONFIG.smart);

    let flashcardsData;
    try {
      const clean = response.replace(/```json|```/g, '').trim();
      flashcardsData = JSON.parse(clean);
    } catch (e) {
      const error = new Error('Failed to parse flashcards from AI response');
      error.status = 500;
      throw error;
    }

    // Save new flashcards to database (append to existing)
    const savedFlashcards = await Promise.all(
      flashcardsData.map(card =>
        Flashcard.create({
          userId,
          documentId,
          front: card.question,
          back: card.answer,
        })
      )
    );

    res.json({
      success: true,
      count: savedFlashcards.length,
      flashcards: savedFlashcards,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFlashcardsByDocument,
  getAllFlashcards,
  toggleFavorite,
  deleteFlashcard,
  generateFlashcards,
};
