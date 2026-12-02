export type TabId = 'today' | 'workout' | 'sleep';

export type WorkoutGoal = 'fat_loss' | 'muscle_gain' | 'general_fitness';

export type WorkoutPlace = 'home' | 'gym';

export interface UserProfile {
  name: string;
  age: number;
  completed: boolean;
}

export interface WorkoutSetup {
  goal: WorkoutGoal;
  place: WorkoutPlace;
  completed: boolean;
}

export interface RoutineTask {
  id: string;
  time: string; // HH:MM (24-hour format for <input type="time">)
  title: string;
  isWorkout?: boolean;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  setsReps: string;
  rest: string;
  tip: string;
}

export interface WeekdayWorkoutPlan {
  dayIndex: number; // 0 = Mon .. 6 = Sun
  dayName: string;
  title: string;
  subtitle: string;
  isRestDay: boolean;
  ageNote?: string;
  warmup: string[];
  exercises: WorkoutExercise[];
  cooldown: string[];
}

export interface SleepLog {
  date: string; // YYYY-MM-DD (morning wake date)
  bedTime: string; // HH:MM
  wakeTime: string; // HH:MM
  durationMinutes: number;
}

export interface PendingSleep {
  bedTime: string; // HH:MM
  bedDate: string; // YYYY-MM-DD
}

export interface NightReview {
  date: string; // YYYY-MM-DD
  tasksCompleted: number;
  totalTasks: number;
  workoutDone: boolean;
  rating: number; // 1-5
  note: string;
}

export interface AppState {
  version: number;
  userProfile: UserProfile;
  workoutSetup: WorkoutSetup;
  routineTasks: RoutineTask[];
  tasksDoneByDate: Record<string, Record<string, boolean>>;
  workoutDoneByDate: Record<string, boolean>;
  sleepLogs: Record<string, SleepLog>;
  pendingSleep: PendingSleep | null;
  nightReviewsByDate: Record<string, NightReview>;
}
