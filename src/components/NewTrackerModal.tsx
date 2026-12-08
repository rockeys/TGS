import React, { useState, useEffect } from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import { TrackerType } from '../types';
import { Cpu, X, Check } from 'lucide-react';

interface NewTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTrackerCreated?: (trackerUid: string, trackerId: string) => void;
}

const TRACKER_TYPES: TrackerType[] = ['BLE Tag Mini4.0', 'Compact Tracker'];

const CITIES = [
  'Jamshedpur',
  'Kalinganagar',
  'Mumbai',
  'Pune',
  'Chennai',
  'Bhubaneswar',
];

const PLANTS = [
  'Jamshedpur Works',
  'Kalinganagar Steel Plant',
  'CRM Bara Plant',
  'Meramandali Plant',
  'Tarapur Works',
];

const DASS_ACCOUNTS = [
  'DASS-TGS-PROD-01',
  'DASS-TGS-YARD-02',
  'DASS-CW-DEMO-01',
  'DASS-PLANT-OPS-03',
];

export const NewTrackerModal: React.FC<NewTrackerModalProps> = ({
  isOpen,
  onClose,
  onTrackerCreated,
}) => {
  const { addTracker } = useTraceability();

  const [trackerId, setTrackerId] = useState<string>('');
  const [serialNumber, setSerialNumber] = useState<string>('');
  const [trackerType, setTrackerType] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [plant, setPlant] = useState<string>('');
  const [modelNumber, setModelNumber] = useState<string>('');
  const [hwVersion, setHwVersion] = useState<string>('');
  const [fwVersion, setFwVersion] = useState<string>('');
  const [bleId, setBleId] = useState<string>('');
  const [dassAccount, setDassAccount] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setTrackerId('');
      setSerialNumber('');
      setTrackerType('');
      setCity('');
      setPlant('');
      setModelNumber('');
      setHwVersion('');
      setFwVersion('');
      setBleId('');
      setDassAccount('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackerId.trim() || !serialNumber.trim() || !trackerType || !city || !plant || !dassAccount) {
      return;
    }

    const newDevice = addTracker({
      trackerUid: trackerId.trim().toUpperCase(),
      serialNumber: serialNumber.trim(),
      trackerType: trackerType as TrackerType,
      city,
      plant,
      modelNumber: modelNumber.trim() || undefined,
      hwVersion: hwVersion.trim() || undefined,
      firmwareVersion: fwVersion.trim() || 'v1.0.0',
      bleId: bleId.trim() || undefined,
      dassAccount,
      macAddress: bleId.trim() || serialNumber.trim(),
      batteryLevel: 100,
      signalRssi: -55,
      pingIntervalSec: 15,
      status: 'standby',
      temperature: 28.5,
    });

    if (onTrackerCreated) {
      onTrackerCreated(newDevice.trackerUid, newDevice.id);
    }

    onClose();
  };

  const inputClass =
    'mt-1.5 w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-slate-50 dark:bg-[#0e2746] text-slate-900 dark:text-white text-xs placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition';

  const selectClass =
    'mt-1.5 w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-slate-50 dark:bg-[#0e2746] text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition cursor-pointer';

  const labelClass = 'block text-xs font-semibold text-slate-700 dark:text-slate-200';

  return (
    <div className="fixed inset-0 z-50 bg-[#061528]/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-[#0c2444] rounded-2xl max-w-4xl w-full text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-[#173e6b] overflow-hidden my-6">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50/80 dark:bg-[#0a1e36] border-b border-slate-200 dark:border-[#173e6b] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base text-slate-900 dark:text-white">
                Register New Tracker Device
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Add Tracker Inventory
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-200/60 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body — Fields matching attached screenshot in Blue Theme */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Row 1: Tracker Id, Serial Number, Tracker Type, City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="tracker-id-input" className={labelClass}>
                Tracker Id <span className="text-red-500">*</span>
              </label>
              <input
                id="tracker-id-input"
                type="text"
                required
                value={trackerId}
                onChange={(e) => setTrackerId(e.target.value)}
                placeholder="Enter Tracker Id"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="serial-number-input" className={labelClass}>
                Serial Number <span className="text-red-500">*</span>
              </label>
              <input
                id="serial-number-input"
                type="text"
                required
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                placeholder="Enter Serial Number"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="tracker-type-select" className={labelClass}>
                Tracker Type <span className="text-red-500">*</span>
              </label>
              <select
                id="tracker-type-select"
                required
                value={trackerType}
                onChange={(e) => setTrackerType(e.target.value)}
                className={selectClass}
              >
                <option value="">Select</option>
                {TRACKER_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="city-select" className={labelClass}>
                City <span className="text-red-500">*</span>
              </label>
              <select
                id="city-select"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className={selectClass}
              >
                <option value="">Select</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Plant, Model Number, H/W Version, F/W Version */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="plant-select" className={labelClass}>
                Plant <span className="text-red-500">*</span>
              </label>
              <select
                id="plant-select"
                required
                value={plant}
                onChange={(e) => setPlant(e.target.value)}
                className={selectClass}
              >
                <option value="">Select</option>
                {PLANTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="model-number-input" className={labelClass}>
                Model Number
              </label>
              <input
                id="model-number-input"
                type="text"
                value={modelNumber}
                onChange={(e) => setModelNumber(e.target.value)}
                placeholder="Enter Model Number"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="hw-version-input" className={labelClass}>
                H/W Version
              </label>
              <input
                id="hw-version-input"
                type="text"
                value={hwVersion}
                onChange={(e) => setHwVersion(e.target.value)}
                placeholder="Enter H/W Version"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="fw-version-input" className={labelClass}>
                F/W Version
              </label>
              <input
                id="fw-version-input"
                type="text"
                value={fwVersion}
                onChange={(e) => setFwVersion(e.target.value)}
                placeholder="Enter F/W Version"
                className={inputClass}
              />
            </div>
          </div>

          {/* Row 3: BLE ID, Tracker DASS Account, Cancel & Save */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <label htmlFor="ble-id-input" className={labelClass}>
                BLE ID
              </label>
              <input
                id="ble-id-input"
                type="text"
                value={bleId}
                onChange={(e) => setBleId(e.target.value)}
                placeholder="Enter BLE ID"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="dass-account-select" className={labelClass}>
                Tracker DASS Account <span className="text-red-500">*</span>
              </label>
              <select
                id="dass-account-select"
                required
                value={dassAccount}
                onChange={(e) => setDassAccount(e.target.value)}
                className={selectClass}
              >
                <option value="">Select</option>
                {DASS_ACCOUNTS.map((acc) => (
                  <option key={acc} value={acc}>
                    {acc}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 flex items-center justify-start lg:justify-end gap-3 pt-2 lg:pt-0">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-slate-100 dark:bg-[#122e50] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#183d6a] text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Save</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
