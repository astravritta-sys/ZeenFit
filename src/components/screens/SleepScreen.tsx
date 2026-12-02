import React, {useMemo} from 'react';
import {
  BedDouble,
  Clock,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {PendingSleep, SleepLog} from '../../types/fitness';
import {
  formatSleepDuration,
  formatTime12h,
  formatWeekdayShort,
  getRecommendedSleepRange,
  getSleepStatus,
  offsetISO,
} from '../../data/fitnessData';

interface SleepScreenProps {
  todayISO: string;
  userName: string;
  userAge: number;
  sleepLogs: Record<string, SleepLog>;
  pendingSleep: PendingSleep | null;
  onStartSleep: () => void;
  onUpdatePendingBedTime: (bedTime: string) => void;
  onWakeUp: () => void;
  onEditSleepLog: (date: string, bedTime: string, wakeTime: string) => void;
  onOpenNightReview: () => void;
}

export const SleepScreen: React.FC<SleepScreenProps> = ({
  todayISO,
  userName,
  userAge,
  sleepLogs,
  pendingSleep,
  onStartSleep,
  onUpdatePendingBedTime,
  onWakeUp,
  onEditSleepLog,
  onOpenNightReview,
}) => {
  const todayLog = sleepLogs[todayISO] ?? null;
  const sleepRange = getRecommendedSleepRange(userAge);

  const last7Days = useMemo(() => {
    const items: Array<{
      date: string;
      dayLabel: string;
      log: SleepLog | null;
      hours: number;
      barColor: string;
    }> = [];

    for (let i = 6; i >= 0; i -= 1) {
      const date = offsetISO(i);
      const log = sleepLogs[date] ?? null;
      const hours = log ? Number((log.durationMinutes / 60).toFixed(2)) : 0;
      const status = log ? getSleepStatus(log.durationMinutes, userAge) : null;
      items.push({
        date,
        dayLabel: i === 0 ? 'Today' : formatWeekdayShort(date),
        log,
        hours,
        barColor: status ? status.barColor : 'rgba(255,255,255,0.1)',
      });
    }
    return items;
  }, [sleepLogs, userAge]);

  const activeSummaryLog = useMemo(() => {
    if (todayLog) return todayLog;
    const yesterday = offsetISO(1);
    return sleepLogs[yesterday] ?? null;
  }, [todayLog, sleepLogs]);

  const activeStatus = activeSummaryLog
    ? getSleepStatus(activeSummaryLog.durationMinutes, userAge)
    : null;

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <p className="text-xs font-medium text-slate-400">
          Recommended for age {userAge}: {sleepRange.minHours}–{sleepRange.maxHours} hours
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
          Sleep
        </h1>
      </div>

      {/* Big Night & Morning Action Buttons */}
      <section className="rounded-2xl bg-[#111419] border border-white/[0.08] p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onStartSleep}
            className={`min-h-[56px] px-4 py-3 rounded-xl font-bold text-base flex items-center justify-center gap-2.5 transition-colors cursor-pointer ${
              pendingSleep
                ? 'bg-indigo-500/15 border border-indigo-400/50 text-indigo-200'
                : 'bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.12] text-white'
            }`}
          >
            <BedDouble className="h-5 w-5 text-indigo-300" aria-hidden="true" />
            <span>I&apos;m going to sleep</span>
          </button>

          <button
            type="button"
            onClick={onWakeUp}
            className="min-h-[56px] px-4 py-3 rounded-xl bg-[#14F1C9] hover:bg-[#10d9b4] text-[#090B0E] font-bold text-base flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            <Sun className="h-5 w-5" aria-hidden="true" />
            <span>I woke up</span>
          </button>
        </div>

        {/* Active Sleeping Session */}
        {pendingSleep && (
          <div className="rounded-xl bg-indigo-500/10 border border-indigo-400/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Moon className="h-5 w-5 text-indigo-300 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-sm font-semibold text-white">
                  Bed time saved:{' '}
                  <span className="font-mono-num text-indigo-200">
                    {formatTime12h(pendingSleep.bedTime)}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Tap &ldquo;I woke up&rdquo; in the morning, or adjust bed time:
                </p>
              </div>
            </div>
            <label className="shrink-0 flex items-center gap-2">
              <span className="text-xs text-slate-400">Edit bed:</span>
              <input
                type="time"
                value={pendingSleep.bedTime}
                onChange={(e) => {
                  if (e.target.value) onUpdatePendingBedTime(e.target.value);
                }}
                className="min-h-[44px] px-3 rounded-xl bg-[#090B0E] border border-white/[0.15] text-sm font-mono-num text-white focus:outline-none focus:border-[#14F1C9]"
              />
            </label>
          </div>
        )}
      </section>

      {/* Calculated Sleep Duration + Manual Time Editor */}
      {activeSummaryLog && activeStatus && (
        <section className="rounded-2xl bg-[#111419] border border-white/[0.08] p-5 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-slate-400">
                {todayLog ? "Today's sleep" : "Last night's sleep"}
              </div>
              <div className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
                You slept{' '}
                <span className="font-mono-num text-[#14F1C9]">
                  {formatSleepDuration(activeSummaryLog.durationMinutes)}
                </span>
              </div>
            </div>
            <span className={`text-sm font-bold ${activeStatus.colorClass}`}>
              {activeStatus.badgeText}
            </span>
          </div>

          <p className="text-sm text-slate-300">{activeStatus.message}</p>

          <div className="text-xs font-mono-num text-slate-400 flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>
              Bed {formatTime12h(activeSummaryLog.bedTime)} · Wake{' '}
              {formatTime12h(activeSummaryLog.wakeTime)}
            </span>
          </div>

          {/* Manual Adjustment */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/[0.06]">
            <label className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">
                Edit bed time
              </span>
              <input
                type="time"
                value={activeSummaryLog.bedTime}
                onChange={(e) => {
                  if (e.target.value) {
                    onEditSleepLog(
                      activeSummaryLog.date,
                      e.target.value,
                      activeSummaryLog.wakeTime
                    );
                  }
                }}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#090B0E] border border-white/[0.12] text-sm font-mono-num text-white focus:outline-none focus:border-[#14F1C9]"
              />
            </label>

            <label className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">
                Edit wake time
              </span>
              <input
                type="time"
                value={activeSummaryLog.wakeTime}
                onChange={(e) => {
                  if (e.target.value) {
                    onEditSleepLog(
                      activeSummaryLog.date,
                      activeSummaryLog.bedTime,
                      e.target.value
                    );
                  }
                }}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#090B0E] border border-white/[0.12] text-sm font-mono-num text-white focus:outline-none focus:border-[#14F1C9]"
              />
            </label>
          </div>
        </section>
      )}

      {/* Night Review Trigger */}
      <button
        type="button"
        onClick={onOpenNightReview}
        className="w-full min-h-[54px] px-5 py-3.5 rounded-2xl bg-[#111419] hover:bg-[#161b22] border border-white/[0.08] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <Sparkles className="h-5 w-5 text-[#14F1C9] shrink-0" aria-hidden="true" />
          <div>
            <div className="text-sm font-bold text-white">
              {userName
                ? `Before sleeping: How was your day, ${userName}?`
                : 'Before sleeping: How was your day?'}
            </div>
            <div className="text-xs text-slate-400">
              Rate your day 1–5 stars &amp; save a quick note
            </div>
          </div>
        </div>
        <span className="text-xs font-semibold text-[#14F1C9] shrink-0">
          Open
        </span>
      </button>

      {/* Last 7 Days Bar Chart */}
      <section className="rounded-2xl bg-[#111419] border border-white/[0.08] p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Last 7 Days
            </h2>
            <p className="text-xs text-slate-400">
              Healthy target for your age: {sleepRange.minHours}–{sleepRange.maxHours} hours per night
            </p>
          </div>
        </div>

        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={last7Days}
              margin={{top: 10, right: 8, left: -24, bottom: 0}}
            >
              <XAxis
                dataKey="dayLabel"
                stroke="#64748B"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                domain={[0, 11]}
                ticks={[0, 4, sleepRange.minHours, sleepRange.maxHours]}
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}h`}
              />
              <ReferenceLine
                y={sleepRange.minHours}
                stroke="rgba(20, 241, 201, 0.35)"
                strokeDasharray="4 4"
              />
              <ReferenceLine
                y={sleepRange.maxHours}
                stroke="rgba(56, 189, 248, 0.25)"
                strokeDasharray="4 4"
              />
              <Tooltip
                cursor={{fill: 'rgba(255,255,255,0.04)'}}
                contentStyle={{
                  backgroundColor: '#0D1015',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#F1F5F9',
                }}
                formatter={(_value, _name, props) => {
                  const log = (props?.payload as {log: SleepLog | null})?.log;
                  return log
                    ? [formatSleepDuration(log.durationMinutes), 'Slept']
                    : ['Not logged', 'Slept'];
                }}
              />
              <Bar dataKey="hours" radius={[8, 8, 4, 4]} maxBarSize={36}>
                {last7Days.map((entry) => (
                  <Cell key={entry.date} fill={entry.barColor} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Simple 7-day text rows */}
        <div className="divide-y divide-white/[0.06] border-t border-white/[0.06] pt-2">
          {[...last7Days].reverse().map((item) => {
            const st = item.log
              ? getSleepStatus(item.log.durationMinutes, userAge)
              : null;
            return (
              <div
                key={item.date}
                className="py-2.5 flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-semibold text-white w-12 shrink-0">
                    {item.dayLabel}
                  </span>
                  {item.log ? (
                    <span className="text-xs font-mono-num text-slate-400 truncate">
                      {formatTime12h(item.log.bedTime)} →{' '}
                      {formatTime12h(item.log.wakeTime)}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">Not logged</span>
                  )}
                </div>

                {item.log && st ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono-num font-bold text-white">
                      {formatSleepDuration(item.log.durationMinutes)}
                    </span>
                    <span className={`text-xs font-semibold ${st.colorClass}`}>
                      {st.label}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs font-mono-num text-slate-600">—</span>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
