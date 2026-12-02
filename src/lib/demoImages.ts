// Start and end position photos for every exercise, shown as a short looping
// animation on each exercise card so the movement is visible at a glance.
//
// Photos: Free Exercise DB (github.com/yuhonas/free-exercise-db), released
// into the public domain under the Unlicense. `source` is the exercise id in
// that dataset. See SOURCES.md. A test checks every exercise has both frames.
import type { ImageSourcePropType } from 'react-native';

export interface DemoFrames {
  source: string;
  frames: [ImageSourcePropType, ImageSourcePropType];
}

export const DEMO_FRAMES: Record<string, DemoFrames> = {
  'back-squat': { source: 'Barbell_Squat', frames: [require('../../assets/exercises/back-squat-0.jpg'), require('../../assets/exercises/back-squat-1.jpg')] },
  'goblet-squat': { source: 'Goblet_Squat', frames: [require('../../assets/exercises/goblet-squat-0.jpg'), require('../../assets/exercises/goblet-squat-1.jpg')] },
  'front-squat': { source: 'Front_Barbell_Squat', frames: [require('../../assets/exercises/front-squat-0.jpg'), require('../../assets/exercises/front-squat-1.jpg')] },
  'leg-press': { source: 'Leg_Press', frames: [require('../../assets/exercises/leg-press-0.jpg'), require('../../assets/exercises/leg-press-1.jpg')] },
  'deadlift': { source: 'Barbell_Deadlift', frames: [require('../../assets/exercises/deadlift-0.jpg'), require('../../assets/exercises/deadlift-1.jpg')] },
  'romanian-deadlift': { source: 'Romanian_Deadlift', frames: [require('../../assets/exercises/romanian-deadlift-0.jpg'), require('../../assets/exercises/romanian-deadlift-1.jpg')] },
  'db-romanian-deadlift': { source: 'Stiff-Legged_Dumbbell_Deadlift', frames: [require('../../assets/exercises/db-romanian-deadlift-0.jpg'), require('../../assets/exercises/db-romanian-deadlift-1.jpg')] },
  'hip-thrust': { source: 'Barbell_Hip_Thrust', frames: [require('../../assets/exercises/hip-thrust-0.jpg'), require('../../assets/exercises/hip-thrust-1.jpg')] },
  'walking-lunge': { source: 'Bodyweight_Walking_Lunge', frames: [require('../../assets/exercises/walking-lunge-0.jpg'), require('../../assets/exercises/walking-lunge-1.jpg')] },
  'bulgarian-split-squat': { source: 'One_Leg_Barbell_Squat', frames: [require('../../assets/exercises/bulgarian-split-squat-0.jpg'), require('../../assets/exercises/bulgarian-split-squat-1.jpg')] },
  'step-up': { source: 'Dumbbell_Step_Ups', frames: [require('../../assets/exercises/step-up-0.jpg'), require('../../assets/exercises/step-up-1.jpg')] },
  'bench-press': { source: 'Barbell_Bench_Press_-_Medium_Grip', frames: [require('../../assets/exercises/bench-press-0.jpg'), require('../../assets/exercises/bench-press-1.jpg')] },
  'db-bench-press': { source: 'Dumbbell_Bench_Press', frames: [require('../../assets/exercises/db-bench-press-0.jpg'), require('../../assets/exercises/db-bench-press-1.jpg')] },
  'incline-db-press': { source: 'Incline_Dumbbell_Press', frames: [require('../../assets/exercises/incline-db-press-0.jpg'), require('../../assets/exercises/incline-db-press-1.jpg')] },
  'incline-bench-press': { source: 'Barbell_Incline_Bench_Press_-_Medium_Grip', frames: [require('../../assets/exercises/incline-bench-press-0.jpg'), require('../../assets/exercises/incline-bench-press-1.jpg')] },
  'push-up': { source: 'Pushups', frames: [require('../../assets/exercises/push-up-0.jpg'), require('../../assets/exercises/push-up-1.jpg')] },
  'dip': { source: 'Dips_-_Chest_Version', frames: [require('../../assets/exercises/dip-0.jpg'), require('../../assets/exercises/dip-1.jpg')] },
  'overhead-press': { source: 'Standing_Military_Press', frames: [require('../../assets/exercises/overhead-press-0.jpg'), require('../../assets/exercises/overhead-press-1.jpg')] },
  'db-shoulder-press': { source: 'Dumbbell_Shoulder_Press', frames: [require('../../assets/exercises/db-shoulder-press-0.jpg'), require('../../assets/exercises/db-shoulder-press-1.jpg')] },
  'barbell-row': { source: 'Bent_Over_Barbell_Row', frames: [require('../../assets/exercises/barbell-row-0.jpg'), require('../../assets/exercises/barbell-row-1.jpg')] },
  'db-row': { source: 'One-Arm_Dumbbell_Row', frames: [require('../../assets/exercises/db-row-0.jpg'), require('../../assets/exercises/db-row-1.jpg')] },
  'seated-cable-row': { source: 'Seated_Cable_Rows', frames: [require('../../assets/exercises/seated-cable-row-0.jpg'), require('../../assets/exercises/seated-cable-row-1.jpg')] },
  'chest-supported-row': { source: 'Dumbbell_Incline_Row', frames: [require('../../assets/exercises/chest-supported-row-0.jpg'), require('../../assets/exercises/chest-supported-row-1.jpg')] },
  'lat-pulldown': { source: 'Wide-Grip_Lat_Pulldown', frames: [require('../../assets/exercises/lat-pulldown-0.jpg'), require('../../assets/exercises/lat-pulldown-1.jpg')] },
  'pull-up': { source: 'Pullups', frames: [require('../../assets/exercises/pull-up-0.jpg'), require('../../assets/exercises/pull-up-1.jpg')] },
  'chin-up': { source: 'Chin-Up', frames: [require('../../assets/exercises/chin-up-0.jpg'), require('../../assets/exercises/chin-up-1.jpg')] },
  'lateral-raise': { source: 'Side_Lateral_Raise', frames: [require('../../assets/exercises/lateral-raise-0.jpg'), require('../../assets/exercises/lateral-raise-1.jpg')] },
  'cable-lateral-raise': { source: 'Cable_Seated_Lateral_Raise', frames: [require('../../assets/exercises/cable-lateral-raise-0.jpg'), require('../../assets/exercises/cable-lateral-raise-1.jpg')] },
  'face-pull': { source: 'Face_Pull', frames: [require('../../assets/exercises/face-pull-0.jpg'), require('../../assets/exercises/face-pull-1.jpg')] },
  'rear-delt-fly': { source: 'Reverse_Flyes', frames: [require('../../assets/exercises/rear-delt-fly-0.jpg'), require('../../assets/exercises/rear-delt-fly-1.jpg')] },
  'cable-fly': { source: 'Cable_Crossover', frames: [require('../../assets/exercises/cable-fly-0.jpg'), require('../../assets/exercises/cable-fly-1.jpg')] },
  'pec-deck': { source: 'Butterfly', frames: [require('../../assets/exercises/pec-deck-0.jpg'), require('../../assets/exercises/pec-deck-1.jpg')] },
  'straight-arm-pulldown': { source: 'Straight-Arm_Pulldown', frames: [require('../../assets/exercises/straight-arm-pulldown-0.jpg'), require('../../assets/exercises/straight-arm-pulldown-1.jpg')] },
  'barbell-curl': { source: 'Barbell_Curl', frames: [require('../../assets/exercises/barbell-curl-0.jpg'), require('../../assets/exercises/barbell-curl-1.jpg')] },
  'db-curl': { source: 'Dumbbell_Bicep_Curl', frames: [require('../../assets/exercises/db-curl-0.jpg'), require('../../assets/exercises/db-curl-1.jpg')] },
  'hammer-curl': { source: 'Hammer_Curls', frames: [require('../../assets/exercises/hammer-curl-0.jpg'), require('../../assets/exercises/hammer-curl-1.jpg')] },
  'incline-db-curl': { source: 'Incline_Dumbbell_Curl', frames: [require('../../assets/exercises/incline-db-curl-0.jpg'), require('../../assets/exercises/incline-db-curl-1.jpg')] },
  'preacher-curl': { source: 'Preacher_Curl', frames: [require('../../assets/exercises/preacher-curl-0.jpg'), require('../../assets/exercises/preacher-curl-1.jpg')] },
  'triceps-pushdown': { source: 'Triceps_Pushdown', frames: [require('../../assets/exercises/triceps-pushdown-0.jpg'), require('../../assets/exercises/triceps-pushdown-1.jpg')] },
  'overhead-triceps-extension': { source: 'Standing_Dumbbell_Triceps_Extension', frames: [require('../../assets/exercises/overhead-triceps-extension-0.jpg'), require('../../assets/exercises/overhead-triceps-extension-1.jpg')] },
  'skull-crusher': { source: 'EZ-Bar_Skullcrusher', frames: [require('../../assets/exercises/skull-crusher-0.jpg'), require('../../assets/exercises/skull-crusher-1.jpg')] },
  'close-grip-bench': { source: 'Close-Grip_Barbell_Bench_Press', frames: [require('../../assets/exercises/close-grip-bench-0.jpg'), require('../../assets/exercises/close-grip-bench-1.jpg')] },
  'leg-extension': { source: 'Leg_Extensions', frames: [require('../../assets/exercises/leg-extension-0.jpg'), require('../../assets/exercises/leg-extension-1.jpg')] },
  'leg-curl': { source: 'Lying_Leg_Curls', frames: [require('../../assets/exercises/leg-curl-0.jpg'), require('../../assets/exercises/leg-curl-1.jpg')] },
  'seated-leg-curl': { source: 'Seated_Leg_Curl', frames: [require('../../assets/exercises/seated-leg-curl-0.jpg'), require('../../assets/exercises/seated-leg-curl-1.jpg')] },
  'calf-raise': { source: 'Standing_Calf_Raises', frames: [require('../../assets/exercises/calf-raise-0.jpg'), require('../../assets/exercises/calf-raise-1.jpg')] },
  'glute-bridge': { source: 'Barbell_Glute_Bridge', frames: [require('../../assets/exercises/glute-bridge-0.jpg'), require('../../assets/exercises/glute-bridge-1.jpg')] },
  'cable-kickback': { source: 'One-Legged_Cable_Kickback', frames: [require('../../assets/exercises/cable-kickback-0.jpg'), require('../../assets/exercises/cable-kickback-1.jpg')] },
  'hip-abduction': { source: 'Thigh_Abductor', frames: [require('../../assets/exercises/hip-abduction-0.jpg'), require('../../assets/exercises/hip-abduction-1.jpg')] },
  'plank': { source: 'Plank', frames: [require('../../assets/exercises/plank-0.jpg'), require('../../assets/exercises/plank-1.jpg')] },
  'hanging-knee-raise': { source: 'Hanging_Leg_Raise', frames: [require('../../assets/exercises/hanging-knee-raise-0.jpg'), require('../../assets/exercises/hanging-knee-raise-1.jpg')] },
  'cable-crunch': { source: 'Cable_Crunch', frames: [require('../../assets/exercises/cable-crunch-0.jpg'), require('../../assets/exercises/cable-crunch-1.jpg')] },
};
