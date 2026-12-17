import { fetchApi } from './api';

export const ordersService = {
  async createOrder(orderPayload) {
    return fetchApi('/orders', {
      method: 'POST',
      body: JSON.stringify(orderPayload),
    });
  },

  async getOrders(params = {}) {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.search) query.append('search', params.search);
    if (params.cashier_id) query.append('cashier_id', params.cashier_id);
    if (params.limit) query.append('limit', params.limit);
    if (params.offset) query.append('offset', params.offset);

    const qs = query.toString();
    return fetchApi(`/orders${qs ? `?${qs}` : ''}`);
  },

  async getOrderById(id) {
    return fetchApi(`/orders/${id}`);
  },

  async voidOrder(id, voidReason) {
    return fetchApi(`/orders/${id}/void`, {
      method: 'POST',
      body: JSON.stringify({ void_reason: voidReason }),
    });
  },
};

export default ordersService;
