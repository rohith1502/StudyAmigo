'use client';

import { useEffect } from 'react';

/**
 * Dashboard error boundary
 * Navy card with error message
 */
export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Dashboard error:', error);
  }, [error]);

  return (
    <div className="flex items-center justify-center h-[calc(100vh-200px)] p-6">
      <div className="bg-navy rounded-[14px] p-8 max-w-md w-full text-center">
        <div className="w-16 h-16 bg-sky/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-sky-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="font-sora text-xl font-bold text-sky-light mb-2">Something went wrong</h2>
        <p className="font-dm text-sm text-sky-pale mb-6">
          {error.message || 'An unexpected error occurred. Please try again.'}
        </p>
        <button
          onClick={reset}
          className="bg-sky text-white font-sora text-sm font-semibold px-6 py-3 rounded-lg hover:bg-sky-light transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
