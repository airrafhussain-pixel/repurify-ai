const { GoogleGenerativeAI } = require('@google/generative-ai');

let geminiClient = null;

function getGeminiClient() {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error('GEMINI_API_KEY is not defined in environment variables');
    geminiClient = new GoogleGenerativeAI(apiKey);
  }
  return geminiClient;
}

function getGeminiModel() {
  const client = getGeminiClient();
  const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  return client.getGenerativeModel({ model: modelName });
}

module.exports = { getGeminiClient, getGeminiModel };
