'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Card } from '@/components/ui';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface DimensionScore {
  score: number;
  feedback: string;
}

interface QuestionScores {
  correctness: DimensionScore;
  completeness: DimensionScore;
  clarity: DimensionScore;
  confidence: DimensionScore;
  starMethod: DimensionScore;
  keywords: DimensionScore;
  conciseness: DimensionScore;
}

interface Question {
  question: string;
  expectedKeywords: string[];
  userAnswer?: string;
  scores?: QuestionScores;
  overallScore?: number;
  fillerWordCount?: number;
  quickTip?: string;
}

interface Session {
  id: string;
  topic: string;
  overallScore: number;
  completedAt?: string;
  createdAt: string;
  questions: Question[];
}

const DIMENSION_LABELS: Record<string, string> = {
  correctness: 'Correctness',
  completeness: 'Completeness',
  clarity: 'Clarity',
  confidence: 'Confidence',
  starMethod: 'STAR Method',
  keywords: 'Keyword Coverage',
  conciseness: 'Conciseness',
};

export default function InterviewResultsPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [dimensionAverages, setDimensionAverages] = useState<Record<string, { avg: number; total: number }> | null>(null);

  useEffect(() => {
    if (!sessionId) {
      toast.error('No session ID provided');
      router.push('/dashboard/voice');
      return;
    }

    fetchSession();
  }, [sessionId]);

  const fetchSession = async () => {
    try {
      setLoading(true);
      console.log('[Results Page] Fetching session:', sessionId);
      
      const response = await api.get(`/interview/sessions/${sessionId}`);
      console.log('[Results Page] Response:', response.data);
      
      if (!response.data?.success || !response.data?.session) {
        throw new Error('Invalid response from server');
      }

      const sessionData = response.data.session;
      setSession(sessionData);
      
      // Calculate dimension averages
      const averages = calculateDimensionAverages(sessionData.questions);
      setDimensionAverages(averages);
      
    } catch (error: any) {
      console.error('[Results Page] Error fetching session:', error);
      const errorMsg = error?.response?.data?.error || error?.message || 'Failed to load session';
      toast.error(errorMsg);
      router.push('/dashboard/voice');
    } finally {
      setLoading(false);
    }
  };

  const calculateDimensionAverages = (questions: Question[]) => {
    if (!questions || questions.length === 0) return null;

    const dimensions = Object.keys(DIMENSION_LABELS);
    const averages: Record<string, { avg: number; total: number }> = {};

    dimensions.forEach((dim) => {
      let total = 0;
      let count = 0;

      questions.forEach((q) => {
        if (q.scores && (q.scores as any)[dim]) {
          const score = (q.scores as any)[dim]?.score;
          if (typeof score === 'number') {
            total += score;
            count++;
          }
        }
      });

      averages[dim] = {
        avg: count > 0 ? total / count : 0,
        total,
      };
    });

    return averages;
  };

  const getScoreColor = (score: number) => {
    const safeScore = score ?? 0;
    if (safeScore >= 7) return 'text-green-600 bg-green-100';
    if (safeScore >= 5) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-sky/30 border-t-sky rounded-full animate-spin mx-auto mb-4" />
          <p className="text-navy-light">Loading interview results...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="text-center">
          <p className="text-navy-light mb-4">Session not found</p>
          <Button variant="accent" onClick={() => router.push('/dashboard/voice')}>
            Back to Voice Interview
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-sora text-2xl font-bold text-navy">Interview Results</h1>
        <p className="text-navy-light mt-1">Review your performance and areas for improvement</p>
      </div>

      {/* Overall Score */}
      <Card variant="cream" className="p-8">
        <div className="text-center">
          <p className="text-navy-light mb-2">Overall Interview Score</p>
          <div className={`inline-flex items-center justify-center w-32 h-32 rounded-full ${getScoreColor(session.overallScore)}`}>
            <span className="font-sora text-4xl font-bold">{(session.overallScore || 0).toFixed(1)}</span>
          </div>
          <p className="text-navy-light mt-2">out of 10</p>
          <p className="font-sora text-lg text-navy mt-4">{session.topic}</p>
          <p className="text-sm text-navy-light">
            {session.completedAt
              ? new Date(session.completedAt).toLocaleString()
              : new Date(session.createdAt).toLocaleString()}
          </p>
        </div>
      </Card>

      {/* Dimension Averages */}
      {dimensionAverages && (
        <Card variant="cream" className="p-6">
          <h3 className="font-sora text-lg font-semibold text-navy mb-6">Performance by Dimension</h3>
          <div className="space-y-4">
            {Object.entries(DIMENSION_LABELS).map(([key, label]) => {
              const avg = dimensionAverages[key]?.avg || 0;
              const barWidth = `${(avg / 10) * 100}%`;

              return (
                <div key={key} className="flex items-center gap-4">
                  <div className="w-32 flex-shrink-0">
                    <p className="text-sm text-navy">{label}</p>
                  </div>
                  <div className="flex-1 h-3 bg-cream-dark rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        avg >= 7 ? 'bg-green-500' : avg >= 5 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: barWidth }}
                    />
                  </div>
                  <div className="w-16 text-right">
                    <span className={`font-sora font-semibold ${
                      avg >= 7 ? 'text-green-600' : avg >= 5 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {avg.toFixed(1)}/10
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Per-Question Breakdown */}
      <Card variant="cream" className="p-6">
        <h3 className="font-sora text-lg font-semibold text-navy mb-6">Question-by-Question Breakdown</h3>
        <div className="space-y-4">
          {session.questions.map((q, idx) => (
            <details key={idx} className="bg-cream rounded-xl">
              <summary className="p-4 cursor-pointer flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="w-8 h-8 bg-sky/20 rounded-full flex items-center justify-center font-sora font-bold text-sky text-sm">
                    {idx + 1}
                  </span>
                  <span className="font-medium text-navy text-sm line-clamp-1">{q.question}</span>
                </div>
                <span className={`font-sora font-bold ${getScoreColor(q.overallScore || 0).split(' ')[0]}`}>
                  {q.overallScore?.toFixed(1) || '-'}/10
                </span>
              </summary>
              <div className="px-4 pb-4">
                {q.scores && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                    {Object.entries(q.scores).map(([key, value]: [string, any]) => (
                      <div key={key} className="bg-white rounded-lg p-3">
                        <p className="text-xs text-navy-light">{DIMENSION_LABELS[key]}</p>
                        <p className={`font-sora font-bold ${getScoreColor(value?.score || 0).split(' ')[0]}`}>
                          {value?.score || 0}/10
                        </p>
                        <p className="text-xs text-navy-light mt-1">{value?.feedback || 'No feedback'}</p>
                      </div>
                    ))}
                  </div>
                )}
                {q.quickTip && (
                  <p className="mt-4 text-sm text-sky bg-sky/10 rounded-lg p-3">
                    <span className="font-semibold">💡 Tip:</span> {q.quickTip}
                  </p>
                )}
              </div>
            </details>
          ))}
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4">
        <Link href="/dashboard/voice">
          <Button variant="accent">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
            New Interview
          </Button>
        </Link>
        <Link href="/dashboard">
          <Button variant="outline">Back to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
