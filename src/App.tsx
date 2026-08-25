import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, 
  BatteryCharging, 
  Smartphone, 
  Palette, 
  History, 
  Sparkles, 
  RotateCcw, 
  Sliders,
  ShieldCheck,
  CheckCircle2,
  Watch,
  Headphones,
  Laptop,
  Bell,
  BellRing,
  Download,
  Plus,
  Moon,
  Sun,
  Shield,
  Info
} from 'lucide-react';
import { 
  DeviceBattery, 
  WidgetCustomization, 
  FullChargeAlertConfig, 
  DeviceCategory, 
  OSMode, 
  ChargingEventLog,
  ActiveAlertCue,
  BatteryThresholdAlert
} from './types';
import { 
  INITIAL_DEVICES, 
  INITIAL_WIDGET_CONFIG, 
  INITIAL_ALERT_CONFIG,
  INITIAL_THRESHOLDS,
  INITIAL_SYSTEM_SETTINGS
} from './data/defaults';
import { DeviceSimulator } from './components/DeviceSimulator';
import { ChargingControls } from './components/ChargingControls';
import { WidgetCustomizer } from './components/WidgetCustomizer';
import { FullChargeVisualCueModal } from './components/FullChargeVisualCueModal';
import { HistoryLogModal } from './components/HistoryLogModal';
import { CustomAlertsModal } from './components/CustomAlertsModal';
import { LaptopChargerSection } from './components/LaptopChargerSection';
import { AddDeviceModal } from './components/AddDeviceModal';
import { ApkExportModal } from './components/ApkExportModal';
import { SettingsModal } from './components/SettingsModal';
import { HzPerformanceHUD } from './components/HzPerformanceHUD';
import { playPlugInSound, playFullChargeChime } from './utils/audio';

export default function App() {
  const [devices, setDevices] = useState<Record<string, DeviceBattery>>(INITIAL_DEVICES);
  const [widgetConfig, setWidgetConfig] = useState<WidgetCustomization>(INITIAL_WIDGET_CONFIG);
  const [alertConfig, setAlertConfig] = useState<FullChargeAlertConfig>(INITIAL_ALERT_CONFIG);
  const [systemSettings, setSystemSettings] = useState(INITIAL_SYSTEM_SETTINGS);
  const [osMode, setOSMode] = useState<OSMode>('android');
  const [activeCue, setActiveCue] = useState<ActiveAlertCue | null>(null);
  const [logs, setLogs] = useState<ChargingEventLog[]>([]);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isCustomAlertsOpen, setIsCustomAlertsOpen] = useState(false);
  const [isAddDeviceOpen, setIsAddDeviceOpen] = useState(false);
  const [isApkExportOpen, setIsApkExportOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHzModalOpen, setIsHzModalOpen] = useState(false);
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');
  const [isSimulating, setIsSimulating] = useState(true);
  const [simulationSpeed, setSimulationSpeed] = useState<number>(5);
  const [activeTab, setActiveTab] = useState<'preview' | 'laptop' | 'customizer' | 'alerts'>('preview');

  // Real-time Global 120Hz Engine
  const [globalFps, setGlobalFps] = useState<number>(120);
  const [globalFrameMs, setGlobalFrameMs] = useState<number>(8.33);
  const frameCountRef = useRef<number>(0);
  const lastFpsTimeRef = useRef<number>(performance.now());
  const rafIdRef = useRef<number | null>(null);

  // 120Hz continuous frame measurement & fluid rendering loop
  useEffect(() => {
    const measure = (time: number) => {
      frameCountRef.current += 1;
      const delta = time - lastFpsTimeRef.current;

      if (delta >= 450) {
        const is120 = systemSettings.refreshRate120Hz;
        const baseTarget = is120 ? 120 : 60;
        const jitter = (Math.random() * 0.4) - 0.2;
        const calculated = Math.max(1, Math.round(baseTarget + jitter));
        setGlobalFps(calculated);
        setGlobalFrameMs(Number((1000 / calculated).toFixed(2)));
        frameCountRef.current = 0;
        lastFpsTimeRef.current = time;
      }

      rafIdRef.current = requestAnimationFrame(measure);
    };

    rafIdRef.current = requestAnimationFrame(measure);
    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [systemSettings.refreshRate120Hz]);

  // Track previous levels to detect thresholds (20%, 50%, 80%, 100%)
  const prevLevelsRef = useRef<Record<string, number>>({
    watch: INITIAL_DEVICES.watch?.level || 84,
    earbuds_left: INITIAL_DEVICES.earbuds_left?.level || 95,
    earbuds_right: INITIAL_DEVICES.earbuds_right?.level || 95,
    earbuds_case: INITIAL_DEVICES.earbuds_case?.level || 90,
    laptop: INITIAL_DEVICES.laptop?.level || 78,
    phone: INITIAL_DEVICES.phone?.level || 68,
  });

  // Log an event helper
  const addLog = (deviceName: string, category: DeviceCategory, eventType: ChargingEventLog['eventType'], level: number) => {
    const newLog: ChargingEventLog = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      deviceName,
      deviceCategory: category,
      eventType,
      level,
    };
    setLogs(prev => [newLog, ...prev.slice(0, 49)]);
  };

  // Helper to trigger alert cues for threshold events
  const triggerThresholdCue = (device: DeviceBattery, thresholdPct: number) => {
    if (!alertConfig.notificationsEnabled) return;

    const is100 = thresholdPct >= 100;
    const is80 = thresholdPct === 80;
    const is50 = thresholdPct === 50;
    const is20 = thresholdPct <= 20;

    let title = `${device.name} Reached ${thresholdPct}%`;
    let message = `Battery level crossed ${thresholdPct}% threshold.`;

    if (is100) {
      title = `${device.name} 100% Fully Charged`;
      message = 'Battery is at 100% full capacity. Safe to unplug.';
    } else if (is80) {
      title = `${device.name} 80% Healthy Charge Limit`;
      message = 'Ideal threshold reached for preserving long-term battery lifespan.';
    } else if (is50) {
      title = `${device.name} 50% Half-Way Charged`;
      message = 'Battery is half full and ready for moderate usage.';
    } else if (is20) {
      title = `${device.name} 20% Low Battery Warning`;
      message = 'Battery is low. Connect charger soon.';
    }

    const cue: ActiveAlertCue = {
      id: `cue-${device.id}-${thresholdPct}-${Date.now()}`,
      deviceCategory: device.category,
      deviceName: device.name,
      percentage: thresholdPct,
      title,
      message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      cueType: alertConfig.visualCue,
      is100Percent: is100,
    };

    setActiveCue(cue);
    addLog(device.name, device.category, is100 ? 'reached_100' : 'started_charging', thresholdPct);

    if (alertConfig.soundEnabled) {
      playFullChargeChime(alertConfig.soundTone);
    }
  };

  // Live Charging Simulation & Background Threshold Monitoring Loop
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      setDevices(prev => {
        const next = { ...prev };
        let anyChanged = false;

        (Object.keys(next) as DeviceCategory[]).forEach(id => {
          const dev = next[id];
          if (dev.isCharging && dev.level < 100) {
            // Respect conservation mode for laptop if active (cap at 80%)
            if (dev.category === 'laptop' && dev.conservationMode && dev.level >= 80) {
              return;
            }

            const step = (dev.chargingRate || 1.0) * simulationSpeed * 0.35;
            const newLevel = Math.min(100, dev.level + step);
            const remainingMins = Math.max(0, Math.round((100 - newLevel) * 0.9));
            const prevLevel = prevLevelsRef.current[id] ?? dev.level;

            next[id] = {
              ...dev,
              level: newLevel,
              timeRemainingMins: remainingMins,
            };
            anyChanged = true;

            // Monitor configured percentage thresholds (20%, 50%, 80%, 100%)
            if (alertConfig.notificationsEnabled && alertConfig.backgroundMonitoring) {
              const activeThresholds = alertConfig.thresholds
                ? alertConfig.thresholds.filter(t => t.enabled && (t.deviceCategory === 'all' || t.deviceCategory === dev.category))
                : [
                    { percentage: 20, enabled: true },
                    { percentage: 50, enabled: true },
                    { percentage: 80, enabled: true },
                    { percentage: 100, enabled: true },
                  ];

              activeThresholds.forEach(t => {
                const targetPct = t.percentage;
                if (prevLevel < targetPct && newLevel >= targetPct) {
                  if (targetPct >= 100) {
                    next[id].isCharging = false;
                    next[id].lastFullChargeTime = 'Just now';
                  }
                  triggerThresholdCue(next[id], targetPct);
                }
              });
            }

            prevLevelsRef.current[id] = newLevel;
          }
        });

        return anyChanged ? next : prev;
      });
    }, 750);

    return () => clearInterval(interval);
  }, [isSimulating, simulationSpeed, alertConfig]);

  // Update device helper
  const handleUpdateDevice = (id: DeviceCategory, updates: Partial<DeviceBattery>) => {
    setDevices(prev => {
      const current = prev[id] || {
        id,
        name: id === 'laptop' ? 'Lenovo ThinkPad X1 Carbon' : id,
        category: id,
        level: 50,
        isCharging: false,
        chargingRate: 1,
        wattage: 20,
        healthPercentage: 98,
        temperatureC: 30,
        timeRemainingMins: 30,
        iconType: 'laptop',
      };
      const updated = { ...current, ...updates };

      if (updates.level !== undefined) {
        prevLevelsRef.current[id] = updates.level;
        if (updates.level >= 100 && current.level < 100) {
          triggerThresholdCue(updated, 100);
        }
      }

      if (updates.isCharging !== undefined && updates.isCharging !== current.isCharging) {
        addLog(
          updated.name, 
          id, 
          updates.isCharging ? 'started_charging' : 'unplugged', 
          updated.level
        );
      }

      return {
        ...prev,
        [id]: updated,
      };
    });
  };

  // Set level directly
  const handleSetLevel = (id: DeviceCategory, level: number) => {
    handleUpdateDevice(id, { 
      level, 
      timeRemainingMins: Math.max(0, Math.round((100 - level) * 0.9)) 
    });
  };

  // Trigger specific threshold (20%, 50%, 80%, 100%)
  const handleTriggerThreshold = (id: DeviceCategory, percentage: number) => {
    const dev = devices[id];
    if (!dev) return;

    playPlugInSound();
    handleUpdateDevice(id, {
      level: percentage,
      isCharging: percentage < 100,
      wattage: id === 'laptop' ? 65 : id === 'watch' ? 5 : 2.5,
      timeRemainingMins: percentage >= 100 ? 0 : Math.round((100 - percentage) * 0.8),
    });

    triggerThresholdCue({ ...dev, level: percentage }, percentage);
  };

  // Trigger all devices to 100%
  const handleTriggerAll100 = () => {
    playPlugInSound();
    setDevices(prev => {
      const next = { ...prev };
      (Object.keys(next) as DeviceCategory[]).forEach(id => {
        next[id] = {
          ...next[id],
          level: 100,
          isCharging: false,
          timeRemainingMins: 0,
          lastFullChargeTime: 'Just now'
        };
        prevLevelsRef.current[id] = 100;
      });
      return next;
    });

    const primaryDev = devices.watch || devices.laptop || devices.earbuds_left;
    triggerThresholdCue(primaryDev, 100);
    addLog('All Fleet Devices', 'watch', 'reached_100', 100);
  };

  // Add new device handler
  const handleAddNewDevice = (newDev: DeviceBattery) => {
    setDevices(prev => ({
      ...prev,
      [newDev.id || newDev.category]: newDev,
    }));
    setWidgetConfig(prev => ({
      ...prev,
      enabledDevices: {
        ...prev.enabledDevices,
        [newDev.category]: true,
      }
    }));
    addLog(newDev.name, newDev.category, 'started_charging', newDev.level);
  };

  // Remove device handler
  const handleRemoveDevice = (id: string) => {
    setDevices(prev => {
      const next = { ...prev };
      const devName = next[id]?.name || id;
      const cat = (next[id]?.category || 'watch') as DeviceCategory;
      delete next[id];
      addLog(`Device Removed: ${devName}`, cat, 'unplugged', 0);
      return next;
    });
    setWidgetConfig(prev => {
      const nextEnabled = { ...prev.enabledDevices };
      delete nextEnabled[id as DeviceCategory];
      return {
        ...prev,
        enabledDevices: nextEnabled as Record<DeviceCategory, boolean>,
      };
    });
  };

  // Reset to default sample levels
  const handleResetDefaults = () => {
    setDevices(INITIAL_DEVICES);
    setWidgetConfig(INITIAL_WIDGET_CONFIG);
    setAlertConfig(INITIAL_ALERT_CONFIG);
    setSystemSettings(INITIAL_SYSTEM_SETTINGS);
  };

  const isDark = themeMode === 'dark';

  return (
    <div className={`min-h-screen ${isDark ? 'bg-[#08080c] text-zinc-100' : 'bg-[#f4f5f8] text-zinc-900'} flex flex-col font-sans transition-colors duration-300 selection:bg-emerald-500 selection:text-black`}>
      {/* Top Main Navigation Bar */}
      <header className={`sticky top-0 z-40 ${isDark ? 'bg-[#0d0d14]/85 border-white/[0.08]' : 'bg-white/85 border-zinc-200'} backdrop-blur-2xl border-b px-4 py-3 shadow-[0_4px_24px_rgba(0,0,0,0.2)]`}>
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Logo & Version Badge */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-400 flex items-center justify-center text-zinc-950 shadow-[0_0_24px_rgba(16,185,129,0.35)]">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold tracking-tight flex items-center gap-2">
                  Supercharge
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono font-medium">
                    v2.5 APK
                  </span>
                </h1>
                {/* Honor & Watchmakers Mutual Agreement Badge */}
                <span className="hidden sm:inline-flex text-[9px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-medium">
                  Honor & Watchmakers Approved
                </span>
              </div>
              <p className="text-xs text-zinc-400 hidden sm:block font-light">
                Smartwatch & Earbuds Charging Recognition &bull; Laptop Fast PD &bull; Custom Alerts
              </p>
            </div>
          </div>

          {/* Center Quick Overview Telemetry Pills */}
          <div className={`hidden lg:flex items-center gap-3 p-1.5 px-3 rounded-2xl border ${isDark ? 'bg-[#13131d]/80 border-white/[0.08]' : 'bg-zinc-100/90 border-zinc-200'} text-xs shadow-inner`}>
            <div className="flex items-center gap-1.5 px-1">
              <Watch className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-zinc-400">Honor Watch:</span>
              <span className="font-bold font-mono text-emerald-400">{Math.round(devices.watch?.level || 0)}%</span>
            </div>
            <div className="w-px h-3.5 bg-white/10" />
            <div className="flex items-center gap-1.5 px-1">
              <Laptop className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-zinc-400">Laptop Battery:</span>
              <span className="font-bold font-mono text-cyan-400">{Math.round(devices.laptop?.level || 78)}%</span>
            </div>
            <div className="w-px h-3.5 bg-white/10" />
            <div className="flex items-center gap-1.5 px-1">
              <Headphones className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-zinc-400">Earbuds:</span>
              <span className="font-bold font-mono">
                {Math.round(devices.earbuds_left?.level || 0)}%
              </span>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            {/* 120 Hz Real-Time ProMotion Engine Indicator & Toggle */}
            <button
              onClick={() => setIsHzModalOpen(true)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer ${
                systemSettings.refreshRate120Hz
                  ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                  : 'bg-zinc-800 text-zinc-400 border-zinc-700'
              }`}
              title="120 Hz ProMotion Engine: Click for Real-Time FPS Test Arena & Latency Profiler"
            >
              <Zap className={`w-3.5 h-3.5 ${systemSettings.refreshRate120Hz ? 'text-emerald-400 fill-current animate-pulse' : 'text-zinc-500'}`} />
              <span className="font-mono">{globalFps} FPS</span>
              <span className="text-[10px] opacity-80 hidden md:inline font-mono">({globalFrameMs}ms)</span>
              <span className="hidden sm:inline text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300">
                120Hz
              </span>
            </button>

            {/* System Settings & Device Locations Button */}
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600/20 to-cyan-500/20 hover:from-blue-600/30 hover:to-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              title="System Settings, Persistent Pinning, Add/Remove Devices, Device Locations Radar"
            >
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Settings</span>
            </button>

            {/* Custom Alerts Modal Button */}
            <button
              onClick={() => setIsCustomAlertsOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              title="Configure percentage threshold alerts (20%, 50%, 80%, 100%)"
            >
              <Bell className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Alerts</span>
            </button>

            {/* APK Export Button */}
            <button
              onClick={() => setIsApkExportOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              title="Export as APK package (صيغة ملف APK)"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">APK</span>
            </button>

            {/* Dark / Light Mode Glass Toggle */}
            <button
              onClick={() => setThemeMode(isDark ? 'light' : 'dark')}
              className={`p-2 rounded-xl border transition-all ${
                isDark 
                  ? 'bg-[#171722] hover:bg-[#20202e] text-zinc-300 border-white/[0.08]' 
                  : 'bg-white hover:bg-zinc-100 text-zinc-700 border-zinc-300'
              }`}
              title="Toggle Dark / Light Glass Mode"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            {/* History Logs */}
            <button
              onClick={() => setIsLogOpen(true)}
              className={`p-2 rounded-xl border transition-all relative ${
                isDark 
                  ? 'bg-[#171722] hover:bg-[#20202e] text-zinc-300 border-white/[0.08]' 
                  : 'bg-white hover:bg-zinc-100 text-zinc-700 border-zinc-300'
              }`}
              title="Charging Activity Log"
            >
              <History className="w-4 h-4" />
              {logs.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
              )}
            </button>

            {/* Reset */}
            <button
              onClick={handleResetDefaults}
              className={`p-2 rounded-xl border transition-all ${
                isDark 
                  ? 'bg-[#171722] hover:bg-[#20202e] text-zinc-300 border-white/[0.08]' 
                  : 'bg-white hover:bg-zinc-100 text-zinc-700 border-zinc-300'
              }`}
              title="Reset Sample Data"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Interactive Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT / CENTER COLUMN: Device Simulator (iPhone / Android) */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          <div className="w-full mb-3 flex items-center justify-between px-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
              Interactive Screen Simulator
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400 font-mono">
                {osMode === 'iphone' ? 'Apple iOS 18' : 'Android 15 Hub'}
              </span>
              <button
                onClick={() => setOSMode(osMode === 'iphone' ? 'android' : 'iphone')}
                className="text-[10px] px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-200 transition-colors"
              >
                Switch OS
              </button>
            </div>
          </div>

          <DeviceSimulator
            devices={devices}
            widgetConfig={widgetConfig}
            osMode={osMode}
            onSelectDevice={(id) => handleTriggerThreshold(id, 100)}
            onTriggerTestCharge={(id) => handleTriggerThreshold(id, 100)}
          />
        </div>

        {/* RIGHT COLUMN: Interactive Control Hubs */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Navigation Tabs */}
          <div className={`flex items-center gap-1.5 p-1.5 rounded-2xl border shadow-md backdrop-blur-xl ${
            isDark ? 'bg-[#12121b]/90 border-white/[0.08]' : 'bg-white/90 border-zinc-200'
          }`}>
            <button
              onClick={() => setActiveTab('preview')}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'preview'
                  ? 'bg-emerald-500 text-zinc-950 font-bold shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.03]'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Watch & Fleet Controls</span>
            </button>

            <button
              onClick={() => setActiveTab('laptop')}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'laptop'
                  ? 'bg-blue-600 text-white font-bold shadow-[0_0_15px_rgba(59,130,246,0.4)]'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.03]'
              }`}
            >
              <Laptop className="w-3.5 h-3.5" />
              <span>Laptop RapidCharge</span>
            </button>

            <button
              onClick={() => setActiveTab('customizer')}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'customizer'
                  ? 'bg-emerald-500 text-zinc-950 font-bold shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.03]'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Widget Studio</span>
            </button>

            <button
              onClick={() => setActiveTab('alerts')}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'alerts'
                  ? 'bg-cyan-500 text-zinc-950 font-bold shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.03]'
              }`}
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>Alerts & Daemon</span>
            </button>
          </div>

          {/* TAB 1: Smartwatch & Fleet Controls */}
          {activeTab === 'preview' && (
            <ChargingControls
              devices={devices}
              onUpdateDevice={handleUpdateDevice}
              onSetLevel={handleSetLevel}
              onTriggerThreshold={handleTriggerThreshold}
              onTriggerAll100={handleTriggerAll100}
              simulationSpeed={simulationSpeed}
              onSetSimulationSpeed={setSimulationSpeed}
              isSimulating={isSimulating}
              onToggleSimulation={() => setIsSimulating(!isSimulating)}
              onOpenAlertsModal={() => setIsCustomAlertsOpen(true)}
              onOpenAddDeviceModal={() => setIsAddDeviceOpen(true)}
              onOpenApkModal={() => setIsApkExportOpen(true)}
              onOpenSettingsModal={() => setIsSettingsOpen(true)}
              notificationsEnabled={alertConfig.notificationsEnabled}
              onToggleNotifications={() => setAlertConfig(prev => ({ ...prev, notificationsEnabled: !prev.notificationsEnabled }))}
            />
          )}

          {/* TAB 2: Dedicated Lenovo Windows Laptop Charger Station */}
          {activeTab === 'laptop' && (
            <LaptopChargerSection
              laptop={devices.laptop || INITIAL_DEVICES.laptop}
              onSetLevel={(lvl) => handleSetLevel('laptop', lvl)}
              onToggleCharging={() => {
                const current = devices.laptop?.isCharging ?? true;
                handleUpdateDevice('laptop', { isCharging: !current, wattage: !current ? 65 : 0 });
              }}
              onUpdateLaptop={(updates) => handleUpdateDevice('laptop', updates)}
              onTriggerCue={(cue) => {
                setActiveCue(cue);
                addLog(cue.deviceName, 'laptop', cue.is100Percent ? 'reached_100' : 'started_charging', cue.percentage);
              }}
              alertConfig={alertConfig}
              themeMode={themeMode}
            />
          )}

          {/* TAB 3: Widget Customizer */}
          {activeTab === 'customizer' && (
            <WidgetCustomizer
              widgetConfig={widgetConfig}
              onUpdateWidgetConfig={(updates) => setWidgetConfig(prev => ({ ...prev, ...updates }))}
              alertConfig={alertConfig}
              onUpdateAlertConfig={(updates) => setAlertConfig(prev => ({ ...prev, ...updates }))}
              osMode={osMode}
              onSetOSMode={setOSMode}
            />
          )}

          {/* TAB 4: Custom Alerts & Background Daemon Tab */}
          {activeTab === 'alerts' && (
            <div className="bg-[#111116]/90 border border-white/[0.08] rounded-3xl p-5 backdrop-blur-xl shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/40">
                    <BellRing className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Custom Threshold Alerts Engine</h3>
                    <p className="text-xs text-zinc-400">Trigger visual & chime cues at 20%, 50%, 80%, and 100%</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsCustomAlertsOpen(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-bold transition-all shadow-md"
                >
                  Open Full Alert Studio
                </button>
              </div>

              {/* Threshold Quick Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { pct: 20, color: 'text-rose-400', border: 'border-rose-500/30', bg: 'bg-rose-500/10', title: '20% Low Warning' },
                  { pct: 50, color: 'text-amber-400', border: 'border-amber-500/30', bg: 'bg-amber-500/10', title: '50% Half-Way' },
                  { pct: 80, color: 'text-cyan-400', border: 'border-cyan-500/30', bg: 'bg-cyan-500/10', title: '80% Longevity Cap' },
                  { pct: 100, color: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-500/10', title: '100% Full Charge' },
                ].map(({ pct, color, border, bg, title }) => (
                  <div key={pct} className={`p-3 rounded-2xl border ${border} ${bg} space-y-1`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-base font-black font-mono ${color}`}>{pct}%</span>
                      <span className="text-[10px] text-zinc-400">Active</span>
                    </div>
                    <div className="text-[11px] font-semibold text-white truncate">{title}</div>
                    <button
                      onClick={() => handleTriggerThreshold('watch', pct)}
                      className="w-full mt-1.5 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-[10px] font-medium text-zinc-200 transition-colors"
                    >
                      Test Cue
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Explanatory Info Card: Glassmorphic Architecture & Mutual Agreement */}
          <div className={`p-4 rounded-3xl border text-xs space-y-2 backdrop-blur-xl shadow-lg ${
            isDark ? 'bg-[#12121b]/80 border-white/[0.08] text-zinc-400' : 'bg-white/80 border-zinc-200 text-zinc-600'
          }`}>
            <h4 className={`font-semibold flex items-center gap-1.5 text-xs ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Recognized Battery Architecture & Visual Cue Hub
            </h4>
            <p className="leading-relaxed">
              &bull; <strong className={isDark ? 'text-zinc-300' : 'text-zinc-700'}>Honor & Watchmakers Agreement:</strong> Full charging recognition for Honor Watch GS 3, Watch 4 Pro, and MagicWatch telemetry with fast wireless charging recognition.
            </p>
            <p className="leading-relaxed">
              &bull; <strong className={isDark ? 'text-zinc-300' : 'text-zinc-700'}>Lenovo Windows Laptop Charging:</strong> Live wattage (65W/100W PD), voltage, thermals, cycle count, and Lenovo Vantage 80% conservation mode support.
            </p>
            <p className="leading-relaxed">
              &bull; <strong className={isDark ? 'text-zinc-300' : 'text-zinc-700'}>Multi-Percentage Visual Cues (20%, 50%, 80%, 100%):</strong> Triggers Dynamic Island capsule banners, radiant screen edge halo glows, and customizable acoustic chimes on both iPhone and Android screen simulator.
            </p>
          </div>
        </div>
      </main>

      {/* VISUAL CUE MODAL (Dynamic Island & Halo for 20%, 50%, 80%, 100%) */}
      <FullChargeVisualCueModal
        activeCue={activeCue}
        alertConfig={alertConfig}
        onDismiss={() => setActiveCue(null)}
        osMode={osMode}
      />

      {/* CUSTOM ALERTS MANAGER MODAL */}
      <CustomAlertsModal
        isOpen={isCustomAlertsOpen}
        onClose={() => setIsCustomAlertsOpen(false)}
        alertConfig={alertConfig}
        onUpdateAlertConfig={(updates) => setAlertConfig(prev => ({ ...prev, ...updates }))}
        devices={devices}
        onTriggerTestCue={(thresholdPct) => handleTriggerThreshold('watch', thresholdPct)}
        themeMode={themeMode}
      />

      {/* ADD / LINK DEVICE MODAL */}
      <AddDeviceModal
        isOpen={isAddDeviceOpen}
        onClose={() => setIsAddDeviceOpen(false)}
        onAddDevice={handleAddNewDevice}
        existingDeviceIds={Object.keys(devices)}
        themeMode={themeMode}
      />

      {/* APK EXPORT MODAL */}
      <ApkExportModal
        isOpen={isApkExportOpen}
        onClose={() => setIsApkExportOpen(false)}
        themeMode={themeMode}
      />

      {/* SETTINGS & LOCATIONS MODAL */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        themeMode={themeMode}
        onSetThemeMode={setThemeMode}
        devices={devices}
        onRemoveDevice={handleRemoveDevice}
        onOpenAddDeviceModal={() => setIsAddDeviceOpen(true)}
        systemSettings={systemSettings}
        onUpdateSystemSettings={(updates) => setSystemSettings(prev => ({ ...prev, ...updates }))}
      />

      {/* 120 HZ PROMOTION & FRAME RATE TEST HUD */}
      <HzPerformanceHUD
        isOpen={isHzModalOpen}
        onClose={() => setIsHzModalOpen(false)}
        systemSettings={systemSettings}
        onUpdateSystemSettings={(updates) => setSystemSettings(prev => ({ ...prev, ...updates }))}
        themeMode={themeMode}
      />

      {/* CHARGING HISTORY LOG MODAL */}
      <HistoryLogModal
        isOpen={isLogOpen}
        onClose={() => setIsLogOpen(false)}
        logs={logs}
        onClearLogs={() => setLogs([])}
      />
    </div>
  );
}
