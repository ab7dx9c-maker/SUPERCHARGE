import React from 'react';
import { motion } from 'motion/react';
import { Zap, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { DeviceBattery, WidgetCustomization, DeviceCategory } from '../types';
import { COLOR_PRESETS } from '../data/defaults';
import { DeviceIcon } from './DeviceIcons';

interface WidgetRendererProps {
  customization: WidgetCustomization;
  devices: Record<string, DeviceBattery>;
  onDeviceClick?: (id: DeviceCategory) => void;
  isCompactInPhone?: boolean;
}

export const WidgetRenderer: React.FC<WidgetRendererProps> = ({
  customization,
  devices,
  onDeviceClick,
  isCompactInPhone = false,
}) => {
  const {
    type,
    shape,
    colorPreset,
    customAccentColor,
    customBgColor,
    glassmorphism,
    showPercentages,
    showTimeRemaining,
    showWattage,
    showGlowOnFull,
    size,
    enabledDevices,
    borderThickness,
    accentGlow,
  } = customization;

  const preset = colorPreset === 'custom' 
    ? {
        accent: customAccentColor || '#10b981',
        secondaryAccent: customAccentColor || '#34d399',
        bgDark: customBgColor || '#090d16',
        bgLight: '#ffffff',
        textColor: customAccentColor || '#10b981',
        ringGlow: `${customAccentColor}66`,
        badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      }
    : COLOR_PRESETS[colorPreset] || COLOR_PRESETS.emerald_neon;

  const activeDevices = (Object.keys(enabledDevices) as DeviceCategory[])
    .filter(cat => enabledDevices[cat] && devices[cat])
    .map(cat => devices[cat]);

  // Shape class calculation
  const getShapeClass = () => {
    switch (shape) {
      case 'pill':
        return 'rounded-full';
      case 'organic_petal':
        return 'rounded-[2rem] rounded-tr-sm rounded-bl-sm';
      case 'sharp_card':
        return 'rounded-md';
      case 'circular':
        return 'rounded-full aspect-square flex items-center justify-center';
      case 'floating_glass':
        return 'rounded-3xl backdrop-blur-xl shadow-2xl';
      case 'squircle':
      default:
        return 'rounded-2xl';
    }
  };

  const getBorderClass = () => {
    if (borderThickness === 'none') return 'border-0';
    if (borderThickness === 'bold') return 'border-2 border-white/20 shadow-lg';
    return 'border border-white/10';
  };

  const containerBgStyle: React.CSSProperties = {
    backgroundColor: glassmorphism ? `${preset.bgDark}cc` : preset.bgDark,
    borderColor: preset.accent + '33',
    boxShadow: accentGlow ? `0 10px 30px -10px ${preset.ringGlow}` : undefined,
  };

  // Helper for Circular Ring
  const renderCircleRing = (dev: DeviceBattery, radius = 28, strokeWidth = 5) => {
    const normalizedRadius = radius - strokeWidth * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (dev.level / 100) * circumference;
    const isFull = dev.level >= 100;

    return (
      <div 
        key={dev.id} 
        onClick={() => onDeviceClick?.(dev.category)}
        className="relative flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300 cursor-pointer hover:bg-white/5 group"
      >
        <div className="relative flex items-center justify-center">
          {/* Pulsing ring aura if 100% full */}
          {isFull && showGlowOnFull && (
            <motion.div 
              animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.7, 0.3] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute inset-0 rounded-full"
              style={{ backgroundColor: preset.accent, filter: 'blur(8px)' }}
            />
          )}

          <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
            {/* Background track */}
            <circle
              stroke="currentColor"
              fill="transparent"
              strokeWidth={strokeWidth}
              className="text-white/10"
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
            {/* Progress track */}
            <motion.circle
              stroke={isFull ? '#10b981' : preset.accent}
              fill="transparent"
              strokeWidth={strokeWidth}
              strokeDasharray={`${circumference} ${circumference}`}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              strokeLinecap="round"
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
          </svg>

          {/* Center Device Icon & Charging bolt */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
            <DeviceIcon 
              category={dev.category} 
              className={radius > 26 ? "w-4 h-4 text-white/90" : "w-3.5 h-3.5 text-white/90"} 
            />
            {dev.isCharging && (
              <Zap 
                className="w-2.5 h-2.5 absolute -top-0.5 -right-0.5 text-amber-300 fill-amber-300 animate-bounce" 
              />
            )}
            {isFull && (
              <CheckCircle2 
                className="w-3 h-3 absolute -bottom-0.5 -right-0.5 text-emerald-400 fill-emerald-950" 
              />
            )}
          </div>
        </div>

        {/* Level and Label */}
        <div className="mt-1.5 text-center">
          {showPercentages && (
            <div className="text-xs font-bold tracking-tight text-white flex items-center justify-center gap-0.5">
              <span>{Math.round(dev.level)}%</span>
              {isFull && (
                <Sparkles className="w-2.5 h-2.5 text-emerald-400 inline animate-pulse" />
              )}
            </div>
          )}
          <span className="text-[10px] text-zinc-400 font-medium truncate max-w-[64px] block">
            {dev.category === 'watch' ? 'Watch' :
             dev.category === 'earbuds_left' ? 'Left' :
             dev.category === 'earbuds_right' ? 'Right' :
             dev.category === 'earbuds_case' ? 'Case' : 'Phone'}
          </span>
          {showWattage && dev.isCharging && dev.wattage > 0 && (
            <span className="text-[9px] text-amber-300/90 font-mono block">
              {dev.wattage}W
            </span>
          )}
        </div>
      </div>
    );
  };

  // 1. Ring Cluster View
  if (type === 'ring_cluster') {
    return (
      <div
        style={containerBgStyle}
        className={`w-full p-3.5 transition-all text-white backdrop-blur-md select-none ${getShapeClass()} ${getBorderClass()}`}
      >
        <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-2">
          <div className="flex items-center gap-1.5">
            <div 
              className="w-2 h-2 rounded-full animate-pulse" 
              style={{ backgroundColor: preset.accent }}
            />
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
              Battery Fleet
            </span>
          </div>
          <span className="text-[10px] text-zinc-400 font-medium">
            {activeDevices.filter(d => d.level >= 100).length}/{activeDevices.length} 100% Charged
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1 items-center justify-items-center">
          {activeDevices.map((dev) => renderCircleRing(dev, isCompactInPhone ? 24 : 28, isCompactInPhone ? 4 : 5))}
        </div>
      </div>
    );
  }

  // 2. Modular Status Bars
  if (type === 'modular_bars') {
    return (
      <div
        style={containerBgStyle}
        className={`w-full p-3.5 transition-all text-white backdrop-blur-md select-none space-y-2.5 ${getShapeClass()} ${getBorderClass()}`}
      >
        <div className="flex items-center justify-between pb-1 border-b border-white/10">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            Power Matrix
          </span>
          <span className="text-[10px] text-zinc-400">Live Status</span>
        </div>

        <div className="space-y-2">
          {activeDevices.map((dev) => {
            const isFull = dev.level >= 100;
            return (
              <div
                key={dev.id}
                onClick={() => onDeviceClick?.(dev.category)}
                className={`p-2 rounded-xl transition-all cursor-pointer hover:bg-white/5 border ${
                  isFull ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-white/5 bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <div 
                      className="p-1 rounded-md"
                      style={{ backgroundColor: `${preset.accent}22`, color: isFull ? '#10b981' : preset.accent }}
                    >
                      <DeviceIcon category={dev.category} className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-medium text-zinc-200">
                      {dev.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {dev.isCharging && (
                      <span className="text-[10px] text-amber-300 font-mono flex items-center gap-0.5">
                        <Zap className="w-3 h-3 fill-amber-300 animate-bounce" />
                        {showWattage && `${dev.wattage}W`}
                      </span>
                    )}
                    {isFull && (
                      <span className="px-1.5 py-0.5 text-[9px] font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" /> 100%
                      </span>
                    )}
                    {showPercentages && !isFull && (
                      <span className="text-xs font-bold text-white font-mono">
                        {Math.round(dev.level)}%
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden relative">
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      backgroundColor: isFull ? '#10b981' : preset.accent,
                      boxShadow: isFull ? '0 0 10px #10b981' : undefined,
                    }}
                    animate={{ width: `${dev.level}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>

                {/* Sub details: time remaining */}
                {showTimeRemaining && dev.isCharging && !isFull && (
                  <div className="mt-1 flex items-center justify-between text-[9px] text-zinc-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5 text-zinc-500" />
                      ~{dev.timeRemainingMins}m to full
                    </span>
                    <span className="text-zinc-500">Health: {dev.healthPercentage}%</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 3. Compact Pill / Capsule
  if (type === 'compact_pill') {
    return (
      <div
        style={containerBgStyle}
        className={`w-full p-2.5 transition-all text-white backdrop-blur-md select-none ${getShapeClass()} ${getBorderClass()}`}
      >
        <div className="flex items-center justify-around gap-1">
          {activeDevices.map((dev) => {
            const isFull = dev.level >= 100;
            return (
              <div
                key={dev.id}
                onClick={() => onDeviceClick?.(dev.category)}
                className="flex flex-col items-center p-1 rounded-lg cursor-pointer hover:bg-white/5"
              >
                <div className="relative">
                  <div 
                    className={`w-7 h-7 rounded-full flex items-center justify-center border ${
                      isFull ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300' : 'border-white/20 bg-white/5 text-zinc-200'
                    }`}
                  >
                    <DeviceIcon category={dev.category} className="w-3.5 h-3.5" />
                  </div>
                  {dev.isCharging && (
                    <Zap className="w-2.5 h-2.5 absolute -top-1 -right-1 text-amber-300 fill-amber-300" />
                  )}
                </div>
                <span className={`text-[10px] font-bold mt-1 ${isFull ? 'text-emerald-400' : 'text-zinc-300'}`}>
                  {Math.round(dev.level)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. Material You Organic Shapes (Android 14/15 inspired)
  if (type === 'material_you_shapes') {
    return (
      <div
        style={containerBgStyle}
        className={`w-full p-4 transition-all text-white select-none rounded-[28px] ${getBorderClass()}`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold tracking-wide text-zinc-300">
            Android Device Glance
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-zinc-300">
            Material You
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {activeDevices.slice(0, 4).map((dev) => {
            const isFull = dev.level >= 100;
            return (
              <div
                key={dev.id}
                onClick={() => onDeviceClick?.(dev.category)}
                className={`p-3 rounded-2xl transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                  isFull 
                    ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-100' 
                    : 'bg-zinc-800/60 border border-white/5 text-zinc-100'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-1.5 rounded-xl bg-white/10">
                    <DeviceIcon category={dev.category} className="w-4 h-4" />
                  </div>
                  {dev.isCharging && (
                    <div className="flex items-center gap-0.5 text-amber-300 text-[10px] font-mono">
                      <Zap className="w-3 h-3 fill-amber-300" />
                    </div>
                  )}
                  {isFull && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                </div>

                <div>
                  <div className="text-lg font-black tracking-tight leading-none">
                    {Math.round(dev.level)}%
                  </div>
                  <div className="text-[10px] text-zinc-400 font-medium truncate mt-0.5">
                    {dev.name.split(' ')[0]} {dev.category === 'earbuds_left' ? 'L' : dev.category === 'earbuds_right' ? 'R' : ''}
                  </div>
                </div>

                {/* Bottom fill line */}
                <div className="w-full h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
                  <div 
                    className="h-full rounded-full" 
                    style={{ 
                      width: `${dev.level}%`, 
                      backgroundColor: isFull ? '#10b981' : preset.accent 
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 5. Radial Power Dial (Futuristic Tachometer)
  if (type === 'radial_dial') {
    return (
      <div
        style={containerBgStyle}
        className={`w-full p-4 transition-all text-white select-none ${getShapeClass()} ${getBorderClass()}`}
      >
        <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            Radial Volt Meters
          </span>
          <span className="text-[10px] text-zinc-400">Multi-Channel</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {activeDevices.slice(0, 3).map((dev) => {
            const isFull = dev.level >= 100;
            return (
              <div 
                key={dev.id}
                onClick={() => onDeviceClick?.(dev.category)}
                className="flex flex-col items-center p-2 rounded-xl bg-white/5 border border-white/5 cursor-pointer hover:bg-white/10"
              >
                <div className="relative w-14 h-14 flex items-center justify-center">
                  <svg className="w-14 h-14 -rotate-90">
                    <circle
                      cx="28"
                      cy="28"
                      r="22"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="transparent"
                      className="text-white/10"
                    />
                    <circle
                      cx="28"
                      cy="28"
                      r="22"
                      stroke={isFull ? '#10b981' : preset.accent}
                      strokeWidth="4"
                      fill="transparent"
                      strokeDasharray={138}
                      strokeDashoffset={138 - (138 * dev.level) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[11px] font-black">{Math.round(dev.level)}%</span>
                  </div>
                </div>
                <span className="text-[10px] text-zinc-300 font-medium mt-1 truncate max-w-[50px]">
                  {dev.name.split(' ')[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 6. Lockscreen Complication
  if (type === 'lockscreen_complication') {
    return (
      <div 
        className="w-full p-2.5 rounded-2xl bg-black/60 backdrop-blur-md border border-white/20 text-white select-none flex items-center justify-around"
      >
        {activeDevices.map(dev => {
          const isFull = dev.level >= 100;
          return (
            <div 
              key={dev.id}
              onClick={() => onDeviceClick?.(dev.category)}
              className="flex items-center gap-1.5 p-1 rounded-lg cursor-pointer hover:bg-white/10"
            >
              <div className="relative flex items-center justify-center w-6 h-6 rounded-full border border-white/30 bg-white/10">
                <DeviceIcon category={dev.category} className="w-3 h-3 text-white" />
                {dev.isCharging && (
                  <Zap className="w-2 h-2 absolute -top-0.5 -right-0.5 text-amber-300 fill-amber-300" />
                )}
              </div>
              <span className={`text-xs font-bold ${isFull ? 'text-emerald-400' : 'text-white'}`}>
                {Math.round(dev.level)}%
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  // 7. Dynamic Capsule / Island
  return (
    <div
      style={containerBgStyle}
      className={`w-full p-3 transition-all text-white backdrop-blur-md select-none rounded-full ${getBorderClass()} flex items-center justify-between px-4`}
    >
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
          <Zap className="w-3.5 h-3.5 fill-current" />
        </div>
        <div className="text-left">
          <div className="text-xs font-bold text-white">Smart Charge Fleet</div>
          <div className="text-[10px] text-zinc-400">
            {activeDevices.filter(d => d.isCharging).length} Charging Active
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {activeDevices.slice(0, 3).map(d => (
          <div key={d.id} className="text-right">
            <span className={`text-xs font-mono font-bold ${d.level >= 100 ? 'text-emerald-400' : 'text-white'}`}>
              {Math.round(d.level)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
