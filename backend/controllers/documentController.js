const fs = require('fs');
const path = require('path');
const { Document } = require('../models');
const { extractTextFromPDF } = require('../utils/pdfParser');
const { callGroq, MODEL_CONFIG } = require('../utils/groq');

/**
 * System prompt for document summarization
 * @constant {string}
 */
const SUMMARY_SYSTEM_PROMPT = 'You are a concise academic summarizer.';

/**
 * Generate a summary prompt for Groq
 * @param {string} text - The extracted document text
 * @returns {string} - Formatted prompt
 */
const generateSummaryPrompt = (text) => {
  return `Summarize this document in exactly 120 words. Text: ${text}`;
};

/**
 * Calculate file size in KB
 * @param {number} bytes - File size in bytes
 * @returns {number} - File size in KB (rounded)
 */
const getFileSizeKB = (bytes) => {
  return Math.round(bytes / 1024);
};

/**
 * Upload and process a PDF document
 * 1. Extract text from PDF
 * 2. Generate AI summary
 * 3. Save to database
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @returns {Promise<void>}
 */
const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      const error = new Error('No file uploaded');
      error.status = 400;
      throw error;
    }

    const filePath = req.file.path;
    const userId = req.user.userId;

    // Extract text from PDF
    let extractedText;
    try {
      extractedText = await extractTextFromPDF(filePath);
    } catch (error) {
      // Clean up file on extraction error
      fs.unlinkSync(filePath);
      throw error;
    }

    // Generate summary via Groq
    let summary;
    try {
      const prompt = generateSummaryPrompt(extractedText);
      summary = await callGroq(prompt, SUMMARY_SYSTEM_PROMPT);
    } catch (error) {
      console.error('Summary generation failed:', error.message);
      summary = 'Summary generation failed. Please try again later.';
    }

    // Save document to database
    const document = await Document.create({
      userId,
      filename: req.file.filename,
      originalName: req.file.originalname,
      fileSizeKB: getFileSizeKB(req.file.size),
      extractedText,
      summary
    });

    res.status(201).json({
      success: true,
      document: {
        id: document._id,
        filename: document.filename,
        originalName: document.originalName,
        fileSizeKB: document.fileSizeKB,
        uploadedAt: document.uploadedAt,
        summary: document.summary
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all documents for the authenticated user
 * Sorted by upload date descending
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @returns {Promise<void>}
 */
const getAllDocuments = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const documents = await Document.find({ userId })
      .select('-extractedText -__v')
      .sort({ uploadedAt: -1 });

    res.json({
      success: true,
      count: documents.length,
      documents
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single document by ID
 * Verifies document ownership
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @returns {Promise<void>}
 */
const getDocument = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const documentId = req.paramsId;

    const document = await Document.findOne({
      _id: documentId,
      userId
    }).select('-__v');

    if (!document) {
      const error = new Error('Document not found');
      error.status = 404;
      throw error;
    }

    res.json({
      success: true,
      document
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a document
 * Removes from database and deletes file from disk
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @returns {Promise<void>}
 */
const deleteDocument = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const documentId = req.paramsId;

    // Find and verify ownership
    const document = await Document.findOne({
      _id: documentId,
      userId
    });

    if (!document) {
      const error = new Error('Document not found');
      error.status = 404;
      throw error;
    }

    // Delete file from disk
    const filePath = path.join(__dirname, '..', 'uploads', document.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await Document.deleteOne({ _id: documentId });

    res.json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Chat with document using Groq AI
 * Takes user message and document context, returns AI response
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @returns {Promise<void>}
 */
const chatDocument = async (req, res, next) => {
  try {
    const { id: documentId } = req.params;
    const { message } = req.body;
    const userId = req.user.userId;

    if (!message || message.trim() === '') {
      const error = new Error('Message is required');
      error.status = 400;
      throw error;
    }

    // Find document and verify ownership
    const document = await Document.findOne({ _id: documentId, userId });
    if (!document) {
      const error = new Error('Document not found');
      error.status = 404;
      throw error;
    }

    // System prompt with document context (limit to ~6000 chars to stay under token limit)
    const docText = document.extractedText?.slice(0, 6000) || 'No document text available.';
    const systemPrompt = `You are a helpful study assistant. Answer questions based on this document:\n\n${docText}`;

    // Call Groq API
    const reply = await callGroq(message, systemPrompt, MODEL_CONFIG.fast);

    res.json({
      success: true,
      reply
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadDocument,
  getAllDocuments,
  getDocument,
  deleteDocument,
  chatDocument
};
