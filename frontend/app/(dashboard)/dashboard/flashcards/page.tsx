'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button, Card } from '@/components/ui';
import api from '@/lib/api';
import { Document } from '@/types';
import toast from 'react-hot-toast';

/**
 * Flashcards list page
 * Shows documents that have flashcards available
 */
export default function FlashcardsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/documents');
      setDocuments(response.data.documents);
    } catch (error) {
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-cream-mid rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-48 bg-cream-mid rounded-[14px] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-sora text-2xl font-bold text-navy">Flashcards</h1>
        <p className="text-navy-light mt-1">
          Study with AI-generated flashcards from your documents
        </p>
      </div>

      {/* Documents Grid */}
      {documents.length === 0 ? (
        <Card variant="cream" className="text-center py-12">
          <div className="w-16 h-16 bg-cream-mid rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-navy-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="font-sora text-lg font-semibold text-navy mb-2">No documents yet</h3>
          <p className="text-navy-light mb-6">Upload a PDF to generate flashcards</p>
          <Link href="/dashboard/documents/upload">
            <Button variant="accent">Upload PDF</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map((doc) => (
            <Card key={doc._id} variant="cream" className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-sky/20 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-sky" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <span className="font-dm text-xs text-cream-dark">
                  {doc.fileSizeKB} KB
                </span>
              </div>

              <h3 className="font-sora text-lg font-semibold text-navy mb-2 line-clamp-1">
                {doc.originalName}
              </h3>

              <Link href={`/dashboard/flashcards/${doc._id}`}>
                <Button variant="outline" className="w-full mt-4">
                  Study Flashcards
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
