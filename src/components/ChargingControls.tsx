import React from 'react';
import { 
  Zap, 
  BatteryCharging, 
  Sliders, 
  RotateCcw, 
  Sparkles, 
  Power, 
  Gauge,
  Thermometer,
  ShieldCheck,
  CheckCircle2,
  Bell,
  Plus,
  Download,
  Shield
} from 'lucide-react';
import { DeviceBattery, DeviceCategory } from '../types';
import { DeviceIcon } from './DeviceIcons';
import { playPlugInSound } from '../utils/audio';

interface ChargingControlsProps {
  devices: Record<string, DeviceBattery>;
  onUpdateDevice: (id: DeviceCategory, updates: Partial<DeviceBattery>) => void;
  onSetLevel: (id: DeviceCategory, level: number) => void;
  onTriggerThreshold: (id: DeviceCategory, percentage: number) => void;
  onTriggerAll100: () => void;
  simulationSpeed: number;
  onSetSimulationSpeed: (speed: number) => void;
  isSimulating: boolean;
  onToggleSimulation: () => void;
  onOpenAlertsModal: () => void;
  onOpenAddDeviceModal: () => void;
  onOpenApkModal: () => void;
  onOpenSettingsModal: () => void;
  notificationsEnabled: boolean;
  onToggleNotifications: () => void;
}

export const ChargingControls: React.FC<ChargingControlsProps> = ({
  devices,
  onUpdateDevice,
  onSetLevel,
  onTriggerThreshold,
  onTriggerAll100,
  simulationSpeed,
  onSetSimulationSpeed,
  isSimulating,
  onToggleSimulation,
  onOpenAlertsModal,
  onOpenAddDeviceModal,
  onOpenApkModal,
  onOpenSettingsModal,
  notificationsEnabled,
  onToggleNotifications,
}) => {
  const deviceList = Object.values(devices) as DeviceBattery[];

  const handleToggleCharging = (dev: DeviceBattery) => {
    const nextState = !dev.isCharging;
    if (nextState) {
      playPlugInSound();
    }
    const defaultW = dev.category === 'laptop' ? 65 : dev.category === 'phone' ? 20 : dev.category === 'watch' ? 5 : 2.5;
    onUpdateDevice(dev.category, { 
      isCharging: nextState,
      wattage: nextState ? (dev.wattage || defaultW) : 0
    });
  };

  return (
    <div className="bg-[#111116]/90 border border-white/[0.08] rounded-3xl p-5 backdrop-blur-xl shadow-xl text-white space-y-5">
      {/* Header & Global Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <BatteryCharging className="w-4 h-4 text-emerald-400" />
            Device Fleet Charging Station
          </h2>
          <p className="text-xs text-zinc-400 font-light">
            Real-time battery recognition, charge simulation & wattage manager
          </p>
        </div>

        {/* Global Toolbar Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* System Settings & Device Locations & 120Hz Button */}
          <button
            onClick={onOpenSettingsModal}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600/30 to-cyan-500/30 hover:from-blue-600/40 hover:to-cyan-500/40 text-cyan-200 border border-cyan-400/40 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Sliders className="w-3.5 h-3.5 text-cyan-300" />
            <span>Settings & 120Hz</span>
          </button>

          {/* Notifications Master Toggle */}
          <button
            onClick={onToggleNotifications}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 border ${
              notificationsEnabled
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
            }`}
            title="Toggle Notifications"
          >
            <Bell className="w-3.5 h-3.5" />
            {notificationsEnabled ? 'Alerts ON' : 'Alerts OFF'}
          </button>

          {/* Custom Alerts Modal Trigger */}
          <button
            onClick={onOpenAlertsModal}
            className="px-3 py-1.5 rounded-xl bg-[#1d1d2b] hover:bg-[#27273a] text-cyan-300 border border-cyan-500/30 text-xs font-medium transition-all flex items-center gap-1.5"
          >
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            Thresholds (20/50/80/100%)
          </button>

          {/* Add Device Trigger */}
          <button
            onClick={onOpenAddDeviceModal}
            className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/40 text-xs font-medium transition-all flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Link Device
          </button>

          {/* APK Export Trigger */}
          <button
            onClick={onOpenApkModal}
            className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 text-xs font-medium transition-all flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            APK Package
          </button>
        </div>
      </div>

      {/* Simulation Master Switch & Speed */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-[#16161e]/80 border border-white/[0.06]">
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleSimulation}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              isSimulating 
                ? 'bg-emerald-500 text-zinc-950 font-bold shadow-[0_0_15px_rgba(16,185,129,0.35)]' 
                : 'bg-[#181822] text-zinc-300 hover:bg-[#20202e] border border-white/[0.06]'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            {isSimulating ? 'Live Charging Simulation Active' : 'Simulation Paused'}
          </button>

          <div className="flex items-center bg-[#181822] p-0.5 rounded-xl border border-white/[0.08]">
            {[1, 5, 15].map((spd) => (
              <button
                key={spd}
                onClick={() => onSetSimulationSpeed(spd)}
                className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                  simulationSpeed === spd 
                    ? 'bg-emerald-500 text-zinc-950 font-bold' 
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        {/* Quick Threshold Trigger Bar */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-zinc-400 mr-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            Simulate Cue:
          </span>
          <button
            onClick={() => onTriggerThreshold('watch', 20)}
            className="px-2 py-1 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-[11px] font-medium rounded-xl transition-colors"
          >
            Watch 20%
          </button>
          <button
            onClick={() => onTriggerThreshold('earbuds_left', 50)}
            className="px-2 py-1 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-[11px] font-medium rounded-xl transition-colors"
          >
            Earbuds 50%
          </button>
          <button
            onClick={() => onTriggerThreshold('watch', 80)}
            className="px-2 py-1 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-[11px] font-medium rounded-xl transition-colors"
          >
            Watch 80%
          </button>
          <button
            onClick={() => onTriggerThreshold('watch', 100)}
            className="px-2 py-1 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-[11px] font-medium rounded-xl transition-colors"
          >
            Watch 100%
          </button>
          <button
            onClick={onTriggerAll100}
            className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-[11px] font-bold rounded-xl transition-colors shadow-sm"
          >
            All 100%
          </button>
        </div>
      </div>

      {/* Individual Device Battery Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
        {deviceList.map((dev) => {
          const isFull = dev.level >= 100;
          return (
            <div
              key={dev.id}
              className={`p-3.5 rounded-2xl border transition-all duration-300 ${
                isFull
                  ? 'bg-emerald-950/20 border-emerald-500/40 shadow-[0_0_24px_rgba(16,185,129,0.12)]'
                  : dev.isCharging
                    ? 'bg-[#181822]/90 border-amber-500/30'
                    : 'bg-[#16161e]/70 border-white/[0.06] hover:border-white/[0.12]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2 rounded-xl border ${
                    isFull 
                      ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300' 
                      : 'bg-[#1e1e2a] border-white/[0.08] text-zinc-200'
                  }`}>
                    <DeviceIcon category={dev.category} className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-1">
                      {dev.name}
                      {isFull && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                    </h4>
                    <span className="text-[10px] text-zinc-400 font-light">
                      {dev.category === 'watch' ? 'Honor Watch / Qi Puck' :
                       dev.category === 'laptop' ? 'USB-C RapidCharge PD' :
                       dev.category.includes('earbuds') ? 'Magnetic Cradle' : 'USB-C / SuperCharge'}
                    </span>
                  </div>
                </div>

                {/* Plug in / Unplug toggle */}
                <button
                  onClick={() => handleToggleCharging(dev)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1 ${
                    dev.isCharging
                      ? 'bg-amber-400/90 text-zinc-950 font-bold shadow-sm'
                      : 'bg-[#222230] text-zinc-300 hover:bg-[#2b2b3c] border border-white/[0.06]'
                  }`}
                >
                  <Zap className="w-3 h-3 fill-current" />
                  {dev.isCharging ? 'Charging' : 'Unplugged'}
                </button>
              </div>

              {/* Slider for Exact Percentage */}
              <div className="space-y-1.5 mt-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-normal flex items-center gap-1">
                    <Sliders className="w-3 h-3 text-zinc-500" />
                    Level:
                  </span>
                  <span className={`font-mono font-bold text-xs ${isFull ? 'text-emerald-400' : 'text-white'}`}>
                    {Math.round(dev.level)}%
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={Math.round(dev.level)}
                  onChange={(e) => onSetLevel(dev.category, Number(e.target.value))}
                  className="w-full h-1.5 bg-[#252533] rounded-lg appearance-none cursor-pointer accent-emerald-400"
                />
              </div>

              {/* Threshold Shortcut Pill Buttons */}
              <div className="flex items-center gap-1.5 mt-2">
                <span className="text-[10px] text-zinc-500">Set %:</span>
                {[20, 50, 80, 100].map((pct) => (
                  <button
                    key={pct}
                    onClick={() => onTriggerThreshold(dev.category, pct)}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors ${
                      Math.round(dev.level) === pct
                        ? 'bg-emerald-500 text-zinc-950 font-bold'
                        : 'bg-white/5 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>

              {/* Specs / Wattage selector if charging */}
              <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-400">
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-0.5 font-mono">
                    <Gauge className="w-3 h-3 text-zinc-500" />
                    {dev.isCharging ? `${dev.wattage}W` : '0W'}
                  </span>
                  <span className="flex items-center gap-0.5 font-mono">
                    <Thermometer className="w-3 h-3 text-zinc-500" />
                    {dev.temperatureC}°C
                  </span>
                </div>

                {dev.isCharging && !isFull && (
                  <span className="text-amber-300/90 font-medium">
                    ~{dev.timeRemainingMins}m to full
                  </span>
                )}

                {isFull && (
                  <span className="text-emerald-400 font-semibold flex items-center gap-0.5">
                    <ShieldCheck className="w-3 h-3" /> Fully Charged
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
