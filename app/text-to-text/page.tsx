"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Languages, Copy, Volume2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";

interface Language {
  code: string;
  name: string;
  nativeName?: string;
}

const languages: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
];

export default function TextToTextPage() {
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLanguage, setSourceLanguage] = useState('en');
  const [targetLanguage, setTargetLanguage] = useState('es');
  const [isLoading, setIsLoading] = useState(false);
  const [isAutoDetect, setIsAutoDetect] = useState(true);
  const [detectedLanguage, setDetectedLanguage] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Mock translation function - replace with actual API call
  const translateText = async (text: string, source: string, target: string) => {
    if (!text.trim()) return '';
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Mock translations for demonstration
    const mockTranslations: Record<string, Record<string, string>> = {
      'en': {
        'es': '¡Hola! Este es un texto traducido del inglés al español.',
        'fr': 'Bonjour ! Ceci est un texte traduit de l\'anglais vers le français.',
        'de': 'Hallo! Dies ist ein vom Englischen ins Deutsche übersetzter Text.'
      },
      'es': {
        'en': 'Hello! This is a text translated from Spanish to English.',
        'fr': 'Bonjour ! Ceci est un texte traduit de l\'espagnol vers le français.'
      },
      'fr': {
        'en': 'Hello! This is a text translated from French to English.',
        'es': '¡Hola! Este es un texto traducido del francés al español.'
      }
    };
    
    // Return mock translation if available, otherwise a placeholder
    return mockTranslations[source]?.[target] || 
           `[Translated from ${languages.find(l => l.code === source)?.name || source} to ${languages.find(l => l.code === target)?.name || target}]: ${text}`;
  };

  // Handle translation when source text or languages change
  useEffect(() => {
    const translate = async () => {
      if (!sourceText.trim()) {
        setTranslatedText('');
        return;
      }
      
      setIsLoading(true);
      try {
        // In a real app, you would call your translation API here
        const result = await translateText(sourceText, sourceLanguage, targetLanguage);
        setTranslatedText(result);
      } catch (error) {
        console.error('Translation error:', error);
        toast({
          title: 'Translation Error',
          description: 'Failed to translate text. Please try again.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    // Add debounce to prevent too many API calls
    const timer = setTimeout(translate, 500);
    return () => clearTimeout(timer);
  }, [sourceText, sourceLanguage, targetLanguage]);

  // Auto-detect language
  useEffect(() => {
    if (isAutoDetect && sourceText.trim()) {
      // In a real app, you would call a language detection API here
      // This is a simple mock implementation
      const detected = detectLanguage(sourceText);
      if (detected && detected !== sourceLanguage) {
        setDetectedLanguage(detected);
        setSourceLanguage(detected);
      }
    } else {
      setDetectedLanguage(null);
    }
  }, [sourceText, isAutoDetect]);

  // Simple language detection based on common words
  const detectLanguage = (text: string): string | null => {
    const textLower = text.toLowerCase();
    const wordCounts: Record<string, number> = {};
    
    // Check for common words in different languages
    const languageChecks: Record<string, string[]> = {
      'en': ['the', 'and', 'to', 'of', 'a', 'in', 'is', 'it', 'you', 'that'],
      'es': ['el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'ser', 'se'],
      'fr': ['le', 'la', 'de', 'et', 'à', 'les', 'des', 'est', 'pas', 'vous'],
      'de': ['der', 'die', 'und', 'in', 'zu', 'den', 'das', 'nicht', 'von', 'sie']
    };
    
    // Count matches for each language
    Object.entries(languageChecks).forEach(([lang, words]) => {
      wordCounts[lang] = words.filter(word => textLower.includes(word)).length;
    });
    
    // Find language with most matches
    let maxCount = 0;
    let detectedLang: string | null = null;
    
    Object.entries(wordCounts).forEach(([lang, count]) => {
      if (count > maxCount) {
        maxCount = count;
        detectedLang = lang;
      }
    });
    
    return detectedLang;
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied!',
      description: 'Text has been copied to clipboard.',
    });
  };

  const handleSpeak = (text: string, lang: string) => {
    if (!text || !('speechSynthesis' in window)) return;
    
    // Stop any current speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    
    // Find a voice for the target language
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.startsWith(lang));
    if (voice) utterance.voice = voice;
    
    utterance.onend = () => setIsSpeaking(false);
    
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const swapLanguages = () => {
    if (isAutoDetect) {
      setIsAutoDetect(false);
      setSourceLanguage(targetLanguage);
      setTargetLanguage('en'); // Default to English when swapping from auto-detect
    } else {
      const temp = sourceLanguage;
      setSourceLanguage(targetLanguage);
      setTargetLanguage(temp);
    }
    
    // Swap text
    const tempText = sourceText;
    setSourceText(translatedText);
    setTranslatedText(tempText);
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-6xl">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Text Translation</h1>
          <p className="text-muted-foreground">
            Translate your text between multiple languages instantly.
          </p>
        </div>
        
        <div className="space-y-4">
          {/* Language Selection */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex-1 w-full">
              <div className="flex items-center space-x-2 mb-2">
                {isAutoDetect ? (
                  <span className="text-sm font-medium">Detect Language</span>
                ) : (
                  <Select
                    value={sourceLanguage}
                    onValueChange={(value) => {
                      setIsAutoDetect(false);
                      setSourceLanguage(value);
                    }}
                  >
                    <SelectTrigger className="w-full md:w-48">
                      <SelectValue placeholder="Source language" />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.map((lang) => (
                        <SelectItem key={`src-${lang.code}`} value={lang.code}>
                          {lang.name} {lang.nativeName && `(${lang.nativeName})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground">Auto-detect</span>
                  <Switch
                    checked={isAutoDetect}
                    onCheckedChange={setIsAutoDetect}
                    aria-label="Auto-detect language"
                  />
                </div>
              </div>
              
              {detectedLanguage && (
                <div className="text-sm text-muted-foreground mb-2">
                  Detected language: <span className="font-medium">
                    {languages.find(l => l.code === detectedLanguage)?.name || detectedLanguage}
                  </span>
                </div>
              )}
              
              <div className="relative">
                <Textarea
                  value={sourceText}
                  onChange={(e) => setSourceText(e.target.value)}
                  placeholder="Enter text to translate..."
                  className="min-h-[150px] w-full"
                />
                {sourceText && (
                  <div className="absolute right-2 bottom-2 flex space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleCopy(sourceText)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleSpeak(sourceText, sourceLanguage)}
                      disabled={isSpeaking}
                    >
                      <Volume2 className={`h-4 w-4 ${isSpeaking ? 'text-primary' : ''}`} />
                    </Button>
                  </div>
                )}
              </div>
              <div className="text-xs text-muted-foreground mt-1 text-right">
                {sourceText.length} characters
              </div>
            </div>
            
            <Button
              variant="outline"
              size="icon"
              className="rounded-full h-10 w-10 mx-auto my-2 md:my-0"
              onClick={swapLanguages}
              title="Swap languages"
            >
              <Languages className="h-5 w-5" />
            </Button>
            
            <div className="flex-1 w-full">
              <div className="flex items-center justify-between mb-2">
                <Select
                  value={targetLanguage}
                  onValueChange={setTargetLanguage}
                  disabled={isLoading}
                >
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Target language" />
                  </SelectTrigger>
                  <SelectContent>
                    {languages
                      .filter(lang => lang.code !== (isAutoDetect ? detectedLanguage : sourceLanguage))
                      .map((lang) => (
                        <SelectItem key={`tgt-${lang.code}`} value={lang.code}>
                          {lang.name} {lang.nativeName && `(${lang.nativeName})`}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="relative">
                <Textarea
                  value={isLoading ? 'Translating...' : translatedText}
                  readOnly
                  className="min-h-[150px] w-full bg-muted/50"
                  placeholder="Translation will appear here..."
                />
                {translatedText && (
                  <div className="absolute right-2 bottom-2 flex space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleCopy(translatedText)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleSpeak(translatedText, targetLanguage)}
                      disabled={isSpeaking}
                    >
                      <Volume2 className={`h-4 w-4 ${isSpeaking ? 'text-primary' : ''}`} />
                    </Button>
                  </div>
                )}
              </div>
              <div className="text-xs text-muted-foreground mt-1 text-right">
                {translatedText.length} characters
              </div>
            </div>
          </div>
          
          {isLoading && (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              <span>Translating...</span>
            </div>
          )}
        </div>
        
        <div className="text-sm text-muted-foreground text-center">
          <p>Note: This is a demo using mock translations. In a production app, we would integrate with a translation API.</p>
        </div>
      </div>
    </div>
  );
}
