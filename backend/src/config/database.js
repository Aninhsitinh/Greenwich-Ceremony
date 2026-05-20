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
      // (Keep as raw SQL because Prisma doesn't natively support partial unique indexes with WHERE clauses easily)
      await prisma.$executeRawUnsafe(`
        CREATE UNIQUE INDEX IF NOT EXISTS unique_active_seat 
        ON "SeatBooking" ("seatNumber") 
        WHERE status != 'cancelled';
      `);

      console.log(`⚡ [DB] Seat booking unique constraint verified.`);
    } catch (dbError) {
      console.warn(`⚠️ [DB] Warning: Could not create performance indexes: ${dbError.message}`);
    }
  } catch (error) {
    console.error(`❌ Prisma Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
