import React from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import {
  LayoutGrid,
  Package,
  Cpu,
  Users,
  MapPin,
  Settings,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  X,
  Radio
} from 'lucide-react';

interface SidebarProps {
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isMobileOpen,
  setIsMobileOpen,
  isCollapsed,
  setIsCollapsed,
}) => {
  const {
    activeTab,
    setActiveTab,
    assets,
    trackers,
    zones,
    setSelectedAreaFilter,
    isSimulating,
  } = useTraceability();

  // Navigation Items matching the application layout
  const primaryItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutGrid,
      action: () => {
        setActiveTab('dashboard');
      },
      isActive: activeTab === 'dashboard',
    },
  ];

  const masterItems = [
    {
      id: 'assets',
      label: 'Asset Management',
      icon: Package,
      action: () => setActiveTab('assets'),
      isActive: activeTab === 'assets' || activeTab === 'material-detail',
      badge: assets.length,
    },
    {
      id: 'trackers',
      label: 'BLE/GPS Tag Master',
      icon: Cpu,
      action: () => setActiveTab('trackers'),
      isActive: activeTab === 'trackers',
      badge: trackers.length,
    },
    {
      id: 'zone-area-master',
      label: 'Zone & Area Master',
      icon: MapPin,
      action: () => {
        setActiveTab('zones');
      },
      isActive: activeTab === 'zones',
      badge: zones.length,
    },
  ];

  const systemItems = [
    {
      id: 'user-access-master',
      label: 'User Access Master',
      icon: ShieldCheck,
      // action: () => {
      //   setActiveTab('user-access-master');
      // },
      isActive: activeTab === 'user-access-master',
    },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col bg-white dark:bg-[#0c2444] text-slate-700 dark:text-slate-200 border-r border-slate-200 dark:border-[#173e6b] transition-all duration-300 ease-in-out shadow-xs lg:static lg:z-auto ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'w-20' : 'w-64'}`}
      >
        {/* Collapse toggle bar for desktop and close for mobile */}
        <div className="h-12 px-4 flex items-center justify-between border-b border-slate-100 dark:border-[#173e6b] shrink-0 bg-slate-50/70 dark:bg-[#0a1e36]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            {!isCollapsed ? 'Navigation' : '••'}
          </span>

          <div className="flex items-center">
            <button
              onClick={() => setIsMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10"
              title="Close Navigation"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="hidden lg:flex p-1.5 rounded-md cursor-pointer text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition"
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Navigation Content */}
        <div className="flex-1 overflow-y-auto py-3 px-3 space-y-6">
          {/* Primary Top Items: Home, Dashboard */}
          <div className="space-y-1">
            {primaryItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    item.action();
                    setIsMobileOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 cursor-pointer py-2.5 rounded-lg text-left text-xs font-semibold transition-all ${
                    item.isActive
                      ? 'bg-[#14294b] text-white shadow-xs font-bold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#122e50] hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title={item.label}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      item.isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </div>

          {/* Section 1: MASTERS */}
          <div>
            {!isCollapsed && (
              <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 font-mono">
                MASTERS
              </div>
            )}
            <div className="space-y-1">
              {masterItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      item.action();
                      setIsMobileOpen(false);
                    }}
                    className={`w-full flex items-center cursor-pointer justify-between gap-3 px-3.5 py-2.5 rounded-lg text-left text-xs font-medium transition-all ${
                      item.isActive
                        ? 'bg-[#14294b] text-white shadow-xs font-bold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#122e50] hover:text-slate-900 dark:hover:text-white'
                    }`}
                    title={item.label}
                  >
                    <div className="flex items-center gap-3 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          item.isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </div>
                    {!isCollapsed && item.badge !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono shrink-0 ${
                          item.isActive
                            ? 'bg-white/20 text-white font-bold'
                            : 'bg-slate-100 dark:bg-[#102b4d] text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: SYSTEM */}
          <div>
            {!isCollapsed && (
              <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 font-mono">
                SYSTEM
              </div>
            )}
            <div className="space-y-1">
              {systemItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (item.action) {
                        item.action();
                      }
                      setIsMobileOpen(false);
                    }}
                    className={`w-full flex items-center cursor-pointer gap-3 px-3.5 py-2.5 rounded-lg text-left text-xs font-medium transition-all ${
                      item.isActive
                        ? 'bg-[#14294b] text-white shadow-xs font-bold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#122e50] hover:text-slate-900 dark:hover:text-white'
                    }`}
                    title={item.label}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        item.isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar Footer */}
        {!isCollapsed && (
          <div className="p-3 border-t border-slate-100 dark:border-[#173e6b] bg-slate-50/70 dark:bg-[#0a1e36] shrink-0">
            <div className="flex items-center justify-between px-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              <span className="flex items-center gap-1.5">
                <Radio className={`w-3 h-3 ${isSimulating ? 'text-emerald-500 animate-pulse' : 'text-slate-400'}`} />
                <span>RTLS Gateway</span>
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">ACTIVE</span>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
