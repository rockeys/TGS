import React, { useState } from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import { TrackerType } from '../types';
import { Cpu, X, Check, BatteryCharging, Radio, Wrench, ShieldCheck } from 'lucide-react';

interface NewTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTrackerCreated?: (trackerUid: string, trackerId: string) => void;
}

export const NewTrackerModal: React.FC<NewTrackerModalProps> = ({ isOpen, onClose, onTrackerCreated }) => {
  const { addTracker } = useTraceability();

  const [trackerType, setTrackerType] = useState<TrackerType>('BLE 5.2 Tag');
  const [trackerUid, setTrackerUid] = useState<string>(() => `BLE-${Math.floor(1000 + Math.random() * 9000)}`);
  const [macAddress, setMacAddress] = useState<string>('C4:7F:51:');
  const [batteryLevel, setBatteryLevel] = useState<number>(100);
  const [pingIntervalSec, setPingIntervalSec] = useState<number>(15);
  const [firmwareVersion, setFirmwareVersion] = useState<string>('v2.4.2');
  const [signalRssi, setSignalRssi] = useState<number>(-55);

  if (!isOpen) return null;

  const handleTypeChange = (newType: TrackerType) => {
    setTrackerType(newType);
    const randNum = Math.floor(1000 + Math.random() * 9000);
    if (newType === 'BLE 5.2 Tag') {
      setTrackerUid(`BLE-${randNum}`);
      setMacAddress(`C4:7F:51:${Math.floor(10 + Math.random() * 89)}:${Math.floor(10 + Math.random() * 89)}:01`);
      setPingIntervalSec(15);
    } else if (newType === 'LoRaWAN Long-Range') {
      setTrackerUid(`LORA-${randNum}`);
      setMacAddress(`F8:A2:33:${Math.floor(10 + Math.random() * 89)}:${Math.floor(10 + Math.random() * 89)}:E0`);
      setPingIntervalSec(60);
    } else {
      setTrackerUid(`GPS-${randNum}`);
      setMacAddress(`86:21:44:${Math.floor(10 + Math.random() * 89)}:${Math.floor(10 + Math.random() * 89)}:55`);
      setPingIntervalSec(120);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackerUid.trim()) return;

    const newDevice = addTracker({
      trackerUid: trackerUid.trim().toUpperCase(),
      trackerType,
      macAddress: macAddress.trim(),
      batteryLevel,
      signalRssi,
      firmwareVersion,
      pingIntervalSec,
      status: batteryLevel < 20 ? 'low_battery' : 'standby',
      temperature: 28.5,
    });

    if (onTrackerCreated) {
      onTrackerCreated(newDevice.trackerUid, newDevice.id);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#061528]/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-xl max-w-lg w-full p-6 text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base">Register New Tracker Device</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Provision a hardware tag for RTLS material pairing
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          {/* Tracker Protocol Type */}
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300">
              Hardware Technology / Protocol
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1.5">
              {(
                [
                  'BLE 5.2 Tag',
                  'LoRaWAN Long-Range',
                  'Cellular 4G/GPS',
                ] as TrackerType[]
              ).map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => handleTypeChange(type)}
                  className={`p-2 cursor-pointer rounded-lg text-left border transition ${
                    trackerType === type
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="font-medium truncate">{type}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Tracker UID */}
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Tracker UID / Hardware ID *
              </label>
              <input
                type="text"
                required
                value={trackerUid}
                onChange={(e) => setTrackerUid(e.target.value)}
                placeholder="e.g. BLE-9912"
                className="mt-1 w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-sm uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            {/* MAC Address / Hardware EUI */}
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                MAC / EUI-64 Address
              </label>
              <input
                type="text"
                value={macAddress}
                onChange={(e) => setMacAddress(e.target.value)}
                placeholder="C4:7F:51:AA:BB:CC"
                className="mt-1 w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Battery Level */}
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Battery Level</span>
                <span className="font-mono text-blue-600 dark:text-blue-400">{batteryLevel}%</span>
              </label>
              <input
                type="range"
                min="10"
                max="100"
                value={batteryLevel}
                onChange={(e) => setBatteryLevel(Number(e.target.value))}
                className="mt-2 w-full accent-blue-600"
              />
            </div>

            {/* Beacon Ping Interval */}
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Ping Frequency
              </label>
              <select
                value={pingIntervalSec}
                onChange={(e) => setPingIntervalSec(Number(e.target.value))}
                className="mt-1 w-full px-2.5 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              >
                <option value={5}>5 seconds (Fast Precision)</option>
                <option value={15}>15 seconds (Standard CRM)</option>
                <option value={30}>30 seconds (Normal)</option>
                <option value={60}>60 seconds (Long-life)</option>
                <option value={300}>5 minutes (Storage Yard)</option>
              </select>
            </div>

            {/* Firmware */}
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Firmware Version
              </label>
              <input
                type="text"
                value={firmwareVersion}
                onChange={(e) => setFirmwareVersion(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-xs"
              />
            </div>
          </div>

          {/* Quick Specifications Banner */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-800 text-[11px] space-y-1">
            <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Rugged Industrial IP68 Enclosure</span>
            </div>
            <p className="text-slate-500 dark:text-slate-400">
              Safe for high-magnetic rolling mills, annealing furnaces (up to 85°C), and open storage yards.
            </p>
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded text-slate-600 cursor-pointer dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 cursor-pointer text-white rounded font-semibold shadow-xs flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Register & Make Available</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
