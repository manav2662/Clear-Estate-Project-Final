'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'

type ThemeColor = 'orange' | 'royalblue' | 'green' | 'maroon' | 'yellow'

interface ThemeContextType {
  themeColor: ThemeColor
  setThemeColor: (color: ThemeColor) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeColor, setThemeColor] = useState<ThemeColor>('orange')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const savedTheme = localStorage.getItem('theme-color') as ThemeColor
    if (savedTheme && ['orange', 'royalblue', 'green', 'maroon', 'yellow'].includes(savedTheme)) {
      setThemeColor(savedTheme)
    }
  }, [])

  useEffect(() => {
    if (!mounted) return

    const root = document.documentElement
    
    // Remove all existing theme classes
    root.classList.remove(
      'theme-orange',
      'theme-royalblue',
      'theme-green',
      'theme-maroon',
      'theme-yellow'
    )
    
    // Add the selected theme class
    root.classList.add(`theme-${themeColor}`)
    
    // Save to local storage
    localStorage.setItem('theme-color', themeColor)
  }, [themeColor, mounted])

  // Prevent hydration mismatch flash if needed, but since we default to orange it's mostly fine
  return (
    <ThemeContext.Provider value={{ themeColor, setThemeColor }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useThemeContext() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useThemeContext must be used within a ThemeProvider')
  }
  return context
}
