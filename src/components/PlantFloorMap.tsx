import React, { useState, useMemo, useRef } from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import { MaterialAsset, TagStatus } from '../types';
import { ZoomIn, ZoomOut, RotateCcw, Warehouse, Globe } from 'lucide-react';
import { ExteriorOpenStreetMap, ExteriorZone, initialExteriorZones } from './ExteriorOpenStreetMap';

interface MapDot {
  id: string;
  x: number;
  y: number;
  areaCode: string;
  zoneCode?: string;
  status: TagStatus;
  asset?: MaterialAsset;
}

export const PlantFloorMap: React.FC = () => {
  const {
    assets,
    selectedAreaFilter,
    setSelectedAreaFilter,
    selectedStatusFilter,
    setSelectedStatusFilter,
    selectedAsset,
    setSelectedAsset,
    searchQuery,
  } = useTraceability();

  const [activeFloorTab, setActiveFloorTab] = useState<'in_shed' | 'exterior'>('in_shed');
  const [exteriorZones, setExteriorZones] = useState<ExteriorZone[]>(initialExteriorZones);
  const [hoveredDot, setHoveredDot] = useState<MapDot | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  // Zoom & Pan state
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(2.4, Number((prev + 0.2).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(0.6, Number((prev - 0.2).toFixed(2))));
  };

  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent) => {
    // Zoom with wheel
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.08 : 0.92;
    setZoom((prev) => Math.min(2.4, Math.max(0.6, Number((prev * factor).toFixed(2)))));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStartRef.current.x,
        y: e.clientY - dragStartRef.current.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Define the exact positions of dots matching user's uploaded reference image
  const defaultDots: MapDot[] = useMemo(() => {
    const dots: MapDot[] = [];
    let idCounter = 1;

    // --- AREA A: Shed (x: 105 to 345, y: 175 to 415) ---
    // Col 1 (x: 160): 5 Green
    [210, 238, 266, 294, 322].forEach((y) => {
      dots.push({ id: `A-c1-${idCounter++}`, x: 160, y, areaCode: 'Area A', status: 'material_tag' });
    });
    // Col 2 (x: 190): 5 Amber/Orange
    [210, 238, 266, 294, 322].forEach((y) => {
      dots.push({ id: `A-c2-${idCounter++}`, x: 190, y, areaCode: 'Area A', status: 'active_tag' });
    });
    // Col 3 (x: 222): 4 Green
    [210, 238, 266, 294].forEach((y) => {
      dots.push({ id: `A-c3-${idCounter++}`, x: 222, y, areaCode: 'Area A', status: 'material_tag' });
    });
    // Col 4 (x: 254): 4 Green
    [210, 238, 266, 294].forEach((y) => {
      dots.push({ id: `A-c4-${idCounter++}`, x: 254, y, areaCode: 'Area A', status: 'material_tag' });
    });

    // --- AREA C: Processing (x: 365 to 695, y: 160 to 415) ---
    // Col 1 (x: 400): 6 Green
    [195, 222, 249, 276, 303, 330].forEach((y) => {
      dots.push({ id: `C-c1-${idCounter++}`, x: 400, y, areaCode: 'Area C', status: 'material_tag' });
    });
    // Col 2 (x: 432): 6 Amber/Orange
    [195, 222, 249, 276, 303, 330].forEach((y) => {
      dots.push({ id: `C-c2-${idCounter++}`, x: 432, y, areaCode: 'Area C', status: 'active_tag' });
    });
    // Col 3 (x: 464): 6 Green
    [195, 222, 249, 276, 303, 330].forEach((y) => {
      dots.push({ id: `C-c3-${idCounter++}`, x: 464, y, areaCode: 'Area C', status: 'material_tag' });
    });
    // Col 4 (x: 496): 5 Blue (Material Pons)
    [195, 222, 249, 276, 303].forEach((y) => {
      dots.push({ id: `C-c4-${idCounter++}`, x: 496, y, areaCode: 'Area C', status: 'material_pon' });
    });
    // Col 5 (x: 528): 4 Green
    [195, 222, 249, 276].forEach((y) => {
      dots.push({ id: `C-c5-${idCounter++}`, x: 528, y, areaCode: 'Area C', status: 'material_tag' });
    });

    // --- AREA F: Top Right (x: 715 to 915, y: 160 to 380) ---
    // Col 1 (x: 745): 4 Green
    [200, 230, 260, 290].forEach((y) => {
      dots.push({ id: `F-c1-${idCounter++}`, x: 745, y, areaCode: 'Area F', status: 'material_tag' });
    });
    // Col 2 (x: 777): 3 Amber/Orange
    [200, 230, 260].forEach((y) => {
      dots.push({ id: `F-c2-${idCounter++}`, x: 777, y, areaCode: 'Area F', status: 'active_tag' });
    });
    // Col 3 (x: 808): 3 Green
    [200, 230, 260].forEach((y) => {
      dots.push({ id: `F-c3-${idCounter++}`, x: 808, y, areaCode: 'Area F', status: 'material_tag' });
    });

    // --- AREA E: Open Yard (x: 105 to 380, y: 430 to 555) ---
    // Col 1 (x: 160): 4 Green
    [446, 471, 496, 521].forEach((y) => {
      dots.push({ id: `E-c1-${idCounter++}`, x: 160, y, areaCode: 'Area E', status: 'material_tag' });
    });
    // Col 2 (x: 190): 4 Amber/Orange
    [446, 471, 496, 521].forEach((y) => {
      dots.push({ id: `E-c2-${idCounter++}`, x: 190, y, areaCode: 'Area E', status: 'active_tag' });
    });
    // Col 3 (x: 222): 4 Red (Inactive)
    [446, 471, 496, 521].forEach((y) => {
      dots.push({ id: `E-c3-${idCounter++}`, x: 222, y, areaCode: 'Area E', status: 'inactive' });
    });
    // Col 4 (x: 254): 4 Green
    [446, 471, 496, 521].forEach((y) => {
      dots.push({ id: `E-c4-${idCounter++}`, x: 254, y, areaCode: 'Area E', status: 'material_tag' });
    });

    // --- AREA B / Bottom Zone: (x: 408 to 808, y: 430 to 555) ---
    // Col 1 (x: 500): 4 Green
    [446, 471, 496, 521].forEach((y) => {
      dots.push({ id: `B-c1-${idCounter++}`, x: 500, y, areaCode: 'Area B', status: 'material_tag' });
    });
    // Col 2 (x: 531): 4 Amber/Orange
    [446, 471, 496, 521].forEach((y) => {
      dots.push({ id: `B-c2-${idCounter++}`, x: 531, y, areaCode: 'Area B', status: 'active_tag' });
    });
    // Col 3 (x: 562): 4 Blue (Pons)
    [446, 471, 496, 521].forEach((y) => {
      dots.push({ id: `B-c3-${idCounter++}`, x: 562, y, areaCode: 'Area B', status: 'material_pon' });
    });
    // Col 4 (x: 593): 4 Red (Inactive)
    [446, 471, 496, 521].forEach((y) => {
      dots.push({ id: `B-c4-${idCounter++}`, x: 593, y, areaCode: 'Area B', status: 'inactive' });
    });
    // Col 5 (x: 624): 4 Green
    [446, 471, 496, 521].forEach((y) => {
      dots.push({ id: `B-c5-${idCounter++}`, x: 624, y, areaCode: 'Area B', status: 'material_tag' });
    });

    // Bind existing real assets to these dots where area matches
    const areaAssetMap: Record<string, MaterialAsset[]> = {};
    assets.forEach((a) => {
      if (!areaAssetMap[a.areaCode]) areaAssetMap[a.areaCode] = [];
      areaAssetMap[a.areaCode].push(a);
    });

    // Distribute matching assets to dots
    dots.forEach((dot) => {
      const areaList = areaAssetMap[dot.areaCode];
      if (areaList && areaList.length > 0) {
        const matchingAssetIdx = areaList.findIndex((a) => a.tagStatus === dot.status);
        if (matchingAssetIdx >= 0) {
          dot.asset = areaList[matchingAssetIdx];
        } else {
          dot.asset = areaList[0];
        }
      }
    });

    return dots;
  }, [assets]);

  // Color mapping matching image exactly
  const getDotFill = (status: TagStatus) => {
    switch (status) {
      case 'material_tag':
        return '#22c55e'; // Vibrant green
      case 'active_tag':
        return '#f59e0b'; // Amber / Orange
      case 'material_pon':
        return '#3b82f6'; // Bright blue
      case 'inactive':
        return '#ef4444'; // Red
      default:
        return '#22c55e';
    }
  };

  // In-shed facility floor areas
  const inShedAreasList = [
    { id: 'all', label: 'Area All', value: null, color: undefined },
    { id: 'Area A', label: 'Area A', value: 'Area A', color: undefined },
    { id: 'Area B', label: 'Area B', value: 'Area B', color: undefined },
    { id: 'Area C', label: 'Area C', value: 'Area C', color: undefined },
    { id: 'Area E', label: 'Area E', value: 'Area E', color: undefined },
    { id: 'Area F', label: 'Area F', value: 'Area F', color: undefined },
  ];

  // Exterior geofenced facility zones matching the exact names and colors of zones on the map
  const exteriorAreasList = useMemo(
    () => [
      { id: 'all-exterior', label: 'All Exterior', value: null, color: '#38bdf8' },
      ...exteriorZones.map((zone) => ({
        id: zone.id,
        label: zone.badgeLabel, // Exact name: "Open Area — Yard E", "Exterior Yard B", "Quarantine Yard F", "Rail Yard G"
        value: zone.id,
        color: zone.color,
      })),
    ],
    [exteriorZones]
  );

  const currentAreaTabs = activeFloorTab === 'in_shed' ? inShedAreasList : exteriorAreasList;

  const handleTabSwitch = (tab: 'in_shed' | 'exterior') => {
    setActiveFloorTab(tab);
    setSelectedAreaFilter(null); // Clear filter on tab change so all zones/areas in new view are visible
  };

  return (
    <div className="bg-white dark:bg-[#0c2444] rounded-2xl p-4 sm:p-5 shadow-xs border border-slate-200/80 dark:border-[#173e6b] space-y-3.5">
      {/* Top Header: Title + Switch Tabs ("In shed Area" vs "Exterior Area") + Area Filter Pills */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-1 border-b border-slate-100 dark:border-[#14355a]">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg sm:text-xl font-bold text-[#1a2d48] dark:text-slate-100 font-sans tracking-tight">
            Facility Floor Plan
          </h2>

          {/* Switch Tabs for In shed Area and Exterior Area (No page refresh) */}
          <div className="flex item-center p-1 bg-[#e9eff6] dark:bg-[#091b30] rounded-xl border border-slate-200/80 dark:border-[#14355a]">
            <button
              id="tab-in-shed-area"
              type="button"
              onClick={() => handleTabSwitch('in_shed')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeFloorTab === 'in_shed'
                  ? 'bg-[#14294b] dark:bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Warehouse className="w-3.5 h-3.5" />
              <span>In shed Area</span>
            </button>

            <button
              id="tab-exterior-area"
              type="button"
              onClick={() => handleTabSwitch('exterior')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeFloorTab === 'exterior'
                  ? 'bg-[#14294b] dark:bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <span>Exterior Area</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </button>
          </div>
        </div>

        
      </div>
      {/* Filter Pills: Shows In-shed Bays or Exterior Map Zone Names matching the map */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {currentAreaTabs.map((area) => {
            const isSelected = selectedAreaFilter === area.value;
            return (
              <button
                key={area.id}
                onClick={() =>
                  setSelectedAreaFilter(isSelected && area.value !== null ? null : area.value)
                }
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#14294b] dark:bg-blue-600 text-white shadow-xs ring-1 ring-blue-400/40'
                    : 'bg-[#e9eff6] dark:bg-[#122e50] text-[#5c708a] dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#183d6a] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {area.color && (
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: area.color }}
                  />
                )}
                <span>{area.label}</span>
              </button>
            );
          })}
        </div>

      {/* Main Floor Plan: In shed Area (SVG) OR Exterior Area (OpenStreetMap Dark Theme) */}
      {activeFloorTab === 'in_shed' ? (
        <div
          ref={containerRef}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => {
            handleMouseUp();
            setHoveredDot(null);
          }}
          className={`relative w-full rounded-xl bg-[#e9eff6] dark:bg-[#091b30] overflow-hidden select-none border border-slate-200/60 dark:border-[#14355a] h-[330px] sm:h-[370px] ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
        {/* Floating Zoom & Pan Controls (Top-Right of canvas) */}
        <div className="absolute top-3 right-3 z-30 flex items-center bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm p-1 gap-1">
          <button
            type="button"
            onClick={handleZoomIn}
            className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300 px-1.5 select-none min-w-[42px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomOut}
            className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetZoom}
            className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition"
            title="Reset Zoom & Position"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* SVG Plant Canvas */}
        <svg
          viewBox="60 145 890 435"
          className="w-full h-full drop-shadow-xs pointer-events-auto"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Defs for filters */}
          <defs>
            <filter id="soft-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Group handling interactive Zoom and Pan */}
          <g
            transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}
            style={{
              transformOrigin: '505px 360px',
              transition: isDragging ? 'none' : 'transform 0.15s ease-out',
            }}
          >
            {/* ========================================================= */}
            {/* 1. AREA A: Shed (Top Left Box) */}
            {/* ========================================================= */}
            <g
              className="cursor-pointer transition-all"
              onClick={() => setSelectedAreaFilter(selectedAreaFilter === 'Area A' ? null : 'Area A')}
              opacity={selectedAreaFilter && selectedAreaFilter !== 'Area A' ? 0.35 : 1}
            >
              <rect
                x="105"
                y="175"
                width="240"
                height="240"
                rx="3"
                fill="#eaf2fc"
                stroke="#9ebfe8"
                strokeWidth="1.6"
                className="dark:fill-[#0d284a] dark:stroke-[#204d80]"
              />
              <text
                x="133"
                y="196"
                fill="#2563eb"
                className="font-bold text-[13px] font-sans dark:fill-blue-400"
              >
                Area A — Shed
              </text>

              {[160, 190, 222, 254, 286, 310].map((lx, idx) => (
                <line
                  key={idx}
                  x1={lx}
                  y1="205"
                  x2={lx}
                  y2="405"
                  stroke="#9ebfe8"
                  strokeWidth="1.2"
                  strokeDasharray="3,3"
                  className="dark:stroke-[#25568d]"
                />
              ))}

              <text
                x="225"
                y="315"
                textAnchor="middle"
                fill="#2563eb"
                fillOpacity="0.14"
                className="font-black text-6xl font-sans select-none pointer-events-none dark:fill-blue-300 dark:fill-opacity-15"
              >
                A
              </text>
            </g>

            {/* ========================================================= */}
            {/* 2. AREA C: Processing (Top Center Box, Taller) */}
            {/* ========================================================= */}
            <g
              className="cursor-pointer transition-all"
              onClick={() => setSelectedAreaFilter(selectedAreaFilter === 'Area C' ? null : 'Area C')}
              opacity={selectedAreaFilter && selectedAreaFilter !== 'Area C' ? 0.35 : 1}
            >
              <rect
                x="365"
                y="160"
                width="325"
                height="255"
                rx="3"
                fill="#eaf7ee"
                stroke="#76c892"
                strokeWidth="1.6"
                className="dark:fill-[#0c2e3a] dark:stroke-[#1c644d]"
              />
              <text
                x="395"
                y="182"
                fill="#16a34a"
                className="font-bold text-[13px] font-sans dark:fill-emerald-400"
              >
                Area C — Processing
              </text>

              {[400, 432, 464, 496, 528, 560, 592, 624, 656].map((lx, idx) => (
                <line
                  key={idx}
                  x1={lx}
                  y1="190"
                  x2={lx}
                  y2="405"
                  stroke="#76c892"
                  strokeWidth="1.2"
                  strokeDasharray="3,3"
                  className="dark:stroke-[#1d6b52]"
                />
              ))}

              <text
                x="530"
                y="315"
                textAnchor="middle"
                fill="#16a34a"
                fillOpacity="0.14"
                className="font-black text-6xl font-sans select-none pointer-events-none dark:fill-emerald-300 dark:fill-opacity-15"
              >
                C
              </text>
            </g>

            {/* ========================================================= */}
            {/* 3. AREA F: Top Right Box */}
            {/* ========================================================= */}
            <g
              className="cursor-pointer transition-all"
              onClick={() => setSelectedAreaFilter(selectedAreaFilter === 'Area F' ? null : 'Area F')}
              opacity={selectedAreaFilter && selectedAreaFilter !== 'Area F' ? 0.35 : 1}
            >
              <rect
                x="715"
                y="160"
                width="200"
                height="220"
                rx="3"
                fill="#fff6ea"
                stroke="#f8b275"
                strokeWidth="1.6"
                className="dark:fill-[#2a241e] dark:stroke-[#784d28]"
              />
              <text
                x="738"
                y="182"
                fill="#ea580c"
                className="font-bold text-[13px] font-sans dark:fill-amber-400"
              >
                Area F
              </text>
              <text
                x="815"
                y="290"
                textAnchor="middle"
                fill="#ea580c"
                fillOpacity="0.14"
                className="font-black text-6xl font-sans select-none pointer-events-none dark:fill-amber-300 dark:fill-opacity-15"
              >
                F
              </text>
            </g>

            {/* ========================================================= */}
            {/* 4. AREA E: Open Yard (Bottom Left Box) */}
            {/* ========================================================= */}
            <g
              className="cursor-pointer transition-all"
              onClick={() => setSelectedAreaFilter(selectedAreaFilter === 'Area E' ? null : 'Area E')}
              opacity={selectedAreaFilter && selectedAreaFilter !== 'Area E' ? 0.35 : 1}
            >
              <rect
                x="105"
                y="435"
                width="275"
                height="130"
                rx="3"
                fill="#fdf0ef"
                stroke="#f6a59e"
                strokeWidth="1.6"
                className="dark:fill-[#2d1b22] dark:stroke-[#7a343a]"
              />
              <text
                x="133"
                y="457"
                fill="#dc2626"
                className="font-bold text-[13px] font-sans dark:fill-red-400"
              >
                Area E — Open Yard
              </text>
              <text
                x="240"
                y="515"
                textAnchor="middle"
                fill="#dc2626"
                fillOpacity="0.14"
                className="font-black text-5xl font-sans select-none pointer-events-none dark:fill-red-300 dark:fill-opacity-15"
              >
                E
              </text>
            </g>

            {/* ========================================================= */}
            {/* 5. AREA B / Lower Staging Yard (Bottom Right Box) */}
            {/* ========================================================= */}
            <g
              className="cursor-pointer transition-all"
              onClick={() => setSelectedAreaFilter(selectedAreaFilter === 'Area B' ? null : 'Area B')}
              opacity={selectedAreaFilter && selectedAreaFilter !== 'Area B' ? 0.35 : 1}
            >
              <rect
                x="408"
                y="435"
                width="400"
                height="130"
                rx="3"
                fill="#fff6ea"
                stroke="#f8b275"
                strokeWidth="1.6"
                className="dark:fill-[#2a241e] dark:stroke-[#784d28]"
              />
              <text
                x="608"
                y="515"
                textAnchor="middle"
                fill="#ea580c"
                fillOpacity="0.14"
                className="font-black text-5xl font-sans select-none pointer-events-none dark:fill-amber-300 dark:fill-opacity-15"
              >
                B
              </text>
            </g>

            {/* ========================================================= */}
            {/* 6. COLORED TAG DOTS (Neat, crisp, flicker-free hover) */}
            {/* ========================================================= */}
            {defaultDots.map((dot) => {
              const isStatusFiltered =
                selectedStatusFilter && selectedStatusFilter !== dot.status;
              const isAreaFiltered =
                selectedAreaFilter && selectedAreaFilter !== dot.areaCode;
              const isDimmed = isStatusFiltered || isAreaFiltered;
              const isHovered = hoveredDot?.id === dot.id;

              const isSearched =
                searchQuery.trim() !== '' &&
                dot.asset &&
                (dot.asset.uid.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  dot.asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  (dot.asset.trackerUid &&
                    dot.asset.trackerUid.toLowerCase().includes(searchQuery.toLowerCase())));

              return (
                <g
                  key={dot.id}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (dot.asset) {
                      setSelectedAsset(dot.asset);
                    }
                  }}
                  onMouseEnter={(e) => {
                    setHoveredDot(dot);
                    setTooltipPos({ x: e.clientX, y: e.clientY });
                  }}
                  onMouseMove={(e) => {
                    setTooltipPos({ x: e.clientX, y: e.clientY });
                  }}
                  onMouseLeave={() => setHoveredDot(null)}
                  opacity={isDimmed ? 0.25 : 1}
                >
                  {/* Invisible hit-area circle to prevent mouse flicker */}
                  <circle cx={dot.x} cy={dot.y} r="14" fill="transparent" />

                  {/* Ping effect when search matches */}
                  {isSearched && (
                    <circle
                      cx={dot.x}
                      cy={dot.y}
                      r="16"
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="2.5"
                      className="animate-ping opacity-80 pointer-events-none"
                    />
                  )}

                  {/* Tag Dot with radius expansion without SVG transform-origin jumping */}
                  <circle
                    cx={dot.x}
                    cy={dot.y}
                    r={isHovered ? 10.5 : 8.5}
                    fill={getDotFill(dot.status)}
                    stroke={isHovered ? '#ffffff' : 'none'}
                    strokeWidth={isHovered ? 2.5 : 0}
                    className="transition-all duration-100 drop-shadow-xs"
                  />
                </g>
              );
            })}
          </g>
        </svg>

        {/* Dynamic Hover Tooltip - Position constrained & flicker-free */}
        {hoveredDot && tooltipPos && (
          <div
            className="fixed z-50 pointer-events-none bg-slate-900/95 backdrop-blur-xs text-white text-xs p-3.5 rounded-xl shadow-2xl border border-slate-700/80 max-w-[260px] transition-all duration-75"
            style={{
              left: `${
                tooltipPos.x + 240 > (typeof window !== 'undefined' ? window.innerWidth : 1200)
                  ? tooltipPos.x - 240
                  : tooltipPos.x + 14
              }px`,
              top: `${
                tooltipPos.y + 160 > (typeof window !== 'undefined' ? window.innerHeight : 800)
                  ? tooltipPos.y - 140
                  : tooltipPos.y - 25
              }px`,
            }}
          >
            <div className="flex items-center gap-1.5 font-bold font-mono text-blue-400">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: getDotFill(hoveredDot.status) }}
              />
              <span>{hoveredDot.asset?.uid || `TAG-${hoveredDot.id}`}</span>
            </div>
            <div className="text-slate-100 font-medium text-xs mt-1 leading-snug">
              {hoveredDot.asset?.name || 'Cold Rolled Steel Coil'}
            </div>
            <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400 font-mono space-y-1">
              <div className="flex justify-between gap-3">
                <span>Location:</span>
                <span className="text-slate-200 font-semibold">{hoveredDot.areaCode}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span>Category:</span>
                <span className="capitalize text-slate-200 font-medium">
                  {hoveredDot.status.replace('_', ' ')}
                </span>
              </div>
              {hoveredDot.asset && (
                <>
                  <div className="flex justify-between gap-3">
                    <span>Tracker:</span>
                    <span className="text-emerald-400 font-semibold">
                      {hoveredDot.asset.trackerUid || 'BLE-Active'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span>Weight:</span>
                    <span className="text-slate-200">{hoveredDot.asset.weightMt} MT</span>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
      ) : (
        <ExteriorOpenStreetMap
          selectedAreaFilter={selectedAreaFilter}
          setSelectedAreaFilter={setSelectedAreaFilter}
          selectedStatusFilter={selectedStatusFilter}
          setSelectedStatusFilter={setSelectedStatusFilter}
          selectedAsset={selectedAsset}
          setSelectedAsset={setSelectedAsset}
          searchQuery={searchQuery}
          assets={assets}
          exteriorZones={exteriorZones}
          setExteriorZones={setExteriorZones}
        />
      )}

      {/* Bottom Legend Bar: Horizontally aligned pill bar matching reference image */}
      <div className="rounded-xl bg-[#e9eff6] dark:bg-[#091b30] border border-slate-200/60 dark:border-[#14355a] px-6 py-2.5 flex flex-wrap items-center justify-around gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
        {/* 1. Material Tags */}
        <button
          onClick={() =>
            setSelectedStatusFilter(
              selectedStatusFilter === 'material_tag' ? null : 'material_tag'
            )
          }
          className={`flex items-center gap-2 hover:opacity-80 transition cursor-pointer ${
            selectedStatusFilter && selectedStatusFilter !== 'material_tag' ? 'opacity-40' : ''
          }`}
        >
          <span className="w-3.5 h-3.5 rounded-full bg-[#22c55e] shadow-xs" />
          <span>Material Tags</span>
        </button>

        {/* 2. Active Tags */}
        <button
          onClick={() =>
            setSelectedStatusFilter(
              selectedStatusFilter === 'active_tag' ? null : 'active_tag'
            )
          }
          className={`flex items-center gap-2 hover:opacity-80 transition cursor-pointer ${
            selectedStatusFilter && selectedStatusFilter !== 'active_tag' ? 'opacity-40' : ''
          }`}
        >
          <span className="w-3.5 h-3.5 rounded-full bg-[#f59e0b] shadow-xs" />
          <span>Active Tags</span>
        </button>

        {/* 3. Material Pons */}
        <button
          onClick={() =>
            setSelectedStatusFilter(
              selectedStatusFilter === 'material_pon' ? null : 'material_pon'
            )
          }
          className={`flex items-center gap-2 hover:opacity-80 transition cursor-pointer ${
            selectedStatusFilter && selectedStatusFilter !== 'material_pon' ? 'opacity-40' : ''
          }`}
        >
          <span className="w-3.5 h-3.5 rounded-full bg-[#3b82f6] shadow-xs" />
          <span>Material Pons</span>
        </button>

        {/* 4. Inactive Zones */}
        <button
          onClick={() =>
            setSelectedStatusFilter(
              selectedStatusFilter === 'inactive' ? null : 'inactive'
            )
          }
          className={`flex items-center gap-2 hover:opacity-80 transition cursor-pointer ${
            selectedStatusFilter && selectedStatusFilter !== 'inactive' ? 'opacity-40' : ''
          }`}
        >
          <span className="w-3.5 h-3.5 rounded-full bg-[#ef4444] shadow-xs" />
          <span>Inactive Zones</span>
        </button>
      </div>
    </div>
  );
};
