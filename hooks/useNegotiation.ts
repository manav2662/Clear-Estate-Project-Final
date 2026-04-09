import { useEffect, useState, useCallback } from 'react';
import { socketService } from '@/services/socket';
import { useToast } from '@/components/ui/use-toast';

const API_BASE = 'http://localhost:3002/api';

const tryFetch = async (url: string, options?: RequestInit) => {
  try {
    const res = await fetch(url, options);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
};

export const useNegotiation = (userId: string, dealId: string | null) => {
  const [history, setHistory] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [roles, setRoles] = useState<{ buyerId: string; sellerId: string } | null>(null);
  const { toast } = useToast();

  const normalizeHistoryItem = useCallback(
    (item: any) => {
      const buyerId = roles?.buyerId || 'u-buyer-1';
      const sellerId = roles?.sellerId || 'u-seller-1';
      const senderId = item.sender_id || item.senderId;
      const isOffer =
        item.type === 'offer' ||
        item.amount !== undefined ||
        item.price_offer !== undefined ||
        item.priceOffer !== undefined;
      const amount = item.amount ?? item.price_offer ?? item.priceOffer;

      return {
        ...item,
        id: item.id || item._id || `evt-${Date.now()}`,
        deal_id: item.deal_id || item.dealId || dealId,
        type: isOffer ? 'offer' : 'message',
        text: item.text || item.message || '',
        amount,
        price_offer: amount,
        timestamp: item.timestamp || item.createdAt || new Date().toISOString(),
        sender:
          item.sender ||
          (senderId === buyerId ? 'buyer' : senderId === sellerId ? 'seller' : senderId === userId ? 'buyer' : 'seller'),
        sender_id: senderId,
        status: item.status || (isOffer ? 'pending' : undefined),
        expiresAt: item.expiresAt || undefined,
      };
    },
    [dealId, roles, userId]
  );

  const fetchHistory = useCallback(async () => {
    if (!dealId) return;
    const data = await tryFetch(`${API_BASE}/deals/${dealId}/conversation`);
    if (Array.isArray(data)) {
      setHistory(data.map(normalizeHistoryItem));
    }
  }, [dealId, normalizeHistoryItem]);

  const fetchNotifications = useCallback(async () => {
    if (!userId) return;
    const data = await tryFetch(`${API_BASE}/notifications/${userId}`);
    if (data) setNotifications(data);
  }, [userId]);

  useEffect(() => {
    if (!userId) return;

    let socket: ReturnType<typeof socketService.connect>;
    try {
      socket = socketService.connect(userId);
    } catch {
      console.warn('Socket unavailable, running in local-only mode.');
      return;
    }

    socket.on('connect', () => {
      setIsConnected(true);
      fetchNotifications();
    });

    socket.on('connect_error', () => {
      setIsConnected(false);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('history', (data: { history: any[]; buyerId: string; sellerId: string }) => {
      setRoles({ buyerId: data.buyerId, sellerId: data.sellerId });
      setHistory((data.history || []).map(normalizeHistoryItem));
    });

    socket.on('receive_message', (message: any) => {
      const normalized = normalizeHistoryItem(message);
      if (normalized.deal_id === dealId) {
        setHistory((prev) => {
          const exists = prev.some((item) => item.id === normalized.id);
          return exists ? prev : [...prev, normalized];
        });
      }
    });

    socket.on('receive_offer', (offer: any) => {
      const normalized = normalizeHistoryItem(offer);
      if (normalized.deal_id === dealId) {
        setHistory((prev) => {
          const exists = prev.some((item) => item.id === normalized.id);
          return exists ? prev : [...prev, normalized];
        });
      }
    });

    socket.on('deal_status_updated', (deal: any) => {
      if (deal.id === dealId) {
        fetchHistory();
      }
    });

    socket.on('offer_status_updated', ({ dealId: updatedDealId, offerId, status, price }: any) => {
      if (updatedDealId !== dealId) return;

      setHistory((prev) =>
        prev.map((item) => {
          if (item.type !== 'offer') return item;
          if (item.id === offerId) {
            return { ...item, status: status === 'locked' ? 'accepted' : 'rejected' };
          }
          if (status === 'locked' && item.status === 'pending') {
            return { ...item, status: 'countered' };
          }
          return item;
        })
      );
    });

    socket.on('deal_locked', (result: any) => {
      if (result.id === dealId) {
        toast({
          title: 'Deal Locked',
          description: 'The negotiation has been finalized.',
        });
        fetchHistory();
      }
    });

    socket.on('notification', (notif: any) => {
      setNotifications((prev) => [notif, ...prev]);
      toast({
        title: 'New Notification',
        description: notif.text,
      });
    });

    socket.on('error', (msg: string) => {
      toast({
        title: 'Error',
        description: msg,
        variant: 'destructive',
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
      socket.off('offer_status_updated');
      socket.off('deal_locked');
      socket.off('notification');
      socket.off('error');
    };
  }, [userId, dealId, toast, fetchHistory, fetchNotifications, normalizeHistoryItem]);

  useEffect(() => {
    if (dealId && isConnected) {
      socketService.getSocket()?.emit('join_room', { dealId, userId });
      fetchHistory();
    }
  }, [dealId, isConnected, userId, fetchHistory]);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!dealId || !text.trim()) return;

      const localMsg = normalizeHistoryItem({
        id: `local-${Date.now()}`,
        deal_id: dealId,
        sender_id: userId,
        message: text,
        type: 'message',
        timestamp: new Date().toISOString(),
      });
      setHistory((prev) => [...prev, localMsg]);

      tryFetch(`${API_BASE}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealId, senderId: userId, text }),
      });

      socketService.getSocket()?.emit('send_message', { dealId, text });
    },
    [dealId, userId, normalizeHistoryItem]
  );

  const sendOffer = useCallback(
    async (amount: number, text: string, expiresAt: string) => {
      if (!dealId) return;

      const localOffer = normalizeHistoryItem({
        id: `local-${Date.now()}`,
        deal_id: dealId,
        sender_id: userId,
        message: text,
        type: 'offer',
        priceOffer: amount,
        expiresAt,
        status: 'pending',
        timestamp: new Date().toISOString(),
      });
      setHistory((prev) => [...prev, localOffer]);

      tryFetch(`${API_BASE}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealId, senderId: userId, text, priceOffer: amount, expiresAt }),
      });

      socketService.getSocket()?.emit('send_offer', { dealId, amount, text, expiresAt });
    },
    [dealId, userId, normalizeHistoryItem]
  );

  const updateOfferStatus = useCallback(
    async (offerId: string, status: 'locked' | 'rejected', price?: number) => {
      if (!dealId) return;

      setHistory((prev) =>
        prev.map((item) => {
          if (item.type !== 'offer') return item;
          if (item.id === offerId) {
            return { ...item, status: status === 'locked' ? 'accepted' : 'rejected' };
          }
          if (status === 'locked' && item.status === 'pending') {
            return { ...item, status: 'countered' };
          }
          return item;
        })
      );

      tryFetch(`${API_BASE}/deals/${dealId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, price, offerId }),
      });

      socketService.getSocket()?.emit('update_offer_status', { dealId, offerId, status, price });
    },
    [dealId]
  );

  return {
    history,
    notifications,
    isConnected,
    sendMessage,
    sendOffer,
    updateOfferStatus,
  };
};
