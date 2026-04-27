'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/appStore';
import {
  Activity,
  BarChart3,
  Brain,
  CheckCircle2,
  ClipboardList,
  Eye,
  FileText,
  FlaskConical,
  HeartPulse,
  Hospital,
  Moon,
  ShieldCheck,
  Siren,
  Stethoscope,
  Video,
  Wind,
  type LucideIcon,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';


/* AI HEALTHCARE COMMAND CENTER CSS */
const MH_CSS = `
@keyframes aiPulse { 0%,100%{transform:scale(1);opacity:0.8} 50%{transform:scale(1.05);opacity:1} }
@keyframes aiGlow { 0%,100%{box-shadow:0 0 30px rgba(59,130,246,.4),0 0 60px rgba(59,130,246,.2),inset 0 0 30px rgba(59,130,246,.1)} 50%{box-shadow:0 0 60px rgba(59,130,246,.6),0 0 120px rgba(59,130,246,.3),inset 0 0 60px rgba(59,130,246,.15)} }
@keyframes aiScan { 0%{transform:translateY(-100%)} 100%{transform:translateY(400%)} }
@keyframes aiLive { 0%,100%{opacity:1} 50%{opacity:.3} }
@keyframes aiHeartbeat { 0%,100%{transform:scale(1)} 50%{transform:scale(1.1)} }
@keyframes aiNumber { 0%{transform:scale(1)} 50%{transform:scale(1.02)} 100%{transform:scale(1)} }
@keyframes aiAlert { 0%,100%{border-color:rgba(239,68,68,.3)} 50%{border-color:rgba(239,68,68,.8)} }
@keyframes aiWarning { 0%,100%{border-color:rgba(245,158,11,.3)} 50%{border-color:rgba(245,158,11,.8)} }
@keyframes aiSuccess { 0%,100%{border-color:rgba(16,185,129,.3)} 50%{border-color:rgba(16,185,129,.8)} }

/* ===== AI HEALTHCARE COMMAND CENTER ===== */
.ai-container {
  width:100%;
  display:flex;
  flex-direction:column;
  gap:40px;
  padding:40px;
  background:linear-gradient(135deg, 
    rgba(3,7,30,.98) 0%, 
    rgba(7,14,45,.97) 50%, 
    rgba(2,5,25,.98) 100%
  );
  min-height:100vh;
  position:relative;
  overflow-x:hidden;
}

.ai-container::before {
  content:'';position:absolute;inset:0;
  background: 
    radial-gradient(circle at 15% 15%, rgba(59,130,246,.12) 0%, transparent 50%),
    radial-gradient(circle at 85% 85%, rgba(16,185,129,.08) 0%, transparent 50%),
    radial-gradient(circle at 50% 50%, rgba(139,92,246,.06) 0%, transparent 70%);
  pointer-events:none;
}

/* UNIFIED HERO COMMAND PANEL */
.ai-hero-panel {
  width:100%;
  min-height:45vh;
  background:linear-gradient(135deg, 
    rgba(15,23,42,.95) 0%, 
    rgba(30,41,59,.94) 50%, 
    rgba(15,23,42,.95) 100%
  );
  border:1px solid rgba(59,130,246,.3);
  border-radius:24px;
  box-shadow:
    0 0 0 1px rgba(59,130,246,.1),
    0 100px 300px rgba(0,0,0,.8),
    0 0 200px rgba(59,130,246,.15),
    inset 0 1px 0 rgba(255,255,255,.05);
  backdrop-filter:blur(60px);
  padding:60px 80px;
  position:relative;
  overflow:hidden;
  display:grid;
  grid-template-columns:280px 1fr 320px;
  gap:80px;
  align-items:center;
}

.ai-hero-panel::before {
  content:'';position:absolute;inset:0;
  background:
    linear-gradient(135deg, rgba(59,130,246,.05) 0%, transparent 40%),
    linear-gradient(225deg, rgba(16,185,129,.03) 0%, transparent 40%);
  pointer-events:none;
}

.ai-scan-line {
  position:absolute;left:0;right:0;height:2px;
  background:linear-gradient(90deg, 
    transparent, 
    rgba(59,130,246,.8), 
    rgba(16,185,129,.6), 
    transparent
  );
  animation:aiScan 8s linear infinite;
  pointer-events:none;
}

.ai-top-line {
  position:absolute;left:0;top:0;right:0;height:3px;
  background: linear-gradient(90deg,
    rgba(59,130,246,0),
    rgba(59,130,246,.9),
    rgba(16,185,129,.8),
    rgba(59,130,246,0)
  );
  border-radius:24px 24px 0 0;
}

/* PROFILE SECTION - LEFT */
.ai-profile-section {
  position:relative;z-index:2;
  display:flex;flex-direction:column;gap:32px;
}

.ai-profile-avatar {
  width:140px;height:140px;
  border-radius:20px;
  overflow:hidden;
  border:2px solid rgba(59,130,246,.4);
  box-shadow:0 0 40px rgba(59,130,246,.3),
            0 0 20px rgba(59,130,246,.2);
  background:linear-gradient(135deg, rgba(59,130,246,.15), rgba(59,130,246,.08));
  transition:all .3s ease;
  position:relative;
}

.ai-profile-avatar::before {
  content:'';position:absolute;inset:0;
  background:radial-gradient(circle at 50% 50%, rgba(59,130,246,.2), transparent 70%);
  pointer-events:none;
}

.ai-profile-avatar:hover {
  transform:scale(1.05);
  box-shadow:0 0 60px rgba(59,130,246,.4),
            0 0 30px rgba(59,130,246,.25);
}

.ai-profile-avatar img {
  width:100%;height:100%;object-fit:cover;
}

.ai-profile-info {
  display:flex;flex-direction:column;gap:16px;
}

.ai-profile-name {
  font-size:26px;font-weight:900;
  color:var(--text-primary);
  font-family:system-ui,-apple-system,sans-serif;
  letter-spacing:-.01em;
  line-height:1.2;
}

.ai-profile-meta {
  display:flex;flex-direction:column;gap:10px;
  font-size:14px;
  color:var(--text-muted);
}

.ai-profile-meta span { 
  font-weight:600;
  color:var(--text-secondary);
}

/* VITALS SECTION - CENTER (HUGE NUMBERS) */
.ai-vitals-section {
  position:relative;z-index:2;
  display:grid;grid-template-columns:1fr 1fr;gap:40px;
  padding:50px;
  border-radius:20px;
  background:linear-gradient(145deg, 
    rgba(59,130,246,.08) 0%,
    rgba(16,185,129,.05) 50%,
    rgba(59,130,246,.04) 100%);
  border:1px solid rgba(59,130,246,.2);
  box-shadow:0 0 40px rgba(59,130,246,.1),
            inset 0 0 20px rgba(59,130,246,.05);
}

.ai-vital-item {
  display:flex;flex-direction:column;gap:20px;
  padding:30px 25px;
  border-radius:16px;
  background:rgba(255,255,255,.04);
  border:1px solid rgba(255,255,255,.08);
  backdrop-filter:blur(10px);
  min-height:160px;
  transition:all .3s ease;
  position:relative;
  overflow:hidden;
}

.ai-vital-item::before {
  content:'';position:absolute;inset:0;
  background:radial-gradient(circle at 0% 0%, rgba(59,130,246,.08), transparent 50%);
  opacity:0;
  transition:opacity .3s ease;
}

.ai-vital-item:hover::before {
  opacity:1;
}

.ai-vital-item:hover {
  background:rgba(255,255,255,.06);
  border-color:rgba(59,130,246,.2);
  transform:translateY(-4px);
  box-shadow:0 20px 60px rgba(0,0,0,.4);
}

.ai-vital-label {
  font-size:12px;
  font-weight:800;
  letter-spacing:.1em;
  text-transform:uppercase;
  color:var(--text-muted);
  margin-bottom:8px;
}

.ai-vital-value {
  font-size:56px;
  font-weight:900;
  color:var(--text-primary);
  font-family:system-ui,-apple-system,sans-serif;
  letter-spacing:-.02em;
  line-height:1;
  display:flex;align-items:baseline;gap:8px;
  animation:aiNumber 2s ease-in-out infinite;
}

.ai-vital-unit {
  font-size:18px;
  font-weight:600;
  color:var(--text-muted);
}

.ai-vital-status {
  font-size:11px;
  font-weight:700;
  padding:8px 16px;
  border-radius:12px;
  background:var(--accent-surface);
  border:1px solid var(--border-color);
  width:fit-content;
  margin-top:auto;
}

/* AI INSIGHTS - FULL WIDTH ALERT SYSTEM */
.ai-insights-section {
  width:100%;
  padding:60px;
  border-radius:24px;
  background:linear-gradient(145deg,
    rgba(59,130,246,.08) 0%,
    rgba(139,92,246,.06) 50%,
    rgba(59,130,246,.04) 100%);
  border:1px solid rgba(59,130,246,.2);
  box-shadow:0 0 60px rgba(59,130,246,.1),
            inset 0 0 30px rgba(59,130,246,.05);
  min-height:400px;
}

.ai-section-header {
  display:flex;align-items:center;gap:20px;
  margin-bottom:40px;
}

.ai-section-icon {
  width:56px;height:56px;
  border-radius:16px;
  display:flex;align-items:center;justify-content:center;
  font-size:28px;
  background:rgba(59,130,246,.15);
  border:1px solid rgba(59,130,246,.25);
  box-shadow:0 0 20px rgba(59,130,246,.1);
}

.ai-section-title {
  font-size:24px;font-weight:900;
  color:var(--text-primary);
  font-family:system-ui,-apple-system,sans-serif;
  letter-spacing:-.01em;
}

.ai-section-subtitle {
  font-size:14px;color:var(--text-muted);
  margin-left:auto;
}

.ai-alerts-container {
  display:flex;flex-direction:column;gap:24px;
}

.ai-alert-block {
  padding:40px;
  border-radius:20px;
  background:rgba(255,255,255,.04);
  border:2px solid rgba(255,255,255,.08);
  backdrop-filter:blur(10px);
  min-height:140px;
  display:flex;align-items:center;gap:32px;
  cursor:pointer;
  transition:all .3s ease;
  position:relative;
  overflow:hidden;
}

.ai-alert-block::before {
  content:'';position:absolute;inset:0;
  background:radial-gradient(circle at 0% 50%, rgba(59,130,246,.08), transparent 60%);
  pointer-events:none;
  opacity:0;
  transition:opacity .3s ease;
}

.ai-alert-block:hover::before {
  opacity:1;
}

.ai-alert-block:hover {
  background:rgba(255,255,255,.06);
  border-color:rgba(255,255,255,.15);
  transform:translateX(8px);
  box-shadow:0 20px 60px rgba(0,0,0,.4);
}

.ai-alert-critical {
  border-color:rgba(239,68,68,.3);
  animation:aiAlert 2s ease-in-out infinite;
}

.ai-alert-critical::before {
  background:radial-gradient(circle at 0% 50%, rgba(239,68,68,.08), transparent 60%);
}

.ai-alert-warning {
  border-color:rgba(245,158,11,.3);
  animation:aiWarning 2s ease-in-out infinite;
}

.ai-alert-warning::before {
  background:radial-gradient(circle at 0% 50%, rgba(245,158,11,.08), transparent 60%);
}

.ai-alert-success {
  border-color:rgba(16,185,129,.3);
  animation:aiSuccess 2s ease-in-out infinite;
}

.ai-alert-success::before {
  background:radial-gradient(circle at 0% 50%, rgba(16,185,129,.08), transparent 60%);
}

.ai-alert-icon {
  width:80px;height:80px;
  border-radius:20px;
  border:2px solid rgba(255,255,255,.15);
  background:rgba(255,255,255,.05);
  display:flex;align-items:center;justify-content:center;
  font-size:40px;
  flex-shrink:0;
  position:relative;z-index:1;
}

.ai-alert-content {
  flex:1;position:relative;z-index:1;
}

.ai-alert-title {
  font-size:20px;font-weight:850;
  color:var(--text-primary);
  margin-bottom:8px;
}

.ai-alert-description {
  font-size:15px;color:var(--text-muted);
  line-height:1.6;
}

.ai-alert-action {
  padding:16px 32px;
  border-radius:16px;
  background:linear-gradient(135deg, #3b82f6, #2563eb);
  color:white;
  border:none;
  font-size:14px;
  font-weight:700;
  cursor:pointer;
  box-shadow:0 8px 24px rgba(59,130,246,.3);
  transition:all .3s ease;
  position:relative;z-index:1;
}

.ai-alert-action:hover {
  transform:scale(1.05);
  box-shadow:0 12px 32px rgba(59,130,246,.4);
}

/* BODY MAP SECTION - UNCHANGED */
.ai-body-section {
  width:100%;
  padding:60px;
  border-radius:24px;
  background:linear-gradient(145deg,
    rgba(255,255,255,.05) 0%,
    rgba(255,255,255,.015) 100%);
  border:1px solid rgba(255,255,255,.08);
  box-shadow:0 0 80px rgba(0,0,0,.4);
}

/* TIMELINE - MEDICAL HISTORY */
.ai-timeline-section {
  width:100%;
  padding:60px;
  border-radius:24px;
  background:linear-gradient(145deg,
    rgba(255,255,255,.05) 0%,
    rgba(255,255,255,.015) 100%);
  border:1px solid rgba(255,255,255,.08);
  box-shadow:0 0 80px rgba(0,0,0,.4);
}

.ai-timeline {
  position:relative;
  padding-left:60px;
}

.ai-timeline::before {
  content:'';position:absolute;
  left:20px;top:0;bottom:0;width:4px;
  background:linear-gradient(180deg,
    rgba(59,130,246,.6) 0%,
    rgba(59,130,246,.3) 50%,
    rgba(59,130,246,.1) 100%);
  border-radius:4px;
}

.ai-timeline-item {
  display:flex;gap:32px;
  margin-bottom:40px;
  position:relative;
}

.ai-timeline-dot {
  position:absolute;
  left:-48px;
  top:0;
  width:56px;height:56px;
  border-radius:50%;
  border:3px solid var(--border-color);
  background:linear-gradient(135deg, rgba(59,130,246,.1), rgba(59,130,246,.05));
  display:flex;align-items:center;justify-content:center;
  font-size:24px;
  flex-shrink:0;
  box-shadow:0 0 32px rgba(59,130,246,.2);
}

.ai-timeline-card {
  flex:1;
  padding:40px;
  border-radius:20px;
  background:rgba(255,255,255,.05);
  border:2px solid rgba(255,255,255,.1);
  backdrop-filter:blur(10px);
  cursor:pointer;
  transition:all .3s ease;
  min-height:160px;
  display:flex;flex-direction:column;
  gap:20px;
}

.ai-timeline-card:hover {
  background:rgba(255,255,255,.08);
  border-color:rgba(255,255,255,.2);
  transform:translateX(16px);
  box-shadow:0 30px 80px rgba(0,0,0,.4);
}

.ai-timeline-header {
  display:flex;justify-content:space-between;align-items:flex-start;gap:20px;
}

.ai-timeline-type {
  font-size:18px;font-weight:850;
  color:var(--text-primary);
}

.ai-timeline-date {
  font-size:13px;font-weight:700;
  color:var(--text-muted);
  white-space:nowrap;
}

.ai-timeline-doctor {
  font-size:15px;color:var(--text-primary);
  font-weight:700;
}

.ai-timeline-hospital {
  font-size:13px;color:var(--text-muted);
}

.ai-timeline-note {
  font-size:14px;color:var(--text-muted);
  line-height:1.6;
  margin-top:12px;
}

/* RESPONSIVE */
@media (max-width:1400px) {
  .ai-hero-panel {
    grid-template-columns:1fr;
    gap:40px;
    min-height:auto;
    padding:40px;
  }
  .ai-vitals-section { grid-template-columns:1fr;gap:24px; }
}

@media (max-width:768px) {
  .ai-container { padding:24px; gap:32px; }
  .ai-hero-panel { padding:32px; }
  .ai-vitals-section { grid-template-columns:1fr;padding:32px;gap:16px; }
  .ai-insights-section { padding:40px; }
  .ai-body-section { padding:40px; }
  .ai-timeline-section { padding:40px; }
}
.mh-live-text {
  font-size:11px;font-weight:900;
  letter-spacing:.12em;
  color:#10b981;
}

/* FULL-WIDTH SECTIONS */
.mh-section-header {
  display:flex;align-items:center;gap:16px;
  margin-bottom:32px;
}

.mh-section-icon {
  width:48px;height:48px;
  border-radius:16px;
  display:flex;align-items:center;justify-content:center;
  font-size:24px;
  background:rgba(99,102,241,.15);
  border:1px solid rgba(99,102,241,.25);
  box-shadow:0 0 20px rgba(99,102,241,.1);
}

.mh-section-title {
  font-size:24px;font-weight:900;
  color:var(--text-primary);
  font-family:Space Grotesk,sans-serif;
  letter-spacing:-.01em;
}

.mh-section-subtitle {
  font-size:14px;color:var(--text-muted);
  margin-left:auto;
}

/* LARGE AI INSIGHTS SECTION */
.mh-ai-insights-panel {
  width:100%;
  padding:48px;
  border-radius:40px;
  background:linear-gradient(145deg,
    rgba(99,102,241,.1) 0%,
    rgba(139,92,246,.08) 50%,
    rgba(99,102,241,.06) 100%);
  border:1px solid rgba(99,102,241,.2);
  box-shadow:0 0 80px rgba(99,102,241,.1),
            inset 0 0 40px rgba(99,102,241,.05);
  min-height:400px;
}

.mh-ai-alerts-grid {
  display:grid;grid-template-columns:repeat(2,1fr);gap:32px;
}

.mh-ai-alert-card {
  padding:40px;
  border-radius:32px;
  background:rgba(255,255,255,.05);
  border:2px solid rgba(255,255,255,.1);
  backdrop-filter:blur(10px);
  min-height:220px;
  display:flex;flex-direction:column;
  gap:16px;
  cursor:pointer;
  transition:all .3s ease;
  position:relative;
  overflow:hidden;
}

.mh-ai-alert-card::before {
  content:'';position:absolute;inset:0;
  background:radial-gradient(circle at 0% 0%, rgba(99,102,241,.1), transparent 50%);
  pointer-events:none;
}

.mh-ai-alert-card:hover {
  background:rgba(255,255,255,.08);
  border-color:rgba(255,255,255,.2);
  transform:translateY(-8px);
  box-shadow:0 40px 100px rgba(0,0,0,.4);
}

.mh-alert-header {
  display:flex;align-items:center;gap:16px;
  position:relative;z-index:1;
}

.mh-alert-icon {
  width:64px;height:64px;
  border-radius:20px;
  border:1px solid rgba(255,255,255,.15);
  background:rgba(255,255,255,.05);
  display:flex;align-items:center;justify-content:center;
  font-size:32px;
  flex-shrink:0;
}

.mh-alert-main {
  display:flex;flex-direction:column;gap:8px;flex:1;
}

.mh-alert-title {
  font-size:18px;font-weight:850;
  color:var(--text-primary);
}

.mh-alert-status {
  font-size:13px;font-weight:700;
  color:var(--text-muted);
}

.mh-alert-body {
  font-size:15px;
  color:var(--text-muted);
  line-height:1.6;
  position:relative;z-index:1;
  margin-top:12px;
}

/* LARGE BODY MAP SECTION (UNCHANGED BUT STYLED) */
.mh-body-section {
  width:100%;
  padding:48px;
  border-radius:40px;
  background:linear-gradient(145deg,
    rgba(255,255,255,.05) 0%,
    rgba(255,255,255,.015) 100%);
  border:1px solid rgba(255,255,255,.08);
  box-shadow:0 0 80px rgba(0,0,0,.4);
}

.mh-tip {
  position:fixed;z-index:9999;pointer-events:none;min-width:200px;
  background:rgba(4,8,20,.97);border:1px solid rgba(99,102,241,.25);
  backdrop-filter:blur(20px);border-radius:18px;padding:14px 18px;
  box-shadow:0 24px 80px rgba(0,0,0,.75);
}
[data-theme="light"] .mh-tip {
  background:rgba(255,255,255,.97);border:1px solid rgba(70,110,200,.18);
}

/* LARGE TREND CHARTS */
.mh-trends-container {
  width:100%;
  display:grid;grid-template-columns:1fr;gap:32px;
}

.mh-chart-panel {
  padding:48px;
  border-radius:36px;
  background:linear-gradient(145deg,
    rgba(255,255,255,.05) 0%,
    rgba(255,255,255,.015) 100%);
  border:1px solid rgba(255,255,255,.08);
  box-shadow:0 0 80px rgba(0,0,0,.4);
  min-height:450px;
  display:flex;flex-direction:column;
}

.mh-chart-header {
  display:flex;justify-content:space-between;align-items:center;
  margin-bottom:32px;
  padding-bottom:20px;
  border-bottom:1px solid rgba(255,255,255,.08);
}

.mh-chart-title {
  font-size:20px;font-weight:850;
  color:var(--text-primary);
}

.mh-chart-value {
  display:flex;align-items:baseline;gap:8px;
}

.mh-chart-number {
  font-size:40px;font-weight:950;
  color:var(--text-primary);
  font-family:Space Grotesk,sans-serif;
}

.mh-chart-unit {
  font-size:14px;color:var(--text-muted);
  font-weight:800;
}

.mh-chart-content {
  flex:1;
  display:flex;align-items:flex-end;
}

/* ORGAN EXPLORER - LARGE */
.mh-organ-panel {
  width:100%;
  padding:48px;
  border-radius:36px;
  background:linear-gradient(145deg,
    rgba(139,92,246,.1) 0%,
    rgba(99,102,241,.08) 50%,
    rgba(139,92,246,.06) 100%);
  border:1px solid rgba(139,92,246,.2);
  box-shadow:0 0 80px rgba(139,92,246,.1);
}

.mh-organ-tabs {
  display:flex;gap:16px;flex-wrap:wrap;
  margin-bottom:32px;
}

.mh-organ-tab {
  padding:16px 32px;
  border-radius:24px;
  border:2px solid rgba(255,255,255,.1);
  background:rgba(255,255,255,.05);
  color:var(--text-muted);
  font-size:14px;
  font-weight:800;
  cursor:pointer;
  transition:all .3s ease;
  display:flex;align-items:center;gap:12px;
}

.mh-organ-tab:hover {
  border-color:rgba(255,255,255,.2);
  background:rgba(255,255,255,.1);
  transform:translateY(-2px);
}

.mh-organ-tab.active {
  background:linear-gradient(135deg, #8b5cf6, #6366f1);
  border-color:#8b5cf6;
  color:white;
  box-shadow:0 0 32px rgba(139,92,246,.4),
            0 0 80px rgba(139,92,246,.2);
  transform:scale(1.08);
}

.mh-organ-content {
  display:grid;grid-template-columns:1fr 1fr;gap:32px;
  min-height:350px;
}

.mh-organ-info {
  display:flex;flex-direction:column;gap:20px;
}

.mh-organ-info-block {
  padding:24px 28px;
  border-radius:20px;
  background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.1);
  backdrop-filter:blur(10px);
}

.mh-organ-info-label {
  font-size:12px;font-weight:900;
  letter-spacing:.12em;
  text-transform:uppercase;
  color:var(--text-muted);
  margin-bottom:12px;
}

.mh-organ-info-text {
  font-size:14px;color:var(--text-primary);
  line-height:1.6;font-weight:500;
}

.mh-organ-reports {
  display:flex;flex-direction:column;gap:16px;
}

.mh-report-item {
  padding:24px;
  border-radius:20px;
  background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.1);
  cursor:pointer;
  transition:all .3s ease;
  display:flex;align-items:center;gap:16px;
  min-height:100px;
}

.mh-report-item:hover {
  background:rgba(255,255,255,.1);
  border-color:rgba(255,255,255,.2);
  transform:translateX(8px);
  box-shadow:0 20px 60px rgba(0,0,0,.3);
}

.mh-report-icon {
  width:64px;height:64px;
  border-radius:16px;
  display:flex;align-items:center;justify-content:center;
  font-size:32px;
  flex-shrink:0;
  background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.1);
}

.mh-report-details {
  flex:1;
}

.mh-report-title {
  font-size:15px;font-weight:850;
  color:var(--text-primary);
  margin-bottom:6px;
}

.mh-report-meta {
  font-size:12px;color:var(--text-muted);
}

/* APPOINTMENTS - LARGE PREMIUM CARDS */
.mh-appointments-container {
  width:100%;
  display:grid;grid-template-columns:1fr 1fr;gap:32px;
}

.mh-appt-section {
  padding:48px;
  border-radius:36px;
  background:linear-gradient(145deg,
    rgba(255,255,255,.05) 0%,
    rgba(255,255,255,.015) 100%);
  border:1px solid rgba(255,255,255,.08);
  box-shadow:0 0 80px rgba(0,0,0,.4);
}

.mh-appt-section-title {
  font-size:16px;font-weight:900;
  letter-spacing:.1em;
  text-transform:uppercase;
  color:var(--text-muted);
  margin-bottom:32px;
  padding-bottom:20px;
  border-bottom:1px solid rgba(255,255,255,.08);
}

.mh-appt-list {
  display:flex;flex-direction:column;gap:20px;
}

.mh-appt-card {
  padding:32px;
  border-radius:24px;
  background:rgba(255,255,255,.05);
  border:2px solid rgba(255,255,255,.1);
  cursor:pointer;
  transition:all .3s ease;
  display:flex;align-items:center;gap:20px;
  min-height:120px;
  position:relative;
  overflow:hidden;
}

.mh-appt-card::before {
  content:'';position:absolute;inset:0;
  background:radial-gradient(circle at 100% 0%, rgba(99,102,241,.1), transparent 70%);
  pointer-events:none;
}

.mh-appt-card:hover {
  background:rgba(255,255,255,.08);
  border-color:rgba(255,255,255,.2);
  transform:translateY(-6px);
  box-shadow:0 30px 80px rgba(0,0,0,.4);
}

.mh-appt-icon {
  width:72px;height:72px;
  border-radius:20px;
  display:flex;align-items:center;justify-content:center;
  font-size:36px;
  flex-shrink:0;
  background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.15);
  position:relative;z-index:1;
}

.mh-appt-details {
  flex:1;min-width:0;
  position:relative;z-index:1;
}

.mh-appt-doctor {
  font-size:16px;font-weight:850;
  color:var(--text-primary);
  margin-bottom:6px;
}

.mh-appt-info {
  font-size:13px;color:var(--text-muted);
  line-height:1.5;
}

.mh-appt-action {
  display:flex;flex-direction:column;gap:12px;
  align-items:flex-end;
  position:relative;z-index:1;
}

.mh-appt-status {
  font-size:11px;font-weight:850;
  padding:8px 16px;
  border-radius:8px;
  white-space:nowrap;
}

.mh-appt-btn {
  font-size:12px;font-weight:800;
  padding:12px 20px;
  border-radius:12px;
  background:linear-gradient(135deg, #06b6d4, #0284c7);
  color:white;
  border:none;
  cursor:pointer;
  white-space:nowrap;
  box-shadow:0 8px 24px rgba(6,182,212,.3);
  transition:all .3s ease;
}

.mh-appt-btn:hover {
  transform:scale(1.05);
  box-shadow:0 12px 32px rgba(6,182,212,.4);
}

/* TIMELINE - MEDICAL HISTORY */
.mh-timeline-section {
  width:100%;
  padding:48px;
  border-radius:36px;
  background:linear-gradient(145deg,
    rgba(255,255,255,.05) 0%,
    rgba(255,255,255,.015) 100%);
  border:1px solid rgba(255,255,255,.08);
  box-shadow:0 0 80px rgba(0,0,0,.4);
}

.mh-timeline {
  position:relative;
  padding-left:48px;
}

.mh-timeline::before {
  content:'';position:absolute;
  left:16px;top:0;bottom:0;width:3px;
  background:linear-gradient(180deg,
    rgba(99,102,241,.6) 0%,
    rgba(99,102,241,.3) 50%,
    rgba(99,102,241,.1) 100%);
  border-radius:3px;
}

.mh-timeline-item {
  display:flex;gap:24px;
  margin-bottom:32px;
  position:relative;
}

.mh-timeline-dot {
  position:absolute;
  left:-40px;
  top:0;
  width:48px;height:48px;
  border-radius:50%;
  border:3px solid var(--border-color);
  background:linear-gradient(135deg, rgba(99,102,241,.1), rgba(99,102,241,.05));
  display:flex;align-items:center;justify-content:center;
  font-size:20px;
  flex-shrink:0;
  box-shadow:0 0 24px rgba(99,102,241,.2);
}

.mh-timeline-card {
  flex:1;
  padding:36px;
  border-radius:24px;
  background:rgba(255,255,255,.05);
  border:2px solid rgba(255,255,255,.1);
  backdrop-filter:blur(10px);
  cursor:pointer;
  transition:all .3s ease;
  min-height:160px;
  display:flex;flex-direction:column;
  gap:16px;
}

.mh-timeline-card:hover {
  background:rgba(255,255,255,.08);
  border-color:rgba(255,255,255,.2);
  transform:translateX(12px);
  box-shadow:0 30px 80px rgba(0,0,0,.4);
}

.mh-timeline-header {
  display:flex;justify-content:space-between;align-items:flex-start;gap:16px;
}

.mh-timeline-type {
  font-size:16px;font-weight:900;
  color:var(--text-primary);
}

.mh-timeline-date {
  font-size:12px;font-weight:700;
  color:var(--text-muted);
  white-space:nowrap;
}

.mh-timeline-doctor {
  font-size:14px;color:var(--text-primary);
  font-weight:700;
}

.mh-timeline-hospital {
  font-size:12px;color:var(--text-muted);
}

.mh-timeline-note {
  font-size:13px;color:var(--text-muted);
  line-height:1.6;
  margin-top:12px;
}

/* RESPONSIVE */
@media (max-width:1400px) {
  .mh-hero-panel {
    grid-template-columns:1fr;
    gap:32px;
    min-height:auto;
    padding:32px;
  }
  .mh-ai-alerts-grid { grid-template-columns:1fr; }
  .mh-appointments-container { grid-template-columns:1fr; }
}

@media (max-width:768px) {
  .mh-container { padding:20px; gap:24px; }
  .mh-hero-panel { padding:24px; }
  .mh-hero-vitals { grid-template-columns:1fr;padding:24px;gap:16px; }
  .mh-ai-insights-panel { padding:32px; }
  .mh-body-section { padding:32px; }
  .mh-chart-panel { padding:32px;min-height:350px; }
}
  border-radius:32px;
  background:linear-gradient(145deg,rgba(255,255,255,.05),rgba(255,255,255,.015));
  border:1px solid rgba(255,255,255,.08);
  padding:44px 48px;
  position:relative; overflow:hidden;
}
[data-theme="light"] .mh-section-block {
  background:linear-gradient(145deg,rgba(255,255,255,.9),rgba(248,252,255,.8));
  border:1px solid rgba(20,40,80,.09);
}
.mh-ai-alert {
  border-radius:24px;
  min-height:160px;
  padding:32px 30px;
  display:flex; flex-direction:column; justify-content:space-between;
  transition:transform .2s ease;
  cursor:pointer;
}
.mh-ai-alert:hover { transform:translateY(-3px); }
.mh-organ-tab {
  padding:12px 22px; border-radius:40px;
  border:1.5px solid rgba(255,255,255,.08);
  background:transparent; color:var(--text-muted);
  font-size:13px; font-weight:700; cursor:pointer;
  transition:all .22s;
  display:flex;align-items:center;gap:7px;
}
.mh-organ-tab.act { transform:scale(1.04); }
.mh-timeline-card {
  border-radius:24px;
  border:1px solid rgba(255,255,255,.08);
  background:linear-gradient(145deg,rgba(255,255,255,.05),rgba(255,255,255,.015));
  padding:32px 36px;
  transition:transform .2s ease, box-shadow .2s ease;
}
.mh-timeline-card:hover { transform:translateX(6px); box-shadow:0 20px 60px rgba(0,0,0,.35); }
[data-theme="light"] .mh-timeline-card {
  background:linear-gradient(145deg,rgba(255,255,255,.9),rgba(248,252,255,.8));
  border:1px solid rgba(20,40,80,.10);
}
.mh-appt-card {
  border-radius:24px; padding:32px 36px;
  border:1px solid rgba(255,255,255,.08);
  transition:transform .2s, box-shadow .2s;
  position:relative; overflow:hidden;
}
.mh-appt-card:hover { transform:translateY(-3px); box-shadow:0 24px 70px rgba(0,0,0,.4); }
.mh-chart-block {
  border-radius:28px;
  padding:40px 40px 32px;
  background:linear-gradient(145deg,rgba(255,255,255,.05),rgba(255,255,255,.015));
  border:1px solid rgba(255,255,255,.08);
  position:relative; overflow:hidden;
}
[data-theme="light"] .mh-chart-block {
  background:linear-gradient(145deg,rgba(255,255,255,.9),rgba(248,252,255,.8));
  border:1px solid rgba(20,40,80,.09);
}
.mz { cursor:pointer; transition:filter .18s; }
.mz:hover { filter:brightness(1.12) saturate(1.2); }

.mh-card {
  background:var(--bg-card); border:1px solid var(--border-color);
  border-radius:28px; box-shadow:var(--shadow-md); position:relative; overflow:hidden;
}

/* ===== FULL-SCREEN ENTERPRISE LAYOUT ===== */
.mh-container {
  width:100%; display:flex; flex-direction:column; gap:24px; padding:24px;
  background:linear-gradient(135deg, rgba(6,10,30,.98) 0%, rgba(10,18,50,.97) 50%, rgba(5,8,25,.98) 100%);
  min-height:100vh;
}

/* HERO PANEL - 40% HEIGHT MINIMUM */
.mh-hero-panel {
  min-height:45vh; max-height:52vh;
  background:linear-gradient(135deg, rgba(10,15,35,.95) 0%, rgba(15,25,60,.94) 50%, rgba(8,12,32,.95) 100%);
  border:1.5px solid rgba(99,102,241,.25);
  border-radius:40px;
  box-shadow:0 0 0 1px rgba(99,102,241,.1),
            0 80px 240px rgba(0,0,0,.8),
            0 0 180px rgba(99,102,241,.1),
            inset 0 1px 0 rgba(255,255,255,.05);
  backdrop-filter:blur(40px);
  padding:48px 56px;
  position:relative;
  overflow:hidden;
  display:grid;
  grid-template-columns:280px 1.4fr 300px;
  gap:64px;
  align-items:center;
}

.mh-hero-panel::before {
  content:'';position:absolute;inset:0;
  background:radial-gradient(circle at 50% 0%, rgba(99,102,241,.15) 0%, transparent 65%),
            radial-gradient(circle at 80% 50%, rgba(6,182,212,.08) 0%, transparent 60%);
  pointer-events:none;
}

.mh-hero-scanline {
  position:absolute;left:0;right:0;height:1px;
  background:linear-gradient(90deg, transparent, rgba(99,102,241,.5), transparent);
  animation:mhScanLine 8s linear infinite;
  pointer-events:none;
}

/* Profile Section - LEFT */
.mh-hero-profile {
  position:relative;z-index:2;
  display:flex;flex-direction:column;gap:20px;
}

.mh-profile-avatar {
  width:140px;height:140px;
  border-radius:28px;
  overflow:hidden;
  border:2.5px solid rgba(99,102,241,.35);
  box-shadow:0 0 40px rgba(99,102,241,.25),
            0 0 20px rgba(99,102,241,.15);
  background:linear-gradient(135deg, rgba(99,102,241,.1), rgba(99,102,241,.05));
}

.mh-profile-avatar img {
  width:100%;height:100%;object-fit:cover;
}

.mh-profile-info {
  display:flex;flex-direction:column;gap:8px;
}

.mh-profile-name {
  font-size:24px;font-weight:950;
  color:var(--text-primary);
  font-family:Space Grotesk,sans-serif;
  letter-spacing:-.02em;
}

.mh-profile-meta {
  display:flex;flex-direction:column;gap:6px;
  font-size:13px;
  color:var(--text-muted);
}

.mh-profile-meta span { font-weight:600; }

/* Vitals Section - CENTER (HUGE NUMBERS) */
.mh-hero-vitals {
  position:relative;z-index:2;
  display:grid;grid-template-columns:1fr 1fr;gap:32px;
  padding:40px;
  border-radius:32px;
  background:linear-gradient(145deg, 
    rgba(99,102,241,.08) 0%,
    rgba(6,182,212,.05) 50%,
    rgba(99,102,241,.04) 100%);
  border:1px solid rgba(99,102,241,.2);
  box-shadow:0 0 60px rgba(99,102,241,.1),
            inset 0 0 30px rgba(99,102,241,.05);
}

.mh-vital-display {
  display:flex;flex-direction:column;gap:12px;
  padding:24px;
  border-radius:24px;
  background:rgba(255,255,255,.04);
  border:1px solid rgba(99,102,241,.15);
  backdrop-filter:blur(10px);
}

.mh-vital-label {
  font-size:12px;
  font-weight:900;
  letter-spacing:.15em;
  text-transform:uppercase;
  color:var(--text-muted);
}

.mh-vital-number {
  font-size:56px;
  font-weight:950;
  color:var(--text-primary);
  font-family:Space Grotesk,sans-serif;
  letter-spacing:-.03em;
  line-height:1;
  display:flex;align-items:baseline;gap:8px;
}

.mh-vital-unit {
  font-size:18px;
  font-weight:700;
  color:var(--text-muted);
}

.mh-vital-status {
  font-size:11px;
  font-weight:800;
  padding:6px 14px;
  border-radius:20px;
  background:var(--accent-surface);
  border:1px solid var(--border-color);
  width:fit-content;
}

/* AI Status - RIGHT */
.mh-hero-status {
  position:relative;z-index:2;
  display:flex;flex-direction:column;gap:24px;
  padding:32px;
  border-radius:32px;
  background:linear-gradient(145deg,
    rgba(139,92,246,.12) 0%,
    rgba(99,102,241,.08) 50%,
    rgba(6,182,212,.06) 100%);
  border:1.5px solid rgba(139,92,246,.25);
  box-shadow:0 0 40px rgba(139,92,246,.15),
            inset 0 0 20px rgba(139,92,246,.1);
}

.mh-health-score {
  text-align:center;
}

.mh-score-label {
  font-size:11px;
  font-weight:900;
  letter-spacing:.14em;
  text-transform:uppercase;
  color:var(--text-muted);
  margin-bottom:8px;
}

.mh-score-number {
  font-size:72px;
  font-weight:950;
  background:linear-gradient(135deg, #06b6d4 0%, #8b5cf6 50%, #06b6d4 100%);
  -webkit-background-clip:text;
  -webkit-text-fill-color:transparent;
  background-clip:text;
  font-family:Space Grotesk,sans-serif;
  letter-spacing:-.03em;
  animation:mhNeonGlow 3s ease-in-out infinite;
}

.mh-conditions {
  display:flex;flex-direction:column;gap:12px;
}

.mh-condition-item {
  display:flex;align-items:center;gap:10px;
  padding:12px 16px;
  border-radius:16px;
  background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.1);
  transition:all .2s ease;
}

.mh-condition-item:hover {
  background:rgba(255,255,255,.08);
  border-color:rgba(255,255,255,.15);
}

.mh-condition-dot {
  width:7px;height:7px;border-radius:50%;flex-shrink:0;
}

.mh-condition-text {
  font-size:12px;font-weight:700;color:var(--text-primary);
}

.mh-live-indicator {
  display:flex;align-items:center;gap:8px;
  padding:8px 14px;
  border-radius:9999px;
  background:linear-gradient(135deg, rgba(16,185,129,.15), rgba(16,185,129,.08));
  border:1px solid rgba(16,185,129,.3);
  width:fit-content;
  margin-top:auto;
}

.mh-live-dot {
  width:8px;height:8px;border-radius:50%;
  background:#10b981;
  box-shadow:0 0 10px #10b981, 0 0 20px rgba(16,185,129,.5);
  animation:mhLiveBlink 1.5s ease-in-out infinite;
}

.mh-live-text {
  font-size:10px;font-weight:900;
  letter-spacing:.12em;
  color:#10b981;
}

/* FULL-WIDTH SECTIONS */
.mh-section-header {
  display:flex;align-items:center;gap:12px;
  margin-bottom:24px;
}

.mh-section-icon {
  width:36px;height:36px;
  border-radius:12px;
  display:flex;align-items:center;justify-content:center;
  font-size:20px;
  background:rgba(99,102,241,.15);
  border:1px solid rgba(99,102,241,.25);
}

.mh-section-title {
  font-size:18px;font-weight:900;
  color:var(--text-primary);
  font-family:Space Grotesk,sans-serif;
  letter-spacing:-.01em;
}

.mh-section-subtitle {
  font-size:12px;color:var(--text-muted);
  margin-left:auto;
}

/* LARGE AI INSIGHTS SECTION */
.mh-ai-insights-panel {
  width:100%;
  padding:48px;
  border-radius:36px;
  background:linear-gradient(145deg,
    rgba(99,102,241,.1) 0%,
    rgba(139,92,246,.08) 50%,
    rgba(99,102,241,.06) 100%);
  border:1px solid rgba(99,102,241,.2);
  box-shadow:0 0 60px rgba(99,102,241,.1),
            inset 0 0 30px rgba(99,102,241,.05);
}

.mh-ai-alerts-grid {
  display:grid;grid-template-columns:repeat(2,1fr);gap:24px;
}

.mh-ai-alert-card {
  padding:32px;
  border-radius:24px;
  background:rgba(255,255,255,.05);
  border:1.5px solid rgba(255,255,255,.1);
  backdrop-filter:blur(10px);
  min-height:180px;
  display:flex;flex-direction:column;
  gap:12px;
  cursor:pointer;
  transition:all .24s ease;
  position:relative;
  overflow:hidden;
}

.mh-ai-alert-card::before {
  content:'';position:absolute;inset:0;
  background:radial-gradient(circle at 0% 0%, rgba(99,102,241,.1), transparent 50%);
  pointer-events:none;
}

.mh-ai-alert-card:hover {
  background:rgba(255,255,255,.08);
  border-color:rgba(255,255,255,.2);
  transform:translateY(-4px);
  box-shadow:0 20px 60px rgba(0,0,0,.3);
}

.mh-alert-header {
  display:flex;align-items:center;gap:12px;
  position:relative;z-index:1;
}

.mh-alert-icon {
  width:48px;height:48px;
  border-radius:14px;
  border:1px solid rgba(255,255,255,.15);
  background:rgba(255,255,255,.05);
  display:flex;align-items:center;justify-content:center;
  font-size:24px;
  flex-shrink:0;
}

.mh-alert-main {
  display:flex;flex-direction:column;gap:4px;flex:1;
}

.mh-alert-title {
  font-size:15px;font-weight:850;
  color:var(--text-primary);
}

.mh-alert-status {
  font-size:11px;font-weight:700;
  color:var(--text-muted);
}

.mh-alert-body {
  font-size:13px;
  color:var(--text-muted);
  line-height:1.6;
  position:relative;z-index:1;
  margin-top:8px;
}

/* LARGE BODY MAP SECTION (UNCHANGED BUT STYLED) */
.mh-body-section {
  width:100%;
  padding:48px;
  border-radius:36px;
  background:linear-gradient(145deg,
    rgba(255,255,255,.05) 0%,
    rgba(255,255,255,.015) 100%);
  border:1px solid rgba(255,255,255,.08);
  box-shadow:0 0 60px rgba(0,0,0,.3);
}

.mh-body-controls {
  display:flex;justify-content:space-between;align-items:center;
  margin-bottom:28px;
}

.mh-view-toggle {
  display:flex;gap:6px;
  background:var(--accent-surface);
  padding:6px;
  border-radius:999px;
  border:1px solid var(--border-color);
}

.mh-toggle-btn {
  padding:8px 18px;
  border-radius:9999px;
  border:1.5px solid transparent;
  background:transparent;
  color:var(--text-muted);
  font-size:12px;
  font-weight:800;
  cursor:pointer;
  transition:all .22s ease;
}

.mh-toggle-btn.active {
  background:linear-gradient(135deg, #6366f1, #8b5cf6);
  color:white;
  border-color:#6366f1;
  box-shadow:0 0 20px rgba(99,102,241,.4);
}

/* LARGE TREND CHARTS */
.mh-trends-container {
  width:100%;
  display:grid;grid-template-columns:1fr;gap:24px;
}

.mh-chart-panel {
  padding:40px;
  border-radius:32px;
  background:linear-gradient(145deg,
    rgba(255,255,255,.05) 0%,
    rgba(255,255,255,.015) 100%);
  border:1px solid rgba(255,255,255,.08);
  box-shadow:0 0 60px rgba(0,0,0,.3);
  min-height:380px;
  display:flex;flex-direction:column;
}

.mh-chart-header {
  display:flex;justify-content:space-between;align-items:center;
  margin-bottom:28px;
  padding-bottom:16px;
  border-bottom:1px solid rgba(255,255,255,.08);
}

.mh-chart-title {
  font-size:16px;font-weight:850;
  color:var(--text-primary);
}

.mh-chart-value {
  display:flex;align-items:baseline;gap:8px;
}

.mh-chart-number {
  font-size:32px;font-weight:950;
  color:var(--text-primary);
  font-family:Space Grotesk,sans-serif;
}

.mh-chart-unit {
  font-size:12px;color:var(--text-muted);
  font-weight:800;
}

.mh-chart-content {
  flex:1;
  display:flex;align-items:flex-end;
}

/* ORGAN EXPLORER - LARGE */
.mh-organ-panel {
  width:100%;
  padding:40px;
  border-radius:32px;
  background:linear-gradient(145deg,
    rgba(139,92,246,.1) 0%,
    rgba(99,102,241,.08) 50%,
    rgba(139,92,246,.06) 100%);
  border:1px solid rgba(139,92,246,.2);
  box-shadow:0 0 60px rgba(139,92,246,.1);
}

.mh-organ-tabs {
  display:flex;gap:12px;flex-wrap:wrap;
  margin-bottom:32px;
}

.mh-organ-tab {
  padding:12px 24px;
  border-radius:20px;
  border:1.5px solid rgba(255,255,255,.1);
  background:rgba(255,255,255,.05);
  color:var(--text-muted);
  font-size:13px;
  font-weight:800;
  cursor:pointer;
  transition:all .22s ease;
  display:flex;align-items:center;gap:8px;
}

.mh-organ-tab:hover {
  border-color:rgba(255,255,255,.2);
  background:rgba(255,255,255,.1);
}

.mh-organ-tab.active {
  background:linear-gradient(135deg, #8b5cf6, #6366f1);
  border-color:#8b5cf6;
  color:white;
  box-shadow:0 0 24px rgba(139,92,246,.4),
            0 0 60px rgba(139,92,246,.2);
  transform:scale(1.08);
}

.mh-organ-content {
  display:grid;grid-template-columns:1fr 1fr;gap:24px;
  min-height:300px;
}

.mh-organ-info {
  display:flex;flex-direction:column;gap:16px;
}

.mh-organ-info-block {
  padding:20px 24px;
  border-radius:18px;
  background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.1);
  backdrop-filter:blur(10px);
}

.mh-organ-info-label {
  font-size:11px;font-weight:900;
  letter-spacing:.12em;
  text-transform:uppercase;
  color:var(--text-muted);
  margin-bottom:8px;
}

.mh-organ-info-text {
  font-size:13px;color:var(--text-primary);
  line-height:1.6;font-weight:500;
}

.mh-organ-reports {
  display:flex;flex-direction:column;gap:12px;
}

.mh-report-item {
  padding:18px;
  border-radius:16px;
  background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.1);
  cursor:pointer;
  transition:all .2s ease;
  display:flex;align-items:center;gap:14px;
  min-height:80px;
}

.mh-report-item:hover {
  background:rgba(255,255,255,.1);
  border-color:rgba(255,255,255,.2);
  transform:translateX(4px);
}

.mh-report-icon {
  width:50px;height:50px;
  border-radius:12px;
  display:flex;align-items:center;justify-content:center;
  font-size:28px;
  flex-shrink:0;
  background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.1);
}

.mh-report-details {
  flex:1;
}

.mh-report-title {
  font-size:13px;font-weight:850;
  color:var(--text-primary);
  margin-bottom:4px;
}

.mh-report-meta {
  font-size:11px;color:var(--text-muted);
}

/* APPOINTMENTS - LARGE PREMIUM CARDS */
.mh-appointments-container {
  width:100%;
  display:grid;grid-template-columns:1fr 1fr;gap:24px;
}

.mh-appt-section {
  padding:40px;
  border-radius:32px;
  background:linear-gradient(145deg,
    rgba(255,255,255,.05) 0%,
    rgba(255,255,255,.015) 100%);
  border:1px solid rgba(255,255,255,.08);
  box-shadow:0 0 60px rgba(0,0,0,.3);
}

.mh-appt-section-title {
  font-size:14px;font-weight:900;
  letter-spacing:.1em;
  text-transform:uppercase;
  color:var(--text-muted);
  margin-bottom:24px;
  padding-bottom:16px;
  border-bottom:1px solid rgba(255,255,255,.08);
}

.mh-appt-list {
  display:flex;flex-direction:column;gap:16px;
}

.mh-appt-card {
  padding:24px;
  border-radius:20px;
  background:rgba(255,255,255,.05);
  border:1.5px solid rgba(255,255,255,.1);
  cursor:pointer;
  transition:all .24s ease;
  display:flex;align-items:center;gap:16px;
  min-height:100px;
  position:relative;
  overflow:hidden;
}

.mh-appt-card::before {
  content:'';position:absolute;inset:0;
  background:radial-gradient(circle at 100% 0%, rgba(99,102,241,.1), transparent 70%);
  pointer-events:none;
}

.mh-appt-card:hover {
  background:rgba(255,255,255,.08);
  border-color:rgba(255,255,255,.2);
  transform:translateY(-3px);
  box-shadow:0 20px 60px rgba(0,0,0,.3);
}

.mh-appt-icon {
  width:56px;height:56px;
  border-radius:14px;
  display:flex;align-items:center;justify-content:center;
  font-size:28px;
  flex-shrink:0;
  background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.15);
  position:relative;z-index:1;
}

.mh-appt-details {
  flex:1;min-width:0;
  position:relative;z-index:1;
}

.mh-appt-doctor {
  font-size:14px;font-weight:850;
  color:var(--text-primary);
  margin-bottom:4px;
}

.mh-appt-info {
  font-size:12px;color:var(--text-muted);
  line-height:1.5;
}

.mh-appt-action {
  display:flex;flex-direction:column;gap:8px;
  align-items:flex-end;
  position:relative;z-index:1;
}

.mh-appt-status {
  font-size:10px;font-weight:850;
  padding:6px 12px;
  border-radius:6px;
  white-space:nowrap;
}

.mh-appt-btn {
  font-size:11px;font-weight:800;
  padding:8px 14px;
  border-radius:8px;
  background:linear-gradient(135deg, #06b6d4, #0284c7);
  color:white;
  border:none;
  cursor:pointer;
  white-space:nowrap;
  box-shadow:0 4px 12px rgba(6,182,212,.3);
  transition:all .2s ease;
}

.mh-appt-btn:hover {
  transform:scale(1.05);
  box-shadow:0 6px 20px rgba(6,182,212,.4);
}

/* TIMELINE - MEDICAL HISTORY */
.mh-timeline-section {
  width:100%;
  padding:40px;
  border-radius:32px;
  background:linear-gradient(145deg,
    rgba(255,255,255,.05) 0%,
    rgba(255,255,255,.015) 100%);
  border:1px solid rgba(255,255,255,.08);
  box-shadow:0 0 60px rgba(0,0,0,.3);
}

.mh-timeline {
  position:relative;
  padding-left:40px;
}

.mh-timeline::before {
  content:'';position:absolute;
  left:12px;top:0;bottom:0;width:2px;
  background:linear-gradient(180deg,
    rgba(99,102,241,.6) 0%,
    rgba(99,102,241,.3) 50%,
    rgba(99,102,241,.1) 100%);
  border-radius:2px;
}

.mh-timeline-item {
  display:flex;gap:20px;
  margin-bottom:28px;
  position:relative;
}

.mh-timeline-dot {
  position:absolute;
  left:-32px;
  top:0;
  width:38px;height:38px;
  border-radius:50%;
  border:3px solid var(--border-color);
  background:linear-gradient(135deg, rgba(99,102,241,.1), rgba(99,102,241,.05));
  display:flex;align-items:center;justify-content:center;
  font-size:16px;
  flex-shrink:0;
  box-shadow:0 0 20px rgba(99,102,241,.2);
}

.mh-timeline-card {
  flex:1;
  padding:28px;
  border-radius:20px;
  background:rgba(255,255,255,.05);
  border:1.5px solid rgba(255,255,255,.1);
  backdrop-filter:blur(10px);
  cursor:pointer;
  transition:all .24s ease;
  min-height:140px;
  display:flex;flex-direction:column;
  gap:12px;
}

.mh-timeline-card:hover {
  background:rgba(255,255,255,.08);
  border-color:rgba(255,255,255,.2);
  transform:translateX(8px);
  box-shadow:0 20px 60px rgba(0,0,0,.3);
}

.mh-timeline-header {
  display:flex;justify-content:space-between;align-items:flex-start;gap:12px;
}

.mh-timeline-type {
  font-size:14px;font-weight:900;
  color:var(--text-primary);
}

.mh-timeline-date {
  font-size:11px;font-weight:700;
  color:var(--text-muted);
  white-space:nowrap;
}

.mh-timeline-doctor {
  font-size:12px;color:var(--text-primary);
  font-weight:700;
}

.mh-timeline-hospital {
  font-size:11px;color:var(--text-muted);
}

.mh-timeline-note {
  font-size:12px;color:var(--text-muted);
  line-height:1.6;
  margin-top:8px;
}

/* RESPONSIVE */
@media (max-width:1400px) {
  .mh-hero-panel {
    grid-template-columns:1fr;
    gap:32px;
    min-height:auto;
    padding:40px;
  }
  .mh-ai-alerts-grid { grid-template-columns:1fr; }
  .mh-appointments-container { grid-template-columns:1fr; }
}

@media (max-width:768px) {
  .mh-container { padding:16px; gap:20px; }
  .mh-hero-panel { padding:24px; }
  .mh-hero-vitals { grid-template-columns:1fr;padding:24px;gap:16px; }
  .mh-ai-insights-panel { padding:28px; }
  .mh-body-section { padding:28px; }
  .mh-chart-panel { padding:24px;min-height:300px; }
}

/* ===== FINAL FULL-SCREEN ENTERPRISE HEALTH DASHBOARD OVERRIDES ===== */
@keyframes commandSweep { 0%{transform:translateY(-120%);opacity:0} 12%{opacity:1} 88%{opacity:1} 100%{transform:translateY(1200%);opacity:0} }
@keyframes liveBlink { 0%,100%{opacity:1;box-shadow:0 0 14px currentColor} 50%{opacity:.28;box-shadow:0 0 34px currentColor} }
@keyframes heartbeatPulse { 0%,100%{transform:scale(1)} 14%{transform:scale(1.18)} 28%{transform:scale(.98)} 42%{transform:scale(1.12)} 70%{transform:scale(1)} }
@keyframes numberLift { 0%{transform:translateY(10px);opacity:.55} 100%{transform:translateY(0);opacity:1} }
@keyframes panelGlow { 0%,100%{box-shadow:0 0 0 1px rgba(45,212,191,.12),0 36px 120px rgba(0,0,0,.58),inset 0 1px 0 rgba(255,255,255,.09)} 50%{box-shadow:0 0 0 1px rgba(45,212,191,.24),0 42px 150px rgba(0,0,0,.66),0 0 90px rgba(45,212,191,.11),inset 0 1px 0 rgba(255,255,255,.12)} }
@keyframes chartWash { 0%{transform:translateX(-120%)} 100%{transform:translateX(120%)} }

.ai-container {
  width:100%;
  min-height:100vh;
  padding:56px;
  gap:64px;
  background:
    linear-gradient(135deg, rgba(4,5,12,.99), rgba(10,13,24,.99) 42%, rgba(5,14,15,.99) 100%),
    linear-gradient(90deg, rgba(220,38,38,.08), rgba(20,184,166,.08), rgba(234,179,8,.05));
  isolation:isolate;
}
.ai-container::before {
  background-image:
    linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px),
    linear-gradient(120deg, rgba(45,212,191,.08), transparent 35%, rgba(239,68,68,.06), transparent 68%, rgba(234,179,8,.05));
  background-size:84px 84px,84px 84px,100% 100%;
  mask-image:linear-gradient(180deg, rgba(0,0,0,.95), rgba(0,0,0,.28));
  opacity:.48;
}
.ai-container > * { position:relative; z-index:1; }

.ai-topbar { display:flex; align-items:center; justify-content:space-between; gap:28px; flex-wrap:wrap; padding:8px 2px 0; }
.ai-page-title { color:#f8fafc; font-size:42px; font-weight:950; line-height:1.02; letter-spacing:0; }
.ai-page-subtitle { margin-top:12px; color:rgba(226,232,240,.72); font-size:16px; line-height:1.6; }
.ai-top-actions { display:flex; align-items:center; gap:16px; flex-wrap:wrap; }
.ai-action-button {
  min-height:58px; padding:0 26px; border-radius:18px; border:1px solid rgba(255,255,255,.13);
  background:rgba(255,255,255,.07); color:#f8fafc; font-size:14px; font-weight:850; cursor:pointer;
  backdrop-filter:blur(20px); box-shadow:0 18px 48px rgba(0,0,0,.34);
}
.ai-action-button.ai-danger { border:none; background:linear-gradient(135deg,#ef4444,#991b1b); color:white; box-shadow:0 22px 70px rgba(239,68,68,.34); }

.ai-hero-panel {
  min-height:46vh; padding:58px; border-radius:34px; display:grid;
  grid-template-columns:minmax(260px,.75fr) minmax(640px,1.8fr) minmax(340px,.85fr);
  gap:46px; align-items:stretch;
  background:
    linear-gradient(135deg, rgba(255,255,255,.105), rgba(255,255,255,.035)),
    linear-gradient(125deg, rgba(20,184,166,.18), rgba(147,51,234,.10) 48%, rgba(239,68,68,.11));
  border:1px solid rgba(255,255,255,.18);
  box-shadow:0 0 0 1px rgba(20,184,166,.16),0 60px 180px rgba(0,0,0,.7),0 0 130px rgba(20,184,166,.12),inset 0 1px 0 rgba(255,255,255,.12);
  animation:panelGlow 6s ease-in-out infinite;
}
.ai-hero-panel::before { background:linear-gradient(90deg, transparent, rgba(45,212,191,.12), transparent),linear-gradient(180deg, rgba(255,255,255,.07), transparent 38%); }
.ai-scan-line { height:3px; background:linear-gradient(90deg, transparent, rgba(45,212,191,.95), rgba(239,68,68,.65), transparent); animation:commandSweep 7s linear infinite; }
.ai-top-line { height:4px; background:linear-gradient(90deg, transparent, #2dd4bf, #ef4444, #fbbf24, transparent); }

.ai-profile-section {
  min-height:100%; padding:34px; border-radius:28px; border:1px solid rgba(255,255,255,.13);
  background:linear-gradient(145deg, rgba(255,255,255,.10), rgba(255,255,255,.035));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.10), 0 24px 80px rgba(0,0,0,.35);
  justify-content:space-between;
}
.ai-profile-avatar { width:176px; height:176px; border-radius:30px; border:2px solid rgba(45,212,191,.55); box-shadow:0 0 52px rgba(45,212,191,.22), 0 0 110px rgba(239,68,68,.10); }
.ai-profile-name { color:#f8fafc; font-size:32px; line-height:1.12; letter-spacing:0; }
.ai-profile-meta { gap:16px; margin-top:18px; color:rgba(226,232,240,.68); font-size:16px; }
.ai-profile-meta span {
  min-height:48px; display:flex; align-items:center; padding:0 18px; border-radius:16px;
  border:1px solid rgba(255,255,255,.11); background:rgba(255,255,255,.055); color:#e5e7eb;
}

.ai-vitals-section { grid-template-columns:repeat(2,minmax(0,1fr)); gap:28px; padding:0; border:0; background:transparent; box-shadow:none; }
.ai-vital-item {
  min-height:320px; padding:38px; border-radius:30px;
  background:linear-gradient(145deg, rgba(255,255,255,.12), rgba(255,255,255,.035)),linear-gradient(135deg, rgba(45,212,191,.10), transparent 46%, rgba(239,68,68,.08));
  border:1px solid rgba(255,255,255,.16); box-shadow:0 34px 100px rgba(0,0,0,.42), inset 0 1px 0 rgba(255,255,255,.11);
}
.ai-vital-item::after { content:''; position:absolute; left:0; top:0; bottom:0; width:6px; background:linear-gradient(180deg,#2dd4bf,#ef4444,#fbbf24); opacity:.72; }
.ai-vital-label { color:rgba(226,232,240,.68); font-size:15px; letter-spacing:.12em; }
.ai-vital-value { margin-top:auto; color:#f8fafc; font-size:72px; line-height:.95; letter-spacing:0; animation:numberLift .36s ease both; }
.ai-heart-icon { display:inline-block; animation:heartbeatPulse 1.25s ease-in-out infinite; }
.ai-vital-unit { color:rgba(226,232,240,.64); font-size:22px; }
.ai-vital-status { margin-top:22px; min-height:42px; display:inline-flex; align-items:center; padding:0 20px; border-radius:999px; font-size:13px; font-weight:900; }

.ai-status-section {
  min-height:100%; padding:38px; border-radius:30px; display:flex; flex-direction:column; gap:26px;
  border:1px solid rgba(255,255,255,.16);
  background:linear-gradient(145deg, rgba(255,255,255,.12), rgba(255,255,255,.035)),linear-gradient(145deg, rgba(168,85,247,.14), rgba(20,184,166,.08));
  box-shadow:0 34px 100px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.12);
}
.ai-score-label { color:rgba(226,232,240,.68); font-size:14px; font-weight:900; letter-spacing:.12em; text-transform:uppercase; }
.ai-score-number { margin-top:14px; color:#f8fafc; font-size:100px; line-height:.92; font-weight:950; letter-spacing:0; text-shadow:0 0 36px rgba(45,212,191,.32); }
.ai-conditions-list { display:flex; flex-direction:column; gap:16px; }
.ai-condition-item { min-height:68px; display:flex; align-items:center; gap:14px; padding:0 20px; border-radius:18px; border:1px solid rgba(255,255,255,.13); background:rgba(255,255,255,.06); }
.ai-condition-dot { width:12px; height:12px; border-radius:999px; box-shadow:0 0 18px currentColor; }
.ai-condition-text { color:#f8fafc; font-size:16px; font-weight:800; }
.ai-live-indicator { width:100%; min-height:58px; margin-top:auto; display:flex; align-items:center; justify-content:center; gap:12px; border-radius:999px; border:1px solid rgba(16,185,129,.36); background:rgba(16,185,129,.12); }
.ai-live-dot { width:12px; height:12px; border-radius:50%; color:#22c55e; background:currentColor; animation:liveBlink 1.25s ease-in-out infinite; }
.mh-live-text,.ai-live-text { color:#22c55e; font-size:12px; font-weight:950; letter-spacing:.14em; }

.ai-section-header { align-items:flex-start; gap:22px; margin-bottom:36px; }
.ai-section-icon { width:70px; height:70px; border-radius:22px; font-size:34px; background:rgba(45,212,191,.13); border:1px solid rgba(45,212,191,.26); box-shadow:0 0 46px rgba(45,212,191,.12); }
.ai-section-title,.mh-section-title { color:#f8fafc; font-size:32px; line-height:1.12; letter-spacing:0; }
.ai-section-subtitle,.mh-section-subtitle { color:rgba(226,232,240,.62); font-size:15px; margin-top:8px; margin-left:0; }

.ai-insights-section,.ai-timeline-section,.mh-chart-panel,.mh-appt-section,.ai-organ-panel {
  border-radius:32px; border:1px solid rgba(255,255,255,.14);
  background:linear-gradient(145deg, rgba(255,255,255,.09), rgba(255,255,255,.03)),linear-gradient(135deg, rgba(20,184,166,.10), transparent 54%, rgba(239,68,68,.07));
  box-shadow:0 42px 140px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.10); backdrop-filter:blur(28px);
}
.ai-insights-section { min-height:420px; padding:58px; }
.ai-decision-strip { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:22px; margin-bottom:34px; }
.ai-risk-tile { min-height:150px; padding:28px; border-radius:26px; border:1px solid rgba(255,255,255,.13); background:rgba(255,255,255,.055); }
.ai-risk-label { color:rgba(226,232,240,.58); font-size:12px; font-weight:950; letter-spacing:.14em; text-transform:uppercase; }
.ai-risk-value { margin-top:18px; font-size:32px; font-weight:950; color:#f8fafc; }
.ai-alerts-container { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:28px; }
.ai-alert-block { min-height:250px; padding:36px; align-items:flex-start; border-radius:28px; border-width:1px; background:rgba(255,255,255,.06); }
.ai-alert-icon { width:92px; height:92px; border-radius:24px; font-size:46px; }
.ai-alert-title { font-size:24px; line-height:1.2; }
.ai-alert-description { margin-top:12px; font-size:16px; line-height:1.7; }
.ai-alert-severity { min-height:42px; display:inline-flex; align-items:center; padding:0 18px; border-radius:999px; color:#f8fafc; font-size:12px; font-weight:950; letter-spacing:.1em; text-transform:uppercase; }
.ai-alert-action,.mh-appt-btn { min-height:48px; padding:0 22px; border-radius:14px; font-size:13px; }

.ai-anatomy-explorer-grid { display:grid; grid-template-columns:minmax(0,1.38fr) minmax(420px,.62fr); gap:44px; align-items:stretch; }
.ai-body-section { min-height:760px; }
.mh-vbtn { min-height:42px; padding:0 20px; border-radius:999px; border:1px solid transparent; background:transparent; color:rgba(226,232,240,.7); font-weight:850; cursor:pointer; }
.mh-vbtn.act { color:white; background:linear-gradient(135deg,#14b8a6,#2563eb); box-shadow:0 0 28px rgba(20,184,166,.28); }

.ai-organ-panel { min-height:760px; padding:46px; display:flex; flex-direction:column; }
.ai-organ-tab { min-height:58px; padding:0 26px; border-radius:999px; }
.ai-organ-panel [style*="grid-template-columns:1fr 1fr"] { grid-template-columns:1fr !important; }

.mh-trends-container { gap:42px; }
.mh-chart-panel { min-height:540px; padding:54px; position:relative; overflow:hidden; }
.mh-chart-panel::after { content:''; position:absolute; top:0; bottom:0; width:34%; background:linear-gradient(90deg, transparent, rgba(255,255,255,.08), transparent); animation:chartWash 5.5s ease-in-out infinite; pointer-events:none; }
.mh-chart-header { margin-bottom:34px; padding-bottom:24px; }
.mh-chart-title { color:#f8fafc; font-size:26px; }
.mh-chart-number { font-size:54px; letter-spacing:0; }
.mh-chart-unit { font-size:15px; }

.mh-appointments-container { display:grid; grid-template-columns:1fr; gap:38px; }
.mh-appt-section { padding:52px; }
.mh-appt-section.upcoming { border-color:rgba(45,212,191,.26); box-shadow:0 48px 150px rgba(0,0,0,.54),0 0 90px rgba(45,212,191,.10),inset 0 1px 0 rgba(255,255,255,.10); }
.mh-appt-section.past { opacity:.72; }
.mh-appt-section-title { color:#f8fafc; font-size:25px; letter-spacing:0; text-transform:none; }
.mh-appt-list { gap:24px; }
.mh-appt-card { min-height:178px; padding:36px; border-radius:28px; background:rgba(255,255,255,.06); }
.mh-appt-icon { width:86px; height:86px; border-radius:22px; font-size:42px; }
.mh-appt-doctor { color:#f8fafc; font-size:24px; }
.mh-appt-info { font-size:16px; }
.mh-appt-status { min-height:38px; display:inline-flex; align-items:center; border-radius:999px; font-size:12px; padding:0 18px; }

.ai-timeline-section { min-height:520px; padding:58px; }
.ai-timeline { padding-left:70px; }
.ai-timeline::before { left:25px; width:5px; background:linear-gradient(180deg,#14b8a6,#ef4444,#f59e0b); }
.ai-timeline-dot { left:-66px; width:72px; height:72px; font-size:32px; }
.ai-timeline-card { min-height:220px; padding:42px; border-radius:28px; }
.ai-timeline-type { font-size:26px; }
.ai-timeline-doctor { margin-top:10px; font-size:18px; }
.ai-timeline-hospital,.ai-timeline-date,.ai-timeline-note { font-size:16px; }

@media (max-width:1700px) {
  .ai-hero-panel { grid-template-columns:1fr; }
  .ai-profile-section { flex-direction:row; align-items:center; }
  .ai-status-section { min-height:360px; }
  .ai-anatomy-explorer-grid { grid-template-columns:1fr; }
}
@media (max-width:1100px) {
  .ai-container { padding:32px; gap:44px; }
  .ai-vitals-section,.ai-alerts-container,.ai-decision-strip { grid-template-columns:1fr; }
  .ai-vital-item { min-height:300px; }
  .ai-page-title { font-size:34px; }
}
@media (max-width:720px) {
  .ai-container { padding:22px; }
  .ai-hero-panel,.ai-insights-section,.ai-timeline-section,.mh-chart-panel,.mh-appt-section,.ai-organ-panel { padding:28px; border-radius:26px; }
  .ai-profile-section { flex-direction:column; align-items:flex-start; }
  .ai-vital-value { font-size:54px; }
  .ai-score-number { font-size:76px; }
  .mh-appt-card { flex-direction:column; align-items:flex-start; }
  .mh-appt-action { align-items:flex-start; }
}

/* ===== CLEAN PROFESSIONAL DASHBOARD OVERRIDES ===== */
.ai-container {
  align-items:center;
  gap:24px;
  padding:24px;
  background:#0B0F1A;
}
.ai-container::before { display:none; }
.ai-container > .ai-topbar,
.ai-container > .ai-hero-panel,
.ai-container > .ai-insights-section,
.ai-container > .ai-anatomy-explorer-grid,
.ai-container > .mh-trends-container,
.ai-container > .ai-timeline-section,
.ai-container > .mh-appointments-container,
.ai-container > div {
  width:100%;
  max-width:1360px;
}
.ai-topbar {
  padding:0;
  gap:16px;
}
.ai-page-title {
  font-size:30px;
  line-height:1.15;
  color:#F9FAFB;
}
.ai-page-subtitle {
  margin-top:6px;
  font-size:14px;
  color:#9CA3AF;
}
.ai-top-actions { gap:10px; }
.ai-action-button {
  min-height:42px;
  padding:0 14px;
  border-radius:10px;
  display:inline-flex;
  align-items:center;
  gap:8px;
  background:#111827;
  border:1px solid #263244;
  box-shadow:none;
  backdrop-filter:none;
  font-size:13px;
  color:#E5E7EB;
}
.ai-action-button.ai-danger {
  background:#7F1D1D;
  box-shadow:none;
}
.ai-hero-panel,
.ai-insights-section,
.ai-body-section,
.ai-organ-panel,
.mh-chart-panel,
.ai-timeline-section,
.mh-appt-section {
  padding:24px;
  border-radius:16px;
  background:#111827;
  border:1px solid #263244;
  box-shadow:0 8px 24px rgba(0,0,0,.22);
  backdrop-filter:none;
  animation:none;
}
.ai-top-line,
.ai-scan-line,
.mh-chart-panel::after { display:none; }
.ai-hero-panel {
  min-height:auto;
  grid-template-columns:260px minmax(0,1fr) 240px;
  gap:20px;
  align-items:stretch;
}
.ai-profile-section,
.ai-status-section {
  min-height:auto;
  padding:20px;
  border-radius:14px;
  background:#0F172A;
  border:1px solid #263244;
  box-shadow:none;
}
.ai-profile-avatar {
  width:72px;
  height:72px;
  border-radius:16px;
  border:1px solid #374151;
  box-shadow:none;
}
.ai-profile-section { gap:16px; }
.ai-profile-name {
  font-size:20px;
  color:#F9FAFB;
}
.ai-profile-meta {
  gap:8px;
  margin-top:12px;
  font-size:13px;
}
.ai-profile-meta span {
  min-height:32px;
  padding:0 10px;
  border-radius:8px;
  background:#111827;
  border:1px solid #263244;
}
.ai-vitals-section {
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:16px;
}
.ai-vital-item {
  min-height:128px;
  padding:18px;
  border-radius:14px;
  background:#0F172A;
  border:1px solid #263244;
  box-shadow:none;
}
.ai-vital-item::after,
.ai-vital-item::before { display:none; }
.ai-vital-label {
  font-size:12px;
  color:#9CA3AF;
}
.ai-vital-value {
  margin-top:10px;
  font-size:32px;
  color:#F9FAFB;
  animation:none;
  gap:8px;
}
.ai-heart-icon { animation:none; }
.ai-vital-unit {
  font-size:13px;
}
.ai-vital-status {
  min-height:28px;
  margin-top:12px;
  padding:0 10px;
  font-size:11px;
}
.ai-status-section { gap:16px; }
.ai-score-label {
  font-size:12px;
  color:#9CA3AF;
}
.ai-score-number {
  margin-top:6px;
  font-size:52px;
  text-shadow:none;
}
.ai-condition-item {
  min-height:42px;
  border-radius:10px;
  padding:0 12px;
  background:#111827;
  border:1px solid #263244;
}
.ai-condition-dot {
  width:8px;
  height:8px;
  box-shadow:none;
}
.ai-condition-text {
  font-size:13px;
}
.ai-live-indicator {
  min-height:38px;
  background:rgba(16,185,129,.10);
}
.ai-section-header,
.mh-section-header {
  gap:12px;
  margin-bottom:18px;
}
.ai-section-icon,
.mh-section-icon {
  width:40px;
  height:40px;
  border-radius:10px;
  background:#0F172A;
  border:1px solid #263244;
  box-shadow:none;
  color:#10B981;
  font-size:0;
}
.ai-section-title,
.mh-section-title {
  font-size:22px;
  color:#F9FAFB;
}
.ai-section-subtitle,
.mh-section-subtitle {
  margin-top:4px;
  font-size:13px;
  color:#9CA3AF;
}
.ai-decision-strip,
.ai-alerts-container {
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:16px;
}
.ai-risk-tile {
  min-height:98px;
  padding:18px;
  border-radius:12px;
  background:#0F172A;
  box-shadow:none;
}
.ai-risk-label {
  font-size:11px;
}
.ai-risk-value {
  margin-top:10px;
  font-size:21px;
}
.ai-alert-block {
  min-height:132px;
  padding:18px;
  border-radius:14px;
  gap:14px;
  align-items:center;
  background:#0F172A;
  border:1px solid #263244;
  box-shadow:none;
  animation:none;
}
.ai-alert-block:hover {
  transform:translateY(-1px);
  box-shadow:0 8px 20px rgba(0,0,0,.18);
}
.ai-alert-icon {
  width:44px;
  height:44px;
  border-radius:10px;
  font-size:0;
  color:#D1D5DB;
}
.ai-alert-severity {
  min-height:26px;
  padding:0 10px;
  font-size:10px;
}
.ai-alert-title {
  margin-top:8px;
  margin-bottom:0;
  font-size:16px;
}
.ai-alert-description {
  margin-top:6px;
  font-size:13px;
  line-height:1.5;
}
.ai-alert-action,
.mh-appt-btn {
  min-height:36px;
  padding:0 12px;
  border-radius:9px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:7px;
  box-shadow:none;
  font-size:12px;
}
.ai-anatomy-explorer-grid {
  grid-template-columns:minmax(0,1.35fr) minmax(360px,.65fr);
  gap:20px;
}
.ai-body-section,
.ai-organ-panel { min-height:auto; }
.mh-vbtn,
.ai-organ-tab {
  min-height:34px;
  padding:0 12px !important;
  border-radius:999px !important;
  font-size:12px !important;
  box-shadow:none !important;
  background:transparent;
}
.mh-vbtn.act {
  background:#0B3B32;
  color:#34D399;
  box-shadow:none;
}
.ai-organ-panel [style*="grid-template-columns:1fr 1fr"] {
  grid-template-columns:1fr !important;
  gap:16px !important;
}
.mh-trends-container {
  gap:20px;
}
.mh-chart-panel {
  min-height:320px;
}
.mh-chart-header {
  margin-bottom:18px;
  padding-bottom:14px;
}
.mh-chart-title {
  font-size:18px;
}
.mh-chart-number {
  font-size:30px;
}
.mh-chart-unit {
  font-size:12px;
}
.ai-timeline-section { min-height:auto; }
.ai-timeline {
  padding-left:34px;
}
.ai-timeline::before {
  left:13px;
  width:2px;
  background:#374151;
}
.ai-timeline-item {
  margin-bottom:18px;
}
.ai-timeline-dot {
  left:-32px;
  width:36px;
  height:36px;
  font-size:0;
  box-shadow:none !important;
}
.ai-timeline-card {
  min-height:auto;
  padding:18px;
  border-radius:12px;
  background:#0F172A;
  border:1px solid #263244;
  box-shadow:none;
  gap:10px;
}
.ai-timeline-card:hover {
  transform:translateX(2px);
  box-shadow:none;
}
.ai-timeline-type {
  font-size:16px;
}
.ai-timeline-doctor {
  margin-top:6px;
  font-size:13px;
}
.ai-timeline-hospital,
.ai-timeline-date,
.ai-timeline-note {
  font-size:12px;
}
.mh-appointments-container {
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:20px;
}
.mh-appt-section {
  padding:24px;
}
.mh-appt-section.upcoming,
.mh-appt-section.past {
  box-shadow:0 8px 24px rgba(0,0,0,.22);
}
.mh-appt-section.past { opacity:.86; }
.mh-appt-section-title {
  font-size:18px;
  margin-bottom:16px;
}
.mh-appt-list { gap:12px; }
.mh-appt-card {
  min-height:96px;
  padding:16px;
  border-radius:12px;
  background:#0F172A;
  border:1px solid #263244;
  box-shadow:none;
}
.mh-appt-card:hover {
  transform:translateY(-1px);
  box-shadow:none;
}
.mh-appt-icon {
  width:44px;
  height:44px;
  border-radius:10px;
  font-size:0;
  color:#D1D5DB;
}
.mh-appt-doctor {
  font-size:15px;
}
.mh-appt-info {
  font-size:12px;
}
.mh-appt-status {
  min-height:28px;
  padding:0 10px;
}
@media (max-width:1100px) {
  .ai-container { padding:20px; }
  .ai-hero-panel,
  .ai-anatomy-explorer-grid,
  .mh-appointments-container {
    grid-template-columns:1fr;
  }
  .ai-profile-section { flex-direction:row; align-items:center; }
}
@media (max-width:760px) {
  .ai-container { padding:16px; }
  .ai-hero-panel,
  .ai-insights-section,
  .ai-body-section,
  .ai-organ-panel,
  .mh-chart-panel,
  .ai-timeline-section,
  .mh-appt-section {
    padding:20px;
  }
  .ai-vitals-section,
  .ai-decision-strip,
  .ai-alerts-container {
    grid-template-columns:1fr;
  }
  .ai-profile-section { flex-direction:column; align-items:flex-start; }
}

/* ===== THEME-AWARE HEALTHCARE POLISH ===== */
.ai-container {
  --mh-bg:#0B0F1A;
  --mh-card:#111827;
  --mh-card-soft:#0F172A;
  --mh-border:#263244;
  --mh-border-soft:#1F2937;
  --mh-text:#F9FAFB;
  --mh-subtle:#D1D5DB;
  --mh-muted:#9CA3AF;
  --mh-grid:rgba(148,163,184,.14);
  --mh-shadow:0 8px 24px rgba(0,0,0,.22);
  --mh-danger:#DC2626;
  --mh-danger-hover:#B91C1C;
  --mh-sos-shadow:0 0 0 1px rgba(239,68,68,.18),0 8px 24px rgba(220,38,38,.22),0 0 18px rgba(220,38,38,.16);
  background:var(--mh-bg);
  color:var(--mh-text);
  gap:20px;
  padding:24px;
}
[data-theme="light"] .ai-container {
  --mh-bg:#F5F7FB;
  --mh-card:#FFFFFF;
  --mh-card-soft:#F8FAFC;
  --mh-border:#DCE3EC;
  --mh-border-soft:#E5EAF0;
  --mh-text:#111827;
  --mh-subtle:#334155;
  --mh-muted:#64748B;
  --mh-grid:rgba(100,116,139,.18);
  --mh-shadow:0 8px 22px rgba(15,23,42,.06);
  --mh-danger:#DC2626;
  --mh-danger-hover:#B91C1C;
  --mh-sos-shadow:0 0 0 1px rgba(220,38,38,.14),0 8px 22px rgba(220,38,38,.16),0 0 16px rgba(220,38,38,.10);
}
.ai-container *,
.ai-container *::before,
.ai-container *::after {
  transition:border-color .2s ease, background-color .2s ease, color .2s ease, box-shadow .2s ease;
}
.ai-page-title,
.ai-section-title,
.mh-section-title,
.ai-profile-name,
.ai-vital-value,
.ai-score-number,
.ai-condition-text,
.ai-alert-title,
.mh-chart-title,
.mh-appt-section-title,
.mh-appt-doctor,
.ai-timeline-type,
.ai-report-title {
  color:var(--mh-text);
}
.ai-page-subtitle,
.ai-section-subtitle,
.mh-section-subtitle,
.ai-profile-meta,
.ai-vital-label,
.ai-score-label,
.ai-alert-description,
.mh-chart-unit,
.mh-appt-info,
.ai-timeline-date,
.ai-timeline-doctor,
.ai-report-meta,
.ai-organ-text,
.ai-organ-label {
  color:var(--mh-muted);
}
.ai-page-subtitle strong { color:var(--mh-text) !important; }
.ai-topbar {
  align-items:flex-start;
  justify-content:space-between;
  width:100%;
}
.ai-top-actions {
  margin-left:auto;
  justify-content:flex-end;
}
.ai-action-button.ai-danger {
  min-height:40px;
  padding:0 16px;
  border-radius:12px;
  border:1px solid rgba(255,255,255,.16);
  background:var(--mh-danger);
  color:#fff;
  box-shadow:var(--mh-sos-shadow);
  font-size:13px;
}
.ai-action-button.ai-danger:hover { background:var(--mh-danger-hover); }
[data-theme="light"] .ai-action-button.ai-danger {
  border-color:rgba(220,38,38,.18);
}
.ai-hero-panel,
.ai-insights-section,
.ai-body-section,
.ai-organ-panel,
.mh-chart-panel,
.ai-timeline-section,
.mh-appt-section {
  background:var(--mh-card);
  border:1px solid var(--mh-border);
  box-shadow:var(--mh-shadow);
  border-radius:16px;
  backdrop-filter:none;
}
.ai-profile-section,
.ai-status-section,
.ai-vital-item,
.ai-condition-item,
.ai-risk-tile,
.ai-alert-block,
.mh-appt-card {
  background:var(--mh-card-soft);
  border-color:var(--mh-border);
  box-shadow:none;
}
.ai-profile-meta span,
.ai-live-indicator,
.mh-vbtn {
  background:var(--mh-card);
  border-color:var(--mh-border);
  color:var(--mh-subtle);
}
.ai-section-icon,
.mh-section-icon {
  background:var(--mh-card-soft);
  border-color:var(--mh-border);
  box-shadow:none;
}
.ai-alert-block:hover,
.mh-appt-card:hover,
.mh-chart-panel:hover,
.ai-timeline-card:hover {
  box-shadow:none;
}
.mh-vbtn.act {
  background:rgba(16,185,129,.12);
  color:#10B981;
  border-color:rgba(16,185,129,.24);
}

/* Organ Explorer */
.ai-organ-panel {
  min-height:auto;
  padding:18px;
  display:flex;
  flex-direction:column;
  gap:14px;
}
.ai-organ-header {
  margin-bottom:0;
}
.ai-organ-tabs {
  display:flex;
  flex-wrap:wrap;
  gap:8px;
}
.ai-organ-tab {
  min-height:32px;
  padding:0 11px !important;
  border-radius:999px !important;
  border:1px solid var(--mh-border) !important;
  background:transparent !important;
  color:var(--mh-muted) !important;
  box-shadow:none !important;
  display:inline-flex;
  align-items:center;
  gap:6px;
  font-size:12px !important;
  font-weight:750;
}
.ai-organ-tab.active {
  color:var(--organ-color) !important;
  border-color:color-mix(in srgb, var(--organ-color) 42%, var(--mh-border)) !important;
  background:color-mix(in srgb, var(--organ-color) 10%, transparent) !important;
  transform:none;
}
.ai-organ-content {
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,.92fr);
  gap:14px;
  align-items:start;
}
.ai-organ-summary,
.ai-organ-reports-compact {
  display:flex;
  flex-direction:column;
  gap:10px;
}
.ai-organ-status-row,
.ai-organ-note-block,
.ai-report-card,
.ai-report-empty {
  background:var(--mh-card-soft);
  border:1px solid var(--mh-border);
  border-radius:12px;
  padding:12px;
}
.ai-organ-status-row {
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
}
.ai-organ-label {
  font-size:10px;
  line-height:1.2;
  font-weight:850;
  letter-spacing:.08em;
  text-transform:uppercase;
}
.ai-organ-status-badge {
  min-height:26px;
  padding:0 9px;
  border:1px solid currentColor;
  border-radius:999px;
  display:inline-flex;
  align-items:center;
  gap:7px;
  font-size:11px;
  font-weight:800;
  white-space:nowrap;
}
.ai-organ-status-dot {
  width:7px;
  height:7px;
  border-radius:50%;
}
.ai-organ-note-block {
  display:grid;
  gap:6px;
}
.ai-organ-note-block.compact {
  padding-block:10px;
}
.ai-organ-text {
  font-size:13px;
  line-height:1.45;
}
.ai-organ-text.one-line {
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.ai-report-card {
  min-height:54px;
  display:flex;
  align-items:center;
  gap:10px;
}
.ai-report-mini-icon {
  width:34px;
  height:34px;
  border-radius:9px;
  border:1px solid var(--mh-border);
  display:flex;
  align-items:center;
  justify-content:center;
  flex:0 0 auto;
}
.ai-report-copy {
  min-width:0;
  flex:1;
}
.ai-report-title {
  font-size:13px;
  font-weight:800;
  line-height:1.2;
}
.ai-report-meta {
  margin-top:3px;
  font-size:11px;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.ai-mini-view-btn,
.ai-timeline-view {
  min-height:30px;
  padding:0 10px;
  border-radius:8px;
  border:1px solid var(--mh-border);
  font-size:12px;
  font-weight:800;
  cursor:pointer;
  background:transparent;
  white-space:nowrap;
}
.ai-report-empty {
  color:var(--mh-muted);
  font-size:12px;
  text-align:center;
}

/* Health Trends */
.mh-trends-container {
  display:flex;
  flex-direction:column;
  gap:16px;
}
.mh-chart-grid {
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:16px;
}
.mh-chart-panel {
  min-height:300px;
  padding:18px;
}
.mh-chart-header {
  margin-bottom:14px;
  padding-bottom:12px;
  border-bottom:1px solid var(--mh-border);
}
.mh-chart-title {
  font-size:16px;
}
.mh-chart-number {
  font-size:28px;
}
.mh-chart-content {
  height:210px;
  flex:none;
  align-items:stretch;
}
.mh-chart-tooltip {
  min-width:150px;
  padding:10px 12px;
  border-radius:10px;
  background:var(--mh-card);
  border:1px solid var(--mh-border);
  box-shadow:var(--mh-shadow);
  color:var(--mh-text);
}
.mh-chart-tooltip-date {
  margin-bottom:7px;
  font-size:11px;
  font-weight:850;
  color:var(--mh-muted);
  text-transform:uppercase;
  letter-spacing:.06em;
}
.mh-chart-tooltip-row {
  display:flex;
  align-items:center;
  gap:7px;
  font-size:12px;
  color:var(--mh-subtle);
}
.mh-chart-tooltip-row + .mh-chart-tooltip-row {
  margin-top:5px;
}
.mh-chart-tooltip-row strong {
  margin-left:auto;
  color:var(--mh-text);
}
.mh-chart-tooltip-dot {
  width:7px;
  height:7px;
  border-radius:50%;
}

/* Compact Timeline */
.ai-timeline-section {
  min-height:auto;
  padding:18px;
}
.ai-timeline {
  padding-left:24px;
}
.ai-timeline::before {
  left:7px;
  top:7px;
  bottom:7px;
  width:1px;
  background:var(--mh-border);
}
.ai-timeline-item {
  margin-bottom:10px;
}
.ai-timeline-item:last-child {
  margin-bottom:0;
}
.ai-timeline-dot {
  left:-22px;
  top:19px;
  width:10px;
  height:10px;
  border:2px solid var(--mh-card);
  box-shadow:none !important;
  font-size:0;
}
.ai-timeline-card {
  min-height:58px;
  padding:12px 14px;
  border-radius:12px;
  background:var(--mh-card-soft);
  border:1px solid var(--mh-border);
  display:grid;
  grid-template-columns:minmax(0,1fr) auto;
  align-items:center;
  gap:12px;
}
.ai-timeline-main {
  min-width:0;
  display:grid;
  grid-template-columns:minmax(0,1fr) auto;
  align-items:start;
  gap:12px;
}
.ai-timeline-type {
  font-size:14px;
  font-weight:850;
}
.ai-timeline-doctor {
  margin-top:3px;
  font-size:12px;
  font-weight:650;
}
.ai-timeline-date {
  text-align:right;
  font-size:12px;
}
.ai-timeline-view {
  justify-self:end;
}

@media (max-width:1100px) {
  .ai-organ-content,
  .mh-chart-grid {
    grid-template-columns:1fr;
  }
}
@media (max-width:760px) {
  .ai-topbar {
    align-items:stretch;
  }
  .ai-top-actions,
  .ai-action-button.ai-danger {
    width:100%;
  }
  .ai-action-button.ai-danger {
    justify-content:center;
  }
  .ai-organ-panel,
  .mh-chart-panel,
  .ai-timeline-section {
    padding:16px;
  }
  .ai-timeline-card,
  .ai-timeline-main {
    grid-template-columns:1fr;
  }
  .ai-timeline-date,
  .ai-timeline-view {
    justify-self:start;
    text-align:left;
  }
}
`;



/*  TYPES + DATA  */
type Sev='healthy'|'warn'|'moderate'|'critical';
interface BPart{id:string;label:string;condition:string;sev:Sev;report:string;organKey?:string}
interface TipState{part:BPart;x:number;y:number}

const SEV_COLOR:Record<Sev,string>={healthy:'#B0BCCB',warn:'#D4A020',moderate:'#D07020',critical:'#C83030'};

const FRONT:BPart[]=[
  {id:'head',      label:'Head',          condition:'Migraine Detected',       sev:'moderate',report:'MRI Brain - Feb 2026',  organKey:'Head'},
  {id:'l-delt',    label:'L Deltoid',     condition:'Healthy',                  sev:'healthy', report:'No issues'},
  {id:'r-delt',    label:'R Deltoid',     condition:'Healthy',                  sev:'healthy', report:'No issues'},
  {id:'chest',     label:'Chest / Heart', condition:'Hypertension - High BP',   sev:'critical',report:'ECG - Mar 2026',        organKey:'Heart'},
  {id:'abs',       label:'Abdomen',       condition:'Healthy',                  sev:'healthy', report:'Liver enzymes normal'},
  {id:'l-oblique', label:'L Oblique',     condition:'Healthy',                  sev:'healthy', report:'No issues'},
  {id:'r-oblique', label:'R Oblique',     condition:'Healthy',                  sev:'healthy', report:'No issues'},
  {id:'l-bicep',   label:'L Bicep',       condition:'Healthy',                  sev:'healthy', report:'No issues'},
  {id:'r-bicep',   label:'R Bicep',       condition:'Healthy',                  sev:'healthy', report:'No issues'},
  {id:'l-fore',    label:'L Forearm',     condition:'Healthy',                  sev:'healthy', report:'No issues'},
  {id:'r-fore',    label:'R Forearm',     condition:'Healthy',                  sev:'healthy', report:'No issues'},
  {id:'l-quad',    label:'L Quadriceps',  condition:'Healthy',                  sev:'healthy', report:'No issues'},
  {id:'r-quad',    label:'R Quadriceps',  condition:'Healthy',                  sev:'healthy', report:'No issues'},
  {id:'l-shin',    label:'L Shin',        condition:'Healthy',                  sev:'healthy', report:'No issues'},
  {id:'r-shin',    label:'R Shin',        condition:'Healthy',                  sev:'healthy', report:'No issues'},
];
const BACK:BPart[]=[
  {id:'head-b',   label:'Head',          condition:'Migraine Detected',        sev:'moderate',report:'MRI Brain - Feb 2026',  organKey:'Head'},
  {id:'traps',    label:'Trapezius',     condition:'Mild Stiffness',           sev:'warn',    report:'Physiotherapy advised'},
  {id:'l-delt-b', label:'L Deltoid',    condition:'Healthy',                   sev:'healthy', report:'No issues'},
  {id:'r-delt-b', label:'R Deltoid',    condition:'Healthy',                   sev:'healthy', report:'No issues'},
  {id:'l-lat',    label:'L Latissimus', condition:'Healthy',                   sev:'healthy', report:'No issues'},
  {id:'r-lat',    label:'R Latissimus', condition:'Healthy',                   sev:'healthy', report:'No issues'},
  {id:'l-bk',     label:'Lower Back',   condition:'L4-L5 Mild Disc Bulge',    sev:'warn',    report:'MRI lumbar - Dec 2025'},
  {id:'r-bk',     label:'Lower Back',   condition:'L4-L5 Mild Disc Bulge',    sev:'warn',    report:'MRI lumbar - Dec 2025'},
  {id:'l-tri',    label:'L Tricep',     condition:'Healthy',                   sev:'healthy', report:'No issues'},
  {id:'r-tri',    label:'R Tricep',     condition:'Healthy',                   sev:'healthy', report:'No issues'},
  {id:'l-glute',  label:'L Glute',      condition:'Healthy',                   sev:'healthy', report:'No issues'},
  {id:'r-glute',  label:'R Glute',      condition:'Healthy',                   sev:'healthy', report:'No issues'},
  {id:'l-ham',    label:'L Hamstring',  condition:'Healthy',                   sev:'healthy', report:'No issues'},
  {id:'r-ham',    label:'R Hamstring',  condition:'Healthy',                   sev:'healthy', report:'No issues'},
  {id:'l-calf',   label:'L Calf',       condition:'Healthy',                   sev:'healthy', report:'No issues'},
  {id:'r-calf',   label:'R Calf',       condition:'Healthy',                   sev:'healthy', report:'No issues'},
];

/*  GRADIENT DEFS 
  Using userSpaceOnUse anchored at (40,80) simulates
  consistent upper-left lighting across ALL muscles
   same technique used in premium anatomy apps        */
const GRAD_DEFS = `
<defs>
  <!--  Grey base: healthy muscle  -->
  <radialGradient id="gM" cx="40" cy="60" r="300" gradientUnits="userSpaceOnUse">
    <stop offset="0%"   stop-color="#DDE7F0"/>
    <stop offset="45%"  stop-color="#B2BFCE"/>
    <stop offset="100%" stop-color="#7A8EA0"/>
  </radialGradient>
  <!-- lighter variant for head / hands -->
  <radialGradient id="gML" cx="40" cy="60" r="300" gradientUnits="userSpaceOnUse">
    <stop offset="0%"   stop-color="#E8F0F7"/>
    <stop offset="50%"  stop-color="#C4D2DE"/>
    <stop offset="100%" stop-color="#92A4B8"/>
  </radialGradient>
  <!-- darker variant for recessed obliques/inner thigh -->
  <radialGradient id="gMD" cx="40" cy="60" r="300" gradientUnits="userSpaceOnUse">
    <stop offset="0%"   stop-color="#CAD6E2"/>
    <stop offset="50%"  stop-color="#A0AEBB"/>
    <stop offset="100%" stop-color="#6E7E90"/>
  </radialGradient>

  <!--  Disease gradients  -->
  <!-- critical / red (hypertension, injury) -->
  <radialGradient id="gCrit" cx="40" cy="60" r="300" gradientUnits="userSpaceOnUse">
    <stop offset="0%"   stop-color="#F2A0A0"/>
    <stop offset="45%"  stop-color="#D44040"/>
    <stop offset="100%" stop-color="#922020"/>
  </radialGradient>
  <!-- moderate / orange (migraine) -->
  <radialGradient id="gMod" cx="40" cy="60" r="300" gradientUnits="userSpaceOnUse">
    <stop offset="0%"   stop-color="#F2B870"/>
    <stop offset="45%"  stop-color="#D07828"/>
    <stop offset="100%" stop-color="#944C10"/>
  </radialGradient>
  <!-- warn / yellow (stiffness, disc) -->
  <radialGradient id="gWarn" cx="40" cy="60" r="300" gradientUnits="userSpaceOnUse">
    <stop offset="0%"   stop-color="#EFD870"/>
    <stop offset="45%"  stop-color="#C8A010"/>
    <stop offset="100%" stop-color="#8C6C00"/>
  </radialGradient>

  <!--  Shadows between muscle groups  -->
  <radialGradient id="gShadow" cx="50%" cy="50%" r="50%">
    <stop offset="0%"   stop-color="#5A6A78" stop-opacity="0"/>
    <stop offset="100%" stop-color="#3A4A58" stop-opacity="0.55"/>
  </radialGradient>

  <!-- drop shadow filter for body -->
  <filter id="fShadow" x="-8%" y="-4%" width="116%" height="112%">
    <feDropShadow dx="2" dy="4" stdDeviation="4" flood-color="#1A2A36" flood-opacity="0.35"/>
  </filter>
</defs>`;

/* Map severity  gradient id */
function gId(sev:Sev, base='gM'): string {
  if(sev==='healthy')  return base;
  if(sev==='critical') return 'gCrit';
  if(sev==='moderate') return 'gMod';
  if(sev==='warn')     return 'gWarn';
  return base;
}

/* Stroke colour per severity */
function gStroke(sev:Sev): string {
  if(sev==='healthy')  return '#5A6A7A';
  if(sev==='critical') return '#8A1818';
  if(sev==='moderate') return '#8A4400';
  if(sev==='warn')     return '#7A6200';
  return '#5A6A7A';
}

/* 
   FRONT BODY SVG
   ViewBox 0 0 220 510  CX=110
   Style: 3D anatomical muscle diagram (matches reference image)
    radial gradients give domed 3D depth to each muscle group
    thin dark strokes define muscle boundaries
    disease-affected muscles use coloured gradients
 */
function FrontBodySVG({parts,onHover,onLeave}:{
  parts:BPart[];onHover:(p:BPart,e:React.MouseEvent)=>void;onLeave:()=>void;
}){
  const pm=Object.fromEntries(parts.map(p=>[p.id,p]));
  const Z=(id:string)=>pm[id]||parts[0];
  const f=(id:string,base='gM')=>`url(#${gId(pm[id]?.sev||'healthy',base)})`;
  const s=(id:string)=>gStroke(pm[id]?.sev||'healthy');
  const SW=0.9; // standard stroke width
  const bp=(id:string,base?:string)=>({
    className:'mz' as const,
    fill:f(id,base),
    stroke:s(id),
    strokeWidth:SW,
    strokeLinejoin:'round' as const,
    onMouseMove:(e:React.MouseEvent)=>onHover(Z(id),e),
    onMouseLeave:onLeave,
  });
  /* static (non-interactive) grey base parts */
  const SP={fill:'url(#gM)',stroke:'#5A6A7A',strokeWidth:SW,strokeLinejoin:'round' as const};
  const SPL={fill:'url(#gML)',stroke:'#5A6A7A',strokeWidth:SW,strokeLinejoin:'round' as const};
  const SPD={fill:'url(#gMD)',stroke:'#5A6A7A',strokeWidth:SW,strokeLinejoin:'round' as const};

  return (
    <svg viewBox="0 0 220 510" width="200" height="464" style={{display:'block',overflow:'visible'}}
      dangerouslySetInnerHTML={undefined}>

      {/* inject gradient defs via dangerouslySetInnerHTML wrapper workaround */}
      <defs>
        {/* grey healthy */}
        <radialGradient id="gM" cx="40" cy="60" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#DDE7F0"/>
          <stop offset="45%"  stopColor="#B2BFCE"/>
          <stop offset="100%" stopColor="#7A8EA0"/>
        </radialGradient>
        <radialGradient id="gML" cx="40" cy="60" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#E8F0F7"/>
          <stop offset="50%"  stopColor="#C4D2DE"/>
          <stop offset="100%" stopColor="#92A4B8"/>
        </radialGradient>
        <radialGradient id="gMD" cx="40" cy="60" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#CAD6E2"/>
          <stop offset="50%"  stopColor="#A0AEBB"/>
          <stop offset="100%" stopColor="#6E7E90"/>
        </radialGradient>
        {/* disease colours */}
        <radialGradient id="gCrit" cx="40" cy="60" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#F2A0A0"/>
          <stop offset="45%"  stopColor="#D44040"/>
          <stop offset="100%" stopColor="#922020"/>
        </radialGradient>
        <radialGradient id="gMod" cx="40" cy="60" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#F2B870"/>
          <stop offset="45%"  stopColor="#D07828"/>
          <stop offset="100%" stopColor="#944C10"/>
        </radialGradient>
        <radialGradient id="gWarn" cx="40" cy="60" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#EFD870"/>
          <stop offset="45%"  stopColor="#C8A010"/>
          <stop offset="100%" stopColor="#8C6C00"/>
        </radialGradient>
        <filter id="fBodyShadow" x="-10%" y="-4%" width="120%" height="116%">
          <feDropShadow dx="2" dy="5" stdDeviation="5" floodColor="#1A2A36" floodOpacity="0.3"/>
        </filter>
        <filter id="fMuscleShadow">
          <feGaussianBlur stdDeviation="1.2" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/*  FEET  */}
      <path {...SP}
        d="M 61,465 C 50,467 41,472 36,480 C 33,487 37,493 47,495
           C 58,497 74,494 82,487 C 87,481 85,473 81,469 Z"/>
      <path {...SP}
        d="M 159,465 C 170,467 179,472 184,480 C 187,487 183,493 173,495
           C 162,497 146,494 138,487 C 133,481 135,473 139,469 Z"/>

      {/*  LOWER LEGS (shins)  */}
      <path {...bp('l-shin')}
        d="M 58,400 C 53,416 51,438 52,456 C 53,470 57,482 64,488
           C 70,492 80,492 86,487 C 91,473 91,453 90,434 C 89,416 87,400 84,391 Z"/>
      {/* tibialis peak */}
      <path {...SPL}
        d="M 62,406 C 60,420 60,438 62,453 C 63,462 66,470 69,476
           C 72,471 74,460 74,446 C 74,430 72,414 70,403 Z"
        style={{opacity:0.7}}/>

      <path {...bp('r-shin')}
        d="M 162,400 C 167,416 169,438 168,456 C 167,470 163,482 156,488
           C 150,492 140,492 134,487 C 129,473 129,453 130,434 C 131,416 133,400 136,391 Z"/>
      <path {...SPL}
        d="M 158,406 C 160,420 160,438 158,453 C 157,462 154,470 151,476
           C 148,471 146,460 146,446 C 146,430 148,414 150,403 Z"
        style={{opacity:0.7}}/>

      {/*  KNEECAPS  */}
      <path {...SPL}
        d="M 54,386 C 50,393 50,405 56,412 C 62,418 74,419 80,413
           C 86,406 85,394 80,387 C 74,381 60,381 54,386 Z"/>
      <path {...SPL}
        d="M 166,386 C 170,393 170,405 164,412 C 158,418 146,419 140,413
           C 134,406 135,394 140,387 C 146,381 160,381 166,386 Z"/>


      {/*  UPPER LEGS (thighs)  */}
      {/* Left thigh  single clean shape */}
      <path {...bp('l-quad')}
        d="M 66,272 C 56,286 51,308 50,330 C 48,352 52,372 58,386
           C 64,394 74,397 82,392 C 88,380 89,358 88,336 C 87,312 83,288 78,272 Z"/>

      {/* Right thigh  single clean shape */}
      <path {...bp('r-quad')}
        d="M 154,272 C 164,286 169,308 170,330 C 172,352 168,372 162,386
           C 156,394 146,397 138,392 C 132,380 131,358 132,336 C 133,312 137,288 142,272 Z"/>





      {/*  TORSO BASE (background)  */}
      <path {...SP}
        d="M 54,128 C 48,138 46,156 46,175 C 46,196 50,218 56,238
           C 60,253 65,265 70,272 L 150,272 C 155,265 160,253 164,238
           C 170,218 174,196 174,175 C 174,156 172,138 166,128 Z"/>

      {/*  OBLIQUES  */}
      <path {...bp('l-oblique','gMD')}
        d="M 56,150 C 50,166 49,184 52,202 C 55,220 62,238 70,254
           C 74,262 82,268 93,265 C 95,253 95,238 92,222 C 89,204 83,186 77,166
           C 73,152 64,146 58,148 Z"/>
      <path {...bp('r-oblique','gMD')}
        d="M 164,150 C 170,166 171,184 168,202 C 165,220 158,238 150,254
           C 146,262 138,268 127,265 C 125,253 125,238 128,222 C 131,204 137,186 143,166
           C 147,152 156,146 162,148 Z"/>

      {/*  RECTUS ABDOMINIS  */}
      <path {...bp('abs')}
        d="M 98,186 C 94,196 93,208 94,222 C 95,237 98,252 103,264
           C 106,271 110,274 110,274 C 110,274 114,271 117,264
           C 122,252 125,237 126,222 C 127,208 126,196 122,186
           C 119,179 115,175 110,175 C 105,175 101,179 98,186 Z"/>
      {/* ab segments (horizontal division lines) */}
      {[201,217,234].map(y=>(
        <path key={y} fill="none" stroke="#5A6A7A" strokeWidth="0.75" strokeOpacity="0.75"
          d={`M 95,${y} Q 110,${y-2} 125,${y}`}/>
      ))}
      {/* midline linea alba */}
      <line x1="110" y1="177" x2="110" y2="272" stroke="#5A6A7A" strokeWidth="0.65" strokeOpacity="0.65"/>
      {/* serratus ant bumps */}
      {[178,192,207].map((y,i)=>(
        <path key={y} fill="url(#gMD)" stroke="#5A6A7A" strokeWidth="0.5"
          d={`M ${54+i},${y} C ${52+i},${y+6} ${52+i},${y+12} ${55+i},${y+16} C ${57+i},${y+12} ${58+i},${y+6} ${55+i},${y} Z`}/>
      ))}
      {[178,192,207].map((y,i)=>(
        <path key={y+'r'} fill="url(#gMD)" stroke="#5A6A7A" strokeWidth="0.5"
          d={`M ${166-i},${y} C ${168-i},${y+6} ${168-i},${y+12} ${165-i},${y+16} C ${163-i},${y+12} ${162-i},${y+6} ${165-i},${y} Z`}/>
      ))}

      {/*  CHEST / PECTORALS  */}
      <path {...bp('chest')}
        d="M 56,128 C 52,138 51,152 56,168 C 62,182 72,194 90,198
           C 100,198 108,196 112,192 C 108,178 102,162 94,148
           C 86,134 74,124 60,124 Z"/>
      <path {...bp('chest')}
        d="M 164,128 C 168,138 169,152 164,168 C 158,182 148,194 130,198
           C 120,198 112,196 108,192 C 112,178 118,162 126,148
           C 134,134 146,124 160,124 Z"/>
      {/* pec line */}
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.8" strokeOpacity="0.7"
        d="M 58,154 C 70,147 88,146 110,153"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.8" strokeOpacity="0.7"
        d="M 162,154 C 150,147 132,146 110,153"/>
      {/* sternum */}
      <line x1="110" y1="128" x2="110" y2="198" stroke="#4A5A6A" strokeWidth="0.8" strokeOpacity="0.6"/>
      {/* clavicles */}
      <path fill="none" stroke="#4A5A6A" strokeWidth="1.1" strokeLinecap="round"
        d="M 100,126 C 90,130 76,132 60,128"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="1.1" strokeLinecap="round"
        d="M 120,126 C 130,130 144,132 160,128"/>

      {/*  DELTOIDS  */}
      <path {...bp('l-delt')}
        d="M 58,124 C 44,126 32,138 27,155 C 22,171 27,188 37,197
           C 46,205 59,206 67,198 C 74,188 76,174 74,158 C 72,142 66,125 58,124 Z"/>
      {/* delt lines */}
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.65" strokeOpacity="0.65"
        d="M 31,163 C 40,156 53,154 64,160"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.6" strokeOpacity="0.55"
        d="M 28,178 C 36,172 48,170 58,175"/>

      <path {...bp('r-delt')}
        d="M 162,124 C 176,126 188,138 193,155 C 198,171 193,188 183,197
           C 174,205 161,206 153,198 C 146,188 144,174 146,158 C 148,142 154,125 162,124 Z"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.65" strokeOpacity="0.65"
        d="M 189,163 C 180,156 167,154 156,160"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.6" strokeOpacity="0.55"
        d="M 192,178 C 184,172 172,170 162,175"/>

      {/* front trapezius slope */}
      <path {...SP}
        d="M 100,124 C 91,128 78,130 60,128 L 58,132 C 70,132 84,130 96,128 Z"/>
      <path {...SP}
        d="M 120,124 C 129,128 142,130 160,128 L 162,132 C 150,132 136,130 124,128 Z"/>

      {/*  UPPER ARMS (biceps)  */}
      {/* L upper arm base */}
      <path {...SP}
        d="M 38,192 C 31,208 28,226 28,242 C 28,258 33,272 41,282
           C 47,288 57,290 64,284 C 70,274 72,258 71,242 C 70,224 66,206 61,194 Z"/>
      {/* L bicep (slightly lighter domed shape) */}
      <path {...bp('l-bicep','gML')}
        d="M 34,210 C 30,222 30,238 34,251 C 37,260 44,266 51,263
           C 57,257 59,244 57,230 C 55,217 51,207 47,205 Z"/>
      {/* brachialis bump */}
      <path {...SPD}
        d="M 28,224 C 25,234 26,246 30,254 C 33,258 37,260 41,256
           C 38,246 37,234 36,224 Z"/>
      {/* bicep peak line */}
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.65" strokeOpacity="0.6"
        d="M 30,234 C 36,228 46,228 52,234"/>

      {/* R upper arm base */}
      <path {...SP}
        d="M 182,192 C 189,208 192,226 192,242 C 192,258 187,272 179,282
           C 173,288 163,290 156,284 C 150,274 148,258 149,242 C 150,224 154,206 159,194 Z"/>
      <path {...bp('r-bicep','gML')}
        d="M 186,210 C 190,222 190,238 186,251 C 183,260 176,266 169,263
           C 163,257 161,244 163,230 C 165,217 169,207 173,205 Z"/>
      <path {...SPD}
        d="M 192,224 C 195,234 194,246 190,254 C 187,258 183,260 179,256
           C 182,246 183,234 184,224 Z"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.65" strokeOpacity="0.6"
        d="M 190,234 C 184,228 174,228 168,234"/>

      {/*  FOREARMS  */}
      <path {...bp('l-fore','gM')}
        d="M 27,284 C 22,300 20,318 20,334 C 20,348 25,362 33,370
           C 40,376 51,378 57,371 C 63,361 65,345 63,329 C 61,311 56,295 51,283 Z"/>
      {/* brachioradialis ridge */}
      <path fill="url(#gMD)" stroke="#5A6A7A" strokeWidth="0.6"
        d="M 48,288 C 46,302 46,318 48,332 C 50,342 54,350 57,354
           C 59,346 60,332 58,318 C 56,304 54,292 51,285 Z"/>

      <path {...bp('r-fore','gM')}
        d="M 193,284 C 198,300 200,318 200,334 C 200,348 195,362 187,370
           C 180,376 169,378 163,371 C 157,361 155,345 157,329 C 159,311 164,295 169,283 Z"/>
      <path fill="url(#gMD)" stroke="#5A6A7A" strokeWidth="0.6"
        d="M 172,288 C 174,302 174,318 172,332 C 170,342 166,350 163,354
           C 161,346 160,332 162,318 C 164,304 166,292 169,285 Z"/>

      {/*  HANDS  */}
      <path {...SPL}
        d="M 20,372 C 15,379 14,391 19,400 C 24,407 36,409 47,404
           C 55,399 58,388 54,378 C 51,370 46,366 41,366 Z"/>
      <path {...SPL}
        d="M 200,372 C 205,379 206,391 201,400 C 196,407 184,409 173,404
           C 165,399 162,388 166,378 C 169,370 174,366 179,366 Z"/>

      {/*  NECK  */}
      <path {...SP}
        d="M 98,100 C 94,108 93,118 93,128 C 93,132 95,136 99,138
           L 121,138 C 125,136 127,132 127,128 C 127,118 126,108 122,100 Z"/>
      {/* SCM lines */}
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.75" strokeOpacity="0.6"
        d="M 101,102 C 99,111 99,122 101,136"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.75" strokeOpacity="0.6"
        d="M 119,102 C 121,111 121,122 119,136"/>

      {/*  HEAD  */}
      <path {...bp('head','gML')}
        d="M 110,12 C 90,12 74,22 68,38 C 62,54 62,72 70,86
           C 78,100 92,108 110,108 C 128,108 142,100 150,86
           C 158,72 158,54 152,38 C 146,22 130,12 110,12 Z"/>
      {/* hair cap (slightly darkened top) */}
      <path fill="url(#gMD)" stroke="none" strokeOpacity="0"
        d="M 110,12 C 90,12 74,22 68,38 C 78,22 92,14 110,13
           C 128,14 142,22 152,38 C 146,22 130,12 110,12 Z"
        style={{opacity:0.65}}/>
      {/* ear L */}
      <path {...SPL}
        d="M 68,55 C 62,58 59,65 60,73 C 61,81 65,86 68,88
           C 69,84 70,78 70,72 C 70,66 70,60 68,55 Z"/>
      {/* ear R */}
      <path {...SPL}
        d="M 152,55 C 158,58 161,65 160,73 C 159,81 155,86 152,88
           C 151,84 150,78 150,72 C 150,66 150,60 152,55 Z"/>

      {/*  CRITICAL PULSE RING  */}
      {parts.filter(p=>p.sev==='critical').map(p=>(
        <circle key={p.id+'-ring'} cx="110" cy="163" r="34"
          fill="none" stroke="#D44040" strokeWidth="2.5" strokeOpacity=".4"
          style={{animation:'mhRing 2s ease-out infinite',transformOrigin:'110px 163px',pointerEvents:'none'}}/>
      ))}
    </svg>
  );
}

/*  BACK BODY SVG 
   Same 3D anatomical muscle chart style, posterior view
 */
function BackBodySVG({parts,onHover,onLeave}:{
  parts:BPart[];onHover:(p:BPart,e:React.MouseEvent)=>void;onLeave:()=>void;
}){
  const pm=Object.fromEntries(parts.map(p=>[p.id,p]));
  const Z=(id:string)=>pm[id]||parts[0];
  const f=(id:string,base='gM')=>`url(#${gId(pm[id]?.sev||'healthy',base)})`;
  const s=(id:string)=>gStroke(pm[id]?.sev||'healthy');
  const SW=0.9;
  const bp=(id:string,base?:string)=>({
    className:'mz' as const,fill:f(id,base||'gM'),stroke:s(id),strokeWidth:SW,strokeLinejoin:'round' as const,
    onMouseMove:(e:React.MouseEvent)=>onHover(Z(id),e),onMouseLeave:onLeave,
  });
  const SP= {fill:'url(#gM)', stroke:'#5A6A7A',strokeWidth:SW,strokeLinejoin:'round' as const};
  const SPL={fill:'url(#gML)',stroke:'#5A6A7A',strokeWidth:SW,strokeLinejoin:'round' as const};
  const SPD={fill:'url(#gMD)',stroke:'#5A6A7A',strokeWidth:SW,strokeLinejoin:'round' as const};

  return (
    <svg viewBox="0 0 220 510" width="200" height="464" style={{display:'block',overflow:'visible'}}>

      <defs>
        <radialGradient id="gM" cx="180" cy="60" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#DDE7F0"/>
          <stop offset="45%"  stopColor="#B2BFCE"/>
          <stop offset="100%" stopColor="#7A8EA0"/>
        </radialGradient>
        <radialGradient id="gML" cx="180" cy="60" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#E8F0F7"/>
          <stop offset="50%"  stopColor="#C4D2DE"/>
          <stop offset="100%" stopColor="#92A4B8"/>
        </radialGradient>
        <radialGradient id="gMD" cx="180" cy="60" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#CAD6E2"/>
          <stop offset="50%"  stopColor="#A0AEBB"/>
          <stop offset="100%" stopColor="#6E7E90"/>
        </radialGradient>
        <radialGradient id="gCrit" cx="180" cy="60" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#F2A0A0"/>
          <stop offset="45%"  stopColor="#D44040"/>
          <stop offset="100%" stopColor="#922020"/>
        </radialGradient>
        <radialGradient id="gMod" cx="180" cy="60" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#F2B870"/>
          <stop offset="45%"  stopColor="#D07828"/>
          <stop offset="100%" stopColor="#944C10"/>
        </radialGradient>
        <radialGradient id="gWarn" cx="180" cy="60" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#EFD870"/>
          <stop offset="45%"  stopColor="#C8A010"/>
          <stop offset="100%" stopColor="#8C6C00"/>
        </radialGradient>
      </defs>

      {/* feet back */}
      <path {...SP}
        d="M 61,465 C 50,467 41,472 36,480 C 33,487 37,493 47,495 C 58,497 74,494 82,487 C 87,481 85,473 81,469 Z"/>
      <path {...SP}
        d="M 159,465 C 170,467 179,472 184,480 C 187,487 183,493 173,495 C 162,497 146,494 138,487 C 133,481 135,473 139,469 Z"/>

      {/* calves */}
      <path {...bp('l-calf')}
        d="M 54,404 C 50,420 48,442 50,460 C 51,474 56,486 64,492
           C 70,496 80,496 86,490 C 91,476 91,456 89,438 C 87,420 84,404 81,394 Z"/>
      {/* gastrocnemius heads */}
      <path {...SPD}
        d="M 58,408 C 56,422 57,440 60,456 C 62,466 66,474 70,478
           C 73,472 74,460 73,446 C 72,430 69,414 66,405 Z" style={{opacity:0.8}}/>
      <path {...SP}
        d="M 74,410 C 73,422 73,438 74,452 C 75,462 78,470 80,476
           C 83,468 84,454 83,440 C 82,426 79,412 76,405 Z" style={{opacity:0.75}}/>

      <path {...bp('r-calf')}
        d="M 166,404 C 170,420 172,442 170,460 C 169,474 164,486 156,492
           C 150,496 140,496 134,490 C 129,476 129,456 131,438 C 133,420 136,404 139,394 Z"/>
      <path {...SPD}
        d="M 162,408 C 164,422 163,440 160,456 C 158,466 154,474 150,478
           C 147,472 146,460 147,446 C 148,430 151,414 154,405 Z" style={{opacity:0.8}}/>
      <path {...SP}
        d="M 146,410 C 147,422 147,438 146,452 C 145,462 142,470 140,476
           C 137,468 136,454 137,440 C 138,426 141,412 144,405 Z" style={{opacity:0.75}}/>

      {/* knee back */}
      <path {...SPL}
        d="M 50,388 C 45,395 45,408 51,416 C 57,422 70,423 77,416 C 83,408 82,395 76,388 C 70,382 56,382 50,388 Z"/>
      <path {...SPL}
        d="M 170,388 C 175,395 175,408 169,416 C 163,422 150,423 143,416 C 137,408 138,395 144,388 C 150,382 164,382 170,388 Z"/>

      {/* hamstrings */}
      <path {...bp('l-ham')}
        d="M 60,278 C 53,294 49,316 49,337 C 49,360 54,382 62,394
           C 68,400 77,402 84,396 C 88,384 89,362 88,340 C 87,316 83,292 77,274 Z"/>
      <path {...bp('l-ham')}
        d="M 80,276 C 76,294 74,316 75,338 C 76,360 80,380 87,392
           C 92,398 100,400 106,392 C 109,378 108,358 106,338 C 103,316 98,294 92,276 Z"/>
      {/* ham lines */}
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.65" strokeOpacity="0.58"
        d="M 64,302 C 70,296 80,295 88,300"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.6" strokeOpacity="0.5"
        d="M 62,328 C 68,322 78,321 86,326"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.55" strokeOpacity="0.45"
        d="M 63,354 C 69,348 79,347 87,352"/>

      <path {...bp('r-ham')}
        d="M 160,278 C 167,294 171,316 171,337 C 171,360 166,382 158,394
           C 152,400 143,402 136,396 C 132,384 131,362 132,340 C 133,316 137,292 143,274 Z"/>
      <path {...bp('r-ham')}
        d="M 140,276 C 144,294 146,316 145,338 C 144,360 140,380 133,392
           C 128,398 120,400 114,392 C 111,378 112,358 114,338 C 117,316 122,294 128,276 Z"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.65" strokeOpacity="0.58"
        d="M 156,302 C 150,296 140,295 132,300"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.6" strokeOpacity="0.5"
        d="M 158,328 C 152,322 142,321 134,326"/>



      {/* glutes */}
      <path {...bp('l-glute')}
        d="M 62,270 C 55,278 53,290 57,308 C 62,325 76,340 110,342 L 110,270 Z"/>
      <path {...bp('r-glute')}
        d="M 158,270 C 165,278 167,290 163,308 C 158,325 144,340 110,342 L 110,270 Z"/>
      {/* glute crease */}
      <path fill="none" stroke="#4A5A6A" strokeWidth="1" strokeOpacity="0.55"
        d="M 64,318 C 80,328 98,332 110,332 C 122,332 140,328 156,318"/>

      {/* torso back base */}
      <path {...SP}
        d="M 54,128 C 48,138 46,156 46,175 C 46,196 50,218 56,238
           C 60,253 65,265 70,272 L 150,272 C 155,265 160,253 164,238
           C 170,218 174,196 174,175 C 174,156 172,138 166,128 Z"/>

      {/* lower back / erector spinae */}
      <path {...bp('l-bk')}
        d="M 100,190 C 96,204 94,220 96,238 C 98,254 103,266 110,272 L 110,190 Z"/>
      <path {...bp('r-bk')}
        d="M 120,190 C 124,204 126,220 124,238 C 122,254 117,266 110,272 L 110,190 Z"/>
      {/* erector columns */}
      <line x1="107" y1="185" x2="107" y2="270" stroke="#4A5A6A" strokeWidth="0.7" strokeOpacity="0.7"/>
      <line x1="113" y1="185" x2="113" y2="270" stroke="#4A5A6A" strokeWidth="0.7" strokeOpacity="0.7"/>

      {/* lats */}
      <path {...bp('l-lat')}
        d="M 54,134 C 48,148 47,164 52,182 C 57,200 68,220 82,238
           C 90,248 101,258 116,262 C 118,250 116,234 110,216 C 104,198 94,178 82,160
           C 72,144 62,132 56,132 Z"/>
      {/* lat striations */}
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.6" strokeOpacity="0.55"
        d="M 57,158 C 66,152 80,150 92,158"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.55" strokeOpacity="0.5"
        d="M 54,178 C 64,170 78,168 92,176"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.5" strokeOpacity="0.45"
        d="M 54,200 C 64,192 80,190 96,198"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.5" strokeOpacity="0.4"
        d="M 57,222 C 68,214 84,212 100,220"/>

      <path {...bp('r-lat')}
        d="M 166,134 C 172,148 173,164 168,182 C 163,200 152,220 138,238
           C 130,248 119,258 104,262 C 102,250 104,234 110,216 C 116,198 126,178 138,160
           C 148,144 158,132 164,132 Z"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.6" strokeOpacity="0.55"
        d="M 163,158 C 154,152 140,150 128,158"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.55" strokeOpacity="0.5"
        d="M 166,178 C 156,170 142,168 128,176"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.5" strokeOpacity="0.45"
        d="M 166,200 C 156,192 140,190 124,198"/>

      {/* infraspinatus / teres */}
      <path {...SPD}
        d="M 63,144 C 58,156 58,170 64,182 C 70,190 82,195 92,190
           C 94,180 92,166 88,154 C 82,142 71,140 65,142 Z" style={{opacity:0.9}}/>
      <path {...SPD}
        d="M 157,144 C 162,156 162,170 156,182 C 150,190 138,195 128,190
           C 126,180 128,166 132,154 C 138,142 149,140 155,142 Z" style={{opacity:0.9}}/>

      {/* trapezius */}
      <path {...bp('traps')}
        d="M 110,128 C 100,132 86,136 70,134 C 62,130 56,128 54,130
           C 58,136 66,140 78,140 C 92,140 108,136 110,134
           C 112,136 128,140 142,140 C 154,140 162,136 166,130
           C 164,128 158,130 150,134 C 134,136 120,132 110,128 Z"/>
      {/* upper trap */}
      <path {...bp('traps')}
        d="M 94,108 C 85,114 74,120 62,124 C 58,128 58,132 66,132
           C 80,132 98,128 110,124 C 122,128 140,132 154,132
           C 162,132 162,128 158,124 C 146,120 135,114 126,108 Z"/>
      {/* rhomboid area */}
      <path {...SPD}
        d="M 96,140 C 93,150 93,162 96,174 C 99,180 106,183 110,182
           C 114,183 121,180 124,174 C 127,162 127,150 124,140 Z" style={{opacity:0.85}}/>

      {/* posterior deltoids */}
      <path {...bp('l-delt-b')}
        d="M 58,124 C 44,126 32,138 27,155 C 22,171 27,188 37,197
           C 46,205 59,206 67,198 C 74,188 76,174 74,158 C 72,142 66,125 58,124 Z"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.65" strokeOpacity="0.6"
        d="M 31,163 C 40,156 53,154 64,160"/>
      <path {...bp('r-delt-b')}
        d="M 162,124 C 176,126 188,138 193,155 C 198,171 193,188 183,197
           C 174,205 161,206 153,198 C 146,188 144,174 146,158 C 148,142 154,125 162,124 Z"/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.65" strokeOpacity="0.6"
        d="M 189,163 C 180,156 167,154 156,160"/>

      {/* triceps */}
      <path {...bp('l-tri')}
        d="M 28,196 C 22,212 20,230 21,247 C 22,261 28,275 38,283
           C 45,289 56,290 62,282 C 68,272 70,255 68,238 C 66,220 61,202 56,193 Z"/>
      {/* tricep long head accent */}
      <path {...SPD}
        d="M 27,218 C 25,230 26,244 30,255 C 33,262 38,266 43,262
           C 39,250 38,236 37,223 Z" style={{opacity:0.8}}/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.7" strokeOpacity="0.65"
        d="M 26,228 C 32,222 44,222 54,228"/>

      <path {...bp('r-tri')}
        d="M 192,196 C 198,212 200,230 199,247 C 198,261 192,275 182,283
           C 175,289 164,290 158,282 C 152,272 150,255 152,238 C 154,220 159,202 164,193 Z"/>
      <path {...SPD}
        d="M 193,218 C 195,230 194,244 190,255 C 187,262 182,266 177,262
           C 181,250 182,236 183,223 Z" style={{opacity:0.8}}/>
      <path fill="none" stroke="#4A5A6A" strokeWidth="0.7" strokeOpacity="0.65"
        d="M 194,228 C 188,222 176,222 166,228"/>

      {/* forearms back */}
      <path {...SPD}
        d="M 20,285 C 15,301 14,319 16,335 C 18,349 24,363 33,370
           C 40,376 51,377 57,369 C 63,358 65,342 63,326 C 61,308 56,292 51,283 Z"/>
      <path {...SPD}
        d="M 200,285 C 205,301 206,319 204,335 C 202,349 196,363 187,370
           C 180,376 169,377 163,369 C 157,358 155,342 157,326 C 159,308 164,292 169,283 Z"/>

      {/* hands back */}
      <path {...SPL}
        d="M 15,372 C 10,379 9,391 14,400 C 19,407 31,409 43,403 C 51,398 54,387 50,377 C 46,369 41,365 36,365 Z"/>
      <path {...SPL}
        d="M 205,372 C 210,379 211,391 206,400 C 201,407 189,409 177,403 C 169,398 166,387 170,377 C 174,369 179,365 184,365 Z"/>

      {/* neck */}
      <path {...SP}
        d="M 98,100 C 94,108 93,118 93,128 C 93,132 95,136 99,138 L 121,138
           C 125,136 127,132 127,128 C 127,118 126,108 122,100 Z"/>
      <line x1="103" y1="102" x2="103" y2="138" stroke="#4A5A6A" strokeWidth="0.7" strokeOpacity="0.55"/>
      <line x1="117" y1="102" x2="117" y2="138" stroke="#4A5A6A" strokeWidth="0.7" strokeOpacity="0.55"/>

      {/* head back */}
      <path {...bp('head-b','gML')}
        d="M 110,12 C 90,12 74,22 68,38 C 62,54 62,72 70,86 C 78,100 92,108 110,108
           C 128,108 142,100 150,86 C 158,72 158,54 152,38 C 146,22 130,12 110,12 Z"/>
      <path fill="url(#gMD)" stroke="none"
        d="M 110,12 C 90,12 74,22 68,38 C 78,22 92,14 110,13 C 128,14 142,22 152,38
           C 146,22 130,12 110,12 Z" style={{opacity:0.6}}/>
      <path {...SPL}
        d="M 68,55 C 62,58 59,65 60,73 C 61,81 65,86 68,88 C 69,84 70,78 70,72 C 70,66 70,60 68,55 Z"/>
      <path {...SPL}
        d="M 152,55 C 158,58 161,65 160,73 C 159,81 155,86 152,88 C 151,84 150,78 150,72 C 150,66 150,60 152,55 Z"/>

      {/* warn ring */}
      {parts.filter(p=>p.sev==='warn'||p.sev==='moderate').slice(0,1).map(p=>(
        <ellipse key={p.id+'-bw'} cx="110" cy="200" rx="38" ry="32"
          fill="none" stroke={SEV_COLOR[p.sev]} strokeWidth="2" strokeOpacity=".35"
          style={{animation:'mhRing 2.6s ease-out infinite',transformOrigin:'110px 200px',pointerEvents:'none'}}/>
      ))}
    </svg>
  );
}

/*  BODY LEGEND  */
function BodyLegend({sel}:{sel:BPart|null}){
  const s2={healthy:'Healthy',warn:'Warning',moderate:'Moderate',critical:'Critical'} as const;
  const s2c:Record<Sev,string>={healthy:'#38B88A',warn:'#D4A020',moderate:'#D07020',critical:'#C83030'};
  return(
    <div style={{display:'flex',flexDirection:'column',gap:8}}>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6}}>
        {(['healthy','warn','moderate','critical'] as Sev[]).map(sv=>(
          <div key={sv} style={{display:'flex',alignItems:'center',gap:6,padding:'5px 10px',borderRadius:9,background:`${s2c[sv]}10`,border:`1px solid ${s2c[sv]}28`}}>
            <div style={{width:8,height:8,borderRadius:'50%',background:s2c[sv]}}/>
            <span style={{fontSize:9,fontWeight:700,color:'var(--text-muted)'}}>{s2[sv]}</span>
          </div>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {sel
          ?<motion.div key={sel.id} initial={{opacity:0,y:5}} animate={{opacity:1,y:0}} exit={{opacity:0}}
              style={{padding:'11px 13px',borderRadius:13,background:`${s2c[sel.sev]}0e`,border:`1.5px solid ${s2c[sel.sev]}35`}}>
              <div style={{display:'flex',alignItems:'center',gap:7,marginBottom:4}}>
                <div style={{width:8,height:8,borderRadius:'50%',background:s2c[sel.sev]}}/>
                <span style={{fontSize:13,fontWeight:800,color:'var(--text-primary)',fontFamily:'Space Grotesk,sans-serif'}}>{sel.label}</span>
              </div>
              <div style={{fontSize:11,fontWeight:600,color:s2c[sel.sev],marginBottom:3}}>{sel.condition}</div>
              <div style={{fontSize:10,color:'var(--text-muted)',lineHeight:1.5}}>Report: {sel.report}</div>
            </motion.div>
          :<div style={{padding:'11px 13px',borderRadius:13,background:'var(--accent-surface)',border:'1px solid var(--border-color)',textAlign:'center',fontSize:10,color:'var(--text-muted)'}}>
              Hover a muscle group for details
            </div>
        }
      </AnimatePresence>
    </div>
  );
}

/*  ECG  */
function ECGLine({color='#ef4444'}:{color?:string}){
  return <svg width="86" height="20" viewBox="0 0 86 20" style={{opacity:.85}}>
    <path d="M0,10 L10,10 L15,3 L20,17 L25,10 L32,10 L38,10 L43,5 L48,15 L53,10 L62,10 L68,4 L74,16 L80,10 L86,10"
      fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray="300" strokeDashoffset="300"
      style={{filter:`drop-shadow(0 0 2px ${color})`,animation:'mhEcg 2s linear infinite'}}/>
  </svg>;
}

/*  CHART TOOLTIP  */
const CTip=({active,payload,label}:any)=>{
  if(!active||!payload?.length) return null;
  return <div style={{background:'var(--bg-card)',border:'1px solid var(--border-color)',borderRadius:10,padding:'8px 11px',boxShadow:'var(--shadow-lg)'}}>
    <div style={{fontSize:9,color:'var(--text-muted)',marginBottom:4,fontWeight:700}}>{label}</div>
    {payload.map((p:any)=><div key={p.name} style={{display:'flex',alignItems:'center',gap:5,fontSize:11,fontWeight:700,marginBottom:2}}>
      <div style={{width:6,height:6,borderRadius:'50%',background:p.color}}/>
      <span style={{color:'var(--text-muted)',fontWeight:400}}>{p.name}:</span>
      <span style={{color:p.color}}>{p.value}</span>
    </div>)}
  </div>;
};

/*  BODY MAP (FRONT + BACK)  */
function BodyTwinMap({
  theme,
  bodyView,
  selectedId,
  onHover,
  onLeave,
  onSelect,
}:{
  theme:'light'|'dark';
  bodyView:'both'|'front'|'back';
  selectedId:string|null;
  onHover:(p:BPart,e:React.MouseEvent)=>void;
  onLeave:()=>void;
  onSelect:(p:BPart)=>void;
}){
  const panelStyle:React.CSSProperties = {
    borderRadius: 22,
    border: '1px solid var(--border-color)',
    background: 'var(--bg-card)',
    boxShadow: 'var(--shadow-md)',
    overflow: 'hidden',
    position: 'relative',
    padding: 14,
  };

  const baseViewBoxFront = '0 0 700 1256';
  const baseViewBoxBack = '742 0 700 1256';

  const regionStyle = (p:BPart, isSel:boolean): React.CSSProperties => {
    const c = ({healthy:'#60A5FA',warn:'#F59E0B',moderate:'#F97316',critical:'#EF4444'} as const)[p.sev];
    const baseOpacity = p.sev==='healthy' ? 0 : (p.sev==='warn' ? 0.20 : p.sev==='moderate' ? 0.26 : 0.34);
    return {
      fill: c,
      fillOpacity: isSel ? 0.60 : baseOpacity,
      stroke: c,
      strokeOpacity: isSel ? 0.78 : 0.32,
      strokeWidth: isSel ? 2.4 : 1.4,
      filter: isSel ? `drop-shadow(0 0 14px ${c}66)` : `drop-shadow(0 0 10px ${c}2c)`,
      transition: 'all .18s ease',
      cursor: 'pointer',
      mixBlendMode: theme==='dark' ? 'screen' : 'multiply',
    };
  };

  const Regions = ({parts, kind}:{parts:BPart[]; kind:'front'|'back'})=>{
    const byKey = Object.fromEntries(parts.map(p=>[(p.organKey||p.id),p])) as Record<string,BPart>;
    const get = (k:string, fb:string)=>byKey[k] || parts.find(p=>p.id===fb) || parts[0];
    const Path = ({k,fb,d}:{k:string;fb:string;d:string})=>{
      const p = get(k,fb);
      const isSel = selectedId===p.id;
      return (
        <path
          d={d}
          style={regionStyle(p,isSel)}
          onMouseMove={(e)=>onHover(p, e as unknown as React.MouseEvent)}
          onMouseLeave={onLeave}
          onClick={()=>onSelect(p)}
        />
      );
    };
    return (
      <>
        <Path k="Head" fb={kind==='front'?'head':'head-b'} d="M350 64 C318 68 296 92 292 126 C288 164 308 197 350 205 C392 197 412 164 408 126 C404 92 382 68 350 64 Z" />
        <Path k="Heart" fb={kind==='front'?'chest':'traps'} d="M248 240 C260 200 296 178 350 170 C404 178 440 200 452 240 C476 320 442 408 350 432 C258 408 224 320 248 240 Z" />
        <Path k="Arms-L" fb={kind==='front'?'l-fore':'l-tri'} d="M176 248 C132 295 120 350 124 420 C128 502 162 566 198 600 C222 620 240 606 238 568 C234 500 240 435 256 372 C274 304 250 254 214 236 C198 228 186 234 176 248 Z" />
        <Path k="Arms-R" fb={kind==='front'?'r-fore':'r-tri'} d="M524 248 C568 295 580 350 576 420 C572 502 538 566 502 600 C478 620 460 606 462 568 C466 500 460 435 444 372 C426 304 450 254 486 236 C502 228 514 234 524 248 Z" />
        <Path k="Feet-L" fb={kind==='front'?'l-shin':'l-calf'} d="M302 560 C266 646 254 744 258 834 C262 930 292 1012 320 1112 C330 1146 350 1146 360 1112 C388 1012 418 930 422 834 C426 744 414 646 378 560 C362 524 318 524 302 560 Z" />
        <Path k="Feet-R" fb={kind==='front'?'r-shin':'r-calf'} d="M398 560 C362 646 350 744 354 834 C358 930 388 1012 416 1112 C426 1146 446 1146 456 1112 C484 1012 514 930 518 834 C522 744 510 646 474 560 C458 524 414 524 398 560 Z" />
      </>
    );
  };

  const BodyPanel = ({title,viewBox,parts,kind}:{title:string;viewBox:string;parts:BPart[];kind:'front'|'back'})=>(
    <div style={{...panelStyle, height:560}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:10}}>
        <div style={{fontSize:12,fontWeight:900,color:'var(--text-primary)',fontFamily:'Space Grotesk,sans-serif'}}>{title}</div>
        <div style={{fontSize:9,color:'var(--text-muted)',fontWeight:800,letterSpacing:'.12em',textTransform:'uppercase'}}>Hover / Click</div>
      </div>
      <div style={{position:'relative', height:'calc(100% - 26px)', borderRadius:18, overflow:'hidden', border:'1px solid var(--border-color)', background:'linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,.25))'}}>
        <svg viewBox={viewBox} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <image href="/anatomy/muscles-front-back.svg" x="0" y="0" width="1442" height="1256" />
        </svg>
        <svg viewBox="0 0 700 1256" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style={{position:'absolute', inset:0}}>
          <Regions parts={parts} kind={kind}/>
        </svg>
      </div>
    </div>
  );

  return (
    <div style={{display:'grid',gridTemplateColumns: bodyView==='both' ? '1fr 1fr' : '1fr', gap:14}}>
      {(bodyView==='front' || bodyView==='both') && (
        <BodyPanel title="Front Body" viewBox={baseViewBoxFront} parts={FRONT} kind="front"/>
      )}
      {(bodyView==='back' || bodyView==='both') && (
        <BodyPanel title="Back Body" viewBox={baseViewBoxBack} parts={BACK} kind="back"/>
      )}
    </div>
  );
}

/* shared dashboard data */
type OrganReport = { t: string; d: string; tag: string };
type OrganInfo = { icon: LucideIcon; status: string; sc: string; notes: string; history: string; reports: OrganReport[] };
type TimelineItem = { id: string; date: string; type: string; icon: LucideIcon; doctor: string; hospital: string; color: string; note: string; has: boolean };
type AppointmentItem = { id: string; doc: string; spec: string; date: string; time?: string; icon: LucideIcon; color: string; status?: 'confirmed' | 'scheduled' };

const organInfo:Record<string,OrganInfo>={
  Head:    {icon:Brain,status:'Moderate - Migraine',     sc:'#f97316',notes:'2-3 episodes per month. Sumatriptan 50mg available.',history:'Since 2022. EEG normal.',    reports:[{t:'MRI Brain',d:'Feb 5 2026',tag:'Neurology'},{t:'EEG',d:'Nov 2025',tag:'Neurology'}]},
  Heart:   {icon:HeartPulse,status:'Critical - Hypertension', sc:'#ef4444',notes:'BP range 125-132/80-84. Amlodipine 5mg.',history:'Diagnosed Jan 2025.',             reports:[{t:'ECG',d:'Mar 28 2026',tag:'Cardiology'},{t:'Echo',d:'Jan 15 2026',tag:'Cardiology'}]},
  Lungs:   {icon:Wind,status:'Healthy',                 sc:'#10b981',notes:'SpO2 97-99%.',history:'Non-smoker.',                                   reports:[{t:'Chest X-Ray',d:'Mar 28 2026',tag:'Radiology'}]},
  Eyes:    {icon:Eye,status:'Mild - Digital Strain',   sc:'#f59e0b',notes:'Vision 6/6.',history:'First exam Dec 2024.',                            reports:[{t:'Eye Exam',d:'Mar 15 2026',tag:'Ophthalmology'}]},
  Kidneys: {icon:Activity,status:'Healthy',                 sc:'#10b981',notes:'Creatinine 0.9.',history:'No stones.',                                   reports:[{t:'KFT',d:'Apr 10 2026',tag:'Biochem'}]},
};
const medTimeline:TimelineItem[]=[
  {id:'t1',date:'Apr 10 2026',type:'Blood Test',icon:FlaskConical,doctor:'Dr. R. Mehta',hospital:'Amrit Sparsh Lab',color:'#10b981',note:'CBC + Lipid - all normal.',has:true},
  {id:'t2',date:'Mar 28 2026',type:'Cardiology',icon:HeartPulse,doctor:'Dr. Priya Sharma',hospital:'Amrit Heart Care',color:'#ef4444',note:'BP management follow-up.',has:true},
  {id:'t3',date:'Mar 15 2026',type:'Eye Checkup',icon:Eye,doctor:'Dr. S. Gupta',hospital:'City Eye Clinic',color:'#06b6d4',note:'Vision 6/6. Digital strain noted.',has:false},
  {id:'t4',date:'Feb 22 2026',type:'Neurology',icon:Brain,doctor:'Dr. A. Verma',hospital:'Amrit Neuro Centre',color:'#8b5cf6',note:'Migraine - sumatriptan prescribed.',has:true},
];
const pastA:AppointmentItem[]=[{id:'p1',doc:'Dr. R. Mehta',spec:'Pathology',date:'Apr 10 2026',icon:FlaskConical,color:'#10b981'},{id:'p2',doc:'Dr. P. Sharma',spec:'Cardiology',date:'Mar 28 2026',icon:HeartPulse,color:'#ef4444'},{id:'p3',doc:'Dr. A. Verma',spec:'Neurology',date:'Feb 22 2026',icon:Brain,color:'#8b5cf6'}];
const nextA:AppointmentItem[]=[{id:'n1',doc:'Dr. Priya Sharma',spec:'Cardiology',date:'Apr 28 2026',time:'10:00 AM',icon:Stethoscope,color:'#10b981',status:'confirmed'},{id:'n2',doc:'Dr. K. Sinha',spec:'Neurology',date:'May 03 2026',time:'2:00 PM',icon:Brain,color:'#8b5cf6',status:'scheduled'},{id:'n3',doc:'Annual Checkup',spec:'Full Screen',date:'May 15 2026',time:'7:30 AM',icon:Hospital,color:'#06b6d4',status:'scheduled'}];
const aiInsights=[{icon:HeartPulse,color:'#ef4444',bg:'rgba(239,68,68,.07)',title:'BP Rising',desc:'Systolic elevated 5 days. Reduce sodium.'},{icon:Moon,color:'#8b5cf6',bg:'rgba(139,92,246,.07)',title:'Sleep Deficit',desc:'About 8 hours short this week. Keep a consistent schedule.'},{icon:Brain,color:'#f97316',bg:'rgba(249,115,22,.07)',title:'Migraine Risk',desc:'Weather and sleep pattern increase risk. Keep medication available.'},{icon:CheckCircle2,color:'#10b981',bg:'rgba(16,185,129,.07)',title:'SpO2 Optimal',desc:'98% - excellent respiratory health.'}];

/*  RIGHT SIDE PANELS  */
function OrganExplorer(){
  const [sel,setSel]=useState('Heart');const organs=Object.keys(organInfo);const d=organInfo[sel];const SelectedIcon=d.icon;
  return(
    <div className="ai-organ-panel">
      <div className="ai-section-header ai-organ-header">
        <div className="ai-section-icon"><Stethoscope size={22} /></div>
        <div>
          <div className="ai-section-title">Organ Explorer</div>
          <div className="ai-section-subtitle">Focused organ status and recent records</div>
        </div>
      </div>
      
      <div className="ai-organ-tabs">
        {organs.map(o=>{const act=o===sel;const c=organInfo[o].sc;const Icon=organInfo[o].icon;return(
          <motion.button 
            key={o} 
            whileHover={{y:-1}} 
            whileTap={{scale:.97}} 
            onClick={()=>setSel(o)}
            className={`ai-organ-tab ${act?'active':''}`}
            style={{
              '--organ-color': c,
            } as React.CSSProperties}
            aria-pressed={act}
          >
            <Icon size={15} /> {o}
          </motion.button>
        );})}
      </div>
      
      <AnimatePresence mode="wait">
        <motion.div
          key={sel}
          initial={{opacity:0,y:8}}
          animate={{opacity:1,y:0}}
          exit={{opacity:0,y:-8}}
          transition={{duration:.18}}
          className="ai-organ-content"
        >
          <div className="ai-organ-summary">
            <div className="ai-organ-status-row">
              <span className="ai-organ-label">Status</span>
              <span
                className="ai-organ-status-badge"
                style={{color:d.sc,borderColor:`${d.sc}55`,background:`${d.sc}12`}}
              >
                <span className="ai-organ-status-dot" style={{background:d.sc}} />
                {d.status}
              </span>
            </div>

            <div className="ai-organ-note-block">
              <div className="ai-organ-label">Doctor Notes</div>
              <div className="ai-organ-text">{d.notes}</div>
            </div>

            <div className="ai-organ-note-block compact">
              <div className="ai-organ-label">Medical History</div>
              <div className="ai-organ-text one-line">{d.history}</div>
            </div>
          </div>
            
          <div className="ai-organ-reports-compact">
            <div className="ai-organ-label">Reports</div>
            {d.reports.length===0?(
              <div className="ai-report-empty">No reports available</div>
            ):d.reports.map((r:OrganReport,i:number)=>(
              <motion.div 
                key={i} 
                whileHover={{y:-1}} 
                className="ai-report-card"
              >
                <div 
                  className="ai-report-mini-icon"
                  style={{
                    color:d.sc,
                    background:`${d.sc}10`,
                    borderColor:`${d.sc}22`,
                  }}
                >
                  <SelectedIcon size={18} />
                </div>
                <div className="ai-report-copy">
                  <div className="ai-report-title">{r.t}</div>
                  <div className="ai-report-meta">{r.tag} - {r.d}</div>
                </div>
                <motion.button
                  className="ai-mini-view-btn"
                  style={{color:d.sc,borderColor:`${d.sc}44`,background:`${d.sc}10`}}
                  whileHover={{scale:1.02}}
                  whileTap={{scale:.95}}
                >
                  View
                </motion.button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
function Appts(){
  return(
    <div className="mh-appointments-container">
      {/* UPCOMING APPOINTMENTS */}
      <div className="mh-appt-section upcoming">
        <div className="mh-appt-section-title">Upcoming Appointments</div>
        <div className="mh-appt-list">
          {nextA.map((a,i)=>(
            <motion.div 
              key={a.id} 
              initial={{opacity:0,x:20}} 
              animate={{opacity:1,x:0}} 
              transition={{delay:.08*i}}
              className="mh-appt-card"
            >
              <div className="mh-appt-icon" style={{background:`${a.color}10`,border:`1.5px solid ${a.color}24`}}>
                <a.icon size={24} />
              </div>
              <div className="mh-appt-details">
                <div className="mh-appt-doctor">{a.doc}</div>
                <div className="mh-appt-info">{a.spec} - {a.date} - {a.time}</div>
              </div>
              <div className="mh-appt-action">
                <div 
                  className="mh-appt-status"
                  style={{background:`${a.color}14`,borderColor:`${a.color}28`,color:a.color}}
                >
                  {a.status==='confirmed'?'Confirmed':'Scheduled'}
                </div>
                <motion.button
                  className="mh-appt-btn"
                  whileHover={{scale:1.02}}
                  whileTap={{scale:.95}}
                >
                  <Video size={15} /> Join Call
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* PAST APPOINTMENTS */}
      <div className="mh-appt-section past">
        <div className="mh-appt-section-title">Past Appointments</div>
        <div className="mh-appt-list">
          {pastA.map((a,i)=>(
            <motion.div 
              key={a.id} 
              initial={{opacity:0,x:-20}} 
              animate={{opacity:1,x:0}} 
              transition={{delay:.08*i}}
              className="mh-appt-card"
              style={{opacity:0.7}}
            >
              <div className="mh-appt-icon" style={{background:`${a.color}0e`,border:`1.5px solid ${a.color}20`}}>
                <a.icon size={24} />
              </div>
              <div className="mh-appt-details">
                <div className="mh-appt-doctor">{a.doc}</div>
                <div className="mh-appt-info">{a.spec} - {a.date}</div>
              </div>
              <div className="mh-appt-action">
                <div 
                  className="mh-appt-status"
                  style={{background:'rgba(16,185,129,.1)',borderColor:'rgba(16,185,129,.2)',color:'#10b981'}}
                >
                  Completed
                </div>
                <motion.button
                  className="mh-appt-btn"
                  style={{background:'#374151'}}
                  whileHover={{scale:1.02}}
                  whileTap={{scale:.95}}
                >
                  View Report
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
function Timeline(){
  return(
    <div className="ai-timeline-section">
      <div className="ai-section-header">
        <div className="ai-section-icon"><ClipboardList size={22} /></div>
        <div>
          <div className="ai-section-title">Medical History Timeline</div>
          <div className="ai-section-subtitle">Recent visits and clinical documents</div>
        </div>
      </div>
      
      <div className="ai-timeline">
        {medTimeline.map((item,i)=>(
          <motion.div 
            key={item.id} 
            initial={{opacity:0,x:-30}} 
            animate={{opacity:1,x:0}} 
            transition={{delay:.1*i}}
            className="ai-timeline-item"
          >
            <div 
              className="ai-timeline-dot"
              style={{background:item.color,borderColor:item.color}}
            />
            <motion.div 
              whileHover={{x:2}} 
              className="ai-timeline-card"
            >
              <div className="ai-timeline-main">
                <div>
                  <div className="ai-timeline-type">{item.type}</div>
                  <div className="ai-timeline-doctor">{item.doctor}</div>
                </div>
                <div className="ai-timeline-date">{item.date}</div>
              </div>
              <motion.button
                className="ai-timeline-view"
                style={{color:item.color,borderColor:`${item.color}44`,background:`${item.color}10`}}
                whileHover={{scale:1.02}}
                whileTap={{scale:.96}}
              >
                View
              </motion.button>
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ===== AI HEALTHCARE COMMAND CENTER COMPONENTS ===== */

/* LIVE VITALS WITH REAL-TIME UPDATES */
function LiveVitalsDisplay() {
  const [vitals, setVitals] = useState({
    heartRate: 78,
    bloodPressure: { systolic: 128, diastolic: 82 },
    sugar: 95,
    spo2: 98
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setVitals(prev => ({
        heartRate: Math.max(60, Math.min(100, prev.heartRate + (Math.random() - 0.5) * 4)),
        bloodPressure: {
          systolic: Math.max(110, Math.min(140, prev.bloodPressure.systolic + (Math.random() - 0.5) * 3)),
          diastolic: Math.max(70, Math.min(90, prev.bloodPressure.diastolic + (Math.random() - 0.5) * 2))
        },
        sugar: Math.max(80, Math.min(120, prev.sugar + (Math.random() - 0.5) * 2)),
        spo2: Math.max(95, Math.min(100, prev.spo2 + (Math.random() - 0.5) * 1))
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const vitalItems = [
    {
      Icon: HeartPulse,
      label: 'Heart Rate',
      value: Math.round(vitals.heartRate).toString(),
      unit: 'bpm',
      status: vitals.heartRate > 80 ? 'Elevated' : 'Normal',
      color: vitals.heartRate > 80 ? '#f97316' : '#10b981',
      pulse: true
    },
    {
      Icon: Activity,
      label: 'Blood Pressure',
      value: `${Math.round(vitals.bloodPressure.systolic)}/${Math.round(vitals.bloodPressure.diastolic)}`,
      unit: 'mmHg',
      status: vitals.bloodPressure.systolic > 130 ? 'High' : 'Normal',
      color: vitals.bloodPressure.systolic > 130 ? '#ef4444' : '#10b981',
      pulse: false
    },
    {
      Icon: FlaskConical,
      label: 'Blood Sugar',
      value: Math.round(vitals.sugar).toString(),
      unit: 'mg/dL',
      status: vitals.sugar > 100 ? 'Elevated' : 'Normal',
      color: vitals.sugar > 100 ? '#f97316' : '#10b981',
      pulse: false
    },
    {
      Icon: Wind,
      label: 'SpO2',
      value: Math.round(vitals.spo2).toString(),
      unit: '%',
      status: vitals.spo2 < 97 ? 'Low' : 'Excellent',
      color: vitals.spo2 < 97 ? '#f59e0b' : '#10b981',
      pulse: false
    }
  ];

  return (
    <div className="ai-vitals-section">
      {vitalItems.map((vital, index) => (
        <motion.div 
          key={vital.label}
          className="ai-vital-item"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <div className="ai-vital-label">{vital.label}</div>
          <div className="ai-vital-value">
            <span className={vital.pulse ? 'ai-heart-icon' : ''}><vital.Icon size={24} /></span>
            {vital.value}
            <span className="ai-vital-unit">{vital.unit}</span>
          </div>
          <div 
            className="ai-vital-status"
            style={{ 
              background: `${vital.color}15`,
              borderColor: `${vital.color}30`,
              color: vital.color
            }}
          >
            {vital.status}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/* AI HEALTH SCORE PANEL */
function AIHealthScore() {
  const [score, setScore] = useState(78);
  const [conditions] = useState([
    { name: 'Hypertension', color: '#ef4444' },
    { name: 'Migraine', color: '#f97316' }
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setScore(prev => Math.max(65, Math.min(95, prev + (Math.random() - 0.5) * 3)));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="ai-status-section">
      <div className="ai-health-score">
        <div className="ai-score-label">AI Health Score</div>
        <motion.div 
          className="ai-score-number"
          key={score}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          {Math.round(score)}
        </motion.div>
      </div>
      
      <div className="ai-conditions-list">
        {conditions.map((condition) => (
          <div key={condition.name} className="ai-condition-item">
            <div 
              className="ai-condition-dot"
              style={{ background: condition.color }}
            />
            <span className="ai-condition-text">{condition.name}</span>
          </div>
        ))}
      </div>

      <div className="ai-live-indicator">
        <div className="ai-live-dot"></div>
        <span className="ai-live-text">LIVE MONITORING</span>
      </div>
    </div>
  );
}

/* AI INSIGHTS - FULL WIDTH ALERT ENGINE */
function AIInsightsEngine() {
  const alerts = [
    {
      Icon: HeartPulse,
      color: '#ef4444',
      title: 'Blood Pressure Rising',
      description: 'Systolic elevated for 5 consecutive days. Reduce sodium intake and increase physical activity.',
      severity: 'Critical',
      action: 'View Details',
      alertClass: 'ai-alert-critical'
    },
    {
      Icon: Moon,
      color: '#f59e0b',
      title: 'Sleep Pattern Disruption',
      description: 'Average sleep duration decreased by 2 hours this week. Maintain consistent sleep schedule.',
      severity: 'Warning',
      action: 'Sleep Analysis',
      alertClass: 'ai-alert-warning'
    },
    {
      Icon: Brain,
      color: '#f97316',
      title: 'Migraine Risk Elevated',
      description: 'Weather changes + sleep deficit increase migraine probability. Have sumatriptan ready.',
      severity: 'Moderate',
      action: 'Prevention Tips',
      alertClass: 'ai-alert-warning'
    },
    {
      Icon: CheckCircle2,
      color: '#10b981',
      title: 'Respiratory Health Optimal',
      description: 'SpO2 consistently at 98%. Excellent respiratory function and oxygen saturation.',
      severity: 'Positive',
      action: 'View Trends',
      alertClass: 'ai-alert-success'
    }
  ];

  const riskSummary = [
    { label: 'Critical Detection', value: 'BP Spike', color: '#ef4444' },
    { label: 'Warning Signal', value: 'Sleep Deficit', color: '#f59e0b' },
    { label: 'Safe Zone', value: 'SpO2 Stable', color: '#10b981' }
  ];

  return (
    <div className="ai-insights-section">
      <div className="ai-section-header">
        <div className="ai-section-icon"><ShieldCheck size={22} /></div>
        <div>
          <div className="ai-section-title">AI Health Insights</div>
          <div className="ai-section-subtitle">Risk analysis and practical recommendations</div>
        </div>
      </div>

      <div className="ai-decision-strip">
        {riskSummary.map((risk) => (
          <motion.div
            key={risk.label}
            className="ai-risk-tile"
            whileHover={{ y: -2 }}
            style={{ borderColor: `${risk.color}44` }}
          >
            <div className="ai-risk-label">{risk.label}</div>
            <div className="ai-risk-value" style={{ color: risk.color }}>{risk.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="ai-alerts-container">
        {alerts.map((alert, index) => (
          <motion.div
            key={alert.title}
            className={`ai-alert-block ${alert.alertClass}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.15 }}
            whileHover={{ scale: 1.02 }}
          >
            <div 
              className="ai-alert-icon"
              style={{ 
                background: `${alert.color}15`,
                borderColor: `${alert.color}30`
              }}
            >
              <alert.Icon size={24} />
            </div>
            <div className="ai-alert-content">
              <div className="ai-alert-severity" style={{ background: `${alert.color}22`, border: `1px solid ${alert.color}55`, color: alert.color }}>
                {alert.severity}
              </div>
              <div className="ai-alert-title">{alert.title}</div>
              <div className="ai-alert-description">{alert.description}</div>
            </div>
            <motion.button
              className="ai-alert-action"
              style={{ 
                background: alert.color
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
            >
              {alert.action}
            </motion.button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* LARGE TREND CHARTS */
type TrendPoint = {
  label: string;
  systolic?: number;
  diastolic?: number;
  rate?: number;
  fasting?: number;
  post?: number;
};

type TrendChartConfig = {
  title: string;
  currentValue: string;
  unit: string;
  color: string;
  primaryKey: keyof Omit<TrendPoint, 'label'>;
  secondaryKeys?: Array<{ key: keyof Omit<TrendPoint, 'label'>; color: string }>;
  data: TrendPoint[];
};

function TrendTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number | string; color?: string; dataKey?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="mh-chart-tooltip">
      <div className="mh-chart-tooltip-date">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey || entry.name} className="mh-chart-tooltip-row">
          <span className="mh-chart-tooltip-dot" style={{ background: entry.color }} />
          <span>{entry.name || entry.dataKey}</span>
          <strong>{entry.value}</strong>
        </div>
      ))}
    </div>
  );
}

function EnterpriseHealthTrends() {
  const chartData: TrendChartConfig[] = [
    {
      title: 'Blood Pressure Trends',
      currentValue: '128/82',
      unit: 'mmHg',
      color: '#ef4444',
      primaryKey: 'systolic',
      secondaryKeys: [{ key: 'diastolic', color: '#f97316' }],
      data: [
        { label: 'Mon', systolic: 125, diastolic: 80 },
        { label: 'Tue', systolic: 128, diastolic: 82 },
        { label: 'Wed', systolic: 132, diastolic: 85 },
        { label: 'Thu', systolic: 129, diastolic: 83 },
        { label: 'Fri', systolic: 128, diastolic: 82 },
        { label: 'Sat', systolic: 126, diastolic: 81 },
        { label: 'Sun', systolic: 128, diastolic: 82 }
      ]
    },
    {
      title: 'Heart Rate Variability',
      currentValue: '78',
      unit: 'bpm',
      color: '#f43f5e',
      primaryKey: 'rate',
      data: [
        { label: '6AM', rate: 65 },
        { label: '9AM', rate: 72 },
        { label: '12PM', rate: 82 },
        { label: '3PM', rate: 78 },
        { label: '6PM', rate: 75 },
        { label: '9PM', rate: 70 },
        { label: '12AM', rate: 66 }
      ]
    },
    {
      title: 'Blood Sugar Levels',
      currentValue: '95',
      unit: 'mg/dL',
      color: '#f97316',
      primaryKey: 'fasting',
      secondaryKeys: [{ key: 'post', color: '#fbbf24' }],
      data: [
        { label: 'Mon', fasting: 88, post: 122 },
        { label: 'Tue', fasting: 92, post: 118 },
        { label: 'Wed', fasting: 95, post: 130 },
        { label: 'Thu', fasting: 90, post: 125 },
        { label: 'Fri', fasting: 87, post: 119 },
        { label: 'Sat', fasting: 93, post: 128 },
        { label: 'Sun', fasting: 95, post: 132 }
      ]
    }
  ];

  return (
    <div className="mh-trends-container">
      <div className="mh-section-header">
        <div className="mh-section-icon"><BarChart3 size={22} /></div>
        <div>
          <div className="mh-section-title">7-Day Health Trends</div>
          <div className="mh-section-subtitle">Clinical metrics over the past week</div>
        </div>
      </div>

      <div className="mh-chart-grid">
        {chartData.map((chart, index) => (
          <motion.div
            key={chart.title}
            className="mh-chart-panel"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="mh-chart-header">
              <div className="mh-chart-title">{chart.title}</div>
              <div className="mh-chart-value">
                <div 
                  className="mh-chart-number"
                  style={{ color: chart.color }}
                >
                  {chart.currentValue}
                </div>
                <div className="mh-chart-unit">{chart.unit}</div>
              </div>
            </div>
            
            <div className="mh-chart-content">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chart.data} margin={{ top: 6, right: 10, left: -18, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--mh-grid)" strokeDasharray="2 6" />
                  <XAxis 
                    dataKey="label" 
                    stroke="var(--mh-muted)"
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                  />
                  <YAxis
                    stroke="var(--mh-muted)"
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                    width={40}
                  />
                  <Tooltip content={<TrendTooltip />} cursor={{ stroke: 'var(--mh-border)', strokeWidth: 1 }} />
                  <Line
                    type="monotone"
                    dataKey={chart.primaryKey}
                    name={String(chart.primaryKey)}
                    stroke={chart.color}
                    strokeWidth={2.6}
                    dot={{ r: 2.5, strokeWidth: 0, fill: chart.color }}
                    activeDot={{ r: 4, stroke: 'var(--mh-card)', strokeWidth: 2, fill: chart.color }}
                  />
                  {chart.secondaryKeys?.map((secondary) => (
                    <Line
                      key={secondary.key}
                      type="monotone"
                      dataKey={secondary.key}
                      name={String(secondary.key)}
                      stroke={secondary.color}
                      strokeWidth={2.2}
                      dot={{ r: 2.2, strokeWidth: 0, fill: secondary.color }}
                      activeDot={{ r: 3.5, stroke: 'var(--mh-card)', strokeWidth: 2, fill: secondary.color }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* AI HEALTHCARE COMMAND CENTER - MAIN COMPONENT */
export default function MyHealthModule(){
  const {user,theme}=useAppStore();
  const [bodyView,setBodyView]=useState<'both'|'front'|'back'>('both');
  const [tip,setTip]=useState<TipState|null>(null);
  const [sel,setSel]=useState<BPart|null>(null);
  const [pinned,setPinned]=useState<BPart|null>(null);
  const [sos,setSos]=useState(false);

  const handleHover=(part:BPart,e:React.MouseEvent)=>{setTip({part,x:e.clientX,y:e.clientY});setSel(part);};
  const handleLeave=()=>{setTip(null); if(pinned) setSel(pinned);};
  const handleSelect=(part:BPart)=>{setPinned(cur=>cur?.id===part.id?null:part); setSel(part);};
  const selectedId = (pinned?.id || sel?.id) ?? null;

  return(
    <>
      <style>{MH_CSS}</style>
      <div className="ai-container">
        
        {/* TOP BAR */}
        <div className="ai-topbar">
          <div>
            <div className="ai-page-title">
              My Health Dashboard
            </div>
            <div className="ai-page-subtitle">
              Real-time monitoring - Predictive analytics - <strong style={{color:'var(--text-primary)'}}>{user?.name||'Ajay Kumar Sharma'}</strong>
            </div>
          </div>
          <div className="ai-top-actions">
            <motion.button whileHover={{scale:1.04}} whileTap={{scale:.96}} onClick={()=>setSos(p=>!p)}
              className="ai-action-button ai-danger"
              aria-pressed={sos}
              style={{animation:sos?'aiPulse 1.8s infinite':'none'}}>
              <Siren size={16} /> SOS Emergency
            </motion.button>
          </div>
        </div>

        {/* UNIFIED HERO COMMAND PANEL */}
        <motion.div 
          className="ai-hero-panel"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="ai-top-line"></div>
          <div className="ai-scan-line"></div>
          
          {/* Profile Section - LEFT */}
          <div className="ai-profile-section">
            <div className="ai-profile-avatar">
              <img 
                src="/founder.jpeg" 
                alt="Profile" 
                onError={e=>{
                  const img = e.currentTarget;
                  const parent = img.parentElement;
                  img.style.display='none';
                  if (!parent) return;
                  parent.textContent='A';
                  parent.style.display='flex';
                  parent.style.alignItems='center';
                  parent.style.justifyContent='center';
                  parent.style.fontSize='48px';
                  parent.style.fontWeight='800';
                  parent.style.color='#fff';
                  parent.style.background='#3b82f6';
                }}
              />
            </div>
            <div className="ai-profile-info">
              <div className="ai-profile-name">{user?.name||'Ajay Kumar Sharma'}</div>
              <div className="ai-profile-meta">
                <span>Age: {user?.age||'32 years'}</span>
                <span>Blood: {user?.bloodGroup||'O+'}</span>
                <span>Gender: Male</span>
              </div>
            </div>
          </div>

          {/* Vitals Section - CENTER */}
          <LiveVitalsDisplay />

          {/* AI Status - RIGHT */}
          <AIHealthScore />
        </motion.div>

        {/* AI INSIGHTS ENGINE */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          <AIInsightsEngine />
        </motion.div>

        <div className="ai-anatomy-explorer-grid">
          {/* BODY MAP SECTION - UNCHANGED */}
          <motion.div 
            className="ai-body-section"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.8 }}
          >
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:20,marginBottom:32,flexWrap:'wrap'}}>
              <div>
                <div style={{fontSize:22,fontWeight:900,color:'var(--text-primary)',fontFamily:'system-ui,-apple-system,sans-serif'}}>Anatomical Body Map</div>
                <div style={{fontSize:13,color:'var(--text-muted)',marginTop:6}}>Interactive 3D muscle diagram - hover to explore</div>
              </div>
              <div style={{display:'flex',gap:10,background:'var(--accent-surface)',padding:8,borderRadius:999,border:'1px solid var(--border-color)'}}>
                <button className={`mh-vbtn ${bodyView==='front'?'act':''}`} onClick={()=>setBodyView('front')}>Front</button>
                <button className={`mh-vbtn ${bodyView==='back'?'act':''}`}  onClick={()=>setBodyView('back')}>Back</button>
                <button className={`mh-vbtn ${bodyView==='both'?'act':''}`}  onClick={()=>setBodyView('both')}>Both</button>
              </div>
            </div>
            <BodyTwinMap theme={theme==='dark'?'dark':'light'} bodyView={bodyView} selectedId={selectedId} onHover={handleHover} onLeave={handleLeave} onSelect={handleSelect}/>
            <div style={{marginTop:20}}><BodyLegend sel={sel}/></div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
          >
            <OrganExplorer />
          </motion.div>
        </div>

        {/* HEALTH TRENDS */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.8 }}
        >
          <EnterpriseHealthTrends />
        </motion.div>

        {/* MEDICAL TIMELINE */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          <Timeline />
        </motion.div>

        {/* APPOINTMENTS */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.8 }}
        >
          <Appts />
        </motion.div>
      </div>

      {/* TOOLTIP */}
      <AnimatePresence>
        {tip&&(
          <motion.div className="mh-tip" initial={{opacity:0,scale:.9}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.9}} style={{left:tip.x+14,top:tip.y-10}}>
            <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
              <div style={{width:10,height:10,borderRadius:'50%',background:SEV_COLOR[tip.part.sev],flexShrink:0}}/>
              <span style={{fontSize:14,fontWeight:800,color:'var(--text-primary)',fontFamily:'system-ui,-apple-system,sans-serif'}}>{tip.part.label}</span>
            </div>
            <div style={{fontSize:12,fontWeight:600,color:SEV_COLOR[tip.part.sev],marginBottom:4}}>{tip.part.condition}</div>
            <div style={{display:'flex',alignItems:'center',gap:6,fontSize:11,color:'var(--text-muted)',lineHeight:1.5}}><FileText size={12} /> {tip.part.report}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
