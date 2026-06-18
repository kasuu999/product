import dotenv from 'dotenv';
dotenv.config();

const HF_API_TOKEN = process.env.HF_API_TOKEN || process.env.HF_TOKEN;
const HF_BASE_URL = 'https://api-inference.huggingface.co/models';

// Simple in-memory cache using a Map
const cache = new Map();

/**
 * Helper to generate a cache key based on the model and payload
 */
const generateCacheKey = (model, payload) => {
  return `${model}_${JSON.stringify(payload)}`;
};

/**
 * Reusable function to call Hugging Face Inference API
 * @param {string} model - Hugging Face model ID (e.g., 'sentence-transformers/all-MiniLM-L6-v2')
 * @param {object} payload - The request payload (usually { inputs: "..." } or similar)
 * @returns {Promise<any>} The response from the API, or a graceful fallback on error
 */
export const callHFModel = async (model, payload) => {
  if (!HF_API_TOKEN || HF_API_TOKEN === 'your_huggingface_api_token_here') {
    console.error('HF_API_TOKEN is missing or invalid in environment variables.');
    return { error: true, message: 'AI service is currently unavailable due to missing token.' };
  }

  const cacheKey = generateCacheKey(model, payload);
  
  // Check cache first
  if (cache.has(cacheKey)) {
    const cachedEntry = cache.get(cacheKey);
    // 1-hour expiration check (optional but good practice)
    if (Date.now() - cachedEntry.timestamp < 60 * 60 * 1000) {
      console.log(`[aiService] Cache hit for model: ${model}`);
      return cachedEntry.data;
    } else {
      cache.delete(cacheKey);
    }
  }

  try {
    const response = await fetch(`${HF_BASE_URL}/${model}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[aiService] Hugging Face API error (${response.status}):`, errorText);

      // Handle loading states (503 Service Unavailable) natively often returned by HF
      if (response.status === 503) {
        return { error: true, message: 'AI Model is currently loading, please try again in a few seconds.', status: 503 };
      }

      return { error: true, message: 'AI service encountered an error.', status: response.status };
    }

    const data = await response.json();

    // Cache the successful response
    cache.set(cacheKey, {
      data,
      timestamp: Date.now()
    });

    return data;
  } catch (error) {
    console.error('[aiService] Request failed:', error.message);
    return { error: true, message: 'AI service is unreachable at the moment. Please try again later.' };
  }
};
