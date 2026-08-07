import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const password = await bcrypt.hash('123456', 10);
    const students = [
        { email: 'studenthn@greenwich.edu.vn', fullName: 'Student Ha Noi', campus: 'HN', studentId: 'GCH20001' },
        { email: 'studentdn@greenwich.edu.vn', fullName: 'Student Da Nang', campus: 'DN', studentId: 'GCD20001' },
        { email: 'studentct@greenwich.edu.vn', fullName: 'Student Can Tho', campus: 'CT', studentId: 'GCC20001' }
    ];

    for (const s of students) {
        const existing = await prisma.user.findFirst({ where: { email: s.email } });
        if (existing) {
            console.log(`User ${s.email} already exists.`);
        } else {
            await prisma.user.create({
                data: {
                    email: s.email,
                    password: password,
                    fullName: s.fullName,
                    role: 'student',
                    campus: s.campus,
                    studentId: s.studentId,
                    status: 'active'
                }
            });
            console.log(`Created student: ${s.email} (${s.campus})`);
        }
    }
}

main().catch(console.error).finally(() => prisma.$disconnect());
