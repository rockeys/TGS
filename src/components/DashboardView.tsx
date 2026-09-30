import React, { useState, useEffect } from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import { PlantFloorMap } from './PlantFloorMap';
import {
  AlertTriangle,
  ChevronRight,
  Plus,
  Box,
  MapPin,
  Cpu,
  RefreshCw,
  ExternalLink,
  ShieldAlert,
  Info,
  Layers
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const {
    stats,
    areas,
    alerts,
    selectedAreaFilter,
    setSelectedAreaFilter,
    setSelectedAsset,
    assets,
    setIsCreateAssetOpen,
    setIsCreateTrackerOpen,
    acknowledgeAlert,
  } = useTraceability();

  // Current formatted timestamp like screenshot: "Tuesday, 04 August 2026 | 16:33 IST"
  const [currentDateTime, setCurrentDateTime] = useState<string>('Tuesday, 04 August 2026 | 16:33 IST');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Format to matching style: "Day, DD Month YYYY | HH:MM IST"
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      const dayName = days[now.getDay()];
      const dayNum = String(now.getDate()).padStart(2, '0');
      const monthName = months[now.getMonth()];
      const year = now.getFullYear();
      const hours = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      setCurrentDateTime(`${dayName}, ${dayNum} ${monthName} ${year} | ${hours}:${mins} IST`);
    };
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  // Summary table data matching the exact numbers in the reference image
  const areaSummaryRows = [
    { areaCode: 'Area A', name: 'Cold Rolling Mill (CRM)', total: '2,847', zones: '28', materials: '16' },
    { areaCode: 'Area B', name: 'Hot Strip Coil Storage Yard', total: '2,731', zones: '86', materials: '17' },
    { areaCode: 'Area C', name: 'Finishing & Annealing Bay', total: '1,523', zones: '23', materials: '18' },
    { areaCode: 'Area E', name: 'Pre-Dispatch Staging Deck', total: '913', zones: '10', materials: '5' },
    { areaCode: 'Area F', name: 'Heavy Slag & Bar Storage Wing', total: '100', zones: '24', materials: '16' },
  ];

  return (
    <div className="space-y-5 pb-10">
      {/* Subheader & Breadcrumbs row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b2545] dark:text-slate-100 font-sans">
            Dashboard
          </h1>
          
        </div>

        {/* Right subheader: Timestamp & Quick Action Buttons */}
        <div className="flex flex-col sm:items-end gap-2">
          <div className="text-xs font-mono font-medium text-slate-600 dark:text-slate-300">
            {currentDateTime}
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-quick-create-asset"
              onClick={() => setIsCreateAssetOpen(true)}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer rounded-md text-xs font-semibold shadow-xs flex items-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Material</span>
            </button>
            <button
              id="btn-quick-create-tracker"
              onClick={() => setIsCreateTrackerOpen(true)}
              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 cursor-pointer dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-md text-xs font-semibold border border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-1.5 transition"
            >
              <Cpu className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>New Tracker</span>
            </button>
          </div>
        </div>
      </div>

      {/* 5 TOP METRIC CARDS ROW - Exact match to screenshot */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* Card 1: Total Tagged */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 shadow-xs border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center transition hover:shadow-md">
          <div className="text-3xl sm:text-4xl font-bold text-[#0b2545] dark:text-white tracking-tight font-sans">
            {stats.totalTagged.toLocaleString()}
          </div>
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-1">
            Total Tagged
          </div>
        </div>

        {/* Card 2: Active Tags (Green) */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 shadow-xs border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center transition hover:shadow-md">
          <div className="text-3xl sm:text-4xl font-bold text-[#16a34a] dark:text-[#22c55e] tracking-tight font-sans">
            {stats.activeTags.toLocaleString()}
          </div>
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-1">
            Active Tags
          </div>
        </div>

        {/* Card 3: Materials in Shed (Blue) */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 shadow-xs border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center transition hover:shadow-md">
          <div className="text-3xl sm:text-4xl font-bold text-[#0284c7] dark:text-[#38bdf8] tracking-tight font-sans">
            {stats.materialsInShed.toLocaleString()}
          </div>
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-1">
            Materials in Shed
          </div>
        </div>

        {/* Card 4: Materials in Open Area (Amber / Orange) */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 shadow-xs border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center transition hover:shadow-md">
          <div className="text-3xl sm:text-4xl font-bold text-[#d97706] dark:text-[#fbbf24] tracking-tight font-sans">
            {stats.materialsInOpenArea.toLocaleString()}
          </div>
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-1">
            Materials in Open Area
          </div>
        </div>

        {/* Card 5: Inactive Materials (Red) */}
        <div className="col-span-2 md:col-span-1 bg-white dark:bg-slate-900 rounded-xl p-5 shadow-xs border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center transition hover:shadow-md">
          <div className="text-3xl sm:text-4xl font-bold text-[#dc2626] dark:text-[#f87171] tracking-tight font-sans">
            {stats.inactiveMaterials.toLocaleString()}
          </div>
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-1">
            Inactive Materials
          </div>
        </div>
      </div>

      {/* MAIN DASHBOARD CONTENT GRID: Floor Map (Left) + Right Side Summary Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Floor Map Section (~68% width on large screens) */}
        <div className="lg:col-span-8 space-y-4">
          <PlantFloorMap />
        </div>

        {/* Right Column (~32% width on large screens) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Card 1: Area Distribution Summary Table */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                Area Distribution Summary
              </h2>
              {selectedAreaFilter && (
                <button
                  onClick={() => setSelectedAreaFilter(null)}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Clear Filter
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3.5 font-bold">Area</th>
                    <th className="py-2.5 px-3.5 font-bold text-right">Total</th>
                    <th className="py-2.5 px-3.5 font-bold text-right">Zone 23</th>
                    <th className="py-2.5 px-3.5 font-bold text-right">Materials</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {areaSummaryRows.map((row) => {
                    const isSelected = selectedAreaFilter === row.areaCode;
                    return (
                      <tr
                        key={row.areaCode}
                        onClick={() => setSelectedAreaFilter(isSelected ? null : row.areaCode)}
                        className={`cursor-pointer transition hover:bg-blue-50/70 dark:hover:bg-slate-800/60 ${
                          isSelected ? 'bg-blue-50 dark:bg-blue-900/30 font-semibold' : ''
                        }`}
                      >
                        <td className="py-3 px-3.5 font-medium text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              row.areaCode === 'Area A'
                                ? 'bg-emerald-500'
                                : row.areaCode === 'Area B'
                                ? 'bg-amber-500'
                                : row.areaCode === 'Area C'
                                ? 'bg-blue-500'
                                : row.areaCode === 'Area E'
                                ? 'bg-purple-500'
                                : 'bg-red-500'
                            }`}
                          />
                          <span>{row.areaCode}</span>
                        </td>
                        <td className="py-3 px-3.5 text-right font-mono text-slate-700 dark:text-slate-300">
                          {row.total}
                        </td>
                        <td className="py-3 px-3.5 text-right font-mono text-slate-600 dark:text-slate-400">
                          {row.zones}
                        </td>
                        <td className="py-3 px-3.5 text-right font-mono font-bold text-blue-600 dark:text-blue-400">
                          {row.materials}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="p-2.5 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 text-center">
              Click any row to isolate on the floor plan
            </div>
          </div>

          {/* Card 2: Recent Alerts Card matching reference image */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                Recent Alerts
              </h2>
              <span className="text-[11px] text-slate-400 font-mono">Live Feeds</span>
            </div>

            <div className="space-y-2.5">
              {/* Alert 1: High Priority Alert (Pink/Red box) */}
              <div
                onClick={() => {
                  const match = assets.find((a) => a.uid === 'TGS-MAT-42079');
                  if (match) setSelectedAsset(match);
                  acknowledgeAlert('alt-001');
                }}
                className="cursor-pointer p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5 transition hover:shadow-xs"
              >
                <div className="p-1 rounded bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 mt-0.5 shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="text-xs text-red-950 dark:text-red-200 leading-snug">
                  <span className="font-medium">
                    Tata meossar has cent itas at Area CS material 1:R 1T42079.
                  </span>
                  <div className="text-[10px] text-red-700/80 dark:text-red-300/70 mt-1 font-mono">
                    Area C • Batch HT-9402 • Click to view material
                  </div>
                </div>
              </div>

              
              {/* Alert 2: Secondary Critical/Heartbeat Alert (Red box) */}
              <div
                onClick={() => {
                  const match = assets.find((a) => a.uid === 'TGS-MAT-61002');
                  if (match) setSelectedAsset(match);
                  acknowledgeAlert('alt-003');
                }}
                className="cursor-pointer p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5 transition hover:shadow-xs"
              >
                <div className="p-1 rounded bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 mt-0.5 shrink-0">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div className="text-xs text-red-950 dark:text-red-200 leading-snug">
                  <span className="font-medium">
                    Tata meossar has bent received 0 message.
                  </span>
                  <div className="text-[10px] text-red-700/80 dark:text-red-300/70 mt-1 font-mono">
                    Area F • Zone 2 Inactive Gateway Ping Timeout
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
