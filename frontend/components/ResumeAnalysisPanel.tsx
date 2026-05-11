'use client';

import React, { useState } from 'react';
import { Button, Card } from '@/components/ui';
import api from '@/lib/api';
import toast from 'react-hot-toast';

/**
 * Resume analysis result interface
 */
interface ResumeAnalysis {
  strengths: string[];
  gaps: string[];
  interviewQuestions: {
    q: string;
    hint: string;
  }[];
}

/**
 * ResumeAnalysisPanel component props
 */
interface ResumeAnalysisPanelProps {
  documentId: string;
}

/**
 * ResumeAnalysisPanel component
 * Analyzes resume with animated results display
 */
export const ResumeAnalysisPanel: React.FC<ResumeAnalysisPanelProps> = ({ documentId }) => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null);

  const analyzeResume = async () => {
    setLoading(true);
    setAnalysis(null);

    try {
      const response = await api.post('/ai/resume-analysis', { documentId });
      setAnalysis(response.data.analysis);
      toast.success('Resume analysis complete!');
    } catch (error) {
      toast.error('Failed to analyze resume');
    } finally {
      setLoading(false);
    }
  };

  const toggleQuestion = (index: number) => {
    setExpandedQuestion(expandedQuestion === index ? null : index);
  };

  return (
    <div className="space-y-6">
      {/* Analyze Button */}
      {!analysis && !loading && (
        <div className="text-center py-12">
          <Button variant="accent" onClick={analyzeResume}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            Analyze Resume
          </Button>
          <p className="font-dm text-sm text-navy-light mt-3">
            Get AI-powered insights on your resume strengths and gaps
          </p>
        </div>
      )}

      {/* Shimmer Loading Effect */}
      {loading && (
        <div className="space-y-4">
          <div className="flex items-center justify-center py-8">
            <div className="relative">
              {/* Groq-style shimmer */}
              <div className="w-16 h-16 rounded-lg bg-gradient-to-r from-sky via-sky-light to-sky animate-shimmer bg-[length:200%_100%]" />
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-20 bg-cream-mid rounded-[14px] animate-pulse"
                style={{ animationDelay: `${i * 100}ms` }}
              />
            ))}
          </div>
          <p className="text-center font-dm text-sm text-navy-light animate-pulse">
            Analyzing your resume...
          </p>
        </div>
      )}

      {/* Results */}
      {analysis && (
        <div className="space-y-6">
          {/* Strengths Section */}
          <div>
            <h3 className="font-sora text-sm font-semibold text-navy mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-sky" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Strengths
            </h3>
            <div className="space-y-2">
              {analysis.strengths.map((strength, index) => (
                <Card
                  key={index}
                  variant="sky"
                  className="!p-3 animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-sky/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3 text-sky" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="font-dm text-sm text-navy">{strength}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Gaps Section */}
          <div>
            <h3 className="font-sora text-sm font-semibold text-navy mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              Areas to Improve
            </h3>
            <div className="space-y-2">
              {analysis.gaps.map((gap, index) => (
                <Card
                  key={index}
                  variant="cream"
                  className="!p-3 animate-fade-in"
                  style={{ animationDelay: `${(analysis.strengths.length + index) * 100}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-gold/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 9v2m0 4h.01" />
                      </svg>
                    </div>
                    <p className="font-dm text-sm text-navy">{gap}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Interview Questions Section */}
          <div>
            <h3 className="font-sora text-sm font-semibold text-navy mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-sky-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Top Interview Questions
            </h3>
            <div className="space-y-2">
              {analysis.interviewQuestions.map((question, index) => (
                <Card
                  key={index}
                  variant="navy"
                  className="!p-0 overflow-hidden animate-fade-in cursor-pointer"
                  style={{ animationDelay: `${(analysis.strengths.length + analysis.gaps.length + index) * 100}ms` }}
                >
                  <button
                    onClick={() => toggleQuestion(index)}
                    className="w-full px-4 py-3 flex items-center justify-between text-left"
                  >
                    <p className="font-dm text-sm text-sky-light pr-4">{question.q}</p>
                    <svg
                      className={`w-4 h-4 text-sky-light flex-shrink-0 transition-transform ${
                        expandedQuestion === index ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {expandedQuestion === index && (
                    <div className="px-4 pb-3 border-t border-sky-light/20 pt-3">
                      <p className="font-dm text-xs text-sky-pale uppercase tracking-wide mb-1">Hint</p>
                      <p className="font-dm text-sm text-sky-light/80">{question.hint}</p>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>

          {/* Re-analyze Button */}
          <div className="text-center pt-4">
            <Button variant="outline" onClick={analyzeResume}>
              Re-analyze Resume
            </Button>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.4s ease-out forwards;
          opacity: 0;
        }
        @keyframes shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }
        .animate-shimmer {
          animation: shimmer 2s linear infinite;
        }
      `}</style>
    </div>
  );
};
