"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Play, Square } from "lucide-react"

export interface Language {
  code: string;
  name: string;
  flag: string;
}

interface LanguageControlsProps {
  sourceLanguage: string;
  targetLanguage: string;
  onSourceLanguageChange: (language: string) => void;
  onTargetLanguageChange: (language: string) => void;
  onStartDubbing: () => void;
  onStopDubbing: () => void;
  isTranslating: boolean;
  status: "ready" | "translating" | "live";
  languages: Language[];
}

export const LANGUAGES: Language[] = [
  { code: "auto", name: "Auto-detect", flag: "🌐" },
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "es", name: "Spanish", flag: "🇪🇸" },
  { code: "fr", name: "French", flag: "🇫🇷" },
  { code: "de", name: "German", flag: "🇩🇪" },
  { code: "it", name: "Italian", flag: "🇮🇹" },
  { code: "pt", name: "Portuguese", flag: "🇵🇹" },
  { code: "ru", name: "Russian", flag: "🇷🇺" },
  { code: "ja", name: "Japanese", flag: "🇯🇵" },
  { code: "ko", name: "Korean", flag: "🇰🇷" },
  { code: "zh", name: "Chinese", flag: "🇨🇳" },
  { code: "ar", name: "Arabic", flag: "🇸🇦" },
  { code: "hi", name: "Hindi", flag: "🇮🇳" },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case "ready":
      return "bg-muted text-muted-foreground"
    case "translating":
      return "bg-secondary text-secondary-foreground"
    case "live":
      return "bg-primary text-primary-foreground"
    default:
      return "bg-muted text-muted-foreground"
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case "ready":
      return "Ready"
    case "translating":
      return "Processing..."
    case "live":
      return "Live Translation"
    default:
      return "Ready"
  }
}

export function LanguageControls({
  sourceLanguage,
  targetLanguage,
  onSourceLanguageChange,
  onTargetLanguageChange,
  onStartDubbing,
  onStopDubbing,
  isTranslating,
  status,
  languages = LANGUAGES,
}: LanguageControlsProps) {
  const sourceLanguageData = languages.find((lang) => lang.code === sourceLanguage) || languages[0];
  const targetLanguageData = languages.find((lang) => lang.code === targetLanguage) || languages[1];

  return (
    <Card className="p-6 bg-card border-border">
      <div className="space-y-6">
        {/* Status Indicator */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Translation Controls</h3>
          <Badge className={`${getStatusColor(status)} border-0`}>
            {status === "live" && <div className="w-2 h-2 bg-current rounded-full animate-pulse mr-2" />}
            {getStatusText(status)}
          </Badge>
        </div>

        {/* Language Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          {/* Source Language */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">From</label>
            <Select value={sourceLanguage} onValueChange={onSourceLanguageChange} disabled={isTranslating}>
              <SelectTrigger className="w-full bg-input border-border">
                <SelectValue>
                  {sourceLanguageData && (
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{sourceLanguageData.flag}</span>
                      <span>{sourceLanguageData.name}</span>
                    </div>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {languages.map((language) => (
                  <SelectItem key={language.code} value={language.code}>
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{language.flag}</span>
                      <span>{language.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Arrow */}
          <div className="flex justify-center">
            <div className="p-2 rounded-full bg-muted">
              <ArrowRight className="w-4 h-4 text-muted-foreground" />
            </div>
          </div>

          {/* Target Language */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">To</label>
            <Select value={targetLanguage} onValueChange={onTargetLanguageChange} disabled={isTranslating}>
              <SelectTrigger className="w-full bg-input border-border">
                <SelectValue>
                  {targetLanguageData && (
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{targetLanguageData.flag}</span>
                      <span>{targetLanguageData.name}</span>
                    </div>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {languages.map((language) => (
                  <SelectItem key={language.code} value={language.code}>
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{language.flag}</span>
                      <span>{language.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex gap-3">
          {!isTranslating ? (
            <Button
              onClick={onStartDubbing}
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
            >
              <Play className="w-4 h-4" />
              Start Dubbing
            </Button>
          ) : (
            <Button onClick={onStopDubbing} variant="destructive" className="flex-1 gap-2">
              <Square className="w-4 h-4" />
              Stop Dubbing
            </Button>
          )}
        </div>

        {/* Language Pair Info */}
        {sourceLanguageData && targetLanguageData && (
          <div className="text-sm text-muted-foreground text-center">
            Translating from <span className="font-medium text-foreground">{sourceLanguageData.name}</span> to{" "}
            <span className="font-medium text-foreground">{targetLanguageData.name}</span>
          </div>
        )}
      </div>
    </Card>
  )
}
