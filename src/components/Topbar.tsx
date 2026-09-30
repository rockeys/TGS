import React, { useState, useRef, useEffect } from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  Radio,
  X,
  AlertTriangle,
  ChevronDown,
  Layers,
  Box,
  Compass,
  Cpu,
  Flame,
  CheckCircle2,
  Settings,
  ExternalLink,
  Plus,
  ShieldCheck,
  LogOut
} from 'lucide-react';

interface TopbarProps {
  onOpenMobileSidebar: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileSidebar }) => {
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
    setIsCreateAssetOpen,
  } = useTraceability();

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadAlerts = alerts.filter((a) => !a.isRead);

  // Search Results preview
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

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [formattedTime, setFormattedTime] = useState('Monday, 21 September 2026 | 04:25 pm IST');

  // Live formatted date and time matching reference: "Monday, 21 September 2026 | 04:25 pm IST"
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      const dayName = days[now.getDay()];
      const dayNum = String(now.getDate()).padStart(2, '0');
      const monthName = months[now.getMonth()];
      const year = now.getFullYear();

      let hours = now.getHours();
      const ampm = hours >= 12 ? 'pm' : 'am';
      hours = hours % 12;
      hours = hours ? hours : 12;
      const hoursStr = String(hours).padStart(2, '0');
      const minsStr = String(now.getMinutes()).padStart(2, '0');

      setFormattedTime(`${dayName}, ${dayNum} ${monthName} ${year} | ${hoursStr}:${minsStr} ${ampm} IST`);
    };

    updateClock();
    const interval = setInterval(updateClock, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-30 w-full bg-[#12284c] text-white border-b border-[#1b3a6b] shadow-md transition-colors duration-200">
      <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left Section: Mobile Menu + Tata Steel Brand Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-white/10 transition"
            title="Open Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer select-none"
          >
            <img src='/img/Tata_logo_white.png' alt='Tata Steel Logo' className='w-8 h-8 rounded-lg shadow-xs shrink-0' />
            

            <div className="flex flex-col leading-tight">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-300">
                TATA STEEL
              </span>
              <span className="text-sm font-bold tracking-tight text-white font-sans">
                TGS Material Traceability
              </span>
            </div>
          </div>
        </div>

        {/* Center: Global Instant Search Bar */}
        <div ref={searchRef} className="relative flex-1 max-w-2xl mx-2 hidden md:block">
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              id="topbar-global-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              placeholder="Search by: UID | Production Order | UMC | Serial No | Batch | E..."
              className="w-full pl-10 pr-9 py-2 rounded-lg bg-[#0c1f3d] text-white text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 border border-[#1e4277] transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 p-0.5 text-slate-400 hover:text-white rounded-full"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Autocomplete Quick Dropdown */}
          {isSearchFocused && searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#0e2646] rounded-xl shadow-2xl border border-[#1e4c80] text-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-3.5 py-2 bg-[#0a1e36] text-[11px] font-semibold text-slate-300 uppercase tracking-wider flex justify-between border-b border-[#1e4c80]">
                <span>Found {searchResults.length} Matching Materials</span>
                <span className="text-blue-400">Click to Inspect</span>
              </div>
              <div className="divide-y divide-[#1e4c80] max-h-72 overflow-y-auto">
                {searchResults.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedAsset(item);
                      setIsSearchFocused(false);
                    }}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-blue-900/40 transition flex items-center justify-between group"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-400">{item.uid}</span>
                        <span className="text-xs text-slate-200 font-medium truncate max-w-xs">{item.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-3 mt-0.5 font-mono">
                        <span>PO: {item.productionOrder}</span>
                        <span>Batch: {item.batchNumber}</span>
                        <span>Tag: {item.trackerUid || 'No Tracker'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs px-2 py-0.5 rounded bg-blue-900/60 text-blue-200 font-medium">
                        {item.areaCode} • {item.zoneCode}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Section: Live Date & Time, Theme Toggle, Alerts, Settings, User */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          {/* Live Date and Time */}
          {/* <div className="hidden xl:block text-xs text-slate-300 font-medium whitespace-nowrap font-mono">
            {formattedTime}
          </div> */}

          {/* Theme Mode Toggle (Pill with Moon/Sun) */}
          <button
            id="theme-mode-toggle"
            onClick={toggleDarkMode}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#183562] hover:bg-[#1e4178] text-slate-200 border border-[#27508c] text-xs font-medium transition shadow-xs"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Light and Dark Mode"
          >
            {darkMode ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-blue-300" />
                <span>Dark</span>
              </>
            )}
          </button>

          {/* Notifications Bell Dropdown */}
          <div ref={notifRef} className="relative">
            <button
              id="topbar-btn-notifications"
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
              title="View Real-Time Plant Alerts"
            >
              <Bell className="w-4 h-4" />
              {unreadAlerts.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center animate-pulse">
                  {unreadAlerts.length}
                </span>
              )}
            </button>

            {/* Notifications Menu */}
            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#0e2646] rounded-xl shadow-2xl border border-slate-200 dark:border-[#1e4c80] text-slate-800 dark:text-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-4 py-3 bg-slate-50 dark:bg-[#0a1e36] border-b border-slate-200 dark:border-[#1e4c80] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <span className="font-bold text-xs">Live Telemetry Alerts</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 font-bold">
                    {unreadAlerts.length} Critical
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-[#1e4c80] max-h-80 overflow-y-auto">
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`p-3 text-xs transition hover:bg-slate-50 dark:hover:bg-[#122e50] ${
                        !alert.isRead ? 'bg-red-50/40 dark:bg-red-950/20' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {alert.title}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono shrink-0">
                          {alert.timestamp}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                        {alert.description}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 font-medium">
                          {alert.areaCode ? `Area: ${alert.areaCode}` : 'Facility-wide'}
                        </span>
                        {!alert.isRead && (
                          <button
                            onClick={() => acknowledgeAlert(alert.id)}
                            className="text-[10px] text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            Acknowledge
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          

          {/* User Profile Dropdown (JD • Admin) */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-white/10 transition"
            >
              <div className="w-7 h-7 rounded-full bg-blue-500 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                RD
              </div>
              <span className="text-xs font-semibold text-slate-200 hidden sm:inline">
                Admin
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {/* Profile Dropdown */}
            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#0e2646] rounded-xl shadow-2xl border border-slate-200 dark:border-[#1e4c80] text-slate-800 dark:text-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                <div className="p-3 border-b border-slate-100 dark:border-[#1e4c80] bg-slate-50 dark:bg-[#0a1e36]">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">Jamshedpur Dispatcher</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">admin@tatasteel.com</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-mono bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300 font-bold">
                    Super Admin • Yard 4
                  </span>
                </div>
                <div className="p-1 text-xs">
                  <button
                    onClick={() => {
                      setIsCreateAssetOpen(true);
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-[#122e50] flex items-center gap-2 transition"
                  >
                    <Plus className="w-3.5 h-3.5 text-blue-500" />
                    <span>Register New Asset</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('zones');
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-[#122e50] flex items-center gap-2 transition"
                  >
                    <Compass className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Facility Geofences</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('trackers');
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-[#122e50] flex items-center gap-2 transition"
                  >
                    <Cpu className="w-3.5 h-3.5 text-purple-500" />
                    <span>BLE/GPS Tag Master</span>
                  </button>
                  <button
                    onClick={() => {
                      //setActiveTab('user-access-master');
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-[#122e50] flex items-center gap-2 transition"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-red-500" />
                    <span>User Access Master</span>
                  </button>
                  <button
                    onClick={() => {
                      window.location.href = '';
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-[#122e50] flex items-center gap-2 transition"
                  >
                    <LogOut className="w-3.5 h-3.5 text-purple-500" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
