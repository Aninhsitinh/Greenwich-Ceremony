import prisma from '../prisma.js';
import { withCache, invalidateCache, TTL } from '../utils/cache.js';

// Default venue info helper per campus
const getCampusDefaults = (campus) => {
    switch (campus) {
        case 'HN':
            return {
                ceremonyLocation: 'Trung tâm Hội nghị Quốc gia, Cổng số 1, Đại lộ Thăng Long, Mễ Trì, Nam Từ Liêm, Hà Nội',
                rehearsalLocation: 'Cơ sở Greenwich Hà Nội, Tòa nhà Golden Park, Số 2 Phạm Văn Bạch, Yên Hòa, Cầu Giấy, Hà Nội',
                gownCollectionLocation: 'Phòng CTSV, Cơ sở Greenwich Hà Nội, Số 2 Phạm Văn Bạch, Yên Hòa, Cầu Giấy, Hà Nội',
            };
        case 'DN':
            return {
                ceremonyLocation: 'Cung Thể thao Tiên Sơn, Phan Đăng Lưu, Hòa Cường Bắc, Hải Châu, Đà Nẵng',
                rehearsalLocation: 'Cơ sở Greenwich Đà Nẵng, 658 Ngô Quyền, An Hải Bắc, Sơn Trà, Đà Nẵng',
                gownCollectionLocation: 'Phòng CTSV, Cơ sở Greenwich Đà Nẵng, 658 Ngô Quyền, An Hải Bắc, Sơn Trà, Đà Nẵng',
            };
        case 'CT':
            return {
                ceremonyLocation: 'Khách sạn Mường Thanh Luxury Cần Thơ, Khu Cồn Cái Khế, Lê Lợi, Cái Khế, Ninh Kiều, Cần Thơ',
                rehearsalLocation: 'Cơ sở Greenwich Cần Thơ, Số 160 đường 30/4, Phường An Phú, Ninh Kiều, Cần Thơ',
                gownCollectionLocation: 'Phòng CTSV, Cơ sở Greenwich Cần Thơ, Số 160 đường 30/4, Phường An Phú, Ninh Kiều, Cần Thơ',
            };
        case 'HCM':
        default:
            return {
                ceremonyLocation: 'Nhà thi đấu Quân khu 7, 202 Hoàng Văn Thụ, Phường 9, Phú Nhuận, TP.HCM',
                rehearsalLocation: 'Cơ sở Greenwich TP.HCM, 20 Cộng Hòa, Phường 12, Tân Bình, TP.HCM',
                gownCollectionLocation: 'Phòng CTSV, Tầng trệt, Cơ sở Greenwich TP.HCM, 20 Cộng Hòa, Phường 12, Tân Bình, TP.HCM',
            };
    }
};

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
            let s = await prisma.systemSettings.findUnique({ where: { campus: targetCampus } });
            if (!s) {
                const defaults = getCampusDefaults(targetCampus);
                s = await prisma.systemSettings.create({
                    data: {
                        ceremonyDate: new Date('2026-03-13T09:00:00'),
                        registrationDeadline: new Date('2026-02-20T17:00:00'),
                        gownCollectionStartDate: new Date('2026-02-20T09:00:00'),
                        gownCollectionEndDate: new Date('2026-02-20T17:00:00'),
                        ceremonyLocation: defaults.ceremonyLocation,
                        rehearsalLocation: defaults.rehearsalLocation,
                        gownCollectionLocation: defaults.gownCollectionLocation,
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
                        campus: targetCampus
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
