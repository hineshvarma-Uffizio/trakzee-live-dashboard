/**
 * Interactive Modals & Drawers for Trakzee Today Activity & Isolated Edit Sandbox.
 */

import { escapeHtml } from './charts.js';
import { BRANCH_META, COMPANIES, DEFAULT_COLUMNS, REPORT_CATALOG } from './seed-data.js';
import {
  aggregateByBranch,
  computeFleetSummary,
  formatCurrency,
  formatDistance,
  formatHM,
  generateZioInsights,
} from './telemetry.js';

function closeModal(root) {
  root.innerHTML = '';
}

export function openNewReportCatalogModal(root, store, showToast) {
  const sections = REPORT_CATALOG.map(
    (cat) => `
    <div>
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:var(--text-muted);margin-bottom:6px">${escapeHtml(cat.category)}</div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">
        ${cat.items
          .map(
            (item) => `
          <button type="button" class="kpi-card catalog-pick" data-tab-id="${escapeHtml(item.id)}" style="text-align:left">
            <strong style="font-size:12.5px;color:var(--brand)">${escapeHtml(item.label)}</strong>
            <span class="txt-muted" style="font-size:11px">${escapeHtml(item.desc)}</span>
          </button>`
          )
          .join('')}
      </div>
    </div>`
  ).join('');

  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-panel" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>Open Report or Live Dashboard</h3>
          <button class="ghost-btn-sm" id="modal-close-x">✕</button>
        </div>
        <div class="modal-body">${sections}</div>
      </div>
    </div>
  `;

  root.querySelector('#modal-close-x').onclick = () => closeModal(root);
  root.querySelector('#modal-backdrop').onclick = (e) => {
    if (e.target.id === 'modal-backdrop') closeModal(root);
  };
  root.querySelectorAll('.catalog-pick').forEach((btn) => {
    btn.onclick = () => {
      store.setActiveTab(btn.dataset.tabId);
      closeModal(root);
      showToast(`Opened ${btn.querySelector('strong').textContent}`);
    };
  });
}

export function openVehicleEditorModal(root, store, vehicle, showToast) {
  const isNew = !vehicle;
  const v = vehicle || {
    vehicleNo: '',
    employeeNo: `EMP-${1500 + store.data.vehicles.length}`,
    imei: `86104950${Math.floor(7000 + Math.random() * 2900)}`,
    company: COMPANIES[0],
    branch: BRANCH_META[0].name,
    group: 'Heavy Haulage',
    type: 'Truck',
    brand: 'Tata',
    model: 'Prima 5530',
    status: 'running',
    startLocation: 'Pune',
    endLocation: 'Mumbai',
    startOdometer: 120000,
    distanceKm: 185.5,
    runningSec: 18000,
    idleSec: 3600,
    stopSec: 64800,
    inactiveSec: 0,
    maxStoppageSec: 7200,
    idleCount: 3,
    avgSpeed: 54,
    maxSpeed: 78,
    overSpeedCount: 0,
    alertsCount: 0,
    firstIgnitionOn: '07:30 AM',
    lastIgnitionOff: '04:15 PM',
  };

  const companyOptions = COMPANIES.map(
    (c) => `<option value="${escapeHtml(c)}" ${v.company === c ? 'selected' : ''}>${escapeHtml(c)}</option>`
  ).join('');
  const branchOptions = BRANCH_META.map(
    (b) => `<option value="${escapeHtml(b.name)}" ${v.branch === b.name ? 'selected' : ''}>${escapeHtml(b.name)}</option>`
  ).join('');

  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-panel" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>${isNew ? 'Add New Vehicle (Local Sandbox)' : `Edit Vehicle · ${escapeHtml(v.vehicleNo)}`}</h3>
          <button class="ghost-btn-sm" id="modal-close-x">✕</button>
        </div>
        <form id="vehicle-edit-form" class="modal-body">
          <div class="form-grid">
            <div class="form-field"><label>Vehicle No *</label><input name="vehicleNo" required value="${escapeHtml(v.vehicleNo)}" placeholder="e.g. GJ05AB1234" /></div>
            <div class="form-field"><label>Employee No *</label><input name="employeeNo" required value="${escapeHtml(v.employeeNo)}" /></div>
            <div class="form-field"><label>Company</label><select name="company">${companyOptions}</select></div>
            <div class="form-field"><label>Branch</label><select name="branch">${branchOptions}</select></div>
            <div class="form-field">
              <label>Status</label>
              <select name="status">
                <option value="running" ${v.status === 'running' ? 'selected' : ''}>Running</option>
                <option value="idle" ${v.status === 'idle' ? 'selected' : ''}>Idle</option>
                <option value="stop" ${v.status === 'stop' ? 'selected' : ''}>Stop</option>
                <option value="inactive" ${v.status === 'inactive' ? 'selected' : ''}>Inactive</option>
              </select>
            </div>
            <div class="form-field"><label>IMEI No</label><input name="imei" value="${escapeHtml(v.imei)}" /></div>
            <div class="form-field"><label>Start Location</label><input name="startLocation" value="${escapeHtml(v.startLocation)}" /></div>
            <div class="form-field"><label>End Location</label><input name="endLocation" value="${escapeHtml(v.endLocation)}" /></div>
            <div class="form-field"><label>Distance (km)</label><input name="distanceKm" type="number" step="0.01" min="0" value="${v.distanceKm}" /></div>
            <div class="form-field"><label>Start Odometer</label><input name="startOdometer" type="number" min="0" value="${v.startOdometer}" /></div>
            <div class="form-field"><label>Running Hours</label><input name="runningHrs" type="number" step="0.1" min="0" value="${(v.runningSec / 3600).toFixed(2)}" /></div>
            <div class="form-field"><label>Idle Hours</label><input name="idleHrs" type="number" step="0.1" min="0" value="${(v.idleSec / 3600).toFixed(2)}" /></div>
            <div class="form-field"><label>Stop Hours</label><input name="stopHrs" type="number" step="0.1" min="0" value="${(v.stopSec / 3600).toFixed(2)}" /></div>
            <div class="form-field">
              <label>Avg / Max Speed (km/h)</label>
              <div style="display:flex;gap:6px">
                <input name="avgSpeed" type="number" min="0" value="${v.avgSpeed}" style="width:50%" />
                <input name="maxSpeed" type="number" min="0" value="${v.maxSpeed}" style="width:50%" />
              </div>
            </div>
            <div class="form-field"><label>Overspeed Count</label><input name="overSpeedCount" type="number" min="0" value="${v.overSpeedCount}" /></div>
            <div class="form-field"><label>Alert(s) Count</label><input name="alertsCount" type="number" min="0" value="${v.alertsCount}" /></div>
          </div>
          <div class="modal-footer" style="padding:10px 0 0;border:none;justify-content:space-between">
            <div>
              ${!isNew ? `<button type="button" class="ghost-btn-sm" id="veh-delete-btn" style="color:var(--danger);border-color:var(--danger)">Delete Vehicle</button>` : ''}
            </div>
            <div style="display:flex;gap:8px">
              <button type="button" class="ghost-btn-sm" id="modal-cancel-btn">Cancel</button>
              <button type="submit" class="toolbar-btn-primary">${isNew ? 'Create Vehicle' : 'Save Local Changes'}</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `;

  root.querySelector('#modal-close-x').onclick = () => closeModal(root);
  root.querySelector('#modal-cancel-btn').onclick = () => closeModal(root);
  root.querySelector('#modal-backdrop').onclick = (e) => {
    if (e.target.id === 'modal-backdrop') closeModal(root);
  };

  const delBtn = root.querySelector('#veh-delete-btn');
  if (delBtn) {
    delBtn.onclick = async () => {
      await store.deleteVehicle(v.id);
      closeModal(root);
      showToast(`Deleted ${v.vehicleNo} from local sandbox.`);
    };
  }

  root.querySelector('#vehicle-edit-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      ...v,
      vehicleNo: String(fd.get('vehicleNo')).trim(),
      employeeNo: String(fd.get('employeeNo')).trim(),
      imei: String(fd.get('imei')).trim(),
      company: String(fd.get('company')),
      branch: String(fd.get('branch')),
      status: String(fd.get('status')),
      startLocation: String(fd.get('startLocation')).trim(),
      endLocation: String(fd.get('endLocation')).trim(),
      distanceKm: Number(fd.get('distanceKm') || 0),
      startOdometer: Number(fd.get('startOdometer') || 0),
      runningSec: Math.round(Number(fd.get('runningHrs') || 0) * 3600),
      idleSec: Math.round(Number(fd.get('idleHrs') || 0) * 3600),
      stopSec: Math.round(Number(fd.get('stopHrs') || 0) * 3600),
      avgSpeed: Number(fd.get('avgSpeed') || 0),
      maxSpeed: Number(fd.get('maxSpeed') || 0),
      overSpeedCount: Number(fd.get('overSpeedCount') || 0),
      alertsCount: Number(fd.get('alertsCount') || 0),
    };
    await store.upsertVehicle(payload);
    closeModal(root);
    showToast(`Saved ${payload.vehicleNo} locally (original Trakzee link untouched).`);
  };
}

export function openStudioEditorDrawer(root, store, showToast, onRestartLoop) {
  const cfg = store.data.config;

  root.innerHTML = `
    <div class="modal-backdrop drawer" id="modal-backdrop">
      <div class="modal-panel" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>Sandbox Edit Studio (Local Only)</h3>
          <button class="ghost-btn-sm" id="modal-close-x">✕</button>
        </div>
        <div class="modal-body">
          <div style="background:rgba(0,137,255,0.08);border:1px solid rgba(0,137,255,0.3);border-radius:8px;padding:10px;font-size:11.5px">
            Edits here save only to your local workspace (<code>data/dashboard_state.json</code>). Original <code>trakzee-2-0.vercel.app</code> is untouched.
          </div>
          <div class="form-grid">
            <div class="form-field">
              <label>Live Telemetry Stream</label>
              <select id="cfg-live">
                <option value="true" ${cfg.liveEnabled ? 'selected' : ''}>Live Streaming (Auto-Tick)</option>
                <option value="false" ${!cfg.liveEnabled ? 'selected' : ''}>Paused (Static Snapshot)</option>
              </select>
            </div>
            <div class="form-field">
              <label>Refresh Interval</label>
              <select id="cfg-interval">
                <option value="2000" ${cfg.refreshIntervalMs === 2000 ? 'selected' : ''}>2 seconds</option>
                <option value="3000" ${cfg.refreshIntervalMs === 3000 ? 'selected' : ''}>3 seconds</option>
                <option value="5000" ${cfg.refreshIntervalMs === 5000 ? 'selected' : ''}>5 seconds</option>
                <option value="10000" ${cfg.refreshIntervalMs === 10000 ? 'selected' : ''}>10 seconds</option>
              </select>
            </div>
            <div class="form-field">
              <label>Theme Mode</label>
              <select id="cfg-theme">
                <option value="light" ${cfg.themeMode === 'light' ? 'selected' : ''}>Light (Trakzee Default)</option>
                <option value="dark" ${cfg.themeMode === 'dark' ? 'selected' : ''}>Dark Mode</option>
              </select>
            </div>
            <div class="form-field">
              <label>Brand Accent</label>
              <input id="cfg-accent" type="color" value="${escapeHtml(cfg.accentColor)}" style="padding:2px;height:32px" />
            </div>
            <div class="form-field">
              <label>Distance Unit</label>
              <select id="cfg-unit">
                <option value="km" ${cfg.distanceUnit === 'km' ? 'selected' : ''}>km</option>
                <option value="mi" ${cfg.distanceUnit === 'mi' ? 'selected' : ''}>mi</option>
              </select>
            </div>
            <div class="form-field">
              <label>Currency Symbol</label>
              <input id="cfg-currency" value="${escapeHtml(cfg.currencySymbol)}" />
            </div>
            <div class="form-field">
              <label>Cost Rate / km</label>
              <input id="cfg-rate-km" type="number" step="0.1" value="${cfg.ratePerKm}" />
            </div>
            <div class="form-field">
              <label>Overspeed Limit (km/h)</label>
              <input id="cfg-overspeed" type="number" value="${cfg.overspeedLimit}" />
            </div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:6px">
            <button type="button" class="ghost-btn-sm" id="studio-add-veh-btn">+ Add Vehicle Row</button>
            <button type="button" class="ghost-btn-sm" id="export-json-btn">Export JSON</button>
            <label class="ghost-btn-sm" style="display:inline-flex;align-items:center;cursor:pointer">
              Import JSON
              <input id="import-json-input" type="file" accept=".json" style="display:none" />
            </label>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="ghost-btn-sm" id="studio-reset-btn">Reset Baseline</button>
          <button type="button" class="toolbar-btn-primary" id="studio-save-btn">Save Studio Changes</button>
        </div>
      </div>
    </div>
  `;

  root.querySelector('#modal-close-x').onclick = () => closeModal(root);
  root.querySelector('#modal-backdrop').onclick = (e) => {
    if (e.target.id === 'modal-backdrop') closeModal(root);
  };
  root.querySelector('#studio-add-veh-btn').onclick = () =>
    openVehicleEditorModal(root, store, null, showToast);

  root.querySelector('#export-json-btn').onclick = () => {
    const blob = new Blob([JSON.stringify(store.data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'trakzee-live-sandbox.json';
    a.click();
    showToast('Exported editable sandbox JSON.');
  };

  root.querySelector('#import-json-input').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed.vehicles)) throw new Error('Invalid JSON');
      store.data = store._mergeWithBaselineDefaults(parsed);
      await store.saveToLocalStorageAndServer();
      store.notify();
      closeModal(root);
      showToast('Imported local sandbox JSON.');
    } catch (err) {
      showToast(`Import failed: ${err.message}`);
    }
  };

  root.querySelector('#studio-reset-btn').onclick = async () => {
    await store.resetToBaseline();
    closeModal(root);
    showToast('Restored clean Trakzee baseline.');
  };

  root.querySelector('#studio-save-btn').onclick = async () => {
    await store.updateConfig({
      liveEnabled: root.querySelector('#cfg-live').value === 'true',
      refreshIntervalMs: Number(root.querySelector('#cfg-interval').value || 3000),
      themeMode: root.querySelector('#cfg-theme').value,
      accentColor: root.querySelector('#cfg-accent').value,
      distanceUnit: root.querySelector('#cfg-unit').value,
      currencySymbol: root.querySelector('#cfg-currency').value.trim() || '₹',
      ratePerKm: Number(root.querySelector('#cfg-rate-km').value || 1.5),
      overspeedLimit: Number(root.querySelector('#cfg-overspeed').value || 80),
    });
    if (onRestartLoop) onRestartLoop();
    closeModal(root);
    showToast('Saved Sandbox Studio settings locally.');
  };
}

export function openFilterDrawer(root, store, showToast) {
  const unique = (key) => [...new Set(store.data.vehicles.map((v) => v[key]).filter(Boolean))];
  const f = store.filters;
  const opts = (arr, current) =>
    `<option value="all">All</option>` +
    arr.map((val) => `<option value="${escapeHtml(val)}" ${current === val ? 'selected' : ''}>${escapeHtml(val)}</option>`).join('');

  const presetBtns = store.data.savedFilters
    .map((p) => `<button type="button" class="ghost-btn-sm preset-apply" data-preset="${escapeHtml(p.id)}">${escapeHtml(p.name)}</button>`)
    .join('');

  root.innerHTML = `
    <div class="modal-backdrop drawer" id="modal-backdrop">
      <div class="modal-panel" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>Filter Options</h3>
          <button class="ghost-btn-sm" id="modal-close-x">✕</button>
        </div>
        <div class="modal-body">
          <div>
            <div style="font-weight:600;margin-bottom:6px">Saved Filter Presets</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">${presetBtns}</div>
          </div>
          <div class="form-grid">
            <div class="form-field"><label>Group</label><select id="flt-group">${opts(unique('group'), f.group)}</select></div>
            <div class="form-field"><label>Type</label><select id="flt-type">${opts(unique('type'), f.type)}</select></div>
            <div class="form-field"><label>Brand</label><select id="flt-brand">${opts(unique('brand'), f.brand)}</select></div>
            <div class="form-field"><label>Model</label><select id="flt-model">${opts(unique('model'), f.model)}</select></div>
            <div class="form-field"><label>Min Distance (km)</label><input id="flt-dist" type="number" min="0" value="${f.minDistanceKm}" /></div>
            <div class="form-field"><label>Min Running Hours</label><input id="flt-run" type="number" min="0" step="0.5" value="${f.minRunningHours}" /></div>
            <div class="form-field"><label>Min Alerts</label><input id="flt-alerts" type="number" min="0" value="${f.minAlerts}" /></div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="ghost-btn-sm" id="flt-clear-btn">Clear</button>
          <button type="button" class="toolbar-btn-primary" id="flt-apply-btn">Apply</button>
        </div>
      </div>
    </div>
  `;

  root.querySelector('#modal-close-x').onclick = () => closeModal(root);
  root.querySelector('#modal-backdrop').onclick = (e) => {
    if (e.target.id === 'modal-backdrop') closeModal(root);
  };
  root.querySelectorAll('.preset-apply').forEach((btn) => {
    btn.onclick = () => {
      const preset = store.data.savedFilters.find((p) => p.id === btn.dataset.preset);
      if (preset) {
        store.updateFilters(preset.filters);
        closeModal(root);
        showToast(`Applied preset: ${preset.name}`);
      }
    };
  });
  root.querySelector('#flt-clear-btn').onclick = () => {
    store.resetFilters();
    closeModal(root);
  };
  root.querySelector('#flt-apply-btn').onclick = () => {
    store.updateFilters({
      group: root.querySelector('#flt-group').value,
      type: root.querySelector('#flt-type').value,
      brand: root.querySelector('#flt-brand').value,
      model: root.querySelector('#flt-model').value,
      minDistanceKm: Number(root.querySelector('#flt-dist').value || 0),
      minRunningHours: Number(root.querySelector('#flt-run').value || 0),
      minAlerts: Number(root.querySelector('#flt-alerts').value || 0),
    });
    closeModal(root);
  };
}

export function openColumnSettingsModal(root, store, showToast) {
  let workingCols = store.data.columns.map((c) => ({ ...c }));

  const renderList = () => {
    const body = root.querySelector('#col-settings-list');
    body.innerHTML = workingCols
      .map(
        (c, idx) => `
      <div class="alert-stream-item">
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
          <input type="checkbox" class="col-vis-toggle" data-idx="${idx}" ${c.visible ? 'checked' : ''} />
          <span>${c.group ? `<span class="txt-muted">${escapeHtml(c.group)} › </span>` : ''}<strong>${escapeHtml(c.label)}</strong></span>
        </label>
        <div style="display:flex;gap:4px">
          <button type="button" class="ghost-btn-sm col-move" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="ghost-btn-sm col-move" data-idx="${idx}" data-dir="1" ${idx === workingCols.length - 1 ? 'disabled' : ''}>↓</button>
        </div>
      </div>`
      )
      .join('');

    body.querySelectorAll('.col-vis-toggle').forEach((cb) => {
      cb.onchange = () => {
        workingCols[Number(cb.dataset.idx)].visible = cb.checked;
      };
    });
    body.querySelectorAll('.col-move').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.idx);
        const swap = idx + Number(btn.dataset.dir);
        if (swap < 0 || swap >= workingCols.length) return;
        [workingCols[idx], workingCols[swap]] = [workingCols[swap], workingCols[idx]];
        renderList();
      };
    });
  };

  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-panel" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>Column Setting</h3>
          <button class="ghost-btn-sm" id="modal-close-x">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-field">
            <label>Distance Unit</label>
            <select id="col-dist-unit">
              <option value="km" ${store.data.config.distanceUnit === 'km' ? 'selected' : ''}>Kilometers (km)</option>
              <option value="mi" ${store.data.config.distanceUnit === 'mi' ? 'selected' : ''}>Miles (mi)</option>
            </select>
          </div>
          <div id="col-settings-list" class="alert-stream-list" style="max-height:360px"></div>
        </div>
        <div class="modal-footer">
          <button type="button" class="ghost-btn-sm" id="col-restore-btn">Restore Default</button>
          <button type="button" class="toolbar-btn-primary" id="col-save-btn">Save</button>
        </div>
      </div>
    </div>
  `;

  renderList();
  root.querySelector('#modal-close-x').onclick = () => closeModal(root);
  root.querySelector('#modal-backdrop').onclick = (e) => {
    if (e.target.id === 'modal-backdrop') closeModal(root);
  };
  root.querySelector('#col-restore-btn').onclick = () => {
    workingCols = DEFAULT_COLUMNS.map((c) => ({ ...c }));
    renderList();
  };
  root.querySelector('#col-save-btn').onclick = async () => {
    await store.updateConfig({ distanceUnit: root.querySelector('#col-dist-unit').value });
    await store.updateColumns(workingCols);
    closeModal(root);
    showToast('Column settings saved locally.');
  };
}

export function openCompareMetricsModal(root, store, showToast) {
  const cfg = store.data.config;
  const opts = [
    ['runningSec', 'Running'],
    ['idleSec', 'Idle'],
    ['stopSec', 'Stop'],
    ['inactiveSec', 'Inactive'],
  ];
  const makeOptions = (selected) =>
    opts.map(([k, lbl]) => `<option value="${k}" ${selected === k ? 'selected' : ''}>${lbl}</option>`).join('');

  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-panel" style="width:min(380px,100%)" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>Compare Metrics</h3>
          <button class="ghost-btn-sm" id="modal-close-x">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-grid">
            <div class="form-field"><label>Left</label><select id="cmp-left">${makeOptions(cfg.compareLeft)}</select></div>
            <div class="form-field"><label>Right</label><select id="cmp-right">${makeOptions(cfg.compareRight)}</select></div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="ghost-btn-sm" id="cmp-cancel">Cancel</button>
          <button type="button" class="toolbar-btn-primary" id="cmp-apply">Apply</button>
        </div>
      </div>
    </div>
  `;

  root.querySelector('#modal-close-x').onclick = () => closeModal(root);
  root.querySelector('#cmp-cancel').onclick = () => closeModal(root);
  root.querySelector('#cmp-apply').onclick = async () => {
    const left = root.querySelector('#cmp-left').value;
    const right = root.querySelector('#cmp-right').value;
    const labelOf = (k) => opts.find(([key]) => key === k)?.[1] || k;
    const nextCols = store.data.columns.map((c) =>
      c.key === 'compareBar' ? { ...c, label: `${labelOf(left)} V/S ${labelOf(right)}` } : c
    );
    await store.updateColumns(nextCols);
    await store.updateConfig({ compareLeft: left, compareRight: right });
    closeModal(root);
    showToast(`Compare Metrics: ${labelOf(left)} V/S ${labelOf(right)}`);
  };
}

export function openPlaybackModal(root, store, vehicleId) {
  const v = store.data.vehicles.find((item) => item.id === vehicleId);
  if (!v) return;
  let progress = 35;
  let playing = true;
  let speedMult = 1;
  let timer = null;

  const stopTimer = () => {
    if (timer) clearInterval(timer);
    timer = null;
  };

  const renderBody = () => {
    const curDist = ((v.distanceKm * progress) / 100).toFixed(2);
    const estSpeed = progress >= 99 ? 0 : Math.max(18, Math.round(v.avgSpeed + Math.sin(progress / 10) * 14));
    const unit = store.data.config.distanceUnit;
    const progressEl = root.querySelector('#pb-range');
    const barEl = root.querySelector('#pb-fill');
    const metaEl = root.querySelector('#pb-meta');
    if (progressEl) progressEl.value = String(progress);
    if (barEl) barEl.style.width = `${progress}%`;
    if (metaEl) {
      metaEl.innerHTML = `
        <span>Covered: <strong>${curDist} / ${formatDistance(v.distanceKm, unit)} ${escapeHtml(unit)}</strong></span>
        <span>Speed: <strong>${estSpeed} km/h</strong></span>
        <span>Alerts: <strong>${v.alertsCount}</strong></span>
      `;
    }
  };

  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-panel" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>Route Playback · ${escapeHtml(v.vehicleNo)}</h3>
          <button class="ghost-btn-sm" id="modal-close-x">✕</button>
        </div>
        <div class="modal-body">
          <div style="display:flex;justify-content:space-between;font-size:12px">
            <span><strong>Start:</strong> ${escapeHtml(v.startLocation)} (${escapeHtml(v.firstIgnitionOn)})</span>
            <span><strong>End:</strong> ${escapeHtml(v.endLocation)} (${escapeHtml(v.lastIgnitionOff)})</span>
          </div>
          <div style="background:var(--surface-subtle);border:1px solid var(--border);border-radius:10px;padding:16px">
            <div style="position:relative;height:10px;border-radius:999px;background:#E2E8F0;overflow:hidden;margin-bottom:12px">
              <div id="pb-fill" style="height:100%;width:35%;background:var(--brand);transition:width 0.2s linear"></div>
            </div>
            <input id="pb-range" type="range" min="0" max="100" value="35" style="width:100%" />
            <div id="pb-meta" style="display:flex;justify-content:space-between;margin-top:8px;font-size:12px" class="tabular-nums"></div>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <button type="button" class="toolbar-btn-primary" id="pb-play-btn">Pause</button>
            <button type="button" class="ghost-btn-sm pb-speed" data-mult="1">1x</button>
            <button type="button" class="ghost-btn-sm pb-speed" data-mult="2">2x</button>
            <button type="button" class="ghost-btn-sm pb-speed" data-mult="4">4x</button>
          </div>
        </div>
      </div>
    </div>
  `;

  timer = setInterval(() => {
    if (!playing) return;
    progress = progress >= 100 ? 0 : Math.min(100, progress + 2 * speedMult);
    renderBody();
  }, 300);

  renderBody();
  const cleanup = () => {
    stopTimer();
    closeModal(root);
  };
  root.querySelector('#modal-close-x').onclick = cleanup;
  root.querySelector('#modal-backdrop').onclick = (e) => {
    if (e.target.id === 'modal-backdrop') cleanup();
  };
  root.querySelector('#pb-range').oninput = (e) => {
    progress = Number(e.target.value);
    renderBody();
  };
  root.querySelector('#pb-play-btn').onclick = (e) => {
    playing = !playing;
    e.target.textContent = playing ? 'Pause' : 'Play';
  };
  root.querySelectorAll('.pb-speed').forEach((btn) => {
    btn.onclick = () => {
      speedMult = Number(btn.dataset.mult || 1);
    };
  });
}

export function openZioDrawer(root, filteredVehicles, store) {
  const insights = generateZioInsights(filteredVehicles, store.data.config);
  const summary = computeFleetSummary(filteredVehicles);
  const branches = aggregateByBranch(filteredVehicles).slice(0, 4);

  root.innerHTML = `
    <div class="modal-backdrop drawer" id="modal-backdrop">
      <div class="modal-panel" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>✦ Ask Zio — Live Fleet Intelligence</h3>
          <button class="ghost-btn-sm" id="modal-close-x">✕</button>
        </div>
        <div class="modal-body">
          <div style="background:rgba(0,137,255,0.08);border:1px solid var(--brand);border-radius:10px;padding:12px">
            <strong>Live Fleet Snapshot</strong>
            <div style="margin-top:4px">${escapeHtml(insights.headline)}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px">
            ${insights.bullets.map((b) => `<div class="alert-stream-item">${escapeHtml(b)}</div>`).join('')}
          </div>
          <div class="panel-card">
            <div class="panel-card-title">Cost & Efficiency</div>
            <div class="txt-muted" style="font-size:12px">
              Operating cost: <strong>${formatCurrency(summary.totalCost, store.data.config.currencySymbol)}</strong> ·
              Drive ratio: <strong>${summary.engineEfficiencyPct}%</strong> ·
              Total running: <strong>${formatHM(summary.totalRunningSec)}</strong>.
            </div>
          </div>
          <div class="panel-card">
            <div class="panel-card-title">Top Branches</div>
            ${branches
              .map(
                (b) => `<div style="display:flex;justify-content:space-between;font-size:12px"><span>${escapeHtml(b.branch)}</span><strong class="tabular-nums">${formatDistance(b.distanceKm, store.data.config.distanceUnit)} ${escapeHtml(store.data.config.distanceUnit)}</strong></div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  root.querySelector('#modal-close-x').onclick = () => closeModal(root);
  root.querySelector('#modal-backdrop').onclick = (e) => {
    if (e.target.id === 'modal-backdrop') closeModal(root);
  };
}

export function openSchedulesDrawer(root, store, showToast) {
  const renderRows = () =>
    store.data.schedules
      .map(
        (s) => `
      <div class="alert-stream-item">
        <div>
          <strong>${escapeHtml(s.title)}</strong>
          <span class="alert-pill muted" style="margin-left:6px">${escapeHtml(s.status)}</span>
          <div class="txt-muted" style="font-size:11px;margin-top:2px">${escapeHtml(s.cadence)} · ${escapeHtml(s.format)}</div>
        </div>
        <button class="ghost-btn-sm sch-del" data-id="${escapeHtml(s.id)}">🗑</button>
      </div>`
      )
      .join('');

  root.innerHTML = `
    <div class="modal-backdrop drawer" id="modal-backdrop">
      <div class="modal-panel" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>Scheduled Reports</h3>
          <button class="ghost-btn-sm" id="modal-close-x">✕</button>
        </div>
        <div class="modal-body">
          <div id="schedules-list" class="alert-stream-list">${renderRows()}</div>
          <form id="add-schedule-form" style="border-top:1px solid var(--border);padding-top:12px;display:flex;flex-direction:column;gap:8px">
            <strong>+ New Schedule</strong>
            <div class="form-field"><label>Title</label><input name="title" required placeholder="e.g. Shift End Digest" /></div>
            <div class="form-grid">
              <div class="form-field"><label>Cadence</label><input name="cadence" value="Every day · Today · 18:00" /></div>
              <div class="form-field"><label>Format</label><select name="format"><option>CSV</option><option>XLS</option><option>PDF</option></select></div>
            </div>
            <button type="submit" class="toolbar-btn-primary">Add Schedule</button>
          </form>
        </div>
      </div>
    </div>
  `;

  const bindDel = () => {
    root.querySelectorAll('.sch-del').forEach((btn) => {
      btn.onclick = async () => {
        store.data.schedules = store.data.schedules.filter((s) => s.id !== btn.dataset.id);
        await store.saveToLocalStorageAndServer();
        root.querySelector('#schedules-list').innerHTML = renderRows();
        bindDel();
      };
    });
  };
  bindDel();
  root.querySelector('#modal-close-x').onclick = () => closeModal(root);
  root.querySelector('#modal-backdrop').onclick = (e) => {
    if (e.target.id === 'modal-backdrop') closeModal(root);
  };
  root.querySelector('#add-schedule-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    store.data.schedules.unshift({
      id: `sch-${Date.now()}`,
      title: String(fd.get('title')),
      status: 'ACTIVE',
      cadence: String(fd.get('cadence')),
      format: String(fd.get('format')),
    });
    await store.saveToLocalStorageAndServer();
    root.querySelector('#schedules-list').innerHTML = renderRows();
    bindDel();
    e.target.reset();
    showToast('Added local report schedule.');
  };
}
