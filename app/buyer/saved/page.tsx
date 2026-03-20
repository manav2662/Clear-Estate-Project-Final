"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MapPin, Eye, Heart, Bath, BedDouble, Square, Building2, Bell } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export default function SavedPropertiesPage() {
  const router = useRouter()
  const [savedProperties, setSavedProperties] = useState<any[]>([])
  const [animatingHeartId, setAnimatingHeartId] = useState<number | null>(null)

  useEffect(() => {
    const syncSaved = () => {
      const saved = localStorage.getItem('savedProperties')
      if (saved) {
        try {
          setSavedProperties(JSON.parse(saved))
        } catch (e) {}
      } else {
        setSavedProperties([])
      }
    }
    syncSaved()
    window.addEventListener('savedPropertiesUpdated', syncSaved)
    return () => window.removeEventListener('savedPropertiesUpdated', syncSaved)
  }, [])

  const toggleSave = (property: any) => {
    setSavedProperties(prev => {
      const isSaved = prev.some(p => p.id === property.id)
      if (!isSaved) {
        setAnimatingHeartId(property.id)
        setTimeout(() => setAnimatingHeartId(null), 400)
      }
      let next
      if (isSaved) {
        next = prev.filter(p => p.id !== property.id)
      } else {
        next = [...prev, property]
      }
      localStorage.setItem('savedProperties', JSON.stringify(next))
      window.dispatchEvent(new Event('savedPropertiesUpdated'))
      return next
    })
  }

  return (
    <div className="p-6 fade-in">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-white">Saved Properties</h1>
          <p className="text-muted-foreground">
            View and manage your shortlisted properties
          </p>
        </div>
      </div>

      <section className="mb-10">
        {savedProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {savedProperties.map((property) => (
              <Card
                key={property.id}
                onDoubleClick={() => router.push('/buyer/property/' + property.id)}
                className="glass-card border-border/50 overflow-hidden group hover-orange-border hover-lift cursor-pointer"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={property.image}
                    alt={property.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <Badge
                    className={`absolute top-3 left-3 ${
                      property.status === "Hot"
                        ? "bg-destructive text-white"
                        : property.status === "Featured"
                        ? "gradient-primary text-white"
                        : "bg-accent text-white"
                    }`}
                  >
                    {property.status}
                  </Badge>
                  <button 
                    onClick={() => toggleSave(property)}
                    className="absolute top-3 right-3 p-2 rounded-full bg-background/50 backdrop-blur-sm hover:bg-primary/50 transition-all duration-200"
                  >
                    <Heart className={`w-5 h-5 transition-all duration-200 ${animatingHeartId === property.id ? 'animate-heart-burst fill-red-500 text-red-500' : savedProperties.some(p => p.id === property.id) ? 'fill-red-500 text-red-500 scale-100' : 'text-white scale-100'}`} />
                  </button>
                </div>
                <CardContent className="p-4">
                  <p className="text-2xl font-bold text-primary mb-1">
                    {property.price}
                  </p>
                  <h3 className="font-semibold mb-2 text-white">{property.title}</h3>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mb-4">
                    <MapPin className="w-4 h-4" />
                    {property.location}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <span className="flex items-center gap-1">
                      <BedDouble className="w-4 h-4" />
                      {property.beds}
                    </span>
                    <span className="flex items-center gap-1">
                      <Bath className="w-4 h-4" />
                      {property.baths}
                    </span>
                    <span className="flex items-center gap-1">
                      <Square className="w-4 h-4" />
                      {property.sqft} sqft
                    </span>
                  </div>
                  <Button 
                    onClick={() => router.push('/buyer/property/' + property.id)}
                    className="w-full gradient-primary text-white hover:opacity-90 transition-opacity"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex justify-center items-center py-20 border border-border/50 rounded-xl glass-card">
            <p className="text-muted-foreground text-lg">No saved properties yet</p>
          </div>
        )}
      </section>
    </div>
  )
}
