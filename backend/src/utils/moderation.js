import '@tensorflow/tfjs';
import toxicity from '@tensorflow-models/toxicity';

const threshold = 0.6;
let model = null;
let isLoaded = false;
let isFailed = false;

// Preload model on startup
export const loadModel = async () => {
    if (model) return model;
    
    console.log('[TensorFlow] Loading toxicity model in background...');
    try {
        model = await toxicity.load(threshold, [
            'toxicity',
            'severe_toxicity',
            'obscene',
            'identity_attack',
            'insult',
            'threat',
            'sexual_explicit'
        ]);
        isLoaded = true;
        console.log('[TensorFlow] Toxicity model loaded successfully!');
        return model;
    } catch (error) {
        console.error('[TensorFlow] Failed to load toxicity model:', error);
        isFailed = true;
        throw error;
    }
};

// Trigger async loading immediately on module import
loadModel().catch(() => {});

/**
 * Analyzes text and returns toxicity scores
 * @param {string} text - Text to analyze
 * @returns {Promise<{isToxic: boolean, maxProbability: number, dominantLabel: string|null, scores: Object}>}
 */
export const analyzeText = async (text) => {
    if (!text || typeof text !== 'string' || text.trim() === '') {
        return { isToxic: false, maxProbability: 0, dominantLabel: null, scores: {} };
    }

    // Fail-safe if model failed to load
    if (isFailed) {
        console.warn('[TensorFlow] Model is not available due to load failure. Bypassing moderation.');
        return { isToxic: false, maxProbability: 0, dominantLabel: null, scores: {}, error: 'Model failed to load' };
    }

    try {
        const activeModel = await loadModel();
        const predictions = await activeModel.classify([text]);

        let isToxic = false;
        const scores = {};
        let maxProbability = 0;
        let dominantLabel = null;

        for (const prediction of predictions) {
            const label = prediction.label;
            const prob = prediction.results[0].probabilities[1]; // Probability of "toxic" match
            const match = prediction.results[0].match; // boolean or null

            scores[label] = parseFloat(prob.toFixed(4));
            
            if (prob > maxProbability) {
                maxProbability = prob;
                dominantLabel = label;
            }

            if (match === true) {
                isToxic = true;
            }
        }

        return {
            isToxic,
            maxProbability: parseFloat(maxProbability.toFixed(4)),
            dominantLabel,
            scores
        };
    } catch (error) {
        console.error('[TensorFlow] Text classification error:', error);
        return { isToxic: false, maxProbability: 0, dominantLabel: null, scores: {}, error: error.message };
    }
};
