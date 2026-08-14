import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

// Override DATABASE_URL to use DIRECT_URL for DDL operation
process.env.DATABASE_URL = process.env.DIRECT_URL;

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DIRECT_URL,
    },
  },
});

async function main() {
    await prisma.$executeRawUnsafe(`DROP INDEX IF EXISTS "unique_active_seat";`);
    console.log("Index 'unique_active_seat' dropped successfully via DIRECT_URL!");
    
    const result = await prisma.$queryRawUnsafe(`SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'SeatBooking';`);
    console.log(result);
}

main().catch(console.error).finally(() => prisma.$disconnect());
