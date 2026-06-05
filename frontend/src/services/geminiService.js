import api from './api';

class GeminiService {
    constructor() {
        this.isInitialized = true;
        this.guestSessionId = this.getGuestSessionId();
    }

    getGuestSessionId() {
        let id = localStorage.getItem('guest_ai_session');
        if (!id) {
            id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
            localStorage.setItem('guest_ai_session', id);
        }
        return id;
    }

    async sendMessage(message, image = null) {
        try {
            const hasToken = !!localStorage.getItem('token');
            const endpoint = hasToken ? '/ai/chat' : '/ai/public-chat';
            
            const payload = { message };
            if (image) payload.image = image;
            if (!hasToken) payload.sessionId = this.guestSessionId;

            const response = await api.post(endpoint, payload);
            
            if (response.data.success) {
                return { success: true, message: response.data.data.message };
            } else {
                return { success: false, message: response.data.message || 'AI service error' };
            }
        } catch (error) {
            console.error('AI Proxy Error:', error);

            // Fallback response inside frontend if backend totally fails
            const fallback = this.getQuickResponse(message);
            if (fallback) {
                return {
                    success: true,
                    message: fallback + '\n\n(Offline mode - AI server unreachable)'
                };
            }

            return {
                success: false,
                message: "I'm having trouble connecting to the server right now. Please check your internet or try again later."
            };
        }
    }

    async resetChat() {
        try {
            const hasToken = !!localStorage.getItem('token');
            const endpoint = hasToken ? '/ai/chat/reset' : '/ai/public-chat/reset';
            const payload = hasToken ? {} : { sessionId: this.guestSessionId };
            
            await api.post(endpoint, payload);
        } catch (error) {
            console.error('Failed to reset chat session:', error);
        }
    }

    getQuickResponse(query) {
        if (!query) return null;
        const q = query.toLowerCase();
        if (q.includes('register') || q.includes('đăng ký'))
            return "📝 To register: Go to the Registration page, fill your details, and submit. Check your email for confirmation!";
        if (q.includes('ticket') || q.includes('vé') || q.includes('qr'))
            return "🎫 Your ticket is in the 'My Ticket' section. Save the QR code for entry!";
        if (q.includes('locat') || q.includes('where') || q.includes('đâu'))
            return "📍 The ceremony is at the Main Hall on June 15, 2026.";
        if (q.includes('time') || q.includes('when') || q.includes('giờ'))
            return "⏰ Ceremony starts at 2:00 PM. Please arrive by 1:00 PM.";
        if (q.includes('gown') || q.includes('áo'))
            return "👔 Collect gowns from May 20-June 10 at the Student Services office.";

        return null;
    }
}

export default new GeminiService();

