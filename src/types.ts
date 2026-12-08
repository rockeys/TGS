export type MaterialType =
  | 'Cold Rolled Coil (CRCA)'
  | 'Hot Rolled Coil (HRC)'
  | 'TMT Rebar Bundle'
  | 'Wire Rod'
  | 'Alloy Steel Billet'
  | 'Heavy Steel Plate'
  | 'Galvanized Sheet';

export type TagStatus = 'material_tag' | 'active_tag' | 'material_pon' | 'inactive';

export type TrackerType =
  | 'BLE Tag Mini4.0'
  | 'Compact Tracker'
  | 'BLE 5.2 Tag'
  | 'LoRaWAN Long-Range'
  | 'UWB Precision Tag'
  | 'Passive RFID Rugged'
  | 'Cellular 4G/GPS';

export interface TrackerDevice {
  id: string;
  trackerUid: string;
  serialNumber?: string;
  trackerType: TrackerType;
  city?: string;
  plant?: string;
  modelNumber?: string;
  hwVersion?: string;
  macAddress: string;
  bleId?: string;
  dassAccount?: string;
  batteryLevel: number; // percentage 0-100
  signalRssi: number; // dBm e.g. -65
  firmwareVersion: string;
  pingIntervalSec: number;
  status: 'active' | 'standby' | 'low_battery' | 'offline';
  assignedAssetId?: string;
  lastPingTime: string;
  temperature?: number; // deg C
}

export interface Zone {
  id: string;
  areaId: string;
  zoneCode: string; // e.g. "Zone 3", "Zone A-1"
  name: string;
  storageType: 'Floor Saddle' | 'Cantilever Rack' | 'Ground Grid' | 'Heavy Stacking Bay' | 'Inspection Line';
  maxCapacity: number;
  currentCount: number;
  temperatureThreshold?: number; // max temp allowed
  humidityThreshold?: number; // max humidity allowed
  status: 'operational' | 'near_capacity' | 'maintenance' | 'quarantine';
  // Coordinate bounds in relative percentage (0-100) on floor map
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface Area {
  id: string;
  areaCode: string; // e.g. "Area A", "Area C"
  name: string;
  facilityType: 'Shed' | 'Open Area' | 'Loading Dock' | 'Quality Lab';
  totalCapacity: number;
  totalMaterials: number;
  supervisor: string;
  zoneCount: number;
  color: string;
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface MaterialAsset {
  id: string;
  uid: string; // e.g. "TGS-2026-08-00847" or "TGS-MAT-42079"
  name: string;
  materialType: MaterialType;
  productionOrder: string; // e.g. "PO-TGS-2026-4521"
  umc: string; // Unique Material Code e.g. "UMC-HR-4521-B"
  serialNo: string; // e.g. "SN-20260803-0847"
  batchNumber: string; // e.g. "BATCH-2026-08-A"
  quantity?: string; // e.g. "12 Nos"
  weightMt: number; // in Metric Tons
  dimensions: string; // e.g. "1.2mm x 1250mm x Coil"
  areaId: string;
  areaCode: string; // "Area A", "Area C", "Area E", etc.
  zoneId: string;
  zoneCode: string; // "Zone E-07", "Zone 3", etc.
  subZone?: string; // e.g. "Sub-Zone E-07-03"
  bleTagId?: string; // e.g. "BLE-TAG-00847"
  gpsTagId?: string; // e.g. "GPS-TAG-00847"
  trackerId?: string;
  trackerUid?: string;
  tagStatus: TagStatus;
  position: {
    x: number; // relative coordinate on map 0 - 100
    y: number;
  };
  temperature: number; // deg C
  dwellTimeHours: number;
  registeredAt: string;
  lastMovedAt: string;
  statusNotes?: string;
  batteryLevel?: number;
  signalStrength?: string;
  orderCategory?: 'PO' | 'BO';
  uidName?: string;
  wbsDescription?: string;
  requiredQty?: number;
  actualQty?: number;
  imageName?: string;
  imageUrl?: string;
}

export interface MovementHistoryItem {
  id: string;
  timestamp: string; // e.g. "04-Aug-2026 08:15"
  eventType: 'Tagged & Assigned' | 'Material Moved' | 'Location Updated' | 'Last Known Location' | 'Inspection Passed';
  areaCode: string;
  zoneCode: string;
  subZoneCode: string;
  routeText: string; // "Area A -> Zone A-02 -> Sub-Zone A-02-01"
  statusVariant: 'success' | 'warning' | 'info' | 'danger';
  isLastKnown?: boolean;
}

export interface AlertItem {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'warning' | 'info';
  timestamp: string;
  areaCode?: string;
  assetUid?: string;
  isRead: boolean;
}

export interface DashboardStats {
  totalTagged: number;
  activeTags: number;
  materialsInShed: number;
  materialsInOpenArea: number;
  inactiveMaterials: number;
}

export type UserRole = 'Admin' | 'Supervisor' | 'Operator' | 'Inspector' | 'Auditor';

export interface SystemUser {
  id: string;
  name: string;
  employeeId: string; // e.g. "200000:21"
  role: UserRole;
  status: 'green_active' | 'green_standby' | 'amber_standby' | 'red_inactive';
  statusBadgeText: string; // e.g. "Green"
  department?: string;
  email?: string;
  assignedArea?: string;
  lastLogin?: string;
}

export interface PermissionMatrixItem {
  id: string;
  rightsLabel: string;
  access: boolean;
  operate: boolean;
  admin: boolean;
  delete: boolean;
  template: boolean;
  escal: boolean;
}
