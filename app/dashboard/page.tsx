import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Video, Headphones, Mic, MessageSquare, Play, ArrowRight } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function DashboardPage() {
  const features = [
    {
      title: "Video to Video",
      description: "Translate videos in real-time with accurate dubbing and subtitles.",
      icon: Video,
      href: "/video-to-video",
      color: "text-blue-500",
      bgColor: "bg-blue-100/50"
    },
    {
      title: "Text to Speech",
      description: "Convert written text into natural-sounding speech in multiple languages.",
      icon: Headphones,
      href: "/text-to-speech",
      color: "text-purple-500",
      bgColor: "bg-purple-100/50"
    },
    {
      title: "Speech to Text",
      description: "Transcribe spoken words into written text with high accuracy.",
      icon: Mic,
      href: "/speech-to-text",
      color: "text-green-500",
      bgColor: "bg-green-100/50"
    },
    {
      title: "Text to Text",
      description: "Translate text between multiple languages while preserving meaning.",
      icon: MessageSquare,
      href: "/text-to-text",
      color: "text-amber-500",
      bgColor: "bg-amber-100/50"
    },
  ]

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
          Transform Your Content with AI-Powered Translation
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Break language barriers with our real-time translation tools. From videos to text, we've got you covered.
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 gap-6 mb-16">
        {features.map((feature, index) => (
          <Card key={index} className="group hover:shadow-lg transition-shadow">
            <Link href={feature.href} className="block h-full">
              <CardHeader className="flex flex-row items-center gap-4">
                <div className={`p-3 rounded-lg ${feature.bgColor} ${feature.color}`}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                  <CardDescription className="mt-1">
                    {feature.description}
                  </CardDescription>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </CardHeader>
            </Link>
          </Card>
        ))}
      </div>

      {/* Demo Section */}
      <div className="bg-muted/50 rounded-2xl p-8 mb-16">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">See It in Action</h2>
          <p className="text-muted-foreground mb-8">
            Watch how our video translation works with just a few clicks.
          </p>
          <div className="aspect-video bg-black rounded-xl overflow-hidden relative">
            <div className="absolute inset-0 flex items-center justify-center">
              <Button size="lg" className="rounded-full w-16 h-16 p-0">
                <Play className="w-8 h-8 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
        <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
          Join thousands of users who are already breaking language barriers with our powerful translation tools.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg" className="gap-2">
            <Link href="/video-to-video">
              <Video className="w-5 h-5" />
              Try Video Translation
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="gap-2">
            <Link href="/text-to-speech">
              <Headphones className="w-5 h-5" />
              Explore Text to Speech
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
