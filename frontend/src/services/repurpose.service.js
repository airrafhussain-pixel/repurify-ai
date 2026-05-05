import apiClient from './api.service';
import { API_ROUTES } from '../config/constants';

/**
 * repurposeService
 *
 * HOW IT CONNECTS TO BACKEND:
 * Maps to backend/src/routes/repurpose.routes.js → repurpose.controller.js
 *
 * generate()        → POST   /api/repurpose
 *   - Backend receives: { contentId, platforms[], brandProfileId? }
 *   - Checks user's monthly quota (PLAN_LIMITS in controller)
 *   - Calls gemini.service.js → promptEngine.js (builds prompt) → Gemini API
 *   - Scores each output via scoring.service.js
 *   - Saves Output documents to MongoDB
 *   - Returns: { outputs: [...], usage: { used, limit } }
 *
 * getOutputs()      → GET    /api/repurpose/outputs    → Paginated, filterable list
 * getOutputById()   → GET    /api/repurpose/outputs/:id
 * updateOutput()    → PATCH  /api/repurpose/outputs/:id  → favorite, schedule
 * deleteOutput()    → DELETE /api/repurpose/outputs/:id
 *
 * IMPORTANT: The AI generation endpoint has its own stricter rate limiter
 * (AI_RATE_LIMIT_MAX in .env, default 20 per 15 min) separate from the
 * general API rate limiter (100 per 15 min).
 */

const repurposeService = {
  async generate(contentId, platforms, brandProfileId = null) {
    const res = await apiClient.post(API_ROUTES.REPURPOSE, {
      contentId,
      platforms,
      ...(brandProfileId && { brandProfileId }),
    });
    return res.data; // { outputs: [], usage: {} }
  },

  async getOutputs(params = {}) {
    // params: { page, limit, platform, contentId }
    const res = await apiClient.get(API_ROUTES.OUTPUTS, { params });
    return res.data; // { outputs: [], pagination: {} }
  },

  async getOutputById(id) {
    const res = await apiClient.get(API_ROUTES.OUTPUT_BY_ID(id));
    return res.data.output;
  },

  async updateOutput(id, data) {
    // data: { isFavorited?, scheduledAt? }
    const res = await apiClient.patch(API_ROUTES.OUTPUT_BY_ID(id), data);
    return res.data.output;
  },

  async deleteOutput(id) {
    await apiClient.delete(API_ROUTES.OUTPUT_BY_ID(id));
  },
};

export default repurposeService;
