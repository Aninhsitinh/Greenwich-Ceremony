import { OAuth2Client } from 'google-auth-library';
import nodemailer from 'nodemailer';

// Initialize Google OAuth2 client
const oauth2Client = new OAuth2Client(
    (process.env.GMAIL_CLIENT_ID || '').trim(),
    (process.env.GMAIL_CLIENT_SECRET || '').trim(),
    'https://developers.google.com/oauthplayground'
);

oauth2Client.setCredentials({
    refresh_token: (process.env.GMAIL_REFRESH_TOKEN || '').trim()
});

// Create Nodemailer stream transporter to compile MIME messages locally (no network requests)
const transporter = nodemailer.createTransport({
    streamTransport: true,
    newline: 'windows',
    buffer: true
});

const FROM_EMAIL = `Greenwich Vietnam <${(process.env.GMAIL_USER || 'greenwichvietnamgraduation@gmail.com').trim()}>`;

// Helper to send raw MIME message via Gmail REST API over HTTPS (Port 443)
async function sendRawEmailViaGmailAPI(mailOptions) {
    try {
        // Compile email using Nodemailer to raw MIME string
        const info = await transporter.sendMail(mailOptions);
        const rawMime = info.message.toString('base64url');

        // Obtain fresh Access Token (automatically handles token refresh if expired)
        const { token } = await oauth2Client.getAccessToken();
        if (!token) {
            throw new Error('Failed to retrieve access token from Google OAuth2 client');
        }

        // Call Gmail API over HTTPS (Port 443)
        const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                raw: rawMime
            })
        });

        const data = await response.json();
        if (!response.ok) {
            console.error('[Gmail API Error Details]:', data);
            throw new Error(`Gmail API returned status ${response.status}: ${data.error?.message || JSON.stringify(data)}`);
        }

        return { success: true, data };
    } catch (error) {
        console.error('[Gmail API Transport Error]:', error);
        throw error;
    }
}

// Send contact form email
export const sendContactEmail = async ({ name, email, subject, message }) => {
    try {
        // Email to admin
        await sendRawEmailViaGmailAPI({
            from: FROM_EMAIL,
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
                </div>
            `
        });

        // Email confirmation to sender
        await sendRawEmailViaGmailAPI({
            from: FROM_EMAIL,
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
                </div>
            `
        });

        return { success: true };
    } catch (error) {
        console.error('Gmail API Contact Email Error:', error);
        throw new Error('Failed to send email via Gmail API');
    }
};

// Send OTP email
export const sendOTPEmail = async ({ email, otp }) => {
    try {
        await sendRawEmailViaGmailAPI({
            from: FROM_EMAIL,
            to: email,
            subject: 'Password Reset OTP - Greenwich Vietnam Graduation',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333; border-bottom: 2px solid #4F46E5; padding-bottom: 10px;">
                        Password Reset
                    </h2>
                    <p style="margin: 20px 0;">Please use the following OTP code: <strong>${otp}</strong></p>
                </div>
            `
        });
        return { success: true };
    } catch (error) {
        console.error('Gmail API OTP Error:', error);
        if (process.env.NODE_ENV === 'development') {
            console.log(`🔑 DEV MODE OTP: ${otp}`);
            return { success: true };
        }
        throw new Error('Failed to send OTP email');
    }
};

// Send Payment OTP email
export const sendPaymentOTP = async ({ email, otp, amount, provider }) => {
    try {
        await sendRawEmailViaGmailAPI({
            from: FROM_EMAIL,
            to: email,
            subject: 'Payment Verification Code - Greenwich Vietnam',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333; border-bottom: 2px solid #005ba3; padding-bottom: 10px;">
                        Payment Verification
                    </h2>
                    <p>OTP: <strong>${otp}</strong> for amount ${amount}</p>
                </div>
            `
        });
        return { success: true };
    } catch (error) {
        console.error('Gmail API Payment OTP Error:', error);
        return { success: true, devMode: true }; // Fallback for dev
    }
};

// Send Digital Invitation Email to Guest
export const sendInvitationEmail = async ({ guestName, guestEmail, studentName, rsvpToken, ceremonyDate, ceremonyLocation, mapLink }) => {
    try {
        const FRONTEND_URL = process.env.FRONTEND_URL || 'https://greenwich-ceremony-hrae.vercel.app';
        const confirmUrl = `${FRONTEND_URL}/rsvp/${rsvpToken}?status=confirmed`;
        const declineUrl = `${FRONTEND_URL}/rsvp/${rsvpToken}?status=declined`;
        const calendarUrl = `${process.env.BACKEND_URL || 'https://stitch-ceremony-api.onrender.com'}/api/invitations/calendar.ics`;

        const formattedDate = ceremonyDate
            ? new Date(ceremonyDate).toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
            : 'Ngày sẽ được thông báo';

        const mailOptions = {
            from: FROM_EMAIL,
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
        📞 (028) 7300 6789 | 📧 greenwichvietnamgraduation@gmail.com
      </p>
    </div>
  </div>
</body>
</html>`
        };

        const result = await sendRawEmailViaGmailAPI(mailOptions);
        return { success: true, data: result.data };
    } catch (error) {
        console.error('[Email] Failed to send invitation email via Gmail API:', error);
        throw new Error('Failed to send invitation email');
    }
};

// Send Payment Receipt Email
export const sendPaymentReceiptEmail = async ({ email, fullName, amount, paymentType, transactionId }) => {
    try {
        await sendRawEmailViaGmailAPI({
            from: FROM_EMAIL,
            to: email,
            subject: 'Payment Receipt - Greenwich Vietnam Graduation',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 10px;">
                    <h2 style="color: #059669; border-bottom: 2px solid #10b981; padding-bottom: 10px;">
                        Payment Successful
                    </h2>
                    <p style="margin: 20px 0;">Dear ${fullName},</p>
                    <p>Your payment has been successfully processed and approved.</p>
                    <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Amount:</strong> ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)}</p>
                        <p><strong>Type:</strong> ${paymentType}</p>
                        <p><strong>Transaction ID:</strong> ${transactionId || 'N/A'}</p>
                    </div>
                    <p>Thank you for completing your graduation registration!</p>
                </div>
            `
        });
        return { success: true };
    } catch (error) {
        console.error('Gmail API Payment Receipt Error:', error);
        return { success: false };
    }
};

// Send Ceremony Reminder Email
export const sendCeremonyReminderEmail = async ({ email, fullName, ceremonyDate, location }) => {
    try {
        await sendRawEmailViaGmailAPI({
            from: FROM_EMAIL,
            to: email,
            subject: 'Reminder: Graduation Ceremony in 3 Days! - Greenwich Vietnam',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h2 style="color: #4F46E5;">Graduation Ceremony Reminder</h2>
                    <p>Dear ${fullName},</p>
                    <p>This is a friendly reminder that your graduation ceremony is coming up in just <strong>3 days</strong>!</p>
                    <p><strong>Date:</strong> ${new Date(ceremonyDate).toLocaleDateString('vi-VN')}</p>
                    <p><strong>Location:</strong> ${location}</p>
                    <p>Please remember to check your student dashboard for any last-minute instructions, gown collection details, and tickets.</p>
                    <br/>
                    <p>We look forward to celebrating with you!</p>
                </div>
            `
        });
        return { success: true };
    } catch (error) {
        console.error('Gmail API Reminder Error:', error);
        return { success: false };
    }
};

// Send Schedule Change Email
export const sendScheduleChangeEmail = async ({ email, fullName, oldDate, newDate, location }) => {
    try {
        await sendRawEmailViaGmailAPI({
            from: FROM_EMAIL,
            to: email,
            subject: 'Important: Graduation Ceremony Schedule Change - Greenwich Vietnam',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h2 style="color: #DC2626;">Important Schedule Change</h2>
                    <p>Dear ${fullName},</p>
                    <p>Please be informed that there has been a change in the graduation ceremony schedule.</p>
                    <p><strong>Old Date:</strong> <strike>${new Date(oldDate).toLocaleDateString('vi-VN')}</strike></p>
                    <p><strong>New Date:</strong> <span style="color: #059669; font-weight: bold;">${new Date(newDate).toLocaleDateString('vi-VN')}</span></p>
                    <p><strong>Location:</strong> ${location}</p>
                    <p>We apologize for any inconvenience this may cause and appreciate your understanding.</p>
                    <br/>
                    <p>Best regards,<br/>Greenwich Vietnam</p>
                </div>
            `
        });
        return { success: true };
    } catch (error) {
        console.error('Gmail API Schedule Change Error:', error);
        return { success: false };
    }
};
