const API_BASE = '/api/v1';

/**
 * Standardized API client for Copper Crema POS
 */
export async function fetchApi(endpoint, options = {}) {
  let cleanEndpoint = endpoint;
  if (cleanEndpoint.startsWith('/api/v1')) {
    cleanEndpoint = cleanEndpoint.replace('/api/v1', '');
  } else if (cleanEndpoint.startsWith('/api')) {
    cleanEndpoint = cleanEndpoint.replace('/api', '');
  }

  const url = endpoint.startsWith('http')
    ? endpoint
    : `${API_BASE}${cleanEndpoint.startsWith('/') ? cleanEndpoint : `/${cleanEndpoint}`}`;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  // Add auth token if available in localStorage
  const token = localStorage.getItem('copper_crema_token');
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const res = await fetch(url, config);
    const data = await res.json().catch(() => null);

    if (!res.ok) {
      const errorMsg = data?.error?.message || data?.message || `Request failed with status ${res.status}`;
      const error = new Error(errorMsg);
      error.status = res.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    console.error(`[API Error] ${options.method || 'GET'} ${url}:`, error);
    throw error;
  }
}

/**
 * Check backend API & database health
 */
export async function getHealthStatus() {
  return fetchApi('/health');
}

export default {
  get: (url, opts) => fetchApi(url, { ...opts, method: 'GET' }),
  post: (url, body, opts) => fetchApi(url, { ...opts, method: 'POST', body: JSON.stringify(body) }),
  put: (url, body, opts) => fetchApi(url, { ...opts, method: 'PUT', body: JSON.stringify(body) }),
  delete: (url, opts) => fetchApi(url, { ...opts, method: 'DELETE' }),
  getHealthStatus,
};
