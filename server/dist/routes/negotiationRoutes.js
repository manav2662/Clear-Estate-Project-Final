"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const mongoNegotiationService_1 = require("../services/mongoNegotiationService");
const router = express_1.default.Router();
// Fetch history
router.get('/deals/:id/conversation', async (req, res) => {
    try {
        const history = await mongoNegotiationService_1.mongoNegotiationService.getNegotiationHistory(req.params.id);
        res.json(history);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Send message/offer
router.post('/messages', async (req, res) => {
    const { dealId, senderId, text, priceOffer, expiresAt } = req.body;
    try {
        const message = await mongoNegotiationService_1.mongoNegotiationService.addMessage(dealId, senderId, text, priceOffer, expiresAt);
        // Logic for notifications would go here in a production app (often triggered via service)
        await mongoNegotiationService_1.mongoNegotiationService.addNotification(message.receiver_id, priceOffer ? 'offer' : 'message', priceOffer ? `New offer of â‚¹${priceOffer}` : `New message from ${senderId}`);
        res.json(message);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Update deal status
router.patch('/deals/:id', async (req, res) => {
    const { status, price } = req.body;
    try {
        const deal = await mongoNegotiationService_1.mongoNegotiationService.updateDealStatus(req.params.id, status, price);
        // Notify participants
        await mongoNegotiationService_1.mongoNegotiationService.addNotification(deal.buyer_id, 'deal_update', `Deal status: ${status}`);
        await mongoNegotiationService_1.mongoNegotiationService.addNotification(deal.seller_id, 'deal_update', `Deal status: ${status}`);
        res.json(deal);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Fetch notifications
router.get('/notifications/:userId', async (req, res) => {
    try {
        const notifications = await mongoNegotiationService_1.mongoNegotiationService.getNotifications(req.params.userId);
        res.json(notifications);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
