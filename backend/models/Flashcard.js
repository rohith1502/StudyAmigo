const mongoose = require('mongoose');

/**
 * Flashcard Schema
 * @typedef {Object} Flashcard
 * @property {mongoose.Types.ObjectId} userId - Reference to the owning User
 * @property {mongoose.Types.ObjectId} documentId - Reference to source Document
 * @property {string} front - Question/prompt side of the card
 * @property {string} back - Answer side of the card
 * @property {boolean} isFavorite - Whether user has favorited this card
 * @property {Date} createdAt - Creation timestamp
 */
const flashcardSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: [true, 'Document ID is required'],
    index: true
  },
  front: {
    type: String,
    required: [true, 'Front side content is required'],
    trim: true,
    maxlength: [500, 'Front content cannot exceed 500 characters']
  },
  back: {
    type: String,
    required: [true, 'Back side content is required'],
    trim: true,
    maxlength: [1000, 'Back content cannot exceed 1000 characters']
  },
  isFavorite: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

/**
 * Compound index for user's flashcards by document
 */
flashcardSchema.index({ userId: 1, documentId: 1, createdAt: -1 });

/**
 * Index for fetching favorite flashcards
 */
flashcardSchema.index({ userId: 1, isFavorite: 1 });

module.exports = mongoose.model('Flashcard', flashcardSchema);
