'use client';

import React, { useState } from 'react';
import api from '@/lib/api';
import { Flashcard } from '@/types';
import toast from 'react-hot-toast';

/**
 * FlashcardCard component props
 */
interface FlashcardCardProps {
  flashcard: Flashcard;
  onToggleFavorite: (id: string, isFavorite: boolean) => void;
  isFlipped: boolean;
  onFlip: () => void;
}

/**
 * FlashcardCard component
 * 3D flip card with cream-mid front and navy back
 */
export const FlashcardCard: React.FC<FlashcardCardProps> = ({
  flashcard,
  onToggleFavorite,
  isFlipped,
  onFlip,
}) => {
  const [isFavorite, setIsFavorite] = useState(flashcard.isFavorite);
  const [toggling, setToggling] = useState(false);

  const handleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (toggling) return;

    setToggling(true);
    const newFavorite = !isFavorite;

    try {
      await api.patch(`/flashcards/${flashcard.id}/favorite`, {
        isFavorite: newFavorite,
      });
      setIsFavorite(newFavorite);
      onToggleFavorite(flashcard.id, newFavorite);
      toast.success(newFavorite ? 'Added to favorites' : 'Removed from favorites');
    } catch (error) {
      toast.error('Failed to update favorite');
    } finally {
      setToggling(false);
    }
  };

  return (
    <div
      className="relative w-full h-64 cursor-pointer perspective-1000"
      onClick={onFlip}
    >
      <div
        className={`
          relative w-full h-full
          transition-transform duration-500
          transform-style-preserve-3d
          ${isFlipped ? 'rotate-y-180' : ''}
        `}
      >
        {/* Front Face - Question */}
        <div
          className="
            absolute inset-0 w-full h-full
            bg-cream-mid rounded-[14px]
            flex flex-col items-center justify-center p-6
            backface-hidden
            border border-cream-dark
          "
        >
          {/* Favorite Button */}
          <button
            onClick={handleFavorite}
            className="absolute top-4 right-4 p-2 transition-colors"
            disabled={toggling}
          >
            <svg
              className={`w-6 h-6 transition-colors ${
                isFavorite ? 'text-sky fill-sky' : 'text-cream-dark hover:text-sky'
              }`}
              fill={isFavorite ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>

          <p className="font-sora text-sm font-semibold text-navy-light uppercase tracking-wide mb-4">
            Question
          </p>
          <h3 className="font-sora text-xl font-semibold text-navy text-center leading-relaxed">
            {flashcard.front}
          </h3>
          <p className="absolute bottom-4 font-dm text-xs text-cream-dark">
            Click to flip
          </p>
        </div>

        {/* Back Face - Answer */}
        <div
          className="
            absolute inset-0 w-full h-full
            bg-navy rounded-[14px]
            flex flex-col items-center justify-center p-6
            backface-hidden rotate-y-180
          "
        >
          {/* Favorite Button */}
          <button
            onClick={handleFavorite}
            className="absolute top-4 right-4 p-2 transition-colors"
            disabled={toggling}
          >
            <svg
              className={`w-6 h-6 transition-colors ${
                isFavorite ? 'text-sky fill-sky' : 'text-sky-light/50 hover:text-sky'
              }`}
              fill={isFavorite ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>

          <p className="font-sora text-sm font-semibold text-sky-pale uppercase tracking-wide mb-4">
            Answer
          </p>
          <p className="font-dm text-base text-sky-light text-center leading-relaxed">
            {flashcard.back}
          </p>
          <p className="absolute bottom-4 font-dm text-xs text-sky-light/50">
            Click to flip back
          </p>
        </div>
      </div>

      <style jsx>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .transform-style-preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
};
