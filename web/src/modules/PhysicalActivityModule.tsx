'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  Brain,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Edit3,
  Flame,
  Footprints,
  HeartPulse,
  MessageCircle,
  Mic,
  PlayCircle,
  Radio,
  Save,
  ShieldAlert,
  Sparkles,
  Target,
  Timer,
  Trash2,
  TrendingUp,
  Video,
  Volume2,
  Watch,
  Wind,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { useAppStore, type HealthMetric, type User } from '@/store/appStore';
import {
  deletePhysicalActivity,
  getPhysicalActivities,
  savePhysicalActivity,
  updatePhysicalActivity,
  type ActivityLevel,
  type ActivityType,
  type PhysicalActivityRecord,
} from '@/lib/physicalActivityData';

type ActivityMeta = {
  id: ActivityType;
  title: string;
  Icon: LucideIcon;
  color: string;
  tint: string;
  duration: number;
  caloriesPerMinute: number;
  distance?: number;
  tagline: string;
};

type ActivityFormState = {
  duration: string;
  calories: string;
  distance: string;
  level: ActivityLevel;
  timestamp: string;
};

type ExerciseItem = {
  id: string;
  activity: ActivityType;
  title: string;
  description: string;
  difficulty: ActivityLevel;
  target: string;
  caloriesPerMinute: number;
  defaultSets: number;
  defaultReps: number;
  defaultMinutes: number;
  videoId: string;
  levelTrack: ActivityLevel;
  steps: string[];
  coachCue: string;
};

type ExerciseLogForm = {
  minutes: string;
  sets: string;
  reps: string;
  calories: string;
  difficultyFelt: ActivityLevel;
  notes: string;
};

type GraphMode = 'daily' | 'calories' | 'streak' | 'comparison';

type WeeklyPoint = {
  day: string;
  dateKey: string;
  minutes: number;
  calories: number;
};

const ACTIVITY_META: Record<ActivityType, ActivityMeta> = {
  yoga: {
    id: 'yoga',
    title: 'Yoga',
    Icon: HeartPulse,
    color: '#8b5cf6',
    tint: 'rgba(139, 92, 246, 0.16)',
    duration: 15,
    caloriesPerMinute: 3.2,
    tagline: 'Mobility, breath, balance',
  },
  running: {
    id: 'running',
    title: 'Running',
    Icon: Activity,
    color: '#06b6d4',
    tint: 'rgba(6, 182, 212, 0.16)',
    duration: 25,
    caloriesPerMinute: 9.5,
    distance: 2,
    tagline: 'Cardio, endurance, pace',
  },
  gym: {
    id: 'gym',
    title: 'Gym',
    Icon: Dumbbell,
    color: '#f97316',
    tint: 'rgba(249, 115, 22, 0.16)',
    duration: 45,
    caloriesPerMinute: 6.5,
    tagline: 'Strength, form, recovery',
  },
  walking: {
    id: 'walking',
    title: 'Walking',
    Icon: Footprints,
    color: '#10b981',
    tint: 'rgba(16, 185, 129, 0.16)',
    duration: 20,
    caloriesPerMinute: 4.1,
    distance: 1.5,
    tagline: 'Daily steps, fat loss, heart health',
  },
};

const LEVEL_MULTIPLIER: Record<ActivityLevel, number> = {
  Beginner: 0.9,
  Intermediate: 1,
  Advanced: 1.16,
};

const LEVELS: ActivityLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

const YOGA_ASANAS = [
  {
    name: 'Tadasana',
    subtitle: 'Mountain pose for posture and grounding',
    steps: [
      'Stand with feet hip-width apart and distribute weight evenly.',
      'Lengthen the spine, relax the shoulders, and keep the chin level.',
      'Inhale while reaching upward, then exhale and soften the knees.',
    ],
    breath: 'Inhale for 4 counts, hold softly for 1 count, exhale for 5 counts.',
  },
  {
    name: 'Bhujangasana',
    subtitle: 'Cobra pose for back mobility',
    steps: [
      'Lie on your stomach with palms under shoulders.',
      'Press the tops of feet down and gently lift the chest.',
      'Keep elbows close to the ribs and stop before any lower-back strain.',
    ],
    breath: 'Inhale as the chest opens, exhale as the ribs soften down.',
  },
  {
    name: 'Vrikshasana',
    subtitle: 'Tree pose for balance and focus',
    steps: [
      'Stand tall and place one foot on the inner calf or thigh.',
      'Press foot and leg into each other while keeping hips level.',
      'Bring palms to heart center and focus on one still point.',
    ],
    breath: 'Use slow nasal breathing and reset whenever balance changes.',
  },
];

const YOGA_VIDEOS = [
  { title: '20 min complete beginner yoga', id: 'v7AYKMP6rOE' },
  { title: '10 min beginner full body yoga flow', id: 'S3PW6ECWfVM' },
  { title: '10 min morning yoga for beginners', id: 'Wo8rT12-Vm4' },
];

const EXERCISE_LIBRARY: Record<ActivityType, ExerciseItem[]> = {
  yoga: [
    {
      id: 'yoga-tadasana',
      activity: 'yoga',
      title: 'Tadasana',
      description: 'A foundational standing pose for posture, balance, and breath awareness.',
      difficulty: 'Beginner',
      target: 'Posture, feet, core',
      caloriesPerMinute: 2.8,
      defaultSets: 2,
      defaultReps: 4,
      defaultMinutes: 8,
      videoId: 'v7AYKMP6rOE',
      levelTrack: 'Beginner',
      steps: ['Ground all four corners of the feet.', 'Stack head over ribs and ribs over pelvis.', 'Breathe slowly while lifting through the crown.'],
      coachCue: 'Stand tall, soften the knees, and breathe like the spine is getting longer.',
    },
    {
      id: 'yoga-bhujangasana',
      activity: 'yoga',
      title: 'Bhujangasana',
      description: 'Cobra pose opens the chest and trains gentle spinal extension.',
      difficulty: 'Beginner',
      target: 'Spine, chest, back',
      caloriesPerMinute: 3,
      defaultSets: 2,
      defaultReps: 6,
      defaultMinutes: 10,
      videoId: 'Wo8rT12-Vm4',
      levelTrack: 'Beginner',
      steps: ['Place palms under shoulders.', 'Press feet down and lift chest only as far as comfortable.', 'Keep elbows close and neck long.'],
      coachCue: 'Lift through the chest, not the lower back. Small range is perfect.',
    },
    {
      id: 'yoga-vrikshasana',
      activity: 'yoga',
      title: 'Vrikshasana',
      description: 'Tree pose builds single-leg balance, hip control, and concentration.',
      difficulty: 'Intermediate',
      target: 'Balance, hips, ankles',
      caloriesPerMinute: 3.4,
      defaultSets: 3,
      defaultReps: 3,
      defaultMinutes: 10,
      videoId: 'S3PW6ECWfVM',
      levelTrack: 'Intermediate',
      steps: ['Shift weight to one foot.', 'Place the opposite foot on calf or thigh.', 'Press palms together and focus on one still point.'],
      coachCue: 'Balance changes are normal. Reset calmly and keep the standing foot active.',
    },
    {
      id: 'yoga-sun-flow',
      activity: 'yoga',
      title: 'Sun Flow',
      description: 'A higher energy sequence connecting breath, fold, plank, cobra, and standing reach.',
      difficulty: 'Advanced',
      target: 'Full body mobility',
      caloriesPerMinute: 4.7,
      defaultSets: 3,
      defaultReps: 5,
      defaultMinutes: 18,
      videoId: 'S3PW6ECWfVM',
      levelTrack: 'Advanced',
      steps: ['Start with mountain pose.', 'Flow through forward fold and plank.', 'Move slowly enough to keep nasal breathing.'],
      coachCue: 'Move with control. Breath quality decides the pace.',
    },
  ],
  running: [
    {
      id: 'run-walk-intervals',
      activity: 'running',
      title: 'Walk-Run Intervals',
      description: 'Beginner progression that alternates short jogs with walking recovery.',
      difficulty: 'Beginner',
      target: 'Heart, lungs, calves',
      caloriesPerMinute: 8.5,
      defaultSets: 6,
      defaultReps: 1,
      defaultMinutes: 20,
      videoId: 'brFHyOtTwH4',
      levelTrack: 'Beginner',
      steps: ['Walk 5 minutes to warm up.', 'Jog 1 minute, walk 2 minutes.', 'Repeat until breathing stays controlled.'],
      coachCue: 'You should be able to speak short sentences. Slow down before form breaks.',
    },
    {
      id: 'run-easy-1k',
      activity: 'running',
      title: 'Easy 1 km Run',
      description: 'Low-pressure distance goal for building repeatable running confidence.',
      difficulty: 'Beginner',
      target: 'Aerobic base',
      caloriesPerMinute: 9.2,
      defaultSets: 1,
      defaultReps: 1,
      defaultMinutes: 12,
      videoId: 'brFHyOtTwH4',
      levelTrack: 'Beginner',
      steps: ['Warm up with brisk walking.', 'Run at conversational pace.', 'Cool down until breathing returns to normal.'],
      coachCue: 'Keep the first half deliberately easy. Finish feeling like you could continue.',
    },
    {
      id: 'run-tempo',
      activity: 'running',
      title: 'Tempo Control Run',
      description: 'A controlled run that improves pacing without sprinting.',
      difficulty: 'Intermediate',
      target: 'Cardio endurance',
      caloriesPerMinute: 10.4,
      defaultSets: 3,
      defaultReps: 1,
      defaultMinutes: 24,
      videoId: 'brFHyOtTwH4',
      levelTrack: 'Intermediate',
      steps: ['Warm up 8 minutes.', 'Run 5 minutes steady, recover 2 minutes.', 'Repeat and finish with walking.'],
      coachCue: 'Smooth beats fast. Stay relaxed through shoulders and hands.',
    },
    {
      id: 'run-3k-progression',
      activity: 'running',
      title: '3 km Progression',
      description: 'Advanced beginner distance progression with pacing checkpoints.',
      difficulty: 'Advanced',
      target: 'Endurance, pacing',
      caloriesPerMinute: 11.2,
      defaultSets: 1,
      defaultReps: 1,
      defaultMinutes: 30,
      videoId: 'brFHyOtTwH4',
      levelTrack: 'Advanced',
      steps: ['Start slower than goal pace.', 'Hold relaxed rhythm through the middle kilometer.', 'Finish with form, not a sprint.'],
      coachCue: 'If breath gets sharp, take a 60 second walk and restart calmly.',
    },
  ],
  gym: [
    {
      id: 'gym-push-ups',
      activity: 'gym',
      title: 'Push-ups',
      description: 'Bodyweight press for chest, shoulders, triceps, and core stability.',
      difficulty: 'Beginner',
      target: 'Chest, triceps, core',
      caloriesPerMinute: 6.3,
      defaultSets: 3,
      defaultReps: 10,
      defaultMinutes: 10,
      videoId: 'kV7EMEKsEpw',
      levelTrack: 'Beginner',
      steps: ['Set hands slightly wider than shoulders.', 'Keep ribs down and body in one line.', 'Lower with control and push the floor away.'],
      coachCue: 'Quality wins. Use incline push-ups if full reps lose shape.',
    },
    {
      id: 'gym-bench-press',
      activity: 'gym',
      title: 'Bench Press',
      description: 'Compound press for upper-body strength using barbell, dumbbells, or machine.',
      difficulty: 'Intermediate',
      target: 'Chest, shoulders, triceps',
      caloriesPerMinute: 6.8,
      defaultSets: 3,
      defaultReps: 8,
      defaultMinutes: 18,
      videoId: 'iqjCNsM4vL8',
      levelTrack: 'Intermediate',
      steps: ['Set shoulder blades back on the bench.', 'Keep feet planted.', 'Lower with control and press without bouncing.'],
      coachCue: 'Start light, own the path, and use a spotter for heavy sets.',
    },
    {
      id: 'gym-squats',
      activity: 'gym',
      title: 'Squats',
      description: 'Lower-body strength movement for legs, glutes, and trunk control.',
      difficulty: 'Beginner',
      target: 'Quads, glutes, core',
      caloriesPerMinute: 7.4,
      defaultSets: 3,
      defaultReps: 12,
      defaultMinutes: 14,
      videoId: 'aclHkVaku9U',
      levelTrack: 'Beginner',
      steps: ['Set feet about hip to shoulder width.', 'Sit hips back and keep knees tracking over toes.', 'Stand tall without locking aggressively.'],
      coachCue: 'Use a chair target if depth feels uncertain.',
    },
    {
      id: 'gym-deadlift',
      activity: 'gym',
      title: 'Deadlift',
      description: 'Hinge movement for posterior chain strength and real-world lifting mechanics.',
      difficulty: 'Advanced',
      target: 'Glutes, hamstrings, back',
      caloriesPerMinute: 8.1,
      defaultSets: 4,
      defaultReps: 5,
      defaultMinutes: 20,
      videoId: 'ytGaGIn3SjE',
      levelTrack: 'Advanced',
      steps: ['Set the weight close to mid-foot.', 'Brace the trunk and hinge from hips.', 'Drive the floor away and avoid leaning back at lockout.'],
      coachCue: 'No maxing today. Treat every rep like a skill rep.',
    },
  ],
  walking: [
    {
      id: 'walk-20-min',
      activity: 'walking',
      title: '20 Minute Walk',
      description: 'Low-impact walking workout for daily movement and heart health.',
      difficulty: 'Beginner',
      target: 'Heart, legs, joints',
      caloriesPerMinute: 4,
      defaultSets: 1,
      defaultReps: 1,
      defaultMinutes: 20,
      videoId: 'neGhK0UiqsQ',
      levelTrack: 'Beginner',
      steps: ['Start easy for 3 minutes.', 'Build to brisk pace.', 'Cool down for the final 2 minutes.'],
      coachCue: 'Brisk but comfortable. Keep shoulders loose and steps light.',
    },
    {
      id: 'walk-post-meal',
      activity: 'walking',
      title: 'Post-meal Walk',
      description: 'Short walk after meals for digestion, glucose support, and consistency.',
      difficulty: 'Beginner',
      target: 'Glucose control, digestion',
      caloriesPerMinute: 3.6,
      defaultSets: 1,
      defaultReps: 1,
      defaultMinutes: 12,
      videoId: 'neGhK0UiqsQ',
      levelTrack: 'Beginner',
      steps: ['Wait a few minutes after eating.', 'Walk at an easy nasal-breathing pace.', 'Stop before discomfort.'],
      coachCue: 'This is health walking, not performance walking.',
    },
    {
      id: 'walk-fat-loss',
      activity: 'walking',
      title: 'Fat Loss Brisk Walk',
      description: 'Steady walking block designed to increase daily calorie burn.',
      difficulty: 'Intermediate',
      target: 'Cardio, fat loss',
      caloriesPerMinute: 4.8,
      defaultSets: 1,
      defaultReps: 1,
      defaultMinutes: 30,
      videoId: 'neGhK0UiqsQ',
      levelTrack: 'Intermediate',
      steps: ['Warm up 5 minutes.', 'Hold brisk pace for 20 minutes.', 'Finish with relaxed walking.'],
      coachCue: 'Aim for consistency. One strong walk beats a perfect plan skipped.',
    },
    {
      id: 'walk-incline',
      activity: 'walking',
      title: 'Incline Power Walk',
      description: 'Higher intensity walking mode using incline, stairs, or gentle hills.',
      difficulty: 'Advanced',
      target: 'Glutes, calves, cardio',
      caloriesPerMinute: 5.6,
      defaultSets: 5,
      defaultReps: 1,
      defaultMinutes: 25,
      videoId: 'neGhK0UiqsQ',
      levelTrack: 'Advanced',
      steps: ['Alternate 2 minutes incline with 2 minutes flat.', 'Keep posture tall.', 'Reduce incline if calves tighten.'],
      coachCue: 'Power from hips, not from leaning into the treadmill.',
    },
  ],
};

const GYM_SPLIT = [
  {
    day: 'Monday',
    focus: 'Chest + Triceps',
    exercises: ['Incline push-up - 2 sets x 10 reps', 'Machine chest press - 3 sets x 10 reps', 'Cable triceps pushdown - 2 sets x 12 reps'],
    beginner: 'Use machines first, keep one rep in reserve, rest 75 seconds.',
  },
  {
    day: 'Tuesday',
    focus: 'Back + Biceps',
    exercises: ['Lat pulldown - 3 sets x 10 reps', 'Seated row - 3 sets x 10 reps', 'Dumbbell curl - 2 sets x 12 reps'],
    beginner: 'Use a slow pull and pause one second before releasing.',
  },
  {
    day: 'Wednesday',
    focus: 'Shoulders',
    exercises: ['Seated dumbbell press - 3 sets x 8 reps', 'Lateral raise - 2 sets x 12 reps', 'Face pull - 2 sets x 15 reps'],
    beginner: 'Start light and avoid shrugging through each rep.',
  },
  {
    day: 'Thursday',
    focus: 'Legs',
    exercises: ['Goblet squat - 3 sets x 10 reps', 'Leg press - 3 sets x 10 reps', 'Calf raise - 2 sets x 15 reps'],
    beginner: 'Keep range comfortable and prioritize knee alignment.',
  },
  {
    day: 'Friday',
    focus: 'Full Body / Core',
    exercises: ['Bodyweight squat - 2 sets x 12 reps', 'Plank - 3 rounds x 25 seconds', 'Farmer carry - 3 rounds x 30 meters'],
    beginner: 'Finish fresh, not exhausted. This day builds consistency.',
  },
];

const RUNNING_PLAN = [
  { week: 'Week 1', target: '1 km easy walk-run', rhythm: '1 min jog + 2 min walk, repeat 6 times' },
  { week: 'Week 2', target: '1.5 km steady base', rhythm: '90 sec jog + 90 sec walk, repeat 7 times' },
  { week: 'Week 3', target: '2 km controlled pace', rhythm: '3 min jog + 90 sec walk, repeat 5 times' },
  { week: 'Week 4', target: '3 km confidence run', rhythm: 'Run easy, walk only when breath becomes sharp' },
];

const WALKING_MODES = [
  { label: 'Health mode', detail: '5k-7k steps, nasal breathing, relaxed shoulders.' },
  { label: 'Fat loss mode', detail: '7k-10k steps, brisk pace, 10 minutes after meals.' },
  { label: 'Recovery mode', detail: '15-20 minutes easy pace after heavy workout days.' },
];

const FUTURE_READY = [
  { title: 'Wearable integration', detail: 'Steps, heart rate, and distance schema is ready for sync.', Icon: Watch },
  { title: 'AI fitness coach chat', detail: 'Coaching prompts can connect into the existing AI assistant layer.', Icon: MessageCircle },
  { title: 'Voice guidance', detail: 'Workout cues are structured for future voice playback.', Icon: Mic },
];

const FITNESS_CSS = `
.pa-shell {
  --pa-panel: color-mix(in srgb, var(--bg-card) 86%, transparent);
  --pa-panel-strong: color-mix(in srgb, var(--bg-card) 94%, transparent);
  --pa-soft: color-mix(in srgb, var(--accent-surface) 78%, transparent);
  --pa-grid: color-mix(in srgb, var(--border-color) 70%, transparent);
  display: flex;
  flex-direction: column;
  gap: 22px;
  min-height: 100vh;
  color: var(--text-primary);
  font-family: Outfit, Inter, system-ui, sans-serif;
}
.pa-hero,
.pa-panel,
.pa-activity-card,
.pa-stat-card,
.pa-future-card,
.pa-history-card,
.pa-guide-card {
  background: linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02)), var(--pa-panel);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-card);
  backdrop-filter: blur(22px) saturate(1.45);
  -webkit-backdrop-filter: blur(22px) saturate(1.45);
}
.pa-hero {
  position: relative;
  overflow: hidden;
  border-radius: 26px;
  padding: 30px;
}
.pa-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: linear-gradient(var(--pa-grid) 1px, transparent 1px), linear-gradient(90deg, var(--pa-grid) 1px, transparent 1px);
  background-size: 42px 42px;
  opacity: 0.22;
  pointer-events: none;
}
.pa-hero-content {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(360px, 0.8fr);
  gap: 24px;
  align-items: stretch;
}
.pa-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--accent-primary);
  font-size: 12px;
  font-weight: 900;
}
.pa-title {
  margin: 8px 0 8px;
  font-family: Space Grotesk, Outfit, sans-serif;
  font-size: 34px;
  font-weight: 900;
  line-height: 1.08;
}
.pa-subtitle {
  color: var(--text-secondary);
  font-size: 14px;
  max-width: 680px;
  line-height: 1.7;
}
.pa-hero-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 20px;
}
.pa-ai-button,
.pa-icon-button,
.pa-save-button,
.pa-card-button {
  border: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-weight: 800;
  transition: transform 0.25s ease, box-shadow 0.25s ease, opacity 0.25s ease;
}
.pa-ai-button {
  background: linear-gradient(135deg, #7c3aed, #06b6d4);
  color: #fff;
  border-radius: 14px;
  padding: 12px 18px;
  box-shadow: 0 12px 34px rgba(6, 182, 212, 0.22);
}
.pa-ai-button:hover,
.pa-save-button:hover,
.pa-card-button:hover {
  transform: translateY(-2px);
}
.pa-secondary-button {
  background: var(--accent-surface);
  color: var(--accent-primary);
  border: 1px solid var(--border-color);
  border-radius: 14px;
  padding: 11px 16px;
  cursor: pointer;
  font-weight: 800;
}
.pa-hero-metrics {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.pa-mini-metric {
  border: 1px solid var(--border-color);
  background: var(--pa-soft);
  border-radius: 18px;
  padding: 16px;
}
.pa-mini-label {
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 800;
}
.pa-mini-value {
  color: var(--text-primary);
  font-family: Space Grotesk, Outfit, sans-serif;
  font-size: 25px;
  font-weight: 900;
  margin-top: 8px;
}
.pa-notice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border: 1px solid rgba(245, 158, 11, 0.28);
  border-radius: 18px;
  padding: 15px 18px;
  background: linear-gradient(135deg, rgba(245,158,11,0.13), rgba(16,185,129,0.08)), var(--pa-panel);
}
.pa-notice-main {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--text-primary);
  font-weight: 800;
}
.pa-notice span {
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 600;
}
.pa-activity-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}
.pa-activity-card {
  position: relative;
  overflow: hidden;
  min-height: 188px;
  padding: 20px;
  border-radius: 22px;
  text-align: left;
  cursor: pointer;
}
.pa-activity-card.active {
  border-color: color-mix(in srgb, var(--pa-card-color) 58%, var(--border-color));
  box-shadow: 0 18px 56px color-mix(in srgb, var(--pa-card-color) 22%, transparent), var(--shadow-md);
}
.pa-activity-icon {
  width: 50px;
  height: 50px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 18px;
}
.pa-card-title {
  font-size: 21px;
  font-weight: 900;
  font-family: Space Grotesk, Outfit, sans-serif;
}
.pa-card-copy {
  color: var(--text-muted);
  font-size: 12px;
  margin-top: 5px;
  min-height: 34px;
}
.pa-card-button {
  margin-top: 18px;
  color: #fff;
  border-radius: 13px;
  padding: 10px 13px;
  font-size: 12px;
}
.pa-main-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(330px, 0.95fr);
  gap: 18px;
  align-items: start;
}
.pa-panel {
  border-radius: 24px;
  padding: 22px;
}
.pa-panel-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}
.pa-section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: Space Grotesk, Outfit, sans-serif;
  font-size: 20px;
  font-weight: 900;
}
.pa-section-subtitle {
  color: var(--text-muted);
  font-size: 12px;
  margin-top: 4px;
}
.pa-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.pa-field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.pa-field label {
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 900;
}
.pa-input,
.pa-select {
  width: 100%;
  min-height: 44px;
  border-radius: 14px;
  border: 1px solid var(--border-color);
  background: var(--bg-input);
  color: var(--text-primary);
  outline: none;
  padding: 11px 13px;
  font: inherit;
  font-weight: 700;
}
.pa-input:focus,
.pa-select:focus {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent-primary) 16%, transparent);
}
.pa-estimate-row {
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.pa-estimate-pill {
  border: 1px solid var(--border-color);
  background: var(--accent-surface);
  border-radius: 16px;
  padding: 12px;
}
.pa-estimate-pill span {
  display: block;
  color: var(--text-muted);
  font-size: 10px;
  font-weight: 800;
}
.pa-estimate-pill strong {
  display: block;
  color: var(--text-primary);
  font-size: 16px;
  margin-top: 4px;
}
.pa-form-actions {
  display: flex;
  gap: 10px;
  margin-top: 16px;
  flex-wrap: wrap;
}
.pa-save-button {
  background: var(--gradient-primary);
  color: var(--text-inverse);
  border-radius: 14px;
  padding: 12px 18px;
}
.pa-save-button:disabled {
  opacity: 0.62;
  cursor: not-allowed;
}
.pa-reco-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.pa-reco-card {
  border-radius: 18px;
  border: 1px solid rgba(124, 58, 237, 0.24);
  background: linear-gradient(135deg, rgba(124,58,237,0.12), rgba(6,182,212,0.08)), var(--pa-panel-strong);
  padding: 18px;
}
.pa-reco-title {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 17px;
  font-weight: 900;
  font-family: Space Grotesk, Outfit, sans-serif;
}
.pa-reco-text {
  color: var(--text-secondary);
  line-height: 1.7;
  margin-top: 10px;
  font-size: 13px;
}
.pa-reco-reasons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}
.pa-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--accent-surface);
  color: var(--accent-primary);
  padding: 6px 10px;
  font-size: 11px;
  font-weight: 800;
}
.pa-dashboard-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(310px, 0.6fr);
  gap: 18px;
}
.pa-chart-wrap {
  height: 270px;
  margin-top: 10px;
}
.pa-chart-tooltip {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 14px;
  padding: 10px 12px;
  box-shadow: var(--shadow-md);
}
.pa-tooltip-title {
  font-size: 12px;
  font-weight: 900;
  margin-bottom: 6px;
}
.pa-tooltip-row {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-muted);
  font-size: 12px;
}
.pa-tooltip-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.pa-stat-stack {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}
.pa-stat-card {
  border-radius: 18px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 13px;
}
.pa-stat-icon {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.pa-stat-label {
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 800;
}
.pa-stat-value {
  color: var(--text-primary);
  font-size: 21px;
  font-weight: 900;
  font-family: Space Grotesk, Outfit, sans-serif;
}
.pa-history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pa-history-card {
  border-radius: 18px;
  padding: 15px;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
}
.pa-history-icon {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pa-history-title {
  font-weight: 900;
  color: var(--text-primary);
}
.pa-history-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  color: var(--text-muted);
  font-size: 11px;
  margin-top: 4px;
}
.pa-history-actions {
  display: flex;
  gap: 8px;
}
.pa-icon-button {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--accent-surface);
  color: var(--accent-primary);
}
.pa-icon-button:hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow-sm);
}
.pa-guide-panel {
  overflow: hidden;
}
.pa-guide-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: 16px;
  align-items: start;
}
.pa-guide-card {
  border-radius: 18px;
  padding: 16px;
}
.pa-guide-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.pa-accordion-button {
  width: 100%;
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 13px 14px;
  background: var(--accent-surface);
  color: var(--text-primary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-weight: 900;
}
.pa-accordion-body {
  padding: 13px 14px 4px;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.65;
}
.pa-accordion-body ol {
  padding-left: 18px;
  margin: 0 0 10px;
}
.pa-plan-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.pa-plan-item {
  border: 1px solid var(--border-color);
  background: var(--accent-surface);
  border-radius: 16px;
  padding: 14px;
}
.pa-plan-item strong {
  display: block;
  color: var(--text-primary);
  margin-bottom: 6px;
}
.pa-plan-item p,
.pa-plan-item li {
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.6;
}
.pa-plan-item ul {
  margin: 8px 0 0;
  padding-left: 16px;
}
.pa-video-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 14px;
}
.pa-video-card {
  overflow: hidden;
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
}
.pa-video-card iframe {
  width: 100%;
  aspect-ratio: 16 / 9;
  border: 0;
  display: block;
}
.pa-video-card div {
  padding: 10px;
  font-size: 11px;
  font-weight: 800;
  color: var(--text-secondary);
}
.pa-future-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.pa-future-card {
  border-radius: 18px;
  padding: 16px;
}
.pa-future-card h4 {
  margin: 12px 0 5px;
  color: var(--text-primary);
  font-size: 14px;
}
.pa-future-card p {
  color: var(--text-muted);
  font-size: 12px;
  line-height: 1.6;
}
.pa-live-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.pa-live-card {
  border: 1px solid var(--border-color);
  border-radius: 18px;
  background: var(--pa-panel);
  padding: 16px;
  box-shadow: var(--shadow-sm);
}
.pa-live-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 900;
}
.pa-live-value {
  margin-top: 9px;
  font-family: Space Grotesk, Outfit, sans-serif;
  font-size: 24px;
  font-weight: 950;
  color: var(--text-primary);
}
.pa-workout-grid {
  display: grid;
  grid-template-columns: minmax(280px, 0.34fr) minmax(0, 0.66fr);
  gap: 16px;
  align-items: start;
}
.pa-level-tabs,
.pa-graph-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.pa-tab {
  border: 1px solid var(--border-color);
  background: var(--accent-surface);
  color: var(--text-secondary);
  border-radius: 999px;
  padding: 8px 12px;
  cursor: pointer;
  font-size: 11px;
  font-weight: 900;
}
.pa-tab.active {
  background: var(--gradient-primary);
  color: var(--text-inverse);
  box-shadow: var(--shadow-sm);
}
.pa-exercise-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pa-exercise-card {
  border: 1px solid var(--border-color);
  border-radius: 18px;
  background: var(--pa-panel-strong);
  overflow: hidden;
}
.pa-exercise-button {
  width: 100%;
  border: 0;
  background: transparent;
  color: inherit;
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr) auto;
  gap: 14px;
  align-items: center;
  padding: 12px;
  cursor: pointer;
  text-align: left;
}
.pa-thumb {
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  aspect-ratio: 16 / 9;
  background: var(--accent-surface);
}
.pa-thumb-img {
  width: 100%;
  height: 100%;
  display: block;
  background-size: cover;
  background-position: center;
}
.pa-play {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.28);
  color: #fff;
}
.pa-exercise-name {
  color: var(--text-primary);
  font-size: 15px;
  font-weight: 950;
}
.pa-exercise-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 7px;
}
.pa-exercise-detail {
  padding: 0 14px 14px 140px;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.65;
}
.pa-exercise-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}
.pa-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 400;
  background: rgba(0,0,0,0.62);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 22px;
}
.pa-modal {
  width: min(1120px, 100%);
  max-height: min(88vh, 860px);
  overflow: auto;
  border-radius: 24px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-xl);
}
.pa-modal-header {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 18px;
  padding: 20px;
  background: color-mix(in srgb, var(--bg-card) 92%, transparent);
  backdrop-filter: blur(18px);
  border-bottom: 1px solid var(--border-color);
}
.pa-modal-body {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(330px, 0.95fr);
  gap: 18px;
  padding: 20px;
}
.pa-video-frame {
  width: 100%;
  aspect-ratio: 16 / 9;
  border: 0;
  border-radius: 18px;
  background: #000;
}
.pa-log-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.pa-notes {
  min-height: 90px;
  resize: vertical;
}
.pa-score-ring {
  width: 104px;
  height: 104px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: conic-gradient(var(--color-success) var(--pa-score), var(--accent-surface) 0);
  box-shadow: inset 0 0 0 10px color-mix(in srgb, var(--bg-card) 88%, transparent), var(--shadow-md);
}
.pa-score-ring strong {
  font-family: Space Grotesk, Outfit, sans-serif;
  font-size: 26px;
  color: var(--text-primary);
}
.pa-goal-grid,
.pa-badge-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.pa-goal-card,
.pa-badge-card {
  border: 1px solid var(--border-color);
  border-radius: 16px;
  background: var(--accent-surface);
  padding: 13px;
}
.pa-goal-track {
  height: 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--border-color) 55%, transparent);
  overflow: hidden;
  margin-top: 10px;
}
.pa-goal-fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #10b981, #06b6d4);
}
.pa-badge-card.locked {
  opacity: 0.48;
  filter: grayscale(0.6);
}
.pa-ai-plan {
  border: 1px solid rgba(124,58,237,0.26);
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(124,58,237,0.13), rgba(16,185,129,0.08)), var(--pa-panel-strong);
  padding: 16px;
}
.pa-ai-plan ol,
.pa-ai-plan ul {
  padding-left: 18px;
  margin: 10px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}
.pa-streak-row {
  display: grid;
  grid-template-columns: repeat(14, 1fr);
  gap: 6px;
  margin-top: 18px;
}
.pa-streak-day {
  min-height: 54px;
  border-radius: 13px;
  border: 1px solid var(--border-color);
  background: var(--accent-surface);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 10px;
  color: var(--text-muted);
  font-weight: 800;
}
.pa-streak-day.active {
  background: linear-gradient(135deg, rgba(249,115,22,0.24), rgba(16,185,129,0.16));
  color: var(--text-primary);
  border-color: rgba(249,115,22,0.35);
}
.pa-suggestion-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.pa-suggestion {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.55;
}
.pa-empty {
  border: 1px dashed var(--border-strong);
  border-radius: 18px;
  padding: 24px;
  color: var(--text-muted);
  text-align: center;
  background: var(--accent-surface);
}
[data-theme="dark"] .pa-shell {
  --pa-panel: rgba(26, 26, 26, 0.72);
  --pa-panel-strong: rgba(26, 26, 26, 0.86);
}
[data-theme="pink"] .pa-shell {
  --pa-panel: rgba(255, 255, 255, 0.78);
  --pa-panel-strong: rgba(255, 255, 255, 0.9);
}
@media (max-width: 1180px) {
  .pa-hero-content,
  .pa-main-grid,
  .pa-dashboard-grid,
  .pa-guide-grid,
  .pa-workout-grid,
  .pa-modal-body {
    grid-template-columns: 1fr;
  }
  .pa-activity-grid,
  .pa-future-grid,
  .pa-live-strip,
  .pa-goal-grid,
  .pa-badge-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 768px) {
  .pa-shell {
    gap: 16px;
  }
  .pa-hero,
  .pa-panel {
    border-radius: 20px;
    padding: 18px;
  }
  .pa-title {
    font-size: 28px;
  }
  .pa-activity-grid,
  .pa-form-grid,
  .pa-estimate-row,
  .pa-plan-grid,
  .pa-video-grid,
  .pa-future-grid,
  .pa-hero-metrics,
  .pa-live-strip,
  .pa-log-grid,
  .pa-goal-grid,
  .pa-badge-grid {
    grid-template-columns: 1fr;
  }
  .pa-notice,
  .pa-panel-header,
  .pa-history-card {
    align-items: flex-start;
    grid-template-columns: 1fr;
  }
  .pa-notice {
    flex-direction: column;
  }
  .pa-history-actions {
    width: 100%;
  }
  .pa-exercise-button {
    grid-template-columns: 1fr;
  }
  .pa-exercise-detail {
    padding: 0 14px 14px;
  }
  .pa-modal-backdrop {
    padding: 10px;
    align-items: flex-end;
  }
  .pa-modal {
    max-height: 94vh;
    border-radius: 20px 20px 0 0;
  }
}
`;

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

function toLocalInputValue(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function dateKey(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function createDefaultForm(type: ActivityType): ActivityFormState {
  const meta = ACTIVITY_META[type];
  return {
    duration: String(meta.duration),
    calories: '',
    distance: meta.distance ? String(meta.distance) : '',
    level: 'Beginner',
    timestamp: toLocalInputValue(new Date()),
  };
}

function supportsDistance(type: ActivityType) {
  return type === 'running' || type === 'walking';
}

function estimateCalories(
  type: ActivityType,
  duration: number,
  distance: number | null,
  level: ActivityLevel
) {
  const meta = ACTIVITY_META[type];
  const durationEstimate = duration * meta.caloriesPerMinute * LEVEL_MULTIPLIER[level];
  const distanceEstimate = distance && supportsDistance(type)
    ? distance * (type === 'running' ? 64 : 46) * LEVEL_MULTIPLIER[level]
    : 0;

  return Math.max(0, Math.round(Math.max(durationEstimate, distanceEstimate)));
}

function videoThumbnail(videoId: string) {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

function createExerciseLogForm(exercise: ExerciseItem): ExerciseLogForm {
  return {
    minutes: String(exercise.defaultMinutes),
    sets: String(exercise.defaultSets),
    reps: String(exercise.defaultReps),
    calories: '',
    difficultyFelt: exercise.difficulty,
    notes: '',
  };
}

function calculateWeeklyData(records: PhysicalActivityRecord[]): WeeklyPoint[] {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return {
      day: date.toLocaleDateString(undefined, { weekday: 'short' }),
      dateKey: dateKey(date),
      minutes: 0,
      calories: 0,
    };
  });

  const dayMap = new Map(days.map((day) => [day.dateKey, day]));
  records.forEach((record) => {
    const point = dayMap.get(dateKey(record.timestamp));
    if (!point) return;
    point.minutes += record.duration;
    point.calories += record.calories;
  });

  return days;
}

function calculateWindowMinutes(records: PhysicalActivityRecord[], days: number) {
  const since = Date.now() - days * 24 * 60 * 60 * 1000;
  return records
    .filter((record) => new Date(record.timestamp).getTime() >= since)
    .reduce((sum, record) => sum + record.duration, 0);
}

function calculateWindowCalories(records: PhysicalActivityRecord[], days: number) {
  const since = Date.now() - days * 24 * 60 * 60 * 1000;
  return records
    .filter((record) => new Date(record.timestamp).getTime() >= since)
    .reduce((sum, record) => sum + record.calories, 0);
}

function calculateComparisonData(records: PhysicalActivityRecord[]) {
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

  return Array.from({ length: 7 }, (_, index) => {
    const thisDay = new Date(today);
    thisDay.setDate(today.getDate() - (6 - index));
    const lastDay = new Date(thisDay);
    lastDay.setDate(thisDay.getDate() - 7);
    const thisKey = dateKey(thisDay);
    const lastKey = dateKey(lastDay);
    const thisWeek = records
      .filter((record) => dateKey(record.timestamp) === thisKey)
      .reduce((sum, record) => sum + record.duration, 0);
    const lastWeek = records
      .filter((record) => dateKey(record.timestamp) === lastKey)
      .reduce((sum, record) => sum + record.duration, 0);

    return {
      day: thisDay.toLocaleDateString(undefined, { weekday: 'short' }),
      thisWeek,
      lastWeek,
      isToday: new Date(thisKey).getTime() === startOfToday,
    };
  });
}

function calculateStreakDays(records: PhysicalActivityRecord[]) {
  const activeDays = new Set(records.map((record) => dateKey(record.timestamp)));
  const today = new Date();

  return Array.from({ length: 14 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (13 - index));
    const key = dateKey(date);
    return {
      key,
      label: date.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 1),
      day: date.getDate(),
      active: activeDays.has(key),
    };
  });
}

function calculateStreak(records: PhysicalActivityRecord[]) {
  const activeDays = new Set(records.map((record) => dateKey(record.timestamp)));
  if (activeDays.size === 0) return 0;

  const cursor = new Date();
  if (!activeDays.has(dateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (activeDays.has(dateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function getHealthMetric(metrics: HealthMetric[], label: string) {
  return metrics.find((metric) => metric.label.toLowerCase() === label.toLowerCase());
}

function calculateFitnessHealthScore(
  metrics: HealthMetric[],
  records: PhysicalActivityRecord[],
  streak: number
) {
  const bmi = getHealthMetric(metrics, 'BMI');
  const bp = getHealthMetric(metrics, 'Blood Pressure');
  const weeklyMinutes = calculateWindowMinutes(records, 7);
  const activityScore = Math.min(38, Math.round((weeklyMinutes / 150) * 38));
  const streakScore = Math.min(18, streak * 4);
  const bmiScore = bmi && bmi.value >= 18.5 && bmi.value <= 24.9 ? 18 : 10;
  const bpScore = bp?.status === 'normal' ? 18 : bp?.status === 'warning' ? 10 : 5;
  const varietyScore = Math.min(8, new Set(records.slice(0, 10).map((record) => record.activity_type)).size * 2);
  const score = Math.max(5, Math.min(100, activityScore + streakScore + bmiScore + bpScore + varietyScore));

  return {
    score,
    label: score >= 80 ? 'Strong' : score >= 60 ? 'Improving' : score >= 40 ? 'Low' : 'Needs action',
    cardio: weeklyMinutes >= 120 ? 'Healthy' : 'Needs cardio',
  };
}

function buildSmartSuggestions(
  metrics: HealthMetric[],
  records: PhysicalActivityRecord[],
  hasActivityToday: boolean
) {
  const bp = getHealthMetric(metrics, 'Blood Pressure');
  const weeklyMinutes = calculateWindowMinutes(records, 7);
  const suggestions: Array<{ title: string; detail: string; severity: 'good' | 'warn' | 'danger' }> = [];

  if (!hasActivityToday) {
    suggestions.push({
      title: 'No activity today',
      detail: 'Start with 10 minutes yoga or a 15 minute walk to keep the streak alive.',
      severity: 'warn',
    });
  }

  if (bp?.status === 'warning' || bp?.status === 'critical') {
    suggestions.push({
      title: 'BP-aware training',
      detail: 'Avoid heavy lifting today. Prefer light yoga, walking, and longer warm-up.',
      severity: 'danger',
    });
  }

  if (weeklyMinutes < 90) {
    suggestions.push({
      title: 'Low weekly activity',
      detail: 'Add two walking blocks this week before increasing gym intensity.',
      severity: 'warn',
    });
  }

  if (!suggestions.length) {
    suggestions.push({
      title: 'Balanced momentum',
      detail: 'You can add one strength session and one recovery walk this week.',
      severity: 'good',
    });
  }

  return suggestions;
}

function buildBadges(records: PhysicalActivityRecord[], streak: number) {
  const hasYoga = records.some((record) => record.activity_type === 'yoga');
  const hasStrength = records.some((record) => record.activity_type === 'gym');
  const hasCardio = records.some((record) => record.activity_type === 'running' || record.activity_type === 'walking');
  const weeklyMinutes = calculateWindowMinutes(records, 7);

  return [
    { title: 'First Sweat', detail: 'Log first activity', unlocked: records.length > 0, Icon: CheckCircle2 },
    { title: 'Streak Fire', detail: '3 day streak', unlocked: streak >= 3, Icon: Flame },
    { title: 'Cardio Spark', detail: 'Walk or run logged', unlocked: hasCardio, Icon: Activity },
    { title: 'Zen Mode', detail: 'Yoga logged', unlocked: hasYoga, Icon: HeartPulse },
    { title: 'Strength Base', detail: 'Gym logged', unlocked: hasStrength, Icon: Dumbbell },
    { title: '150 Club', detail: '150 weekly minutes', unlocked: weeklyMinutes >= 150, Icon: Award },
  ];
}

function buildPersonalRecommendation(
  user: User | null,
  metrics: HealthMetric[],
  records: PhysicalActivityRecord[]
) {
  const bmi = getHealthMetric(metrics, 'BMI');
  const bp = getHealthMetric(metrics, 'Blood Pressure');
  const sevenDayMinutes = records
    .filter((record) => Date.now() - new Date(record.timestamp).getTime() <= 7 * 24 * 60 * 60 * 1000)
    .reduce((sum, record) => sum + record.duration, 0);
  const activityTypes = new Set(records.slice(0, 8).map((record) => record.activity_type));
  const healthText = `${user?.diseases?.join(' ') || ''} ${user?.medHistory || ''}`.toLowerCase();
  const hasBpSignal = bp?.status === 'warning' || bp?.status === 'critical' || healthText.includes('hypertension');
  const hasLowHistory = sevenDayMinutes < 90;
  const hasCardioGap = !activityTypes.has('running') && !activityTypes.has('walking');

  if (hasBpSignal) {
    return {
      title: 'Recovery-first daily plan',
      text: 'Based on your health profile, start with light yoga plus 20 minutes of walking. Keep running low intensity until blood pressure trends are stable.',
      reasons: ['BP-aware', `${Math.round(sevenDayMinutes)} min this week`, bmi ? `BMI ${bmi.value}` : 'BMI unavailable'],
      dailyPlan: ['10 min beginner yoga', '20 min easy walk', 'Avoid heavy gym today', 'Hydrate and re-check BP trend'],
      warnings: ['Avoid max lifts and breath-holding sets today.'],
    };
  }

  if (hasLowHistory) {
    return {
      title: 'Beginner momentum plan',
      text: 'Recommended for you: 15 minutes beginner yoga today and a 20 minute walk after dinner. This builds consistency without overloading recovery.',
      reasons: ['Beginner ramp', `${Math.round(sevenDayMinutes)} min this week`, 'Low injury risk'],
      dailyPlan: ['15 min yoga', '20 min walking', '2 sets of bodyweight squats', 'Sleep on time for recovery'],
      warnings: ['Keep intensity conversational for the next 7 days.'],
    };
  }

  if (hasCardioGap) {
    return {
      title: 'Cardio balance plan',
      text: 'Your activity mix is missing easy cardio. Add two walking sessions or a 1 km run-walk progression this week.',
      reasons: ['Cardio gap', 'Weekly balance', bmi ? `BMI ${bmi.value}` : 'Personalized'],
      dailyPlan: ['5 min warm-up', '1 km walk-run intervals', '8 min mobility', 'Log perceived difficulty'],
      warnings: ['Do not chase pace. Build the habit first.'],
    };
  }

  return {
    title: 'Balanced athlete plan',
    text: 'You are ready for a balanced plan: two strength sessions, two easy cardio sessions, and one mobility day.',
    reasons: ['Balanced load', `${Math.round(sevenDayMinutes)} min this week`, 'Recovery included'],
    dailyPlan: ['Strength: push-ups and squats', 'Cardio: 20 min zone 2 walk', 'Mobility: 10 min yoga', 'One rest block after dinner'],
    warnings: ['Increase only one variable at a time: time, distance, or intensity.'],
  };
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value?: number | string; name?: string; color?: string; dataKey?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="pa-chart-tooltip">
      <div className="pa-tooltip-title">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey || entry.name} className="pa-tooltip-row">
          <span className="pa-tooltip-dot" style={{ background: entry.color }} />
          <span>{entry.name}</span>
          <strong style={{ color: 'var(--text-primary)' }}>{entry.value}</strong>
        </div>
      ))}
    </div>
  );
}

function StatCard({
  label,
  value,
  Icon,
  color,
}: {
  label: string;
  value: string;
  Icon: LucideIcon;
  color: string;
}) {
  return (
    <div className="pa-stat-card">
      <div className="pa-stat-icon" style={{ color, background: `${color}1f` }}>
        <Icon size={21} />
      </div>
      <div>
        <div className="pa-stat-label">{label}</div>
        <div className="pa-stat-value">{value}</div>
      </div>
    </div>
  );
}

function YogaGuidance() {
  const [open, setOpen] = useState(YOGA_ASANAS[0].name);

  return (
    <div className="pa-guide-grid">
      <div className="pa-guide-card">
        <div className="pa-section-title">
          <HeartPulse size={18} color="#8b5cf6" />
          Yoga Beginner Mode
        </div>
        <div className="pa-section-subtitle">10-20 minute plan with breath-led movement</div>
        <div className="pa-guide-list" style={{ marginTop: 14 }}>
          {YOGA_ASANAS.map((asana) => {
            const isOpen = open === asana.name;
            return (
              <div key={asana.name}>
                <button className="pa-accordion-button" onClick={() => setOpen(isOpen ? '' : asana.name)}>
                  <span>
                    {asana.name}
                    <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: 11, fontWeight: 700 }}>
                      {asana.subtitle}
                    </span>
                  </span>
                  {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      className="pa-accordion-body"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                    >
                      <ol>
                        {asana.steps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                      <strong style={{ color: 'var(--text-primary)' }}>Breathing: </strong>
                      {asana.breath}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      <div className="pa-guide-card">
        <div className="pa-section-title">
          <Video size={18} color="#06b6d4" />
          Beginner Video Sessions
        </div>
        <div className="pa-section-subtitle">Short guided sessions for safe form and pacing</div>
        <div className="pa-plan-grid" style={{ marginTop: 14 }}>
          <div className="pa-plan-item">
            <strong>Duration plan</strong>
            <p>Start with 10 minutes for 3 days. Add 2-3 minutes each week until 20 minutes feels calm and repeatable.</p>
          </div>
          <div className="pa-plan-item">
            <strong>Breathing pattern</strong>
            <p>Nasal inhale, slow exhale, shoulders relaxed. Stop if breath becomes strained or dizzy.</p>
          </div>
        </div>
        <div className="pa-video-grid">
          {YOGA_VIDEOS.map((video) => (
            <div key={video.id} className="pa-video-card">
              <iframe
                src={`https://www.youtube.com/embed/${video.id}`}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
              <div>{video.title}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function GymGuidance() {
  return (
    <div className="pa-guide-card">
      <div className="pa-section-title">
        <Dumbbell size={18} color="#f97316" />
        Gym Weekly Split
      </div>
      <div className="pa-section-subtitle">Beginner simplified version with sets, reps, and recovery control</div>
      <div className="pa-plan-grid" style={{ marginTop: 16 }}>
        {GYM_SPLIT.map((day) => (
          <div key={day.day} className="pa-plan-item">
            <strong>{day.day} - {day.focus}</strong>
            <ul>
              {day.exercises.map((exercise) => (
                <li key={exercise}>{exercise}</li>
              ))}
            </ul>
            <p style={{ marginTop: 10 }}>
              <strong style={{ display: 'inline', color: 'var(--accent-primary)' }}>Beginner mode: </strong>
              {day.beginner}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function RunningGuidance() {
  return (
    <div className="pa-guide-grid">
      <div className="pa-guide-card">
        <div className="pa-section-title">
          <Activity size={18} color="#06b6d4" />
          1 km to 3 km Progression
        </div>
        <div className="pa-section-subtitle">Four week beginner plan built around pace control</div>
        <div className="pa-plan-grid" style={{ marginTop: 16 }}>
          {RUNNING_PLAN.map((week) => (
            <div key={week.week} className="pa-plan-item">
              <strong>{week.week}</strong>
              <p>{week.target}</p>
              <p>{week.rhythm}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="pa-guide-card">
        <div className="pa-section-title">
          <Wind size={18} color="#10b981" />
          Running Guardrails
        </div>
        <div className="pa-plan-grid" style={{ marginTop: 16 }}>
          {[
            ['Warm-up', '5 minutes brisk walk, ankle circles, hip openers, and 3 gentle strides.'],
            ['Hydration', 'Drink water 30-45 minutes before. Add electrolytes for hot weather.'],
            ['Pace control', 'Run at a speed where short sentences are possible. Slow down before form breaks.'],
            ['Recovery', 'Keep one rest or walking day between early running sessions.'],
          ].map(([title, detail]) => (
            <div key={title} className="pa-plan-item">
              <strong>{title}</strong>
              <p>{detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WalkingGuidance() {
  return (
    <div className="pa-guide-grid">
      <div className="pa-guide-card">
        <div className="pa-section-title">
          <Footprints size={18} color="#10b981" />
          Walking Plan
        </div>
        <div className="pa-section-subtitle">Daily steps goal from 5k to 10k with flexible modes</div>
        <div className="pa-plan-grid" style={{ marginTop: 16 }}>
          {WALKING_MODES.map((mode) => (
            <div key={mode.label} className="pa-plan-item">
              <strong>{mode.label}</strong>
              <p>{mode.detail}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="pa-guide-card">
        <div className="pa-section-title">
          <Clock size={18} color="#f59e0b" />
          Best Timing
        </div>
        <div className="pa-plan-grid" style={{ marginTop: 16 }}>
          {[
            ['Morning', 'Best for routine building and mood lift. Keep first 5 minutes easy.'],
            ['After meals', '10-15 minutes helps glucose control and digestion.'],
            ['Evening', 'Useful for stress release. Choose a safe, well-lit route.'],
            ['Progression', 'Add 500-800 steps every 3 days until 10k feels normal.'],
          ].map(([title, detail]) => (
            <div key={title} className="pa-plan-item">
              <strong>{title}</strong>
              <p>{detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function GuidancePanel({ type, onClose }: { type: ActivityType; onClose: () => void }) {
  const meta = ACTIVITY_META[type];

  return (
    <motion.section
      className="pa-panel pa-guide-panel"
      initial={{ opacity: 0, y: 18, height: 0 }}
      animate={{ opacity: 1, y: 0, height: 'auto' }}
      exit={{ opacity: 0, y: -10, height: 0 }}
      transition={{ duration: 0.28 }}
    >
      <div className="pa-panel-header">
        <div>
          <div className="pa-section-title">
            <Brain size={20} color={meta.color} />
            AI Guidance for {meta.title}
          </div>
          <div className="pa-section-subtitle">Smart recommendation engine with beginner-safe structure</div>
        </div>
        <button className="pa-icon-button" onClick={onClose} title="Close guidance">
          <X size={16} />
        </button>
      </div>
      {type === 'yoga' && <YogaGuidance />}
      {type === 'gym' && <GymGuidance />}
      {type === 'running' && <RunningGuidance />}
      {type === 'walking' && <WalkingGuidance />}
    </motion.section>
  );
}

function ExerciseModal({
  exercise,
  form,
  saving,
  onChange,
  onClose,
  onSave,
}: {
  exercise: ExerciseItem;
  form: ExerciseLogForm;
  saving: boolean;
  onChange: (patch: Partial<ExerciseLogForm>) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  const calories = form.calories.trim()
    ? Number(form.calories)
    : Math.round((Number(form.minutes) || 0) * exercise.caloriesPerMinute * LEVEL_MULTIPLIER[form.difficultyFelt]);

  const startVoiceCoach = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast.error('Voice coach is not available in this browser');
      return;
    }

    window.speechSynthesis.cancel();
    const script = [
      `Start ${exercise.title}.`,
      exercise.coachCue,
      `Complete ${form.sets || exercise.defaultSets} sets of ${form.reps || exercise.defaultReps} reps.`,
      'Rest for 30 seconds between sets.',
      'Stop if you feel sharp pain, dizziness, or unusual breathlessness.',
    ].join(' ');
    const utterance = new SpeechSynthesisUtterance(script);
    utterance.rate = 0.92;
    utterance.pitch = 1.02;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <motion.div
      className="pa-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="pa-modal"
        initial={{ y: 24, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.98 }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="pa-modal-header">
          <div>
            <div className="pa-kicker">
              <Video size={15} />
              Exercise coaching
            </div>
            <h2 className="pa-title" style={{ fontSize: 28, margin: '6px 0' }}>
              {exercise.title}
            </h2>
            <div className="pa-exercise-meta">
              <span className="pa-chip">{exercise.difficulty}</span>
              <span className="pa-chip">{exercise.target}</span>
              <span className="pa-chip">{exercise.caloriesPerMinute} kcal/min</span>
            </div>
          </div>
          <button className="pa-icon-button" onClick={onClose} title="Close exercise">
            <X size={16} />
          </button>
        </div>

        <div className="pa-modal-body">
          <div>
            <iframe
              className="pa-video-frame"
              src={`https://www.youtube.com/embed/${exercise.videoId}`}
              title={`${exercise.title} tutorial`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
            <div className="pa-guide-card" style={{ marginTop: 14 }}>
              <div className="pa-section-title">
                <Brain size={18} color={ACTIVITY_META[exercise.activity].color} />
                AI form guide
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.7, marginTop: 10 }}>
                {exercise.description}
              </p>
              <ol style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.7, paddingLeft: 18, marginTop: 10 }}>
                {exercise.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <div className="pa-reco-reasons">
                <span className="pa-chip">
                  <Target size={12} />
                  Target: {exercise.target}
                </span>
                <span className="pa-chip">
                  <Flame size={12} />
                  Estimate: {calories} kcal
                </span>
              </div>
            </div>
          </div>

          <div className="pa-guide-card">
            <div className="pa-section-title">
              <Save size={18} color="#10b981" />
              Log this exercise
            </div>
            <div className="pa-section-subtitle">Track sets, reps, time, difficulty, calories, and notes</div>
            <div className="pa-log-grid" style={{ marginTop: 14 }}>
              <div className="pa-field">
                <label>Time spent (minutes)</label>
                <input className="pa-input" type="number" min="1" value={form.minutes} onChange={(event) => onChange({ minutes: event.target.value })} />
              </div>
              <div className="pa-field">
                <label>Sets</label>
                <input className="pa-input" type="number" min="0" value={form.sets} onChange={(event) => onChange({ sets: event.target.value })} />
              </div>
              <div className="pa-field">
                <label>Reps</label>
                <input className="pa-input" type="number" min="0" value={form.reps} onChange={(event) => onChange({ reps: event.target.value })} />
              </div>
              <div className="pa-field">
                <label>Calories (auto/manual)</label>
                <input className="pa-input" type="number" min="0" placeholder={`${calories} auto`} value={form.calories} onChange={(event) => onChange({ calories: event.target.value })} />
              </div>
              <div className="pa-field">
                <label>Difficulty felt</label>
                <select className="pa-select" value={form.difficultyFelt} onChange={(event) => onChange({ difficultyFelt: event.target.value as ActivityLevel })}>
                  {LEVELS.map((level) => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </div>
              <div className="pa-field">
                <label>AI calorie estimate</label>
                <div className="pa-estimate-pill">
                  <span>Auto calculated</span>
                  <strong>{calories} kcal</strong>
                </div>
              </div>
            </div>
            <div className="pa-field" style={{ marginTop: 12 }}>
              <label>Notes</label>
              <textarea
                className="pa-input pa-notes"
                value={form.notes}
                placeholder="Optional form notes, pain signals, energy, pace, or weight used"
                onChange={(event) => onChange({ notes: event.target.value })}
              />
            </div>
            <div className="pa-form-actions">
              <button className="pa-save-button" onClick={onSave} disabled={saving}>
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Exercise'}
              </button>
              <button className="pa-secondary-button" onClick={startVoiceCoach}>
                <Volume2 size={15} />
                Start Workout
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ActivityWorkoutDashboard({
  type,
  level,
  records,
  onLevelChange,
  onOpenExercise,
  onQuickStart,
}: {
  type: ActivityType;
  level: ActivityLevel;
  records: PhysicalActivityRecord[];
  onLevelChange: (level: ActivityLevel) => void;
  onOpenExercise: (exercise: ExerciseItem) => void;
  onQuickStart: () => void;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const meta = ACTIVITY_META[type];
  const exercises = EXERCISE_LIBRARY[type].filter((exercise) => exercise.levelTrack === level);
  const activityMinutes = records
    .filter((record) => record.activity_type === type)
    .reduce((sum, record) => sum + record.duration, 0);

  return (
    <motion.section className="pa-panel" variants={itemVariants}>
      <div className="pa-panel-header">
        <div>
          <div className="pa-section-title">
            <meta.Icon size={20} color={meta.color} />
            {meta.title} Workout Dashboard
          </div>
          <div className="pa-section-subtitle">Clickable routines, exercise tutorials, and per-exercise logging</div>
        </div>
        <button className="pa-ai-button" onClick={onQuickStart}>
          <Brain size={16} />
          Build plan
        </button>
      </div>

      <div className="pa-workout-grid">
        <div className="pa-guide-card">
          <div className="pa-section-title">
            <Timer size={18} color={meta.color} />
            Routine Level
          </div>
          <div className="pa-level-tabs" style={{ marginTop: 14 }}>
            {LEVELS.map((item) => (
              <button key={item} className={`pa-tab ${level === item ? 'active' : ''}`} onClick={() => onLevelChange(item)}>
                {item}
              </button>
            ))}
          </div>
          <div className="pa-plan-grid" style={{ marginTop: 16, gridTemplateColumns: '1fr' }}>
            <div className="pa-plan-item">
              <strong>Activity minutes</strong>
              <p>{activityMinutes} minutes logged for {meta.title.toLowerCase()}.</p>
            </div>
            <div className="pa-plan-item">
              <strong>Coach rule</strong>
              <p>{level === 'Beginner' ? 'Perfect form and easy breathing first.' : level === 'Intermediate' ? 'Progress volume slowly and track difficulty.' : 'Train hard only when recovery and BP are stable.'}</p>
            </div>
          </div>
        </div>

        <div className="pa-exercise-list">
          {exercises.map((exercise) => {
            const isExpanded = expandedId === exercise.id;
            return (
              <motion.div key={exercise.id} className="pa-exercise-card" whileHover={{ y: -2 }}>
                <button
                  className="pa-exercise-button"
                  onClick={() => setExpandedId(isExpanded ? null : exercise.id)}
                >
                  <div className="pa-thumb">
                    <span
                      className="pa-thumb-img"
                      role="img"
                      aria-label={`${exercise.title} video thumbnail`}
                      style={{ backgroundImage: `url(${videoThumbnail(exercise.videoId)})` }}
                    />
                    <span className="pa-play"><PlayCircle size={28} /></span>
                  </div>
                  <div>
                    <div className="pa-exercise-name">{exercise.title}</div>
                    <div className="pa-section-subtitle">{exercise.description}</div>
                    <div className="pa-exercise-meta">
                      <span className="pa-chip">{exercise.difficulty}</span>
                      <span className="pa-chip">{exercise.target}</span>
                      <span className="pa-chip">{exercise.caloriesPerMinute} kcal/min</span>
                    </div>
                  </div>
                  {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      className="pa-exercise-detail"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <strong style={{ color: 'var(--text-primary)' }}>Coach cue: </strong>{exercise.coachCue}
                      <div className="pa-exercise-actions">
                        <button className="pa-card-button" style={{ background: meta.color }} onClick={() => onOpenExercise(exercise)}>
                          <Video size={15} />
                          Open tutorial
                        </button>
                        <button className="pa-secondary-button" onClick={() => onOpenExercise(exercise)}>
                          <Save size={14} />
                          Log exercise
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}

function AdvancedGraphPanel({
  mode,
  weeklyData,
  comparisonData,
  streakDays,
  onModeChange,
}: {
  mode: GraphMode;
  weeklyData: WeeklyPoint[];
  comparisonData: ReturnType<typeof calculateComparisonData>;
  streakDays: ReturnType<typeof calculateStreakDays>;
  onModeChange: (mode: GraphMode) => void;
}) {
  return (
    <div className="pa-panel">
      <div className="pa-panel-header">
        <div>
          <div className="pa-section-title">
            <BarChart3 size={20} color="#06b6d4" />
            Advanced Tracking
          </div>
          <div className="pa-section-subtitle">Daily activity, calories trend, streak, and week comparison</div>
        </div>
        <div className="pa-graph-tabs">
          {[
            ['daily', 'Daily'],
            ['calories', 'Calories'],
            ['streak', 'Streak'],
            ['comparison', 'Compare'],
          ].map(([id, label]) => (
            <button key={id} className={`pa-tab ${mode === id ? 'active' : ''}`} onClick={() => onModeChange(id as GraphMode)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'streak' ? (
        <div>
          <div className="pa-streak-row">
            {streakDays.map((day) => (
              <div key={day.key} className={`pa-streak-day ${day.active ? 'active' : ''}`}>
                <span>{day.label}</span>
                <strong>{day.active ? 'Hot' : day.day}</strong>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="pa-chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            {mode === 'comparison' ? (
              <BarChart data={comparisonData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 5" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Legend />
                <Bar dataKey="lastWeek" name="Last week" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                <Bar dataKey="thisWeek" name="This week" fill="#06b6d4" radius={[8, 8, 0, 0]} />
              </BarChart>
            ) : mode === 'calories' ? (
              <LineChart data={weeklyData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 5" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Line type="monotone" dataKey="calories" name="Calories" stroke="#f97316" strokeWidth={3} dot={{ r: 4, fill: '#f97316' }} />
              </LineChart>
            ) : (
              <AreaChart data={weeklyData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="paDailyMinutes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 5" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="minutes" name="Active min" stroke="#06b6d4" strokeWidth={3} fill="url(#paDailyMinutes)" />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default function PhysicalActivityModule() {
  const { user, healthMetrics, addAlert } = useAppStore();
  const userId = user?.id || 'guest-001';
  const [records, setRecords] = useState<PhysicalActivityRecord[]>([]);
  const [selectedActivity, setSelectedActivity] = useState<ActivityType>('yoga');
  const [activeLevel, setActiveLevel] = useState<ActivityLevel>('Beginner');
  const [form, setForm] = useState<ActivityFormState>(() => createDefaultForm('yoga'));
  const [guidanceType, setGuidanceType] = useState<ActivityType | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<ExerciseItem | null>(null);
  const [exerciseLogForm, setExerciseLogForm] = useState<ExerciseLogForm | null>(null);
  const [graphMode, setGraphMode] = useState<GraphMode>('daily');
  const [showFullPlan, setShowFullPlan] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    getPhysicalActivities(userId)
      .then((items) => {
        if (alive) setRecords(items);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [userId]);

  const weeklyData = useMemo(() => calculateWeeklyData(records), [records]);
  const totalCalories = useMemo(
    () => records.reduce((sum, record) => sum + record.calories, 0),
    [records]
  );
  const totalMinutes = useMemo(
    () => records.reduce((sum, record) => sum + record.duration, 0),
    [records]
  );
  const weeklyMinutes = useMemo(
    () => weeklyData.reduce((sum, day) => sum + day.minutes, 0),
    [weeklyData]
  );
  const streak = useMemo(() => calculateStreak(records), [records]);
  const todayKey = dateKey(new Date());
  const hasActivityToday = records.some((record) => dateKey(record.timestamp) === todayKey);
  const todayRecords = useMemo(
    () => records.filter((record) => dateKey(record.timestamp) === todayKey),
    [records, todayKey]
  );
  const todayMinutes = useMemo(
    () => todayRecords.reduce((sum, record) => sum + record.duration, 0),
    [todayRecords]
  );
  const todayCalories = useMemo(
    () => todayRecords.reduce((sum, record) => sum + record.calories, 0),
    [todayRecords]
  );
  const monthlyMinutes = useMemo(() => calculateWindowMinutes(records, 30), [records]);
  const monthlyCalories = useMemo(() => calculateWindowCalories(records, 30), [records]);
  const comparisonData = useMemo(() => calculateComparisonData(records), [records]);
  const streakDays = useMemo(() => calculateStreakDays(records), [records]);
  const fitnessScore = useMemo(
    () => calculateFitnessHealthScore(healthMetrics, records, streak),
    [healthMetrics, records, streak]
  );
  const smartSuggestions = useMemo(
    () => buildSmartSuggestions(healthMetrics, records, hasActivityToday),
    [healthMetrics, records, hasActivityToday]
  );
  const badges = useMemo(() => buildBadges(records, streak), [records, streak]);
  const recommendation = useMemo(
    () => buildPersonalRecommendation(user, healthMetrics, records),
    [user, healthMetrics, records]
  );
  const selectedMeta = ACTIVITY_META[selectedActivity];
  const distanceNumber = Number(form.distance);
  const durationNumber = Number(form.duration);
  const estimatedCalories = estimateCalories(
    selectedActivity,
    Number.isFinite(durationNumber) ? durationNumber : 0,
    Number.isFinite(distanceNumber) ? distanceNumber : null,
    form.level
  );
  const caloriesToSave = form.calories.trim() ? Number(form.calories) : estimatedCalories;

  useEffect(() => {
    if (loading || hasActivityToday || typeof window === 'undefined') return;
    const key = `as-activity-reminder:${userId}:${todayKey}`;
    if (window.sessionStorage.getItem(key)) return;
    addAlert({
      type: 'reminder',
      title: "You haven't been active today",
      message: 'Open Physical Activity to log a session or get an AI plan.',
      severity: 'medium',
    });
    window.sessionStorage.setItem(key, '1');
  }, [addAlert, hasActivityToday, loading, todayKey, userId]);

  const selectActivity = (type: ActivityType) => {
    setSelectedActivity(type);
    setActiveLevel('Beginner');
    setGuidanceType(null);
    setShowFullPlan(false);
    if (!editingId) setForm(createDefaultForm(type));
    window.setTimeout(() => {
      document.getElementById('pa-workout-dashboard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const resetForm = (type: ActivityType = selectedActivity) => {
    setEditingId(null);
    setForm(createDefaultForm(type));
  };

  const handleSave = async () => {
    const duration = Number(form.duration);
    const calories = Number(caloriesToSave);
    const timestampDate = new Date(form.timestamp);
    const distance = supportsDistance(selectedActivity) ? Number(form.distance) : null;

    if (!Number.isFinite(duration) || duration <= 0) {
      toast.error('Enter a valid duration');
      return;
    }
    if (!Number.isFinite(calories) || calories < 0) {
      toast.error('Enter valid calories or leave it blank for auto-calc');
      return;
    }
    if (
      supportsDistance(selectedActivity) &&
      (distance === null || !Number.isFinite(distance) || distance < 0)
    ) {
      toast.error('Enter a valid distance');
      return;
    }
    if (Number.isNaN(timestampDate.getTime())) {
      toast.error('Enter a valid date and time');
      return;
    }

    const payload = {
      user_id: userId,
      activity_type: selectedActivity,
      duration,
      calories,
      distance: supportsDistance(selectedActivity) ? distance : null,
      level: form.level,
      timestamp: timestampDate.toISOString(),
      source: 'manual' as const,
    };

    setSaving(true);
    try {
      if (editingId) {
        const updated = await updatePhysicalActivity(userId, editingId, payload);
        setRecords((current) =>
          [...current.map((record) => (record.id === editingId ? updated : record))].sort(
            (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
          )
        );
        toast.success('Activity updated');
      } else {
        const saved = await savePhysicalActivity(payload);
        setRecords((current) =>
          [saved, ...current].sort(
            (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
          )
        );
        toast.success('Activity saved');
      }
      resetForm(selectedActivity);
    } catch {
      toast.error('Could not save activity');
    } finally {
      setSaving(false);
    }
  };

  const openExercise = (exercise: ExerciseItem) => {
    setSelectedExercise(exercise);
    setExerciseLogForm(createExerciseLogForm(exercise));
  };

  const handleSaveExercise = async () => {
    if (!selectedExercise || !exerciseLogForm) return;

    const minutes = Number(exerciseLogForm.minutes);
    const sets = Number(exerciseLogForm.sets);
    const reps = Number(exerciseLogForm.reps);
    const autoCalories = Math.round(
      (Number.isFinite(minutes) ? minutes : 0) *
        selectedExercise.caloriesPerMinute *
        LEVEL_MULTIPLIER[exerciseLogForm.difficultyFelt]
    );
    const calories = exerciseLogForm.calories.trim() ? Number(exerciseLogForm.calories) : autoCalories;

    if (!Number.isFinite(minutes) || minutes <= 0) {
      toast.error('Enter valid exercise time');
      return;
    }
    if (!Number.isFinite(calories) || calories < 0) {
      toast.error('Enter valid exercise calories');
      return;
    }

    setSaving(true);
    try {
      const saved = await savePhysicalActivity({
        user_id: userId,
        activity_type: selectedExercise.activity,
        exercise_id: selectedExercise.id,
        exercise_name: selectedExercise.title,
        duration: minutes,
        calories,
        distance: null,
        level: selectedExercise.difficulty,
        sets: Number.isFinite(sets) ? sets : null,
        reps: Number.isFinite(reps) ? reps : null,
        difficulty_felt: exerciseLogForm.difficultyFelt,
        notes: exerciseLogForm.notes.trim() || undefined,
        timestamp: new Date().toISOString(),
        source: 'manual',
      });
      setRecords((current) =>
        [saved, ...current].sort(
          (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        )
      );
      toast.success(`${selectedExercise.title} logged`);
      setSelectedExercise(null);
      setExerciseLogForm(null);
    } catch {
      toast.error('Could not save exercise');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (record: PhysicalActivityRecord) => {
    setSelectedActivity(record.activity_type);
    setEditingId(record.id || null);
    setForm({
      duration: String(record.duration),
      calories: String(record.calories),
      distance: record.distance ? String(record.distance) : '',
      level: record.level,
      timestamp: toLocalInputValue(new Date(record.timestamp)),
    });
    document.getElementById('pa-activity-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDelete = async (record: PhysicalActivityRecord) => {
    if (!record.id) return;
    try {
      await deletePhysicalActivity(userId, record.id);
      setRecords((current) => current.filter((item) => item.id !== record.id));
      toast.success('Activity deleted');
    } catch {
      toast.error('Could not delete activity');
    }
  };

  return (
    <>
      <style>{FITNESS_CSS}</style>
      <motion.div
        className="pa-shell"
        initial="hidden"
        animate="visible"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }}
      >
        <motion.section className="pa-hero" variants={itemVariants}>
          <div className="pa-hero-content">
            <div>
              <div className="pa-kicker">
                <Sparkles size={15} />
                Physical Activity & Fitness AI
              </div>
              <h1 className="pa-title">A premium fitness assistant inside Amrit Sparsh.</h1>
              <div className="pa-subtitle">
                Plan, log, and improve daily movement with activity-aware recommendations connected to health metrics, BMI signals, and your recent activity history.
              </div>
              <div className="pa-hero-actions">
                <button className="pa-ai-button" onClick={() => { setShowFullPlan(true); setGuidanceType(selectedActivity); }}>
                  <Brain size={17} />
                  I don&apos;t know what to do
                </button>
                <button className="pa-secondary-button" onClick={() => setShowFullPlan(true)}>
                  <Sparkles size={15} />
                  Generate Full Plan
                </button>
                <button className="pa-secondary-button" onClick={() => resetForm(selectedActivity)}>
                  Reset form
                </button>
              </div>
            </div>
            <div className="pa-hero-metrics">
              <div className="pa-mini-metric">
                <div className="pa-mini-label">Today Activity</div>
                <div className="pa-mini-value">{todayMinutes} min</div>
              </div>
              <div className="pa-mini-metric">
                <div className="pa-mini-label">Weekly Stats</div>
                <div className="pa-mini-value">{weeklyMinutes} min</div>
              </div>
              <div className="pa-mini-metric">
                <div className="pa-mini-label">Monthly Progress</div>
                <div className="pa-mini-value">{monthlyMinutes} min</div>
              </div>
              <div className="pa-mini-metric">
                <div className="pa-mini-label">Fitness Health Score</div>
                <div className="pa-mini-value">{fitnessScore.score}</div>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section className="pa-live-strip" variants={itemVariants}>
          {[
            { label: 'Live Today', value: `${todayMinutes} min`, sub: `${todayCalories} kcal`, Icon: Radio, color: '#10b981' },
            { label: 'This Week', value: `${weeklyMinutes} min`, sub: `${calculateWindowCalories(records, 7)} kcal`, Icon: BarChart3, color: '#06b6d4' },
            { label: 'This Month', value: `${monthlyMinutes} min`, sub: `${monthlyCalories} kcal`, Icon: Calendar, color: '#8b5cf6' },
            { label: 'Level', value: fitnessScore.label, sub: fitnessScore.cardio, Icon: Award, color: '#f97316' },
          ].map((item) => (
            <div key={item.label} className="pa-live-card">
              <div className="pa-live-top">
                <span>{item.label}</span>
                <item.Icon size={16} color={item.color} />
              </div>
              <div className="pa-live-value">{item.value}</div>
              <div className="pa-section-subtitle">{item.sub}</div>
            </div>
          ))}
        </motion.section>

        {!loading && !hasActivityToday && (
          <motion.div className="pa-notice" variants={itemVariants}>
            <div className="pa-notice-main">
              <Bell size={19} color="#f59e0b" />
              <div>
                You haven&apos;t been active today
                <span style={{ display: 'block' }}>Log a light session or ask AI for a safe plan.</span>
              </div>
            </div>
            <button className="pa-ai-button" onClick={() => { setShowFullPlan(true); setGuidanceType(selectedActivity); }}>
              <Brain size={16} />
              I don&apos;t know what to do
            </button>
          </motion.div>
        )}

        <motion.section className="pa-activity-grid" variants={itemVariants}>
          {(Object.keys(ACTIVITY_META) as ActivityType[]).map((type) => {
            const meta = ACTIVITY_META[type];
            const Icon = meta.Icon;
            const isActive = selectedActivity === type;
            return (
              <motion.button
                key={type}
                className={`pa-activity-card ${isActive ? 'active' : ''}`}
                style={{ '--pa-card-color': meta.color } as React.CSSProperties}
                whileHover={{ scale: 1.025, y: -4, boxShadow: `0 24px 58px ${meta.color}24` }}
                whileTap={{ scale: 0.98 }}
                onClick={() => selectActivity(type)}
              >
                <div className="pa-activity-icon" style={{ background: meta.tint, color: meta.color }}>
                  <Icon size={25} />
                </div>
                <div className="pa-card-title">{meta.title}</div>
                <div className="pa-card-copy">{meta.tagline}</div>
                <span className="pa-card-button" style={{ background: `linear-gradient(135deg, ${meta.color}, ${meta.color}aa)` }}>
                  <PlayCircle size={15} />
                  Start Activity
                </span>
              </motion.button>
            );
          })}
        </motion.section>

        <div id="pa-workout-dashboard">
          <ActivityWorkoutDashboard
            type={selectedActivity}
            level={activeLevel}
            records={records}
            onLevelChange={setActiveLevel}
            onOpenExercise={openExercise}
            onQuickStart={() => { setShowFullPlan(true); setGuidanceType(selectedActivity); }}
          />
        </div>

        <motion.section className="pa-main-grid" variants={itemVariants}>
          <div id="pa-activity-form" className="pa-panel">
            <div className="pa-panel-header">
              <div>
                <div className="pa-section-title">
                  <selectedMeta.Icon size={20} color={selectedMeta.color} />
                  {editingId ? 'Edit Activity' : `${selectedMeta.title} Activity`}
                </div>
                <div className="pa-section-subtitle">
                  Stored as activity_type, duration, calories, distance, level, and timestamp
                </div>
              </div>
              {editingId && (
                <button className="pa-icon-button" onClick={() => resetForm(selectedActivity)} title="Cancel edit">
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="pa-form-grid">
              <div className="pa-field">
                <label htmlFor="pa-duration">Duration (minutes)</label>
                <input
                  id="pa-duration"
                  className="pa-input"
                  type="number"
                  min="1"
                  value={form.duration}
                  onChange={(event) => setForm((current) => ({ ...current, duration: event.target.value }))}
                />
              </div>
              <div className="pa-field">
                <label htmlFor="pa-calories">Calories burned (optional auto-calc)</label>
                <input
                  id="pa-calories"
                  className="pa-input"
                  type="number"
                  min="0"
                  placeholder={`${estimatedCalories} auto`}
                  value={form.calories}
                  onChange={(event) => setForm((current) => ({ ...current, calories: event.target.value }))}
                />
              </div>
              {supportsDistance(selectedActivity) && (
                <div className="pa-field">
                  <label htmlFor="pa-distance">Distance (km)</label>
                  <input
                    id="pa-distance"
                    className="pa-input"
                    type="number"
                    min="0"
                    step="0.1"
                    value={form.distance}
                    onChange={(event) => setForm((current) => ({ ...current, distance: event.target.value }))}
                  />
                </div>
              )}
              <div className="pa-field">
                <label htmlFor="pa-level">Difficulty level</label>
                <select
                  id="pa-level"
                  className="pa-select"
                  value={form.level}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, level: event.target.value as ActivityLevel }))
                  }
                >
                  {LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>
              <div className="pa-field">
                <label htmlFor="pa-timestamp">Date & Time (auto)</label>
                <input
                  id="pa-timestamp"
                  className="pa-input"
                  type="datetime-local"
                  value={form.timestamp}
                  onChange={(event) => setForm((current) => ({ ...current, timestamp: event.target.value }))}
                />
              </div>
            </div>

            <div className="pa-estimate-row">
              <div className="pa-estimate-pill">
                <span>AI calorie estimate</span>
                <strong>{estimatedCalories} kcal</strong>
              </div>
              <div className="pa-estimate-pill">
                <span>Training load</span>
                <strong>{form.level}</strong>
              </div>
              <div className="pa-estimate-pill">
                <span>Save mode</span>
                <strong>{editingId ? 'Update' : 'New log'}</strong>
              </div>
            </div>

            <div className="pa-form-actions">
              <button className="pa-save-button" onClick={handleSave} disabled={saving}>
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Activity'}
              </button>
              <button className="pa-secondary-button" onClick={() => { setShowFullPlan(true); setGuidanceType(selectedActivity); }}>
                <Brain size={15} />
                I don&apos;t know what to do
              </button>
            </div>
          </div>

          <div className="pa-panel pa-reco-panel">
            <div className="pa-reco-card">
              <div className="pa-reco-title">
                <Sparkles size={18} color="#7c3aed" />
                {recommendation.title}
              </div>
              <div className="pa-reco-text">{recommendation.text}</div>
              <div className="pa-reco-reasons">
                {recommendation.reasons.map((reason) => (
                  <span key={reason} className="pa-chip">
                    <Zap size={12} />
                    {reason}
                  </span>
                ))}
              </div>
              <div className="pa-form-actions">
                <button className="pa-ai-button" onClick={() => setShowFullPlan((value) => !value)}>
                  <Brain size={15} />
                  Generate Full Plan
                </button>
                <button className="pa-secondary-button" onClick={() => openExercise(EXERCISE_LIBRARY[selectedActivity][0])}>
                  <PlayCircle size={15} />
                  Start first exercise
                </button>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {showFullPlan && (
                <motion.div
                  className="pa-ai-plan"
                  initial={{ opacity: 0, y: 12, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -8, height: 0 }}
                >
                  <div className="pa-section-title">
                    <Brain size={18} color="#7c3aed" />
                    Full Daily AI Plan
                  </div>
                  <ol>
                    {recommendation.dailyPlan.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <ul>
                    {recommendation.warnings.map((warning) => (
                      <li key={warning}>{warning}</li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="pa-guide-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div className="pa-score-ring" style={{ '--pa-score': `${fitnessScore.score}%` } as React.CSSProperties}>
                  <strong>{fitnessScore.score}</strong>
                </div>
                <div>
                  <div className="pa-section-title">
                    <ShieldAlert size={18} color="#10b981" />
                    Fitness Health Score
                  </div>
                  <div className="pa-section-subtitle">
                    Activity: {fitnessScore.label}. BMI: {getHealthMetric(healthMetrics, 'BMI')?.value ?? 'NA'}. Suggestion: {fitnessScore.cardio}.
                  </div>
                </div>
              </div>
            </div>

            <div className="pa-plan-grid">
              <div className="pa-plan-item">
                <strong>Health context</strong>
                <p>
                  BMI: {getHealthMetric(healthMetrics, 'BMI')?.value ?? 'NA'}.
                  BP status: {getHealthMetric(healthMetrics, 'Blood Pressure')?.status ?? 'unknown'}.
                </p>
              </div>
              <div className="pa-plan-item">
                <strong>Past activity</strong>
                <p>{records.length ? `${records.length} sessions logged. Last: ${formatDateTime(records[0].timestamp)}.` : 'No activity history yet.'}</p>
              </div>
            </div>

            <div className="pa-guide-card">
              <div className="pa-section-title">
                <Bell size={18} color="#f59e0b" />
                Smart Suggestions
              </div>
              <div className="pa-suggestion-list" style={{ marginTop: 12 }}>
                {smartSuggestions.map((suggestion) => (
                  <div key={suggestion.title} className="pa-suggestion">
                    <span className="pa-chip" style={{ color: suggestion.severity === 'danger' ? '#ef4444' : suggestion.severity === 'warn' ? '#f59e0b' : '#10b981' }}>
                      {suggestion.severity === 'danger' ? 'Risk' : suggestion.severity === 'warn' ? 'Tip' : 'Good'}
                    </span>
                    <div>
                      <strong style={{ color: 'var(--text-primary)' }}>{suggestion.title}</strong>
                      <div>{suggestion.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.section>

        <AnimatePresence>
          {guidanceType && <GuidancePanel type={guidanceType} onClose={() => setGuidanceType(null)} />}
        </AnimatePresence>

        <motion.section className="pa-dashboard-grid" variants={itemVariants}>
          <AdvancedGraphPanel
            mode={graphMode}
            weeklyData={weeklyData}
            comparisonData={comparisonData}
            streakDays={streakDays}
            onModeChange={setGraphMode}
          />

          <div className="pa-stat-stack">
            <StatCard label="Today Activity" value={`${todayMinutes} min`} Icon={Timer} color="#10b981" />
            <StatCard label="Total Calories Burned" value={`${totalCalories} kcal`} Icon={Flame} color="#f97316" />
            <StatCard label="Total Active Time" value={`${totalMinutes} min`} Icon={Clock} color="#06b6d4" />
            <StatCard label="Streak Level" value={`${streak} day${streak === 1 ? '' : 's'}`} Icon={TrendingUp} color="#8b5cf6" />
          </div>
        </motion.section>

        <motion.section className="pa-panel" variants={itemVariants}>
          <div className="pa-panel-header">
            <div>
              <div className="pa-section-title">
                <Award size={20} color="#f97316" />
                Goals, Badges & Levels
              </div>
              <div className="pa-section-subtitle">Daily targets and addictive progress loops</div>
            </div>
          </div>
          <div className="pa-goal-grid">
            {[
              { title: 'Daily minutes', value: todayMinutes, goal: 30, unit: 'min' },
              { title: 'Weekly minutes', value: weeklyMinutes, goal: 150, unit: 'min' },
              { title: 'Monthly minutes', value: monthlyMinutes, goal: 600, unit: 'min' },
            ].map((goal) => (
              <div key={goal.title} className="pa-goal-card">
                <div className="pa-stat-label">{goal.title}</div>
                <div className="pa-stat-value">{goal.value}/{goal.goal} {goal.unit}</div>
                <div className="pa-goal-track">
                  <div className="pa-goal-fill" style={{ width: `${Math.min(100, Math.round((goal.value / goal.goal) * 100))}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="pa-badge-grid" style={{ marginTop: 14 }}>
            {badges.map((badge) => (
              <div key={badge.title} className={`pa-badge-card ${badge.unlocked ? '' : 'locked'}`}>
                <badge.Icon size={20} color={badge.unlocked ? '#f97316' : 'var(--text-muted)'} />
                <h4 style={{ margin: '8px 0 4px', color: 'var(--text-primary)' }}>{badge.title}</h4>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 12 }}>{badge.detail}</p>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section className="pa-panel" variants={itemVariants}>
          <div className="pa-panel-header">
            <div>
              <div className="pa-section-title">
                <Calendar size={20} color="#10b981" />
                Activity History
              </div>
              <div className="pa-section-subtitle">Timeline cards with edit and delete controls</div>
            </div>
          </div>

          {loading ? (
            <div className="pa-empty">Loading activity history...</div>
          ) : records.length === 0 ? (
            <div className="pa-empty">No activities logged yet.</div>
          ) : (
            <div className="pa-history-list">
              {records.slice(0, 12).map((record) => {
                const meta = ACTIVITY_META[record.activity_type];
                const Icon = meta.Icon;
                return (
                  <motion.div key={record.id || record.timestamp} className="pa-history-card" whileHover={{ x: 4 }}>
                    <div className="pa-history-icon" style={{ color: meta.color, background: meta.tint }}>
                      <Icon size={21} />
                    </div>
                    <div>
                      <div className="pa-history-title">
                        {record.exercise_name ? `${meta.title} - ${record.exercise_name}` : meta.title}
                      </div>
                      <div className="pa-history-meta">
                        <span>{formatDateTime(record.timestamp)}</span>
                        <span>{record.duration} min</span>
                        <span>{record.calories} kcal</span>
                        {record.sets ? <span>{record.sets} sets</span> : null}
                        {record.reps ? <span>{record.reps} reps</span> : null}
                        {record.distance ? <span>{record.distance} km</span> : null}
                        <span>{record.difficulty_felt || record.level}</span>
                      </div>
                    </div>
                    <div className="pa-history-actions">
                      <button className="pa-icon-button" onClick={() => handleEdit(record)} title="Edit activity">
                        <Edit3 size={15} />
                      </button>
                      <button className="pa-icon-button" onClick={() => handleDelete(record)} title="Delete activity">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.section>

        <motion.section className="pa-future-grid" variants={itemVariants}>
          {FUTURE_READY.map((item) => (
            <div key={item.title} className="pa-future-card">
              <item.Icon size={22} color="var(--accent-primary)" />
              <h4>{item.title}</h4>
              <p>{item.detail}</p>
            </div>
          ))}
        </motion.section>

        <AnimatePresence>
          {selectedExercise && exerciseLogForm && (
            <ExerciseModal
              exercise={selectedExercise}
              form={exerciseLogForm}
              saving={saving}
              onChange={(patch) => setExerciseLogForm((current) => current ? { ...current, ...patch } : current)}
              onClose={() => { setSelectedExercise(null); setExerciseLogForm(null); }}
              onSave={handleSaveExercise}
            />
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
