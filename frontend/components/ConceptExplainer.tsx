'use client';

import React, { useState } from 'react';
import { Button, Card, Input } from '@/components/ui';
import api from '@/lib/api';
import toast from 'react-hot-toast';

/**
 * ConceptExplainer component props
 */
interface ConceptExplainerProps {
  documentId: string;
}

/**
 * ConceptExplainer component
 * Explains concepts from document with visual feedback
 */
export const ConceptExplainer: React.FC<ConceptExplainerProps> = ({ documentId }) => {
  const [concept, setConcept] = useState('');
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!concept.trim()) return;

    setLoading(true);
    setExplanation(null);

    try {
      const response = await api.post('/ai/explain', {
        documentId,
        concept: concept.trim(),
      });
      setExplanation(response.data.explanation);
    } catch (error) {
      toast.error('Failed to explain concept');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex gap-3">
        <div className="flex-1">
          <Input
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            placeholder="Enter a concept to explain..."
            className="focus:border-navy"
          />
        </div>
        <Button
          variant="accent"
          type="submit"
          disabled={!concept.trim() || loading}
        >
          {loading ? (
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          ) : (
            <>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Explain
            </>
          )}
        </Button>
      </form>

      {/* Loading State */}
      {loading && (
        <Card variant="cream" className="text-center py-8">
          <div className="animate-pulse flex flex-col items-center">
            <div className="w-8 h-8 bg-sky/20 rounded-full flex items-center justify-center mb-3">
              <svg className="w-4 h-4 text-sky animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <p className="font-dm text-sm text-navy-light">Generating explanation...</p>
          </div>
        </Card>
      )}

      {/* Result */}
      {explanation && !loading && (
        <Card
          variant="cream"
          className="border-l-4 border-l-navy animate-fade-in"
        >
          <div className="mb-3">
            <span className="font-sora text-xs font-semibold text-navy-light uppercase tracking-wide">
              Concept
            </span>
            <h3 className="font-sora text-lg font-semibold text-navy mt-1">
              {concept}
            </h3>
          </div>

          <div className="prose prose-sm max-w-none">
            <div className="font-dm text-sm text-navy leading-relaxed whitespace-pre-wrap">
              {explanation}
            </div>
          </div>
        </Card>
      )}

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
