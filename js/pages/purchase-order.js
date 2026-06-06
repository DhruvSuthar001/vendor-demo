/* ============================================
   Purchase Order Page
   ============================================ */

const PurchaseOrderPage = {
  render() {
    let orders = AppData.purchaseOrders;
    if (AppData.currentUser?.role === 'vendor') {
      orders = orders.filter(po => po.vendorId === AppData.currentUser.vendorId);
    }

    const isAdmin = AppData.currentUser?.role === 'admin';
    const newPOButton = isAdmin ? `
      <button class="btn btn-primary btn-sm" onclick="PurchaseOrderPage.showCreateForm()">
        <span class="material-icons-round">add</span>
        <span>New PO</span>
      </button>
    ` : '';

    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Purchase Orders</h2>
          <p>Create and manage purchase orders</p>
        </div>
        ${newPOButton}
      </div>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>PO Number</th>
              <th>Vendor</th>
              <th>Date</th>
              <th>Items</th>
              <th>Subtotal</th>
              <th>Tax (18%)</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${orders.map(po => `
              <tr>
                <td style="font-weight:700;color:var(--text-brand)">${po.id}</td>
                <td style="font-weight:500">${po.vendor}</td>
                <td>${Utils.formatDate(po.date)}</td>
                <td>${po.items.length} item(s)</td>
                <td>${Utils.shortCurrency(po.subtotal)}</td>
                <td>${Utils.shortCurrency(po.tax)}</td>
                <td style="font-weight:700">${Utils.shortCurrency(po.total)}</td>
                <td><span class="status-badge ${po.status}">${po.status}</span></td>
                <td>
                  <div style="display:flex;gap:var(--space-1)">
                    <button class="btn btn-ghost btn-icon btn-sm" title="View Details" onclick="PurchaseOrderPage.viewPO('${po.id}')">
                      <span class="material-icons-round">visibility</span>
                    </button>
                    ${AppData.currentUser?.role === 'admin' || AppData.currentUser?.role === 'vendor' ? `
                      <button class="btn btn-ghost btn-icon btn-sm" title="Generate Invoice" onclick="PurchaseOrderPage.generateInvoice('${po.id}')">
                        <span class="material-icons-round">receipt</span>
                      </button>
                    ` : ''}
                  </div>
                </td>
              </tr>
            `).join('')}
            ${orders.length === 0 ? '<tr><td colspan="9" style="text-align:center;padding:var(--space-4);color:var(--text-tertiary)">No purchase orders found</td></tr>' : ''}
          </tbody>
        </table>
      </div>
    `;
  },

  viewPO(id) {
    const po = AppData.purchaseOrders.find(p => p.id === id);
    if (!po) return;

    const body = `
      <div class="po-detail-grid">
        <div class="po-detail-item">
          <span class="po-detail-label">PO Number</span>
          <span class="po-detail-value" style="color:var(--text-brand)">${po.id}</span>
        </div>
        <div class="po-detail-item">
          <span class="po-detail-label">Vendor</span>
          <span class="po-detail-value">${po.vendor}</span>
        </div>
        <div class="po-detail-item">
          <span class="po-detail-label">Date</span>
          <span class="po-detail-value">${Utils.formatDate(po.date)}</span>
        </div>
        <div class="po-detail-item">
          <span class="po-detail-label">Status</span>
          <span class="po-detail-value"><span class="status-badge ${po.status}">${po.status}</span></span>
        </div>
        <div class="po-detail-item">
          <span class="po-detail-label">Vendor ID</span>
          <span class="po-detail-value">${po.vendorId}</span>
        </div>
        <div class="po-detail-item">
          <span class="po-detail-label">Tax Rate</span>
          <span class="po-detail-value">18% GST</span>
        </div>
      </div>

      <div class="table-wrapper" style="margin-bottom:var(--space-4)">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Item Description</th>
              <th>Qty</th>
              <th>Unit</th>
              <th>Rate (₹)</th>
              <th>Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            ${po.items.map((item, i) => `
              <tr>
                <td>${i + 1}</td>
                <td style="font-weight:500">${item.name}</td>
                <td>${item.qty.toLocaleString()}</td>
                <td>${item.unit}</td>
                <td>${Utils.currency(item.rate)}</td>
                <td style="font-weight:600">${Utils.currency(item.amount)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="po-summary">
        <div class="po-summary-table">
          <div class="po-summary-row">
            <span style="color:var(--text-tertiary)">Subtotal</span>
            <span>${Utils.currency(po.subtotal)}</span>
          </div>
          <div class="po-summary-row">
            <span style="color:var(--text-tertiary)">GST (18%)</span>
            <span>${Utils.currency(po.tax)}</span>
          </div>
          <div class="po-summary-row total">
            <span>Total</span>
            <span>${Utils.currency(po.total)}</span>
          </div>
        </div>
      </div>
    `;

    Utils.showModal(`Purchase Order — ${po.id}`, body, '<button class="btn btn-secondary" onclick="Utils.closeModal()">Close</button>');
  },

  showCreateForm() {
    const vendors = AppData.vendors.filter(v => v.status === 'active');
    const newId = Utils.generateId('PO');

    const body = `
      <div style="background:var(--bg-elevated);padding:var(--space-3) var(--space-4);border-radius:var(--radius-md);margin-bottom:var(--space-4)">
        <span style="font-size:var(--font-size-xs);color:var(--text-tertiary)">Auto-generated PO Number</span>
        <div style="font-weight:700;color:var(--text-brand);font-size:var(--font-size-lg)">${newId}</div>
      </div>

      <div class="form-group">
        <label>Vendor *</label>
        <select id="new-po-vendor">
          <option value="">Select vendor</option>
          ${vendors.map(v => `<option value="${v.id}">${v.name} (${v.id})</option>`).join('')}
        </select>
      </div>

      <div class="form-group">
        <label>Line Items</label>
        <div id="po-line-items">
          <div class="rfq-product-row">
            <div class="form-group">
              <label style="font-size:var(--font-size-xs)">Item</label>
              <input type="text" class="po-item-name" placeholder="Item description" />
            </div>
            <div class="form-group" style="max-width:80px">
              <label style="font-size:var(--font-size-xs)">Qty</label>
              <input type="number" class="po-item-qty" placeholder="0" min="1" />
            </div>
            <div class="form-group" style="max-width:90px">
              <label style="font-size:var(--font-size-xs)">Unit</label>
              <select class="po-item-unit">
                <option>Units</option><option>Tons</option><option>Kgs</option><option>Liters</option>
              </select>
            </div>
            <div class="form-group" style="max-width:120px">
              <label style="font-size:var(--font-size-xs)">Rate (₹)</label>
              <input type="number" class="po-item-rate" placeholder="0" min="0" />
            </div>
          </div>
        </div>
        <button class="btn btn-outline btn-sm" onclick="PurchaseOrderPage.addLineItem()" style="margin-top:var(--space-2)">
          <span class="material-icons-round">add</span> Add Item
        </button>
      </div>
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="Utils.closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="PurchaseOrderPage.createPO('${newId}')">
        <span class="material-icons-round">receipt_long</span>
        Create PO
      </button>
    `;

    Utils.showModal('Create Purchase Order', body, footer);
  },

  addLineItem() {
    const container = document.getElementById('po-line-items');
    const row = document.createElement('div');
    row.className = 'rfq-product-row';
    row.style.animation = 'fadeInUp 0.3s ease';
    row.innerHTML = `
      <div class="form-group">
        <label style="font-size:var(--font-size-xs)">Item</label>
        <input type="text" class="po-item-name" placeholder="Item description" />
      </div>
      <div class="form-group" style="max-width:80px">
        <label style="font-size:var(--font-size-xs)">Qty</label>
        <input type="number" class="po-item-qty" placeholder="0" min="1" />
      </div>
      <div class="form-group" style="max-width:90px">
        <label style="font-size:var(--font-size-xs)">Unit</label>
        <select class="po-item-unit">
          <option>Units</option><option>Tons</option><option>Kgs</option><option>Liters</option>
        </select>
      </div>
      <div class="form-group" style="max-width:120px">
        <label style="font-size:var(--font-size-xs)">Rate (₹)</label>
        <input type="number" class="po-item-rate" placeholder="0" min="0" />
      </div>
      <button class="btn btn-ghost btn-icon btn-sm" onclick="this.parentElement.remove()" title="Remove" style="margin-bottom:2px">
        <span class="material-icons-round">close</span>
      </button>
    `;
    container.appendChild(row);
  },

  createPO(newId) {
    const vendorId = document.getElementById('new-po-vendor').value;
    if (!vendorId) { Utils.toast('Please select a vendor', 'error'); return; }

    const vendor = AppData.vendors.find(v => v.id === vendorId);
    const names = document.querySelectorAll('.po-item-name');
    const qtys = document.querySelectorAll('.po-item-qty');
    const units = document.querySelectorAll('.po-item-unit');
    const rates = document.querySelectorAll('.po-item-rate');

    const items = [];
    names.forEach((n, i) => {
      if (n.value.trim()) {
        const qty = parseInt(qtys[i].value) || 0;
        const rate = parseFloat(rates[i].value) || 0;
        items.push({ name: n.value.trim(), qty, unit: units[i].value, rate, amount: qty * rate });
      }
    });

    if (items.length === 0) { Utils.toast('Please add at least one line item', 'error'); return; }

    const subtotal = items.reduce((s, i) => s + i.amount, 0);
    const tax = Math.round(subtotal * 0.18);
    const total = subtotal + tax;

    const po = {
      id: newId,
      vendor: vendor.name,
      vendorId,
      date: new Date().toISOString().split('T')[0],
      status: 'pending',
      items, subtotal, tax, total
    };

    AppData.purchaseOrders.unshift(po);
    Utils.addActivity('create', 'add_circle', AppData.currentUser?.name || 'User', 'created Purchase Order', `${po.id} — ${vendor.name}`);
    Utils.closeModal();
    Utils.toast(`Purchase Order ${newId} created (${Utils.shortCurrency(total)})`);
    document.getElementById('page-content').innerHTML = PurchaseOrderPage.render();
  },

  generateInvoice(poId) {
    const po = AppData.purchaseOrders.find(p => p.id === poId);
    if (!po) return;

    // Check if invoice already exists
    const existing = AppData.invoices.find(inv => inv.poId === poId);
    if (existing) {
      Utils.toast(`Invoice ${existing.id} already exists for this PO`, 'warning');
      return;
    }

    const invId = Utils.generateId('INV');
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 15);

    const invoice = {
      id: invId,
      poId,
      vendor: po.vendor,
      vendorId: po.vendorId,
      date: new Date().toISOString().split('T')[0],
      dueDate: dueDate.toISOString().split('T')[0],
      status: 'pending',
      items: [...po.items],
      subtotal: po.subtotal,
      tax: po.tax,
      total: po.total
    };

    AppData.invoices.unshift(invoice);
    Utils.addActivity('create', 'add_circle', AppData.currentUser?.name || 'User', 'generated Invoice', `${invId} from ${poId}`);
    Utils.toast(`Invoice ${invId} generated from ${poId}`, 'success');
  }
};
