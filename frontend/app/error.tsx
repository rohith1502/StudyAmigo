'use client';

import { useEffect } from 'react';

/**
 * Root error boundary
 */
export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Root error:', error);
  }, [error]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-cream p-6">
      <div className="bg-navy rounded-[14px] p-8 max-w-md w-full text-center">
        <h1 className="font-sora text-2xl font-bold text-sky-light mb-4">StudyAmigo</h1>
        <p className="font-dm text-sm text-sky-pale mb-2">
          {error.message || 'An unexpected error occurred.'}
        </p>
        <button
          onClick={reset}
          className="mt-4 bg-sky text-white font-sora text-sm font-semibold px-6 py-3 rounded-lg hover:bg-sky-light transition-colors"
        >
          Reload
        </button>
      </div>
    </div>
  );
}
