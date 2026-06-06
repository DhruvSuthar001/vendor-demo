/* ============================================
   Vendor Management Page
   ============================================ */

const VendorsPage = {
  render() {
    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Vendor Management</h2>
          <p>Manage your supplier network and vendor profiles</p>
        </div>
        <div class="vendor-header-actions">
          <button class="btn btn-secondary btn-sm" onclick="VendorsPage.exportVendors()">
            <span class="material-icons-round">download</span>
            <span>Export</span>
          </button>
          <button class="btn btn-primary btn-sm" onclick="VendorsPage.showAddForm()" id="add-vendor-btn">
            <span class="material-icons-round">add</span>
            <span>Add Vendor</span>
          </button>
        </div>
      </div>

      <div class="card" style="margin-bottom: var(--space-5)">
        <div style="display:flex;gap:var(--space-3);flex-wrap:wrap">
          <div class="input-icon-wrapper" style="flex:1;min-width:200px">
            <span class="material-icons-round input-icon">search</span>
            <input type="text" id="vendor-search" placeholder="Search vendors by name, GST, category..." oninput="VendorsPage.filterTable()" />
          </div>
          <select id="vendor-status-filter" onchange="VendorsPage.filterTable()" style="width:auto;min-width:140px">
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Pending</option>
          </select>
          <select id="vendor-category-filter" onchange="VendorsPage.filterTable()" style="width:auto;min-width:160px">
            <option value="">All Categories</option>
            <option value="Raw Materials">Raw Materials</option>
            <option value="Electronics">Electronics</option>
            <option value="Packaging">Packaging</option>
            <option value="Logistics">Logistics</option>
            <option value="Chemicals">Chemicals</option>
            <option value="Tools & Equipment">Tools & Equipment</option>
          </select>
        </div>
      </div>

      <div class="table-wrapper">
        <table id="vendor-table">
          <thead>
            <tr>
              <th>Vendor ID</th>
              <th>Company Name</th>
              <th>Contact Person</th>
              <th>Category</th>
              <th>GST Number</th>
              <th>Rating</th>
              <th>Orders</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="vendor-tbody">
            ${VendorsPage.renderRows(AppData.vendors)}
          </tbody>
        </table>
      </div>
    `;
  },

  renderRows(vendors) {
    if (vendors.length === 0) {
      return '<tr><td colspan="9"><div class="empty-state"><span class="material-icons-round">search_off</span><h4>No vendors found</h4><p>Try adjusting your filters</p></div></td></tr>';
    }
    return vendors.map(v => `
      <tr>
        <td style="font-weight:600;color:var(--text-brand)">${v.id}</td>
        <td>
          <div style="font-weight:600">${v.name}</div>
          <div class="vendor-contact">
            <span class="material-icons-round">location_on</span>
            ${v.address.split(',').pop().trim()}
          </div>
        </td>
        <td>
          <div>${v.contact}</div>
          <div class="vendor-contact">
            <span class="material-icons-round">mail</span>
            ${v.email}
          </div>
        </td>
        <td><span class="vendor-category-tag">${v.category}</span></td>
        <td style="font-family:monospace;font-size:var(--font-size-sm)">${v.gst}</td>
        <td>${Utils.starsHtml(v.rating)}</td>
        <td style="text-align:center">${v.totalOrders}</td>
        <td><span class="status-badge ${v.status}">${v.status}</span></td>
        <td>
          <div style="display:flex;gap:var(--space-1)">
            <button class="btn btn-ghost btn-icon btn-sm" title="View" onclick="VendorsPage.viewVendor('${v.id}')">
              <span class="material-icons-round">visibility</span>
            </button>
            <button class="btn btn-ghost btn-icon btn-sm" title="Edit" onclick="VendorsPage.editVendor('${v.id}')">
              <span class="material-icons-round">edit</span>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  },

  filterTable() {
    const search = document.getElementById('vendor-search').value.toLowerCase();
    const status = document.getElementById('vendor-status-filter').value;
    const category = document.getElementById('vendor-category-filter').value;

    let filtered = AppData.vendors.filter(v => {
      const matchSearch = !search || v.name.toLowerCase().includes(search) || v.gst.toLowerCase().includes(search) || v.contact.toLowerCase().includes(search) || v.category.toLowerCase().includes(search);
      const matchStatus = !status || v.status === status;
      const matchCategory = !category || v.category === category;
      return matchSearch && matchStatus && matchCategory;
    });

    document.getElementById('vendor-tbody').innerHTML = VendorsPage.renderRows(filtered);
  },

  showAddForm() {
    const body = `
      <div class="form-row">
        <div class="form-group">
          <label>Company Name *</label>
          <input type="text" id="new-vendor-name" placeholder="e.g. Apex Supplies Pvt. Ltd" required />
        </div>
        <div class="form-group">
          <label>Contact Person *</label>
          <input type="text" id="new-vendor-contact" placeholder="e.g. Rajesh Kumar" required />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Email *</label>
          <input type="email" id="new-vendor-email" placeholder="email@company.com" required />
        </div>
        <div class="form-group">
          <label>Phone</label>
          <input type="text" id="new-vendor-phone" placeholder="+91 XXXXX XXXXX" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>GST Number *</label>
          <input type="text" id="new-vendor-gst" placeholder="29AABCU9603R1ZM" maxlength="15" style="text-transform:uppercase" />
        </div>
        <div class="form-group">
          <label>Category *</label>
          <select id="new-vendor-category">
            <option value="">Select category</option>
            <option value="Raw Materials">Raw Materials</option>
            <option value="Electronics">Electronics</option>
            <option value="Packaging">Packaging</option>
            <option value="Logistics">Logistics</option>
            <option value="Chemicals">Chemicals</option>
            <option value="Tools & Equipment">Tools & Equipment</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label>Address</label>
        <textarea id="new-vendor-address" placeholder="Full address" rows="2"></textarea>
      </div>
      <div class="form-group">
        <label>Initial Status</label>
        <select id="new-vendor-status">
          <option value="pending">Pending Review</option>
          <option value="active">Active</option>
        </select>
      </div>
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="Utils.closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="VendorsPage.addVendor()">
        <span class="material-icons-round">add</span>
        Add Vendor
      </button>
    `;

    Utils.showModal('Register New Vendor', body, footer);
  },

  addVendor() {
    const name = document.getElementById('new-vendor-name').value.trim();
    const contact = document.getElementById('new-vendor-contact').value.trim();
    const email = document.getElementById('new-vendor-email').value.trim();
    const phone = document.getElementById('new-vendor-phone').value.trim();
    const gst = document.getElementById('new-vendor-gst').value.trim().toUpperCase();
    const category = document.getElementById('new-vendor-category').value;
    const address = document.getElementById('new-vendor-address').value.trim();
    const status = document.getElementById('new-vendor-status').value;

    if (!name || !contact || !email || !gst || !category) {
      Utils.toast('Please fill in all required fields', 'error');
      return;
    }

    const vendor = {
      id: Utils.generateId('V'),
      name, contact, email, phone, gst, category, status, address,
      rating: 0,
      totalOrders: 0
    };

    AppData.vendors.unshift(vendor);
    Utils.addActivity('create', 'add_circle', AppData.currentUser?.name || 'User', 'registered new vendor', `${name} (${vendor.id})`);
    Utils.closeModal();
    Utils.toast(`Vendor "${name}" registered successfully`);

    // Re-render page
    document.getElementById('page-content').innerHTML = VendorsPage.render();
  },

  viewVendor(id) {
    const v = AppData.vendors.find(v => v.id === id);
    if (!v) return;

    const body = `
      <div style="display:flex;align-items:center;gap:var(--space-4);margin-bottom:var(--space-5)">
        <div class="user-avatar" style="width:48px;height:48px;font-size:var(--font-size-lg)">${v.name[0]}</div>
        <div>
          <h4 style="margin-bottom:2px">${v.name}</h4>
          <span class="status-badge ${v.status}">${v.status}</span>
        </div>
      </div>
      <div class="grid-2" style="gap:var(--space-4)">
        <div class="po-detail-item"><span class="po-detail-label">Contact Person</span><span class="po-detail-value">${v.contact}</span></div>
        <div class="po-detail-item"><span class="po-detail-label">Email</span><span class="po-detail-value">${v.email}</span></div>
        <div class="po-detail-item"><span class="po-detail-label">Phone</span><span class="po-detail-value">${v.phone || '—'}</span></div>
        <div class="po-detail-item"><span class="po-detail-label">GST Number</span><span class="po-detail-value" style="font-family:monospace">${v.gst}</span></div>
        <div class="po-detail-item"><span class="po-detail-label">Category</span><span class="po-detail-value">${v.category}</span></div>
        <div class="po-detail-item"><span class="po-detail-label">Rating</span><span class="po-detail-value">${Utils.starsHtml(v.rating)} (${v.rating})</span></div>
        <div class="po-detail-item"><span class="po-detail-label">Total Orders</span><span class="po-detail-value">${v.totalOrders}</span></div>
        <div class="po-detail-item"><span class="po-detail-label">Address</span><span class="po-detail-value">${v.address}</span></div>
      </div>
    `;

    Utils.showModal('Vendor Details — ' + v.id, body, '<button class="btn btn-secondary" onclick="Utils.closeModal()">Close</button>');
  },

  editVendor(id) {
    const v = AppData.vendors.find(v => v.id === id);
    if (!v) return;

    const body = `
      <div class="form-row">
        <div class="form-group">
          <label>Company Name</label>
          <input type="text" id="edit-vendor-name" value="${v.name}" />
        </div>
        <div class="form-group">
          <label>Contact Person</label>
          <input type="text" id="edit-vendor-contact" value="${v.contact}" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Email</label>
          <input type="email" id="edit-vendor-email" value="${v.email}" />
        </div>
        <div class="form-group">
          <label>Phone</label>
          <input type="text" id="edit-vendor-phone" value="${v.phone}" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Status</label>
          <select id="edit-vendor-status">
            <option value="active" ${v.status==='active'?'selected':''}>Active</option>
            <option value="inactive" ${v.status==='inactive'?'selected':''}>Inactive</option>
            <option value="pending" ${v.status==='pending'?'selected':''}>Pending</option>
          </select>
        </div>
        <div class="form-group">
          <label>Category</label>
          <select id="edit-vendor-category">
            ${['Raw Materials','Electronics','Packaging','Logistics','Chemicals','Tools & Equipment'].map(c => `<option value="${c}" ${v.category===c?'selected':''}>${c}</option>`).join('')}
          </select>
        </div>
      </div>
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="Utils.closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="VendorsPage.saveEdit('${id}')">Save Changes</button>
    `;

    Utils.showModal('Edit Vendor — ' + v.id, body, footer);
  },

  saveEdit(id) {
    const v = AppData.vendors.find(v => v.id === id);
    if (!v) return;

    v.name = document.getElementById('edit-vendor-name').value.trim();
    v.contact = document.getElementById('edit-vendor-contact').value.trim();
    v.email = document.getElementById('edit-vendor-email').value.trim();
    v.phone = document.getElementById('edit-vendor-phone').value.trim();
    v.status = document.getElementById('edit-vendor-status').value;
    v.category = document.getElementById('edit-vendor-category').value;

    Utils.addActivity('update', 'edit', AppData.currentUser?.name || 'User', 'updated vendor profile for', v.name);
    Utils.closeModal();
    Utils.toast('Vendor updated successfully');
    document.getElementById('page-content').innerHTML = VendorsPage.render();
  },

  exportVendors() {
    Utils.toast('Vendor list exported as CSV', 'info');
  }
};
