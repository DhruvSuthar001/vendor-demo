/* ============================================
   Quotation Comparison Page
   ============================================ */

const QuotationPage = {
  render() {
    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Quotation Comparison</h2>
          <p>Compare vendor quotes side-by-side for informed decision making</p>
        </div>
      </div>

      <div class="form-group" style="max-width:400px;margin-bottom:var(--space-6)">
        <label>Select RFQ to Compare</label>
        <select id="quotation-rfq-select" onchange="QuotationPage.loadComparison()">
          <option value="">Choose an RFQ…</option>
          ${AppData.quotations.map(q => `<option value="${q.rfqId}">${q.rfqId} — ${q.rfqTitle}</option>`).join('')}
        </select>
      </div>

      <div id="quotation-content">
        <div class="empty-state">
          <span class="material-icons-round">compare_arrows</span>
          <h4>Select an RFQ to compare quotations</h4>
          <p>Choose an RFQ from the dropdown above to view and compare vendor quotes</p>
        </div>
      </div>
    `;
  },

  loadComparison() {
    const rfqId = document.getElementById('quotation-rfq-select').value;
    const container = document.getElementById('quotation-content');

    if (!rfqId) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="material-icons-round">compare_arrows</span>
          <h4>Select an RFQ to compare quotations</h4>
          <p>Choose an RFQ from the dropdown above to view and compare vendor quotes</p>
        </div>
      `;
      return;
    }

    const quotation = AppData.quotations.find(q => q.rfqId === rfqId);
    if (!quotation || quotation.quotes.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="material-icons-round">inbox</span>
          <h4>No quotations received yet</h4>
          <p>Vendors have not submitted their quotes for this RFQ</p>
        </div>
      `;
      return;
    }

    // Find the lowest total
    const lowestTotal = Math.min(...quotation.quotes.map(q => q.totalAmount));
    const fastestDelivery = Math.min(...quotation.quotes.map(q => q.deliveryDays));

    container.innerHTML = `
      <div class="card" style="margin-bottom:var(--space-5)">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:var(--space-3)">
          <div>
            <h4 style="margin-bottom:4px">${quotation.rfqTitle}</h4>
            <p style="font-size:var(--font-size-sm)">${quotation.quotes.length} vendor quote(s) received</p>
          </div>
          <div style="display:flex;gap:var(--space-3)">
            <div style="text-align:center;padding:var(--space-2) var(--space-4);background:var(--color-success-bg);border-radius:var(--radius-md)">
              <div style="font-size:var(--font-size-xs);color:var(--text-tertiary)">Lowest Price</div>
              <div style="font-weight:700;color:var(--color-success-light)">${Utils.shortCurrency(lowestTotal)}</div>
            </div>
            <div style="text-align:center;padding:var(--space-2) var(--space-4);background:var(--color-info-bg);border-radius:var(--radius-md)">
              <div style="font-size:var(--font-size-xs);color:var(--text-tertiary)">Fastest Delivery</div>
              <div style="font-weight:700;color:var(--color-info-light)">${fastestDelivery} days</div>
            </div>
          </div>
        </div>
      </div>

      <div class="comparison-grid stagger-in">
        ${quotation.quotes.map(q => {
          const isBest = q.totalAmount === lowestTotal;
          const isFastest = q.deliveryDays === fastestDelivery;
          return `
            <div class="quote-card ${isBest ? 'best-price' : ''}">
              <div class="quote-card-header">
                <div class="quote-vendor-avatar">${q.vendorName[0]}</div>
                <div>
                  <div class="quote-vendor-name">${q.vendorName}</div>
                  <div class="quote-vendor-code">${q.vendorId} · Submitted ${Utils.formatDate(q.submittedAt)}</div>
                </div>
              </div>

              <div class="quote-row">
                <span class="quote-row-label">Unit Price</span>
                <span class="quote-row-value">${Utils.currency(q.unitPrice)}</span>
              </div>
              <div class="quote-row">
                <span class="quote-row-label">Delivery Timeline</span>
                <span class="quote-row-value" style="${isFastest ? 'color:var(--color-info-light)' : ''}">${q.deliveryDays} days ${isFastest ? '⚡' : ''}</span>
              </div>
              <div class="quote-row">
                <span class="quote-row-label">Warranty</span>
                <span class="quote-row-value">${q.warranty}</span>
              </div>
              <div class="quote-row">
                <span class="quote-row-label">Payment Terms</span>
                <span class="quote-row-value">${q.paymentTerms}</span>
              </div>

              <div class="quote-total">
                <span>Total Amount</span>
                <span class="${isBest ? 'lowest' : ''}">${Utils.currency(q.totalAmount)}</span>
              </div>

              <div style="margin-top:var(--space-4);display:flex;gap:var(--space-2)">
                <button class="btn btn-sm ${isBest ? 'btn-success' : 'btn-primary'}" style="flex:1" onclick="QuotationPage.selectVendor('${q.vendorId}', '${q.vendorName}')">
                  <span class="material-icons-round">check</span>
                  ${isBest ? 'Select Best Price' : 'Select Vendor'}
                </button>
                <button class="btn btn-sm btn-outline" onclick="QuotationPage.requestRevision('${q.vendorName}')">
                  <span class="material-icons-round">reply</span>
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Comparison Table -->
      <div class="card" style="margin-top:var(--space-5)">
        <div class="card-header">
          <span class="card-title">Detailed Comparison Table</span>
        </div>
        <div class="table-wrapper" style="border:none">
          <table>
            <thead>
              <tr>
                <th>Criteria</th>
                ${quotation.quotes.map(q => `<th>${q.vendorName}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="font-weight:600">Unit Price</td>
                ${quotation.quotes.map(q => `<td style="${q.unitPrice === Math.min(...quotation.quotes.map(x=>x.unitPrice)) ? 'color:var(--color-success-light);font-weight:700' : ''}">${Utils.currency(q.unitPrice)}</td>`).join('')}
              </tr>
              <tr>
                <td style="font-weight:600">Delivery</td>
                ${quotation.quotes.map(q => `<td style="${q.deliveryDays === fastestDelivery ? 'color:var(--color-info-light);font-weight:700' : ''}">${q.deliveryDays} days</td>`).join('')}
              </tr>
              <tr>
                <td style="font-weight:600">Warranty</td>
                ${quotation.quotes.map(q => `<td>${q.warranty}</td>`).join('')}
              </tr>
              <tr>
                <td style="font-weight:600">Payment Terms</td>
                ${quotation.quotes.map(q => `<td>${q.paymentTerms}</td>`).join('')}
              </tr>
              <tr>
                <td style="font-weight:700;font-size:var(--font-size-md)">Total Amount</td>
                ${quotation.quotes.map(q => `<td style="${q.totalAmount === lowestTotal ? 'color:var(--color-success-light);' : ''}font-weight:700;font-size:var(--font-size-md)">${Utils.currency(q.totalAmount)}</td>`).join('')}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  selectVendor(vendorId, vendorName) {
    Utils.toast(`${vendorName} selected. Purchase Order draft created.`, 'success');
    Utils.addActivity('approve', 'check_circle', AppData.currentUser?.name || 'User', 'selected vendor quotation from', vendorName);
  },

  requestRevision(vendorName) {
    Utils.toast(`Revision request sent to ${vendorName}`, 'info');
  }
};
