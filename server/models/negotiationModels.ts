import mongoose, { Schema, Document } from 'mongoose';

// Property Schema
export interface IProperty extends Document {
  id: string;
  title: string;
  price: string;
  numericPrice: number;
  location: {
    city: string;
    state: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  beds: number;
  baths: number;
  sqft: string;
  image: string; // cover image
  images: string[]; // all images including cover
  status: 'draft' | 'published' | 'sold';
  views: number;
  saves: number;
  inquiries: number;
  seller_id: string;
  description: string;
  amenities: string[];
  specs?: Record<string, any>;
  legalInfo?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PropertySchema = new Schema<IProperty>({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  price: { type: String, required: true },
  numericPrice: { type: Number, required: true },
  location: {
    city: { type: String, required: true },
    state: { type: String, required: true },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    }
  },
  beds: { type: Number, required: true },
  baths: { type: Number, required: true },
  sqft: { type: String, required: true },
  image: { type: String, required: true },
  images: [{ type: String, required: true }],
  status: { type: String, enum: ['draft', 'published', 'sold'], default: 'draft' },
  views: { type: Number, default: 0 },
  saves: { type: Number, default: 0 },
  inquiries: { type: Number, default: 0 },
  seller_id: { type: String, required: true },
  description: { type: String, required: true },
  amenities: [{ type: String }],
  specs: { type: Map, of: Schema.Types.Mixed },
  legalInfo: { type: String }
}, { timestamps: true });

export const Property = mongoose.model<IProperty>('Property', PropertySchema);

// User Schema
export interface IUser extends Document {
  id: string; // custom id
  name: string;
  email: string;
  role: 'buyer' | 'seller';
  avatar?: string;
}

const UserSchema = new Schema<IUser>({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  role: { type: String, enum: ['buyer', 'seller'], required: true },
  avatar: { type: String }
}, { timestamps: true });

export const User = mongoose.model<IUser>('User', UserSchema);

// Deal Schema (Negotiation)
export interface IDeal extends Document {
  id: string;
  buyer_id: string;
  seller_id: string;
  property_info: {
    id: string;
    title: string;
    image: string;
  };
  current_price: number;
  status: 'active' | 'locked' | 'rejected';
  lockedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const DealSchema = new Schema<IDeal>({
  id: { type: String, required: true, unique: true },
  buyer_id: { type: String, required: true },
  seller_id: { type: String, required: true },
  property_info: {
    id: { type: String, required: true },
    title: { type: String, required: true },
    image: { type: String, required: true }
  },
  current_price: { type: Number, required: true },
  status: { type: String, enum: ['active', 'locked', 'rejected'], default: 'active' },
  lockedAt: { type: Date }
}, { timestamps: true });

export const Deal = mongoose.model<IDeal>('Deal', DealSchema);

// Message Schema
export interface IMessage extends Document {
  sender_id: string;
  receiver_id: string;
  deal_id: string;
  message: string;
  price_offer?: number;
  status: 'pending' | 'accepted' | 'rejected' | 'expired' | 'countered'; // for offers
  expiresAt?: Date;
}

const MessageSchema = new Schema<IMessage>({
  sender_id: { type: String, required: true },
  receiver_id: { type: String, required: true },
  deal_id: { type: String, required: true },
  message: { type: String, required: true },
  price_offer: { type: Number },
  status: { type: String, enum: ['pending', 'accepted', 'rejected', 'expired', 'countered'], default: 'pending' },
  expiresAt: { type: Date }
}, { timestamps: true });

export const Message = mongoose.model<IMessage>('Message', MessageSchema);

// Notification Schema
export interface INotification extends Document {
  user_id: string;
  type: 'message' | 'offer' | 'deal_update';
  text: string;
  isRead: boolean;
}

const NotificationSchema = new Schema<INotification>({
  user_id: { type: String, required: true },
  type: { type: String, enum: ['message', 'offer', 'deal_update'], required: true },
  text: { type: String, required: true },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);
