import express from 'express';
import { mongoNegotiationService } from '../services/mongoNegotiationService';

const router = express.Router();

// Fetch history
router.get('/deals/:id/conversation', async (req, res) => {
  try {
    const history = await mongoNegotiationService.getNegotiationHistory(req.params.id);
    res.json(history);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Send message/offer
router.post('/messages', async (req, res) => {
  const { dealId, senderId, text, priceOffer, expiresAt } = req.body;
  try {
    const message = await mongoNegotiationService.addMessage(dealId, senderId, text, priceOffer, expiresAt);
    
    // Logic for notifications would go here in a production app (often triggered via service)
    await mongoNegotiationService.addNotification(message.receiver_id, priceOffer ? 'offer' : 'message', 
      priceOffer ? `New offer of â‚¹${priceOffer}` : `New message from ${senderId}`);

    res.json(message);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update deal status
router.patch('/deals/:id', async (req, res) => {
  const { status, price } = req.body;
  try {
    const deal = await mongoNegotiationService.updateDealStatus(req.params.id, status, price);
    
    // Notify participants
    await mongoNegotiationService.addNotification(deal.buyer_id, 'deal_update', `Deal status: ${status}`);
    await mongoNegotiationService.addNotification(deal.seller_id, 'deal_update', `Deal status: ${status}`);

    res.json(deal);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Fetch notifications
router.get('/notifications/:userId', async (req, res) => {
  try {
    const notifications = await mongoNegotiationService.getNotifications(req.params.userId);
    res.json(notifications);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
