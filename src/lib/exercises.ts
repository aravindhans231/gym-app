import type { Exercise } from './types.ts';
import { VIDEOS } from './videos.ts';

// The exercise library. Every plan is built from these.
// Keep ids stable: saved plans and (later) workout logs refer to them.
const list: Omit<Exercise, 'videoUrl' | 'videoChannel'>[] = [
  // Squat pattern
  { id: 'back-squat', name: 'Barbell Back Squat', kind: 'compound', primary: 'quads', secondary: ['glutes', 'core'], cue: 'Brace, sit between your heels, drive the floor away.' },
  { id: 'goblet-squat', name: 'Goblet Squat', kind: 'compound', primary: 'quads', secondary: ['glutes', 'core'], cue: 'Hold the weight at your chest, elbows inside the knees.' },
  { id: 'front-squat', name: 'Front Squat', kind: 'compound', primary: 'quads', secondary: ['glutes', 'core'], cue: 'Elbows high, stay tall through the whole rep.' },
  { id: 'leg-press', name: 'Leg Press', kind: 'compound', primary: 'quads', secondary: ['glutes'], cue: 'Lower until your knees reach about 90°, keep your back flat on the pad.' },

  // Hinge pattern
  { id: 'deadlift', name: 'Deadlift', kind: 'compound', primary: 'hamstrings', secondary: ['glutes', 'back', 'core'], cue: 'Bar over mid-foot, push the floor away, lock out with your glutes.' },
  { id: 'romanian-deadlift', name: 'Romanian Deadlift', kind: 'compound', primary: 'hamstrings', secondary: ['glutes', 'back'], cue: 'Soft knees, push your hips back until you feel a hamstring stretch.' },
  { id: 'db-romanian-deadlift', name: 'Dumbbell Romanian Deadlift', kind: 'compound', primary: 'hamstrings', secondary: ['glutes'], cue: 'Dumbbells slide down your thighs, hips go back, back stays flat.' },
  { id: 'hip-thrust', name: 'Barbell Hip Thrust', kind: 'compound', primary: 'glutes', secondary: ['hamstrings'], cue: 'Chin tucked, squeeze your glutes hard at the top.' },

  // Single leg
  { id: 'walking-lunge', name: 'Walking Lunge', kind: 'compound', primary: 'quads', secondary: ['glutes'], cue: 'Long steps, back knee lightly touches down.' },
  { id: 'bulgarian-split-squat', name: 'Bulgarian Split Squat', kind: 'compound', primary: 'quads', secondary: ['glutes'], cue: 'Rear foot on a bench, most of the weight on the front leg.' },
  { id: 'step-up', name: 'Dumbbell Step-Up', kind: 'compound', primary: 'quads', secondary: ['glutes'], cue: 'Drive through the top foot, don’t push off the bottom one.' },

  // Horizontal push
  { id: 'bench-press', name: 'Barbell Bench Press', kind: 'compound', primary: 'chest', secondary: ['triceps', 'shoulders'], cue: 'Shoulder blades pinched, bar touches lower chest.' },
  { id: 'db-bench-press', name: 'Dumbbell Bench Press', kind: 'compound', primary: 'chest', secondary: ['triceps', 'shoulders'], cue: 'Lower the dumbbells to chest level with control.' },
  { id: 'incline-db-press', name: 'Incline Dumbbell Press', kind: 'compound', primary: 'chest', secondary: ['shoulders', 'triceps'], cue: 'Bench at 30°, press up and slightly in.' },
  { id: 'incline-bench-press', name: 'Incline Barbell Press', kind: 'compound', primary: 'chest', secondary: ['shoulders', 'triceps'], cue: 'Bar touches upper chest, elbows slightly tucked.' },
  { id: 'push-up', name: 'Push-Up', kind: 'compound', primary: 'chest', secondary: ['triceps', 'shoulders', 'core'], cue: 'Body in a straight line, chest to the floor.' },
  { id: 'dip', name: 'Dips', kind: 'compound', primary: 'chest', secondary: ['triceps', 'shoulders'], cue: 'Lean slightly forward, lower until shoulders are level with elbows.' },

  // Vertical push
  { id: 'overhead-press', name: 'Standing Overhead Press', kind: 'compound', primary: 'shoulders', secondary: ['triceps', 'core'], cue: 'Squeeze glutes, press the bar straight up past your face.' },
  { id: 'db-shoulder-press', name: 'Seated Dumbbell Shoulder Press', kind: 'compound', primary: 'shoulders', secondary: ['triceps'], cue: 'Start at ear height, press up without arching your back.' },

  // Horizontal pull
  { id: 'barbell-row', name: 'Barbell Row', kind: 'compound', primary: 'back', secondary: ['biceps'], cue: 'Hinge forward, pull the bar to your belly button.' },
  { id: 'db-row', name: 'One-Arm Dumbbell Row', kind: 'compound', primary: 'back', secondary: ['biceps'], cue: 'Pull your elbow toward your hip, not your shoulder.' },
  { id: 'seated-cable-row', name: 'Seated Cable Row', kind: 'compound', primary: 'back', secondary: ['biceps'], cue: 'Chest up, squeeze your shoulder blades together.' },
  { id: 'chest-supported-row', name: 'Chest-Supported Row', kind: 'compound', primary: 'back', secondary: ['biceps'], cue: 'Chest stays on the pad, pull with your elbows.' },

  // Vertical pull
  { id: 'lat-pulldown', name: 'Lat Pulldown', kind: 'compound', primary: 'back', secondary: ['biceps'], cue: 'Pull the bar to your upper chest, elbows down and back.' },
  { id: 'pull-up', name: 'Pull-Up', kind: 'compound', primary: 'back', secondary: ['biceps'], cue: 'Full hang at the bottom, chin over the bar at the top.' },
  { id: 'chin-up', name: 'Chin-Up', kind: 'compound', primary: 'back', secondary: ['biceps'], cue: 'Palms facing you, drive your elbows to your ribs.' },

  // Shoulders isolation
  { id: 'lateral-raise', name: 'Dumbbell Lateral Raise', kind: 'isolation', primary: 'shoulders', secondary: [], cue: 'Lead with your elbows, stop at shoulder height.' },
  { id: 'cable-lateral-raise', name: 'Cable Lateral Raise', kind: 'isolation', primary: 'shoulders', secondary: [], cue: 'Slow on the way down, no swinging.' },
  { id: 'face-pull', name: 'Face Pull', kind: 'isolation', primary: 'shoulders', secondary: ['back'], cue: 'Pull the rope to your forehead, thumbs point back.' },
  { id: 'rear-delt-fly', name: 'Rear Delt Fly', kind: 'isolation', primary: 'shoulders', secondary: ['back'], cue: 'Arms slightly bent, move them out wide, not back.' },

  // Chest isolation
  { id: 'cable-fly', name: 'Cable Fly', kind: 'isolation', primary: 'chest', secondary: [], cue: 'Hug a big tree, squeeze your chest at the middle.' },
  { id: 'pec-deck', name: 'Machine Chest Fly', kind: 'isolation', primary: 'chest', secondary: [], cue: 'Slight bend in the elbows, slow stretch at the back.' },

  // Back isolation
  { id: 'straight-arm-pulldown', name: 'Straight-Arm Pulldown', kind: 'isolation', primary: 'back', secondary: [], cue: 'Arms nearly straight, sweep the bar down to your thighs.' },

  // Biceps
  { id: 'barbell-curl', name: 'Barbell Curl', kind: 'isolation', primary: 'biceps', secondary: [], cue: 'Elbows pinned to your sides, no swinging.' },
  { id: 'db-curl', name: 'Dumbbell Curl', kind: 'isolation', primary: 'biceps', secondary: [], cue: 'Turn your pinky up as you curl.' },
  { id: 'hammer-curl', name: 'Hammer Curl', kind: 'isolation', primary: 'biceps', secondary: [], cue: 'Thumbs up the whole time, control the way down.' },
  { id: 'incline-db-curl', name: 'Incline Dumbbell Curl', kind: 'isolation', primary: 'biceps', secondary: [], cue: 'Let the arms hang behind you for a big stretch.' },
  { id: 'preacher-curl', name: 'Preacher Curl', kind: 'isolation', primary: 'biceps', secondary: [], cue: 'Back of your arms stay flat on the pad.' },

  // Triceps
  { id: 'triceps-pushdown', name: 'Cable Triceps Pushdown', kind: 'isolation', primary: 'triceps', secondary: [], cue: 'Elbows stay at your sides, fully straighten your arms.' },
  { id: 'overhead-triceps-extension', name: 'Overhead Triceps Extension', kind: 'isolation', primary: 'triceps', secondary: [], cue: 'Elbows point up, lower behind your head for a stretch.' },
  { id: 'skull-crusher', name: 'EZ-Bar Skull Crusher', kind: 'isolation', primary: 'triceps', secondary: [], cue: 'Lower the bar toward your forehead, only elbows move.' },
  { id: 'close-grip-bench', name: 'Close-Grip Bench Press', kind: 'compound', primary: 'triceps', secondary: ['chest'], cue: 'Hands shoulder-width apart, elbows tucked.' },

  // Legs isolation
  { id: 'leg-extension', name: 'Leg Extension', kind: 'isolation', primary: 'quads', secondary: [], cue: 'Pause and squeeze at the top.' },
  { id: 'leg-curl', name: 'Lying Leg Curl', kind: 'isolation', primary: 'hamstrings', secondary: [], cue: 'Hips stay down on the pad, slow on the way back.' },
  { id: 'seated-leg-curl', name: 'Seated Leg Curl', kind: 'isolation', primary: 'hamstrings', secondary: [], cue: 'Lean slightly forward for a better stretch.' },
  { id: 'calf-raise', name: 'Standing Calf Raise', kind: 'isolation', primary: 'calves', secondary: [], cue: 'Full stretch at the bottom, pause at the top.' },
  { id: 'glute-bridge', name: 'Glute Bridge', kind: 'isolation', primary: 'glutes', secondary: ['hamstrings'], cue: 'Feet close to your hips, squeeze at the top for a second.' },
  { id: 'cable-kickback', name: 'Cable Glute Kickback', kind: 'isolation', primary: 'glutes', secondary: [], cue: 'Kick back and slightly out, don’t arch your lower back.' },
  { id: 'hip-abduction', name: 'Hip Abduction Machine', kind: 'isolation', primary: 'glutes', secondary: [], cue: 'Lean forward slightly, push your knees out with control.' },

  // Core
  { id: 'plank', name: 'Plank', kind: 'isolation', primary: 'core', secondary: [], cue: 'Squeeze glutes and abs, body in a straight line.' },
  { id: 'hanging-knee-raise', name: 'Hanging Knee Raise', kind: 'isolation', primary: 'core', secondary: [], cue: 'Curl your hips up, don’t just lift your knees.' },
  { id: 'cable-crunch', name: 'Cable Crunch', kind: 'isolation', primary: 'core', secondary: [], cue: 'Round your spine, bring your elbows to your knees.' },
];

export const EXERCISES: Record<string, Exercise> = Object.fromEntries(
  list.map((e) => {
    const video = VIDEOS[e.id];
    if (!video) throw new Error(`No demo video for exercise: ${e.id}`);
    return [e.id, { ...e, videoUrl: `https://www.youtube.com/watch?v=${video.id}`, videoChannel: video.channel }];
  }),
);

export function getExercise(id: string): Exercise {
  const ex = EXERCISES[id];
  if (!ex) throw new Error(`Unknown exercise: ${id}`);
  return ex;
}
