"use client"

import { useState, useEffect } from "react"
import { PlusCircle, Edit, Trash2, MapPin, MoreVertical, BedDouble, Bath, Square, Search, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import Link from "next/link"
import { useRouter } from "next/navigation"

const API_BASE = 'http://localhost:3002/api/seller';

export default function MyListings() {
  const [properties, setProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")
  const sellerId = "u-seller-1" // Mock current user
  const router = useRouter()

  useEffect(() => {
    fetchProperties()
  }, [])

  const fetchProperties = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/properties?sellerId=${sellerId}`)
      if (!res.ok) throw new Error("Failed to fetch listings")
      const data = await res.json()
      setProperties(data)
    } catch (error) {
      console.error("Error fetching properties:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this listing?")) return
    try {
      const res = await fetch(`${API_BASE}/properties/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error("Delete failed")
      setProperties(prev => prev.filter(p => p.id !== id))
    } catch (error) {
      console.error("Failed to delete property:", error)
    }
  }

  const filteredProperties = properties.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         p.location?.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         p.location?.state?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const numericPrice = p.numericPrice || 0;
    const minPValue = minPrice ? parseInt(minPrice) : 0;
    const maxPValue = maxPrice ? parseInt(maxPrice) : Infinity;
    const matchesPrice = numericPrice >= minPValue && numericPrice <= maxPValue;
    
    const matchesStatus = statusFilter === "All" || p.status === statusFilter;

    return matchesSearch && matchesPrice && matchesStatus;
  })

  const resetFilters = () => {
    setMinPrice("")
    setMaxPrice("")
    setStatusFilter("All")
    setSearchTerm("")
  }

  return (
    <div className="p-6 fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">My Listings</h1>
          <p className="text-muted-foreground">Manage and track your active property listings</p>
        </div>
        <Link href="/seller/add">
          <Button className="gradient-primary text-white gap-2 gradient-glow h-11 px-6 font-bold uppercase tracking-wider text-xs">
            <PlusCircle className="w-5 h-5" />
            Add New Property
          </Button>
        </Link>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input 
            placeholder="Search by title or city..." 
            className="pl-10 bg-secondary/20 border-border/50 h-12 rounded-xl text-white hover:border-orange-500/50 focus:border-orange-500 transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button 
          variant="outline" 
          onClick={() => setIsFilterOpen(true)}
          className={`h-12 rounded-xl border-border/50 gap-2 px-6 hover:border-orange-500/50 transition-all ${
            (minPrice || maxPrice || statusFilter !== "All") ? "border-orange-500 bg-orange-500/10 text-orange-500" : "text-white"
          }`}
        >
          <Filter className="w-4 h-4" />
          More Filters
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass-card h-80 animate-pulse rounded-2xl bg-zinc-900/50 border border-zinc-800" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProperties.map((property) => (
            <Card
              key={property.id}
              className="glass-card border-border/50 overflow-hidden group hover-orange-border hover-lift shadow-xl"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={property.image}
                  alt={property.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <Badge
                  className={`absolute top-3 left-3 px-3 py-1 font-bold capitalize ${
                    property.status === "published"
                      ? "bg-green-500 text-white shadow-lg"
                      : property.status === "draft"
                      ? "bg-zinc-500 text-white shadow-lg"
                      : "bg-orange-500 text-white shadow-lg"
                  }`}
                >
                  {property.status}
                </Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="absolute top-3 right-3 p-2 rounded-full bg-black/50 backdrop-blur-sm hover:bg-orange-500 transition-colors text-white">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="glass border-border/50 bg-zinc-900">
                    <DropdownMenuItem className="gap-2 cursor-pointer text-white hover:bg-orange-500/20">
                      <Edit className="w-4 h-4" /> Edit Listing
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="gap-2 cursor-pointer text-red-500 hover:bg-red-500/20"
                      onClick={() => handleDelete(property.id)}
                    >
                      <Trash2 className="w-4 h-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <CardContent className="p-5">
                <p className="text-2xl font-extrabold text-orange-500 mb-1">{property.price}</p>
                <h3 className="font-bold mb-2 text-white truncate text-lg">{property.title}</h3>
                <p className="text-sm text-muted-foreground flex items-center gap-1 mb-4">
                  <MapPin className="w-4 h-4 text-orange-500" /> {property.location?.city}, {property.location?.state}
                </p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center gap-1 border border-zinc-800 rounded-lg px-2 py-1 bg-zinc-900/50"><BedDouble className="w-3.5 h-3.5" /> {property.beds}</span>
                  <span className="flex items-center gap-1 border border-zinc-800 rounded-lg px-2 py-1 bg-zinc-900/50"><Bath className="w-3.5 h-3.5" /> {property.baths}</span>
                  <span className="flex items-center gap-1 border border-zinc-800 rounded-lg px-2 py-1 bg-zinc-900/50"><Square className="w-3.5 h-3.5" /> {property.sqft}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-4 border-t border-border/30">
                  <div className="text-center">
                    <p className="text-sm font-bold text-white">{property.views || 0}</p>
                    <p className="text-[9px] text-muted-foreground uppercase font-black tracking-tighter">Views</p>
                  </div>
                  <div className="text-center border-x border-border/30">
                    <p className="text-sm font-bold text-white">{property.saves || 0}</p>
                    <p className="text-[9px] text-muted-foreground uppercase font-black tracking-tighter">Saves</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-white">{property.inquiries || 0}</p>
                    <p className="text-[9px] text-muted-foreground uppercase font-black tracking-tighter">Interest</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {filteredProperties.length === 0 && (
            <div className="col-span-full py-20 text-center border-2 border-dashed border-border/30 rounded-3xl">
              <div className="bg-zinc-900/50 p-6 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                <Search className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No listings found</h3>
              <p className="text-muted-foreground mb-8">Start by adding your first property to reach thousands of buyers.</p>
              <Link href="/seller/add">
                <Button className="gradient-primary text-white px-8 h-12 rounded-xl gradient-glow">
                  Create First Listing
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Advanced Filter Modal (Buyer Style) */}
      <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
        <DialogContent className="sm:max-w-2xl bg-zinc-950 border-border/50 backdrop-blur-2xl shadow-2xl rounded-3xl p-10">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-3xl font-black text-white tracking-tight italic">SELLER FILTERS</DialogTitle>
          </DialogHeader>
          <div className="grid gap-10">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-lg text-white">Price Reach</h4>
                <span className="text-xs text-orange-500 font-black bg-orange-500/10 px-4 py-1.5 rounded-full border border-orange-500/20">
                  {minPrice ? `₹${minPrice}` : "₹0"} - {maxPrice ? `₹${maxPrice}` : "MAX"}
                </span>
              </div>
              <div className="flex items-center gap-6">
                <Input
                  type="number"
                  placeholder="Min Price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="h-14 text-lg bg-zinc-900 border-border/50 text-white focus:border-orange-500 rounded-2xl"
                />
                <Input
                  type="number"
                  placeholder="Max Price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="h-14 text-lg bg-zinc-900 border-border/50 text-white focus:border-orange-500 rounded-2xl"
                />
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="font-bold text-lg text-white">Listing Status</h4>
              <div className="grid grid-cols-4 gap-4">
                {["All", "published", "draft", "sold"].map((status) => (
                  <button
                    key={status}
                    className={`py-4 rounded-2xl text-sm font-bold transition-all border capitalize ${
                      statusFilter === status
                        ? "bg-orange-500 text-white border-transparent shadow-lg orange-glow"
                        : "bg-zinc-900 text-muted-foreground border-zinc-800 hover:border-orange-500/50"
                    }`}
                    onClick={() => setStatusFilter(status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex gap-4 justify-end mt-10 pt-6 border-t border-border/30">
            <Button variant="ghost" onClick={resetFilters} className="text-muted-foreground hover:text-white font-bold text-base">
              Reset
            </Button>
            <Button onClick={() => setIsFilterOpen(false)} className="bg-orange-500 text-white hover:bg-orange-400 rounded-xl px-10 h-12 font-bold shadow-lg">
              Apply Filters
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
