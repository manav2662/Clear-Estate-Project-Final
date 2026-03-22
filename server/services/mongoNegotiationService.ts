import { User, Deal, Message, Notification } from '../models/negotiationModels';
import { v4 as uuidv4 } from 'uuid';
import { isMongoConnected } from '../lib/mongoDb';

const MOCK_NOTIFICATIONS = [
  { _id: "n-1", id: "n-1", type: "offer", text: "New offer of ₹1,02,00,000 for Modern Luxury Villa", isRead: false, createdAt: new Date() },
  { _id: "n-2", id: "n-2", type: "message", text: "New message from Buyer regarding Heritage Estate", isRead: true, createdAt: new Date(Date.now() - 3600000) }
];

const MOCK_MESSAGES = [
  { id: "m-1", sender_id: "u-buyer-1", receiver_id: "u-seller-1", message: "Is this still available?", createdAt: new Date(Date.now() - 7200000) },
  { id: "m-2", sender_id: "u-seller-1", receiver_id: "u-buyer-1", message: "Yes, it is!", createdAt: new Date(Date.now() - 7000000) }
];

export const mongoNegotiationService = {
  async getNegotiationById(dealId: string) {
    if (!isMongoConnected) return { 
      id: dealId, 
      buyer_id: 'u-buyer-1', 
      seller_id: 'u-seller-1', 
      current_price: 100000, 
      status: 'active' 
    } as any;
    return await Deal.findOne({ id: dealId });
  },

  async getNegotiationHistory(dealId: string) {
    if (!isMongoConnected) return MOCK_MESSAGES;
    return await Message.find({ deal_id: dealId }).sort({ createdAt: 1 });
  },

  async addMessage(dealId: string, senderId: string, text: string, priceOffer?: number, expiresAt?: string) {
    if (!isMongoConnected) {
      console.log('âš ï¸  Mock Message added:', text);
      return { 
        id: uuidv4(), 
        sender_id: senderId, 
        receiver_id: 'target', 
        message: text, 
        price_offer: priceOffer, 
        createdAt: new Date() 
      } as any;
    }
    const deal = await Deal.findOne({ id: dealId });
    if (!deal) throw new Error('Deal not found');

    const receiverId = senderId === deal.buyer_id ? deal.seller_id : deal.buyer_id;

    const message = new Message({
      sender_id: senderId,
      receiver_id: receiverId,
      deal_id: dealId,
      message: text,
      price_offer: priceOffer,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      status: 'pending'
    });

    await message.save();

    if (priceOffer) {
      deal.current_price = priceOffer;
      await deal.save();
    }

    return message;
  },

  async updateDealStatus(dealId: string, status: 'locked' | 'rejected', price?: number) {
    if (!isMongoConnected) return { 
      id: dealId, 
      status, 
      buyer_id: 'u-buyer-1', 
      seller_id: 'u-seller-1',
      lockedAt: status === 'locked' ? new Date() : undefined 
    } as any;
    const deal = await Deal.findOne({ id: dealId });
    if (!deal) throw new Error('Deal not found');

    deal.status = status;
    if (status === 'locked' && price) {
      deal.lockedAt = new Date();
    }
    await deal.save();
    return deal;
  },

  async getNotifications(userId: string) {
    if (!isMongoConnected) return MOCK_NOTIFICATIONS;
    return await Notification.find({ user_id: userId }).sort({ createdAt: -1 });
  },

  async addNotification(userId: string, type: 'message' | 'offer' | 'deal_update', text: string) {
    if (!isMongoConnected) {
      console.log('âš ï¸  Mock Notification added:', text);
      const id = uuidv4();
      return { _id: id, id: id, user_id: userId, type, text, isRead: false, createdAt: new Date() };
    }
    const notif = new Notification({
      user_id: userId,
      type,
      text,
      isRead: false
    });
    return await notif.save();
  },

  async checkExpiredOffers() {
    if (!isMongoConnected) return [];
    const now = new Date();
    await Message.updateMany(
      { status: 'pending', expiresAt: { $lt: now } },
      { $set: { status: 'expired' } }
    );
    return await Message.find({ status: 'expired', updatedAt: { $gte: new Date(Date.now() - 10000) } });
  }
};
