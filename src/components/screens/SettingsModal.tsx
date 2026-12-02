import React, {useState} from 'react';
import {
  Download,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import {WorkoutSetup} from '../../types/fitness';
import {GOAL_LABELS, PLACE_LABELS} from '../../data/fitnessData';

interface SettingsModalProps {
  workoutSetup: WorkoutSetup;
  onClose: () => void;
  onOpenSetup: () => void;
  onResetScheduleTimes: () => void;
  onExportJson: () => void;
  onResetDemo: () => void;
  onClearAll: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  workoutSetup,
  onClose,
  onOpenSetup,
  onResetScheduleTimes,
  onExportJson,
  onResetDemo,
  onClearAll,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="w-full sm:max-w-md bg-[#111419] border border-white/[0.1] rounded-t-3xl sm:rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2
              id="settings-title"
              className="font-display text-lg font-bold text-white"
            >
              Settings
            </h2>
            <p className="text-xs text-slate-400">
              All data is saved locally on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSetup();
            }}
            className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] flex items-center justify-between gap-3 text-sm font-medium text-white cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <SlidersHorizontal
                className="h-4 w-4 text-[#14F1C9]"
                aria-hidden="true"
              />
              <span>Workout Goal &amp; Place</span>
            </span>
            <span className="text-xs text-slate-400">
              {GOAL_LABELS[workoutSetup.goal].title} ·{' '}
              {PLACE_LABELS[workoutSetup.place].title}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onResetScheduleTimes();
              onClose();
            }}
            className="w-full min-h-[48px] px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] flex items-center gap-3 text-sm font-medium text-white cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 text-slate-300" aria-hidden="true" />
            <span>Reset Daily Schedule Times to Default</span>
          </button>

          <button
            type="button"
            onClick={onExportJson}
            className="w-full min-h-[48px] px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] flex items-center gap-3 text-sm font-medium text-white cursor-pointer"
          >
            <Download className="h-4 w-4 text-[#14F1C9]" aria-hidden="true" />
            <span>Export Backup (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onResetDemo();
              onClose();
            }}
            className="w-full min-h-[48px] px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] flex items-center gap-3 text-sm font-medium text-white cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 text-slate-300" aria-hidden="true" />
            <span>Load Sample Data</span>
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#EF4444]/10 hover:bg-[#EF4444]/15 border border-[#EF4444]/25 flex items-center gap-3 text-sm font-medium text-[#EF4444] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Clear All Data</span>
            </button>
          ) : (
            <div className="rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 p-3.5 space-y-3">
              <p className="text-xs text-slate-200">
                Clear all tasks, workout status, and sleep history on this device?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="flex-1 min-h-[44px] rounded-xl bg-white/[0.06] text-xs font-semibold text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                    onClose();
                  }}
                  className="flex-1 min-h-[44px] rounded-xl bg-[#EF4444] text-xs font-bold text-white cursor-pointer"
                >
                  Yes, Clear
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
