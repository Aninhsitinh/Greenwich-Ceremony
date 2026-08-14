import prisma from '../prisma.js';
import { withCache, invalidateCache, TTL } from '../utils/cache.js';

// Get current system settings
export const getSettings = async (req, res) => {
    try {
        // Strictly enforce user's campus for staff/admin. Fallback to query for public endpoints if needed, but here it's protected.
        const campus = req.user ? req.user.campus : (req.query.campus || 'HCM');
        const cacheKey = `system:settings:${campus}`;

        // Cache settings 5 phút — admin hiếm khi thay đổi
        const settings = await withCache(cacheKey, async () => {
            let s = await prisma.systemSettings.findUnique({ where: { campus } });
            if (!s) {
                s = await prisma.systemSettings.create({
                    data: {
                        ceremonyDate: new Date('2026-03-13T09:00:00'),
                        registrationDeadline: new Date('2026-02-20T17:00:00'),
                        gownCollectionStartDate: new Date('2026-02-20T09:00:00'),
                        gownCollectionEndDate: new Date('2026-02-20T17:00:00'),
                        seatMapConfig: [
                            { id: 'L1', name: 'L-Outer', columns: 10, rows: 12, type: 'guest' },
                            { id: 'L2', name: 'L-Inner', columns: 10, rows: 12, type: 'guest' },
                            { id: 'CL', name: 'C-Left', columns: 14, rows: 15, type: 'student' },
                            { id: 'CR', name: 'C-Right', columns: 14, rows: 15, type: 'student' },
                            { id: 'R1', name: 'R-Inner', columns: 10, rows: 12, type: 'guest' },
                            { id: 'R2', name: 'R-Outer', columns: 10, rows: 12, type: 'guest' }
                        ],
                        gownSizes: [
                            { id: '1', name: 'S', height: '150 - 159 cm', weight: '40 - 52 kg', length: '105 cm', chest: '110 cm' },
                            { id: '2', name: 'M', height: '160 - 169 cm', weight: '53 - 65 kg', length: '112 cm', chest: '116 cm' },
                            { id: '3', name: 'L', height: '170 - 179 cm', weight: '66 - 78 kg', length: '120 cm', chest: '122 cm' },
                            { id: '4', name: 'XL', height: '180 - 189 cm', weight: '79 - 90 kg', length: '127 cm', chest: '128 cm' }
                        ],
                        gownItems: [
                            { id: 'gown', name: 'Gown' },
                            { id: 'hat', name: 'Hat' },
                            { id: 'sash', name: 'Sash' }
                        ],
                        campus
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
        const campus = req.user.campus;
        const payload = req.body;
        const updates = {};

        const parseDate = (dateStr) => {
            if (!dateStr || dateStr.trim() === '') return undefined;
            // datetime-local format: "2026-03-13T09:00" (no seconds, no timezone)
            // We treat it as-is (local server time) by appending seconds
            let normalized = dateStr.trim();
            if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(normalized)) {
                normalized = `${normalized}:00`;
            }
            const d = new Date(normalized);
            if (isNaN(d.getTime())) return undefined;
            return d;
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

        if (payload.seatMapConfig !== undefined) {
            updates.seatMapConfig = payload.seatMapConfig;
        }

        if (payload.gownSizes !== undefined) {
            updates.gownSizes = payload.gownSizes;
        }

        if (payload.gownItems !== undefined) {
            updates.gownItems = payload.gownItems;
        }

        if (payload.gownItems !== undefined) {
            updates.gownItems = payload.gownItems;
        }

        let oldSettings = await prisma.systemSettings.findUnique({ where: { campus } });
        let settings = null;
        if (oldSettings) {
            settings = await prisma.systemSettings.update({ where: { campus }, data: updates });
        } else {
            settings = await prisma.systemSettings.create({ data: { ...updates, campus } });
        }

        // Check if any schedule-related fields changed
        let scheduleChanged = false;
        if (oldSettings) {
            const dateFields = ['ceremonyDate', 'registrationDeadline', 'gownCollectionStartDate', 'gownCollectionEndDate', 'rehearsalDate'];
            for (const field of dateFields) {
                if (updates[field] && oldSettings[field] && updates[field].getTime() !== oldSettings[field].getTime()) {
                    scheduleChanged = true;
                    break;
                }
            }
            const stringFields = ['ceremonyLocation', 'rehearsalLocation', 'gownCollectionLocation'];
            for (const field of stringFields) {
                if (updates[field] && updates[field] !== oldSettings[field]) {
                    scheduleChanged = true;
                    break;
                }
            }
        }

        if (scheduleChanged) {
            const usersToNotify = await prisma.user.findMany({
                where: { role: 'student', journeyRegistrationCompleted: true, campus }
            });
            
            // Run in background
            setTimeout(async () => {
                const { sendScheduleChangeEmail } = await import('../utils/emailService.js');
                console.log(`Sending schedule change emails to ${usersToNotify.length} users...`);
                for (const user of usersToNotify) {
                    await sendScheduleChangeEmail({
                        email: user.email,
                        fullName: user.fullName,
                        settings: settings
                    });
                }
                console.log('Finished sending schedule change emails.');
            }, 100);
        }

        // ✅ Invalidate cache ngay sau khi update
        invalidateCache(`system:settings:${campus}`);

        // Emit real-time update
        const io = req.app.get('io');
        if (io) {
            io.to(`ceremony_${req.user.campus}`).emit('settings:updated', settings);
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
