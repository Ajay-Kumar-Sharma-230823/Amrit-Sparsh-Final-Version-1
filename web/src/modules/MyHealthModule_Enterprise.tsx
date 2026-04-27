'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/appStore';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

/* ENTERPRISE DASHBOARD CSS */
const MH_CSS = `
@keyframes mhSos { 0%{box-shadow:0 0 0 0 rgba(224,60,60,.8)} 70%{box-shadow:0 0 0 18px rgba(224,60,60,0)} 100%{box-shadow:0 0 0 0 rgba(224,60,60,0)} }
@keyframes mhLiveBlink { 0%,100%{opacity:1} 50%{opacity:.3} }
@keyframes mhNeonGlow { 0%,100%{box-shadow:0 0 20px rgba(99,102,241,.4),0 0 40px rgba(99,102,241,.2),inset 0 0 20px rgba(99,102,241,.1)} 50%{box-shadow:0 0 40px rgba(99,102,241,.6),0 0 80px rgba(99,102,241,.3),inset 0 0 40px rgba(99,102,241,.15)} }
@keyframes mhScanLine { 0%{transform:translateY(-100%)} 100%{transform:translateY(400%)} }

/* HERO PANEL - 45% HEIGHT */
.mh-hero-panel {
  min-height: 45vh;
  background: linear-gradient(135deg, rgba(10,15,35,.95) 0%, rgba(15,25,60,.94) 50%, rgba(8,12,32,.95) 100%);
  border: 1.5px solid rgba(99,102,241,.25);
  border-radius: 40px;
  box-shadow: 0 0 0 1px rgba(99,102,241,.1), 0 80px 240px rgba(0,0,0,.8), 0 0 180px rgba(99,102,241,.1);
  backdrop-filter: blur(40px);
  padding: 48px 56px;
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: 280px 1.4fr 300px;
  gap: 64px;
  align-items: center;
}

.mh-hero-panel::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 50% 0%, rgba(99,102,241,.15) 0%, transparent 65%), radial-gradient(circle at 80% 50%, rgba(6,182,212,.08) 0%, transparent 60%);
  pointer-events: none;
}

.mh-hero-scanline {
  position: absolute;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(99,102,241,.5), transparent);
  animation: mhScanLine 8s linear infinite;
  pointer-events: none;
}

.mh-hero-profile {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.mh-profile-avatar {
  width: 140px;
  height: 140px;
  border-radius: 28px;
  overflow: hidden;
  border: 2.5px solid rgba(99,102,241,.35);
  box-shadow: 0 0 40px rgba(99,102,241,.25), 0 0 20px rgba(99,102,241,.15);
  background: linear-gradient(135deg, rgba(99,102,241,.1), rgba(99,102,241,.05));
}

.mh-profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mh-profile-name {
  font-size: 24px;
  font-weight: 950;
  color: var(--text-primary);
  font-family: Space Grotesk, sans-serif;
  letter-spacing: -.02em;
}

.mh-profile-meta {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  color: var(--text-muted);
}

.mh-hero-vitals {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  padding: 40px;
  border-radius: 32px;
  background: linear-gradient(145deg, rgba(99,102,241,.08) 0%, rgba(6,182,212,.05) 50%, rgba(99,102,241,.04) 100%);
  border: 1px solid rgba(99,102,241,.2);
  box-shadow: 0 0 60px rgba(99,102,241,.1), inset 0 0 30px rgba(99,102,241,.05);
}

.mh-vital-display {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 24px;
  border-radius: 24px;
  background: rgba(255,255,255,.04);
  border: 1px solid rgba(99,102,241,.15);
  backdrop-filter: blur(10px);
}

.mh-vital-label {
  font-size: 12px;
  font-weight: 900;
  letter-spacing: .15em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.mh-vital-number {
  font-size: 56px;
  font-weight: 950;
  color: var(--text-primary);
  font-family: Space Grotesk, sans-serif;
  letter-spacing: -.03em;
  line-height: 1;
}

.mh-vital-unit {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-muted);
}

.mh-vital-status {
  font-size: 11px;
  font-weight: 800;
  padding: 6px 14px;
  border-radius: 20px;
  width: fit-content;
}

.mh-hero-status {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 32px;
  border-radius: 32px;
  background: linear-gradient(145deg, rgba(139,92,246,.12) 0%, rgba(99,102,241,.08) 50%, rgba(6,182,212,.06) 100%);
  border: 1.5px solid rgba(139,92,246,.25);
  box-shadow: 0 0 40px rgba(139,92,246,.15), inset 0 0 20px rgba(139,92,246,.1);
}

.mh-score-label {
  font-size: 11px;
  font-weight: 900;
  letter-spacing: .14em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 8px;
  text-align: center;
}

.mh-score-number {
  font-size: 72px;
  font-weight: 950;
  background: linear-gradient(135deg, #06b6d4 0%, #8b5cf6 50%, #06b6d4 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-family: Space Grotesk, sans-serif;
  letter-spacing: -.03em;
  animation: mhNeonGlow 3s ease-in-out infinite;
  text-align: center;
}

.mh-conditions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mh-condition-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 16px;
  background: rgba(255,255,255,.05);
  border: 1px solid rgba(255,255,255,.1);
}

.mh-condition-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.mh-condition-text {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-primary);
}

.mh-live-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 9999px;
  background: linear-gradient(135deg, rgba(16,185,129,.15), rgba(16,185,129,.08));
  border: 1px solid rgba(16,185,129,.3);
  width: fit-content;
  margin-top: auto;
}

.mh-live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 10px #10b981, 0 0 20px rgba(16,185,129,.5);
  animation: mhLiveBlink 1.5s ease-in-out infinite;
}

.mh-live-text {
  font-size: 10px;
  font-weight: 900;
  letter-spacing: .12em;
  color: #10b981;
}

/* SECTION HEADERS */
.mh-section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 28px;
}

.mh-section-icon {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  background: rgba(99,102,241,.15);
  border: 1px solid rgba(99,102,241,.25);
}

.mh-section-title {
  font-size: 20px;
  font-weight: 950;
  color: var(--text-primary);
  font-family: Space Grotesk, sans-serif;
}

.mh-section-subtitle {
  font-size: 12px;
  color: var(--text-muted);
  margin-left: auto;
}

/* AI INSIGHTS PANEL */
.mh-ai-insights-panel {
  width: 100%;
  padding: 48px;
  border-radius: 36px;
  background: linear-gradient(145deg, rgba(99,102,241,.1) 0%, rgba(139,92,246,.08) 50%, rgba(99,102,241,.06) 100%);
  border: 1px solid rgba(99,102,241,.2);
  box-shadow: 0 0 60px rgba(99,102,241,.1), inset 0 0 30px rgba(99,102,241,.05);
}

.mh-ai-alerts-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.mh-ai-alert-card {
  padding: 32px;
  border-radius: 24px;
  background: rgba(255,255,255,.05);
  border: 1.5px solid rgba(255,255,255,.1);
  backdrop-filter: blur(10px);
  min-height: 180px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  cursor: pointer;
  transition: all .24s ease;
  position: relative;
  overflow: hidden;
}

.mh-ai-alert-card:hover {
  background: rgba(255,255,255,.08);
  border-color: rgba(255,255,255,.2);
  transform: translateY(-4px);
  box-shadow: 0 20px 60px rgba(0,0,0,.3);
}

.mh-alert-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  border: 1px solid rgba(255,255,255,.15);
  background: rgba(255,255,255,.05);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.mh-alert-title {
  font-size: 15px;
  font-weight: 850;
  color: var(--text-primary);
}

.mh-alert-body {
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.6;
}

/* CHART PANELS */
.mh-chart-panel {
  padding: 40px;
  border-radius: 32px;
  background: linear-gradient(145deg, rgba(255,255,255,.05) 0%, rgba(255,255,255,.015) 100%);
  border: 1px solid rgba(255,255,255,.08);
  box-shadow: 0 0 60px rgba(0,0,0,.3);
  min-height: 380px;
  display: flex;
  flex-direction: column;
}

.mh-chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255,255,255,.08);
}

.mh-chart-title {
  font-size: 16px;
  font-weight: 850;
  color: var(--text-primary);
}

.mh-chart-number {
  font-size: 32px;
  font-weight: 950;
  color: var(--text-primary);
  font-family: Space Grotesk, sans-serif;
}

.mh-chart-content {
  flex: 1;
  display: flex;
  align-items: flex-end;
}

/* BODY SECTION */
.mh-body-section {
  width: 100%;
  padding: 48px;
  border-radius: 36px;
  background: linear-gradient(145deg, rgba(255,255,255,.05) 0%, rgba(255,255,255,.015) 100%);
  border: 1px solid rgba(255,255,255,.08);
  box-shadow: 0 0 60px rgba(0,0,0,.3);
}

/* ORGAN PANEL */
.mh-organ-panel {
  width: 100%;
  padding: 40px;
  border-radius: 32px;
  background: linear-gradient(145deg, rgba(139,92,246,.1) 0%, rgba(99,102,241,.08) 50%, rgba(139,92,246,.06) 100%);
  border: 1px solid rgba(139,92,246,.2);
  box-shadow: 0 0 60px rgba(139,92,246,.1);
}

.mh-organ-tabs {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 32px;
}

.mh-organ-tab {
  padding: 12px 24px;
  border-radius: 20px;
  border: 1.5px solid rgba(255,255,255,.1);
  background: rgba(255,255,255,.05);
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  transition: all .22s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.mh-organ-tab:hover {
  border-color: rgba(255,255,255,.2);
  background: rgba(255,255,255,.1);
}

.mh-organ-tab.active {
  background: linear-gradient(135deg, #8b5cf6, #6366f1);
  border-color: #8b5cf6;
  color: white;
  box-shadow: 0 0 24px rgba(139,92,246,.4), 0 0 60px rgba(139,92,246,.2);
  transform: scale(1.08);
}

.mh-organ-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  min-height: 300px;
}

.mh-organ-info-block {
  padding: 20px 24px;
  border-radius: 18px;
  background: rgba(255,255,255,.05);
  border: 1px solid rgba(255,255,255,.1);
}

.mh-organ-info-label {
  font-size: 11px;
  font-weight: 900;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.mh-organ-info-text {
  font-size: 13px;
  color: var(--text-primary);
  line-height: 1.6;
}

.mh-report-item {
  padding: 18px;
  border-radius: 16px;
  background: rgba(255,255,255,.05);
  border: 1px solid rgba(255,255,255,.1);
  cursor: pointer;
  transition: all .2s ease;
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 80px;
}

.mh-report-item:hover {
  background: rgba(255,255,255,.1);
  border-color: rgba(255,255,255,.2);
  transform: translateX(4px);
}

.mh-report-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  flex-shrink: 0;
}

.mh-report-title {
  font-size: 13px;
  font-weight: 850;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.mh-report-meta {
  font-size: 11px;
  color: var(--text-muted);
}

/* APPOINTMENTS */
.mh-appointments-container {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.mh-appt-section {
  padding: 40px;
  border-radius: 32px;
  background: linear-gradient(145deg, rgba(255,255,255,.05) 0%, rgba(255,255,255,.015) 100%);
  border: 1px solid rgba(255,255,255,.08);
  box-shadow: 0 0 60px rgba(0,0,0,.3);
}

.mh-appt-section-title {
  font-size: 14px;
  font-weight: 900;
  letter-spacing: .1em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255,255,255,.08);
}

.mh-appt-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.mh-appt-card {
  padding: 24px;
  border-radius: 20px;
  background: rgba(255,255,255,.05);
  border: 1.5px solid rgba(255,255,255,.1);
  cursor: pointer;
  transition: all .24s ease;
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 100px;
  position: relative;
}

.mh-appt-card:hover {
  background: rgba(255,255,255,.08);
  border-color: rgba(255,255,255,.2);
  transform: translateY(-3px);
  box-shadow: 0 20px 60px rgba(0,0,0,.3);
}

.mh-appt-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  flex-shrink: 0;
  border: 1px solid rgba(255,255,255,.15);
}

.mh-appt-doctor {
  font-size: 14px;
  font-weight: 850;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.mh-appt-info {
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.5;
}

.mh-appt-btn {
  font-size: 11px;
  font-weight: 800;
  padding: 8px 14px;
  border-radius: 8px;
  background: linear-gradient(135deg, #06b6d4, #0284c7);
  color: white;
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(6,182,212,.3);
  transition: all .2s ease;
}

.mh-appt-btn:hover {
  transform: scale(1.05);
}

/* TIMELINE */
.mh-timeline-section {
  width: 100%;
  padding: 40px;
  border-radius: 32px;
  background: linear-gradient(145deg, rgba(255,255,255,.05) 0%, rgba(255,255,255,.015) 100%);
  border: 1px solid rgba(255,255,255,.08);
  box-shadow: 0 0 60px rgba(0,0,0,.3);
}

.mh-timeline {
  position: relative;
  padding-left: 40px;
}

.mh-timeline::before {
  content: '';
  position: absolute;
  left: 12px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: linear-gradient(180deg, rgba(99,102,241,.6) 0%, rgba(99,102,241,.3) 50%, rgba(99,102,241,.1) 100%);
}

.mh-timeline-item {
  display: flex;
  gap: 20px;
  margin-bottom: 28px;
  position: relative;
}

.mh-timeline-dot {
  position: absolute;
  left: -32px;
  top: 0;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 3px solid var(--border-color);
  background: linear-gradient(135deg, rgba(99,102,241,.1), rgba(99,102,241,.05));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
  box-shadow: 0 0 20px rgba(99,102,241,.2);
}

.mh-timeline-card {
  flex: 1;
  padding: 28px;
  border-radius: 20px;
  background: rgba(255,255,255,.05);
  border: 1.5px solid rgba(255,255,255,.1);
  cursor: pointer;
  transition: all .24s ease;
  min-height: 140px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mh-timeline-card:hover {
  background: rgba(255,255,255,.08);
  border-color: rgba(255,255,255,.2);
  transform: translateX(8px);
  box-shadow: 0 20px 60px rgba(0,0,0,.3);
}

.mh-timeline-type {
  font-size: 14px;
  font-weight: 900;
  color: var(--text-primary);
}

.mh-timeline-date {
  font-size: 11px;
  font-weight: 700;
  color: var(--text-muted);
}

.mh-timeline-doctor {
  font-size: 12px;
  color: var(--text-primary);
  font-weight: 700;
}

.mh-timeline-hospital {
  font-size: 11px;
  color: var(--text-muted);
}

.mh-timeline-note {
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.6;
  margin-top: 8px;
}

@media (max-width: 1400px) {
  .mh-hero-panel { grid-template-columns: 1fr; gap: 32px; min-height: auto; }
  .mh-ai-alerts-grid { grid-template-columns: 1fr; }
  .mh-appointments-container { grid-template-columns: 1fr; }
}

@media (max-width: 768px) {
  .mh-hero-panel { padding: 24px; }
  .mh-hero-vitals { grid-template-columns: 1fr; }
}
`;

/* DATA & TYPES */
type Sev = 'healthy' | 'warn' | 'moderate' | 'critical';
interface BPart { id: string; label: string; condition: string; sev: Sev; report: string; organKey?: string }
interface TipState { part: BPart; x: number; y: number }

const SEV_COLOR: Record<Sev, string> = { healthy: '#B0BCCB', warn: '#D4A020', moderate: '#D07020', critical: '#C83030' };

const FRONT: BPart[] = [
  { id: 'head', label: 'Head', condition: 'Migraine Detected', sev: 'moderate', report: 'MRI Brain – Feb 2026', organKey: 'Head' },
  { id: 'chest', label: 'Chest / Heart', condition: 'Hypertension – High BP', sev: 'critical', report: 'ECG – Mar 2026', organKey: 'Heart' },
  { id: 'abs', label: 'Abdomen', condition: 'Healthy', sev: 'healthy', report: 'Liver enzymes normal' },
  { id: 'l-quad', label: 'L Quadriceps', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
  { id: 'r-quad', label: 'R Quadriceps', condition: 'Healthy', sev: 'healthy', report: 'No issues' },
];

const organInfo: Record<string, any> = {
  Heart: { icon: '🫀', status: 'Critical – Hypertension', sc: '#ef4444', notes: 'BP 125–132/80–84. Amlodipine 5mg.', history: 'Dx Jan 2025.', reports: [{ t: 'ECG', d: 'Mar 28 2026', tag: 'Cardiology' }, { t: 'Echo', d: 'Jan 15 2026', tag: 'Cardiology' }] },
  Head: { icon: '🧠', status: 'Moderate – Migraine', sc: '#f97316', notes: '2–3×/month. Sumatriptan 50mg.', history: 'Since 2022. EEG normal.', reports: [{ t: 'MRI Brain', d: 'Feb 5 2026', tag: 'Neurology' }] },
};

const medTimeline = [
  { id: 't1', date: 'Apr 10 2026', type: 'Blood Test', icon: '🧬', doctor: 'Dr. R. Mehta', hospital: 'Amrit Sparsh Lab', color: '#10b981', note: 'CBC + Lipid – All normal.', has: true },
  { id: 't2', date: 'Mar 28 2026', type: 'Cardiology', icon: '🫀', doctor: 'Dr. Priya Sharma', hospital: 'Amrit Heart Care', color: '#ef4444', note: 'BP management follow-up.', has: true },
];

const nextA = [
  { id: 'n1', doc: 'Dr. Priya Sharma', spec: 'Cardiology', date: 'Apr 15 2026', time: '10:00 AM', emoji: '👨‍⚕️', color: '#10b981', status: 'confirmed' },
  { id: 'n2', doc: 'Dr. K. Sinha', spec: 'Neurology', date: 'Apr 22 2026', time: '2:00 PM', emoji: '🧠', color: '#8b5cf6', status: 'scheduled' },
];

const bpData = [{ d: 'Apr 8', s: 118, di: 75 }, { d: 'Apr 9', s: 120, di: 76 }, { d: 'Apr 10', s: 124, di: 79 }, { d: 'Apr 11', s: 128, di: 82 }];
const hrData = [{ d: '6am', v: 66 }, { d: '12pm', v: 82 }, { d: '6pm', v: 71 }];

const aiInsights = [
  { icon: '🫀', color: '#ef4444', title: 'BP Rising', desc: 'Systolic elevated 5 days. Reduce sodium.' },
  { icon: '😴', color: '#8b5cf6', title: 'Sleep Deficit', desc: '~8h deficit this week. Consistent schedule.' },
  { icon: '🧠', color: '#f97316', title: 'Migraine Risk', desc: 'Weather + sleep: high risk.' },
  { icon: '✅', color: '#10b981', title: 'SpO₂ Optimal', desc: '98% – excellent respiratory health!' },
];

/* CHART TOOLTIP */
const CTip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 10, padding: '8px 11px' }}>
    {payload.map((p: any) => <div key={p.name} style={{ fontSize: 11, fontWeight: 700, color: p.color }}>{p.name}: {p.value}</div>)}
  </div>;
};

/* HERO PANEL */
function HeroPanel({ user, live, score, vitals }: any) {
  return (
    <div className="mh-hero-panel">
      <div className="mh-hero-scanline" />

      <div className="mh-hero-profile">
        <div className="mh-profile-avatar">
          <img src="/founder.jpeg" alt="Profile" onError={e => { (e.target as any).style.display = 'none'; }} />
        </div>
        <div>
          <div className="mh-profile-name">{user?.name || 'Ajay Kumar'}</div>
          <div className="mh-profile-meta">Age: {user?.age || '32 yrs'}</div>
          <div className="mh-profile-meta">Blood: {user?.bloodGroup || 'O+'}</div>
        </div>
      </div>

      <div className="mh-hero-vitals">
        {vitals.slice(0, 4).map((v: any) => (
          <div key={v.id} className="mh-vital-display">
            <div className="mh-vital-label">{v.label}</div>
            <motion.div style={{ fontSize: '56px', fontWeight: 950, color: 'var(--text-primary)' }} key={v.value} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              {v.value} <span className="mh-vital-unit">{v.unit}</span>
            </motion.div>
            <div className="mh-vital-status" style={{ background: `${v.sc}14`, borderColor: `${v.sc}32`, color: v.sc, border: '1px solid' }}>
              {v.status}
            </div>
          </div>
        ))}
      </div>

      <div className="mh-hero-status">
        <div style={{ textAlign: 'center' }}>
          <div className="mh-score-label">AI Health Score</div>
          <motion.div className="mh-score-number" key={score} initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
            {score}
          </motion.div>
        </div>

        <div className="mh-conditions">
          {(user?.diseases || ['Hypertension', 'Migraine']).map((d: string, i: number) => {
            const dc = ['#ef4444', '#f97316', '#8b5cf6', '#06b6d4'];
            const c = dc[i % dc.length];
            return (
              <div key={d} className="mh-condition-item">
                <div className="mh-condition-dot" style={{ background: c }} />
                <div className="mh-condition-text">{d}</div>
              </div>
            );
          })}
        </div>

        <div className="mh-live-indicator">
          <div className="mh-live-dot" />
          <div className="mh-live-text">LIVE</div>
        </div>
      </div>
    </div>
  );
}

/* AI INSIGHTS PANEL */
function AIInsightsPanel() {
  return (
    <div className="mh-ai-insights-panel">
      <div className="mh-section-header">
        <div className="mh-section-icon">🤖</div>
        <div>
          <div className="mh-section-title">AI Health Intelligence</div>
          <div className="mh-section-subtitle">Real-time analysis & predictions</div>
        </div>
      </div>

      <div className="mh-ai-alerts-grid">
        {aiInsights.map((ins, i) => (
          <motion.div key={i} whileHover={{ y: -8 }} className="mh-ai-alert-card">
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div className="mh-alert-icon" style={{ background: `${ins.color}14`, borderColor: `${ins.color}24` }}>{ins.icon}</div>
              <div style={{ flex: 1 }}>
                <div className="mh-alert-title" style={{ color: ins.color }}>{ins.title}</div>
                <div className="mh-alert-body">{ins.desc}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* TRENDS PANEL */
function HealthTrendsPanel() {
  return (
    <div>
      <div className="mh-section-header" style={{ marginBottom: 32 }}>
        <div className="mh-section-icon">📈</div>
        <div>
          <div className="mh-section-title">Health Trends & Analytics</div>
          <div className="mh-section-subtitle">7-day comprehensive monitoring</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {[
          { title: 'Blood Pressure', val: '128/82', unit: 'mmHg', color: '#ef4444', data: bpData, keys: [{ k: 's', n: 'Systolic', c: '#ef4444' }], dom: [60, 145] },
          { title: 'Heart Rate', val: '78', unit: 'BPM', color: '#f43f5e', data: hrData, keys: [{ k: 'v', n: 'BPM', c: '#f43f5e' }], dom: [55, 95] },
        ].map((ch) => (
          <motion.div key={ch.title} className="mh-chart-panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mh-chart-header">
              <div className="mh-chart-title">{ch.title}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <motion.div className="mh-chart-number" key={ch.val}>{ch.val}</motion.div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{ch.unit}</div>
              </div>
            </div>
            <div className="mh-chart-content">
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={ch.data as any} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)" />
                  <XAxis dataKey="d" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                  <YAxis tick={{ fontSize: 12, fill: 'var(--text-muted)' }} domain={ch.dom} />
                  <Tooltip content={<CTip />} />
                  {ch.keys.map(k => <Line key={k.k} type="monotone" dataKey={k.k} stroke={k.c} strokeWidth={3} />)}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ORGAN EXPLORER */
function OrganExplorerPanel() {
  const [sel, setSel] = useState('Heart');
  const organs = Object.keys(organInfo);
  const d = organInfo[sel];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="mh-section-header" style={{ marginBottom: 28 }}>
        <div className="mh-section-icon">🔬</div>
        <div>
          <div className="mh-section-title">Organ-wise Analysis</div>
          <div className="mh-section-subtitle">Detailed organ health reports</div>
        </div>
      </div>

      <div className="mh-organ-panel">
        <div className="mh-organ-tabs">
          {organs.map(o => (
            <motion.button key={o} whileHover={{ scale: 1.08 }} onClick={() => setSel(o)}
              className={`mh-organ-tab ${o === sel ? 'active' : ''}`}
              style={{ background: o === sel ? `linear-gradient(135deg, ${organInfo[o].sc}, ${organInfo[o].sc}99)` : undefined }}>
              {organInfo[o].icon} {o}
            </motion.button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={sel} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mh-organ-content">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="mh-organ-info-block">
                  <div className="mh-organ-info-label">Status</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 12, height: 12, borderRadius: '50%', background: d.sc }} />
                    <div style={{ fontSize: 15, fontWeight: 850, color: d.sc }}>{d.status}</div>
                  </div>
                </div>
                <div className="mh-organ-info-block">
                  <div className="mh-organ-info-label">Doctor Notes</div>
                  <div className="mh-organ-info-text">{d.notes}</div>
                </div>
                <div className="mh-organ-info-block">
                  <div className="mh-organ-info-label">History</div>
                  <div className="mh-organ-info-text">{d.history}</div>
                </div>
              </div>

              <div>
                <div className="mh-organ-info-label">Recent Reports</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {d.reports.map((r: any) => (
                    <motion.div key={r.t} whileHover={{ x: 6 }} className="mh-report-item">
                      <div className="mh-report-icon" style={{ background: `${d.sc}14` }}>{d.icon}</div>
                      <div className="mh-report-details" style={{ flex: 1 }}>
                        <div className="mh-report-title">{r.t}</div>
                        <div className="mh-report-meta">{r.tag} • {r.d}</div>
                      </div>
                      <motion.button whileHover={{ scale: 1.1 }} style={{ padding: '10px 16px', borderRadius: 12, background: `${d.sc}14`, color: d.sc, border: 'none', fontWeight: 800, cursor: 'pointer' }}>
                        View
                      </motion.button>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* APPOINTMENTS */
function AppointmentsPanel() {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="mh-section-header" style={{ marginBottom: 28 }}>
        <div className="mh-section-icon">📅</div>
        <div>
          <div className="mh-section-title">Doctor Appointments</div>
          <div className="mh-section-subtitle">Upcoming schedule</div>
        </div>
      </div>

      <div className="mh-appointments-container">
        <div className="mh-appt-section">
          <div className="mh-appt-section-title">Upcoming</div>
          <div className="mh-appt-list">
            {nextA.map((a) => (
              <motion.div key={a.id} whileHover={{ y: -2 }} className="mh-appt-card">
                <div className="mh-appt-icon" style={{ background: `${a.color}14`, color: a.color }}>{a.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div className="mh-appt-doctor">{a.doc}</div>
                  <div className="mh-appt-info">{a.spec} • {a.date} • {a.time}</div>
                </div>
                <motion.button className="mh-appt-btn" whileHover={{ scale: 1.05 }}>Join</motion.button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* TIMELINE */
function MedicalTimelinePanel() {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="mh-section-header" style={{ marginBottom: 28 }}>
        <div className="mh-section-icon">📋</div>
        <div>
          <div className="mh-section-title">Medical History</div>
          <div className="mh-section-subtitle">Complete health timeline</div>
        </div>
      </div>

      <div className="mh-timeline-section">
        <div className="mh-timeline">
          {medTimeline.map((item) => (
            <motion.div key={item.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="mh-timeline-item">
              <div className="mh-timeline-dot" style={{ background: `${item.color}18`, borderColor: item.color, color: item.color }}>
                {item.icon}
              </div>
              <motion.div className="mh-timeline-card" whileHover={{ x: 8 }}>
                <div>
                  <div className="mh-timeline-type">{item.type}</div>
                  <div className="mh-timeline-doctor">{item.doctor}</div>
                  <div className="mh-timeline-hospital">{item.hospital}</div>
                  <div className="mh-timeline-date">{item.date}</div>
                </div>
                <div className="mh-timeline-note">{item.note}</div>
                {item.has && <motion.button whileHover={{ scale: 1.05 }} style={{ marginTop: 12, padding: '10px 16px', borderRadius: 10, background: `${item.color}14`, color: item.color, border: 'none', fontWeight: 800, cursor: 'pointer' }}>
                  📄 View Report
                </motion.button>}
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/* MAIN EXPORT */
export default function MyHealthModule() {
  const router = useRouter();
  const { user, theme, setTheme } = useAppStore();
  const [sos, setSos] = useState(false);

  const baseVitals = useMemo(() => ({ bp: { s: 128, d: 82 }, hr: 78, sugar: 95, spo2: 98 }), []);
  const [live, setLive] = useState(baseVitals);

  useEffect(() => {
    const t = setInterval(() => {
      setLive((v) => ({
        bp: { s: Math.max(108, Math.min(150, v.bp.s + (Math.random() < 0.6 ? 1 : -1))), d: Math.max(66, Math.min(100, v.bp.d + (Math.random() < 0.55 ? 1 : -1))) },
        hr: Math.max(52, Math.min(120, v.hr + (Math.random() < 0.6 ? 1 : -1))),
        sugar: Math.max(70, Math.min(180, v.sugar + (Math.random() < 0.55 ? 1 : -1))),
        spo2: Math.max(92, Math.min(100, v.spo2 + (Math.random() < 0.7 ? 1 : -1))),
      }));
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const score = 85;
  const vitals = [
    { id: 'bp', label: 'Blood Pressure', value: `${live.bp.s}/${live.bp.d}`, unit: 'mmHg', color: '#ef4444', status: 'Elevated', sc: '#f97316' },
    { id: 'hr', label: 'Heart Rate', value: `${live.hr}`, unit: 'bpm', color: '#f43f5e', status: 'Normal', sc: '#10b981' },
    { id: 'sugar', label: 'Blood Sugar', value: `${live.sugar}`, unit: 'mg/dL', color: '#f97316', status: 'Normal', sc: '#10b981' },
    { id: 'spo2', label: 'SpO₂', value: `${live.spo2}`, unit: '%', color: '#06b6d4', status: 'Excellent', sc: '#10b981' },
  ];

  return (
    <>
      <style>{MH_CSS}</style>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ background: 'linear-gradient(135deg, rgba(6,10,30,.98) 0%, rgba(10,18,50,.97) 50%, rgba(5,8,25,.98) 100%)', minHeight: '100vh', padding: 32, display: 'flex', flexDirection: 'column', gap: 32 }}>

        {/* TOP BAR */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ fontSize: 32, fontWeight: 950, color: 'var(--text-primary)', fontFamily: 'Space Grotesk,sans-serif', lineHeight: 1 }}>Amrit Sparsh Health</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>Enterprise AI-Powered Health Dashboard</div>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <motion.button whileHover={{ scale: 1.05 }} onClick={() => router.back()}
              style={{ padding: '12px 20px', borderRadius: 24, border: '1.5px solid rgba(99,102,241,.3)', background: 'rgba(99,102,241,.08)', color: 'var(--text-primary)', fontWeight: 900, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
              ← Back
            </motion.button>
            <motion.button whileHover={{ scale: 1.05 }} onClick={() => setSos(p => !p)}
              style={{ padding: '12px 20px', borderRadius: 24, border: 'none', background: sos ? 'rgba(239,68,68,.95)' : 'linear-gradient(135deg,#ef4444,#b91c1c)', color: 'white', fontWeight: 950, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, animation: sos ? 'mhSos 1.8s infinite' : 'none' }}>
              🆘 SOS
            </motion.button>
          </div>
        </div>

        {/* HERO PANEL */}
        <HeroPanel user={user} live={live} score={score} vitals={vitals} />

        {/* AI INSIGHTS */}
        <AIInsightsPanel />

        {/* HEALTH TRENDS */}
        <HealthTrendsPanel />

        {/* ORGAN EXPLORER */}
        <OrganExplorerPanel />

        {/* APPOINTMENTS */}
        <AppointmentsPanel />

        {/* TIMELINE */}
        <MedicalTimelinePanel />
      </motion.div>
    </>
  );
}
