import { NextResponse } from 'next/server';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { TextToSpeechClient } from '@google-cloud/text-to-speech';

// Initialize the Google Cloud client
const client = new TextToSpeechClient({
  keyFilename: path.join(process.cwd(), 'google-credentials.json'),
});

export async function POST(request: Request) {
  try {
    const { text, voiceName, languageCode, pitch, speakingRate } = await request.json();

    // Configure the request
    const requestTTS = {
      input: { text },
      voice: {
        languageCode: languageCode || 'en-US', // Default to en-US if not specified
        name: voiceName || 'en-US-Wavenet-D', // Default voice
      },
      audioConfig: {
        audioEncoding: 'MP3' as const,
        pitch: pitch || 0,
        speakingRate: speakingRate || 1,
      },
    };

    // Generate speech using Google Cloud Text-to-Speech
    const [response] = await client.synthesizeSpeech(requestTTS);
    const audioContent = response.audioContent;

    if (!audioContent) {
      return NextResponse.json(
        { error: 'Failed to generate audio content' },
        { status: 500 }
      );
    }

    // Generate a unique filename
    const filename = `speech-${uuidv4()}.mp3`;
    const filePath = path.join(process.cwd(), 'public', 'audio', filename);
    
    // Ensure the directory exists
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Save the audio file
    fs.writeFileSync(filePath, audioContent, 'binary');
    
    // Return the URL to the generated file
    const audioUrl = `/audio/${filename}`;
    
    return NextResponse.json({ url: audioUrl });
    
  } catch (error) {
    console.error('Error generating speech:', error);
    return NextResponse.json(
      { error: 'Failed to generate speech' },
      { status: 500 }
    );
  }
}
