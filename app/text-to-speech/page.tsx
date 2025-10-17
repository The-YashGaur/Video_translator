"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Volume2, Play, Pause, Loader2, Download } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Voice {
  name: string;
  lang: string;
  isDefault?: boolean;
}

const languages = [
  { code: 'en-US', name: 'English (US)' },
  { code: 'es-ES', name: 'Spanish' },
  { code: 'fr-FR', name: 'French' },
  { code: 'de-DE', name: 'German' },
  { code: 'it-IT', name: 'Italian' },
  { code: 'pt-BR', name: 'Portuguese' },
  { code: 'ru-RU', name: 'Russian' },
  { code: 'ja-JP', name: 'Japanese' },
  { code: 'zh-CN', name: 'Chinese (Simplified)' },
  { code: 'hi-IN', name: 'Hindi' },
];

export default function TextToSpeechPage() {
  const [text, setText] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');
  const [selectedVoice, setSelectedVoice] = useState<Voice | null>(null);
  const [voices, setVoices] = useState<Voice[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [volume, setVolume] = useState(80);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1.5);
  
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Load available voices
  useEffect(() => {
    if (!synth) return;
    
    const loadVoices = () => {
      const availableVoices = synth.getVoices();
      const voiceList = availableVoices.map(voice => ({
        name: voice.name,
        lang: voice.lang,
        isDefault: voice.default
      }));
      
      setVoices(voiceList);
      
      // Set default voice for selected language
      const defaultVoice = availableVoices.find(v => v.lang === selectedLanguage) ||
                         availableVoices.find(v => v.lang.startsWith(selectedLanguage.split('-')[0])) ||
                         availableVoices[0];
                          
      if (defaultVoice) {
        setSelectedVoice({
          name: defaultVoice.name,
          lang: defaultVoice.lang,
          isDefault: defaultVoice.default
        });
      }
    };
    
    // Chrome loads voices asynchronously
    if (synth.onvoiceschanged !== undefined) {
      synth.onvoiceschanged = loadVoices;
    }
    
    loadVoices();
    
    return () => {
      if (synth) {
        synth.cancel();
      }
    };
  }, [selectedLanguage, synth]);

  const handleSpeak = () => {
    if (!text.trim() || !synth || !selectedVoice) return;
    
    // Stop any current speech
    synth.cancel();
    
    // Create a new utterance
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Set voice properties
    const voice = synth.getVoices().find(v => 
      v.name === selectedVoice.name && v.lang === selectedVoice.lang
    );
    
    if (voice) {
      utterance.voice = voice;
    }
    
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume / 100;
    
    // Set up event handlers
    utterance.onstart = () => {
      setIsPlaying(true);
      setIsLoading(false);
    };
    
    utterance.onend = () => {
      setIsPlaying(false);
      setIsLoading(false);
    };
    
    utterance.onerror = (event) => {
      console.error('SpeechSynthesis error:', event);
      setIsPlaying(false);
      setIsLoading(false);
    };
    
    // Store the utterance reference
    utteranceRef.current = utterance;
    
    // Speak
    synth.speak(utterance);
  };
  
  const handleStop = () => {
    if (synth) {
      synth.cancel();
      setIsPlaying(false);
      setIsLoading(false);
    }
  };
  
  const handleDownload = () => {
    // This is a placeholder. In a real app, you would need a TTS API
    // that can return audio data for download.
    alert('Audio download would be implemented here with a TTS API');
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-4xl">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Text to Speech</h1>
          <p className="text-muted-foreground">
            Convert your text into natural-sounding speech in multiple languages.
          </p>
        </div>
        
        <div className="space-y-6">
          {/* Text Input */}
          <div className="space-y-2">
            <Label htmlFor="text-to-speech">Enter your text</Label>
            <Textarea
              id="text-to-speech"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste your text here..."
              className="min-h-[200px]"
            />
          </div>
          
          {/* Language and Voice Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="language">Language</Label>
              <Select
                value={selectedLanguage}
                onValueChange={(value) => {
                  setSelectedLanguage(value);
                  setIsPlaying(false);
                  synth?.cancel();
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a language" />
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
            
            <div className="space-y-2">
              <Label htmlFor="voice">Voice</Label>
              <Select
                value={selectedVoice ? `${selectedVoice.name}|${selectedVoice.lang}` : ''}
                onValueChange={(value) => {
                  const [name, lang] = value.split('|');
                  setSelectedVoice({ name, lang });
                }}
                disabled={voices.length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder={
                    voices.length === 0 ? 'Loading voices...' : 'Select a voice'
                  } />
                </SelectTrigger>
                <SelectContent>
                  {voices
                    .filter(voice => voice.lang.startsWith(selectedLanguage.split('-')[0]))
                    .map((voice, index) => (
                      <SelectItem 
                        key={`${voice.name}-${voice.lang}-${index}`} 
                        value={`${voice.name}|${voice.lang}`}
                      >
                        {`${voice.name} (${voice.lang})`}
                        {voice.isDefault ? ' (Default)' : ''}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Speech Controls */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <Button 
                onClick={isPlaying ? handleStop : handleSpeak}
                disabled={!text.trim() || isLoading}
                className="gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" />
                    Stop
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Speak
                  </>
                )}
              </Button>
              
              <Button 
                variant="outline" 
                onClick={handleDownload}
                disabled={!text.trim()}
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="volume">Volume</Label>
                  <span className="text-sm text-muted-foreground">{volume}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <Volume2 className="h-4 w-4 text-muted-foreground" />
                  <Slider
                    id="volume"
                    value={[volume]}
                    onValueChange={([value]) => setVolume(value)}
                    min={0}
                    max={100}
                    step={1}
                    className="flex-1"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="rate">Speed</Label>
                  <span className="text-sm text-muted-foreground">{rate.toFixed(1)}x</span>
                </div>
                <Slider
                  id="rate"
                  value={[rate]}
                  onValueChange={([value]) => setRate(value)}
                  min={0.5}
                  max={2}
                  step={0.1}
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="pitch">Pitch</Label>
                  <span className="text-sm text-muted-foreground">{pitch.toFixed(1)}</span>
                </div>
                <Slider
                  id="pitch"
                  value={[pitch]}
                  onValueChange={([value]) => setPitch(value)}
                  min={0.5}
                  max={2}
                  step={0.1}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
