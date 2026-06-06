/* ============================================
   Activity Logs Page
   ============================================ */

const ActivityPage = {
  getFilteredActivities() {
    let logs = AppData.activityLog;
    if (AppData.currentUser?.role === 'vendor') {
      const vName = AppData.currentUser.name.toLowerCase();
      const vId = AppData.currentUser.vendorId?.toLowerCase();
      logs = logs.filter(a => {
        const userMatch = a.user.toLowerCase().includes(vName) || (vId && a.user.toLowerCase().includes(vId));
        const targetMatch = a.target.toLowerCase().includes(vName) || (vId && a.target.toLowerCase().includes(vId));
        return userMatch || targetMatch;
      });
    }
    return logs;
  },

  render() {
    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Activity Logs</h2>
          <p>Complete timeline of all procurement actions</p>
        </div>
        <button class="btn btn-secondary btn-sm" onclick="Utils.toast('Activity log exported','info')">
          <span class="material-icons-round">download</span>
          <span>Export Log</span>
        </button>
      </div>

      <div class="activity-filters">
        <select id="activity-type-filter" onchange="ActivityPage.filterLogs()">
          <option value="">All Types</option>
          <option value="create">Created</option>
          <option value="update">Updated</option>
          <option value="approve">Approved</option>
          <option value="reject">Rejected</option>
          <option value="email">Email / System</option>
        </select>
        <div class="input-icon-wrapper" style="flex:1;max-width:300px">
          <span class="material-icons-round input-icon">search</span>
          <input type="text" id="activity-search" placeholder="Search activity..." oninput="ActivityPage.filterLogs()" />
        </div>
      </div>

      <div class="card">
        <div id="activity-list">
          ${ActivityPage.renderActivities(ActivityPage.getFilteredActivities())}
        </div>
      </div>
    `;
  },

  renderActivities(activities) {
    if (activities.length === 0) {
      return `
        <div class="empty-state">
          <span class="material-icons-round">event_note</span>
          <h4>No activity found</h4>
          <p>Try adjusting your filters</p>
        </div>
      `;
    }

    // Group by date
    const grouped = {};
    activities.forEach(a => {
      const dateKey = a.time.split(' ')[0];
      if (!grouped[dateKey]) grouped[dateKey] = [];
      grouped[dateKey].push(a);
    });

    let html = '';
    Object.entries(grouped).forEach(([date, items]) => {
      html += `
        <div style="padding:var(--space-3) var(--space-4);background:var(--bg-elevated);font-size:var(--font-size-xs);color:var(--text-tertiary);font-weight:600;text-transform:uppercase;letter-spacing:0.5px;border-bottom:1px solid var(--border-subtle)">
          ${Utils.formatDate(date)}
        </div>
      `;
      items.forEach(a => {
        html += `
          <div class="activity-item">
            <div class="activity-icon-wrap ${a.type}">
              <span class="material-icons-round">${a.icon}</span>
            </div>
            <div class="activity-body">
              <p><strong>${a.user}</strong> ${a.action} <strong>${a.target}</strong></p>
            </div>
            <span class="activity-time">${a.time.split(' ')[1]}</span>
          </div>
        `;
      });
    });

    return html;
  },

  filterLogs() {
    const type = document.getElementById('activity-type-filter').value;
    const search = document.getElementById('activity-search').value.toLowerCase();
    const logs = ActivityPage.getFilteredActivities();

    let filtered = logs.filter(a => {
      const matchType = !type || a.type === type;
      const matchSearch = !search || a.user.toLowerCase().includes(search) || a.action.toLowerCase().includes(search) || a.target.toLowerCase().includes(search);
      return matchType && matchSearch;
    });

    document.getElementById('activity-list').innerHTML = ActivityPage.renderActivities(filtered);
  }
};
