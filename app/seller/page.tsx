"use client"

import { useState, useEffect } from "react"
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
import Link from "next/link"
import { NotificationDropdown } from "@/components/notifications-dropdown"

const API_BASE = 'http://localhost:3002/api/seller';

export default function SellerDashboard() {
  const [listings, setListings] = useState<any[]>([])
  const [stats, setStats] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [notifications, setNotifications] = useState<any[]>([])
  const sellerId = "u-seller-1"

  const MOCK_LISTINGS = [
    { id: "p-1", title: "Modern Luxury Villa", price: "₹1,03,75,000", location: "Noida, UP", beds: 4, baths: 3, sqft: "3,500", image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&h=300&fit=crop", status: "Active" },
    { id: "p-2", title: "Downtown Penthouse", price: "₹7,38,70,000", location: "Hyderabad, TS", beds: 3, baths: 2, sqft: "2,200", image: "https://images.unsplash.com/photo-1599809275671-b5942cabc7a2?w=400&h=300&fit=crop", status: "Pending" },
    { id: "p-3", title: "Heritage Estate", price: "₹17,43,00,000", location: "Kolkata, WB", beds: 5, baths: 4, sqft: "4,800", image: "https://images.unsplash.com/photo-1554995207-c18c203602cb?w=400&h=300&fit=crop", status: "Active" },
  ];

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [statsRes, listingsRes, notifRes] = await Promise.all([
          fetch(`${API_BASE}/stats/${sellerId}`),
          fetch(`${API_BASE}/properties/${sellerId}`),
          fetch(`http://localhost:3002/api/notifications/${sellerId}`)
        ]);

        const statsData = await statsRes.json();
        const listingsData = await listingsRes.json();
        const notifData = await notifRes.json();

        setStats([
          { title: "Total Views", value: statsData.totalViews || "0", change: "+0%", icon: Eye },
          { title: "Saved by Buyers", value: statsData.totalSaves || "0", change: "+0%", icon: Heart },
          { title: "Active Negotiations", value: statsData.activeNegotiations || "0", change: "+0", icon: MessageSquare },
          { title: "Conversion Rate", value: statsData.conversionRate || "0%", change: "+0%", icon: TrendingUp },
        ]);

        setListings(listingsData.slice(0, 3));
        setNotifications(notifData);
      } catch (error) {
        // Backend unavailable — use fallback mock data
        console.warn("Backend unavailable, using mock data.");
        setStats([
          { title: "Total Views", value: "4,235", change: "+12.5%", icon: Eye },
          { title: "Saved by Buyers", value: "312", change: "+8.2%", icon: Heart },
          { title: "Active Negotiations", value: "18", change: "+3", icon: MessageSquare },
          { title: "Conversion Rate", value: "4.2%", change: "+0.5%", icon: TrendingUp },
        ]);
        setListings(MOCK_LISTINGS);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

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
          <NotificationDropdown userId={sellerId} />
          <Avatar className="border-2 border-primary/50">
            <AvatarImage src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop" />
            <AvatarFallback className="bg-primary text-white">JS</AvatarFallback>
          </Avatar>
          <Link href="/seller/add">
            <Button className="gradient-primary text-white gap-2 gradient-glow hover:opacity-90 transition-opacity">
              <PlusCircle className="w-5 h-5" />
              Add Property
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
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
              <h2 className="text-xl font-semibold text-white">Top Listings</h2>
              <Link href="/seller/listings">
                <Button variant="ghost" className="text-primary hover:text-accent hover:bg-primary/10">
                  View All
                </Button>
              </Link>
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
                  </div>
                  <CardContent className="p-4">
                    <p className="text-2xl font-bold text-primary mb-1">
                      {listing.price}
                    </p>
                    <h3 className="font-semibold mb-2 text-white truncate">{listing.title}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mb-4">
                      <MapPin className="w-4 h-4" />
                      {listing.location}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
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
                        {listing.sqft}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {listings.length === 0 && (
                <div className="col-span-3 py-10 text-center bg-secondary/10 rounded-xl border border-dashed border-border/50">
                  <p className="text-muted-foreground">No listings yet.</p>
                </div>
              )}
            </div>
          </section>

          {/* Analytics Section */}
          <section>
            <h2 className="text-xl font-semibold mb-6 text-white">Performance Analytics</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-card border-border/50 hover-orange-border">
                <CardHeader>
                  <CardTitle className="text-lg text-white">Weekly Engagement</CardTitle>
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
                  <CardTitle className="text-lg text-white">Inquiry Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { label: "Direct Messages", value: 45, color: "bg-primary" },
                      { label: "Price Offers", value: 30, color: "bg-accent" },
                      { label: "Phone Calls", value: 15, color: "bg-chart-3" },
                      { label: "Site Visits", value: 10, color: "bg-chart-4" },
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
        </>
      )}
    </div>
  )
}
