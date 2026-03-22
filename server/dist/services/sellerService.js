"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sellerService = void 0;
const negotiationModels_1 = require("../models/negotiationModels");
const uuid_1 = require("uuid");
exports.sellerService = {
    async getDashboardStats(sellerId) {
        const properties = await negotiationModels_1.Property.find({ seller_id: sellerId });
        const totalViews = properties.reduce((sum, p) => sum + (p.views || 0), 0);
        const totalSaves = properties.reduce((sum, p) => sum + (p.saves || 0), 0);
        const activeNegotiations = await negotiationModels_1.Deal.countDocuments({ seller_id: sellerId, status: 'active' });
        // Calculate conversion rate: (Sold properties / Total properties)
        const totalProperties = properties.length;
        const soldProperties = properties.filter(p => p.status === 'Sold').length;
        const conversionRate = totalProperties > 0 ? (soldProperties / totalProperties) * 100 : 0;
        return {
            totalViews,
            totalSaves,
            activeNegotiations,
            conversionRate: conversionRate.toFixed(1) + '%'
        };
    },
    async getProperties(sellerId) {
        return await negotiationModels_1.Property.find({ seller_id: sellerId }).sort({ createdAt: -1 });
    },
    async addProperty(data) {
        const property = new negotiationModels_1.Property({
            ...data,
            id: `prop-${(0, uuid_1.v4)().slice(0, 8)}`,
            views: 0,
            saves: 0,
            inquiries: 0
        });
        return await property.save();
    },
    async updateProperty(id, data) {
        return await negotiationModels_1.Property.findOneAndUpdate({ id }, data, { new: true });
    },
    async deleteProperty(id) {
        return await negotiationModels_1.Property.findOneAndDelete({ id });
    },
    async getBuyerRequests(sellerId) {
        // For now, buyer requests are essentially new negotiations or messages on properties
        // In a more complex system, this might be a separate 'Interest' model
        // Here we can find all unique buyers who have messaged the seller's properties
        const deals = await negotiationModels_1.Deal.find({ seller_id: sellerId }).sort({ updatedAt: -1 });
        return deals;
    }
};
