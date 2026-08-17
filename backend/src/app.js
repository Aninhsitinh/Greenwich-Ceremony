import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { Server } from 'socket.io';
import { createServer } from 'http';
import connectDB from './config/database.js';
import { errorHandler } from './middleware/errorHandler.js';
import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';
import path from 'path';
import { fileURLToPath } from 'url';
import { verifyToken } from './config/jwt.js';
import { startCronJobs } from './utils/cronJobs.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import routes
import authRoutes from './routes/auth.js';
import registrationRoutes from './routes/registrations.js';
import ticketRoutes from './routes/tickets.js';
import seatRoutes from './routes/seats.js';
import notificationRoutes from './routes/notifications.js';
import paymentRoutes from './routes/paymentRoutes.js';
import gownRoutes from './routes/gownRoutes.js';
import contactRoutes from './routes/contact.js';
import chatRoutes from './routes/chatRoutes.js';
import importRoutes from './routes/import.js';
import financeRoutes from './routes/finance.js';
import scanRoutes from './routes/scanRoutes.js';
import aiRoutes from './routes/ai.js';


// Load environment variables
dotenv.config();

// Initialize express app
const app = express();
const httpServer = createServer(app);

// Trust Render's reverse proxy (required for rate limiting to work correctly)
app.set('trust proxy', 1);

// Setup CORS options
const corsOptions = {
    origin: function (origin, callback) {
        // Allow all origins in development or no-origin (like Postman/mobile apps)
        if (!origin || process.env.NODE_ENV !== 'production') {
            return callback(null, true);
        }

        const allowedOrigins = [
            process.env.FRONTEND_URL,
            'https://greenwich-ceremony.onrender.com'
        ].filter(Boolean);

        if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
            callback(null, true);
        } else {
            console.warn(`⚠️ [CORS] Rejected origin: ${origin}`);
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin', 'Access-Control-Allow-Origin']
};

// Initialize Socket.io with optimized settings for 1000 concurrent users
const io = new Server(httpServer, {
    cors: corsOptions,
    maxHttpBufferSize: 1e6,          // Reduce from 50MB to 1MB — images handled via upload routes
    pingTimeout: 20000,              // 20s timeout
    pingInterval: 25000,             // Heartbeat every 25s
    transports: ['websocket', 'polling'],
    allowUpgrades: true,
    perMessageDeflate: {             // Compress socket messages
        threshold: 1024,             // Only compress if > 1KB
    },
    connectTimeout: 10000,           // 10s to complete handshake
});

// Expose io to routes
app.set('io', io);


// Configure Redis adapter for horizontal scaling (if REDIS_URL exists)
const redisUrl = process.env.REDIS_URL;
if (redisUrl) {
    try {
        console.log(`[Socket.io] Configuring Redis Adapter...`);
        const pubClient = new Redis(redisUrl, {
            maxRetriesPerRequest: null,
            connectTimeout: 10000,
        });
        const subClient = pubClient.duplicate();

        pubClient.on('error', (err) => {
            console.error('⚠️ [Socket.io-Redis-Pub] Connection error:', err.message);
        });

        subClient.on('error', (err) => {
            console.error('⚠️ [Socket.io-Redis-Sub] Connection error:', err.message);
        });

        io.adapter(createAdapter(pubClient, subClient));
        console.log(`✅ [Socket.io] Redis Adapter configured successfully!`);
    } catch (err) {
        console.error(`⚠️ [Socket.io] Failed to initialize Redis Adapter:`, err.message);
    }
} else {
    console.log(`ℹ️ [Socket.io] REDIS_URL not configured. Using default In-Memory Adapter.`);
}

// Connect to database
connectDB();

// Middleware
app.use(helmet({
    crossOriginOpenerPolicy: false, // Fix Google Login popup communication
    crossOriginResourcePolicy: { policy: "cross-origin" }, // Fix image loading
    contentSecurityPolicy: false,
    referrerPolicy: { policy: "strict-origin-when-cross-origin" }, // Fix Google GSI/FedCM token retrieval
}));
app.use(cors(corsOptions));

// ✅ Compression — giảm 60-70% bandwidth cho JSON responses
// Phải đặt SAU cors và TRƯỚC routes
app.use(compression({
    level: 6,           // Balanced: tốc độ vs tỷ lệ nén (1=nhanh nhất, 9=nén nhất)
    threshold: 1024,    // Chỉ compress response > 1KB (tránh overhead nhỏ)
    filter: (req, res) => {
        // Không compress nếu client không hỗ trợ hoặc đã là binary
        if (req.headers['x-no-compression']) return false;
        return compression.filter(req, res);
    },
}));

// Production Logging for debugging
if (process.env.NODE_ENV === 'production') {
    if (!process.env.GOOGLE_CLIENT_ID) console.error('⚠️ [CORE] GOOGLE_CLIENT_ID is missing in Render settings!');
    if (!process.env.JWT_SECRET) console.error('⚠️ [CORE] JWT_SECRET is missing in Render settings!');
}
app.use(express.json({ limit: '5mb' }));        // Giảm từ 50mb → 5mb (tránh memory spike attack)
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Serve static files from uploads directory with CORS enabled
app.use('/uploads', cors(), (req, res, next) => {
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
}, express.static(path.join(__dirname, '../uploads')));


// 1. Global API Rate Limiter (Protects all routes from spam/DoS)
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,  // 15 minutes
    max: 1000,                 // 1000 requests per IP per 15 mins
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
        // Rate limit by user ID if authenticated, otherwise by IP
        return req.headers.authorization ? req.headers.authorization.split('.')[2] : req.ip;
    },
    message: { success: false, message: 'Too many requests to the API, please try again in 15 minutes.' },
    skip: (req) => req.path === '/health'
});

// 2. Auth Rate Limiter — tuned for campus WiFi where many users share same IP
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,  // 15 minutes
    max: 300,                  // 300 auth requests per IP per 15 mins
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => req.ip,
    message: { success: false, message: 'Too many auth requests, please try again in 15 minutes.' },
});

// Stricter limiter for login specifically
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,  // 30 login attempts per 15 min per IP
    message: { success: false, message: 'Too many login attempts, please try again later.' },
});

// Apply rate limiting
app.use('/api', globalLimiter);             // Apply globally to all /api routes
app.use('/api/auth/login', loginLimiter);   // Stricter for login specifically
app.use('/api/auth', authLimiter);          // General auth rate limit


// Health check endpoint — used by load balancer & uptime monitors
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), uptime: process.uptime() });
});

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Stitch Ceremony Registration API',
        version: '1.0.0',
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/seats', seatRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/gown', gownRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/import', importRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/scan', scanRoutes);


// Staff routes
import staffRoutes from './routes/staff.js';
app.use('/api/staff', staffRoutes);

// Admin routes
import adminRoutes from './routes/adminRoutes.js';
app.use('/api/admin', adminRoutes);

// Student gown collection routes
import gownCollectionRoutes from './routes/gownCollectionRoutes.js';
app.use('/api/gown-collection', gownCollectionRoutes);

// Quick fix route for development
import quickfixRoutes from './routes/quickfix.js';
app.use('/api/quickfix', quickfixRoutes);

// Post routes
import postRoutes from './routes/postRoutes.js';
app.use('/api/posts', postRoutes);

// Upload routes
import uploadRoutes from './routes/upload.js';
app.use('/api/upload', uploadRoutes);

// System Settings route
import settingsRoutes from './routes/settings.js';
app.use('/api/settings', settingsRoutes);

// Invitation routes
import invitationRoutes from './routes/invitations.js';
app.use('/api/invitations', invitationRoutes);

// MC routes
import mcRoutes from './routes/mc.js';
app.use('/api/mc', mcRoutes);

// AI routes
app.use('/api/ai', aiRoutes);

// Socket.io connection handling
import prisma from './prisma.js';

// Track user online status: Map<userId, Set<socketId>>
const connectedUsers = new Map();

// Socket Authentication Middleware
io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
        if (socket.handshake.auth?.public === true) {
            return next();
        }
        return next(new Error('Authentication error: Token missing'));
    }
    const decoded = verifyToken(token);
    if (!decoded) {
        return next(new Error('Authentication error: Invalid token'));
    }
    
    try {
        const user = await prisma.user.findUnique({ 
            where: { id: decoded.id }, 
            select: { campus: true } 
        });
        socket.decodedUser = { ...decoded, campus: user?.campus || 'HCM' };
    } catch (err) {
        console.error('Socket auth db error:', err);
        socket.decodedUser = decoded;
    }
    
    next();
});

io.on('connection', (socket) => {
    // ✅ FIX: Không log mỗi connection — với 1000 users sẽ spam console & waste CPU
    // console.log(`✅ User connected: ${socket.id}`);

    socket.userId = null;
    socket.userRole = null;

    // Join room based on user ID or specific chat room
    socket.on('join', (data) => {
        const userId = typeof data === 'string' ? data : data?.userId;
        const userRole = typeof data === 'object' ? data?.role : null;

        if (!userId) return;

        socket.join(userId);
        socket.userId = userId;
        socket.userRole = userRole;

        // Track connection for online status
        if (!connectedUsers.has(userId)) {
            connectedUsers.set(userId, new Set());
            // Broadcast online status to all connected sockets (for chat real-time sync)
            io.emit('user:online', { userId, role: userRole });
        }
        connectedUsers.get(userId).add(socket.id);
    });

    // Allow clients to check if a specific user is online
    socket.on('check:online_status', (userIds, callback) => {
        if (Array.isArray(userIds) && typeof callback === 'function') {
            const statusMap = {};
            userIds.forEach(id => {
                statusMap[id] = connectedUsers.has(id.toString());
            });
            callback(statusMap);
        }
    });

    // Join explicit chat room (typically same as user ID for student support chat)
    socket.on('chat:join', (roomId) => {
        socket.join(roomId);
        console.log(`Socket joined chat room: ${roomId}`);
    });

    socket.on('chat:leave', (roomId) => {
        socket.leave(roomId);
        console.log(`Socket left chat room: ${roomId}`);
    });

    // Handle chat messages — Facebook Messenger real-time sync
    socket.on('chat:send', async (data) => {
        try {
            // Save to database
            const newMessage = await prisma.chatMessage.create({
                data: {
                    senderId: data.senderId,
                    receiverId: data.receiverId || null,
                    senderRole: data.senderRole,
                    message: data.text,
                    attachments: data.attachments || [],
                    roomId: data.roomId,
                    isRead: false
                },
                include: {
                    sender: {
                        select: { id: true, fullName: true, role: true, profilePhoto: true }
                    }
                }
            });

            // Format for client
            const messageToSend = {
                id: newMessage.id,
                text: newMessage.message,
                attachments: newMessage.attachments || [],
                sender: newMessage.sender?.fullName || data.sender,
                profilePhoto: newMessage.sender?.profilePhoto || null,
                senderRole: newMessage.senderRole,
                senderId: newMessage.sender?.id || data.senderId,
                timestamp: newMessage.createdAt,
                roomId: newMessage.roomId,
                isRead: false
            };

            // ✅ Facebook Messenger-style: Emit to BOTH the room AND receiver's personal room
            // This ensures the receiver always gets the message instantly even if they
            // haven't opened this conversation yet (their conversation list updates)
            io.to(data.roomId).emit('chat:message', messageToSend);
            
            // Also emit to receiver's personal room (they joined via socket.join(userId))
            if (data.receiverId && data.receiverId !== data.senderId) {
                io.to(data.receiverId).emit('chat:message', messageToSend);
            }
        } catch (error) {
            console.error('Socket chat save error:', error);
        }
    });

    // Handle typing indicators
    socket.on('chat:typing', (roomId) => {
        socket.to(roomId).emit('chat:typing', { roomId });
    });

    // WebRTC Audio/Video Calling Signaling
    socket.on('call:initiate', (data) => {
        // data: { targetUserId, callerName, callerPhoto, offer, isVideo }
        if (data.targetUserId) {
            console.log(`[Call] Call initiated from ${socket.userId} to ${data.targetUserId} (Video: ${data.isVideo})`);
            io.to(data.targetUserId).emit('call:incoming', {
                callerId: socket.userId,
                callerName: data.callerName,
                callerPhoto: data.callerPhoto,
                offer: data.offer,
                isVideo: data.isVideo
            });
        }
    });

    socket.on('call:answer', (data) => {
        // data: { targetUserId, answer }
        if (data.targetUserId) {
            console.log(`[Call] Call answered from ${socket.userId} to ${data.targetUserId}`);
            io.to(data.targetUserId).emit('call:answered', {
                answererId: socket.userId,
                answer: data.answer
            });
        }
    });

    socket.on('call:ice_candidate', (data) => {
        // data: { targetUserId, candidate }
        if (data.targetUserId) {
            io.to(data.targetUserId).emit('call:ice_candidate', {
                senderId: socket.userId,
                candidate: data.candidate
            });
        }
    });

    socket.on('call:end', (data) => {
        // data: { targetUserId }
        if (data.targetUserId) {
            console.log(`[Call] Call ended between ${socket.userId} and ${data.targetUserId}`);
            io.to(data.targetUserId).emit('call:ended', {
                senderId: socket.userId
            });
        }
    });

    socket.on('call:upgrade_request', (data) => {
        if (data.targetUserId) {
            io.to(data.targetUserId).emit('call:upgrade_request', { senderId: socket.userId });
        }
    });

    socket.on('call:upgrade_response', (data) => {
        if (data.targetUserId) {
            io.to(data.targetUserId).emit('call:upgrade_response', { senderId: socket.userId, accepted: data.accepted });
        }
    });

    socket.on('call:renegotiate_offer', (data) => {
        if (data.targetUserId) {
            io.to(data.targetUserId).emit('call:renegotiate_offer', {
                senderId: socket.userId,
                offer: data.offer
            });
        }
    });

    socket.on('call:renegotiate_answer', (data) => {
        if (data.targetUserId) {
            io.to(data.targetUserId).emit('call:renegotiate_answer', {
                senderId: socket.userId,
                answer: data.answer
            });
        }
    });

    // Handle notifications
    socket.on('send_notification', (data) => {
        io.to(data.userId).emit('new_notification', data);
    });

    // ─────────────────────────────────────────────────────────────
    // CEREMONY REAL-TIME EVENTS (MC ↔ Staff synchronization)
    // ─────────────────────────────────────────────────────────────

    // Join the shared ceremony room (both MC and Staff join this)
    socket.on('ceremony:join', (data) => {
        const campus = data?.campus || socket.decodedUser?.campus || 'HCM';
        const roomName = `ceremony_${campus}`;
        socket.join(roomName);
        const role = data?.role || 'unknown';
        const name = data?.name || 'Unknown';
        console.log(`🎓 ${name} (${role}) joined ${roomName} room`);
        // Notify others in ceremony room that someone joined
        socket.to(roomName).emit('ceremony:user_joined', { name, role, socketId: socket.id });
    });

    // NOTE: ceremony:ticket_scanned is now ONLY emitted server-side from ticketController.js
    // The legacy client-relay was removed to prevent duplicate events in the ceremony room

    // Staff emits this after confirming a student is seated → MC sees it
    socket.on('ceremony:seat_confirmed', (data) => {
        const campus = data?.campus || socket.decodedUser?.campus || 'HCM';
        io.to(`ceremony_${campus}`).emit('ceremony:seat_confirmed', {
            ...data,
            timestamp: new Date()
        });
        console.log(`💺 Seat confirmed: ${data.studentName} → ${data.seatNumber}`);
    });

    // ─────────────────────────────────────────────────────────────
    // SEAT MANAGEMENT REAL-TIME (Staff drag & drop sync)
    // ─────────────────────────────────────────────────────────────
    socket.on('seats:join', (data) => {
        const campus = data?.campus || socket.decodedUser?.campus || 'HCM';
        socket.join(`seats-live_${campus}`);
    });

    socket.on('seats:leave', (data) => {
        const campus = data?.campus || socket.decodedUser?.campus || 'HCM';
        socket.leave(`seats-live_${campus}`);
    });

    // MC or Staff emits to broadcast any ceremony announcement
    socket.on('ceremony:announcement', (data) => {
        const campus = data?.campus || socket.decodedUser?.campus || 'HCM';
        io.to(`ceremony_${campus}`).emit('ceremony:announcement', {
            ...data,
            timestamp: new Date()
        });
    });

    // ─────────────────────────────────────────────────────────────

    socket.on('disconnect', () => {
        if (socket.userId && connectedUsers.has(socket.userId)) {
            const userSockets = connectedUsers.get(socket.userId);
            userSockets.delete(socket.id);

            if (userSockets.size === 0) {
                connectedUsers.delete(socket.userId);
                // Broadcast offline status to all connected sockets (for chat real-time sync)
                io.emit('user:offline', { userId: socket.userId });
            }
        }
        socket.leave('ceremony');
    });
});

// Make io accessible to routes
app.set('io', io);

// Error handler middleware (must be last)
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
    });
});

// Initialize Background Tasks (Cron Jobs)
startCronJobs();

// Start server
const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🎓 Stitch Ceremony Registration API                ║
║                                                       ║
║   Server running on port: ${PORT}                      ║
║   Environment: ${process.env.NODE_ENV || 'development'}║
║   Socket.io: Active                                   ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error(`❌ Unhandled Rejection: ${err.message}`);
    httpServer.close(() => process.exit(1));
});

export default app;
