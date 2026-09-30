import React, { createContext, useContext, useState, useEffect } from 'react';
import { MaterialAsset, TrackerDevice, Area, Zone, AlertItem, DashboardStats } from '../types';
import { INITIAL_AREAS, INITIAL_ZONES, INITIAL_TRACKERS, INITIAL_ASSETS, INITIAL_ALERTS } from '../mockData';

interface TraceabilityContextType {
  darkMode: boolean;
  toggleDarkMode: () => void;
  activeTab: 'dashboard' | 'assets' | 'zones' | 'trackers' | 'material-detail' | 'user-access-master';
  setActiveTab: (tab: 'dashboard' | 'assets' | 'zones' | 'trackers' | 'material-detail' | 'user-access-master') => void;
  viewMaterialDetail: (asset: MaterialAsset) => void;
  
  // Search & Filters
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedAreaFilter: string | null;
  setSelectedAreaFilter: (areaCode: string | null) => void;
  selectedStatusFilter: string | null;
  setSelectedStatusFilter: (status: string | null) => void;

  // Selected entities for modals / inspection
  selectedAsset: MaterialAsset | null;
  setSelectedAsset: (asset: MaterialAsset | null) => void;
  selectedZone: Zone | null;
  setSelectedZone: (zone: Zone | null) => void;
  selectedArea: Area | null;
  setSelectedArea: (area: Area | null) => void;

  // Asset Modal Control
  isCreateAssetOpen: boolean;
  setIsCreateAssetOpen: (open: boolean) => void;
  
  // Tracker Modal Control
  isCreateTrackerOpen: boolean;
  setIsCreateTrackerOpen: (open: boolean) => void;
  pendingAssetTrackerCallback?: (tracker: TrackerDevice) => void;
  openCreateTrackerWithCallback: (callback?: (tracker: TrackerDevice) => void) => void;

  // Zone / Area Modal Control
  isCreateZoneOpen: boolean;
  setIsCreateZoneOpen: (open: boolean) => void;
  isCreateAreaOpen: boolean;
  setIsCreateAreaOpen: (open: boolean) => void;

  // Data Collections
  assets: MaterialAsset[];
  trackers: TrackerDevice[];
  areas: Area[];
  zones: Zone[];
  alerts: AlertItem[];
  stats: DashboardStats;

  // Actions
  addAsset: (assetData: Omit<MaterialAsset, 'id' | 'registeredAt' | 'lastMovedAt'>) => MaterialAsset;
  updateAsset: (id: string, updates: Partial<MaterialAsset>) => void;
  deleteAsset: (id: string) => void;
  
  addTracker: (trackerData: Omit<TrackerDevice, 'id' | 'lastPingTime'>) => TrackerDevice;
  updateTracker: (id: string, updates: Partial<TrackerDevice>) => void;
  assignTrackerToAsset: (trackerId: string, assetId: string) => void;
  unassignTracker: (trackerId: string) => void;

  addArea: (areaData: Omit<Area, 'id' | 'totalMaterials' | 'zoneCount'>) => Area;
  updateArea: (id: string, updates: Partial<Area>) => void;
  deleteArea: (id: string) => void;

  addZone: (zoneData: Omit<Zone, 'id' | 'currentCount'>) => Zone;
  updateZone: (id: string, updates: Partial<Zone>) => void;
  deleteZone: (id: string) => void;

  acknowledgeAlert: (alertId: string) => void;
  clearAllAlerts: () => void;

  // Telemetry Simulation
  isSimulating: boolean;
  setIsSimulating: React.Dispatch<React.SetStateAction<boolean>>;
  triggerManualPing: () => void;
}

const TraceabilityContext = createContext<TraceabilityContextType | undefined>(undefined);

export const TraceabilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const savedMode = localStorage.getItem('tgs_theme_mode');
    if (savedMode !== null) {
      return savedMode === 'dark';
    }
    // Default theme is dark when application loads
    return true;
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'assets' | 'zones' | 'trackers' | 'material-detail' | 'user-access-master'>('dashboard');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAreaFilter, setSelectedAreaFilter] = useState<string | null>(null);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string | null>(null);

  const [assets, setAssets] = useState<MaterialAsset[]>(() => {
    const saved = localStorage.getItem('tgs_assets');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as MaterialAsset[];
        if (parsed.some((a) => a.uid === 'TGS-2026-08-00847')) {
          return parsed;
        }
        // Prepend reference materials if not already in saved storage
        const refAssets = INITIAL_ASSETS.slice(0, 3);
        return [...refAssets, ...parsed];
      } catch {
        return INITIAL_ASSETS;
      }
    }
    return INITIAL_ASSETS;
  });

  const [trackers, setTrackers] = useState<TrackerDevice[]>(() => {
    const saved = localStorage.getItem('tgs_trackers');
    return saved ? JSON.parse(saved) : INITIAL_TRACKERS;
  });

  const [areas, setAreas] = useState<Area[]>(() => {
    const saved = localStorage.getItem('tgs_areas');
    return saved ? JSON.parse(saved) : INITIAL_AREAS;
  });

  const [zones, setZones] = useState<Zone[]>(() => {
    const saved = localStorage.getItem('tgs_zones');
    return saved ? JSON.parse(saved) : INITIAL_ZONES;
  });

  const [alerts, setAlerts] = useState<AlertItem[]>(() => {
    const saved = localStorage.getItem('tgs_alerts');
    return saved ? JSON.parse(saved) : INITIAL_ALERTS;
  });

  // Selected Entities
  const [selectedAsset, setSelectedAssetState] = useState<MaterialAsset | null>(() => {
    // Default to the reference material if desired or null
    return null;
  });

  const setSelectedAsset = (asset: MaterialAsset | null) => {
    setSelectedAssetState(asset);
    if (asset) {
      setActiveTab('material-detail');
    }
  };

  const viewMaterialDetail = (asset: MaterialAsset) => {
    setSelectedAssetState(asset);
    setActiveTab('material-detail');
  };
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [selectedArea, setSelectedArea] = useState<Area | null>(null);

  // Modal Controls
  const [isCreateAssetOpen, setIsCreateAssetOpen] = useState(false);
  const [isCreateTrackerOpen, setIsCreateTrackerOpen] = useState(false);
  const [trackerCreatedCallback, setTrackerCreatedCallback] = useState<((tracker: TrackerDevice) => void) | null>(null);

  const [isCreateZoneOpen, setIsCreateZoneOpen] = useState(false);
  const [isCreateAreaOpen, setIsCreateAreaOpen] = useState(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(true);

  // Sync to localStorage and DOM
  useEffect(() => {
    localStorage.setItem('tgs_theme_mode', darkMode ? 'dark' : 'light');
    localStorage.setItem('tgs_dark_mode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
      document.body.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('tgs_assets', JSON.stringify(assets));
  }, [assets]);

  useEffect(() => {
    localStorage.setItem('tgs_trackers', JSON.stringify(trackers));
  }, [trackers]);

  useEffect(() => {
    localStorage.setItem('tgs_areas', JSON.stringify(areas));
  }, [areas]);

  useEffect(() => {
    localStorage.setItem('tgs_zones', JSON.stringify(zones));
  }, [zones]);

  useEffect(() => {
    localStorage.setItem('tgs_alerts', JSON.stringify(alerts));
  }, [alerts]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  // Open Create Tracker with an optional callback so the Asset creation modal can auto-select the new tracker!
  const openCreateTrackerWithCallback = (callback?: (tracker: TrackerDevice) => void) => {
    if (callback) {
      setTrackerCreatedCallback(() => callback);
    } else {
      setTrackerCreatedCallback(null);
    }
    setIsCreateTrackerOpen(true);
  };

  // Helper to add a tracker
  const addTracker = (trackerData: Omit<TrackerDevice, 'id' | 'lastPingTime'>): TrackerDevice => {
    const newTracker: TrackerDevice = {
      ...trackerData,
      id: `trk-${Date.now()}`,
      lastPingTime: 'Just now',
    };
    setTrackers((prev) => [newTracker, ...prev]);

    if (trackerCreatedCallback) {
      trackerCreatedCallback(newTracker);
      setTrackerCreatedCallback(null);
    }

    return newTracker;
  };

  const updateTracker = (id: string, updates: Partial<TrackerDevice>) => {
    setTrackers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
  };

  const unassignTracker = (trackerId: string) => {
    setTrackers((prev) =>
      prev.map((t) => (t.id === trackerId ? { ...t, assignedAssetId: undefined, status: 'standby' } : t))
    );
    setAssets((prev) =>
      prev.map((a) => (a.trackerId === trackerId ? { ...a, trackerId: undefined, trackerUid: undefined } : a))
    );
  };

  const assignTrackerToAsset = (trackerId: string, assetId: string) => {
    const trk = trackers.find((t) => t.id === trackerId);
    if (!trk) return;

    // Unassign any previous tracker from this asset
    setTrackers((prev) =>
      prev.map((t) => {
        if (t.assignedAssetId === assetId && t.id !== trackerId) {
          return { ...t, assignedAssetId: undefined, status: 'standby' };
        }
        if (t.id === trackerId) {
          return { ...t, assignedAssetId: assetId, status: 'active' };
        }
        return t;
      })
    );

    setAssets((prev) =>
      prev.map((a) => {
        if (a.id === assetId) {
          return {
            ...a,
            trackerId: trk.id,
            trackerUid: trk.trackerUid,
            tagStatus: 'active_tag',
          };
        }
        return a;
      })
    );
  };

  // Asset CRUD
  const addAsset = (assetData: Omit<MaterialAsset, 'id' | 'registeredAt' | 'lastMovedAt'>): MaterialAsset => {
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newAsset: MaterialAsset = {
      ...assetData,
      id: `mat-${Date.now()}`,
      registeredAt: nowStr,
      lastMovedAt: nowStr,
    };

    setAssets((prev) => [newAsset, ...prev]);

    // If tracker was chosen, mark it as assigned
    if (newAsset.trackerId) {
      setTrackers((prev) =>
        prev.map((t) =>
          t.id === newAsset.trackerId
            ? { ...t, assignedAssetId: newAsset.id, status: 'active' }
            : t
        )
      );
    }

    // Update zone counts
    setZones((prev) =>
      prev.map((z) =>
        z.id === newAsset.zoneId ? { ...z, currentCount: z.currentCount + 1 } : z
      )
    );

    return newAsset;
  };

  const updateAsset = (id: string, updates: Partial<MaterialAsset>) => {
    setAssets((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const updated = { ...a, ...updates, lastMovedAt: new Date().toISOString().replace('T', ' ').substring(0, 16) };
          if (updates.trackerId && updates.trackerId !== a.trackerId) {
            assignTrackerToAsset(updates.trackerId, id);
          }
          return updated;
        }
        return a;
      })
    );
  };

  const deleteAsset = (id: string) => {
    const assetToDelete = assets.find((a) => a.id === id);
    if (assetToDelete?.trackerId) {
      unassignTracker(assetToDelete.trackerId);
    }
    if (assetToDelete?.zoneId) {
      setZones((prev) =>
        prev.map((z) =>
          z.id === assetToDelete.zoneId ? { ...z, currentCount: Math.max(0, z.currentCount - 1) } : z
        )
      );
    }
    setAssets((prev) => prev.filter((a) => a.id !== id));
    if (selectedAsset?.id === id) setSelectedAsset(null);
  };

  // Area CRUD
  const addArea = (areaData: Omit<Area, 'id' | 'totalMaterials' | 'zoneCount'>): Area => {
    const newArea: Area = {
      ...areaData,
      id: `area-${Date.now()}`,
      totalMaterials: 0,
      zoneCount: 0,
    };
    setAreas((prev) => [...prev, newArea]);
    return newArea;
  };

  const updateArea = (id: string, updates: Partial<Area>) => {
    setAreas((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
  };

  const deleteArea = (id: string) => {
    setAreas((prev) => prev.filter((a) => a.id !== id));
    setZones((prev) => prev.filter((z) => z.areaId !== id));
    if (selectedArea?.id === id) setSelectedArea(null);
  };

  // Zone CRUD
  const addZone = (zoneData: Omit<Zone, 'id' | 'currentCount'>): Zone => {
    const newZone: Zone = {
      ...zoneData,
      id: `zone-${Date.now()}`,
      currentCount: 0,
    };
    setZones((prev) => [...prev, newZone]);
    setAreas((prev) =>
      prev.map((a) => (a.id === newZone.areaId ? { ...a, zoneCount: a.zoneCount + 1 } : a))
    );
    return newZone;
  };

  const updateZone = (id: string, updates: Partial<Zone>) => {
    setZones((prev) => prev.map((z) => (z.id === id ? { ...z, ...updates } : z)));
  };

  const deleteZone = (id: string) => {
    const zoneToDelete = zones.find((z) => z.id === id);
    if (zoneToDelete) {
      setAreas((prev) =>
        prev.map((a) => (a.id === zoneToDelete.areaId ? { ...a, zoneCount: Math.max(0, a.zoneCount - 1) } : a))
      );
    }
    setZones((prev) => prev.filter((z) => z.id !== id));
    if (selectedZone?.id === id) setSelectedZone(null);
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts((prev) => prev.map((alt) => (alt.id === alertId ? { ...alt, isRead: true } : alt)));
  };

  const clearAllAlerts = () => {
    setAlerts((prev) => prev.map((alt) => ({ ...alt, isRead: true })));
  };

  // Telemetry Simulation Loop
  const triggerManualPing = () => {
    // Slightly jitter a random asset's temperature or battery
    setAssets((prev) => {
      if (prev.length === 0) return prev;
      const randIdx = Math.floor(Math.random() * prev.length);
      return prev.map((item, idx) => {
        if (idx === randIdx) {
          const tempDelta = (Math.random() - 0.5) * 0.8;
          return {
            ...item,
            temperature: Math.round((item.temperature + tempDelta) * 10) / 10,
          };
        }
        return item;
      });
    });

    setTrackers((prev) => {
      if (prev.length === 0) return prev;
      const randIdx = Math.floor(Math.random() * prev.length);
      return prev.map((trk, idx) => {
        if (idx === randIdx) {
          return {
            ...trk,
            lastPingTime: 'Just now',
            signalRssi: Math.min(-45, Math.max(-95, trk.signalRssi + Math.floor((Math.random() - 0.5) * 4))),
          };
        }
        return trk;
      });
    });
  };

  useEffect(() => {
    if (!isSimulating) return;
    const interval = setInterval(() => {
      triggerManualPing();
    }, 4000);
    return () => clearInterval(interval);
  }, [isSimulating]);

  // Derived Stats matching the sample dashboard (or calculated dynamically with realistic baseline offset)
  const baseTotal = 2847;
  const baseActive = 2731;
  const baseShed = 1523;
  const baseOpen = 1208;
  const baseInactive = 116;

  const dynamicAssetDiff = assets.length - INITIAL_ASSETS.length;
  const stats: DashboardStats = {
    totalTagged: Math.max(0, baseTotal + dynamicAssetDiff),
    activeTags: Math.max(0, baseActive + dynamicAssetDiff),
    materialsInShed: baseShed,
    materialsInOpenArea: baseOpen,
    inactiveMaterials: baseInactive,
  };

  return (
    <TraceabilityContext.Provider
      value={{
        darkMode,
        toggleDarkMode,
        activeTab,
        setActiveTab,
        searchQuery,
        setSearchQuery,
        selectedAreaFilter,
        setSelectedAreaFilter,
        selectedStatusFilter,
        setSelectedStatusFilter,
        selectedAsset,
        setSelectedAsset,
        viewMaterialDetail,
        selectedZone,
        setSelectedZone,
        selectedArea,
        setSelectedArea,
        isCreateAssetOpen,
        setIsCreateAssetOpen,
        isCreateTrackerOpen,
        setIsCreateTrackerOpen,
        openCreateTrackerWithCallback,
        isCreateZoneOpen,
        setIsCreateZoneOpen,
        isCreateAreaOpen,
        setIsCreateAreaOpen,
        assets,
        trackers,
        areas,
        zones,
        alerts,
        stats,
        addAsset,
        updateAsset,
        deleteAsset,
        addTracker,
        updateTracker,
        assignTrackerToAsset,
        unassignTracker,
        addArea,
        updateArea,
        deleteArea,
        addZone,
        updateZone,
        deleteZone,
        acknowledgeAlert,
        clearAllAlerts,
        isSimulating,
        setIsSimulating,
        triggerManualPing,
      }}
    >
      {children}
    </TraceabilityContext.Provider>
  );
};

export const useTraceability = () => {
  const context = useContext(TraceabilityContext);
  if (!context) {
    throw new Error('useTraceability must be used within a TraceabilityProvider');
  }
  return context;
};
