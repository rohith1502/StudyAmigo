'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Card, Button } from '@/components/ui';
import api from '@/lib/api';

// Dynamic import of PDFViewer to prevent SSR canvas issues
const PDFViewer = dynamic(
  () => import('./components/PDFViewer').then((mod) => mod.PDFViewer),
  { ssr: false, loading: () => (
    <div className="flex items-center justify-center h-64">
      <div className="animate-pulse bg-cream-mid w-32 h-40 rounded" />
    </div>
  )}
);

type TabType = 'summary' | 'chat';

/**
 * Document detail page with PDF viewer and AI tabs
 */
export default function DocumentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [document, setDocument] = useState<any>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<TabType>('summary');
  const [loading, setLoading] = useState(true);
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [summary, setSummary] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);

  useEffect(() => {
    fetchDocument();
  }, [id]);

  useEffect(() => {
    if (activeTab === 'summary' && !summary && !summaryLoading) {
      fetchSummary();
    }
  }, [activeTab, summary, summaryLoading]);

  const fetchDocument = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/documents/${id}`);
      setDocument(response.data.document);
    } catch (error) {
      console.error('Failed to load document');
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    setSummaryLoading(true);
    try {
      const response = await api.get(`/documents/${id}/summary`);
      setSummary(response.data.summary);
    } catch (error) {
      console.error('Failed to fetch summary:', error);
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const newMessage = { role: 'user' as const, content: chatInput };
    setChatMessages(prev => [...prev, newMessage]);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await api.post(`/documents/${id}/chat`, {
        message: chatInput,
      });

      setChatMessages(prev => [...prev, { role: 'assistant', content: response.data.reply }]);
    } catch (error) {
      console.error('Chat failed:', error);
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-cream-mid rounded"></div>
        </div>
      </div>
    );
  }

  if (!document) {
    return <div className="text-navy-light">Document not found</div>;
  }

  const tabs: { id: TabType; label: string }[] = [
    { id: 'summary', label: 'Summary' },
    { id: 'chat', label: 'Chat' },
  ];

  return (
    <div className="flex gap-6 h-[calc(100vh-140px)]">
      {/* Left: PDF Viewer (55%) */}
      <div className="w-[55%] flex flex-col">
        <Card variant="cream" className="flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-sora text-sm font-semibold text-navy truncate" title={document.originalName}>
              {document.originalName}
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPageNumber(p => Math.max(1, p - 1))}
                disabled={pageNumber <= 1}
                className="px-3 py-1 bg-navy text-sky-light rounded disabled:opacity-50 font-sora text-sm"
              >
                ←
              </button>
              <span className="font-dm text-sm text-navy">
                Page {pageNumber} of {numPages}
              </span>
              <button
                onClick={() => setPageNumber(p => Math.min(numPages, p + 1))}
                disabled={pageNumber >= numPages}
                className="px-3 py-1 bg-navy text-sky-light rounded disabled:opacity-50 font-sora text-sm"
              >
                →
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto bg-white rounded-lg">
            {document?.filename && (
              <PDFViewer
                filename={document.filename}
                pageNumber={pageNumber}
                numPages={numPages}
                onLoadSuccess={({ numPages }) => setNumPages(numPages)}
              />
            )}
          </div>
        </Card>
      </div>

      {/* Right: AI Tabs (45%) */}
      <div className="w-[45%] flex flex-col">
        <Card variant="cream" className="flex-1 flex flex-col">
          {/* Tabs */}
          <div className="flex border-b border-cream-dark/30 mb-4">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 pb-3 font-dm text-[14px] transition-colors relative ${
                  activeTab === tab.id
                    ? 'text-navy'
                    : 'text-navy-light hover:text-navy'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky" />
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-auto">
            {activeTab === 'summary' && (
              <Card variant="cream" className="!p-4">
                <h3 className="font-sora text-sm font-semibold text-navy mb-3">AI Summary</h3>
                {summaryLoading ? (
                  <div className="animate-pulse text-slate-400 text-sm">Generating summary...</div>
                ) : (
                  <div className="prose prose-sm max-w-none overflow-x-auto">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{summary || 'No summary available.'}</ReactMarkdown>
                  </div>
                )}
              </Card>
            )}

            {activeTab === 'chat' && (
              <div className="flex flex-col h-full">
                <div className="flex-1 overflow-y-auto p-4 space-y-3 mb-4">
                  {chatMessages.length === 0 && (
                    <p className="text-navy-light text-sm text-center py-8">
                      Ask questions about this document
                    </p>
                  )}
                  {chatMessages.map((msg, i) => (
                    msg.role === 'user' ? (
                      <div key={i} className="flex justify-end mb-3">
                        <div className="bg-sky text-white px-4 py-2 rounded-2xl rounded-tr-sm max-w-[80%] text-sm">
                          {msg.content}
                        </div>
                      </div>
                    ) : (
                      <div key={i} className="flex justify-start mb-3">
                        <div className="bg-white border border-cream-dark px-4 py-3 rounded-2xl rounded-tl-sm max-w-[80%] text-sm prose prose-sm overflow-x-auto">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                        </div>
                      </div>
                    )
                  ))}
                  {chatLoading && (
                    <div className="flex justify-center">
                      <div className="animate-pulse w-4 h-4 bg-sky rounded-full" />
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Ask a question..."
                    className="flex-1 px-4 py-2 bg-white border border-cream-dark rounded-lg font-dm text-sm focus:outline-none focus:border-sky"
                  />
                  <Button variant="accent" onClick={handleSendMessage}>
                    Send
                  </Button>
                </div>
              </div>
            )}

          </div>
        </Card>
      </div>
    </div>
  );
}
