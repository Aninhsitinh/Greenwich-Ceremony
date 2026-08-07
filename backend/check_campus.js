import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const users = await prisma.user.findMany({
        where: {
            email: {
                in: ['staffhn@greenwich.edu.vn', 'staffdn@greenwich.edu.vn', 'staffct@greenwich.edu.vn', 'adminhn@greenwich.edu.vn', 'admindn@greenwich.edu.vn', 'adminct@greenwich.edu.vn']
            }
        },
        select: { email: true, campus: true, role: true }
    });
    console.log(users);
}
main().finally(() => prisma.$disconnect());
