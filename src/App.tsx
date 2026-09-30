import React, { useState } from 'react';
import { TraceabilityProvider, useTraceability } from './context/TraceabilityContext';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { DashboardView } from './components/DashboardView';
import { AssetManagementView } from './components/AssetManagementView';
import { ZoneManagementView } from './components/ZoneManagementView';
import { TrackerFleetView } from './components/TrackerFleetView';
import { MaterialDetailView } from './components/MaterialDetailView';
import { UserAccessMasterView } from './components/UserAccessMasterView';
import { CreateAssetModal } from './components/CreateAssetModal';
import { NewTrackerModal } from './components/NewTrackerModal';
import { DefineZoneModal } from './components/DefineZoneModal';

const AppContent: React.FC = () => {
  const {
    activeTab,
    isCreateAssetOpen,
    setIsCreateAssetOpen,
    isCreateTrackerOpen,
    setIsCreateTrackerOpen,
    isCreateZoneOpen,
    setIsCreateZoneOpen,
  } = useTraceability();

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[#f1f5f9] dark:bg-[#0a1e38] text-slate-800 dark:text-slate-100 font-sans transition-colors duration-200 flex flex-col antialiased">
      {/* Full-Width Topbar with Search, Tata Steel Brand, Theme toggle, Clock & User Menu */}
      <Topbar onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)} />

      {/* Main App Body: Sidebar (Left) + Center Content Area (Right) */}
      <div className="flex-1 flex flex-row min-w-0">
        <Sidebar
          isMobileOpen={isMobileSidebarOpen}
          setIsMobileOpen={setIsMobileSidebarOpen}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
        />

        {/* Center Content Area */}
        <main className="flex-1 w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-5 transition-all overflow-y-auto min-w-0">
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'assets' && <AssetManagementView />}
          {activeTab === 'zones' && <ZoneManagementView />}
          {activeTab === 'trackers' && <TrackerFleetView />}
          {activeTab === 'material-detail' && <MaterialDetailView />}
          {activeTab === 'user-access-master' && <UserAccessMasterView />}
        </main>
      </div>

      {/* Global Modals */}
      <CreateAssetModal
        isOpen={isCreateAssetOpen}
        onClose={() => setIsCreateAssetOpen(false)}
      />

      <NewTrackerModal
        isOpen={isCreateTrackerOpen}
        onClose={() => setIsCreateTrackerOpen(false)}
      />

      <DefineZoneModal
        isOpen={isCreateZoneOpen}
        onClose={() => setIsCreateZoneOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <TraceabilityProvider>
      <AppContent />
    </TraceabilityProvider>
  );
}
