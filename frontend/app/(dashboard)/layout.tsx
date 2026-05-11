'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Outfit } from 'next/font/google';
import { Navbar } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';

const outfit = Outfit({
  subsets: ['latin'],
  weight: '700',
});

/**
 * Dashboard layout shell
 * Includes Navbar, Sidebar navigation, and protected content area
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, fetchMe } = useAuthStore();

  useEffect(() => {
    // Check auth on mount
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }
      
      try {
        await fetchMe();
      } catch {
        router.push('/login');
      }
    };

    checkAuth();
  }, [router, fetchMe]);

  // Show loading state
  if (isLoading && !user) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-cream-mid rounded"></div>
        </div>
      </div>
    );
  }

  // Protected: redirect if no user
  if (!user && !isLoading) {
    return null;
  }

  const sidebarLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { href: '/dashboard/documents', label: 'Documents', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { href: '/dashboard/flashcards', label: 'Flashcards', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    { href: '/dashboard/quiz', label: 'Quiz', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
    { href: '/dashboard/voice', label: 'Voice Interview', icon: 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z' },
    { href: '/dashboard/analytics', label: 'Analytics', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
  ];

  return (
    <div className="min-h-screen bg-cream">
      {/* Fixed Sidebar - always full height */}
      <aside className="w-64 bg-navy fixed top-0 left-0 h-screen z-10 overflow-y-auto">
        <div className="pt-6">
          {/* StudyAmigo Logo */}
          <div className="px-3 mb-8">
            <Link
              href="/dashboard"
              className={`${outfit.className} text-xl font-bold text-white tracking-wider block px-4 py-2`}
            >
              StudyAmigo
            </Link>
          </div>
          <nav className="px-3 space-y-1">
            {sidebarLinks.map((link) => {
              const isActive = link.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname === link.href || pathname.startsWith(link.href + '/');
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`
                    flex items-center gap-3 w-full px-4 py-3 rounded-xl
                    text-[15px] transition-all duration-200 ease-in-out
                    border-l-2 pl-[14px]
                    ${isActive
                      ? 'bg-white/15 text-white font-medium border-blue-400'
                      : 'text-slate-300 hover:bg-white/8 hover:text-white border-transparent'
                    }
                  `}
                >
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={link.icon} />
                  </svg>
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Content area with left margin for sidebar */}
      <div className="ml-64 min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
