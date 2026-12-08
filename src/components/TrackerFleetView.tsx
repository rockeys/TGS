import React, { useState } from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import {
  Cpu,
  Plus,
  Search,
  Radio,
  Battery,
  BatteryMedium,
  BatteryLow,
  Wifi,
  Thermometer,
  Clock,
  Link2,
  Unlink,
  ShieldCheck,
  Zap
} from 'lucide-react';

export const TrackerFleetView: React.FC = () => {
  const {
    trackers,
    assets,
    setIsCreateTrackerOpen,
    unassignTracker,
    setSelectedAsset,
    triggerManualPing,
  } = useTraceability();

  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState<string>('');

  const filteredTrackers = trackers.filter((t) => {
    if (filterType !== 'all' && t.trackerType !== filterType) return false;
    if (filterStatus === 'assigned' && !t.assignedAssetId) return false;
    if (filterStatus === 'standby' && t.assignedAssetId) return false;
    if (filterStatus === 'low_battery' && t.batteryLevel >= 20) return false;
    if (search.trim() !== '') {
      const q = search.toLowerCase();
      return (
        t.trackerUid.toLowerCase().includes(q) ||
        t.macAddress.toLowerCase().includes(q) ||
        t.trackerType.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getBatteryIcon = (lvl: number) => {
    if (lvl > 50) return <Battery className="w-4 h-4 text-emerald-500" />;
    if (lvl > 20) return <BatteryMedium className="w-4 h-4 text-amber-500" />;
    return <BatteryLow className="w-4 h-4 text-red-500 animate-pulse" />;
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Cpu className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <span>Hardware Tracker Fleet Management</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage BLE beacons, LoRaWAN transceivers, UWB tags, and battery health
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={triggerManualPing}
            className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition"
          >
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>Simulate Fleet Heartbeat</span>
          </button>

          <button
            onClick={() => setIsCreateTrackerOpen(true)}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>+ Provision New Tracker</span>
          </button>
        </div>
      </div>

      {/* Fleet KPI Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs text-slate-500 font-semibold">Total Registered Devices</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 font-mono mt-1">
            {trackers.length}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs text-slate-500 font-semibold">Assigned & Active</div>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono mt-1">
            {trackers.filter((t) => t.assignedAssetId).length}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs text-slate-500 font-semibold">Available in Reserve</div>
          <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 font-mono mt-1">
            {trackers.filter((t) => !t.assignedAssetId).length}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="text-xs text-slate-500 font-semibold">Low Battery Alerts (&lt;20%)</div>
          <div className="text-2xl font-extrabold text-red-600 dark:text-red-400 font-mono mt-1">
            {trackers.filter((t) => t.batteryLevel < 20).length}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Tracker UID, MAC..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs"
            />
          </div>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
          >
            <option value="all">All Hardware Types</option>
            <option value="BLE Tag Mini4.0">BLE Tag Mini4.0</option>
            <option value="Compact Tracker">Compact Tracker</option>
            <option value="BLE 5.2 Tag">BLE 5.2 Tag</option>
            <option value="LoRaWAN Long-Range">LoRaWAN Long-Range</option>
            <option value="UWB Precision Tag">UWB Precision Tag</option>
            <option value="Passive RFID Rugged">Passive RFID Rugged</option>
            <option value="Cellular 4G/GPS">Cellular 4G/GPS</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
          >
            <option value="all">All Device Statuses</option>
            <option value="assigned">Assigned to Material</option>
            <option value="standby">Reserve / Standby</option>
            <option value="low_battery">Low Battery Warning</option>
          </select>
        </div>

        <div className="text-slate-500 font-mono text-[11px]">
          {filteredTrackers.length} Trackers Listed
        </div>
      </div>

      {/* Trackers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTrackers.map((tracker) => {
          const linkedAsset = assets.find((a) => a.id === tracker.assignedAssetId);

          return (
            <div
              key={tracker.id}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs p-4 flex flex-col justify-between hover:shadow-md transition"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-base text-blue-600 dark:text-blue-400">
                        {tracker.trackerUid}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {tracker.trackerType}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                      MAC: {tracker.macAddress}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 font-mono text-xs">
                    {getBatteryIcon(tracker.batteryLevel)}
                    <span className={tracker.batteryLevel < 20 ? 'text-red-500 font-bold' : ''}>
                      {tracker.batteryLevel}%
                    </span>
                  </div>
                </div>

                {/* Telemetry Metrics */}
                <div className="mt-3 grid grid-cols-3 gap-1.5 p-2 bg-slate-50 dark:bg-slate-800/60 rounded-lg text-[10px] font-mono">
                  <div>
                    <span className="text-slate-400 block">Signal RSSI</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      {tracker.signalRssi} dBm
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Ping Freq</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      {tracker.pingIntervalSec}s
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Firmware</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      {tracker.firmwareVersion}
                    </span>
                  </div>
                </div>

                {/* Pairing Status */}
                <div className="mt-3 text-xs">
                  {linkedAsset ? (
                    <div className="p-2 bg-blue-50/70 dark:bg-blue-950/40 rounded border border-blue-100 dark:border-blue-900/60">
                      <div className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold flex items-center justify-between">
                        <span>PAIRED MATERIAL ASSET</span>
                        <span>{linkedAsset.areaCode}</span>
                      </div>
                      <div
                        onClick={() => setSelectedAsset(linkedAsset)}
                        className="font-bold text-slate-900 dark:text-slate-100 hover:underline cursor-pointer truncate mt-0.5"
                      >
                        {linkedAsset.uid} • {linkedAsset.name}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
                        Batch: {linkedAsset.batchNumber} • PO: {linkedAsset.productionOrder}
                      </div>
                    </div>
                  ) : (
                    <div className="p-2 bg-slate-50 dark:bg-slate-800/40 rounded border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-center text-[11px]">
                      Standby in RTLS Depot (Ready for assignment)
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-400 font-mono">
                  Ping: {tracker.lastPingTime}
                </span>

                {linkedAsset ? (
                  <button
                    onClick={() => unassignTracker(tracker.id)}
                    className="text-red-600 dark:text-red-400 hover:underline font-semibold flex items-center gap-1"
                  >
                    <Unlink className="w-3 h-3" /> Unpair
                  </button>
                ) : (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Available
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
