import apiClient from './api.service';
import { API_ROUTES } from '../config/constants';

/**
 * authService
 *
 * HOW IT CONNECTS TO BACKEND:
 * Each function maps directly to an Express route in backend/src/routes/auth.routes.js
 * which calls the controller in backend/src/controllers/auth.controller.js
 *
 * register()  → POST /api/auth/register  → auth.controller.register()
 * login()     → POST /api/auth/login     → auth.controller.login()
 * logout()    → POST /api/auth/logout    → auth.controller.logout()
 * getMe()     → GET  /api/auth/me        → auth.controller.getMe()
 * updateMe()  → PATCH /api/auth/me       → auth.controller.updateMe()
 *
 * The backend returns: { success, token, user: { id, name, email, plan, usage } }
 * We store the token in localStorage under key 'repurify_token'.
 * All future requests auto-attach it via the Axios interceptor in api.service.js.
 */

const authService = {
  async register(name, email, password) {
    const res = await apiClient.post(API_ROUTES.REGISTER, { name, email, password });
    if (res.data.token) localStorage.setItem('repurify_token', res.data.token);
    return res.data;
  },

  async login(email, password) {
    const res = await apiClient.post(API_ROUTES.LOGIN, { email, password });
    if (res.data.token) localStorage.setItem('repurify_token', res.data.token);
    return res.data;
  },

  async logout() {
    await apiClient.post(API_ROUTES.LOGOUT).catch(() => {});
    localStorage.removeItem('repurify_token');
  },

  async getMe() {
    const res = await apiClient.get(API_ROUTES.ME);
    return res.data.user;
  },

  async updateMe(data) {
    const res = await apiClient.patch(API_ROUTES.UPDATE_ME, data);
    return res.data.user;
  },
};

export default authService;
