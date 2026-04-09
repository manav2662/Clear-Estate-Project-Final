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

  if (timeLeft <= 0) return <span className="text-red-400 font-medium tracking-wider">EXPIRED</span>
  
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

export default function SellerNegotiations() {
  const { toast } = useToast()
  const searchParams = useSearchParams()
  
  // Mock current user ID
  const userId = "u-seller-1"
  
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
      const storedThreads = getNegotiationThreads().filter((thread) => thread.sellerId === userId)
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
      title: inputType === "offer" ? "Counter Offer Sent" : "Message Sent",
      description: inputType === "offer" ? `Your offer of ₹${offerAmount} has been sent to the buyer.` : "",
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
      <div className="mb-6 shrink-0">
        <h1 className="text-3xl font-extrabold mb-2 text-white flex items-center gap-3">
          <MessageCircle className="w-8 h-8 text-primary" />
          Inbox & Negotiations
        </h1>
        <p className="text-muted-foreground">Manage buyer inquiries, negotiate effectively, and securely lock deals.</p>
      </div>

      <div className="flex-1 min-h-0 bg-background/60 backdrop-blur-xl border border-border/50 rounded-2xl overflow-hidden flex shadow-2xl">
        {/* Left Panel - Deals List */}
        <div className="w-[380px] border-r border-border/50 flex flex-col bg-secondary/10 shrink-0">
          <div className="p-4 border-b border-border/50 bg-secondary/20 shrink-0 flex justify-between items-center">
            <h2 className="font-semibold text-white tracking-wide uppercase text-sm">Active Threads</h2>
            <Badge className="bg-primary/20 text-primary border-primary/50">{threads.length}</Badge>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 p-3">
            {threads.map(thread => {
              const pendingOffers = thread.history.filter((h: any) => h.type === "offer" && h.status === "pending")
              const latestOffer = [...thread.history].reverse().find((h: any) => h.type === "offer")
              const requiresAction = pendingOffers.some((o: any) => o.sender === "buyer")
              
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
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <span className="font-bold text-white truncate pr-2 text-base leading-tight">{thread.property.title}</span>
                    {thread.status === "locked" ? (
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/50 shadow-sm shrink-0"><Lock className="w-3 h-3 mr-1"/>Closed</Badge>
                    ) : requiresAction ? (
                      <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/50 animate-pulse shrink-0">Action</Badge>
                    ) : (
                      <Badge variant="outline" className="border-white/20 text-muted-foreground shrink-0">Waiting</Badge>
                    )}
                  </div>
                  <div className="text-lg font-bold text-primary mb-1">
                    {latestOffer ? formatCurrency(latestOffer.amount) : "No offers"}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium bg-black/20 p-2 rounded-lg mt-2">
                    <Avatar className="w-5 h-5"><AvatarFallback className="text-[8px] bg-secondary text-white">{thread.buyer.avatar}</AvatarFallback></Avatar>
                    <span className="truncate">Buyer: {thread.buyer.name}</span>
                  </div>
                </button>
              )
            })}
            {threads.length === 0 && (
              <div className="p-8 pb-10 text-center text-muted-foreground flex flex-col items-center">
                <MessageCircle className="w-12 h-12 mb-3 opacity-20" />
                <p>No active messages.</p>
              </div>
            )}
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
                    <div className="absolute -top-2 -right-2 bg-green-500 p-1.5 rounded-full shadow-[0_0_15px_rgba(34,197,94,0.5)] border-2 border-background">
                      <Lock className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                <div>
                  <h2 className="font-bold text-white text-xl">{activeThread.property.title}</h2>
                  <div className="flex items-center gap-3 mt-1 text-sm">
                    <span className="text-muted-foreground uppercase text-[10px] font-bold tracking-widest">Listing Price:</span>
                    <span className="text-primary font-bold">{activeThread.property.price}</span>
                  </div>
                </div>
              </div>
              <div className="hidden lg:flex items-center gap-3 bg-secondary/40 px-4 py-2 rounded-xl border border-white/5">
                <Avatar className="w-8 h-8 border border-white/10"><AvatarFallback className="text-xs bg-secondary text-primary">{activeThread.buyer.avatar}</AvatarFallback></Avatar>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white leading-none">{activeThread.buyer.name}</span>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">Potential Buyer</span>
                </div>
              </div>
            </div>

            {/* Bidding Timeline / Chat */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
              {activeThread.history.map((item: any, idx: number) => {
                const isMe = item.sender === "seller"
                const senderName = isMe ? "You" : activeThread.buyer.name
                const senderAvatar = isMe ? activeThread.seller.avatar : activeThread.buyer.avatar

                if (item.type === "message") {
                  return (
                    <div key={item.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"} fade-in`}>
                      <div className="flex items-center gap-2 mb-1">
                        {!isMe && <Avatar className="w-6 h-6"><AvatarFallback className="text-[10px] bg-secondary text-primary">{senderAvatar}</AvatarFallback></Avatar>}
                        <span className="text-xs font-semibold text-muted-foreground/70">
                          {senderName} • {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                      <div className={`max-w-[70%] px-4 py-3 rounded-2xl shadow-sm text-sm ${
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
                else if (!isMe) { borderColor = "border-emerald-500/40"; bgColor = "bg-emerald-500/10" }

                return (
                  <div key={item.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"} my-6 fade-in`}>
                    <div className="flex items-center gap-2 mb-1">
                      {!isMe && <Avatar className="w-7 h-7 ring-2 ring-emerald-500/30"><AvatarFallback className="text-[10px] bg-emerald-500/20 text-emerald-500">{senderAvatar}</AvatarFallback></Avatar>}
                      <span className="text-xs font-bold text-muted-foreground/80 uppercase tracking-wider">
                        {isMe ? "YOUR OFFER" : "BUYER OFFER"} • {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                    
                    <div className={`w-full max-w-sm lg:max-w-md p-6 rounded-2xl shadow-xl border-2 ${borderColor} ${bgColor} relative overflow-hidden backdrop-blur-sm ${isMe ? 'rounded-tr-sm' : 'rounded-tl-sm'}`}>
                      {/* Status watermark */}
                      {isAccepted && <div className="absolute -right-4 -bottom-4 opacity-10 pointer-events-none"><CheckCircle2 className="w-32 h-32 text-green-500" /></div>}
                      {isRejected && <div className="absolute -right-4 -bottom-4 opacity-5 pointer-events-none"><XCircle className="w-32 h-32 text-red-500" /></div>}
                      
                      <div className="flex items-start justify-between mb-4 gap-4">
                        <div>
                          <p className={`text-[10px] uppercase font-bold tracking-widest mb-1 ${isMe ? 'text-primary' : 'text-emerald-400'}`}>Amount Proposed</p>
                          <span className="text-3xl font-extrabold text-white tracking-tight">{formatCurrency(item.amount)}</span>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge className={`px-3 py-1 uppercase text-[10px] font-extrabold tracking-widest bg-background border ${
                            isAccepted ? "text-green-400 border-green-500/50" :
                            isRejected ? "text-red-400 border-red-500/50" :
                            isExpired ? "text-red-400 border-red-500/50 text-xs" :
                            isMe ? "text-primary border-primary/50" : "text-emerald-400 border-emerald-500/50"
                          }`}>
                            {item.status}
                          </Badge>
                          {isPending && item.expiresAt && (
                           <div className="text-xs flex items-center justify-end gap-1.5 font-bold bg-background/80 px-2 py-1.5 rounded-md border border-border/50 shadow-inner">
                             <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                             <ExpiryTimer expiresAt={item.expiresAt} onExpire={() => {}} />
                           </div>
                          )}
                        </div>
                      </div>

                      {item.text && (
                        <div className="mb-4 bg-background/60 p-4 rounded-xl border border-white/10 shadow-inner">
                          <p className="text-sm opacity-90 leading-relaxed text-white">"{item.text}"</p>
                        </div>
                      )}

                      {/* Action buttons if pending and not my offer */}
                      {!isMe && isPending && (
                        <div className="flex items-center gap-3 pt-5 border-t border-white/10 mt-2">
                          <Button 
                            className="bg-green-500 hover:bg-green-600 text-white shadow-[0_0_15px_rgba(34,197,94,0.3)] transition-all flex-[2] font-bold text-sm h-11"
                            onClick={() => handleAction(item.id, "accepted", item.amount)}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-2" /> Accept Offer
                          </Button>
                          <Button 
                            variant="outline" 
                            className="border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/50 transition-all flex-1 font-bold text-sm h-11"
                            onClick={() => handleAction(item.id, "rejected")}
                          >
                            <XCircle className="w-4 h-4 mr-2" /> Pass
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}

              {activeThread.status === "locked" && (
                <div className="flex flex-col items-center justify-center p-8 mt-10 mb-4 fade-in bg-gradient-to-b from-green-500/10 to-transparent border border-green-500/20 rounded-3xl relative overflow-hidden">
                  <div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay"></div>
                  <div className="bg-green-500/20 p-4 rounded-full mb-4 border border-green-500/30 relative z-10">
                    <CheckCircle2 className="w-12 h-12 text-green-500 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
                  </div>
                  <h3 className="font-extrabold text-3xl text-white mb-2 tracking-tight relative z-10">Deal Successfully Locked!</h3>
                  <div className="flex items-center gap-4 bg-background/50 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/5 my-4 relative z-10">
                    <div className="text-center border-r border-white/10 pr-4">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">Final Agreed Price</p>
                      <p className="text-2xl text-green-400 font-extrabold">{formatCurrency(activeThread.lockedPrice)}</p>
                    </div>
                    <div className="text-center pl-2">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">Contract ID</p>
                      <p className="text-lg text-white font-mono opacity-80">#{activeThread.id.replace('neg-', 'CE')}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground relative z-10">Both parties have reached a binding agreement.</p>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Area */}
            {activeThread.status === "active" && (
              <div className="p-4 border-t border-border/50 bg-secondary/20 shrink-0 backdrop-blur-xl">
                <div className="flex gap-2 items-center mb-3">
                  <Button 
                    variant="ghost"
                    onClick={() => setInputType("message")}
                    className={`text-xs font-bold uppercase tracking-wider px-5 py-2 rounded-full transition-all h-8 ${inputType === "message" ? "bg-primary text-white shadow-[0_0_10px_rgba(255,106,0,0.3)] hover:bg-primary/90" : "bg-transparent text-muted-foreground hover:bg-secondary/50 hover:text-white"}`}
                  >
                    Reply Message
                  </Button>
                  <Button 
                    variant="ghost"
                    onClick={() => setInputType("offer")}
                    className={`text-xs font-bold uppercase tracking-wider px-5 py-2 rounded-full transition-all h-8 ${inputType === "offer" ? "bg-orange-600 text-white shadow-[0_0_10px_rgba(234,88,12,0.3)] hover:bg-orange-500" : "bg-transparent text-muted-foreground hover:bg-secondary/50 hover:text-white"}`}
                  >
                    Send Counter-Offer
                  </Button>
                </div>

                <div className="flex gap-3 items-end">
                  <div className="flex-1 space-y-3 relative">
                    {inputType === "offer" && (
                      <div className="flex gap-3 fade-in">
                        <div className="relative flex-1 group">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">₹</span>
                          <Input 
                            placeholder="Counter Amount..." 
                            className="pl-8 bg-background border-border/50 focus:border-orange-500 focus:shadow-[0_0_15px_rgba(249,115,22,0.2)] rounded-xl h-12 text-lg font-bold"
                            value={offerAmount}
                            onChange={(e) => setOfferAmount(e.target.value.replace(/[^0-9]/g, ''))}
                          />
                        </div>
                        <div className="w-1/3 min-w-[120px]">
                          <Select value={expiryTime} onValueChange={setExpiryTime}>
                            <SelectTrigger className="bg-background border-border/50 h-12 rounded-xl text-white font-medium focus:ring-orange-500">
                              <SelectValue placeholder="Expiry" />
                            </SelectTrigger>
                            <SelectContent className="bg-background border-border/50">
                              <SelectItem value="300">5 Mins</SelectItem>
                              <SelectItem value="3600">1 Hour</SelectItem>
                              <SelectItem value="43200">12 Hours</SelectItem>
                              <SelectItem value="86400">24 Hours</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}
                    <Input 
                      placeholder={inputType === "offer" ? "Add terms or reasoning (optional)..." : "Type your message..."}
                      className="bg-background border-border/50 focus:border-primary focus:orange-glow-sm rounded-xl h-12 px-4 shadow-inner"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleSend() }}
                    />
                  </div>
                  <Button 
                    className={`h-12 w-14 md:w-32 rounded-xl transition-all shadow-lg group border-none ${inputType === "offer" ? "bg-orange-600 hover:bg-orange-500 text-white" : "gradient-primary hover:opacity-90 text-white"}`}
                    onClick={handleSend}
                    disabled={inputType === "offer" && !offerAmount}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform drop-shadow-md" />
                      <span className="hidden md:inline font-bold uppercase tracking-wider text-xs">{inputType === "offer" ? "Counter" : "Send"}</span>
                    </span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-card/5 border-l border-white/5 relative overflow-hidden">
            <div className="w-32 h-32 bg-secondary/30 rounded-full flex items-center justify-center mb-6 shadow-inner relative">
              <MessageCircle className="w-12 h-12 text-muted-foreground/30" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2 z-10">Select a Thread</h3>
            <p className="text-muted-foreground max-w-sm text-center z-10">Choose an active inquiry from the left to read messages and negotiate with the buyer.</p>
          </div>
        )}
      </div>
    </div>
  )
}
