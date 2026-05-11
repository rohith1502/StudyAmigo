'use client';

import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui';

/**
 * Chat message interface
 */
interface Message {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * ChatInterface component props
 */
interface ChatInterfaceProps {
  title?: string;
  onSendMessage: (message: string) => Promise<string>;
  placeholder?: string;
  initialMessages?: Message[];
}

/**
 * ChatInterface component
 * AI chat UI with markdown support and auto-scroll
 */
export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  title = 'AI Tutor',
  onSendMessage,
  placeholder = 'Ask a question...',
  initialMessages = [],
}) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await onSendMessage(userMessage);
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-[14px] overflow-hidden border border-cream-dark">
      {/* Header */}
      <div className="bg-navy px-5 py-4 flex items-center gap-3">
        <div className="w-8 h-8 bg-sky/20 rounded-full flex items-center justify-center">
          <svg className="w-4 h-4 text-sky-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <span className="font-sora text-sm font-semibold text-sky-light">{title}</span>
      </div>

      {/* Messages Area */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-cream-mid"
      >
        {messages.length === 0 && (
          <div className="text-center py-12">
            <p className="font-dm text-sm text-navy-light">
              Start a conversation with the AI tutor
            </p>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] px-4 py-3 rounded-2xl ${
                message.role === 'user'
                  ? 'bg-navy text-sky-light rounded-br-md'
                  : 'bg-cream-mid border border-cream-dark text-navy rounded-bl-md'
              }`}
            >
              {message.role === 'user' ? (
                <p className="font-dm text-sm">{message.content}</p>
              ) : (
                <div className="prose prose-sm max-w-none prose-p:font-dm prose-p:text-navy prose-strong:text-navy prose-code:bg-navy/10 prose-code:px-1 prose-code:rounded">
                  <ReactMarkdown>{message.content}</ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-cream-mid border border-cream-dark px-4 py-3 rounded-2xl rounded-bl-md">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-navy rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-navy rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-navy rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-4 bg-white border-t border-cream-dark">
        <div className="flex gap-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            rows={1}
            className="flex-1 bg-cream-mid border border-cream-dark rounded-lg px-4 py-3 font-dm text-sm text-navy placeholder:text-cream-dark resize-none focus:outline-none focus:border-sky transition-colors max-h-32"
            style={{ minHeight: '44px' }}
          />
          <Button
            variant="accent"
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="self-end"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </Button>
        </div>
      </div>
    </div>
  );
};
