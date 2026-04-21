import { OAuth2Client } from 'google-auth-library';
import dotenv from 'dotenv';

dotenv.config();

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;

if (!GOOGLE_CLIENT_ID) {
    console.error('❌ [AUTH] GOOGLE_CLIENT_ID is not defined in environment variables!');
}

const client = new OAuth2Client(GOOGLE_CLIENT_ID);

/**
 * Verify a Google ID token and return the user payload.
 * @param {string} idToken - The ID token from Google Sign-In
 * @returns {Promise<{email: string, name: string, picture: string, sub: string}>}
 */
export const verifyGoogleToken = async (idToken) => {
    const ticket = await client.verifyIdToken({
        idToken,
        audience: GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    return {
        email: payload.email,
        name: payload.name,
        picture: payload.picture,
        googleId: payload.sub, // Google unique user ID
        emailVerified: payload.email_verified,
    };
};

export default client;
