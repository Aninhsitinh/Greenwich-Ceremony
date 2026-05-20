import prisma from '../prisma.js';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log(`✅ Prisma PostgreSQL Connected Successfully!`);

    // Run Raw SQL to ensure high performance indices are created automatically
    try {
      console.log(`🔍 [DB] Verifying and applying index optimizations...`);
      
      // 1. Partial Unique Index on SeatBooking to prevent duplicate active seats (race conditions)
      await prisma.$executeRawUnsafe(`
        CREATE UNIQUE INDEX IF NOT EXISTS unique_active_seat 
        ON "SeatBooking" ("seatNumber") 
        WHERE status != 'cancelled';
      `);
      
      // 2. Index on User for fast searching (Staff search student/MC analytics)
      await prisma.$executeRawUnsafe(`
        CREATE INDEX IF NOT EXISTS idx_user_search_fields 
        ON "User" ("fullName", "studentId", "major");
      `);

      console.log(`⚡ [DB] Performance indexes applied successfully.`);
    } catch (dbError) {
      console.warn(`⚠️ [DB] Warning: Could not create performance indexes: ${dbError.message}`);
    }
  } catch (error) {
    console.error(`❌ Prisma Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
