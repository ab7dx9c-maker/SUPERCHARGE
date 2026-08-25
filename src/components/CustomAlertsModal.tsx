import React, { useState } from 'react';
import { 
  Bell, BellOff, Volume2, Plus, Trash2, Zap, CheckCircle2, 
  ShieldAlert, Sparkles, Sliders, Globe, Radio, Play
} from 'lucide-react';
import { FullChargeAlertConfig, BatteryThresholdAlert, DeviceCategory, DeviceBattery, ActiveAlertCue } from '../types';
import { DeviceIcon } from './DeviceIcons';
import { playFullChargeChime } from '../utils/audio';

interface CustomAlertsModalProps {
  isOpen: boolean;
  onClose: () => void;
  alertConfig: FullChargeAlertConfig;
  onUpdateAlertConfig: (newConfig: Partial<FullChargeAlertConfig>) => void;
  devices: Record<string, DeviceBattery>;
  onTriggerTestCue: (cue: ActiveAlertCue) => void;
  themeMode?: 'dark' | 'light';
}

export const CustomAlertsModal: React.FC<CustomAlertsModalProps> = ({
  isOpen,
  onClose,
  alertConfig,
  onUpdateAlertConfig,
  devices,
  onTriggerTestCue,
  themeMode = 'dark',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<DeviceCategory>('watch');
  const [newPercentage, setNewPercentage] = useState<number>(80);
  const [newLabel, setNewLabel] = useState<string>('Health Limit (80%)');
  const [newTone, setNewTone] = useState<'crystal_bell' | 'modern_pulse' | 'zen_chord' | 'digital_beep'>('modern_pulse');
  const [webNotificationStatus, setWebNotificationStatus] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );

  if (!isOpen) return null;

  const thresholds = alertConfig.thresholds || [];

  const handleToggleThreshold = (id: string) => {
    const updated = thresholds.map(t => t.id === id ? { ...t, enabled: !t.enabled } : t);
    onUpdateAlertConfig({ thresholds: updated });
  };

  const handleDeleteThreshold = (id: string) => {
    const updated = thresholds.filter(t => t.id !== id);
    onUpdateAlertConfig({ thresholds: updated });
  };

  const handleAddThreshold = () => {
    const targetDev = devices[selectedCategory];
    const devName = targetDev ? targetDev.name : selectedCategory;
    const newAlert: BatteryThresholdAlert = {
      id: `th-${selectedCategory}-${newPercentage}-${Date.now()}`,
      deviceCategory: selectedCategory,
      percentage: newPercentage,
      enabled: true,
      label: newLabel || `${devName} at ${newPercentage}%`,
      soundTone: newTone,
      customColor: newPercentage === 100 ? '#10b981' : newPercentage >= 80 ? '#06b6d4' : newPercentage <= 20 ? '#ef4444' : '#f59e0b',
    };
    onUpdateAlertConfig({ thresholds: [...thresholds, newAlert] });
  };

  const handleQuickAddPreset = (cat: DeviceCategory, pct: number, label: string, tone: 'crystal_bell' | 'modern_pulse' | 'zen_chord' | 'digital_beep') => {
    const exists = thresholds.some(t => t.deviceCategory === cat && t.percentage === pct);
    if (exists) return;
    const newAlert: BatteryThresholdAlert = {
      id: `th-${cat}-${pct}-${Date.now()}`,
      deviceCategory: cat,
      percentage: pct,
      enabled: true,
      label: label,
      soundTone: tone,
      customColor: pct === 100 ? '#10b981' : pct >= 80 ? '#06b6d4' : pct <= 20 ? '#ef4444' : '#f59e0b',
    };
    onUpdateAlertConfig({ thresholds: [...thresholds, newAlert] });
  };

  const handleTestThreshold = (th: BatteryThresholdAlert) => {
    const dev = devices[th.deviceCategory] || {
      id: th.deviceCategory,
      name: th.deviceCategory === 'watch' ? 'Honor Watch GS 3' : th.deviceCategory === 'laptop' ? 'Lenovo ThinkPad X1 Carbon' : 'Earbuds Pro',
      category: th.deviceCategory,
      level: th.percentage,
      isCharging: true,
    };

    if (alertConfig.soundEnabled && th.soundTone && th.soundTone !== 'none') {
      playFullChargeChime(th.soundTone);
    }

    const testCue: ActiveAlertCue = {
      id: `cue-${Date.now()}`,
      deviceCategory: th.deviceCategory,
      deviceName: dev.name,
      percentage: th.percentage,
      title: th.percentage === 100 ? '100% Full Charge Reached!' : `${th.percentage}% Battery Threshold Alert`,
      message: th.label || `${dev.name} reached ${th.percentage}%. Visual alert triggered on phone screen.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      cueType: alertConfig.visualCue,
      is100Percent: th.percentage === 100,
    };

    onTriggerTestCue(testCue);
  };

  const requestBrowserNotifications = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        setWebNotificationStatus(perm);
        if (perm === 'granted') {
          onUpdateAlertConfig({ browserWebNotifications: true });
          new Notification('ChargePulse Battery Alerts', {
            body: 'Background battery threshold monitoring is now enabled!',
            icon: '/favicon.ico',
          });
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const isDark = themeMode === 'dark';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className={`relative max-w-2xl w-full max-h-[90vh] flex flex-col rounded-3xl p-5 sm:p-6 shadow-[0_30px_90px_rgba(0,0,0,0.8)] border transition-all ${
        isDark 
          ? 'bg-[#101018]/95 border-white/10 text-white shadow-emerald-500/10' 
          : 'bg-white/95 border-zinc-200 text-zinc-900 shadow-zinc-400/30'
      } backdrop-blur-2xl`}>
        
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-zinc-950 shadow-md">
              <Bell className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                Customizable Battery Alerts & Thresholds
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono">
                  Custom % Visual Cues
                </span>
              </h3>
              <p className="text-xs text-zinc-400 font-light">
                Configure percentage notifications (20%, 50%, 80%, 100%) for Watches, Earbuds & Lenovo Laptop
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

        <div className="flex-1 overflow-y-auto custom-scrollbar my-4 space-y-5 pr-1">
          {/* Master Notification Toggle Card */}
          <div className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
            alertConfig.notificationsEnabled
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : 'bg-rose-500/10 border-rose-500/30'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${
                alertConfig.notificationsEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
              }`}>
                {alertConfig.notificationsEnabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
              </div>
              <div>
                <h4 className="text-sm font-semibold">
                  {alertConfig.notificationsEnabled ? 'Battery Notifications Active' : 'All Notifications Disabled'}
                </h4>
                <p className="text-xs text-zinc-400 font-light">
                  {alertConfig.notificationsEnabled 
                    ? 'Visual cues, chime sounds, and background monitor alerts will trigger.'
                    : 'Muted. No visual alerts or sound chimes will appear on screen.'}
                </p>
              </div>
            </div>

            <button
              onClick={() => onUpdateAlertConfig({ notificationsEnabled: !alertConfig.notificationsEnabled })}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 ${
                alertConfig.notificationsEnabled
                  ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
                  : 'bg-zinc-700 text-zinc-200 hover:bg-zinc-600'
              }`}
            >
              {alertConfig.notificationsEnabled ? 'Disable Notifications' : 'Enable Notifications'}
            </button>
          </div>

          {/* Background Monitoring & Web Notifications Service */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Background Service & Device Telemetry
                </span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono">
                Heartbeat Polling: 2s
              </span>
            </div>
            
            <p className="text-xs text-zinc-400 leading-relaxed font-light">
              Detects battery charging levels even when the app is minimized or phone is in lockscreen/Always-On mode.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={alertConfig.backgroundMonitoring}
                  onChange={(e) => onUpdateAlertConfig({ backgroundMonitoring: e.target.checked })}
                  className="rounded border-zinc-700 text-emerald-500 focus:ring-emerald-500 bg-zinc-800"
                />
                <span>Simulate Background Service Loop</span>
              </label>

              <button
                onClick={requestBrowserNotifications}
                className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                {webNotificationStatus === 'granted' ? 'Web Notifications: Granted ✓' : 'Allow OS Web Notifications'}
              </button>
            </div>
          </div>

          {/* Quick Preset Builders: 20%, 50%, 80%, 100% */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Quick-Add Common Battery Milestones
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                onClick={() => handleQuickAddPreset('watch', 20, 'Honor Watch Low 20%', 'digital_beep')}
                className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-left hover:bg-rose-500/20 transition-all text-xs"
              >
                <div className="font-semibold text-rose-400">20% Low Warning</div>
                <div className="text-[10px] text-zinc-400 font-light">Watch / Earbuds alert</div>
              </button>
              <button
                onClick={() => handleQuickAddPreset('watch', 50, 'Watch Mid-Charge 50%', 'zen_chord')}
                className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-left hover:bg-amber-500/20 transition-all text-xs"
              >
                <div className="font-semibold text-amber-400">50% Half-Way</div>
                <div className="text-[10px] text-zinc-400 font-light">Quick top-up cue</div>
              </button>
              <button
                onClick={() => handleQuickAddPreset('laptop', 80, 'Lenovo 80% Vantage Health Limit', 'modern_pulse')}
                className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-left hover:bg-cyan-500/20 transition-all text-xs"
              >
                <div className="font-semibold text-cyan-400">80% Health Limit</div>
                <div className="text-[10px] text-zinc-400 font-light">Optimized battery lifespan</div>
              </button>
              <button
                onClick={() => handleQuickAddPreset('watch', 100, 'Watch 100% Full Charge', 'crystal_bell')}
                className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-left hover:bg-emerald-500/20 transition-all text-xs"
              >
                <div className="font-semibold text-emerald-400">100% Full Charge</div>
                <div className="text-[10px] text-zinc-400 font-light">Safe to unplug</div>
              </button>
            </div>
          </div>

          {/* New Custom Threshold Creator Form */}
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              Create Custom Percentage Alert
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Target Device */}
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Target Device</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as DeviceCategory)}
                  className="w-full bg-[#181824] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="watch">Smartwatch (Honor / Apple)</option>
                  <option value="earbuds_left">Earbuds (Left & Right)</option>
                  <option value="earbuds_case">Earbuds Cradle Case</option>
                  <option value="laptop">Lenovo Windows Laptop</option>
                  <option value="phone">Smartphone</option>
                </select>
              </div>

              {/* Percentage Slider & Input */}
              <div>
                <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
                  <span>Battery Percentage</span>
                  <span className="font-mono font-bold text-emerald-400">{newPercentage}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="5"
                    max="100"
                    step="5"
                    value={newPercentage}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setNewPercentage(val);
                      if (val === 100) setNewLabel('100% Full Charge');
                      else if (val === 80) setNewLabel('80% Optimized Health Limit');
                      else if (val === 50) setNewLabel('50% Half-Way Charged');
                      else if (val === 20) setNewLabel('20% Low Battery Warning');
                      else setNewLabel(`Reached ${val}% Alert`);
                    }}
                    className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                  />
                </div>
              </div>

              {/* Sound Tone */}
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Audio Chime</label>
                <div className="flex items-center gap-1.5">
                  <select
                    value={newTone}
                    onChange={(e) => setNewTone(e.target.value as typeof newTone)}
                    className="flex-1 bg-[#181824] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="crystal_bell">Crystal Bell</option>
                    <option value="modern_pulse">Modern Pulse</option>
                    <option value="zen_chord">Zen Chord</option>
                    <option value="digital_beep">Digital Beep</option>
                  </select>
                  <button
                    onClick={() => playFullChargeChime(newTone)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-200 transition-colors"
                    title="Preview Chime"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              </div>
            </div>

            {/* Custom Label & Add Button */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Alert Label (e.g. 80% Unplug to save battery)"
                className="flex-1 bg-[#181824] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
              <button
                onClick={handleAddThreshold}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition-colors flex items-center gap-1.5 shadow-md shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Threshold
              </button>
            </div>
          </div>

          {/* Active Configured Thresholds List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <span>Active Threshold Alert Rules ({thresholds.length})</span>
              <span className="text-[10px] text-zinc-500 font-mono">Click Play to test visual cue</span>
            </div>

            {thresholds.length === 0 ? (
              <div className="py-6 text-center text-xs text-zinc-500 font-light">
                No custom threshold alerts configured. Add one above!
              </div>
            ) : (
              <div className="space-y-2">
                {thresholds.map((th) => (
                  <div
                    key={th.id}
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-2 ${
                      th.enabled 
                        ? 'bg-white/[0.04] border-white/10 hover:border-white/20' 
                        : 'bg-white/[0.01] border-white/5 opacity-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-white/10 text-zinc-200">
                        <DeviceIcon category={th.deviceCategory} className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{th.label}</span>
                          <span 
                            className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold"
                            style={{ 
                              backgroundColor: `${th.customColor || '#10b981'}25`,
                              color: th.customColor || '#10b981',
                              borderColor: `${th.customColor || '#10b981'}40`,
                              borderWidth: 1,
                            }}
                          >
                            {th.percentage}%
                          </span>
                        </div>
                        <span className="text-[10px] text-zinc-400 font-light flex items-center gap-1 mt-0.5">
                          <Volume2 className="w-3 h-3 text-zinc-500" />
                          Chime: {th.soundTone || 'Default'} &bull; Category: {th.deviceCategory}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Test Alert Button */}
                      <button
                        onClick={() => handleTestThreshold(th)}
                        className="px-2.5 py-1 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-medium transition-colors flex items-center gap-1"
                        title="Simulate Visual Cue on Phone Screen"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span className="hidden sm:inline">Test Cue</span>
                      </button>

                      {/* Enable / Disable Toggle */}
                      <input
                        type="checkbox"
                        checked={th.enabled}
                        onChange={() => handleToggleThreshold(th.id)}
                        className="rounded border-zinc-700 text-emerald-500 focus:ring-emerald-500 bg-zinc-800 cursor-pointer"
                        title="Toggle Alert"
                      />

                      {/* Delete */}
                      <button
                        onClick={() => handleDeleteThreshold(th.id)}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Delete Alert"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10 text-xs">
          <span className="text-zinc-400 font-light">
            Alerts seamlessly trigger real-time banners, Dynamic Island animations & chimes.
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold transition-all shadow-md"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};
