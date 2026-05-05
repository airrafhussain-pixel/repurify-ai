/**
 * chunkText — splits large text into overlapping chunks safe for Gemini's context window.
 *
 * Why overlap? Without it, a sentence split across two chunks loses context at the boundary.
 * 200-word overlap ensures the AI always has enough lead-in to maintain coherence.
 *
 * @param {string} text        - Raw input text
 * @param {number} chunkSize   - Target words per chunk (default 800 — well within Gemini's window)
 * @param {number} overlapSize - Words of overlap between chunks (default 200)
 * @returns {string[]}         - Array of text chunks
 */
function chunkText(text, chunkSize = 800, overlapSize = 200) {
  const words = text.trim().split(/\s+/);

  if (words.length <= chunkSize) {
    return [text]; // No chunking needed
  }

  const chunks = [];
  let start = 0;

  while (start < words.length) {
    const end = Math.min(start + chunkSize, words.length);
    chunks.push(words.slice(start, end).join(' '));
    start += chunkSize - overlapSize;
  }

  return chunks;
}

/**
 * estimateTokens — rough token estimate (1 token ≈ 0.75 words for English).
 * Used to decide whether chunking is needed before sending to Gemini.
 *
 * @param {string} text
 * @returns {number}
 */
function estimateTokens(text) {
  const wordCount = text.trim().split(/\s+/).length;
  return Math.ceil(wordCount / 0.75);
}

/**
 * needsChunking — returns true if the content exceeds the safe threshold.
 * Gemini 1.5 Flash supports 1M tokens, but we stay conservative for quality.
 *
 * @param {string} text
 * @param {number} safeTokenLimit - default 4000 tokens (~3000 words)
 * @returns {boolean}
 */
function needsChunking(text, safeTokenLimit = 4000) {
  return estimateTokens(text) > safeTokenLimit;
}

module.exports = { chunkText, estimateTokens, needsChunking };
