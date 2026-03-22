"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyticsService = exports.notificationService = void 0;
const negotiationModels_1 = require("../models/negotiationModels");
exports.notificationService = {
    async addNotification(userId, text, type) {
        const notif = new negotiationModels_1.Notification({
            user_id: userId,
            type,
            text,
            isRead: false
        });
        return await notif.save();
    },
    async getUnreadCount(userId) {
        return await negotiationModels_1.Notification.countDocuments({ user_id: userId, isRead: false });
    }
};
exports.analyticsService = {
    async getNegotiationStats() {
        const totalOffers = await negotiationModels_1.Message.countDocuments({ price_offer: { $exists: true } });
        // Simple mock logic for complex SQL calculations in MongoDB
        // In production, use aggregation pipeline
        const lockedDeals = await negotiationModels_1.Deal.find({ status: 'locked' });
        let avgDuration = 0;
        if (lockedDeals.length > 0) {
            const durations = lockedDeals.map(d => {
                const start = d.createdAt;
                const end = d.lockedAt || new Date();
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
