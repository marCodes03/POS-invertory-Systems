import { fetchApi } from './api';

export const staffService = {
  getStaff: () => fetchApi('/staff'),
  createStaff: (data) =>
    fetchApi('/staff', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateStaff: (id, data) =>
    fetchApi(`/staff/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  resetPassword: (id, new_password) =>
    fetchApi(`/staff/${id}/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ new_password }),
    }),
};

export default staffService;
