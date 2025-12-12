"use client";

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, Square, Loader2, Download } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
      isFinal: boolean;
    };
  } & { length: number };
  transcript: string;
  isFinal: boolean;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: Event) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
  abort: () => void;
  new (): SpeechRecognition;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

type Language = {
  code: string;
  name: string;
};

const languages: Language[] = [
  { code: 'en-US', name: 'English (US)' },
  { code: 'es-ES', name: 'Spanish' },
  { code: 'fr-FR', name: 'French' },
  { code: 'de-DE', name: 'German' },
  { code: 'hi-IN', name: 'Hindi' },
  { code: 'ja-JP', name: 'Japanese' },
  { code: 'ko-KR', name: 'Korean' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)' },
  { code: 'ru-RU', name: 'Russian' },
  { code: 'zh-CN', name: 'Chinese (Simplified)' },
];

const STORAGE_KEY = 'speech_transcript_v1';

export default function SpeechToTextPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [displayTranscript, setDisplayTranscript] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');
  const [isSupported, setIsSupported] = useState(true);

  // Keep the final transcript separate from the interim so we don't repeatedly append interim results
  const finalTranscriptRef = useRef('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const unmountedRef = useRef(false);

  // Load saved transcript from localStorage on mount
  useEffect(() => {
    try {
      const saved = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (saved) {
        finalTranscriptRef.current = saved;
        setDisplayTranscript(saved);
      }
    } catch (e) {
      console.warn('Could not access localStorage to load transcript:', e);
    }
  }, []);

  // Persist transcript to localStorage whenever it changes
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        if (displayTranscript) {
          window.localStorage.setItem(STORAGE_KEY, displayTranscript);
        } else {
          window.localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch (e) {
      console.warn('Could not access localStorage to save transcript:', e);
    }
  }, [displayTranscript]);

  // Create / recreate recognition when selectedLanguage changes
  useEffect(() => {
    unmountedRef.current = false;

    if (typeof window === 'undefined') {
      setIsSupported(false);
      return;
    }

    const SpeechRecognitionConstructor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionConstructor) {
      setIsSupported(false);
      console.warn('Speech recognition not supported in this browser');
      return;
    }

    setIsSupported(true);

    // Helper to attach handlers to a recognition instance
    const makeRecognition = (lang: string) => {
      const recognition: SpeechRecognition = new SpeechRecognitionConstructor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = lang;

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        if (unmountedRef.current) return;

        // IMPORTANT: Rebuild final and interim from the event.results each time.
        // This avoids double-appending text when an interim becomes final or when
        // browsers re-emit overlapping interim results.
        let newFinal = '';
        let newInterim = '';

        // Iterate through all available results in this event
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const transcriptText = result[0]?.transcript ?? '';
          if (result.isFinal) {
            newFinal += transcriptText + ' ';
          } else {
            newInterim += transcriptText;
          }
        }

        // Replace the accumulated final with the newly computed final to avoid duplicates.
        finalTranscriptRef.current = newFinal.trim() ? newFinal.trim() + ' ' : '';
        setDisplayTranscript((finalTranscriptRef.current + newInterim).trimStart());
      };

      recognition.onerror = (event: Event) => {
        if (unmountedRef.current) return;
        const err = (event as any).error || 'Unknown error';
        console.error('Speech recognition error:', err);
        // On serious errors stop recording
        setIsRecording(false);
        setIsLoading(false);
      };

      recognition.onend = () => {
        if (unmountedRef.current) return;
        // If we expected to keep recording, restart automatically.
        if (isRecording) {
          // Some browsers stop unexpectedly — try to restart after a short delay.
          setTimeout(() => {
            try {
              recognitionRef.current?.start();
            } catch (e) {
              console.error('Failed to restart recognition:', e);
              setIsRecording(false);
            }
          }, 150);
        }
      };

      return recognition;
    };

    // If there was an existing recognition instance, stop and clear it first
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = () => {};
        recognitionRef.current.onerror = () => {};
        recognitionRef.current.onend = () => {};
        recognitionRef.current.stop();
        recognitionRef.current.abort();
      } catch (e) {
        // ignore
      }
      recognitionRef.current = null;
    }

    // Create a fresh instance with the selected language
    recognitionRef.current = makeRecognition(selectedLanguage);

    // If we were recording, attempt to restart on the new instance
    if (isRecording) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error('Error starting recognition after language change:', e);
        setIsRecording(false);
      }
    }

    return () => {
      unmountedRef.current = true;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
          recognitionRef.current.abort();
        } catch (e) {
          // ignore
        }
        recognitionRef.current = null;
      }
    };
    
  }, [selectedLanguage]);

  // Toggle recording on user action
  const toggleRecording = async () => {
    if (!isSupported) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    if (!recognitionRef.current) {
      console.error('Recognition instance not ready');
      return;
    }

    if (isRecording) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error('Error stopping recognition:', e);
      }
      setIsRecording(false);
      setIsLoading(false);
    } else {
      setIsLoading(true);
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        alert('Failed to start microphone / speech recognition. Make sure you granted microphone permission.');
        setIsRecording(false);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleLanguageChange = (value: string) => {
    
    if (isRecording && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        
      }
      setIsRecording(false);
      setTimeout(() => {
        setSelectedLanguage(value);
        
        setTimeout(() => {
          if (recognitionRef.current) {
            try {
              recognitionRef.current.start();
              setIsRecording(true);
            } catch (e) {
              console.error('Could not restart after language change:', e);
            }
          }
        }, 200);
      }, 100);
    } else {
      setSelectedLanguage(value);
    }
  };

  const clearTranscript = () => {
    finalTranscriptRef.current = '';
    setDisplayTranscript('');
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {
      console.warn('Could not access localStorage to remove transcript:', e);
    }
  };

  const downloadTranscript = () => {
    if (!displayTranscript) return;
    try {
      const blob = new Blob([displayTranscript], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const filename = `transcript-${new Date().toISOString().replace(/[:.]/g, '-')}-${selectedLanguage}.txt`;
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Failed to download transcript:', e);
      alert('Failed to download transcript.');
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Speech to Text</h1>
        <p className="text-muted-foreground">
          Convert your speech into text with high accuracy in multiple languages.
        </p>
      </div>

      <div className="bg-card rounded-lg shadow-md p-6 mb-6">
        <div className="flex flex-col space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="w-full sm:w-64">
              <Select value={selectedLanguage} onValueChange={handleLanguageChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={toggleRecording}
              variant={isRecording ? 'destructive' : 'default'}
              size="lg"
              className="gap-2 w-full sm:w-auto"
              disabled={isLoading || !isSupported}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : isRecording ? (
                <Square className="h-5 w-5" />
              ) : (
                <Mic className="h-5 w-5" />
              )}
              {isLoading ? 'Initializing...' : isRecording ? 'Stop Recording' : 'Start Recording'}
            </Button>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium mb-2">Transcript</label>
            <div className="min-h-48 p-4 bg-muted/50 rounded-md border border-input">
              {displayTranscript || (
                <p className="text-muted-foreground">
                  {isRecording ? 'Listening... Speak now.' : !isSupported ? 'Speech recognition not supported in this browser.' : 'Click the record button to start speaking...'}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={clearTranscript}
              disabled={!displayTranscript || isRecording}
              className="w-full sm:w-auto"
            >
              Clear
            </Button>
            <Button
              onClick={() => {
                if (displayTranscript) {
                  navigator.clipboard.writeText(displayTranscript);
                }
              }}
              disabled={!displayTranscript}
              className="w-full sm:w-auto"
            >
              Copy to Clipboard
            </Button>
            <Button
              onClick={downloadTranscript}
              disabled={!displayTranscript}
              className="w-full sm:w-auto gap-2"
            >
              <Download className="h-4 w-4" />
              Download .txt
            </Button>
          </div>
        </div>
      </div>

      <div className="text-sm text-muted-foreground text-center">
        <p>Note: For best results, use a quiet environment and speak clearly.</p>
        <p>Your speech is processed in your browser and not sent to any server.</p>
      </div>
    </div>
  );
}