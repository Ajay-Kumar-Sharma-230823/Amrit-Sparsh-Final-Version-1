# MyHealthModule Structure & Data Preservation Guide

## 1. TYPE DEFINITIONS & INTERFACES

```typescript
// Severity levels
type Sev = 'healthy' | 'warn' | 'moderate' | 'critical';

// Body part structure
interface BPart {
  id: string;
  label: string;
  condition: string;
  sev: Sev;
  report: string;
  organKey?: string;  // Maps to organInfo keys
}

// Tooltip state
interface TipState {
  part: BPart;
  x: number;
  y: number;
}
```

---

## 2. COLOR & GRADIENT CONSTANTS

### Severity Colors
```typescript
const SEV_COLOR: Record<Sev, string> = {
  healthy: '#B0BCCB',
  warn: '#D4A020',
  moderate: '#D07020',
  critical: '#C83030'
};
```

### Gradient SVG Definitions (GRAD_DEFS)
Six radialGradient definitions with userSpaceOnUse anchored at (40, 80):
- **gM** (healthy): #DDE7F0 → #B2BFCE → #7A8EA0
- **gML** (healthy light): #E8F0F7 → #C4D2DE → #92A4B8
- **gMD** (healthy dark): #CAD6E2 → #A0AEBB → #6E7E90
- **gCrit** (critical): #F2A0A0 → #D44040 → #922020
- **gMod** (moderate): #F2B870 → #D07828 → #944C10
- **gWarn** (warn): #EFD870 → #C8A010 → #8C6C00

### Helper Functions
```typescript
function gId(sev: Sev, base: string = 'gM'): string
  - Returns gradient ID based on severity

function gStroke(sev: Sev): string
  - Returns stroke color per severity
```

---

## 3. BODY PART DATA OBJECTS

### FRONT Body Parts (15 entries)
```typescript
const FRONT: BPart[] = [
  { id: 'head', label: 'Head', condition: 'Migraine Detected', sev: 'moderate', report: 'MRI Brain – Feb 2026', organKey: 'Head' },
  { id: 'l-delt', label: 'L Deltoid', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'r-delt', label: 'R Deltoid', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'chest', label: 'Chest / Heart', condition: 'Hypertension – High BP', sev: 'critical', report: 'ECG – Mar 2026', organKey: 'Heart' },
  { id: 'abs', label: 'Abdomen', condition: 'Healthy', sev: 'healthy', report: 'Liver enzymes normal' },
  { id: 'l-oblique', label: 'L Oblique', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'r-oblique', label: 'R Oblique', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'l-bicep', label: 'L Bicep', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'r-bicep', label: 'R Bicep', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'l-fore', label: 'L Forearm', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'r-fore', label: 'R Forearm', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'l-quad', label: 'L Quadriceps', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'r-quad', label: 'R Quadriceps', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'l-shin', label: 'L Shin', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'r-shin', label: 'R Shin', condition: 'Healthy', sev: 'healthy', report: 'No issues' }
];
```

### BACK Body Parts (16 entries)
```typescript
const BACK: BPart[] = [
  { id: 'head-b', label: 'Head', condition: 'Migraine Detected', sev: 'moderate', report: 'MRI Brain – Feb 2026', organKey: 'Head' },
  { id: 'traps', label: 'Trapezius', condition: 'Mild Stiffness', sev: 'warn', report: 'Physiotherapy advised' },
  { id: 'l-delt-b', label: 'L Deltoid', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'r-delt-b', label: 'R Deltoid', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'l-lat', label: 'L Latissimus', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'r-lat', label: 'R Latissimus', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'l-bk', label: 'Lower Back', condition: 'L4-L5 Mild Disc Bulge', sev: 'warn', report: 'MRI lumbar – Dec 2025' },
  { id: 'r-bk', label: 'Lower Back', condition: 'L4-L5 Mild Disc Bulge', sev: 'warn', report: 'MRI lumbar – Dec 2025' },
  { id: 'l-tri', label: 'L Tricep', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'r-tri', label: 'R Tricep', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'l-glute', label: 'L Glute', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'r-glute', label: 'R Glute', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'l-ham', label: 'L Hamstring', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'r-ham', label: 'R Hamstring', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'l-calf', label: 'L Calf', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'r-calf', label: 'R Calf', condition: 'Healthy', sev: 'healthy', report: 'No issues' }
];
```

---

## 4. CHART & VITAL DATA

### Blood Pressure Data
```typescript
const bpData = [
  { d: 'Apr 8', s: 118, di: 75 },
  { d: 'Apr 9', s: 120, di: 76 },
  { d: 'Apr 10', s: 124, di: 79 },
  { d: 'Apr 11', s: 128, di: 82 },
  { d: 'Apr 12', s: 132, di: 84 },
  { d: 'Apr 13', s: 129, di: 83 },
  { d: 'Apr 14', s: 128, di: 82 }
];
```

### Heart Rate Data
```typescript
const hrData = [
  { d: '6am', v: 66 },
  { d: '8am', v: 72 },
  { d: '10am', v: 78 },
  { d: '12pm', v: 82 },
  { d: '2pm', v: 76 },
  { d: '4pm', v: 74 },
  { d: '6pm', v: 71 },
  { d: '8pm', v: 70 }
];
```

### Blood Sugar Data
```typescript
const sgData = [
  { d: 'Mon', f: 88, p: 122 },
  { d: 'Tue', f: 92, p: 118 },
  { d: 'Wed', f: 95, p: 130 },
  { d: 'Thu', f: 90, p: 125 },
  { d: 'Fri', f: 87, p: 119 },
  { d: 'Sat', f: 93, p: 128 },
  { d: 'Sun', f: 95, p: 132 }
];
```

---

## 5. ORGAN INFORMATION OBJECT

```typescript
const organInfo: Record<string, any> = {
  Head: {
    icon: '🧠',
    status: 'Moderate – Migraine',
    sc: '#f97316',
    notes: '2–3×/month. Sumatriptan 50mg.',
    history: 'Since 2022. EEG normal.',
    reports: [
      { t: 'MRI Brain', d: 'Feb 5 2026', tag: 'Neurology' },
      { t: 'EEG', d: 'Nov 2025', tag: 'Neurology' }
    ]
  },
  Heart: {
    icon: '🫀',
    status: 'Critical – Hypertension',
    sc: '#ef4444',
    notes: 'BP 125–132/80–84. Amlodipine 5mg.',
    history: 'Dx Jan 2025.',
    reports: [
      { t: 'ECG', d: 'Mar 28 2026', tag: 'Cardiology' },
      { t: 'Echo', d: 'Jan 15 2026', tag: 'Cardiology' }
    ]
  },
  Lungs: {
    icon: '🫁',
    status: 'Healthy',
    sc: '#10b981',
    notes: 'SpO₂ 97–99%.',
    history: 'Non-smoker.',
    reports: [
      { t: 'Chest X-Ray', d: 'Mar 28 2026', tag: 'Radiology' }
    ]
  },
  Eyes: {
    icon: '👁️',
    status: 'Mild – Digital Strain',
    sc: '#f59e0b',
    notes: '6/6 vision.',
    history: 'First exam Dec 2024.',
    reports: [
      { t: 'Eye Exam', d: 'Mar 15 2026', tag: 'Ophthalmology' }
    ]
  },
  Kidneys: {
    icon: '🫘',
    status: 'Healthy',
    sc: '#10b981',
    notes: 'Creatinine 0.9.',
    history: 'No stones.',
    reports: [
      { t: 'KFT', d: 'Apr 10 2026', tag: 'Biochem' }
    ]
  }
};
```

---

## 6. MEDICAL TIMELINE DATA

```typescript
const medTimeline = [
  {
    id: 't1',
    date: 'Apr 10 2026',
    type: 'Blood Test',
    icon: '🧪',
    doctor: 'Dr. R. Mehta',
    hospital: 'Amrit Sparsh Lab',
    color: '#10b981',
    note: 'CBC + Lipid – All normal.',
    has: true
  },
  {
    id: 't2',
    date: 'Mar 28 2026',
    type: 'Cardiology',
    icon: '🫀',
    doctor: 'Dr. Priya Sharma',
    hospital: 'Amrit Heart Care',
    color: '#ef4444',
    note: 'BP management follow-up.',
    has: true
  },
  {
    id: 't3',
    date: 'Mar 15 2026',
    type: 'Eye Checkup',
    icon: '👁️',
    doctor: 'Dr. S. Gupta',
    hospital: 'City Eye Clinic',
    color: '#06b6d4',
    note: 'Vision 6/6. Digital strain noted.',
    has: false
  },
  {
    id: 't4',
    date: 'Feb 22 2026',
    type: 'Neurology',
    icon: '🧠',
    doctor: 'Dr. A. Verma',
    hospital: 'Amrit Neuro Centre',
    color: '#8b5cf6',
    note: 'Migraine – sumatriptan prescribed.',
    has: true
  }
];
```

---

## 7. PAST & UPCOMING APPOINTMENTS

### Past Appointments
```typescript
const pastA = [
  { id: 'p1', doc: 'Dr. R. Mehta', spec: 'Pathology', date: 'Apr 10 2026', emoji: '🧪', color: '#10b981' },
  { id: 'p2', doc: 'Dr. P. Sharma', spec: 'Cardiology', date: 'Mar 28 2026', emoji: '🫀', color: '#ef4444' },
  { id: 'p3', doc: 'Dr. A. Verma', spec: 'Neurology', date: 'Feb 22 2026', emoji: '🧠', color: '#8b5cf6' }
];
```

### Upcoming Appointments
```typescript
const nextA = [
  {
    id: 'n1',
    doc: 'Dr. Priya Sharma',
    spec: 'Cardiology',
    date: 'Apr 15 2026',
    time: '10:00 AM',
    emoji: '👩‍⚕️',
    color: '#10b981',
    status: 'confirmed'
  },
  {
    id: 'n2',
    doc: 'Dr. K. Sinha',
    spec: 'Neurology',
    date: 'Apr 22 2026',
    time: '2:00 PM',
    emoji: '🧠',
    color: '#8b5cf6',
    status: 'scheduled'
  },
  {
    id: 'n3',
    doc: 'Annual Checkup',
    spec: 'Full Screen',
    date: 'Apr 28 2026',
    time: '7:30 AM',
    emoji: '🥼',
    color: '#06b6d4',
    status: 'scheduled'
  }
];
```

---

## 8. AI INSIGHTS ALERTS

```typescript
const aiInsights = [
  {
    icon: '🫀',
    color: '#ef4444',
    bg: 'rgba(239,68,68,.07)',
    title: 'BP Rising',
    desc: 'Systolic elevated 5 days. Reduce sodium.'
  },
  {
    icon: '😴',
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,.07)',
    title: 'Sleep Deficit',
    desc: '~8h deficit this week. Consistent schedule.'
  },
  {
    icon: '🧠',
    color: '#f97316',
    bg: 'rgba(249,115,22,.07)',
    title: 'Migraine Risk',
    desc: 'Weather + sleep: high risk. Sumatriptan.'
  },
  {
    icon: '✅',
    color: '#10b981',
    bg: 'rgba(16,185,129,.07)',
    title: 'SpO₂ Optimal',
    desc: '98% – excellent respiratory health!'
  }
];
```

---

## 9. SVG COMPONENT FUNCTIONS

### FrontBodySVG
- **Params**: `{ parts: BPart[], onHover: (p: BPart, e: React.MouseEvent) => void, onLeave: () => void }`
- **ViewBox**: "0 0 220 510"
- **Size**: 200×464
- **Features**: 
  - Complete anatomical front body view with 15+ muscle groups
  - Interactive hover/click regions with severity-based coloring
  - Gradient defs injected via `<defs>` element
  - Critical pulse ring animation
  - Anatomical details: deltoids, biceps, forearms, quads, shins, etc.

### BackBodySVG
- **Params**: Same as FrontBodySVG
- **ViewBox**: "0 0 220 510"
- **Size**: 200×464
- **Features**:
  - Complete anatomical back body view with 16+ muscle groups
  - Posterior-specific anatomy: trapezius, lats, erector spinae, hamstrings, etc.
  - Same gradient & severity system as front
  - Warning ring animation for warn/moderate conditions
  - Mirror of front view anatomically

---

## 10. HELPER COMPONENTS

### BodyLegend
- **Props**: `{ sel: BPart | null }`
- **Features**: Color legend (4 severity states), animated detail card for selected part
- **Animation**: Uses framer-motion for enter/exit

### ECGLine
- **Props**: `{ color?: string = '#ef4444' }`
- **Features**: Animated ECG waveform SVG line
- **Animation**: mhEcg 2s linear infinite

### CTip (Chart Tooltip)
- **Props**: Chart Tooltip receiver format (active, payload, label)
- **Features**: Styled tooltip for recharts with colored indicators
- **Style**: Match theme CSS variables

### BodyTwinMap
- **Props**: `{ theme: 'light'|'dark', bodyView: 'both'|'front'|'back', selectedId: string|null, onHover, onLeave, onSelect }`
- **Features**: 
  - Dual body panel system (front/back)
  - SVG overlay for interactive regions
  - Severity coloring with mix-blend-mode
  - Background anatomy image from `/anatomy/muscles-front-back.svg`
  - ViewBox: "0 0 700 1256" (front) / "742 0 700 1256" (back)

---

## 11. MAJOR COMPONENT FUNCTIONS

### HealthCard
- **Props**: `{ user: any }`
- **State**: 
  - `live` vitals (auto-updates every 5s)
  - updatedAt timestamp
- **Computed**: 
  - Health score (55-92) based on vitals formula
  - Status strings for BP, HR, sugar, SpO2
- **Vitals Displayed**: BP, HR, Sugar, SpO2
- **Features**: Live pulse animation, active conditions display

### AIInsights
- **Features**: 4 Alert cards in grid layout
- **Colors**: Icon backgrounds match alert severity
- **Animation**: Tap to expand (whileHover scale effects)

### Trends
- **Features**: 3-chart grid row (BP, HR, Sugar)
- **Charts**: LineChart (BP), AreaChart (HR + Sugar)
- **Data Keys**: 
  - BP: Systolic (s), Diastolic (di)
  - HR: Value (v)
  - Sugar: Fasting (f), Post (p)

### OrganExplorer
- **State**: Selected organ tab
- **Features**: 5 organ tabs, animated content panel
- **Grid**: Status/Notes left, Reports right
- **Reports**: Click to view (placeholder)

### Appts
- **Features**: Past (left) + Upcoming (right) columns
- **Animations**: Staggered entrance animations
- **Buttons**: "Done" (past), "Confirmed/Scheduled" + "Join" (upcoming)

### Timeline
- **Features**: Medical history with vertical timeline
- **Elements**: Icon dots, cards with doctor/hospital/date/note
- **Button**: "View" button conditional on `item.has`

---

## 12. MAIN EXPORT: MyHealthModule

### State Variables
- `bodyView`: 'both' | 'front' | 'back'
- `tip`: TipState | null (tooltip data)
- `sel`: BPart | null (selected part)
- `pinned`: BPart | null (permanently selected)
- `sos`: boolean (emergency mode)

### Key Handlers
```typescript
const handleHover = (part: BPart, e: React.MouseEvent) => {
  setTip({ part, x: e.clientX, y: e.clientY });
  setSel(part);
};

const handleLeave = () => {
  setTip(null);
  if (pinned) setSel(pinned);
};

const handleSelect = (part: BPart) => {
  setPinned(cur => cur?.id === part.id ? null : part);
  setSel(part);
};
```

### Layout Structure
1. **Top Bar**: Title, Back/Theme/SOS buttons
2. **Body Map Section**: BodyTwinMap + BodyLegend
3. **Main Grid (2-col)**:
   - Left: HealthCard → AIInsights → Trends
   - Right: OrganExplorer → Appts
4. **Full Width**: Timeline
5. **Floating Tooltip**: Animated CTip on mouse select

### CSS Classes Applied
- `mh-card`: Main card styling
- `mh-lbl`: Section labels
- `mh-vbtn`: View toggle buttons
- `mh-vitalsRow`: 2-column vitals grid
- `mh-tip`: Floating tooltip
- Various animation classes (mhSos, mhEcg, mhWear, etc.)

---

## 13. CRITICAL ANIMATIONS

All animations defined in MH_CSS:
- **mhSos**: Pulse ring (SOS button)
- **mhEcg**: ECG waveform animation
- **mhWear**: Pulse effect on HR
- **mhRing**: Expanding ring for critical regions
- **mhLiveBlink**: Live indicator blink
- **mhNeonGlow**: Health score glow effect
- **mhScanLine**: Top scanline effect
- **mhPulseRing**: General pulse ring

---

## 14. IMPORTS & DEPENDENCIES

```typescript
import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/appStore';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
```

---

## 15. DEPLOYMENT CHECKLIST FOR NEW LAYOUT

✅ **Preserve Data**: All FRONT, BACK, organInfo, medTimeline, pastA, nextA, aiInsights, charts  
✅ **Preserve Logic**: State management, handlers, computed vitals  
✅ **Preserve SVGs**: FrontBodySVG & BackBodySVG complete implementations  
✅ **Preserve Animations**: All keyframes in MH_CSS  
✅ **Preserve Styling**: All --text-primary, --border-color vars, gradient defs  
✅ **Update Layout**: Reorganize grid/flex layout only, NOT component logic  
✅ **Update Styling**: Only change section sizes/positioning  
✅ **Test Interactivity**: Body hover, click-pin, tooltip still work ✨

