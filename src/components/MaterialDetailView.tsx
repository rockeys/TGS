import React, { useState, useMemo } from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import { MaterialAsset } from '../types';
import {
  getAssetMovementTimeline,
  getAssetAnalytics,
  downloadAssetHistoryCsv,
} from '../data/timelineData';
import {
  Box,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
  MapPin,
  Clock,
  Radio,
  Battery,
  Bell,
  Copy,
  Check,
  ExternalLink,
  Printer,
  FileDown,
  Edit,
  Trash2,
  Layers,
  ArrowRight,
  ShieldAlert,
  ArrowLeft,
  X,
  Volume2,
  CheckCircle2,
  Maximize2
} from 'lucide-react';

export const MaterialDetailView: React.FC = () => {
  const {
    selectedAsset,
    setSelectedAsset,
    assets,
    trackers,
    setActiveTab,
    setSelectedAreaFilter,
    updateAsset,
    unassignTracker,
  } = useTraceability();

  // If no asset is currently selected, fall back to TGS-2026-08-00847 or first asset
  const currentAsset: MaterialAsset = useMemo(() => {
    if (selectedAsset) return selectedAsset;
    const ref = assets.find((a) => a.uid === 'TGS-2026-08-00847');
    return ref || assets[0];
  }, [selectedAsset, assets]);

  // Sibling materials sharing the same Production Order
  const relatedMaterials = useMemo(() => {
    const siblings = assets.filter(
      (a) => a.productionOrder === currentAsset.productionOrder
    );
    // If fewer than 3, fallback to other items in the same area or batch
    if (siblings.length <= 1) {
      return assets.slice(0, 4);
    }
    return siblings;
  }, [assets, currentAsset]);

  // Timeline & Analytics
  const fullTimeline = useMemo(() => getAssetMovementTimeline(currentAsset), [currentAsset]);
  const analytics = useMemo(() => getAssetAnalytics(currentAsset), [currentAsset]);

  // Interactive UI states
  const [timeFilter, setTimeFilter] = useState<'7days' | '24hours' | '30days' | 'all'>('7days');
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [showFullHistory, setShowFullHistory] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);
  const [isBeaconActive, setIsBeaconActive] = useState(false);
  const [beaconAlertMsg, setBeaconAlertMsg] = useState<string | null>(null);

  // Modals
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);

  // Edit Form State
  const [editFormData, setEditFormData] = useState({
    name: currentAsset.name,
    productionOrder: currentAsset.productionOrder,
    umc: currentAsset.umc,
    batchNumber: currentAsset.batchNumber,
    serialNo: currentAsset.serialNo,
    weightMt: currentAsset.weightMt,
    dimensions: currentAsset.dimensions,
    statusNotes: currentAsset.statusNotes || '',
    subZone: currentAsset.subZone || 'Sub-Zone E-07-03',
  });

  // Alert settings state
  const [alertSettings, setAlertSettings] = useState({
    enableDwellAlert: true,
    maxDwellHours: 24,
    enableTempAlert: true,
    maxTempC: 45,
    enableGeofenceAlert: true,
  });
  const [alertSavedToast, setAlertSavedToast] = useState(false);

  // Filtered timeline based on dropdown
  const displayedTimeline = useMemo(() => {
    let list = fullTimeline;
    if (timeFilter === '24hours') {
      list = fullTimeline.slice(-2);
    } else if (timeFilter === '7days') {
      list = fullTimeline;
    }
    if (!showFullHistory && list.length > 5) {
      return list.slice(0, 5);
    }
    return list;
  }, [fullTimeline, timeFilter, showFullHistory]);

  // Copy UID Handler
  const handleCopyUid = () => {
    navigator.clipboard.writeText(currentAsset.uid);
    setCopiedUid(true);
    setTimeout(() => setCopiedUid(false), 2000);
  };

  // Find Me BLE Buzzer Simulation
  const handleTriggerBleAlert = () => {
    setIsBeaconActive(true);
    setBeaconAlertMsg(`Active RF Beacon signal sent to ${currentAsset.bleTagId || 'BLE-TAG-00847'}`);

    // Play synthetic tactile industrial double-chirp sound via Web Audio API
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const playChirp = (freq: number, start: number, dur: number) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
          gain.gain.setValueAtTime(0.15, ctx.currentTime + start);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + start);
          osc.stop(ctx.currentTime + start + dur);
        };
        playChirp(1200, 0, 0.12);
        playChirp(1800, 0.16, 0.18);
        playChirp(2400, 0.38, 0.22);
      }
    } catch {
      // Audio fallback silent
    }

    setTimeout(() => {
      setIsBeaconActive(false);
      setTimeout(() => setBeaconAlertMsg(null), 3000);
    }, 4000);
  };

  // Handle Edit Save
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateAsset(currentAsset.id, {
      name: editFormData.name,
      productionOrder: editFormData.productionOrder,
      umc: editFormData.umc,
      batchNumber: editFormData.batchNumber,
      serialNo: editFormData.serialNo,
      weightMt: Number(editFormData.weightMt),
      dimensions: editFormData.dimensions,
      statusNotes: editFormData.statusNotes,
      subZone: editFormData.subZone,
    });
    setIsEditModalOpen(false);
  };

  // Handle Deactivate Tag
  const handleConfirmDeactivate = () => {
    if (currentAsset.trackerId) {
      unassignTracker(currentAsset.trackerId);
    }
    updateAsset(currentAsset.id, {
      tagStatus: 'inactive',
      trackerId: undefined,
      trackerUid: undefined,
      statusNotes: 'Hardware Tag unassigned & deactivated by administrator',
    });
    setIsDeactivateModalOpen(false);
  };

  // Battery percentage
  const batteryPct = currentAsset.batteryLevel !== undefined ? currentAsset.batteryLevel : 67;

  // Pie chart sector calculations and interactive hover state
  const [hoveredPieIndex, setHoveredPieIndex] = useState<number | null>(null);

  const pieSlices = useMemo(() => {
    const total = analytics.areaBreakdown.reduce((sum, item) => sum + item.percentage, 0) || 100;
    let accumulatedAngle = -Math.PI / 2; // Start from 12 o'clock
    const radius = 42;
    const cx = 50;
    const cy = 50;

    return analytics.areaBreakdown.map((item, index) => {
      const sliceAngle = (item.percentage / total) * (2 * Math.PI);
      const startAngle = accumulatedAngle;
      const endAngle = accumulatedAngle + sliceAngle;
      accumulatedAngle = endAngle;

      const midAngle = (startAngle + endAngle) / 2;
      const pullX = Math.cos(midAngle) * 3.5;
      const pullY = Math.sin(midAngle) * 3.5;

      const x1 = cx + radius * Math.cos(startAngle);
      const y1 = cy + radius * Math.sin(startAngle);
      const x2 = cx + radius * Math.cos(endAngle);
      const y2 = cy + radius * Math.sin(endAngle);

      const largeArcFlag = sliceAngle > Math.PI ? 1 : 0;

      // Solid pie slice: center -> arc start -> arc end -> back to center
      const pathData = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;

      return {
        ...item,
        index,
        pathData,
        pullX,
        pullY,
      };
    });
  }, [analytics.areaBreakdown]);

  return (
    <div className="space-y-4 pb-14 text-slate-800 dark:text-slate-100 animate-in fade-in duration-200">
      {/* 1. TOP BREADCRUMB & NAV ROW */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-sans">
          <button
            onClick={() => setActiveTab('dashboard')}
            className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer font-medium"
          >
            Dashboard
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <button
            onClick={() => setActiveTab('assets')}
            className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer font-medium"
          >
            Material Traceability
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="font-bold text-slate-900 dark:text-white font-mono">
            UID: {currentAsset.uid}
          </span>
        </div>

        <button
          onClick={() => setActiveTab('assets')}
          className="flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 font-medium text-xs shadow-2xs transition"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-blue-500" />
          <span>Back to Material List</span>
        </button>
      </div>

      {/* 2. WARNING / LOCATION STATUS BANNER */}
      {/* Matches the red alert banner from the reference image */}
      <div className="bg-[#b91c1c] text-white rounded-xl px-4 py-2.5 sm:px-5 sm:py-3 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-1 rounded bg-white/20 text-white shrink-0 mt-0.5 sm:mt-0">
            <AlertTriangle className="w-4 h-4 fill-white text-[#b91c1c]" />
          </div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-sans">
            <span className="font-extrabold uppercase tracking-wide">
              LOCATION UPDATE PENDING (&gt;24 HOURS)
            </span>
            <span className="hidden md:inline text-red-200">|</span>
            <span className="font-mono text-red-100">
              Last received: {currentAsset.lastMovedAt || '03-Aug-2026 14:22 IST'}
            </span>
            <span className="hidden md:inline text-red-200">|</span>
            <span className="text-red-100">
              This material has not reported its location for more than 24 hours. Please verify physical location.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <button
            onClick={() => {
              setSelectedAreaFilter(currentAsset.areaCode);
              setActiveTab('dashboard');
            }}
            className="px-2.5 py-1 bg-white/15 hover:bg-white/25 rounded text-[11px] font-semibold text-white transition flex items-center gap-1"
          >
            <span>Locate on Map</span>
          </button>
        </div>
      </div>

      {/* 3. MAIN 3-COLUMN CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* ==================================================================== */}
        {/* LEFT COLUMN: Material Information Card + Current Location Card (4 cols) */}
        {/* ==================================================================== */}
        <div className="lg:col-span-4 flex flex-col space-y-5">
          {/* A. MATERIAL INFORMATION CARD */}
          <div className="flex flex-col">
            <div className="h-6 flex items-center justify-between mb-1.5 px-1">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
                  MATERIAL INFORMATION CARD
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                8 Parameters
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-sm">
                      <Box className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white font-sans">
                        Material Information
                      </h2>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Physical & tracking identifiers
                      </span>
                    </div>
                  </div>

                  <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {currentAsset.materialType ? currentAsset.materialType.split(' ')[0] : 'Steel'}
                  </span>
                </div>

                {/* Data Rows with clean tabular alignment */}
                <div className="py-3 divide-y divide-slate-100/80 dark:divide-slate-800/60 text-xs">
                  <div className="flex justify-between items-center py-1.5">
                    <span className="text-slate-500 dark:text-slate-400 font-medium text-[11px]">
                      UID
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white text-xs">
                      {currentAsset.uid}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5">
                    <span className="text-slate-500 dark:text-slate-400 font-medium text-[11px]">
                      Production Order
                    </span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 text-xs">
                      {currentAsset.productionOrder}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5">
                    <span className="text-slate-500 dark:text-slate-400 font-medium text-[11px]">
                      UMC (Material Code)
                    </span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 text-xs">
                      {currentAsset.umc}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5">
                    <span className="text-slate-500 dark:text-slate-400 font-medium text-[11px]">
                      Serial Number
                    </span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 text-xs">
                      {currentAsset.serialNo}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5">
                    <span className="text-slate-500 dark:text-slate-400 font-medium text-[11px]">
                      Batch Number
                    </span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 text-xs">
                      {currentAsset.batchNumber}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5">
                    <span className="text-slate-500 dark:text-slate-400 font-medium text-[11px]">
                      Quantity
                    </span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 text-xs">
                      {currentAsset.quantity || `${currentAsset.weightMt} MT`}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5">
                    <span className="text-slate-500 dark:text-slate-400 font-medium text-[11px]">
                      BLE Tag ID
                    </span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 text-xs">
                      {currentAsset.bleTagId || currentAsset.trackerUid || 'BLE-TAG-00847'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5">
                    <span className="text-slate-500 dark:text-slate-400 font-medium text-[11px]">
                      GPS Tag ID
                    </span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 text-xs">
                      {currentAsset.gpsTagId || 'GPS-TAG-00847'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Badge & Actions Row */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/60 font-sans tracking-tight">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  <span>INACTIVE — &gt;24H</span>
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setIsAlertModalOpen(true)}
                    className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1 shadow-2xs transition"
                    title="Configure Automated Alert Triggers"
                  >
                    <Bell className="w-3.5 h-3.5 text-blue-500" />
                    <span>Set Alert</span>
                  </button>

                  <button
                    onClick={handleCopyUid}
                    className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs shadow-2xs transition relative"
                    title="Copy Material UID"
                  >
                    {copiedUid ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* B. CURRENT LOCATION CARD */}
          <div className="flex flex-col flex-1">
            <div className="h-6 flex items-center justify-between mb-1.5 px-1">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
                  CURRENT LOCATION CARD
                </span>
              </div>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                Live Zone
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 text-sm">
                      <MapPin className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white font-sans">
                        Current Location
                      </h2>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Facility coordinate & beacon
                      </span>
                    </div>
                  </div>

                  <span className="font-mono text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 px-2 py-0.5 rounded">
                    Area E
                  </span>
                </div>

                {/* Upper Section: Location Details (Left) + Mini Map Thumbnail (Right) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center py-2">
                  <div className="space-y-2.5 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block uppercase font-bold tracking-wider">
                        Area
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white text-xs">
                        {currentAsset.areaCode} — Open Yard
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block uppercase font-bold tracking-wider">
                        Zone
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white font-mono text-xs">
                        {currentAsset.zoneCode}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block uppercase font-bold tracking-wider">
                        Sub-Zone
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white font-mono text-xs">
                        {currentAsset.subZone || 'Sub-Zone E-07-03'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block uppercase font-bold tracking-wider">
                        Last Updated
                      </span>
                      <span className="font-mono text-slate-700 dark:text-slate-300 text-xs">
                        {currentAsset.lastMovedAt || '03-Aug-2026 14:22 IST'}
                      </span>
                    </div>
                  </div>

                  {/* Architectural Mini Map Schematic */}
                  <div className="flex flex-col items-center">
                    <div className="relative w-full h-32 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-2 overflow-hidden flex flex-col justify-between">
                      {/* SVG Schematic layout */}
                      <svg className="w-full h-full" viewBox="0 0 160 90">
                        <defs>
                          <pattern id="minimap-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-slate-300 dark:text-slate-800" />
                          </pattern>
                        </defs>
                        <rect width="160" height="90" fill="url(#minimap-grid)" />

                        {/* Plant zones */}
                        <rect x="8" y="8" width="45" height="32" rx="3" fill="#e2e8f0" fillOpacity="0.5" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />
                        <text x="30" y="26" fill="#64748b" fontSize="7" fontWeight="bold" textAnchor="middle">Area A</text>

                        <rect x="58" y="8" width="45" height="32" rx="3" fill="#e2e8f0" fillOpacity="0.5" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />
                        <text x="80" y="26" fill="#64748b" fontSize="7" fontWeight="bold" textAnchor="middle">Area B</text>

                        <rect x="108" y="8" width="45" height="32" rx="3" fill="#e2e8f0" fillOpacity="0.5" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2,2" />
                        <text x="130" y="26" fill="#64748b" fontSize="7" fontWeight="bold" textAnchor="middle">Area C</text>

                        {/* Area E - Highlighted region matching screenshot */}
                        <rect
                          x="35"
                          y="48"
                          width="90"
                          height="36"
                          rx="4"
                          fill="#fee2e2"
                          fillOpacity="0.7"
                          stroke="#dc2626"
                          strokeWidth="1.5"
                          className="dark:fill-red-950/40"
                        />
                        <text x="70" y="70" fill="#dc2626" fontSize="9" fontWeight="bold" textAnchor="middle">
                          Area E (Yard)
                        </text>

                        {/* Pinpoint Dot */}
                        <circle cx="98" cy="64" r="3.5" fill="#dc2626" />
                        <circle cx="98" cy="64" r="7" fill="none" stroke="#dc2626" strokeWidth="1.5" className="animate-ping" />
                      </svg>

                      <button
                        onClick={() => {
                          setSelectedAreaFilter(currentAsset.areaCode);
                          setActiveTab('dashboard');
                        }}
                        className="w-full mt-1 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-semibold flex items-center justify-center gap-1 shadow-xs transition"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>View on Map</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lower Section: Tag Status */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800 dark:text-slate-200">
                  <Radio className="w-3.5 h-3.5 text-blue-500" />
                  <span>Tag Status & Hardware Health</span>
                </div>

                <div className="space-y-2 text-xs bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">BLE Signal</span>
                    <span className="font-mono text-amber-600 dark:text-amber-400 font-semibold text-xs flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      <span>{currentAsset.signalStrength || 'No Signal (>24h)'}</span>
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Battery Level</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200 text-xs">
                        {batteryPct}%
                      </span>
                      <div className="w-16 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${batteryPct}%`,
                            backgroundColor: batteryPct > 50 ? '#22c55e' : batteryPct > 20 ? '#f59e0b' : '#ef4444',
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Last Ping</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300 text-xs">
                      {currentAsset.lastMovedAt || '03-Aug-2026 14:22 IST'}
                    </span>
                  </div>
                </div>

                {/* Glowing Amber Find Me Button */}
                <button
                  onClick={handleTriggerBleAlert}
                  className={`w-full py-2.5 px-4 rounded-lg font-bold text-xs text-white flex items-center justify-center gap-2 shadow-sm transition-all ${
                    isBeaconActive
                      ? 'bg-amber-600 animate-pulse ring-4 ring-amber-400/40'
                      : 'bg-[#d97706] hover:bg-[#b45309]'
                  }`}
                >
                  <Bell className={`w-4 h-4 ${isBeaconActive ? 'animate-bounce' : ''}`} />
                  <span>
                    {isBeaconActive ? 'Broadcasting RF Beacon Signal...' : '🔔 Find Me — Trigger BLE Alert'}
                  </span>
                </button>

                {beaconAlertMsg && (
                  <div className="p-2 rounded bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300 font-mono text-center animate-in fade-in">
                    {beaconAlertMsg}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* CENTER COLUMN: Movement History Timeline (5 cols) */}
        {/* ==================================================================== */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="h-6 flex items-center justify-between mb-1.5 px-1">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
                MOVEMENT HISTORY TIMELINE
              </span>
            </div>
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
              Audit Trail
            </span>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex-1 flex flex-col justify-between">
            <div>
              {/* Header + Filter dropdown */}
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 text-sm">
                    <Clock className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white font-sans">
                      Movement History Timeline
                    </h2>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Chronological route transitions
                    </span>
                  </div>
                </div>

                {/* Timeframe Filter Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                  >
                    <span>
                      {timeFilter === '7days'
                        ? 'Last 7 Days'
                        : timeFilter === '24hours'
                        ? 'Last 24 Hours'
                        : timeFilter === '30days'
                        ? 'Last 30 Days'
                        : 'All Time'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {isFilterDropdownOpen && (
                    <div className="absolute right-0 mt-1.5 w-36 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 text-xs z-20 py-1 overflow-hidden">
                      <button
                        onClick={() => {
                          setTimeFilter('24hours');
                          setIsFilterDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium text-slate-700 dark:text-slate-200"
                      >
                        Last 24 Hours
                      </button>
                      <button
                        onClick={() => {
                          setTimeFilter('7days');
                          setIsFilterDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium text-slate-700 dark:text-slate-200"
                      >
                        Last 7 Days
                      </button>
                      <button
                        onClick={() => {
                          setTimeFilter('30days');
                          setIsFilterDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium text-slate-700 dark:text-slate-200"
                      >
                        Last 30 Days
                      </button>
                      <button
                        onClick={() => {
                          setTimeFilter('all');
                          setIsFilterDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium text-slate-700 dark:text-slate-200"
                      >
                        All Time
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Timeline Vertical Stack - dots properly centered on the vertical line with no text overlap */}
              <div className="relative py-2 space-y-4">
                {/* Connecting Vertical Track */}
                <div className="absolute left-[15px] top-5 bottom-8 w-[2px] bg-slate-200 dark:bg-slate-700/80" />

                {displayedTimeline.map((item, idx) => {
                  const isLastKnown = item.isLastKnown;
                  const routeParts = item.routeText ? item.routeText.split('->').map((s) => s.trim()) : [];

                  return (
                    <div key={item.id} className="relative flex items-start gap-3.5 text-xs group">
                      {/* Circle Dot Marker - centered on the vertical line at 16px */}
                      <div className="relative flex items-center justify-center w-8 shrink-0 pt-3 z-10">
                        <div
                          className={`w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 shadow-xs transition-transform duration-150 group-hover:scale-125 ${
                            item.statusVariant === 'success'
                              ? 'bg-emerald-500 ring-4 ring-emerald-500/20'
                              : item.statusVariant === 'warning'
                              ? 'bg-amber-500 ring-4 ring-amber-500/20'
                              : item.statusVariant === 'info'
                              ? 'bg-blue-500 ring-4 ring-blue-500/20'
                              : 'bg-red-500 ring-4 ring-red-500/25'
                          }`}
                        />
                      </div>

                      {/* Step Card Container */}
                      <div
                        className={`flex-1 min-w-0 rounded-xl transition ${
                          isLastKnown
                            ? 'p-3.5 bg-red-50/80 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 shadow-2xs'
                            : 'p-3.5 bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700/80 text-slate-700 dark:text-slate-300">
                              Step {idx + 1}
                            </span>
                            <span className="font-mono text-slate-800 dark:text-slate-200 font-semibold text-xs">
                              {item.timestamp}
                            </span>
                          </div>

                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-tight ${
                              isLastKnown
                                ? 'bg-red-100 dark:bg-red-900/60 text-red-800 dark:text-red-200 font-bold border border-red-200 dark:border-red-800'
                                : 'bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {item.eventType}
                          </span>
                        </div>

                        {/* Step-by-step Route transitions */}
                        {routeParts.length > 0 ? (
                          <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                            {routeParts.map((part, pIdx) => (
                              <React.Fragment key={pIdx}>
                                <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 font-mono text-[11px] font-medium border border-slate-200 dark:border-slate-700 shadow-2xs">
                                  {part}
                                </span>
                                {pIdx < routeParts.length - 1 && (
                                  <ArrowRight className="w-3 h-3 text-slate-400 dark:text-slate-500 shrink-0" />
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        ) : (
                          <div className="mt-1.5 font-mono text-slate-700 dark:text-slate-300 flex items-center gap-1 text-[11px] flex-wrap font-medium">
                            <span>{item.routeText}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Dashed Inactive Warning Callout connected to line */}
                <div className="relative flex items-center gap-3.5 text-xs">
                  <div className="relative flex items-center justify-center w-8 shrink-0 z-10">
                    <div className="w-3 h-3 rounded-full bg-red-500 ring-4 ring-red-500/25 animate-pulse" />
                  </div>
                  <div className="flex-1 p-3 rounded-lg border border-dashed border-red-300 dark:border-red-800/80 bg-red-50/60 dark:bg-red-950/20 text-red-700 dark:text-red-300 font-semibold text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>INACTIVE — No updates for 26 hours</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Load More Button */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-center">
              <button
                onClick={() => setShowFullHistory(!showFullHistory)}
                className="px-4 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-2xs transition"
              >
                {showFullHistory ? 'Collapse History' : 'Load More History'}
              </button>
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* RIGHT COLUMN: Analytics, Related Materials, Actions (3 cols) */}
        {/* ==================================================================== */}
        <div className="lg:col-span-3 flex flex-col space-y-5">
          {/* C. MOVEMENT ANALYTICS MINI CARD */}
          <div className="flex flex-col">
            <div className="h-6 flex items-center justify-between mb-1.5 px-1">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
                  MOVEMENT ANALYTICS MINI CARD
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                Metrics
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-sm">
                    <Layers className="w-3.5 h-3.5" />
                  </span>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white font-sans">
                    Movement Analytics
                  </h2>
                </div>
              </div>

              {/* 2x2 Mini KPI Cards */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Total Moves</span>
                  <span className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                    {analytics.totalMoves}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Areas Visited</span>
                  <span className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                    {analytics.areasVisited}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Current Dwell</span>
                  <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">
                    {analytics.timeInCurrentLocation}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Avg. Dwell</span>
                  <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">
                    {analytics.avgDwellTime}
                  </span>
                </div>
              </div>

              {/* Centered Interactive Pie Chart with synced area count & hover tooltip */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col items-center">
                {/* Header label with dynamic synced count */}
                <div className="w-full flex items-center justify-between mb-1.5 px-0.5">
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Area Distribution
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {analytics.areaBreakdown.length} {analytics.areaBreakdown.length === 1 ? 'Area' : 'Areas'}
                  </span>
                </div>

                {/* SVG Pie Chart container with relative positioning for hover tooltip */}
                <div className="relative flex flex-col items-center justify-center my-1">
                  <div className="relative w-28 h-28 flex items-center justify-center">
                    <svg
                      className="w-28 h-28 drop-shadow-sm overflow-visible"
                      viewBox="0 0 100 100"
                    >
                      {/* Background circular track */}
                      <circle
                        cx="50"
                        cy="50"
                        r="43"
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="1"
                        className="dark:stroke-slate-700/60"
                      />

                      {/* Pie Slices */}
                      {pieSlices.map((slice) => {
                        const isHovered = hoveredPieIndex === slice.index;
                        return (
                          <path
                            key={`pie-slice-${slice.areaCode}-${slice.index}`}
                            d={slice.pathData}
                            fill={slice.color}
                            stroke="white"
                            strokeWidth="1.5"
                            className="dark:stroke-[#0f2744] transition-all duration-200 cursor-pointer"
                            style={{
                              transform: isHovered
                                ? `translate(${slice.pullX.toFixed(1)}px, ${slice.pullY.toFixed(1)}px) scale(1.04)`
                                : 'translate(0px, 0px) scale(1)',
                              transformOrigin: '50px 50px',
                              filter: isHovered ? 'drop-shadow(0 4px 6px rgba(0,0,0,0.25))' : 'none',
                              opacity: hoveredPieIndex !== null && !isHovered ? 0.65 : 1,
                            }}
                            onMouseEnter={() => setHoveredPieIndex(slice.index)}
                            onMouseLeave={() => setHoveredPieIndex(null)}
                          />
                        );
                      })}

                      {/* Center pin marker for authentic pie chart aesthetic */}
                      <circle
                        cx="50"
                        cy="50"
                        r="3.5"
                        fill="white"
                        stroke="#0f2744"
                        strokeWidth="1"
                        className="dark:fill-[#0f2744] dark:stroke-white/80 pointer-events-none"
                      />
                    </svg>

                    {/* Floating Tooltip positioned over the chart on hover */}
                    {hoveredPieIndex !== null && pieSlices[hoveredPieIndex] && (
                      <div className="absolute -top-12 left-1/2 -translate-x-1/2 pointer-events-none z-30 bg-slate-900/95 dark:bg-slate-950/95 text-white px-3 py-1.5 rounded-lg shadow-xl border border-slate-700/80 whitespace-nowrap text-center backdrop-blur-xs animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex items-center justify-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: pieSlices[hoveredPieIndex].color }}
                          />
                          <span className="font-bold text-xs">
                            {pieSlices[hoveredPieIndex].areaCode}
                          </span>
                          <span className="text-slate-400 text-[10px]">
                            ({pieSlices[hoveredPieIndex].percentage}%)
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-300 font-medium">
                          {pieSlices[hoveredPieIndex].areaName} • {pieSlices[hoveredPieIndex].dwellHours}h dwell
                        </div>
                        {/* Tooltip caret */}
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 dark:bg-slate-950 border-r border-b border-slate-700/80 rotate-45" />
                      </div>
                    )}
                  </div>

                  {/* Active Slice / Summary Status line */}
                  <div className="mt-1 h-5 flex items-center justify-center text-[11px] font-mono">
                    {hoveredPieIndex !== null && pieSlices[hoveredPieIndex] ? (
                      <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-semibold animate-in fade-in">
                        <span>{pieSlices[hoveredPieIndex].areaCode}:</span>
                        <span>{pieSlices[hoveredPieIndex].percentage}% of total dwell</span>
                      </div>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400 text-[10px]">
                        Hover a slice or legend for details
                      </span>
                    )}
                  </div>
                </div>

                {/* Legend badges - fully interactive and synced */}
                <div className="grid grid-cols-2 gap-1.5 mt-2 text-[11px] font-mono w-full">
                  {pieSlices.map((item) => {
                    const isHovered = hoveredPieIndex === item.index;
                    return (
                      <div
                        key={`legend-badge-${item.areaCode}-${item.index}`}
                        onMouseEnter={() => setHoveredPieIndex(item.index)}
                        onMouseLeave={() => setHoveredPieIndex(null)}
                        className={`flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg border transition cursor-pointer ${
                          isHovered
                            ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 text-blue-900 dark:text-blue-200 shadow-2xs font-semibold'
                            : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        title={`${item.areaCode} (${item.areaName}): ${item.percentage}%, ${item.dwellHours} hours`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0 transition-transform"
                            style={{
                              backgroundColor: item.color,
                              transform: isHovered ? 'scale(1.3)' : 'scale(1)',
                            }}
                          />
                          <span className="truncate">{item.areaCode}</span>
                        </div>
                        <span className="font-bold text-[10px] text-slate-900 dark:text-slate-100 shrink-0">
                          {item.percentage}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* D. RELATED MATERIALS CARD */}
          <div className="flex flex-col">
            <div className="h-6 flex items-center justify-between mb-1.5 px-1">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
                  RELATED MATERIALS CARD
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                Same PO
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">🔗</span>
                  <h2 className="text-xs font-bold text-slate-900 dark:text-white font-sans">
                    Related Materials
                  </h2>
                </div>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                  PO: {currentAsset.productionOrder}
                </span>
              </div>

              {/* Sibling Material Rows */}
              <div className="space-y-1.5 text-xs">
                {relatedMaterials.slice(0, 3).map((relMat, i) => {
                  const isCurrent = relMat.id === currentAsset.id;
                  const statusDot =
                    i === 0
                      ? 'bg-emerald-500'
                      : i === 1
                      ? 'bg-amber-500'
                      : 'bg-red-500';

                  return (
                    <div
                      key={relMat.id}
                      onClick={() => {
                        setSelectedAsset(relMat);
                      }}
                      className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition ${
                        isCurrent
                          ? 'bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60 font-bold'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 border border-slate-100 dark:border-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-mono text-[11px]">
                        <span className="text-slate-400 dark:text-slate-500">UID:</span>
                        <span className="text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400">
                          {relMat.uid}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${statusDot} shadow-2xs shrink-0`} />
                        <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                          {relMat.areaCode}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-1 text-right">
                <button
                  onClick={() => {
                    setActiveTab('assets');
                  }}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>View All ({assets.length})</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* E. ACTIONS PANEL CARD */}
          <div className="flex flex-col flex-1">
            <div className="h-6 flex items-center justify-between mb-1.5 px-1">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
                  ACTIONS PANEL CARD
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                Operations
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-2 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800 mb-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="p-1 rounded-md bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 text-xs">
                      <ExternalLink className="w-3.5 h-3.5" />
                    </span>
                    <h2 className="text-xs font-bold text-slate-900 dark:text-white font-sans">
                      Material Actions
                    </h2>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">Standard</span>
                </div>

                <div className="space-y-2">
                  {/* 1. Export History */}
                  <button
                    onClick={() => downloadAssetHistoryCsv(currentAsset, fullTimeline)}
                    className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 shadow-2xs transition"
                  >
                    <FileDown className="w-3.5 h-3.5 text-blue-500" />
                    <span>Export History</span>
                  </button>

                  {/* 2. Print Report */}
                  <button
                    onClick={() => window.print()}
                    className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 shadow-2xs transition"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-500" />
                    <span>Print Report</span>
                  </button>

                  {/* 3. Edit Material Info (admin only) */}
                  <button
                    onClick={() => {
                      setEditFormData({
                        name: currentAsset.name,
                        productionOrder: currentAsset.productionOrder,
                        umc: currentAsset.umc,
                        batchNumber: currentAsset.batchNumber,
                        serialNo: currentAsset.serialNo,
                        weightMt: currentAsset.weightMt,
                        dimensions: currentAsset.dimensions,
                        statusNotes: currentAsset.statusNotes || '',
                        subZone: currentAsset.subZone || 'Sub-Zone E-07-03',
                      });
                      setIsEditModalOpen(true);
                    }}
                    className="w-full py-2 px-3 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/30 hover:bg-blue-100/60 text-blue-700 dark:text-blue-300 text-xs font-semibold flex items-center justify-between shadow-2xs transition"
                  >
                    <div className="flex items-center gap-1.5">
                      <Edit className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Edit Material Info</span>
                    </div>
                    <span className="text-[10px] text-blue-600 dark:text-blue-400 font-mono">
                      admin only
                    </span>
                  </button>

                  {/* 4. Deactivate Tag (admin only) */}
                  <button
                    onClick={() => setIsDeactivateModalOpen(true)}
                    className="w-full py-2 px-3 rounded-lg bg-[#b91c1c] hover:bg-[#991b1b] text-white text-xs font-semibold flex items-center justify-between shadow-xs transition"
                  >
                    <div className="flex items-center gap-1.5">
                      <Trash2 className="w-3.5 h-3.5 text-white" />
                      <span>Deactivate Tag</span>
                    </div>
                    <span className="text-[10px] text-red-200 font-mono">
                      admin only
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* MODAL 1: EDIT MATERIAL INFO */}
      {/* ==================================================================== */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#061528]/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-xl max-w-lg w-full p-6 text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-base">Edit Material Details</h3>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                  Material Name / Grade
                </label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Production Order
                  </label>
                  <input
                    type="text"
                    value={editFormData.productionOrder}
                    onChange={(e) => setEditFormData({ ...editFormData, productionOrder: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    UMC (Material Code)
                  </label>
                  <input
                    type="text"
                    value={editFormData.umc}
                    onChange={(e) => setEditFormData({ ...editFormData, umc: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Batch / Heat Number
                  </label>
                  <input
                    type="text"
                    value={editFormData.batchNumber}
                    onChange={(e) => setEditFormData({ ...editFormData, batchNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Serial Number
                  </label>
                  <input
                    type="text"
                    value={editFormData.serialNo}
                    onChange={(e) => setEditFormData({ ...editFormData, serialNo: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Weight (Metric Tons)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={editFormData.weightMt}
                    onChange={(e) => setEditFormData({ ...editFormData, weightMt: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                    Sub-Zone Assignment
                  </label>
                  <input
                    type="text"
                    value={editFormData.subZone}
                    onChange={(e) => setEditFormData({ ...editFormData, subZone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                  Quality / Inspection Notes
                </label>
                <textarea
                  value={editFormData.statusNotes}
                  onChange={(e) => setEditFormData({ ...editFormData, statusNotes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: CONFIGURE ALERTS */}
      {/* ==================================================================== */}
      {isAlertModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#061528]/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-xl max-w-md w-full p-6 text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-base">Configure Material Alerts</h3>
              </div>
              <button
                onClick={() => setIsAlertModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    Max Dwell Time Threshold
                  </span>
                  <input
                    type="checkbox"
                    checked={alertSettings.enableDwellAlert}
                    onChange={(e) =>
                      setAlertSettings({ ...alertSettings, enableDwellAlert: e.target.checked })
                    }
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={alertSettings.maxDwellHours}
                    onChange={(e) =>
                      setAlertSettings({ ...alertSettings, maxDwellHours: Number(e.target.value) })
                    }
                    className="w-20 px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 font-mono"
                  />
                  <span className="text-slate-600 dark:text-slate-300">hours in same zone before alert</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    High Temperature Alert
                  </span>
                  <input
                    type="checkbox"
                    checked={alertSettings.enableTempAlert}
                    onChange={(e) =>
                      setAlertSettings({ ...alertSettings, enableTempAlert: e.target.checked })
                    }
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={alertSettings.maxTempC}
                    onChange={(e) =>
                      setAlertSettings({ ...alertSettings, maxTempC: Number(e.target.value) })
                    }
                    className="w-20 px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 font-mono"
                  />
                  <span className="text-slate-600 dark:text-slate-300">°C maximum thermal safety limit</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white block">
                    Geofence Breach Trigger
                  </span>
                  <span className="text-[11px] text-slate-600 dark:text-slate-300">
                    Notify if material exits {currentAsset.areaCode}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={alertSettings.enableGeofenceAlert}
                  onChange={(e) =>
                    setAlertSettings({ ...alertSettings, enableGeofenceAlert: e.target.checked })
                  }
                  className="w-4 h-4 text-blue-600 rounded"
                />
              </div>

              {alertSavedToast && (
                <div className="p-2.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-medium flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Alert parameters successfully synchronized!</span>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2.5">
                <button
                  onClick={() => setIsAlertModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-semibold"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setAlertSavedToast(true);
                    setTimeout(() => {
                      setAlertSavedToast(false);
                      setIsAlertModalOpen(false);
                    }, 1200);
                  }}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  Apply Trigger
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 3: CONFIRM DEACTIVATE TAG */}
      {/* ==================================================================== */}
      {isDeactivateModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#061528]/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl max-w-sm w-full p-6 text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-400">
              <div className="p-2 rounded-full bg-red-100 dark:bg-red-950">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Deactivate Hardware Tag?</h3>
                <span className="text-[10px] font-mono text-red-600 dark:text-red-400 uppercase font-bold">
                  Administrator authorization required
                </span>
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              This will unpair beacon{' '}
              <strong className="font-mono text-slate-900 dark:text-white">
                {currentAsset.bleTagId || currentAsset.trackerUid || 'BLE-TAG-00847'}
              </strong>{' '}
              from material <strong className="font-mono">{currentAsset.uid}</strong> and set its status to Inactive.
            </p>

            <div className="mt-5 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2.5 text-xs">
              <button
                onClick={() => setIsDeactivateModalOpen(false)}
                className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeactivate}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold shadow-xs"
              >
                Confirm Deactivation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
