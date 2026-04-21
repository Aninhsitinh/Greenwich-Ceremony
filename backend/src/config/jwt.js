import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

export const generateToken = (userId) => {
    const secret = process.env.JWT_SECRET;
    const expire = process.env.JWT_EXPIRE || '24h';

    if (!secret) {
        console.error('❌ [JWT] JWT_SECRET is missing!');
        throw new Error('JWT_SECRET is not configured');
    }

    return jwt.sign({ id: userId }, secret, {
        expiresIn: expire,
    });
};

export const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return null;
    }
};
