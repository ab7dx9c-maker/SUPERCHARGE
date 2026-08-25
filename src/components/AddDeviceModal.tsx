import React, { useState } from 'react';
import { 
  Plus, Bluetooth, Watch, Headphones, Laptop, Smartphone, 
  Check, Sparkles, RefreshCw, ShieldCheck, CheckCircle2
} from 'lucide-react';
import { DeviceCategory, DeviceBattery } from '../types';
import { playPlugInSound } from '../utils/audio';

interface AddDeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddDevice: (device: DeviceBattery) => void;
  existingDeviceIds: string[];
  themeMode?: 'dark' | 'light';
}

interface PresetDeviceOption {
  id: string;
  name: string;
  category: DeviceCategory;
  brand: string;
  model: string;
  defaultLevel: number;
  wattage: number;
  badge?: string;
  note: string;
}

const PRESET_DEVICES: PresetDeviceOption[] = [
  {
    id: 'honor_watch_gs3',
    name: 'Honor Watch GS 3 (Titanium Edition)',
    category: 'watch',
    brand: 'Honor',
    model: 'GS 3 Watchmaker Approved Edition',
    defaultLevel: 84,
    wattage: 5.0,
    badge: 'Honor & Watchmakers Approved',
    note: 'Mutual approval partner watch with 14-day battery & fast charging puck.',
  },
  {
    id: 'honor_watch_4_pro',
    name: 'Honor Watch 4 Pro (eSIM Master)',
    category: 'watch',
    brand: 'Honor',
    model: 'Honor Watch 4 Pro Dual Engine',
    defaultLevel: 92,
    wattage: 5.0,
    badge: 'Honor Official',
    note: 'Premium stainless steel case, wireless charging recognition.',
  },
  {
    id: 'ultrabook_pro_14',
    name: 'UltraBook Pro 14 (65W USB-C)',
    category: 'laptop',
    brand: 'Pro Laptop',
    model: 'UltraBook Pro 14 Gen 12',
    defaultLevel: 78,
    wattage: 65.0,
    badge: 'USB-C PD 3.1',
    note: 'RapidCharge 65W USB-C PD & 80% battery health conservation mode.',
  },
  {
    id: 'creator_pro_16',
    name: 'Creator Studio Pro 16 (100W PD)',
    category: 'laptop',
    brand: 'Pro Laptop',
    model: 'Creator Studio Pro 16 Intel Core Ultra',
    defaultLevel: 65,
    wattage: 100.0,
    badge: 'Thunderbolt PD',
    note: 'Dual Thunderbolt 4 USB-C fast charging support.',
  },
  {
    id: 'honor_earbuds_3_pro',
    name: 'Honor Earbuds 3 Pro (Coaxial Dual Driver)',
    category: 'earbuds_left',
    brand: 'Honor',
    model: 'Earbuds 3 Pro ANC 5C Fast Charge',
    defaultLevel: 95,
    wattage: 2.5,
    badge: 'Honor Audio',
    note: '5-minute charge gives 2 hours playback.',
  },
  {
    id: 'galaxy_watch_6',
    name: 'Samsung Galaxy Watch 6 Classic',
    category: 'watch',
    brand: 'Samsung',
    model: 'Galaxy Watch 6 WPC Qi',
    defaultLevel: 70,
    wattage: 10.0,
    badge: 'WearOS Partner',
    note: 'Fast wireless charging with rotating bezel.',
  },
];

export const AddDeviceModal: React.FC<AddDeviceModalProps> = ({
  isOpen,
  onClose,
  onAddDevice,
  existingDeviceIds,
  themeMode = 'dark',
}) => {
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [customName, setCustomName] = useState<string>('');
  const [customCategory, setCustomCategory] = useState<DeviceCategory>('watch');
  const [customBrand, setCustomBrand] = useState<string>('Honor');
  const [customLevel, setCustomLevel] = useState<number>(85);
  const [customWattage, setCustomWattage] = useState<number>(5);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleScanSimulation = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
    }, 1200);
  };

  const handleSelectPreset = (preset: PresetDeviceOption) => {
    const newDevice: DeviceBattery = {
      id: preset.category === 'laptop' ? 'laptop' : preset.category === 'watch' ? 'watch' : `${preset.category}_${Date.now()}`,
      name: preset.name,
      category: preset.category,
      level: preset.defaultLevel,
      isCharging: true,
      chargingRate: preset.category === 'laptop' ? 1.5 : 1.0,
      wattage: preset.wattage,
      healthPercentage: 99,
      temperatureC: preset.category === 'laptop' ? 33.5 : 27.5,
      timeRemainingMins: Math.round((100 - preset.defaultLevel) * 0.8),
      iconType: preset.category === 'laptop' ? 'laptop' : preset.category === 'watch' ? 'watch' : 'earbuds_l',
      brand: preset.brand,
      model: preset.model,
      chargerType: preset.category === 'laptop' ? `${preset.wattage}W USB-C PD` : 'Wireless Charging Cradle',
      customAlertThresholds: [20, 50, 80, 100],
      location: {
        lat: 37.7749 + (Math.random() - 0.5) * 0.002,
        lng: -122.4194 + (Math.random() - 0.5) * 0.002,
        placeName: preset.category === 'laptop' ? 'Workstation Dock' : 'Charging Pad',
        city: 'San Francisco, CA',
        lastSeenTime: 'Just now',
        rssi: -40 - Math.floor(Math.random() * 15),
        distanceMeters: Number((1.0 + Math.random() * 2.5).toFixed(1)),
        status: 'connected',
        batteryLevelAtLocation: preset.defaultLevel,
      },
    };

    onAddDevice(newDevice);
    playPlugInSound();
    setJustAddedId(preset.id);
    setTimeout(() => {
      setJustAddedId(null);
      onClose();
    }, 600);
  };

  const handleAddCustom = () => {
    if (!customName.trim()) return;
    const devId = customCategory === 'laptop' ? 'laptop' : customCategory === 'watch' ? 'watch' : `${customCategory}_${Date.now()}`;
    const newDevice: DeviceBattery = {
      id: devId,
      name: customName,
      category: customCategory,
      level: customLevel,
      isCharging: true,
      chargingRate: customCategory === 'laptop' ? 1.5 : 1.0,
      wattage: customWattage,
      healthPercentage: 98,
      temperatureC: 28.0,
      timeRemainingMins: Math.round((100 - customLevel) * 0.7),
      iconType: customCategory === 'laptop' ? 'laptop' : customCategory === 'watch' ? 'watch' : 'earbuds_l',
      brand: customBrand,
      model: customName,
      chargerType: customCategory === 'laptop' ? `${customWattage}W USB-C` : 'Qi Wireless Puck',
      customAlertThresholds: [20, 50, 80, 100],
      location: {
        lat: 37.7749 + (Math.random() - 0.5) * 0.002,
        lng: -122.4194 + (Math.random() - 0.5) * 0.002,
        placeName: customCategory === 'laptop' ? 'Workstation' : 'Desk Surface',
        city: 'San Francisco, CA',
        lastSeenTime: 'Just now',
        rssi: -44,
        distanceMeters: 1.8,
        status: 'connected',
        batteryLevelAtLocation: customLevel,
      },
    };

    onAddDevice(newDevice);
    playPlugInSound();
    onClose();
  };

  const isDark = themeMode === 'dark';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className={`relative max-w-xl w-full max-h-[90vh] flex flex-col rounded-3xl p-5 sm:p-6 shadow-2xl border transition-all ${
        isDark 
          ? 'bg-[#101018]/95 border-white/10 text-white' 
          : 'bg-white/95 border-zinc-200 text-zinc-900'
      } backdrop-blur-2xl`}>
        
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md">
              <Bluetooth className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                Pair & Link New Device
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono">
                  BLE 5.3 Ready
                </span>
              </h3>
              <p className="text-xs text-zinc-400 font-light">
                Connect Honor Watches, Lenovo Windows Laptops, Earbuds & Accessories
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
          >
            &times;
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar my-4 space-y-4 pr-1">
          {/* Honor & Watchmakers Partnership Banner */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-blue-950/40 to-slate-900/40 border border-cyan-500/30 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                Honor & Watchmakers Mutual Agreement
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-400/20 text-cyan-200">Certified</span>
              </div>
              <p className="text-[11px] text-zinc-300 leading-relaxed font-light mt-0.5">
                Full official charging recognition approved for Honor Watch GS 3, Watch 4 Pro & MagicWatch telemetry protocols.
              </p>
            </div>
          </div>

          {/* Quick BLE Scanner Trigger */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.03] border border-white/10">
            <div className="flex items-center gap-2.5">
              <RefreshCw className={`w-4 h-4 text-cyan-400 ${isScanning ? 'animate-spin text-emerald-400' : ''}`} />
              <span className="text-xs font-semibold text-zinc-200">
                {isScanning ? 'Scanning nearby Bluetooth charging accessories...' : 'Nearby Recognized Devices'}
              </span>
            </div>
            <button
              onClick={handleScanSimulation}
              disabled={isScanning}
              className="px-3 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-xl text-xs font-semibold transition-colors"
            >
              {isScanning ? 'Scanning...' : 'Rescan BLE'}
            </button>
          </div>

          {/* Preset Recognizable Devices List */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 block">
              Certified Compatible Hardware
            </span>

            <div className="space-y-2">
              {PRESET_DEVICES.map((preset) => (
                <div
                  key={preset.id}
                  className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-cyan-500/40 hover:bg-white/[0.06] transition-all flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-zinc-200">
                      {preset.category === 'laptop' && <Laptop className="w-5 h-5 text-blue-400" />}
                      {preset.category === 'watch' && <Watch className="w-5 h-5 text-emerald-400" />}
                      {preset.category === 'earbuds_left' && <Headphones className="w-5 h-5 text-cyan-400" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{preset.name}</span>
                        {preset.badge && (
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 border border-white/10">
                            {preset.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-400 font-light mt-0.5">
                        {preset.note}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSelectPreset(preset)}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-bold transition-all shadow-md flex items-center gap-1 shrink-0"
                  >
                    {justAddedId === preset.id ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Linked!
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        Link Device
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Custom Accessory Pairing Form */}
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Pair Custom Hardware / Other Brand
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Device Name</label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Honor Watch Magic / Lenovo Yoga"
                  className="w-full bg-[#181824] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Device Type</label>
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value as DeviceCategory)}
                  className="w-full bg-[#181824] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="watch">Smartwatch (Honor / WearOS / Apple)</option>
                  <option value="laptop">Windows Laptop (Lenovo / Dell / ASUS)</option>
                  <option value="earbuds_left">Wireless Earbuds</option>
                  <option value="phone">Smartphone</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Brand</label>
                <input
                  type="text"
                  value={customBrand}
                  onChange={(e) => setCustomBrand(e.target.value)}
                  placeholder="e.g. Honor, Lenovo, Samsung"
                  className="w-full bg-[#181824] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
                  <span>Initial Battery Level</span>
                  <span className="font-mono font-bold text-cyan-400">{customLevel}%</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={customLevel}
                  onChange={(e) => setCustomLevel(Number(e.target.value))}
                  className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>
            </div>

            <button
              onClick={handleAddCustom}
              disabled={!customName.trim()}
              className="w-full py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-zinc-950 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 mt-2"
            >
              <Plus className="w-3.5 h-3.5" />
              Add to Active Fleet
            </button>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
          <span className="text-zinc-400 font-light">
            Linked devices synchronize charging data with widget studio and alert engine.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
