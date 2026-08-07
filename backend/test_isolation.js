import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const hnRegistrations = await prisma.registration.findMany({
        where: { user: { campus: 'HN' } },
        include: { user: true }
    });
    
    console.log(`HN Registrations count: ${hnRegistrations.length}`);
    
    const ctRegistrations = await prisma.registration.findMany({
        where: { user: { campus: 'CT' } },
        include: { user: true }
    });
    
    console.log(`CT Registrations count: ${ctRegistrations.length}`);
    
    const allRegistrations = await prisma.registration.findMany({
        include: { user: true }
    });
    console.log(`All Registrations count: ${allRegistrations.length}`);
}

main().finally(() => prisma.$disconnect());
