
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function migrate() {
  console.log('🚀 Starting "Best Effort" Seat Migration...');

  try {
    const bookings = await prisma.seatBooking.findMany({
      where: {
        OR: [
            { seatSection: null },
            { seatNumber: { contains: '.' } }
        ],
        status: { not: 'cancelled' }
      }
    });

    console.log(`Found ${bookings.length} seats to migrate.`);

    let successCount = 0;
    for (const booking of bookings) {
      try {
        // Parse old format: "a.1.1" (row.group.type)
        const parts = booking.seatNumber.toLowerCase().split('.');
        
        if (parts.length < 3) {
            console.log(`Skipping seat with unknown format: ${booking.seatNumber}`);
            continue;
        }

        const rowChar = parts[0];
        const groupNum = parseInt(parts[1]);
        const typeNum = parseInt(parts[2]); // 1: Student, 2: Guest

        const rowLabel = rowChar.toUpperCase();
        let section = 'L1';
        let col = 1;

        // Best effort horizontal distribution
        if (groupNum <= 7) {
            section = 'L1';
            col = (groupNum - 1) * 2 + typeNum;
        } else if (groupNum <= 14) {
            section = 'L2';
            col = (groupNum - 8) * 2 + typeNum;
        } else if (groupNum <= 20) {
            section = 'CL';
            col = (groupNum - 15) * 2 + typeNum;
        } else {
            // Overspill to CR
            section = 'CR';
            col = (groupNum - 21) * 2 + typeNum;
        }

        const newSeatId = `${section}-${rowLabel}${col}`;

        console.log(`Migrating ${booking.seatNumber} -> ${newSeatId}`);

        await prisma.seatBooking.update({
          where: { id: booking.id },
          data: {
            seatNumber: newSeatId,
            seatSection: section,
            rowLetter: rowChar,
            seatGroup: groupNum
          }
        });

        successCount++;
      } catch (err) {
        console.error(`Failed to migrate seat ${booking.seatNumber}:`, err.message);
      }
    }

    console.log(`✅ Migration completed! Successfully updated ${successCount} seats.`);
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

migrate();
