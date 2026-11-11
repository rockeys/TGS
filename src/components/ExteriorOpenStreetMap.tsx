import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import { MaterialAsset, TagStatus } from '../types';
import {
  Layers,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Navigation,
  MapPin,
  Plus,
  Trash2,
  Info,
  Check,
  Shield,
  Eye,
  Sliders,
  Cpu,
  Crosshair
} from 'lucide-react';

export interface ExteriorZone {
  id: string;
  name: string;
  badgeLabel: string;
  areaCode: string;
  facilityType: 'Open Area' | 'Loading Dock' | 'Rail Siding' | 'Heavy Yard';
  color: string;
  polygon: [number, number][]; // [lat, lng] array
  capacityMt: number;
  currentMt: number;
  materialCount: number;
  supervisor: string;
  status: 'operational' | 'near_capacity' | 'quarantine';
  description: string;
}

export const initialExteriorZones: ExteriorZone[] = [
  {
    id: 'ext-zone-e',
    name: 'Open Area — Yard E',
    badgeLabel: 'Open Area — Yard E',
    areaCode: 'Area E',
    facilityType: 'Open Area',
    color: '#f59e0b', // Vibrant Gold / Amber matching reference screenshot
    polygon: [
      [22.8016, 86.2046],
      [22.8046, 86.2081],
      [22.8031, 86.2100],
      [22.8001, 86.2065],
    ],
    capacityMt: 1200,
    currentMt: 913,
    materialCount: 18,
    supervisor: 'M. Patel',
    status: 'operational',
    description: 'Pre-dispatch structural steel and coil stacking buffer deck.',
  },
  {
    id: 'ext-zone-b',
    name: 'Exterior Yard B',
    badgeLabel: 'Exterior Yard B',
    areaCode: 'Area B',
    facilityType: 'Open Area',
    color: '#3b82f6', // Bright Blue
    polygon: [
      [22.8038, 86.2105],
      [22.8066, 86.2138],
      [22.8052, 86.2158],
      [22.8024, 86.2125],
    ],
    capacityMt: 3200,
    currentMt: 2731,
    materialCount: 34,
    supervisor: 'A. Mukherjee',
    status: 'operational',
    description: 'Outdoor cooling and intermediate coil storage bays with RTLS precision anchors.',
  },
  {
    id: 'ext-zone-f',
    name: 'Quarantine Yard F',
    badgeLabel: 'Quarantine Yard F',
    areaCode: 'Area F',
    facilityType: 'Heavy Yard',
    color: '#ef4444', // Red
    polygon: [
      [22.7988, 86.2068],
      [22.8010, 86.2095],
      [22.7997, 86.2112],
      [22.7975, 86.2085],
    ],
    capacityMt: 250,
    currentMt: 100,
    materialCount: 6,
    supervisor: 'P. Verma',
    status: 'quarantine',
    description: 'Spectrometric analysis holding yard and slag pot dispatch platform.',
  },
  {
    id: 'ext-zone-g',
    name: 'Rail Yard G',
    badgeLabel: 'Rail Yard G',
    areaCode: 'Area G',
    facilityType: 'Rail Siding',
    color: '#10b981', // Emerald Green
    polygon: [
      [22.8058, 86.2052],
      [22.8082, 86.2082],
      [22.8073, 86.2096],
      [22.8049, 86.2066],
    ],
    capacityMt: 800,
    currentMt: 450,
    materialCount: 12,
    supervisor: 'V. K. Mehra',
    status: 'operational',
    description: 'Direct rail wagon loading crane siding with continuous GPS gateway coverage.',
  },
];

interface ExteriorOpenStreetMapProps {
  selectedAreaFilter: string | null;
  setSelectedAreaFilter: (area: string | null) => void;
  selectedStatusFilter: string | null;
  setSelectedStatusFilter: (status: string | null) => void;
  selectedAsset: MaterialAsset | null;
  setSelectedAsset: (asset: MaterialAsset | null) => void;
  searchQuery?: string;
  assets: MaterialAsset[];
  exteriorZones: ExteriorZone[];
  setExteriorZones: React.Dispatch<React.SetStateAction<ExteriorZone[]>>;
}

export const ExteriorOpenStreetMap: React.FC<ExteriorOpenStreetMapProps> = ({
  selectedAreaFilter,
  setSelectedAreaFilter,
  selectedStatusFilter,
  setSelectedStatusFilter,
  selectedAsset,
  setSelectedAsset,
  searchQuery = '',
  assets,
  exteriorZones,
  setExteriorZones,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layersGroupRef = useRef<L.LayerGroup | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Map theme: Dark Matter (CartoDB Dark), Satellite Hybrid (Esri), or OpenStreetMap Night
  const [mapTheme, setMapTheme] = useState<'osm' | 'satellite'>('osm');
  const [mouseCoords, setMouseCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedZone, setSelectedZone] = useState<ExteriorZone | null>(null);
  const [isDrawingMode, setIsDrawingMode] = useState<boolean>(false);
  const [customPoints, setCustomPoints] = useState<[number, number][]>([]);
  const [showZoneLabels, setShowZoneLabels] = useState<boolean>(true);
  const [showTileInfo, setShowTileInfo] = useState<boolean>(false);

  // Helper to resolve Tile URL with optional API Key or Custom Tile Server
  const getTileConfig = (theme: 'osm' | 'satellite') => {
  const customUrl = import.meta.env.VITE_CUSTOM_TILE_URL as string | undefined;
  const apiKey = (import.meta.env.VITE_MAP_API_KEY as string | undefined) || '';

  if (customUrl) {
    return {
      url: customUrl.replace('{apiKey}', apiKey),
      attribution: '&copy; Custom Map Provider',
      className: '',
    };
  }

  if (theme === 'satellite') {
    return {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: '&copy; Esri &mdash; Earthstar Geographics',
      className: '',
    };
  }

  // Standard OpenStreetMap
  return {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    className: '',
  };
};

  // Exterior assets pinned to geographic coordinates inside exterior zones
  const exteriorAssets = useMemo(() => {
    // Distribute assets that belong to Area E, Area B, Area F, or unassigned exterior
    const baseCoords: Record<string, { lat: number; lng: number }[]> = {
      'Area E': [
        { lat: 22.8021, lng: 86.2063 },
        { lat: 22.8025, lng: 86.2071 },
        { lat: 22.8032, lng: 86.2078 },
        { lat: 22.8018, lng: 86.2055 },
        { lat: 22.8037, lng: 86.2085 },
        { lat: 22.8028, lng: 86.2069 },
      ],
      'Area B': [
        { lat: 22.8043, lng: 86.2120 },
        { lat: 22.8048, lng: 86.2132 },
        { lat: 22.8053, lng: 86.2140 },
        { lat: 22.8035, lng: 86.2118 },
        { lat: 22.8058, lng: 86.2145 },
      ],
      'Area F': [
        { lat: 22.7992, lng: 86.2085 },
        { lat: 22.7998, lng: 86.2095 },
        { lat: 22.8003, lng: 86.2090 },
      ],
      'Area G': [
        { lat: 22.8064, lng: 86.2071 },
        { lat: 22.8070, lng: 86.2080 },
      ],
    };

    // Filter relevant materials or use samples
    return assets.map((asset, index) => {
      const areaList = baseCoords[asset.areaCode] || baseCoords['Area E'];
      const coord = areaList[index % areaList.length];
      // add slight deterministic jitter based on asset id
      const jitterLat = ((asset.uid.charCodeAt(asset.uid.length - 1) % 7) - 3) * 0.00015;
      const jitterLng = ((asset.uid.charCodeAt(asset.uid.length - 2) % 7) - 3) * 0.00015;

      return {
        ...asset,
        lat: coord.lat + jitterLat,
        lng: coord.lng + jitterLng,
      };
    });
  }, [assets]);

  // Center coordinates of plant
  const plantCenter: [number, number] = [22.8030, 86.2090];

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    // Create Map
    const map = L.map(mapContainerRef.current, {
      center: plantCenter,
      zoom: 16,
      minZoom: 14,
      maxZoom: 19,
      zoomControl: false,
      attributionControl: false,
    });

    // Add Attribution manually or formatted
    L.control.attribution({ position: 'bottomright', prefix: false }).addTo(map);

    // Initial Tile Layer
    const tileConfig = getTileConfig(mapTheme);
    const tiles = L.tileLayer(
  'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
  }
).addTo(map);

    tileLayerRef.current = tiles;

    // Layer group for zones, markers, vertices
    const layersGroup = L.layerGroup().addTo(map);
    layersGroupRef.current = layersGroup;

    // Listen to mousemove for coordinate HUD
    map.on('mousemove', (e: L.LeafletMouseEvent) => {
      setMouseCoords({
        lat: Number(e.latlng.lat.toFixed(5)),
        lng: Number(e.latlng.lng.toFixed(5)),
      });
    });

    // Drawing mode click handler
    map.on('click', (e: L.LeafletMouseEvent) => {
      if (isDrawingMode) {
        setCustomPoints((prev) => [...prev, [Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5))]]);
      }
    });

    mapInstanceRef.current = map;

    // Invalidate size to ensure crisp rendering
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Smoothly focus on selected zone when selectedAreaFilter changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    if (!selectedAreaFilter) {
      setSelectedZone(null);
      return;
    }
    const target = exteriorZones.find(
      (z) =>
        z.id === selectedAreaFilter ||
        z.badgeLabel === selectedAreaFilter ||
        z.name === selectedAreaFilter ||
        z.areaCode === selectedAreaFilter
    );
    if (target) {
      setSelectedZone(target);
      const bounds = L.latLngBounds(target.polygon);
      mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 18, animate: true });
    }
  }, [selectedAreaFilter, exteriorZones]);

  // Update Tile Layer on Theme Change
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    if (tileLayerRef.current) {
      mapInstanceRef.current.removeLayer(tileLayerRef.current);
    }

    const tileConfig = getTileConfig(mapTheme);
    const newTiles = L.tileLayer(tileConfig.url, {
      maxZoom: 19,
      attribution: tileConfig.attribution,
      subdomains: 'abcd',
      className: tileConfig.className,
    }).addTo(mapInstanceRef.current);

    tileLayerRef.current = newTiles;
  }, [mapTheme]);

  // Render Zones, Markers & Vertex Controls whenever data or filters change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layersGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // 1. Render Exterior Geofence Zones
    exteriorZones.forEach((zone) => {
      const isFilteredOut =
        Boolean(selectedAreaFilter) &&
        selectedAreaFilter !== zone.id &&
        selectedAreaFilter !== zone.badgeLabel &&
        selectedAreaFilter !== zone.name &&
        selectedAreaFilter !== zone.areaCode;
      const isZoneActive =
        selectedZone?.id === zone.id ||
        selectedAreaFilter === zone.id ||
        selectedAreaFilter === zone.badgeLabel ||
        selectedAreaFilter === zone.name;

      // Polygon styling matching reference screenshot:
      // Vibrant yellow/gold border (#f59e0b), semi-transparent amber fill, white vertex nodes!
      const polygon = L.polygon(zone.polygon, {
        color: zone.color,
        weight: isZoneActive ? 3.5 : 2.5,
        opacity: isFilteredOut ? 0.25 : 1,
        fillColor: zone.color,
        fillOpacity: isFilteredOut ? 0.05 : isZoneActive ? 0.28 : 0.16,
        dashArray: isZoneActive ? undefined : undefined,
      });

      // Zone Click: inspect and center
      polygon.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        setSelectedZone(zone);
        setSelectedAreaFilter(zone.id);
      });

      polygon.addTo(group);

      // Vertex Control Nodes (White circular nodes matching screenshot at each polygon corner & midpoint!)
      if (!isFilteredOut) {
        zone.polygon.forEach((pt, idx) => {
          const vertexIcon = L.divIcon({
            className: 'custom-vertex-node',
            html: `
              <div style="
                width: 14px;
                height: 14px;
                background-color: #ffffff;
                border: 3px solid ${zone.color};
                border-radius: 50%;
                box-shadow: 0 0 8px rgba(0,0,0,0.6);
                cursor: pointer;
                transition: transform 0.15s ease;
              "></div>
            `,
            iconSize: [14, 14],
            iconAnchor: [7, 7],
          });

          const vertexMarker = L.marker(pt, { icon: vertexIcon });
          vertexMarker.on('click', (e) => {
            L.DomEvent.stopPropagation(e);
            setSelectedZone(zone);
          });
          vertexMarker.addTo(group);

          // Calculate midpoint to next vertex to match the screenshot handles
          const nextPt = zone.polygon[(idx + 1) % zone.polygon.length];
          const midLat = (pt[0] + nextPt[0]) / 2;
          const midLng = (pt[1] + nextPt[1]) / 2;

          const midIcon = L.divIcon({
            className: 'custom-midpoint-node',
            html: `
              <div style="
                width: 10px;
                height: 10px;
                background-color: #ffffff;
                border: 2.5px solid ${zone.color};
                border-radius: 50%;
                opacity: 0.9;
                box-shadow: 0 0 5px rgba(0,0,0,0.5);
              "></div>
            `,
            iconSize: [10, 10],
            iconAnchor: [5, 5],
          });
          L.marker([midLat, midLng], { icon: midIcon }).addTo(group);
        });
      }

      // Zone Floating Oval Badge (Matching screenshot's blue oval tag!)
      if (showZoneLabels && !isFilteredOut) {
        // Calculate polygon centroid
        const lats = zone.polygon.map((p) => p[0]);
        const lngs = zone.polygon.map((p) => p[1]);
        const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
        const centerLng = (Math.min(...lngs) + Math.max(...lngs)) / 2;

        const badgeIcon = L.divIcon({
          className: 'zone-oval-badge',
          html: `
            <div style="
              background: linear-gradient(135deg, #1e40af, #2563eb);
              color: white;
              padding: 4px 12px;
              border-radius: 9999px;
              font-size: 11px;
              font-weight: 700;
              letter-spacing: 0.025em;
              white-space: nowrap;
              border: 1.5px solid rgba(255, 255, 255, 0.4);
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);
              display: flex;
              align-items: center;
              gap: 5px;
              cursor: pointer;
            ">
              <span style="width: 7px; height: 7px; border-radius: 50%; background-color: ${zone.color}; display: inline-block;"></span>
              <span>${zone.badgeLabel}</span>
            </div>
          `,
          iconSize: [110, 24],
          iconAnchor: [55, 12],
        });

        const badgeMarker = L.marker([centerLat, centerLng], { icon: badgeIcon });
        badgeMarker.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          setSelectedZone(zone);
          setSelectedAreaFilter(zone.id);
        });
        badgeMarker.addTo(group);
      }
    });

    // 2. Render Live Material Tags on Exterior Coordinates
    const getMarkerColor = (status: TagStatus) => {
      switch (status) {
        case 'material_tag':
          return '#22c55e'; // Green
        case 'active_tag':
          return '#f59e0b'; // Amber
        case 'material_pon':
          return '#3b82f6'; // Blue
        case 'inactive':
          return '#ef4444'; // Red
        default:
          return '#22c55e';
      }
    };

    exteriorAssets.forEach((asset) => {
      const isStatusFiltered = selectedStatusFilter && selectedStatusFilter !== asset.tagStatus;
      if (isStatusFiltered) return;

      // Area filter check for exterior: match either zone id, badgeLabel, name, or areaCode
      if (selectedAreaFilter) {
        const matchedZone = exteriorZones.find(
          (z) =>
            z.id === selectedAreaFilter ||
            z.badgeLabel === selectedAreaFilter ||
            z.name === selectedAreaFilter ||
            z.areaCode === selectedAreaFilter
        );
        if (matchedZone) {
          if (asset.areaCode !== matchedZone.areaCode) return;
        } else if (asset.areaCode !== selectedAreaFilter) {
          return;
        }
      }

      const isSearched =
        searchQuery.trim() !== '' &&
        (asset.uid.toLowerCase().includes(searchQuery.toLowerCase()) ||
          asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (asset.trackerUid && asset.trackerUid.toLowerCase().includes(searchQuery.toLowerCase())));

      const isSelected = selectedAsset?.id === asset.id;
      const dotColor = getMarkerColor(asset.tagStatus);

      const assetIcon = L.divIcon({
        className: 'custom-asset-marker',
        html: `
          <div style="position: relative; width: 22px; height: 22px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
            ${
              isSearched || isSelected
                ? `<div style="position: absolute; width: 30px; height: 30px; border-radius: 50%; border: 2.5px solid ${dotColor}; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite; opacity: 0.75;"></div>`
                : ''
            }
            <div style="
              width: ${isSelected ? '15px' : '11px'};
              height: ${isSelected ? '15px' : '11px'};
              background-color: ${dotColor};
              border: 2px solid #ffffff;
              border-radius: 50%;
              box-shadow: 0 2px 6px rgba(0, 0, 0, 0.6);
              transition: all 0.2s ease;
            "></div>
          </div>
        `,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });

      const marker = L.marker([asset.lat, asset.lng], { icon: assetIcon });

      // Click to select asset
      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        setSelectedAsset(asset);
      });

      // Rich Tooltip on hover
      marker.bindTooltip(
        `
        <div style="font-family: sans-serif; font-size: 11px; padding: 2px 0;">
          <div style="font-weight: 700; color: #60a5fa; display: flex; align-items: center; gap: 4px;">
            <span style="display:inline-block; width: 6px; height: 6px; border-radius: 50%; background-color: ${dotColor};"></span>
            ${asset.uid}
          </div>
          <div style="font-weight: 600; color: #f1f5f9; margin-top: 2px;">${asset.name}</div>
          <div style="color: #94a3b8; font-size: 10px; margin-top: 4px;">
            Location: <b>${asset.areaCode}</b> &bull; ${asset.weightMt} MT
          </div>
          <div style="color: #38bdf8; font-family: monospace; font-size: 9.5px; margin-top: 2px;">
            Tracker: ${asset.trackerUid || 'GPS/BLE'} &bull; ${asset.lat.toFixed(4)}, ${asset.lng.toFixed(4)}
          </div>
        </div>
      `,
        {
          direction: 'top',
          offset: [0, -10],
          className: 'custom-dark-leaflet-tooltip',
        }
      );

      marker.addTo(group);
    });

    // 3. Render Custom Polygon Being Drawn
    if (customPoints.length > 0) {
      if (customPoints.length >= 3) {
        L.polygon(customPoints, {
          color: '#a855f7',
          weight: 2.5,
          dashArray: '5, 5',
          fillColor: '#a855f7',
          fillOpacity: 0.25,
        }).addTo(group);
      } else if (customPoints.length === 2) {
        L.polyline(customPoints, {
          color: '#a855f7',
          weight: 2.5,
          dashArray: '5, 5',
        }).addTo(group);
      }

      customPoints.forEach((pt) => {
        const drawHandle = L.divIcon({
          className: 'draw-handle',
          html: `<div style="width: 12px; height: 12px; background: #c084fc; border: 2px solid white; border-radius: 50%;"></div>`,
          iconSize: [12, 12],
          iconAnchor: [6, 6],
        });
        L.marker(pt, { icon: drawHandle }).addTo(group);
      });
    }
  }, [
    exteriorZones,
    exteriorAssets,
    selectedAreaFilter,
    selectedStatusFilter,
    selectedAsset,
    selectedZone,
    searchQuery,
    showZoneLabels,
    customPoints,
  ]);

  // Map Controls
  const handleZoomIn = () => {
    mapInstanceRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapInstanceRef.current?.zoomOut();
  };

  const handleResetView = () => {
    mapInstanceRef.current?.setView(plantCenter, 16, { animate: true });
    setSelectedZone(null);
  };

  const handleSaveCustomZone = () => {
    if (customPoints.length < 3) return;

    const newZone: ExteriorZone = {
      id: `ext-custom-${Date.now()}`,
      name: `Custom Yard ${exteriorZones.length + 1}`,
      badgeLabel: `Custom Yard ${exteriorZones.length + 1}`,
      areaCode: 'Area E',
      facilityType: 'Open Area',
      color: '#a855f7',
      polygon: customPoints,
      capacityMt: 1000,
      currentMt: 0,
      materialCount: 0,
      supervisor: 'Operations Shift',
      status: 'operational',
      description: 'User-defined exterior geofence zone created via coordinate polygon tool.',
    };

    setExteriorZones((prev) => [...prev, newZone]);
    setCustomPoints([]);
    setIsDrawingMode(false);
    setSelectedAreaFilter(newZone.id);
  };

  return (
    <div className="relative w-full rounded-xl overflow-hidden select-none border border-slate-200/60 dark:border-[#14355a] bg-[#091b30] h-[370px] sm:h-[400px]">
      {/* Leaflet DOM container */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Floating Header Toolbar: Satellite/Dark Toggle, Drawing Tool, Reset (Top Left) */}
      <div className="absolute top-3 left-3 z-30 flex flex-wrap items-center gap-1.5 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-lg p-1.5 shadow-lg text-xs">
        {/* Layer style toggles */}
        <div className="flex items-center bg-slate-800/80 rounded-md p-0.5 border border-slate-700">
          <button
  type="button"
  onClick={() => setMapTheme('osm')}
  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition ${
    mapTheme === 'osm'
      ? 'bg-blue-600 text-white shadow-xs'
      : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
  }`}
>
  OpenStreetMap
</button>

<button
  type="button"
  onClick={() => setMapTheme('satellite')}
  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition ${
    mapTheme === 'satellite'
      ? 'bg-blue-600 text-white shadow-xs'
      : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
  }`}
>
  Satellite
</button>
        </div>

        {/* Toggle Zone Oval Badges */}
        <button
          type="button"
          onClick={() => setShowZoneLabels(!showZoneLabels)}
          className={`px-2 py-1 rounded text-[11px] font-medium border flex items-center gap-1 transition ${
            showZoneLabels
              ? 'border-blue-500/80 bg-blue-950/60 text-blue-300'
              : 'border-slate-700 bg-slate-800/60 text-slate-400 hover:text-white'
          }`}
          title="Toggle Zone Labels"
        >
          <Eye className="w-3 h-3" />
          <span>Labels</span>
        </button>

        {/* Define Geofence Button */}
        <button
          type="button"
          onClick={() => {
            setIsDrawingMode(!isDrawingMode);
            if (isDrawingMode) setCustomPoints([]);
          }}
          className={`px-2 py-1 rounded text-[11px] font-medium border flex items-center gap-1 transition ${
            isDrawingMode
              ? 'border-purple-500 bg-purple-900/60 text-purple-200'
              : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:text-white'
          }`}
          title="Click points on map to create coordinate polygon"
        >
          <Plus className="w-3 h-3 text-purple-400" />
          <span>{isDrawingMode ? 'Drawing...' : 'Draw Zone'}</span>
        </button>

        
      </div>

      {/* Floating Zoom & Reset Controls (Top Right) */}
      <div className="absolute top-3 right-3 z-30 flex items-center bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-lg shadow-lg p-1 gap-1">
        <button
          type="button"
          onClick={handleZoomIn}
          className="p-1.5 rounded hover:bg-slate-800 text-slate-200 transition"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          className="p-1.5 rounded hover:bg-slate-800 text-slate-200 transition"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition"
          title="Fit Plant Exterior Bounds"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Active Drawing Action Banner */}
      {isDrawingMode && (
        <div className="absolute top-16 left-3 z-30 bg-purple-950/95 border border-purple-600 text-purple-100 rounded-lg px-3 py-2 shadow-xl text-xs flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-semibold">
            <Crosshair className="w-3.5 h-3.5 text-purple-400 animate-spin" />
            <span>Click map to add coordinates ({customPoints.length} points)</span>
          </div>
          <div className="flex items-center gap-1.5">
            {customPoints.length >= 3 && (
              <button
                type="button"
                onClick={handleSaveCustomZone}
                className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded font-bold text-[11px] transition"
              >
                Save Geofence
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setIsDrawingMode(false);
                setCustomPoints([]);
              }}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[11px]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Selected Zone Mini-Card overlay (Bottom Left) */}
      {selectedZone && (
        <div className="absolute bottom-10 left-3 z-30 bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-xl p-3 shadow-2xl text-xs max-w-[280px] text-slate-200 space-y-1.5 animate-fadeIn">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: selectedZone.color }}
                />
                <span className="font-bold font-mono text-white text-xs">{selectedZone.name}</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                Facility: {selectedZone.facilityType} &bull; Supervisor: {selectedZone.supervisor}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedZone(null)}
              className="text-slate-400 hover:text-white p-0.5"
            >
              &times;
            </button>
          </div>

          <p className="text-[11px] text-slate-300 leading-snug">{selectedZone.description}</p>

          <div className="pt-1.5 border-t border-slate-800 flex justify-between text-[11px] font-mono">
            <span className="text-slate-400">Stored Tonnage:</span>
            <span className="font-bold text-amber-400">
              {selectedZone.currentMt} / {selectedZone.capacityMt} MT
            </span>
          </div>

          <div className="flex gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => {
                // zoom to polygon bounds
                const bounds = L.latLngBounds(selectedZone.polygon);
                mapInstanceRef.current?.fitBounds(bounds, { padding: [40, 40] });
              }}
              className="flex-1 py-1 bg-blue-600/80 hover:bg-blue-600 text-white rounded text-[10px] font-semibold text-center"
            >
              Focus Zone
            </button>
            <button
              type="button"
              onClick={() => setSelectedAreaFilter(selectedZone.areaCode)}
              className="py-1 px-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px]"
            >
              Filter Tags
            </button>
          </div>
        </div>
      )}

      {/* Tile Provider & API Key Modal / Explainer */}
      {showTileInfo && (
        <div className="absolute inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#0f243e] border border-slate-700 text-slate-100 rounded-xl p-5 max-w-md w-full shadow-2xl space-y-3.5 animate-fadeIn">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700/80">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-cyan-400" />
                <h3 className="font-bold text-sm text-white">OpenStreetMap & Tile Setup</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowTileInfo(false)}
                className="text-slate-400 hover:text-white text-lg leading-none cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="space-y-2 text-xs leading-relaxed text-slate-300">
              <p className="bg-emerald-950/60 border border-emerald-700/60 text-emerald-200 p-2.5 rounded-lg font-medium">
                ✅ <b>No API key is required!</b> The current OpenStreetMap, CartoDB Dark Matter, and Esri Satellite layers are fully active and render free out-of-the-box.
              </p>

              <div className="space-y-1.5 pt-1">
                <div className="font-semibold text-slate-200">Where to add a custom or commercial API key:</div>
                <p className="text-slate-400">
                  If your organization uses a paid tile service (such as <b>Mapbox</b>, <b>Stadia Maps</b>, <b>Jawg</b>, or a self-hosted tile server), you can configure it via environment variables:
                </p>
                <div className="bg-slate-900 border border-slate-800 rounded p-2 font-mono text-[11px] text-cyan-300 space-y-1">
                  <div>VITE_MAP_API_KEY="your_api_key_here"</div>
                  <div>VITE_CUSTOM_TILE_URL="https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{'{z}'}/{'{x}'}/{'{y}'}{'{r}'}.png?api_key={'{apiKey}'}"</div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowTileInfo(false)}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold cursor-pointer transition"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Real-time Coordinate HUD (Bottom Right) */}
      <div className="absolute bottom-2 right-2 z-30 bg-slate-900/85 backdrop-blur-xs border border-slate-800 text-[10px] font-mono text-slate-400 px-2 py-0.5 rounded shadow-sm flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        <span>RTLS GPS Fix</span>
        {mouseCoords ? (
          <span className="text-slate-200">
            {mouseCoords.lat.toFixed(5)}°N, {mouseCoords.lng.toFixed(5)}°E
          </span>
        ) : (
          <span className="text-slate-400">22.80300°N, 86.20900°E</span>
        )}
      </div>
    </div>
  );
};
