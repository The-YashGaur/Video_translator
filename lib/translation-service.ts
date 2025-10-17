"use client"

interface TranslationOptions {
  text: string
  sourceLanguage: string
  targetLanguage: string
}

interface TranscriptionOptions {
  audioBlob: Blob
  language: string
}

class TranslationService {
  private baseUrl: string

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL || ""
  }

  async translateText({ text, sourceLanguage, targetLanguage }: TranslationOptions) {
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          sourceLanguage,
          targetLanguage,
        }),
      })

      if (!response.ok) {
        throw new Error(`Translation failed: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error("Translation service error:", error)
      throw error
    }
  }

  async transcribeAudio({ audioBlob, language }: TranscriptionOptions) {
    try {
      // Convert blob to base64
      const arrayBuffer = await audioBlob.arrayBuffer()
      const base64Audio = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)))

      const response = await fetch("/api/audio/transcribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          audioData: base64Audio,
          language,
        }),
      })

      if (!response.ok) {
        throw new Error(`Transcription failed: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error("Transcription service error:", error)
      throw error
    }
  }

  async getSupportedLanguages() {
    try {
      const response = await fetch("/api/translate")
      const data = await response.json()
      return data.supportedLanguages || []
    } catch (error) {
      console.error("Failed to get supported languages:", error)
      return []
    }
  }
}

export const translationService = new TranslationService()
