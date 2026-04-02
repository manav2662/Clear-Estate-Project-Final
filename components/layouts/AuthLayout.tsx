"use client"

import { ReactNode } from "react"
import { usePathname } from "next/navigation"

interface AuthLayoutProps {
  children: ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const pathname = usePathname()

  return (
    <main className="relative w-full h-screen overflow-hidden animated-gradient-bg">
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
