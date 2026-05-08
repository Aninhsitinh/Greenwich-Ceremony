import nodemailer from 'nodemailer';

// Create reusable transporter
const createTransporter = () => {
    const smtpConfig = {
        host: (process.env.SMTP_HOST || 'smtp.gmail.com').trim(),
        port: parseInt(process.env.SMTP_PORT) || 587,
        secure: false,
        auth: {
            user: (process.env.SMTP_USER || '').trim(),
            pass: (process.env.SMTP_PASS || '').trim()
        },
        // ✅ Thêm timeout để tránh bị treo vô tận nếu kết nối SMTP thất bại
        connectionTimeout: 10000, // 10s
        greetingTimeout: 10000,
        socketTimeout: 15000,
        debug: process.env.NODE_ENV === 'development', // Hiện log chi tiết trong dev
        logger: true
    };

    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.error('❌ [EMAIL] SMTP_USER or SMTP_PASS is missing from environment variables!');
    }

    return nodemailer.createTransport(smtpConfig);
};

// Send contact form email
export const sendContactEmail = async ({ name, email, subject, message }) => {
    try {
        const transporter = createTransporter();

        // Email to admin
        const adminMailOptions = {
            from: `"${name}" <${process.env.SMTP_USER}>`,
            to: 'greenwichvietnamgraduation@gmail.com',
            replyTo: email,
            subject: `Contact Form: ${subject}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333; border-bottom: 2px solid #4F46E5; padding-bottom: 10px;">
                        New Contact Form Submission
                    </h2>
                    <div style="margin: 20px 0;">
                        <p style="margin: 10px 0;"><strong>From:</strong> ${name}</p>
                        <p style="margin: 10px 0;"><strong>Email:</strong> ${email}</p>
                        <p style="margin: 10px 0;"><strong>Subject:</strong> ${subject}</p>
                    </div>
                    <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <p style="margin: 0;"><strong>Message:</strong></p>
                        <p style="margin: 10px 0; white-space: pre-wrap;">${message}</p>
                    </div>
                    <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                    <p style="color: #666; font-size: 12px;">
                        This email was sent from the Greenwich Vietnam Graduation Portal contact form.
                    </p>
                </div>
            `
        };

        // Email confirmation to sender
        const senderMailOptions = {
            from: `"Greenwich Vietnam" <greenwichvietnamgraduation@gmail.com>`,
            to: email,
            subject: 'Thank you for contacting us - Greenwich Vietnam',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333; border-bottom: 2px solid #4F46E5; padding-bottom: 10px;">
                        Thank You for Contacting Us
                    </h2>
                    <p style="margin: 20px 0;">Dear ${name},</p>
                    <p style="margin: 20px 0;">
                        Thank you for reaching out to Greenwich Vietnam. We have received your message and will get back to you as soon as possible.
                    </p>
                    <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <p style="margin: 0;"><strong>Your message:</strong></p>
                        <p style="margin: 10px 0; white-space: pre-wrap;">${message}</p>
                    </div>
                    <p style="margin: 20px 0;">
                        If you have any urgent concerns, please feel free to call us at (028) 7300 6789.
                    </p>
                    <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                    <p style="color: #666; font-size: 12px;">
                        <strong>Greenwich Vietnam</strong><br>
                        20 Cộng Hòa, Phường Bảy Hiền, Quận Tân Bình, TP.HCM<br>
                        Email: graduation@greenwich.edu.vn<br>
                        Phone: (028) 7300 6789
                    </p>
                </div>
            `
        };

        // Send both emails
        await transporter.sendMail(adminMailOptions);
        await transporter.sendMail(senderMailOptions);

        return { success: true, message: 'Email sent successfully' };
    } catch (error) {
        console.error('Email sending error:', error);
        throw new Error('Failed to send email');
    }
};

// Send OTP email
export const sendOTPEmail = async ({ email, otp }) => {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: `"Greenwich Vietnam Graduation" <${process.env.SMTP_USER}>`,
            to: email,
            subject: 'Password Reset OTP - Greenwich Vietnam Graduation',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333; border-bottom: 2px solid #4F46E5; padding-bottom: 10px;">
                        Password Reset
                    </h2>
                    <p style="margin: 20px 0;">
                        You requested a password reset for your Greenwich Vietnam Graduation Portal account.
                    </p>
                    <p style="margin: 20px 0;">
                        Please use the following OTP code to reset your password. This code will expire in 10 minutes.
                    </p>
                    <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; text-align: center; margin: 30px 0;">
                        <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #4F46E5;">${otp}</span>
                    </div>
                    <p style="margin: 20px 0;">
                        If you did not request this, please ignore this email.
                    </p>
                    <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                    <p style="color: #666; font-size: 12px;">
                        <strong>Greenwich Vietnam Graduation Portal</strong>
                    </p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        return { success: true, message: 'OTP sent successfully' };
    } catch (error) {
        console.error('Email sending error:', error);
        if (process.env.NODE_ENV === 'development') {
            return { success: true, message: 'OTP logged to console (Dev Mode)' };
        }
        throw new Error('Failed to send OTP email');
    }
};

// Send Payment OTP email
export const sendPaymentOTP = async ({ email, otp, amount, provider }) => {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: `"Greenwich Payment Gateway" <${process.env.SMTP_USER}>`,
            to: email,
            subject: 'Payment Verification Code - Greenwich Vietnam',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333; border-bottom: 2px solid #005ba3; padding-bottom: 10px;">
                        Payment Verification
                    </h2>
                    <p style="margin: 20px 0;">
                        You are initiating a payment of <strong>${amount}</strong> via <strong>${provider}</strong>.
                    </p>
                    <p style="margin: 20px 0;">
                        Please use the following OTP code to complete your transaction. Do not share this code with anyone.
                    </p>
                    <div style="background-color: #f0f9ff; padding: 20px; border-radius: 5px; text-align: center; margin: 30px 0; border: 1px solid #bae6fd;">
                        <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #0284c7;">${otp}</span>
                    </div>
                    <p style="margin: 20px 0; font-size: 12px; color: #666;">
                        If you did not initiate this transaction, please contact support immediately.
                    </p>
                    <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                    <p style="color: #666; font-size: 12px;">
                        <strong>Greenwich Vietnam Payment Gateway</strong>
                    </p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        return { success: true, message: 'OTP sent successfully' };
    } catch (error) {
        console.error('Email sending error:', error);
        // Fallback for development
        if (process.env.NODE_ENV === 'development') {
            console.log('----------------------------------------');
            console.log('⚠️  DEV MODE: Payment Email failed to send.');
            console.log(`🔑  Payment OTP for ${email}: ${otp}`);
            console.log('----------------------------------------');
            return { success: true, message: 'OTP logged to console (Dev Mode)' };
        }
        throw new Error('Failed to send OTP email');
    }
};

// Send Digital Invitation Email to Guest
export const sendInvitationEmail = async ({ guestName, guestEmail, studentName, rsvpToken, ceremonyDate, ceremonyLocation, mapLink }) => {
    try {
        const transporter = createTransporter();
        const FRONTEND_URL = process.env.FRONTEND_URL || 'https://greenwich-ceremony-hrae.vercel.app';
        const confirmUrl = `${FRONTEND_URL}/rsvp/${rsvpToken}?status=confirmed`;
        const declineUrl = `${FRONTEND_URL}/rsvp/${rsvpToken}?status=declined`;
        const calendarUrl = `${process.env.BACKEND_URL || 'https://stitch-ceremony-api.onrender.com'}/api/invitations/calendar.ics`;

        const formattedDate = ceremonyDate
            ? new Date(ceremonyDate).toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
            : 'Ngày sẽ được thông báo';

        const mailOptions = {
            from: `"Greenwich Vietnam Graduation" <${process.env.SMTP_USER}>`,
            to: guestEmail,
            subject: `🎓 Lời mời tham dự Lễ Tốt nghiệp từ ${studentName} - Greenwich Vietnam`,
            html: `
<!DOCTYPE html>
<html lang="vi">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;font-family:'Segoe UI',Arial,sans-serif;background:#f0f4f8;">
  <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,0.1);">
    
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#1e3a5f 0%,#2d6a4f 100%);padding:40px 32px;text-align:center;">
      <div style="width:70px;height:70px;background:rgba(255,255,255,0.15);border-radius:50%;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px;">
        <span style="font-size:36px;">🎓</span>
      </div>
      <h1 style="color:#fff;font-size:26px;font-weight:700;margin:0 0 8px;">Lễ Tốt Nghiệp 2026</h1>
      <p style="color:rgba(255,255,255,0.8);font-size:15px;margin:0;">University of Greenwich Vietnam</p>
    </div>

    <!-- Body -->
    <div style="padding:36px 32px;">
      <p style="font-size:16px;color:#374151;margin:0 0 8px;">Kính gửi <strong>${guestName}</strong>,</p>
      <p style="font-size:15px;color:#6b7280;line-height:1.7;margin:0 0 28px;">
        Bạn đang nhận được lời mời đặc biệt này từ <strong>${studentName}</strong> — sinh viên của Đại học Greenwich Vietnam. 
        Chúng tôi trân trọng kính mời bạn tham dự Lễ Tốt Nghiệp năm 2026 của chúng tôi.
      </p>

      <!-- Event Info Card -->
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:24px;margin-bottom:28px;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
          <span style="font-size:22px;">📅</span>
          <div>
            <p style="font-size:12px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.05em;margin:0;">Thời gian</p>
            <p style="font-size:15px;font-weight:600;color:#1f2937;margin:4px 0 0;">${formattedDate}</p>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="font-size:22px;">📍</span>
          <div>
            <p style="font-size:12px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.05em;margin:0;">Địa điểm</p>
            <p style="font-size:15px;font-weight:600;color:#1f2937;margin:4px 0 0;">${ceremonyLocation || 'FPT Greenwich University'}</p>
            ${mapLink ? `<a href="${mapLink}" style="font-size:13px;color:#2563eb;text-decoration:none;">🗺️ Xem bản đồ đường đi →</a>` : ''}
          </div>
        </div>
      </div>

      <!-- RSVP Buttons -->
      <p style="font-size:14px;font-weight:600;color:#374151;text-align:center;margin-bottom:16px;">Xin vui lòng xác nhận sự tham dự của bạn:</p>
      <div style="text-align:center;margin-bottom:28px;">
        <a href="${confirmUrl}" style="display:inline-block;background:linear-gradient(135deg,#16a34a,#15803d);color:#fff;padding:14px 32px;border-radius:50px;font-size:15px;font-weight:700;text-decoration:none;margin:0 8px 12px;">✅ Tôi sẽ tham dự</a>
        <a href="${declineUrl}" style="display:inline-block;background:#f3f4f6;color:#6b7280;padding:14px 32px;border-radius:50px;font-size:15px;font-weight:700;text-decoration:none;margin:0 8px 12px;">❌ Tôi không thể tham dự</a>
      </div>

      <!-- Add to Calendar -->
      <div style="text-align:center;margin-bottom:32px;">
        <a href="${calendarUrl}" style="display:inline-flex;align-items:center;gap:8px;background:#eff6ff;color:#2563eb;padding:12px 24px;border-radius:50px;font-size:14px;font-weight:600;text-decoration:none;border:1px solid #bfdbfe;">
          📆 Thêm vào Lịch điện thoại (.ics)
        </a>
      </div>

      <!-- Agenda -->
      <div style="background:#fefce8;border:1px solid #fde68a;border-radius:12px;padding:20px;margin-bottom:28px;">
        <p style="font-size:14px;font-weight:700;color:#92400e;margin:0 0 12px;">📋 Lịch trình sơ bộ</p>
        <div style="font-size:13px;color:#78350f;line-height:2;">
          <div>🕗 07:30 — Đón khách & check-in tại sảnh</div>
          <div>🕗 08:00 — Khai mạc & diễn văn</div>
          <div>🎓 08:30 — Lễ trao bằng tốt nghiệp</div>
          <div>📸 10:30 — Chụp ảnh lưu niệm & tiệc nhẹ</div>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div style="background:#f8fafc;padding:24px 32px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="font-size:13px;color:#9ca3af;margin:0;">
        <strong style="color:#374151;">Đại học Greenwich Vietnam</strong><br>
        20 Cộng Hòa, Phường Bảy Hiền, Quận Tân Bình, TP.HCM<br>
        📞 (028) 7300 6789 | 📧 graduation@greenwich.edu.vn
      </p>
    </div>
  </div>
</body>
</html>`
        };

        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error) {
        console.error('[Email] Failed to send invitation email:', error);
        throw new Error('Failed to send invitation email');
    }
};

