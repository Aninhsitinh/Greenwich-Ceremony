import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanup() {
    console.log('Starting chat cleanup...');
    
    // 1. Delete all rooms with < 2 members
    const allRooms = await prisma.chatRoom.findMany({
        where: { isGroup: false },
        include: { members: true }
    });
    
    let deletedCount = 0;
    const validRooms = [];
    
    for (const room of allRooms) {
        if (room.members.length < 2) {
            await prisma.chatRoom.delete({ where: { id: room.id } });
            deletedCount++;
        } else {
            validRooms.push(room);
        }
    }
    console.log(`Deleted ${deletedCount} invalid/empty rooms.`);
    
    // 2. Find duplicate DM rooms between same pairs of users
    const pairs = new Map(); // key: "userId1_userId2" (sorted), value: [room1, room2, ...]
    
    for (const room of validRooms) {
        if (room.members.length === 2) {
            const memberIds = [room.members[0].userId, room.members[1].userId].sort();
            const pairKey = memberIds.join('_');
            
            if (!pairs.has(pairKey)) {
                pairs.set(pairKey, []);
            }
            pairs.get(pairKey).push(room);
        }
    }
    
    let mergedCount = 0;
    
    for (const [pairKey, rooms] of pairs.entries()) {
        if (rooms.length > 1) {
            // Sort rooms by creation date, oldest first
            rooms.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            
            // Keep the oldest room as the main room
            const mainRoom = rooms[0];
            const duplicateRooms = rooms.slice(1);
            
            for (const dup of duplicateRooms) {
                // Reassign messages to mainRoom
                await prisma.chatMessage.updateMany({
                    where: { roomId: dup.id },
                    data: { roomId: mainRoom.id }
                });
                
                // Delete duplicate room
                await prisma.chatRoom.delete({ where: { id: dup.id } });
                mergedCount++;
            }
            console.log(`Merged ${duplicateRooms.length} duplicate rooms for pair: ${pairKey}`);
        }
    }
    
    console.log(`Cleanup completed! Merged ${mergedCount} duplicate rooms.`);
}

cleanup()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
