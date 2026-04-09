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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const cors_1 = __importDefault(require("cors"));
const dotenv = __importStar(require("dotenv"));
dotenv.config();
const mongoDb_1 = require("./lib/mongoDb");
const negotiationRoutes_1 = __importDefault(require("./routes/negotiationRoutes"));
const sellerRoutes_1 = __importDefault(require("./routes/sellerRoutes"));
const propertyRoutes_1 = __importDefault(require("./routes/propertyRoutes"));
const negotiationHandler_1 = require("./sockets/negotiationHandler");
const advancedServices_1 = require("./services/advancedServices");
const app = (0, express_1.default)();
const httpServer = (0, http_1.createServer)(app);
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: '*', // In production, replace with the frontend URL
        methods: ['GET', 'POST']
    }
});
app.use(express_1.default.json());
app.use((0, cors_1.default)({
    origin: true, // Reflect request origin (useful for development)
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
}));
app.options('*', (0, cors_1.default)()); // Handle preflight requests
// Routes
app.use('/api', negotiationRoutes_1.default);
app.use('/api/seller', sellerRoutes_1.default);
app.use('/api/properties', propertyRoutes_1.default);
app.get('/health', (req, res) => {
    res.send({ status: 'ok', timestamp: new Date().toISOString() });
});
app.get('/analytics', async (req, res) => {
    const stats = await advancedServices_1.analyticsService.getNegotiationStats();
    res.send(stats);
});
// Initialize database and socket handlers
async function startServer() {
    try {
        await (0, mongoDb_1.connectMongo)();
        console.log('MongoDB connected and initialized.');
        (0, negotiationHandler_1.handleNegotiationSockets)(io);
        console.log('Socket handlers initialized.');
        const PORT = process.env.PORT || 3002;
        httpServer.listen(PORT, () => {
            console.log(`Negotiation Server running on http://localhost:${PORT}`);
        });
    }
    catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}
startServer();
