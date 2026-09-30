import React, { useState, useRef, useEffect } from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import {
  Search,
  Bell,
  Sun,
  Moon,
  Radio,
  Settings,
  X,
  Layers,
  Box,
  Compass,
  MapPin,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ChevronDown
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    darkMode,
    toggleDarkMode,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    assets,
    alerts,
    acknowledgeAlert,
    setSelectedAsset,
    isSimulating,
    setIsSimulating,
    triggerManualPing,
  } = useTraceability();

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Unread alerts count
  const unreadAlerts = alerts.filter((a) => !a.isRead);

  // Filtered assets preview for the instant search box
  const searchResults = searchQuery.trim() === '' ? [] : assets.filter((a) => {
    const q = searchQuery.toLowerCase();
    return (
      a.uid.toLowerCase().includes(q) ||
      a.productionOrder.toLowerCase().includes(q) ||
      a.umc.toLowerCase().includes(q) ||
      a.serialNo.toLowerCase().includes(q) ||
      a.batchNumber.toLowerCase().includes(q) ||
      (a.trackerUid && a.trackerUid.toLowerCase().includes(q)) ||
      a.name.toLowerCase().includes(q) ||
      a.areaCode.toLowerCase().includes(q)
    );
  }).slice(0, 6);

  // Close popups when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0b2545] dark:bg-[#08182b] text-white shadow-md border-b border-[#133966] dark:border-[#102a45]">
      {/* Primary Brand & Actions Bar */}
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-8 h-8 rounded bg-[#004b87] border border-blue-400/40 flex items-center justify-center font-black tracking-tight text-white shadow-inner">
              <span className="text-xs font-serif tracking-tighter">TATA</span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base tracking-wide text-white font-sans">TGS</span>
                <span className="text-sm font-medium text-slate-200">Material Traceability</span>
              </div>
              <span className="text-[10px] text-blue-300 font-mono tracking-wider uppercase">Facility CRM-04 | Jamshedpur</span>
            </div>
          </div>
        </div>

        {/* Center: Search Bar matching the exact screenshot design */}
        <div ref={searchRef} className="relative flex-1 max-w-2xl mx-2 hidden sm:block">
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              id="header-material-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              placeholder="Search by: UID | Production Order | UMC | Serial No | Batch | BLE Tag"
              className="w-full pl-10 pr-9 py-2 rounded-md bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white shadow-inner border border-slate-200 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 p-0.5 text-slate-400 hover:text-slate-600 rounded-full"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Autocomplete Quick Dropdown */}
          {isSearchFocused && searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 overflow-hidden z-50">
              <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex justify-between">
                <span>Matching Tracked Materials ({searchResults.length})</span>
                <span>Click to Inspect</span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
                {searchResults.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedAsset(item);
                      setIsSearchFocused(false);
                    }}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-blue-50 dark:hover:bg-slate-800/60 transition flex items-center justify-between group"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400">{item.uid}</span>
                        <span className="text-xs text-slate-600 dark:text-slate-300 font-medium truncate max-w-xs">{item.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-3 mt-0.5 font-mono">
                        <span>PO: {item.productionOrder}</span>
                        <span>Batch: {item.batchNumber}</span>
                        <span>Tag: {item.trackerUid || 'No Tracker'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 font-medium">
                        {item.areaCode} • {item.zoneCode}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Controls: Theme Toggle, Live Sim, Notifications, Profile */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Real-time simulation status toggle */}
          <button
            id="btn-toggle-telemetry"
            onClick={() => setIsSimulating((prev) => !prev)}
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border transition ${
              isSimulating
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                : 'bg-slate-700/40 text-slate-300 border-slate-600 hover:bg-slate-700'
            }`}
            title="Toggle simulated IoT heartbeats & telemetry"
          >
            <Radio className={`w-3.5 h-3.5 ${isSimulating ? 'animate-pulse text-emerald-400' : 'text-slate-400'}`} />
            <span className="hidden xl:inline">{isSimulating ? 'Live Telemetry' : 'Telemetry Paused'}</span>
          </button>

          {/* Quick Manual Ping Ping Trigger */}
          <button
            onClick={triggerManualPing}
            className="hidden lg:flex items-center gap-1 px-2 py-1.5 rounded text-xs bg-blue-600/30 hover:bg-blue-600/50 text-blue-200 border border-blue-400/30 transition"
            title="Simulate Instant RF Beacon Ping"
          >
            <Flame className="w-3 h-3 text-amber-400" />
            <span>Ping</span>
          </button>

          {/* LIGHT / DARK MODE TOGGLE (Prompt: "Ensure the toggle for switching between modes is easily accessible within the header") */}
          <button
            id="theme-mode-toggle"
            onClick={toggleDarkMode}
            className="relative flex items-center justify-center p-2 rounded-md bg-[#133966] hover:bg-[#1a4b87] dark:bg-[#152e4d] dark:hover:bg-[#1e416d] text-amber-300 dark:text-blue-200 border border-blue-400/30 transition shadow-sm"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme Mode"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-300 animate-in fade-in" />
            ) : (
              <Moon className="w-4 h-4 text-slate-100 animate-in fade-in" />
            )}
            <span className="sr-only">Toggle theme</span>
          </button>

          {/* Notifications Bell matching screenshot with badge "3" */}
          <div ref={notifRef} className="relative">
            <button
              id="header-notifications-bell"
              onClick={() => setIsNotificationsOpen((prev) => !prev)}
              className="relative p-2 rounded-md hover:bg-white/10 text-slate-200 hover:text-white transition"
              title="Recent Alerts"
            >
              <Bell className="w-4 h-4" />
              {unreadAlerts.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md">
                  {unreadAlerts.length}
                </span>
              )}
            </button>

            {/* Notifications Popover */}
            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <span className="font-semibold text-sm">System Alerts ({unreadAlerts.length} Unread)</span>
                  </div>
                  <span className="text-xs text-blue-600 dark:text-blue-400 font-mono">Gateway Real-Time</span>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      onClick={() => acknowledgeAlert(alert.id)}
                      className={`p-3 text-left transition cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                        !alert.isRead ? 'bg-amber-50/40 dark:bg-amber-950/20' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                          {alert.title}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0 font-mono">{alert.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {alert.description}
                      </p>
                      {alert.areaCode && (
                        <div className="mt-1.5 flex items-center gap-2">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                            {alert.areaCode}
                          </span>
                          {!alert.isRead && (
                            <span className="text-[10px] text-blue-600 dark:text-blue-400">Click to mark read</span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Avatar "JD" matching the screenshot */}
          <div className="relative">
            <button
              id="header-user-profile"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              className="flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-full hover:bg-white/10 transition text-slate-200"
            >
              <div className="w-7 h-7 rounded-full bg-blue-200 text-blue-900 font-bold text-xs flex items-center justify-center shadow">
                JD
              </div>
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-lg shadow-xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 p-2 z-50">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold">J. D'souza</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Plant Operations Lead</p>
                  <p className="text-[10px] text-blue-600 dark:text-blue-400 font-mono mt-0.5">Tata Steel CRM Div.</p>
                </div>
                <div className="py-1 text-xs">
                  <button
                    onClick={() => {
                      setActiveTab('trackers');
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
                  >
                    <Cpu className="w-3.5 h-3.5 text-blue-500" />
                    <span>Tracker Fleet Device Audit</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('zones');
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
                  >
                    <Compass className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Zone Geofence Setup</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Settings Cog */}
          <button
            onClick={() => setIsSettingsOpen((prev) => !prev)}
            className="p-2 rounded-md hover:bg-white/10 text-slate-200 hover:text-white transition"
            title="System Configuration"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Secondary Navigation Ribbon */}
      <div className="bg-[#0e2e54] dark:bg-[#0b1c30] border-t border-[#133966] px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded font-medium transition ${
              activeTab === 'dashboard'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Material Location Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('assets')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded font-medium transition ${
              activeTab === 'assets'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>Asset & Tracker Association</span>
          </button>

          <button
            onClick={() => setActiveTab('zones')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded font-medium transition ${
              activeTab === 'zones'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Zone & Area Management</span>
          </button>

          <button
            onClick={() => setActiveTab('trackers')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded font-medium transition ${
              activeTab === 'trackers'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Tracker Fleet</span>
          </button>
        </nav>

        {/* Facility Info Indicator */}
        <div className="flex items-center gap-3 text-slate-300 text-[11px] font-mono">
          <span className="hidden sm:flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>RTLS Gateway Online</span>
          </span>
          <span className="text-slate-400">|</span>
          <span className="text-blue-200">Facility: Jamshedpur CRM Complex</span>
        </div>
      </div>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-xl max-w-md w-full p-6 text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-base">Traceability Engine Settings</h3>
              </div>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4 text-sm">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase">IoT Gateway Refresh Rate</label>
                <select className="mt-1 w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
                  <option>Every 5 seconds (Real-Time Ultra)</option>
                  <option>Every 15 seconds (Standard Operational)</option>
                  <option>Every 60 seconds (Battery Preservation)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase">Distance Unit & Coordinates</label>
                <div className="mt-1 flex gap-3">
                  <label className="flex items-center gap-2 text-xs">
                    <input type="radio" name="units" defaultChecked /> Metric (Meters / Metric Tons)
                  </label>
                  <label className="flex items-center gap-2 text-xs">
                    <input type="radio" name="units" /> Imperial (Feet / Short Tons)
                  </label>
                </div>
              </div>
              <div className="p-3 bg-blue-50 dark:bg-slate-800 rounded-lg text-xs text-blue-800 dark:text-blue-300">
                <p className="font-semibold">Firmware RTLS Ver. 4.92</p>
                <p className="mt-0.5 text-[11px] opacity-90">Triangulation engine synchronized with 14 Anchor Beacons across Area A, C, and F.</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium text-xs shadow"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
