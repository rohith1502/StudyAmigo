const mongoose = require('mongoose');

/**
 * Document Schema
 * @typedef {Object} Document
 * @property {mongoose.Types.ObjectId} userId - Reference to the owning User
 * @property {string} filename - Stored filename on disk
 * @property {string} originalName - Original filename from upload
 * @property {number} fileSizeKB - File size in kilobytes
 * @property {Date} uploadedAt - Upload timestamp
 * @property {string} extractedText - Raw text extracted from PDF
 * @property {string} summary - AI-generated summary of the document
 */
const documentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  filename: {
    type: String,
    required: [true, 'Filename is required'],
    trim: true
  },
  originalName: {
    type: String,
    required: [true, 'Original filename is required'],
    trim: true
  },
  fileSizeKB: {
    type: Number,
    required: [true, 'File size is required'],
    min: [0, 'File size cannot be negative']
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  },
  extractedText: {
    type: String,
    default: ''
  },
  summary: {
    type: String,
    default: ''
  }
});

/**
 * Compound index for efficient user document queries
 */
documentSchema.index({ userId: 1, uploadedAt: -1 });

module.exports = mongoose.model('Document', documentSchema);
