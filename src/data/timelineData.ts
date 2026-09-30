import { MaterialAsset, MovementHistoryItem } from '../types';

export interface MovementAnalyticsData {
  totalMoves: number;
  areasVisited: number;
  timeInCurrentLocation: string;
  avgDwellTime: string;
  areaBreakdown: {
    areaCode: string;
    areaName: string;
    dwellHours: number;
    percentage: number;
    color: string;
  }[];
}

export const getAssetMovementTimeline = (asset: MaterialAsset): MovementHistoryItem[] => {
  if (asset.uid === 'TGS-2026-08-00847') {
    return [
      {
        id: 'evt-01',
        timestamp: '04-Aug-2026 08:15',
        eventType: 'Tagged & Assigned',
        areaCode: 'Area A',
        zoneCode: 'Zone A-02',
        subZoneCode: 'Sub-Zone A-02-01',
        routeText: 'Area A -> Zone A-02 -> Sub-Zone A-02-01',
        statusVariant: 'success',
      },
      {
        id: 'evt-02',
        timestamp: '04-Aug-2026 10:30',
        eventType: 'Material Moved',
        areaCode: 'Area A',
        zoneCode: 'Zone A-05',
        subZoneCode: 'Sub-Zone A-05-02',
        routeText: 'Area A -> Zone A-05 -> Sub-Zone A-05-02',
        statusVariant: 'warning',
      },
      {
        id: 'evt-03',
        timestamp: '04-Aug-2026 12:45',
        eventType: 'Location Updated',
        areaCode: 'Area B',
        zoneCode: 'Zone B-03',
        subZoneCode: 'Sub-Zone B-03-01',
        routeText: 'Area B -> Zone B-03 -> Sub-Zone B-03-01',
        statusVariant: 'info',
      },
      {
        id: 'evt-04',
        timestamp: '03-Aug-2026 16:20',
        eventType: 'Material Moved',
        areaCode: 'Area C',
        zoneCode: 'Zone C-08',
        subZoneCode: 'Sub-Zone C-08-04',
        routeText: 'Area C -> Zone C-08 -> Sub-Zone C-08-04',
        statusVariant: 'warning',
      },
      {
        id: 'evt-05',
        timestamp: '03-Aug-2026 14:22',
        eventType: 'Last Known Location',
        areaCode: 'Area E',
        zoneCode: 'Zone E-07',
        subZoneCode: 'Sub-Zone E-07-03',
        routeText: 'Area E -> Zone E-07 -> Sub-Zone E-07-03',
        statusVariant: 'danger',
        isLastKnown: true,
      },
    ];
  }

  // Realistic dynamic timeline for other materials
  return [
    {
      id: `${asset.id}-t1`,
      timestamp: asset.registeredAt || '01-Aug-2026 09:00',
      eventType: 'Tagged & Assigned',
      areaCode: 'Area A',
      zoneCode: 'Zone A-01',
      subZoneCode: 'Sub-Zone A-01-01',
      routeText: 'Area A -> Zone A-01 -> Sub-Zone A-01-01',
      statusVariant: 'success',
    },
    {
      id: `${asset.id}-t2`,
      timestamp: '02-Aug-2026 14:30',
      eventType: 'Material Moved',
      areaCode: 'Area B',
      zoneCode: 'Zone B-02',
      subZoneCode: 'Sub-Zone B-02-02',
      routeText: 'Area A -> Area B -> Zone B-02',
      statusVariant: 'warning',
    },
    {
      id: `${asset.id}-t3`,
      timestamp: '03-Aug-2026 11:15',
      eventType: 'Location Updated',
      areaCode: asset.areaCode,
      zoneCode: asset.zoneCode,
      subZoneCode: asset.subZone || `${asset.zoneCode}-01`,
      routeText: `${asset.areaCode} -> ${asset.zoneCode} -> ${asset.subZone || 'Bay 01'}`,
      statusVariant: 'info',
    },
    {
      id: `${asset.id}-t4`,
      timestamp: asset.lastMovedAt || '04-Aug-2026 13:00',
      eventType: asset.tagStatus === 'inactive' ? 'Last Known Location' : 'Location Updated',
      areaCode: asset.areaCode,
      zoneCode: asset.zoneCode,
      subZoneCode: asset.subZone || `${asset.zoneCode}-02`,
      routeText: `${asset.areaCode} -> ${asset.zoneCode} -> ${asset.subZone || 'Staging Bay'}`,
      statusVariant: asset.tagStatus === 'inactive' ? 'danger' : 'success',
      isLastKnown: asset.tagStatus === 'inactive',
    },
  ];
};

export const getAssetAnalytics = (asset: MaterialAsset): MovementAnalyticsData => {
  if (asset.uid === 'TGS-2026-08-00847') {
    return {
      totalMoves: 8,
      areasVisited: 4,
      timeInCurrentLocation: '26h 11m',
      avgDwellTime: '3.2 hours',
      areaBreakdown: [
        { areaCode: 'Area B', areaName: 'Coil Yard', dwellHours: 8.5, percentage: 32, color: '#3b82f6' }, // blue
        { areaCode: 'Area A', areaName: 'Rolling Mill', dwellHours: 7.2, percentage: 28, color: '#10b981' }, // green
        { areaCode: 'Area C', areaName: 'Annealing Bay', dwellHours: 5.8, percentage: 22, color: '#f59e0b' }, // amber
        { areaCode: 'Area E', areaName: 'Open Yard', dwellHours: 4.6, percentage: 18, color: '#ef4444' }, // red
      ],
    };
  }

  // Dynamic analytics for other materials
  const dwellHrs = asset.dwellTimeHours || 12;
  const dwellH = Math.floor(dwellHrs);
  const dwellM = Math.round((dwellHrs - dwellH) * 60);

  // Available plant areas - strictly filter out current area to prevent duplicates
  const candidateAreas = [
    { code: 'Area A', name: 'Cold Rolling Mill (CRM)', color: '#10b981' },
    { code: 'Area B', name: 'Hot Strip Storage Yard', color: '#f59e0b' },
    { code: 'Area C', name: 'Annealing & Processing Bay', color: '#06b6d4' },
    { code: 'Area E', name: 'Pre-Dispatch Staging Deck', color: '#8b5cf6' },
    { code: 'Area F', name: 'Heavy Slag & Bar Storage', color: '#ef4444' },
  ].filter((a) => a.code !== asset.areaCode);

  const secondArea = candidateAreas[0] || { code: 'Area B', name: 'Storage Yard', color: '#f59e0b' };
  const thirdArea = candidateAreas[1] || { code: 'Area C', name: 'Finishing Bay', color: '#06b6d4' };

  return {
    totalMoves: 6,
    areasVisited: 3,
    timeInCurrentLocation: `${dwellH}h ${dwellM}m`,
    avgDwellTime: `${(dwellHrs / 4).toFixed(1)} hours`,
    areaBreakdown: [
      { areaCode: asset.areaCode, areaName: 'Current Location', dwellHours: dwellHrs, percentage: 45, color: '#3b82f6' },
      { areaCode: secondArea.code, areaName: secondArea.name, dwellHours: Number((dwellHrs * 0.75).toFixed(1)) || 6, percentage: 35, color: secondArea.color },
      { areaCode: thirdArea.code, areaName: thirdArea.name, dwellHours: Number((dwellHrs * 0.45).toFixed(1)) || 4, percentage: 20, color: thirdArea.color },
    ],
  };
};

export const downloadAssetHistoryCsv = (asset: MaterialAsset, timeline: MovementHistoryItem[]) => {
  const headers = ['Event ID', 'Timestamp', 'Event Type', 'Area', 'Zone', 'Sub-Zone', 'Route Description', 'Status'];
  const rows = timeline.map((evt) => [
    evt.id,
    `"${evt.timestamp}"`,
    `"${evt.eventType}"`,
    `"${evt.areaCode}"`,
    `"${evt.zoneCode}"`,
    `"${evt.subZoneCode}"`,
    `"${evt.routeText}"`,
    `"${evt.statusVariant}"`,
  ]);

  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [
      `# TATA STEEL - Material Traceability Dossier`,
      `# Material UID: ${asset.uid}`,
      `# Production Order: ${asset.productionOrder}`,
      `# Material Code (UMC): ${asset.umc}`,
      `# Batch Number: ${asset.batchNumber}`,
      `# Serial Number: ${asset.serialNo}`,
      `# Hardware Tag ID: ${asset.trackerUid || asset.bleTagId || 'N/A'}`,
      `# Export Timestamp: ${new Date().toISOString()}`,
      '',
      headers.join(','),
      ...rows.map((r) => r.join(',')),
    ].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Traceability_Audit_${asset.uid}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
