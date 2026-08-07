import prisma from '../prisma.js';
import { formatResponse } from '../utils/helpers.js';
import { invalidateCache } from '../utils/cache.js';

// @desc    Create gown collection for student
// @route   POST /api/gown-collection
// @access  Private (Student)
export const createGownCollection = async (req, res, next) => {
    try {
        const { size, scheduledDate, notes } = req.body;
        const userId = req.user.id;

        // Check if student has a registration
        const registration = await prisma.registration.findFirst({ where: { userId } });
        if (!registration) {
            return res.status(404).json(
                formatResponse(false, 'Please complete ceremony registration first')
            );
        }

        // Check if gown collection already exists
        const existingGownCollection = await prisma.gownCollection.findFirst({ where: { userId } });
        if (existingGownCollection) {
            return res.status(400).json(
                formatResponse(false, 'Gown collection already exists. Please update instead.')
            );
        }

        const colDate = scheduledDate ? new Date(scheduledDate) : new Date();

        // Create gown collection - DEFAULT TO 'scheduled'
        const gownCollection = await prisma.gownCollection.create({
            data: {
                userId,
                registrationId: registration.id,
                size,
                scheduledDate: colDate,
                status: 'scheduled',
                notes
            }
        });

        // Update User journey status
        await prisma.user.update({
            where: { id: userId },
            data: {
                journeyCurrentStep: 4 // Move to Gown Scheduled step
            }
        });

        // Update User journey status
        await prisma.user.update({
            where: { id: userId },
            data: {
                journeyCurrentStep: 4 // Move to Gown Scheduled step
            }
        });

        // Emit real-time update to staff
        const io = req.app.get('io');
        if (io) {
            io.to('ceremony').emit('gown:updated', {
                studentId: req.user.studentId,
                studentName: req.user.fullName,
                size,
                status: 'scheduled',
                collectionDate: colDate
            });
        }

        // Invalidate staff dashboard cache
        await invalidateCache('staff:dashboard_stats');

        res.status(201).json(
            formatResponse(true, 'Gown collection recorded successfully', {
                gownCollection
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Get student's gown collection
// @route   GET /api/gown-collection/my-collection
// @access  Private (Student)
export const getMyGownCollection = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const gownCollection = await prisma.gownCollection.findFirst({
            where: { userId },
            include: {
                registration: {
                    select: { 
                        ceremonyDate: true, 
                        attendanceConfirmed: true
                    }
                },
                user: {
                    select: { fullName: true, email: true, studentId: true }
                }
            }
        });

        if (!gownCollection) {
            return res.status(200).json(
                formatResponse(true, 'No gown collection found. Please create one.', { gownCollection: null })
            );
        }

        res.status(200).json(
            formatResponse(true, 'Gown collection retrieved', {
                gownCollection
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Update gown size (only if not collected)
// @route   PATCH /api/gown-collection/:id
// @access  Private (Student)
export const updateGownSize = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { size, scheduledDate, notes } = req.body;
        const userId = req.user.id;

        const gownCollection = await prisma.gownCollection.findFirst({
            where: { id, userId }
        });

        if (!gownCollection) {
            return res.status(404).json(
                formatResponse(false, 'Gown collection not found')
            );
        }

        // Only allow updates if not yet collected
        if (gownCollection.status === 'collected' || gownCollection.status === 'returned') {
            return res.status(400).json(
                formatResponse(false, 'Cannot update gown that has been collected or returned')
            );
        }

        // Update fields
        const updatedData = {};
        if (size) updatedData.size = size;
        if (scheduledDate) updatedData.scheduledDate = new Date(scheduledDate);
        if (notes !== undefined) updatedData.notes = notes;

        const updatedGownCollection = await prisma.gownCollection.update({
            where: { id: gownCollection.id },
            data: updatedData,
            include: {
                registration: {
                    select: { 
                        ceremonyDate: true, 
                        attendanceConfirmed: true
                    }
                }
            }
        });

        // Emit real-time update
        const io = req.app.get('io');
        if (io) {
            io.to('ceremony').emit('gown:updated', {
                studentId: req.user.studentId,
                studentName: req.user.fullName,
                size: updatedGownCollection.size,
                status: updatedGownCollection.status
            });
        }

        // Invalidate staff dashboard cache
        await invalidateCache('staff:dashboard_stats');

        res.status(200).json(
            formatResponse(true, 'Gown collection updated successfully', {
                gownCollection: updatedGownCollection
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Update gown collection (Staff)
// @route   PUT /api/gown-collection/:id
// @access  Private (Staff/Admin)
export const updateGownCollection = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status, depositPaid, notes } = req.body;

        const gown = await prisma.gownCollection.findUnique({
            where: { id },
            include: { user: { select: { campus: true } } }
        });
        
        if (!gown) {
            return res.status(404).json(formatResponse(false, 'Gown collection request not found'));
        }
        
        if (req.user.role !== 'student' && gown.user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to modify gown collection from another campus'));
        }

        const gownCollection = await prisma.gownCollection.update({
            where: { id },
            data: {
                status,
                depositPaid,
                notes,
                collectionDate: status === 'collected' ? new Date() : undefined,
                returnDate: status === 'returned' ? new Date() : undefined
            }
        });

        // Emit real-time update
        const io = req.app.get('io');
        if (io) {
            io.to(gownCollection.userId).emit('student:logistics_updated', gownCollection);
            io.to('ceremony').emit('logistics:updated', {
                registrationId: gownCollection.registrationId,
                status: gownCollection.status
            });
        }

        // Invalidate staff dashboard cache
        await invalidateCache('staff:dashboard_stats');

        res.status(200).json(
            formatResponse(true, 'Gown collection updated successfully', {
                gownCollection
            })
        );
    } catch (error) {
        next(error);
    }
};
