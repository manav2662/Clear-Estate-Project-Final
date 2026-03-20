"use client"

import {
  PlusCircle,
  Eye,
  Heart,
  MessageSquare,
  TrendingUp,
  Edit,
  Trash2,
  MapPin,
  MoreVertical,
  BedDouble,
  Bath,
  Square,
  Bell,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const listings = [
  {
    id: 1,
    title: "Modern Luxury Villa",
    price: "₹1,03,75,000",
    location: "Noida, UP",
    beds: 4,
    baths: 3,
    sqft: "3,500",
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&h=300&fit=crop",
    status: "Active",
    views: 1245,
    saves: 89,
    inquiries: 12,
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
    status: "Pending",
    views: 890,
    saves: 67,
    inquiries: 8,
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
    status: "Active",
    views: 2100,
    saves: 156,
    inquiries: 23,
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
    status: "Pending",
    views: 1100,
    saves: 95,
    inquiries: 18,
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
    status: "Active",
    views: 1850,
    saves: 132,
    inquiries: 21,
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
    status: "Pending",
    views: 750,
    saves: 45,
    inquiries: 6,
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
    views: 3200,
    saves: 210,
    inquiries: 34,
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
    status: "Active",
    views: 1050,
    saves: 78,
    inquiries: 14,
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
    status: "Pending",
    views: 4500,
    saves: 305,
    inquiries: 52,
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
    status: "Active",
    views: 1320,
    saves: 95,
    inquiries: 11,
  }
]

const stats = [
  {
    title: "Total Views",
    value: "4,235",
    change: "+12.5%",
    icon: Eye,
  },
  {
    title: "Saved by Buyers",
    value: "312",
    change: "+8.2%",
    icon: Heart,
  },
  {
    title: "Active Negotiations",
    value: "18",
    change: "+3",
    icon: MessageSquare,
  },
  {
    title: "Conversion Rate",
    value: "4.2%",
    change: "+0.5%",
    icon: TrendingUp,
  },
]

export default function SellerDashboard() {
  return (
    <div className="p-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-white">Seller Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your property listings and track performance
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-3 rounded-xl bg-secondary/50 border border-border/50 hover:border-primary/50 transition-all duration-200 hover:orange-glow-sm">
            <Bell className="w-5 h-5 text-gray-400" />
          </button>
          <Avatar className="border-2 border-primary/50">
            <AvatarImage src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop" />
            <AvatarFallback className="bg-primary text-white">JD</AvatarFallback>
          </Avatar>
          <Button className="gradient-primary text-white gap-2 gradient-glow hover:opacity-90 transition-opacity">
            <PlusCircle className="w-5 h-5" />
            Add Property
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((stat, index) => (
          <Card
            key={index}
            className="glass-card border-border/50 hover-orange-border hover-lift"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-primary/10 orange-glow-sm">
                  <stat.icon className="w-6 h-6 text-primary" />
                </div>
                <Badge variant="secondary" className="bg-accent/20 text-accent border-0">
                  {stat.change}
                </Badge>
              </div>
              <p className="text-3xl font-bold mb-1 text-white">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Listings Section */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">Your Listings</h2>
          <Button variant="ghost" className="text-primary hover:text-accent hover:bg-primary/10">
            View All
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {listings.map((listing) => (
            <Card
              key={listing.id}
              className="glass-card border-border/50 overflow-hidden group hover-orange-border hover-lift"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={listing.image}
                  alt={listing.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <Badge
                  className={`absolute top-3 left-3 ${
                    listing.status === "Active"
                      ? "bg-green-500/80 text-white"
                      : "bg-yellow-500/80 text-white"
                  }`}
                >
                  {listing.status}
                </Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="absolute top-3 right-3 p-2 rounded-full bg-background/50 backdrop-blur-sm hover:bg-primary/50 transition-colors">
                      <MoreVertical className="w-5 h-5 text-white" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="glass border-border/50">
                    <DropdownMenuItem className="gap-2 cursor-pointer text-white hover:bg-primary/20">
                      <Edit className="w-4 h-4" />
                      Edit Listing
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2 cursor-pointer text-destructive hover:bg-destructive/20">
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <CardContent className="p-4">
                <p className="text-2xl font-bold text-primary mb-1">
                  {listing.price}
                </p>
                <h3 className="font-semibold mb-2 text-white">{listing.title}</h3>
                <p className="text-sm text-muted-foreground flex items-center gap-1 mb-4">
                  <MapPin className="w-4 h-4" />
                  {listing.location}
                </p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center gap-1">
                    <BedDouble className="w-4 h-4" />
                    {listing.beds}
                  </span>
                  <span className="flex items-center gap-1">
                    <Bath className="w-4 h-4" />
                    {listing.baths}
                  </span>
                  <span className="flex items-center gap-1">
                    <Square className="w-4 h-4" />
                    {listing.sqft} sqft
                  </span>
                </div>
                {/* Mini Stats */}
                <div className="grid grid-cols-3 gap-2 pt-4 border-t border-border/50">
                  <div className="text-center">
                    <p className="text-sm font-semibold text-white">{listing.views}</p>
                    <p className="text-xs text-muted-foreground">Views</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-white">{listing.saves}</p>
                    <p className="text-xs text-muted-foreground">Saves</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-white">{listing.inquiries}</p>
                    <p className="text-xs text-muted-foreground">Inquiries</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Analytics Section */}
      <section>
        <h2 className="text-xl font-semibold mb-6 text-white">Performance Analytics</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="glass-card border-border/50 hover-orange-border">
            <CardHeader>
              <CardTitle className="text-lg text-white">Weekly Views</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between h-48 gap-2">
                {[65, 45, 80, 55, 90, 70, 85].map((height, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <div
                      className="w-full gradient-primary rounded-t-lg transition-all duration-300 hover:opacity-80 hover:orange-glow-sm"
                      style={{ height: `${height}%` }}
                    />
                    <span className="text-xs text-muted-foreground">
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50 hover-orange-border">
            <CardHeader>
              <CardTitle className="text-lg text-white">Buyer Interest</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { label: "Direct Inquiries", value: 45, color: "bg-primary" },
                  { label: "Saved Properties", value: 30, color: "bg-accent" },
                  { label: "Scheduled Visits", value: 15, color: "bg-chart-3" },
                  { label: "Offers Made", value: 10, color: "bg-chart-4" },
                ].map((item, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-white">{item.label}</span>
                      <span className="text-sm font-semibold text-primary">{item.value}%</span>
                    </div>
                    <div className="h-2 bg-secondary/50 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.color} rounded-full transition-all duration-500`}
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
