import React, {useState} from 'react';
import {Check, Dumbbell, Flame, Heart, Home, Building2, X} from 'lucide-react';
import {WorkoutGoal, WorkoutPlace} from '../../types/fitness';
import {GOAL_LABELS, PLACE_LABELS} from '../../data/fitnessData';

interface WorkoutSetupModalProps {
  initialGoal: WorkoutGoal;
  initialPlace: WorkoutPlace;
  canDismiss: boolean;
  onSave: (goal: WorkoutGoal, place: WorkoutPlace) => void;
  onClose: () => void;
}

const GOAL_OPTIONS: Array<{
  id: WorkoutGoal;
  icon: React.ComponentType<{className?: string}>;
}> = [
  {id: 'fat_loss', icon: Flame},
  {id: 'muscle_gain', icon: Dumbbell},
  {id: 'general_fitness', icon: Heart},
];

const PLACE_OPTIONS: Array<{
  id: WorkoutPlace;
  icon: React.ComponentType<{className?: string}>;
}> = [
  {id: 'home', icon: Home},
  {id: 'gym', icon: Building2},
];

export const WorkoutSetupModal: React.FC<WorkoutSetupModalProps> = ({
  initialGoal,
  initialPlace,
  canDismiss,
  onSave,
  onClose,
}) => {
  const [goal, setGoal] = useState<WorkoutGoal>(initialGoal);
  const [place, setPlace] = useState<WorkoutPlace>(initialPlace);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(goal, place);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workout-setup-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md bg-[#111419] border border-white/[0.1] rounded-t-3xl sm:rounded-2xl p-6 space-y-6 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="workout-setup-title"
              className="font-display text-xl font-bold text-white"
            >
              Set up your workout
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Just 2 quick questions to pick your weekly plan.
            </p>
          </div>
          {canDismiss && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close setup"
              className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Question 1: Goal */}
        <fieldset className="space-y-2.5">
          <legend className="text-sm font-semibold text-slate-200">
            1. What is your main goal?
          </legend>
          <div className="space-y-2.5">
            {GOAL_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = goal === opt.id;
              const copy = GOAL_LABELS[opt.id];
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGoal(opt.id)}
                  className={`w-full min-h-[58px] px-4 py-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#14F1C9]/12 border-[#14F1C9]/60 text-white'
                      : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-[#14F1C9]/20 text-[#14F1C9]'
                          : 'bg-white/[0.05] text-slate-400'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-base font-semibold text-white">
                        {copy.title}
                      </div>
                      <div className="text-xs text-slate-400">
                        {copy.subtitle}
                      </div>
                    </div>
                  </div>
                  {selected && (
                    <Check
                      className="h-5 w-5 text-[#14F1C9] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Question 2: Place */}
        <fieldset className="space-y-2.5">
          <legend className="text-sm font-semibold text-slate-200">
            2. Where will you work out?
          </legend>
          <div className="grid grid-cols-2 gap-3">
            {PLACE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = place === opt.id;
              const copy = PLACE_LABELS[opt.id];
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPlace(opt.id)}
                  className={`min-h-[84px] p-4 rounded-xl border flex flex-col items-start justify-between gap-2 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#14F1C9]/12 border-[#14F1C9]/60 text-white'
                      : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="w-full flex items-center justify-between">
                    <Icon
                      className={`h-5 w-5 ${
                        selected ? 'text-[#14F1C9]' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    {selected && (
                      <Check
                        className="h-4 w-4 text-[#14F1C9]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div>
                    <div className="text-base font-semibold text-white">
                      {copy.title}
                    </div>
                    <div className="text-xs text-slate-400">{copy.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </fieldset>

        <button
          type="submit"
          className="w-full min-h-[52px] rounded-xl bg-[#14F1C9] hover:bg-[#10d9b4] text-[#090B0E] font-bold text-base transition-colors cursor-pointer"
        >
          Save Workout Plan
        </button>
      </form>
    </div>
  );
};
