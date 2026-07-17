const DashboardView = {
  async refreshStats() {
    const container = document.getElementById('view-dashboard');
    try {
      const analytics = await API.getAnalytics('summary');
      const products = await API.getProducts();
      this.renderDashboard(container, products, analytics);
    } catch (err) {
      console.error('Dashboard load error:', err);
    }
  },

  async load() {
    const container = document.getElementById('view-dashboard');
    container.innerHTML = '<div class="loading"><div class="spinner"></div> Loading...</div>';

    try {
      const [products, analytics] = await Promise.all([
        API.getProducts(),
        API.getAnalytics('summary'),
      ]);
      this.renderDashboard(container, products, analytics);
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><p>Failed to load dashboard: ${err.message}</p></div>`;
    }
  },

  renderDashboard(container, products, analytics) {
    const recentProducts = products.slice(0, 5);

    container.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Dashboard</h2>
      </div>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Total Products</div>
          <div class="stat-value">${analytics.total}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Total Inventory Value</div>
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

      <div class="section-header" style="margin-top:8px">
        <h2 class="section-title">Recent Products</h2>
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
          <tbody>
            ${recentProducts.map(p => {
              const stockClass = p.stock <= p.minStock ? 'stock-low' : '';
              const escaped = (s) => { const d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; };
              return `<tr>
                <td><strong>${escaped(p.name)}</strong></td>
                <td style="font-family:var(--font-mono);font-size:12px;color:var(--text-secondary)">${escaped(p.sku)}</td>
                <td>${escaped(p.category)}</td>
                <td class="price-cell">$${p.price.toFixed(2)}</td>
                <td class="stock-cell ${stockClass}">${p.stock}</td>
                <td><span class="badge badge-${p.status}">${p.status}</span></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  },
};

const AuditView = {
  async load() {
    const container = document.getElementById('view-audit');
    container.innerHTML = '<div class="loading"><div class="spinner"></div> Loading...</div>';

    try {
      const logs = await API.getAuditLogs();
      this.render(container, logs);
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><p>Failed to load audit logs: ${err.message}</p></div>`;
    }
  },

  render(container, logs) {
    container.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Audit Log</h2>
        <span style="font-size:13px;color:var(--text-secondary)">${logs.length} entries</span>
      </div>
      <div class="table-container audit-table">
        <table class="data-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Prompt</th>
              <th>Tools</th>
              <th>Status</th>
              <th>Safety</th>
            </tr>
          </thead>
          <tbody>
            ${logs.length === 0 ? '<tr><td colspan="5"><div class="empty-state"><p>No audit logs yet</p></div></td></tr>' : ''}
            ${logs.map(l => {
              const time = new Date(l.createdAt).toLocaleString();
              const escaped = (s) => { const d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; };
              return `<tr>
                <td class="audit-time">${time}</td>
                <td>${escaped(l.prompt).substring(0, 80)}${(l.prompt || '').length > 80 ? '...' : ''}</td>
                <td class="audit-tools">${(l.toolsCalled || []).join(', ') || '—'}</td>
                <td class="status-${l.status}">${l.status}</td>
                <td><span class="badge badge-${l.safetyLevel === 'red' ? 'discontinued' : l.safetyLevel === 'yellow' ? 'inactive' : 'active'}">${l.safetyLevel || '—'}</span></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  },
};

document.addEventListener('DOMContentLoaded', () => {
  Chat.init();

  function switchView(viewName) {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach((n) => n.classList.remove('active'));

    const view = document.getElementById(`view-${viewName}`);
    if (view) view.classList.add('active');

    const nav = document.querySelector(`[data-view="${viewName}"]`);
    if (nav) nav.classList.add('active');

    switch (viewName) {
      case 'dashboard': DashboardView.load(); break;
      case 'products': ProductsView.load(); break;
      case 'audit': AuditView.load(); break;
    }
  }

  document.querySelectorAll('.nav-item').forEach((item) => {
    item.addEventListener('click', () => switchView(item.dataset.view));
  });

  DashboardView.load();
});
