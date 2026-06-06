/* ============================================
   Approval Workflow Page
   ============================================ */

const ApprovalPage = {
  render() {
    const pending = AppData.approvals.filter(a => a.status === 'pending');
    const processed = AppData.approvals.filter(a => a.status !== 'pending');

    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Approval Workflow</h2>
          <p>Review and manage pending approval requests</p>
        </div>
        <div style="display:flex;gap:var(--space-3)">
          <div style="background:var(--color-warning-bg);padding:var(--space-2) var(--space-4);border-radius:var(--radius-md);display:flex;align-items:center;gap:var(--space-2)">
            <span class="material-icons-round" style="color:var(--color-warning);font-size:18px">pending_actions</span>
            <span style="font-weight:600;color:var(--color-warning-light)">${pending.length} Pending</span>
          </div>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn active" onclick="ApprovalPage.switchTab('pending', this)">Pending (${pending.length})</button>
        <button class="tab-btn" onclick="ApprovalPage.switchTab('history', this)">History (${processed.length})</button>
      </div>

      <div id="approval-tab-content">
        ${ApprovalPage.renderPending(pending)}
      </div>
    `;
  },

  switchTab(tab, btn) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const container = document.getElementById('approval-tab-content');
    if (tab === 'pending') {
      container.innerHTML = ApprovalPage.renderPending(AppData.approvals.filter(a => a.status === 'pending'));
    } else {
      container.innerHTML = ApprovalPage.renderHistory(AppData.approvals.filter(a => a.status !== 'pending'));
    }
  },

  renderPending(items) {
    if (items.length === 0) {
      return `
        <div class="empty-state">
          <span class="material-icons-round">check_circle</span>
          <h4>All caught up!</h4>
          <p>No pending approvals at this time</p>
        </div>
      `;
    }

    return `
      <div class="stagger-in">
        ${items.map(a => `
          <div class="approval-card" id="approval-${a.id}">
            <div class="approval-card-header">
              <div>
                <div style="display:flex;align-items:center;gap:var(--space-2);margin-bottom:var(--space-1)">
                  <span class="status-badge pending">${a.type}</span>
                  <span style="font-size:var(--font-size-xs);color:var(--text-tertiary)">${a.reference}</span>
                </div>
                <h4>${a.title}</h4>
              </div>
              <span class="status-badge pending">Pending</span>
            </div>

            <div class="approval-meta">
              ${a.amount ? `
                <div class="approval-meta-item">
                  <span class="approval-meta-label">Amount</span>
                  <span class="approval-meta-value">${Utils.currency(a.amount)}</span>
                </div>
              ` : ''}
              <div class="approval-meta-item">
                <span class="approval-meta-label">Requested By</span>
                <span class="approval-meta-value">${a.requestedBy}</span>
              </div>
              <div class="approval-meta-item">
                <span class="approval-meta-label">Requested On</span>
                <span class="approval-meta-value">${Utils.formatDate(a.requestedAt)}</span>
              </div>
            </div>

            <!-- Status Timeline -->
            <div style="background:var(--bg-elevated);border-radius:var(--radius-md);padding:var(--space-4);margin-bottom:var(--space-4)">
              <div style="font-size:var(--font-size-xs);color:var(--text-tertiary);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:var(--space-3)">Workflow Progress</div>
              <div style="display:flex;align-items:center;gap:var(--space-2)">
                <div style="display:flex;align-items:center;gap:var(--space-1)">
                  <span class="material-icons-round" style="font-size:18px;color:var(--color-success)">check_circle</span>
                  <span style="font-size:var(--font-size-sm)">Submitted</span>
                </div>
                <div style="flex:1;height:2px;background:var(--color-success)"></div>
                <div style="display:flex;align-items:center;gap:var(--space-1)">
                  <span class="material-icons-round" style="font-size:18px;color:var(--color-warning)">radio_button_checked</span>
                  <span style="font-size:var(--font-size-sm);color:var(--color-warning)">Review</span>
                </div>
                <div style="flex:1;height:2px;background:var(--border-default)"></div>
                <div style="display:flex;align-items:center;gap:var(--space-1)">
                  <span class="material-icons-round" style="font-size:18px;color:var(--text-tertiary)">radio_button_unchecked</span>
                  <span style="font-size:var(--font-size-sm);color:var(--text-tertiary)">Approved</span>
                </div>
              </div>
            </div>

            <div class="approval-actions">
              <div class="form-group">
                <input type="text" id="remarks-${a.id}" placeholder="Add remarks (optional)..." />
              </div>
              <button class="btn btn-success btn-sm" onclick="ApprovalPage.approve('${a.id}')">
                <span class="material-icons-round">check</span>
                Approve
              </button>
              <button class="btn btn-danger btn-sm" onclick="ApprovalPage.reject('${a.id}')">
                <span class="material-icons-round">close</span>
                Reject
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  renderHistory(items) {
    return `
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Type</th>
              <th>Title</th>
              <th>Amount</th>
              <th>Requested By</th>
              <th>Date</th>
              <th>Status</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            ${items.map(a => `
              <tr>
                <td style="font-weight:600">${a.id}</td>
                <td><span class="status-badge ${a.status === 'approved' ? 'approved' : 'rejected'}" style="--before-display:none">${a.type}</span></td>
                <td>${a.title}</td>
                <td>${a.amount ? Utils.currency(a.amount) : '—'}</td>
                <td>${a.requestedBy}</td>
                <td>${Utils.formatDate(a.requestedAt)}</td>
                <td><span class="status-badge ${a.status}">${a.status}</span></td>
                <td style="font-size:var(--font-size-sm);color:var(--text-secondary);max-width:200px">${a.remarks || '—'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  approve(id) {
    const approval = AppData.approvals.find(a => a.id === id);
    if (!approval) return;

    const remarks = document.getElementById(`remarks-${id}`)?.value.trim() || 'Approved.';
    approval.status = 'approved';
    approval.remarks = remarks;

    Utils.addActivity('approve', 'check_circle', AppData.currentUser?.name || 'Manager', `approved ${approval.type}`, `${approval.reference} — ${approval.title}`);
    Utils.toast(`${approval.type} approved successfully`, 'success');

    // Update badge
    const badge = document.getElementById('approval-badge');
    const pendingCount = AppData.approvals.filter(a => a.status === 'pending').length;
    if (badge) badge.textContent = pendingCount;

    // Animate out
    const card = document.getElementById(`approval-${id}`);
    if (card) {
      card.style.transition = 'all 0.4s ease';
      card.style.opacity = '0';
      card.style.transform = 'translateX(30px)';
      setTimeout(() => {
        document.getElementById('page-content').innerHTML = ApprovalPage.render();
      }, 400);
    }
  },

  reject(id) {
    const approval = AppData.approvals.find(a => a.id === id);
    if (!approval) return;

    const remarks = document.getElementById(`remarks-${id}`)?.value.trim();
    if (!remarks) {
      Utils.toast('Please add remarks when rejecting', 'warning');
      document.getElementById(`remarks-${id}`).focus();
      return;
    }

    approval.status = 'rejected';
    approval.remarks = remarks;

    Utils.addActivity('reject', 'cancel', AppData.currentUser?.name || 'Manager', `rejected ${approval.type}`, `${approval.reference} — ${approval.title}`);
    Utils.toast(`${approval.type} rejected`, 'error');

    const badge = document.getElementById('approval-badge');
    const pendingCount = AppData.approvals.filter(a => a.status === 'pending').length;
    if (badge) badge.textContent = pendingCount;

    const card = document.getElementById(`approval-${id}`);
    if (card) {
      card.style.transition = 'all 0.4s ease';
      card.style.opacity = '0';
      card.style.transform = 'translateX(-30px)';
      setTimeout(() => {
        document.getElementById('page-content').innerHTML = ApprovalPage.render();
      }, 400);
    }
  }
};
