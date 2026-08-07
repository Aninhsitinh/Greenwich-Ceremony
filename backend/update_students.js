import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    await prisma.user.updateMany({ where: { email: 'studenthn@greenwich.edu.vn' }, data: { studentId: 'GCH220001' } });
    await prisma.user.updateMany({ where: { email: 'studentdn@greenwich.edu.vn' }, data: { studentId: 'GCD220001' } });
    await prisma.user.updateMany({ where: { email: 'studentct@greenwich.edu.vn' }, data: { studentId: 'GCC220001' } });
    console.log('Updated student IDs to 6 digits (2 for year, 4 for ID)');
}

main().catch(console.error).finally(() => prisma.$disconnect());
