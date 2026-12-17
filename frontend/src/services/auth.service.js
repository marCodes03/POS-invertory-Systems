import { fetchApi } from './api';

export const authService = {
  async login(email, password) {
    const res = await fetchApi('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res?.data?.token) {
      localStorage.setItem('copper_crema_token', res.data.token);
      localStorage.setItem('copper_crema_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },

  async getCurrentUser() {
    return fetchApi('/auth/me');
  },

  async requestPasswordReset(email) {
    return fetchApi('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  logout() {
    localStorage.removeItem('copper_crema_token');
    localStorage.removeItem('copper_crema_user');
  },

  getSavedUser() {
    try {
      const saved = localStorage.getItem('copper_crema_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  },
};

export default authService;
