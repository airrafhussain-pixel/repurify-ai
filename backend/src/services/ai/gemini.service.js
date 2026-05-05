const { getGeminiModel } = require('../../config/gemini');
const { chunkText, needsChunking } = require('../../utils/textChunker');
const { buildPrompt } = require('./promptEngine');

/**
 * generateForPlatform
 *
 * Sends a prompt to Gemini and returns the generated text.
 * Handles large content via chunking — summarises each chunk first,
 * then generates the final platform output from the combined summary.
 *
 * @param {string}      platform      - target platform ID
 * @param {string}      content       - source text
 * @param {object|null} brandProfile  - brand voice profile (optional)
 * @returns {Promise<string>}         - generated text
 */
async function generateForPlatform(platform, content, brandProfile = null) {
  const model = getGeminiModel();

  let sourceText = content;

  // ── Chunk large content ────────────────────────────────────────────────────
  if (needsChunking(content)) {
    sourceText = await summariseChunks(model, content);
  }

  const prompt = buildPrompt(platform, sourceText, brandProfile);

  const result   = await callGemini(model, prompt);
  return result.trim();
}

/**
 * generateMultiple
 *
 * Generates content for multiple platforms in parallel.
 * Returns a map of { platform: generatedText } with per-platform error handling.
 *
 * @param {string[]}    platforms
 * @param {string}      content
 * @param {object|null} brandProfile
 * @returns {Promise<Record<string, string>>}
 */
async function generateMultiple(platforms, content, brandProfile = null) {
  const model = getGeminiModel();

  // Summarise once if chunking needed — reuse for all platforms
  let sourceText = content;
  if (needsChunking(content)) {
    sourceText = await summariseChunks(model, content);
  }

  const results = await Promise.allSettled(
    platforms.map(async (platform) => {
      const prompt = buildPrompt(platform, sourceText, brandProfile);
      const text   = await callGemini(model, prompt);
      return { platform, text: text.trim() };
    })
  );

  const output = {};
  for (const result of results) {
    if (result.status === 'fulfilled') {
      output[result.value.platform] = result.value.text;
    } else {
      console.error(`Generation failed for platform:`, result.reason);
      output[result.value?.platform || 'unknown'] = null;
    }
  }

  return output;
}

/* ── Internal helpers ────────────────────────────────────────────────────────── */

/**
 * callGemini — wraps the Gemini SDK with retry logic (up to 2 retries)
 */
async function callGemini(model, prompt, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const result   = await model.generateContent(prompt);
      const response = await result.response;
      const text     = response.text();
      if (!text) throw new Error('Empty response from Gemini');
      return text;
    } catch (err) {
      const isLast = attempt === retries;
      if (isLast) throw err;

      // Exponential backoff: 1s, 2s
      await sleep(1000 * (attempt + 1));
    }
  }
}

/**
 * summariseChunks — splits large content and reduces it to a single summary
 * that fits within Gemini's effective context window for quality output.
 */
async function summariseChunks(model, content) {
  const chunks = chunkText(content, 800, 200);

  console.log(`📦 Chunking content: ${chunks.length} chunks`);

  const summaries = await Promise.all(
    chunks.map((chunk, i) =>
      callGemini(
        model,
        `Summarise the following section of a longer article in 150–200 words. 
Preserve all key points, facts, and the author's main arguments.
Section ${i + 1}/${chunks.length}:
${chunk}

Summary:`
      )
    )
  );

  const combined = summaries.join('\n\n');

  // If still large, do a final consolidation pass
  if (needsChunking(combined, 3000)) {
    return callGemini(
      model,
      `Consolidate these section summaries into a single coherent 400-word summary 
that captures all key insights, arguments, and facts:
${combined}

Final summary:`
    );
  }

  return combined;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = { generateForPlatform, generateMultiple };
