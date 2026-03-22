"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isMongoConnected = void 0;
exports.connectMongo = connectMongo;
const mongoose_1 = __importDefault(require("mongoose"));
const DEFAULT_URI = 'mongodb://localhost:27017/clearestate';
const MONGODB_URI = process.env.MONGODB_URI || DEFAULT_URI;
exports.isMongoConnected = false;
async function connectMongo() {
    if (MONGODB_URI === DEFAULT_URI) {
        console.log('⚠️  Notice: MONGODB_URI not found in environment. Using local MongoDB placeholder.');
    }
    try {
        if (mongoose_1.default.connection.readyState >= 1) {
            exports.isMongoConnected = true;
            return;
        }
        console.log('⏳ Connecting to MongoDB...');
        await mongoose_1.default.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
        exports.isMongoConnected = true;
        console.log('✅ MongoDB Connected Successfully');
    }
    catch (error) {
        exports.isMongoConnected = false;
        console.error('❌ MongoDB Connection Error:', error.message);
        console.log('⚠️  Backend will continue in MOCK MODE for development.');
    }
}
