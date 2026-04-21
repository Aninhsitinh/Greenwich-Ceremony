import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cấu hình dotenv trỏ thẳng vào file .env trong thư mục backend
dotenv.config({ path: path.join(__dirname, '../.env') });

const prisma = new PrismaClient();

const exportData = async () => {
    try {
        console.log('🔍 Starting data extraction from LOCAL database...');
        
        // 1. Fetch data from all tables in dependency order
        const data = {
            users: await prisma.user.findMany(),
            systemSettings: await prisma.systemSettings.findMany(),
            registrations: await prisma.registration.findMany(),
            announcements: await prisma.announcement.findMany(),
            posts: await prisma.post.findMany(),
            payments: await prisma.payment.findMany(),
            photoGalleries: await prisma.photoGallery.findMany(),
            processionQueues: await prisma.processionQueue.findMany(),
            tickets: await prisma.ticket.findMany(),
            seatBookings: await prisma.seatBooking.findMany(),
            gownCollections: await prisma.gownCollection.findMany(),
            notifications: await prisma.notification.findMany(),
            chatMessages: await prisma.chatMessage.findMany(),
        };

        console.log('✅ Extraction complete. Summarizing:');
        Object.entries(data).forEach(([table, rows]) => {
            console.log(`   - ${table}: ${rows.length} rows`);
        });

        // 2. Generate the seed_migration.js content
        const seedContent = `
import dotenv from 'dotenv';
import prisma from './prisma.js';

dotenv.config();

const migrate = async () => {
    try {
        console.log('🚀 Starting Migration to REMOTE (Supabase)...');

        // Order matters for Foreign Key constraints
        const tables = [
            'user', 'systemSettings', 'registration', 'announcement', 
            'post', 'payment', 'photoGallery', 'processionQueue', 
            'ticket', 'seatBooking', 'gownCollection', 'notification', 'chatMessage'
        ];

        // 1. Optional: Clear remote data (Uncomment if you want a clean wipe)
        /*
        console.log('🧹 Clearing remote data...');
        for (const table of [...tables].reverse()) {
            await prisma[table].deleteMany();
        }
        */

        // 2. Insert data mappings
        const dataDump = ${JSON.stringify(data, null, 2)};

        console.log('📥 Inserting Users...');
        if (dataDump.users.length > 0) {
            // Using create one by one or createMany if DB supports it
            await prisma.user.createMany({ data: dataDump.users, skipDuplicates: true });
        }

        console.log('📥 Inserting System Settings...');
        if (dataDump.systemSettings.length > 0) {
            await prisma.systemSettings.createMany({ data: dataDump.systemSettings, skipDuplicates: true });
        }

        console.log('📥 Inserting Registrations...');
        if (dataDump.registrations.length > 0) {
            await prisma.registration.createMany({ data: dataDump.registrations, skipDuplicates: true });
        }

        console.log('📥 Inserting Announcements...');
        if (dataDump.announcements.length > 0) {
            await prisma.announcement.createMany({ data: dataDump.announcements, skipDuplicates: true });
        }

        console.log('📥 Inserting Posts...');
        if (dataDump.posts.length > 0) {
            await prisma.post.createMany({ data: dataDump.posts, skipDuplicates: true });
        }

        console.log('📥 Inserting Payments...');
        if (dataDump.payments.length > 0) {
            await prisma.payment.createMany({ data: dataDump.payments, skipDuplicates: true });
        }

        console.log('📥 Inserting Photo Gallery...');
        if (dataDump.photoGalleries.length > 0) {
            await prisma.photoGallery.createMany({ data: dataDump.photoGalleries, skipDuplicates: true });
        }

        console.log('📥 Inserting Procession Queues...');
        if (dataDump.processionQueues.length > 0) {
            await prisma.processionQueue.createMany({ data: dataDump.processionQueues, skipDuplicates: true });
        }

        console.log('📥 Inserting Tickets...');
        if (dataDump.tickets.length > 0) {
            await prisma.ticket.createMany({ data: dataDump.tickets, skipDuplicates: true });
        }

        console.log('📥 Inserting Seat Bookings...');
        if (dataDump.seatBookings.length > 0) {
            await prisma.seatBooking.createMany({ data: dataDump.seatBookings, skipDuplicates: true });
        }

        console.log('📥 Inserting Gown Collections...');
        if (dataDump.gownCollections.length > 0) {
            await prisma.gownCollection.createMany({ data: dataDump.gownCollections, skipDuplicates: true });
        }

        console.log('📥 Inserting Notifications...');
        if (dataDump.notifications.length > 0) {
            await prisma.notification.createMany({ data: dataDump.notifications, skipDuplicates: true });
        }

        console.log('📥 Inserting Chat Messages...');
        if (dataDump.chatMessages.length > 0) {
            await prisma.chatMessage.createMany({ data: dataDump.chatMessages, skipDuplicates: true });
        }

        console.log('✨ MIGRATION COMPLETE! All data is now on Supabase.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
};

migrate();
`;

        // 3. Write to file
        const outputPath = path.join(__dirname, 'seed_migration.js');
        fs.writeFileSync(outputPath, seedContent);
        
        console.log('\\n✅ Success! File created at: src/seed_migration.js');
        console.log('👉 Next step: Change your .env to SUPABASE and run: node src/seed_migration.js');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Extraction failed:', error);
        process.exit(1);
    }
};

exportData();
