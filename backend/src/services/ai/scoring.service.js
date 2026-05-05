/**
 * scoringService.js
 *
 * Scores generated content on readability and engagement.
 * Runs client-side calculations — no extra API calls needed.
 *
 * Scoring is heuristic-based (Phase 4 can upgrade to Gemini-powered scoring).
 */

/**
 * scoreOutput — returns { readability, engagement, overall } each 0–100
 *
 * @param {string} text
 * @param {string} platform
 * @returns {{ readability: number, engagement: number, overall: number }}
 */
function scoreOutput(text, platform) {
  const readability  = scoreReadability(text);
  const engagement   = scoreEngagement(text, platform);
  const overall      = Math.round((readability * 0.4) + (engagement * 0.6));

  return {
    readability: Math.min(100, Math.max(0, readability)),
    engagement:  Math.min(100, Math.max(0, engagement)),
    overall:     Math.min(100, Math.max(0, overall)),
  };
}

/* ── Readability ──────────────────────────────────────────────────────────── */
function scoreReadability(text) {
  if (!text?.trim()) return 0;
  let score = 70; // baseline

  const sentences    = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const words        = text.trim().split(/\s+/);
  const avgSentLen   = words.length / Math.max(sentences.length, 1);

  // Penalise very long sentences
  if (avgSentLen > 25) score -= 15;
  else if (avgSentLen > 18) score -= 7;
  else if (avgSentLen < 10) score += 8;

  // Reward paragraph breaks
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim());
  if (paragraphs.length >= 3) score += 10;

  // Penalise walls of text (no breaks)
  if (paragraphs.length <= 1 && words.length > 100) score -= 15;

  // Reward appropriate length
  if (words.length >= 80 && words.length <= 400) score += 8;

  return Math.round(score);
}

/* ── Engagement ───────────────────────────────────────────────────────────── */
function scoreEngagement(text, platform) {
  if (!text?.trim()) return 0;
  let score = 60; // baseline

  const lower = text.toLowerCase();
  const words = text.trim().split(/\s+/);

  // Strong opening
  const firstSentence = text.split(/[.!?\n]/)[0] || '';
  if (firstSentence.includes('?'))             score += 8;  // question hook
  if (/^\d+/.test(firstSentence.trim()))       score += 6;  // number-led hook
  if (firstSentence.length < 60)               score += 5;  // punchy opening

  // Call to action
  if (/comment|reply|share|thoughts?|think|tell me|let me know/i.test(text)) score += 10;

  // Platform-specific checks
  if (platform === 'linkedin') {
    const hashtags = (text.match(/#\w+/g) || []).length;
    if (hashtags >= 2 && hashtags <= 6) score += 8;
    if (hashtags > 8)                   score -= 10; // hashtag spam
    if (words.length >= 100 && words.length <= 300) score += 7;
  }

  if (platform === 'twitter_thread') {
    const tweets = text.split(/\d+\//).filter(t => t.trim());
    if (tweets.length >= 4) score += 12;
    // Check no tweet exceeds 280 chars
    const allUnder280 = tweets.every(t => t.trim().length <= 280);
    if (allUnder280) score += 8;
  }

  if (platform === 'newsletter') {
    if (/subject:/i.test(text))    score += 8;  // has subject line
    if (words.length >= 200)       score += 7;
  }

  if (platform === 'hook') {
    const hooks = text.split(/Hook \d+:/i).filter(h => h.trim());
    if (hooks.length >= 4) score += 15;
  }

  // Power words boost
  const powerWords = ['secret', 'proven', 'mistake', 'never', 'always', 'why', 'how', 'stop', 'start', 'simple'];
  const powerCount = powerWords.filter(w => lower.includes(w)).length;
  score += Math.min(powerCount * 3, 12);

  // Penalise weak/filler language
  const weakPhrases = ['in conclusion', 'it is important to note', 'i hope this', 'kind regards', 'best regards'];
  const weakCount = weakPhrases.filter(p => lower.includes(p)).length;
  score -= weakCount * 8;

  return Math.round(score);
}

module.exports = { scoreOutput };
