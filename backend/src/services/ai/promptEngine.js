/**
 * promptEngine.js
 *
 * Central registry of all AI prompt templates.
 * Each platform has a builder function that accepts:
 *   - content:      the source text
 *   - brandProfile: optional brand voice object
 *
 * Keeping prompts here (not in the controller) means:
 *   - Adding a new platform = adding one function
 *   - Tweaking output quality = editing one place
 *   - Easy A/B testing of prompt variants
 */

/* ── Brand voice injection block ────────────────────────────────────────────── */
function buildBrandBlock(brand) {
  if (!brand) return '';

  const lines = [
    `\n--- BRAND VOICE INSTRUCTIONS ---`,
    `Tone: ${brand.tone}`,
    `Writing style: ${brand.writingStyle}`,
  ];

  if (brand.keywords?.length) {
    lines.push(`Keywords to reflect: ${brand.keywords.join(', ')}`);
  }
  if (brand.avoidWords?.length) {
    lines.push(`Words/phrases to AVOID: ${brand.avoidWords.join(', ')}`);
  }
  if (brand.writingSample) {
    lines.push(`\nWriting sample to mimic (voice only, not content):\n"${brand.writingSample.slice(0, 800)}"`);
  }
  lines.push(`--- END BRAND VOICE ---\n`);

  return lines.join('\n');
}

/* ── Platform prompt builders ───────────────────────────────────────────────── */

function linkedinPrompt(content, brand) {
  return `You are an expert LinkedIn content writer. Transform the source content into a high-performing LinkedIn post.
${buildBrandBlock(brand)}
RULES:
- Length: 150–300 words
- Start with a strong hook (first line must stop scrolling)
- Use short paragraphs (1–3 sentences max)
- Include 1–2 relevant emojis used sparingly
- End with a question or call-to-action to drive comments
- Add 3–5 relevant hashtags at the end
- Professional but human tone — not corporate speak
- Do NOT use markdown headers or bullet lists

SOURCE CONTENT:
${content}

OUTPUT (LinkedIn post only, no preamble):`;
}

function twitterThreadPrompt(content, brand) {
  return `You are an expert Twitter/X content writer. Transform the source content into a viral Twitter thread.
${buildBrandBlock(brand)}
RULES:
- Write exactly 5–8 tweets
- Number each tweet: "1/", "2/", etc.
- Tweet 1: A bold, curiosity-triggering hook (no more than 240 chars)
- Each subsequent tweet: one clear insight or point
- Last tweet: A summary or call-to-action
- Each tweet must be under 280 characters
- Conversational, punchy language
- No hashtags except optionally on the last tweet

SOURCE CONTENT:
${content}

OUTPUT (thread only, each tweet on its own line, no extra commentary):`;
}

function newsletterPrompt(content, brand) {
  return `You are an expert newsletter writer. Transform the source content into a compelling newsletter section.
${buildBrandBlock(brand)}
RULES:
- Include: a subject line suggestion, greeting, 2–3 paragraphs of body, and a closing
- Format: Subject: [subject line]\n\n[body]
- Length: 250–450 words
- Conversational and personal — speak directly to "you"
- Include one actionable takeaway
- Avoid filler phrases like "I hope this finds you well"
- Warm, engaging tone

SOURCE CONTENT:
${content}

OUTPUT (newsletter content only):`;
}

function blogSummaryPrompt(content, brand) {
  return `You are an expert content editor. Create a compelling blog post summary/intro paragraph.
${buildBrandBlock(brand)}
RULES:
- Length: 100–180 words
- Hook the reader in the first sentence
- Clearly state what the reader will learn or gain
- List 3–4 key points covered (as natural prose, not bullets)
- End with a reason to keep reading
- SEO-friendly but natural language

SOURCE CONTENT:
${content}

OUTPUT (blog summary only, no preamble):`;
}

function hookPrompt(content, brand) {
  return `You are an expert copywriter specialising in attention-grabbing hooks and openers.
${buildBrandBlock(brand)}
Generate 5 different hooks for the source content. Each hook should use a different technique:
1. Bold contrarian statement
2. Surprising statistic or number (can be implied/approximate if not in source)
3. "You" statement targeting reader pain
4. Story/scenario opener
5. Question that creates curiosity

RULES:
- Each hook: 1–2 sentences max (under 30 words each)
- Label each: "Hook 1:", "Hook 2:", etc.
- No weak words: "great", "amazing", "awesome"
- Each hook must make the reader want to know more

SOURCE CONTENT:
${content}

OUTPUT (5 labeled hooks only):`;
}

/* ── Prompt dispatcher ───────────────────────────────────────────────────────── */
const PROMPT_MAP = {
  linkedin:       linkedinPrompt,
  twitter_thread: twitterThreadPrompt,
  newsletter:     newsletterPrompt,
  blog_summary:   blogSummaryPrompt,
  hook:           hookPrompt,
};

/**
 * buildPrompt — returns the final prompt string for a given platform
 * @param {string} platform
 * @param {string} content
 * @param {object|null} brandProfile
 * @returns {string}
 */
function buildPrompt(platform, content, brandProfile = null) {
  const builder = PROMPT_MAP[platform];
  if (!builder) throw new Error(`Unknown platform: ${platform}`);
  return builder(content, brandProfile);
}

/**
 * getSupportedPlatforms — list of all valid platform IDs
 */
function getSupportedPlatforms() {
  return Object.keys(PROMPT_MAP);
}

module.exports = { buildPrompt, getSupportedPlatforms };
