"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { 
  ArrowLeft, MapPin, BedDouble, Bath, Square, Heart, Home, Key, 
  Car, Zap, Droplets, Shield, Dumbbell, Waves, TreePine, Coffee,
  FileCheck, ShieldCheck, IndianRupee, Phone, Mail, Building2, User,
  TrendingUp, Clock, BarChart3
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { createNegotiationThread } from "@/lib/negotiation-threads"

const featuresList = [
  {
    icon: TrendingUp,
    title: "True Price Breakdown",
    description: "See actual costs including taxes, fees, and hidden charges",
    value: "15+ factors analyzed",
    id: "price-breakdown"
  },
  {
    icon: Clock,
    title: "Property History",
    description: "Complete timeline of ownership, renovations, and price changes",
    value: "Full transparency",
    id: "property-history"
  },
  {
    icon: BarChart3,
    title: "Area Reality Index",
    description: "Real neighborhood data on safety, schools, and amenities",
    value: "ARI Score: 8.5/10",
    id: "area-reality"
  },
  {
    icon: Shield,
    title: "Dealer Transparency",
    description: "Verified dealer ratings and transaction history",
    value: "Trust Score: 94%",
    id: "dealer-transparency"
  },
]

const API_BASE = "http://localhost:3002/api"

function mapApiPropertyToDetail(property: any) {
  const city = property.location?.city || "Unknown City"
  const state = property.location?.state || "NA"
  const address = property.location?.address || `${city}, ${state}`
  const builtUp = `${property.sqft || "0"} sq.ft`
  const numericPrice = Number(property.numericPrice || 0)
  const pricePerSqft = numericPrice > 0 && Number(property.sqft || 0) > 0
    ? `Rs. ${Math.round(numericPrice / Number(property.sqft)).toLocaleString("en-IN")}`
    : "Rs. N/A"

  return {
    id: property.id,
    basic: {
      title: property.title,
      type: property.specs?.type || "Property",
      listingType: property.status === "published" ? "Sale" : "Draft",
      price: property.price,
      pricePerSqft,
    },
    location: {
      address,
      city: `${city}, ${state}`,
      pin: property.location?.pin || "N/A",
      landmark: property.location?.landmark || "Not provided",
      coords: property.location?.coordinates
        ? `Lat: ${property.location.coordinates.lat}, Lng: ${property.location.coordinates.lng}`
        : "Coordinates not available",
    },
    specs: {
      totalArea: builtUp,
      builtUp,
      carpetArea: property.specs?.carpetArea || builtUp,
      bhk: property.beds || 0,
      baths: property.baths || 0,
      balconies: property.specs?.balconies || 0,
      floor: property.specs?.floor || "N/A",
      totalFloors: property.specs?.totalFloors || "N/A",
      facing: property.specs?.facing || "N/A",
    },
    amenities: property.amenities?.length ? property.amenities : ["Parking"],
    condition: {
      status: property.status === "published" ? "Published" : "Draft",
      age: property.specs?.age || "Not provided",
      construction: property.specs?.construction || "Ready to Move",
      ownership: property.legalInfo || "Not provided",
    },
    media: {
      image: property.image,
    },
    legal: {
      rera: property.specs?.rera || "Not provided",
      title: property.legalInfo || "Pending verification",
      approval: property.specs?.approval || "Not provided",
    },
    financial: {
      breakdown: property.price,
      maintenance: property.specs?.maintenance || "Not provided",
      booking: property.specs?.booking || "On request",
    },
    seller: {
      name: property.specs?.sellerName || "Seller",
      phone: property.specs?.sellerPhone || "Not available",
      email: property.specs?.sellerEmail || "Not available",
      agency: property.specs?.sellerAgency || "Clear Estate",
    },
    description: property.description || "No description provided.",
  }
}

const detailedProperties = {
  "1": {
    id: 1, basic: { title: "Modern Luxury Villa", type: "Villa", listingType: "Sale", price: "₹1,03,75,000", pricePerSqft: "₹2,964" },
    location: { address: "Sector 150, Noida-Greater Noida Expressway", city: "Noida, UP", pin: "201310", landmark: "Near Shaheed Bhagat Singh Park", coords: "Lat: 28.5703, Lng: 77.3218" },
    specs: { totalArea: "4,000 sq.ft", builtUp: "3,500 sq.ft", carpetArea: "3,000 sq.ft", bhk: 4, baths: 3, balconies: 2, floor: "G+1", totalFloors: 2, facing: "East" },
    amenities: ["Parking", "Power Backup", "Water Supply", "Security", "Garden", "Clubhouse"],
    condition: { status: "New", age: "0 Years", construction: "Ready to Move", ownership: "Freehold" },
    media: { image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=1200&h=600&fit=crop" },
    legal: { rera: "UPRERAPRJ12345", title: "Clear Title", approval: "Noida Authority Approved" },
    financial: { breakdown: "₹1.03 Cr Base + ₹2L Registration + ₹50K Maintenance", maintenance: "₹5,000/month", booking: "₹5,00,000" },
    seller: { name: "Ramesh Kumar", phone: "+91 98765 43210", email: "ramesh.k@clearestate.com", agency: "ClearEstate Certified Agent" },
    description: "Experience unparalleled luxury in this modern villa located in the heart of Sector 150, Noida. Featuring state-of-the-art amenities, a private garden, and seamless connectivity to the expressway. Schools like DPS and Jaypee Hospital are within a 5km radius."
  },
  "2": {
    id: 2, basic: { title: "Downtown Penthouse", type: "Penthouse", listingType: "Sale", price: "₹7,38,70,000", pricePerSqft: "₹33,577" },
    location: { address: "Banjara Hills, Road No. 12", city: "Hyderabad, TS", pin: "500034", landmark: "Opposite KBR Park", coords: "Lat: 17.4156, Lng: 78.4394" },
    specs: { totalArea: "3,000 sq.ft", builtUp: "2,200 sq.ft", carpetArea: "2,000 sq.ft", bhk: 3, baths: 2, balconies: 3, floor: "45", totalFloors: 45, facing: "North-East" },
    amenities: ["Parking", "Lift", "Power Backup", "Water Supply", "Security", "Gym", "Swimming Pool"],
    condition: { status: "Resale", age: "2 Years", construction: "Ready to Move", ownership: "Freehold" },
    media: { image: "https://images.unsplash.com/photo-1599809275671-b5942cabc7a2?w=1200&h=600&fit=crop" },
    legal: { rera: "TSRERAPRJ9876", title: "Clear Title", approval: "GHMC Approved" },
    financial: { breakdown: "₹7.38 Cr Base + ₹35L Registration + ₹2L Maintenance", maintenance: "₹15,000/month", booking: "₹25,00,000" },
    seller: { name: "Priya Reddy", phone: "+91 87654 32109", email: "priya.r@premiumhomes.in", agency: "Premium Homes Agency" },
    description: "Ultra-luxurious downtown penthouse overlooking KBR Park. Features smart home automation, imported Italian marble, and endless panoramic city views. Situated securely in the most affluent neighborhood of Hyderabad."
  },
  "3": {
    id: 3, basic: { title: "Heritage Estate", type: "Bungalow", listingType: "Sale", price: "₹17,43,00,000", pricePerSqft: "₹36,312" },
    location: { address: "Ballygunge Circular Road", city: "Kolkata, WB", pin: "700019", landmark: "Near Minto Park", coords: "Lat: 22.5510, Lng: 88.3524" },
    specs: { totalArea: "6,500 sq.ft", builtUp: "4,800 sq.ft", carpetArea: "4,200 sq.ft", bhk: 5, baths: 4, balconies: 4, floor: "G+2", totalFloors: 3, facing: "South" },
    amenities: ["Parking", "Power Backup", "Water Supply", "Security", "Garden"],
    condition: { status: "Resale", age: "15 Years (Renovated)", construction: "Ready to Move", ownership: "Freehold" },
    media: { image: "https://images.unsplash.com/photo-1554995207-c18c203602cb?w=1200&h=600&fit=crop" },
    legal: { rera: "N/A (Constructed pre-RERA)", title: "Clear Title", approval: "KMC Approved" },
    financial: { breakdown: "₹17.43 Cr Base + ₹1.2 Cr Registration", maintenance: "Self-Maintained", booking: "₹50,00,000" },
    seller: { name: "Amit Mukherjee", phone: "+91 76543 21098", email: "amit.m@heritagekolkata.com", agency: "Heritage Properties" },
    description: "An incredibly rare heritage estate in pristine South Kolkata blending classic architectural elements with modern comforts. Features extremely high ceilings, Burma teak woodwork, and a sprawling private lawn."
  },
  "4": {
    id: 4, basic: { title: "Urban Loft", type: "Apartment", listingType: "Sale", price: "₹5,60,25,000", pricePerSqft: "₹31,125" },
    location: { address: "Indiranagar 100ft Road", city: "Bengaluru, KA", pin: "560038", landmark: "Near Toit Brewery", coords: "Lat: 12.9784, Lng: 77.6408" },
    specs: { totalArea: "2,200 sq.ft", builtUp: "1,800 sq.ft", carpetArea: "1,500 sq.ft", bhk: 2, baths: 2, balconies: 1, floor: "3", totalFloors: 5, facing: "East" },
    amenities: ["Parking", "Lift", "Power Backup", "Water Supply", "Security", "Gym"],
    condition: { status: "New", age: "0 Years", construction: "Ready to Move", ownership: "Freehold" },
    media: { image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&h=600&fit=crop" },
    legal: { rera: "KARERAPRJ4455", title: "Clear Title", approval: "BBMP Approved" },
    financial: { breakdown: "₹5.60 Cr Base + ₹40L Registration", maintenance: "₹12,000/month", booking: "₹10,00,000" },
    seller: { name: "Neha Sharma", phone: "+91 65432 10987", email: "neha.s@siliconrealty.com", agency: "Silicon Realty" },
    description: "A trendy, Manhattan-style urban loft right in the bustling heart of Indiranagar. Exposed brick elements, open-plan living, and walkable distance to top cafes, startups, and the metro station."
  },
  "5": {
    id: 5, basic: { title: "Premium Penthouse", type: "Penthouse", listingType: "Sale", price: "₹12,03,50,000", pricePerSqft: "₹38,822" },
    location: { address: "Kalyani Nagar, East Avenue", city: "Pune, MH", pin: "411014", landmark: "Near Trump Towers", coords: "Lat: 18.5684, Lng: 73.9113" },
    specs: { totalArea: "4,000 sq.ft", builtUp: "3,100 sq.ft", carpetArea: "2,800 sq.ft", bhk: 4, baths: 3, balconies: 3, floor: "22", totalFloors: 22, facing: "West" },
    amenities: ["Parking", "Lift", "Power Backup", "Water Supply", "Security", "Gym", "Swimming Pool", "Clubhouse"],
    condition: { status: "Resale", age: "4 Years", construction: "Ready to Move", ownership: "Freehold" },
    media: { image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=1200&h=600&fit=crop" },
    legal: { rera: "MAHARERAPRJ1122", title: "Clear Title", approval: "PMC Approved" },
    financial: { breakdown: "₹12.03 Cr Base + ₹80L Registration", maintenance: "₹20,000/month", booking: "₹20,00,000" },
    seller: { name: "Suresh Patil", phone: "+91 99887 76655", email: "suresh.p@puneprime.in", agency: "Pune Prime Estates" },
    description: "Exclusive top-floor premium penthouse offering jaw-dropping sunset views over Kalyani Nagar. Comes with a private terrace plunge pool and dedicated dual-elevator access. Proximity to major IT hubs."
  },
  // We mirror the format dynamically for ID 6-10 mapped to generic intelligent blocks for safety
  "6": {
    id: 6, basic: { title: "City Center Flat", type: "Apartment", listingType: "Sale", price: "₹4,56,50,000", pricePerSqft: "₹19,020" },
    location: { address: "T. Nagar, Main Road", city: "Chennai, TN", pin: "600017", landmark: "Near Pondy Bazaar", coords: "Lat: 13.0421, Lng: 80.2478" },
    specs: { totalArea: "3,000 sq.ft", builtUp: "2,400 sq.ft", carpetArea: "2,100 sq.ft", bhk: 3, baths: 2, balconies: 2, floor: "5", totalFloors: 8, facing: "South" },
    amenities: ["Parking", "Lift", "Power Backup", "Water Supply", "Security"],
    condition: { status: "Resale", age: "6 Years", construction: "Ready to Move", ownership: "Freehold" },
    media: { image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&h=600&fit=crop" },
    legal: { rera: "TNRERAPRJ8899", title: "Clear Title", approval: "CMDA Approved" },
    financial: { breakdown: "₹4.56 Cr Base + ₹25L Registration", maintenance: "₹8,000/month", booking: "₹5,00,000" },
    seller: { name: "Karthik Iyer", phone: "+91 88776 65544", email: "karthik.i@chennaihomes.com", agency: "Chennai Homes" },
    description: "A well-maintained spacious flat sitting in the most commercial heart of Chennai. Excellent natural ventilation, entirely Vastu compliant, and deeply connected to local transit and shopping districts."
  },
  "7": {
    id: 7, basic: { title: "Spacious Duplex", type: "Duplex", listingType: "Sale", price: "₹15,35,50,000", pricePerSqft: "₹27,918" },
    location: { address: "Vasant Vihar, Block C", city: "New Delhi, DL", pin: "110057", landmark: "Near Vasant Vihar Club", coords: "Lat: 28.6432, Lng: 77.1219" },
    specs: { totalArea: "6,500 sq.ft", builtUp: "5,500 sq.ft", carpetArea: "5,000 sq.ft", bhk: 5, baths: 5, balconies: 4, floor: "G & 1", totalFloors: 4, facing: "East" },
    amenities: ["Parking", "Power Backup", "Water Supply", "Security", "Garden"],
    condition: { status: "New", age: "1 Year", construction: "Ready to Move", ownership: "Freehold" },
    media: { image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&h=600&fit=crop" },
    legal: { rera: "DLRERAPRJ5544", title: "Clear Title", approval: "DDA Approved" },
    financial: { breakdown: "₹15.35 Cr Base + ₹90L Registration", maintenance: "₹12,000/month", booking: "₹30,00,000" },
    seller: { name: "Rajeev Singh", phone: "+91 77665 54433", email: "rajeev.s@capitalrealty.in", agency: "Capital Realty" },
    description: "Stunning, newly constructed duplex spanning two massive floors in ultra-posh Vasant Vihar. Features private elevator access, massive servant quarters, and imported Italian fixtures."
  },
  "8": {
    id: 8, basic: { title: "Garden Estate", type: "Villa", listingType: "Sale", price: "₹7,63,60,000", pricePerSqft: "₹20,094" },
    location: { address: "Gomti Nagar Extension", city: "Lucknow, UP", pin: "226010", landmark: "Near Ekana Stadium", coords: "Lat: 26.8523, Lng: 80.9926" },
    specs: { totalArea: "5,000 sq.ft", builtUp: "3,800 sq.ft", carpetArea: "3,200 sq.ft", bhk: 4, baths: 3, balconies: 3, floor: "G+1", totalFloors: 2, facing: "North" },
    amenities: ["Parking", "Power Backup", "Water Supply", "Security", "Garden", "Clubhouse"],
    condition: { status: "New", age: "0 Years", construction: "Ready to Move", ownership: "Freehold" },
    media: { image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&h=600&fit=crop" },
    legal: { rera: "UPRERAPRJ3322", title: "Clear Title", approval: "LDA Approved" },
    financial: { breakdown: "₹7.63 Cr Base + ₹35L Registration", maintenance: "₹6,000/month", booking: "₹10,00,000" },
    seller: { name: "Vikram Yadav", phone: "+91 66554 43322", email: "vikram.y@awadhproperties.com", agency: "Awadh Properties" },
    description: "Luxurious massive garden estate flanking the Gomti River limits. Unmatched tranquility with a fully landscaped 1200 sq.ft private garden alongside modern aesthetic constructions."
  },
  "9": {
    id: 9, basic: { title: "Sea-View Apartment", type: "Apartment", listingType: "Sale", price: "₹23,65,50,000", pricePerSqft: "₹52,566" },
    location: { address: "Worli Sea Face", city: "Mumbai, MH", pin: "400030", landmark: "Bandra-Worli Sea Link", coords: "Lat: 18.9439, Lng: 72.8227" },
    specs: { totalArea: "5,200 sq.ft", builtUp: "4,500 sq.ft", carpetArea: "4,000 sq.ft", bhk: 4, baths: 4, balconies: 2, floor: "38", totalFloors: 50, facing: "West" },
    amenities: ["Parking", "Lift", "Power Backup", "Water Supply", "Security", "Gym", "Swimming Pool", "Clubhouse"],
    condition: { status: "New", age: "2 Years", construction: "Ready to Move", ownership: "Freehold" },
    media: { image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&h=600&fit=crop" },
    legal: { rera: "MAHARERAPRJ9900", title: "Clear Title", approval: "BMC Approved" },
    financial: { breakdown: "₹23.65 Cr Base + ₹1.5 Cr Registration", maintenance: "₹45,000/month", booking: "₹1,00,00,000" },
    seller: { name: "Ananya Desai", phone: "+91 55443 32211", email: "ananya.d@mumbaielite.in", agency: "Mumbai Elite Realty" },
    description: "An absolute trophy asset giving 270-degree unobstructed views of the Arabian Sea and the Bandra-Worli Sea Link. Integrated smart-home capabilities natively housed in one of Mumbai's tallest towers."
  },
  "10": {
    id: 10, basic: { title: "Contemporary House", type: "Bungalow", listingType: "Sale", price: "₹6,47,40,000", pricePerSqft: "₹23,121" },
    location: { address: "SG Highway, Science City Road", city: "Ahmedabad, GJ", pin: "380060", landmark: "Near Science City", coords: "Lat: 23.0360, Lng: 72.5695" },
    specs: { totalArea: "4,000 sq.ft", builtUp: "2,800 sq.ft", carpetArea: "2,400 sq.ft", bhk: 3, baths: 3, balconies: 2, floor: "G+1", totalFloors: 2, facing: "North" },
    amenities: ["Parking", "Power Backup", "Water Supply", "Security", "Garden"],
    condition: { status: "Resale", age: "3 Years", construction: "Ready to Move", ownership: "Freehold" },
    media: { image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1200&h=600&fit=crop" },
    legal: { rera: "GUJRERAPRJ1122", title: "Clear Title", approval: "AUDA Approved" },
    financial: { breakdown: "₹6.47 Cr Base + ₹30L Registration", maintenance: "₹5,000/month", booking: "₹8,00,000" },
    seller: { name: "Patel Brothers", phone: "+91 44332 21100", email: "sales@patelbroestates.com", agency: "Patel & Co Estates" },
    description: "Architecturally gorgeous contemporary house situated perfectly near the thriving Science City sector. Open skylights, internal courtyard integrations, and excellent civic layout planning abound."
  }
}

export default function PropertyDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = Array.isArray(params.id) ? params.id[0] : params.id
  
  const [property, setProperty] = useState<any>(null)
  const [savedProperties, setSavedProperties] = useState<any[]>([])
  const [animatingHeartId, setAnimatingHeartId] = useState<number | null>(null)
  const [activeFeature, setActiveFeature] = useState<string | null>(null)
  const [loadingProperty, setLoadingProperty] = useState(true)

  const startNegotiation = () => {
    if (!property) return

    const buyerName =
      (localStorage.getItem("userEmail") || localStorage.getItem("email") || "buyer")
        .split("@")[0]
        .replace(/^[a-z]/, (char) => char.toUpperCase())

    const thread = createNegotiationThread({
      propertyId: String(property.id),
      propertyTitle: property.basic.title,
      propertyPrice: property.basic.price,
      propertyImage: property.media.image,
      buyerId: "u-buyer-1",
      buyerName,
      sellerId: "u-seller-1",
      sellerName: property.seller.name,
    })

    router.push(`/buyer/negotiations?dealId=${thread.id}`)
  }

  useEffect(() => {
    const fetchProperty = async () => {
      if (!id) return

      if (detailedProperties[id as keyof typeof detailedProperties]) {
        setProperty(detailedProperties[id as keyof typeof detailedProperties])
        setLoadingProperty(false)
        return
      }

      setLoadingProperty(true)
      try {
        const res = await fetch(`${API_BASE}/properties/${id}`)
        if (!res.ok) {
          setProperty(null)
          return
        }
        const data = await res.json()
        setProperty(mapApiPropertyToDetail(data))
      } catch (error) {
        console.error("Error fetching property details", error)
        setProperty(null)
      } finally {
        setLoadingProperty(false)
      }
    }

    fetchProperty()
  }, [id])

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

  const toggleSave = () => {
    if(!property) return;
    setSavedProperties(prev => {
      // Create lightweight representation matching dashboard structure properly dynamically matching exactly constraint layouts natively mapping
      const lightweightProp = {
        id: property.id,
        title: property.basic.title,
        price: property.basic.price,
        location: property.location.city,
        beds: property.specs.bhk,
        baths: property.specs.baths,
        sqft: property.specs.builtUp.replace(' sq.ft', ''),
        image: property.media.image,
        status: property.condition.status === "New" ? "New" : property.basic.listingType === "Sale" ? "Featured" : "Active"
      }
      
      const isSaved = prev.some(p => p.id === lightweightProp.id)
      if (!isSaved) {
        setAnimatingHeartId(lightweightProp.id)
        setTimeout(() => setAnimatingHeartId(null), 400)
      }
      let next
      if (isSaved) {
        next = prev.filter(p => p.id !== lightweightProp.id)
      } else {
        next = [...prev, lightweightProp]
      }
      localStorage.setItem('savedProperties', JSON.stringify(next))
      window.dispatchEvent(new Event('savedPropertiesUpdated'))
      return next
    })
  }

  if (loadingProperty) {
    return (
      <div className="p-10 text-center flex items-center justify-center flex-col min-h-[50vh]">
        <h1 className="text-2xl text-white font-bold mb-4">Loading Property...</h1>
      </div>
    )
  }

  if (!property) {
    return (
      <div className="p-10 text-center flex items-center justify-center flex-col min-h-[50vh]">
        <h1 className="text-2xl text-white font-bold mb-4">Property Not Found</h1>
        <Button variant="outline" onClick={() => router.back()}>Go Back</Button>
      </div>
    )
  }

  const isSaved = savedProperties.some(p => p.id === property.id)

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto fade-in">
      
      {/* Navigation Topbar */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={() => router.back()} className="text-muted-foreground hover:text-white px-0">
          <ArrowLeft className="w-5 h-5 mr-2" /> Back to Dashboard
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Main Info) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Section 6: Media Gallery */}
          <div className="relative h-[400px] md:h-[500px] w-full rounded-2xl overflow-hidden glass-card border border-border/50">
            <img src={property.media.image} className="w-full h-full object-cover" alt={property.basic.title} />
            <Badge className="absolute top-4 left-4 gradient-primary text-white text-sm px-3 py-1">
              {property.condition.status}
            </Badge>
            <button 
              onClick={toggleSave}
              className="absolute top-4 right-4 p-3 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 transition-all border border-white/10"
            >
              <Heart className={`w-6 h-6 transition-all duration-200 ${animatingHeartId === property.id ? 'animate-heart-burst fill-red-500 text-red-500' : isSaved ? 'fill-red-500 text-red-500 scale-100' : 'text-white scale-100'}`} />
            </button>
          </div>

          {/* Section 1: Basic Property Info */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{property.basic.title}</h1>
              <div className="flex items-center gap-2 text-muted-foreground mb-4">
                <MapPin className="w-5 h-5 text-primary" />
                <span className="text-lg">{property.location.city} • {property.basic.type}</span>
              </div>
            </div>
            <div className="md:text-right">
              <h2 className="text-4xl font-extrabold text-primary mb-1">{property.basic.price}</h2>
              <p className="text-muted-foreground">{property.basic.pricePerSqft} per sq.ft</p>
            </div>
          </div>

          {/* Highlight Specs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="glass-card border-border/50">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                <BedDouble className="w-6 h-6 text-white mb-2" />
                <p className="font-bold text-white text-lg">{property.specs.bhk} BHK</p>
                <p className="text-xs text-muted-foreground">Bedrooms</p>
              </CardContent>
            </Card>
            <Card className="glass-card border-border/50">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                <Bath className="w-6 h-6 text-white mb-2" />
                <p className="font-bold text-white text-lg">{property.specs.baths}</p>
                <p className="text-xs text-muted-foreground">Bathrooms</p>
              </CardContent>
            </Card>
            <Card className="glass-card border-border/50">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                <Square className="w-6 h-6 text-white mb-2" />
                <p className="font-bold text-white text-lg">{property.specs.builtUp}</p>
                <p className="text-xs text-muted-foreground">Built-Up Area</p>
              </CardContent>
            </Card>
            <Card className="glass-card border-border/50">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                <Home className="w-6 h-6 text-white mb-2" />
                <p className="font-bold text-white text-lg">{property.condition.status}</p>
                <p className="text-xs text-muted-foreground">Status</p>
              </CardContent>
            </Card>
          </div>

          {/* Section 10: Description */}
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="text-white text-xl">About This Property</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">{property.description}</p>
            </CardContent>
          </Card>

          {/* Property Intelligence & Transparency */}
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-white mb-4">Property Intelligence & Transparency</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {featuresList.map((feature, index) => (
                <Card
                  key={index}
                  onClick={() => setActiveFeature(activeFeature === feature.id ? null : feature.id)}
                  className={`glass-card border-border/50 hover-orange-border hover:scale-[1.03] transition-all cursor-pointer ${activeFeature === feature.id ? 'border-primary/50 orange-glow-sm' : ''} group`}
                >
                  <CardHeader className="pb-2 flex flex-row items-center gap-3">
                    <div className="p-2 rounded-xl gradient-primary w-fit group-hover:gradient-glow transition-all duration-300 orange-glow-sm shrink-0">
                      <feature.icon className="w-5 h-5 text-white" />
                    </div>
                    <CardTitle className="text-base text-white mt-0">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground mb-3">
                      {feature.description}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-xs font-semibold text-primary">
                        {feature.value}
                      </p>
                      <span className="text-xs text-primary group-hover:underline flex items-center gap-1">View Insights &rarr;</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Expanded Feature Panel */}
            <div 
              className={`overflow-hidden transition-all duration-500 ease-in-out ${activeFeature ? 'max-h-[1500px] opacity-100 mt-6' : 'max-h-0 opacity-0 mt-0 pointer-events-none'}`}
            >
              {activeFeature && (
                <Card className="glass-card border-primary/30 relative orange-glow-sm">
                  <button 
                    onClick={() => setActiveFeature(null)}
                    className="absolute top-4 right-4 text-muted-foreground hover:text-white transition-colors"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
                  </button>
                  <CardContent className="p-6 pt-8 fade-in slide-up">
                    <div className="flex items-center gap-3 mb-6 border-b border-border/50 pb-4">
                      {activeFeature === "price-breakdown" && <TrendingUp className="w-6 h-6 text-primary" />}
                      {activeFeature === "property-history" && <Clock className="w-6 h-6 text-primary" />}
                      {activeFeature === "area-reality" && <BarChart3 className="w-6 h-6 text-primary" />}
                      {activeFeature === "dealer-transparency" && <Shield className="w-6 h-6 text-primary" />}
                      <h3 className="text-xl font-bold text-white">
                        {featuresList.find(f => f.id === activeFeature)?.title}
                      </h3>
                    </div>
                    {/* Render active tool */}
                    {activeFeature === "price-breakdown" && <FeaturePriceBreakdown property={property} />}
                    {activeFeature === "property-history" && <FeaturePropertyHistory property={property} />}
                    {activeFeature === "area-reality" && <FeatureAreaReality property={property} />}
                    {activeFeature === "dealer-transparency" && <FeatureDealerTransparency property={property} />}
                  </CardContent>
                </Card>
              )}
            </div>
          </section>

          {/* Section 4: Features & Amenities */}
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="text-white text-xl">Features & Amenities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-2">
                {property.amenities.map((amenity: string, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 text-white">
                     {/* Safe fallback icons mapping */}
                     <span className="p-1.5 rounded-md bg-secondary border border-border/50 text-primary">
                      {amenity === 'Parking' ? <Car className="w-4 h-4"/> : 
                       amenity === 'Power Backup' ? <Zap className="w-4 h-4"/> :
                       amenity === 'Water Supply' ? <Droplets className="w-4 h-4"/> :
                       amenity === 'Security' ? <Shield className="w-4 h-4"/> :
                       amenity === 'Gym' ? <Dumbbell className="w-4 h-4"/> :
                       amenity === 'Swimming Pool' ? <Waves className="w-4 h-4"/> :
                       amenity === 'Garden' ? <TreePine className="w-4 h-4"/> :
                       amenity === 'Clubhouse' ? <Coffee className="w-4 h-4"/> :
                       <Key className="w-4 h-4"/>}
                     </span>
                     <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Location Details */}
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="text-white text-xl">Location Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Full Address</span>
                  <span className="text-white text-right max-w-[60%]">{property.location.address}</span>
                </div>
                <div className="flex justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">City & PIN</span>
                  <span className="text-white">{property.location.city} - {property.location.pin}</span>
                </div>
                <div className="flex justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Landmark</span>
                  <span className="text-white text-right max-w-[60%]">{property.location.landmark}</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-muted-foreground">Coordinates</span>
                  <span className="text-primary font-mono text-sm">{property.location.coords}</span>
                </div>
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Right Column (Sidebar Specs) */}
        <div className="space-y-6">
          
          {/* Section 9: Seller / Agent Contact */}
          <Card className="glass-card border-border/50 gradient-glow">
            <CardHeader className="bg-primary/10 border-b border-border/50 pb-4">
              <CardTitle className="text-white text-lg">Contact Seller</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
               <div className="flex items-center gap-4 mb-6">
                 <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center border-2 border-primary/50 text-xl font-bold text-white">
                    {property.seller.name.charAt(0)}
                 </div>
                 <div>
                   <h3 className="text-white font-bold text-lg">{property.seller.name}</h3>
                   <p className="text-sm text-muted-foreground">{property.seller.agency}</p>
                 </div>
               </div>
               <div className="space-y-4 mb-6">
                 <div className="flex items-center gap-3 text-white">
                   <Phone className="w-4 h-4 text-primary" /> <span>{property.seller.phone}</span>
                 </div>
                 <div className="flex items-center gap-3 text-white">
                   <Mail className="w-4 h-4 text-primary" /> <span className="truncate">{property.seller.email}</span>
                 </div>
               </div>
               <div className="space-y-3">
                 <Button
                   className="w-full gradient-primary text-white py-6 font-semibold shadow-lg hover:shadow-primary/20 hover:scale-[1.02] transition-all"
                   onClick={startNegotiation}
                 >
                   Start Live Negotiation
                 </Button>
                 <Button variant="outline" className="w-full border-border/50 text-white hover:bg-white/5">
                   Request Callback
                 </Button>
               </div>
            </CardContent>
          </Card>

          {/* Section 8: Financial Info */}
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center gap-2"><IndianRupee className="w-5 h-5 text-primary"/> Financial Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Total Cost</span>
                  <span className="text-white font-semibold text-right max-w-[60%]">{property.financial.breakdown}</span>
                </div>
                <div className="flex justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Maintenance</span>
                  <span className="text-white">{property.financial.maintenance}</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-muted-foreground">Booking Amount</span>
                  <span className="text-white font-semibold text-primary">{property.financial.booking}</span>
                </div>
            </CardContent>
          </Card>

          {/* Section 3: Deep Specs */}
          <Card className="glass-card border-border/50">
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center gap-2"><Building2 className="w-5 h-5 text-primary"/> Detailed Specs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Property ID</span>
                  <span className="text-white font-mono">UID-{property.id}A</span>
                </div>
                <div className="flex justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Total Area</span>
                  <span className="text-white">{property.specs.totalArea}</span>
                </div>
                <div className="flex justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Carpet Area</span>
                  <span className="text-white">{property.specs.carpetArea}</span>
                </div>
                <div className="flex justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Floor Range</span>
                  <span className="text-white">{property.specs.floor} of {property.specs.totalFloors}</span>
                </div>
                <div className="flex justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Balconies</span>
                  <span className="text-white">{property.specs.balconies}</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-muted-foreground">Facing</span>
                  <span className="text-white">{property.specs.facing}</span>
                </div>
            </CardContent>
          </Card>

          {/* Section 7: Legal Info */}
          <Card className="glass-card border-border/50">
             <CardHeader>
              <CardTitle className="text-white text-lg flex items-center gap-2"><FileCheck className="w-5 h-5 text-green-500"/> Legal Clearances</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">RERA ID</span>
                  <span className="text-green-400 font-mono font-medium">{property.legal.rera}</span>
                </div>
                <div className="flex justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Ownership Check</span>
                  <span className="text-white flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-primary"/> {property.legal.title}</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-muted-foreground">Approval</span>
                  <span className="text-white text-right max-w-[65%]">{property.legal.approval}</span>
                </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function FeaturePriceBreakdown({ property }: { property: any }) {
  // Parse base price
  const baseStr = property.basic.price.replace(/[^0-9]/g, '');
  const basePrice = parseInt(baseStr, 10);
  
  // Realistic Indian cost estimations
  const stampDutyRate = property.location.city.includes("MH") ? 0.05 : 0.07;
  const stampDuty = basePrice * stampDutyRate;
  const registration = basePrice * 0.01;
  const maintenance = basePrice * 0.005; // yearly approx
  const hidden = basePrice * 0.002;
  const total = basePrice + stampDuty + registration + maintenance + hidden;

  const formatINR = (val: number) => "₹" + val.toLocaleString('en-IN', { maximumFractionDigits: 0 });

  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        <div className="flex justify-between items-center p-3 rounded-lg bg-secondary/30">
          <span className="text-muted-foreground">Base Property Price</span>
          <span className="font-medium text-white">{formatINR(basePrice)}</span>
        </div>
        <div className="flex justify-between items-center p-3 rounded-lg bg-secondary/30">
          <span className="text-muted-foreground flex flex-col">
            Stamp Duty 
            <span className="text-xs opacity-70">Estimated {(stampDutyRate * 100).toFixed(0)}% for {property.location.city}</span>
          </span>
          <span className="font-medium text-white">{formatINR(stampDuty)}</span>
        </div>
        <div className="flex justify-between items-center p-3 rounded-lg bg-secondary/30">
          <span className="text-muted-foreground flex flex-col">
            Registration Charges
            <span className="text-xs opacity-70">Standard 1%</span>
          </span>
          <span className="font-medium text-white">{formatINR(registration)}</span>
        </div>
        <div className="flex justify-between items-center p-3 rounded-lg bg-secondary/30">
          <span className="text-muted-foreground">Approx. Annual Maintenance</span>
          <span className="font-medium text-white">{formatINR(maintenance)}</span>
        </div>
        <div className="flex justify-between items-center p-3 rounded-lg bg-secondary/30">
          <span className="text-muted-foreground">Miscellaneous Legal/Brokerage</span>
          <span className="font-medium text-white">{formatINR(hidden)}</span>
        </div>
        <div className="flex justify-between items-center p-4 rounded-lg gradient-primary text-white mt-2">
          <span className="font-bold text-lg">Total Estimated Cost</span>
          <span className="font-bold text-xl">{formatINR(total)}</span>
        </div>
      </div>
      <div className="flex justify-end pt-4">
        <Button className="bg-white/10 hover:bg-white/20 text-white border border-white/20">Download Breakdown PDF</Button>
      </div>
    </div>
  )
}

function FeaturePropertyHistory({ property }: { property: any }) {
  // Generate deterministic but fake history based on ID
  const seed = property.id;
  const startYear = 2024 - (seed % 15) - 5;
  
  return (
    <div className="space-y-6">
      <div className="relative border-l-2 border-primary/30 ml-4 space-y-8 pb-4">
        <div className="relative pl-6">
          <div className="absolute w-4 h-4 rounded-full bg-primary -left-[9px] top-1 shadow-[0_0_10px_rgba(var(--primary),0.5)]"></div>
          <div className="text-sm text-primary font-bold mb-1">Today</div>
          <h4 className="font-medium text-white">Currently Listed</h4>
          <p className="text-sm text-muted-foreground mt-1">Listed for {property.basic.price} on ClearEstate.</p>
        </div>

        <div className="relative pl-6">
          <div className="absolute w-3 h-3 rounded-full bg-secondary -left-[7px] top-1.5 border-2 border-primary/50"></div>
          <div className="text-sm text-muted-foreground mb-1">{startYear + 6}</div>
          <h4 className="font-medium text-white">Major Renovation</h4>
          <p className="text-sm text-muted-foreground mt-1">Kitchen and bathrooms upgraded. Interior remodeling completed.</p>
        </div>

        <div className="relative pl-6">
          <div className="absolute w-3 h-3 rounded-full bg-secondary -left-[7px] top-1.5 border-2 border-primary/50"></div>
          <div className="text-sm text-muted-foreground mb-1">{startYear + 3}</div>
          <h4 className="font-medium text-white">Previous Sale</h4>
          <p className="text-sm text-muted-foreground mt-1">Sold for approx. 20% less than current asking price.</p>
        </div>

        <div className="relative pl-6">
          <div className="absolute w-3 h-3 rounded-full bg-secondary -left-[7px] top-1.5 border-2 border-primary/50"></div>
          <div className="text-sm text-muted-foreground mb-1">{startYear}</div>
          <h4 className="font-medium text-white">Original Construction</h4>
          <p className="text-sm text-muted-foreground mt-1">Property constructed and first handover completed.</p>
        </div>
      </div>
    </div>
  )
}

function FeatureAreaReality({ property }: { property: any }) {
  const seed = property.id;
  const score = 7.5 + (seed % 20) / 10; // score between 7.5 and 9.4
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end border-b border-border/50 pb-4">
        <div>
          <p className="text-sm text-muted-foreground">Insights for {property.location.city}</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-primary">{score.toFixed(1)}<span className="text-lg text-muted-foreground">/10</span></div>
          <div className="text-xs text-green-400 font-medium tracking-wider uppercase">Excellent</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-secondary/30 border border-border/30">
          <div className="text-sm text-muted-foreground mb-2">Safety Score</div>
          <div className="w-full bg-background rounded-full h-2 mb-1 overflow-hidden">
            <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
          </div>
          <div className="text-xs text-right opacity-70 text-white">8.5/10</div>
        </div>
        
        <div className="p-4 rounded-xl bg-secondary/30 border border-border/30">
          <div className="text-sm text-muted-foreground mb-2">Connectivity</div>
          <div className="w-full bg-background rounded-full h-2 mb-1 overflow-hidden">
            <div className="bg-primary h-2 rounded-full" style={{ width: '92%' }}></div>
          </div>
          <div className="text-xs text-right opacity-70 text-white">9.2/10</div>
        </div>

        <div className="p-4 rounded-xl bg-secondary/30 border border-border/30">
          <div className="text-sm text-muted-foreground mb-2">Lifestyle & Amenities</div>
          <div className="w-full bg-background rounded-full h-2 mb-1 overflow-hidden">
            <div className="bg-accent h-2 rounded-full" style={{ width: '78%' }}></div>
          </div>
          <div className="text-xs text-right opacity-70 text-white">7.8/10</div>
        </div>

        <div className="p-4 rounded-xl bg-secondary/30 border border-border/30">
          <div className="text-sm text-muted-foreground mb-2">Schools & Hospitals</div>
          <div className="w-full bg-background rounded-full h-2 mb-1 overflow-hidden">
            <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '88%' }}></div>
          </div>
          <div className="text-xs text-right opacity-70 text-white">8.8/10</div>
        </div>
      </div>
      
      <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 text-sm mt-4 text-white">
        <span className="font-semibold text-primary">Location Insight: </span> 
        {property.location.city} has seen a 12% increase in infrastructure development over the last 2 years, making it a highly desirable residential area.
      </div>
    </div>
  )
}

function FeatureDealerTransparency({ property }: { property: any }) {
  const seed = property.id;
  const trust = 88 + (seed % 10);
  
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-6 p-6 rounded-xl bg-secondary/20 border border-border/50">
        <div className="relative">
          <svg className="w-24 h-24 transform -rotate-90">
            <circle cx="48" cy="48" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-secondary" />
            <circle cx="48" cy="48" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" 
              strokeDasharray={36 * 2 * Math.PI} 
              strokeDashoffset={36 * 2 * Math.PI * (1 - trust/100)} 
              className="text-green-500 transition-all duration-1000 ease-out" 
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className="text-2xl font-bold text-white">{trust}%</span>
          </div>
        </div>
        
        <div>
          <h4 className="text-lg font-medium text-white mb-1">Verified RERA Dealer</h4>
          <p className="text-sm text-muted-foreground mb-3">ID: RERA-{property.location.city.substring(0,2).toUpperCase()}-20{seed}91</p>
          <div className="flex gap-2">
             <Badge className="bg-green-500/20 text-green-400 border-green-500/30 font-semibold border">High Reliability</Badge>
             <Badge className="bg-primary/20 text-primary border-primary/30 font-semibold border">Premium Partner</Badge>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="p-4 bg-background rounded-lg border border-border/50 text-center">
          <div className="text-3xl font-bold text-white mb-1">{10 + seed}</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider">Properties Sold</div>
        </div>
        <div className="p-4 bg-background rounded-lg border border-border/50 text-center">
          <div className="text-3xl font-bold text-white mb-1">98%</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider">Success Rate</div>
        </div>
      </div>
    </div>
  )
}

