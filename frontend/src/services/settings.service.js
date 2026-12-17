import { fetchApi } from './api';

export const settingsService = {
  async getSettings() {
    return fetchApi('/settings');
  },

  async updateSettings(data) {
    return fetchApi('/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async getDashboardStats(timeframe = '7d') {
    return fetchApi(`/dashboard/stats?timeframe=${encodeURIComponent(timeframe)}`);
  },
};

export default settingsService;
