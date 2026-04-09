import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import * as dotenv from 'dotenv';

dotenv.config();
import { connectMongo } from './lib/mongoDb';
import negotiationRoutes from './routes/negotiationRoutes';
import sellerRoutes from './routes/sellerRoutes';
import propertyRoutes from './routes/propertyRoutes';
import { handleNegotiationSockets } from './sockets/negotiationHandler';
import { analyticsService } from './services/advancedServices';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*', // In production, replace with the frontend URL
    methods: ['GET', 'POST']
  }
});

app.use(express.json());
app.use(cors({
  origin: true, // Reflect request origin (useful for development)
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));
app.options('*', cors()); // Handle preflight requests

// Routes
app.use('/api', negotiationRoutes);
app.use('/api/seller', sellerRoutes);
app.use('/api/properties', propertyRoutes);

app.get('/health', (req: express.Request, res: express.Response) => {
  res.send({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/analytics', async (req, res) => {
  const stats = await analyticsService.getNegotiationStats();
  res.send(stats);
});

// Initialize database and socket handlers
async function startServer() {
  try {
    await connectMongo();
    console.log('MongoDB connected and initialized.');

    handleNegotiationSockets(io);
    console.log('Socket handlers initialized.');

    const PORT = process.env.PORT || 3002;
    httpServer.listen(PORT, () => {
      console.log(`Negotiation Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
