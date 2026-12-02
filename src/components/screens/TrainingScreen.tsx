import React, {useState} from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  Info,
  SlidersHorizontal,
  Wind,
} from 'lucide-react';
import {WorkoutSetup} from '../../types/fitness';
import {
  getCurrentMonBasedDayIndex,
  getWorkoutForDay,
  GOAL_LABELS,
  PLACE_LABELS,
} from '../../data/fitnessData';

interface TrainingScreenProps {
  workoutSetup: WorkoutSetup;
  userAge: number;
  workoutDoneToday: boolean;
  onToggleWorkoutDone: () => void;
  onOpenSetup: () => void;
}

const WEEKDAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const TrainingScreen: React.FC<TrainingScreenProps> = ({
  workoutSetup,
  userAge,
  workoutDoneToday,
  onToggleWorkoutDone,
  onOpenSetup,
}) => {
  const todayDayIndex = getCurrentMonBasedDayIndex();
  const [selectedDay, setSelectedDay] = useState<number>(todayDayIndex);

  const plan = getWorkoutForDay(
    workoutSetup.goal,
    workoutSetup.place,
    selectedDay,
    userAge
  );
  const isViewingToday = selectedDay === todayDayIndex;

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {/* Header + Plan Summary */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-400">
            {GOAL_LABELS[workoutSetup.goal].title} ·{' '}
            {PLACE_LABELS[workoutSetup.place].title}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
            {isViewingToday ? "Today's Workout" : `${plan.dayName} Plan`}
          </h1>
        </div>

        <button
          type="button"
          onClick={onOpenSetup}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-xs font-semibold text-slate-200 flex items-center gap-2 shrink-0 cursor-pointer transition-colors"
        >
          <SlidersHorizontal className="h-4 w-4 text-[#14F1C9]" aria-hidden="true" />
          <span>Change</span>
        </button>
      </div>

      {/* Weekday Strip */}
      <div
        className="grid grid-cols-7 gap-1.5 bg-[#111419] border border-white/[0.08] rounded-2xl p-1.5"
        role="tablist"
        aria-label="Workout days of the week"
      >
        {WEEKDAY_SHORT.map((label, idx) => {
          const isSelected = selectedDay === idx;
          const isToday = todayDayIndex === idx;
          return (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedDay(idx)}
              className={`min-h-[44px] rounded-xl flex flex-col items-center justify-center text-xs font-semibold transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#14F1C9] text-[#090B0E]'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <span>{label}</span>
              {isToday && (
                <span
                  className={`mt-0.5 h-1 w-1 rounded-full ${
                    isSelected ? 'bg-[#090B0E]' : 'bg-[#14F1C9]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Workout Title Card */}
      <section className="rounded-2xl bg-[#111419] border border-white/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#14F1C9]">
            <Dumbbell className="h-4 w-4" aria-hidden="true" />
            <span>{plan.dayName}</span>
          </div>
          <h2 className="font-display text-xl font-bold text-white">
            {plan.title}
          </h2>
          <p className="text-sm text-slate-400">{plan.subtitle}</p>
        </div>

        {isViewingToday && (
          <button
            type="button"
            onClick={onToggleWorkoutDone}
            className={`min-h-[48px] px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 ${
              workoutDoneToday
                ? 'bg-[#22C55E]/15 border border-[#22C55E]/50 text-[#22C55E]'
                : 'bg-[#14F1C9] hover:bg-[#10d9b4] text-[#090B0E]'
            }`}
          >
            {workoutDoneToday ? (
              <>
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span>Workout done</span>
              </>
            ) : (
              <>
                <Check className="h-5 w-5" aria-hidden="true" />
                <span>Workout done</span>
              </>
            )}
          </button>
        )}
      </section>

      {/* Age-Adjusted Intensity Note (for under 16 and above 55) */}
      {plan.ageNote && (
        <div className="rounded-2xl bg-[#14F1C9]/[0.07] border border-[#14F1C9]/25 px-4 py-3.5 flex items-start gap-3">
          <Info className="h-4 w-4 text-[#14F1C9] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {plan.ageNote}
          </p>
        </div>
      )}

      {/* Warm-up */}
      <section className="rounded-2xl bg-[#111419] border border-white/[0.08] p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-white">Warm-up (3–5 min)</h3>
        </div>
        <ul className="space-y-1.5 text-sm text-slate-300">
          {plan.warmup.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#F59E0B] shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Exercises */}
      <section aria-label="Exercises" className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-300 px-1">
          Exercises ({plan.exercises.length})
        </h3>
        <div className="space-y-3">
          {plan.exercises.map((exercise, index) => (
            <div
              key={exercise.id}
              className="rounded-2xl bg-[#111419] border border-white/[0.08] p-4 sm:p-5 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="h-7 w-7 rounded-lg bg-white/[0.06] text-xs font-mono-num font-bold text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <h4 className="text-base font-bold text-white leading-snug">
                    {exercise.name}
                  </h4>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pl-10 text-sm">
                <span className="font-mono-num font-bold text-[#14F1C9]">
                  {exercise.setsReps}
                </span>
                <span className="flex items-center gap-1.5 text-slate-400 font-mono-num text-xs sm:text-sm">
                  <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  {exercise.rest}
                </span>
              </div>

              <p className="pl-10 text-sm text-slate-300 leading-relaxed">
                <span className="text-slate-500 font-medium">Tip: </span>
                {exercise.tip}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Cool-down */}
      <section className="rounded-2xl bg-[#111419] border border-white/[0.08] p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center gap-2">
          <Wind className="h-4 w-4 text-sky-400" aria-hidden="true" />
          <h3 className="text-sm font-bold text-white">Cool-down (2–3 min)</h3>
        </div>
        <ul className="space-y-1.5 text-sm text-slate-300">
          {plan.cooldown.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-sky-400 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Bottom Primary Workout Done Button for one-handed mobile reach */}
      {isViewingToday && (
        <button
          type="button"
          onClick={onToggleWorkoutDone}
          className={`w-full min-h-[54px] rounded-2xl font-bold text-base flex items-center justify-center gap-2.5 transition-colors cursor-pointer ${
            workoutDoneToday
              ? 'bg-[#22C55E]/15 border border-[#22C55E]/50 text-[#22C55E]'
              : 'bg-[#14F1C9] hover:bg-[#10d9b4] text-[#090B0E]'
          }`}
        >
          {workoutDoneToday ? (
            <>
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span>Workout done (synced with Today)</span>
            </>
          ) : (
            <>
              <Check className="h-5 w-5" aria-hidden="true" />
              <span>Mark workout done</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};
