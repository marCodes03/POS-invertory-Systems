import { fetchApi } from './api';

export const inventoryService = {
  async getInventory(params = {}) {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.search) query.append('search', params.search);

    const qs = query.toString();
    return fetchApi(`/inventory${qs ? `?${qs}` : ''}`);
  },

  async adjustStock(payload) {
    return fetchApi('/inventory/adjust', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getMovements(params = {}) {
    const query = new URLSearchParams();
    if (params.product_id) query.append('product_id', params.product_id);
    if (params.movement_type_code) query.append('movement_type_code', params.movement_type_code);
    if (params.limit) query.append('limit', params.limit);
    if (params.offset) query.append('offset', params.offset);

    const qs = query.toString();
    return fetchApi(`/inventory/movements${qs ? `?${qs}` : ''}`);
  },
};

export default inventoryService;
