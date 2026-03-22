"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Notification = exports.Message = exports.Deal = exports.User = exports.Property = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const PropertySchema = new mongoose_1.Schema({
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
    status: { type: String, enum: ['Active', 'Pending', 'Sold'], default: 'Active' },
    views: { type: Number, default: 0 },
    saves: { type: Number, default: 0 },
    inquiries: { type: Number, default: 0 },
    seller_id: { type: String, required: true },
    description: { type: String, required: true },
    amenities: [{ type: String }],
    specs: { type: Map, of: mongoose_1.Schema.Types.Mixed },
    legalInfo: { type: String }
}, { timestamps: true });
exports.Property = mongoose_1.default.model('Property', PropertySchema);
const UserSchema = new mongoose_1.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    role: { type: String, enum: ['buyer', 'seller'], required: true },
    avatar: { type: String }
}, { timestamps: true });
exports.User = mongoose_1.default.model('User', UserSchema);
const DealSchema = new mongoose_1.Schema({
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
exports.Deal = mongoose_1.default.model('Deal', DealSchema);
const MessageSchema = new mongoose_1.Schema({
    sender_id: { type: String, required: true },
    receiver_id: { type: String, required: true },
    deal_id: { type: String, required: true },
    message: { type: String, required: true },
    price_offer: { type: Number },
    status: { type: String, enum: ['pending', 'accepted', 'rejected', 'expired', 'countered'], default: 'pending' },
    expiresAt: { type: Date }
}, { timestamps: true });
exports.Message = mongoose_1.default.model('Message', MessageSchema);
const NotificationSchema = new mongoose_1.Schema({
    user_id: { type: String, required: true },
    type: { type: String, enum: ['message', 'offer', 'deal_update'], required: true },
    text: { type: String, required: true },
    isRead: { type: Boolean, default: false }
}, { timestamps: true });
exports.Notification = mongoose_1.default.model('Notification', NotificationSchema);
