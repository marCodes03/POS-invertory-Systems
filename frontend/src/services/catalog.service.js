import { fetchApi } from './api';

export const catalogService = {
  async getCategories() {
    return fetchApi('/categories');
  },

  async createCategory(categoryData) {
    return fetchApi('/categories', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  },

  async updateCategory(id, categoryData) {
    return fetchApi(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData),
    });
  },

  async getProducts(params = {}) {
    const query = new URLSearchParams();
    if (params.category_id) query.append('category_id', params.category_id);
    if (params.search) query.append('search', params.search);
    if (params.active !== undefined) query.append('active', params.active);
    if (params.low_stock) query.append('low_stock', params.low_stock);
    
    const qs = query.toString();
    return fetchApi(`/products${qs ? `?${qs}` : ''}`);
  },

  async getProductById(id) {
    return fetchApi(`/products/${id}`);
  },

  async createProduct(productData) {
    return fetchApi('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },

  async updateProduct(id, productData) {
    return fetchApi(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  },

  async getNextSku(categoryCode) {
    const qs = categoryCode ? `?category_code=${encodeURIComponent(categoryCode)}` : '';
    return fetchApi(`/products/sku/generate${qs}`);
  },
};

export default catalogService;
