/**
 * 26-Column Today Activity Table matching Trakzee 2.0 layout, pinned columns,
 * grouped headers, ∑ summary row, and expandable trip details sub-table.
 */

import { escapeHtml } from './charts.js';
import {
  computeFleetSummary,
  formatCurrency,
  formatDistance,
  formatHMS,
  formatNumber,
} from './telemetry.js';

const PIN_SVG = `<svg class="pin-icon" width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 3a1 1 0 0 1 .707.293l4 4a1 1 0 0 1-.426 1.662l-2.675.764-2.885 2.885.595 3.571a1 1 0 0 1-1.693.86l-3.09-3.09-4.826 4.826a1 1 0 0 1-1.414-1.414l4.826-4.826-3.09-3.09a1 1 0 0 1 .86-1.693l3.571.595 2.885-2.885.764-2.675A1 1 0 0 1 16 3z"/></svg>`;
const PLAY_SVG = `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
const SLIDERS_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/></svg>`;
const CHEVRON_RIGHT = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`;
const CHEVRON_DOWN = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

export function sortVehicles(vehicles, sort) {
  const { key, dir } = sort;
  const mult = dir === 'asc' ? 1 : -1;
  return [...vehicles].sort((a, b) => {
    const va = a[key];
    const vb = b[key];
    if (typeof va === 'number' && typeof vb === 'number') {
      return (va - vb) * mult;
    }
    const cmp = String(va ?? '').localeCompare(String(vb ?? '')) * mult;
    if (cmp !== 0) return cmp;
    return String(a.employeeNo ?? '').localeCompare(String(b.employeeNo ?? ''));
  });
}

function renderCellContent(colKey, v, config) {
  const unit = config.distanceUnit || 'km';
  const cur = config.currencySymbol || '₹';

  switch (colKey) {
    case 'vehicleNo':
      return `<strong style="color:var(--text-primary);font-weight:700">${escapeHtml(v.vehicleNo)}</strong>`;
    case 'employeeNo':
      return `<span>${escapeHtml(v.employeeNo)}</span>`;
    case 'imei':
      return `<span class="txt-muted">${escapeHtml(v.imei)}</span>`;
    case 'startLocation':
      return `<strong style="font-weight:600">${escapeHtml(v.startLocation)}</strong>`;
    case 'startOdometer':
      return `<div class="num-right mono">${formatNumber(v.startOdometer)}</div>`;
    case 'firstIgnitionOn':
      return `<span class="txt-muted">${escapeHtml(v.firstIgnitionOn)}</span>`;
    case 'distanceKm':
      return `<div class="num-right mono txt-distance">${formatDistance(v.distanceKm, unit)}</div>`;
    case 'compareBar': {
      const leftKey = config.compareLeft || 'runningSec';
      const rightKey = config.compareRight || 'stopSec';
      const lVal = Number(v[leftKey] || 0);
      const rVal = Number(v[rightKey] || 0);
      const total = Math.max(1, lVal + rVal);
      const lPct = Math.round((lVal / total) * 100);
      const rPct = 100 - lPct;
      return `
        <div class="compare-bar-track" title="${leftKey}: ${formatHMS(lVal)} (${lPct}%) | ${rightKey}: ${formatHMS(rVal)} (${rPct}%)">
          <div style="width:${lPct}%;background:var(--running-bar)"></div>
          <div style="width:${rPct}%;background:var(--stop-bar)"></div>
        </div>
      `;
    }
    case 'runningSec':
      return `<span class="mono txt-running">${formatHMS(v.runningSec)}</span>`;
    case 'idleSec':
      return `<span class="mono txt-idle">${formatHMS(v.idleSec)}</span>`;
    case 'stopSec':
      return `<span class="mono txt-stop">${formatHMS(v.stopSec)}</span>`;
    case 'inactiveSec':
      return `<span class="mono txt-muted">${formatHMS(v.inactiveSec)}</span>`;
    case 'durationSec':
      return `<span class="mono">${formatHMS(v.durationSec)}</span>`;
    case 'workDurationSec':
      return `<span class="mono">${formatHMS(v.workDurationSec)}</span>`;
    case 'workingDays':
      return `<div class="num-right mono">${v.workingDays}</div>`;
    case 'maxStoppageSec':
      return `<span class="mono">${formatHMS(v.maxStoppageSec)}</span>`;
    case 'idleCount':
      return `<div class="num-right mono">${v.idleCount}</div>`;
    case 'avgSpeed':
      return `<div class="num-right mono">${v.avgSpeed}</div>`;
    case 'maxSpeed':
      return `<div class="num-right mono">${v.maxSpeed}</div>`;
    case 'costDistance':
      return `<div class="num-right mono">${formatCurrency(v.costDistance, cur)}</div>`;
    case 'costDuration':
      return `<div class="num-right mono">${formatCurrency(v.costDuration, cur)}</div>`;
    case 'overSpeedCount':
      return `<span class="txt-muted">${v.overSpeedCount} times</span>`;
    case 'alertsCount': {
      const padded = String(v.alertsCount).padStart(2, '0');
      return `<div class="num-right"><span class="alert-pill ${v.alertsCount > 0 ? 'danger' : 'muted'} mono">${padded}</span></div>`;
    }
    case 'endOdometer':
      return `<div class="num-right mono">${formatNumber(v.endOdometer)}</div>`;
    case 'lastIgnitionOff':
      return `<span class="txt-muted">${escapeHtml(v.lastIgnitionOff)}</span>`;
    case 'endLocation':
      return escapeHtml(v.endLocation);
    case 'playback':
      return `<button class="play-btn" data-playback-id="${escapeHtml(v.id)}" title="Play trip playback">${PLAY_SVG}</button>`;
    default:
      return '';
  }
}

function renderTotalCell(colKey, summary, config) {
  const unit = config.distanceUnit || 'km';
  const cur = config.currencySymbol || '₹';

  switch (colKey) {
    case 'distanceKm':
      return `<div class="num-right mono txt-distance">${formatDistance(summary.totalDistanceKm, unit)}</div>`;
    case 'compareBar': {
      const lKey = config.compareLeft || 'runningSec';
      const rKey = config.compareRight || 'stopSec';
      const mapTotal = {
        runningSec: summary.totalRunningSec,
        idleSec: summary.totalIdleSec,
        stopSec: summary.totalStopSec,
        inactiveSec: summary.totalInactiveSec,
      };
      const l = mapTotal[lKey] || 0;
      const r = mapTotal[rKey] || 0;
      const t = Math.max(1, l + r);
      const lp = Math.round((l / t) * 100);
      return `<div class="compare-bar-track"><div style="width:${lp}%;background:var(--running-bar)"></div><div style="width:${100 - lp}%;background:var(--stop-bar)"></div></div>`;
    }
    case 'runningSec':
      return `<span class="mono txt-running">${formatHMS(summary.totalRunningSec)}</span>`;
    case 'idleSec':
      return `<span class="mono txt-idle">${formatHMS(summary.totalIdleSec)}</span>`;
    case 'stopSec':
      return `<span class="mono txt-stop">${formatHMS(summary.totalStopSec)}</span>`;
    case 'inactiveSec':
      return `<span class="mono txt-muted">${formatHMS(summary.totalInactiveSec)}</span>`;
    case 'durationSec':
      return `<span class="mono">${formatHMS(summary.totalDurationSec)}</span>`;
    case 'workDurationSec':
      return `<span class="mono">${formatHMS(summary.totalWorkDurationSec)}</span>`;
    case 'workingDays':
      return `<div class="num-right mono">${summary.totalWorkingDays.toFixed(1)}</div>`;
    case 'maxStoppageSec':
      return `<span class="mono">${formatHMS(summary.maxStoppageSec)}</span>`;
    case 'idleCount':
      return `<div class="num-right mono">${summary.totalIdleCount.toFixed(1)}</div>`;
    case 'avgSpeed':
      return `<div class="num-right mono">${summary.avgSpeed}</div>`;
    case 'maxSpeed':
      return `<div class="num-right mono">${summary.maxSpeed}</div>`;
    case 'costDistance':
      return `<div class="num-right mono">${formatCurrency(summary.totalCostDistance, cur)}</div>`;
    case 'costDuration':
      return `<div class="num-right mono">${formatCurrency(summary.totalCostDuration, cur)}</div>`;
    case 'alertsCount':
      return `<div class="num-right mono">${summary.totalAlerts}</div>`;
    default:
      return `<span class="txt-muted">-</span>`;
  }
}

function renderSubTripsTable(v, config) {
  const unit = config.distanceUnit || 'km';
  const trips = v.trips || [];
  if (trips.length === 0) {
    return `<div class="txt-muted">No recorded trip segments for ${escapeHtml(v.vehicleNo)} today.</div>`;
  }

  const rows = trips
    .map(
      (t) => `
      <tr>
        <td class="mono">${escapeHtml(t.date)}</td>
        <td class="mono">${escapeHtml(t.firstIgnition)}</td>
        <td>${escapeHtml(t.startLocation)}</td>
        <td class="mono txt-distance">${formatDistance(t.distanceKm, unit)}</td>
        <td class="mono txt-running">${formatHMS(t.runningSec)}</td>
        <td class="mono txt-idle">${formatHMS(t.idleSec)}</td>
        <td class="mono txt-stop">${formatHMS(t.stopSec)}</td>
        <td><span class="alert-pill ${t.alerts > 0 ? 'danger' : 'muted'} mono">${t.alerts}</span></td>
        <td class="mono">${escapeHtml(t.lastIgnition)}</td>
        <td>${escapeHtml(t.endLocation)}</td>
        <td><button class="play-btn" data-playback-id="${escapeHtml(v.id)}" title="Play segment">${PLAY_SVG}</button></td>
      </tr>`
    )
    .join('');

  return `
    <table class="sub-trips-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>First Ignition</th>
          <th>Start Location</th>
          <th>Distance (${escapeHtml(unit)})</th>
          <th>Running</th>
          <th>Idle</th>
          <th>Stop</th>
          <th>Alerts</th>
          <th>Last Ignition</th>
          <th>End Location</th>
          <th>Playback</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

export function renderActivityTable(filteredVehicles, store) {
  const visibleCols = store.data.columns.filter((c) => c.visible);
  const sorted = sortVehicles(filteredVehicles, store.sort);
  const totalRecords = sorted.length;
  const pageSize = store.pagination.pageSize;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const currentPage = Math.min(store.pagination.page, totalPages);
  const startIdx = (currentPage - 1) * pageSize;
  const pageRows = sorted.slice(startIdx, startIdx + pageSize);
  const summary = computeFleetSummary(filteredVehicles);
  const config = store.data.config;

  const topHeaderCells = [];
  const subHeaderCells = [];
  let hasGrouped = false;

  for (let i = 0; i < visibleCols.length; i++) {
    const col = visibleCols[i];
    if (col.group) {
      hasGrouped = true;
      let span = 1;
      while (i + span < visibleCols.length && visibleCols[i + span].group === col.group) {
        span += 1;
      }
      topHeaderCells.push(`<th colspan="${span}" class="grouped-th">${escapeHtml(col.group)}</th>`);
      for (let g = 0; g < span; g++) {
        const subCol = visibleCols[i + g];
        const arrow = store.sort.key === subCol.key ? `<span class="sort-blue">${store.sort.dir === 'asc' ? '↑' : '↓'}</span>` : '';
        subHeaderCells.push(
          `<th class="${subCol.sortable ? 'sortable' : ''}" data-sort-key="${escapeHtml(subCol.key)}">${escapeHtml(subCol.label)}${arrow}</th>`
        );
      }
      i += span - 1;
    } else {
      const stickyClass = col.key === 'vehicleNo' ? 'sticky-col-1' : col.key === 'employeeNo' ? 'sticky-col-2' : '';
      const pin = col.pinned ? PIN_SVG : '';
      const arrow = store.sort.key === col.key ? `<span class="sort-blue">${store.sort.dir === 'asc' ? '↑' : '↓'}</span>` : '';
      const compareBtn =
        col.key === 'compareBar'
          ? ` <button id="compare-metrics-btn" class="expand-btn" style="vertical-align:middle;margin-left:4px" title="Configure comparison metrics">${SLIDERS_SVG}</button>`
          : '';
      topHeaderCells.push(
        `<th rowspan="2" class="${stickyClass} ${col.sortable ? 'sortable' : ''}" data-sort-key="${col.sortable ? escapeHtml(col.key) : ''}">${escapeHtml(col.label)}${pin}${arrow}${compareBtn}</th>`
      );
    }
  }

  const totalCellsHtml = visibleCols
    .map((col) => {
      const stickyClass = col.key === 'vehicleNo' ? 'sticky-col-1' : col.key === 'employeeNo' ? 'sticky-col-2' : '';
      return `<td class="${stickyClass}" data-total-cell="${escapeHtml(col.key)}">${renderTotalCell(col.key, summary, config)}</td>`;
    })
    .join('');

  const rowsHtml = pageRows
    .map((v) => {
      const isExpanded = store.expandedVehicleIds.has(v.id);
      const cells = visibleCols
        .map((col) => {
          const stickyClass = col.key === 'vehicleNo' ? 'sticky-col-1' : col.key === 'employeeNo' ? 'sticky-col-2' : '';
          return `<td class="${stickyClass}" data-cell-key="${escapeHtml(col.key)}">${renderCellContent(col.key, v, config)}</td>`;
        })
        .join('');

      const detailRow = isExpanded
        ? `<tr class="detail-row"><td colspan="${visibleCols.length + 1}">${renderSubTripsTable(v, config)}</td></tr>`
        : '';

      return `
        <tr class="data-row" data-row-vehicle="${escapeHtml(v.id)}" title="${store.isEditMode ? 'Click row to edit in local sandbox' : ''}">
          <td class="sticky-col-0">
            <button class="expand-btn" data-expand-id="${escapeHtml(v.id)}" title="Expand trips">${isExpanded ? CHEVRON_DOWN : CHEVRON_RIGHT}</button>
          </td>
          ${cells}
        </tr>
        ${detailRow}
      `;
    })
    .join('');

  return `
    <table class="activity-table">
      <thead>
        <tr class="header-row-1">
          <th rowspan="2" class="sticky-col-0">#</th>
          ${topHeaderCells.join('')}
        </tr>
        ${hasGrouped ? `<tr class="sub-header">${subHeaderCells.join('')}</tr>` : ''}
        <tr class="totals-row">
          <td class="sticky-col-0"><strong>∑</strong></td>
          ${totalCellsHtml}
        </tr>
      </thead>
      <tbody>
        ${rowsHtml || `<tr><td colspan="${visibleCols.length + 1}" style="text-align:center;padding:28px;color:var(--text-muted)">No vehicles match current filters.</td></tr>`}
      </tbody>
    </table>
  `;
}

const LIVE_TICK_CELL_KEYS = new Set([
  'distanceKm',
  'compareBar',
  'runningSec',
  'idleSec',
  'stopSec',
  'inactiveSec',
  'durationSec',
  'maxSpeed',
  'costDistance',
  'costDuration',
  'overSpeedCount',
  'alertsCount',
  'endOdometer',
]);

export function updateActivityTableInPlace(containerEl, filteredVehicles, store) {
  const table = containerEl.querySelector('table.activity-table');
  if (!table) return false;

  const summary = computeFleetSummary(filteredVehicles);
  const config = store.data.config;
  const byId = new Map(filteredVehicles.map((v) => [v.id, v]));

  table.querySelectorAll('tr.totals-row td[data-total-cell]').forEach((td) => {
    const key = td.dataset.totalCell;
    if (LIVE_TICK_CELL_KEYS.has(key)) {
      td.innerHTML = renderTotalCell(key, summary, config);
    }
  });

  table.querySelectorAll('tr.data-row[data-row-vehicle]').forEach((tr) => {
    const v = byId.get(tr.dataset.rowVehicle);
    if (!v) return;
    tr.querySelectorAll('td[data-cell-key]').forEach((td) => {
      const key = td.dataset.cellKey;
      if (LIVE_TICK_CELL_KEYS.has(key)) {
        td.innerHTML = renderCellContent(key, v, config);
      }
    });
  });

  return true;
}

export function renderFooterPagination(filteredVehicles, store, showDownloadPopover) {
  const totalRecords = filteredVehicles.length;
  const pageSize = store.pagination.pageSize;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const currentPage = Math.min(store.pagination.page, totalPages);

  const pageBtns = [];
  for (let p = 1; p <= totalPages; p++) {
    pageBtns.push(
      `<button class="pg-num-btn ${p === currentPage ? 'active' : ''}" data-page="${p}">${p}</button>`
    );
  }

  return `
    <div class="footer-count tabular-nums">${totalRecords} records</div>
    <div class="pagination-controls">
      <button class="pg-link-btn" data-page="${Math.max(1, currentPage - 1)}" ${currentPage <= 1 ? 'disabled' : ''}>&lt; Prev</button>
      ${pageBtns.join('')}
      <button class="pg-link-btn" data-page="${Math.min(totalPages, currentPage + 1)}" ${currentPage >= totalPages ? 'disabled' : ''}>Next &gt;</button>
      <select id="page-size-select" class="page-size-select" aria-label="Rows per page">
        <option value="10" ${pageSize === 10 ? 'selected' : ''}>10 per page</option>
        <option value="20" ${pageSize === 20 ? 'selected' : ''}>20 per page</option>
        <option value="50" ${pageSize === 50 ? 'selected' : ''}>50 per page</option>
      </select>
    </div>
    <div class="footer-actions">
      <button id="footer-reset-btn" class="footer-btn">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
        <span>Reset</span>
      </button>
      <button id="footer-download-btn" class="footer-btn">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        <span>Download</span>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      ${
        showDownloadPopover
          ? `<div class="popover-menu up-right" id="download-options-popover">
              <div style="font-weight:700;margin-bottom:6px">Download Options</div>
              <label class="popover-option"><input type="radio" name="dl-scope" value="summary" checked /> Summary only</label>
              <label class="popover-option"><input type="radio" name="dl-scope" value="details" /> Summary + details</label>
              <div style="display:flex;gap:6px;margin-top:8px">
                <button class="footer-btn" id="dl-csv-btn">CSV</button>
                <button class="footer-btn" id="dl-json-btn">JSON</button>
              </div>
            </div>`
          : ''
      }
    </div>
  `;
}
