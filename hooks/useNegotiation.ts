import { useEffect, useState, useCallback, useRef } from 'react';
import { socketService } from '@/services/socket';
import { useToast } from '@/components/ui/use-toast';

const API_BASE = 'http://localhost:3001/api';

// Helper: attempt a fetch, return null if it fails (backend offline)
const tryFetch = async (url: string, options?: RequestInit) => {
  try {
    const res = await fetch(url, options);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null; // Backend offline â€” degrade gracefully
  }
};

export const useNegotiation = (userId: string, dealId: string | null) => {
  const [history, setHistory] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [roles, setRoles] = useState<{ buyerId: string, sellerId: string } | null>(null);
  const { toast } = useToast();
  // Track if socket is working (if not, we use local-only mode)
  const socketWorking = useRef(false);

  const fetchHistory = useCallback(async () => {
    if (!dealId) return;
    const data = await tryFetch(`${API_BASE}/deals/${dealId}/conversation`);
    if (data) setHistory(data);
  }, [dealId]);

  const fetchNotifications = useCallback(async () => {
    if (!userId) return;
    const data = await tryFetch(`${API_BASE}/notifications/${userId}`);
    if (data) setNotifications(data);
  }, [userId]);

  // â”€â”€â”€â”€â”€ Socket Setup â”€â”€â”€â”€â”€
  useEffect(() => {
    if (!userId) return;

    let socket: ReturnType<typeof socketService.connect>;
    try {
      socket = socketService.connect(userId);
    } catch {
      console.warn('Socket unavailable â€” running in local-only mode.');
      return;
    }

    socket.on('connect', () => {
      socketWorking.current = true;
      setIsConnected(true);
      fetchNotifications();
    });

    socket.on('connect_error', () => {
      socketWorking.current = false;
      setIsConnected(false);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('history', (data: { history: any[], buyerId: string, sellerId: string }) => {
      setRoles({ buyerId: data.buyerId, sellerId: data.sellerId });
      setHistory(data.history);
    });

    socket.on('receive_message', (message: any) => {
      if (message.deal_id === dealId) {
        setHistory(prev => {
          // Avoid duplicates â€” check by id or timestamp
          const exists = prev.some(m => m.id === message.id);
          return exists ? prev : [...prev, message];
        });
      }
    });

    socket.on('receive_offer', (offer: any) => {
      if (offer.deal_id === dealId) {
        setHistory(prev => [...prev, offer]);
      }
    });

    socket.on('deal_status_updated', (deal: any) => {
      if (deal.id === dealId) {
        // Trigger a re-fetch so latest state is shown
        fetchHistory();
      }
    });

    socket.on('deal_locked', (result: any) => {
      if (result.id === dealId) {
        toast({
          title: "ðŸ·ï¸ Deal Locked!",
          description: `The negotiation has been finalized.`,
        });
        fetchHistory();
      }
    });

    socket.on('notification', (notif: any) => {
      setNotifications(prev => [notif, ...prev]);
      toast({
        title: "New Notification",
        description: notif.text,
      });
    });

    socket.on('error', (msg: string) => {
      toast({
        title: "Error",
        description: msg,
        variant: "destructive",
      });
    });

    return () => {
      socket.off('connect');
      socket.off('connect_error');
      socket.off('disconnect');
      socket.off('history');
      socket.off('receive_message');
      socket.off('receive_offer');
      socket.off('deal_status_updated');
      socket.off('deal_locked');
      socket.off('notification');
      socket.off('error');
    };
  }, [userId, dealId, toast, fetchHistory, fetchNotifications]);

  // Join room when dealId changes
  useEffect(() => {
    if (dealId && isConnected) {
      socketService.getSocket()?.emit('join_room', { dealId, userId });
      fetchHistory();
    }
  }, [dealId, isConnected, userId, fetchHistory]);

  // â”€â”€â”€â”€â”€ Actions â”€â”€â”€â”€â”€

  const sendMessage = useCallback(async (text: string) => {
    if (!dealId || !text.trim()) return;

    // 1. Add to local UI immediately (optimistic update â€” no waiting for server)
    const localMsg = {
      id: `local-${Date.now()}`,
      deal_id: dealId,
      sender_id: userId,
      text,
      type: 'message',
      timestamp: new Date().toISOString(),
    };
    setHistory(prev => [...prev, localMsg]);

    // 2. Try to persist via REST (fire and forget â€” don't block UI)
    tryFetch(`${API_BASE}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealId, senderId: userId, text })
    });

    // 3. Emit via socket for real-time broadcast to the other party
    socketService.getSocket()?.emit('send_message', { dealId, text });
  }, [dealId, userId]);

  const sendOffer = useCallback(async (amount: number, text: string, expiresAt: string) => {
    if (!dealId) return;

    // 1. Optimistic update
    const localOffer = {
      id: `local-${Date.now()}`,
      deal_id: dealId,
      sender_id: userId,
      text,
      type: 'offer',
      priceOffer: amount,
      expiresAt,
      status: 'pending',
      timestamp: new Date().toISOString(),
    };
    setHistory(prev => [...prev, localOffer]);

    // 2. Persist in background
    tryFetch(`${API_BASE}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealId, senderId: userId, text, priceOffer: amount, expiresAt })
    });

    // 3. Broadcast via socket
    socketService.getSocket()?.emit('send_offer', { dealId, amount, text, expiresAt });
  }, [dealId, userId]);

  const updateOfferStatus = useCallback(async (status: 'locked' | 'rejected', price?: number) => {
    if (!dealId) return;

    // 1. Fire to backend in background (don't block UI)  
    tryFetch(`${API_BASE}/deals/${dealId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, price })
    });

    // 2. Broadcast via socket
    socketService.getSocket()?.emit('update_offer_status', { dealId, status, price });
  }, [dealId]);

  return {
    history,
    notifications,
    isConnected,
    sendMessage,
    sendOffer,
    updateOfferStatus
  };
};
