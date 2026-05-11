'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Button, Card } from '@/components/ui';
import api from '@/lib/api';
import { QuizQuestion } from '@/types';
import toast from 'react-hot-toast';

type QuizState = 'idle' | 'generating' | 'active' | 'submitted' | 'results';

/**
 * Quiz page with state machine: idle → generating → active → submitted → results
 */
export default function QuizPage() {
  const { docId } = useParams<{ docId: string }>();
  const [quizState, setQuizState] = useState<QuizState>('idle');
  const [questionCount, setQuestionCount] = useState(5);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const generateQuiz = async () => {
    setQuizState('generating');
    try {
      const response = await api.post('/ai/quiz', {
        documentId: docId,
        count: questionCount,
      });
      setQuestions(response.data.questions);
      setQuizState('active');
      setCurrentIndex(0);
      setAnswers([]);
      setSelectedAnswer(null);
    } catch (error) {
      toast.error('Failed to generate quiz');
      setQuizState('idle');
    }
  };

  const handleSelectAnswer = (index: number) => {
    if (selectedAnswer === index) return;
    setSelectedAnswer(index);
  };

  const handleNext = () => {
    if (selectedAnswer === null) return;

    const newAnswers = [...answers, selectedAnswer];
    setAnswers(newAnswers);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswer(null);
    } else {
      submitQuiz(newAnswers);
    }
  };

  const submitQuiz = async (finalAnswers: number[]) => {
    setSubmitting(true);
    setQuizState('submitted');

    try {
      const answeredQuestions = questions.map((q, i) => ({
        ...q,
        selectedIndex: finalAnswers[i],
      }));

      const response = await api.post('/quiz/submit', {
        documentId: docId,
        questions: answeredQuestions,
      });

      setResult(response.data.result);
      setQuizState('results');
    } catch (error) {
      toast.error('Failed to submit quiz');
      setQuizState('active');
    } finally {
      setSubmitting(false);
    }
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 70) return 'text-sky-light';
    if (percentage >= 50) return 'text-gold';
    return 'text-red-400';
  };

  // IDLE STATE
  if (quizState === 'idle') {
    return (
      <div className="max-w-xl mx-auto text-center py-16">
        <h1 className="font-sora text-3xl font-bold text-navy mb-8">Generate Quiz</h1>

        <p className="font-dm text-navy-light mb-6">Select number of questions:</p>

        <div className="flex justify-center gap-3 mb-8">
          {[5, 10, 15].map((count) => (
            <button
              key={count}
              onClick={() => setQuestionCount(count)}
              className={`
                px-6 py-3 rounded-full font-sora font-semibold transition-all
                ${questionCount === count
                  ? 'bg-sky text-white'
                  : 'bg-cream-mid text-navy hover:bg-cream-dark'
                }
              `}
            >
              {count}
            </button>
          ))}
        </div>

        <Button variant="accent" onClick={generateQuiz}>
          Start Quiz
        </Button>
      </div>
    );
  }

  // GENERATING STATE
  if (quizState === 'generating') {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="relative mb-6">
          <div className="w-16 h-16 border-4 border-cream-dark rounded-full" />
          <div className="absolute inset-0 w-16 h-16 border-4 border-sky rounded-full border-t-transparent animate-spin" />
        </div>
        <p className="font-dm text-lg text-navy italic">
          Groq is generating your quiz...
        </p>
      </div>
    );
  }

  // ACTIVE STATE
  if (quizState === 'active' && questions.length > 0) {
    const currentQuestion = questions[currentIndex];
    const progress = ((currentIndex) / questions.length) * 100;

    return (
      <div className="max-w-2xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="h-2 bg-cream-dark rounded-full overflow-hidden">
            <div
              className="h-full bg-sky transition-all duration-500 ease-out rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="font-dm text-sm text-navy-light mt-2 text-right">
            Question {currentIndex + 1} of {questions.length}
          </p>
        </div>

        {/* Question Card */}
        <Card variant="cream" className="mb-6">
          <h2 className="font-sora text-lg font-semibold text-navy mb-6 leading-relaxed">
            {currentQuestion.question}
          </h2>

          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleSelectAnswer(index)}
                className={`
                  w-full text-left px-4 py-3 rounded-lg font-dm text-sm
                  border-2 transition-all duration-200
                  ${selectedAnswer === index
                    ? 'bg-sky text-white border-sky'
                    : 'bg-cream-mid text-navy border-cream-dark hover:border-sky'
                  }
                `}
              >
                <span className="font-semibold mr-3">
                  {String.fromCharCode(65 + index)}.
                </span>
                {option}
              </button>
            ))}
          </div>
        </Card>

        {/* Next Button */}
        <div className="flex justify-end">
          <Button
            variant="accent"
            onClick={handleNext}
            disabled={selectedAnswer === null}
          >
            {currentIndex < questions.length - 1 ? 'Next →' : 'Submit Quiz'}
          </Button>
        </div>
      </div>
    );
  }

  // RESULTS STATE
  if (quizState === 'results' && result) {
    const percentage = Math.round((result.score / result.total) * 100);

    return (
      <div className="max-w-3xl mx-auto">
        {/* Score Card */}
        <Card variant="navy" className="text-center mb-8">
          <p className="font-sora text-sm text-sky-pale uppercase tracking-wide mb-2">
            Your Score
          </p>
          <div className={`font-sora text-6xl font-bold ${getScoreColor(percentage)}`}>
            {percentage}%
          </div>
          <p className="font-dm text-sky-light/70 mt-2">
            {result.score} out of {result.total} correct
          </p>
        </Card>

        {/* Question Review */}
        <div className="space-y-4 mb-8">
          <h3 className="font-sora text-lg font-semibold text-navy">Question Review</h3>

          {result.questions.map((q: any, index: number) => {
            const isCorrect = q.selectedIndex === q.correctIndex;

            return (
              <Card
                key={index}
                variant={isCorrect ? 'sky' : 'cream'}
                className={!isCorrect ? 'border-l-4 border-l-red-400' : ''}
              >
                <div className="flex items-start gap-3 mb-3">
                  {isCorrect ? (
                    <div className="w-6 h-6 bg-sky/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-sky" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  ) : (
                    <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </div>
                  )}
                  <div>
                    <p className="font-sora text-sm font-semibold text-navy">
                      Question {index + 1}
                    </p>
                    <p className="font-dm text-sm text-navy-light">
                      Your answer: {q.options[q.selectedIndex]} •
                      Correct: {q.options[q.correctIndex]}
                    </p>
                  </div>
                </div>

                {/* AI Explanation */}
                {q.explanation && (
                  <div className="bg-cream rounded-lg p-3 mt-2">
                    <p className="font-dm text-sm text-navy-light italic">
                      <span className="font-semibold not-italic">Explanation: </span>
                      {q.explanation}
                    </p>
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <Button variant="outline" onClick={() => setQuizState('idle')}>
            Retake Quiz
          </Button>
          <Link href="/dashboard/documents">
            <Button variant="accent">Back to Documents</Button>
          </Link>
        </div>
      </div>
    );
  }

  return null;
}
