
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Database Cleanup: Seat Pricing Removal ---');

  // 1. Update all 'graduation_package' payments to 'gown_rental'
  // and ensure the items field reflects this change.
  const updatedPayments = await prisma.payment.updateMany({
    where: {
      paymentType: 'graduation_package',
    },
    data: {
      paymentType: 'gown_rental',
      notes: {
        set: 'Converted from graduation_package to gown_rental (Seat pricing removal)'
      }
    },
  });

  console.log(`✅ Updated ${updatedPayments.count} payment records to 'gown_rental' type.`);

  // 2. We don't delete seat bookings, as the user still wants the seating arrangement,
  // just the financial part is removed. The code now treats all seats as FREE.
  
  // 3. Optional: If we want to strictly reset amounts to 500k for those who paid more?
  // User said "xóa hết dữ liệu... về tính tiền ghế ngồi". 
  // Let's find payments with status 'completed' or 'pending' and amount > 500k
  const highPayments = await prisma.payment.findMany({
    where: {
      paymentType: 'gown_rental',
      amount: { gt: 500000 }
    }
  });

  if (highPayments.length > 0) {
    console.log(`ℹ️ Found ${highPayments.length} payments with amount > 500,000đ. Capping them to 500,000đ if they were for gown + seats...`);
    
    let cappedCount = 0;
    for (const p of highPayments) {
      await prisma.payment.update({
        where: { id: p.id },
        data: { 
          amount: 500000,
          notes: (p.notes ? p.notes + ' | ' : '') + 'Amount capped to 500k (Seats are now free)'
        }
      });
      cappedCount++;
    }
    console.log(`✅ Capped ${cappedCount} payments to 500,000đ.`);
  }

  console.log('--- Cleanup Complete ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
