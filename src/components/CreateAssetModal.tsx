import React, { useState } from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import { MaterialType, TagStatus } from '../types';
import { NewTrackerModal } from './NewTrackerModal';
import {
  Box,
  Plus,
  X,
  Check,
  Cpu,
  Sparkles,
  MapPin,
  FileText
} from 'lucide-react';

interface CreateAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateAssetModal: React.FC<CreateAssetModalProps> = ({ isOpen, onClose }) => {
  const { areas, zones, trackers, addAsset } = useTraceability();
  const [isInnerTrackerModalOpen, setIsInnerTrackerModalOpen] = useState(false);

  // Form State
  const [uid, setUid] = useState<string>(() => `TGS-MAT-${Math.floor(10000 + Math.random() * 90000)}`);
  const [name, setName] = useState<string>('Cold Rolled Coil CRCA-340');
  const [materialType, setMaterialType] = useState<MaterialType>('Cold Rolled Coil (CRCA)');
  const [weightMt, setWeightMt] = useState<number>(24.5);
  const [dimensions, setDimensions] = useState<string>('1.20mm x 1250mm');

  const [productionOrder, setProductionOrder] = useState<string>(() => `PO-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  const [batchNumber, setBatchNumber] = useState<string>(() => `HT-${Math.floor(1000 + Math.random() * 9000)}-A`);

  const [areaCode, setAreaCode] = useState<string>('Area C');
  const [zoneCode, setZoneCode] = useState<string>('Zone 3');
  const [selectedTrackerId, setSelectedTrackerId] = useState<string>('');
  const [tagStatus, setTagStatus] = useState<TagStatus>('material_tag');

  if (!isOpen) return null;

  // Available unassigned trackers + any currently chosen tracker
  const availableTrackers = trackers.filter(
    (t) => !t.assignedAssetId || t.id === selectedTrackerId
  );

  // Zones for chosen area
  const currentArea = areas.find((a) => a.areaCode === areaCode);
  const filteredZones = currentArea
    ? zones.filter((z) => z.areaId === currentArea.id)
    : zones;

  const handleRandomizeUid = () => {
    const num = Math.floor(10000 + Math.random() * 90000);
    setUid(`TGS-MAT-${num}`);
    setProductionOrder(`PO-2026-${Math.floor(1000 + Math.random() * 9000)}`);
    setBatchNumber(`HT-${Math.floor(1000 + Math.random() * 9000)}-${String.fromCharCode(65 + Math.floor(Math.random() * 4))}`);
  };

  const handleTrackerCreated = (newTrackerUid: string, newTrackerId: string) => {
    setSelectedTrackerId(newTrackerId);
    setTagStatus('active_tag');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const assignedTracker = trackers.find((t) => t.id === selectedTrackerId);
    const area = areas.find((a) => a.areaCode === areaCode) || areas[0];
    const zone = zones.find((z) => z.zoneCode === zoneCode && z.areaId === area.id) || zones[0];

    const posX = zone ? zone.bounds.x + zone.bounds.width / 2 : 50;
    const posY = zone ? zone.bounds.y + zone.bounds.height / 2 : 50;

    addAsset({
      uid: uid.trim().toUpperCase(),
      name: name.trim(),
      materialType,
      productionOrder: productionOrder.trim(),
      umc: `UMC-${uid.split('-')[2] || '42010'}`,
      serialNo: `SN-${Math.floor(1000000 + Math.random() * 9000000)}`,
      batchNumber: batchNumber.trim(),
      weightMt,
      dimensions: dimensions.trim(),
      areaId: area.id,
      areaCode: area.areaCode,
      zoneId: zone ? zone.id : 'zone-c-3',
      zoneCode: zone ? zone.zoneCode : 'Zone 3',
      trackerId: assignedTracker ? assignedTracker.id : undefined,
      trackerUid: assignedTracker ? assignedTracker.trackerUid : undefined,
      tagStatus: assignedTracker ? 'active_tag' : tagStatus,
      position: {
        x: Math.min(92, Math.max(15, posX + (Math.random() - 0.5) * 4)),
        y: Math.min(90, Math.max(20, posY + (Math.random() - 0.5) * 4)),
      },
      temperature: 29.5,
      dwellTimeHours: 1,
      statusNotes: 'Registered and paired via TGS RTLS system',
    });

    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-[#061528]/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white dark:bg-[#0c2444] rounded-2xl max-w-xl w-full text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-[#173e6b] overflow-hidden my-6">
          {/* Modal Header */}
          <div className="px-6 py-4 bg-slate-50/80 dark:bg-[#0a1e36] border-b border-slate-200 dark:border-[#173e6b] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
                <Box className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-base text-slate-900 dark:text-white">
                  Create Material Asset
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Register steel material and pair with RTLS hardware tracker
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-200/60 dark:hover:bg-white/10 transition"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Clean, Non-cluttered Form Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Section 1: Material Identification */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 font-mono mb-2 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-500" />
                <span>Material Identification</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Asset UID *
                    </label>
                    <button
                      type="button"
                      onClick={handleRandomizeUid}
                      className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-mono"
                    >
                      <Sparkles className="w-2.5 h-2.5" /> Auto-ID
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={uid}
                    onChange={(e) => setUid(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Material Grade / Description *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Cold Rolled Coil CRCA-340"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Material Type
                  </label>
                  <select
                    value={materialType}
                    onChange={(e) => setMaterialType(e.target.value as MaterialType)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Cold Rolled Coil (CRCA)">Cold Rolled Coil (CRCA)</option>
                    <option value="Hot Rolled Coil (HRC)">Hot Rolled Coil (HRC)</option>
                    <option value="TMT Rebar Bundle">TMT Rebar Bundle</option>
                    <option value="Wire Rod">Wire Rod</option>
                    <option value="Alloy Steel Billet">Alloy Steel Billet</option>
                    <option value="Heavy Steel Plate">Heavy Steel Plate</option>
                    <option value="Galvanized Sheet">Galvanized Sheet</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Weight (MT) *
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={weightMt}
                      onChange={(e) => setWeightMt(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Dimensions
                    </label>
                    <input
                      type="text"
                      value={dimensions}
                      onChange={(e) => setDimensions(e.target.value)}
                      placeholder="1.20mm x 1250mm"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Heat / Batch No. *
                  </label>
                  <input
                    type="text"
                    required
                    value={batchNumber}
                    onChange={(e) => setBatchNumber(e.target.value)}
                    placeholder="HT-4819-A"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Production Order (PO) *
                  </label>
                  <input
                    type="text"
                    required
                    value={productionOrder}
                    onChange={(e) => setProductionOrder(e.target.value)}
                    placeholder="PO-2026-4819"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Storage Yard & Zone */}
            <div className="pt-2 border-t border-slate-100 dark:border-[#173e6b]">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 font-mono mb-2 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                <span>Storage Yard & Staging Zone</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Facility Area
                  </label>
                  <select
                    value={areaCode}
                    onChange={(e) => {
                      setAreaCode(e.target.value);
                      const matchedArea = areas.find((a) => a.areaCode === e.target.value);
                      if (matchedArea) {
                        const az = zones.filter((z) => z.areaId === matchedArea.id);
                        if (az.length > 0) setZoneCode(az[0].zoneCode);
                      }
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500"
                  >
                    {areas.map((a) => (
                      <option key={a.id} value={a.areaCode}>
                        {a.areaCode} - {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Sub-Zone / Bay
                  </label>
                  <select
                    value={zoneCode}
                    onChange={(e) => setZoneCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500"
                  >
                    {filteredZones.map((z) => (
                      <option key={z.id} value={z.zoneCode}>
                        {z.zoneCode} - {z.name}
                      </option>
                    ))}
                    {filteredZones.length === 0 && (
                      <option value="Zone 1">Zone 1 (Default Staging)</option>
                    )}
                  </select>
                </div>
              </div>
            </div>

            {/* Section 3: Hardware Tracker Pairing */}
            <div className="pt-2 border-t border-slate-100 dark:border-[#173e6b]">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 font-mono flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-blue-500" />
                  <span>Hardware Tracker Device</span>
                </div>

                {/* Direct provision new tracker button as requested */}
                <button
                  type="button"
                  id="btn-create-tracker-from-asset"
                  onClick={() => setIsInnerTrackerModalOpen(true)}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Tracker</span>
                </button>
              </div>

              <select
                id="select-tracker-device"
                value={selectedTrackerId}
                onChange={(e) => {
                  setSelectedTrackerId(e.target.value);
                  if (e.target.value) setTagStatus('active_tag');
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] text-slate-900 dark:text-white text-xs font-mono focus:ring-2 focus:ring-blue-500"
              >
                <option value="">-- No Hardware Tracker (Manual Yard Log) --</option>
                {availableTrackers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.trackerUid} • {t.trackerType} (Battery: {t.batteryLevel}%)
                  </option>
                ))}
              </select>
            </div>

            {/* Modal Actions */}
            <div className="pt-4 border-t border-slate-200 dark:border-[#173e6b] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-[#1e4c80] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#122e50] text-xs font-semibold transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-submit-create-asset"
                className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
              >
                <Check className="w-4 h-4" />
                <span>Save & Create Asset</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Embedded New Tracker Modal for immediate on-the-fly creation */}
      <NewTrackerModal
        isOpen={isInnerTrackerModalOpen}
        onClose={() => setIsInnerTrackerModalOpen(false)}
        onTrackerCreated={handleTrackerCreated}
      />
    </>
  );
};
