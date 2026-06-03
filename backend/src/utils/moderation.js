import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;

export const loadModel = async () => {
    // No-op for compatibility with any existing callers
    return true;
};

/**
 * Analyzes text and returns toxicity scores using Google Gemini
 * @param {string} text - Text to analyze
 * @returns {Promise<{isToxic: boolean, maxProbability: number, dominantLabel: string|null, scores: Object}>}
 */
export const analyzeText = async (text) => {
    if (!text || typeof text !== 'string' || text.trim() === '') {
        return { isToxic: false, maxProbability: 0, dominantLabel: null, scores: {} };
    }

    if (!process.env.GEMINI_API_KEY) {
        console.warn('[AI Moderate] No API key, bypassing moderation');
        return { isToxic: false, maxProbability: 0, dominantLabel: null, scores: {}, error: 'No API key' };
    }

    try {
        if (!genAI) {
            genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        }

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

