"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import { 
  Mic, 
  MicOff, 
  Settings, 
  Wifi, 
  WifiOff, 
  Download,
  Volume2
} from "lucide-react"
import { VideoPlayer } from "./video-player"
import { LanguageControls } from "./language-controls"
import { SubtitleDisplay } from "./subtitle-display"
import { useWebSocket } from "../hooks/use-websocket"

type TranslationStatus = "ready" | "translating" | "live"

interface SubtitleEntry {
  text: string
  timestamp: number
}

export function VideoTranslator() {
  const [isTranslating, setIsTranslating] = useState(false)
  const [sourceLanguage, setSourceLanguage] = useState("auto")
  const [targetLanguage, setTargetLanguage] = useState("en")
  const [currentSubtitle, setCurrentSubtitle] = useState("")
  const [subtitles, setSubtitles] = useState<SubtitleEntry[]>([])
  const [status, setStatus] = useState<TranslationStatus>("ready")
  const [isRecording, setIsRecording] = useState(false)
  const [translationProgress, setTranslationProgress] = useState(0)
  const [showSettings, setShowSettings] = useState(false)
  const [translationSpeed, setTranslationSpeed] = useState<"normal" | "fast" | "realtime">("normal")
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [videoUrl, setVideoUrl] = useState<string>("")
  const [isVideoReady, setIsVideoReady] = useState(false)
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const { toast } = useToast()

  // Define WebSocket message types
  type WebSocketMessage = {
    type: 'translation' | 'status' | 'progress' | 'error' | 'audio';
    data: {
      text?: string;
      status?: 'ready' | 'translating' | 'live';
      progress?: number;
      message?: string;
      audio?: any;
      sourceLanguage?: string;
      targetLanguage?: string;
      action?: string;
      speed?: string;
    };
  };

  // WebSocket message handler
  const handleWebSocketMessage = useCallback((message: WebSocketMessage) => {
    try {
      const { type, data } = message;
      
      switch (type) {
        case "translation":
          if (data?.text) {
            const newSubtitle = data.text;
            setCurrentSubtitle(newSubtitle);
            setSubtitles(prev => [...prev, { text: newSubtitle, timestamp: Date.now() }]);
          }
          break;
          
        case "status":
          if (data?.status) {
            setStatus(data.status);
          }
          break;
          
        case "progress":
          if (typeof data?.progress === 'number') {
            setTranslationProgress(data.progress);
          }
          break;
          
        case "error":
          console.error("WebSocket error:", data);
          toast({
            title: "Translation Error",
            description: data?.message || "An error occurred during translation",
            variant: "destructive",
          });
          setStatus("ready");
          setIsTranslating(false);
          break;
      }
    } catch (error) {
      console.error("Error processing WebSocket message:", error);
    }
  }, [toast]);

  const webSocket = useWebSocket({
    url: process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080/ws",
    onMessage: handleWebSocketMessage,
    onConnect: useCallback(() => {
      toast({
        title: "Connected",
        description: "Successfully connected to translation service",
      });
    }, [toast]),
    onDisconnect: useCallback(() => {
      if (isTranslating) {
        toast({
          title: "Disconnected",
          description: "Connection to translation service lost",
          variant: "destructive",
        });
        setStatus("ready");
        setIsTranslating(false);
        setIsRecording(false);
      }
    }, [isTranslating, toast]),
  });
  
  const { isConnected, connectionStatus, sendMessage, connect, disconnect } = webSocket;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const startRecording = async (): Promise<boolean> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          // Send audio chunk to server
          const audioMessage: WebSocketMessage = {
            type: "audio",
            data: {
              audio: event.data,
              sourceLanguage,
              targetLanguage,
            },
          };
          sendMessage(audioMessage);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        // You can process the complete audio here if needed
      };

      mediaRecorderRef.current.start(1000); // Collect data every second
      setIsRecording(true);
      return true;
    } catch (error) {
      console.error("Error starting recording:", error);
      toast({
        title: "Recording Error",
        description: "Could not access microphone. Please check permissions.",
        variant: "destructive",
      });
      return false;
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    setIsRecording(false);
  };

  const handleStartDubbing = async () => {
    if (!isConnected) {
      connect();
      // Wait a bit for connection to establish
      await new Promise(resolve => setTimeout(resolve, 1000));
      if (!isConnected) {
        toast({
          title: "Connection Error",
          description: "Could not connect to translation service",
          variant: "destructive",
        });
        return;
      }
    }
    
    // Set initial state
    setIsTranslating(true);
    setStatus("translating");
    setSubtitles([]);
    setCurrentSubtitle("");
    
    // Start recording audio
    const recordingStarted = await startRecording();
    if (!recordingStarted) {
      setIsTranslating(false);
      setStatus("ready");
      return;
    }

    // Start translation session
    const startMessage: WebSocketMessage = {
      type: "translation",
      data: {
        action: "start",
        sourceLanguage,
        targetLanguage,
        speed: translationSpeed,
      },
    };
    sendMessage(startMessage);
  };

  const handleStopDubbing = () => {
    stopRecording();
    setIsTranslating(false);
    setStatus("ready");
    setCurrentSubtitle("");
    
    const stopMessage: WebSocketMessage = {
      type: "translation",
      data: {
        action: "stop",
      },
    };
    sendMessage(stopMessage);
  };

  const handleConnectWebSocket = () => {
    if (!isConnected) {
      connect();
    } else {
      disconnect();
    }
  };

  const downloadSubtitles = () => {
    const content = subtitles
      .map(s => `${new Date(s.timestamp).toISOString()}: ${s.text}`)
      .join('\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translation-${new Date().toISOString()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleVideoUploaded = (url: string) => {
    setVideoUrl(url);
    setIsVideoReady(true);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">Real-Time Video Translator</h1>
          <p className="text-muted-foreground mt-2">
            {isTranslating 
              ? "Translation in progress..." 
              : "Upload a video or use your camera to get started"}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowSettings(!showSettings)}
            className="gap-2"
          >
            <Settings className="w-4 h-4" />
            Settings
          </Button>
          
          <Badge
            variant={isConnected ? "default" : "secondary"}
            className="gap-2 cursor-pointer"
            onClick={handleConnectWebSocket}
          >
            {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {connectionStatus === "connecting" && "Connecting..."}
            {connectionStatus === "connected" && "Connected"}
            {connectionStatus === "disconnected" && "Connect"}
            {connectionStatus === "error" && "Error"}
          </Badge>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <Card className="p-4 mb-6 bg-muted/30">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-medium mb-2">Translation Speed</h3>
              <div className="flex gap-2">
                {["normal", "fast", "realtime"].map((speed) => (
                  <Button
                    key={speed}
                    variant={translationSpeed === speed ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTranslationSpeed(speed as any)}
                  >
                    {speed.charAt(0).toUpperCase() + speed.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-medium mb-2">Audio Source</h3>
              <div className="flex gap-2">
                <Button 
                  variant={isRecording ? "destructive" : "outline"} 
                  size="sm" 
                  className="gap-2"
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={!isTranslating}
                >
                  {isRecording ? (
                    <>
                      <MicOff className="w-4 h-4" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      Start Recording
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Video Player Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-medium">Source Video</h2>
          <VideoPlayer 
            ref={videoRef}
            isTranslating={isTranslating}
            onAudioProcessed={(audioData: any) => {
              if (isTranslating && isConnected) {
                const audioMessage: WebSocketMessage = {
                  type: "audio",
                  data: {
                    audio: audioData,
                    sourceLanguage,
                    targetLanguage,
                  },
                };
                sendMessage(audioMessage);
              }
            }}
            onVideoUploaded={handleVideoUploaded}
          />
          <div className="flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              {isVideoReady ? 'Video ready for translation' : 'Upload a video to begin'}
            </div>
            <Button 
              onClick={isTranslating ? handleStopDubbing : handleStartDubbing} 
              disabled={!isVideoReady}
              className="gap-2"
            >
              {isTranslating ? 'Stop Translation' : 'Start Translation'}
            </Button>
          </div>
        </div>

        {/* Translation Output Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-medium">Translation Output</h2>
          <Card className="h-full">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="font-medium">Live Translation</h3>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={downloadSubtitles}
                disabled={subtitles.length === 0}
              >
                <Download className="w-4 h-4 mr-2" />
                Download Subtitles
              </Button>
            </div>
            <div className="p-4">
              <SubtitleDisplay 
                subtitle={currentSubtitle} 
                isActive={status === "live"} 
                className="min-h-[200px] max-h-[300px] overflow-y-auto"
              />
              
              {subtitles.length > 0 && (
                <div className="mt-4 border-t pt-4">
                  <h4 className="text-sm font-medium mb-2">Translation History</h4>
                  <div className="space-y-2 max-h-[200px] overflow-y-auto">
                    {subtitles.map((sub, index) => (
                      <div key={index} className="text-sm border-b pb-2 last:border-0 last:pb-0">
                        <div className="text-muted-foreground text-xs mb-1">
                          {new Date(sub.timestamp).toLocaleTimeString()}
                        </div>
                        <div>{sub.text}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
