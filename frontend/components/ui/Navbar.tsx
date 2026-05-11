'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from './Button';
import { useAuthStore } from '@/store/authStore';

/**
 * Navbar component
 * Navy bg, Sora logo "StudyAmigo" in sky-light
 * Links in sky-light/60 opacity
 * Sky accent Upload button
 */
export const Navbar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    // Force redirect to login page after logout
    router.replace('/login');
  };

  return (
    <nav className="bg-[#0f1b2d] px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-end">
        {/* Actions */}
        <div className="flex items-center gap-4">
          {user && (
            <>
              <Link href="/dashboard/documents/upload">
                <Button variant="accent">Upload</Button>
              </Link>
              <span className="font-dm text-sm text-sky-light/60">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="font-sora text-sm font-medium text-sky-light/60 hover:text-sky-light transition-colors"
              >
                Logout
              </button>
            </>
          )}
          {!user && (
            <Link href="/login">
              <Button variant="accent">Login</Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};
