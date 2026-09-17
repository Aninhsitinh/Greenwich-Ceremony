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

// Common Email Template Builder
const buildEmailTemplate = ({ headerTitle = 'Graduation Ceremony 2026', contentHtml }) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;font-family:'Segoe UI',Arial,sans-serif;background:#f0f4f8;">
  <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,0.06);">
    
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#003087 0%,#0052CC 100%);padding:48px 32px;text-align:center;">
      <h1 style="color:#fff;font-size:28px;font-weight:700;margin:0 0 10px;letter-spacing:0.02em;">${headerTitle}</h1>
      <p style="color:rgba(255,255,255,0.85);font-size:14px;margin:0;text-transform:uppercase;letter-spacing:0.08em;font-weight:600;">University of Greenwich Vietnam</p>
    </div>

    <!-- Body -->
    <div style="padding:40px 32px;">
      ${contentHtml}
    </div>

    <!-- Footer -->
    <div style="background:#f8fafc;padding:32px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="font-size:13px;color:#6b7280;margin:0;line-height:1.8;">
        <strong style="color:#374151;font-size:14px;">Greenwich Vietnam</strong><br>
        Hanoi &middot; Da Nang &middot; Ho Chi Minh City &middot; Can Tho<br>
        Hotline: 0933108554 - 0971294545 | Phone: 02873002266 | Email: greenwichvietnamgraduation@gmail.com
      </p>
    </div>
  </div>
</body>
</html>`;
};

// Send contact form email
export const sendContactEmail = async ({ name, email, subject, message }) => {
    try {
        // Email to admin
        await sendRawEmailViaGmailAPI({
            from: FROM_EMAIL,
            to: 'greenwichvietnamgraduation@gmail.com',
            replyTo: email,
            subject: `Contact Form: ${subject}`,
            html: buildEmailTemplate({
                headerTitle: 'New Contact Form',
                contentHtml: `
                    <p style="font-size:15px;color:#374151;margin:0 0 12px;"><strong>From:</strong> ${name} (${email})</p>
                    <p style="font-size:15px;color:#374151;margin:0 0 24px;"><strong>Subject:</strong> ${subject}</p>
                    <div style="background:#f8fafc;border-left:4px solid #0052CC;padding:20px;margin-top:10px;">
                        <p style="font-size:13px;font-weight:600;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;margin:0 0 10px;">Message</p>
                        <p style="font-size:15px;color:#1f2937;white-space:pre-wrap;margin:0;line-height:1.6;">${message}</p>
                    </div>
                `
            })
        });

        // Email confirmation to sender
        await sendRawEmailViaGmailAPI({
            from: FROM_EMAIL,
            to: email,
            subject: 'Thank you for contacting us - Greenwich Vietnam',
            html: buildEmailTemplate({
                headerTitle: 'Thank You',
                contentHtml: `
                    <p style="font-size:16px;color:#374151;margin:0 0 16px;">Dear <strong>${name}</strong>,</p>
                    <p style="font-size:15px;color:#6b7280;line-height:1.7;">
                        Thank you for reaching out to Greenwich Vietnam. We have received your message and our support team will get back to you as soon as possible.
                    </p>
                `
            })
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
            html: buildEmailTemplate({
                headerTitle: 'Password Reset',
                contentHtml: `
                    <p style="font-size:15px;color:#374151;margin:0 0 24px;text-align:center;line-height:1.6;">You have requested to reset your password. Please use the following OTP code to proceed:</p>
                    <div style="background:#f4f6f8;border:1px solid #e2e8f0;border-radius:8px;padding:32px;text-align:center;margin-bottom:24px;">
                        <span style="font-size:36px;font-weight:800;color:#003087;letter-spacing:0.25em;">${otp}</span>
                    </div>
                    <p style="font-size:13px;color:#9ca3af;text-align:center;margin:0;">This code will expire in 10 minutes. If you did not request this change, please ignore this email.</p>
                `
            })
        });
        return { success: true };
    } catch (error) {
        console.error('Gmail API OTP Error:', error);
        if (process.env.NODE_ENV === 'development') {
            console.log(`DEV MODE OTP: ${otp}`);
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
            html: buildEmailTemplate({
                headerTitle: 'Payment Verification',
                contentHtml: `
                    <p style="font-size:15px;color:#374151;margin:0 0 12px;text-align:center;">You are about to make a payment of <strong style="color:#111827;">${amount}</strong>.</p>
                    <p style="font-size:15px;color:#6b7280;text-align:center;margin:0 0 24px;">Please use the following OTP code to verify this transaction:</p>
                    <div style="background:#f4f6f8;border:1px solid #e2e8f0;border-radius:8px;padding:32px;text-align:center;margin-bottom:24px;">
                        <span style="font-size:36px;font-weight:800;color:#003087;letter-spacing:0.25em;">${otp}</span>
                    </div>
                    <p style="font-size:13px;color:#9ca3af;text-align:center;margin:0;">If you did not initiate this payment, please secure your account immediately.</p>
                `
            })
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
        const isProd = process.env.NODE_ENV === 'production';
        const FRONTEND_URL = process.env.FRONTEND_URL || (isProd ? 'https://greenwich-ceremony-hrae.vercel.app' : 'http://localhost:5173');
        const BACKEND_URL = process.env.BACKEND_URL || (isProd ? 'https://stitch-ceremony-api.onrender.com' : 'http://localhost:5000');
        
        const confirmUrl = `${FRONTEND_URL}/rsvp/${rsvpToken}?status=confirmed`;
        const declineUrl = `${FRONTEND_URL}/rsvp/${rsvpToken}?status=declined`;
        const calendarUrl = `${BACKEND_URL}/api/invitations/calendar.ics`;

        const formattedDate = ceremonyDate
            ? new Date(ceremonyDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
            : 'Date to be announced';

        const contentHtml = `
            <p style="font-size:16px;color:#374151;margin:0 0 16px;">Dear <strong>${guestName}</strong>,</p>
            <p style="font-size:15px;color:#4b5563;line-height:1.7;margin:0 0 32px;">
                You have received a special invitation from our student, <strong>${studentName}</strong>. 
                Greenwich Vietnam cordially invites you to the 2026 Graduation Ceremony. Your presence is highly valued on this momentous occasion.
            </p>

            <!-- Event Info Card -->
            <div style="background:#f8fafc;border-left:4px solid #0052CC;padding:24px;margin-bottom:32px;">
                <div style="margin-bottom:20px;">
                    <p style="font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;margin:0 0 6px;font-weight:600;">Time</p>
                    <p style="font-size:15px;font-weight:600;color:#111827;margin:0;">${formattedDate}</p>
                </div>
                <div>
                    <p style="font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;margin:0 0 6px;font-weight:600;">Location</p>
                    <p style="font-size:15px;font-weight:600;color:#111827;margin:0 0 8px;">${ceremonyLocation || 'Greenwich Vietnam'}</p>
                    ${mapLink ? `<a href="${mapLink}" style="font-size:13px;color:#0052CC;text-decoration:none;font-weight:600;">View on map &rarr;</a>` : ''}
                </div>
            </div>

            <!-- RSVP Buttons -->
            <div style="text-align:center;margin-bottom:36px;padding-top:12px;">
                <p style="font-size:14px;font-weight:600;color:#374151;margin-bottom:20px;text-transform:uppercase;letter-spacing:0.05em;">Please RSVP</p>
                <a href="${confirmUrl}" style="display:inline-block;background:#0052CC;color:#fff;padding:14px 36px;border-radius:6px;font-size:14px;font-weight:600;text-decoration:none;margin:0 8px 12px;letter-spacing:0.02em;">ACCEPT INVITATION</a>
                <a href="${declineUrl}" style="display:inline-block;background:#e5e7eb;color:#374151;padding:14px 36px;border-radius:6px;font-size:14px;font-weight:600;text-decoration:none;margin:0 8px 12px;letter-spacing:0.02em;">DECLINE</a>
            </div>

            <!-- Add to Calendar -->
            <div style="text-align:center;margin-bottom:40px;">
                <a href="${calendarUrl}" style="display:inline-block;color:#0052CC;font-size:14px;font-weight:600;text-decoration:none;border-bottom:1px solid #0052CC;padding-bottom:2px;">
                    Add to Calendar (.ics)
                </a>
            </div>

            <!-- Agenda -->
            <div style="border-top:1px solid #e5e7eb;padding-top:32px;">
                <p style="font-size:14px;font-weight:600;color:#374151;margin:0 0 20px;text-transform:uppercase;letter-spacing:0.05em;">Agenda Overview</p>
                <div style="font-size:14px;color:#4b5563;line-height:2.4;">
                    <div style="display:flex;"><span style="width:80px;font-weight:600;color:#111827;">07:30</span><span>Guest Arrival & Check-in</span></div>
                    <div style="display:flex;"><span style="width:80px;font-weight:600;color:#111827;">08:00</span><span>Opening Ceremony & Speeches</span></div>
                    <div style="display:flex;"><span style="width:80px;font-weight:600;color:#111827;">08:30</span><span>Degree Awarding Ceremony</span></div>
                    <div style="display:flex;"><span style="width:80px;font-weight:600;color:#111827;">10:30</span><span>Photo Session & Light Refreshments</span></div>
                </div>
            </div>
        `;

        const mailOptions = {
            from: FROM_EMAIL,
            to: guestEmail,
            subject: `Graduation Ceremony Invitation from ${studentName} - Greenwich Vietnam`,
            html: buildEmailTemplate({
                headerTitle: 'Event Invitation',
                contentHtml
            })
        };

        const result = await sendRawEmailViaGmailAPI(mailOptions);
        return { success: true, data: result.data };
    } catch (error) {
        console.error('[Email] Failed to send invitation email via Gmail API:', error);
        throw new Error('Failed to send invitation email');
    }
};

// Send Payment Receipt Email
export const sendPaymentReceiptEmail = async ({ email, fullName, amount, paymentType, transactionId, paymentMethod, studentId }) => {
    try {
        const paymentTypeLabels = {
            gown_rental: 'Gown Rental Deposit',
            photo_package: 'Photo Package',
            additional_guest: 'Additional Guest Fee',
            graduation_package: 'Graduation Package',
            other: 'Other Fee'
        };

        const paymentMethodLabels = {
            bank_transfer: 'Bank Transfer',
            cash: 'Cash',
            online: 'Online Payment',
            qr: 'QR Code Payment',
            card: 'Card Payment'
        };

        const typeLabel = paymentTypeLabels[paymentType] || paymentType || 'N/A';
        const methodLabel = paymentMethodLabels[paymentMethod] || paymentMethod || 'N/A';
        const formattedAmount = Number(amount).toLocaleString('en-US');
        const receiptNo = `RCP-${(transactionId || Date.now().toString()).slice(-8).toUpperCase()}`;
        const now = new Date();
        const formattedDate = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        const formattedTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

        await sendRawEmailViaGmailAPI({
            from: FROM_EMAIL,
            to: email,
            subject: `Payment Receipt #${receiptNo} - Greenwich Vietnam Graduation`,
            html: buildEmailTemplate({
                headerTitle: 'Payment Receipt',
                contentHtml: `
                    <div style="text-align:center;margin-bottom:32px;">
                        <div style="width:56px;height:56px;margin:0 auto 16px;background:#ecfdf5;border-radius:50%;line-height:56px;text-align:center;">
                            <span style="font-size:28px;color:#059669;vertical-align:middle;">&#10003;</span>
                        </div>
                        <h2 style="font-size:22px;font-weight:700;color:#111827;margin:0 0 8px;">Payment Confirmed</h2>
                        <p style="font-size:14px;color:#6b7280;margin:0;">Your payment has been verified and approved by our team.</p>
                    </div>

                    <!-- Receipt Info Bar -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8;border-radius:8px;margin-bottom:24px;font-size:13px;">
                        <tr>
                            <td style="padding:14px 20px;">
                                <span style="color:#6b7280;font-weight:600;">RECEIPT NO.</span><br>
                                <span style="color:#111827;font-weight:700;font-family:monospace;font-size:14px;">${receiptNo}</span>
                            </td>
                            <td style="padding:14px 20px;text-align:right;">
                                <span style="color:#6b7280;font-weight:600;">DATE</span><br>
                                <span style="color:#111827;font-weight:700;font-size:14px;">${formattedDate}</span>
                            </td>
                        </tr>
                    </table>

                    <!-- Student Info -->
                    <div style="border:1px solid #e5e7eb;border-radius:8px;padding:20px;margin-bottom:24px;">
                        <p style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.08em;margin:0 0 10px;">Billed To</p>
                        <p style="font-size:16px;font-weight:700;color:#111827;margin:0 0 4px;">${fullName}</p>
                        ${studentId ? `<p style="font-size:13px;color:#6b7280;margin:0 0 2px;">Student ID: ${studentId}</p>` : ''}
                        <p style="font-size:13px;color:#6b7280;margin:0;">${email}</p>
                    </div>

                    <!-- Payment Details Table -->
                    <div style="border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;margin-bottom:24px;">
                        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                            <tr style="background:#f8fafc;">
                                <td style="padding:14px 20px;font-size:12px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;border-bottom:1px solid #e5e7eb;">Description</td>
                                <td style="padding:14px 20px;font-size:12px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;text-align:right;border-bottom:1px solid #e5e7eb;">Amount</td>
                            </tr>
                            <tr>
                                <td style="padding:16px 20px;font-size:15px;font-weight:600;color:#111827;border-bottom:1px solid #f3f4f6;">${typeLabel}</td>
                                <td style="padding:16px 20px;font-size:15px;font-weight:600;color:#111827;text-align:right;border-bottom:1px solid #f3f4f6;">${formattedAmount} VND</td>
                            </tr>
                            <tr style="background:#f0fdf4;">
                                <td style="padding:16px 20px;font-size:14px;font-weight:700;color:#059669;">Total Paid</td>
                                <td style="padding:16px 20px;font-size:18px;font-weight:800;color:#059669;text-align:right;">${formattedAmount} VND</td>
                            </tr>
                        </table>
                    </div>

                    <!-- Transaction Details -->
                    <div style="background:#f8fafc;border-radius:8px;padding:20px;margin-bottom:32px;">
                        <p style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.08em;margin:0 0 14px;">Transaction Details</p>
                        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                            <tr>
                                <td style="padding:6px 0;font-size:13px;color:#6b7280;font-weight:600;">Payment Method</td>
                                <td style="padding:6px 0;font-size:13px;color:#111827;font-weight:600;text-align:right;">${methodLabel}</td>
                            </tr>
                            <tr>
                                <td style="padding:6px 0;font-size:13px;color:#6b7280;font-weight:600;">Transaction ID</td>
                                <td style="padding:6px 0;font-size:13px;color:#111827;font-weight:600;font-family:monospace;text-align:right;">${transactionId || 'N/A'}</td>
                            </tr>
                            <tr>
                                <td style="padding:6px 0;font-size:13px;color:#6b7280;font-weight:600;">Status</td>
                                <td style="padding:6px 0;text-align:right;">
                                    <span style="display:inline-block;background:#ecfdf5;color:#059669;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;padding:4px 10px;border-radius:20px;">Completed</span>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding:6px 0;font-size:13px;color:#6b7280;font-weight:600;">Time</td>
                                <td style="padding:6px 0;font-size:13px;color:#111827;font-weight:600;text-align:right;">${formattedTime}</td>
                            </tr>
                        </table>
                    </div>

                    <p style="font-size:13px;color:#6b7280;text-align:center;line-height:1.6;margin:0;">This is an automated receipt. Please keep it for your records.<br>If you have any questions, contact us at <a href="mailto:greenwichvietnamgraduation@gmail.com" style="color:#0052CC;text-decoration:none;font-weight:600;">greenwichvietnamgraduation@gmail.com</a></p>
                `
            })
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
            subject: 'Reminder: Graduation Ceremony in 3 Days - Greenwich Vietnam',
            html: buildEmailTemplate({
                headerTitle: 'Ceremony Reminder',
                contentHtml: `
                    <p style="font-size:16px;color:#374151;margin:0 0 16px;">Dear <strong>${fullName}</strong>,</p>
                    <p style="font-size:15px;color:#4b5563;line-height:1.7;margin:0 0 32px;">
                        This is a formal reminder that the Greenwich Vietnam Graduation Ceremony is approaching in exactly <strong>3 days</strong>.
                    </p>
                    
                    <div style="background:#f8fafc;border-left:4px solid #0052CC;padding:24px;margin-bottom:32px;">
                        <div style="margin-bottom:20px;">
                            <p style="font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;margin:0 0 6px;font-weight:600;">Date</p>
                            <p style="font-size:15px;font-weight:600;color:#111827;margin:0;">${new Date(ceremonyDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        </div>
                        <div>
                            <p style="font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;margin:0 0 6px;font-weight:600;">Location</p>
                            <p style="font-size:15px;font-weight:600;color:#111827;margin:0;line-height:1.5;">${location}</p>
                        </div>
                    </div>
                    
                    <p style="font-size:14px;color:#6b7280;line-height:1.6;margin:0 0 24px;">Please ensure you review your student dashboard for any final instructions regarding gown collection and event guidelines.</p>
                    <p style="font-size:15px;font-weight:600;color:#111827;margin:0;">We look forward to celebrating this significant milestone with you.</p>
                `
            })
        });
        return { success: true };
    } catch (error) {
        console.error('Gmail API Reminder Error:', error);
        return { success: false };
    }
};

// Send Schedule Change Email
export const sendScheduleChangeEmail = async ({ email, fullName, settings }) => {
    try {
        const formatDate = (date) => date ? new Date(date).toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'TBA';
        const gownDates = (settings.gownCollectionStartDate && settings.gownCollectionEndDate) 
            ? `${formatDate(settings.gownCollectionStartDate)} - ${formatDate(settings.gownCollectionEndDate)}`
            : 'TBA';

        await sendRawEmailViaGmailAPI({
            from: FROM_EMAIL,
            to: email,
            subject: 'Important: Graduation Ceremony Schedule Update - Greenwich Vietnam',
            html: buildEmailTemplate({
                headerTitle: 'Schedule Update',
                contentHtml: `
                    <div style="margin-bottom:32px;">
                        <h2 style="font-size:20px;font-weight:700;color:#111827;margin:0 0 12px;">Important Schedule Update</h2>
                        <p style="font-size:15px;color:#4b5563;margin:0;line-height:1.6;">Dear ${fullName}, please be informed of an important update regarding the upcoming graduation ceremony schedule.</p>
                    </div>
                    
                    <div style="border:1px solid #e5e7eb;border-radius:8px;padding:24px;margin-bottom:32px;background:#f8fafc;">
                        <h3 style="font-size:16px;font-weight:700;color:#0052CC;margin:0 0 16px;text-transform:uppercase;letter-spacing:0.05em;border-bottom:1px solid #e5e7eb;padding-bottom:12px;">Full Updated Timeline</h3>
                        
                        <div style="margin-bottom:16px;">
                            <span style="display:block;color:#6b7280;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px;">Registration Deadline</span>
                            <span style="font-weight:600;color:#111827;font-size:15px;">${formatDate(settings.registrationDeadline)}</span>
                        </div>

                        <div style="margin-bottom:16px;">
                            <span style="display:block;color:#6b7280;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px;">Gown Collection</span>
                            <span style="font-weight:600;color:#111827;font-size:15px;">${gownDates}</span><br>
                            <span style="color:#4b5563;font-size:14px;line-height:1.5;">Location: ${settings.gownCollectionLocation || 'TBA'}</span>
                            ${settings.gownCollectionMapLink ? `<br><a href="${settings.gownCollectionMapLink}" style="font-size:13px;color:#0052CC;text-decoration:none;font-weight:600;display:inline-block;margin-top:4px;">View on map &rarr;</a>` : ''}
                        </div>

                        <div style="margin-bottom:16px;">
                            <span style="display:block;color:#6b7280;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px;">Rehearsal</span>
                            <span style="font-weight:600;color:#111827;font-size:15px;">${formatDate(settings.rehearsalDate)}</span><br>
                            <span style="color:#4b5563;font-size:14px;line-height:1.5;">Location: ${settings.rehearsalLocation || 'TBA'}</span>
                            ${settings.rehearsalMapLink ? `<br><a href="${settings.rehearsalMapLink}" style="font-size:13px;color:#0052CC;text-decoration:none;font-weight:600;display:inline-block;margin-top:4px;">View on map &rarr;</a>` : ''}
                        </div>

                        <div>
                            <span style="display:block;color:#0052CC;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px;">Graduation Ceremony</span>
                            <span style="font-weight:700;color:#111827;font-size:16px;">${formatDate(settings.ceremonyDate)}</span><br>
                            <span style="color:#111827;font-weight:600;font-size:14px;line-height:1.5;">Location: ${settings.ceremonyLocation || 'TBA'}</span>
                            ${settings.ceremonyMapLink ? `<br><a href="${settings.ceremonyMapLink}" style="font-size:13px;color:#0052CC;text-decoration:none;font-weight:600;display:inline-block;margin-top:4px;">View on map &rarr;</a>` : ''}
                        </div>
                    </div>
                    
                    <p style="font-size:14px;color:#6b7280;line-height:1.6;margin:0;">Please note these dates in your calendar. We apologize for any inconvenience this schedule adjustment may cause and greatly appreciate your understanding.</p>
                `
            })
        });
        return { success: true };
    } catch (error) {
        console.error('Gmail API Schedule Change Error:', error);
        return { success: false };
    }
};

// Send Refund Email
export const sendRefundEmail = async ({ email, fullName, amount, studentId }) => {
    try {
        const formattedAmount = Number(amount).toLocaleString('en-US');
        const now = new Date();
        const formattedDate = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

        await sendRawEmailViaGmailAPI({
            from: FROM_EMAIL,
            to: email,
            subject: 'Refund Processed: Gown Rental Deposit - Greenwich Vietnam',
            html: buildEmailTemplate({
                headerTitle: 'Refund Processed',
                contentHtml: `
                    <div style="text-align:center;margin-bottom:32px;">
                        <div style="width:56px;height:56px;margin:0 auto 16px;background:#ecfdf5;border-radius:50%;line-height:56px;text-align:center;">
                            <span style="font-size:28px;color:#059669;vertical-align:middle;">&#10003;</span>
                        </div>
                        <h2 style="font-size:22px;font-weight:700;color:#111827;margin:0 0 8px;">Refund Successful</h2>
                        <p style="font-size:14px;color:#6b7280;margin:0;">Your gown rental deposit refund has been processed.</p>
                    </div>

                    <!-- Student Info -->
                    <div style="border:1px solid #e5e7eb;border-radius:8px;padding:20px;margin-bottom:24px;">
                        <p style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.08em;margin:0 0 10px;">Student Information</p>
                        <p style="font-size:16px;font-weight:700;color:#111827;margin:0 0 4px;">${fullName}</p>
                        ${studentId ? `<p style="font-size:13px;color:#6b7280;margin:0 0 2px;">Student ID: ${studentId}</p>` : ''}
                        <p style="font-size:13px;color:#6b7280;margin:0;">${email}</p>
                    </div>

                    <!-- Refund Details Table -->
                    <div style="border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;margin-bottom:24px;">
                        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                            <tr style="background:#f8fafc;">
                                <td style="padding:14px 20px;font-size:12px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;border-bottom:1px solid #e5e7eb;">Description</td>
                                <td style="padding:14px 20px;font-size:12px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;text-align:right;border-bottom:1px solid #e5e7eb;">Amount</td>
                            </tr>
                            <tr>
                                <td style="padding:16px 20px;font-size:15px;font-weight:600;color:#111827;border-bottom:1px solid #f3f4f6;">Gown Rental Deposit Refund</td>
                                <td style="padding:16px 20px;font-size:15px;font-weight:600;color:#111827;text-align:right;border-bottom:1px solid #f3f4f6;">${formattedAmount} VND</td>
                            </tr>
                            <tr style="background:#f0fdf4;">
                                <td style="padding:16px 20px;font-size:14px;font-weight:700;color:#059669;">Total Refunded</td>
                                <td style="padding:16px 20px;font-size:18px;font-weight:800;color:#059669;text-align:right;">${formattedAmount} VND</td>
                            </tr>
                        </table>
                    </div>

                    <p style="font-size:13px;color:#6b7280;text-align:center;line-height:1.6;margin:0;">
                        Processed on ${formattedDate}.<br>
                        If you have any questions, please contact us at <a href="mailto:greenwichvietnamgraduation@gmail.com" style="color:#0052CC;text-decoration:none;font-weight:600;">greenwichvietnamgraduation@gmail.com</a>
                    </p>
                `
            })
        });
        return { success: true };
    } catch (error) {
        console.error('Gmail API Refund Email Error:', error);
        return { success: false };
    }
};
