"use client"

import { useEffect, useRef, useState, useMemo } from "react"
import dynamic from "next/dynamic"
import { useTheme } from "next-themes"
import { useThemeContext } from "./theme-provider"
import * as THREE from "three"
const Globe = dynamic(() => import("react-globe.gl"), {
  ssr: false,
})

export type GlobeProperty = {
  id: number
  title: string
  price: string
  location: string
  lat: number
  lng: number
  status: string
  image: string
}

interface PropertyGlobeProps {
  properties: GlobeProperty[]
  onPropertyClick?: (property: GlobeProperty) => void
}

const TwinklingStars = ({ color }: { color: string }) => {
  const [stars, setStars] = useState<{x: number, y: number, size: number, delay: number, duration: number}[]>([])
  
  useEffect(() => {
    // Generate 150 random futuristic neon particles
    const newStars = Array.from({length: 150}).map(() => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 1.5 + 0.5,
      delay: Math.random() * 5,
      duration: Math.random() * 3 + 2
    }))
    setStars(newStars)
  }, [])
  
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/10 via-black to-black"></div>
      {stars.map((s, i) => (
        <div 
          key={i} 
          className="absolute rounded-full animate-pulse" 
          style={{
            left: `${s.x}%`, 
            top: `${s.y}%`, 
            width: s.size, 
            height: s.size,
            backgroundColor: color,
            boxShadow: `0 0 ${s.size * 4}px ${color}`,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
            opacity: Math.random() * 0.6 + 0.2
          }} 
        />
      ))}
    </div>
  )
}

export default function PropertyGlobe({
  properties,
  onPropertyClick,
}: PropertyGlobeProps) {
  const globeEl = useRef<any>(null)
  const [countries, setCountries] = useState<any>({ features: [] })
  
  const { theme, systemTheme } = useTheme()
  const { themeColor } = useThemeContext()
  const [mounted, setMounted] = useState(false)

  // Use current theme to determine styling
  const currentTheme = mounted ? (theme === "system" ? systemTheme : theme) : "dark"
  const isDark = currentTheme !== "light"
  
  // Map application theme custom string to Hex for three.js and inline styles
  const getThemeColorHex = () => {
    switch (themeColor) {
      case 'orange': return '#FF6A00'
      case 'royalblue': return '#4169E1'
      case 'green': return '#10B981'
      case 'maroon': return '#800000'
      case 'yellow': return '#EAB308'
      default: return '#FF6A00'
    }
  }

  // Theme-adaptive color palette
  const neonColor = getThemeColorHex()
  const globeBaseColor = isDark ? "#020617" : "#f1f5f9"
  
  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    // Load country boundaries
    fetch('https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson')
      .then(res => res.json())
      .then(setCountries)

    // Initial camera position animation
    if (globeEl.current) {
      // Start camera far away
      globeEl.current.pointOfView({ altitude: 3 }, 0)
      // Zoom into a nice overview position of India
      setTimeout(() => {
        if (globeEl.current) {
          globeEl.current.pointOfView({ lat: 20.5937, lng: 78.9629, altitude: 1.5 }, 500)
        }
      }, 300)
    }
  }, [])

  useEffect(() => {
    if (!mounted || !globeEl.current) return;
    
    let interactTimeout: NodeJS.Timeout;
    const controls = globeEl.current.controls();
    let rotationRafId: number;
    
    const startRotationWithEasing = (targetSpeed: number = 0.5, duration: number = 2000) => {
      let startTime: number | null = null;
      controls.autoRotate = true;
      
      const animateSpeed = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        
        // Smooth ease-in-out curve for highly premium acceleration
        const ease = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        
        controls.autoRotateSpeed = targetSpeed * ease;
        
        if (progress < 1) {
           rotationRafId = requestAnimationFrame(animateSpeed);
        }
      };
      
      cancelAnimationFrame(rotationRafId);
      rotationRafId = requestAnimationFrame(animateSpeed);
    };

    // Defer auto-rotation start until initial pointOfView animation completes
    const initialStartTimeout = setTimeout(() => {
      startRotationWithEasing(1.2, 3000); // 3-second gentle ramp up
    }, 2500);

    const handleInteractionStart = () => {
      cancelAnimationFrame(rotationRafId);
      controls.autoRotate = false;
      controls.autoRotateSpeed = 0;
      clearTimeout(interactTimeout);
      clearTimeout(initialStartTimeout);
    };

    const handleInteractionEnd = () => {
      clearTimeout(interactTimeout);
      interactTimeout = setTimeout(() => {
        startRotationWithEasing(1.2, 2500); // 2.5-second gentle resume
      }, 3000);
    };

    controls.addEventListener('start', handleInteractionStart);
    controls.addEventListener('end', handleInteractionEnd);

    return () => {
      cancelAnimationFrame(rotationRafId);
      clearTimeout(interactTimeout);
      clearTimeout(initialStartTimeout);
      controls.removeEventListener('start', handleInteractionStart);
      controls.removeEventListener('end', handleInteractionEnd);
    };
  }, [mounted]);

  const handlePointClick = (point: object) => {
    const prop = point as GlobeProperty
    if (globeEl.current) {
      // Zoom to point
      globeEl.current.pointOfView({ lat: prop.lat, lng: prop.lng, altitude: 0.1 }, 1000)
    }
    if (onPropertyClick) {
      onPropertyClick(prop)
    }
  }

  // Create HTML marker overlay element instead of 3D objects for better UI
  const htmlElementsData = useMemo(() => properties, [properties])

  return (
    <div className="relative w-full h-full flex flex-col justify-center items-center bg-transparent touch-none">
      <TwinklingStars color={neonColor} />
      <div className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-current text-white pointer-events-none" style={{ borderColor: isDark ? `${neonColor}50` : `${neonColor}50`, boxShadow: isDark ? `0 0 15px ${neonColor}30` : 'none' }}>
        <p className="text-sm font-medium" style={{ color: neonColor }}>Holo-Earth Interface</p>
      </div>

      <div 
        className="absolute inset-0 pointer-events-none z-0 flex items-center justify-center"
      >
        <div 
          className="w-[60vmin] h-[60vmin] rounded-full transition-colors duration-500"
          style={{
            background: `radial-gradient(circle, ${neonColor}40 0%, ${neonColor}10 45%, transparent 70%)`,
            filter: 'blur(40px)',
            opacity: isDark ? 0.9 : 0.5,
          }}
        />
      </div>

      <Globe
        ref={globeEl}
        backgroundColor="rgba(0,0,0,0)"
        globeMaterial={mounted ? new THREE.MeshStandardMaterial({ color: globeBaseColor, roughness: 0.8 }) : undefined}
        atmosphereColor={neonColor}
        atmosphereAltitude={0.15}
        polygonsData={countries.features}
        polygonCapColor={() => 'rgba(0, 0, 0, 0)'} // No fill, strictly outlines
        polygonSideColor={() => 'rgba(0, 0, 0, 0)'}
        polygonStrokeColor={() => neonColor}
        htmlElementsData={htmlElementsData}
        htmlElement={(d: object) => {
          const prop = d as GlobeProperty
          const el = document.createElement("div")
          
          el.innerHTML = `
            <div class="relative group cursor-pointer" style="transform: translate(-50%, -50%);">
              <div class="w-4 h-4 rounded-full border-2 border-white animate-pulse transition-transform group-hover:scale-125" style="background-color: ${neonColor}cc; box-shadow: 0 0 15px ${neonColor}"></div>
              
              <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 backdrop-blur-md rounded-xl p-3 pointer-events-none" style="border: 1px solid ${neonColor}80; box-shadow: 0 0 20px ${neonColor}33">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0" style="border: 1px solid ${neonColor}50">
                    <img src="${prop.image}" alt="${prop.title}" class="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-white" style="text-shadow: 0 0 5px ${neonColor}">${prop.title}</h4>
                    <p class="text-xs font-semibold" style="color: ${neonColor}">${prop.price}</p>
                    <p class="text-[10px] text-gray-400 mt-0.5">${prop.location}</p>
                  </div>
                </div>
              </div>
            </div>
          `
          
          el.style.pointerEvents = "auto"
          el.style.cursor = "pointer"
          el.onclick = () => handlePointClick(prop)
          
          return el
        }}
      />
    </div>
  )
}
