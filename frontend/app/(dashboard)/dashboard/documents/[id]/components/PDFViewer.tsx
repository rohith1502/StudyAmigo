'use client';

import React from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';

// Set PDF worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

// API URL from environment
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

interface PDFViewerProps {
  filename: string;
  pageNumber: number;
  numPages: number;
  onLoadSuccess: ({ numPages }: { numPages: number }) => void;
}

/**
 * PDF Viewer Component
 * Displays PDF document using react-pdf
 */
export function PDFViewer({
  filename,
  pageNumber,
  numPages,
  onLoadSuccess,
}: PDFViewerProps) {
  // Full URL to the PDF file on backend
  const pdfUrl = `${API_URL}/uploads/${filename}`;
  console.log('Loading PDF from:', pdfUrl);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        overflowY: 'auto',
        width: '100%',
        height: '100%',
      }}
    >
      <Document
        file={pdfUrl}
        onLoadSuccess={onLoadSuccess}
        onLoadError={(error) => {
          console.error('Failed to load PDF:', error);
        }}
        loading={
          <div className="flex items-center justify-center h-64">
            <div className="animate-pulse bg-cream-mid w-32 h-40 rounded" />
          </div>
        }
      >
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Page
            pageNumber={pageNumber}
            width={500}
            renderTextLayer
            renderAnnotationLayer={false}
          />
        </div>
      </Document>
    </div>
  );
}
