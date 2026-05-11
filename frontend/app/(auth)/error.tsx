'use client';

import { useEffect } from 'react';

/**
 * Auth error boundary
 */
export default function AuthError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Auth error:', error);
  }, [error]);

  return (
    <div className="flex items-center justify-center min-h-screen p-6">
      <div className="bg-white rounded-[14px] p-8 max-w-md w-full text-center border-t-[3px] border-t-navy shadow-sm">
        <div className="w-16 h-16 bg-cream-mid rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="font-sora text-xl font-bold text-navy mb-2">Error</h2>
        <p className="font-dm text-sm text-navy-light mb-6">
          {error.message || 'An error occurred. Please try again.'}
        </p>
        <button
          onClick={reset}
          className="bg-navy text-sky-light font-sora text-sm font-semibold px-6 py-3 rounded-lg hover:bg-navy-light transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
