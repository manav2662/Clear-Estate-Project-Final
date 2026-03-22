"use client"

import { useState, useEffect } from "react"
import { Camera, Mail, MapPin, Phone, User as UserIcon, Save, Edit3, Shield, LayoutGrid, Building } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import { motion, AnimatePresence } from "framer-motion"

export default function SellerProfile() {
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState({
    name: "Jane Smith",
    email: "jane@clearestate.com",
    phone: "+91 9988776655",
    address: "Mumbai, Maharashtra",
    company: "Premium Estates Ltd.",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop",
    totalListings: 0,
    soldProperties: 0,
    rating: 4.8
  })

  useEffect(() => {
    const fetchProfileStats = async () => {
      try {
        const res = await fetch(`http://localhost:3002/api/seller/stats/u-seller-1`)
        if (!res.ok) throw new Error("Server error")
        const data = await res.json()
        setProfile(prev => ({
          ...prev,
          totalListings: 12,
          soldProperties: 4,
          ...data
        }))
      } catch (error) {
        // Backend unavailable — use default placeholder values, no crash
        console.warn("Profile stats unavailable, using defaults.")
        setProfile(prev => ({
          ...prev,
          totalListings: 12,
          soldProperties: 4,
        }))
      }
    }
    fetchProfileStats()
    
    const saved = localStorage.getItem("sellerProfile")
    if (saved) {
      setProfile(prev => ({ ...prev, ...JSON.parse(saved) }))
    }
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSave = () => {
    localStorage.setItem("sellerProfile", JSON.stringify(profile))
    setIsEditing(false)
    toast({
      title: "Profile Updated",
      description: "Your changes have been saved successfully.",
      duration: 3000,
    })
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setProfile(prev => ({ ...prev, image: reader.result as string }))
        toast({
          title: "Photo Updated",
          description: "Your profile picture was securely updated.",
        })
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="p-6 md:p-10 fade-in max-w-5xl mx-auto min-h-[calc(100vh-4rem)] flex flex-col">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold mb-2 text-white flex items-center gap-3">
            <Building className="w-8 h-8 text-primary" />
            Seller Workspace
          </h1>
          <p className="text-muted-foreground text-lg">Manage your agency credentials and contact details.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="border-border/50 bg-secondary/20 hover:bg-secondary/50 text-white rounded-xl">
            <Shield className="w-4 h-4 mr-2 text-primary" />
            Verification
          </Button>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} className="gradient-primary text-white hover:opacity-90 hover:orange-glow-sm transition-all rounded-xl shadow-lg">
              <Edit3 className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          ) : (
            <Button onClick={handleSave} className="bg-green-500 hover:bg-green-600 text-white transition-all shadow-lg rounded-xl">
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
        {/* Left Column - Avatar & Quick Info */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-4"
        >
          <Card className="bg-background/40 backdrop-blur-2xl border-border/50 shadow-2xl overflow-hidden group">
            <div className="h-32 bg-gradient-to-br from-primary/20 via-background to-background relative overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
            </div>
            <CardContent className="p-6 flex flex-col items-center -mt-16">
              <div className="relative mb-6">
                <Avatar className="w-40 h-40 border-4 border-background shadow-[0_0_30px_rgba(255,106,0,0.3)] ring-4 ring-primary/20 transition-all duration-300 group-hover:shadow-[0_0_40px_rgba(255,106,0,0.5)]">
                  <AvatarImage src={profile.image} className="object-cover" />
                  <AvatarFallback className="text-4xl bg-secondary text-primary font-bold">
                    {profile.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <AnimatePresence>
                  {isEditing && (
                    <motion.label 
                      initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                      className="absolute bottom-2 right-2 p-3 bg-primary text-white rounded-full cursor-pointer hover:bg-primary/90 transition-all shadow-2xl hover:scale-110 orange-glow"
                    >
                      <Camera className="w-5 h-5" />
                      <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                    </motion.label>
                  )}
                </AnimatePresence>
              </div>
              <h2 className="text-2xl font-bold text-white text-center mb-1 tracking-tight">{profile.name}</h2>
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 px-4 py-1 mb-6 mt-2 rounded-full font-semibold shadow-sm">
                Certified Real Estate Agent
              </Badge>
              
              <div className="w-full grid grid-cols-2 gap-3 mb-6 pt-2">
                <div className="bg-secondary/20 p-3 rounded-xl border border-white/5 text-center">
                  <p className="text-xl font-bold text-white">{profile.totalListings}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Listings</p>
                </div>
                <div className="bg-secondary/20 p-3 rounded-xl border border-white/5 text-center">
                  <p className="text-xl font-bold text-primary">{profile.soldProperties}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Sold</p>
                </div>
              </div>
              
              <div className="w-full space-y-3 pt-6 border-t border-border/50">
                <div className="flex items-center gap-4 text-sm text-white/80 bg-secondary/30 p-4 rounded-xl border border-white/5 transition-all hover:bg-secondary/50 hover:border-primary/30 group/item">
                  <div className="p-2 bg-background rounded-lg group-hover/item:text-primary transition-colors"><Mail className="w-4 h-4" /></div>
                  <span className="truncate font-medium">{profile.email}</span>
                </div>
                <div className="flex items-center gap-4 text-sm text-white/80 bg-secondary/30 p-4 rounded-xl border border-white/5 transition-all hover:bg-secondary/50 hover:border-primary/30 group/item">
                  <div className="p-2 bg-background rounded-lg group-hover/item:text-primary transition-colors"><Phone className="w-4 h-4" /></div>
                  <span className="font-medium">{profile.phone}</span>
                </div>
                <div className="flex items-center gap-4 text-sm text-white/80 bg-secondary/30 p-4 rounded-xl border border-white/5 transition-all hover:bg-secondary/50 hover:border-primary/30 group/item">
                  <div className="p-2 bg-background rounded-lg group-hover/item:text-primary transition-colors"><MapPin className="w-4 h-4" /></div>
                  <span className="truncate font-medium">{profile.address}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Column - Edit Form */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="lg:col-span-8 flex flex-col gap-8"
        >
          {/* Professional Info Section */}
          <Card className={`bg-background/40 backdrop-blur-2xl border-border/50 shadow-2xl transition-all duration-300 ${isEditing ? 'ring-1 ring-primary/50 shadow-[0_0_30px_rgba(255,106,0,0.1)]' : ''}`}>
            <CardHeader className="pb-4 border-b border-border/50 bg-white/[0.02]">
              <CardTitle className="text-xl text-white flex items-center gap-2">
                <Building className="w-5 h-5 text-primary" /> Professional Identity
              </CardTitle>
              <CardDescription>Your public agency or agent credentials shown to buyers.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 md:p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label htmlFor="name" className="text-muted-foreground uppercase text-xs font-bold tracking-wider">Agent Full Name</Label>
                  <div className="relative group">
                    <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                    <Input 
                      id="name"
                      name="name" 
                      value={profile.name} 
                      onChange={handleChange} 
                      disabled={!isEditing}
                      className="pl-12 h-14 bg-secondary/20 border-border/50 text-white disabled:opacity-80 disabled:cursor-not-allowed focus:ring-2 focus:ring-primary/40 focus:border-primary focus:shadow-[0_0_20px_rgba(255,106,0,0.15)] transition-all rounded-xl text-base"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="company" className="text-muted-foreground uppercase text-xs font-bold tracking-wider">Company / Agency</Label>
                  <div className="relative group">
                    <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                    <Input 
                      id="company"
                      name="company" 
                      value={profile.company} 
                      onChange={handleChange} 
                      disabled={!isEditing}
                      className="pl-12 h-14 bg-secondary/20 border-border/50 text-white disabled:opacity-80 disabled:cursor-not-allowed focus:ring-2 focus:ring-primary/40 focus:border-primary focus:shadow-[0_0_20px_rgba(255,106,0,0.15)] transition-all rounded-xl text-base"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Info Section */}
          <Card className={`bg-background/40 backdrop-blur-2xl border-border/50 shadow-2xl transition-all duration-300 ${isEditing ? 'ring-1 ring-primary/50 shadow-[0_0_30px_rgba(255,106,0,0.1)]' : ''}`}>
            <CardHeader className="pb-4 border-b border-border/50 bg-white/[0.02]">
              <CardTitle className="text-xl text-white flex items-center gap-2">
                <LayoutGrid className="w-5 h-5 text-primary" /> Office Contact Details
              </CardTitle>
              <CardDescription>Direct lines for inquiries from prospective buyers.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 md:p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label htmlFor="email" className="text-muted-foreground uppercase text-xs font-bold tracking-wider">Work Email</Label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                    <Input 
                      id="email"
                      name="email" 
                      type="email"
                      value={profile.email} 
                      onChange={handleChange} 
                      disabled={!isEditing}
                      className="pl-12 h-14 bg-secondary/20 border-border/50 text-white disabled:opacity-80 disabled:cursor-not-allowed focus:ring-2 focus:ring-primary/40 focus:border-primary focus:shadow-[0_0_20px_rgba(255,106,0,0.15)] transition-all rounded-xl text-base"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="phone" className="text-muted-foreground uppercase text-xs font-bold tracking-wider">Work Phone</Label>
                  <div className="relative group">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                    <Input 
                      id="phone"
                      name="phone" 
                      value={profile.phone} 
                      onChange={handleChange} 
                      disabled={!isEditing}
                      className="pl-12 h-14 bg-secondary/20 border-border/50 text-white disabled:opacity-80 disabled:cursor-not-allowed focus:ring-2 focus:ring-primary/40 focus:border-primary focus:shadow-[0_0_20px_rgba(255,106,0,0.15)] transition-all rounded-xl text-base"
                    />
                  </div>
                </div>
                 <div className="space-y-3 md:col-span-2">
                  <Label htmlFor="address" className="text-muted-foreground uppercase text-xs font-bold tracking-wider">Office Location</Label>
                  <div className="relative group">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                    <Input 
                      id="address"
                      name="address" 
                      value={profile.address} 
                      onChange={handleChange} 
                      disabled={!isEditing}
                      className="pl-12 h-14 bg-secondary/20 border-border/50 text-white disabled:opacity-80 disabled:cursor-not-allowed focus:ring-2 focus:ring-primary/40 focus:border-primary focus:shadow-[0_0_20px_rgba(255,106,0,0.15)] transition-all rounded-xl text-base"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
