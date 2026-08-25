import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wifi, 
  Battery as BatteryIcon, 
  Lock, 
  Flashlight, 
  Camera, 
  Zap, 
  CheckCircle2, 
  Sparkles, 
  Music, 
  Heart, 
  MapPin, 
  Settings, 
  Smartphone,
  Sun,
  Moon,
  Clock as ClockIcon
} from 'lucide-react';
import { DeviceBattery, WidgetCustomization, OSMode, ScreenViewMode, DeviceCategory } from '../types';
import { WidgetRenderer } from './WidgetRenderer';
import { DeviceIcon } from './DeviceIcons';

interface DeviceSimulatorProps {
  devices: Record<string, DeviceBattery>;
  widgetConfig: WidgetCustomization;
  osMode: OSMode;
  onSelectDevice?: (id: DeviceCategory) => void;
  onTriggerTestCharge?: (id: DeviceCategory) => void;
}

export const DeviceSimulator: React.FC<DeviceSimulatorProps> = ({
  devices,
  widgetConfig,
  osMode,
  onSelectDevice,
  onTriggerTestCharge,
}) => {
  const [screenMode, setScreenMode] = useState<ScreenViewMode>('home');
  const [currentTime, setCurrentTime] = useState<string>('09:41');
  const [currentDate, setCurrentDate] = useState<string>('Monday, August 24');
  const [dynamicIslandExpanded, setDynamicIslandExpanded] = useState<boolean>(false);

  // Keep simulated time updated
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const mins = now.getMinutes().toString().padStart(2, '0');
      setCurrentTime(`${hours}:${mins}`);
      const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' };
      setCurrentDate(now.toLocaleDateString('en-US', options));
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  const watchDev = devices.watch;
  const budsLeft = devices.earbuds_left;
  const budsRight = devices.earbuds_right;
  const budsCase = devices.earbuds_case;
  const phoneDev = devices.phone;

  const anyCharging = (Object.values(devices) as DeviceBattery[]).some(d => d.isCharging);
  const fullDevices = (Object.values(devices) as DeviceBattery[]).filter(d => d.level >= 100);

  return (
    <div className="flex flex-col items-center">
      {/* Device View Mode Switcher Header */}
      <div className="flex items-center gap-1.5 p-1 bg-[#121218]/90 rounded-2xl border border-white/[0.08] mb-4 shadow-md backdrop-blur-xl">
        <button
          onClick={() => setScreenMode('home')}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
            screenMode === 'home' 
              ? 'bg-[#222230] text-white shadow-sm border border-white/[0.08]' 
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Home Screen
        </button>
        <button
          onClick={() => setScreenMode('lockscreen')}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
            screenMode === 'lockscreen' 
              ? 'bg-[#222230] text-white shadow-sm border border-white/[0.08]' 
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Lock Screen
        </button>
        <button
          onClick={() => setScreenMode('aod')}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1 ${
            screenMode === 'aod' 
              ? 'bg-[#222230] text-white shadow-sm border border-white/[0.08]' 
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Moon className="w-3 h-3 text-indigo-400" />
          Always-On Display
        </button>
      </div>

      {/* Realistic Mobile Device Frame (iPhone 16 Pro / Pixel 9 Pro) */}
      <div className="relative">
        {/* Outer Titanium / Aluminum Chassis */}
        <div 
          className={`relative w-[340px] sm:w-[370px] h-[720px] rounded-[52px] p-3 transition-all duration-500 shadow-2xl ${
            osMode === 'iphone'
              ? 'bg-gradient-to-b from-[#2a2a35] via-[#1a1a22] to-[#0e0e14] ring-1 ring-white/20 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.9)]'
              : 'bg-gradient-to-b from-[#242430] via-[#161620] to-[#0b0b10] ring-1 ring-white/20 rounded-[44px] shadow-[0_30px_70px_-15px_rgba(0,0,0,0.9)]'
          }`}
        >
          {/* Hardware buttons / Side switches */}
          <div className="absolute -left-1.5 top-28 w-1.5 h-12 bg-zinc-600 rounded-l-md" /> {/* Action Button */}
          <div className="absolute -left-1.5 top-44 w-1.5 h-14 bg-zinc-600 rounded-l-md" /> {/* Vol Up */}
          <div className="absolute -left-1.5 top-60 w-1.5 h-14 bg-zinc-600 rounded-l-md" /> {/* Vol Down */}
          <div className="absolute -right-1.5 top-36 w-1.5 h-20 bg-zinc-600 rounded-r-md" /> {/* Power */}

          {/* Inner OLED Glass Screen Container */}
          <div 
            className={`w-full h-full rounded-[42px] overflow-hidden relative select-none flex flex-col justify-between transition-colors duration-500 ${
              screenMode === 'aod'
                ? 'bg-black text-white'
                : osMode === 'iphone'
                  ? 'bg-gradient-to-br from-[#0c0d14] via-[#090910] to-[#050508] text-white'
                  : 'bg-gradient-to-br from-[#0a0c10] via-[#080a0f] to-[#050508] text-white'
            }`}
          >
            {/* Screen Wallpaper / Ambient Art if not AOD */}
            {screenMode !== 'aod' && (
              <div className="absolute inset-0 pointer-events-none opacity-30 mix-blend-screen overflow-hidden">
                <div className="absolute -top-20 -left-20 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl" />
                <div className="absolute bottom-10 right-0 w-72 h-72 bg-cyan-500/15 rounded-full blur-3xl" />
              </div>
            )}

            {/* TOP BAR / NOTCH / DYNAMIC ISLAND / STATUS BAR */}
            <div className="relative z-30 pt-3 px-6 pb-2">
              {/* iPhone Dynamic Island OR Android Punch Hole */}
              {osMode === 'iphone' ? (
                <div className="flex items-center justify-between">
                  {/* Left Time */}
                  <span className="text-xs font-semibold tracking-tight text-white/90">
                    {currentTime}
                  </span>

                  {/* Dynamic Island Capsule */}
                  <motion.div
                    onClick={() => setDynamicIslandExpanded(!dynamicIslandExpanded)}
                    animate={{
                      width: dynamicIslandExpanded ? 240 : (anyCharging ? 140 : 100),
                      height: dynamicIslandExpanded ? 54 : 28,
                    }}
                    transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                    className="bg-black text-white rounded-full flex items-center justify-between px-3 cursor-pointer shadow-lg border border-zinc-800/80 relative overflow-hidden"
                  >
                    {!dynamicIslandExpanded ? (
                      <>
                        <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        </div>
                        {anyCharging && (
                          <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                            <Zap className="w-3 h-3 fill-emerald-400 animate-pulse" />
                            <span>
                              {fullDevices.length > 0 ? '100% Full' : 'Charging'}
                            </span>
                          </div>
                        )}
                        <div className="w-2.5 h-2.5 rounded-full bg-indigo-900/80" />
                      </>
                    ) : (
                      <div className="w-full flex items-center justify-between px-1">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                            <Zap className="w-4 h-4 fill-emerald-400" />
                          </div>
                          <div className="text-left">
                            <div className="text-[11px] font-bold text-white">Smart Hub</div>
                            <div className="text-[9px] text-zinc-400">
                              {fullDevices.length > 0 ? `${fullDevices[0].name} 100%` : 'Active Devices'}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-emerald-400 font-mono">
                            {fullDevices.length > 0 ? '100%' : `${Math.round(watchDev?.level || 0)}%`}
                          </span>
                        </div>
                      </div>
                    )}
                  </motion.div>

                  {/* Right Status Icons */}
                  <div className="flex items-center gap-1.5 text-white/90">
                    <Wifi className="w-3.5 h-3.5" />
                    <div className="flex items-center gap-0.5">
                      <span className="text-[10px] font-semibold">{Math.round(phoneDev?.level || 100)}%</span>
                      <BatteryIcon className="w-4 h-4 text-emerald-400" />
                    </div>
                  </div>
                </div>
              ) : (
                /* Android Status Bar with Center Punch Hole */
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-white/90">
                      {currentTime}
                    </span>
                    <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      120Hz
                    </span>
                  </div>
                  {/* Punch hole camera */}
                  <div className="w-4 h-4 rounded-full bg-black border border-zinc-700/80 shadow-inner" />
                  <div className="flex items-center gap-1.5 text-white/90 text-xs">
                    <span className="text-[9px] font-mono text-cyan-400">5G</span>
                    <Wifi className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-medium">{Math.round(phoneDev?.level || 100)}%</span>
                    <BatteryIcon className="w-4 h-4 text-emerald-400" />
                  </div>
                </div>
              )}
            </div>

            {/* SCREEN VIEW 1: HOME SCREEN */}
            {screenMode === 'home' && (
              <div className="flex-1 flex flex-col justify-between p-4 z-10 overflow-y-auto custom-scrollbar">
                {/* Top Section: The Custom Live Battery Widget */}
                <div className="mt-2">
                  <div className="mb-1.5 flex items-center justify-between px-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">
                      Charging Status Widget
                    </span>
                    <span className="text-[10px] text-emerald-400 font-medium">
                      Live Sync
                    </span>
                  </div>

                  {/* RENDER USER'S CUSTOMIZED WIDGET */}
                  <WidgetRenderer
                    customization={widgetConfig}
                    devices={devices}
                    onDeviceClick={onSelectDevice}
                    isCompactInPhone={true}
                  />
                </div>

                {/* 100% Full Notification Card (if any device is 100%) */}
                {fullDevices.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="my-2 p-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-white backdrop-blur-md flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-xl bg-emerald-500/30 text-emerald-300">
                        <DeviceIcon category={fullDevices[0].category} className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-emerald-300 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          {fullDevices[0].name} 100%
                        </div>
                        <div className="text-[9px] text-zinc-300">
                          Charged & ready to go
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => onSelectDevice?.(fullDevices[0].category)}
                      className="px-2 py-1 bg-emerald-500 text-zinc-950 font-bold text-[10px] rounded-lg shadow-sm"
                    >
                      View
                    </button>
                  </motion.div>
                )}

                {/* Simulated App Icon Grid */}
                <div className="grid grid-cols-4 gap-3.5 my-3 px-1">
                  {[
                    { label: 'Watch', icon: <DeviceIcon category="watch" className="w-5 h-5 text-white" />, color: 'bg-zinc-800' },
                    { label: 'Music', icon: <Music className="w-5 h-5 text-white" />, color: 'bg-rose-500' },
                    { label: 'Health', icon: <Heart className="w-5 h-5 text-white" />, color: 'bg-emerald-600' },
                    { label: 'Maps', icon: <MapPin className="w-5 h-5 text-white" />, color: 'bg-blue-500' },
                  ].map((app, idx) => (
                    <div key={idx} className="flex flex-col items-center group cursor-pointer">
                      <div className={`w-12 h-12 rounded-2xl ${app.color} flex items-center justify-center shadow-md transition-transform group-hover:scale-105`}>
                        {app.icon}
                      </div>
                      <span className="text-[10px] text-zinc-200 mt-1 font-medium">
                        {app.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Dock at bottom */}
                <div className="p-2 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/10 flex items-center justify-around">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500 flex items-center justify-center shadow-sm">
                    <Smartphone className="w-5 h-5 text-white" />
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-sm">
                    <Music className="w-5 h-5 text-white" />
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-zinc-800 flex items-center justify-center shadow-sm">
                    <Settings className="w-5 h-5 text-white" />
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-blue-500 flex items-center justify-center shadow-sm">
                    <Camera className="w-5 h-5 text-white" />
                  </div>
                </div>
              </div>
            )}

            {/* SCREEN VIEW 2: LOCK SCREEN */}
            {screenMode === 'lockscreen' && (
              <div className="flex-1 flex flex-col justify-between p-6 z-10 text-center">
                {/* Lock icon & Time */}
                <div className="mt-4">
                  <div className="flex justify-center mb-1 text-white/70">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-semibold text-zinc-300 tracking-wide">
                    {currentDate}
                  </div>
                  <div className="text-6xl font-extrabold tracking-tight text-white my-1 drop-shadow-md">
                    {currentTime}
                  </div>

                  {/* Lock Screen Battery Complication Widget */}
                  <div className="mt-4">
                    <div className="p-3 rounded-2xl bg-black/40 backdrop-blur-md border border-white/15">
                      <div className="text-[10px] text-zinc-400 font-medium mb-2 uppercase tracking-wider">
                        Connected Accessories
                      </div>
                      <div className="grid grid-cols-4 gap-1 items-center">
                        {[watchDev, budsLeft, budsRight, budsCase].filter(Boolean).map((d) => {
                          const isFull = d.level >= 100;
                          return (
                            <div key={d.id} className="flex flex-col items-center">
                              <div className="relative">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                  isFull ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-400' : 'bg-white/10 text-white'
                                }`}>
                                  <DeviceIcon category={d.category} className="w-4 h-4" />
                                </div>
                                {d.isCharging && (
                                  <Zap className="w-2.5 h-2.5 absolute -top-1 -right-1 text-amber-300 fill-amber-300" />
                                )}
                              </div>
                              <span className={`text-[10px] font-bold mt-1 ${isFull ? 'text-emerald-400' : 'text-zinc-200'}`}>
                                {Math.round(d.level)}%
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Visual 100% Full Notification on Lock Screen */}
                  {fullDevices.length > 0 && (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="mt-4 p-3 rounded-2xl bg-emerald-950/80 border border-emerald-400/60 shadow-[0_0_30px_rgba(16,185,129,0.3)] text-left flex items-center gap-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-emerald-500/30 border border-emerald-400 flex items-center justify-center text-emerald-300">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-bold text-emerald-300 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          {fullDevices[0].name}
                        </div>
                        <div className="text-[10px] text-zinc-300">
                          100% Full &bull; Ready to unplug
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Bottom Torch & Camera shortcuts */}
                <div className="flex items-center justify-between px-2 mb-2">
                  <div className="w-11 h-11 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center text-white shadow-lg cursor-pointer hover:bg-white/25">
                    <Flashlight className="w-5 h-5" />
                  </div>
                  <div className="w-11 h-11 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center text-white shadow-lg cursor-pointer hover:bg-white/25">
                    <Camera className="w-5 h-5" />
                  </div>
                </div>
              </div>
            )}

            {/* SCREEN VIEW 3: ALWAYS ON DISPLAY (AOD) */}
            {screenMode === 'aod' && (
              <div className="flex-1 flex flex-col items-center justify-center p-6 z-10 text-center">
                <div className="text-xs text-zinc-500 font-medium tracking-wide">
                  {currentDate}
                </div>
                <div className="text-5xl font-light text-zinc-200 tracking-tight my-2">
                  {currentTime}
                </div>

                {/* Ambient Minimal Glowing Battery Badges */}
                <div className="mt-8 flex items-center justify-center gap-4">
                  {[watchDev, budsLeft, budsRight, budsCase].filter(Boolean).map(dev => {
                    const isFull = dev.level >= 100;
                    return (
                      <div key={dev.id} className="flex flex-col items-center">
                        <div className="relative">
                          <div className={`w-8 h-8 rounded-full border flex items-center justify-center ${
                            isFull 
                              ? 'border-emerald-400 text-emerald-400 shadow-[0_0_12px_#10b981]' 
                              : 'border-zinc-700 text-zinc-400'
                          }`}>
                            <DeviceIcon category={dev.category} className="w-3.5 h-3.5" />
                          </div>
                          {dev.isCharging && (
                            <Zap className="w-2 h-2 absolute -top-0.5 -right-0.5 text-amber-400 fill-amber-400" />
                          )}
                        </div>
                        <span className={`text-[10px] font-mono mt-1 ${isFull ? 'text-emerald-400 font-bold' : 'text-zinc-500'}`}>
                          {Math.round(dev.level)}%
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-12 text-[10px] text-zinc-600 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-500/60" />
                  Always-On Display Battery Pulse
                </div>
              </div>
            )}

            {/* Bottom Home Indicator Bar */}
            <div className="w-full flex justify-center pb-2 z-30 pointer-events-none">
              <div className="w-32 h-1 bg-white/40 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
