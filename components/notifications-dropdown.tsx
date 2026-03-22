"use client"

import { useState, useEffect } from "react"
import { Bell, Check, MessageCircle, DollarSign, Info, Trash2 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"

interface Notification {
  _id: string;
  text: string;
  type: 'message' | 'offer' | 'deal_update';
  isRead: boolean;
  createdAt: string;
}

export function NotificationDropdown({ userId }: { userId: string }) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNotifications()
    // Poll for new notifications every 30 seconds as a fallback to sockets
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [userId])

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`http://localhost:3002/api/notifications/${userId}`)
      if (!res.ok) throw new Error("Server error")
      const data = await res.json()
      setNotifications(data)
    } catch (error) {
      // Backend unavailable — silently fail, show empty bell
      console.warn("Notifications unavailable.")
      setNotifications([])
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id: string) => {
    // In a real app, you'd have an API for this
    // For now, we update local state and assume a mock API
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n))
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className={`relative p-3 rounded-xl bg-secondary/50 border border-border/50 hover:border-primary/50 transition-all duration-200 hover:orange-glow-sm ${unreadCount > 0 ? "animate-pulse border-primary/50 shadow-[0_0_15px_rgba(255,106,0,0.2)]" : ""}`}>
          <Bell className={`w-5 h-5 ${unreadCount > 0 ? "text-primary" : "text-gray-400"}`} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-background">
              {unreadCount}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[380px] glass border-border/50 p-0 shadow-2xl overflow-hidden rounded-2xl">
        <div className="p-4 border-b border-border/50 flex items-center justify-between bg-white/[0.02]">
          <h3 className="font-bold text-white text-sm uppercase tracking-widest">Notifications</h3>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllAsRead}
              className="text-[10px] uppercase font-bold text-primary hover:text-accent hover:bg-transparent p-0 h-auto"
            >
              Mark all as read
            </Button>
          )}
        </div>
        <ScrollArea className="h-[400px]">
          {notifications.length > 0 ? (
            <div className="flex flex-col">
              {notifications.map((notif, index) => (
                <div
                  key={notif._id || (notif as any).id || index}
                  onClick={() => markAsRead(notif._id || (notif as any).id)}
                  className={`p-4 border-b border-border/30 cursor-pointer transition-all hover:bg-white/[0.03] relative ${!(notif.isRead || (notif as any).read) ? "bg-primary/[0.03]" : ""}`}
                >
                  {!(notif.isRead || (notif as any).read) && (
                    <div className="absolute left-1 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full" />
                  )}
                  <div className="flex gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${notif.type === 'offer' ? "bg-orange-500/20 text-orange-500" :
                      notif.type === 'message' ? "bg-blue-500/20 text-blue-500" :
                        "bg-green-500/20 text-green-500"
                      }`}>
                      {notif.type === 'offer' ? <DollarSign className="w-5 h-5" /> :
                        notif.type === 'message' ? <MessageCircle className="w-5 h-5" /> :
                          <Info className="w-5 h-5" />}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm leading-relaxed ${!(notif.isRead || (notif as any).read) ? "text-white font-semibold" : "text-muted-foreground"}`}>
                        {notif.text}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-2 font-medium uppercase tracking-tighter">
                        {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {notif.type.replace('_', ' ')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Bell className="w-12 h-12 text-muted-foreground/20 mb-4" />
              <p className="text-muted-foreground font-medium">No new notifications</p>
            </div>
          )}
        </ScrollArea>
        <div className="p-3 border-t border-border/50 text-center bg-white/[0.01]">
          <Button variant="ghost" className="w-full text-xs text-muted-foreground hover:text-white hover:bg-white/5 py-1 h-auto font-bold tracking-tight">
            VIEW ALL ACTIVITY
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
