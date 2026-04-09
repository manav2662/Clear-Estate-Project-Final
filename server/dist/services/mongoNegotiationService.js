"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mongoNegotiationService = void 0;
const negotiationModels_1 = require("../models/negotiationModels");
const uuid_1 = require("uuid");
const mongoDb_1 = require("../lib/mongoDb");
const MOCK_NOTIFICATIONS = [
    { _id: "n-1", id: "n-1", type: "offer", text: "New offer of ₹1,02,00,000 for Modern Luxury Villa", isRead: false, createdAt: new Date() },
    { _id: "n-2", id: "n-2", type: "message", text: "New message from Buyer regarding Heritage Estate", isRead: true, createdAt: new Date(Date.now() - 3600000) }
];
const MOCK_MESSAGES = [
    { id: "m-1", sender_id: "u-buyer-1", receiver_id: "u-seller-1", message: "Is this still available?", createdAt: new Date(Date.now() - 7200000) },
    { id: "m-2", sender_id: "u-seller-1", receiver_id: "u-buyer-1", message: "Yes, it is!", createdAt: new Date(Date.now() - 7000000) }
];
exports.mongoNegotiationService = {
    async getNegotiationById(dealId) {
        if (!mongoDb_1.isMongoConnected)
            return {
                id: dealId,
                buyer_id: 'u-buyer-1',
                seller_id: 'u-seller-1',
                current_price: 100000,
                status: 'active'
            };
        return await negotiationModels_1.Deal.findOne({ id: dealId });
    },
    async getNegotiationHistory(dealId) {
        if (!mongoDb_1.isMongoConnected)
            return MOCK_MESSAGES;
        return await negotiationModels_1.Message.find({ deal_id: dealId }).sort({ createdAt: 1 });
    },
    async addMessage(dealId, senderId, text, priceOffer, expiresAt) {
        if (!mongoDb_1.isMongoConnected) {
            console.log('âš ï¸  Mock Message added:', text);
            return {
                id: (0, uuid_1.v4)(),
                sender_id: senderId,
                receiver_id: 'target',
                message: text,
                price_offer: priceOffer,
                createdAt: new Date()
            };
        }
        const deal = await negotiationModels_1.Deal.findOne({ id: dealId });
        if (!deal)
            throw new Error('Deal not found');
        const receiverId = senderId === deal.buyer_id ? deal.seller_id : deal.buyer_id;
        const message = new negotiationModels_1.Message({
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
    async updateDealStatus(dealId, status, price) {
        if (!mongoDb_1.isMongoConnected)
            return {
                id: dealId,
                status,
                buyer_id: 'u-buyer-1',
                seller_id: 'u-seller-1',
                lockedAt: status === 'locked' ? new Date() : undefined
            };
        const deal = await negotiationModels_1.Deal.findOne({ id: dealId });
        if (!deal)
            throw new Error('Deal not found');
        deal.status = status;
        if (status === 'locked' && price) {
            deal.lockedAt = new Date();
        }
        await deal.save();
        return deal;
    },
    async getNotifications(userId) {
        if (!mongoDb_1.isMongoConnected)
            return MOCK_NOTIFICATIONS;
        return await negotiationModels_1.Notification.find({ user_id: userId }).sort({ createdAt: -1 });
    },
    async addNotification(userId, type, text) {
        if (!mongoDb_1.isMongoConnected) {
            console.log('âš ï¸  Mock Notification added:', text);
            const id = (0, uuid_1.v4)();
            return { _id: id, id: id, user_id: userId, type, text, isRead: false, createdAt: new Date() };
        }
        const notif = new negotiationModels_1.Notification({
            user_id: userId,
            type,
            text,
            isRead: false
        });
        return await notif.save();
    },
    async checkExpiredOffers() {
        if (!mongoDb_1.isMongoConnected)
            return [];
        const now = new Date();
        await negotiationModels_1.Message.updateMany({ status: 'pending', expiresAt: { $lt: now } }, { $set: { status: 'expired' } });
        return await negotiationModels_1.Message.find({ status: 'expired', updatedAt: { $gte: new Date(Date.now() - 10000) } });
    }
};
