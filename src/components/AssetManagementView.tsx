import React, { useState } from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import { MaterialAsset } from '../types';
import {
  Box,
  Plus,
  Search,
  Filter,
  Cpu,
  MapPin,
  Flame,
  ArrowUpDown,
  Trash2,
  Edit2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Unlink,
  Link2
} from 'lucide-react';

export const AssetManagementView: React.FC = () => {
  const {
    assets,
    trackers,
    areas,
    zones,
    setSelectedAsset,
    setIsCreateAssetOpen,
    deleteAsset,
    unassignTracker,
    assignTrackerToAsset,
    setIsCreateTrackerOpen,
    openCreateTrackerWithCallback,
  } = useTraceability();

  const [localSearch, setLocalSearch] = useState('');
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [trackerFilter, setTrackerFilter] = useState<'all' | 'assigned' | 'unassigned'>('all');
  const [reassignModalAsset, setReassignModalAsset] = useState<MaterialAsset | null>(null);
  const [selectedNewTrackerId, setSelectedNewTrackerId] = useState<string>('');

  // Filtering
  const filteredAssets = assets.filter((asset) => {
    if (selectedArea !== 'all' && asset.areaCode !== selectedArea) return false;
    if (selectedType !== 'all' && asset.materialType !== selectedType) return false;
    if (trackerFilter === 'assigned' && !asset.trackerId) return false;
    if (trackerFilter === 'unassigned' && asset.trackerId) return false;
    if (localSearch.trim() !== '') {
      const q = localSearch.toLowerCase();
      return (
        asset.uid.toLowerCase().includes(q) ||
        asset.name.toLowerCase().includes(q) ||
        asset.productionOrder.toLowerCase().includes(q) ||
        asset.umc.toLowerCase().includes(q) ||
        asset.batchNumber.toLowerCase().includes(q) ||
        (asset.trackerUid && asset.trackerUid.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const availableTrackers = trackers.filter((t) => !t.assignedAssetId);

  const handleExecuteReassign = () => {
    if (!reassignModalAsset) return;
    if (selectedNewTrackerId === 'unassign') {
      if (reassignModalAsset.trackerId) {
        unassignTracker(reassignModalAsset.trackerId);
      }
    } else if (selectedNewTrackerId) {
      assignTrackerToAsset(selectedNewTrackerId, reassignModalAsset.id);
    }
    setReassignModalAsset(null);
    setSelectedNewTrackerId('');
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Header & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Box className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <span>Material Asset & Tracker Management</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Register industrial inventory, associate BLE/LoRa hardware tags, and manage location records
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsCreateTrackerOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-slate-100 cursor-pointer dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition"
          >
            <Cpu className="w-4 h-4 text-blue-500" />
            <span>+ Provision Tracker</span>
          </button>

          <button
            id="btn-create-asset-page"
            onClick={() => setIsCreateAssetOpen(true)}
            className="px-4 py-2 rounded-lg bg-blue-600 cursor-pointer hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>+ Create New Asset</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Ribbon */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search UID, PO, Batch, Tracker..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-blue-500 text-xs"
            />
          </div>

          {/* Area Filter */}
          <select
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
          >
            <option value="all">All Areas ({assets.length})</option>
            {areas.map((a) => (
              <option key={a.id} value={a.areaCode}>
                {a.areaCode} ({a.facilityType})
              </option>
            ))}
          </select>

          {/* Material Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
          >
            <option value="all">All Material Types</option>
            <option value="Cold Rolled Coil (CRCA)">Cold Rolled Coil (CRCA)</option>
            <option value="Hot Rolled Coil (HRC)">Hot Rolled Coil (HRC)</option>
            <option value="TMT Rebar Bundle">TMT Rebar Bundle</option>
            <option value="Wire Rod">Wire Rod</option>
            <option value="Alloy Steel Billet">Alloy Steel Billet</option>
            <option value="Heavy Steel Plate">Heavy Steel Plate</option>
          </select>

          {/* Tracker Status Filter */}
          <select
            value={trackerFilter}
            onChange={(e) => setTrackerFilter(e.target.value as any)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
          >
            <option value="all">All Hardware Statuses</option>
            <option value="assigned">Tracker Assigned</option>
            <option value="unassigned">No Tracker Assigned</option>
          </select>
        </div>

        <div className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
          Showing {filteredAssets.length} of {assets.length} Assets
        </div>
      </div>

      {/* Asset Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Material UID & Specs</th>
                <th className="py-3 px-3">Production Order / UMC</th>
                <th className="py-3 px-3">Batch / Heat</th>
                <th className="py-3 px-3">Plant Location</th>
                <th className="py-3 px-3">Hardware Tracker Assigned</th>
                <th className="py-3 px-3 text-right">Weight</th>
                <th className="py-3 px-3 text-center">Tag Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredAssets.map((asset) => {
                const assignedTrk = trackers.find((t) => t.id === asset.trackerId);
                return (
                  <tr
                    key={asset.id}
                    className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition group"
                  >
                    {/* UID and Name */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          onClick={() => setSelectedAsset(asset)}
                          className="font-mono font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          {asset.uid}
                        </span>
                      </div>
                      <div className="text-slate-800 dark:text-slate-200 font-medium mt-0.5 max-w-xs truncate">
                        {asset.name}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {asset.dimensions}
                      </div>
                    </td>

                    {/* PO & UMC */}
                    <td className="py-3 px-3 font-mono">
                      <div className="font-semibold text-slate-700 dark:text-slate-300">
                        {asset.productionOrder}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {asset.umc}
                      </div>
                    </td>

                    {/* Batch */}
                    <td className="py-3 px-3 font-mono">
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                        {asset.batchNumber}
                      </span>
                    </td>

                    {/* Location */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                        <MapPin className="w-3.5 h-3.5 text-blue-500" />
                        <span>{asset.areaCode}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono ml-5">
                        {asset.zoneCode}
                      </div>
                    </td>

                    {/* Assigned Tracker */}
                    <td className="py-3 px-3">
                      {assignedTrk ? (
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                              {assignedTrk.trackerUid}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-mono font-semibold">
                              {assignedTrk.batteryLevel}%
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-2">
                            <span>{assignedTrk.trackerType}</span>
                            <button
                              onClick={() => {
                                setReassignModalAsset(asset);
                                setSelectedNewTrackerId(assignedTrk.id);
                              }}
                              className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5"
                              title="Reassign or change tracker"
                            >
                              <Link2 className="w-3 h-3" /> Change
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 italic">None Attached</span>
                          <button
                            onClick={() => {
                              setReassignModalAsset(asset);
                              setSelectedNewTrackerId('');
                            }}
                            className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-medium hover:bg-blue-100 flex items-center gap-1 text-[11px]"
                          >
                            <Plus className="w-3 h-3" /> Pair Tracker
                          </button>
                        </div>
                      )}
                    </td>

                    {/* Weight */}
                    <td className="py-3 px-3 text-right font-mono font-medium text-slate-800 dark:text-slate-200">
                      {asset.weightMt} MT
                    </td>

                    {/* Tag Status */}
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          asset.tagStatus === 'material_tag'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                            : asset.tagStatus === 'active_tag'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                            : asset.tagStatus === 'material_pon'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300'
                            : 'bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-300'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            asset.tagStatus === 'material_tag'
                              ? 'bg-emerald-500'
                              : asset.tagStatus === 'active_tag'
                              ? 'bg-amber-500'
                              : asset.tagStatus === 'material_pon'
                              ? 'bg-blue-500'
                              : 'bg-red-500'
                          }`}
                        />
                        {asset.tagStatus === 'material_tag'
                          ? 'Material'
                          : asset.tagStatus === 'active_tag'
                          ? 'Active'
                          : asset.tagStatus === 'material_pon'
                          ? 'In-Transit'
                          : 'Inactive'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedAsset(asset)}
                          className="p-1.5 rounded text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Inspect Material Dossier"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteAsset(asset.id)}
                          className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                          title="Delete Asset"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredAssets.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No material assets matched your search filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tracker Reassignment / Pairing Modal */}
      {reassignModalAsset && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl max-w-md w-full p-6 text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-sm">Assign Tracker to Material</h3>
              </div>
              <button
                onClick={() => setReassignModalAsset(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ×
              </button>
            </div>

            <div className="mt-3 space-y-3 text-xs">
              <div className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <div className="font-mono font-bold text-blue-600">{reassignModalAsset.uid}</div>
                <div className="text-slate-700 dark:text-slate-300 font-medium">{reassignModalAsset.name}</div>
                <div className="text-slate-400 text-[11px]">
                  Batch: {reassignModalAsset.batchNumber} • Currently in {reassignModalAsset.areaCode}
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Select Hardware Tracker
                </label>
                <select
                  value={selectedNewTrackerId}
                  onChange={(e) => setSelectedNewTrackerId(e.target.value)}
                  className="mt-1 w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono"
                >
                  <option value="">-- Choose Hardware Tracker --</option>
                  <option value="unassign">⚠️ Unassign Current Tracker</option>
                  {availableTrackers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.trackerUid} ({t.trackerType}) • {t.batteryLevel}% Bat
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => {
                    openCreateTrackerWithCallback((newTrk) => {
                      setSelectedNewTrackerId(newTrk.id);
                    });
                  }}
                  className="text-blue-600 hover:underline font-semibold text-xs flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Create New Tracker
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={() => setReassignModalAsset(null)}
                    className="px-3 py-1.5 rounded text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleExecuteReassign}
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold"
                  >
                    Save Assignment
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
