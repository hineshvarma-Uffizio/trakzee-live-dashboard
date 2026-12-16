/**
 * Pure SVG/HTML live visualizations for Dashboard / Charts / Other Report Tabs.
 */

import {
  aggregateByBranch,
  buildHourlyActivitySeries,
  computeFleetSummary,
  formatCurrency,
  formatDistance,
  formatHM,
} from './telemetry.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderLiveDashboardWorkspace(vehicles, alerts, config, filters) {
  const s = computeFleetSummary(vehicles);
  const branches = aggregateByBranch(vehicles);
  const series = buildHourlyActivitySeries(vehicles);
  const totalCount = Math.max(1, s.counts.total);

  // Donut
  const radius = 44;
  const circ = 2 * Math.PI * radius;
  let offset = 0;
  const donutItems = [
    { key: 'running', label: 'Running', count: s.counts.running, color: '#0089FF' },
    { key: 'idle', label: 'Idle', count: s.counts.idle, color: '#F59E0B' },
    { key: 'stop', label: 'Stop', count: s.counts.stop, color: '#FF7A00' },
    { key: 'inactive', label: 'Inactive', count: s.counts.inactive, color: '#94A3B8' },
  ];
  const circles = donutItems
    .map((item) => {
      const dash = (item.count / totalCount) * circ;
      const seg = `<circle cx="58" cy="58" r="${radius}" fill="transparent" stroke="${item.color}" stroke-width="15" stroke-dasharray="${dash} ${circ}" stroke-dashoffset="${-offset}" style="cursor:pointer" data-status-filter="${item.key}" />`;
      offset += dash;
      return seg;
    })
    .join('');

  const legendHtml = donutItems
    .map((item) => {
      const pct = Math.round((item.count / totalCount) * 100);
      return `<div class="legend-row" data-status-filter="${item.key}" style="${filters.status === item.key ? 'background:rgba(0,137,255,0.1);font-weight:700' : ''}">
        <span class="legend-left"><span class="dot" style="background:${item.color}"></span><span>${item.label}</span></span>
        <span class="tabular-nums"><strong>${item.count}</strong> <span class="txt-muted">(${pct}%)</span></span>
      </div>`;
    })
    .join('');

  // Branch bars
  const maxDist = Math.max(1, ...branches.map((b) => b.distanceKm));
  const branchBarsHtml = branches
    .map((b) => {
      const totalTime = Math.max(1, b.runningSec + b.stopSec);
      const runShare = Math.round((b.runningSec / totalTime) * 100);
      const widthPct = Math.max(6, Math.round((b.distanceKm / maxDist) * 100));
      return `<div class="branch-bar-row" data-branch-filter="${escapeHtml(b.branch)}">
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(b.branch)} (${b.count})</span>
        <div class="branch-bar-track">
          <div style="width:${(widthPct * runShare) / 100}%;background:var(--running-bar)"></div>
          <div style="width:${(widthPct * (100 - runShare)) / 100}%;background:var(--stop-bar)"></div>
        </div>
        <span class="tabular-nums" style="text-align:right;font-weight:600">${Math.round(b.distanceKm)} ${escapeHtml(config.distanceUnit)}</span>
      </div>`;
    })
    .join('');

  // Hourly curve
  const w = 360;
  const h = 155;
  const padX = 28;
  const padY = 18;
  const maxActive = Math.max(1, ...series.map((d) => d.activeVehicles));
  const maxSpeed = Math.max(1, ...series.map((d) => d.speed));
  const xAt = (i) => padX + (i / (series.length - 1)) * (w - padX * 2);
  const yA = (v) => h - padY - (v / maxActive) * (h - padY * 2);
  const yS = (v) => h - padY - (v / maxSpeed) * (h - padY * 2);
  const activePts = series.map((d, i) => `${xAt(i).toFixed(1)},${yA(d.activeVehicles).toFixed(1)}`).join(' ');
  const speedPts = series.map((d, i) => `${xAt(i).toFixed(1)},${yS(d.speed).toFixed(1)}`).join(' ');
  const areaPts = `${xAt(0).toFixed(1)},${h - padY} ${activePts} ${xAt(series.length - 1).toFixed(1)},${h - padY}`;

  // Live alerts + Top movers
  const alertRows = alerts
    .slice(0, 6)
    .map(
      (a) => `<div class="alert-stream-item">
        <div>
          <span class="alert-pill ${a.severity === 'critical' ? 'danger' : 'muted'}">${escapeHtml(a.type)}</span>
          <strong style="margin-left:6px">${escapeHtml(a.vehicleNo)}</strong>
          <div class="txt-muted" style="font-size:11px;margin-top:2px">${escapeHtml(a.message)}</div>
        </div>
        <button class="ghost-btn-sm" data-playback-id="${escapeHtml(a.vehicleId)}">Trace</button>
      </div>`
    )
    .join('');

  const seenPlates = new Set();
  const distinctLeaders = [];
  for (const v of [...vehicles].sort((a, b) => b.distanceKm - a.distanceKm)) {
    if (seenPlates.has(v.vehicleNo)) continue;
    seenPlates.add(v.vehicleNo);
    distinctLeaders.push(v);
    if (distinctLeaders.length >= 5) break;
  }

  const leaderRows = distinctLeaders
    .map(
      (v, idx) => `<div class="alert-stream-item">
        <div>
          <strong>#${idx + 1} ${escapeHtml(v.vehicleNo)}</strong> <span class="txt-muted">· ${escapeHtml(v.branch)}</span>
          <div class="txt-muted" style="font-size:11px">${escapeHtml(v.startLocation)} → ${escapeHtml(v.endLocation)} · ${v.currentSpeed} km/h</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="txt-distance tabular-nums">${formatDistance(v.distanceKm, config.distanceUnit)} ${escapeHtml(config.distanceUnit)}</span>
          <button class="play-btn" data-playback-id="${escapeHtml(v.id)}">▶</button>
        </div>
      </div>`
    )
    .join('');

  return `
    <div class="trakzee-dash-wrap">
      <div class="kpi-grid">
        <div class="kpi-card" data-status-filter="all">
          <div class="kpi-head"><span>FLEET AVAILABILITY</span></div>
          <div class="kpi-value tabular-nums">${s.counts.running} / ${s.counts.total}</div>
          <div class="kpi-sub"><span>${s.utilizationPct}% running</span><span>${s.counts.idle} idle · ${s.counts.stop} stop</span></div>
        </div>
        <div class="kpi-card" data-status-filter="running">
          <div class="kpi-head"><span>TOTAL DISTANCE</span></div>
          <div class="kpi-value tabular-nums" style="color:#2563EB">${formatDistance(s.totalDistanceKm, config.distanceUnit)} ${escapeHtml(config.distanceUnit)}</div>
          <div class="kpi-sub"><span>Avg ${formatDistance(s.avgDistanceKm, config.distanceUnit)}</span><span>Live sync</span></div>
        </div>
        <div class="kpi-card" data-status-filter="idle">
          <div class="kpi-head"><span>RUNNING VS IDLE</span></div>
          <div class="kpi-value tabular-nums">${formatHM(s.totalRunningSec)}</div>
          <div class="kpi-sub"><span class="txt-idle">Idle ${formatHM(s.totalIdleSec)}</span><span class="txt-running">${s.engineEfficiencyPct}% eff</span></div>
        </div>
        <div class="kpi-card" data-status-filter="alerts">
          <div class="kpi-head"><span>SPEED & ALERTS</span></div>
          <div class="kpi-value tabular-nums" style="color:${s.totalAlerts > 0 ? 'var(--danger)' : 'var(--text-primary)'}">${s.totalAlerts}</div>
          <div class="kpi-sub"><span>Avg ${s.avgSpeed} · Max ${s.maxSpeed} km/h</span><span>${s.totalOverSpeed} overspeed</span></div>
        </div>
        <div class="kpi-card" data-status-filter="all">
          <div class="kpi-head"><span>OPERATING COST</span></div>
          <div class="kpi-value tabular-nums">${formatCurrency(s.totalCost, config.currencySymbol)}</div>
          <div class="kpi-sub"><span>${formatCurrency(s.totalCostDistance, config.currencySymbol)} dist</span><span>${escapeHtml(config.currencySymbol)}${s.costPerKm}/km</span></div>
        </div>
      </div>

      <div class="charts-grid">
        <div class="panel-card">
          <div class="panel-card-header">
            <div><h3 class="panel-card-title">Fleet Status</h3><div class="panel-card-sub">Click slice to filter</div></div>
            <button class="ghost-btn-sm" data-status-filter="all">All</button>
          </div>
          <div class="donut-wrap">
            <svg width="116" height="116" viewBox="0 0 116 116">
              <circle cx="58" cy="58" r="${radius}" fill="transparent" stroke="#F1F5F9" stroke-width="15" />
              <g transform="rotate(-90 58 58)">${circles}</g>
              <text x="58" y="55" text-anchor="middle" fill="var(--text-primary)" font-size="16" font-weight="700">${s.utilizationPct}%</text>
              <text x="58" y="70" text-anchor="middle" fill="var(--text-muted)" font-size="9">RUNNING</text>
            </svg>
            <div class="donut-legend">${legendHtml}</div>
          </div>
        </div>

        <div class="panel-card">
          <div class="panel-card-header">
            <div><h3 class="panel-card-title">Branch Distance & Utilization</h3><div class="panel-card-sub">Running vs Stop across ${branches.length} branches</div></div>
          </div>
          <div class="branch-bars">${branchBarsHtml}</div>
        </div>

        <div class="panel-card">
          <div class="panel-card-header">
            <div><h3 class="panel-card-title">24h Activity & Speed</h3><div class="panel-card-sub">Active units vs km/h</div></div>
          </div>
          <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:175px">
            <polygon points="${areaPts}" fill="rgba(0,137,255,0.16)" />
            <polyline points="${activePts}" fill="none" stroke="#0089FF" stroke-width="2.2" />
            <polyline points="${speedPts}" fill="none" stroke="#10B981" stroke-width="1.8" stroke-dasharray="4 2" />
          </svg>
        </div>
      </div>

      <div class="feed-grid">
        <div class="panel-card">
          <div class="panel-card-header"><h3 class="panel-card-title">Live Alerts & Violations</h3><span class="alert-pill danger">${alerts.length}</span></div>
          <div class="alert-stream-list">${alertRows}</div>
        </div>
        <div class="panel-card">
          <div class="panel-card-header"><h3 class="panel-card-title">Top Distance Leaders</h3></div>
          <div class="alert-stream-list">${leaderRows}</div>
        </div>
      </div>
    </div>
  `;
}

export function renderSecondaryReportTab(tabId, vehicles, config) {
  if (tabId === 'fuel-economy') {
    const rows = vehicles.slice(0, 12).map((v) => {
      const liters = (v.distanceKm / 4.2).toFixed(1);
      const kmpl = v.distanceKm > 0 ? (3.6 + (v.avgSpeed % 15) * 0.1).toFixed(2) : '0.00';
      return `<tr class="data-row"><td><strong>${escapeHtml(v.vehicleNo)}</strong></td><td>${escapeHtml(v.branch)}</td><td class="mono txt-distance">${formatDistance(v.distanceKm, config.distanceUnit)}</td><td class="mono">${liters} L</td><td class="mono txt-running">${kmpl} km/L</td><td class="mono">${formatCurrency(v.costDistance, config.currencySymbol)}</td></tr>`;
    }).join('');
    return `<table class="activity-table"><thead><tr class="header-row-1"><th>Vehicle No</th><th>Branch</th><th>Distance</th><th>Est. Fuel Used</th><th>Mileage</th><th>Fuel Cost</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  if (tabId === 'temperature') {
    const rows = vehicles.filter((v) => v.type === 'Reefer' || v.alertsCount > 0).slice(0, 12).map((v) => {
      const temp = v.type === 'Reefer' ? '-18.2 °C' : '29.4 °C';
      return `<tr class="data-row"><td><strong>${escapeHtml(v.vehicleNo)}</strong></td><td>${escapeHtml(v.branch)}</td><td>${escapeHtml(v.type)}</td><td class="mono txt-running">${temp}</td><td>${escapeHtml(v.startLocation)} → ${escapeHtml(v.endLocation)}</td><td><span class="alert-pill ${v.alertsCount > 0 ? 'danger' : 'muted'}">${v.alertsCount}</span></td></tr>`;
    }).join('');
    return `<table class="activity-table"><thead><tr class="header-row-1"><th>Vehicle No</th><th>Branch</th><th>Unit Type</th><th>Live Sensor Temp</th><th>Route</th><th>Alerts</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  if (tabId === 'geofence' || tabId === 'travel') {
    const rows = vehicles.slice(0, 12).map((v) => `<tr class="data-row"><td><strong>${escapeHtml(v.vehicleNo)}</strong></td><td>${escapeHtml(v.startLocation)}</td><td>${escapeHtml(v.endLocation)}</td><td class="mono txt-distance">${formatDistance(v.distanceKm, config.distanceUnit)}</td><td class="mono">${escapeHtml(v.firstIgnitionOn)}</td><td class="mono">${escapeHtml(v.lastIgnitionOff)}</td></tr>`).join('');
    return `<table class="activity-table"><thead><tr class="header-row-1"><th>Vehicle No</th><th>Origin Zone</th><th>Destination Zone</th><th>Distance</th><th>Entry / Ignition ON</th><th>Exit / Ignition OFF</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  // Media Gallery
  const cards = vehicles.slice(0, 8).map((v) => `
    <div class="panel-card">
      <div class="panel-card-header"><strong>${escapeHtml(v.vehicleNo)}</strong><span class="alert-pill ${v.overSpeedCount > 0 ? 'danger' : 'muted'}">${v.overSpeedCount > 0 ? 'ADAS Event' : 'Clear'}</span></div>
      <div class="txt-muted">${escapeHtml(v.startLocation)} → ${escapeHtml(v.endLocation)} · ${escapeHtml(v.branch)}</div>
      <div style="height:82px;border-radius:8px;background:linear-gradient(135deg,#0F172A,#1E293B);color:#94A3B8;display:flex;align-items:center;justify-content:center;font-size:11px">Dashcam Frame · ${v.maxSpeed} km/h peak</div>
    </div>
  `).join('');
  return `<div class="trakzee-dash-wrap"><div class="kpi-grid" style="grid-template-columns:repeat(4,minmax(0,1fr))">${cards}</div></div>`;
}
