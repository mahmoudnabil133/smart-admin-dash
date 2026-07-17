const API = {
  baseUrl: '/api',

  async request(path, options = {}) {
    const url = `${this.baseUrl}${path}`;
    const config = {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    };
    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }
    const res = await fetch(url, config);
    if (!res.ok) {
      const err = await res.text();
      throw new Error(err || `HTTP ${res.status}`);
    }
    return res.json();
  },

  get(path) { return this.request(path); },
  post(path, body) { return this.request(path, { method: 'POST', body }); },
  put(path, body) { return this.request(path, { method: 'PUT', body }); },
  del(path) { return this.request(path, { method: 'DELETE' }); },

  getProducts() { return this.get('/products'); },
  searchProducts(params) {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== '') q.set(k, v); });
    return this.get(`/products/search?${q}`);
  },
  getAnalytics(type) { return this.get(`/products/analytics${type ? `?type=${type}` : ''}`); },
  createProduct(data) { return this.post('/products', data); },
  updateProduct(id, data) { return this.put(`/products/${id}`, data); },
  deleteProduct(id) { return this.del(`/products/${id}`); },

  sendChatMessage(message, confirmId) {
    return this.post('/ai/chat', { message, confirmId });
  },
  cancelChatConfirmation(confirmId) {
    return this.post('/ai/chat/cancel', { confirmId });
  },
  getAuditLogs() { return this.get('/ai/audit'); },
};
