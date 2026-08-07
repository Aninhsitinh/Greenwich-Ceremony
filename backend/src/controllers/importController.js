import { PrismaClient } from '@prisma/client';
import xlsx from 'xlsx';
import bcrypt from 'bcryptjs';
import { invalidateCache } from '../utils/cache.js';

const prisma = new PrismaClient();

/**
 * Helper to get value from row irrespective of case or spaces in keys
 */
const getVal = (row, fieldName) => {
    const normalizedTarget = fieldName.toLowerCase().replace(/\s/g, '');
    const key = Object.keys(row).find(k => k.toLowerCase().replace(/\s/g, '') === normalizedTarget);
    return key ? row[key] : null;
};

/**
 * Import Student Registrations from Excel
 * Expected columns: Student ID, Name, Major, Class Of, Email
 */
export const importStudents = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Please upload an Excel file' });
        }

        const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const data = xlsx.utils.sheet_to_json(sheet);

        if (data.length === 0) {
            return res.status(400).json({ success: false, message: 'The uploaded file is empty or has no data rows.' });
        }

        // Validate required columns exist in the first row
        const REQUIRED_COLUMNS = ['Student ID', 'Name', 'Major', 'Class Of', 'Email'];
        const firstRow = data[0];
        const missingColumns = REQUIRED_COLUMNS.filter(col => {
            const normalized = col.toLowerCase().replace(/\s/g, '');
            return !Object.keys(firstRow).some(k => k.toLowerCase().replace(/\s/g, '') === normalized);
        });

        if (missingColumns.length > 0) {
            return res.status(400).json({
                success: false,
                message: `❌ File format is incorrect. Missing required columns: ${missingColumns.join(', ')}. Required columns are: ${REQUIRED_COLUMNS.join(', ')}.`
            });
        }

        const results = {
            success: 0,
            failed: 0,
            errors: []
        };

        // Extract and validate all rows first, grouping valid ones
        const validRows = [];
        for (let i = 0; i < data.length; i++) {
            const row = data[i];
            const studentId = getVal(row, 'Student ID')?.toString().trim();
            const fullName = getVal(row, 'Name')?.toString().trim();
            const major = getVal(row, 'Major')?.toString().trim();
            const classOfRaw = getVal(row, 'Class Of');
            const classOf = parseInt(classOfRaw);
            const email = getVal(row, 'Email')?.toString().trim().toLowerCase();

            if (!studentId || !fullName || !major || isNaN(classOf) || !email) {
                const missing = [];
                if (!studentId) missing.push('Student ID');
                if (!fullName) missing.push('Name');
                if (!major) missing.push('Major');
                if (isNaN(classOf)) missing.push('Class Of');
                if (!email) missing.push('Email');

                results.failed++;
                results.errors.push(`Row ${i + 2} missing or invalid columns (${missing.join(', ')}): ${JSON.stringify(row)}`);
                continue;
            }

            validRows.push({ studentId, fullName, major, classOf, email, originalRowIndex: i + 2 });
        }

        if (validRows.length === 0) {
            return res.status(200).json({
                success: true,
                message: `Import completed: 0 succeeded, ${results.failed} failed.`,
                results
            });
        }

        // ── Campus Prefix Map ─────────────────────────────────────────────────
        // Maps student ID prefixes to their expected campus code.
        // Add new prefixes here if naming convention changes.
        const PREFIX_CAMPUS_MAP = {
            'GCS': 'HCM', 'GBS': 'HCM', 'GDS': 'HCM',
            'GCH': 'HN',  'GBH': 'HN',  'GDH': 'HN',
            'GBD': 'DN',  'GCD': 'DN',  'GDD': 'DN',
            'GBC': 'CT',  'GCC': 'CT',  'GDC': 'CT',
        };

        /**
         * Detect the expected campus from a student ID prefix (first 3 chars).
         * Returns null if prefix is unrecognized (no restriction applied).
         */
        const detectCampusFromStudentId = (studentId) => {
            if (!studentId || studentId.length < 3) return null;
            const prefix = studentId.substring(0, 3).toUpperCase();
            return PREFIX_CAMPUS_MAP[prefix] || null;
        };

        // Pre-load all users with these studentIds or emails in 1 query
        const studentIds = validRows.map(r => r.studentId);
        const emails = validRows.map(r => r.email);

        const existingUsers = await prisma.user.findMany({
            where: {
                OR: [
                    { studentId: { in: studentIds } },
                    { email: { in: emails } }
                ]
            }
        });

        // Create quick lookup maps
        const userByStudentIdMap = new Map();
        const userByEmailMap = new Map();
        for (const u of existingUsers) {
            if (u.studentId) userByStudentIdMap.set(u.studentId, u);
            userByEmailMap.set(u.email, u);
        }

        // Separate into create list and update list
        const usersToCreate = [];
        const usersToUpdate = [];
        const finalValidRows = [];

        // To avoid processing duplicate studentIds or emails within the same Excel sheet:
        const seenStudentIds = new Set();
        const seenEmails = new Set();

        for (const row of validRows) {
            const { studentId, fullName, major, classOf, email, originalRowIndex } = row;

            // Check if duplicate within this excel
            if (seenStudentIds.has(studentId)) {
                results.failed++;
                results.errors.push(`Row ${originalRowIndex}: Duplicate Student ID ${studentId} in the upload file.`);
                continue;
            }
            if (seenEmails.has(email)) {
                results.failed++;
                results.errors.push(`Row ${originalRowIndex}: Duplicate Email ${email} in the upload file.`);
                continue;
            }
            seenStudentIds.add(studentId);
            seenEmails.add(email);

            // ── Layer 1: Campus Prefix Check ──────────────────────────────────
            // Detect expected campus from the student ID prefix
            const expectedCampus = detectCampusFromStudentId(studentId);
            if (expectedCampus && expectedCampus !== req.user.campus) {
                results.failed++;
                results.errors.push(
                    `Row ${originalRowIndex}: Student ID "${studentId}" has prefix indicating campus "${expectedCampus}", ` +
                    `but you are importing into campus "${req.user.campus}". Cross-campus import is not allowed.`
                );
                continue;
            }

            const userByStudentId = userByStudentIdMap.get(studentId);
            const userByEmail = userByEmailMap.get(email);

            // ── Layer 2: DB Campus Conflict Check ─────────────────────────────
            // If student already exists in DB, ensure their campus matches the importer's campus
            if (userByStudentId && userByStudentId.campus && userByStudentId.campus !== req.user.campus) {
                results.failed++;
                results.errors.push(
                    `Row ${originalRowIndex}: Student "${studentId}" already belongs to campus "${userByStudentId.campus}". ` +
                    `Cannot import into campus "${req.user.campus}".`
                );
                continue;
            }
            if (userByEmail && userByEmail.campus && userByEmail.campus !== req.user.campus) {
                results.failed++;
                results.errors.push(
                    `Row ${originalRowIndex}: Email "${email}" is already registered under campus "${userByEmail.campus}". ` +
                    `Cannot import into campus "${req.user.campus}".`
                );
                continue;
            }

            if (!userByStudentId) {
                // If user doesn't exist by studentId, check if the email is already used by another studentId
                if (userByEmail) {
                    results.failed++;
                    results.errors.push(`Row ${originalRowIndex}: Email ${email} is already used by student ${userByEmail.studentId}`);
                    continue;
                }

                // Prepare new user
                usersToCreate.push({
                    studentId,
                    fullName,
                    email,
                    major,
                    classOf,
                    campus: req.user.campus,
                    role: 'student',
                    authProvider: 'google',
                    journeyRegistrationCompleted: true
                });
                finalValidRows.push(row);
            } else {
                // User exists by studentId. Make sure the email is either theirs or not used by another user
                if (userByEmail && userByEmail.studentId !== studentId) {
                    results.failed++;
                    results.errors.push(`Row ${originalRowIndex}: Could not update student ${studentId}: Email ${email} is already taken by another account.`);
                    continue;
                }

                // Prepare update
                usersToUpdate.push({
                    id: userByStudentId.id,
                    data: {
                        studentId,
                        fullName,
                        email,
                        major,
                        classOf,
                        journeyRegistrationCompleted: true
                    }
                });
                finalValidRows.push(row);
            }
        }

        // Execute bulk inserts if any
        if (usersToCreate.length > 0) {
            await prisma.user.createMany({
                data: usersToCreate,
                skipDuplicates: true
            });
        }

        // Execute batch updates in chunks/transactions to be highly performant but safe
        if (usersToUpdate.length > 0) {
            await prisma.$transaction(
                usersToUpdate.map(u => prisma.user.update({
                    where: { id: u.id },
                    data: u.data
                }))
            );
        }

        // Fetch all relevant users again to get all their IDs (including newly created ones)
        const activeStudentIds = finalValidRows.map(r => r.studentId);
        const allRelevantUsers = await prisma.user.findMany({
            where: { studentId: { in: activeStudentIds } }
        });
        const usersMap = new Map(allRelevantUsers.map(u => [u.studentId, u]));

        // Fetch all existing registrations for these users to determine if they need create or update
        const userIds = allRelevantUsers.map(u => u.id);
        const existingRegs = await prisma.registration.findMany({
            where: { userId: { in: userIds } }
        });
        const regsByUserIdMap = new Map(existingRegs.map(r => [r.userId, r]));

        const regsToCreate = [];
        const userIdsToUpdateReg = [];

        for (const row of finalValidRows) {
            const user = usersMap.get(row.studentId);
            if (!user) continue;

            const existingReg = regsByUserIdMap.get(user.id);
            const cDate = existingReg?.ceremonyDate || new Date();

            if (!existingReg) {
                regsToCreate.push({
                    userId: user.id,
                    ceremonyDate: cDate,
                    registrationStatus: 'confirmed',
                    attendanceConfirmed: true,
                    guestCount: 1
                });
            } else {
                userIdsToUpdateReg.push(user.id);
            }
        }

        // Bulk create new registrations
        if (regsToCreate.length > 0) {
            await prisma.registration.createMany({
                data: regsToCreate
            });
        }

        // Bulk update existing registrations in 1 single statement!
        if (userIdsToUpdateReg.length > 0) {
            await prisma.registration.updateMany({
                where: { userId: { in: userIdsToUpdateReg } },
                data: {
                    registrationStatus: 'confirmed',
                    attendanceConfirmed: true
                }
            });
        }

        results.success = finalValidRows.length;

        // Invalidate dashboard and ceremony stats cache
        await invalidateCache('staff:dashboard_stats');
        await invalidateCache('mc:ceremony_overview');

        res.status(200).json({
            success: true,
            message: `Import completed: ${results.success} succeeded, ${results.failed} failed.`,
            results
        });
    } catch (error) {
        next(error);
    }
};

export const importPayments = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Please upload an Excel file' });
        }

        const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const data = xlsx.utils.sheet_to_json(sheet);

        if (data.length === 0) {
            return res.status(400).json({ success: false, message: 'The uploaded file is empty or has no data rows.' });
        }

        const results = {
            success: 0,
            failed: 0,
            errors: []
        };

        const validRows = [];
        for (let i = 0; i < data.length; i++) {
            const row = data[i];
            const studentId = getVal(row, 'Student ID')?.toString().trim();
            const fullName = getVal(row, 'Name')?.toString().trim();
            const major = getVal(row, 'Major')?.toString().trim();
            const classOfRaw = getVal(row, 'Class Of');
            const classOf = parseInt(classOfRaw);
            const email = getVal(row, 'Email')?.toString().trim().toLowerCase();
            const transactionId = getVal(row, 'Transaction ID')?.toString().trim();
            const amountRaw = getVal(row, 'Payment Amount');
            const amount = parseInt(amountRaw);

            if (!studentId || !fullName || !major || isNaN(classOf) || !email || !transactionId || isNaN(amount)) {
                const missing = [];
                if (!studentId) missing.push('Student ID');
                if (!fullName) missing.push('Name');
                if (!major) missing.push('Major');
                if (isNaN(classOf)) missing.push('Class Of');
                if (!email) missing.push('Email');
                if (!transactionId) missing.push('Transaction ID');
                if (isNaN(amount)) missing.push('Payment Amount');

                results.failed++;
                results.errors.push(`Row ${i + 2} missing or invalid columns (${missing.join(', ')}): ${JSON.stringify(row)}`);
                continue;
            }

            validRows.push({ studentId, fullName, major, classOf, email, transactionId, amount, originalRowIndex: i + 2 });
        }

        if (validRows.length === 0) {
            return res.status(200).json({
                success: true,
                message: `Import completed: 0 succeeded, ${results.failed} failed.`,
                results
            });
        }

        const studentIds = validRows.map(r => r.studentId);
        const emails = validRows.map(r => r.email);

        // Pre-load all users with these studentIds or emails
        const existingUsers = await prisma.user.findMany({
            where: {
                OR: [
                    { studentId: { in: studentIds } },
                    { email: { in: emails } }
                ]
            }
        });

        const userByStudentIdMap = new Map();
        const userByEmailMap = new Map();
        for (const u of existingUsers) {
            if (u.studentId) userByStudentIdMap.set(u.studentId, u);
            userByEmailMap.set(u.email, u);
        }

        const usersToCreate = [];
        const usersToUpdate = [];
        const finalValidRows = [];

        const seenStudentIds = new Set();
        const seenEmails = new Set();

        for (const row of validRows) {
            const { studentId, fullName, major, classOf, email, originalRowIndex } = row;

            if (seenStudentIds.has(studentId)) {
                results.failed++;
                results.errors.push(`Row ${originalRowIndex}: Duplicate Student ID ${studentId} in the upload file.`);
                continue;
            }
            if (seenEmails.has(email)) {
                results.failed++;
                results.errors.push(`Row ${originalRowIndex}: Duplicate Email ${email} in the upload file.`);
                continue;
            }
            seenStudentIds.add(studentId);
            seenEmails.add(email);

            const userByStudentId = userByStudentIdMap.get(studentId);
            const userByEmail = userByEmailMap.get(email);

            if (!userByStudentId) {
                if (userByEmail) {
                    results.failed++;
                    results.errors.push(`Row ${originalRowIndex}: Email ${email} is already used by student ${userByEmail.studentId}`);
                    continue;
                }

                usersToCreate.push({
                    studentId,
                    fullName,
                    email,
                    major,
                    classOf,
                    role: 'student',
                    authProvider: 'google',
                    journeyRegistrationCompleted: true,
                    journeyPaymentCompleted: true
                });
                finalValidRows.push(row);
            } else {
                if (userByEmail && userByEmail.studentId !== studentId) {
                    results.failed++;
                    results.errors.push(`Row ${originalRowIndex}: Could not update student ${studentId}: Email ${email} is already taken by another account.`);
                    continue;
                }

                usersToUpdate.push({
                    id: userByStudentId.id,
                    data: {
                        studentId,
                        fullName,
                        email,
                        major,
                        classOf,
                        journeyRegistrationCompleted: true,
                        journeyPaymentCompleted: true
                    }
                });
                finalValidRows.push(row);
            }
        }

        // Bulk insert new users
        if (usersToCreate.length > 0) {
            await prisma.user.createMany({
                data: usersToCreate,
                skipDuplicates: true
            });
        }

        // Bulk update existing users
        if (usersToUpdate.length > 0) {
            await prisma.$transaction(
                usersToUpdate.map(u => prisma.user.update({
                    where: { id: u.id },
                    data: u.data
                }))
            );
        }

        // Get all relevant users with IDs
        const activeStudentIds = finalValidRows.map(r => r.studentId);
        const allRelevantUsers = await prisma.user.findMany({
            where: { studentId: { in: activeStudentIds } }
        });
        const usersMap = new Map(allRelevantUsers.map(u => [u.studentId, u]));

        // Pre-load registrations
        const userIds = allRelevantUsers.map(u => u.id);
        const existingRegs = await prisma.registration.findMany({
            where: { userId: { in: userIds } }
        });
        const regsByUserIdMap = new Map(existingRegs.map(r => [r.userId, r]));

        const regsToCreate = [];
        const userIdsToUpdateReg = [];
        const paymentsToCreate = [];

        for (const row of finalValidRows) {
            const user = usersMap.get(row.studentId);
            if (!user) continue;

            const existingReg = regsByUserIdMap.get(user.id);
            const cDate = existingReg?.ceremonyDate || new Date();

            if (!existingReg) {
                regsToCreate.push({
                    userId: user.id,
                    ceremonyDate: cDate,
                    registrationStatus: 'confirmed',
                    attendanceConfirmed: true,
                    guestCount: 1
                });
            } else {
                userIdsToUpdateReg.push(user.id);
            }

            paymentsToCreate.push({
                userId: user.id,
                amount: row.amount,
                transactionId: row.transactionId,
                status: 'completed',
                paymentMethod: 'bank_transfer',
                paymentType: 'graduation_package',
                notes: 'Deposit payment imported from Excel',
                items: { description: 'Graduation Deposit' }
            });
        }

        // Bulk create new registrations
        if (regsToCreate.length > 0) {
            await prisma.registration.createMany({
                data: regsToCreate
            });
        }

        // Bulk update existing registrations
        if (userIdsToUpdateReg.length > 0) {
            await prisma.registration.updateMany({
                where: { userId: { in: userIdsToUpdateReg } },
                data: {
                    registrationStatus: 'confirmed',
                    attendanceConfirmed: true
                }
            });
        }

        // Bulk create payment records
        if (paymentsToCreate.length > 0) {
            await prisma.payment.createMany({
                data: paymentsToCreate
            });
        }

        // Bulk update journeyPaymentCompleted for existing users (new users already had it set to true in usersToCreate)
        const existingUserIds = usersToUpdate.map(u => u.id);
        if (existingUserIds.length > 0) {
            await prisma.user.updateMany({
                where: { id: { in: existingUserIds } },
                data: { journeyPaymentCompleted: true }
            });
        }

        results.success = finalValidRows.length;

        // Invalidate dashboard and ceremony stats cache
        await invalidateCache('staff:dashboard_stats');
        await invalidateCache('mc:ceremony_overview');

        res.status(200).json({
            success: true,
            message: `Import completed: ${results.success} succeeded, ${results.failed} failed.`,
            results
        });
    } catch (error) {
        next(error);
    }
};
