/**
 * Fleet telemetry simulation, aggregation, formatting, and filtering utilities.
 */

export function formatHMS(totalSeconds) {
  const secs = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatHM(totalSeconds) {
  const secs = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export function formatDistance(km, unit = 'km') {
  const factor = unit === 'mi' ? 0.621371 : 1;
  return (Number(km || 0) * factor).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatCurrency(amount, symbol = '₹') {
  const val = Math.round(Number(amount || 0));
  return `${symbol}${val.toLocaleString('en-IN')}`;
}

export function formatNumber(n) {
  return Number(n || 0).toLocaleString('en-IN');
}

export function applyVehicleFilters(vehicles, filters) {
  const {
    companies = [],
    branches = [],
    vehicleIds = [],
    status = 'all',
    search = '',
    searchField = 'all',
    group = 'all',
    type = 'all',
    brand = 'all',
    model = 'all',
    minDistanceKm = 0,
    minRunningHours = 0,
    minAlerts = 0,
    onlyAlerts = false,
  } = filters;

  const query = search.trim().toLowerCase();

  return vehicles.filter((v) => {
    if (companies.length > 0 && !companies.includes(v.company)) return false;
    if (branches.length > 0 && !branches.includes(v.branch)) return false;
    if (vehicleIds.length > 0 && !vehicleIds.includes(v.id)) return false;
    if (status !== 'all') {
      if (status === 'alerts' && !(v.alertsCount > 0)) return false;
      if (status !== 'alerts' && v.status !== status) return false;
    }
    if (onlyAlerts && !(v.alertsCount > 0)) return false;
    if (group !== 'all' && v.group !== group) return false;
    if (type !== 'all' && v.type !== type) return false;
    if (brand !== 'all' && v.brand !== brand) return false;
    if (model !== 'all' && v.model !== model) return false;
    if (minDistanceKm > 0 && Number(v.distanceKm) < minDistanceKm) return false;
    if (minRunningHours > 0 && Number(v.runningSec) / 3600 < minRunningHours) return false;
    if (minAlerts > 0 && Number(v.alertsCount) < minAlerts) return false;

    if (query) {
      if (searchField !== 'all') {
        const val = String(v[searchField] ?? '').toLowerCase();
        if (!val.includes(query)) return false;
      } else {
        const hay = [
          v.vehicleNo,
          v.employeeNo,
          v.imei,
          v.company,
          v.branch,
          v.startLocation,
          v.endLocation,
          v.status,
          v.brand,
          v.model,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }
    }
    return true;
  });
}

export function computeFleetSummary(vehicles) {
  const counts = { total: vehicles.length, running: 0, idle: 0, stop: 0, inactive: 0 };
  let totalDistanceKm = 0;
  let totalRunningSec = 0;
  let totalIdleSec = 0;
  let totalStopSec = 0;
  let totalInactiveSec = 0;
  let totalDurationSec = 0;
  let totalWorkDurationSec = 0;
  let totalWorkingDays = 0;
  let maxStoppageSec = 0;
  let totalIdleCount = 0;
  let speedSum = 0;
  let speedCount = 0;
  let maxSpeed = 0;
  let totalCostDistance = 0;
  let totalCostDuration = 0;
  let totalOverSpeed = 0;
  let totalAlerts = 0;

  for (const v of vehicles) {
    counts[v.status] = (counts[v.status] || 0) + 1;
    totalDistanceKm += Number(v.distanceKm || 0);
    totalRunningSec += Number(v.runningSec || 0);
    totalIdleSec += Number(v.idleSec || 0);
    totalStopSec += Number(v.stopSec || 0);
    totalInactiveSec += Number(v.inactiveSec || 0);
    totalDurationSec += Number(v.durationSec || 0);
    totalWorkDurationSec += Number(v.workDurationSec || 0);
    totalWorkingDays += Number(v.workingDays || 0);
    if (Number(v.maxStoppageSec || 0) > maxStoppageSec) {
      maxStoppageSec = Number(v.maxStoppageSec || 0);
    }
    totalIdleCount += Number(v.idleCount || 0);
    if (Number(v.avgSpeed || 0) > 0) {
      speedSum += Number(v.avgSpeed);
      speedCount += 1;
    }
    if (Number(v.maxSpeed || 0) > maxSpeed) {
      maxSpeed = Number(v.maxSpeed || 0);
    }
    totalCostDistance += Number(v.costDistance || 0);
    totalCostDuration += Number(v.costDuration || 0);
    totalOverSpeed += Number(v.overSpeedCount || 0);
    totalAlerts += Number(v.alertsCount || 0);
  }

  const activeCount = counts.running + counts.idle;
  const utilizationPct = counts.total > 0 ? Math.round((counts.running / counts.total) * 100) : 0;
  const activeTimeTotal = totalRunningSec + totalIdleSec;
  const engineEfficiencyPct =
    activeTimeTotal > 0 ? Math.round((totalRunningSec / activeTimeTotal) * 100) : 0;
  const avgSpeed = speedCount > 0 ? Math.round(speedSum / speedCount) : 0;
  const totalCost = totalCostDistance + totalCostDuration;
  const costPerKm = totalDistanceKm > 0 ? totalCost / totalDistanceKm : 0;

  return {
    counts,
    activeCount,
    utilizationPct,
    engineEfficiencyPct,
    totalDistanceKm: Number(totalDistanceKm.toFixed(2)),
    avgDistanceKm: counts.total > 0 ? Number((totalDistanceKm / counts.total).toFixed(2)) : 0,
    totalRunningSec,
    totalIdleSec,
    totalStopSec,
    totalInactiveSec,
    totalDurationSec,
    totalWorkDurationSec,
    totalWorkingDays,
    maxStoppageSec,
    totalIdleCount,
    avgSpeed,
    maxSpeed,
    totalCostDistance,
    totalCostDuration,
    totalCost,
    costPerKm: Number(costPerKm.toFixed(2)),
    totalOverSpeed,
    totalAlerts,
  };
}

export function aggregateByBranch(vehicles) {
  const map = new Map();
  for (const v of vehicles) {
    if (!map.has(v.branch)) {
      map.set(v.branch, {
        branch: v.branch,
        company: v.company,
        count: 0,
        running: 0,
        idle: 0,
        stop: 0,
        inactive: 0,
        distanceKm: 0,
        runningSec: 0,
        stopSec: 0,
        alerts: 0,
      });
    }
    const row = map.get(v.branch);
    row.count += 1;
    row[v.status] = (row[v.status] || 0) + 1;
    row.distanceKm += Number(v.distanceKm || 0);
    row.runningSec += Number(v.runningSec || 0);
    row.stopSec += Number(v.stopSec || 0);
    row.alerts += Number(v.alertsCount || 0);
  }
  return Array.from(map.values()).sort((a, b) => b.distanceKm - a.distanceKm);
}

export function buildHourlyActivitySeries(vehicles) {
  const summary = computeFleetSummary(vehicles);
  const baseActive = Math.max(4, summary.counts.running + summary.counts.idle);
  const avgSpeedBase = Math.max(32, summary.avgSpeed || 48);
  const curve = [
    0.18, 0.14, 0.12, 0.14, 0.22, 0.41, 0.68, 0.85, 0.94, 0.98, 1.0, 0.95,
    0.82, 0.88, 0.93, 0.96, 0.91, 0.84, 0.72, 0.58, 0.44, 0.34, 0.26, 0.21,
  ];
  return curve.map((factor, hour) => {
    const activeVehicles = Math.min(summary.counts.total, Math.round(baseActive * factor));
    const speed = activeVehicles > 0 ? Math.round(avgSpeedBase * (0.72 + factor * 0.35)) : 0;
    const alerts = hour >= 7 && hour <= 19 ? Math.round((summary.totalAlerts / 14) * factor) : 0;
    return {
      hour,
      label: `${String(hour).padStart(2, '0')}:00`,
      activeVehicles,
      speed,
      alerts,
    };
  });
}

export function simulateLiveTick(vehicles, alerts, config) {
  const intervalSec = Math.max(1, Math.round((config.refreshIntervalMs || 3000) / 1000));
  const ratePerKm = Number(config.ratePerKm || 1.5);
  const ratePerHour = Number(config.ratePerHour || 88);
  const overspeedLimit = Number(config.overspeedLimit || 80);

  const newAlerts = [...alerts];
  const updated = vehicles.map((v, idx) => {
    const copy = { ...v };
    if (copy.status === 'running') {
      const jitter = ((Date.now() / 1000 + idx * 7) % 11) - 5;
      const liveSpeed = Math.max(24, Math.min(108, Math.round((copy.currentSpeed || copy.avgSpeed || 52) + jitter * 0.9)));
      const deltaKm = (liveSpeed * intervalSec) / 3600;
      copy.currentSpeed = liveSpeed;
      copy.distanceKm = Number((Number(copy.distanceKm) + deltaKm).toFixed(2));
      copy.endOdometer = Math.round(Number(copy.startOdometer) + copy.distanceKm);
      copy.runningSec = Number(copy.runningSec) + intervalSec;
      copy.durationSec = Number(copy.durationSec) + intervalSec;
      copy.costDistance = Math.round(copy.distanceKm * ratePerKm);
      copy.costDuration = Math.round((copy.runningSec / 3600) * (ratePerHour * 0.65));
      copy.lat = Number((Number(copy.lat) + (Math.sin(idx + Date.now() / 5000) * 0.0012)).toFixed(4));
      copy.lng = Number((Number(copy.lng) + (Math.cos(idx + Date.now() / 5000) * 0.0012)).toFixed(4));

      if (liveSpeed > copy.maxSpeed) copy.maxSpeed = liveSpeed;
      if (liveSpeed > overspeedLimit && ((idx + Math.floor(Date.now() / 3000)) % 23 === 0)) {
        copy.overSpeedCount = Number(copy.overSpeedCount) + 1;
        copy.alertsCount = Number(copy.alertsCount) + 1;
        const nowStr = new Date().toTimeString().slice(0, 8);
        newAlerts.unshift({
          id: `alt-live-${Date.now()}-${idx}`,
          vehicleId: copy.id,
          vehicleNo: copy.vehicleNo,
          branch: copy.branch,
          severity: 'critical',
          type: 'Live Overspeed',
          message: `${liveSpeed} km/h (limit ${overspeedLimit} km/h) near ${copy.endLocation}`,
          timestamp: nowStr,
        });
      }
    } else if (copy.status === 'idle') {
      copy.currentSpeed = 0;
      copy.idleSec = Number(copy.idleSec) + intervalSec;
      copy.durationSec = Number(copy.durationSec) + intervalSec;
    } else if (copy.status === 'stop') {
      copy.currentSpeed = 0;
      copy.stopSec = Number(copy.stopSec) + intervalSec;
      copy.durationSec = Number(copy.durationSec) + intervalSec;
    } else {
      copy.currentSpeed = 0;
      copy.inactiveSec = Number(copy.inactiveSec) + intervalSec;
    }
    return copy;
  });

  return {
    vehicles: updated,
    alerts: newAlerts.slice(0, 30),
  };
}

export function generateZioInsights(vehicles, config) {
  const summary = computeFleetSummary(vehicles);
  const byDist = [...vehicles].sort((a, b) => b.distanceKm - a.distanceKm);
  const byAlerts = [...vehicles].sort((a, b) => b.alertsCount - a.alertsCount);
  const byIdle = [...vehicles].sort((a, b) => b.idleSec - a.idleSec);
  const branches = aggregateByBranch(vehicles);

  const topMover = byDist[0];
  const topRisk = byAlerts[0];
  const topIdle = byIdle[0];
  const topBranch = branches[0];

  return {
    headline: `${summary.counts.running} of ${summary.counts.total} vehicles running (${summary.utilizationPct}% fleet utilization)`,
    bullets: [
      topMover
        ? `Top distance leader: ${topMover.vehicleNo} (${topMover.branch}) covered ${formatDistance(topMover.distanceKm, config.distanceUnit)} ${config.distanceUnit}.`
        : 'No active vehicle distance recorded.',
      topRisk && topRisk.alertsCount > 0
        ? `Highest alert vehicle: ${topRisk.vehicleNo} with ${topRisk.alertsCount} alerts & ${topRisk.overSpeedCount} overspeed events (peak ${topRisk.maxSpeed} km/h).`
        : 'Zero active safety alerts across current filter.',
      topIdle
        ? `Idle optimization opportunity: ${topIdle.vehicleNo} accumulated ${formatHM(topIdle.idleSec)} idle time (${topIdle.idleCount} idle stops).`
        : 'No idle anomalies found.',
      topBranch
        ? `Busiest branch: ${topBranch.branch} (${topBranch.count} vehicles, ${formatDistance(topBranch.distanceKm, config.distanceUnit)} ${config.distanceUnit}).`
        : '',
    ].filter(Boolean),
  };
}

export function buildClientCsv(vehicles, includeDetails = false, distanceUnit = 'km') {
  const unitLabel = distanceUnit === 'mi' ? 'mi' : 'km';
  const factor = distanceUnit === 'mi' ? 0.621371 : 1;
  const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = [[
    'Row Type', 'Vehicle No', 'Employee No', 'IMEI No', 'Company', 'Branch', 'Status',
    'Start Location', 'Start Odometer', 'First Ignition ON', `Distance (${unitLabel})`,
    'Running (HH:MM:SS)', 'Idle (HH:MM:SS)', 'Stop (HH:MM:SS)', 'Inactive (HH:MM:SS)',
    'Duration (HH:MM:SS)', 'Work Duration', 'Working Days', 'Max Stoppage', 'No of Idle',
    'AVG Speed', 'MAX Speed', 'Cost Distance (INR)', 'Cost Duration (INR)', 'Over Speed',
    'Alert(s)', 'End Odometer', 'Last Ignition OFF', 'End Location',
  ]];

  for (const v of vehicles) {
    const dist = (Number(v.distanceKm || 0) * factor).toFixed(2);
    rows.push([
      'Summary', v.vehicleNo, v.employeeNo, v.imei, v.company, v.branch, String(v.status || '').toUpperCase(),
      v.startLocation, v.startOdometer, v.firstIgnitionOn, dist,
      formatHMS(v.runningSec), formatHMS(v.idleSec), formatHMS(v.stopSec), formatHMS(v.inactiveSec),
      formatHMS(v.durationSec), formatHMS(v.workDurationSec), v.workingDays, formatHMS(v.maxStoppageSec), v.idleCount,
      v.avgSpeed, v.maxSpeed, v.costDistance, v.costDuration, `${v.overSpeedCount} times`,
      v.alertsCount, v.endOdometer, v.lastIgnitionOff, v.endLocation,
    ]);
    if (includeDetails && Array.isArray(v.trips)) {
      v.trips.forEach((t, idx) => {
        rows.push([
          `Trip #${idx + 1}`, v.vehicleNo, v.employeeNo, v.imei, v.company, v.branch, t.date,
          t.startLocation, '', t.firstIgnition, (Number(t.distanceKm || 0) * factor).toFixed(2),
          formatHMS(t.runningSec), formatHMS(t.idleSec), formatHMS(t.stopSec), '', '', '', '', '', '', '', '', '', '', '',
          t.alerts, '', t.lastIgnition, t.endLocation,
        ]);
      });
    }
  }

  return '\uFEFF' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
}
