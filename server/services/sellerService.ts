import { Property, Deal, Message, Notification } from '../models/negotiationModels';
import { v4 as uuidv4 } from 'uuid';

export const sellerService = {
  async getDashboardStats(sellerId: string) {
    const properties = await Property.find({ seller_id: sellerId });
    const totalViews = properties.reduce((sum, p) => sum + (p.views || 0), 0);
    const totalSaves = properties.reduce((sum, p) => sum + (p.saves || 0), 0);
    const activeNegotiations = await Deal.countDocuments({ seller_id: sellerId, status: 'active' });
    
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

  async getProperties(sellerId: string) {
    return await Property.find({ seller_id: sellerId }).sort({ createdAt: -1 });
  },

  async addProperty(data: any) {
    const property = new Property({
      ...data,
      id: `prop-${uuidv4().slice(0, 8)}`,
      views: 0,
      saves: 0,
      inquiries: 0
    });
    return await property.save();
  },

  async updateProperty(id: string, data: any) {
    return await Property.findOneAndUpdate({ id }, data, { new: true });
  },

  async deleteProperty(id: string) {
    return await Property.findOneAndDelete({ id });
  },

  async getBuyerRequests(sellerId: string) {
    // For now, buyer requests are essentially new negotiations or messages on properties
    // In a more complex system, this might be a separate 'Interest' model
    // Here we can find all unique buyers who have messaged the seller's properties
    const deals = await Deal.find({ seller_id: sellerId }).sort({ updatedAt: -1 });
    return deals; 
  }
};
