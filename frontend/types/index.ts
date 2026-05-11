/**
 * User type
 */
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

/**
 * Document type
 */
export interface Document {
  _id: string;
  userId: string;
  filename: string;
  originalName: string;
  fileSizeKB: number;
  uploadedAt: string;
  extractedText?: string;
  summary: string;
}

/**
 * Flashcard type
 */
export interface Flashcard {
  id: string;
  userId: string;
  documentId: string;
  front: string;
  back: string;
  isFavorite: boolean;
  createdAt: string;
}

/**
 * Quiz question type
 */
export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  selectedIndex: number;
  explanation: string;
}

/**
 * Quiz result type
 */
export interface QuizResult {
  id: string;
  userId: string;
  documentId: string;
  document?: {
    _id: string;
    originalName: string;
  };
  score: number;
  total: number;
  percentage: number;
  takenAt: string;
  questions: QuizQuestion[];
}

/**
 * Dashboard stats type
 */
export interface DashboardStats {
  totalDocuments: number;
  totalFlashcards: number;
  flashcardsFavorited: number;
  quizzesTaken: number;
  averageScore: number;
  recentActivity: ActivityItem[];
}

/**
 * Activity item for recent activity feed
 */
export interface ActivityItem {
  type: 'document' | 'quiz';
  id: string;
  title: string;
  score?: number;
  total?: number;
  date: string;
}

/**
 * AI flashcard generation request
 */
export interface GenerateFlashcardsRequest {
  documentId: string;
  count?: number;
}

/**
 * AI quiz generation request
 */
export interface GenerateQuizRequest {
  documentId: string;
  count?: number;
}

/**
 * AI chat request
 */
export interface ChatRequest {
  documentId: string;
  message: string;
  history?: { role: 'user' | 'assistant'; content: string }[];
}

/**
 * AI chat response
 */
export interface ChatResponse {
  reply: string;
}

/**
 * Resume analysis response
 */
export interface ResumeAnalysis {
  strengths: string[];
  gaps: string[];
  interviewQuestions: {
    q: string;
    hint: string;
  }[];
}

/**
 * Explanation request
 */
export interface ExplainRequest {
  documentId: string;
  concept: string;
}

/**
 * API response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}
