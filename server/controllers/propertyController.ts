import { Request, Response } from 'express';
import { Property } from '../models/negotiationModels';
import { v4 as uuidv4 } from 'uuid';
import { isMongoConnected } from '../lib/mongoDb';

const MOCK_PROPERTIES = [
  { 
    id: "p-mock-1", 
    title: "Modern Luxury Villa (Mock)", 
    price: "₹1,03,75,000", 
    numericPrice: 10375000,
    location: { city: "Noida", state: "UP" }, 
    beds: 4, 
    baths: 3, 
    sqft: "3,500", 
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&h=300&fit=crop", 
    status: "Active",
    seller_id: "u-seller-1",
    description: "A beautiful mock property for testing."
  },
  { 
    id: "p-mock-2", 
    title: "Downtown Penthouse (Mock)", 
    price: "₹7,38,70,000", 
    numericPrice: 73870000,
    location: { city: "Hyderabad", state: "TS" }, 
    beds: 3, 
    baths: 2, 
    sqft: "2,200", 
    image: "https://images.unsplash.com/photo-1599809275671-b5942cabc7a2?w=400&h=300&fit=crop", 
    status: "Pending",
    seller_id: "u-seller-1",
    description: "Elegant city living mock."
  },
];

export const propertyController = {
  async createProperty(req: Request, res: Response) {
    try {
      const { 
        title, price, numericPrice, location, beds, baths, sqft, 
        seller_id, description, amenities, specs, legalInfo 
      } = req.body;

      const files = req.files as Express.Multer.File[];
      const imageUrls = files ? files.map((file: any) => file.path) : ["https://placeholder.com/600"];

      const propertyData = {
        id: `prop-${uuidv4().substring(0, 8)}`,
        title,
        price,
        numericPrice: Number(numericPrice),
        location: typeof location === 'string' ? JSON.parse(location) : location,
        beds: Number(beds),
        baths: Number(baths),
        sqft,
        image: imageUrls[0],
        images: imageUrls,
        status: 'Active',
        seller_id,
        description,
        amenities: typeof amenities === 'string' ? JSON.parse(amenities) : amenities,
        specs: typeof specs === 'string' ? JSON.parse(specs) : specs,
        legalInfo,
        views: 0,
        saves: 0,
        inquiries: 0
      };

      if (!isMongoConnected) {
        console.log('⚠️  Mock Save: Property created in memory (not persisted)');
        return res.status(201).json(propertyData);
      }

      const newProperty = new Property(propertyData);
      await newProperty.save();
      res.status(201).json(newProperty);
    } catch (error: any) {
      console.error('Error creating property:', error);
      res.status(500).json({ error: error.message });
    }
  },

  async getSellerProperties(req: Request, res: Response) {
    try {
      const { sellerId } = req.query;
      if (!sellerId) {
        return res.status(400).json({ error: 'sellerId is required' });
      }

      if (!isMongoConnected) {
        console.log('⚠️  Serving mock properties (DB disconnected)');
        return res.json(MOCK_PROPERTIES);
      }
      
      const properties = await Property.find({ seller_id: sellerId }).sort({ createdAt: -1 });
      res.json(properties);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
};
