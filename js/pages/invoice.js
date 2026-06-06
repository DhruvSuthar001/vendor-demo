/* ============================================
   Invoice Page
   ============================================ */

const InvoicePage = {
  render() {
    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Invoices</h2>
          <p>Manage invoices generated from purchase orders</p>
        </div>
        <button class="btn btn-primary btn-sm" onclick="InvoicePage.showGenerateFrom()">
          <span class="material-icons-round">add</span>
          <span>Generate from PO</span>
        </button>
      </div>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>PO Reference</th>
              <th>Vendor</th>
              <th>Date</th>
              <th>Due Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${AppData.invoices.map(inv => `
              <tr>
                <td style="font-weight:700;color:var(--text-brand)">${inv.id}</td>
                <td>${inv.poId}</td>
                <td style="font-weight:500">${inv.vendor}</td>
                <td>${Utils.formatDate(inv.date)}</td>
                <td>${Utils.formatDate(inv.dueDate)}</td>
                <td style="font-weight:700">${Utils.shortCurrency(inv.total)}</td>
                <td><span class="status-badge ${inv.status}">${inv.status}</span></td>
                <td>
                  <div style="display:flex;gap:var(--space-1)">
                    <button class="btn btn-ghost btn-icon btn-sm" title="View Invoice" onclick="InvoicePage.viewInvoice('${inv.id}')">
                      <span class="material-icons-round">visibility</span>
                    </button>
                    <button class="btn btn-ghost btn-icon btn-sm" title="Download PDF" onclick="InvoicePage.downloadPdf('${inv.id}')">
                      <span class="material-icons-round">picture_as_pdf</span>
                    </button>
                    <button class="btn btn-ghost btn-icon btn-sm" title="Print" onclick="InvoicePage.printInvoice('${inv.id}')">
                      <span class="material-icons-round">print</span>
                    </button>
                    <button class="btn btn-ghost btn-icon btn-sm" title="Send Email" onclick="InvoicePage.sendEmail('${inv.id}')">
                      <span class="material-icons-round">email</span>
                    </button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  viewInvoice(id) {
    const inv = AppData.invoices.find(i => i.id === id);
    if (!inv) return;

    const vendor = AppData.vendors.find(v => v.id === inv.vendorId);

    const body = `
      <div class="invoice-preview" id="invoice-print-area">
        <div class="invoice-header-row">
          <div>
            <div class="invoice-logo">VendorBridge</div>
            <p style="font-size:var(--font-size-sm);margin-top:4px">Procurement & Vendor Management</p>
            <p style="font-size:var(--font-size-sm)">123 Business Park, Bangalore 560001</p>
            <p style="font-size:var(--font-size-sm)">GST: 29AABCV1234R1ZK</p>
          </div>
          <div class="invoice-meta">
            <h3>INVOICE</h3>
            <p style="font-weight:600;font-size:var(--font-size-md);color:#1a1a2e">${inv.id}</p>
            <p>Date: ${Utils.formatDate(inv.date)}</p>
            <p>Due: ${Utils.formatDate(inv.dueDate)}</p>
            <p>PO Ref: ${inv.poId}</p>
          </div>
        </div>

        <div class="invoice-parties">
          <div>
            <h4>Bill To</h4>
            <p style="font-weight:600;color:#1a1a2e">${vendor ? vendor.name : inv.vendor}</p>
            <p style="font-size:var(--font-size-sm)">${vendor ? vendor.address : ''}</p>
            <p style="font-size:var(--font-size-sm)">GST: ${vendor ? vendor.gst : ''}</p>
          </div>
          <div>
            <h4>Ship To</h4>
            <p style="font-weight:600;color:#1a1a2e">VendorBridge HQ</p>
            <p style="font-size:var(--font-size-sm)">123 Business Park</p>
            <p style="font-size:var(--font-size-sm)">Bangalore, Karnataka 560001</p>
          </div>
        </div>

        <table style="width:100%;border-collapse:collapse;margin-bottom:var(--space-4)">
          <thead>
            <tr>
              <th style="background:#f4f4f8;color:#4a4a6a;padding:10px 12px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #e8e8ee">#</th>
              <th style="background:#f4f4f8;color:#4a4a6a;padding:10px 12px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #e8e8ee">Description</th>
              <th style="background:#f4f4f8;color:#4a4a6a;padding:10px 12px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #e8e8ee">Qty</th>
              <th style="background:#f4f4f8;color:#4a4a6a;padding:10px 12px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #e8e8ee">Rate</th>
              <th style="background:#f4f4f8;color:#4a4a6a;padding:10px 12px;text-align:right;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid #e8e8ee">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${inv.items.map((item, i) => `
              <tr>
                <td style="padding:10px 12px;border-bottom:1px solid #e8e8ee;color:#1a1a2e">${i + 1}</td>
                <td style="padding:10px 12px;border-bottom:1px solid #e8e8ee;color:#1a1a2e;font-weight:500">${item.name}</td>
                <td style="padding:10px 12px;border-bottom:1px solid #e8e8ee;color:#1a1a2e">${item.qty} ${item.unit}</td>
                <td style="padding:10px 12px;border-bottom:1px solid #e8e8ee;color:#1a1a2e">${Utils.currency(item.rate)}</td>
                <td style="padding:10px 12px;border-bottom:1px solid #e8e8ee;color:#1a1a2e;text-align:right;font-weight:600">${Utils.currency(item.amount)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="invoice-total-section">
          <div class="invoice-total-table">
            <div class="row">
              <span style="color:#6a6a8a">Subtotal</span>
              <span style="color:#1a1a2e">${Utils.currency(inv.subtotal)}</span>
            </div>
            <div class="row">
              <span style="color:#6a6a8a">CGST (9%)</span>
              <span style="color:#1a1a2e">${Utils.currency(Math.round(inv.tax / 2))}</span>
            </div>
            <div class="row">
              <span style="color:#6a6a8a">SGST (9%)</span>
              <span style="color:#1a1a2e">${Utils.currency(Math.round(inv.tax / 2))}</span>
            </div>
            <div class="row grand-total">
              <span style="color:#1a1a2e">Total</span>
              <span style="color:#1a1a2e">${Utils.currency(inv.total)}</span>
            </div>
          </div>
        </div>

        <div style="margin-top:var(--space-8);padding-top:var(--space-4);border-top:1px solid #e8e8ee">
          <p style="font-size:var(--font-size-xs);color:#8a8aa0">
            <strong style="color:#4a4a6a">Terms & Conditions:</strong> Payment is due within 15 days from the date of invoice.
            Late payments are subject to a 1.5% monthly interest charge. All disputes must be raised within 7 days of receipt.
          </p>
        </div>
      </div>
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="Utils.closeModal()">Close</button>
      <button class="btn btn-outline btn-sm" onclick="InvoicePage.printInvoice('${id}')">
        <span class="material-icons-round">print</span>
        Print
      </button>
      <button class="btn btn-primary btn-sm" onclick="InvoicePage.downloadPdf('${id}')">
        <span class="material-icons-round">picture_as_pdf</span>
        Download PDF
      </button>
    `;

    Utils.showModal('', body, footer);
    // Widen the modal for invoice preview
    const modal = document.querySelector('.modal');
    if (modal) {
      modal.style.maxWidth = '860px';
    }
  },

  showGenerateFrom() {
    const availablePOs = AppData.purchaseOrders.filter(po => {
      return !AppData.invoices.some(inv => inv.poId === po.id);
    });

    if (availablePOs.length === 0) {
      Utils.toast('All purchase orders already have invoices generated', 'info');
      return;
    }

    const body = `
      <p style="margin-bottom:var(--space-4)">Select a Purchase Order to generate an invoice from:</p>
      ${availablePOs.map(po => `
        <div class="approval-card" style="cursor:pointer;margin-bottom:var(--space-3)" onclick="InvoicePage.generateFromPO('${po.id}')">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div>
              <div style="font-weight:700;color:var(--text-brand)">${po.id}</div>
              <div style="font-size:var(--font-size-sm);color:var(--text-secondary)">${po.vendor}</div>
            </div>
            <div style="text-align:right">
              <div style="font-weight:700">${Utils.shortCurrency(po.total)}</div>
              <span class="status-badge ${po.status}">${po.status}</span>
            </div>
          </div>
        </div>
      `).join('')}
    `;

    Utils.showModal('Generate Invoice from PO', body);
  },

  generateFromPO(poId) {
    const po = AppData.purchaseOrders.find(p => p.id === poId);
    if (!po) return;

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
    Utils.closeModal();
    Utils.toast(`Invoice ${invId} generated from ${poId}`, 'success');
    document.getElementById('page-content').innerHTML = InvoicePage.render();
  },

  downloadPdf(id) {
    Utils.toast(`Downloading PDF for ${id}...`, 'info');
    Utils.addActivity('email', 'download', AppData.currentUser?.name || 'User', 'downloaded invoice PDF', id);
  },

  printInvoice(id) {
    const inv = AppData.invoices.find(i => i.id === id);
    if (!inv) return;

    // Open a print window
    const printContent = document.getElementById('invoice-print-area');
    if (printContent) {
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <html><head><title>Invoice ${id}</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
        <style>
          body { font-family: 'Inter', sans-serif; padding: 40px; color: #1a1a2e; }
          table { width: 100%; border-collapse: collapse; }
          th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #e8e8ee; font-size: 13px; }
          th { background: #f4f4f8; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
        </style></head>
        <body>${printContent.innerHTML}</body></html>
      `);
      printWindow.document.close();
      printWindow.print();
    } else {
      Utils.toast(`Preparing print for ${id}...`, 'info');
    }
  },

  sendEmail(id) {
    Utils.toast(`Invoice ${id} sent via email`, 'success');
    Utils.addActivity('email', 'email', AppData.currentUser?.name || 'User', 'sent invoice via email', id);
  }
};
