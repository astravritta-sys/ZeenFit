import React from 'react';
import {
  Check,
  ChevronRight,
  Clock,
  Dumbbell,
  Moon,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import {NightReview, RoutineTask, SleepLog, TabId} from '../../types/fitness';
import {
  formatShortDate,
  formatSleepDuration,
  formatTime12h,
  getSleepStatus,
  getTimeGreeting,
} from '../../data/fitnessData';

interface TodayScreenProps {
  todayISO: string;
  userName: string;
  userAge: number;
  tasks: RoutineTask[];
  tasksDone: Record<string, boolean>;
  lastNightSleep: SleepLog | null;
  todayNightReview?: NightReview;
  onToggleTask: (taskId: string) => void;
  onUpdateTaskTime: (taskId: string, time: string) => void;
  onNavigate: (tab: TabId) => void;
  onOpenNightReview: () => void;
  onOpenProfile: () => void;
}

export const TodayScreen: React.FC<TodayScreenProps> = ({
  todayISO,
  userName,
  userAge,
  tasks,
  tasksDone,
  lastNightSleep,
  todayNightReview,
  onToggleTask,
  onUpdateTaskTime,
  onNavigate,
  onOpenNightReview,
  onOpenProfile,
}) => {
  const completedCount = tasks.filter((t) => Boolean(tasksDone[t.id])).length;
  const totalCount = tasks.length;
  const progressPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const sleepStatus = lastNightSleep
    ? getSleepStatus(lastNightSleep.durationMinutes, userAge)
    : null;

  const greeting = getTimeGreeting(userName);

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {/* Greeting + Profile Icon */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            {formatShortDate(todayISO)}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5 truncate">
            {greeting}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('workout')}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] flex items-center gap-2 text-sm font-semibold text-white cursor-pointer transition-colors"
          >
            <Dumbbell className="h-4 w-4 text-[#14F1C9]" aria-hidden="true" />
            <span className="hidden sm:inline">Workout</span>
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Open profile"
            title="Profile"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] flex items-center justify-center text-slate-200 hover:text-[#14F1C9] cursor-pointer transition-colors"
          >
            <User className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Last Night's Sleep Summary */}
      <button
        type="button"
        onClick={() => onNavigate('sleep')}
        className="w-full text-left rounded-2xl bg-[#111419] hover:bg-[#151921] border border-white/[0.08] p-4 sm:p-5 flex items-center justify-between gap-4 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="h-11 w-11 rounded-xl bg-[#14F1C9]/12 flex items-center justify-center shrink-0">
            <Moon className="h-5 w-5 text-[#14F1C9]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-400">
              Last night&apos;s sleep
            </div>
            {lastNightSleep && sleepStatus ? (
              <>
                <div className="flex items-baseline gap-2.5 flex-wrap mt-0.5">
                  <span className="font-mono-num text-xl font-bold text-white">
                    {formatSleepDuration(lastNightSleep.durationMinutes)}
                  </span>
                  <span className={`text-xs font-semibold ${sleepStatus.colorClass}`}>
                    {sleepStatus.badgeText}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono-num mt-0.5">
                  Bed {formatTime12h(lastNightSleep.bedTime)} · Wake{' '}
                  {formatTime12h(lastNightSleep.wakeTime)}
                </p>
              </>
            ) : (
              <div className="text-sm font-semibold text-slate-200 mt-0.5">
                Tap to log your sleep time
              </div>
            )}
          </div>
        </div>
        <ChevronRight className="h-5 w-5 text-slate-500 shrink-0" aria-hidden="true" />
      </button>

      {/* Progress Bar */}
      <section
        aria-label="Daily progress"
        className="rounded-2xl bg-[#111419] border border-white/[0.08] p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-base font-bold text-white font-mono-num">
            {completedCount}/{totalCount} tasks done
          </span>
          <span className="font-mono-num text-sm font-semibold text-[#14F1C9]">
            {progressPct}%
          </span>
        </div>
        <div
          className="h-3 w-full rounded-full bg-white/[0.07] overflow-hidden"
          role="progressbar"
          aria-valuenow={completedCount}
          aria-valuemin={0}
          aria-valuemax={totalCount}
        >
          <div
            className="h-full rounded-full bg-[#14F1C9] transition-all duration-300"
            style={{width: `${progressPct}%`}}
          />
        </div>
      </section>

      {/* Morning to Night Timeline */}
      <section aria-label="Morning to night schedule" className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold text-slate-300">
            Morning to Night
          </h2>
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Tap any time to edit
          </span>
        </div>

        <div className="rounded-2xl bg-[#111419] border border-white/[0.08] divide-y divide-white/[0.06] overflow-hidden">
          {tasks.map((task) => {
            const done = Boolean(tasksDone[task.id]);
            return (
              <div
                key={task.id}
                className={`px-3.5 sm:px-4 py-3 flex items-center gap-3 transition-colors ${
                  done ? 'bg-[#14F1C9]/[0.03]' : ''
                }`}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  aria-label={`Mark "${task.title}" as ${done ? 'not done' : 'done'}`}
                  onClick={() => onToggleTask(task.id)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14F1C9]"
                >
                  <span
                    className={`h-7 w-7 rounded-lg border-2 flex items-center justify-center transition-colors ${
                      done
                        ? 'bg-[#14F1C9] border-[#14F1C9] text-[#090B0E]'
                        : 'border-slate-600 bg-[#090B0E] text-transparent hover:border-slate-400'
                    }`}
                  >
                    <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className="flex-1 min-w-0 text-left py-1 cursor-pointer"
                >
                  <div
                    className={`text-base font-medium leading-snug transition-colors ${
                      done ? 'text-slate-500 line-through' : 'text-white'
                    }`}
                  >
                    {task.title}
                  </div>
                  {task.isWorkout && !done && (
                    <div className="text-xs text-[#14F1C9] mt-0.5">
                      Syncs with Workout tab
                    </div>
                  )}
                </button>

                <label className="shrink-0 flex items-center">
                  <span className="sr-only">Time for {task.title}</span>
                  <input
                    type="time"
                    value={task.time}
                    onChange={(e) => {
                      if (e.target.value) {
                        onUpdateTaskTime(task.id, e.target.value);
                      }
                    }}
                    className="min-h-[44px] px-2.5 rounded-xl bg-[#090B0E] border border-white/[0.1] text-xs sm:text-sm font-mono-num text-slate-200 focus:outline-none focus:border-[#14F1C9] cursor-pointer"
                  />
                </label>
              </div>
            );
          })}
        </div>
      </section>

      {/* Night Review Card */}
      <section className="rounded-2xl bg-[#111419] border border-white/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#14F1C9]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-white">
              {userName ? `How was your day, ${userName}?` : 'How was your day?'}
            </h2>
          </div>
          {todayNightReview ? (
            <div className="space-y-1">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`h-4 w-4 ${
                      n <= todayNightReview.rating
                        ? 'text-[#F59E0B] fill-[#F59E0B]'
                        : 'text-slate-600'
                    }`}
                    aria-hidden="true"
                  />
                ))}
                <span className="text-xs text-slate-400 ml-1.5 font-mono-num">
                  {todayNightReview.rating}/5
                </span>
              </div>
              {todayNightReview.note && (
                <p className="text-sm text-slate-300">
                  &ldquo;{todayNightReview.note}&rdquo;
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              Before sleeping, rate your day and add a quick note.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenNightReview}
          className="min-h-[48px] px-5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.1] text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          {todayNightReview ? 'Edit Review' : 'Night Review'}
        </button>
      </section>
    </div>
  );
};
