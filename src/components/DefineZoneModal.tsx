import React, { useState } from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import { Zone } from '../types';
import {
  MapPin,
  X,
  Compass,
  Layers,
  Thermometer,
  Droplets,
  Box,
  ExternalLink,
  Check,
  ShieldAlert,
} from 'lucide-react';

interface DefineZoneModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DefineZoneModal: React.FC<DefineZoneModalProps> = ({ isOpen, onClose }) => {
  const { areas, zones, addZone, setActiveTab } = useTraceability();

  const [parentAreaId, setParentAreaId] = useState<string>(() => areas[0]?.id || 'area-c');
  const [zoneCode, setZoneCode] = useState<string>(() => `Zone ${zones.length + 1}`);
  const [zoneName, setZoneName] = useState<string>('Buffer Storage & Staging Bay');
  const [storageType, setStorageType] = useState<Zone['storageType']>('Floor Saddle');
  const [maxCapacity, setMaxCapacity] = useState<number>(35);
  const [temperatureThreshold, setTemperatureThreshold] = useState<number>(45);
  const [humidityThreshold, setHumidityThreshold] = useState<number>(65);
  const [status, setStatus] = useState<Zone['status']>('operational');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneCode.trim()) return;

    const parentArea = areas.find((a) => a.id === parentAreaId);

    // Auto-calculate non-overlapping position inside parent area
    const siblingCount = zones.filter((z) => z.areaId === parentAreaId).length;
    const offsetX = (siblingCount % 3) * 11;
    const offsetY = Math.floor(siblingCount / 3) * 13;

    addZone({
      areaId: parentAreaId,
      zoneCode: zoneCode.trim(),
      name: zoneName.trim(),
      storageType,
      maxCapacity: Number(maxCapacity) || 30,
      temperatureThreshold: Number(temperatureThreshold) || 45,
      humidityThreshold: Number(humidityThreshold) || 65,
      status,
      bounds: {
        x: parentArea ? Math.min(85, parentArea.bounds.x + 2 + offsetX) : 40,
        y: parentArea ? Math.min(85, parentArea.bounds.y + 2 + offsetY) : 30,
        width: 10,
        height: 12,
      },
    });

    onClose();
  };

  const handleOpenFullEditor = () => {
    onClose();
    setActiveTab('zones');
  };

  const selectedArea = areas.find((a) => a.id === parentAreaId);

  return (
    <div className="fixed inset-0 z-50 bg-[#061528]/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-[#0e2646] rounded-2xl max-w-xl w-full text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-[#1e4c80] overflow-hidden my-6 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50/80 dark:bg-[#0b203c] border-b border-slate-200 dark:border-[#1e4c80] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Define Storage Zone
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure RTLS geofenced bay, layout, capacity & thresholds
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-200/50 dark:hover:bg-[#153860] transition"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {/* Parent Facility Area */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
              Parent Facility Area *
            </label>
            <select
              value={parentAreaId}
              onChange={(e) => setParentAreaId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#091b30] text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.areaCode} ({a.facilityType}) — {a.name} [Cap: {a.totalCapacity} MT]
                </option>
              ))}
            </select>
            {selectedArea && (
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-blue-500" />
                <span>
                  Supervisor: <strong className="text-slate-700 dark:text-slate-300">{selectedArea.supervisor}</strong> | Type: {selectedArea.facilityType}
                </span>
              </p>
            )}
          </div>

          {/* Zone Identification */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Zone Code / Designation *
              </label>
              <input
                type="text"
                required
                value={zoneCode}
                onChange={(e) => setZoneCode(e.target.value)}
                placeholder="e.g. Zone 4, Bay A-2"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#091b30] text-slate-900 dark:text-slate-100 font-mono font-bold text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Storage Infrastructure *
              </label>
              <select
                value={storageType}
                onChange={(e) => setStorageType(e.target.value as Zone['storageType'])}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#091b30] text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                <option value="Floor Saddle">Floor Saddle (Coil Cradles)</option>
                <option value="Cantilever Rack">Cantilever Heavy Rack</option>
                <option value="Ground Grid">Ground Grid Stacking</option>
                <option value="Heavy Stacking Bay">Heavy Stacking Bay</option>
                <option value="Inspection Line">Inspection Line Buffer</option>
              </select>
            </div>
          </div>

          {/* Zone Description */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
              Zone Purpose / Description
            </label>
            <input
              type="text"
              required
              value={zoneName}
              onChange={(e) => setZoneName(e.target.value)}
              placeholder="e.g. HR Cold Rolled Coils Buffer Bay"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#091b30] text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          {/* Capacity and Thresholds */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1">
                <Box className="w-3.5 h-3.5 text-blue-500" />
                <span>Max Units Cap</span>
              </label>
              <input
                type="number"
                required
                min={1}
                max={500}
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#091b30] text-slate-900 dark:text-slate-100 font-mono text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1">
                <Thermometer className="w-3.5 h-3.5 text-rose-500" />
                <span>Max Temp (°C)</span>
              </label>
              <input
                type="number"
                required
                value={temperatureThreshold}
                onChange={(e) => setTemperatureThreshold(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#091b30] text-slate-900 dark:text-slate-100 font-mono text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-cyan-500" />
                <span>Max Humidity (%)</span>
              </label>
              <input
                type="number"
                required
                value={humidityThreshold}
                onChange={(e) => setHumidityThreshold(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#091b30] text-slate-900 dark:text-slate-100 font-mono text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          {/* Operational Status */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
              Initial Operational Status
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'operational', label: 'Operational', color: 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/30' },
                { id: 'near_capacity', label: 'Near Capacity', color: 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50/40 dark:bg-amber-950/30' },
                { id: 'maintenance', label: 'Maintenance', color: 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50/40 dark:bg-blue-950/30' },
                { id: 'quarantine', label: 'Quarantine', color: 'border-rose-500 text-rose-600 dark:text-rose-400 bg-rose-50/40 dark:bg-rose-950/30' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatus(st.id as Zone['status'])}
                  className={`py-2 px-2.5 rounded-lg border text-center font-medium transition flex items-center justify-center gap-1.5 ${
                    status === st.id
                      ? `${st.color} font-bold ring-1 ring-emerald-500`
                      : 'border-slate-200 dark:border-[#1e4c80] text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#122e50]'
                  }`}
                >
                  {status === st.id && <Check className="w-3 h-3" />}
                  <span>{st.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Map Geofence Preview Note & Deep Link */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0a1e36] border border-slate-200 dark:border-[#1e4c80] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Layers className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                Geofence coordinates will be automatically assigned to {selectedArea?.areaCode || 'the chosen area'}.
              </span>
            </div>
            <button
              type="button"
              onClick={handleOpenFullEditor}
              className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 text-[11px] font-semibold shrink-0"
            >
              <span>Full Zone Map</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-200 dark:border-[#1e4c80] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] hover:bg-slate-100 dark:hover:bg-[#153860] text-slate-700 dark:text-slate-200 font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5 shadow-md shadow-emerald-600/25 transition"
            >
              <Check className="w-4 h-4" />
              <span>Save & Define Zone</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
