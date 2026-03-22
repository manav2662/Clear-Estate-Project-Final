"use client"

import { useState, useEffect } from "react"
import { Users, MessageCircle, CheckCircle, XCircle, Clock, Building2, User as UserIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from "next/link"

const API_BASE = 'http://localhost:3002/api/seller';

export default function BuyerRequests() {
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const sellerId = "u-seller-1"

  useEffect(() => {
    fetchRequests()
  }, [])

  const MOCK_REQUESTS = [
    { id: "req-1", buyer_id: "u-buyer-1", property_info: { title: "Modern Luxury Villa" } },
    { id: "req-2", buyer_id: "u-buyer-2", property_info: { title: "Heritage Estate" } },
  ];

  const fetchRequests = async () => {
    try {
      const res = await fetch(`${API_BASE}/requests/${sellerId}`)
      if (!res.ok) throw new Error("Server error")
      const data = await res.json()
      setRequests(data)
    } catch (error) {
      console.warn("Backend unavailable, using mock requests.")
      setRequests(MOCK_REQUESTS)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Users className="w-8 h-8 text-primary" />
          Buyer Requests
        </h1>
        <p className="text-muted-foreground">Manage incoming inquiries and start new negotiations</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {requests.map((request) => (
            <Card key={request.id} className="glass-card border-border/50 hover-orange-border hover-lift">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <Avatar className="w-12 h-12 border-2 border-primary/20 shadow-lg">
                      <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${request.buyer_id}`} />
                      <AvatarFallback className="bg-secondary text-primary font-bold">BY</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-bold text-white text-lg">Buyer #{request.buyer_id.slice(-4)}</h3>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Requested 2 hours ago</span>
                      </div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 uppercase text-[10px] tracking-widest font-bold">
                    New Inquiry
                  </Badge>
                </div>

                <div className="bg-secondary/20 rounded-xl p-4 mb-6 border border-white/5 shadow-inner">
                  <div className="flex items-center gap-3 mb-1">
                    <Building2 className="w-4 h-4 text-primary opacity-70" />
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Interested In</span>
                  </div>
                  <p className="text-white font-bold leading-tight truncate">{request.property_info.title}</p>
                </div>

                <div className="flex gap-3 pt-2">
                  <Link href="/seller/negotiations" className="flex-1">
                    <Button className="w-full gradient-primary text-white gap-2 gradient-glow font-bold h-11 rounded-xl">
                      <MessageCircle className="w-4 h-4" /> Start Negotiation
                    </Button>
                  </Link>
                  <Button variant="outline" className="flex-1 border-border/50 text-white hover:bg-white/5 h-11 rounded-xl font-bold">
                   <XCircle className="w-4 h-4 mr-2 text-destructive opacity-80" /> Decline
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {requests.length === 0 && (
            <div className="col-span-full py-20 text-center bg-secondary/10 rounded-2xl border border-dashed border-border/50">
              <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground font-medium">No new buyer requests at the moment.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
