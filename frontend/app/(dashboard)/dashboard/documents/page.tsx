'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui';
import { DocumentCard } from '../components/DocumentCard';
import api from '@/lib/api';
import { Document } from '@/types';
import toast from 'react-hot-toast';

/**
 * Documents list page
 * Displays grid of user documents with actions
 */
export default function DocumentsPage() {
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

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/documents/${id}`);
      setDocuments(docs => docs.filter(d => d._id !== id));
      toast.success('Document deleted');
    } catch (error) {
      toast.error('Failed to delete document');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 w-48 bg-cream-mid rounded animate-pulse" />
          <div className="h-10 w-32 bg-cream-mid rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 bg-cream-mid rounded-[14px] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-sora text-2xl font-bold text-navy">Documents</h1>
          <p className="text-navy-light mt-1">
            {documents.length} document{documents.length !== 1 ? 's' : ''} uploaded
          </p>
        </div>
        <Link href="/dashboard/documents/upload">
          <Button variant="accent">+ Upload PDF</Button>
        </Link>
      </div>

      {/* Documents Grid */}
      {documents.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-cream-mid rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-navy-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="font-sora text-lg font-semibold text-navy mb-2">No documents yet</h3>
          <p className="text-navy-light mb-6">Upload your first PDF to get started</p>
          <Link href="/dashboard/documents/upload">
            <Button variant="accent">Upload PDF</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map(document => (
            <DocumentCard
              key={document._id}
              document={document}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
