import { verifyToken } from '../config/jwt.js';
import prisma from '../prisma.js';
import { withCache, TTL } from '../utils/cache.js';

export const protect = async (req, res, next) => {
    let token;

    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route',
        });
    }

    try {
        // Verify token
        const decoded = verifyToken(token);

        if (!decoded) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token',
            });
        }

        // Get user from token, cached for 5 minutes (TTL.SETTINGS) to prevent DB overload
        const cacheKey = `auth:user:${decoded.id}`;
        req.user = await withCache(cacheKey, async () => {
            return await prisma.user.findUnique({
                where: { id: decoded.id }
            });
        }, TTL.SETTINGS);

        if (!req.user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        if (req.user.status !== 'active') {
            return res.status(403).json({
                success: false,
                message: 'Account is inactive or suspended',
            });
        }

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route',
        });
    }
};

// Role-based authorization middleware
export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `User role '${req.user.role}' is not authorized to access this route`,
            });
        }

        next();
    };
};

// Optional protect middleware: populates req.user if valid token provided, but doesn't block unauthenticated guests
export const optionalProtect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return next();
    }

    try {
        const decoded = verifyToken(token);
        if (decoded && decoded.id) {
            const cacheKey = `auth:user:${decoded.id}`;
            const user = await withCache(cacheKey, async () => {
                return await prisma.user.findUnique({
                    where: { id: decoded.id }
                });
            }, TTL.SETTINGS);

            if (user && user.status === 'active') {
                req.user = user;
            }
        }
    } catch (error) {
        // Silently continue as unauthenticated guest
    }

    next();
};

// Alias for authorize (for compatibility)
export const restrictTo = authorize;
