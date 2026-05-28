import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting chat room migration...');
  
  // Find all distinct roomIds in ChatMessage
  const messages = await prisma.chatMessage.findMany({
    select: {
      roomId: true,
    },
    distinct: ['roomId'],
  });
  
  console.log(`Found ${messages.length} unique room IDs in ChatMessage.`);

  for (const msg of messages) {
    const roomId = msg.roomId;
    
    // Check if room exists
    const existingRoom = await prisma.chatRoom.findUnique({
      where: { id: roomId },
    });
    
    if (!existingRoom) {
      console.log(`Creating ChatRoom for ID: ${roomId}`);
      await prisma.chatRoom.create({
        data: {
          id: roomId,
          name: 'Support Chat',
          isGroup: false,
        },
      });
      
      // If roomId is a valid user ID (student), make them a member
      const user = await prisma.user.findUnique({
        where: { id: roomId },
      });
      
      if (user) {
        console.log(`Adding member ${user.fullName} (${user.id}) to ChatRoom ${roomId}`);
        await prisma.roomMember.create({
          data: {
            roomId: roomId,
            userId: user.id,
          },
        }).catch(err => {
          console.warn(`Could not add RoomMember for user ${user.id}:`, err.message);
        });
      }
    }
  }

  console.log('Chat room migration completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error migrating chat rooms:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
