/* ============================================
   Dashboard Page
   ============================================ */

const DashboardPage = {
  render() {
    const pendingApprovals = AppData.approvals.filter(a => a.status === 'pending').length;
    const activeRFQs = AppData.rfqs.filter(r => r.status === 'active' || r.status === 'sent').length;
    const recentPOs = AppData.purchaseOrders.length;
    const recentInvoices = AppData.invoices.length;

    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Dashboard</h2>
          <p>Welcome back — here's your procurement overview</p>
        </div>
        <div>
          <button class="btn btn-secondary btn-sm" onclick="Utils.toast('Report generated for June 2026','info')">
            <span class="material-icons-round">download</span>
            <span>Export Report</span>
          </button>
        </div>
      </div>

      <div class="grid-4 stagger-in">
        <div class="kpi-card" style="--kpi-color: #f59e0b; --kpi-bg: rgba(245,158,11,0.1)">
          <div class="kpi-header">
            <div class="kpi-icon">
              <span class="material-icons-round">pending_actions</span>
            </div>
            <span class="kpi-trend up">
              <span class="material-icons-round">trending_up</span>
              +12%
            </span>
          </div>
          <div class="kpi-value">${pendingApprovals}</div>
          <div class="kpi-label">Pending Approvals</div>
        </div>

        <div class="kpi-card" style="--kpi-color: #2563eb; --kpi-bg: rgba(37,99,235,0.08)">
          <div class="kpi-header">
            <div class="kpi-icon">
              <span class="material-icons-round">request_quote</span>
            </div>
            <span class="kpi-trend up">
              <span class="material-icons-round">trending_up</span>
              +8%
            </span>
          </div>
          <div class="kpi-value">${activeRFQs}</div>
          <div class="kpi-label">Active RFQs</div>
        </div>

        <div class="kpi-card" style="--kpi-color: #22d3ee; --kpi-bg: rgba(34,211,238,0.1)">
          <div class="kpi-header">
            <div class="kpi-icon">
              <span class="material-icons-round">receipt_long</span>
            </div>
            <span class="kpi-trend down">
              <span class="material-icons-round">trending_down</span>
              -3%
            </span>
          </div>
          <div class="kpi-value">${recentPOs}</div>
          <div class="kpi-label">Recent POs</div>
        </div>

        <div class="kpi-card" style="--kpi-color: #10b981; --kpi-bg: rgba(16,185,129,0.1)">
          <div class="kpi-header">
            <div class="kpi-icon">
              <span class="material-icons-round">description</span>
            </div>
            <span class="kpi-trend up">
              <span class="material-icons-round">trending_up</span>
              +15%
            </span>
          </div>
          <div class="kpi-value">${recentInvoices}</div>
          <div class="kpi-label">Recent Invoices</div>
        </div>
      </div>

      <div class="dashboard-charts stagger-in">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Monthly Procurement Spend (₹ Lakhs)</span>
            <button class="btn btn-ghost btn-sm">
              <span class="material-icons-round">more_horiz</span>
            </button>
          </div>
          <div class="chart-container">
            <canvas id="chart-monthly-spend"></canvas>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <span class="card-title">Spend by Category</span>
            <button class="btn btn-ghost btn-sm">
              <span class="material-icons-round">more_horiz</span>
            </button>
          </div>
          <div class="chart-container">
            <canvas id="chart-category"></canvas>
          </div>
        </div>
      </div>

      <div class="recent-section">
        <div class="grid-2 stagger-in" style="margin-top:var(--space-5)">
          <div class="card">
            <div class="card-header">
              <span class="card-title">Recent Purchase Orders</span>
              <button class="btn btn-ghost btn-sm" onclick="App.navigate('purchase-order')">View All →</button>
            </div>
            <div class="table-wrapper" style="border:none;border-radius:0">
              <table>
                <thead>
                  <tr><th>PO #</th><th>Vendor</th><th>Amount</th><th>Status</th></tr>
                </thead>
                <tbody>
                  ${AppData.purchaseOrders.slice(0, 3).map(po => `
                    <tr>
                      <td style="font-weight:600">${po.id}</td>
                      <td>${po.vendor}</td>
                      <td>${Utils.shortCurrency(po.total)}</td>
                      <td><span class="status-badge ${po.status}">${po.status}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
          <div class="card">
            <div class="card-header">
              <span class="card-title">Recent Invoices</span>
              <button class="btn btn-ghost btn-sm" onclick="App.navigate('invoice')">View All →</button>
            </div>
            <div class="table-wrapper" style="border:none;border-radius:0">
              <table>
                <thead>
                  <tr><th>Invoice #</th><th>Vendor</th><th>Amount</th><th>Status</th></tr>
                </thead>
                <tbody>
                  ${AppData.invoices.slice(0, 3).map(inv => `
                    <tr>
                      <td style="font-weight:600">${inv.id}</td>
                      <td>${inv.vendor}</td>
                      <td>${Utils.shortCurrency(inv.total)}</td>
                      <td><span class="status-badge ${inv.status}">${inv.status}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  afterRender() {
    setTimeout(() => {
      Charts.drawBarChart('chart-monthly-spend', AppData.chartData.monthlySpend);
      Charts.drawDonutChart('chart-category', AppData.chartData.categoryBreakdown);
    }, 100);

    // Redraw on resize
    window._dashboardResize = Utils.debounce(() => {
      if (document.getElementById('chart-monthly-spend')) {
        Charts.drawBarChart('chart-monthly-spend', AppData.chartData.monthlySpend);
        Charts.drawDonutChart('chart-category', AppData.chartData.categoryBreakdown);
      }
    }, 200);
    window.addEventListener('resize', window._dashboardResize);
  },

  cleanup() {
    if (window._dashboardResize) {
      window.removeEventListener('resize', window._dashboardResize);
    }
  }
};
