"use client"

import { ReactNode } from "react"
import { usePathname } from "next/navigation"
import { WebGLShader } from "@/components/ui/web-gl-shader"

interface AuthLayoutProps {
  children: ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const pathname = usePathname()

  return (
    <main className="relative w-full h-screen overflow-hidden bg-background">
      {/* Background Shader */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none"
        style={{ filter: "brightness(1.2) contrast(1.1) blur(0.3px)" }}
      >
        <WebGLShader />
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/20 z-[1] pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 flex items-center justify-center h-full p-4 overflow-y-auto">
        <div 
          key={pathname}
          className="w-full max-w-md transition-all duration-500 ease-in-out animate-in fade-in zoom-in-95"
        >
          {children}
        </div>
      </div>
    </main>
  )
}
