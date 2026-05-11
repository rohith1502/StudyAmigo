'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChatInterface } from './ChatInterface';

// Web Speech API Type Declarations
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

/**
 * VoiceChatInterface component props
 */
interface VoiceChatInterfaceProps {
  title?: string;
  onSendMessage: (message: string) => Promise<string>;
  placeholder?: string;
  initialMessages?: { role: 'user' | 'assistant'; content: string }[];
}

/**
 * VoiceChatInterface component
 * Wraps ChatInterface with voice recording capability
 * Uses Web Speech API with graceful fallback
 */
export const VoiceChatInterface: React.FC<VoiceChatInterfaceProps> = (props) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const chatInterfaceRef = useRef<{ appendMessage: (msg: string) => void } | null>(null);

  // Check for SpeechRecognition support
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = Array.from(event.results)
        .map(result => result[0])
        .map(result => result.transcript)
        .join('');

      if (event.results[0].isFinal) {
        // Send the transcribed message
        props.onSendMessage(transcript).then(response => {
          // Message is handled by ChatInterface
        });
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, [props]);

  const toggleRecording = useCallback(() => {
    if (!recognitionRef.current || !isSupported) return;

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (error) {
        console.error('Failed to start recording:', error);
      }
    }
  }, [isRecording, isSupported]);

  return (
    <div className="relative">
      <ChatInterface {...props} />

      {/* Voice Record Button */}
      {isSupported && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2">
          <button
            onMouseDown={toggleRecording}
            onMouseUp={isRecording ? toggleRecording : undefined}
            onTouchStart={toggleRecording}
            onTouchEnd={isRecording ? toggleRecording : undefined}
            className={`
              relative w-14 h-14 rounded-full flex items-center justify-center
              transition-all duration-300
              ${isRecording
                ? 'bg-sky scale-110'
                : 'bg-navy hover:bg-navy-light'
              }
            `}
            title={isRecording ? 'Release to stop' : 'Hold to record'}
          >
            {/* Animated ring while recording */}
            {isRecording && (
              <>
                <span className="absolute inset-0 rounded-full bg-sky animate-ping opacity-30" />
                <span
                  className="absolute inset-0 rounded-full border-2 border-sky animate-pulse"
                  style={{ animation: 'pulse-ring 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}
                />
              </>
            )}

            <svg
              className={`w-6 h-6 transition-colors ${isRecording ? 'text-white' : 'text-sky-light'}`}
              fill={isRecording ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
              />
            </svg>
          </button>

          <p className="text-center mt-2 font-dm text-xs text-navy-light">
            {isRecording ? 'Recording...' : 'Hold to speak'}
          </p>
        </div>
      )}

      {/* Fallback message */}
      {!isSupported && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-cream-mid px-4 py-2 rounded-lg">
          <p className="font-dm text-xs text-navy-light">Voice input not supported</p>
        </div>
      )}

      <style jsx>{`
        @keyframes pulse-ring {
          0% {
            transform: scale(1);
            opacity: 0.8;
          }
          50% {
            transform: scale(1.5);
            opacity: 0.4;
          }
          100% {
            transform: scale(2);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

// Global window extension
declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}
