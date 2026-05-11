const express = require('express');
const { InterviewSession } = require('../models');
const { callGroq, MODEL_CONFIG } = require('../utils/groq');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// All interview routes require authentication
router.use(authMiddleware);

// Filler words to detect
const FILLER_WORDS = [
  'um', 'uh', 'like', 'you know', 'basically',
  'actually', 'literally', 'i mean', 'kind of',
  'sort of', 'i think', 'maybe', 'i guess'
];

/**
 * Count filler words in transcript
 */
const countFillerWords = (text) => {
  const lowerText = text.toLowerCase();
  const found = [];
  
  FILLER_WORDS.forEach(filler => {
    const regex = new RegExp(`\\b${filler}\\b`, 'g');
    const matches = lowerText.match(regex);
    if (matches) {
      for (let i = 0; i < matches.length; i++) {
        found.push(filler);
      }
    }
  });
  
  return {
    count: found.length,
    words: found
  };
};

/**
 * POST /api/interview/start
 * Start a new interview session
 */
router.post('/start', async (req, res) => {
  try {
    console.log('[Interview Start] Request received:', req.body);
    const { topic, questionCount = 5 } = req.body;
    const userId = req.user.userId;

    if (!topic) {
      console.log('[Interview Start] Missing topic');
      return res.status(400).json({ error: 'Topic is required' });
    }

    // Validate question count
    const count = Math.min(Math.max(parseInt(questionCount) || 5, 1), 20);
    console.log(`[Interview Start] Generating ${count} questions on topic: "${topic}"`);

    // Check GROQ_API_KEY
    if (!process.env.GROQ_API_KEY) {
      console.error('[Interview Start] GROQ_API_KEY is not set');
      return res.status(500).json({ error: 'AI service not configured' });
    }

    // Generate questions using Groq
    const systemPrompt = `You are an expert interview question generator.

CRITICAL: Generate EXACTLY ${count} interview questions. No more, no less.

Question type distribution:
- ${Math.ceil(count * 0.4)} conceptual/theoretical questions
- ${Math.ceil(count * 0.4)} practical/scenario-based questions  
- ${Math.max(1, Math.floor(count * 0.2))} behavioral question(s) (STAR method appropriate)

For each question, provide expected keywords that would be in a good answer.

STRICT REQUIREMENTS:
1. Return EXACTLY ${count} questions in the JSON array
2. Return ONLY the raw JSON array - no markdown code blocks, no explanations
3. Do not include any text before or after the JSON

Format:
[
  {"question":"...","expectedKeywords":["kw1","kw2","kw3"]},
  ... (exactly ${count} items)
]`;

    const userPrompt = `Generate EXACTLY ${count} interview questions on topic: ${topic}`;
    
    console.log('[Interview Start] Calling Groq API...');
    const response = await callGroq(userPrompt, systemPrompt, MODEL_CONFIG.smart);
    console.log('[Interview Start] Groq response received, length:', response.length);

    let questions;
    try {
      const clean = response.replace(/```json|```/g, '').trim();
      questions = JSON.parse(clean);
      console.log(`[Interview Start] Parsed ${questions.length} questions, requested ${count}`);
      
      // Validate question count - slice to exact count if AI generated too many
      if (questions.length !== count) {
        console.warn(`[Interview Start] AI generated ${questions.length} questions but ${count} requested. Slicing to ${count}.`);
        questions = questions.slice(0, count);
      }
    } catch (e) {
      console.error('[Interview Start] Failed to parse questions:', e.message);
      console.error('[Interview Start] Raw response:', response.substring(0, 500));
      return res.status(500).json({ error: 'Failed to parse AI response' });
    }

    // Create interview session
    const session = await InterviewSession.create({
      userId,
      topic,
      questions: questions.map(q => ({
        question: q.question,
        expectedKeywords: q.expectedKeywords || [],
        userAnswer: '',
        scores: {},
        overallScore: 0,
        fillerWordCount: 0,
        fillerWords: []
      }))
    });

    console.log(`[Interview Start] Session created: ${session._id} with ${session.questions.length} questions`);

    // Return sessionId and all questions
    res.json({
      success: true,
      sessionId: session._id,
      questions: session.questions,
      totalQuestions: session.questions.length
    });
  } catch (error) {
    console.error('Start interview error:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ 
      error: error.message || 'Failed to start interview',
      details: error.stack?.split('\n')[0]
    });
  }
});

/**
 * POST /api/interview/answer
 * Submit answer for a question
 */
router.post('/answer', async (req, res) => {
  try {
    const { sessionId, questionIndex, answer } = req.body;
    const userId = req.user.userId;

    if (!sessionId || questionIndex === undefined || !answer) {
      return res.status(400).json({ error: 'sessionId, questionIndex, and answer are required' });
    }

    // Get session
    const session = await InterviewSession.findOne({ _id: sessionId, userId });
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    if (questionIndex >= session.questions.length) {
      return res.status(400).json({ error: 'Invalid question index' });
    }

    const question = session.questions[questionIndex];
    
    // Count filler words
    const fillerResult = countFillerWords(answer);

    // Evaluate answer using Groq
    const systemPrompt = `You are an expert interview coach and evaluator.
Evaluate the candidate's answer strictly and return ONLY raw JSON, no markdown.

Score each dimension from 1-10 (be critical, realistic scores).
Provide 1-sentence feedback for each dimension.

Dimensions:
- correctness: Factual accuracy
- completeness: Covers all key points
- clarity: Easy to understand, well-structured
- confidence: Assertiveness, certainty (note filler words)
- starMethod: Uses Situation-Task-Action-Result format (for behavioral)
- keywords: Includes relevant technical/domain keywords
- conciseness: Not too long, not too short

Return EXACTLY this JSON structure:
{
  "correctness": {"score": N, "feedback": "..."},
  "completeness": {"score": N, "feedback": "..."},
  "clarity": {"score": N, "feedback": "..."},
  "confidence": {"score": N, "feedback": "..."},
  "starMethod": {"score": N, "feedback": "..."},
  "keywords": {"score": N, "feedback": "..."},
  "conciseness": {"score": N, "feedback": "..."},
  "overallScore": N,
  "quickTip": "One actionable tip for improvement"
}`;

    const userPrompt = `Question: ${question.question}
Expected keywords: ${question.expectedKeywords?.join(', ') || 'N/A'}

Candidate answer: ${answer}

Filler word count: ${fillerResult.count} (${fillerResult.words.join(', ') || 'none detected'})

Evaluate this interview answer.`;

    const evaluationResponse = await callGroq(userPrompt, systemPrompt, MODEL_CONFIG.smart);

    let evaluation;
    try {
      const clean = evaluationResponse.replace(/```json|```/g, '').trim();
      evaluation = JSON.parse(clean);
    } catch (e) {
      console.error('Failed to parse evaluation:', evaluationResponse);
      // Provide fallback evaluation
      evaluation = {
        correctness: { score: 5, feedback: 'Unable to evaluate automatically' },
        completeness: { score: 5, feedback: 'Unable to evaluate automatically' },
        clarity: { score: 5, feedback: 'Unable to evaluate automatically' },
        confidence: { score: 5, feedback: `${fillerResult.count} filler words detected` },
        starMethod: { score: 5, feedback: 'Unable to evaluate automatically' },
        keywords: { score: 5, feedback: 'Unable to evaluate automatically' },
        conciseness: { score: 5, feedback: 'Unable to evaluate automatically' },
        overallScore: 5,
        quickTip: 'Practice speaking clearly without filler words'
      };
    }

    // Update question in session
    session.questions[questionIndex].userAnswer = answer;
    session.questions[questionIndex].scores = {
      correctness: evaluation.correctness || { score: 5, feedback: 'N/A' },
      completeness: evaluation.completeness || { score: 5, feedback: 'N/A' },
      clarity: evaluation.clarity || { score: 5, feedback: 'N/A' },
      confidence: evaluation.confidence || { score: 5, feedback: 'N/A' },
      starMethod: evaluation.starMethod || { score: 5, feedback: 'N/A' },
      keywords: evaluation.keywords || { score: 5, feedback: 'N/A' },
      conciseness: evaluation.conciseness || { score: 5, feedback: 'N/A' }
    };
    session.questions[questionIndex].overallScore = evaluation.overallScore || 5;
    session.questions[questionIndex].fillerWordCount = fillerResult.count;
    session.questions[questionIndex].fillerWords = fillerResult.words;
    session.questions[questionIndex].quickTip = evaluation.quickTip || 'Practice more';

    await session.save();

    // Determine next question
    const nextQuestion = questionIndex < session.questions.length - 1 
      ? session.questions[questionIndex + 1] 
      : null;

    res.json({
      success: true,
      scores: session.questions[questionIndex].scores,
      overallScore: evaluation.overallScore,
      quickTip: evaluation.quickTip,
      fillerCount: fillerResult.count,
      nextQuestion,
      isLast: !nextQuestion
    });
  } catch (error) {
    console.error('Submit answer error:', error);
    res.status(500).json({ error: 'Failed to evaluate answer' });
  }
});

/**
 * POST /api/interview/complete
 * Complete interview and calculate final scores
 */
router.post('/complete', async (req, res) => {
  try {
    const { sessionId } = req.body;
    const userId = req.user.userId;

    const session = await InterviewSession.findOne({ _id: sessionId, userId });
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Calculate overall session score
    const answeredQuestions = session.questions.filter(q => q.overallScore > 0);
    const overallSessionScore = answeredQuestions.length > 0
      ? answeredQuestions.reduce((sum, q) => sum + q.overallScore, 0) / answeredQuestions.length
      : 0;

    session.overallSessionScore = Math.round(overallSessionScore * 10) / 10;
    session.completedAt = new Date();
    await session.save();

    res.json({
      success: true,
      session: {
        id: session._id,
        topic: session.topic,
        overallScore: session.overallSessionScore,
        completedAt: session.completedAt,
        questions: session.questions
      }
    });
  } catch (error) {
    console.error('Complete interview error:', error);
    res.status(500).json({ error: 'Failed to complete interview' });
  }
});

/**
 * GET /api/interview/sessions
 * Get all interview sessions for user
 */
router.get('/sessions', async (req, res) => {
  try {
    const userId = req.user.userId;

    const sessions = await InterviewSession.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('_id topic overallSessionScore completedAt createdAt');

    res.json({
      success: true,
      sessions: sessions.map(s => ({
        id: s._id,
        topic: s.topic,
        overallScore: s.overallSessionScore,
        completedAt: s.completedAt,
        createdAt: s.createdAt
      }))
    });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

/**
 * GET /api/interview/sessions/:id
 * Get single session details
 */
router.get('/sessions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    console.log(`[Get Session] Fetching session ${id} for user ${userId}`);

    const session = await InterviewSession.findOne({ _id: id, userId });
    if (!session) {
      console.log(`[Get Session] Session ${id} not found`);
      return res.status(404).json({ error: 'Session not found' });
    }

    console.log(`[Get Session] Found session with ${session.questions.length} questions`);

    res.json({
      success: true,
      session: {
        id: session._id,
        topic: session.topic,
        overallScore: session.overallSessionScore,
        completedAt: session.completedAt,
        createdAt: session.createdAt,
        questions: session.questions
      }
    });
  } catch (error) {
    console.error('[Get Session] Error:', error.message);
    res.status(500).json({ 
      error: error.message || 'Failed to fetch session',
      details: error.stack?.split('\n')[0]
    });
  }
});

/**
 * DELETE /api/interview/sessions/:id
 * Delete a session
 */
router.delete('/sessions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    console.log(`[Delete Session] Deleting session ${id} for user ${userId}`);

    const session = await InterviewSession.findOne({ _id: id, userId });
    if (!session) {
      console.log(`[Delete Session] Session ${id} not found`);
      return res.status(404).json({ error: 'Session not found' });
    }

    await InterviewSession.deleteOne({ _id: id, userId });
    console.log(`[Delete Session] Successfully deleted session ${id}`);

    res.json({
      success: true,
      message: 'Session deleted successfully'
    });
  } catch (error) {
    console.error('[Delete Session] Error:', error.message);
    res.status(500).json({ 
      error: error.message || 'Failed to delete session',
      details: error.stack?.split('\n')[0]
    });
  }
});

module.exports = router;
