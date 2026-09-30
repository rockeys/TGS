import React, { useState } from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import { Area, Zone } from '../types';
import {
  Compass,
  Plus,
  MapPin,
  Layers,
  Thermometer,
  ShieldCheck,
  AlertTriangle,
  Edit2,
  Trash2,
  Building,
  Check,
  X,
  Maximize2
} from 'lucide-react';

export const ZoneManagementView: React.FC = () => {
  const {
    areas,
    zones,
    assets,
    addArea,
    updateArea,
    deleteArea,
    addZone,
    updateZone,
    deleteZone,
    setSelectedZone,
    setSelectedArea,
    setSelectedAreaFilter,
    setActiveTab,
  } = useTraceability();

  // Modals state
  const [isNewAreaModalOpen, setIsNewAreaModalOpen] = useState(false);
  const [isNewZoneModalOpen, setIsNewZoneModalOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<Zone | null>(null);

  // New Area form
  const [newAreaCode, setNewAreaCode] = useState('Area G');
  const [newAreaName, setNewAreaName] = useState('Alloy Billets Staging Yard');
  const [newAreaType, setNewAreaType] = useState<'Shed' | 'Open Area' | 'Loading Dock' | 'Quality Lab'>('Shed');
  const [newAreaCap, setNewAreaCap] = useState(1500);
  const [newAreaSupervisor, setNewAreaSupervisor] = useState('V. K. Mehra');

  // New Zone form
  const [newZoneAreaId, setNewZoneAreaId] = useState(areas[0]?.id || 'area-c');
  const [newZoneCode, setNewZoneCode] = useState('Zone 4');
  const [newZoneName, setNewZoneName] = useState('Secondary Annealing Bay');
  const [newZoneStorageType, setNewZoneStorageType] = useState<Zone['storageType']>('Floor Saddle');
  const [newZoneMaxCap, setNewZoneMaxCap] = useState(30);
  const [newZoneTempThreshold, setNewZoneTempThreshold] = useState(45);
  const [newZoneHumidThreshold, setNewZoneHumidThreshold] = useState(65);

  const handleCreateArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAreaCode.trim()) return;

    addArea({
      areaCode: newAreaCode.trim().toUpperCase(),
      name: newAreaName.trim(),
      facilityType: newAreaType,
      totalCapacity: newAreaCap,
      supervisor: newAreaSupervisor.trim(),
      color: '#0ea5e9',
      bounds: { x: 30, y: 30, width: 20, height: 20 },
    });

    setIsNewAreaModalOpen(false);
    setNewAreaCode(`Area ${String.fromCharCode(65 + areas.length + 1)}`);
  };

  const handleCreateZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newZoneCode.trim()) return;

    const parentArea = areas.find((a) => a.id === newZoneAreaId);

    addZone({
      areaId: newZoneAreaId,
      zoneCode: newZoneCode.trim(),
      name: newZoneName.trim(),
      storageType: newZoneStorageType,
      maxCapacity: newZoneMaxCap,
      temperatureThreshold: newZoneTempThreshold,
      humidityThreshold: newZoneHumidThreshold,
      status: 'operational',
      bounds: {
        x: parentArea ? parentArea.bounds.x + 2 : 40,
        y: parentArea ? parentArea.bounds.y + 2 : 30,
        width: 10,
        height: 12,
      },
    });

    setIsNewZoneModalOpen(false);
    setNewZoneCode(`Zone ${zones.length + 1}`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Compass className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <span>Facility Zone & Area Management</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Configure RTLS geofences, physical storage bays, environmental parameters, and capacity thresholds
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsNewAreaModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-slate-100 cursor-pointer dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition"
          >
            <Building className="w-4 h-4 text-blue-500" />
            <span>+ Define New Area</span>
          </button>

          <button
            onClick={() => setIsNewZoneModalOpen(true)}
            className="px-4 py-2 rounded-lg bg-emerald-600 cursor-pointer hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>+ Define New Sub-Zone</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: FACILITY AREAS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Building className="w-4 h-4 text-slate-500" />
            <span>Facility Plant Areas ({areas.length})</span>
          </h2>
          <span className="text-xs text-slate-500 font-mono">Cold & Hot Strip Mill Campus</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {areas.map((area) => {
            const areaZones = zones.filter((z) => z.areaId === area.id);
            const areaAssets = assets.filter((a) => a.areaCode === area.areaCode);
            const utilizationPct = Math.min(100, Math.round((area.totalMaterials / area.totalCapacity) * 100));

            return (
              <div
                key={area.id}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs p-4 flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-extrabold text-slate-900 dark:text-slate-100 font-mono">
                          {area.areaCode}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            area.facilityType === 'Shed'
                              ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300'
                              : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {area.facilityType}
                        </span>
                      </div>
                      <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1">
                        {area.name}
                      </h3>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedAreaFilter(area.areaCode);
                        setActiveTab('dashboard');
                      }}
                      className="p-1.5 text-slate-400 hover:text-blue-600 rounded"
                      title="View on Floor Plan"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Utilization Bar */}
                  <div className="mt-3.5 space-y-1">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-slate-500">Stored Materials</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {area.totalMaterials.toLocaleString()} / {area.totalCapacity.toLocaleString()} MT ({utilizationPct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          utilizationPct > 85
                            ? 'bg-red-500'
                            : utilizationPct > 70
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${utilizationPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-lg">
                    <div>
                      <span className="block text-[10px] text-slate-400">Supervisor:</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">{area.supervisor}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400">Active Sub-Zones:</span>
                      <span className="font-bold text-blue-600 dark:text-blue-400">{areaZones.length || area.zoneCount} Zones</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setNewZoneAreaId(area.id);
                      setIsNewZoneModalOpen(true);
                    }}
                    className="text-xs font-semibold text-emerald-600 hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Zone
                  </button>

                  <button
                    onClick={() => deleteArea(area.id)}
                    className="text-xs text-slate-400 hover:text-red-600 flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: ZONE MANAGEMENT & GEOFENCES */}
      <div className="space-y-3 pt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-600" />
            <span>Configured Storage Sub-Zones ({zones.length})</span>
          </h2>
          <span className="text-xs text-slate-500 font-mono">RTLS Precision Bays</span>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Zone Code & Name</th>
                  <th className="py-3 px-3">Parent Area</th>
                  <th className="py-3 px-3">Storage Type</th>
                  <th className="py-3 px-3">Capacity Utilization</th>
                  <th className="py-3 px-3">Sensor Limits</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {zones.map((zone) => {
                  const parentArea = areas.find((a) => a.id === zone.areaId);
                  const zoneMaterials = assets.filter((a) => a.zoneCode === zone.zoneCode);
                  const count = Math.max(zone.currentCount, zoneMaterials.length);
                  const fillPct = Math.round((count / zone.maxCapacity) * 100);

                  return (
                    <tr key={zone.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4">
                        <div className="font-bold font-mono text-sm text-slate-900 dark:text-slate-100">
                          {zone.zoneCode}
                        </div>
                        <div className="text-slate-600 dark:text-slate-300 font-medium">
                          {zone.name}
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {parentArea?.areaCode || 'Area C'}
                        </span>
                        <div className="text-[10px] text-slate-400">
                          {parentArea?.facilityType || 'Shed'}
                        </div>
                      </td>

                      <td className="py-3 px-3 font-medium text-slate-700 dark:text-slate-300">
                        {zone.storageType}
                      </td>

                      <td className="py-3 px-3">
                        <div className="w-36 space-y-1">
                          <div className="flex justify-between text-[11px] font-mono">
                            <span>{count} / {zone.maxCapacity} Coils</span>
                            <span className="font-bold">{fillPct}%</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                fillPct > 85 ? 'bg-red-500' : fillPct > 65 ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}
                              style={{ width: `${Math.min(100, fillPct)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                        <div className="flex items-center gap-1">
                          <Thermometer className="w-3 h-3 text-red-500" />
                          <span>Max {zone.temperatureThreshold || 45}°C</span>
                        </div>
                        {zone.humidityThreshold && (
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            Max {zone.humidityThreshold}% RH
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            zone.status === 'operational'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : zone.status === 'near_capacity'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              zone.status === 'operational' ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                          />
                          {zone.status.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setSelectedAreaFilter(parentArea?.areaCode || null);
                              setActiveTab('dashboard');
                            }}
                            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            Locate
                          </button>
                          <button
                            onClick={() => deleteZone(zone.id)}
                            className="p-1 text-slate-400 hover:text-red-600 rounded"
                            title="Delete Zone"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL: Define New Area */}
      {isNewAreaModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl max-w-md w-full p-6 text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Building className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-base">Define New Plant Area</h3>
              </div>
              <button
                onClick={() => setIsNewAreaModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateArea} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Area Code (e.g. Area G, Yard 2) *
                </label>
                <input
                  type="text"
                  required
                  value={newAreaCode}
                  onChange={(e) => setNewAreaCode(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-sm uppercase"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Area Description / Facility Name *
                </label>
                <input
                  type="text"
                  required
                  value={newAreaName}
                  onChange={(e) => setNewAreaName(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Facility Type
                  </label>
                  <select
                    value={newAreaType}
                    onChange={(e) => setNewAreaType(e.target.value as any)}
                    className="mt-1 w-full px-2 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  >
                    <option value="Shed">Shed (Indoor Covered)</option>
                    <option value="Open Area">Open Area (Outdoor Yard)</option>
                    <option value="Loading Dock">Loading Dock</option>
                    <option value="Quality Lab">Quality Lab</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Max Capacity (MT)
                  </label>
                  <input
                    type="number"
                    required
                    value={newAreaCap}
                    onChange={(e) => setNewAreaCap(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Shift Supervisor
                </label>
                <input
                  type="text"
                  value={newAreaSupervisor}
                  onChange={(e) => setNewAreaSupervisor(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsNewAreaModalOpen(false)}
                  className="px-3.5 py-1.5 rounded text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold"
                >
                  Save Area
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Define New Sub-Zone */}
      {isNewZoneModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl max-w-lg w-full p-6 text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-base">Define New Storage Sub-Zone</h3>
              </div>
              <button
                onClick={() => setIsNewZoneModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateZone} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Parent Facility Area *
                  </label>
                  <select
                    value={newZoneAreaId}
                    onChange={(e) => setNewZoneAreaId(e.target.value)}
                    className="mt-1 w-full px-2 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  >
                    {areas.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.areaCode} ({a.facilityType}) - {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Zone Code (e.g. Zone 4, Bay A-4) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newZoneCode}
                    onChange={(e) => setNewZoneCode(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Zone Purpose / Storage Description
                </label>
                <input
                  type="text"
                  required
                  value={newZoneName}
                  onChange={(e) => setNewZoneName(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Storage System
                  </label>
                  <select
                    value={newZoneStorageType}
                    onChange={(e) => setNewZoneStorageType(e.target.value as any)}
                    className="mt-1 w-full px-2 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  >
                    <option value="Floor Saddle">Floor Saddle (Coil Cradles)</option>
                    <option value="Cantilever Rack">Cantilever Rack</option>
                    <option value="Ground Grid">Ground Grid</option>
                    <option value="Heavy Stacking Bay">Heavy Stacking Bay</option>
                    <option value="Inspection Line">Inspection Line</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Max Material Capacity
                  </label>
                  <input
                    type="number"
                    required
                    value={newZoneMaxCap}
                    onChange={(e) => setNewZoneMaxCap(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <Thermometer className="w-3 h-3 text-red-500" />
                    <span>Max Temp Alert (°C)</span>
                  </label>
                  <input
                    type="number"
                    value={newZoneTempThreshold}
                    onChange={(e) => setNewZoneTempThreshold(Number(e.target.value))}
                    className="mt-1 w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Max Humidity Alert (% RH)
                  </label>
                  <input
                    type="number"
                    value={newZoneHumidThreshold}
                    onChange={(e) => setNewZoneHumidThreshold(Number(e.target.value))}
                    className="mt-1 w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsNewZoneModalOpen(false)}
                  className="px-3.5 py-1.5 rounded text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold"
                >
                  Save Geofence Zone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
