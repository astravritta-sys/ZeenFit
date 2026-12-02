import {
  AppState,
  RoutineTask,
  SleepLog,
  WeekdayWorkoutPlan,
  WorkoutExercise,
  WorkoutGoal,
  WorkoutPlace,
} from '../types/fitness';

export const GOAL_LABELS: Record<WorkoutGoal, {title: string; subtitle: string}> = {
  fat_loss: {
    title: 'Fat loss',
    subtitle: 'Burn calories & stay active',
  },
  muscle_gain: {
    title: 'Muscle gain',
    subtitle: 'Build strength step by step',
  },
  general_fitness: {
    title: 'General fitness',
    subtitle: 'Feel healthier & move daily',
  },
};

export const PLACE_LABELS: Record<WorkoutPlace, {title: string; subtitle: string}> = {
  home: {
    title: 'Home',
    subtitle: 'Bodyweight or basic mat',
  },
  gym: {
    title: 'Gym',
    subtitle: 'Machines & free weights',
  },
};

export const DEFAULT_ROUTINE_TASKS: RoutineTask[] = [
  {id: 'wake_up', time: '06:30', title: 'Wake up on time'},
  {id: 'drink_water', time: '06:40', title: 'Drink a full glass of water'},
  {id: 'workout', time: '07:00', title: 'Complete daily workout', isWorkout: true},
  {id: 'breakfast', time: '08:15', title: 'Eat a balanced breakfast'},
  {id: 'focus_block', time: '09:30', title: 'Work or study focus block'},
  {id: 'healthy_meals', time: '13:00', title: 'Healthy lunch & afternoon water'},
  {id: 'evening_walk', time: '18:30', title: '20-minute evening walk'},
  {id: 'screens_off', time: '21:30', title: 'Screens off & wind down'},
  {id: 'sleep_time', time: '22:30', title: 'Go to sleep'},
];

export function getTimeGreeting(name?: string): string {
  const hour = new Date().getHours();
  const base =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const cleanName = name?.trim();
  return cleanName ? `${base}, ${cleanName}` : base;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function offsetISO(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonBasedDayIndex(): number {
  const jsDay = new Date().getDay(); // 0=Sun..6=Sat
  return jsDay === 0 ? 6 : jsDay - 1; // 0=Mon..6=Sun
}

export function getCurrentTimeHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatWeekdayShort(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-US', {weekday: 'short'});
}

export function calculateSleepDurationMinutes(
  bedTime: string,
  wakeTime: string
): number {
  const [bh, bm] = bedTime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  if ([bh, bm, wh, wm].some((n) => Number.isNaN(n))) return 0;

  const bedTotal = bh * 60 + bm;
  const wakeTotal = wh * 60 + wm;
  let diff = wakeTotal - bedTotal;
  if (diff <= 0) {
    diff += 24 * 60;
  }
  return diff;
}

export function formatSleepDuration(minutes: number): string {
  if (minutes <= 0) return '0h 0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hrs}h ${mins}m`;
}

export function getRecommendedSleepRange(age: number): {
  minHours: number;
  maxHours: number;
  minMinutes: number;
  maxMinutes: number;
  label: string;
} {
  if (age >= 10 && age <= 17) {
    return {
      minHours: 8,
      maxHours: 10,
      minMinutes: 480,
      maxMinutes: 600,
      label: '8–10h',
    };
  }
  if (age >= 65) {
    return {
      minHours: 7,
      maxHours: 8,
      minMinutes: 420,
      maxMinutes: 480,
      label: '7–8h',
    };
  }
  return {
    minHours: 7,
    maxHours: 9,
    minMinutes: 420,
    maxMinutes: 540,
    label: '7–9h',
  };
}

export function getSleepStatus(
  minutes: number,
  age: number = 25
): {
  label: 'Good' | 'Low' | 'Too much';
  badgeText: string;
  colorClass: string;
  barColor: string;
  message: string;
} {
  const range = getRecommendedSleepRange(age);

  if (minutes < range.minMinutes) {
    return {
      label: 'Low',
      badgeText: `Low (under ${range.minHours}h)`,
      colorClass: 'text-[#F59E0B]',
      barColor: '#F59E0B',
      message: `A little short. Aim for ${range.minHours}–${range.maxHours} hours tonight for your age.`,
    };
  }
  if (minutes > range.maxMinutes) {
    return {
      label: 'Too much',
      badgeText: `Too much (over ${range.maxHours}h)`,
      colorClass: 'text-sky-400',
      barColor: '#38BDF8',
      message: `Over ${range.maxHours} hours. A steady ${range.minHours}–${range.maxHours} hour schedule keeps energy even.`,
    };
  }
  return {
    label: 'Good',
    badgeText: `Good (${range.label})`,
    colorClass: 'text-[#22C55E]',
    barColor: '#14F1C9',
    message: `Right in the healthy ${range.minHours}–${range.maxHours} hour target for your age. Great job resting.`,
  };
}

const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

function ex(
  id: string,
  name: string,
  setsReps: string,
  rest: string,
  tip: string
): WorkoutExercise {
  return {id, name, setsReps, rest, tip};
}

const STANDARD_WARMUP = [
  '2 min brisk marching in place or light walk',
  '10 arm circles forward & backward + 10 gentle torso twists',
  '10 bodyweight half-squats to warm up knees and hips',
];

const STANDARD_COOLDOWN = [
  '30 sec chest & shoulder doorway stretch per side',
  '30 sec gentle hamstring & calf stretch per leg',
  '1 min slow deep nasal breathing to lower heart rate',
];

const HOME_PUSH: WorkoutExercise[] = [
  ex('hp1', 'Incline Push-ups (hands on wall or couch)', '3 × 8–12', '60s rest', 'Keep your body in one straight line and lower your chest slowly.'),
  ex('hp2', 'Pike Shoulder Taps (or Knee Push-ups)', '3 × 8–10', '60s rest', 'Keep your hips steady without twisting side to side.'),
  ex('hp3', 'Chair Tricep Dips (bent knees)', '3 × 8–10', '60s rest', 'Keep your back close to the chair and lower only to a comfortable bend.'),
  ex('hp4', 'Forearm Plank Hold', '3 × 20–30s', '45s rest', 'Squeeze your glutes and keep your lower back flat, never sagging.'),
];

const HOME_PULL: WorkoutExercise[] = [
  ex('hpl1', 'Prone Y-T-W Floor Raises', '3 × 10', '45s rest', 'Lift your arms lightly off the mat by squeezing between your shoulder blades.'),
  ex('hpl2', 'Towel or Backpack Rows', '3 × 10–12', '60s rest', 'Hinge slightly at the hips with a flat back and pull elbows behind you.'),
  ex('hpl3', 'Superman Back Extensions', '3 × 10', '45s rest', 'Look down at the floor so your neck stays long and relaxed.'),
  ex('hpl4', 'Dead Bug Core Control', '3 × 8 / side', '45s rest', 'Press your lower back gently into the floor as you extend opposite arm and leg.'),
];

const HOME_LEGS: WorkoutExercise[] = [
  ex('hl1', 'Bodyweight Box Squats (tap a chair)', '3 × 10–12', '60s rest', 'Sit your hips back first and keep your heels flat on the floor.'),
  ex('hl2', 'Glute Bridges', '3 × 12–15', '45s rest', 'Drive through your heels and pause for 1 second at the top.'),
  ex('hl3', 'Reverse Lunges (hold chair if needed)', '3 × 8 / leg', '60s rest', 'Step straight back and keep your front knee tracking over your toes.'),
  ex('hl4', 'Standing Calf Raises', '3 × 15', '45s rest', 'Rise all the way onto the balls of your feet and lower with control.'),
];

const HOME_CARDIO_CORE: WorkoutExercise[] = [
  ex('hcc1', 'Step Jacks (low-impact jumping jacks)', '3 × 40s', '30s rest', 'Step one foot out at a time while raising your arms smoothly overhead.'),
  ex('hcc2', 'Slow Mountain Climbers', '3 × 30s', '45s rest', 'Keep shoulders over wrists and bring knees in steadily without bouncing.'),
  ex('hcc3', 'Bodyweight Good Mornings', '3 × 12', '45s rest', 'Soften your knees and push your hips back until you feel a light hamstring stretch.'),
  ex('hcc4', 'Side Plank (knees bent)', '2 × 20s / side', '30s rest', 'Stack your shoulder directly over your elbow and lift hips evenly.'),
];

const HOME_FULL_BODY: WorkoutExercise[] = [
  ex('hfb1', 'Bodyweight Squats', '3 × 12', '60s rest', 'Keep your chest proud and knees aligned with your middle toes.'),
  ex('hfb2', 'Incline or Knee Push-ups', '3 × 8–12', '60s rest', 'Lower for 2 seconds and push the floor away smoothly.'),
  ex('hfb3', 'Glute Bridges', '3 × 12', '45s rest', 'Avoid overarching your lower back; squeeze glutes at the top.'),
  ex('hfb4', 'Bird-Dog Hold', '3 × 8 / side', '45s rest', 'Reach heel back and fingers forward slowly while keeping hips level.'),
];

const GYM_PUSH: WorkoutExercise[] = [
  ex('gp1', 'Seated Chest Press Machine', '3 × 10–12', '60–75s rest', 'Adjust seat so handles line up with mid-chest and keep shoulders down.'),
  ex('gp2', 'Seated Dumbbell Shoulder Press', '3 × 10', '60–75s rest', 'Press weights slightly in front of your face and avoid arching your back.'),
  ex('gp3', 'Cable Rope Tricep Pushdowns', '3 × 12', '45–60s rest', 'Pin your elbows gently to your sides and straighten only at the elbow.'),
  ex('gp4', 'Forearm Plank on Mat', '3 × 25–35s', '45s rest', 'Breathe steadily while keeping ribs pulled down toward your hips.'),
];

const GYM_PULL: WorkoutExercise[] = [
  ex('gpl1', 'Lat Pulldown Machine', '3 × 10–12', '60–75s rest', 'Pull the bar smoothly to your upper chest without leaning far back.'),
  ex('gpl2', 'Seated Cable Row', '3 × 10–12', '60–75s rest', 'Sit tall and squeeze your shoulder blades together as handles reach your waist.'),
  ex('gpl3', 'Dumbbell Bicep Curls', '3 × 10–12', '45–60s rest', 'Keep upper arms still instead of swinging the weights up.'),
  ex('gpl4', 'Face Pulls (light rope)', '3 × 12', '45s rest', 'Pull rope toward your forehead with elbows wide for healthy shoulders.'),
];

const GYM_LEGS: WorkoutExercise[] = [
  ex('gl1', 'Leg Press Machine', '3 × 10–12', '75s rest', 'Place feet shoulder-width apart and never lock your knees hard at the top.'),
  ex('gl2', 'Goblet Squat (light dumbbell)', '3 × 10', '60s rest', 'Hold the dumbbell close to your chest and sit down between your hips.'),
  ex('gl3', 'Seated Leg Curl Machine', '3 × 12', '60s rest', 'Control the weight back up slowly instead of letting it snap.'),
  ex('gl4', 'Standing or Machine Calf Raises', '3 × 15', '45s rest', 'Pause for a beat at the bottom and top of every rep.'),
];

const GYM_CARDIO_CORE: WorkoutExercise[] = [
  ex('gcc1', 'Incline Treadmill Brisk Walk', '15 min', 'Steady pace', 'Set a comfortable 4–6% incline where you can still speak short sentences.'),
  ex('gcc2', 'Rowing Machine (easy rhythm)', '10 min', 'Steady pace', 'Push with your legs first, then lean back slightly and pull handles to ribs.'),
  ex('gcc3', 'Pallof Press (light cable)', '3 × 10 / side', '45s rest', 'Press handle straight out from your chest and resist twisting.'),
  ex('gcc4', 'Dead Bug on Mat', '3 × 8 / side', '45s rest', 'Move slowly and keep your lower back gently pressed to the mat.'),
];

const GYM_FULL_BODY: WorkoutExercise[] = [
  ex('gfb1', 'Goblet Squat or Leg Press', '3 × 10', '60–75s rest', 'Use a light weight first so your form feels balanced from rep 1 to 10.'),
  ex('gfb2', 'Chest Press Machine', '3 × 10', '60s rest', 'Keep both feet flat on the floor and push evenly with both arms.'),
  ex('gfb3', 'Lat Pulldown or Seated Row', '3 × 10', '60s rest', 'Lead with your elbows and pause lightly at the bottom of the pull.'),
  ex('gfb4', 'Forearm Plank', '3 × 30s', '45s rest', 'Keep your neck neutral by looking at your hands.'),
];

const ACTIVE_RECOVERY_EXERCISES: WorkoutExercise[] = [
  ex('ar1', 'Easy Outdoor or Treadmill Walk', '20–25 min', 'No rush', 'Keep a relaxed pace that leaves you refreshed, not tired.'),
  ex('ar2', 'Cat-Cow Spine Mobility', '2 × 8 slow', '30s rest', 'Match each arch and round of your back with a slow breath.'),
  ex('ar3', 'Hip Flexor Kneeling Stretch', '2 × 30s / side', '20s rest', 'Tuck your hips gently forward instead of leaning far into your lower back.'),
];

function applyAgeSafeIntensity(
  plan: WeekdayWorkoutPlan,
  age: number
): WeekdayWorkoutPlan {
  if (plan.isRestDay) return plan;

  const isYouth = age < 16;
  const isOlderAdult = age > 55;

  if (!isYouth && !isOlderAdult) {
    return plan;
  }

  const ageNote = isYouth
    ? 'Youth-safe intensity (under 16): Lighter 2-set volume focused on clean form and comfortable movement.'
    : 'Joint-friendly intensity (55+): Lighter 2-set volume with unhurried rest for steady strength and mobility.';

  const adjustedExercises = plan.exercises.map((item) => {
    let setsReps = item.setsReps;
    if (setsReps.startsWith('3 × ')) {
      setsReps = setsReps.replace(/^3 × /, '2 × ');
    } else if (setsReps === '15 min') {
      setsReps = '10 min';
    } else if (setsReps === '10 min') {
      setsReps = '8 min';
    } else if (setsReps === '20–25 min') {
      setsReps = '15–20 min';
    }

    let rest = item.rest;
    if (isOlderAdult && rest === '45s rest') {
      rest = '60s rest';
    } else if (isOlderAdult && rest === '60s rest') {
      rest = '75s rest';
    }

    return {
      ...item,
      setsReps,
      rest,
    };
  });

  return {
    ...plan,
    ageNote,
    exercises: adjustedExercises,
  };
}

export function getWorkoutForDay(
  goal: WorkoutGoal,
  place: WorkoutPlace,
  dayIndex: number,
  age: number = 25
): WeekdayWorkoutPlan {
  const safeIdx = ((dayIndex % 7) + 7) % 7;
  const dayName = DAY_NAMES[safeIdx];

  // Sunday is always a calm Rest Day across all plans
  if (safeIdx === 6) {
    return {
      dayIndex: 6,
      dayName,
      title: 'Rest & Recharge Day',
      subtitle: 'Let muscles repair & sleep well',
      isRestDay: true,
      warmup: ['Optional 10–15 min easy walk outside'],
      exercises: [
        ex('rest1', 'Gentle Neck & Shoulder Rolls', '2 × 30s', '30s rest', 'Move smoothly without forcing any tight spots.'),
        ex('rest2', 'Seated Forward Fold Stretch', '2 × 30s', '30s rest', 'Bend your knees slightly if your hamstrings feel tight.'),
      ],
      cooldown: ['Drink water steadily and prepare for an early bedtime'],
    };
  }

  // Saturday is Active Recovery for all plans
  if (safeIdx === 5) {
    return applyAgeSafeIntensity(
      {
        dayIndex: 5,
        dayName,
        title: 'Active Recovery',
        subtitle: 'Light movement & mobility',
        isRestDay: false,
        warmup: ['2 min easy arm swings & ankle circles'],
        exercises: ACTIVE_RECOVERY_EXERCISES,
        cooldown: ['1 min slow nasal breathing seated or lying down'],
      },
      age
    );
  }

  const isHome = place === 'home';

  if (goal === 'muscle_gain') {
    const plans: Record<number, Omit<WeekdayWorkoutPlan, 'dayIndex' | 'dayName'>> = {
      0: {
        title: 'Push Day (Chest, Shoulders & Arms)',
        subtitle: isHome ? 'Beginner bodyweight push' : 'Beginner gym push machines',
        isRestDay: false,
        warmup: STANDARD_WARMUP,
        exercises: isHome ? HOME_PUSH : GYM_PUSH,
        cooldown: STANDARD_COOLDOWN,
      },
      1: {
        title: 'Pull Day (Back & Biceps)',
        subtitle: isHome ? 'Posture & upper-back strength' : 'Beginner cables & rows',
        isRestDay: false,
        warmup: STANDARD_WARMUP,
        exercises: isHome ? HOME_PULL : GYM_PULL,
        cooldown: STANDARD_COOLDOWN,
      },
      2: {
        title: 'Legs & Core',
        subtitle: isHome ? 'Lower body stability at home' : 'Guided lower body strength',
        isRestDay: false,
        warmup: STANDARD_WARMUP,
        exercises: isHome ? HOME_LEGS : GYM_LEGS,
        cooldown: STANDARD_COOLDOWN,
      },
      3: {
        title: 'Light Cardio & Core',
        subtitle: 'Heart health & trunk stability',
        isRestDay: false,
        warmup: ['2 min easy walking pace'],
        exercises: isHome ? HOME_CARDIO_CORE : GYM_CARDIO_CORE,
        cooldown: STANDARD_COOLDOWN,
      },
      4: {
        title: 'Full Body Strength',
        subtitle: 'Balanced compound finish for the week',
        isRestDay: false,
        warmup: STANDARD_WARMUP,
        exercises: isHome ? HOME_FULL_BODY : GYM_FULL_BODY,
        cooldown: STANDARD_COOLDOWN,
      },
    };
    return applyAgeSafeIntensity({dayIndex: safeIdx, dayName, ...plans[safeIdx]}, age);
  }

  if (goal === 'fat_loss') {
    const plans: Record<number, Omit<WeekdayWorkoutPlan, 'dayIndex' | 'dayName'>> = {
      0: {
        title: 'Full Body Starter',
        subtitle: 'Steady strength to keep muscle while burning energy',
        isRestDay: false,
        warmup: STANDARD_WARMUP,
        exercises: isHome ? HOME_FULL_BODY : GYM_FULL_BODY,
        cooldown: STANDARD_COOLDOWN,
      },
      1: {
        title: 'Cardio & Core Burn',
        subtitle: 'Joint-friendly conditioning',
        isRestDay: false,
        warmup: ['2 min brisk marching or easy walk'],
        exercises: isHome ? HOME_CARDIO_CORE : GYM_CARDIO_CORE,
        cooldown: STANDARD_COOLDOWN,
      },
      2: {
        title: 'Push & Posture',
        subtitle: 'Upper body toning & core',
        isRestDay: false,
        warmup: STANDARD_WARMUP,
        exercises: isHome ? HOME_PUSH : GYM_PUSH,
        cooldown: STANDARD_COOLDOWN,
      },
      3: {
        title: 'Lower Body & Glutes',
        subtitle: 'Big muscle groups for higher daily burn',
        isRestDay: false,
        warmup: STANDARD_WARMUP,
        exercises: isHome ? HOME_LEGS : GYM_LEGS,
        cooldown: STANDARD_COOLDOWN,
      },
      4: {
        title: 'Upper Pull & Cardio Finish',
        subtitle: 'Back strength + steady movement',
        isRestDay: false,
        warmup: STANDARD_WARMUP,
        exercises: isHome ? HOME_PULL : GYM_PULL,
        cooldown: STANDARD_COOLDOWN,
      },
    };
    return applyAgeSafeIntensity({dayIndex: safeIdx, dayName, ...plans[safeIdx]}, age);
  }

  const generalPlans: Record<number, Omit<WeekdayWorkoutPlan, 'dayIndex' | 'dayName'>> = {
    0: {
      title: 'Push & Core',
      subtitle: 'Upper body strength made simple',
      isRestDay: false,
      warmup: STANDARD_WARMUP,
      exercises: isHome ? HOME_PUSH : GYM_PUSH,
      cooldown: STANDARD_COOLDOWN,
    },
    1: {
      title: 'Legs & Balance',
      subtitle: 'Strong legs for everyday movement',
      isRestDay: false,
      warmup: STANDARD_WARMUP,
      exercises: isHome ? HOME_LEGS : GYM_LEGS,
      cooldown: STANDARD_COOLDOWN,
    },
    2: {
      title: 'Cardio & Core',
      subtitle: 'Easy stamina & breath control',
      isRestDay: false,
      warmup: ['2 min easy pace warm-up walk'],
      exercises: isHome ? HOME_CARDIO_CORE : GYM_CARDIO_CORE,
      cooldown: STANDARD_COOLDOWN,
    },
    3: {
      title: 'Pull & Back Health',
      subtitle: 'Counteract sitting with upper-back work',
      isRestDay: false,
      warmup: STANDARD_WARMUP,
      exercises: isHome ? HOME_PULL : GYM_PULL,
      cooldown: STANDARD_COOLDOWN,
    },
    4: {
      title: 'Full Body Mix',
      subtitle: 'Balanced strength & mobility',
      isRestDay: false,
      warmup: STANDARD_WARMUP,
      exercises: isHome ? HOME_FULL_BODY : GYM_FULL_BODY,
      cooldown: STANDARD_COOLDOWN,
    },
  };

  return applyAgeSafeIntensity(
    {dayIndex: safeIdx, dayName, ...generalPlans[safeIdx]},
    age
  );
}

function makeSampleSleepLogs(): Record<string, SleepLog> {
  const samples: Array<{daysAgo: number; bed: string; wake: string}> = [
    {daysAgo: 6, bed: '23:15', wake: '06:45'},
    {daysAgo: 5, bed: '22:50', wake: '06:30'},
    {daysAgo: 4, bed: '23:40', wake: '06:15'},
    {daysAgo: 3, bed: '22:35', wake: '06:35'},
    {daysAgo: 2, bed: '23:05', wake: '06:50'},
    {daysAgo: 1, bed: '23:10', wake: '06:30'},
  ];

  const logs: Record<string, SleepLog> = {};
  for (const s of samples) {
    const date = offsetISO(s.daysAgo);
    logs[date] = {
      date,
      bedTime: s.bed,
      wakeTime: s.wake,
      durationMinutes: calculateSleepDurationMinutes(s.bed, s.wake),
    };
  }
  return logs;
}

export function createInitialState(): AppState {
  return {
    version: 3,
    userProfile: {
      name: '',
      age: 25,
      completed: false,
    },
    workoutSetup: {
      goal: 'general_fitness',
      place: 'home',
      completed: false,
    },
    routineTasks: DEFAULT_ROUTINE_TASKS.map((t) => ({...t})),
    tasksDoneByDate: {},
    workoutDoneByDate: {},
    sleepLogs: makeSampleSleepLogs(),
    pendingSleep: null,
    nightReviewsByDate: {},
  };
}

export function createDemoState(): AppState {
  const today = getTodayISO();
  return {
    version: 3,
    userProfile: {
      name: 'Alex',
      age: 26,
      completed: true,
    },
    workoutSetup: {
      goal: 'muscle_gain',
      place: 'home',
      completed: true,
    },
    routineTasks: DEFAULT_ROUTINE_TASKS.map((t) => ({...t})),
    tasksDoneByDate: {
      [today]: {
        wake_up: true,
        drink_water: true,
      },
    },
    workoutDoneByDate: {},
    sleepLogs: makeSampleSleepLogs(),
    pendingSleep: null,
    nightReviewsByDate: {
      [offsetISO(1)]: {
        date: offsetISO(1),
        tasksCompleted: 7,
        totalTasks: 9,
        workoutDone: true,
        rating: 4,
        note: 'Good energy after morning workout.',
      },
    },
  };
}

export function createEmptyState(): AppState {
  return {
    version: 3,
    userProfile: {
      name: '',
      age: 25,
      completed: false,
    },
    workoutSetup: {
      goal: 'general_fitness',
      place: 'home',
      completed: false,
    },
    routineTasks: DEFAULT_ROUTINE_TASKS.map((t) => ({...t})),
    tasksDoneByDate: {},
    workoutDoneByDate: {},
    sleepLogs: {},
    pendingSleep: null,
    nightReviewsByDate: {},
  };
}
