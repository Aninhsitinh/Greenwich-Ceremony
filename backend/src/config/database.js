import prisma from '../prisma.js';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log(`✅ Prisma PostgreSQL Connected Successfully!`);

    // Run Raw SQL to clean up legacy indexes that conflict with multi-campus operation
    try {
      console.log(`🔍 [DB] Verifying multi-campus compatibility...`);
      
      // DROP the old global unique index on seatNumber — it blocks multi-campus seat assignment
      // because the same seat code (e.g. CL-A1) legitimately exists across all 4 campuses.
      // Duplicate-seat prevention is now handled in application logic (seatController.js)
      // which filters by campus before allowing assignment.
      await prisma.$executeRawUnsafe(`
        DROP INDEX IF EXISTS unique_active_seat;
      `);

      console.log(`⚡ [DB] Multi-campus seat index cleanup complete.`);
    } catch (dbError) {
      console.warn(`⚠️ [DB] Warning: Could not clean up legacy indexes: ${dbError.message}`);
    }
  } catch (error) {
    console.error(`❌ Prisma Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
