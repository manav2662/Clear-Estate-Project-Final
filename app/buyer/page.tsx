"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  MapPin,
  Search,
  SlidersHorizontal,
  TrendingUp,
  Clock,
  Shield,
  BarChart3,
  Eye,
  Heart,
  Bath,
  BedDouble,
  Square,
  Bell,
  Globe,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import dynamic from "next/dynamic"

const PropertyGlobe = dynamic(() => import("@/components/property-globe"), {
  ssr: false,
})

import { ExpandingSearchDock } from "@/components/ui/expanding-search-dock-shadcnui"

const properties = [
  {
    id: 1,
    title: "Modern Luxury Villa",
    price: "₹1,03,75,000",
    location: "Noida, UP",
    beds: 4,
    baths: 3,
    sqft: "3,500",
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&h=300&fit=crop",
    status: "New",
    lat: 28.5703,
    lng: 77.3218,
  },
  {
    id: 2,
    title: "Downtown Penthouse",
    price: "₹7,38,70,000",
    location: "Hyderabad, TS",
    beds: 3,
    baths: 2,
    sqft: "2,200",
    image: "https://images.unsplash.com/photo-1599809275671-b5942cabc7a2?w=400&h=300&fit=crop",
    status: "Featured",
    lat: 17.4156,
    lng: 78.4394,
  },
  {
    id: 3,
    title: "Heritage Estate",
    price: "₹17,43,00,000",
    location: "Kolkata, WB",
    beds: 5,
    baths: 4,
    sqft: "4,800",
    image: "https://images.unsplash.com/photo-1554995207-c18c203602cb?w=400&h=300&fit=crop",
    status: "Hot",
    lat: 22.5510,
    lng: 88.3524,
  },
  {
    id: 4,
    title: "Urban Loft",
    price: "₹5,60,25,000",
    location: "Bengaluru, KA",
    beds: 2,
    baths: 2,
    sqft: "1,800",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&h=300&fit=crop",
    status: "New",
    lat: 12.9784,
    lng: 77.6408,
  },
  {
    id: 5,
    title: "Premium Penthouse",
    price: "₹12,03,50,000",
    location: "Pune, MH",
    beds: 4,
    baths: 3,
    sqft: "3,100",
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=400&h=300&fit=crop",
    status: "Featured",
    lat: 18.5684,
    lng: 73.9113,
  },
  {
    id: 6,
    title: "City Center Flat",
    price: "₹4,56,50,000",
    location: "Chennai, TN",
    beds: 3,
    baths: 2,
    sqft: "2,400",
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=300&fit=crop",
    status: "Hot",
    lat: 13.0421,
    lng: 80.2478,
  },
  {
    id: 7,
    title: "Spacious Duplex",
    price: "₹15,35,50,000",
    location: "New Delhi, DL",
    beds: 5,
    baths: 5,
    sqft: "5,500",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400&h=300&fit=crop",
    status: "Active",
    lat: 28.6432,
    lng: 77.1219,
  },
  {
    id: 8,
    title: "Garden Estate",
    price: "₹7,63,60,000",
    location: "Lucknow, UP",
    beds: 4,
    baths: 3,
    sqft: "3,800",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400&h=300&fit=crop",
    status: "New",
    lat: 26.8523,
    lng: 80.9926,
  },
  {
    id: 9,
    title: "Sea-View Apartment",
    price: "₹23,65,50,000",
    location: "Mumbai, MH",
    beds: 4,
    baths: 4,
    sqft: "4,500",
    image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=400&h=300&fit=crop",
    status: "Featured",
    lat: 18.9439,
    lng: 72.8227,
  },
  {
    id: 10,
    title: "Contemporary House",
    price: "₹6,47,40,000",
    location: "Ahmedabad, GJ",
    beds: 3,
    baths: 3,
    sqft: "2,800",
    image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=400&h=300&fit=crop",
    status: "Hot",
    lat: 23.0360,
    lng: 72.5695,
  }
]



export default function BuyerDashboard() {
  const router = useRouter()
  const [location, setLocation] = useState("All Locations")
  const [searchQuery, setSearchQuery] = useState("")
  const [userName, setUserName] = useState<string | null>(null)
  const [showGlobe, setShowGlobe] = useState(false)
  const [selectedProperty, setSelectedProperty] = useState<any>(null)
  const [savedProperties, setSavedProperties] = useState<any[]>([])
  const [animatingHeartId, setAnimatingHeartId] = useState<number | null>(null)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [minArea, setMinArea] = useState("")
  const [maxArea, setMaxArea] = useState("")
  const [selectedBHKs, setSelectedBHKs] = useState<string[]>([])
  const [suggestions, setSuggestions] = useState<{ type: "property" | "location"; text: string; subtext?: string }[]>([])
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false)

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!searchQuery.trim() || searchQuery.length < 2) {
        setSuggestions([])
        setIsDropdownOpen(false)
        return
      }

      setIsLoadingSuggestions(true)
      setIsDropdownOpen(true)
      const queryLower = searchQuery.toLowerCase()

      const propertyHitsList: { type: "property" | "location", text: string, subtext: string }[] = [];
      properties.forEach(p => {
        if (p.title.toLowerCase().includes(queryLower)) {
          propertyHitsList.push({ type: "property", text: p.title, subtext: p.location });
        } else if (p.location.toLowerCase().includes(queryLower)) {
          propertyHitsList.push({ type: "property", text: p.location, subtext: "Location match" });
        }
      });
      
      const uniqueProps = new Map();
      propertyHitsList.forEach(item => uniqueProps.set(item.text, item));
      const propertyHits = Array.from(uniqueProps.values()).slice(0, 4);

      let locationHits: { type: "location"; text: string; subtext?: string }[] = []
      try {
        const res = await fetch(`/api/places/autocomplete?input=${encodeURIComponent(searchQuery)}`)
        if (res.ok) {
          const data = await res.json()
          if (data.predictions) {
            locationHits = data.predictions.slice(0, 4).map((p: any) => ({
              type: "location" as const,
              text: p.structured_formatting?.main_text || p.description,
              subtext: p.structured_formatting?.secondary_text || ""
            }))
          }
        }
      } catch (err) {
        console.error("Failed to fetch Google suggestions", err)
      }

      const combined = [...propertyHits]
      for (const loc of locationHits) {
        if (!combined.some(c => c.text.toLowerCase() === loc.text.toLowerCase())) {
          combined.push(loc)
        }
      }

      setSuggestions(combined.slice(0, 8))
      setIsLoadingSuggestions(false)
    }

    const timer = setTimeout(fetchSuggestions, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])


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

  const parsePrice = (priceStr: string) => {
    return parseInt(priceStr.replace(/[^0-9]/g, '')) || 0
  }

  const parseSqft = (sqftStr: string) => {
    return parseInt(sqftStr.replace(/[^0-9]/g, '')) || 0
  }

  const filteredProperties = properties.filter((prop) => {
    // 1. Location match
    const locationMatch = location === "All Locations" || prop.location.toLowerCase() === location.toLowerCase()
    
    // 2. Search match
    const searchLower = searchQuery.toLowerCase()
    const searchMatch = !searchQuery || 
      prop.title.toLowerCase().includes(searchLower) || 
      prop.location.toLowerCase().includes(searchLower) ||
      prop.price.toLowerCase().includes(searchLower) ||
      prop.beds.toString().includes(searchLower)

    // 3. Price match
    const propertyPrice = parsePrice(prop.price)
    const minP = minPrice ? parseInt(minPrice) : 0
    const maxP = maxPrice ? parseInt(maxPrice) : Infinity
    const priceMatch = propertyPrice >= minP && propertyPrice <= maxP

    // 4. Area match
    const propertyArea = parseSqft(prop.sqft)
    const minA = minArea ? parseInt(minArea) : 0
    const maxA = maxArea ? parseInt(maxArea) : Infinity
    const areaMatch = propertyArea >= minA && propertyArea <= maxA

    // 5. BHK / Family Size match
    let bhkMatch = true
    if (selectedBHKs.length > 0) {
      bhkMatch = selectedBHKs.some(bhk => {
        if (bhk === "1 BHK") return prop.beds === 1
        if (bhk === "2-3 BHK") return prop.beds === 2 || prop.beds === 3
        if (bhk === "4+ BHK") return prop.beds >= 4
        return false
      })
    }

    return locationMatch && searchMatch && priceMatch && areaMatch && bhkMatch
  })

  const toggleBHK = (bhk: string) => {
    setSelectedBHKs(prev => 
      prev.includes(bhk) ? prev.filter(b => b !== bhk) : [...prev, bhk]
    )
  }

  const resetFilters = () => {
    setMinPrice("")
    setMaxPrice("")
    setMinArea("")
    setMaxArea("")
    setSelectedBHKs([])
    setLocation("All Locations")
    setSearchQuery("")
  }

  useEffect(() => {
    // Assuming auth state is stored in localStorage or sessionStorage by the auth system
    const email = localStorage.getItem("userEmail") || localStorage.getItem("email") || sessionStorage.getItem("userEmail") || sessionStorage.getItem("email")
    if (email && email.includes("@")) {
      const namePart = email.split("@")[0]
      if (namePart) {
        setUserName(namePart.charAt(0).toUpperCase() + namePart.slice(1))
      }
    }
  }, [])

  return (
    <div className="p-6 fade-in">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4 flex-1">
          {/* Location Selector */}
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary/50 border border-border/50 hover-orange-border">
            <MapPin className="w-5 h-5 text-primary" />
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="bg-transparent text-white outline-none cursor-pointer"
            >
              <option value="All Locations" className="bg-background text-white">All Locations</option>
              <option value="Noida, UP" className="bg-background text-white">Noida, UP</option>
              <option value="Hyderabad, TS" className="bg-background text-white">Hyderabad, TS</option>
              <option value="Kolkata, WB" className="bg-background text-white">Kolkata, WB</option>
              <option value="Bengaluru, KA" className="bg-background text-white">Bengaluru, KA</option>
              <option value="Pune, MH" className="bg-background text-white">Pune, MH</option>
              <option value="Chennai, TN" className="bg-background text-white">Chennai, TN</option>
              <option value="New Delhi, DL" className="bg-background text-white">New Delhi, DL</option>
              <option value="Lucknow, UP" className="bg-background text-white">Lucknow, UP</option>
              <option value="Mumbai, MH" className="bg-background text-white">Mumbai, MH</option>
              <option value="Ahmedabad, GJ" className="bg-background text-white">Ahmedabad, GJ</option>
            </select>
          </div>

          {/* Search Bar */}
          <div className="relative flex-1 max-w-xl">
            <ExpandingSearchDock 
              placeholder="Search properties, locations..."
              onSearch={(query) => setSearchQuery(query)}
              onFocus={() => { if (searchQuery.length >= 2) setIsDropdownOpen(true); }}
              onBlur={() => setTimeout(() => setIsDropdownOpen(false), 200)}
            />
            
            {/* Suggestions Dropdown */}
            {isDropdownOpen && (suggestions.length > 0 || isLoadingSuggestions) && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-secondary border border-border/50 rounded-xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                {isLoadingSuggestions && suggestions.length === 0 ? (
                  <div className="p-4 text-sm text-muted-foreground text-center">Loading suggestions...</div>
                ) : (
                  <div className="max-h-80 overflow-y-auto py-2">
                    {/* Render Properties group if exists */}
                    {suggestions.some(s => s.type === "property") && (
                      <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Properties
                      </div>
                    )}
                    {suggestions.filter(s => s.type === "property").map((suggestion, idx) => (
                      <button
                        key={`prop-${idx}`}
                        className="w-full text-left px-4 py-2 hover:bg-primary/10 transition-colors flex flex-col items-start gap-0.5 group focus:bg-primary/10 outline-none"
                        onClick={() => {
                          setSearchQuery(suggestion.text);
                          setIsDropdownOpen(false);
                        }}
                      >
                        <span className="text-white text-sm font-medium group-hover:text-primary transition-colors">{suggestion.text}</span>
                        {suggestion.subtext && <span className="text-xs text-muted-foreground">{suggestion.subtext}</span>}
                      </button>
                    ))}

                    {/* Render Locations group if exists */}
                    {suggestions.some(s => s.type === "location") && (
                      <>
                        {suggestions.some(s => s.type === "property") && <div className="h-px bg-border/50 my-1 mx-3" />}
                        <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center justify-between">
                          <span>Locations</span>
                          <span className="text-[10px] opacity-50">Powered by Google</span>
                        </div>
                      </>
                    )}
                    {suggestions.filter(s => s.type === "location").map((suggestion, idx) => (
                      <button
                        key={`loc-${idx}`}
                        className="w-full text-left px-4 py-2 hover:bg-primary/10 transition-colors flex flex-col items-start gap-0.5 group focus:bg-primary/10 outline-none"
                        onClick={() => {
                          setSearchQuery(suggestion.text);
                          setIsDropdownOpen(false);
                        }}
                      >
                        <div className="flex items-center gap-2 w-full">
                          <MapPin className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary shrink-0 transition-colors" />
                          <div className="flex flex-col truncate">
                            <span className="text-white text-sm font-medium group-hover:text-primary transition-colors truncate">{suggestion.text}</span>
                            {suggestion.subtext && <span className="text-xs text-muted-foreground truncate">{suggestion.subtext}</span>}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Filter Button */}
          <Button 
            variant="outline" 
            onClick={() => setIsFilterOpen(true)}
            className="gap-2 py-6 border-border/50 hover:border-primary/50 hover:orange-glow-sm text-white"
          >
            <SlidersHorizontal className="w-5 h-5" />
            Filters
            {(minPrice || maxPrice || minArea || maxArea || selectedBHKs.length > 0) && (
              <Badge className="ml-1 bg-primary text-white hover:bg-primary/90">
                Active
              </Badge>
            )}
          </Button>
        </div>

        {/* Right side icons */}
        <div className="flex items-center gap-4">
          <button className="p-3 rounded-xl bg-secondary/50 border border-border/50 hover:border-primary/50 transition-all duration-200 hover:orange-glow-sm">
            <Bell className="w-5 h-5 text-gray-400" />
          </button>
          <Avatar className="border-2 border-primary/50">
            <AvatarImage src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop" />
            <AvatarFallback className="bg-primary text-white">JD</AvatarFallback>
          </Avatar>
        </div>
      </div>

      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-white">
          {userName ? `Welcome back, ${userName}` : "Welcome back"}
        </h1>
        <p className="text-muted-foreground">
          Discover your dream property with complete transparency
        </p>
      </div>

      {/* Property Cards */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">Featured Homes</h2>
          <div className="flex gap-4">
            <Button
              variant="outline"
              onClick={() => setShowGlobe(true)}
              className="gradient-primary text-white border-none hover:opacity-90 w-10 h-10 p-0 group"
            >
              <Globe className="w-5 h-5 transition-transform duration-300 ease-in-out group-hover:scale-110" />
            </Button>

            <Button variant="ghost" className="text-primary hover:text-accent hover:bg-primary/10">
              View All
            </Button>
          </div>
        </div>

        {filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProperties.map((property) => (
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
            <p className="text-muted-foreground text-lg">No properties found matching your criteria.</p>
          </div>
        )}
      </section>


      {/* Globe Modal */}
      <Dialog open={showGlobe} onOpenChange={setShowGlobe}>
        <DialogContent className="!max-w-[75vw] !w-[75vw] !h-[75vh] p-0 flex flex-col bg-sidebar/90 border-border overflow-hidden transition-all duration-500 ease-in-out data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95">
          <DialogHeader className="p-4 border-b border-border absolute z-20 w-full bg-background/50 backdrop-blur-sm">
            <DialogTitle className="text-white">Global Property Explorer</DialogTitle>
          </DialogHeader>
          <div className="flex-1 w-full h-full relative">
            <PropertyGlobe properties={properties} onPropertyClick={(prop) => setSelectedProperty(prop)} />
          </div>
          
          {selectedProperty && (
            <div className="absolute bottom-6 right-6 z-20 w-80 fade-in slide-up">
              <Card className="glass-card border-border/50 overflow-hidden shadow-2xl relative">
                <button 
                  className="absolute top-2 right-2 p-1 bg-black/50 hover:bg-black text-white rounded-full z-10 transition-colors"
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedProperty(null)
                  }}
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
                <div className="h-32 overflow-hidden w-full relative">
                  <img src={selectedProperty.image} className="w-full h-full object-cover" />
                </div>
                <CardContent className="p-4 bg-background">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-white truncate max-w-[80%]">{selectedProperty.title}</h3>
                    <Badge className="gradient-primary text-[10px] px-1.5 py-0 h-4">{selectedProperty.status}</Badge>
                  </div>
                  <p className="text-xl font-bold text-primary mb-1">{selectedProperty.price}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mb-3">
                    <MapPin className="w-3 h-3" />
                    {selectedProperty.location}
                  </p>
                  <Button 
                    onClick={() => router.push('/buyer/property/' + selectedProperty.id)}
                    className="w-full h-8 text-xs gradient-primary text-white hover:opacity-90 transition-opacity"
                  >
                    View Property
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Filter Modal */}
      <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
        <DialogContent className="sm:max-w-[425px] bg-sidebar/95 border-border backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">Filters</DialogTitle>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="space-y-3">
              <h4 className="font-medium text-white text-sm">Price Range (₹)</h4>
              <div className="flex items-center gap-4">
                <Input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="bg-secondary/50 border-border/50 text-white placeholder:text-muted-foreground focus:border-primary focus:orange-glow-sm"
                />
                <span className="text-muted-foreground">-</span>
                <Input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="bg-secondary/50 border-border/50 text-white placeholder:text-muted-foreground focus:border-primary focus:orange-glow-sm"
                />
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-white text-sm">Area (sqft)</h4>
              <div className="flex items-center gap-4">
                <Input
                  type="number"
                  placeholder="Min"
                  value={minArea}
                  onChange={(e) => setMinArea(e.target.value)}
                  className="bg-secondary/50 border-border/50 text-white placeholder:text-muted-foreground focus:border-primary focus:orange-glow-sm"
                />
                <span className="text-muted-foreground">-</span>
                <Input
                  type="number"
                  placeholder="Max"
                  value={maxArea}
                  onChange={(e) => setMaxArea(e.target.value)}
                  className="bg-secondary/50 border-border/50 text-white placeholder:text-muted-foreground focus:border-primary focus:orange-glow-sm"
                />
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-white text-sm">Family Size (BHK)</h4>
              <div className="flex flex-wrap gap-2">
                {["1 BHK", "2-3 BHK", "4+ BHK"].map((bhk) => (
                  <Badge
                    key={bhk}
                    className={`cursor-pointer px-3 py-1.5 transition-all ${
                      selectedBHKs.includes(bhk)
                        ? "gradient-primary text-white border-transparent"
                        : "bg-secondary/50 text-muted-foreground hover:text-white border border-border/50 hover:border-primary/50"
                    }`}
                    onClick={() => toggleBHK(bhk)}
                  >
                    {bhk === "1 BHK" && "1-2 people (1 BHK)"}
                    {bhk === "2-3 BHK" && "3-4 people (2-3 BHK)"}
                    {bhk === "4+ BHK" && "5+ people (4+ BHK)"}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          <div className="flex gap-3 justify-end mt-4">
            <Button variant="ghost" onClick={resetFilters} className="text-muted-foreground hover:text-white">
              Reset
            </Button>
            <Button onClick={() => setIsFilterOpen(false)} className="gradient-primary text-white hover:opacity-90">
              Apply Filters
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
