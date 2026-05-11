'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card } from '@/components/ui';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

type Stage = 'idle' | 'topic' | 'interviewing' | 'results' | 'loading';

interface Question {
  question: string;
  expectedKeywords: string[];
  userAnswer?: string;
  scores?: any;
  overallScore?: number;
  fillerWordCount?: number;
  quickTip?: string;
}

interface InterviewSession {
  id: string;
  topic: string;
  overallScore?: number;
  completedAt?: string;
  createdAt: string;
}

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

const DIMENSION_LABELS: Record<string, string> = {
  correctness: 'Correctness',
  completeness: 'Completeness',
  clarity: 'Clarity',
  confidence: 'Confidence',
  starMethod: 'STAR Method',
  keywords: 'Keyword Coverage',
  conciseness: 'Conciseness',
};

export default function VoiceInterviewPage() {
  const router = useRouter();
  
  // Stage management
  const [stage, setStage] = useState<Stage>('idle');
  const [topic, setTopic] = useState('');
  const [questionCount, setQuestionCount] = useState(5);
  const [sessionId, setSessionId] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionHistory, setSessionHistory] = useState<InterviewSession[]>([]);
  
  // Speech states
  const [isListening, setIsListening] = useState(false);
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Results
  const [currentScores, setCurrentScores] = useState<QuestionScores | null>(null);
  const [allScores, setAllScores] = useState<(QuestionScores & { overallScore: number })[]>([]);
  const [sessionScore, setSessionScore] = useState(0);
  const [completedSession, setCompletedSession] = useState<any>(null);
  
  // Browser support check
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);
  
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  // Check browser support
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSpeechSupported(false);
      toast.error('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
    }
    synthRef.current = window.speechSynthesis;
  }, []);

  // Load session history on mount
  useEffect(() => {
    fetchSessionHistory();
  }, []);

  const fetchSessionHistory = async () => {
    try {
      console.log('[Fetch History] Loading sessions...');
      const response = await api.get('/interview/sessions');
      console.log('[Fetch History] Got sessions:', response.data.sessions?.length);
      console.log('[Fetch History] First session ID:', response.data.sessions?.[0]?.id);
      setSessionHistory(response.data.sessions || []);
    } catch (error) {
      console.error('[Fetch History] Failed to load:', error);
    }
  };

  // Delete session from history
  const handleDeleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm('Delete this session?')) return;
    
    // Optimistic UI - remove immediately
    setSessionHistory(prev => prev.filter(s => s.id !== sessionId));
    
    try {
      console.log('[Delete Session] Deleting:', sessionId);
      await api.delete(`/interview/sessions/${sessionId}`);
      console.log('[Delete Session] Success');
      toast.success('Session deleted');
    } catch (error: any) {
      console.error('[Delete Session] Error:', error);
      // Restore on error
      fetchSessionHistory();
      const errorMsg = error?.response?.data?.error || error?.message || 'Failed to delete session';
      toast.error(errorMsg);
    }
  };

  // Speech synthesis (AI speaks)
  const speak = (text: string, onEnd?: () => void) => {
    if (!synthRef.current) return;
    
    setIsAISpeaking(true);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.onend = () => {
      setIsAISpeaking(false);
      onEnd?.();
    };
    synthRef.current.speak(utterance);
  };

  // Stop speaking
  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsAISpeaking(false);
    }
  };

  // Start speech recognition
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onresult = (event: any) => {
      const results = Array.from(event.results);
      const transcript = results.map((r: any) => r[0].transcript).join('');
      setTranscript(transcript);
    };

    recognitionRef.current.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      if (event.error !== 'aborted') {
        toast.error('Speech recognition error. Please try again.');
      }
    };

    recognitionRef.current.start();
    setIsListening(true);
  };

  // Stop speech recognition
  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  // Start interview
  const handleStartInterview = async () => {
    if (!topic.trim()) {
      toast.error('Please enter a topic');
      return;
    }

    setStage('loading');
    try {
      const response = await api.post('/interview/start', { topic: topic.trim(), questionCount });
      setSessionId(response.data.sessionId);
      setQuestions(response.data.questions || [response.data.question]);
      setCurrentIndex(0);
      setAllScores([]);
      setTranscript('');
      setStage('interviewing');
      
      // AI speaks first question
      setTimeout(() => {
        speak(response.data.questions?.[0]?.question || response.data.question?.question, () => {
          startListening();
        });
      }, 500);
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || error.message || 'Failed to start interview';
      console.error('Start interview error:', error);
      toast.error(errorMsg);
      setStage('idle');
    }
  };

  // Submit answer
  const handleSubmitAnswer = async () => {
    if (!transcript.trim()) {
      toast.error('Please speak your answer first');
      return;
    }

    stopListening();
    setIsProcessing(true);

    try {
      const response = await api.post('/interview/answer', {
        sessionId,
        questionIndex: currentIndex,
        answer: transcript,
      });

      const { scores, overallScore, quickTip, nextQuestion, isLast, fillerCount } = response.data;
      
      setCurrentScores(scores);
      setAllScores(prev => [...prev, { ...scores, overallScore }]);

      // Update current question with answer
      setQuestions(prev => {
        const updated = [...prev];
        updated[currentIndex] = {
          ...updated[currentIndex],
          userAnswer: transcript,
          scores,
          overallScore,
          fillerWordCount: fillerCount,
          quickTip,
        };
        if (nextQuestion) {
          updated.push(nextQuestion);
        }
        return updated;
      });

      // Wait 3 seconds showing scores, then proceed
      setTimeout(() => {
        if (isLast) {
          handleCompleteInterview();
        } else {
          setCurrentIndex(prev => prev + 1);
          setTranscript('');
          setCurrentScores(null);
          setIsProcessing(false);
          
          // AI speaks next question
          setTimeout(() => {
            speak(nextQuestion.question, () => {
              startListening();
            });
          }, 500);
        }
      }, 3000);
    } catch (error: any) {
      console.error('Submit answer error:', error);
      const errorMsg = error.response?.data?.error || error.message || 'Failed to evaluate answer';
      toast.error(errorMsg);
      setIsProcessing(false);
    }
  };

  // Complete interview
  const handleCompleteInterview = async () => {
    try {
      const response = await api.post('/interview/complete', { sessionId });
      setCompletedSession(response.data.session);
      setSessionScore(response.data.session.overallScore);
      setStage('results');
      fetchSessionHistory();
    } catch (error: any) {
      console.error('Complete interview error:', error);
      const errorMsg = error.response?.data?.error || error.message || 'Failed to complete interview';
      toast.error(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  // Reset for new interview
  const handleNewInterview = () => {
    stopSpeaking();
    stopListening();
    setStage('idle');
    setTopic('');
    setQuestionCount(5);
    setSessionId('');
    setQuestions([]);
    setCurrentIndex(0);
    setTranscript('');
    setCurrentScores(null);
    setAllScores([]);
    setSessionScore(0);
    setCompletedSession(null);
  };

  // Get score color
  const getScoreColor = (score: number) => {
    const safeScore = score ?? 0;
    if (safeScore >= 7) return 'text-green-600 bg-green-100';
    if (safeScore >= 5) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  // Calculate dimension averages
  const calculateDimensionAverages = () => {
    if (allScores.length === 0) return null;
    
    const dimensions = Object.keys(DIMENSION_LABELS) as (keyof QuestionScores)[];
    const averages: Record<string, { avg: number; total: number }> = {};
    
    dimensions.forEach(dim => {
      const scores = allScores.map(s => s[dim]?.score || 0).filter(s => s > 0);
      const avg = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
      const totalFiller = allScores.reduce((sum, s) => sum + (s.confidence?.feedback?.includes('filler') ? 1 : 0), 0);
      averages[dim] = { avg: Math.round(avg * 10) / 10, total: dim === 'confidence' ? totalFiller : 0 };
    });
    
    return averages;
  };

  const dimensionAverages = calculateDimensionAverages();

  // Idle Stage - Topic Selection
  if (stage === 'idle') {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="font-sora text-2xl font-bold text-navy">Voice Interview</h1>
          <p className="text-navy-light mt-1">Practice interviews with AI voice chat. Get real-time feedback on 7 dimensions.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card variant="cream" className="p-8">
              <h2 className="font-sora text-xl font-semibold text-navy mb-6">Setup Interview</h2>
              
              {/* Topic Input */}
              <div className="mb-4">
                <label className="font-dm text-sm text-navy-light mb-2 block">Interview Topic</label>
                <input
                  type="text"
                  placeholder="Enter topic (e.g. React, Cloud Computing, DSA)"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-sky text-[15px]"
                />
              </div>

              {/* Question Count Selector */}
              <div className="flex gap-3 mt-3 mb-4">
                <label className="text-sm text-navy-light self-center font-medium">
                  Questions:
                </label>
                {[5, 10, 15, 20].map((n) => (
                  <button
                    key={n}
                    onClick={() => setQuestionCount(n)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      questionCount === n
                        ? 'bg-sky text-white'
                        : 'bg-white border border-cream-dark text-navy-light hover:border-sky'
                    }`}>
                    {n}
                  </button>
                ))}
              </div>

              {/* Time Estimate */}
              <p className="text-sm text-navy-light mb-6">
                {questionCount} questions · ~{questionCount * 2} minutes
              </p>

              {!isSpeechSupported && (
                <div className="bg-red/10 border border-red/20 rounded-xl p-4 mb-6">
                  <p className="text-red text-sm">
                    ⚠️ Speech recognition is not supported in this browser. Please use Chrome or Edge for the best experience.
                  </p>
                </div>
              )}

              <Button
                variant="accent"
                onClick={handleStartInterview}
                disabled={!topic.trim() || !isSpeechSupported}
                className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg py-3 rounded-xl font-semibold text-white disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed disabled:shadow-none"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
                Start Interview
              </Button>
            </Card>

            <Card variant="cream" className="p-6">
              <h3 className="font-sora text-sm font-semibold text-navy mb-4">How It Works</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-sky/20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="font-sora font-bold text-sky">1</span>
                  </div>
                  <p className="text-sm text-navy-light">AI asks you {questionCount} interview questions</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-sky/20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="font-sora font-bold text-sky">2</span>
                  </div>
                  <p className="text-sm text-navy-light">Answer by speaking naturally</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-sky/20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="font-sora font-bold text-sky">3</span>
                  </div>
                  <p className="text-sm text-navy-light">Get AI feedback on 7 dimensions</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Session History Sidebar */}
          <div className="space-y-6">
            <Card variant="cream" className="p-6">
              <h3 className="font-sora text-sm font-semibold text-navy mb-4">Session History</h3>
              {sessionHistory.length === 0 ? (
                <p className="text-sm text-navy-light">No interview sessions yet.</p>
              ) : (
                <div className="space-y-3">
                  {sessionHistory.map((session) => (
                    <div
                      key={session.id}
                      onClick={() => {
                        const id = String(session.id);
                        console.log('[History Click] Button clicked, session ID:', id);
                        console.log('Full session object:', session);
                        if (!id || id === 'undefined' || id === 'null') {
                          console.error('[History Click] Invalid session ID');
                          toast.error('Invalid session ID');
                          return;
                        }
                        // Navigate to results page
                        const resultsUrl = `/dashboard/voice/results/${id}`;
                        console.log('Navigating to:', resultsUrl);
                        router.push(resultsUrl);
                      }}
                      className="group w-full text-left p-3 rounded-lg bg-cream hover:bg-cream-dark transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-navy text-sm">{session.topic}</span>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-1 rounded-full font-semibold ${
                            (session.overallScore || 0) >= 7 ? 'bg-green-100 text-green-700' :
                            (session.overallScore || 0) >= 5 ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {session.overallScore?.toFixed(1) || '-'}/10
                          </span>
                          {/* Delete button - appears on hover */}
                          <button
                            onClick={(e) => handleDeleteSession(session.id, e)}
                            className="opacity-0 group-hover:opacity-100 p-1 rounded transition-all duration-200 hover:bg-red-100 text-navy-light hover:text-red-600"
                            title="Delete session"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-navy-light mt-1">
                        {new Date(session.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card variant="cream" className="p-6">
              <h3 className="font-sora text-sm font-semibold text-navy mb-4">Interview Tips</h3>
              <ul className="space-y-3 text-sm text-navy-light">
                <li className="flex items-start gap-2">
                  <svg className="w-4 h-4 text-sky mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Speak clearly and at a moderate pace
                </li>
                <li className="flex items-start gap-2">
                  <svg className="w-4 h-4 text-sky mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Use the STAR method for behavioral questions
                </li>
                <li className="flex items-start gap-2">
                  <svg className="w-4 h-4 text-sky mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Avoid filler words: um, uh, like, you know
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Handle viewing a past session from history
  const handleViewPastSession = async (sessionId: string) => {
    console.log('[handleViewPastSession] Starting for sessionId:', sessionId);
    
    if (!sessionId || sessionId === 'undefined' || sessionId === 'null') {
      console.error('[handleViewPastSession] Invalid sessionId provided');
      toast.error('Invalid session ID');
      return;
    }

    try {
      // 1. Fetch full session data from backend
      console.log('[handleViewPastSession] Fetching from /interview/sessions/' + sessionId);
      const response = await api.get(`/interview/sessions/${sessionId}`);
      
      console.log('[handleViewPastSession] API response received:', response.data);
      
      if (!response.data?.success) {
        throw new Error(response.data?.error || 'API returned unsuccessful response');
      }
      
      const fullSessionData = response.data.session;
      
      if (!fullSessionData) {
        throw new Error('No session data in response');
      }
      
      console.log('[handleViewPastSession] Full session data:', {
        id: fullSessionData.id,
        topic: fullSessionData.topic,
        questionCount: fullSessionData.questions?.length,
        overallScore: fullSessionData.overallScore
      });
      
      // 2. Update all relevant state
      console.log('[handleViewPastSession] Setting completedSession...');
      setCompletedSession(fullSessionData);
      
      console.log('[handleViewPastSession] Setting sessionScore...');
      setSessionScore(fullSessionData.overallScore || 0);
      
      console.log('[handleViewPastSession] Setting questions...');
      setQuestions(fullSessionData.questions || []);
      
      console.log('[handleViewPastSession] Mapping allScores...');
      const mappedScores = fullSessionData.questions?.map((q: any) => ({
        correctness: q.scores?.correctness,
        completeness: q.scores?.completeness,
        clarity: q.scores?.clarity,
        confidence: q.scores?.confidence,
        starMethod: q.scores?.starMethod,
        keywords: q.scores?.keywords,
        conciseness: q.scores?.conciseness,
        overallScore: q.overallScore
      })) || [];
      setAllScores(mappedScores);
      
      // 3. Switch to results view
      console.log('[handleViewPastSession] Setting stage to results...');
      setStage('results');
      
      console.log('[handleViewPastSession] Successfully switched to results view');
    } catch (error: any) {
      console.error('[handleViewPastSession] HISTORY_FETCH_ERROR:', error);
      console.error('[handleViewPastSession] Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      const errorMsg = error?.message || error?.response?.data?.error || 'Failed to load session details';
      toast.error(errorMsg);
    }
  };

  // Loading Stage
  if (stage === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-sky/30 border-t-sky rounded-full animate-spin mx-auto mb-4" />
          <p className="font-sora text-navy">Generating interview questions...</p>
        </div>
      </div>
    );
  }

  // Interviewing Stage
  if (stage === 'interviewing' && questions[currentIndex]) {
    const currentQuestion = questions[currentIndex];
    const totalQuestions = questions.length || questionCount;
    const progress = ((currentIndex + 1) / totalQuestions) * 100;

    return (
      <div className="space-y-6">
        {/* Progress Bar */}
        <div className="flex items-center gap-4">
          <div className="flex-1 h-2 bg-cream-dark rounded-full overflow-hidden">
            <div className="h-full bg-sky transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <span className="font-sora text-sm text-navy-light">Question {currentIndex + 1} of {totalQuestions}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Interview Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Question Card */}
            <Card variant="cream" className="p-8">
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isAISpeaking ? 'bg-sky animate-pulse' : 'bg-sky/20'
                }`}>
                  <svg className="w-6 h-6 text-sky" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-navy-light uppercase tracking-wide mb-2">
                    {isAISpeaking ? 'AI Speaking...' : 'Question'}
                  </p>
                  <h3 className="font-sora text-xl font-semibold text-navy">{currentQuestion.question}</h3>
                </div>
              </div>
            </Card>

            {/* Mic and Transcript */}
            <Card variant="cream" className="p-8">
              <div className="text-center">
                {/* Animated Mic */}
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 transition-all ${
                  isListening
                    ? 'bg-red/20 animate-pulse'
                    : isProcessing
                    ? 'bg-yellow/20'
                    : 'bg-sky/20'
                }`}>
                  <svg className={`w-12 h-12 ${
                    isListening ? 'text-red' : isProcessing ? 'text-yellow' : 'text-sky'
                  }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </div>

                <p className="font-sora text-lg font-medium text-navy mb-4">
                  {isAISpeaking
                    ? 'Listen to the question...'
                    : isListening
                    ? 'Your turn - speak now'
                    : isProcessing
                    ? 'Processing your answer...'
                    : 'Click Start to begin speaking'}
                </p>

                {/* Transcript */}
                <div className="min-h-[100px] bg-cream rounded-xl p-4 mb-6">
                  <p className="font-dm text-navy">
                    {transcript || <span className="text-navy-light italic">Your speech will appear here...</span>}
                  </p>
                </div>

                {/* Controls */}
                <div className="flex justify-center gap-4">
                  {!isListening && !isProcessing && !isAISpeaking && (
                    <Button variant="outline" onClick={startListening}>
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                      </svg>
                      Start Speaking
                    </Button>
                  )}
                  
                  {isListening && (
                    <Button variant="outline" onClick={stopListening} className="border-red text-red hover:bg-red/10">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                      </svg>
                      Stop Recording
                    </Button>
                  )}

                  {transcript && !isListening && !isProcessing && (
                    <Button variant="accent" onClick={handleSubmitAnswer}>
                      Submit Answer
                    </Button>
                  )}
                </div>
              </div>
            </Card>

            {/* Current Scores (shown after submission) */}
            {currentScores && (
              <Card variant="cream" className="p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h4 className="font-sora text-sm font-semibold text-navy mb-4">Feedback for Question {currentIndex + 1}</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {Object.entries(currentScores).map(([key, value]: [string, any]) => (
                    <div key={key} className="bg-cream rounded-lg p-3">
                      <p className="text-xs text-navy-light mb-1">{DIMENSION_LABELS[key] || key}</p>
                      <p className={`font-sora font-bold text-lg ${getScoreColor(value?.score || 0).split(' ')[0]}`}>
                        {value?.score || 0}/10
                      </p>
                      <p className="text-xs text-navy-light mt-1">{value?.feedback?.slice(0, 50) || 'No feedback'}...</p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-sm text-sky">
                  <span className="font-semibold">Tip:</span> {questions[currentIndex]?.quickTip}
                </p>
              </Card>
            )}
          </div>

          {/* Sidebar - Previous Scores */}
          <div className="space-y-6">
            {allScores.length > 0 && (
              <Card variant="cream" className="p-6">
                <h3 className="font-sora text-sm font-semibold text-navy mb-4">Previous Questions</h3>
                <div className="space-y-3">
                  {allScores.map((score, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-cream rounded-lg">
                      <span className="text-sm text-navy">Q{idx + 1}</span>
                      <span className={`font-sora font-bold ${getScoreColor(score.overallScore || 0).split(' ')[0]}`}>
                        {score.overallScore || 0}/10
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            <Card variant="cream" className="p-6">
              <h3 className="font-sora text-sm font-semibold text-navy mb-4">Quick Tips</h3>
              <ul className="space-y-2 text-sm text-navy-light">
                <li>• Speak for 60-90 seconds per answer</li>
                <li>• Include specific examples</li>
                <li>• Avoid filler words</li>
                <li>• Structure with STAR method</li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Results Stage
  if (stage === 'results' && completedSession) {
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
            <div className={`inline-flex items-center justify-center w-32 h-32 rounded-full ${getScoreColor(sessionScore)}`}>
              <span className="font-sora text-4xl font-bold">{sessionScore.toFixed(1)}</span>
            </div>
            <p className="text-navy-light mt-2">out of 10</p>
            <p className="font-sora text-lg text-navy mt-4">{completedSession.topic}</p>
            <p className="text-sm text-navy-light">
              {completedSession.completedAt
                ? new Date(completedSession.completedAt).toLocaleString()
                : new Date(completedSession.createdAt).toLocaleString()}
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
                const fillerTotal = dimensionAverages.confidence?.total || 0;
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
                    {key === 'confidence' && fillerTotal > 0 && (
                      <span className="text-xs text-navy-light">({fillerTotal} filler words)</span>
                    )}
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
            {questions.map((q, idx) => (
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
          <Button variant="accent" onClick={handleNewInterview}>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Retake Interview
          </Button>
          <Link href="/dashboard">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return null;
}
