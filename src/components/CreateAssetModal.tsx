import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import { NewTrackerModal } from './NewTrackerModal';
import {
  X,
  Check,
  ArrowLeft,
  ArrowRight,
  Cpu,
  Plus,
  Upload,
  Image as ImageIcon,
  Trash2,
  AlertCircle,
  Loader2,
  CheckCircle2,
  QrCode,
  PackageCheck,
} from 'lucide-react';

interface CreateAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ItemCategory = 'PO' | 'BO';
type OnboardingStep = 1 | 2 | 3 | 4;
type TagIdMethod = 'inventory' | 'scan' | 'manual';

interface SapLookupData {
  materialDescription: string;
  uidName: string;
  sapUid: string;
  requiredQty: number;
  wbsDescription: string;
}

const DEFAULT_AVAILABLE_TAGS = [
  'BLE-TAG-000101',
  'BLE-TAG-000102',
  'BLE-TAG-000103',
  'BLE-TAG-000104',
];

const STEPS: { num: OnboardingStep; label: string; title: string }[] = [
  { num: 1, label: 'Tag', title: 'BLE Tag Identification' },
  { num: 2, label: 'Material', title: 'Material Details' },
  { num: 3, label: 'Image', title: 'Material Image' },
  { num: 4, label: 'Review', title: 'Review and Submit' },
];

function simulateSapLookup(prodNumber: string, category: ItemCategory): SapLookupData {
  if (prodNumber === '67484940') {
    return {
      materialDescription: 'Manufacturing Assembly Material',
      uidName: 'Production UID - Assembly',
      sapUid: 'UID-100245',
      requiredQty: 250,
      wbsDescription: 'Plant Expansion / Manufacturing Operations',
    };
  }

  const catalog: SapLookupData[] = [
    {
      materialDescription: 'Manufacturing Assembly Material',
      uidName: category === 'PO' ? 'Production UID - Assembly' : 'Bought-Out UID - Assembly',
      sapUid: `UID-10${prodNumber.slice(-4)}`,
      requiredQty: 250,
      wbsDescription: 'Plant Expansion / Manufacturing Operations',
    },
    {
      materialDescription: 'Cold Rolled Steel Coil CRCA-340',
      uidName: category === 'PO' ? 'Production UID - Rolling Mill' : 'Bought-Out UID - Coil Stock',
      sapUid: `UID-20${prodNumber.slice(-4)}`,
      requiredQty: 180,
      wbsDescription: 'CRM Line 2 / Flat Products Dispatch',
    },
    {
      materialDescription: 'Structural Heavy Steel Plate IS2062',
      uidName: category === 'PO' ? 'Production UID - Heavy Plate' : 'Bought-Out UID - Structural',
      sapUid: `UID-30${prodNumber.slice(-4)}`,
      requiredQty: 120,
      wbsDescription: 'Yard Expansion / Heavy Structural Bay',
    },
    {
      materialDescription: 'Alloy Steel Billet Grade EN-19',
      uidName: category === 'PO' ? 'Production UID - Forging' : 'Bought-Out UID - Alloy Stock',
      sapUid: `UID-40${prodNumber.slice(-4)}`,
      requiredQty: 300,
      wbsDescription: 'Steel Melting Shop / Continuous Casting',
    },
  ];

  const seed = prodNumber.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return catalog[seed % catalog.length];
}

export const CreateAssetModal: React.FC<CreateAssetModalProps> = ({ isOpen, onClose }) => {
  const { areas, zones, trackers, addAsset } = useTraceability();
  const [isInnerTrackerModalOpen, setIsInnerTrackerModalOpen] = useState(false);

  // Wizard State
  const [itemCategory, setItemCategory] = useState<ItemCategory>('PO');
  const [currentStep, setCurrentStep] = useState<OnboardingStep>(1);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Step 1: BLE Tag Identification
  const [tagMethod, setTagMethod] = useState<TagIdMethod>('inventory');
  const [selectedTagId, setSelectedTagId] = useState<string>('');
  const [manualTagId, setManualTagId] = useState<string>('');

  // Step 2: Material Details + SAP Lookup
  const [productionNumber, setProductionNumber] = useState<string>('');
  const [isFetchingSap, setIsFetchingSap] = useState<boolean>(false);
  const [sapData, setSapData] = useState<SapLookupData | null>(null);
  const [sapFetchedForNumber, setSapFetchedForNumber] = useState<string>('');
  const [actualQty, setActualQty] = useState<string>('');
  const [serialNo, setSerialNo] = useState<string>('');

  // Step 3: Material Image
  const [imageName, setImageName] = useState<string>('');
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Reset form every time modal opens
  useEffect(() => {
    if (isOpen) {
      setItemCategory('PO');
      setCurrentStep(1);
      setErrorMessage(null);
      setTagMethod('inventory');
      setSelectedTagId('');
      setManualTagId('');
      setProductionNumber('');
      setIsFetchingSap(false);
      setSapData(null);
      setSapFetchedForNumber('');
      setActualQty('');
      setSerialNo('');
      setImageName('');
      setImagePreviewUrl('');
    }
  }, [isOpen]);

  // Combine standard BLE-TAG-000101..000104 inventory with unassigned fleet trackers
  const availableTagOptions = useMemo(() => {
    const fleetTags = trackers
      .filter((t) => !t.assignedAssetId)
      .map((t) => ({
        uid: t.trackerUid,
        trackerId: t.id,
        label: t.trackerUid,
      }));

    const existingUids = new Set(fleetTags.map((t) => t.uid));
    const defaults = DEFAULT_AVAILABLE_TAGS.filter((uid) => !existingUids.has(uid)).map((uid) => ({
      uid,
      trackerId: undefined as string | undefined,
      label: uid,
    }));

    return [...defaults, ...fleetTags];
  }, [trackers]);

  if (!isOpen) return null;

  const activeBleTagId =
    tagMethod === 'inventory' ? selectedTagId.trim() : manualTagId.trim().toUpperCase();

  const numberFieldLabel = itemCategory === 'PO' ? 'Production Number' : 'BO Number';

  const handleCategorySwitch = (nextCategory: ItemCategory) => {
    if (nextCategory === itemCategory) return;
    setItemCategory(nextCategory);
    setErrorMessage(null);
    // Clear SAP lookup so details match the chosen item type
    setSapData(null);
    setSapFetchedForNumber('');
  };

  const handleTrackerCreated = (newTrackerUid: string) => {
    setTagMethod('inventory');
    setSelectedTagId(newTrackerUid);
    setErrorMessage(null);
  };

  const handleFetchFromSap = () => {
    setErrorMessage(null);
    const trimmed = productionNumber.trim();
    if (!/^\d{8}$/.test(trimmed)) {
      setSapData(null);
      setSapFetchedForNumber('');
      setErrorMessage(`${numberFieldLabel} must be exactly 8 numeric digits.`);
      return;
    }

    setIsFetchingSap(true);
    setTimeout(() => {
      const result = simulateSapLookup(trimmed, itemCategory);
      setSapData(result);
      setSapFetchedForNumber(trimmed);
      setIsFetchingSap(false);
    }, 350);
  };

  const handleProductionNumberChange = (val: string) => {
    const digitsOnly = val.replace(/\D/g, '').slice(0, 8);
    setProductionNumber(digitsOnly);
    setErrorMessage(null);
    if (digitsOnly !== sapFetchedForNumber) {
      setSapData(null);
      setSapFetchedForNumber('');
    }
  };

  const handleSerialNoChange = (val: string) => {
    const digitsOnly = val.replace(/\D/g, '').slice(0, 4);
    setSerialNo(digitsOnly);
    setErrorMessage(null);
  };

  const handleImageFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please upload a valid image file (PNG, JPG, WEBP).');
      return;
    }
    setErrorMessage(null);
    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleContinue = () => {
    setErrorMessage(null);

    if (currentStep === 1) {
      if (!activeBleTagId) {
        setErrorMessage(
          tagMethod === 'inventory'
            ? 'Please select an available BLE Tag ID to continue.'
            : 'Please enter or scan a valid BLE Tag ID to continue.'
        );
        return;
      }
      setCurrentStep(2);
      return;
    }

    if (currentStep === 2) {
      const trimmedProd = productionNumber.trim();
      if (!/^\d{8}$/.test(trimmedProd)) {
        setErrorMessage(`${numberFieldLabel} must be exactly 8 numeric digits.`);
        return;
      }
      if (!sapData || sapFetchedForNumber !== trimmedProd) {
        setErrorMessage(`Please click "Fetch from SAP" to retrieve material details before continuing.`);
        return;
      }
      const qtyNum = Number(actualQty);
      if (!actualQty.trim() || Number.isNaN(qtyNum) || qtyNum <= 0) {
        setErrorMessage('Please enter a valid Actual Qty greater than 0.');
        return;
      }
      if (serialNo.trim() && !/^\d{1,4}$/.test(serialNo.trim())) {
        setErrorMessage('Serial No must be numeric and up to 4 digits.');
        return;
      }
      setCurrentStep(3);
      return;
    }

    if (currentStep === 3) {
      setCurrentStep(4);
    }
  };

  const handleBack = () => {
    setErrorMessage(null);
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as OnboardingStep);
    }
  };

  const handleSubmit = () => {
    if (!sapData || !activeBleTagId) return;

    const matchedTracker = trackers.find(
      (t) => t.trackerUid.toUpperCase() === activeBleTagId.toUpperCase()
    );
    const defaultArea = areas.find((a) => a.areaCode === 'Area C') || areas[0];
    const defaultZone =
      zones.find((z) => z.areaId === defaultArea.id) || zones[0];

    const posX = defaultZone ? defaultZone.bounds.x + defaultZone.bounds.width / 2 : 50;
    const posY = defaultZone ? defaultZone.bounds.y + defaultZone.bounds.height / 2 : 50;

    addAsset({
      uid: sapData.sapUid,
      name: sapData.materialDescription,
      materialType: 'Cold Rolled Coil (CRCA)',
      productionOrder: `${itemCategory}-${productionNumber.trim()}`,
      umc: sapData.sapUid,
      serialNo: serialNo.trim() || 'Not entered',
      batchNumber: `BATCH-${productionNumber.slice(-4)}`,
      quantity: `${actualQty} Nos`,
      weightMt: Number((Number(actualQty) * 0.45).toFixed(1)),
      dimensions: 'Standard Industrial Pack',
      areaId: defaultArea.id,
      areaCode: defaultArea.areaCode,
      zoneId: defaultZone ? defaultZone.id : 'zone-c-3',
      zoneCode: defaultZone ? defaultZone.zoneCode : 'Zone 3',
      bleTagId: activeBleTagId,
      trackerId: matchedTracker?.id,
      trackerUid: activeBleTagId,
      tagStatus: 'active_tag',
      position: {
        x: Math.min(92, Math.max(15, posX + (Math.random() - 0.5) * 4)),
        y: Math.min(90, Math.max(20, posY + (Math.random() - 0.5) * 4)),
      },
      temperature: 29.0,
      dwellTimeHours: 0,
      statusNotes: `Onboarded via ${itemCategory} Item workflow (${sapData.wbsDescription})`,
      orderCategory: itemCategory,
      uidName: sapData.uidName,
      wbsDescription: sapData.wbsDescription,
      requiredQty: sapData.requiredQty,
      actualQty: Number(actualQty),
      imageName: imageName || undefined,
      imageUrl: imagePreviewUrl || undefined,
    });

    onClose();
  };

  const inputClass =
    'mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] text-slate-900 dark:text-white text-xs placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition';

  const readOnlyInputClass =
    'mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-[#173e6b] bg-slate-100/90 dark:bg-[#091b30] text-slate-800 dark:text-slate-200 text-xs font-medium cursor-default focus:outline-none';

  const selectClass =
    'mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition cursor-pointer';

  const labelClass = 'block text-xs font-semibold text-slate-700 dark:text-slate-200';

  return (
    <>
      <div className="fixed inset-0 z-50 bg-[#061528]/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white dark:bg-[#0c2444] rounded-2xl max-w-2xl w-full text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-[#173e6b] overflow-hidden my-6 flex flex-col max-h-[92vh]">
          {/* Header */}
          <div className="px-6 py-4 bg-slate-50/90 dark:bg-[#0a1e36] border-b border-slate-200 dark:border-[#173e6b] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
                <PackageCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-base text-slate-900 dark:text-white leading-tight">
                  New Material Onboarding
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Attach and associate a BLE Tag with a material
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/70 text-[11px] font-bold text-blue-700 dark:text-blue-300 font-mono">
                Step {currentStep} of 4
              </span>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-200/60 dark:hover:bg-white/10 transition cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="p-6 space-y-5 overflow-y-auto">
            {/* PO Item / BO Item Toggle */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleCategorySwitch('PO')}
                className={`py-2.5 px-4 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                  itemCategory === 'PO'
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-600/20 text-blue-700 dark:text-blue-300 shadow-xs ring-1 ring-blue-500/30'
                    : 'border-slate-200 dark:border-[#173e6b] bg-slate-50/70 dark:bg-[#091b30] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-[#1e4c80]'
                }`}
              >
                PO Item
              </button>

              <button
                type="button"
                onClick={() => handleCategorySwitch('BO')}
                className={`py-2.5 px-4 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                  itemCategory === 'BO'
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-600/20 text-blue-700 dark:text-blue-300 shadow-xs ring-1 ring-blue-500/30'
                    : 'border-slate-200 dark:border-[#173e6b] bg-slate-50/70 dark:bg-[#091b30] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-[#1e4c80]'
                }`}
              >
                BO Item
              </button>
            </div>

            {/* Enhanced 4-Step Connected Stepper */}
            <div className="px-1 pt-1">
              <div className="flex items-center justify-between">
                {STEPS.map((step, index) => {
                  const isCompleted = currentStep > step.num;
                  const isActive = currentStep === step.num;
                  const canJumpBack = isCompleted;

                  return (
                    <React.Fragment key={step.num}>
                      <button
                        type="button"
                        disabled={!canJumpBack}
                        onClick={() => {
                          if (canJumpBack) {
                            setErrorMessage(null);
                            setCurrentStep(step.num);
                          }
                        }}
                        className={`flex items-center gap-2 group ${
                          canJumpBack ? 'cursor-pointer' : 'cursor-default'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all shrink-0 ${
                            isCompleted
                              ? 'bg-emerald-600 text-white shadow-xs group-hover:bg-emerald-500'
                              : isActive
                              ? 'bg-blue-600 text-white ring-4 ring-blue-500/25 shadow-xs'
                              : 'bg-slate-100 dark:bg-[#091b30] border border-slate-300 dark:border-[#1e4c80] text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : step.num}
                        </div>
                        <span
                          className={`text-xs font-semibold transition-colors ${
                            isActive
                              ? 'text-blue-700 dark:text-blue-300 font-bold'
                              : isCompleted
                              ? 'text-emerald-700 dark:text-emerald-400 group-hover:underline'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {step.label}
                        </span>
                      </button>

                      {index < STEPS.length - 1 && (
                        <div className="flex-1 mx-2 sm:mx-3 h-[2px] rounded-full bg-slate-200 dark:bg-[#173e6b] overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              currentStep > step.num ? 'w-full bg-emerald-500' : 'w-0'
                            }`}
                          />
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* Contextual Item Info Banner */}
            <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#091b30] border border-slate-200/90 dark:border-[#173e6b] text-xs text-slate-600 dark:text-slate-300">
              {itemCategory === 'PO'
                ? 'PO Item: identified by an 8-digit numeric Production Number. SAP provides material and UID details.'
                : 'BO Item: identified by an 8-digit numeric BO Number. SAP provides material and UID details.'}
            </div>

            {/* Step Content Card */}
            <div className="rounded-xl border border-slate-200 dark:border-[#173e6b] bg-slate-50/40 dark:bg-[#0a1e36]/80 p-5 space-y-4">
              {/* STEP 1: BLE TAG IDENTIFICATION */}
              {currentStep === 1 && (
                <>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    1. BLE Tag Identification
                  </h3>

                  <div className="px-3.5 py-2.5 rounded-lg bg-blue-50/70 dark:bg-[#0e2746]/80 border border-blue-200/70 dark:border-[#1e4c80] text-xs text-slate-700 dark:text-slate-300">
                    Attach the physical BLE Tag to the material using a cable tie or adhesive paste.
                  </div>

                  <div>
                    <label htmlFor="tag-id-method" className={labelClass}>
                      Tag identification method <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="tag-id-method"
                      value={tagMethod}
                      onChange={(e) => {
                        setTagMethod(e.target.value as TagIdMethod);
                        setErrorMessage(null);
                      }}
                      className={selectClass}
                    >
                      <option value="inventory">Select Tag ID from available inventory</option>
                      <option value="scan">Scan QR / Barcode</option>
                      <option value="manual">Enter BLE Tag ID manually</option>
                    </select>
                  </div>

                  {tagMethod === 'inventory' && (
                    <div>
                      <div className="flex items-center justify-between">
                        <label htmlFor="available-tag-id" className={labelClass}>
                          Available Tag ID <span className="text-red-500">*</span>
                        </label>
                        <button
                          type="button"
                          id="btn-create-tracker-from-asset"
                          onClick={() => setIsInnerTrackerModalOpen(true)}
                          className="text-[11px] text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Register New Tracker</span>
                        </button>
                      </div>
                      <select
                        id="available-tag-id"
                        value={selectedTagId}
                        onChange={(e) => {
                          setSelectedTagId(e.target.value);
                          setErrorMessage(null);
                        }}
                        className={selectClass}
                      >
                        <option value="">Select available tag</option>
                        {availableTagOptions.map((tag) => (
                          <option key={tag.uid} value={tag.uid}>
                            {tag.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {tagMethod === 'scan' && (
                    <div>
                      <label htmlFor="scan-tag-id" className={labelClass}>
                        Scanned BLE Tag ID <span className="text-red-500">*</span>
                      </label>
                      <div className="mt-1.5 flex gap-2">
                        <input
                          id="scan-tag-id"
                          type="text"
                          value={manualTagId}
                          onChange={(e) => {
                            setManualTagId(e.target.value);
                            setErrorMessage(null);
                          }}
                          placeholder="Scan QR / barcode or click Simulate Scan"
                          className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] text-slate-900 dark:text-white font-mono text-xs uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const sample = availableTagOptions[0]?.uid || 'BLE-TAG-000101';
                            setManualTagId(sample);
                            setErrorMessage(null);
                          }}
                          className="px-3.5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 transition cursor-pointer"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>Simulate Scan</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {tagMethod === 'manual' && (
                    <div>
                      <label htmlFor="manual-tag-id" className={labelClass}>
                        BLE Tag ID <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="manual-tag-id"
                        type="text"
                        value={manualTagId}
                        onChange={(e) => {
                          setManualTagId(e.target.value);
                          setErrorMessage(null);
                        }}
                        placeholder="e.g. BLE-TAG-000105"
                        className={`${inputClass} font-mono uppercase`}
                      />
                    </div>
                  )}
                </>
              )}

              {/* STEP 2: MATERIAL DETAILS */}
              {currentStep === 2 && (
                <>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    2. Material Details
                  </h3>

                  {/* Production Number + Fetch from SAP */}
                  <div>
                    <label htmlFor="production-number-input" className={labelClass}>
                      {numberFieldLabel} <span className="text-red-500">*</span>
                    </label>
                    <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                      <div>
                        <input
                          id="production-number-input"
                          type="text"
                          inputMode="numeric"
                          maxLength={8}
                          value={productionNumber}
                          onChange={(e) => handleProductionNumberChange(e.target.value)}
                          placeholder="e.g. 67484940"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] text-slate-900 dark:text-white font-mono text-xs placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition"
                        />
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          Exactly 8 numeric digits required.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleFetchFromSap}
                        disabled={isFetchingSap}
                        className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-bold shadow-xs flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        {isFetchingSap ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Fetching from SAP...</span>
                          </>
                        ) : (
                          <span>Fetch from SAP</span>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* SAP Lookup Result Section */}
                  {sapData && (
                    <div className="space-y-3.5 pt-1">
                      <div className="px-3.5 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-700 dark:text-emerald-300 font-medium flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>SAP lookup successful (simulated). Confirm the returned details.</span>
                      </div>

                      <div className="pt-1 space-y-3">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white tracking-tight">
                          SAP Material Information
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>Material Description</label>
                            <input
                              type="text"
                              readOnly
                              value={sapData.materialDescription}
                              className={readOnlyInputClass}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>UID Name</label>
                            <input
                              type="text"
                              readOnly
                              value={sapData.uidName}
                              className={readOnlyInputClass}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>SAP UID</label>
                            <input
                              type="text"
                              readOnly
                              value={sapData.sapUid}
                              className={`${readOnlyInputClass} font-mono`}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>Required Qty</label>
                            <input
                              type="text"
                              readOnly
                              value={String(sapData.requiredQty)}
                              className={`${readOnlyInputClass} font-mono`}
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelClass}>WBS Description</label>
                          <input
                            type="text"
                            readOnly
                            value={sapData.wbsDescription}
                            className={readOnlyInputClass}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Actual Qty & Serial No */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label htmlFor="actual-qty-input" className={labelClass}>
                        Actual Qty <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="actual-qty-input"
                        type="number"
                        min={1}
                        value={actualQty}
                        onChange={(e) => {
                          setActualQty(e.target.value);
                          setErrorMessage(null);
                        }}
                        placeholder="Enter quantity"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="serial-no-input" className={labelClass}>
                        Serial No (Optional)
                      </label>
                      <input
                        id="serial-no-input"
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={serialNo}
                        onChange={(e) => handleSerialNoChange(e.target.value)}
                        placeholder="Up to 4 digits"
                        className={`${inputClass} font-mono`}
                      />
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        Numeric, maximum 4 digits.
                      </p>
                    </div>
                  </div>
                </>
              )}

              {/* STEP 3: MATERIAL IMAGE */}
              {currentStep === 3 && (
                <>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    3. Material Image
                  </h3>

                  <div className="px-3.5 py-2.5 rounded-lg bg-blue-50/70 dark:bg-[#0e2746]/80 border border-blue-200/70 dark:border-[#1e4c80] text-xs text-slate-700 dark:text-slate-300">
                    Upload or capture a clear photo showing the material and attached BLE Tag ({activeBleTagId}).
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageFile(e.target.files?.[0])}
                    className="hidden"
                  />

                  {!imagePreviewUrl ? (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragOver(true);
                      }}
                      onDragLeave={() => setIsDragOver(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragOver(false);
                        handleImageFile(e.dataTransfer.files?.[0]);
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                        isDragOver
                          ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40'
                          : 'border-slate-300 dark:border-[#1e4c80] bg-white/70 dark:bg-[#0e2746]/50 hover:border-blue-500 dark:hover:border-blue-400'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-3">
                        <Upload className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        Click to upload or drag &amp; drop material photo
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        PNG, JPG, or WEBP (Optional verification image)
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-slate-200 dark:border-[#1e4c80] bg-white dark:bg-[#0e2746] p-4 flex flex-col sm:flex-row items-center gap-4">
                      <img
                        src={imagePreviewUrl}
                        alt={imageName}
                        className="w-28 h-24 object-cover rounded-lg border border-slate-200 dark:border-[#173e6b] bg-slate-100 dark:bg-[#091b30] shrink-0"
                      />
                      <div className="flex-1 min-w-0 text-center sm:text-left">
                        <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs font-bold text-slate-900 dark:text-white truncate">
                          <ImageIcon className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span className="truncate">{imageName}</span>
                        </div>
                        <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-medium">
                          Image ready for onboarding submission
                        </p>
                        <div className="flex items-center justify-center sm:justify-start gap-2 mt-3">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#1e4c80] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#122e50] text-[11px] font-semibold transition cursor-pointer"
                          >
                            Replace Image
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setImageName('');
                              setImagePreviewUrl('');
                              if (fileInputRef.current) fileInputRef.current.value = '';
                            }}
                            className="px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* STEP 4: REVIEW AND SUBMIT */}
              {currentStep === 4 && sapData && (
                <>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    4. Review and Submit
                  </h3>

                  <div className="px-3.5 py-2.5 rounded-lg bg-blue-50/70 dark:bg-[#0e2746]/80 border border-blue-200/70 dark:border-[#1e4c80] text-xs text-slate-700 dark:text-slate-300">
                    Verify the details. The tag will be assigned only after successful submission.
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-[#173e6b] bg-white dark:bg-[#0e2746]/70 divide-y divide-slate-100 dark:divide-[#173e6b] text-xs">
                    {[
                      { label: 'Material Type', value: itemCategory },
                      { label: 'BLE Tag ID', value: activeBleTagId, mono: true },
                      { label: numberFieldLabel, value: productionNumber, mono: true },
                      { label: 'Material Description', value: sapData.materialDescription },
                      { label: 'UID', value: sapData.sapUid, mono: true },
                      { label: 'UID Name', value: sapData.uidName },
                      { label: 'WBS Description', value: sapData.wbsDescription },
                      { label: 'Required Qty', value: String(sapData.requiredQty), mono: true },
                      { label: 'Actual Qty', value: String(actualQty), mono: true },
                      { label: 'Serial No', value: serialNo.trim() || 'Not entered', mono: Boolean(serialNo.trim()) },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="px-4 py-2.5 flex items-center justify-between gap-4"
                      >
                        <span className="text-slate-500 dark:text-slate-400 font-medium">
                          {row.label}
                        </span>
                        <span
                          className={`text-slate-900 dark:text-white font-bold text-right ${
                            row.mono ? 'font-mono' : ''
                          }`}
                        >
                          {row.value}
                        </span>
                      </div>
                    ))}

                    <div className="px-4 py-2.5 flex items-center justify-between gap-4">
                      <span className="text-slate-500 dark:text-slate-400 font-medium">Image</span>
                      <div className="flex items-center gap-2">
                        {imagePreviewUrl && (
                          <img
                            src={imagePreviewUrl}
                            alt={imageName}
                            className="w-7 h-7 rounded object-cover border border-slate-200 dark:border-[#1e4c80]"
                          />
                        )}
                        <span className="text-slate-900 dark:text-white font-bold text-right">
                          {imageName || 'Not uploaded'}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Step Card Footer Actions */}
              <div className="pt-3 border-t border-slate-200 dark:border-[#173e6b] flex items-center justify-between gap-3">
                {currentStep === 1 ? (
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#122e50] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#183d6a] text-xs font-semibold transition cursor-pointer"
                  >
                    Cancel
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#1e4c80] bg-white dark:bg-[#122e50] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#183d6a] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                )}

                {currentStep < 4 ? (
                  <button
                    type="button"
                    onClick={handleContinue}
                    className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    id="btn-submit-create-asset"
                    onClick={handleSubmit}
                    className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                  >
                    <Cpu className="w-4 h-4" />
                    <span>Submit &amp; Onboard Tag</span>
                  </button>
                )}
              </div>
            </div>

            {/* Validation Error Banner (matching bottom red alert box in screenshot) */}
            {errorMessage && (
              <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 text-red-700 dark:text-red-300 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Embedded New Tracker Modal for on-the-fly registration */}
      <NewTrackerModal
        isOpen={isInnerTrackerModalOpen}
        onClose={() => setIsInnerTrackerModalOpen(false)}
        onTrackerCreated={handleTrackerCreated}
      />
    </>
  );
};
