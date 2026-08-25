import React from 'react';
import { 
  Laptop, Zap, ShieldCheck, BatteryCharging, Gauge, Thermometer, 
  RotateCcw, Sparkles, CheckCircle2, Shield, Info, BatteryFull
} from 'lucide-react';
import { DeviceBattery, ActiveAlertCue, FullChargeAlertConfig } from '../types';
import { playPlugInSound, playFullChargeChime } from '../utils/audio';

interface LaptopChargerSectionProps {
  laptop: DeviceBattery;
  onSetLevel: (level: number) => void;
  onToggleCharging: () => void;
  onUpdateLaptop: (updates: Partial<DeviceBattery>) => void;
  onTriggerCue: (cue: ActiveAlertCue) => void;
  alertConfig: FullChargeAlertConfig;
  themeMode?: 'dark' | 'light';
}

export const LaptopChargerSection: React.FC<LaptopChargerSectionProps> = ({
  laptop,
  onSetLevel,
  onToggleCharging,
  onUpdateLaptop,
  onTriggerCue,
  alertConfig,
  themeMode = 'dark',
}) => {
  const isFull = laptop.level >= 100;
  const isConservation80 = laptop.conservationMode && laptop.level >= 80;

  const handleToggleConservation = () => {
    const nextMode = !laptop.conservationMode;
    onUpdateLaptop({ conservationMode: nextMode });
    if (nextMode && laptop.level > 80) {
      onSetLevel(80);
    }
  };

  const handleChargerWattageChange = (wattage: number, label: string) => {
    onUpdateLaptop({ wattage, chargerType: label });
    if (laptop.isCharging) {
      playPlugInSound();
    }
  };

  const handleTriggerLaptopThreshold = (pct: number) => {
    onSetLevel(pct);
    if (alertConfig.soundEnabled) {
      playFullChargeChime(pct === 100 ? 'crystal_bell' : 'modern_pulse');
    }
    const cue: ActiveAlertCue = {
      id: `cue-laptop-${Date.now()}`,
      deviceCategory: 'laptop',
      deviceName: laptop.name,
      percentage: pct,
      title: pct === 100 
        ? 'Laptop 100% Fully Charged' 
        : pct === 80 
          ? '80% Battery Health Conservation Mode Reached' 
          : `Laptop ${pct}% Alert`,
      message: pct === 100 
        ? 'Your laptop battery is at 100%. Safe to disconnect RapidCharge.'
        : `Battery reached ${pct}%. Optimal threshold for battery longevity.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      cueType: alertConfig.visualCue,
      is100Percent: pct === 100,
    };
    onTriggerCue(cue);
  };

  return (
    <div className="relative overflow-hidden rounded-3xl p-5 sm:p-6 bg-[#101018]/90 border border-white/10 backdrop-blur-2xl shadow-xl text-white transition-all">
      {/* Background ambient gradient glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-blue-600/10 via-cyan-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Top Header & Recognition */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white shadow-[0_0_20px_rgba(59,130,246,0.35)]">
            <Laptop className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                {laptop.name}
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono font-medium">
                USB-C PD 3.1
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-light flex items-center gap-1.5 mt-0.5">
              <span>RapidCharge USB-C PD Station</span>
              &bull;
              <span className="text-cyan-400 font-mono font-medium">{laptop.chargerType || '65W USB-C PD'}</span>
            </p>
          </div>
        </div>

        {/* Plug / Unplug Charging Switch */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleCharging}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md ${
              laptop.isCharging
                ? 'bg-amber-400 text-zinc-950 shadow-[0_0_15px_rgba(251,191,36,0.4)]'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border border-white/10'
            }`}
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            {laptop.isCharging ? 'Plugged In (Charging)' : 'Running on Battery'}
          </button>
        </div>
      </div>

      {/* ARABIC / ENGLISH DIRECT CHARGE STATUS QUERY ANSWER BOX */}
      {/* "كم هو شحن اللابتوب؟ / What is the laptop battery charge?" */}
      <div className="my-4 p-4 rounded-2xl bg-white/[0.04] border border-white/10 relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-cyan-400 flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              كم هو شحن اللابتوب؟ (Laptop Charge Status)
            </span>
          </div>
          <p className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            <span>شحن اللابتوب حالياً:</span>
            <span className="text-lg font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-lg border border-cyan-500/30">
              {Math.round(laptop.level)}%
            </span>
            <span className="text-xs text-zinc-400 font-light">
              ({laptop.isCharging ? `يشحن بقدرة ${laptop.wattage}W` : 'يعمل على البطارية'})
            </span>
          </p>
        </div>

        {/* Visual Battery Bar */}
        <div className="w-full sm:w-48 space-y-1">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-zinc-400">Battery Level</span>
            <span className="text-emerald-400 font-bold">{Math.round(laptop.level)}%</span>
          </div>
          <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden p-0.5 border border-white/10 relative">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                laptop.level >= 100 
                  ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' 
                  : laptop.level >= 80 
                    ? 'bg-cyan-400' 
                    : laptop.level <= 20 
                      ? 'bg-rose-500' 
                      : 'bg-amber-400'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, laptop.level))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Live Telemetry Grid: Wattage, Voltage, Thermals, Health, Remaining */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-4 relative z-10">
        <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 text-xs">
          <span className="text-zinc-400 font-light flex items-center gap-1 mb-1">
            <Gauge className="w-3.5 h-3.5 text-blue-400" />
            Power / Wattage
          </span>
          <div className="text-sm font-mono font-bold text-white">
            {laptop.isCharging ? `${laptop.wattage}W PD` : 'Discharging'}
          </div>
          <span className="text-[10px] text-zinc-500">{laptop.voltageV || 20.0}V @ {laptop.isCharging ? (laptop.wattage / 20).toFixed(1) : '0'}A</span>
        </div>

        <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 text-xs">
          <span className="text-zinc-400 font-light flex items-center gap-1 mb-1">
            <Thermometer className="w-3.5 h-3.5 text-amber-400" />
            Battery Temp
          </span>
          <div className="text-sm font-mono font-bold text-white">
            {laptop.temperatureC || 34.0}°C
          </div>
          <span className="text-[10px] text-emerald-400">Cool & Safe Zone</span>
        </div>

        <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 text-xs">
          <span className="text-zinc-400 font-light flex items-center gap-1 mb-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Battery Health
          </span>
          <div className="text-sm font-mono font-bold text-emerald-400">
            {laptop.healthPercentage || 98}% (57 Wh)
          </div>
          <span className="text-[10px] text-zinc-500">{laptop.cycleCount || 38} Charge Cycles</span>
        </div>

        <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 text-xs">
          <span className="text-zinc-400 font-light flex items-center gap-1 mb-1">
            <BatteryCharging className="w-3.5 h-3.5 text-cyan-400" />
            Est. Time to Full
          </span>
          <div className="text-sm font-mono font-bold text-white">
            {laptop.level >= 100 ? 'Fully Charged' : `${laptop.timeRemainingMins} mins`}
          </div>
          <span className="text-[10px] text-zinc-500">RapidCharge 80% in 35m</span>
        </div>
      </div>

      {/* Slider for Exact Percentage & Threshold Triggers */}
      <div className="space-y-3 p-4 rounded-2xl bg-white/[0.03] border border-white/10 relative z-10">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-zinc-200">Adjust Laptop Battery Level (%):</span>
          <span className="font-mono font-bold text-base text-cyan-400">{Math.round(laptop.level)}%</span>
        </div>
        <input
          type="range"
          min="1"
          max="100"
          value={Math.round(laptop.level)}
          onChange={(e) => onSetLevel(Number(e.target.value))}
          className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
        />

        {/* Quick Threshold Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] text-zinc-400 font-medium">Test Laptop Triggers:</span>
          <button
            onClick={() => handleTriggerLaptopThreshold(20)}
            className="px-2.5 py-1 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-[11px] font-medium transition-colors"
          >
            20% Low Warning
          </button>
          <button
            onClick={() => handleTriggerLaptopThreshold(50)}
            className="px-2.5 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-[11px] font-medium transition-colors"
          >
            50% Half-Way
          </button>
          <button
            onClick={() => handleTriggerLaptopThreshold(80)}
            className="px-2.5 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-[11px] font-medium transition-colors flex items-center gap-1"
          >
            <Shield className="w-3 h-3" />
            80% Health Limit
          </button>
          <button
            onClick={() => handleTriggerLaptopThreshold(100)}
            className="px-2.5 py-1 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-[11px] font-medium transition-colors flex items-center gap-1"
          >
            <CheckCircle2 className="w-3 h-3" />
            100% Full Capacity
          </button>
        </div>
      </div>

      {/* Conservation Mode & Charger Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 relative z-10">
        {/* Conservation Mode Card */}
        <div className={`p-3.5 rounded-2xl border transition-all ${
          laptop.conservationMode 
            ? 'bg-cyan-950/30 border-cyan-500/40 shadow-md' 
            : 'bg-white/[0.02] border-white/10'
        }`}>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-white">80% Battery Health Conservation Mode</span>
            </div>
            <button
              onClick={handleToggleConservation}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                laptop.conservationMode
                  ? 'bg-cyan-400 text-zinc-950 font-bold'
                  : 'bg-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {laptop.conservationMode ? 'Active (80% Cap)' : 'Off (Charge to 100%)'}
            </button>
          </div>
          <p className="text-[11px] text-zinc-400 leading-relaxed font-light">
            Limits charging to 80% maximum capacity while plugged into AC power to extend battery chemistry life.
          </p>
        </div>

        {/* Charger Wattage Selector */}
        <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/10">
          <span className="text-xs font-bold text-white flex items-center gap-1.5 mb-2">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            AC Adapter Type
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { w: 65, label: '65W USB-C' },
              { w: 100, label: '100W GaN' },
              { w: 135, label: '135W Slim Tip' },
            ].map(({ w, label }) => (
              <button
                key={w}
                onClick={() => handleChargerWattageChange(w, label)}
                className={`py-1 px-2 rounded-xl text-xs font-medium transition-all ${
                  laptop.wattage === w
                    ? 'bg-blue-600 text-white font-bold shadow-sm'
                    : 'bg-zinc-800/80 text-zinc-400 hover:text-white border border-white/5'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
