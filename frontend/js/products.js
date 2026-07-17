const ProductsView = {
  async load() {
    const container = document.getElementById('view-products');
    container.innerHTML = '<div class="loading"><div class="spinner"></div> Loading...</div>';

    try {
      const [products, analytics] = await Promise.all([
        API.getProducts(),
        API.getAnalytics('summary'),
      ]);
      this.render(container, products, analytics);
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><p>Failed to load products: ${err.message}</p></div>`;
    }
  },

  render(container, products, analytics) {
    container.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Products (${products.length})</h2>
      </div>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Total Products</div>
          <div class="stat-value">${analytics.total}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Total Value</div>
          <div class="stat-value">$${(analytics.totalValue || 0).toLocaleString()}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Categories</div>
          <div class="stat-value">${analytics.categories || 0}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Low Stock Items</div>
          <div class="stat-value" style="color: ${analytics.lowStock > 0 ? 'var(--danger)' : 'var(--success)'}">${analytics.lowStock}</div>
          <div class="stat-sub">Below minimum threshold</div>
        </div>
      </div>
      <div class="search-bar">
        <input type="text" class="search-input" id="productSearch" placeholder="Search products by name, SKU, or category..." />
      </div>
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody id="productTableBody">
            ${products.map(p => this.renderRow(p)).join('')}
          </tbody>
        </table>
        ${products.length === 0 ? '<div class="empty-state"><p>No products found</p></div>' : ''}
      </div>
    `;

    const searchInput = document.getElementById('productSearch');
    let debounceTimer;
    searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => this.search(searchInput.value), 300);
    });
  },

  renderRow(p) {
    const stockClass = p.stock <= p.minStock ? 'stock-low' : '';
    return `<tr>
      <td><strong>${this.escape(p.name)}</strong></td>
      <td style="font-family:var(--font-mono);font-size:12px;color:var(--text-secondary)">${this.escape(p.sku)}</td>
      <td>${this.escape(p.category)}</td>
      <td class="price-cell">$${p.price.toFixed(2)}</td>
      <td class="stock-cell ${stockClass}">${p.stock}</td>
      <td><span class="badge badge-${p.status}">${p.status}</span></td>
    </tr>`;
  },

  async search(query) {
    const tbody = document.getElementById('productTableBody');
    if (!tbody) return;
    try {
      const products = query.trim()
        ? await API.searchProducts({ search: query })
        : await API.getProducts();
      tbody.innerHTML = products.map(p => this.renderRow(p)).join('');
    } catch (err) {
      console.error('Search error:', err);
    }
  },

  escape(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  },
};
