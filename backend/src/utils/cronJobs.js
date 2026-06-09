import cron from 'node-cron';
import prisma from '../prisma.js';
import { sendCeremonyReminderEmail } from './emailService.js';

export const startCronJobs = () => {
    // Run every day at 8:00 AM
    cron.schedule('0 8 * * *', async () => {
        try {
            console.log('⏳ Running daily cron job: Ceremony Reminders...');
            const settings = await prisma.systemSettings.findFirst();
            if (!settings || !settings.ceremonyDate) return;

            const ceremonyDate = new Date(settings.ceremonyDate);
            const today = new Date();
            const timeDiff = ceremonyDate.getTime() - today.getTime();
            const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

            // If ceremony is exactly 3 days away
            if (daysDiff === 3) {
                console.log('🎓 Ceremony is 3 days away! Sending reminders...');
                
                // Get all users who have registered and paid
                const usersToRemind = await prisma.user.findMany({
                    where: {
                        role: 'student',
                        journeyRegistrationCompleted: true,
                        journeyPaymentCompleted: true
                    }
                });

                let sentCount = 0;
                for (const user of usersToRemind) {
                    const result = await sendCeremonyReminderEmail({
                        email: user.email,
                        fullName: user.fullName,
                        ceremonyDate: settings.ceremonyDate,
                        location: settings.ceremonyLocation
                    });
                    if (result.success) sentCount++;
                }
                console.log(`✅ Sent ${sentCount} reminders.`);
            }
        } catch (error) {
            console.error('Cron job error (Reminders):', error);
        }
    });

    console.log('✅ Cron jobs initialized.');
};
