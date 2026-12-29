const API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

/**
 * All supported Gemini models available in AltBrain.
 * Ordered from most capable to most available (fallback order).
 */
export const GEMINI_MODELS = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', badge: 'Latest' },
  { id: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash', badge: 'Stable' },
];

/**
 * Tests if the given Gemini API key is valid by trying models in order.
 * Returns { valid: bool, workingModel: string|null }
 * @param {string} apiKey
 * @param {string} model - preferred model to test first
 * @returns {Promise<{valid: boolean, workingModel: string|null}>}
 */
export async function validateGeminiKey(apiKey, model = 'gemini-1.5-flash') {
  if (!apiKey) return { valid: false, workingModel: null };

  // Try preferred model first, then all others as fallback
  const modelsToTry = [
    model,
    ...GEMINI_MODELS.map(m => m.id).filter(id => id !== model),
  ];

  for (const modelId of modelsToTry) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/${modelId}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'Hello' }] }],
          }),
        }
      );
      if (response.ok) {
        return { valid: true, workingModel: modelId };
      }
      // Only try next model if it was a rate limit error (429)
      const body = await response.text();
      const isRateLimit = response.status === 429;
      if (!isRateLimit) break; // If it's a different error (401, 403), don't try other models
    } catch (error) {
      console.error(`API key validation error on ${modelId}:`, error);
    }
  }

  return { valid: false, workingModel: null };
}

/**
 * Streams a response from the Gemini API using SSE.
 * If the selected model hits a 429 rate limit, automatically falls back
 * through the available models list.
 *
 * @param {string} apiKey - Google Gemini API Key
 * @param {Array} history - Message history formatted for Gemini
 * @param {Object} options - Callbacks: onChunk, onFinish, onError, onModelFallback
 * @param {AbortSignal} signal - AbortController signal
 * @param {string} model - The preferred model name to use
 */
export async function streamGemini(
  apiKey,
  history,
  { onChunk, onFinish, onError, onModelFallback },
  signal,
  model = 'gemini-1.5-flash'
) {
  // Build fallback order: preferred model first, then others
  const modelsToTry = [
    model,
    ...GEMINI_MODELS.map(m => m.id).filter(id => id !== model),
  ];

  for (let i = 0; i < modelsToTry.length; i++) {
    const currentModel = modelsToTry[i];
    const isFallback = i > 0;

    // Notify UI that we switched to a fallback model
    if (isFallback && onModelFallback) {
      onModelFallback(currentModel);
    }

    try {
      const formattedContents = history.map(msg => ({
        role: msg.role === 'model' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      }));

      const response = await fetch(
        `${API_BASE_URL}/${currentModel}:streamGenerateContent?alt=sse&key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: formattedContents,
            generationConfig: {
              temperature: 0.7,
              topK: 40,
              topP: 0.95,
              maxOutputTokens: 8192,
            },
          }),
          signal,
        }
      );

      // If rate limited AND we have fallback models, try the next one
      if (response.status === 429 && i < modelsToTry.length - 1) {
        console.warn(`${currentModel} hit rate limit (429), trying next model...`);
        continue;
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini API Error (${response.status}): ${errorText}`);
      }

      // --- Successful response: stream it ---
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const cleanedLine = line.trim();
          if (!cleanedLine) continue;

          if (cleanedLine.startsWith('data:')) {
            const dataContent = cleanedLine.slice(5).trim();
            if (dataContent === '[DONE]') continue;

            try {
              const parsed = JSON.parse(dataContent);
              const textChunk = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
              if (textChunk) onChunk(textChunk);
            } catch (err) {
              console.error('SSE JSON parse error:', err);
            }
          }
        }
      }

      // Process remaining buffer
      if (buffer && buffer.startsWith('data:')) {
        const dataContent = buffer.slice(5).trim();
        try {
          const parsed = JSON.parse(dataContent);
          const textChunk = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
          if (textChunk) onChunk(textChunk);
        } catch (_) { /* incomplete chunk, safe to ignore */ }
      }

      onFinish(currentModel);
      return; // Success — stop trying models

    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('Generation aborted by user.');
        onFinish(currentModel);
        return;
      }
      // If we have more models to try and it is NOT a user abort, try next
      if (i < modelsToTry.length - 1) {
        console.warn(`Error on ${currentModel}, trying fallback...`, error.message);
        continue;
      }
      // All models exhausted
      console.error('All Gemini models failed:', error);
      onError(error.message || 'All available models failed. Please check your API key.');
    }
  }
}
