// Demo video for every exercise in exercises.ts.
// Each one was checked on 2026-12-02: the page loads and shows the title and
// channel below. Re-check any time with: npm run check-videos

export interface DemoVideo {
  /** YouTube video id (the part after watch?v=). */
  id: string;
  channel: string;
  title: string;
}

export const VIDEOS: Record<string, DemoVideo> = {
  'back-squat': { id: "yUm28cOUXNo", channel: "Your House Fitness", title: "How to Barbell Squat (Back Squat Tutorial in Under 2 Minutes!)" },
  'goblet-squat': { id: "uAeMmk3oOrk", channel: "Your House Fitness", title: "How to Goblet Squat" },
  'front-squat': { id: "v-mQm_droHg", channel: "Jeff Nippard", title: "HOW TO FRONT SQUAT: Build Bigger Quads & A Stronger Squat" },
  'leg-press': { id: "K5n2vg3oZa4", channel: "Colossus Fitness", title: "How to PROPERLY Leg Press (FIX YOUR FORM NOW)" },
  'deadlift': { id: "rXycWnjAUbg", channel: "Physique Development", title: "Conventional Barbell DEADLIFT Tutorial" },
  'romanian-deadlift': { id: "uhghy9pFIPY", channel: "E3 Rehab", title: "How To Perform PERFECT Romanian Deadlifts / RDLs" },
  'db-romanian-deadlift': { id: "KYIJdN2gBmQ", channel: "Stephanie Braswell", title: "Dumbbell Romanian Deadlift Tutorial" },
  'hip-thrust': { id: "K-8oPwVbJp0", channel: "CheckedinWorkedout", title: "Barbell Hip Thrust Tutorial" },
  'walking-lunge': { id: "YYWhkctnP2o", channel: "LIVESTRONG", title: "How to Do Walking Lunges" },
  'bulgarian-split-squat': { id: "EiBXgDJ_g-Q", channel: "Tim Bullici", title: "Beginner's Guide to the Bulgarian Split Squat" },
  'step-up': { id: "Zp7RG4jFScw", channel: "OPEX Fitness", title: "Dumbbell Step Up - OPEX Exercise Library" },
  'bench-press': { id: "XFKZ6Yw8XbE", channel: "Tim Bullici", title: "Beginner's Guide to the BENCH PRESS" },
  'db-bench-press': { id: "sTYWWaunX8o", channel: "Born Fitness", title: "Dumbbell Bench Press: How To (3 steps to proper form)" },
  'incline-db-press': { id: "sh5ZsRpEZCw", channel: "All Strength Training", title: "How to Do the Incline Dumbbell Bench Press" },
  'incline-bench-press': { id: "PZ7waXzAzZc", channel: "OPEX Fitness", title: "Incline Barbell Bench Press - OPEX Exercise Library" },
  'push-up': { id: "zF0jbubK_jU", channel: "BuiltLean", title: "How To Do A Push-Up: Proper Form & Technique" },
  'dip': { id: "yN6Q1UI_xkE", channel: "Jeff Nippard", title: "How To Do Dips For A Bigger Chest and Shoulders (Fix Mistakes!)" },
  'overhead-press': { id: "nNMR9fRGRjQ", channel: "Barbell Logic", title: "How to Press: Proper Overhead Press Form (Step-by-Step Tutorial)" },
  'db-shoulder-press': { id: "WKEl69bIGus", channel: "All Strength Training", title: "How to Do the Seated Dumbbell Shoulder Press" },
  'barbell-row': { id: "ML1L5ytxLMY", channel: "BarBend", title: "Barbell Row \u2014 Form, Mistakes, and Variations" },
  'db-row': { id: "pYcpY20QaE8", channel: "ScottHermanFitness", title: "How To: Dumbbell Bent-Over Row (Single-Arm)" },
  'seated-cable-row': { id: "lJoozxC0Rns", channel: "PureGym", title: "How To Do A Seated Cable Row" },
  'chest-supported-row': { id: "ro2vfHfD0DQ", channel: "Jack Hanrahan Fitness", title: "How To Do A Chest Supported Dumbbell Row Correctly" },
  'lat-pulldown': { id: "CAwf7n6Luuc", channel: "ScottHermanFitness", title: "How To: Lat Pulldown / 3 GOLDEN RULES" },
  'pull-up': { id: "TMnxKjdYcME", channel: "Myprotein", title: "How To Do A Pull Up: Correct Form & Technique" },
  'chin-up': { id: "qV7vOUcUfD4", channel: "Barbell Logic", title: "How To Do CHIN-UPS: Grip, Weighted Chin-Ups, Programming, & Fixing Common Errors" },
  'lateral-raise': { id: "ssAo_xwFt5c", channel: "Brendan Wong", title: "How to Do Dumbbell Lateral Raises" },
  'cable-lateral-raise': { id: "-CAGLnWUkWA", channel: "Jacob Garcia", title: "How to Do Cable Lateral Raises (Start to Finish Guide)" },
  'face-pull': { id: "0Po47vvj9g4", channel: "PureGym", title: "How To Do Cable Face Pulls" },
  'rear-delt-fly': { id: "LsT-bR_zxLo", channel: "Andrew Kwong (DeltaBolic)", title: "The PERFECT Dumbbell Rear Delt Fly (DO THIS!)" },
  'cable-fly': { id: "J2h--eoHK_U", channel: "Andrew Kwong (DeltaBolic)", title: "Cable Chest Fly Guide" },
  'pec-deck': { id: "ze4JaQCcGLg", channel: "Health By Scott", title: "HOW TO: Pec Deck (AKA: Chest Fly Machine)" },
  'straight-arm-pulldown': { id: "3sNc3hgtyjM", channel: "Damien Giardina", title: "How to do the Straight Arm Cable Pulldown" },
  'barbell-curl': { id: "lY4KlhILM2I", channel: "CodeBlue Fitness & Accountability", title: "How to Do a Barbell Curl" },
  'db-curl': { id: "ykJmrZ5v0Oo", channel: "Howcast", title: "How to Do a Dumbbell Biceps Curl" },
  'hammer-curl': { id: "zC3nLlEvin4", channel: "ScottHermanFitness", title: "How To: Dumbbell Hammer Curl" },
  'incline-db-curl': { id: "DCe8f6vMe9A", channel: "ATHLEAN-X", title: "Stop Screwing Up Incline Dumbbell Curls (PROPER FORM!)" },
  'preacher-curl': { id: "e7X6G07KnPI", channel: "FIT.nl", title: "EZ-Bar Preacher Curl" },
  'triceps-pushdown': { id: "K--j4Qh9d2s", channel: "Germain Craddock's EVA", title: "Cable Rope Triceps Pushdown - Proper Form" },
  'overhead-triceps-extension': { id: "a9oPnZReIRE", channel: "OPEX Fitness", title: "Dumbbell Overhead Tricep Extension - OPEX Exercise Library" },
  'skull-crusher': { id: "GaK2da6B2zM", channel: "Hammer Fitness", title: "EZ Bar Skull Crushers: How To" },
  'close-grip-bench': { id: "UYJsFzqdgK4", channel: "ScottHermanFitness", title: "HOW TO: Close-Grip Bench Press (TRICEPS BUILDER)" },
  'leg-extension': { id: "xAUvXdHu1sI", channel: "Tim Bullici", title: "How to do the LEG EXTENSION properly (in just 80 seconds)" },
  'leg-curl': { id: "SbSNUXPRkc8", channel: "PureGym", title: "How To Do A Lying Leg Curl (Prone Leg Curl)" },
  'seated-leg-curl': { id: "ELOCsoDSmrg", channel: "ScottHermanFitness", title: "How To: Seated Leg Curl (Cybex)" },
  'calf-raise': { id: "KRJIKsY02nE", channel: "Strength, Verified", title: "Standing Calf Raise Tutorial for Beginners" },
  'glute-bridge': { id: "KI6fjDqGZh4", channel: "Born Fitness", title: "Glute Bridge: How To (3 steps to proper form)" },
  'cable-kickback': { id: "qJxwJ1e1HxI", channel: "The Fit Chase", title: "Cable Glute Kickback" },
  'hip-abduction': { id: "DHV1R-Rnaog", channel: "Mike P", title: "How to Use the Hip Abductor Machine" },
  'plank': { id: "B296mZDhrP4", channel: "LivestrongWoman", title: "How to Do a Proper Plank" },
  'hanging-knee-raise': { id: "O7iDA3ory-w", channel: "PureGym", title: "How To Do Hanging Knee Raises" },
  'cable-crunch': { id: "0KEP6A1deBE", channel: "Travis Tarrant", title: "Exercise Tutorial: Kneeling Cable Crunch" },
};
