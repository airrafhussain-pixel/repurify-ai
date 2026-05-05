import apiClient from './api.service';
import { API_ROUTES } from '../config/constants';

/**
 * contentService
 *
 * HOW IT CONNECTS TO BACKEND:
 * Maps to backend/src/routes/content.routes.js → content.controller.js → Content model (MongoDB)
 *
 * getAll()   → GET    /api/content          → Returns paginated list of user's content
 * create()   → POST   /api/content          → Creates new content doc, auto-calculates wordCount
 * getById()  → GET    /api/content/:id      → Single content item (user-scoped — can't see others')
 * update()   → PATCH  /api/content/:id      → Update title or brandProfileId
 * remove()   → DELETE /api/content/:id      → Hard delete
 *
 * SECURITY: Backend enforces userId === req.user.id on every query.
 * A user can NEVER access another user's content even if they guess the MongoDB _id.
 */

const contentService = {
  async getAll(params = {}) {
    const res = await apiClient.get(API_ROUTES.CONTENT, { params });
    return res.data; // { content: [], pagination: {} }
  },

  async create(data) {
    // data: { title, inputType: 'text'|'transcript', rawContent, brandProfileId? }
    const res = await apiClient.post(API_ROUTES.CONTENT, data);
    return res.data.content;
  },

  async getById(id) {
    const res = await apiClient.get(API_ROUTES.CONTENT_BY_ID(id));
    return res.data.content;
  },

  async update(id, data) {
    const res = await apiClient.patch(API_ROUTES.CONTENT_BY_ID(id), data);
    return res.data.content;
  },

  async remove(id) {
    await apiClient.delete(API_ROUTES.CONTENT_BY_ID(id));
  },
};

export default contentService;
