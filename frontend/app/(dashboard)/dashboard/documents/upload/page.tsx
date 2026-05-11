'use client';

import React, { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import { Button, Card } from '@/components/ui';
import api from '@/lib/api';
import toast from 'react-hot-toast';

/**
 * Document upload page with drag-drop zone
 */
export default function DocumentUploadPage() {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [summary, setSummary] = useState<string | null>(null);
  const [uploadedDoc, setUploadedDoc] = useState<any>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are allowed');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      toast.error('File size must be under 15MB');
      return;
    }

    const formData = new FormData();
    formData.append('document', file);

    setUploading(true);
    setProgress(0);

    try {
      const response = await api.post('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = progressEvent.total
            ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
            : 0;
          setProgress(percentCompleted);
        },
      });

      setUploadedDoc(response.data.document);
      setSummary(response.data.document.summary);
      toast.success('Document uploaded successfully!');
    } catch (error) {
      toast.error('Failed to upload document');
    } finally {
      setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
    },
    maxSize: 15 * 1024 * 1024,
    multiple: false,
  });

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="font-sora text-2xl font-bold text-navy mb-6">Upload Document</h1>

      {!uploadedDoc ? (
        <>
          {/* Drag Drop Zone */}
          <div
            {...getRootProps()}
            className={`
              border-2 border-dashed border-navy rounded-[14px] p-12
              bg-cream-mid
              transition-all duration-200
              cursor-pointer
              ${isDragActive ? 'border-sky bg-sky/5' : 'hover:border-sky-light'}
              ${uploading ? 'pointer-events-none opacity-70' : ''}
            `}
          >
            <input {...getInputProps()} />

            <div className="text-center">
              <div className="w-16 h-16 bg-cream rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>

              {isDragActive ? (
                <p className="font-sora text-lg font-semibold text-sky">Drop the PDF here</p>
              ) : (
                <>
                  <p className="font-sora text-lg font-semibold text-navy mb-2">
                    Drag & drop your PDF here
                  </p>
                  <p className="font-dm text-sm text-navy-light mb-4">
                    or click to browse files
                  </p>
                </>
              )}

              <p className="font-dm text-xs text-cream-dark">
                Maximum file size: 15MB • PDF only
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          {uploading && (
            <Card variant="cream" className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="font-dm text-sm text-navy">Uploading...</span>
                <span className="font-sora text-sm font-semibold text-sky">{progress}%</span>
              </div>
              <div className="h-2 bg-cream-dark rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="font-dm text-xs text-navy-light mt-2">
                Processing document and generating summary...
              </p>
            </Card>
          )}
        </>
      ) : (
        /* Success State with Summary */
        <Card variant="navy" className="text-center">
          <div className="w-16 h-16 bg-sky/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-sky-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h2 className="font-sora text-xl font-bold text-white mb-2">
            Upload Complete!
          </h2>
          <p className="font-dm text-sm text-sky-light/70 mb-6">
            {uploadedDoc.originalName} • {uploadedDoc.fileSizeKB} KB
          </p>

          {summary && (
            <div className="text-left mb-6 bg-navy-mid rounded-lg p-4">
              <h3 className="font-sora text-sm font-semibold text-sky-light mb-2">AI Summary</h3>
              <p className="font-dm text-sm text-sky-light/70 leading-relaxed">
                {summary}
              </p>
            </div>
          )}

          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => router.push('/dashboard/documents')}>
              View All Documents
            </Button>
            <Button variant="accent" onClick={() => router.push(`/dashboard/documents/${uploadedDoc.id}`)}>
              View Document
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
