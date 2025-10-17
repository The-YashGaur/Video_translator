"use client";

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, Square, Loader2 } from 'lucide-react';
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

export default function SpeechToTextPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = selectedLanguage;

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          if (!isMounted.current) return;
          
          let interimTranscript = '';
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            if (result[0]) {  // Check if there's a transcript
              const transcript = result[0].transcript;
              if (result.isFinal) {
                finalTranscript += transcript + ' ';
              } else {
                interimTranscript += transcript;
              }
            }
          }

          setTranscript(prev => prev + finalTranscript);
          if (interimTranscript) {
            setTranscript(prev => prev + interimTranscript);
          }
        };

        recognition.onerror = (event: Event) => {
          if (!isMounted.current) return;
          
          const error = (event as unknown as { error: string }).error || 'Unknown error';
          console.error('Speech recognition error:', error);
          setIsRecording(false);
          setIsLoading(false);
        };

        recognition.onend = () => {
          if (isMounted.current && isRecording) {
            // Add a small delay before restarting to prevent potential rapid restarts
            const restartDelay = 100; // 100ms delay
            const restartTimer = setTimeout(() => {
              if (isMounted.current && isRecording) {
                try {
                  recognition.start();
                } catch (error) {
                  console.error('Error restarting recognition:', error);
                  setIsRecording(false);
                  setIsLoading(false);
                }
              }
            }, restartDelay);

            // Clean up the timer if the component unmounts
            return () => clearTimeout(restartTimer);
          }
        };

        recognitionRef.current = recognition;
      } else {
        console.warn('Speech recognition not supported in this browser');
      }
    }

    return () => {
      isMounted.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
          recognitionRef.current.abort();
        } catch (error) {
          console.error('Error cleaning up recognition:', error);
        }
        recognitionRef.current = null;
      }
    };
  }, [selectedLanguage, isRecording]);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      console.error('Speech recognition not supported');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
      setIsLoading(false);
    } else {
      setIsLoading(true);
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (error) {
        console.error('Error starting speech recognition:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleLanguageChange = (value: string) => {
    setSelectedLanguage(value);
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      // Restart with new language
      setTimeout(() => {
        if (recognitionRef.current) {
          recognitionRef.current.start();
        }
      }, 100);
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
              disabled={isLoading}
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
              {transcript || (
                <p className="text-muted-foreground">
                  {isRecording ? 'Listening... Speak now.' : 'Click the record button to start speaking...'}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setTranscript('')}
              disabled={!transcript || isRecording}
              className="w-full sm:w-auto"
            >
              Clear
            </Button>
            <Button
              onClick={() => {
                if (transcript) {
                  navigator.clipboard.writeText(transcript);
                }
              }}
              disabled={!transcript}
              className="w-full sm:w-auto"
            >
              Copy to Clipboard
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
