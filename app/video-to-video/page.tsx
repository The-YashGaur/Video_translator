"use client";

import { useState, useRef } from "react";
import { VideoPlayer, type VideoPlayerHandle } from "@/components/video-player";
import { Button } from "@/components/ui/button";
import { Loader2, Upload, Languages } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Language = {
  code: string;
  name: string;
};

const languages: Language[] = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'zh', name: 'Chinese' },
];

export default function VideoToVideoPage() {
  const [sourceLanguage, setSourceLanguage] = useState('auto');
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const videoRef = useRef<VideoPlayerHandle>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [translatedVideoUrl, setTranslatedVideoUrl] = useState('');

  const handleVideoUploaded = (url: string) => {
    setVideoUrl(url);
    setTranslatedVideoUrl('');
  };

  const processVideo = async () => {
    if (!videoUrl) return;
    
    setIsProcessing(true);
    setStatus('Processing video...');
    
    try {
      // Simulate video processing with progress
      for (let i = 0; i <= 100; i += 10) {
        await new Promise(resolve => setTimeout(resolve, 300));
        setProgress(i);
        setStatus(`Processing video... ${i}%`);
      }
      
      // In a real app, you would call your video processing API here
      // const response = await fetch('/api/translate-video', {
      //   method: 'POST',
      //   body: JSON.stringify({
      //     videoUrl,
      //     sourceLanguage,
      //     targetLanguage
      // })});
      // const data = await response.json();
      
      // For demo, we'll just set a placeholder
      setTranslatedVideoUrl(videoUrl);
      setStatus('Translation complete!');
    } catch (error) {
      console.error('Error processing video:', error);
      setStatus('Error processing video. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Video to Video Translation</h1>
        <p className="text-muted-foreground">
          Upload a video and translate it to another language in real-time.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Source Video */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Original Video</h2>
            <div className="flex items-center space-x-2">
              <Languages className="h-5 w-5 text-muted-foreground" />
              <Select
                value={sourceLanguage}
                onValueChange={setSourceLanguage}
                disabled={isProcessing}
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Source Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Auto-detect</SelectItem>
                  {languages.map((lang) => (
                    <SelectItem key={`src-${lang.code}`} value={lang.code}>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="aspect-video bg-muted/50 rounded-lg overflow-hidden border">
            <VideoPlayer 
              ref={videoRef}
              onVideoUploaded={handleVideoUploaded}
            />
          </div>
        </div>

        {/* Translated Video */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Translated Video</h2>
            <div className="flex items-center space-x-2">
              <Languages className="h-5 w-5 text-muted-foreground" />
              <Select
                value={targetLanguage}
                onValueChange={setTargetLanguage}
                disabled={isProcessing}
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Target Language" />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={`tgt-${lang.code}`} value={lang.code}>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="aspect-video bg-muted/50 rounded-lg overflow-hidden border">
            {translatedVideoUrl ? (
              <video
                src={translatedVideoUrl}
                controls
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                {status || "Translation will appear here"}
              </div>
            )}
          </div>

          {isProcessing && (
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">{status}</div>
              <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex justify-center pt-4">
            <Button 
              onClick={processVideo}
              disabled={!videoUrl || isProcessing}
              className="w-full sm:w-auto"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Translate Video
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
