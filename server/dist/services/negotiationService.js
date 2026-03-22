"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.negotiationService = void 0;
const db_1 = require("../lib/db");
exports.negotiationService = {
    async getNegotiationById(id) {
        const db = await (0, db_1.openDb)();
        return db.get('SELECT * FROM negotiations WHERE id = ?', [id]);
    },
    async getNegotiationHistory(negotiationId) {
        const db = await (0, db_1.openDb)();
        const messages = await db.all('SELECT * FROM messages WHERE negotiationId = ? ORDER BY timestamp ASC', [negotiationId]);
        const offers = await db.all('SELECT * FROM offers WHERE negotiationId = ? ORDER BY timestamp ASC', [negotiationId]);
        // Combine and sort by timestamp
        const history = [
            ...messages.map(m => ({ ...m, type: 'message' })),
            ...offers.map(o => ({ ...o, type: 'offer' }))
        ].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        return history;
    },
    async addMessage(negotiationId, senderId, text) {
        const db = await (0, db_1.openDb)();
        const id = `msg-${Date.now()}`;
        await db.run('INSERT INTO messages (id, negotiationId, senderId, text) VALUES (?, ?, ?, ?)', [id, negotiationId, senderId, text]);
        return { id, negotiationId, senderId, text, timestamp: new Date().toISOString(), type: 'message' };
    },
    async addOffer(negotiationId, senderId, amount, text, expiresAt) {
        const db = await (0, db_1.openDb)();
        const id = `off-${Date.now()}`;
        // Validate amount (e.g., must be a positive number)
        if (amount <= 0)
            throw new Error('Invalid offer amount');
        // Update previous pending offers from the same sender to 'countered'
        await db.run("UPDATE offers SET status = 'countered' WHERE negotiationId = ? AND senderId = ? AND status = 'pending'", [negotiationId, senderId]);
        await db.run('INSERT INTO offers (id, negotiationId, senderId, amount, text, expiresAt) VALUES (?, ?, ?, ?, ?, ?)', [id, negotiationId, senderId, amount, text, expiresAt]);
        return { id, negotiationId, senderId, amount, text, status: 'pending', timestamp: new Date().toISOString(), expiresAt, type: 'offer' };
    },
    async updateOfferStatus(negotiationId, offerId, status) {
        const db = await (0, db_1.openDb)();
        const offer = await db.get('SELECT * FROM offers WHERE id = ?', [offerId]);
        if (!offer)
            throw new Error('Offer not found');
        if (offer.status !== 'pending')
            throw new Error('Offer is no longer pending');
        await db.run('UPDATE offers SET status = ? WHERE id = ?', [status, offerId]);
        if (status === 'accepted') {
            await db.run('UPDATE negotiations SET status = ?, lockedPrice = ?, lockedAt = ? WHERE id = ?', ['locked', offer.amount, new Date().toISOString(), negotiationId]);
            // Mark all other offers as 'countered' or 'rejected'
            await db.run("UPDATE offers SET status = 'countered' WHERE negotiationId = ? AND id != ? AND status = 'pending'", [negotiationId, offerId]);
        }
        return { offerId, status, negotiationId, lockedPrice: status === 'accepted' ? offer.amount : null };
    },
    async checkExpiredOffers() {
        const db = await (0, db_1.openDb)();
        const now = new Date().toISOString();
        const expiredOffers = await db.all("SELECT * FROM offers WHERE status = 'pending' AND expiresAt < ?", [now]);
        if (expiredOffers.length > 0) {
            await db.run("UPDATE offers SET status = 'expired' WHERE status = 'pending' AND expiresAt < ?", [now]);
        }
        return expiredOffers;
    }
};
