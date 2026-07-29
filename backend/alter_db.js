import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function run() {
  try {
    console.log('Altering GownCollection...');
    await prisma.$executeRawUnsafe(`ALTER TABLE "GownCollection" ALTER COLUMN "size" TYPE TEXT USING "size"::text;`);
    console.log('Altering Registration...');
    await prisma.$executeRawUnsafe(`ALTER TABLE "Registration" ALTER COLUMN "gownSize" TYPE TEXT USING "gownSize"::text;`);
    console.log('Dropping GownSize type...');
    await prisma.$executeRawUnsafe(`DROP TYPE "GownSize" CASCADE;`);
    console.log('Success!');
  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}

run();
