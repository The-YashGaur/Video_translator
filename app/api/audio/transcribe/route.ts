import { type NextRequest, NextResponse } from "next/server"

interface TranscriptionRequest {
  audioData: string // Base64 encoded audio
  language: string
}

interface TranscriptionResponse {
  text: string
  confidence: number
  language: string
  duration: number
}

// Mock transcription function - in production, integrate with OpenAI Whisper, Google Speech-to-Text, etc.
async function transcribeAudio(audioData: string, language: string): Promise<TranscriptionResponse> {
  // Simulate processing delay
  await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 2000))

  // Mock transcriptions for demo
  const mockTranscriptions: Record<string, string[]> = {
    en: [
      "Hello, welcome to our presentation.",
      "Today we will discuss the future of technology.",
      "Artificial intelligence is transforming our world.",
      "Machine learning enables computers to learn from data.",
      "Natural language processing helps computers understand human language.",
    ],
    es: [
      "Hola, bienvenidos a nuestra presentación.",
      "Hoy discutiremos el futuro de la tecnología.",
      "La inteligencia artificial está transformando nuestro mundo.",
    ],
    fr: [
      "Bonjour, bienvenue à notre présentation.",
      "Aujourd'hui, nous discuterons de l'avenir de la technologie.",
      "L'intelligence artificielle transforme notre monde.",
    ],
  }

  const transcriptions = mockTranscriptions[language] || mockTranscriptions.en
  const randomText = transcriptions[Math.floor(Math.random() * transcriptions.length)]

  return {
    text: randomText,
    confidence: Math.random() * 0.3 + 0.7,
    language,
    duration: Math.random() * 5 + 2, // 2-7 seconds
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: TranscriptionRequest = await request.json()
    const { audioData, language } = body

    if (!audioData || !language) {
      return NextResponse.json({ error: "Missing audio data or language" }, { status: 400 })
    }

    const result = await transcribeAudio(audioData, language)

    return NextResponse.json(result)
  } catch (error) {
    console.error("Transcription error:", error)
    return NextResponse.json({ error: "Transcription failed" }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({
    message: "Audio transcription API is running",
    supportedFormats: ["wav", "mp3", "m4a", "webm"],
    maxDuration: "30 seconds",
  })
}
