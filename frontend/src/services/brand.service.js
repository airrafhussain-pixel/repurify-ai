import apiClient from './api.service';
import { API_ROUTES } from '../config/constants';

/**
 * brandService
 *
 * HOW IT CONNECTS TO BACKEND:
 * Maps to backend/src/routes/brand.routes.js → brand.controller.js → BrandProfile model
 *
 * getAll()    → GET    /api/brand           → All profiles for this user
 * create()    → POST   /api/brand           → New profile (max 10 per user)
 * update()    → PUT    /api/brand/:id       → Full replace of profile fields
 * remove()    → DELETE /api/brand/:id
 *
 * HOW BRAND VOICE FLOWS INTO AI:
 * 1. User selects a brandProfileId in the Editor
 * 2. repurposeService.generate() sends it to the backend
 * 3. repurpose.controller.js loads the BrandProfile from MongoDB
 * 4. Passes it to gemini.service.js → generateMultiple()
 * 5. promptEngine.js buildBrandBlock() injects tone, style, keywords,
 *    avoidWords, and writingSample directly into the Gemini prompt
 * 6. Gemini respects the voice constraints in every output
 */

const brandService = {
  async getAll() {
    const res = await apiClient.get(API_ROUTES.BRAND);
    return res.data.profiles;
  },

  async create(data) {
    const res = await apiClient.post(API_ROUTES.BRAND, data);
    return res.data.profile;
  },

  async update(id, data) {
    const res = await apiClient.put(API_ROUTES.BRAND_BY_ID(id), data);
    return res.data.profile;
  },

  async remove(id) {
    await apiClient.delete(API_ROUTES.BRAND_BY_ID(id));
  },
};

export default brandService;
