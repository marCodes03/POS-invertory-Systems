import { fetchApi } from './api';

export const customersService = {
  async getCustomers(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.limit) query.append('limit', params.limit);
    if (params.offset) query.append('offset', params.offset);
    const qs = query.toString();
    return fetchApi(`/customers${qs ? `?${qs}` : ''}`);
  },

  async getCustomerById(id) {
    return fetchApi(`/customers/${id}`);
  },

  async lookupByPhone(phone) {
    return fetchApi(`/customers/lookup/${encodeURIComponent(phone)}`);
  },

  async createCustomer(customerData) {
    return fetchApi('/customers', {
      method: 'POST',
      body: JSON.stringify(customerData),
    });
  },

  async updateCustomer(id, customerData) {
    return fetchApi(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customerData),
    });
  },
};

export default customersService;
