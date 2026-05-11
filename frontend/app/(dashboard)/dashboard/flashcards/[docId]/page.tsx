'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui';
import { FlashcardCard } from '../components/FlashcardCard';
import api from '@/lib/api';
import { Flashcard } from '@/types';
import toast from 'react-hot-toast';

type FilterType = 'all' | 'favorites';

/**
 * Flashcards study page for a specific document
 */
export default function FlashcardsPage() {
  const { docId } = useParams<{ docId: string }>();
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [filteredFlashcards, setFilteredFlashcards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchFlashcards();
  }, [docId]);

  useEffect(() => {
    if (filter === 'all') {
      setFilteredFlashcards(flashcards);
    } else {
      setFilteredFlashcards(flashcards.filter(f => f.isFavorite));
    }
    setCurrentIndex(0);
  }, [filter, flashcards]);

  const fetchFlashcards = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/flashcards/document/${docId}`);
      setFlashcards(response.data.flashcards);
    } catch (error) {
      toast.error('Failed to load flashcards');
    } finally {
      setLoading(false);
    }
  };

  const generateFlashcards = async () => {
    setGenerating(true);
    try {
      await api.post(`/flashcards/document/${docId}/generate`);
      await fetchFlashcards();
      toast.success('Flashcards generated!');
    } catch (error) {
      toast.error('Failed to generate flashcards');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleFavorite = (id: string, isFavorite: boolean) => {
    setFlashcards(prev =>
      prev.map(f => (f.id === id ? { ...f, isFavorite } : f))
    );
  };

  const goToPrevious = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex(prev => (prev > 0 ? prev - 1 : filteredFlashcards.length - 1));
    }, 150);
  };

  const goToNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex(prev => (prev < filteredFlashcards.length - 1 ? prev + 1 : 0));
    }, 150);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse">
          <div className="h-64 w-96 bg-cream-mid rounded-[14px]" />
        </div>
      </div>
    );
  }

  // Empty state - generate button
  if (flashcards.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 bg-cream-mid rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-navy-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
        <h2 className="font-sora text-2xl font-bold text-navy mb-3">No Flashcards Yet</h2>
        <p className="font-dm text-navy-light mb-6 max-w-md mx-auto">
          Generate AI-powered flashcards from your document to start studying
        </p>
        <Button variant="accent" onClick={generateFlashcards} disabled={generating}>
          {generating ? (
            <>
              <svg className="animate-spin w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Generating...
            </>
          ) : (
            <>Generate Flashcards</>
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-sora text-2xl font-bold text-navy">Study Flashcards</h1>
        <Button variant="accent" onClick={generateFlashcards} disabled={generating}>
          {generating ? 'Generating...' : '+ Generate More'}
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {(['all', 'favorites'] as FilterType[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`
              px-4 py-2 rounded-full font-sora text-sm font-semibold transition-all
              ${filter === f
                ? 'bg-navy text-sky-light'
                : 'bg-cream-mid text-navy-light hover:bg-cream-dark'
              }
            `}
          >
            {f === 'all' ? 'All' : 'Favorites'}
            <span className="ml-2 text-xs opacity-70">
              ({f === 'all' ? flashcards.length : flashcards.filter(f => f.isFavorite).length})
            </span>
          </button>
        ))}
      </div>

      {/* Flashcard Counter */}
      <div className="text-center mb-4">
        <span className="font-sora text-lg font-semibold text-sky">
          {filteredFlashcards.length > 0 ? currentIndex + 1 : 0}
        </span>
        <span className="font-sora text-navy-light mx-1">of</span>
        <span className="font-sora text-lg font-semibold text-sky">
          {filteredFlashcards.length}
        </span>
      </div>

      {/* Flashcard */}
      {filteredFlashcards.length > 0 ? (
        <FlashcardCard
          flashcard={filteredFlashcards[currentIndex]}
          onToggleFavorite={handleToggleFavorite}
          isFlipped={isFlipped}
          onFlip={() => setIsFlipped(f => !f)}
        />
      ) : (
        <div className="text-center py-12 bg-cream-mid rounded-[14px]">
          <p className="font-dm text-navy-light">No favorite flashcards yet</p>
        </div>
      )}

      {/* Navigation */}
      {filteredFlashcards.length > 0 && (
        <div className="flex items-center justify-between mt-6">
          <Button
            variant="outline"
            onClick={goToPrevious}
            disabled={filteredFlashcards.length <= 1}
          >
            ← Previous
          </Button>
          <Button
            variant="outline"
            onClick={goToNext}
            disabled={filteredFlashcards.length <= 1}
          >
            Next →
          </Button>
        </div>
      )}
    </div>
  );
}
