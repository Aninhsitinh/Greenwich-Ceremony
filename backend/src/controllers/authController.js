import prisma from '../prisma.js';
import { generateToken } from '../config/jwt.js';
import { formatResponse, generateOTP } from '../utils/helpers.js';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { sendOTPEmail } from '../utils/emailService.js';
import { verifyGoogleToken } from '../config/googleAuth.js';

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
    try {
        const { studentId, email, password, fullName, phone, major, classOf, campus: requestedCampus } = req.body;

        // Check if user already exists
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: email },
                    studentId ? { studentId: studentId } : {}
                ].filter(condition => Object.keys(condition).length > 0)
            }
        });

        if (existingUser) {
            return res.status(400).json(
                formatResponse(false, 'User with this email or (if provided) student ID already exists')
            );
        }

        // Validate Major and Student ID Prefix across 4 Campuses (HCM, HN, DN, CT)
        const validMajors = [
            'Công nghệ thông tin',
            'Trí tuệ nhân tạo',
            'Thiết kế đồ họa & kỹ thuật số',
            'Truyền thông đa phương tiện',
            'Quản trị Kinh doanh',
            'Quản trị Marketing',
            'Logistics và Quản lý Chuỗi cung ứng',
            'Kinh doanh quốc tế',
            'Quản trị Sự kiện',
            'Quản trị Truyền thông'
        ];

        if (major && !validMajors.includes(major)) {
            return res.status(400).json(
                formatResponse(false, 'Invalid major selected')
            );
        }

        const PREFIX_CAMPUS_MAP = {
            'GCS': 'HCM', 'GBS': 'HCM', 'GDS': 'HCM',
            'GCH': 'HN',  'GBH': 'HN',  'GDH': 'HN',
            'GBD': 'DN',  'GCD': 'DN',  'GDD': 'DN',
            'GBC': 'CT',  'GCC': 'CT',  'GDC': 'CT',
        };

        let detectedCampus = null;

        if (studentId) {
            const sid = studentId.trim().toUpperCase();
            if (sid.length >= 3) {
                const prefix = sid.substring(0, 3);
                detectedCampus = PREFIX_CAMPUS_MAP[prefix] || null;

                if (major) {
                    const computingMajors = ['Công nghệ thông tin', 'Trí tuệ nhân tạo'];
                    const designMajors = ['Thiết kế đồ họa & kỹ thuật số', 'Truyền thông đa phương tiện'];

                    let expectedProgramChar = 'B'; // Business
                    if (computingMajors.includes(major)) {
                        expectedProgramChar = 'C';
                    } else if (designMajors.includes(major)) {
                        expectedProgramChar = 'D';
                    }

                    if (prefix.charAt(0) !== 'G' || prefix.charAt(1) !== expectedProgramChar) {
                        return res.status(400).json(
                            formatResponse(false, `Mã số sinh viên ngành "${major}" phải bắt đầu bằng G${expectedProgramChar} (Ví dụ: G${expectedProgramChar}S, G${expectedProgramChar}H, G${expectedProgramChar}D, G${expectedProgramChar}C)`)
                        );
                    }
                }
            }
        }

        const validCampuses = ['HCM', 'HN', 'DN', 'CT'];
        const finalCampus = detectedCampus || (validCampuses.includes(requestedCampus?.toUpperCase()) ? requestedCampus.toUpperCase() : 'HCM');

        // Hash password before save: Prisma doesn't have pre-save hooks easily
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user with resolved campus
        const user = await prisma.user.create({
            data: {
                studentId: studentId ? studentId.trim().toUpperCase() : null,
                email,
                password: hashedPassword,
                fullName,
                phone,
                major,
                classOf: parseInt(classOf) || 2026,
                campus: finalCampus,
            }
        });

        // Generate token
        const token = generateToken(user.id);

        res.status(201).json(
            formatResponse(true, 'User registered successfully', {
                token,
                user: {
                    id: user.id,
                    studentId: user.studentId,
                    email: user.email,
                    fullName: user.fullName,
                    role: user.role,
                    phone: user.phone,
                    major: user.major,
                    classOf: user.classOf,
                    campus: user.campus,
                },
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
    try {
        const { email, password, campus } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json(
                formatResponse(false, 'Please provide email and password')
            );
        }

        // Find user (case-insensitive lookup for whitelist robust matching)
        console.log(`[Login] Attempting login for email: ${email}`);
        const normalizedEmail = email.toLowerCase().trim();
        const user = await prisma.user.findFirst({
            where: {
                email: {
                    equals: normalizedEmail,
                    mode: 'insensitive'
                }
            }
        });

        if (!user) {
            console.log(`[Login] User not found: ${email}`);
            return res.status(401).json(
                formatResponse(false, 'Invalid credentials')
            );
        }

        console.log(`[Login] User found: ${user.fullName} (ID: ${user.id})`);

        // If user only has Google auth and no password, redirect them
        if (!user.password && user.authProvider === 'google') {
            return res.status(400).json(
                formatResponse(false, 'This account uses Google Sign-In. Please use the "Sign in with Google" button.')
            );
        }

        // Check password
        const isPasswordMatch = await bcrypt.compare(password, user.password);

        if (!isPasswordMatch) {
            console.log(`[Login] Password mismatch for: ${email}`);
            return res.status(401).json(
                formatResponse(false, 'Invalid credentials')
            );
        }

        console.log(`[Login] Password match for: ${email}`);

        // Check if user is active
        if (user.status !== 'active') {
            console.log(`[Login] Account inactive: ${email}`);
            return res.status(403).json(
                formatResponse(false, 'Account is inactive or suspended')
            );
        }

        // Validate Campus
        if (campus) {
            if (user.role === 'student' && user.studentId) {
                const sid = user.studentId.toUpperCase();
                let expectedCampus = 'HCM';
                if (sid.startsWith('GBH') || sid.startsWith('GCH') || sid.startsWith('GDH')) {
                    expectedCampus = 'HN';
                } else if (sid.startsWith('GBC') || sid.startsWith('GCC') || sid.startsWith('GDC')) {
                    expectedCampus = 'CT';
                } else if (sid.startsWith('GBD') || sid.startsWith('GCD') || sid.startsWith('GDD')) {
                    expectedCampus = 'DN';
                }

                if (campus !== expectedCampus) {
                    return res.status(400).json(
                        formatResponse(false, `Mã số sinh viên của bạn (${user.studentId}) thuộc về cơ sở ${expectedCampus}. Vui lòng chọn đúng cơ sở.`)
                    );
                }

                if (user.campus !== expectedCampus) {
                    await prisma.user.update({ where: { id: user.id }, data: { campus: expectedCampus } });
                    user.campus = expectedCampus;
                }
            } else if (user.campus !== campus) {
                return res.status(403).json(
                    formatResponse(false, `Tài khoản của bạn thuộc về cơ sở ${user.campus}. Vui lòng chọn đúng cơ sở.`)
                );
            }
        }

        // Generate token
        const token = generateToken(user.id);

        res.status(200).json(
            formatResponse(true, 'Login successful', {
                token,
                user: {
                    id: user.id,
                    studentId: user.studentId,
                    email: user.email,
                    fullName: user.fullName,
                    role: user.role,
                    profilePhoto: user.profilePhoto,
                    major: user.major,
                    classOf: user.classOf,
                    campus: user.campus,
                },
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Google OAuth Login
// @route   POST /api/auth/google
// @access  Public
export const googleLogin = async (req, res, next) => {
    try {
        const { idToken, campus } = req.body;

        if (!idToken) {
            return res.status(400).json(
                formatResponse(false, 'Google ID token is required')
            );
        }

        // Verify Google token
        let googleUser;
        try {
            googleUser = await verifyGoogleToken(idToken);
        } catch (error) {
            console.error('[Google Login] Token verification failed:', error.message);
            console.error('[Google Login] Full Error stack:', error);
            return res.status(401).json(
                formatResponse(false, 'Invalid Google token')
            );
        }

        console.log(`[Google Login] Verified Google user: ${googleUser.email}`);

        // Find user by email in the whitelist (database) - Case-insensitive match for Google oauth flow
        let user = await prisma.user.findFirst({
            where: {
                email: {
                    equals: googleUser.email,
                    mode: 'insensitive'
                }
            }
        });

        if (!user) {
            console.log(`[Google Login] Email not in whitelist: ${googleUser.email}`);
            return res.status(403).json(
                formatResponse(false, 'Your email is not registered in the system. Please contact staff for assistance.')
            );
        }

        // Check if user is active
        if (user.status !== 'active') {
            return res.status(403).json(
                formatResponse(false, 'Account is inactive or suspended')
            );
        }

        // Validate Campus
        if (campus) {
            if (user.role === 'student' && user.studentId) {
                const sid = user.studentId.toUpperCase();
                let expectedCampus = 'HCM';
                if (sid.startsWith('GBH') || sid.startsWith('GCH') || sid.startsWith('GDH')) {
                    expectedCampus = 'HN';
                } else if (sid.startsWith('GBC') || sid.startsWith('GCC') || sid.startsWith('GDC')) {
                    expectedCampus = 'CT';
                } else if (sid.startsWith('GBD') || sid.startsWith('GCD') || sid.startsWith('GDD')) {
                    expectedCampus = 'DN';
                }

                if (campus !== expectedCampus) {
                    return res.status(400).json(
                        formatResponse(false, `Mã số sinh viên của bạn (${user.studentId}) thuộc về cơ sở ${expectedCampus}. Vui lòng chọn đúng cơ sở.`)
                    );
                }
                
                // Update campus if it doesn't match expected (auto-fix old data)
                if (user.campus !== expectedCampus) {
                    await prisma.user.update({ where: { id: user.id }, data: { campus: expectedCampus } });
                    user.campus = expectedCampus;
                }
            } else if (user.campus !== campus) {
                return res.status(403).json(
                    formatResponse(false, `Tài khoản của bạn thuộc về cơ sở ${user.campus}. Vui lòng chọn đúng cơ sở.`)
                );
            }
        }

        // Update user with Google info (googleId, profilePhoto if not set)
        const updateData = {};
        if (!user.googleId) {
            updateData.googleId = googleUser.googleId;
        }
        if (!user.profilePhoto && googleUser.picture) {
            updateData.profilePhoto = googleUser.picture;
        }
        if (user.authProvider === 'local' && !user.password) {
            // User was imported via Excel without password, mark as google auth
            updateData.authProvider = 'google';
        }

        if (Object.keys(updateData).length > 0) {
            user = await prisma.user.update({
                where: { id: user.id },
                data: updateData,
            });
        }

        // Generate JWT token
        const token = generateToken(user.id);

        console.log(`[Google Login] Success for: ${user.email} (${user.role})`);

        res.status(200).json(
            formatResponse(true, 'Login successful', {
                token,
                user: {
                    id: user.id,
                    studentId: user.studentId,
                    email: user.email,
                    fullName: user.fullName,
                    role: user.role,
                    profilePhoto: user.profilePhoto,
                    phone: user.phone,
                    major: user.major,
                    classOf: user.classOf,
                    campus: user.campus,
                    jobPosition: user.jobPosition,
                    jobCompany: user.jobCompany,
                },
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                studentId: true,
                email: true,
                fullName: true,
                role: true,
                profilePhoto: true,
                phone: true,
                major: true,
                classOf: true,
                status: true,
                jobTitle: true,
                journeyRegistrationCompleted: true,
                journeyTicketGenerated: true,
                journeySeatsBooked: true,
                journeyGownCollected: true,
                journeyPaymentCompleted: true,
                journeyCurrentStep: true,
                jobPosition: true,
                jobCompany: true,
                campus: true,
                createdAt: true,
                updatedAt: true
            }
        });

        res.status(200).json(
            formatResponse(true, 'User retrieved successfully', { user })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Update profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req, res, next) => {
    try {
        const { fullName, phone, profilePhoto, classOf, jobPosition, jobCompany } = req.body;

        const user = await prisma.user.update({
            where: { id: req.user.id },
            data: { fullName, phone, profilePhoto, classOf: parseInt(classOf) || undefined, jobPosition, jobCompany },
            select: {
                id: true,
                studentId: true,
                email: true,
                fullName: true,
                role: true,
                profilePhoto: true,
                phone: true,
                major: true,
                classOf: true,
                status: true,
                campus: true
            }
        });

        res.status(200).json(
            formatResponse(true, 'Profile updated successfully', { user })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        const normalizedEmail = email.toLowerCase().trim();
        const user = await prisma.user.findFirst({
            where: {
                email: {
                    equals: normalizedEmail,
                    mode: 'insensitive'
                }
            }
        });

        if (!user) {
            return res.status(404).json(
                formatResponse(false, 'User not found')
            );
        }

        // Generate OTP
        const otp = generateOTP(6);

        // Hash OTP and save to user
        const resetToken = crypto.createHash('sha256').update(otp).digest('hex');

        await prisma.user.update({
            where: { id: user.id },
            data: {
                resetPasswordToken: resetToken,
                resetPasswordExpire: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
            }
        });

        // Send OTP via email
        try {
            await sendOTPEmail({ email: user.email, otp });
        } catch (error) {
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    resetPasswordToken: null,
                    resetPasswordExpire: null
                }
            });
            return res.status(500).json(
                formatResponse(false, 'Email could not be sent')
            );
        }

        res.status(200).json(
            formatResponse(true, 'OTP sent to email')
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Public
export const verifyOTP = async (req, res, next) => {
    try {
        const { email, otp } = req.body;

        // Hash OTP to compare
        const resetToken = crypto.createHash('sha256').update(otp).digest('hex');

        const user = await prisma.user.findFirst({
            where: {
                email,
                resetPasswordToken: resetToken,
                resetPasswordExpire: { gt: new Date() },
            }
        });

        if (!user) {
            return res.status(400).json(
                formatResponse(false, 'Invalid or expired OTP')
            );
        }

        res.status(200).json(
            formatResponse(true, 'OTP verified successfully', {
                resetToken: resetToken
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
export const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const user = await prisma.user.findUnique({
            where: { id: req.user.id }
        });

        if (!user) {
            return res.status(404).json(
                formatResponse(false, 'User not found')
            );
        }

        // Check current password
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(401).json(
                formatResponse(false, 'Invalid current password')
            );
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await prisma.user.update({
            where: { id: user.id },
            data: { password: hashedPassword }
        });

        res.status(200).json(
            formatResponse(true, 'Password updated successfully')
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res, next) => {
    try {
        const { email, resetToken, newPassword } = req.body;

        const user = await prisma.user.findFirst({
            where: {
                email,
                resetPasswordToken: resetToken,
                resetPasswordExpire: { gt: new Date() },
            }
        });

        if (!user) {
            return res.status(400).json(
                formatResponse(false, 'Invalid or expired reset token')
            );
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Set new password
        await prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword,
                resetPasswordToken: null,
                resetPasswordExpire: null
            }
        });

        res.status(200).json(
            formatResponse(true, 'Password reset successfully')
        );
    } catch (error) {
        next(error);
    }
};
