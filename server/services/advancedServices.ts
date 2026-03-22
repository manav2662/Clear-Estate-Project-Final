import { Deal, Notification, Message } from '../models/negotiationModels';

export const notificationService = {
  async addNotification(userId: string, text: string, type: 'deal_update' | 'offer' | 'message') {
    const notif = new Notification({
      user_id: userId,
      type,
      text,
      isRead: false
    });
    return await notif.save();
  },

  async getUnreadCount(userId: string) {
    return await Notification.countDocuments({ user_id: userId, isRead: false });
  }
};

export const analyticsService = {
  async getNegotiationStats() {
    const totalOffers = await Message.countDocuments({ price_offer: { $exists: true } });
    
    // Simple mock logic for complex SQL calculations in MongoDB
    // In production, use aggregation pipeline
    const lockedDeals = await Deal.find({ status: 'locked' });
    
    let avgDuration = 0;
    if (lockedDeals.length > 0) {
      const durations = lockedDeals.map(d => {
        const start = d.createdAt as Date;
        const end = d.lockedAt as Date || new Date();
        return (end.getTime() - start.getTime()) / (1000 * 60); // minutes
      });
      avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
    }

    return {
      totalOffers,
      avgNegotiationDurationMinutes: Math.round(avgDuration),
      avgPriceReduction: 0 // Placeholder for now
    };
  }
};
