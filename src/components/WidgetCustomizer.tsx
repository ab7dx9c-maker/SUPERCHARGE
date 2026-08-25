import React from 'react';
import { 
  Palette, 
  Shapes, 
  LayoutGrid, 
  Eye, 
  Sliders, 
  BellRing, 
  Sparkles, 
  Volume2,
  Check,
  Smartphone
} from 'lucide-react';
import { 
  WidgetCustomization, 
  WidgetType, 
  WidgetShape, 
  ColorThemePreset, 
  FullChargeAlertConfig, 
  DeviceCategory,
  OSMode 
} from '../types';
import { COLOR_PRESETS } from '../data/defaults';
import { DeviceIcon } from './DeviceIcons';
import { playFullChargeChime } from '../utils/audio';

interface WidgetCustomizerProps {
  widgetConfig: WidgetCustomization;
  onUpdateWidgetConfig: (updates: Partial<WidgetCustomization>) => void;
  alertConfig: FullChargeAlertConfig;
  onUpdateAlertConfig: (updates: Partial<FullChargeAlertConfig>) => void;
  osMode: OSMode;
  onSetOSMode: (mode: OSMode) => void;
}

export const WidgetCustomizer: React.FC<WidgetCustomizerProps> = ({
  widgetConfig,
  onUpdateWidgetConfig,
  alertConfig,
  onUpdateAlertConfig,
  osMode,
  onSetOSMode,
}) => {
  const widgetTypes: { id: WidgetType; label: string; desc: string }[] = [
    { id: 'ring_cluster', label: 'Ring Cluster', desc: 'Concentric multi-device battery rings' },
    { id: 'modular_bars', label: 'Modular Bars', desc: 'Status rows with wattage & time left' },
    { id: 'compact_pill', label: 'Compact Capsule', desc: 'Minimalist horizontal pill with micro dials' },
    { id: 'material_you_shapes', label: 'Material You', desc: 'Android dynamic cards with organic shapes' },
    { id: 'radial_dial', label: 'Radial Volt Dials', desc: 'Futuristic tachometer gauge meters' },
    { id: 'lockscreen_complication', label: 'Lock Complication', desc: 'High-contrast inline lockscreen dials' },
  ];

  const shapes: { id: WidgetShape; label: string; iconShape: string }[] = [
    { id: 'squircle', label: 'Squircle (iOS)', iconShape: 'rounded-xl' },
    { id: 'pill', label: 'Smooth Capsule', iconShape: 'rounded-full' },
    { id: 'organic_petal', label: 'Material Petal', iconShape: 'rounded-[16px] rounded-tr-xs' },
    { id: 'sharp_card', label: 'Clean Sharp', iconShape: 'rounded-sm' },
    { id: 'floating_glass', label: 'Frosted Glass', iconShape: 'rounded-2xl border-2' },
  ];

  const toggleDevice = (devCat: DeviceCategory) => {
    onUpdateWidgetConfig({
      enabledDevices: {
        ...widgetConfig.enabledDevices,
        [devCat]: !widgetConfig.enabledDevices[devCat],
      },
    });
  };

  const testAudioTone = (tone: typeof alertConfig.soundTone) => {
    onUpdateAlertConfig({ soundTone: tone });
    playFullChargeChime(tone);
  };

  return (
    <div className="bg-[#111116]/90 border border-white/[0.08] rounded-3xl p-5 backdrop-blur-xl shadow-xl text-white space-y-6">
      {/* Header & Platform Mode */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Palette className="w-4 h-4 text-emerald-400" />
            Widget & Visual Cue Studio
          </h2>
          <p className="text-xs text-zinc-400 font-light">
            Customize widget layouts, shapes, color aesthetics & 100% full charge alerts
          </p>
        </div>

        {/* Platform Switcher */}
        <div className="flex items-center gap-1 p-0.5 bg-[#181822] rounded-2xl border border-white/[0.08]">
          <button
            onClick={() => onSetOSMode('iphone')}
            className={`px-3 py-1 rounded-xl text-xs font-medium transition-all flex items-center gap-1 ${
              osMode === 'iphone' 
                ? 'bg-zinc-950 text-emerald-400 shadow-sm border border-emerald-500/20' 
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            iPhone (iOS)
          </button>
          <button
            onClick={() => onSetOSMode('android')}
            className={`px-3 py-1 rounded-xl text-xs font-medium transition-all flex items-center gap-1 ${
              osMode === 'android' 
                ? 'bg-zinc-950 text-emerald-400 shadow-sm border border-emerald-500/20' 
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            Android (Material)
          </button>
        </div>
      </div>

      {/* SECTION 1: WIDGET TYPES */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 mb-2.5">
          <LayoutGrid className="w-3.5 h-3.5 text-emerald-400" />
          1. Widget Layout & Type
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {widgetTypes.map((t) => (
            <button
              key={t.id}
              onClick={() => onUpdateWidgetConfig({ type: t.id })}
              className={`p-3 rounded-2xl text-left border transition-all ${
                widgetConfig.type === t.id
                  ? 'bg-emerald-500/10 border-emerald-400/80 text-white shadow-md'
                  : 'bg-[#16161e]/70 border-white/[0.06] text-zinc-300 hover:bg-[#1a1a24] hover:border-white/[0.12]'
              }`}
            >
              <div className="text-xs font-semibold flex items-center justify-between">
                <span>{t.label}</span>
                {widgetConfig.type === t.id && (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                )}
              </div>
              <p className="text-[10px] text-zinc-400 mt-1 leading-snug font-light">
                {t.desc}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 2: WIDGET SHAPES */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 mb-2.5">
          <Shapes className="w-3.5 h-3.5 text-emerald-400" />
          2. Widget Corner Geometry & Shape
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {shapes.map((s) => (
            <button
              key={s.id}
              onClick={() => onUpdateWidgetConfig({ shape: s.id })}
              className={`p-2.5 rounded-2xl text-center border transition-all flex flex-col items-center gap-1.5 ${
                widgetConfig.shape === s.id
                  ? 'bg-emerald-500/15 border-emerald-400/80 text-white font-semibold'
                  : 'bg-[#16161e]/70 border-white/[0.06] text-zinc-300 hover:bg-[#1a1a24] hover:border-white/[0.12]'
              }`}
            >
              <div className={`w-5 h-5 border border-current ${s.iconShape}`} />
              <span className="text-[11px] truncate w-full">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 3: COLOR THEMES */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 mb-2.5">
          <Palette className="w-3.5 h-3.5 text-emerald-400" />
          3. Color Palette & Glow Accent
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {Object.values(COLOR_PRESETS).map((preset) => (
            <button
              key={preset.id}
              onClick={() => onUpdateWidgetConfig({ colorPreset: preset.id as ColorThemePreset })}
              className={`p-2.5 rounded-2xl border text-left transition-all flex items-center gap-2 ${
                widgetConfig.colorPreset === preset.id
                  ? 'bg-white/[0.08] border-white/80 shadow-md ring-1 ring-white/30'
                  : 'bg-[#16161e]/70 border-white/[0.06] hover:bg-[#1a1a24]'
              }`}
            >
              <div 
                className="w-4 h-4 rounded-full shadow-inner flex items-center justify-center shrink-0" 
                style={{ backgroundColor: preset.accent }}
              >
                {widgetConfig.colorPreset === preset.id && (
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-950" />
                )}
              </div>
              <span className="text-xs font-medium truncate text-zinc-200">
                {preset.name.split(' ')[0]} {preset.name.split(' ')[1] || ''}
              </span>
            </button>
          ))}
        </div>

        {/* Custom Color Selector */}
        <div className="mt-3 flex items-center gap-3 p-2.5 rounded-2xl bg-[#16161e]/70 border border-white/[0.06]">
          <input
            type="color"
            value={widgetConfig.customAccentColor || '#10b981'}
            onChange={(e) => {
              onUpdateWidgetConfig({
                colorPreset: 'custom',
                customAccentColor: e.target.value,
              });
            }}
            className="w-7 h-7 rounded-xl cursor-pointer border-0 bg-transparent"
          />
          <div className="text-xs">
            <span className="font-medium text-zinc-200">Custom Accent Hue:</span>
            <span className="text-zinc-400 ml-1.5 font-mono">
              {widgetConfig.colorPreset === 'custom' ? widgetConfig.customAccentColor : 'Preset active'}
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 4: DISPLAY DETAILS & ENABLED DEVICES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/[0.08]">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 mb-2.5">
            <Eye className="w-3.5 h-3.5 text-emerald-400" />
            Visible Info Elements
          </label>
          <div className="space-y-1.5">
            {[
              { key: 'showPercentages', label: 'Show Battery Percentage Numbers' },
              { key: 'showTimeRemaining', label: 'Show Time Remaining to 100%' },
              { key: 'showWattage', label: 'Show Live Charging Wattage' },
              { key: 'showGlowOnFull', label: 'Pulsing Glow when 100% Full' },
              { key: 'glassmorphism', label: 'Frosted Glass Background (Blur)' },
            ].map(({ key, label }) => {
              const checked = widgetConfig[key as keyof WidgetCustomization] as boolean;
              return (
                <label key={key} className="flex items-center justify-between p-2 rounded-xl bg-[#16161e]/70 border border-white/[0.06] cursor-pointer hover:bg-[#1a1a24] text-xs text-zinc-200">
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onUpdateWidgetConfig({ [key]: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-500 accent-emerald-500 cursor-pointer"
                  />
                </label>
              );
            })}
          </div>
        </div>

        {/* Enabled Accessories */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 mb-2.5">
            <Sliders className="w-3.5 h-3.5 text-emerald-400" />
            Connected Accessories
          </label>
          <div className="space-y-1.5">
            {(['watch', 'earbuds_left', 'earbuds_right', 'earbuds_case', 'laptop', 'phone'] as DeviceCategory[]).map((cat) => {
              const isEnabled = widgetConfig.enabledDevices[cat];
              const labels: Record<DeviceCategory, string> = {
                watch: 'Smartwatch (Honor / Apple)',
                earbuds_left: 'Earbuds (Left)',
                earbuds_right: 'Earbuds (Right)',
                earbuds_case: 'Earbuds Charging Case',
                laptop: 'Laptop (USB-C PD)',
                phone: 'Host Smartphone',
              };
              return (
                <div
                  key={cat}
                  onClick={() => toggleDevice(cat)}
                  className={`flex items-center justify-between p-2 rounded-xl border cursor-pointer transition-colors text-xs ${
                    isEnabled
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-white'
                      : 'bg-[#16161e]/40 border-white/[0.04] text-zinc-500'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <DeviceIcon category={cat} className="w-3.5 h-3.5" />
                    <span>{labels[cat]}</span>
                  </div>
                  <span className={`text-[10px] font-bold ${isEnabled ? 'text-emerald-400' : 'text-zinc-600'}`}>
                    {isEnabled ? 'Active' : 'Hidden'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION 5: 100% FULL CHARGE VISUAL ALERT CONFIG */}
      <div className="pt-3 border-t border-white/[0.08]">
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 mb-2.5">
          <BellRing className="w-3.5 h-3.5 text-emerald-400" />
          100% Charged Notification & Visual Cue Settings
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Sound & Tone Selector */}
          <div className="p-3 rounded-2xl bg-[#16161e]/70 border border-white/[0.06] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-200 flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                Audio Chime on 100%
              </span>
              <input
                type="checkbox"
                checked={alertConfig.soundEnabled}
                onChange={(e) => onUpdateAlertConfig({ soundEnabled: e.target.checked })}
                className="w-4 h-4 rounded text-emerald-500 accent-emerald-500 cursor-pointer"
              />
            </div>

            {alertConfig.soundEnabled && (
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {[
                  { id: 'crystal_bell', label: 'Crystal Bell' },
                  { id: 'modern_pulse', label: 'Modern Pulse' },
                  { id: 'zen_chord', label: 'Zen Chord' },
                  { id: 'digital_beep', label: 'Digital Beep' },
                ].map((tone) => (
                  <button
                    key={tone.id}
                    onClick={() => testAudioTone(tone.id as typeof alertConfig.soundTone)}
                    className={`px-2 py-1 text-[11px] rounded-lg font-medium transition-colors text-left flex items-center justify-between ${
                      alertConfig.soundTone === tone.id
                        ? 'bg-emerald-500 text-zinc-950 font-bold'
                        : 'bg-[#222230] text-zinc-300 hover:bg-[#2c2c3e]'
                    }`}
                  >
                    <span>{tone.label}</span>
                    <Sparkles className="w-2.5 h-2.5" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Visual Cue Trigger Style */}
          <div className="p-3 rounded-2xl bg-[#16161e]/70 border border-white/[0.06] space-y-2">
            <span className="text-xs font-medium text-zinc-200 block">
              Visual Cue Type
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'dynamic_island_expand', label: 'Dynamic Capsule' },
                { id: 'neon_ring_pulse', label: 'Neon Halo Pulse' },
                { id: 'confetti_burst', label: 'Sparkle Confetti' },
                { id: 'screen_edge_halo', label: 'Ambient Edge Glow' },
              ].map((cue) => (
                <button
                  key={cue.id}
                  onClick={() => onUpdateAlertConfig({ visualCue: cue.id as typeof alertConfig.visualCue })}
                  className={`px-2 py-1.5 text-[11px] rounded-lg font-medium transition-colors text-left ${
                    alertConfig.visualCue === cue.id
                      ? 'bg-emerald-500 text-zinc-950 font-bold'
                      : 'bg-[#222230] text-zinc-300 hover:bg-[#2c2c3e]'
                  }`}
                >
                  {cue.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
