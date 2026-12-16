/**
 * Isolated local store managing baseline state, live ticks, tabs, filters, and edits.
 * Persists only to local server (/api/state) and localStorage.
 */

import { createInitialBaselineState } from './seed-data.js';
import { simulateLiveTick } from './telemetry.js';

const LOCAL_STORAGE_KEY = 'trakzee_live_dashboard_sandbox_v2';

export class DashboardStore {
  constructor() {
    this.listeners = new Set();
    this.isEditMode = this._detectEditModeFromUrl();
    this.activeNav = this._detectNavFromUrl();
    this.activeTab = this._detectTabFromUrl();
    this.sidebarExpanded = false;
    this.tickCount = 0;
    this.lastUpdated = new Date();
    this.hasLocalEdits = false;
    this.expandedVehicleIds = new Set();

    this.filters = {
      datePreset: '02/09/2026 12:00 AM - 02/09/2026 11:59 PM',
      companies: [],
      branches: [],
      vehicleIds: [],
      status: 'all',
      search: '',
      searchField: 'all',
      group: 'all',
      type: 'all',
      brand: 'all',
      model: 'all',
      minDistanceKm: 0,
      minRunningHours: 0,
      minAlerts: 0,
      onlyAlerts: false,
    };

    // Match Today Activity default Page 1 ordering (MH12DP1616 top rows first)
    this.sort = { key: 'distanceKm', dir: 'desc' };
    this.pagination = { page: 1, pageSize: 10 };

    this.data = createInitialBaselineState();
    this.liveEnabled = Boolean(this.data.config.liveEnabled);
  }

  _detectEditModeFromUrl() {
    const path = window.location.pathname.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    return path === '/edit' || params.get('mode') === 'edit' || params.get('edit') === '1';
  }

  _detectNavFromUrl() {
    const path = window.location.pathname.toLowerCase();
    if (path === '/analytics') return 'charts';
    if (path === '/tracking') return 'tracking';
    return 'report';
  }

  _detectTabFromUrl() {
    const path = window.location.pathname.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    if (path === '/analytics') return 'live-dashboard';
    if (params.get('type')) return params.get('type');
    return 'today-activity';
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(source = 'ui') {
    for (const fn of this.listeners) fn(this, source);
  }

  _isLocalServer() {
    return window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost';
  }

  async init() {
    if (this._isLocalServer()) {
      try {
        const res = await fetch('/api/state', { cache: 'no-store' });
        if (res.ok) {
          const payload = await res.json();
          if (payload.hasSavedState && payload.state && Array.isArray(payload.state.vehicles)) {
            this.data = this._mergeWithBaselineDefaults(payload.state);
            this.liveEnabled = Boolean(this.data.config.liveEnabled);
            this.hasLocalEdits = true;
            this.notify();
            return;
          }
        }
      } catch {
        // Fallback to localStorage
      }
    }

    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.vehicles)) {
          this.data = this._mergeWithBaselineDefaults(parsed);
          this.liveEnabled = Boolean(this.data.config.liveEnabled);
          this.hasLocalEdits = true;
        }
      }
    } catch {
      // Ignore invalid JSON
    }
    this.notify();
  }

  _mergeWithBaselineDefaults(saved) {
    const baseline = createInitialBaselineState();
    return {
      ...baseline,
      ...saved,
      config: { ...baseline.config, ...(saved.config || {}) },
      columns: Array.isArray(saved.columns) && saved.columns.length ? saved.columns : baseline.columns,
      tabs: Array.isArray(saved.tabs) && saved.tabs.length ? saved.tabs : baseline.tabs,
      vehicles: Array.isArray(saved.vehicles) && saved.vehicles.length ? saved.vehicles : baseline.vehicles,
      alerts: Array.isArray(saved.alerts) ? saved.alerts : baseline.alerts,
      savedFilters: Array.isArray(saved.savedFilters) ? saved.savedFilters : baseline.savedFilters,
      schedules: Array.isArray(saved.schedules) ? saved.schedules : baseline.schedules,
      favorites: Array.isArray(saved.favorites) ? saved.favorites : baseline.favorites,
    };
  }

  async saveToLocalStorageAndServer() {
    this.hasLocalEdits = true;
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore quota errors
    }
    if (!this._isLocalServer()) return true;
    try {
      const res = await fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async resetToBaseline() {
    this.data = createInitialBaselineState();
    this.liveEnabled = Boolean(this.data.config.liveEnabled);
    this.hasLocalEdits = false;
    this.expandedVehicleIds.clear();
    this.resetFilters();
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch {
      // Ignore
    }
    if (this._isLocalServer()) {
      try {
        await fetch('/api/state/reset', { method: 'POST' });
      } catch {
        // Ignore
      }
    }
    this.notify();
  }

  tickLive() {
    if (!this.liveEnabled) return;
    const next = simulateLiveTick(this.data.vehicles, this.data.alerts, this.data.config);
    this.data.vehicles = next.vehicles;
    this.data.alerts = next.alerts;
    this.tickCount += 1;
    this.lastUpdated = new Date();
    this.notify('tick');
  }

  setEditMode(enabled) {
    this.isEditMode = Boolean(enabled);
    const url = new URL(window.location.href);
    if (this._isLocalServer() && (url.pathname === '/' || url.pathname === '/edit')) {
      url.pathname = this.isEditMode ? '/edit' : '/';
      url.searchParams.delete('mode');
      url.searchParams.delete('edit');
    } else {
      if (this.isEditMode) {
        url.searchParams.set('mode', 'edit');
      } else {
        url.searchParams.delete('mode');
        url.searchParams.delete('edit');
      }
    }
    window.history.replaceState({}, '', url.toString());
    this.notify();
  }

  setActiveTab(tabId) {
    if (!this.data.tabs.some((t) => t.id === tabId)) {
      const labelMap = {
        'live-dashboard': 'Live Fleet Dashboard',
        'today-activity': 'Today Activity',
        'media-gallery': 'Media Gallery',
        'fuel-economy': 'Fuel Economy',
        geofence: 'Geofence',
        temperature: 'Temperature',
        travel: 'Travel',
      };
      this.data.tabs.push({ id: tabId, label: labelMap[tabId] || tabId, closable: true });
    }
    this.activeTab = tabId;
    this.activeNav = tabId === 'live-dashboard' ? 'dashboard' : 'report';
    this.notify();
  }

  async closeTab(tabId) {
    if (this.data.tabs.length <= 1) return;
    this.data.tabs = this.data.tabs.filter((t) => t.id !== tabId);
    if (this.activeTab === tabId) {
      this.activeTab = this.data.tabs[0].id;
    }
    await this.saveToLocalStorageAndServer();
    this.notify();
  }

  async toggleFavoriteTab(tabId) {
    const set = new Set(this.data.favorites || []);
    if (set.has(tabId)) set.delete(tabId);
    else set.add(tabId);
    this.data.favorites = [...set];
    await this.saveToLocalStorageAndServer();
    this.notify();
  }

  updateFilters(patch) {
    this.filters = { ...this.filters, ...patch };
    this.pagination.page = 1;
    this.notify();
  }

  resetFilters() {
    this.filters = {
      datePreset: '02/09/2026 12:00 AM - 02/09/2026 11:59 PM',
      companies: [],
      branches: [],
      vehicleIds: [],
      status: 'all',
      search: '',
      searchField: 'all',
      group: 'all',
      type: 'all',
      brand: 'all',
      model: 'all',
      minDistanceKm: 0,
      minRunningHours: 0,
      minAlerts: 0,
      onlyAlerts: false,
    };
    this.pagination.page = 1;
    this.notify();
  }

  toggleSort(key) {
    if (this.sort.key === key) {
      this.sort.dir = this.sort.dir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sort = { key, dir: 'desc' };
    }
    this.notify();
  }

  toggleExpandVehicle(id) {
    if (this.expandedVehicleIds.has(id)) {
      this.expandedVehicleIds.delete(id);
    } else {
      this.expandedVehicleIds.add(id);
    }
    this.notify();
  }

  async upsertVehicle(vehicleInput) {
    const idx = this.data.vehicles.findIndex((v) => v.id === vehicleInput.id);
    const ratePerKm = Number(this.data.config.ratePerKm || 1.5);
    const ratePerHour = Number(this.data.config.ratePerHour || 88);
    const distanceKm = Number(vehicleInput.distanceKm || 0);
    const runningSec = Number(vehicleInput.runningSec || 0);
    const idleSec = Number(vehicleInput.idleSec || 0);
    const stopSec = Number(vehicleInput.stopSec || 0);
    const inactiveSec = Number(vehicleInput.inactiveSec || 0);
    const startOdo = Number(vehicleInput.startOdometer || 100000);

    const normalized = {
      ...vehicleInput,
      distanceKm: Number(distanceKm.toFixed(2)),
      runningSec,
      idleSec,
      stopSec,
      inactiveSec,
      durationSec: runningSec + idleSec + stopSec + inactiveSec,
      startOdometer: startOdo,
      endOdometer: Math.round(startOdo + distanceKm),
      costDistance:
        vehicleInput.costDistance !== undefined
          ? Number(vehicleInput.costDistance)
          : Math.round(distanceKm * ratePerKm),
      costDuration:
        vehicleInput.costDuration !== undefined
          ? Number(vehicleInput.costDuration)
          : Math.round((runningSec / 3600) * (ratePerHour * 0.65)),
      currentSpeed: vehicleInput.status === 'running' ? Number(vehicleInput.avgSpeed || 50) : 0,
    };

    if (idx >= 0) {
      this.data.vehicles[idx] = { ...this.data.vehicles[idx], ...normalized };
    } else {
      normalized.id = `veh-custom-${Date.now()}`;
      normalized.trips = normalized.trips || [
        {
          id: `${normalized.vehicleNo}-T1`,
          date: '02-09-2026',
          firstIgnition: normalized.firstIgnitionOn || '08:00 AM',
          startLocation: normalized.startLocation || 'Depot',
          distanceKm: normalized.distanceKm,
          runningSec: normalized.runningSec,
          idleSec: normalized.idleSec,
          stopSec: normalized.stopSec,
          alerts: normalized.alertsCount || 0,
          lastIgnition: normalized.lastIgnitionOff || '04:00 PM',
          endLocation: normalized.endLocation || 'Destination',
          maxSpeed: normalized.maxSpeed || 70,
        },
      ];
      this.data.vehicles.unshift(normalized);
    }

    await this.saveToLocalStorageAndServer();
    this.notify();
  }

  async deleteVehicle(id) {
    this.data.vehicles = this.data.vehicles.filter((v) => v.id !== id);
    this.expandedVehicleIds.delete(id);
    await this.saveToLocalStorageAndServer();
    this.notify();
  }

  async updateConfig(patch) {
    this.data.config = { ...this.data.config, ...patch };
    if (patch.liveEnabled !== undefined) {
      this.liveEnabled = Boolean(patch.liveEnabled);
    }
    await this.saveToLocalStorageAndServer();
    this.notify();
  }

  async updateColumns(nextColumns) {
    this.data.columns = nextColumns;
    await this.saveToLocalStorageAndServer();
    this.notify();
  }
}
