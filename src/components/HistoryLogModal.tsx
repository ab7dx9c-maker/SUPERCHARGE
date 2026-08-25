import React from 'react';
import { History, X, CheckCircle2, Zap, BatteryLow, Trash2 } from 'lucide-react';
import { ChargingEventLog } from '../types';
import { DeviceIcon } from './DeviceIcons';

interface HistoryLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: ChargingEventLog[];
  onClearLogs: () => void;
}

export const HistoryLogModal: React.FC<HistoryLogModalProps> = ({
  isOpen,
  onClose,
  logs,
  onClearLogs,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#111116] border border-white/[0.08] rounded-3xl max-w-lg w-full p-5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] text-white">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">
              Charging Recognition Activity Log
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Log List */}
        <div className="my-4 max-h-80 overflow-y-auto space-y-2 custom-scrollbar pr-1">
          {logs.length === 0 ? (
            <div className="py-8 text-center text-zinc-500 text-xs font-light">
              No charging milestones recorded yet. Try adjusting battery levels or test triggers!
            </div>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="p-2.5 rounded-2xl bg-[#16161e]/80 border border-white/[0.06] flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`p-1.5 rounded-xl ${
                    log.eventType === 'reached_100'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : log.eventType === 'started_charging'
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/20'
                        : 'bg-[#222230] text-zinc-300 border border-white/[0.06]'
                  }`}>
                    <DeviceIcon category={log.deviceCategory} className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-semibold text-zinc-200 flex items-center gap-1">
                      {log.deviceName}
                      {log.eventType === 'reached_100' && (
                        <CheckCircle2 className="w-3 h-3 text-emerald-400 inline" />
                      )}
                    </div>
                    <div className="text-[10px] text-zinc-400 font-light">
                      {log.eventType === 'reached_100'
                        ? 'Reached 100% Full Charge'
                        : log.eventType === 'started_charging'
                          ? `Started charging at ${Math.round(log.level)}%`
                          : `Level changed to ${Math.round(log.level)}%`}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-zinc-400 font-mono">
                    {log.timestamp}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
          <button
            onClick={onClearLogs}
            disabled={logs.length === 0}
            className="text-xs text-zinc-400 hover:text-rose-400 flex items-center gap-1 transition-colors disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Log
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[#20202c] hover:bg-[#2b2b3a] text-xs font-semibold text-white transition-colors border border-white/[0.08]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
