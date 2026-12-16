/**
 * Main UI Orchestrator preserving 1:1 Trakzee Today Activity UI & UX
 * while powering local live telemetry, Live Dashboard views, and /edit sandbox.
 */

import { escapeHtml, renderLiveDashboardWorkspace, renderSecondaryReportTab } from './charts.js';
import {
  openColumnSettingsModal,
  openCompareMetricsModal,
  openFilterDrawer,
  openNewReportCatalogModal,
  openPlaybackModal,
  openSchedulesDrawer,
  openStudioEditorDrawer,
  openVehicleEditorModal,
  openZioDrawer,
} from './modals.js';
import { BRANCH_META, COMPANIES } from './seed-data.js';
import { DashboardStore } from './store.js';
import { renderActivityTable, renderFooterPagination, updateActivityTableInPlace } from './table.js';
import { applyVehicleFilters, buildClientCsv } from './telemetry.js';

const store = new DashboardStore();
const modalRoot = document.getElementById('modal-root');
const railPopRoot = document.getElementById('rail-popover-root');
const editDockRoot = document.getElementById('floating-edit-dock');
const toastRoot = document.getElementById('toast-root');

let openPopover = null; // 'date' | 'company' | 'branch' | 'vehicle' | 'download' | 'dashboard-rail' | 'avatar'
let liveTimerId = null;

function showToast(title, subtitle = '') {
  const el = document.createElement('div');
  el.className = 'toast-item';
  el.innerHTML = `
    <span class="toast-check">✓</span>
    <div>
      <div style="font-weight:700">${escapeHtml(title)}</div>
      ${subtitle ? `<div class="txt-muted" style="margin-top:2px">${escapeHtml(subtitle)}</div>` : ''}
    </div>
  `;
  toastRoot.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

function applyThemeTokens() {
  const cfg = store.data.config;
  document.body.classList.toggle('dark-theme', cfg.themeMode === 'dark');
  document.documentElement.style.setProperty('--brand', cfg.accentColor || '#0089FF');
  document.documentElement.style.setProperty('--running-bar', cfg.accentColor || '#0089FF');
}

function startOrRestartLiveLoop() {
  if (liveTimerId) clearInterval(liveTimerId);
  const ms = Number(store.data.config.refreshIntervalMs || 3000);
  liveTimerId = setInterval(() => {
    store.tickLive();
  }, ms);
}

function renderChromeTabs() {
  const bar = document.getElementById('chrome-tabs-bar');
  const tabs = store.data.tabs;
  const favs = new Set(store.data.favorites || []);

  const cornerLeft = `<svg class="tab-corner left" viewBox="0 0 8 8"><path d="M 8 0 L 8 8 L 0 8 A 8 8 0 0 0 8 0 Z" fill="var(--surface)"/><path d="M 0 8 A 8 8 0 0 0 8 0" fill="none" stroke="var(--border)" stroke-width="1"/></svg>`;
  const cornerRight = `<svg class="tab-corner right" viewBox="0 0 8 8"><path d="M 0 0 L 0 8 L 8 8 A 8 8 0 0 1 0 0 Z" fill="var(--surface)"/><path d="M 8 8 A 8 8 0 0 1 0 0" fill="none" stroke="var(--border)" stroke-width="1"/></svg>`;

  const parts = [];
  tabs.forEach((t, idx) => {
    const isActive = store.activeTab === t.id;
    const isFav = favs.has(t.id);
    if (idx > 0 && !isActive && tabs[idx - 1].id !== store.activeTab) {
      parts.push(`<div class="tab-divider"></div>`);
    }
    parts.push(`
      <div class="chrome-tab ${isActive ? 'active' : ''}" data-tab-id="${escapeHtml(t.id)}">
        ${isActive ? cornerLeft + cornerRight : ''}
        <button class="tab-star-btn ${isFav ? 'fav' : ''}" data-fav-tab="${escapeHtml(t.id)}" title="Favorite report">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        </button>
        <span>${escapeHtml(t.label)}</span>
        <button class="tab-close-btn" data-close-tab="${escapeHtml(t.id)}" title="Close tab">×</button>
      </div>
    `);
  });

  parts.push(`<button class="tab-new-btn" id="btn-new-tab">+ New</button>`);
  bar.innerHTML = parts.join('');

  bar.querySelectorAll('.chrome-tab').forEach((el) => {
    el.onclick = () => store.setActiveTab(el.dataset.tabId);
  });
  bar.querySelectorAll('[data-fav-tab]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      store.toggleFavoriteTab(btn.dataset.favTab);
    };
  });
  bar.querySelectorAll('[data-close-tab]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      store.closeTab(btn.dataset.closeTab);
    };
  });
  bar.querySelector('#btn-new-tab').onclick = () =>
    openNewReportCatalogModal(modalRoot, store, showToast);
}

function renderToolbar() {
  const f = store.filters;
  const companyVal = f.companies.length === 0 ? 'All' : `${f.companies.length} selected`;
  const branchVal = f.branches.length === 0 ? 'All' : `${f.branches.length} selected`;
  const vehicleVal = f.vehicleIds.length === 0 ? 'All' : `${f.vehicleIds.length} selected`;
  const chev = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

  const toolbarRow = document.getElementById('toolbar-row');
  toolbarRow.innerHTML = `
    <div class="toolbar-left">
      <div class="filter-pill-wrap">
        <button class="tb-inline-btn" id="btn-date-pop">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          <span class="tb-bold-val">${escapeHtml(f.datePreset)}</span>
          ${chev}
        </button>
        ${openPopover === 'date' ? renderDatePopover(f.datePreset) : ''}
      </div>
      <div class="toolbar-v-sep"></div>
      <div class="filter-pill-wrap">
        <button class="tb-inline-btn" id="btn-company-pop">
          <span class="tb-muted-lbl">Company:</span>
          <span class="tb-bold-val">${escapeHtml(companyVal)}</span>
          ${chev}
        </button>
        ${openPopover === 'company' ? renderMultiPopover('company', COMPANIES, f.companies) : ''}
      </div>
      <div class="toolbar-v-sep"></div>
      <div class="filter-pill-wrap">
        <button class="tb-inline-btn" id="btn-branch-pop">
          <span class="tb-muted-lbl">Branch:</span>
          <span class="tb-bold-val">${escapeHtml(branchVal)}</span>
          ${chev}
        </button>
        ${openPopover === 'branch' ? renderMultiPopover('branch', BRANCH_META.map((b) => b.name), f.branches) : ''}
      </div>
      <div class="toolbar-v-sep"></div>
      <div class="filter-pill-wrap">
        <button class="tb-inline-btn" id="btn-vehicle-pop">
          <span class="tb-muted-lbl">Vehicle:</span>
          <span class="tb-bold-val">${escapeHtml(vehicleVal)}</span>
          ${chev}
        </button>
        ${openPopover === 'vehicle' ? renderVehiclePopover(store.data.vehicles, f.vehicleIds) : ''}
      </div>
      <button class="tb-outline-btn" id="btn-open-filter-drawer">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/></svg>
        <span>Filter</span>
      </button>
    </div>

    <div class="toolbar-right">
      <div class="search-combo">
        <select id="search-field-select" aria-label="Search scope">
          <option value="all" ${f.searchField === 'all' ? 'selected' : ''}>All</option>
          <option value="vehicleNo" ${f.searchField === 'vehicleNo' ? 'selected' : ''}>Vehicle No</option>
          <option value="employeeNo" ${f.searchField === 'employeeNo' ? 'selected' : ''}>Employee No</option>
          <option value="imei" ${f.searchField === 'imei' ? 'selected' : ''}>IMEI No</option>
          <option value="startLocation" ${f.searchField === 'startLocation' ? 'selected' : ''}>Start Location</option>
          <option value="endLocation" ${f.searchField === 'endLocation' ? 'selected' : ''}>End Location</option>
        </select>
        <div class="search-combo-input-wrap">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="toolbar-search-input" type="search" placeholder="Search in all fields..." value="${escapeHtml(f.search)}" />
        </div>
      </div>

      <button class="tb-icon-btn" id="btn-schedule-drawer" title="Schedule report">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/></svg>
      </button>
      <button class="tb-icon-btn" id="btn-column-settings" title="Column Settings">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
      </button>
    </div>
  `;

  bindToolbarEvents(toolbarRow);
}

function renderDatePopover(current) {
  const presets = [
    '02/09/2026 12:00 AM - 02/09/2026 11:59 PM',
    '01/09/2026 12:00 AM - 01/09/2026 11:59 PM',
    'Last 7 Days (27/08/2026 - 02/09/2026)',
  ];
  return `<div class="popover-menu">
    ${presets.map((p) => `<label class="popover-option"><input type="radio" name="date-opt" value="${escapeHtml(p)}" ${current === p ? 'checked' : ''} /> ${escapeHtml(p)}</label>`).join('')}
  </div>`;
}

function renderMultiPopover(kind, items, selected) {
  return `<div class="popover-menu">
    <div style="display:flex;justify-content:space-between;margin-bottom:6px">
      <button class="ghost-btn-sm pop-select-all" data-kind="${kind}">Select All</button>
      <button class="ghost-btn-sm pop-clear" data-kind="${kind}">Clear</button>
    </div>
    ${items.map((item) => `<label class="popover-option"><input type="checkbox" class="pop-chk" data-kind="${kind}" value="${escapeHtml(item)}" ${selected.includes(item) ? 'checked' : ''} /><span>${escapeHtml(item)}</span></label>`).join('')}
  </div>`;
}

function renderVehiclePopover(vehicles, selected) {
  return `<div class="popover-menu">
    <div style="display:flex;justify-content:space-between;margin-bottom:6px">
      <button class="ghost-btn-sm pop-clear" data-kind="vehicle">All (${vehicles.length})</button>
    </div>
    ${vehicles.map((v) => `<label class="popover-option"><input type="checkbox" class="pop-chk" data-kind="vehicle" value="${escapeHtml(v.id)}" ${selected.includes(v.id) ? 'checked' : ''} /><span><strong>${escapeHtml(v.vehicleNo)}</strong> <span class="txt-muted">${escapeHtml(v.employeeNo)}</span></span></label>`).join('')}
  </div>`;
}

function bindToolbarEvents(toolbar) {
  const togglePop = (name) => {
    openPopover = openPopover === name ? null : name;
    render();
  };

  toolbar.querySelector('#btn-date-pop').onclick = (e) => {
    e.stopPropagation();
    togglePop('date');
  };
  toolbar.querySelector('#btn-company-pop').onclick = (e) => {
    e.stopPropagation();
    togglePop('company');
  };
  toolbar.querySelector('#btn-branch-pop').onclick = (e) => {
    e.stopPropagation();
    togglePop('branch');
  };
  toolbar.querySelector('#btn-vehicle-pop').onclick = (e) => {
    e.stopPropagation();
    togglePop('vehicle');
  };

  toolbar.querySelectorAll('.popover-menu').forEach((menu) => {
    menu.onclick = (e) => e.stopPropagation();
  });
  toolbar.querySelectorAll('input[name="date-opt"]').forEach((r) => {
    r.onchange = () => {
      openPopover = null;
      store.updateFilters({ datePreset: r.value });
    };
  });
  toolbar.querySelectorAll('.pop-chk').forEach((cb) => {
    cb.onchange = () => {
      const kind = cb.dataset.kind;
      const key = kind === 'company' ? 'companies' : kind === 'branch' ? 'branches' : 'vehicleIds';
      const set = new Set(store.filters[key]);
      if (cb.checked) set.add(cb.value);
      else set.delete(cb.value);
      store.updateFilters({ [key]: [...set] });
    };
  });
  toolbar.querySelectorAll('.pop-select-all').forEach((btn) => {
    btn.onclick = () => {
      if (btn.dataset.kind === 'company') store.updateFilters({ companies: [...COMPANIES] });
      if (btn.dataset.kind === 'branch') store.updateFilters({ branches: BRANCH_META.map((b) => b.name) });
    };
  });
  toolbar.querySelectorAll('.pop-clear').forEach((btn) => {
    btn.onclick = () => {
      const kind = btn.dataset.kind;
      const key = kind === 'company' ? 'companies' : kind === 'branch' ? 'branches' : 'vehicleIds';
      store.updateFilters({ [key]: [] });
    };
  });

  toolbar.querySelector('#search-field-select').onchange = (e) => {
    store.updateFilters({ searchField: e.target.value });
  };
  toolbar.querySelector('#toolbar-search-input').oninput = (e) => {
    store.updateFilters({ search: e.target.value });
  };
  toolbar.querySelector('#btn-open-filter-drawer').onclick = () =>
    openFilterDrawer(modalRoot, store, showToast);
  toolbar.querySelector('#btn-schedule-drawer').onclick = () =>
    openSchedulesDrawer(modalRoot, store, showToast);
  toolbar.querySelector('#btn-column-settings').onclick = () =>
    openColumnSettingsModal(modalRoot, store, showToast);
}

function renderWorkspaceContentAndFooter(filteredVehicles) {
  const contentEl = document.getElementById('workspace-content');
  const footerEl = document.getElementById('workspace-footer');

  if (store.activeTab === 'today-activity') {
    contentEl.innerHTML = renderActivityTable(filteredVehicles, store);
    footerEl.classList.remove('hidden');
    footerEl.innerHTML = renderFooterPagination(filteredVehicles, store, openPopover === 'download');
  } else if (store.activeTab === 'live-dashboard') {
    contentEl.innerHTML = renderLiveDashboardWorkspace(
      filteredVehicles,
      store.data.alerts,
      store.data.config,
      store.filters
    );
    footerEl.classList.add('hidden');
  } else {
    contentEl.innerHTML = renderSecondaryReportTab(store.activeTab, filteredVehicles, store.data.config);
    footerEl.classList.remove('hidden');
    footerEl.innerHTML = renderFooterPagination(filteredVehicles, store, openPopover === 'download');
  }

  bindContentAndFooterEvents(contentEl, footerEl, filteredVehicles);
}

function bindContentAndFooterEvents(contentEl, footerEl, filteredVehicles) {
  contentEl.querySelectorAll('[data-expand-id]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      store.toggleExpandVehicle(btn.dataset.expandId);
    };
  });

  contentEl.querySelectorAll('th[data-sort-key]').forEach((th) => {
    if (!th.dataset.sortKey) return;
    th.onclick = () => store.toggleSort(th.dataset.sortKey);
  });

  const cmpBtn = contentEl.querySelector('#compare-metrics-btn');
  if (cmpBtn) {
    cmpBtn.onclick = (e) => {
      e.stopPropagation();
      openCompareMetricsModal(modalRoot, store, showToast);
    };
  }

  contentEl.querySelectorAll('[data-playback-id]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const veh = store.data.vehicles.find((v) => v.id === btn.dataset.playbackId);
      if (veh) {
        btn.classList.add('active');
        showToast('Playback started', `${veh.vehicleNo} · ${veh.startLocation} → ${veh.endLocation}`);
        openPlaybackModal(modalRoot, store, veh.id);
      }
    };
  });

  // In /edit mode, clicking any row opens the Vehicle Row Editor without altering table UI
  contentEl.querySelectorAll('tr.data-row[data-row-vehicle]').forEach((tr) => {
    tr.onclick = () => {
      if (!store.isEditMode) return;
      const veh = store.data.vehicles.find((v) => v.id === tr.dataset.rowVehicle);
      if (veh) openVehicleEditorModal(modalRoot, store, veh, showToast);
    };
  });

  // Live Dashboard filters
  contentEl.querySelectorAll('[data-status-filter]').forEach((el) => {
    el.onclick = () => store.updateFilters({ status: el.dataset.statusFilter });
  });
  contentEl.querySelectorAll('[data-branch-filter]').forEach((el) => {
    el.onclick = () => {
      const b = el.dataset.branchFilter;
      store.updateFilters({ branches: store.filters.branches.includes(b) ? [] : [b] });
    };
  });

  // Footer pagination & download
  footerEl.querySelectorAll('[data-page]').forEach((btn) => {
    btn.onclick = () => {
      store.pagination.page = Number(btn.dataset.page);
      render();
    };
  });
  const pgSelect = footerEl.querySelector('#page-size-select');
  if (pgSelect) {
    pgSelect.onchange = () => {
      store.pagination.pageSize = Number(pgSelect.value);
      store.pagination.page = 1;
      render();
    };
  }
  const resetBtn = footerEl.querySelector('#footer-reset-btn');
  if (resetBtn) {
    resetBtn.onclick = () => {
      store.resetFilters();
      showToast('Filters reset');
    };
  }
  const dlBtn = footerEl.querySelector('#footer-download-btn');
  if (dlBtn) {
    dlBtn.onclick = (e) => {
      e.stopPropagation();
      openPopover = openPopover === 'download' ? null : 'download';
      render();
    };
  }
  const dlPop = footerEl.querySelector('#download-options-popover');
  if (dlPop) {
    dlPop.onclick = (e) => e.stopPropagation();
    dlPop.querySelector('#dl-csv-btn').onclick = async () => {
      const scope = dlPop.querySelector('input[name="dl-scope"]:checked')?.value || 'summary';
      await downloadCsv(filteredVehicles, scope === 'details');
      openPopover = null;
      render();
    };
    dlPop.querySelector('#dl-json-btn').onclick = () => {
      const blob = new Blob([JSON.stringify(filteredVehicles, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'trakzee_today_activity_local.json';
      a.click();
      openPopover = null;
      render();
      showToast('Exported JSON snapshot');
    };
  }
}

async function downloadCsv(vehicles, includeDetails) {
  let blob = null;
  if (store._isLocalServer()) {
    try {
      const res = await fetch('/api/export/csv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicles,
          includeDetails,
          distanceUnit: store.data.config.distanceUnit,
        }),
      });
      if (res.ok) blob = await res.blob();
    } catch {
      // Fallback to client-side CSV builder below
    }
  }
  if (!blob) {
    const csvText = buildClientCsv(vehicles, includeDetails, store.data.config.distanceUnit);
    blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'trakzee_today_activity_live.csv';
  a.click();
  showToast('Downloaded CSV report');
}

function renderPopoversAndDock(filteredVehicles) {
  // Dashboard rail dark-navy popover (matches Trakzee Dashboard click)
  if (openPopover === 'dashboard-rail') {
    railPopRoot.innerHTML = `
      <div class="rail-dark-popover" id="rail-dash-pop">
        <div style="font-size:11px;color:#94A3B8;padding:4px 8px 8px">Dashboards (4 Options)</div>
        <button class="dark-pop-item" data-dash-pick="live-dashboard"><span>Fleet Overview (Live)</span><span>→</span></button>
        <button class="dark-pop-item" data-dash-pick="temperature"><span>Temperature Dashboard</span><span>→</span></button>
        <button class="dark-pop-item" data-dash-pick="fuel-economy"><span>Fuel Dashboard</span><span>→</span></button>
        <button class="dark-pop-item" data-dash-pick="today-activity"><span>Today Activity Report</span><span>→</span></button>
      </div>
    `;
    const pop = railPopRoot.querySelector('#rail-dash-pop');
    pop.onclick = (e) => e.stopPropagation();
    pop.querySelectorAll('[data-dash-pick]').forEach((btn) => {
      btn.onclick = () => {
        store.setActiveTab(btn.dataset.dashPick);
        openPopover = null;
        render();
      };
    });
  } else {
    railPopRoot.innerHTML = '';
  }

  // Avatar dark-navy popover
  const avatarPop = document.getElementById('avatar-menu-popover');
  if (openPopover === 'avatar') {
    avatarPop.classList.remove('hidden');
    avatarPop.innerHTML = `
      <div style="padding:6px 10px;border-bottom:1px solid rgba(255,255,255,0.1);margin-bottom:4px">
        <div style="font-weight:700">VK · Local Isolated Copy</div>
        <div style="font-size:11px;color:#94A3B8">Edits never affect trakzee-2-0.vercel.app</div>
      </div>
      <button class="dark-pop-item" id="av-toggle-edit"><span>${store.isEditMode ? 'Exit Edit Mode' : 'Open Edit Mode (/edit)'}</span><span>✎</span></button>
      <button class="dark-pop-item" id="av-toggle-live"><span>Live Updates: ${store.liveEnabled ? 'ON' : 'PAUSED'}</span><span>●</span></button>
      <button class="dark-pop-item" id="av-open-studio"><span>Sandbox Edit Studio</span><span>⚙</span></button>
      <button class="dark-pop-item" id="av-reset-base"><span>Reset to Baseline</span><span>↺</span></button>
    `;
    avatarPop.onclick = (e) => e.stopPropagation();
    avatarPop.querySelector('#av-toggle-edit').onclick = () => {
      openPopover = null;
      store.setEditMode(!store.isEditMode);
    };
    avatarPop.querySelector('#av-toggle-live').onclick = async () => {
      openPopover = null;
      await store.updateConfig({ liveEnabled: !store.liveEnabled });
      showToast(store.liveEnabled ? 'Live telemetry enabled' : 'Live telemetry paused');
    };
    avatarPop.querySelector('#av-open-studio').onclick = () => {
      openPopover = null;
      openStudioEditorDrawer(modalRoot, store, showToast, startOrRestartLiveLoop);
    };
    avatarPop.querySelector('#av-reset-base').onclick = async () => {
      openPopover = null;
      await store.resetToBaseline();
      showToast('Restored clean baseline');
    };
  } else {
    avatarPop.classList.add('hidden');
  }

  // Non-intrusive floating Edit Dock (ONLY shown when user is on /edit)
  if (store.isEditMode) {
    editDockRoot.innerHTML = `
      <div class="floating-edit-dock">
        <span>✎ <strong>Edit Mode</strong> · Click any row to edit</span>
        <button class="dock-btn primary" id="dock-add-btn">+ Add Vehicle</button>
        <button class="dock-btn" id="dock-studio-btn">Studio</button>
        <button class="dock-btn" id="dock-done-btn">Done</button>
      </div>
    `;
    editDockRoot.querySelector('#dock-add-btn').onclick = () =>
      openVehicleEditorModal(modalRoot, store, null, showToast);
    editDockRoot.querySelector('#dock-studio-btn').onclick = () =>
      openStudioEditorDrawer(modalRoot, store, showToast, startOrRestartLiveLoop);
    editDockRoot.querySelector('#dock-done-btn').onclick = () => store.setEditMode(false);
  } else {
    editDockRoot.innerHTML = '';
  }

  // Top Header badge & handlers
  document.getElementById('header-alert-badge').textContent = String(store.data.alerts.length);
  document.getElementById('header-download-btn').onclick = () => downloadCsv(filteredVehicles, false);
  document.getElementById('header-support-btn').onclick = () =>
    showToast('Local Sandbox Active', 'URL edits stay strictly on this machine.');
  document.getElementById('ask-zio-btn').onclick = () =>
    openZioDrawer(modalRoot, filteredVehicles, store);
  document.getElementById('header-alerts-btn').onclick = () =>
    openZioDrawer(modalRoot, filteredVehicles, store);
}

function updateRailNavHighlight() {
  document.querySelectorAll('#rail-nav .rail-item').forEach((btn) => {
    const nav = btn.dataset.nav;
    const isActive =
      (nav === 'dashboard' && store.activeTab === 'live-dashboard') ||
      (nav === 'report' && store.activeTab !== 'live-dashboard');
    btn.classList.toggle('active', isActive);
  });
}

function render(source = 'ui') {
  const filteredVehicles = applyVehicleFilters(store.data.vehicles, store.filters);

  if (source === 'tick') {
    document.getElementById('header-alert-badge').textContent = String(store.data.alerts.length);
    if (store.activeTab === 'today-activity') {
      const contentEl = document.getElementById('workspace-content');
      if (contentEl && updateActivityTableInPlace(contentEl, filteredVehicles, store)) {
        return;
      }
    }
    if (store.activeTab !== 'live-dashboard') {
      return;
    }
  }

  const activeId = document.activeElement?.id;
  const selStart = document.activeElement?.selectionStart;
  const prevContent = document.getElementById('workspace-content');
  const savedLeft = prevContent ? prevContent.scrollLeft : 0;
  const savedTop = prevContent ? prevContent.scrollTop : 0;

  applyThemeTokens();
  updateRailNavHighlight();

  if (source !== 'tick') {
    renderChromeTabs();
    renderToolbar();
  }
  renderWorkspaceContentAndFooter(filteredVehicles);
  if (source !== 'tick') {
    renderPopoversAndDock(filteredVehicles);
  }

  const nextContent = document.getElementById('workspace-content');
  if (nextContent) {
    nextContent.scrollLeft = savedLeft;
    nextContent.scrollTop = savedTop;
  }

  if (activeId === 'toolbar-search-input' || activeId === 'global-search-input') {
    const el = document.getElementById(activeId);
    if (el) {
      el.focus();
      if (typeof selStart === 'number') el.setSelectionRange(selStart, selStart);
    }
  }
}

function bindStaticEvents() {
  document.getElementById('toggle-rail-btn').onclick = () => {
    store.sidebarExpanded = !store.sidebarExpanded;
    document.getElementById('left-rail').classList.toggle('expanded', store.sidebarExpanded);
    document.getElementById('rail-chevron').textContent = store.sidebarExpanded ? '[<]' : '[>]';
  };

  document.getElementById('global-search-input').oninput = (e) => {
    store.updateFilters({ search: e.target.value });
  };

  document.getElementById('avatar-menu-btn').onclick = (e) => {
    e.stopPropagation();
    openPopover = openPopover === 'avatar' ? null : 'avatar';
    render();
  };

  document.querySelectorAll('#rail-nav .rail-item').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const nav = btn.dataset.nav;
      if (nav === 'zio') {
        const filtered = applyVehicleFilters(store.data.vehicles, store.filters);
        openZioDrawer(modalRoot, filtered, store);
        return;
      }
      if (nav === 'favourites') {
        store.setActiveTab('today-activity');
        return;
      }
      if (nav === 'dashboard') {
        openPopover = openPopover === 'dashboard-rail' ? null : 'dashboard-rail';
        render();
        return;
      }
      if (nav === 'charts') {
        store.setActiveTab('live-dashboard');
        return;
      }
      if (nav === 'report') {
        store.setActiveTab('today-activity');
        return;
      }
      if (nav === 'setting') {
        openStudioEditorDrawer(modalRoot, store, showToast, startOrRestartLiveLoop);
        return;
      }
      if (nav === 'tracking') {
        store.setActiveTab('travel');
        return;
      }
      openNewReportCatalogModal(modalRoot, store, showToast);
    };
  });

  document.addEventListener('click', () => {
    if (openPopover) {
      openPopover = null;
      render();
    }
  });
}

async function bootstrap() {
  bindStaticEvents();
  store.subscribe((_, source) => render(source));
  await store.init();
  startOrRestartLiveLoop();
  render();
}

bootstrap();
