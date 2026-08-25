import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Sparkles, Zap, CheckCircle2, ShieldCheck, X, Volume2, ShieldAlert, AlertTriangle } from 'lucide-react';
import { DeviceBattery, FullChargeAlertConfig, ActiveAlertCue } from '../types';
import { DeviceIcon } from './DeviceIcons';
import { playFullChargeChime } from '../utils/audio';

interface FullChargeVisualCueProps {
  activeCue: ActiveAlertCue | null;
  alertConfig: FullChargeAlertConfig;
  onDismiss: () => void;
  osMode: 'iphone' | 'android';
}

export const FullChargeVisualCueModal: React.FC<FullChargeVisualCueProps> = ({
  activeCue,
  alertConfig,
  onDismiss,
  osMode,
}) => {
  useEffect(() => {
    if (!activeCue) return;

    // Trigger celebratory sound if enabled
    if (alertConfig.soundEnabled) {
      playFullChargeChime(alertConfig.soundTone);
    }

    // Trigger confetti particles only on 100% full charge
    if (activeCue.is100Percent) {
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.25 },
          colors: ['#10b981', '#34d399', '#6ee7b7', '#facc15', '#ffffff'],
        });
      } catch {
        // Confetti fallback
      }
    }

    // Auto-dismiss timer
    if (alertConfig.autoDismissSecs > 0) {
      const timer = setTimeout(() => {
        onDismiss();
      }, alertConfig.autoDismissSecs * 1000);
      return () => clearTimeout(timer);
    }
  }, [activeCue, alertConfig, onDismiss]);

  if (!activeCue) return null;

  const isFull = activeCue.percentage >= 100;
  const is80 = activeCue.percentage === 80;
  const is50 = activeCue.percentage === 50;
  const isLow = activeCue.percentage <= 20;

  const accentColor = isFull ? '#10b981' : is80 ? '#06b6d4' : is50 ? '#f59e0b' : '#ef4444';
  const borderColor = isFull ? 'border-emerald-500/60' : is80 ? 'border-cyan-500/60' : is50 ? 'border-amber-500/60' : 'border-rose-500/60';
  const glowShadow = isFull ? 'shadow-[0_20px_50px_rgba(16,185,129,0.35)]' : is80 ? 'shadow-[0_20px_50px_rgba(6,182,212,0.35)]' : is50 ? 'shadow-[0_20px_50px_rgba(245,158,11,0.35)]' : 'shadow-[0_20px_50px_rgba(239,68,68,0.35)]';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 pointer-events-none flex flex-col items-center justify-start pt-6 px-4">
        {/* Full-screen Ambient Edge Glow */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.8, 0.4, 0.7, 0] }}
          transition={{ duration: 3, repeat: 1 }}
          className="absolute inset-0 rounded-3xl pointer-events-none"
          style={{
            borderWidth: 8,
            borderColor: `${accentColor}99`,
            boxShadow: `inset 0 0 80px ${accentColor}66`,
          }}
        />

        {/* Dynamic Island / Floating Capsule Alert Banner */}
        <motion.div
          initial={{ y: -80, scale: 0.85, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          exit={{ y: -60, scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 26 }}
          className={`pointer-events-auto max-w-md w-full bg-[#0d0d14]/95 text-white border ${borderColor} ${glowShadow} rounded-3xl p-4 backdrop-blur-2xl relative overflow-hidden`}
        >
          {/* Subtle animated gradient background pulse */}
          <motion.div 
            animate={{ opacity: [0.15, 0.35, 0.15] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute -right-10 -top-10 w-40 h-40 rounded-full blur-2xl pointer-events-none"
            style={{ backgroundColor: `${accentColor}40` }}
          />

          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-center gap-3">
              {/* Device Icon in Glowing Circle */}
              <div className="relative">
                <div 
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg"
                  style={{
                    backgroundColor: `${accentColor}20`,
                    borderColor: `${accentColor}60`,
                    borderWidth: 1,
                    color: accentColor,
                  }}
                >
                  <DeviceIcon category={activeCue.deviceCategory} className="w-5 h-5" />
                </div>
                <div 
                  className="absolute -bottom-1 -right-1 text-zinc-950 rounded-full p-0.5 shadow-md"
                  style={{ backgroundColor: accentColor }}
                >
                  {isFull ? (
                    <CheckCircle2 className="w-3 h-3 text-zinc-950" />
                  ) : isLow ? (
                    <AlertTriangle className="w-3 h-3 text-zinc-950" />
                  ) : (
                    <Zap className="w-3 h-3 text-zinc-950 fill-current" />
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <span 
                    className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1"
                    style={{
                      backgroundColor: `${accentColor}20`,
                      color: accentColor,
                      borderColor: `${accentColor}40`,
                      borderWidth: 1,
                    }}
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    {isFull ? '100% Fully Charged' : is80 ? '80% Health Limit' : is50 ? '50% Half-Way' : `${activeCue.percentage}% Alert`}
                  </span>
                  <span className="text-[10px] text-zinc-400 font-mono">
                    {osMode === 'iphone' ? 'iOS Smart Notice' : 'Android Battery Hub'}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white mt-1 leading-tight">
                  {activeCue.deviceName}
                </h3>
                <p className="text-xs text-zinc-300 mt-0.5 flex items-center gap-1 font-light">
                  <ShieldCheck className="w-3.5 h-3.5" style={{ color: accentColor }} />
                  {activeCue.message}
                </p>
              </div>
            </div>

            <button
              onClick={onDismiss}
              className="text-zinc-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
              aria-label="Dismiss alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Stat Footer / Quick Actions */}
          <div className="mt-3 pt-2.5 border-t border-white/[0.08] flex items-center justify-between text-xs text-zinc-300">
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-sm" style={{ color: accentColor }}>
                {activeCue.percentage}%
              </span>
              <span className="text-[11px] text-zinc-400 font-light">
                {isFull ? 'Peak capacity' : is80 ? 'Lifespan preservation' : isLow ? 'Plug in recommended' : 'Charging progressing'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {alertConfig.soundEnabled && (
                <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                  <Volume2 className="w-3 h-3" style={{ color: accentColor }} />
                  Chime played
                </span>
              )}
              <button
                onClick={onDismiss}
                className="text-[11px] font-semibold text-zinc-950 px-3.5 py-1 rounded-full transition-colors font-sans shadow-md"
                style={{ backgroundColor: accentColor }}
              >
                Dismiss
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
