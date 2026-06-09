import prisma from '../prisma.js';
import { withCache, invalidateCache, TTL } from '../utils/cache.js';

// Get current system settings
export const getSettings = async (req, res) => {
    try {
        // Cache settings 5 phút — admin hiếm khi thay đổi
        const settings = await withCache('system:settings', async () => {
            let s = await prisma.systemSettings.findFirst();
            if (!s) {
                s = await prisma.systemSettings.create({
                    data: {
                        ceremonyDate: new Date('2026-03-13T09:00:00'),
                        registrationDeadline: new Date('2026-02-20T17:00:00'),
                        gownCollectionStartDate: new Date('2026-02-20T09:00:00'),
                        gownCollectionEndDate: new Date('2026-02-20T17:00:00'),
                    }
                });
            }
            return s;
        }, TTL.SETTINGS);

        res.status(200).json({ success: true, data: settings });
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ success: false, message: 'Error fetching system settings' });
    }
};

export const updateSettings = async (req, res) => {
    try {
        const payload = req.body;
        const updates = {};

        const parseDate = (dateStr) => {
            if (!dateStr) return undefined;
            if (dateStr.length === 16) return new Date(`${dateStr}:00.000Z`);
            return new Date(dateStr);
        };

        if (payload.ceremonyDate) updates.ceremonyDate = parseDate(payload.ceremonyDate);
        if (payload.registrationDeadline) updates.registrationDeadline = parseDate(payload.registrationDeadline);
        if (payload.gownCollectionStartDate) updates.gownCollectionStartDate = parseDate(payload.gownCollectionStartDate);
        if (payload.gownCollectionEndDate) updates.gownCollectionEndDate = parseDate(payload.gownCollectionEndDate);
        if (payload.rehearsalDate) updates.rehearsalDate = parseDate(payload.rehearsalDate);
        if (payload.maxGuestPerStudent !== undefined) updates.maxGuestPerStudent = parseInt(payload.maxGuestPerStudent);
        if (payload.venueCapacity !== undefined) updates.venueCapacity = parseInt(payload.venueCapacity);
        if (payload.isRegistrationOpen !== undefined) updates.isRegistrationOpen = Boolean(payload.isRegistrationOpen);

        const stringFields = [
            'ceremonyLocation', 'ceremonyMapLink', 'rehearsalLocation',
            'rehearsalMapLink', 'gownCollectionLocation', 'gownCollectionMapLink'
        ];
        stringFields.forEach(field => {
            if (payload[field] !== undefined) updates[field] = String(payload[field]);
        });

        let settings = await prisma.systemSettings.findFirst();
        let oldDate = null;
        if (settings) {
            oldDate = settings.ceremonyDate;
            settings = await prisma.systemSettings.update({ where: { id: settings.id }, data: updates });
        } else {
            settings = await prisma.systemSettings.create({ data: updates });
        }

        // If ceremonyDate changed, notify users asynchronously
        if (oldDate && updates.ceremonyDate && oldDate.getTime() !== updates.ceremonyDate.getTime()) {
            const usersToNotify = await prisma.user.findMany({
                where: { role: 'student', journeyRegistrationCompleted: true }
            });
            const location = settings.ceremonyLocation || 'TBA';
            
            // Run in background
            setTimeout(async () => {
                const { sendScheduleChangeEmail } = await import('../utils/emailService.js');
                console.log(`Sending schedule change emails to ${usersToNotify.length} users...`);
                for (const user of usersToNotify) {
                    await sendScheduleChangeEmail({
                        email: user.email,
                        fullName: user.fullName,
                        oldDate,
                        newDate: updates.ceremonyDate,
                        location
                    });
                }
                console.log('Finished sending schedule change emails.');
            }, 100);
        }

        // ✅ Invalidate cache ngay sau khi update
        invalidateCache('system:settings');

        // Emit real-time update
        const io = req.app.get('io');
        if (io) {
            io.to('ceremony').emit('settings:updated', settings);
        }

        res.status(200).json({
            success: true,
            message: 'Settings updated successfully',
            data: settings
        });
    } catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).json({ success: false, message: 'Error updating system settings', error: error.message });
    }
};
