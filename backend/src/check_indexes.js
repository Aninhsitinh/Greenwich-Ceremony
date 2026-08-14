import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DIRECT_URL,
    },
  },
});

async function main() {
    console.log('=== 1. ALL INDEXES on SeatBooking ===');
    const indexes = await prisma.$queryRawUnsafe(`SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'SeatBooking';`);
    console.log(indexes);

    console.log('\n=== 2. ALL CONSTRAINTS on SeatBooking ===');
    const constraints = await prisma.$queryRawUnsafe(`
        SELECT conname, contype, pg_get_constraintdef(oid) as def
        FROM pg_constraint 
        WHERE conrelid = '"SeatBooking"'::regclass;
    `);
    console.log(constraints);

    console.log('\n=== 3. ALL TRIGGERS on SeatBooking ===');
    const triggers = await prisma.$queryRawUnsafe(`
        SELECT trigger_name, event_manipulation, action_statement 
        FROM information_schema.triggers 
        WHERE event_object_table = 'SeatBooking';
    `);
    console.log(triggers);

    console.log('\n=== 4. ALL UNIQUE indexes/constraints on seatNumber ===');
    const uniques = await prisma.$queryRawUnsafe(`
        SELECT
            i.relname AS index_name,
            ix.indisunique AS is_unique,
            pg_get_indexdef(ix.indexrelid) AS index_def
        FROM pg_index ix
        JOIN pg_class t ON t.oid = ix.indrelid
        JOIN pg_class i ON i.oid = ix.indexrelid
        JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = ANY(ix.indkey)
        WHERE t.relname = 'SeatBooking' AND a.attname = 'seatNumber';
    `);
    console.log(uniques);

    console.log('\n=== 5. RLS Policies on SeatBooking ===');
    const rls = await prisma.$queryRawUnsafe(`
        SELECT polname, polcmd, pg_get_expr(polqual, polrelid) as qual
        FROM pg_policy
        WHERE polrelid = '"SeatBooking"'::regclass;
    `);
    console.log(rls);

    console.log('\n=== 6. Existing active (non-cancelled) seat bookings - sample ===');
    const activeBookings = await prisma.$queryRawUnsafe(`
        SELECT id, "userId", "seatNumber", "seatType", status 
        FROM "SeatBooking" 
        WHERE status != 'cancelled' 
        ORDER BY "seatNumber" 
        LIMIT 20;
    `);
    console.log(activeBookings);
}

main().catch(console.error).finally(() => prisma.$disconnect());
