/* ============================================
   Dashboard Page
   ============================================ */

const DashboardPage = {
  render() {
    const role = AppData.currentUser?.role;

    if (role === 'procurement') {
      // SCM Manager Dashboard
      return `
        <div class="page-header">
          <div class="page-header-left">
            <h2>SCM Dashboard</h2>
            <p>Welcome back — here's your supply chain overview</p>
          </div>
          <div>
            <button class="btn btn-primary btn-sm" onclick="App.navigate('rfq')">
              <span class="material-icons-round">add</span>
              <span>New RFQ</span>
            </button>
          </div>
        </div>

        <div class="grid-4 stagger-in">
          <div class="kpi-card" style="--kpi-color: #2563eb; --kpi-bg: rgba(37,99,235,0.08)">
            <div class="kpi-header">
              <div class="kpi-icon">
                <span class="material-icons-round">request_quote</span>
              </div>
            </div>
            <div class="kpi-value">${AppData.rfqs.filter(r => r.status === 'active' || r.status === 'sent').length}</div>
            <div class="kpi-label">Active RFQs</div>
          </div>

          <div class="kpi-card" style="--kpi-color: #f59e0b; --kpi-bg: rgba(245,158,11,0.1)">
            <div class="kpi-header">
              <div class="kpi-icon">
                <span class="material-icons-round">draw</span>
              </div>
            </div>
            <div class="kpi-value">${AppData.rfqs.filter(r => r.status === 'draft').length}</div>
            <div class="kpi-label">Draft RFQs</div>
          </div>

          <div class="kpi-card" style="--kpi-color: #10b981; --kpi-bg: rgba(16,185,129,0.1)">
            <div class="kpi-header">
              <div class="kpi-icon">
                <span class="material-icons-round">task_alt</span>
              </div>
            </div>
            <div class="kpi-value">${AppData.rfqs.filter(r => r.status === 'executed' || r.status === 'sent').length}</div>
            <div class="kpi-label">Executed RFQs</div>
          </div>

          <div class="kpi-card" style="--kpi-color: #8b5cf6; --kpi-bg: rgba(139,92,246,0.1)">
            <div class="kpi-header">
              <div class="kpi-icon">
                <span class="material-icons-round">store</span>
              </div>
            </div>
            <div class="kpi-value">${AppData.vendors.length}</div>
            <div class="kpi-label">Total Vendors</div>
          </div>
        </div>

        <div class="recent-section" style="margin-top:var(--space-6)">
          <div class="card stagger-in">
            <div class="card-header">
              <span class="card-title">Recent Requests for Quotation (RFQs)</span>
              <button class="btn btn-ghost btn-sm" onclick="App.navigate('rfq')">View All →</button>
            </div>
            <div class="table-wrapper" style="border:none;border-radius:0">
              <table>
                <thead>
                  <tr>
                    <th>RFQ #</th>
                    <th>Title</th>
                    <th>Deadline</th>
                    <th>Vendors Assigned</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${AppData.rfqs.slice(0, 5).map(rfq => `
                    <tr>
                      <td style="font-weight:600;color:var(--text-brand)">${rfq.id}</td>
                      <td>${rfq.title}</td>
                      <td>${Utils.formatDate(rfq.deadline)}</td>
                      <td>${rfq.vendors.length} vendor(s)</td>
                      <td><span class="status-badge ${rfq.status}">${rfq.status}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    if (role === 'manager') {
      // Manager Dashboard
      const pendingApprovals = AppData.approvals.filter(a => a.status === 'pending').length;
      const activeRFQs = AppData.rfqs.filter(r => r.status === 'active' || r.status === 'sent').length;
      const recentPOs = AppData.purchaseOrders.length;

      return `
        <div class="page-header">
          <div class="page-header-left">
            <h2>Manager Dashboard</h2>
            <p>Welcome back — here's your management overview</p>
          </div>
          <div>
            <button class="btn btn-primary btn-sm" onclick="App.navigate('approval')">
              <span class="material-icons-round">verified</span>
              <span>Pending Approvals (${pendingApprovals})</span>
            </button>
          </div>
        </div>

        <div class="grid-3 stagger-in">
          <div class="kpi-card" style="--kpi-color: #f59e0b; --kpi-bg: rgba(245,158,11,0.1)">
            <div class="kpi-header">
              <div class="kpi-icon">
                <span class="material-icons-round">pending_actions</span>
              </div>
            </div>
            <div class="kpi-value">${pendingApprovals}</div>
            <div class="kpi-label">Pending Approvals</div>
          </div>

          <div class="kpi-card" style="--kpi-color: #2563eb; --kpi-bg: rgba(37,99,235,0.08)">
            <div class="kpi-header">
              <div class="kpi-icon">
                <span class="material-icons-round">request_quote</span>
              </div>
            </div>
            <div class="kpi-value">${activeRFQs}</div>
            <div class="kpi-label">Active RFQs</div>
          </div>

          <div class="kpi-card" style="--kpi-color: #22d3ee; --kpi-bg: rgba(34,211,238,0.1)">
            <div class="kpi-header">
              <div class="kpi-icon">
                <span class="material-icons-round">receipt_long</span>
              </div>
            </div>
            <div class="kpi-value">${recentPOs}</div>
            <div class="kpi-label">Recent POs</div>
          </div>
        </div>

        <div class="dashboard-charts stagger-in">
          <div class="card">
            <div class="card-header">
              <span class="card-title">Monthly Spend (₹ Lakhs)</span>
            </div>
            <div class="chart-container">
              <canvas id="chart-monthly-spend"></canvas>
            </div>
          </div>
          <div class="card">
            <div class="card-header">
              <span class="card-title">Spend by Category</span>
            </div>
            <div class="chart-container">
              <canvas id="chart-category"></canvas>
            </div>
          </div>
        </div>

        <div class="recent-section" style="margin-top:var(--space-6)">
          <div class="card stagger-in">
            <div class="card-header">
              <span class="card-title">Recent Purchase Orders (Purchase History)</span>
              <button class="btn btn-ghost btn-sm" onclick="App.navigate('purchase-order')">View All POs →</button>
            </div>
            <div class="table-wrapper" style="border:none;border-radius:0">
              <table>
                <thead>
                  <tr><th>PO #</th><th>Vendor</th><th>Date</th><th>Amount</th><th>Status</th></tr>
                </thead>
                <tbody>
                  ${AppData.purchaseOrders.slice(0, 5).map(po => `
                    <tr>
                      <td style="font-weight:600;color:var(--text-brand)">${po.id}</td>
                      <td>${po.vendor}</td>
                      <td>${Utils.formatDate(po.date)}</td>
                      <td style="font-weight:700">${Utils.currency(po.total)}</td>
                      <td><span class="status-badge ${po.status}">${po.status}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    if (role === 'vendor') {
      // Vendor Dashboard
      const vId = AppData.currentUser.vendorId;
      const vendorPOs = AppData.purchaseOrders.filter(p => p.vendorId === vId);
      const vendorInvoices = AppData.invoices.filter(i => i.vendorId === vId);
      
      const totalOrders = vendorPOs.length;
      const pendingOrders = vendorPOs.filter(p => p.status === 'pending').length;
      const invoicesCount = vendorInvoices.length;
      const totalEarnings = vendorInvoices.reduce((sum, inv) => sum + inv.total, 0);

      return `
        <div class="page-header">
          <div class="page-header-left">
            <h2>Vendor Portal</h2>
            <p>Welcome back — here is your orders and invoices status</p>
          </div>
        </div>

        <div class="grid-4 stagger-in">
          <div class="kpi-card" style="--kpi-color: #2563eb; --kpi-bg: rgba(37,99,235,0.08)">
            <div class="kpi-header">
              <div class="kpi-icon">
                <span class="material-icons-round">receipt_long</span>
              </div>
            </div>
            <div class="kpi-value">${totalOrders}</div>
            <div class="kpi-label">Total Orders</div>
          </div>

          <div class="kpi-card" style="--kpi-color: #f59e0b; --kpi-bg: rgba(245,158,11,0.1)">
            <div class="kpi-header">
              <div class="kpi-icon">
                <span class="material-icons-round">pending_actions</span>
              </div>
            </div>
            <div class="kpi-value">${pendingOrders}</div>
            <div class="kpi-label">Pending Orders</div>
          </div>

          <div class="kpi-card" style="--kpi-color: #10b981; --kpi-bg: rgba(16,185,129,0.1)">
            <div class="kpi-header">
              <div class="kpi-icon">
                <span class="material-icons-round">payments</span>
              </div>
            </div>
            <div class="kpi-value">${Utils.shortCurrency(totalEarnings)}</div>
            <div class="kpi-label">Total Earning Value</div>
          </div>

          <div class="kpi-card" style="--kpi-color: #8b5cf6; --kpi-bg: rgba(139,92,246,0.1)">
            <div class="kpi-header">
              <div class="kpi-icon">
                <span class="material-icons-round">description</span>
              </div>
            </div>
            <div class="kpi-value">${invoicesCount}</div>
            <div class="kpi-label">Invoices Created</div>
          </div>
        </div>

        <div class="grid-2 stagger-in" style="margin-top:var(--space-6)">
          <div class="card">
            <div class="card-header">
              <span class="card-title">Recent Purchase Orders</span>
              <button class="btn btn-ghost btn-sm" onclick="App.navigate('purchase-order')">View All POs →</button>
            </div>
            <div class="table-wrapper" style="border:none;border-radius:0">
              <table>
                <thead>
                  <tr><th>PO #</th><th>Date</th><th>Amount</th><th>Status</th></tr>
                </thead>
                <tbody>
                  ${vendorPOs.slice(0, 3).map(po => `
                    <tr>
                      <td style="font-weight:600;color:var(--text-brand)">${po.id}</td>
                      <td>${Utils.formatDate(po.date)}</td>
                      <td style="font-weight:700">${Utils.shortCurrency(po.total)}</td>
                      <td><span class="status-badge ${po.status}">${po.status}</span></td>
                    </tr>
                  `).join('')}
                  ${vendorPOs.length === 0 ? '<tr><td colspan="4" style="text-align:center;padding:var(--space-4);color:var(--text-tertiary)">No purchase orders found</td></tr>' : ''}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <span class="card-title">Recent Invoices</span>
              <button class="btn btn-ghost btn-sm" onclick="App.navigate('invoice')">View All Invoices →</button>
            </div>
            <div class="table-wrapper" style="border:none;border-radius:0">
              <table>
                <thead>
                  <tr><th>Invoice #</th><th>Due Date</th><th>Amount</th><th>Status</th></tr>
                </thead>
                <tbody>
                  ${vendorInvoices.slice(0, 3).map(inv => `
                    <tr>
                      <td style="font-weight:600;color:var(--text-brand)">${inv.id}</td>
                      <td>${Utils.formatDate(inv.dueDate)}</td>
                      <td style="font-weight:700">${Utils.shortCurrency(inv.total)}</td>
                      <td><span class="status-badge ${inv.status}">${inv.status}</span></td>
                    </tr>
                  `).join('')}
                  ${vendorInvoices.length === 0 ? '<tr><td colspan="4" style="text-align:center;padding:var(--space-4);color:var(--text-tertiary)">No invoices found</td></tr>' : ''}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    // Default: Admin Dashboard (as is right now)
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
      if (document.getElementById('chart-monthly-spend')) {
        Charts.drawBarChart('chart-monthly-spend', AppData.chartData.monthlySpend);
      }
      if (document.getElementById('chart-category')) {
        Charts.drawDonutChart('chart-category', AppData.chartData.categoryBreakdown);
      }
    }, 100);

    // Redraw on resize
    window._dashboardResize = Utils.debounce(() => {
      if (document.getElementById('chart-monthly-spend')) {
        Charts.drawBarChart('chart-monthly-spend', AppData.chartData.monthlySpend);
      }
      if (document.getElementById('chart-category')) {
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
