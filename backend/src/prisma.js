import { PrismaClient } from '@prisma/client';

// ──────────────────────────────────────────────────────────────
//  Prisma Connection Pool — tối ưu cho Supabase PgBouncer
//  Tài liệu: https://www.prisma.io/docs/guides/performance-and-optimization/connection-management
// ──────────────────────────────────────────────────────────────

const prismaConfig = {
    datasources: {
        db: {
            url: process.env.DATABASE_URL,
        },
    },
    log: process.env.NODE_ENV === 'development'
        // Development: chỉ log query chậm > 2 giây và errors
        ? [
            { emit: 'event', level: 'error' },
            { emit: 'event', level: 'warn' },
        ]
        // Production: chỉ log errors
        : [
            { emit: 'event', level: 'error' },
        ],
};

// Prevent multiple instances of Prisma Client in development (Hot Reload)
const globalForPrisma = globalThis;

export const prisma =
    globalForPrisma.prisma ||
    new PrismaClient(prismaConfig);

// Log slow/error events
prisma.$on('error', (e) => {
    console.error('[Prisma] DB Error:', e.message);
});

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma;
}

// ──────────────────────────────────────────────────────────────
//  Graceful shutdown — đóng kết nối DB khi server tắt
//  Thiếu cái này → mỗi lần deploy sẽ leak connections
// ──────────────────────────────────────────────────────────────
process.on('beforeExit', async () => {
    await prisma.$disconnect();
});

process.on('SIGINT', async () => {
    await prisma.$disconnect();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    await prisma.$disconnect();
    process.exit(0);
});

export default prisma;
