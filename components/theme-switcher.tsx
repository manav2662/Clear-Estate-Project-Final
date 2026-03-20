'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Palette, Check } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useThemeContext } from './theme-provider'

const colors = [
  { id: 'orange', name: 'Orange', value: '#FF6A00' },
  { id: 'royalblue', name: 'Royal Blue', value: '#4169E1' },
  { id: 'green', name: 'Green', value: '#10B981' },
  { id: 'maroon', name: 'Maroon', value: '#800000' },
  { id: 'yellow', name: 'Yellow', value: '#EAB308' },
] as const

export function ThemeSwitcher() {
  const [isOpen, setIsOpen] = useState(false)
  const { themeColor, setThemeColor } = useThemeContext()
  const dropdownRef = useRef<HTMLDivElement>(null)

  const pathname = usePathname()
  // The login page and signup page are considered 'logged out' state.
  const isLoggedIn = pathname !== '/' && pathname !== '/signup'

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [dropdownRef])

  // Hide the theme switcher entirely when logged in.
  if (isLoggedIn) {
    return null
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 transition-smooth" ref={dropdownRef}>
      {isOpen && (
        <div className="absolute bottom-16 left-0 mb-2 p-3 rounded-lg glass-card border border-border shadow-2xl fade-in w-48">
          <p className="text-sm font-medium text-foreground mb-3 px-1">Accent Color</p>
          <div className="flex flex-col gap-2">
            {colors.map((color) => (
              <button
                key={color.id}
                onClick={() => {
                  setThemeColor(color.id as any)
                  setIsOpen(false)
                }}
                className={`flex items-center justify-between w-full px-2 py-2 rounded-md transition-smooth hover:bg-white/5 ${
                  themeColor === color.id ? 'bg-white/10' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-4 h-4 rounded-full shadow-sm" 
                    style={{ backgroundColor: color.value, boxShadow: themeColor === color.id ? `0 0 10px ${color.value}` : 'none' }} 
                  />
                  <span className="text-sm text-foreground/90">{color.name}</span>
                </div>
                {themeColor === color.id && <Check className="w-4 h-4 text-foreground opacity-70" />}
              </button>
            ))}
          </div>
        </div>
      )}
      
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center w-12 h-12 rounded-full glass hover-lift hover-orange-border outline-none orange-glow-sm"
        // Override border hover glow statically if another theme is selected, or let globals.css handle it via \`.hover-theme-border\`.
        // Let's rely on globals.css updating the "orange-glow" shadow colors variables.
        aria-label="Toggle theme color"
        title="Change theme color"
      >
        <Palette className="w-5 h-5 text-foreground/80" />
      </button>
    </div>
  )
}
