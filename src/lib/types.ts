// Shared types for the quiz, the plan engine and storage.

export type Experience = 'beginner' | 'intermediate' | 'experienced';

export type Focus = 'overall' | 'arms' | 'chest' | 'back' | 'shoulders' | 'legs' | 'glutes';

export type DaysPerWeek = 2 | 3 | 4 | 5 | 6;

export interface QuizAnswers {
  experience: Experience;
  daysPerWeek: DaysPerWeek;
  focus: Focus;
}

export type Muscle =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core';

export type ExerciseKind = 'compound' | 'isolation';

export interface Exercise {
  id: string;
  name: string;
  kind: ExerciseKind;
  /** Main muscle worked, used for focus matching and later for stats. */
  primary: Muscle;
  secondary: Muscle[];
  /** One short coaching cue shown under the exercise. */
  cue: string;
  /** Demo video (YouTube). Checked to exist; see src/lib/videos.ts. */
  videoUrl: string;
  /** Who made the video, shown next to the button. */
  videoChannel: string;
}

export interface PlannedExercise {
  exerciseId: string;
  name: string;
  kind: ExerciseKind;
  primary: Muscle;
  sets: number;
  reps: string;
  restSeconds: number;
  cue: string;
  /** True when this exercise (or its extra sets) is there because of the chosen focus. */
  isFocus: boolean;
}

/** 1 = Monday ... 7 = Sunday (ISO weekday). */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Which body area a session trains. Used to keep sessions for the same muscles off back-to-back days. */
export type DayRegion = 'full' | 'upper' | 'lower' | 'push' | 'pull' | 'legs';

export interface WorkoutDay {
  /** Stable id inside a plan, e.g. "day-1". Used later to log completed sessions. */
  id: string;
  weekday: Weekday;
  title: string;
  subtitle: string;
  /** Missing on plans saved before this field existed; see dayRegion(). */
  region?: DayRegion;
  exercises: PlannedExercise[];
}

export interface WeeklyPlan {
  /** Bump when the engine output changes shape, so old saved plans can be migrated. */
  version: 1;
  splitName: string;
  summary: string;
  notes: string[];
  days: WorkoutDay[];
}

export interface Profile {
  answers: QuizAnswers;
  plan: WeeklyPlan;
  createdAt: string;
}
