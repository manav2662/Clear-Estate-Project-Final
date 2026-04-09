"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleNegotiationSockets = void 0;
const mongoNegotiationService_1 = require("../services/mongoNegotiationService");
// Track online users: userId -> socketId
const userSockets = new Map();
const handleNegotiationSockets = (io) => {
    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);
        socket.on('register', (userId) => {
            userSockets.set(userId, socket.id);
            socket.data.userId = userId;
            console.log(`User ${userId} registered with socket ${socket.id}`);
        });
        socket.on('join_room', async ({ dealId, userId }) => {
            socket.data.userId = userId;
            socket.join(`deal_${dealId}`);
            console.log(`User ${userId} joined room deal_${dealId}`);
            try {
                // Try to load deal history from DB
                const deal = await mongoNegotiationService_1.mongoNegotiationService.getNegotiationById(dealId);
                const history = await mongoNegotiationService_1.mongoNegotiationService.getNegotiationHistory(dealId);
                socket.emit('history', {
                    history,
                    buyerId: deal?.buyer_id || 'u-buyer-1',
                    sellerId: deal?.seller_id || 'u-seller-1'
                });
            }
            catch (error) {
                // MongoDB unavailable â€” send empty history so UI still loads
                console.warn(`DB unavailable for room ${dealId}, sending empty history`);
                socket.emit('history', { history: [], buyerId: 'u-buyer-1', sellerId: 'u-seller-1' });
            }
        });
        socket.on('send_message', async ({ dealId, text }) => {
            const userId = socket.data.userId;
            if (!userId)
                return;
            // Build a message object for broadcasting regardless of DB state
            const broadcastMsg = {
                id: `msg-${Date.now()}`,
                deal_id: dealId,
                sender_id: userId,
                message: text,
                type: 'message',
                timestamp: new Date().toISOString(),
            };
            try {
                // Try persist to DB
                const savedMsg = await mongoNegotiationService_1.mongoNegotiationService.addMessage(dealId, userId, text);
                Object.assign(broadcastMsg, savedMsg.toObject ? savedMsg.toObject() : savedMsg);
                const otherSocketId = userSockets.get(savedMsg.receiver_id);
                if (otherSocketId) {
                    io.to(otherSocketId).emit('notification', {
                        type: 'message',
                        text: `New message from ${userId}`,
                        deal_id: dealId
                    });
                }
            }
            catch {
                // DB unavailable â€” broadcast the in-memory message anyway
                console.warn('DB unavailable â€” broadcasting in-memory message');
            }
            // Always broadcast â€” this is what makes the other user see the message
            io.to(`deal_${dealId}`).emit('receive_message', broadcastMsg);
        });
        socket.on('send_offer', async ({ dealId, amount, text, expiresAt }) => {
            const userId = socket.data.userId;
            if (!userId)
                return;
            try {
                const offer = await mongoNegotiationService_1.mongoNegotiationService.addMessage(dealId, userId, text, amount, expiresAt);
                io.to(`deal_${dealId}`).emit('receive_offer', offer);
                const otherSocketId = userSockets.get(offer.receiver_id);
                if (otherSocketId) {
                    io.to(otherSocketId).emit('notification', {
                        type: 'offer',
                        text: `New offer of â‚¹${amount}`,
                        deal_id: dealId
                    });
                }
            }
            catch (error) {
                socket.emit('error', error.message);
            }
        });
        socket.on('update_offer_status', async ({ dealId, offerId, status, price }) => {
            const userId = socket.data.userId;
            if (!userId)
                return;
            try {
                io.to(`deal_${dealId}`).emit('offer_status_updated', {
                    dealId,
                    offerId,
                    status,
                    price
                });
                const result = await mongoNegotiationService_1.mongoNegotiationService.updateDealStatus(dealId, status, price);
                io.to(`deal_${dealId}`).emit('deal_status_updated', result);
                if (status === 'locked') {
                    io.to(`deal_${dealId}`).emit('deal_locked', result);
                }
            }
            catch (error) {
                socket.emit('error', error.message);
            }
        });
        socket.on('disconnect', () => {
            const userId = socket.data.userId;
            if (userId) {
                userSockets.delete(userId);
                console.log(`User ${userId} disconnected`);
            }
        });
    });
    // Background job for expired offers
    setInterval(async () => {
        try {
            const expiredOffers = await mongoNegotiationService_1.mongoNegotiationService.checkExpiredOffers();
            expiredOffers.forEach((offer) => {
                io.to(`deal_${offer.deal_id}`).emit('offer_expired', {
                    offerId: offer._id,
                    dealId: offer.deal_id
                });
            });
        }
        catch (error) {
            console.error('Error checking expired offers:', error);
        }
    }, 10000);
};
exports.handleNegotiationSockets = handleNegotiationSockets;
