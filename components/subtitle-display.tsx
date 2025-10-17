"use client"

import { useEffect, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageSquare, Volume2 } from "lucide-react"

interface SubtitleDisplayProps {
  subtitle: string
  isActive: boolean
  className?: string
}

interface SubtitleEntry {
  id: string
  text: string
  timestamp: Date
  confidence?: number
}

export function SubtitleDisplay({ subtitle, isActive, className = '' }: SubtitleDisplayProps) {
  const [subtitleHistory, setSubtitleHistory] = useState<SubtitleEntry[]>([])
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  // Add new subtitle to history when subtitle changes
  useEffect(() => {
    if (subtitle && subtitle.trim()) {
      const newEntry: SubtitleEntry = {
        id: Date.now().toString(),
        text: subtitle,
        timestamp: new Date(),
        confidence: Math.random() * 0.3 + 0.7, // Simulate confidence score between 0.7-1.0
      }

      setSubtitleHistory((prev) => {
        const updated = [...prev, newEntry]
        // Keep only last 20 entries to prevent memory issues
        return updated.slice(-20)
      })
    }
  }, [subtitle])

  // Auto-scroll to bottom when new subtitle is added
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }, [subtitleHistory])

  // Simulate real-time subtitle updates when active
  useEffect(() => {
    if (!isActive) return

    const sampleSubtitles = [
      "Hello, welcome to our presentation.",
      "Today we will discuss the future of technology.",
      "Artificial intelligence is transforming our world.",
      "Machine learning enables computers to learn from data.",
      "Natural language processing helps computers understand human language.",
      "Computer vision allows machines to interpret visual information.",
      "The possibilities are endless with modern AI.",
    ]

    let currentIndex = 0
    const interval = setInterval(() => {
      if (currentIndex < sampleSubtitles.length) {
        const newEntry: SubtitleEntry = {
          id: `demo-${Date.now()}`,
          text: sampleSubtitles[currentIndex],
          timestamp: new Date(),
          confidence: Math.random() * 0.3 + 0.7,
        }

        setSubtitleHistory((prev) => {
          const updated = [...prev, newEntry]
          return updated.slice(-20)
        })

        currentIndex++
      } else {
        currentIndex = 0 // Loop back to start
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [isActive])

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour12: false, minute: "2-digit", second: "2-digit" })
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return "text-primary"
    if (confidence >= 0.7) return "text-secondary"
    return "text-muted-foreground"
  }

  return (
    <Card className={`h-full flex flex-col ${className}`}>
      <div className="p-4 border-b flex items-center justify-between">
        <h3 className="font-medium">Subtitles</h3>
        <div className="flex items-center gap-2">
          <Badge variant={isActive ? "default" : "outline"} className="gap-1">
            <Volume2 className="w-3 h-3" />
            {isActive ? "Live" : "Paused"}
          </Badge>
        </div>
      </div>

      <div className="p-4">
        {!isActive && subtitleHistory.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Volume2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-sm">Start dubbing to see real-time subtitles</p>
          </div>
        ) : (
          <ScrollArea ref={scrollAreaRef} className="h-96">
            <div className="space-y-3">
              {subtitleHistory.map((entry, index) => (
                <div
                  key={entry.id}
                  className={`p-3 rounded-lg transition-all duration-300 ${
                    index === subtitleHistory.length - 1
                      ? "bg-primary/10 border border-primary/20 animate-in slide-in-from-bottom-2"
                      : "bg-muted/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-xs text-muted-foreground font-mono">{formatTime(entry.timestamp)}</span>
                    {entry.confidence && (
                      <span className={`text-xs font-medium ${getConfidenceColor(entry.confidence)}`}>
                        {Math.round(entry.confidence * 100)}%
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">{entry.text}</p>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>

      {/* Current Subtitle Display */}
      {isActive && subtitle && (
        <div className="p-4 border-t border-border bg-primary/5">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="text-xs font-medium text-primary">Current</span>
          </div>
          <p className="text-sm text-foreground font-medium">{subtitle}</p>
        </div>
      )}
    </Card>
  )
}
