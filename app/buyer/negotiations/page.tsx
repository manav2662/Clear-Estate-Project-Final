"use client"

import { useState, useEffect, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { Send, CheckCircle2, XCircle, Clock, Building2, User, CornerDownRight, Lock, MessageCircle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useToast } from "@/components/ui/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import { useNegotiation } from "@/hooks/useNegotiation"
import { getNegotiationThreads, saveNegotiationThreads } from "@/lib/negotiation-threads"

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
}

const initialNegotiations = [
  {
    id: "neg-1001",
    propertyId: 1,
    property: {
      title: "Modern Luxury Villa",
      price: "₹1,03,75,000",
      image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&h=300&fit=crop"
    },
    buyerId: "u-buyer-1",
    buyer: { name: "John Doe", avatar: "JD" },
    sellerId: "u-seller-1",
    seller: { name: "Jane Smith", avatar: "JS" },
    status: "active", // active, locked, cancelled
    lockedPrice: null,
    lockedAt: null,
    history: [
      {
        id: "msg-1",
        type: "message",
        text: "Hi Jane, I'm very interested in the Villa.",
        sender: "buyer",
        timestamp: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: "off-1",
        type: "offer",
        amount: 9500000,
        text: "My initial offer. Willing to close fast.",
        sender: "buyer",
        status: "rejected", 
        timestamp: new Date(Date.now() - 86000000).toISOString(),
        expiresAt: new Date(Date.now() - 80000000).toISOString()
      },
      {
        id: "off-2",
        type: "offer",
        amount: 10000000,
        text: "Can't go that low, but I can do 1Cr.",
        sender: "seller",
        status: "pending",
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        expiresAt: new Date(Date.now() + 86400000).toISOString()
      }
    ]
  },
  {
    id: "neg-1002",
    propertyId: 2,
    property: {
      title: "Downtown Penthouse",
      price: "₹7,38,70,000",
      image: "https://images.unsplash.com/photo-1599809275671-b5942cabc7a2?w=400&h=300&fit=crop"
    },
    buyerId: "u-buyer-1",
    buyer: { name: "John Doe", avatar: "JD" },
    sellerId: "u-seller-1",
    seller: { name: "Jane Smith", avatar: "JS" },
    status: "active",
    lockedPrice: null,
    lockedAt: null,
    history: [
      {
        id: "off-3",
        type: "offer",
        amount: 70000000,
        text: "Offering 7Cr for a quick deal.",
        sender: "buyer",
        status: "pending",
        timestamp: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 300000).toISOString() // 5 mins
      }
    ]
  }
]

// Timer component
const ExpiryTimer = ({ expiresAt, onExpire }: { expiresAt: string, onExpire: () => void }) => {
  const [timeLeft, setTimeLeft] = useState(Math.max(0, new Date(expiresAt).getTime() - Date.now()))

  useEffect(() => {
    if (timeLeft <= 0) return
    const interval = setInterval(() => {
      const remaining = Math.max(0, new Date(expiresAt).getTime() - Date.now())
      setTimeLeft(remaining)
      if (remaining === 0) {
        clearInterval(interval)
        onExpire()
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [expiresAt, onExpire, timeLeft])

  if (timeLeft <= 0) return <span className="text-red-400 font-medium">Expired</span>
  
  const h = Math.floor(timeLeft / 3600000)
  const m = Math.floor((timeLeft % 3600000) / 60000)
  const s = Math.floor((timeLeft % 60000) / 1000)
  const isNearExpiry = timeLeft < 300000 // less than 5 mins

  return (
    <span className={`font-mono font-medium ${isNearExpiry ? 'text-red-400 animate-pulse' : 'text-orange-400'}`}>
      {h > 0 ? `${h}h ` : ''}{m}m {s}s
    </span>
  )
}

export default function BuyerNegotiations() {
  const { toast } = useToast()
  const searchParams = useSearchParams()
  
  // Mock current user ID
  const userId = "u-buyer-1"
  
  const [threads, setThreads] = useState<any[]>([])
  const [activeDealId, setActiveDealId] = useState<string | null>(null)
  
  const { 
    history, 
    notifications,
    isConnected, 
    sendMessage, 
    sendOffer, 
    updateOfferStatus 
  } = useNegotiation(userId, activeDealId)

  // Input states
  const [inputType, setInputType] = useState<"message" | "offer">("message")
  const [inputValue, setInputValue] = useState<string>("")
  const [offerAmount, setOfferAmount] = useState<string>("")
  const [expiryTime, setExpiryTime] = useState<string>("3600")
  
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [history, activeDealId])

  useEffect(() => {
    const syncThreads = () => {
      const storedThreads = getNegotiationThreads().filter((thread) => thread.buyerId === userId)
      setThreads(storedThreads)

      const requestedDealId = searchParams.get("dealId")
      if (requestedDealId && storedThreads.some((thread) => thread.id === requestedDealId)) {
        setActiveDealId(requestedDealId)
        return
      }

      setActiveDealId((current) => {
        if (current && storedThreads.some((thread) => thread.id === current)) return current
        return storedThreads[0]?.id ?? null
      })
    }

    syncThreads()
    window.addEventListener("negotiationThreadsUpdated", syncThreads)
    return () => window.removeEventListener("negotiationThreadsUpdated", syncThreads)
  }, [searchParams, userId])

  const activeThread = threads.find(t => t.id === activeDealId)

  const handleSend = () => {
    if (!activeDealId) return
    if (inputType === "message" && !inputValue.trim()) return
    if (inputType === "offer" && (!offerAmount || isNaN(Number(offerAmount)))) return

    const now = new Date()
    const expiresAt = new Date(now.getTime() + Number(expiryTime) * 1000).toISOString()

    if (inputType === "message") {
      sendMessage(inputValue)
    } else {
      sendOffer(Number(offerAmount), inputValue, expiresAt)
    }

    setInputValue("")
    setOfferAmount("")
    setInputType("message")
    
    toast({
      title: inputType === "offer" ? "Offer Sent" : "Message Sent",
      description: inputType === "offer" ? `Your offer of ₹${offerAmount} has been sent to the seller.` : "",
    })
  }

  const handleAction = (offerId: string, action: "accepted" | "rejected", amount?: number) => {
    const status = action === "accepted" ? "locked" : "rejected";
    updateOfferStatus(offerId, status, amount);
  }

  // Update thread statuses based on history
  useEffect(() => {
    if (history.length > 0 && activeDealId) {
      setThreads(prev => {
        const nextThreads = prev.map(t => {
          if (t.id === activeDealId) {
            const lockedOffer = history.find(h => h.status === 'accepted' || h.status === 'locked')
            return {
              ...t,
              history: history,
              status: lockedOffer ? 'locked' : t.status,
              lockedPrice: lockedOffer ? (lockedOffer.price_offer || lockedOffer.amount) : t.lockedPrice,
              lockedAt: lockedOffer ? (lockedOffer.timestamp || new Date().toISOString()) : t.lockedAt,
            }
          }
          return t
        })
        saveNegotiationThreads(nextThreads)
        return nextThreads
      })
    }
  }, [history, activeDealId])

  return (
    <div className="p-6 fade-in h-[calc(100vh-2rem)] flex flex-col max-w-[1400px] mx-auto">
      <div className="mb-6 shrink-0 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold mb-2 text-white flex items-center gap-3">
            <MessageCircle className="w-8 h-8 text-primary" />
            Active Negotiations
          </h1>
          <p className="text-muted-foreground">Manage your property offers and communicate with sellers directly.</p>
        </div>
      </div>

      <div className="flex-1 min-h-0 bg-background/60 backdrop-blur-xl border border-border/50 rounded-2xl overflow-hidden flex shadow-2xl">
        {/* Left Panel - Deals List */}
        <div className="w-[380px] border-r border-border/50 flex flex-col bg-secondary/10 shrink-0">
          <div className="p-4 border-b border-border/50 bg-secondary/20 shrink-0">
            <h2 className="font-semibold text-white tracking-wide uppercase text-sm">Your Deals</h2>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 p-3">
            {threads.map(thread => {
              const pendingOffers = thread.history.filter((h: any) => h.type === "offer" && h.status === "pending")
              const latestOffer = [...thread.history].reverse().find((h: any) => h.type === "offer")
              const requiresAction = pendingOffers.some((o: any) => o.sender === "seller")
              
              return (
                <button
                  key={thread.id}
                  onClick={() => setActiveDealId(thread.id)}
                  className={`w-full text-left p-4 rounded-xl transition-all duration-300 border ${
                    activeDealId === thread.id 
                      ? "bg-primary/10 border-primary/50 shadow-[0_0_15px_rgba(255,106,0,0.15)] translate-x-1" 
                      : "bg-secondary/20 border-transparent hover:bg-secondary/40 hover:border-white/10"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-white truncate pr-2 text-base">{thread.property.title}</span>
                    {thread.status === "locked" ? (
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/50 shadow-sm"><Lock className="w-3 h-3 mr-1"/>Locked</Badge>
                    ) : requiresAction ? (
                      <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/50 animate-pulse">Action</Badge>
                    ) : (
                      <Badge variant="outline" className="border-white/20 text-muted-foreground">Waiting</Badge>
                    )}
                  </div>
                  <div className="text-lg font-bold text-primary mb-1">
                    {latestOffer ? formatCurrency(latestOffer.amount) : "No offers"}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Seller: {thread.seller.name}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right Panel - Chat/Bidding Area */}
        {activeThread ? (
          <div className="flex-1 flex flex-col bg-card/5 relative">
            {/* Header */}
            <div className="p-4 border-b border-border/50 bg-secondary/30 flex items-center justify-between shrink-0 glass z-10">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img src={activeThread.property.image} alt="Prop" className="w-16 h-16 object-cover rounded-xl border-2 border-primary/20 shadow-lg" />
                  {activeThread.status === "locked" && (
                    <div className="absolute -top-2 -right-2 bg-green-500 p-1 rounded-full shadow-lg border-2 border-background">
                      <Lock className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                <div>
                  <h2 className="font-bold text-white text-xl">{activeThread.property.title}</h2>
                  <div className="text-sm font-semibold opacity-80 mt-1">
                    <span className="text-muted-foreground text-xs uppercase tracking-wider">Listed Price:</span> <span className="text-primary">{activeThread.property.price}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bidding Timeline / Chat */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
              {activeThread.history.map((item: any, idx: number) => {
                const isMe = item.sender === "buyer"
                const senderName = isMe ? "You" : activeThread.seller.name
                const senderAvatar = isMe ? activeThread.buyer.avatar : activeThread.seller.avatar

                if (item.type === "message") {
                  return (
                    <div key={item.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"} fade-in`}>
                      <div className="flex items-center gap-2 mb-1">
                        {!isMe && <Avatar className="w-6 h-6"><AvatarFallback className="text-[10px] bg-secondary text-primary">{senderAvatar}</AvatarFallback></Avatar>}
                        <span className="text-xs font-semibold text-muted-foreground/70">
                          {senderName} • {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                      <div className={`max-w-[65%] px-4 py-2.5 rounded-2xl shadow-sm text-sm ${
                        isMe ? "bg-primary/20 text-white rounded-tr-sm border border-primary/30" : "bg-secondary/50 text-white rounded-tl-sm border border-border/50"
                      }`}>
                        {item.text}
                      </div>
                    </div>
                  )
                }

                // If type === offer
                const isPending = item.status === "pending"
                const isExpired = item.status === "expired"
                const isAccepted = item.status === "accepted"
                const isRejected = item.status === "rejected"
                
                let borderColor = "border-primary/40"
                let bgColor = "bg-primary/10"
                if (isAccepted) { borderColor = "border-green-500/50"; bgColor = "bg-green-500/10" }
                else if (isRejected || isExpired) { borderColor = "border-red-500/30"; bgColor = "bg-red-500/5" }
                else if (!isMe) { borderColor = "border-orange-500/40"; bgColor = "bg-orange-500/10" }

                return (
                  <div key={item.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"} my-4 fade-in`}>
                    <div className="flex items-center gap-2 mb-1">
                      {!isMe && <Avatar className="w-7 h-7"><AvatarFallback className="text-[10px] bg-orange-500/20 text-orange-500">{senderAvatar}</AvatarFallback></Avatar>}
                      <span className="text-xs font-bold text-muted-foreground/80 uppercase tracking-wider">
                        {senderName}'S OFFER • {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                    
                    <div className={`max-w-[75%] p-5 rounded-2xl shadow-lg border-2 ${borderColor} ${bgColor} relative overflow-hidden backdrop-blur-sm ${isMe ? 'rounded-tr-sm' : 'rounded-tl-sm'}`}>
                      {/* Status watermark */}
                      {isAccepted && <div className="absolute -right-4 -bottom-4 opacity-5 pointer-events-none"><CheckCircle2 className="w-32 h-32" /></div>}
                      
                      <div className="flex items-center justify-between mb-3 gap-8">
                        <div>
                          <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Offer Amount</p>
                          <span className="text-3xl font-extrabold text-white">{formatCurrency(item.amount)}</span>
                        </div>
                        <div className="text-right">
                          <Badge className={`px-3 py-1 uppercase text-[10px] font-bold tracking-widest bg-background border ${
                            isAccepted ? "text-green-400 border-green-500/50" :
                            isRejected ? "text-red-400 border-red-500/50" :
                            isExpired ? "text-red-400 border-red-500/50" :
                            isMe ? "text-primary border-primary/50" : "text-orange-400 border-orange-500/50"
                          }`}>
                            {item.status}
                          </Badge>
                          {isPending && item.expiresAt && (
                           <div className="mt-2 text-xs flex items-center justify-end gap-1 font-medium bg-background px-2 py-1 rounded-md border border-border/50">
                             <Clock className="w-3 h-3 text-muted-foreground" />
                             <ExpiryTimer expiresAt={item.expiresAt} onExpire={() => {}} />
                           </div>
                          )}
                        </div>
                      </div>

                      {item.text && (
                        <div className="mb-4 bg-background/40 p-3 rounded-xl border border-white/5">
                          <p className="text-sm opacity-90 leading-relaxed text-white">"{item.text}"</p>
                        </div>
                      )}

                      {/* Action buttons if pending and not my offer */}
                      {!isMe && isPending && (
                        <div className="flex items-center gap-3 pt-4 border-t border-white/10 mt-2">
                          <Button 
                            className="bg-green-500 hover:bg-green-600 text-white shadow-[0_0_15px_rgba(34,197,94,0.3)] transition-all flex-1"
                            onClick={() => handleAction(item.id, "accepted", item.amount)}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-2" /> Accept Deal
                          </Button>
                          <Button 
                            variant="outline" 
                            className="border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/50 transition-all"
                            onClick={() => handleAction(item.id, "rejected")}
                          >
                            <XCircle className="w-4 h-4 mr-2" /> Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}

              {activeThread.status === "locked" && (
                <div className="flex flex-col items-center justify-center py-10 mt-8 mb-4 fade-in bg-green-500/10 border border-green-500/20 rounded-2xl">
                  <div className="bg-green-500 p-4 rounded-full mb-4 shadow-[0_0_30px_rgba(34,197,94,0.4)]">
                    <Lock className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="font-extrabold text-2xl text-white mb-2 tracking-tight">Deal Locked</h3>
                  <p className="text-lg text-green-400 font-bold mb-1">{formatCurrency(activeThread.lockedPrice)}</p>
                  <p className="text-sm text-muted-foreground mb-6">Negotiation closed on {new Date(activeThread.lockedAt).toLocaleDateString()}</p>
                  <Button className="bg-white text-green-900 hover:bg-gray-100 px-8 rounded-full font-bold shadow-lg">
                    Proceed to Payment
                  </Button>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Area */}
            {activeThread.status === "active" && (
              <div className="p-4 border-t border-border/50 bg-secondary/20 shrink-0 backdrop-blur-xl">
                <div className="flex items-center gap-4 mb-3">
                  <button 
                    onClick={() => setInputType("message")}
                    className={`text-sm font-bold uppercase tracking-wider px-4 py-1.5 rounded-full transition-all ${inputType === "message" ? "bg-primary/20 text-primary border border-primary/30" : "text-muted-foreground hover:text-white"}`}
                  >
                    Message
                  </button>
                  <button 
                    onClick={() => setInputType("offer")}
                    className={`text-sm font-bold uppercase tracking-wider px-4 py-1.5 rounded-full transition-all ${inputType === "offer" ? "bg-orange-500/20 text-orange-500 border border-orange-500/30" : "text-muted-foreground hover:text-white"}`}
                  >
                    Make Offer
                  </button>
                </div>

                <div className="flex gap-4 items-end">
                  <div className="flex-1 space-y-3 relative">
                    {inputType === "offer" && (
                      <div className="flex gap-3 fade-in">
                        <div className="relative flex-1 group">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">₹</span>
                          <Input 
                            placeholder="Enter amount..." 
                            className="pl-8 bg-background/80 border-border/50 focus:border-orange-500 focus:shadow-[0_0_15px_rgba(249,115,22,0.2)] rounded-xl h-12 text-lg font-bold"
                            value={offerAmount}
                            onChange={(e) => setOfferAmount(e.target.value.replace(/[^0-9]/g, ''))}
                          />
                        </div>
                        <div className="w-40">
                          <Select value={expiryTime} onValueChange={setExpiryTime}>
                            <SelectTrigger className="bg-background/80 border-border/50 h-12 rounded-xl text-white font-medium">
                              <SelectValue placeholder="Expiry" />
                            </SelectTrigger>
                            <SelectContent className="bg-background border-border/50">
                              <SelectItem value="300">5 Mins</SelectItem>
                              <SelectItem value="3600">1 Hour</SelectItem>
                              <SelectItem value="86400">24 Hours</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}
                    <Input 
                      placeholder={inputType === "offer" ? "Add conditions or terms..." : "Type your message..."}
                      className="bg-background/80 border-border/50 focus:border-primary focus:orange-glow-sm rounded-xl h-12"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSend()
                      }}
                    />
                  </div>
                  <Button 
                    className={`h-12 w-16 md:w-32 rounded-xl transition-all shadow-lg group ${inputType === "offer" ? "bg-orange-600 hover:bg-orange-500" : "gradient-primary hover:opacity-90"}`}
                    onClick={handleSend}
                    disabled={inputType === "offer" && !offerAmount}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                      <span className="hidden md:inline font-bold">{inputType === "offer" ? "Offer" : "Send"}</span>
                    </span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-card/5 border-l border-white/5">
            <div className="w-32 h-32 bg-secondary/30 rounded-full flex items-center justify-center mb-6 shadow-inner relative">
              <MessageCircle className="w-12 h-12 text-muted-foreground/30" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Deal Selected</h3>
            <p className="text-muted-foreground max-w-sm text-center">Select a property negotiation from the sidebar to view chat history and place new offers.</p>
          </div>
        )}
      </div>
    </div>
  )
}
