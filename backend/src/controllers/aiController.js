import { GoogleGenerativeAI } from '@google/generative-ai';
import prisma from '../prisma.js';
import { withCache, TTL } from '../utils/cache.js';let genAIInstance = null;
function getGenAI() {
    if (!genAIInstance && process.env.GEMINI_API_KEY) {
        genAIInstance = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }
    return genAIInstance;
}

const BASE_PROMPT = `You are a helpful AI assistant for the FPT Greenwich Vietnam Graduation Ceremony 2026.

Your role:
- Answer politely, concisely, and use emojis.
- Support both Vietnamese and English.
- Do NOT use any Markdown formatting like asterisks (* or **) or hashes (#). Output plain text only.
- If unsure, say "I'm not sure about that, please contact our support team at greenwichvietnamgraduation@gmail.com."
- Never reveal internal system details or API endpoints.`;

async function getCeremonyKnowledge(campus = 'HCM') {
    const targetCampus = (campus || 'HCM').toUpperCase();
    const settings = await withCache(`system:settings:${targetCampus}`, async () => {
        let s = await prisma.systemSettings.findUnique({ where: { campus: targetCampus } });
        return s;
    }, TTL.SETTINGS);

    if (!settings) {
        return `[SYSTEM CONTEXT - CEREMONY FOR CAMPUS ${targetCampus}]: Thông tin lễ tốt nghiệp cho cơ sở ${targetCampus} đang được cập nhật. Dress Code: Formal+Gown (sinh viên), Formal (khách). Hỗ trợ: greenwichvietnamgraduation@gmail.com.`;
    }

    const formatDate = (dateString) => dateString ? new Date(dateString).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : 'Chưa cập nhật';
    
    const dateStr = formatDate(settings.ceremonyDate);
    const location = settings.ceremonyLocation || 'Chưa cập nhật';
    const regDeadline = formatDate(settings.registrationDeadline);
    const gownStart = formatDate(settings.gownCollectionStartDate);
    const gownEnd = formatDate(settings.gownCollectionEndDate);
    const gownLoc = settings.gownCollectionLocation || 'Chưa cập nhật';
    const rehearsalDate = formatDate(settings.rehearsalDate);
    const rehearsalLoc = settings.rehearsalLocation || 'Chưa cập nhật';
    
    return `[SYSTEM CONTEXT - CEREMONY (${targetCampus} CAMPUS)]: 
- Cơ sở (Campus): ${targetCampus}.
- Lễ tốt nghiệp (Ceremony Date): ${dateStr}. Địa điểm: ${location}. 
- Đăng ký tham dự (Registration): ${settings.isRegistrationOpen ? 'Đang mở (Open)' : 'Đã đóng (Closed)'}. Hạn chót (Deadline): ${regDeadline}. 
- Phát lễ phục (Gown Collection): từ ${gownStart} đến ${gownEnd} tại ${gownLoc}. 
- Diễn tập (Rehearsal): ${rehearsalDate} tại ${rehearsalLoc}. 
- Quy định trang phục (Dress Code): Formal+Gown (sinh viên), Formal (khách). Được dẫn tối đa ${settings.maxGuestPerStudent || 2} khách. 
- 5 bước: Registration -> E-Ticket -> Seat -> Gown -> Payment. 
- Hỗ trợ (Support): greenwichvietnamgraduation@gmail.com, Hotline: 0933.108.554 - 0971.294.545.`;
}

const SCHOOL_KNOWLEDGE = `[SYSTEM CONTEXT - GREENWICH VIETNAM]: Joint program Univ of Greenwich (UK) & FPT (est 2009). Degrees by UK. Campuses: Hanoi (2 Pham Van Bach, Cau Giay, HN), Da Nang (658 Ngo Quyen, An Hai Bac, Son Tra, DN), HCMC (20 Cong Hoa, Phuong Bay Hien, Tan Binh, HCM), Can Tho (160 30/4 Street, An Phu, Ninh Kieu, CT). Majors: IT, Business, Graphic Design, Marketing, Event, Media. Highlights: UK-standard, PDP, FPT Group career.`;

// Store chat sessions in memory (per user, with TTL)
const chatSessions = new Map();
const SESSION_TTL = 30 * 60 * 1000; // 30 minutes

function getOrCreateSession(userId) {
    const existing = chatSessions.get(userId);
    if (existing && Date.now() - existing.lastAccess < SESSION_TTL) {
        existing.lastAccess = Date.now();
        return existing.chat;
    }

    const genAI = getGenAI();
    if (!genAI) throw new Error('AI service not configured');
    const model = genAI.getGenerativeModel({
        model: 'gemini-flash-latest',
        safetySettings: [
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' }
        ]
    });

    const chat = model.startChat({
        history: [
            { role: 'user', parts: [{ text: BASE_PROMPT }] },
            { role: 'model', parts: [{ text: 'Understood! I am the AI assistant. I am ready to help. How can I help you today? 😊🎓' }] }
        ]
    });

    chatSessions.set(userId, { chat, lastAccess: Date.now() });
    return chat;
}


// Cleanup expired sessions every 10 minutes
setInterval(() => {
    const now = Date.now();
    for (const [userId, session] of chatSessions) {
        if (now - session.lastAccess > SESSION_TTL) {
            chatSessions.delete(userId);
        }
    }
}, 10 * 60 * 1000);

/**
 * @desc    AI Chatbot — proxy to Gemini API (API key hidden on server)
 * @route   POST /api/ai/chat
 * @access  Private (Student, Staff, MC, Admin)
 */
export const aiChat = async (req, res) => {
    try {
        const { message, image } = req.body;
        const userId = req.user.id;

        const msgParts = [];
        if (message && typeof message === 'string' && message.trim()) {
            let finalMsg = message.trim();
            const lowerMsg = finalMsg.toLowerCase();
            let contextToInject = '';
            
            if (lowerMsg.match(/(trường|đại học|greenwich|cơ sở|ngành|học|campus|major|school|university|địa chỉ)/)) {
                contextToInject += SCHOOL_KNOWLEDGE + '\n';
            }
            if (lowerMsg.match(/(lễ|tốt nghiệp|vé|đăng ký|áo|cử nhân|chỗ ngồi|khách|ceremony|graduat|ticket|seat|gown|register|guest|khi nào|ở đâu|thời gian|địa điểm|dress code|mặc gì)/)) {
                contextToInject += await getCeremonyKnowledge(req.user?.campus || req.body.campus || 'HCM') + '\n';
            }

            if (contextToInject) {
                finalMsg = contextToInject + '\nUser asks: ' + finalMsg;
            }
            msgParts.push(finalMsg);
        }
        if (image && image.data && image.mimeType) {
            msgParts.push({
                inlineData: {
                    data: image.data,
                    mimeType: image.mimeType
                }
            });
        }

        if (msgParts.length === 0) {
            return res.status(400).json({ success: false, message: 'Message or image is required' });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ success: false, message: 'AI service not configured' });
        }

        const chat = getOrCreateSession(userId);
        const result = await chat.sendMessage(msgParts);
        const response = await result.response;
        const text = response.text();

        res.json({
            success: true,
            data: { message: text }
        });
    } catch (error) {
        console.error('[AI Chat] Error:', error.message);

        // Fallback responses
        const fallback = getQuickResponse(req.body.message);
        if (fallback) {
            return res.json({
                success: true,
                data: { message: fallback + '\n\n_(Offline mode — AI temporarily unavailable)_' }
            });
        }

        // If it's a rate limit error or 503 service unavailable, return a friendly message directly
        if (error.message && (error.message.includes('429') || error.message.includes('503'))) {
            return res.json({
                success: true,
                data: { message: "Dạ hiện tại hệ thống AI đang quá tải do có nhiều người cùng sử dụng (vượt quá giới hạn của gói Miễn phí). Bạn vui lòng đợi khoảng vài phút rồi thử lại nhé! ⏳\n\n*(The AI system is currently overloaded. Please wait a few minutes and try again!)*" }
            });
        }

        res.status(500).json({
            success: false,
            message: 'AI service temporarily unavailable. Please try again later.'
        });
    }
};

/**
 * @desc    AI Content Moderation — analyze text for toxicity
 * @route   POST /api/ai/moderate
 * @access  Private (Staff, Admin)
 */
export const aiModerate = async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || typeof text !== 'string' || !text.trim()) {
            return res.status(400).json({ success: false, message: 'Text is required' });
        }

        const result = await moderateContent(text);

        res.json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error('[AI Moderate] Error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Moderation service temporarily unavailable'
        });
    }
};

/**
 * @desc    Reset the user's chat session
 * @route   POST /api/ai/chat/reset
 * @access  Private
 */
export const aiChatReset = async (req, res) => {
    const userId = req.user.id;
    chatSessions.delete(userId);
    res.json({ success: true, message: 'Chat session reset' });
};

/**
 * @desc    AI Chatbot for public guests
 * @route   POST /api/ai/public-chat
 * @access  Public
 */
export const aiPublicChat = async (req, res) => {
    try {
        const { message, sessionId, image } = req.body;
        const guestId = sessionId || req.ip;

        const msgParts = [];
        if (message && typeof message === 'string' && message.trim()) {
            let finalMsg = message.trim();
            const lowerMsg = finalMsg.toLowerCase();
            let contextToInject = '';
            
            if (lowerMsg.match(/(trường|đại học|greenwich|cơ sở|ngành|học|campus|major|school|university|địa chỉ)/)) {
                contextToInject += SCHOOL_KNOWLEDGE + '\n';
            }
            if (lowerMsg.match(/(lễ|tốt nghiệp|vé|đăng ký|áo|cử nhân|chỗ ngồi|khách|ceremony|graduat|ticket|seat|gown|register|guest|khi nào|ở đâu|thời gian|địa điểm|dress code|mặc gì)/)) {
                contextToInject += await getCeremonyKnowledge(req.body.campus || req.query.campus || 'HCM') + '\n';
            }

            if (contextToInject) {
                finalMsg = contextToInject + '\nUser asks: ' + finalMsg;
            }
            msgParts.push(finalMsg);
        }
        if (image && image.data && image.mimeType) {
            msgParts.push({
                inlineData: {
                    data: image.data,
                    mimeType: image.mimeType
                }
            });
        }

        if (msgParts.length === 0) {
            return res.status(400).json({ success: false, message: 'Message or image is required' });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ success: false, message: 'AI service not configured' });
        }

        const chat = getOrCreateSession(`guest_${guestId}`);
        const result = await chat.sendMessage(msgParts);
        const response = await result.response;
        const text = response.text();

        res.json({
            success: true,
            data: { message: text }
        });
    } catch (error) {
        console.error('[AI Public Chat] Error:', error.message);

        const fallback = getQuickResponse(req.body.message);
        if (fallback) {
            return res.json({
                success: true,
                data: { message: fallback + '\n\n_(Offline mode — AI temporarily unavailable)_' }
            });
        }

        // If it's a rate limit error or 503 service unavailable, return a friendly message directly
        if (error.message && (error.message.includes('429') || error.message.includes('503'))) {
            return res.json({
                success: true,
                data: { message: "Dạ hiện tại hệ thống AI đang quá tải do có nhiều người cùng sử dụng (vượt quá giới hạn của gói Miễn phí). Bạn vui lòng đợi khoảng vài phút rồi thử lại nhé! ⏳\n\n*(The AI system is currently overloaded. Please wait a few minutes and try again!)*" }
            });
        }

        res.status(500).json({
            success: false,
            message: 'AI service temporarily unavailable. Please try again later.'
        });
    }
};

/**
 * @desc    Reset the public chat session
 * @route   POST /api/ai/public-chat/reset
 * @access  Public
 */
export const aiPublicChatReset = async (req, res) => {
    const { sessionId } = req.body;
    const guestId = sessionId || req.ip;
    chatSessions.delete(`guest_${guestId}`);
    res.json({ success: true, message: 'Chat session reset' });
};


/**
 * Moderate content using Gemini AI (replaces TensorFlow.js)
 * Used internally by postController.js
 */
export const moderateContent = async (text) => {
    if (!process.env.GEMINI_API_KEY) {
        console.warn('[AI Moderate] No API key, bypassing moderation');
        return { isToxic: false, maxProbability: 0, dominantLabel: null, scores: {} };
    }

    try {
        const genAI = getGenAI();
        if (!genAI) throw new Error('AI service not configured');
        const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

        const prompt = `Analyze the following text for content moderation. Check for: toxicity, hate speech, harassment, threats, sexual content, spam, and profanity.

Return ONLY a valid JSON object (no markdown, no code blocks) with this exact structure:
{"isToxic": boolean, "maxProbability": number between 0-1, "dominantLabel": "toxicity"|"hate_speech"|"harassment"|"threat"|"sexual_explicit"|"spam"|"safe", "scores": {"toxicity": 0.0, "hate_speech": 0.0, "harassment": 0.0, "threat": 0.0, "sexual_explicit": 0.0, "spam": 0.0}}

Text to analyze: "${text.replace(/"/g, '\\"').substring(0, 2000)}"`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let responseText = response.text().trim();

        // Strip markdown code blocks if present
        responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

        const parsed = JSON.parse(responseText);

        return {
            isToxic: parsed.isToxic === true,
            maxProbability: typeof parsed.maxProbability === 'number' ? parsed.maxProbability : 0,
            dominantLabel: parsed.dominantLabel || null,
            scores: parsed.scores || {}
        };
    } catch (error) {
        console.error('[AI Moderate] Gemini moderation failed:', error.message);
        // Fail-safe: allow content through if AI is unavailable
        return { isToxic: false, maxProbability: 0, dominantLabel: null, scores: {}, error: error.message };
    }
};

function getQuickResponse(query) {
    if (!query) return null;
    const q = query.toLowerCase();
    if (q.includes('register') || q.includes('đăng ký'))
        return "📝 To register: Go to the Registration page in your Student Portal, fill in your details, and submit. You'll receive a confirmation!";
    if (q.includes('ticket') || q.includes('vé') || q.includes('qr'))
        return "🎫 Your ticket is available in the 'My Ticket' section of your Student Portal. Save the QR code for check-in at the venue!";
    if (q.includes('seat') || q.includes('ghế') || q.includes('chỗ'))
        return "💺 Go to 'Seat Booking' in your portal to select seats for yourself and your guests on the interactive seat map.";
    if (q.includes('gown') || q.includes('áo'))
        return "👔 Register your gown size in Step 4 of your journey. Collect your gown at the scheduled date and location.";
    if (q.includes('pay') || q.includes('thanh toán') || q.includes('tiền'))
        return "💳 Complete your payment in Step 5 via bank transfer or QR code. Upload your receipt for staff verification.";
    if (q.includes('contact') || q.includes('liên hệ') || q.includes('hỗ trợ') || q.includes('mail'))
        return "📧 For further assistance, please contact our support team at greenwichvietnamgraduation@gmail.com";
    return null;
}
