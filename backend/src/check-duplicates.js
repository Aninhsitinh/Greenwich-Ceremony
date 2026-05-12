import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function check() {
  const duplicates = await prisma.$queryRaw`
    SELECT "seatNumber", status, COUNT(*) 
    FROM "SeatBooking" 
    GROUP BY "seatNumber", status 
    HAVING COUNT(*) > 1
  `;
  console.log('Duplicates:', duplicates);
  
  const all = await prisma.seatBooking.findMany({
    take: 10,
    orderBy: { createdAt: 'desc' }
  });
  console.log('Recent bookings:', all);
}

check().catch(console.error).finally(() => prisma.$disconnect());
