/**
 * Seat Data Migration Script
 * 
 * Mục tiêu:
 * - Giữ nguyên ghế sinh viên (seatType = 'student')
 * - Di chuyển ghế khách (seatType = 'guest') hiện có → vào hàng A hoặc B của cùng section
 * - Nếu không có chỗ trống ở hàng A/B, gán vào bất kỳ section nào còn chỗ
 * 
 * Chạy: node scripts/migrate-seat-data.js
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ── Định nghĩa vùng parent (Hàng A và B) ──
const PARENT_ROWS = ['A', 'B'];
const SECTIONS = ['L1', 'L2', 'CL', 'CR', 'R1', 'R2'];
const SECTION_COLS = { 'L1': 14, 'L2': 14, 'CL': 13, 'CR': 13, 'R1': 14, 'R2': 14 };

// Sinh ra tất cả ghế trong vùng phụ huynh (hàng A, B)
function getAllParentSeats() {
    const seats = [];
    for (const section of SECTIONS) {
        for (const row of PARENT_ROWS) {
            for (let col = 1; col <= SECTION_COLS[section]; col++) {
                seats.push(`${section}-${row}${col}`);
            }
        }
    }
    return seats;
}

async function main() {
    console.log('🚀 Starting seat data migration...\n');

    // 1. Lấy tất cả ghế đã booked
    const allBookings = await prisma.seatBooking.findMany({
        where: { status: { not: 'cancelled' } },
        include: { user: { select: { fullName: true, studentId: true } } }
    });

    const studentBookings = allBookings.filter(b => b.seatType === 'student');
    const guestBookings = allBookings.filter(b => b.seatType === 'guest');

    console.log(`📊 Current state:`);
    console.log(`   Student seats: ${studentBookings.length}`);
    console.log(`   Guest seats (to migrate): ${guestBookings.length}\n`);

    if (guestBookings.length === 0) {
        console.log('✅ No guest seats to migrate. Done!');
        return;
    }

    // 2. Tìm các ghế hàng A/B đã bị chiếm
    const occupiedSeatNumbers = new Set(allBookings.map(b => b.seatNumber));

    // 3. Lấy danh sách ghế trống trong vùng phụ huynh
    const allParentSeats = getAllParentSeats();
    const availableParentSeats = allParentSeats.filter(s => !occupiedSeatNumbers.has(s));

    console.log(`🪑 Available parent zone seats (Row A/B): ${availableParentSeats.length}`);

    // 4. Di chuyển guest seats vào vùng phụ huynh
    let migratedCount = 0;
    let failedCount = 0;

    for (const guestBooking of guestBookings) {
        if (availableParentSeats.length === 0) {
            console.warn(`⚠️  No more parent zone seats available! Keeping: ${guestBooking.seatNumber}`);
            failedCount++;
            continue;
        }

        const newSeatNumber = availableParentSeats.shift(); // Lấy ghế đầu tiên còn trống
        const [sectionPart, seatIdPart] = newSeatNumber.split('-');
        const rowLetter = seatIdPart.charAt(0).toLowerCase();
        const seatCol = parseInt(seatIdPart.substring(1));

        try {
            await prisma.seatBooking.update({
                where: { id: guestBooking.id },
                data: {
                    seatNumber: newSeatNumber,
                    seatSection: sectionPart,
                    rowLetter: rowLetter,
                    seatGroup: Math.ceil(seatCol / 2),
                }
            });

            // Đánh dấu ghế mới là đã dùng
            occupiedSeatNumbers.add(newSeatNumber);
            migratedCount++;
            console.log(`  ✅ ${guestBooking.user?.fullName || 'Guest'} (${guestBooking.seatNumber}) → ${newSeatNumber}`);
        } catch (err) {
            console.error(`  ❌ Failed to migrate ${guestBooking.id}:`, err.message);
            failedCount++;
        }
    }

    console.log(`\n📋 Migration complete:`);
    console.log(`   ✅ Migrated: ${migratedCount} guest seats`);
    if (failedCount > 0) console.log(`   ❌ Failed: ${failedCount}`);
    console.log('\n✨ Done!');
}

main()
    .catch(e => {
        console.error('❌ Migration failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
