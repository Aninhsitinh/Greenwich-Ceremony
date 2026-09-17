import prisma from '../prisma.js';
import { withCache, invalidateCache, TTL } from '../utils/cache.js';

// Get current system settings
export const getSettings = async (req, res) => {
    try {
        const targetCampus = (req.params.campus || req.query.campus || (req.user ? req.user.campus : 'HCM')).toUpperCase();
        const validCampuses = ['HCM', 'HN', 'DN', 'CT'];

        if (!validCampuses.includes(targetCampus)) {
            return res.status(400).json({ success: false, message: 'Invalid campus' });
        }

        // Cross-campus access control:
        // If user is authenticated, they cannot query settings of another campus
        if (req.user && req.user.campus !== targetCampus) {
            return res.status(403).json({
                success: false,
                message: `Bạn không có quyền truy cập dữ liệu của cơ sở ${targetCampus}`
            });
        }

        const cacheKey = `system:settings:${targetCampus}`;

        // Cache settings 5 minutes
        const settings = await withCache(cacheKey, async () => {
            return await prisma.systemSettings.findUnique({ where: { campus: targetCampus } });
        }, TTL.SETTINGS);

        if (!settings) {
            return res.status(404).json({
                success: false,
                message: `Cài đặt hệ thống cho cơ sở ${targetCampus} chưa được khởi tạo.`
            });
        }

        res.status(200).json({ success: true, data: settings });
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ success: false, message: 'Error fetching system settings' });
    }
};

export const updateSettings = async (req, res) => {
    try {
        const targetCampus = (req.params.campus || req.user.campus).toUpperCase();
        const validCampuses = ['HCM', 'HN', 'DN', 'CT'];

        if (!validCampuses.includes(targetCampus)) {
            return res.status(400).json({ success: false, message: 'Invalid campus' });
        }

        // Campus isolation: Admin cannot modify another campus than their assigned one
        if (req.user.campus !== targetCampus) {
            return res.status(403).json({
                success: false,
                message: `Bạn không có quyền chỉnh sửa cấu hình của cơ sở ${targetCampus}`
            });
        }

        const payload = req.body;
        const updates = {};

        const parseDate = (dateStr) => {
            if (!dateStr || dateStr.trim() === '') return undefined;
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

        let oldSettings = await prisma.systemSettings.findUnique({ where: { campus: targetCampus } });
        let settings = null;
        if (oldSettings) {
            settings = await prisma.systemSettings.update({ where: { campus: targetCampus }, data: updates });
        } else {
            settings = await prisma.systemSettings.create({ data: { ...updates, campus: targetCampus } });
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
                where: { role: 'student', journeyRegistrationCompleted: true, campus: targetCampus }
            });
            
            // Run in background
            setTimeout(async () => {
                const { sendScheduleChangeEmail } = await import('../utils/emailService.js');
                console.log(`Sending schedule change emails to ${usersToNotify.length} users for campus ${targetCampus}...`);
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

        // Invalidate cache for this campus
        invalidateCache(`system:settings:${targetCampus}`);

        // Emit real-time update scoped to this campus room
        const io = req.app.get('io');
        if (io) {
            io.to(`ceremony_${targetCampus}`).emit('settings:updated', settings);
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
