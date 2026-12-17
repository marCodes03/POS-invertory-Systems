import { fetchApi } from './api';

export const suppliersService = {
  async getSuppliers(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    const qs = query.toString();
    return fetchApi(`/suppliers${qs ? `?${qs}` : ''}`);
  },

  async createSupplier(data) {
    return fetchApi('/suppliers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateSupplier(id, data) {
    return fetchApi(`/suppliers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async getPurchaseOrders(params = {}) {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.supplier_id) query.append('supplier_id', params.supplier_id);
    const qs = query.toString();
    return fetchApi(`/purchase-orders${qs ? `?${qs}` : ''}`);
  },

  async getPurchaseOrderById(id) {
    return fetchApi(`/purchase-orders/${id}`);
  },

  async createPurchaseOrder(data) {
    return fetchApi('/purchase-orders', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async receivePurchaseOrder(id) {
    return fetchApi(`/purchase-orders/${id}/receive`, {
      method: 'POST',
    });
  },
};

export default suppliersService;
