import admin from 'firebase-admin';

const initializeFirebase = () => {
    try {
        if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PRIVATE_KEY) {
            console.warn('Firebase configuration is missing in .env. Uploads to Firebase will fail.');
            return null;
        }

        // Format private key properly if it comes from .env as a string
        const privateKey = process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n');

        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.FIREBASE_PROJECT_ID,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                privateKey: privateKey
            }),
            storageBucket: process.env.FIREBASE_STORAGE_BUCKET
        });

        console.log('Firebase Admin initialized successfully');
        return admin;
    } catch (error) {
        console.error('Firebase Admin initialization error:', error);
        return null;
    }
};

const firebaseApp = initializeFirebase();
const bucket = firebaseApp ? admin.storage().bucket() : null;

export { admin, bucket };
