import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
    await prisma.$executeRawUnsafe(`DROP INDEX "unique_active_seat";`);
    console.log("Index 'unique_active_seat' dropped successfully!");
}

main().catch(console.error).finally(() => prisma.$disconnect());
