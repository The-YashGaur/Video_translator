"use client"

import { forwardRef, useState, useRef, useEffect, useImperativeHandle } from "react"
import { Button } from "@/components/ui/button"
import { Play, Pause, Volume2, Upload, Camera, Mic, MicOff, X } from "lucide-react"

export interface VideoPlayerProps {
  isTranslating?: boolean
  onAudioProcessed?: (audioData: Blob) => void
  onVideoUploaded?: (videoUrl: string) => void
}

export interface VideoPlayerHandle {
  play: () => void
  pause: () => void
  getVideoElement: () => HTMLVideoElement | null
}

export const VideoPlayer = forwardRef<VideoPlayerHandle, VideoPlayerProps>(({ 
  isTranslating = false, 
  onAudioProcessed, 
  onVideoUploaded 
}, ref) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.7)
  const [hasVideo, setHasVideo] = useState(false)
  const [isUsingCamera, setIsUsingCamera] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    play: () => {
      if (videoRef.current) {
        videoRef.current.play().catch(err => {
          console.error('Error playing video:', err)
          setError('Failed to play video')
        })
      }
    },
    pause: () => {
      if (videoRef.current) {
        videoRef.current.pause()
      }
    },
    getVideoElement: () => videoRef.current
  }))

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop()
      }
    }
  }, [])

  const handlePlayPause = () => {
    if (!videoRef.current) return

    if (isPlaying) {
      videoRef.current.pause()
    } else {
      videoRef.current.play().catch(err => {
        console.error('Error playing video:', err)
        setError('Failed to play video. Please check the file format.')
      })
    }
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    if (videoRef.current) {
      videoRef.current.volume = newVolume
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('video/')) {
      setError('Please select a valid video file')
      return
    }

    // Clean up any existing streams
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }

    setIsUsingCamera(false)
    setError(null)
    
    const videoUrl = URL.createObjectURL(file)
    setHasVideo(true)
    
    if (videoRef.current) {
      videoRef.current.src = videoUrl
      videoRef.current.load()
      videoRef.current.play().catch(err => {
        console.error('Error playing video:', err)
        setError('Error playing video. The file format may not be supported.')
      })
    }

    onVideoUploaded?.(videoUrl)
    
    // Reset the input value to allow selecting the same file again
    if (e.target) {
      e.target.value = ''
    }
  }

  const handleCameraAccess = async () => {
    try {
      setError(null)
      
      // Stop any existing streams
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: isTranslating
      })
      
      streamRef.current = stream
      setHasVideo(true)
      setIsUsingCamera(true)
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.muted = true
        videoRef.current.play().catch(err => {
          console.error('Error playing camera stream:', err)
          setError('Failed to access camera. Please check permissions.')
        })
      }
      
    } catch (err) {
      console.error('Error accessing camera:', err)
      setError('Failed to access camera. Please check permissions.')
    }
  }

  const removeVideo = () => {
    // Stop all tracks in the stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    
    // Stop any active recording
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
    
    setHasVideo(false)
    setIsUsingCamera(false)
    setError(null)
    
    if (videoRef.current) {
      videoRef.current.src = ''
      videoRef.current.srcObject = null
    }
  }

  return (
    <div className="space-y-4">
      {/* Video Display Area */}
      <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
        {hasVideo ? (
          <>
            <video
              ref={videoRef}
              className="w-full h-full object-contain"
              controls
              autoPlay
              playsInline
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              onError={() => setError('Error loading video')}
            />
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 z-10"
              onClick={removeVideo}
            >
              <X className="w-4 h-4" />
            </Button>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
            <Upload className="w-12 h-12 mb-4 text-muted-foreground" />
            <p className="text-muted-foreground mb-4">Upload a video or use your camera</p>
            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="gap-2"
              >
                <Upload className="w-4 h-4" />
                Upload Video
              </Button>
              <Button 
                variant="outline" 
                onClick={handleCameraAccess}
                className="gap-2"
              >
                <Camera className="w-4 h-4" />
                Use Camera
              </Button>
            </div>
          </div>
        )}
        
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={handleFileUpload}
        />
      </div>
      
      {/* Error message */}
      {error && (
        <div className="text-red-500 text-sm text-center">
          {error}
        </div>
      )}
      
      {/* Video Controls */}
      {hasVideo && (
        <div className="flex items-center justify-between bg-muted/50 p-2 rounded-md">
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handlePlayPause}
              disabled={isUsingCamera}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-muted-foreground" />
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={handleVolumeChange}
                className="w-24"
                disabled={isUsingCamera}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
})

VideoPlayer.displayName = 'VideoPlayer'