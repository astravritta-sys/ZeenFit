import {AppState, RoutineTask} from '../types/fitness';
import {
  createDemoState,
  createEmptyState,
  createInitialState,
  DEFAULT_ROUTINE_TASKS,
} from '../data/fitnessData';

const STORAGE_KEY = 'zeenfit_simple_v2';

function normalizeTasks(tasks: unknown): RoutineTask[] {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return DEFAULT_ROUTINE_TASKS.map((t) => ({...t}));
  }
  const valid = tasks.filter(
    (t): t is RoutineTask =>
      !!t &&
      typeof t === 'object' &&
      typeof (t as RoutineTask).id === 'string' &&
      typeof (t as RoutineTask).time === 'string' &&
      typeof (t as RoutineTask).title === 'string'
  );
  return valid.length > 0
    ? valid
    : DEFAULT_ROUTINE_TASKS.map((t) => ({...t}));
}

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      saveAppState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') {
      const initial = createInitialState();
      saveAppState(initial);
      return initial;
    }

    const goal = parsed.workoutSetup?.goal;
    const place = parsed.workoutSetup?.place;

    const rawAge = Number(parsed.userProfile?.age);
    const validAge =
      Number.isFinite(rawAge) && rawAge >= 10 && rawAge <= 80 ? rawAge : 25;
    const rawName =
      typeof parsed.userProfile?.name === 'string'
        ? parsed.userProfile.name.slice(0, 20)
        : '';

    return {
      version: 3,
      userProfile: {
        name: rawName,
        age: validAge,
        completed: Boolean(parsed.userProfile?.completed && rawName.trim()),
      },
      workoutSetup: {
        goal:
          goal === 'fat_loss' ||
          goal === 'muscle_gain' ||
          goal === 'general_fitness'
            ? goal
            : 'general_fitness',
        place: place === 'home' || place === 'gym' ? place : 'home',
        completed: Boolean(parsed.workoutSetup?.completed),
      },
      routineTasks: normalizeTasks(parsed.routineTasks),
      tasksDoneByDate:
        parsed.tasksDoneByDate && typeof parsed.tasksDoneByDate === 'object'
          ? parsed.tasksDoneByDate
          : {},
      workoutDoneByDate:
        parsed.workoutDoneByDate && typeof parsed.workoutDoneByDate === 'object'
          ? parsed.workoutDoneByDate
          : {},
      sleepLogs:
        parsed.sleepLogs && typeof parsed.sleepLogs === 'object'
          ? parsed.sleepLogs
          : {},
      pendingSleep:
        parsed.pendingSleep &&
        typeof parsed.pendingSleep.bedTime === 'string' &&
        typeof parsed.pendingSleep.bedDate === 'string'
          ? parsed.pendingSleep
          : null,
      nightReviewsByDate:
        parsed.nightReviewsByDate && typeof parsed.nightReviewsByDate === 'object'
          ? parsed.nightReviewsByDate
          : {},
    };
  } catch (err) {
    console.warn('Failed to load state from localStorage:', err);
    return createInitialState();
  }
}

export function saveAppState(state: AppState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    console.warn('Failed to save state to localStorage:', err);
    return false;
  }
}

export function resetToDemoState(): AppState {
  const demo = createDemoState();
  saveAppState(demo);
  return demo;
}

export function clearToEmptyState(): AppState {
  const empty = createEmptyState();
  saveAppState(empty);
  return empty;
}

export function exportAppStateJson(state: AppState): void {
  try {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `zeen-fit-backup-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error('Export JSON failed:', err);
  }
}
