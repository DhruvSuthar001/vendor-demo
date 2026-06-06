/* ============================================
   RFQ Creation Page
   ============================================ */

const RFQPage = {
  productRows: 1,

  render() {
    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>RFQ Creation</h2>
          <p>Create and manage Requests for Quotation</p>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn active" onclick="RFQPage.switchTab('create', this)">Create New</button>
        <button class="tab-btn" onclick="RFQPage.switchTab('list', this)">All RFQs</button>
      </div>

      <div id="rfq-tab-content">
        ${RFQPage.renderCreateForm()}
      </div>
    `;
  },

  switchTab(tab, btn) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const container = document.getElementById('rfq-tab-content');
    if (tab === 'create') {
      RFQPage.productRows = 1;
      container.innerHTML = RFQPage.renderCreateForm();
    } else {
      container.innerHTML = RFQPage.renderList();
    }
  },

  renderCreateForm() {
    const vendors = AppData.vendors.filter(v => v.status === 'active');
    return `
      <div class="card" style="max-width:800px">
        <h3 style="margin-bottom:var(--space-5)">New Request for Quotation</h3>
        <div class="modal-body">
          <div class="form-group">
            <label>RFQ Title *</label>
            <input type="text" id="rfq-title" placeholder="e.g. Q3 Steel Bar Procurement" />
          </div>

          <div class="form-group">
            <label>Products / Line Items *</label>
            <div id="rfq-products">
              <div class="rfq-product-row">
                <div class="form-group">
                  <label style="font-size:var(--font-size-xs)">Product Name</label>
                  <input type="text" class="rfq-product-name" placeholder="Product name" />
                </div>
                <div class="form-group" style="max-width:100px">
                  <label style="font-size:var(--font-size-xs)">Quantity</label>
                  <input type="number" class="rfq-product-qty" placeholder="Qty" min="1" />
                </div>
                <div class="form-group" style="max-width:120px">
                  <label style="font-size:var(--font-size-xs)">Unit</label>
                  <select class="rfq-product-unit">
                    <option value="Units">Units</option>
                    <option value="Tons">Tons</option>
                    <option value="Kgs">Kgs</option>
                    <option value="Liters">Liters</option>
                    <option value="Rolls">Rolls</option>
                    <option value="Boxes">Boxes</option>
                  </select>
                </div>
              </div>
            </div>
            <button class="btn btn-outline btn-sm" onclick="RFQPage.addProductRow()" style="margin-top:var(--space-2)">
              <span class="material-icons-round">add</span>
              Add Product
            </button>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Submission Deadline *</label>
              <input type="date" id="rfq-deadline" />
            </div>
            <div class="form-group">
              <label>Priority</label>
              <select id="rfq-priority">
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>Assign Vendors *</label>
            <p style="font-size:var(--font-size-xs);margin-bottom:var(--space-2)">Click to select vendors to receive this RFQ</p>
            <div class="rfq-vendor-chips" id="rfq-vendor-chips">
              ${vendors.map(v => `
                <span class="vendor-chip" data-vendor-id="${v.id}" onclick="this.classList.toggle('selected')">
                  <span class="material-icons-round" style="font-size:14px">store</span>
                  ${v.name}
                </span>
              `).join('')}
            </div>
          </div>

          <div class="form-group">
            <label>Additional Notes</label>
            <textarea id="rfq-notes" placeholder="Any special requirements, terms, or instructions..." rows="3"></textarea>
          </div>
        </div>

        <div class="modal-footer" style="border-top:1px solid var(--border-subtle);padding-top:var(--space-5);margin-top:var(--space-5)">
          <button class="btn btn-secondary" onclick="RFQPage.saveDraft()">
            <span class="material-icons-round">save</span>
            Save Draft
          </button>
          <button class="btn btn-primary" onclick="RFQPage.submitRFQ()">
            <span class="material-icons-round">send</span>
            Send to Vendors
          </button>
        </div>
      </div>
    `;
  },

  addProductRow() {
    const container = document.getElementById('rfq-products');
    const row = document.createElement('div');
    row.className = 'rfq-product-row';
    row.style.animation = 'fadeInUp 0.3s ease';
    row.innerHTML = `
      <div class="form-group">
        <label style="font-size:var(--font-size-xs)">Product Name</label>
        <input type="text" class="rfq-product-name" placeholder="Product name" />
      </div>
      <div class="form-group" style="max-width:100px">
        <label style="font-size:var(--font-size-xs)">Quantity</label>
        <input type="number" class="rfq-product-qty" placeholder="Qty" min="1" />
      </div>
      <div class="form-group" style="max-width:120px">
        <label style="font-size:var(--font-size-xs)">Unit</label>
        <select class="rfq-product-unit">
          <option value="Units">Units</option>
          <option value="Tons">Tons</option>
          <option value="Kgs">Kgs</option>
          <option value="Liters">Liters</option>
          <option value="Rolls">Rolls</option>
          <option value="Boxes">Boxes</option>
        </select>
      </div>
      <button class="btn btn-ghost btn-icon btn-sm" onclick="this.parentElement.remove()" title="Remove">
        <span class="material-icons-round">close</span>
      </button>
    `;
    container.appendChild(row);
  },

  collectProducts() {
    const names = document.querySelectorAll('.rfq-product-name');
    const qtys = document.querySelectorAll('.rfq-product-qty');
    const units = document.querySelectorAll('.rfq-product-unit');
    const products = [];
    names.forEach((n, i) => {
      if (n.value.trim()) {
        products.push({ name: n.value.trim(), qty: parseInt(qtys[i].value) || 0, unit: units[i].value });
      }
    });
    return products;
  },

  collectVendors() {
    return Array.from(document.querySelectorAll('.vendor-chip.selected')).map(el => el.dataset.vendorId);
  },

  saveDraft() {
    const title = document.getElementById('rfq-title').value.trim();
    if (!title) { Utils.toast('Please enter an RFQ title', 'error'); return; }

    const rfq = {
      id: Utils.generateId('RFQ'),
      title,
      products: RFQPage.collectProducts(),
      deadline: document.getElementById('rfq-deadline').value,
      status: 'draft',
      vendors: RFQPage.collectVendors(),
      createdAt: new Date().toISOString().split('T')[0],
      createdBy: AppData.currentUser?.role || 'User'
    };
    AppData.rfqs.unshift(rfq);
    Utils.addActivity('create', 'add_circle', AppData.currentUser?.name || 'User', 'created RFQ draft', `${rfq.id} — ${title}`);
    Utils.toast('RFQ saved as draft');
  },

  submitRFQ() {
    const title = document.getElementById('rfq-title').value.trim();
    const products = RFQPage.collectProducts();
    const vendors = RFQPage.collectVendors();
    const deadline = document.getElementById('rfq-deadline').value;

    if (!title) { Utils.toast('Please enter an RFQ title', 'error'); return; }
    if (products.length === 0) { Utils.toast('Please add at least one product', 'error'); return; }
    if (vendors.length === 0) { Utils.toast('Please select at least one vendor', 'error'); return; }
    if (!deadline) { Utils.toast('Please set a deadline', 'error'); return; }

    const rfq = {
      id: Utils.generateId('RFQ'),
      title, products, deadline,
      status: 'sent',
      vendors,
      createdAt: new Date().toISOString().split('T')[0],
      createdBy: AppData.currentUser?.role || 'User'
    };
    AppData.rfqs.unshift(rfq);
    Utils.addActivity('create', 'add_circle', AppData.currentUser?.name || 'User', 'sent RFQ to vendors', `${rfq.id} — ${title}`);
    Utils.toast(`RFQ sent to ${vendors.length} vendor(s) successfully`);

    // Switch to list view
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-btn')[1].classList.add('active');
    document.getElementById('rfq-tab-content').innerHTML = RFQPage.renderList();
  },

  renderList() {
    return `
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>RFQ #</th>
              <th>Title</th>
              <th>Products</th>
              <th>Deadline</th>
              <th>Vendors</th>
              <th>Created</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${AppData.rfqs.map(r => `
              <tr>
                <td style="font-weight:600;color:var(--text-brand)">${r.id}</td>
                <td style="font-weight:500">${r.title}</td>
                <td>${r.products.map(p => `${p.name} (${p.qty} ${p.unit})`).join('<br/>')}</td>
                <td>${Utils.formatDate(r.deadline)}</td>
                <td>${r.vendors.map(vid => Utils.getVendorName(vid)).join(', ')}</td>
                <td>${Utils.formatDate(r.createdAt)}</td>
                <td><span class="status-badge ${r.status}">${r.status}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }
};
