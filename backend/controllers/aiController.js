const { Document, Flashcard } = require('../models');
const { MODEL_CONFIG, callGroq, callGroqJSON } = require('../utils/groq');
const Groq = require('groq-sdk');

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
 * System prompts for AI generation
 */
const SYSTEM_PROMPTS = {
  flashcards: 'You are a study card generator. Output ONLY JSON.',
  quiz: 'You are a quiz generator. Create multiple choice questions from the provided text. Output ONLY JSON.',
  resume: 'You are a career coach analyzing resumes. Output ONLY JSON.',
  explain: 'You are an expert tutor. Explain concepts clearly with real-world examples.',
  chat: 'You are a helpful tutor. Use ONLY context below.\n\n'
};

/**
 * Generate flashcards from document text
 * POST /api/ai/flashcards
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next
 */
const generateFlashcards = async (req, res, next) => {
  try {
    const { documentId, count = 10 } = req.body;
    const userId = req.user.userId;

    // Verify ownership and get document
    const document = await verifyDocumentOwnership(documentId, userId);

    // Validate count
    const cardCount = Math.min(Math.max(parseInt(count) || 10, 1), 50);

    // Build prompt
    const prompt = `From the text, extract ${cardCount} key concepts.
Return JSON array: [{"front":"concept","back":"explanation"}]
TEXT: ${document.extractedText}`;

    // Generate flashcards via Groq (use smart model for quality)
    const flashcardsData = await callGroqJSON(prompt, SYSTEM_PROMPTS.flashcards, MODEL_CONFIG.smart);

    if (!Array.isArray(flashcardsData)) {
      throw new Error('Invalid flashcard format received from AI');
    }

    // Bulk save flashcards
    const flashcardsToSave = flashcardsData.map(card => ({
      userId,
      documentId,
      front: card.front?.substring(0, 500) || 'Untitled',
      back: card.back?.substring(0, 1000) || 'No explanation',
      isFavorite: false
    }));

    const savedFlashcards = await Flashcard.insertMany(flashcardsToSave);

    res.json({
      success: true,
      count: savedFlashcards.length,
      flashcards: savedFlashcards
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Generate quiz questions from document text
 * POST /api/ai/quiz
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next
 */
const generateQuiz = async (req, res, next) => {
  try {
    const { documentId, count = 5 } = req.body;
    const userId = req.user.userId;

    // Verify ownership and get document
    const document = await verifyDocumentOwnership(documentId, userId);

    // Validate count
    const questionCount = Math.min(Math.max(parseInt(count) || 5, 1), 20);

    // Build prompt
    const prompt = `Generate ${questionCount} multiple choice questions from the text.
Return JSON array with this exact structure:
[{
  "question": "Question text",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctIndex": 0,
  "explanation": "Why this is correct"
}]
TEXT: ${document.extractedText}`;

    // Generate quiz via Groq (use smart model for quality)
    const quizData = await callGroqJSON(prompt, SYSTEM_PROMPTS.quiz, MODEL_CONFIG.smart);

    if (!Array.isArray(quizData)) {
      throw new Error('Invalid quiz format received from AI');
    }

    res.json({
      success: true,
      count: quizData.length,
      documentId,
      questions: quizData
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Chat with document context
 * POST /api/ai/chat
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next
 */
const chatWithDocument = async (req, res, next) => {
  try {
    const { documentId, message, history = [] } = req.body;
    const userId = req.user.userId;

    // Verify ownership and get document
    const document = await verifyDocumentOwnership(documentId, userId);

    // Validate message
    if (!message || !message.trim()) {
      const error = new Error('Message is required');
      error.status = 400;
      throw error;
    }

    // Build messages array
    const messages = [
      {
        role: 'system',
        content: `${SYSTEM_PROMPTS.chat}${document.extractedText}`
      }
    ];

    // Add history
    if (Array.isArray(history)) {
      history.forEach(msg => {
        if (msg.role && msg.content) {
          messages.push({
            role: msg.role,
            content: msg.content
          });
        }
      });
    }

    // Add current message
    messages.push({
      role: 'user',
      content: message.trim()
    });

    // Call Groq directly for multi-turn (use fast model for low latency)
    const client = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const response = await client.chat.completions.create({
      model: MODEL_CONFIG.fast,
      messages,
      max_tokens: 4096,
      temperature: 0.4
    });

    const reply = response.choices[0].message.content;

    res.json({
      success: true,
      reply
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Analyze resume
 * POST /api/ai/resume-analysis
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next
 */
const analyzeResume = async (req, res, next) => {
  try {
    const { documentId } = req.body;
    const userId = req.user.userId;

    // Verify ownership and get document
    const document = await verifyDocumentOwnership(documentId, userId);

    // Build prompt
    const prompt = `Analyze this resume. Return JSON with this exact structure:
{
  "strengths": ["strength 1", "strength 2"],
  "gaps": ["gap 1", "gap 2"],
  "interviewQuestions": [
    {"q": "Question text", "hint": "Hint for answering"}
  ]
}
RESUME TEXT: ${document.extractedText}`;

    // Generate analysis via Groq (use smart model for quality)
    const analysis = await callGroqJSON(prompt, SYSTEM_PROMPTS.resume, MODEL_CONFIG.smart);

    res.json({
      success: true,
      analysis
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Explain a concept from document
 * POST /api/ai/explain
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next
 */
const explainConcept = async (req, res, next) => {
  try {
    const { documentId, concept } = req.body;
    const userId = req.user.userId;

    // Verify ownership and get document
    const document = await verifyDocumentOwnership(documentId, userId);

    // Validate concept
    if (!concept || !concept.trim()) {
      const error = new Error('Concept is required');
      error.status = 400;
      throw error;
    }

    // Build prompt
    const prompt = `Based on the document text, explain this concept clearly and provide one real-world example:

Concept: ${concept}

Document Context: ${document.extractedText}

Format your response as:
EXPLANATION: [clear explanation]

REAL-WORLD EXAMPLE: [concrete example]`;

    // Generate explanation via Groq (use smart model for quality)
    const explanation = await callGroq(prompt, SYSTEM_PROMPTS.explain, MODEL_CONFIG.smart);

    res.json({
      success: true,
      concept: concept.trim(),
      explanation
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateFlashcards,
  generateQuiz,
  chatWithDocument,
  analyzeResume,
  explainConcept
};
