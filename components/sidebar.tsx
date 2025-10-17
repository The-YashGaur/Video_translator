"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Home, Video, Type, Mic, MessageSquare } from "lucide-react"

export function Sidebar() {
  const pathname = usePathname()

  const navItems = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: Home,
    },
    {
      name: "Video to Video",
      href: "/video-to-video",
      icon: Video,
    },
    {
      name: "Text to Speech",
      href: "/text-to-speech",
      icon: Type,
    },
    {
      name: "Speech to Text",
      href: "/speech-to-text",
      icon: Mic,
    },
    {
      name: "Text to Text",
      href: "/text-to-text",
      icon: MessageSquare,
    },
  ]

  return (
    <div className="hidden md:flex flex-col h-screen w-64 border-r bg-background p-4">
      <div className="mb-8 p-4">
        <h1 className="text-xl font-bold">Video Translator</h1>
      </div>
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center px-4 py-3 rounded-lg transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <item.icon className="w-5 h-5 mr-3" />
              <span>{item.name}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
