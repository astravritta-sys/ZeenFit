import React, {useEffect, useMemo, useState} from 'react';
import {
  CalendarCheck,
  Dumbbell,
  Moon,
  Settings,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {
  AppState,
  NightReview,
  TabId,
  WorkoutGoal,
  WorkoutPlace,
} from './types/fitness';
import {
  calculateSleepDurationMinutes,
  DEFAULT_ROUTINE_TASKS,
  getCurrentTimeHHMM,
  getTodayISO,
  offsetISO,
} from './data/fitnessData';
import {
  clearToEmptyState,
  exportAppStateJson,
  loadAppState,
  resetToDemoState,
  saveAppState,
} from './utils/storage';
import {WelcomeScreen} from './components/screens/WelcomeScreen';
import {TodayScreen} from './components/screens/TodayScreen';
import {TrainingScreen} from './components/screens/TrainingScreen';
import {SleepScreen} from './components/screens/SleepScreen';
import {WorkoutSetupModal} from './components/screens/WorkoutSetupModal';
import {NightReviewModal} from './components/screens/NightReviewModal';
import {ProfileModal} from './components/screens/ProfileModal';
import {SettingsModal} from './components/screens/SettingsModal';
import {DisclaimerFooter} from './components/ui/DisclaimerFooter';

interface NavItem {
  id: TabId;
  label: string;
  icon: React.ComponentType<{className?: string}>;
}

const NAV_ITEMS: NavItem[] = [
  {id: 'today', label: 'Today', icon: CalendarCheck},
  {id: 'workout', label: 'Workout', icon: Dumbbell},
  {id: 'sleep', label: 'Sleep', icon: Moon},
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [todayISO, setTodayISO] = useState<string>(() => getTodayISO());
  const [showSetupModal, setShowSetupModal] = useState<boolean>(false);
  const [showNightReview, setShowNightReview] = useState<boolean>(false);
  const [showProfile, setShowProfile] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  // Persist to localStorage automatically
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Midnight reset watcher: updates todayISO automatically if date rolls over
  useEffect(() => {
    const syncDate = () => {
      const current = getTodayISO();
      setTodayISO((prev) => (prev !== current ? current : prev));
    };
    const interval = window.setInterval(syncDate, 30_000);
    window.addEventListener('focus', syncDate);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', syncDate);
    };
  }, []);

  const handleTabChange = (nextTab: TabId) => {
    if (nextTab === activeTab) return;
    setActiveTab(nextTab);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  // Welcome / Profile handlers
  const handleCompleteWelcome = (name: string, age: number) => {
    setState((prev) => ({
      ...prev,
      userProfile: {
        name,
        age,
        completed: true,
      },
    }));
    setActiveTab('today');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSaveProfile = (name: string, age: number) => {
    setState((prev) => ({
      ...prev,
      userProfile: {
        name,
        age,
        completed: true,
      },
    }));
  };

  // Derived today state
  const todayTasksDone = useMemo(
    () => state.tasksDoneByDate[todayISO] ?? {},
    [state.tasksDoneByDate, todayISO]
  );

  const workoutTaskId = useMemo(
    () => state.routineTasks.find((t) => t.isWorkout)?.id ?? 'workout',
    [state.routineTasks]
  );

  const workoutDoneToday = Boolean(
    state.workoutDoneByDate[todayISO] ?? todayTasksDone[workoutTaskId]
  );

  const completedCount = useMemo(
    () => state.routineTasks.filter((t) => Boolean(todayTasksDone[t.id])).length,
    [state.routineTasks, todayTasksDone]
  );

  const lastNightSleep = useMemo(() => {
    if (state.sleepLogs[todayISO]) return state.sleepLogs[todayISO];
    const yesterdayISO = offsetISO(1);
    return state.sleepLogs[yesterdayISO] ?? null;
  }, [state.sleepLogs, todayISO]);

  // Task handlers
  const handleToggleTask = (taskId: string) => {
    setState((prev) => {
      const currentDay = prev.tasksDoneByDate[todayISO] ?? {};
      const nextDone = !currentDay[taskId];
      const isWorkoutTask =
        prev.routineTasks.find((t) => t.id === taskId)?.isWorkout ?? false;

      return {
        ...prev,
        tasksDoneByDate: {
          ...prev.tasksDoneByDate,
          [todayISO]: {
            ...currentDay,
            [taskId]: nextDone,
          },
        },
        workoutDoneByDate: isWorkoutTask
          ? {
              ...prev.workoutDoneByDate,
              [todayISO]: nextDone,
            }
          : prev.workoutDoneByDate,
      };
    });
  };

  const handleUpdateTaskTime = (taskId: string, time: string) => {
    setState((prev) => ({
      ...prev,
      routineTasks: prev.routineTasks.map((t) =>
        t.id === taskId ? {...t, time} : t
      ),
    }));
  };

  const handleToggleWorkoutDone = () => {
    setState((prev) => {
      const currentDay = prev.tasksDoneByDate[todayISO] ?? {};
      const wId = prev.routineTasks.find((t) => t.isWorkout)?.id ?? 'workout';
      const currentlyDone = Boolean(
        prev.workoutDoneByDate[todayISO] ?? currentDay[wId]
      );
      const nextDone = !currentlyDone;

      return {
        ...prev,
        workoutDoneByDate: {
          ...prev.workoutDoneByDate,
          [todayISO]: nextDone,
        },
        tasksDoneByDate: {
          ...prev.tasksDoneByDate,
          [todayISO]: {
            ...currentDay,
            [wId]: nextDone,
          },
        },
      };
    });
  };

  // Workout 2-question setup
  const handleSaveWorkoutSetup = (goal: WorkoutGoal, place: WorkoutPlace) => {
    setState((prev) => ({
      ...prev,
      workoutSetup: {
        goal,
        place,
        completed: true,
      },
    }));
    setShowSetupModal(false);
  };

  // Exact sleep tracking
  const handleStartSleep = () => {
    const bedTime = getCurrentTimeHHMM();
    setState((prev) => ({
      ...prev,
      pendingSleep: {
        bedTime,
        bedDate: todayISO,
      },
    }));
  };

  const handleUpdatePendingBedTime = (bedTime: string) => {
    setState((prev) =>
      prev.pendingSleep
        ? {
            ...prev,
            pendingSleep: {
              ...prev.pendingSleep,
              bedTime,
            },
          }
        : prev
    );
  };

  const handleWakeUp = () => {
    const wakeTime = getCurrentTimeHHMM();
    setState((prev) => {
      const bedTime = prev.pendingSleep?.bedTime ?? '23:00';
      const durationMinutes = calculateSleepDurationMinutes(bedTime, wakeTime);
      return {
        ...prev,
        pendingSleep: null,
        sleepLogs: {
          ...prev.sleepLogs,
          [todayISO]: {
            date: todayISO,
            bedTime,
            wakeTime,
            durationMinutes,
          },
        },
      };
    });
  };

  const handleEditSleepLog = (
    date: string,
    bedTime: string,
    wakeTime: string
  ) => {
    const durationMinutes = calculateSleepDurationMinutes(bedTime, wakeTime);
    setState((prev) => ({
      ...prev,
      sleepLogs: {
        ...prev.sleepLogs,
        [date]: {
          date,
          bedTime,
          wakeTime,
          durationMinutes,
        },
      },
    }));
  };

  // Night review
  const handleSaveNightReview = (review: NightReview) => {
    setState((prev) => ({
      ...prev,
      nightReviewsByDate: {
        ...prev.nightReviewsByDate,
        [review.date]: review,
      },
    }));
  };

  // Settings & reset actions
  const handleResetScheduleTimes = () => {
    setState((prev) => ({
      ...prev,
      routineTasks: DEFAULT_ROUTINE_TASKS.map((t) => ({...t})),
    }));
  };

  const handleResetDemo = () => {
    setState(resetToDemoState());
  };

  const handleClearAll = () => {
    setState(clearToEmptyState());
    setActiveTab('today');
    setShowSetupModal(false);
    setShowNightReview(false);
    setShowProfile(false);
    setShowSettings(false);
  };

  const shouldShowWorkoutSetup =
    state.userProfile.completed &&
    ((activeTab === 'workout' && !state.workoutSetup.completed) ||
      showSetupModal);

  const activeNav = NAV_ITEMS.find((i) => i.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <AnimatePresence mode="wait">
      {!state.userProfile.completed ? (
        <motion.div
          key="welcome"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0, y: -10}}
          transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
        >
          <WelcomeScreen onComplete={handleCompleteWelcome} />
        </motion.div>
      ) : (
        <motion.div
          key="main-app"
          initial={{opacity: 0, y: 8}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
          className="min-h-screen bg-[#090B0E] text-[#F1F5F9] flex flex-col lg:flex-row"
        >
          {/* Desktop Sidebar */}
          <aside
            aria-label="Primary navigation"
            className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0D1015] border-r border-white/[0.08] p-5 justify-between z-30"
          >
            <div className="space-y-8">
              <div className="px-2">
                <span className="font-display text-xl font-extrabold tracking-tight text-white">
                  Zeen Fit
                </span>
              </div>

              <nav className="space-y-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTabChange(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full min-h-[48px] px-4 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#14F1C9]/12 text-[#14F1C9]'
                          : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                      }`}
                    >
                      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-white/[0.08] pt-4">
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="w-full min-h-[44px] px-4 rounded-xl text-left text-sm font-medium text-slate-300 hover:text-white hover:bg-white/[0.04] flex items-center gap-3 transition-colors cursor-pointer"
              >
                <Settings className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                <span>Settings</span>
              </button>
            </div>
          </aside>

          {/* Mobile Compact Sticky Header */}
          <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#090B0E]/90 backdrop-blur-md border-b border-white/[0.08] flex items-center justify-between gap-4">
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              Zeen Fit
            </span>
            <span className="text-sm font-semibold text-slate-300">
              {activeNav.label}
            </span>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              aria-label="Open settings"
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/[0.06] cursor-pointer"
            >
              <Settings className="h-5 w-5" aria-hidden="true" />
            </button>
          </header>

          {/* Main Content Area */}
          <main className="flex-1 lg:pl-64 pb-24 lg:pb-10">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 lg:pt-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{opacity: 0, y: 6}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: -4}}
                  transition={{duration: 0.14, ease: [0.16, 1, 0.3, 1]}}
                >
                  {activeTab === 'today' && (
                    <TodayScreen
                      todayISO={todayISO}
                      userName={state.userProfile.name}
                      userAge={state.userProfile.age}
                      tasks={state.routineTasks}
                      tasksDone={todayTasksDone}
                      lastNightSleep={lastNightSleep}
                      todayNightReview={state.nightReviewsByDate[todayISO]}
                      onToggleTask={handleToggleTask}
                      onUpdateTaskTime={handleUpdateTaskTime}
                      onNavigate={handleTabChange}
                      onOpenNightReview={() => setShowNightReview(true)}
                      onOpenProfile={() => setShowProfile(true)}
                    />
                  )}

                  {activeTab === 'workout' && (
                    <TrainingScreen
                      workoutSetup={state.workoutSetup}
                      userAge={state.userProfile.age}
                      workoutDoneToday={workoutDoneToday}
                      onToggleWorkoutDone={handleToggleWorkoutDone}
                      onOpenSetup={() => setShowSetupModal(true)}
                    />
                  )}

                  {activeTab === 'sleep' && (
                    <SleepScreen
                      todayISO={todayISO}
                      userName={state.userProfile.name}
                      userAge={state.userProfile.age}
                      sleepLogs={state.sleepLogs}
                      pendingSleep={state.pendingSleep}
                      onStartSleep={handleStartSleep}
                      onUpdatePendingBedTime={handleUpdatePendingBedTime}
                      onWakeUp={handleWakeUp}
                      onEditSleepLog={handleEditSleepLog}
                      onOpenNightReview={() => setShowNightReview(true)}
                    />
                  )}
                </motion.div>
              </AnimatePresence>

              <DisclaimerFooter />
            </div>
          </main>

          {/* Mobile Fixed 3-Tab Bottom Navigation */}
          <nav
            aria-label="Mobile bottom navigation"
            className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0D1015]/95 backdrop-blur-md border-t border-white/[0.08] pb-safe"
          >
            <div className="grid grid-cols-3 h-16 items-center">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabChange(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`min-h-[48px] h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                      active ? 'text-[#14F1C9]' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    <span className="text-xs font-semibold tracking-tight">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* 2-Question Workout Setup */}
          {shouldShowWorkoutSetup && (
            <WorkoutSetupModal
              initialGoal={state.workoutSetup.goal}
              initialPlace={state.workoutSetup.place}
              canDismiss={state.workoutSetup.completed}
              onSave={handleSaveWorkoutSetup}
              onClose={() => {
                if (state.workoutSetup.completed) {
                  setShowSetupModal(false);
                }
              }}
            />
          )}

          {/* Night Review Modal */}
          {showNightReview && (
            <NightReviewModal
              date={todayISO}
              userName={state.userProfile.name}
              tasksCompleted={completedCount}
              totalTasks={state.routineTasks.length}
              workoutDone={workoutDoneToday}
              existingReview={state.nightReviewsByDate[todayISO]}
              onSave={handleSaveNightReview}
              onClose={() => setShowNightReview(false)}
            />
          )}

          {/* Profile Modal */}
          {showProfile && (
            <ProfileModal
              profile={state.userProfile}
              onSaveProfile={handleSaveProfile}
              onResetAllData={handleClearAll}
              onClose={() => setShowProfile(false)}
            />
          )}

          {/* Settings Modal */}
          {showSettings && (
            <SettingsModal
              workoutSetup={state.workoutSetup}
              onClose={() => setShowSettings(false)}
              onOpenSetup={() => setShowSetupModal(true)}
              onResetScheduleTimes={handleResetScheduleTimes}
              onExportJson={() => exportAppStateJson(state)}
              onResetDemo={handleResetDemo}
              onClearAll={handleClearAll}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
