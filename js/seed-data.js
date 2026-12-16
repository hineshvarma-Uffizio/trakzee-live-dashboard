/**
 * Baseline seed dataset & metadata aligned 1:1 with Trakzee Today Activity report.
 * Completely self-contained for isolated local live simulation & sandbox editing.
 */

export const COMPANIES = [
  'ABC Logistic',
  'XYZ Transport',
  'HP Company',
  'Planet Eco Building Materials LLC',
  'Uffizio Indonesia',
  'Uffizio Thailand',
];

export const BRANCH_META = [
  { name: 'HP Branch 1', company: 'HP Company', region: 'West India', lat: 19.076, lng: 72.8777 },
  { name: 'HP Branch 2', company: 'HP Company', region: 'West India', lat: 18.5204, lng: 73.8567 },
  { name: 'Valsad', company: 'HP Company', region: 'Gujarat', lat: 20.5992, lng: 72.9342 },
  { name: 'Delhi Branch', company: 'ABC Logistic', region: 'North India', lat: 28.6139, lng: 77.209 },
  { name: 'Mumbai Branch', company: 'ABC Logistic', region: 'West India', lat: 19.1136, lng: 72.8697 },
  { name: 'Planet Eco Abu Dhabi', company: 'Planet Eco Building Materials LLC', region: 'UAE', lat: 24.4539, lng: 54.3773 },
  { name: 'Planet Eco Ajman', company: 'Planet Eco Building Materials LLC', region: 'UAE', lat: 25.4052, lng: 55.5136 },
  { name: 'Planet Eco AL Khabaisi', company: 'Planet Eco Building Materials LLC', region: 'UAE', lat: 25.2769, lng: 55.335 },
  { name: 'Planet Eco AL Nakheel', company: 'Planet Eco Building Materials LLC', region: 'UAE', lat: 25.7895, lng: 55.9432 },
  { name: 'Indonesia', company: 'Uffizio Indonesia', region: 'APAC', lat: -6.2088, lng: 106.8456 },
  { name: 'Thailand', company: 'Uffizio Thailand', region: 'APAC', lat: 13.7563, lng: 100.5018 },
];

export const DEFAULT_REPORT_TABS = [
  { id: 'today-activity', label: 'Today Activity', closable: true },
  { id: 'media-gallery', label: 'Media Gallery', closable: true },
  { id: 'fuel-economy', label: 'Fuel Economy', closable: true },
  { id: 'geofence', label: 'Geofence', closable: true },
  { id: 'temperature', label: 'Temperature', closable: true },
  { id: 'travel', label: 'Travel', closable: true },
];

export const REPORT_CATALOG = [
  { category: 'Activity', items: [
    { id: 'today-activity', label: 'Today Activity', desc: 'Daily vehicle state, distance, odometer, speed & trip drill-down' },
    { id: 'live-dashboard', label: 'Live Fleet Dashboard', desc: 'Live KPI cards, status donut, branch comparison & telemetry stream' },
    { id: 'travel', label: 'Travel', desc: 'Route segments, trip logs and location checkpoints' },
  ]},
  { category: 'Safety & Video Telematics', items: [
    { id: 'media-gallery', label: 'Media Gallery', desc: 'Dashcam & ADAS event snapshots' },
  ]},
  { category: 'Fuel & Sensors', items: [
    { id: 'fuel-economy', label: 'Fuel Economy', desc: 'Fuel consumption, refuels and mileage analytics' },
    { id: 'temperature', label: 'Temperature', desc: 'Cold-chain reefer sensor monitoring' },
    { id: 'geofence', label: 'Geofence', desc: 'Zone entry/exit and dwell duration' },
  ]},
];

export const DEFAULT_COLUMNS = [
  { key: 'vehicleNo', label: 'Vehicle No', visible: true, pinned: true, sortable: true, group: null },
  { key: 'employeeNo', label: 'Employee No', visible: true, pinned: true, sortable: true, group: null },
  { key: 'imei', label: 'IMEI No', visible: true, pinned: false, sortable: false, group: null },
  { key: 'startLocation', label: 'Start Location', visible: true, pinned: false, sortable: true, group: null },
  { key: 'startOdometer', label: 'Start Odometer', visible: true, pinned: false, sortable: true, group: null },
  { key: 'firstIgnitionOn', label: 'First Ignition ON', visible: true, pinned: false, sortable: true, group: null },
  { key: 'distanceKm', label: 'Distance', visible: true, pinned: false, sortable: true, group: null },
  { key: 'compareBar', label: 'Running V/S Stop', visible: true, pinned: false, sortable: false, group: null },
  { key: 'runningSec', label: 'Running (HH:MM:SS)', visible: true, pinned: false, sortable: true, group: null },
  { key: 'idleSec', label: 'Idle (HH:MM:SS)', visible: true, pinned: false, sortable: true, group: null },
  { key: 'stopSec', label: 'Stop (HH:MM:SS)', visible: true, pinned: false, sortable: true, group: null },
  { key: 'inactiveSec', label: 'Inactive (HH:MM:SS)', visible: true, pinned: false, sortable: true, group: null },
  { key: 'durationSec', label: 'Duration (HH:MM:SS)', visible: true, pinned: false, sortable: true, group: null },
  { key: 'workDurationSec', label: 'Work Duration', visible: true, pinned: false, sortable: true, group: null },
  { key: 'workingDays', label: 'Working Days', visible: true, pinned: false, sortable: true, group: null },
  { key: 'maxStoppageSec', label: 'Max Stoppage', visible: true, pinned: false, sortable: true, group: null },
  { key: 'idleCount', label: 'No of Idle', visible: true, pinned: false, sortable: true, group: null },
  { key: 'avgSpeed', label: 'AVG', visible: true, pinned: false, sortable: true, group: 'Speed' },
  { key: 'maxSpeed', label: 'MAX', visible: true, pinned: false, sortable: true, group: 'Speed' },
  { key: 'costDistance', label: 'Distance', visible: true, pinned: false, sortable: true, group: 'Cost based on' },
  { key: 'costDuration', label: 'Duration', visible: true, pinned: false, sortable: true, group: 'Cost based on' },
  { key: 'overSpeedCount', label: 'Over speed', visible: true, pinned: false, sortable: true, group: null },
  { key: 'alertsCount', label: 'Alert(s)', visible: true, pinned: false, sortable: true, group: null },
  { key: 'endOdometer', label: 'End Odometer', visible: true, pinned: false, sortable: true, group: null },
  { key: 'lastIgnitionOff', label: 'Last Ignition OFF', visible: true, pinned: false, sortable: true, group: null },
  { key: 'endLocation', label: 'End Location', visible: true, pinned: false, sortable: true, group: null },
  { key: 'playback', label: 'Playback', visible: true, pinned: false, sortable: false, group: null },
];

export const DEFAULT_DASHBOARD_CONFIG = {
  title: 'Today Activity',
  subtitle: 'Real-time operational telemetry & utilization',
  brandName: 'Trakzee',
  distanceUnit: 'km',
  currencySymbol: '₹',
  ratePerKm: 1.5,
  ratePerHour: 88,
  overspeedLimit: 80,
  compareLeft: 'runningSec',
  compareRight: 'stopSec',
  refreshIntervalMs: 3000,
  liveEnabled: true,
  themeMode: 'light',
  accentColor: '#0089FF',
  widgets: [
    { id: 'kpi_strip', label: 'Executive Live KPI Strip', visible: true, order: 0 },
    { id: 'chart_status', label: 'Fleet Status Distribution', visible: true, order: 1 },
    { id: 'chart_branches', label: 'Branch Distance & Running/Stop', visible: true, order: 2 },
    { id: 'chart_timeline', label: '24h Fleet Activity & Speed Curve', visible: true, order: 3 },
    { id: 'live_feed', label: 'Live Telemetry & Alert Stream', visible: true, order: 4 },
  ],
};

export const DEFAULT_SAVED_FILTERS = [
  {
    id: 'preset-alerts',
    name: 'High Alert Vehicles (>= 4 alerts)',
    filters: { status: 'all', minAlerts: 4, minDistanceKm: 0, companies: [], branches: [] },
  },
  {
    id: 'preset-longhaul',
    name: 'Long-Haul Active (> 400 km)',
    filters: { status: 'running', minAlerts: 0, minDistanceKm: 400, companies: [], branches: [] },
  },
];

export const DEFAULT_SCHEDULES = [
  {
    id: 'sch-weekly',
    title: 'Weekly Operations Summary',
    status: 'ACTIVE',
    cadence: 'Every week (Mon) · This Week · 09:00',
    format: 'XLS',
  },
  {
    id: 'sch-daily',
    title: 'Daily Fuel & Activity Audit',
    status: 'ACTIVE',
    cadence: 'Every day · Today · 21:00',
    format: 'PDF',
  },
];

const ROUTE_PAIRS = {
  'HP Branch 1': [['Pune', 'Mumbai'], ['Thane Depot', 'Bhiwandi Hub'], ['Navi Mumbai', 'Panvel']],
  'HP Branch 2': [['Pune Depot', 'Chakan MIDC'], ['Hinjewadi', 'Satara Bypass']],
  Valsad: [['Chembur Dep', 'Surat Hazira'], ['Valsad Yard', 'Vapi GIDC']],
  'Delhi Branch': [['Okhla Hub', 'Gurugram IMT'], ['Noida Sec 63', 'Faridabad']],
  'Mumbai Branch': [['Andheri East', 'JNPT Port'], ['Wadala Yard', 'Kalyan']],
  'Planet Eco Abu Dhabi': [['Mussafah ICAD', 'Khalifa Port'], ['Al Mafraq', 'Yas Island']],
  'Planet Eco Ajman': [['Ajman Industrial', 'Sharjah Port'], ['Al Jurf', 'Umm Al Quwain']],
  'Planet Eco AL Khabaisi': [['Al Khabaisi', 'Jebel Ali Free Zone'], ['Al Quoz', 'DIP Yard']],
  'Planet Eco AL Nakheel': [['Al Nakheel', 'RAK Port'], ['Al Hamra', 'Fujairah Terminal']],
  Indonesia: [['Tanjung Priok', 'Cikarang Industrial'], ['Bekasi Hub', 'Karawang']],
  Thailand: [['Lat Krabang', 'Laem Chabang Port'], ['Bang Na Depot', 'Rayong Yard']],
};

const EXTRA_BRANCH_QUOTAS = [
  { branch: 'HP Branch 2', count: 5 },
  { branch: 'Valsad', count: 4 },
  { branch: 'Delhi Branch', count: 5 },
  { branch: 'Mumbai Branch', count: 6 },
  { branch: 'Planet Eco Abu Dhabi', count: 4 },
  { branch: 'Planet Eco Ajman', count: 4 },
  { branch: 'Planet Eco AL Khabaisi', count: 4 },
  { branch: 'Planet Eco AL Nakheel', count: 3 },
  { branch: 'Indonesia', count: 4 },
  { branch: 'Thailand', count: 4 },
];

const NAMED_ASSETS = [
  { vehicleNo: 'Fuel - 130001', employeeNo: 'EMP-1040', imei: '861049506160', branch: 'Valsad', startLocation: 'Chembur Dep', endLocation: 'Surat Hazira', distanceKm: 695.40, overSpeedCount: 2, alertsCount: 6, maxSpeed: 93, type: 'Tanker' },
  { vehicleNo: 'Tire Management - 12', employeeNo: 'EMP-1042', imei: '861049506201', branch: 'Mumbai Branch', startLocation: 'Andheri East', endLocation: 'JNPT Port', distanceKm: 528.80, overSpeedCount: 1, alertsCount: 4, maxSpeed: 84, type: 'Truck' },
  { vehicleNo: 'Mercedes GLE 300', employeeNo: 'EMP-1043', imei: '861049506219', branch: 'Delhi Branch', startLocation: 'Okhla Hub', endLocation: 'Gurugram IMT', distanceKm: 284.10, overSpeedCount: 3, alertsCount: 5, maxSpeed: 96, type: 'SUV' },
  { vehicleNo: 'RPM - 130004', employeeNo: 'EMP-1044', imei: '861049506233', branch: 'HP Branch 2', startLocation: 'Pune Depot', endLocation: 'Chakan MIDC', distanceKm: 612.45, overSpeedCount: 2, alertsCount: 5, maxSpeed: 89, type: 'Truck' },
  { vehicleNo: 'Temperature - 1005', employeeNo: 'EMP-1045', imei: '861049506247', branch: 'Mumbai Branch', startLocation: 'Wadala Yard', endLocation: 'Kalyan', distanceKm: 486.90, overSpeedCount: 1, alertsCount: 7, maxSpeed: 81, type: 'Reefer' },
  { vehicleNo: 'BUS - 130003', employeeNo: 'EMP-1046', imei: '861049506259', branch: 'HP Branch 2', startLocation: 'Hinjewadi', endLocation: 'Satara Bypass', distanceKm: 418.60, overSpeedCount: 0, alertsCount: 2, maxSpeed: 74, type: 'Bus' },
  { vehicleNo: 'SOC - 130002', employeeNo: 'EMP-1047', imei: '861049506271', branch: 'HP Branch 2', startLocation: 'Pimpri Yard', endLocation: 'Talegaon', distanceKm: 312.50, overSpeedCount: 0, alertsCount: 1, maxSpeed: 76, type: 'EV' },
  { vehicleNo: 'Scania - 1004', employeeNo: 'EMP-1048', imei: '861049506285', branch: 'Planet Eco Abu Dhabi', startLocation: 'Mussafah ICAD', endLocation: 'Khalifa Port', distanceKm: 720.10, overSpeedCount: 4, alertsCount: 7, maxSpeed: 98, type: 'Truck' },
  { vehicleNo: 'MH14EF9012', employeeNo: 'EMP-1041', imei: '861049506188', branch: 'HP Branch 2', startLocation: 'Pune Depot', endLocation: 'Chakan MIDC', distanceKm: 142.35, overSpeedCount: 0, alertsCount: 1, maxSpeed: 72, type: 'Van' },
];

function deterministicRand(seed) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

function makeTripsForVehicle(v, seed) {
  if (v.status === 'inactive') return [];
  if (v.vehicleNo === 'MH12DP1616' && seed === 0) {
    return [
      { id: `${v.vehicleNo}-T1`, date: '31-07-2026', firstIgnition: '07:15 AM', startLocation: 'Pune Depot', distanceKm: 42.60, runningSec: 4815, idleSec: 1110, stopSec: 80475, alerts: 0, lastIgnition: '08:15 AM', endLocation: 'Pune City', maxSpeed: 64 },
      { id: `${v.vehicleNo}-T2`, date: '31-07-2026', firstIgnition: '09:05 AM', startLocation: 'Pune City', distanceKm: 185.40, runningSec: 11400, idleSec: 2700, stopSec: 72300, alerts: 0, lastIgnition: '11:45 AM', endLocation: 'Lonavala', maxSpeed: 82 },
      { id: `${v.vehicleNo}-T3`, date: '31-07-2026', firstIgnition: '12:15 PM', startLocation: 'Lonavala', distanceKm: 245.10, runningSec: 14215, idleSec: 3905, stopSec: 68280, alerts: 0, lastIgnition: '01:55 PM', endLocation: 'Panvel Hub', maxSpeed: 88 },
      { id: `${v.vehicleNo}-T4`, date: '31-07-2026', firstIgnition: '02:10 PM', startLocation: 'Panvel Hub', distanceKm: 162.15, runningSec: 8400, idleSec: 2100, stopSec: 75900, alerts: 0, lastIgnition: '02:58 PM', endLocation: 'Vashi Yard', maxSpeed: 79 },
      { id: `${v.vehicleNo}-T5`, date: '31-07-2026', firstIgnition: '03:02 PM', startLocation: 'Vashi Yard', distanceKm: 100.00, runningSec: 5300, idleSec: 1300, stopSec: 79800, alerts: 0, lastIgnition: '03:22 PM', endLocation: 'Mumbai', maxSpeed: 74 },
    ];
  }

  const tripCount = 3 + (seed % 3);
  const trips = [];
  let remDist = Number(v.distanceKm);
  let remRun = v.runningSec;
  let remIdle = v.idleSec;
  let remStop = v.stopSec;
  let remAlerts = v.alertsCount;
  const waypoints = [v.startLocation, 'Transit Hub A', 'Highway Toll', 'City Ring Rd', v.endLocation];

  for (let i = 0; i < tripCount; i++) {
    const isLast = i === tripCount - 1;
    const share = isLast ? 1 : 1 / (tripCount - i + 0.35);
    const tDist = isLast ? Math.max(0, Number(remDist.toFixed(2))) : Number((remDist * share).toFixed(2));
    const tRun = isLast ? Math.max(0, remRun) : Math.round(remRun * share);
    const tIdle = isLast ? Math.max(0, remIdle) : Math.round(remIdle * share);
    const tStop = isLast ? Math.max(0, remStop) : Math.round(remStop * share);
    const tAlerts = isLast ? Math.max(0, remAlerts) : Math.min(remAlerts, (seed + i) % 3 === 0 ? 1 : 0);

    remDist = Math.max(0, remDist - tDist);
    remRun = Math.max(0, remRun - tRun);
    remIdle = Math.max(0, remIdle - tIdle);
    remStop = Math.max(0, remStop - tStop);
    remAlerts = Math.max(0, remAlerts - tAlerts);

    const startH = 6 + i * 2;
    const endH = startH + 1;
    const fmt = (h, m) => `${String(h > 12 ? h - 12 : h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;

    trips.push({
      id: `${v.vehicleNo}-T${i + 1}`,
      date: '02-09-2026',
      firstIgnition: fmt(startH, 10 + ((seed + i) % 35)),
      startLocation: i === 0 ? v.startLocation : waypoints[(i + seed) % (waypoints.length - 1)],
      distanceKm: tDist,
      runningSec: tRun,
      idleSec: tIdle,
      stopSec: tStop,
      alerts: tAlerts,
      lastIgnition: fmt(endH, 15 + ((seed + i * 2) % 35)),
      endLocation: isLast ? v.endLocation : waypoints[(i + 1 + seed) % (waypoints.length - 1)],
      maxSpeed: Math.max(42, v.maxSpeed - (tripCount - i) * 3),
    });
  }
  return trips;
}

function buildPlateForBranch(branchName, index) {
  if (branchName.includes('Abu Dhabi')) return `AUH-${41000 + index * 17}`;
  if (branchName.includes('Ajman')) return `AJM-${22000 + index * 19}`;
  if (branchName.includes('AL Khabaisi')) return `DXB-${71500 + index * 23}`;
  if (branchName.includes('AL Nakheel')) return `RAK-${18400 + index * 13}`;
  if (branchName === 'Indonesia') return `B ${1420 + index * 31} TZK`;
  if (branchName === 'Thailand') return `BKK-${7010 + index * 29}`;
  if (branchName === 'Delhi Branch') return `DL01GC${4100 + index * 11}`;
  if (branchName === 'Valsad') return `GJ15AT${2200 + index * 13}`;
  if (branchName === 'Mumbai Branch') return `MH03CV${6100 + index * 17}`;
  return `MH12TZ${3010 + index * 19}`;
}

export function createSeedVehicles() {
  const vehicles = [];
  let seq = 0;

  const pushVehicle = (raw) => {
    const branchInfo = BRANCH_META.find((b) => b.name === raw.branch) || BRANCH_META[0];
    const distKm = Number(raw.distanceKm.toFixed(2));
    const endOdometer = Math.round(raw.startOdometer + distKm);
    const isInactive = raw.status === 'inactive';
    const currentSpeed = raw.status === 'running' ? Math.max(26, raw.avgSpeed) : 0;

    const v = {
      id: `veh-${seq + 1}`,
      vehicleNo: raw.vehicleNo,
      employeeNo: raw.employeeNo,
      imei: raw.imei,
      company: raw.company || branchInfo.company,
      branch: raw.branch,
      group: raw.group || 'Heavy Haulage',
      type: raw.type || 'Truck',
      brand: raw.brand || 'Tata',
      model: raw.model || 'Prima 5530',
      status: raw.status,
      startLocation: raw.startLocation,
      endLocation: raw.endLocation,
      startOdometer: raw.startOdometer,
      endOdometer,
      firstIgnitionOn: raw.firstIgnitionOn,
      lastIgnitionOff: raw.lastIgnitionOff,
      distanceKm: distKm,
      runningSec: raw.runningSec,
      idleSec: raw.idleSec,
      stopSec: raw.stopSec,
      inactiveSec: raw.inactiveSec,
      durationSec: isInactive ? 86400 : raw.runningSec + raw.idleSec + raw.stopSec + raw.inactiveSec,
      workDurationSec: isInactive ? 0 : 28800,
      workingDays: isInactive ? 0 : 1,
      maxStoppageSec: raw.maxStoppageSec,
      idleCount: raw.idleCount,
      avgSpeed: isInactive ? 0 : raw.avgSpeed,
      maxSpeed: isInactive ? 0 : raw.maxSpeed,
      overSpeedCount: raw.overSpeedCount,
      alertsCount: raw.alertsCount,
      costDistance: raw.costDistance,
      costDuration: raw.costDuration,
      currentSpeed,
      lat: Number((branchInfo.lat + (deterministicRand(seq * 3) - 0.5) * 0.25).toFixed(4)),
      lng: Number((branchInfo.lng + (deterministicRand(seq * 5) - 0.5) * 0.25).toFixed(4)),
      trips: [],
    };
    v.trips = makeTripsForVehicle(v, seq);
    vehicles.push(v);
    seq += 1;
  };

  // Exact Page 1 Rows 1-10 matching observed Trakzee Today Activity rows
  const page1Imeis = [
    '861012011562', '861012011572', '861012011582', '861012011592', '861012011602',
    '861012011612', '861012011622', '861012011631', '861012011641', '861012011472',
  ];
  const page1Emps = [
    'EMP-1217161', 'EMP-1217162', 'EMP-1217163', 'EMP-1217164', 'EMP-1217165',
    'EMP-1217166', 'EMP-1217167', 'EMP-1217168', 'EMP-1217169', 'EMP-12162610',
  ];
  const page1Odos = [
    632527720, 632528240, 632528760, 632529280, 632529800,
    632530320, 632530840, 632531360, 632531880, 6324161200,
  ];
  const page1OffTimes = [
    '03:22 PM', '04:59 PM', '01:56 PM', '03:22 PM', '04:59 PM',
    '01:56 PM', '03:22 PM', '04:59 PM', '01:56 PM', '03:22 PM',
  ];

  for (let i = 0; i < 10; i++) {
    pushVehicle({
      vehicleNo: 'MH12DP1616',
      employeeNo: page1Emps[i],
      imei: page1Imeis[i],
      branch: 'HP Branch 1',
      company: 'HP Company',
      group: 'Heavy Haulage',
      type: 'Truck',
      brand: 'Tata',
      model: 'Prima 5530',
      status: i < 7 ? 'running' : i < 9 ? 'idle' : 'stop',
      startLocation: 'Pune',
      endLocation: 'Mumbai',
      startOdometer: page1Odos[i],
      distanceKm: 735.25,
      runningSec: 44130,
      idleSec: 11115,
      stopSec: 31155,
      inactiveSec: 0,
      maxStoppageSec: 15300,
      idleCount: 1,
      avgSpeed: 58,
      maxSpeed: 88,
      overSpeedCount: 0,
      alertsCount: 0,
      costDistance: 1050,
      costDuration: 700,
      firstIgnitionOn: '07:15 AM',
      lastIgnitionOff: page1OffTimes[i],
    });
  }

  // Remaining 43 vehicles across the other 10 branches (total = 53 records)
  let namedIdx = 0;
  const statusPool = ['running', 'running', 'stop', 'idle', 'running', 'stop', 'inactive'];
  for (const quota of EXTRA_BRANCH_QUOTAS) {
    const branchInfo = BRANCH_META.find((b) => b.name === quota.branch) || BRANCH_META[0];
    const routes = ROUTE_PAIRS[quota.branch] || [['Depot', 'Terminal']];
    for (let i = 0; i < quota.count; i++) {
      const r1 = deterministicRand(seq * 11 + i);
      const r2 = deterministicRand(seq * 17 + i);
      const named = namedIdx < NAMED_ASSETS.length ? NAMED_ASSETS[namedIdx++] : null;
      const status = named?.vehicleNo === 'MH14EF9012' ? 'stop' : statusPool[(seq + i) % statusPool.length];
      const isInactive = status === 'inactive';

      const runningSec = isInactive ? 0 : Math.round((5.0 + r1 * 6.5) * 3600);
      const idleSec = isInactive ? 0 : Math.round((0.8 + r2 * 2.5) * 3600);
      const inactiveSec = isInactive ? 86400 : (seq % 8 === 0 ? 7200 : 0);
      const stopSec = isInactive ? 0 : Math.max(3600, 86400 - runningSec - idleSec - inactiveSec);
      const avgSpeed = isInactive ? 0 : Math.round(40 + r1 * 20);
      const maxSpeed = isInactive ? 0 : (named?.maxSpeed ?? Math.round(avgSpeed + 18 + r2 * 20));
      const distanceKm = isInactive ? 0 : (named?.distanceKm ?? Number((260 + r1 * 320).toFixed(2)));
      const overSpeedCount = isInactive ? 0 : (named?.overSpeedCount ?? (maxSpeed > 82 ? 1 + (seq % 3) : 0));
      const alertsCount = isInactive ? 0 : (named?.alertsCount ?? (overSpeedCount + (seq % 4 === 0 ? 2 : 1)));
      const route = routes[i % routes.length];

      pushVehicle({
        vehicleNo: named?.vehicleNo ?? buildPlateForBranch(quota.branch, i + 1),
        employeeNo: named?.employeeNo ?? `EMP-${1100 + seq}`,
        imei: named?.imei ?? `86104950${String(6300 + seq * 13).padStart(4, '0')}`,
        branch: named?.branch ?? quota.branch,
        company: seq % 6 === 0 && quota.branch === 'Mumbai Branch' ? 'XYZ Transport' : branchInfo.company,
        group: named?.type === 'Reefer' ? 'Cold Chain' : 'Heavy Haulage',
        type: named?.type ?? 'Truck',
        brand: 'Ashok Leyland',
        model: '4220 HG',
        status,
        startLocation: named?.startLocation ?? route[0],
        endLocation: named?.endLocation ?? route[1],
        startOdometer: 120000 + seq * 11400,
        distanceKm,
        runningSec,
        idleSec,
        stopSec,
        inactiveSec,
        maxStoppageSec: isInactive ? 86400 : Math.round(6000 + r2 * 11000),
        idleCount: isInactive ? 0 : 4 + (seq % 10),
        avgSpeed,
        maxSpeed,
        overSpeedCount,
        alertsCount,
        costDistance: Math.round(distanceKm * 1.5),
        costDuration: Math.round((runningSec / 3600) * 62),
        firstIgnitionOn: isInactive ? '--' : '07:15 AM',
        lastIgnitionOff: isInactive ? '--' : '03:22 PM',
      });
    }
  }

  return vehicles;
}

export function createSeedAlerts(vehicles) {
  return vehicles
    .filter((v) => v.alertsCount > 0 || v.overSpeedCount > 0)
    .slice(0, 16)
    .map((v, idx) => ({
      id: `alt-${idx + 1}`,
      vehicleId: v.id,
      vehicleNo: v.vehicleNo,
      branch: v.branch,
      severity: v.overSpeedCount >= 2 || v.alertsCount >= 5 ? 'critical' : 'warning',
      type:
        v.type === 'Reefer'
          ? 'Temp Threshold'
          : v.overSpeedCount > 0
            ? 'Overspeed Violation'
            : 'Excessive Idle',
      message:
        v.overSpeedCount > 0
          ? `Peak ${v.maxSpeed} km/h on ${v.startLocation} → ${v.endLocation}`
          : `Idling alert (${Math.round(v.idleSec / 60)}m accumulated) at ${v.endLocation}`,
      timestamp: `${String(15 - (idx % 6)).padStart(2, '0')}:${String(54 - idx * 3).padStart(2, '0')}:18`,
    }));
}

export function createInitialBaselineState() {
  const vehicles = createSeedVehicles();
  return {
    version: 2,
    config: JSON.parse(JSON.stringify(DEFAULT_DASHBOARD_CONFIG)),
    columns: JSON.parse(JSON.stringify(DEFAULT_COLUMNS)),
    tabs: JSON.parse(JSON.stringify(DEFAULT_REPORT_TABS)),
    vehicles,
    alerts: createSeedAlerts(vehicles),
    savedFilters: JSON.parse(JSON.stringify(DEFAULT_SAVED_FILTERS)),
    schedules: JSON.parse(JSON.stringify(DEFAULT_SCHEDULES)),
    favorites: ['today-activity'],
  };
}
