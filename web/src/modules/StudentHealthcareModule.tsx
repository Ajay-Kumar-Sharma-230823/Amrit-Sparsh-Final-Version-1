'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BellRing,
  BrainCircuit,
  CalendarDays,
  Clock,
  Download,
  Dumbbell,
  Edit3,
  Eye,
  FileBadge,
  FileHeart,
  FileText,
  Filter,
  MessageCircle,
  Pill,
  Plus,
  Save,
  Search,
  Send,
  Stethoscope,
  Upload,
  Video,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

type ModuleId = 'records' | 'symptoms' | 'doctor' | 'medicines' | 'reminders' | 'activity' | 'certificates';
type Tab = 'Overview' | 'Data' | 'AI Insights';

type StudentModule = {
  id: ModuleId;
  title: string;
  description: string;
  Icon: LucideIcon;
  tone: string;
  metric: string;
};

type Report = {
  id: string;
  name: string;
  type: 'Blood Test' | 'X-Ray' | 'Prescription' | 'Fitness' | 'Certificate';
  date: string;
  size: string;
  url: string;
};

type ChatMessage = { role: 'user' | 'ai'; text: string };
type Reminder = { id: string; title: string; kind: 'Medicine' | 'Checkup'; date: string; time: string; enabled: boolean };
type ActivityLog = { id: string; activity: string; date: string; minutes: number; calories: number };
type CertificateRequest = {
  id: string;
  certificateId: string;
  studentName: string;
  phone: string;
  email: string;
  course: string;
  department: string;
  collegeName: string;
  reason: string;
  startDate: string;
  endDate: string;
  doctorReg: string;
  hodName: string;
  hodEmail: string;
  hodWhatsappNumber: string;
  teacherName?: string;
  teacherEmail?: string;
  teacherWhatsappNumber?: string;
  emailSubject?: string;
  emailMessage?: string;
  whatsappMessage?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  attachments: Array<{ originalName: string; url: string; size: number; field: string }>;
};

const modules: StudentModule[] = [
  { id: 'records', title: 'Digital Health Records', description: 'Uploaded medical reports, prescriptions, certificates, and secure PDF access.', Icon: FileHeart, tone: 'blue', metric: '5 reports' },
  { id: 'symptoms', title: 'AI Symptom Checker', description: 'Chat with a guided health assistant and get practical next-step recommendations.', Icon: BrainCircuit, tone: 'violet', metric: 'Chat ready' },
  { id: 'doctor', title: 'Doctor Consultation', description: 'Find doctors, check availability, book appointments, chat, or start a video call.', Icon: Stethoscope, tone: 'green', metric: '4 doctors' },
  { id: 'medicines', title: 'Medicines & Prescriptions', description: 'Prescription history, medicine list, reorder actions, and prescription PDFs.', Icon: Pill, tone: 'amber', metric: '3 active' },
  { id: 'reminders', title: 'Health Reminders', description: 'Medicine and checkup reminders with toggles, date picker, and time picker.', Icon: BellRing, tone: 'blue', metric: '3 reminders' },
  { id: 'activity', title: 'Physical Activity', description: 'Activity history, calories, time spent, editable logs, and saved workouts.', Icon: Dumbbell, tone: 'green', metric: '620 kcal' },
  { id: 'certificates', title: 'Medical Certificates', description: 'Generated certificates with approval status, download, and new request flow.', Icon: FileBadge, tone: 'indigo', metric: '3 files' },
];

const reportsSeed: Report[] = [
  { id: 'r1', name: 'CBC Blood Test - April.pdf', type: 'Blood Test', date: '2026-04-18', size: '428 KB', url: '/ajayreport1.pdf' },
  { id: 'r2', name: 'Chest X-Ray Report.pdf', type: 'X-Ray', date: '2026-03-28', size: '1.2 MB', url: '/ajayreport2.pdf' },
  { id: 'r3', name: 'Dermatology Prescription.pdf', type: 'Prescription', date: '2026-02-16', size: '312 KB', url: '/ajayreport3.pdf' },
  { id: 'r4', name: 'Sports Fitness Clearance.pdf', type: 'Fitness', date: '2026-01-22', size: '540 KB', url: '/ajayreport4.pdf' },
  { id: 'r5', name: 'Medical Leave Certificate.pdf', type: 'Certificate', date: '2025-12-08', size: '260 KB', url: '/ajayreport1.pdf' },
];

const doctors = [
  { name: 'Dr. Priya Sharma', specialty: 'General Physician', rating: 4.8, time: 'Today, 4:30 PM' },
  { name: 'Dr. Arjun Mehta', specialty: 'Dermatologist', rating: 4.6, time: 'Tomorrow, 10:00 AM' },
  { name: 'Dr. Neha Iyer', specialty: 'Mental Health Counselor', rating: 4.9, time: 'Today, 6:00 PM' },
  { name: 'Dr. Farhan Khan', specialty: 'Sports Medicine', rating: 4.7, time: 'Fri, 11:30 AM' },
];

const medicines = [
  { medicine: 'Vitamin D3 60K', doctor: 'Dr. Priya Sharma', date: '2026-04-12', dose: 'Once weekly', pdf: '/ajayreport3.pdf' },
  { medicine: 'Cetirizine 10mg', doctor: 'Dr. Arjun Mehta', date: '2026-03-28', dose: 'Night for 5 days', pdf: '/ajayreport2.pdf' },
  { medicine: 'ORS Sachets', doctor: 'Campus Clinic', date: '2026-02-05', dose: 'As needed', pdf: '/ajayreport1.pdf' },
];

const activityChart = [
  { day: 'Mon', minutes: 20, calories: 92 },
  { day: 'Tue', minutes: 32, calories: 180 },
  { day: 'Wed', minutes: 15, calories: 64 },
  { day: 'Thu', minutes: 45, calories: 260 },
  { day: 'Fri', minutes: 28, calories: 150 },
  { day: 'Sat', minutes: 58, calories: 340 },
  { day: 'Sun', minutes: 42, calories: 240 },
];

const toneMap: Record<string, string> = {
  blue: 'var(--tone-blue)',
  violet: 'var(--tone-violet)',
  green: 'var(--color-success)',
  amber: 'var(--color-warning)',
  indigo: 'var(--tone-indigo)',
};

const styles = `
.student-clean {
  min-height: calc(100vh - 116px);
  color: var(--text);
  background: radial-gradient(circle at top left, var(--surface-tint), transparent 34%), var(--bg);
  border-radius: 24px;
  padding: 28px;
}
.student-clean button, .student-card, .student-plus-button { will-change: transform; }
.student-clean-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 22px;
  margin-bottom: 24px;
}
.student-clean-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border-radius: 999px;
  padding: 8px 12px;
  background: var(--chip-bg);
  color: var(--accent-primary);
  font-size: 12px;
  font-weight: 800;
}
.student-clean-title {
  margin: 12px 0 8px;
  font-family: Space Grotesk, Outfit, sans-serif;
  font-size: clamp(32px, 4vw, 52px);
  line-height: 1;
}
.student-clean-copy {
  max-width: 760px;
  color: var(--text-secondary);
  font-size: 15px;
  line-height: 1.7;
}
.student-clean-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(92px, 1fr));
  gap: 10px;
  min-width: 310px;
}
.student-summary-card, .student-card, .student-panel, .student-row, .student-doctor-card, .student-chat-shell {
  border: 1px solid var(--border-color);
  background: var(--card-bg);
  box-shadow: var(--shadow-soft);
}
.student-summary-card {
  border-radius: 18px;
  padding: 14px;
}
.student-summary-card span, .student-muted { color: var(--text-muted); }
.student-summary-card strong { display: block; margin-top: 8px; font-size: 22px; line-height: 1; }
.student-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}
.student-card {
  min-height: 244px;
  border-radius: 20px;
  padding: 22px;
  color: var(--text);
  cursor: pointer;
  text-align: left;
  display: flex;
  flex-direction: column;
  transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
}
.student-card:hover { transform: translateY(-5px); box-shadow: var(--shadow-hover); border-color: var(--border-strong); }
.student-card:active { transform: translateY(-2px) scale(0.98); }
.student-icon-wrap {
  width: 62px;
  height: 62px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--tone);
  background: color-mix(in srgb, var(--tone) 12%, var(--card-bg));
  margin: 0 auto 18px;
}
.student-card h3 {
  margin: 0 0 10px;
  text-align: center;
  font-size: 18px;
  line-height: 1.2;
  font-family: Space Grotesk, Outfit, sans-serif;
}
.student-card p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.62;
  text-align: center;
}
.student-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: auto;
  padding-top: 20px;
}
.student-card-metric { color: var(--text-muted); font-size: 12px; font-weight: 700; }
.student-plus-button {
  height: 40px;
  width: 40px;
  border: 0;
  border-radius: 999px;
  background: var(--button-bg);
  color: var(--button-text);
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  overflow: hidden;
  padding: 0 12px;
  transition: width 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
.student-card:hover .student-plus-button { width: 120px; }
.student-plus-icon { flex: 0 0 16px; }
.student-read-more {
  opacity: 0;
  transform: translateX(-8px);
  white-space: nowrap;
  font-size: 12px;
  font-weight: 800;
  transition: opacity 180ms ease 80ms, transform 180ms ease 80ms;
}
.student-card:hover .student-read-more { opacity: 1; transform: translateX(0); }
.student-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: grid;
  place-items: center;
  padding: 24px;
  background: var(--modal-backdrop);
}
.student-modal {
  width: min(1080px, 96vw);
  max-height: 90vh;
  overflow: hidden;
  border: 1px solid var(--border-color);
  border-radius: 24px;
  background: var(--card-bg);
  color: var(--text);
  box-shadow: var(--shadow-modal);
}
.student-modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 22px;
  border-bottom: 1px solid var(--border-color);
}
.student-modal-title { display: flex; align-items: center; gap: 14px; }
.student-modal-title h2 { margin: 0; font-size: 24px; line-height: 1.1; }
.student-close, .student-icon-button {
  border: 1px solid var(--border-color);
  border-radius: 14px;
  background: var(--bg-secondary);
  color: var(--text);
  cursor: pointer;
  transition: transform 160ms ease;
}
.student-close { width: 40px; height: 40px; }
.student-icon-button { min-height: 38px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 0 12px; font-weight: 800; font-size: 12px; }
.student-close:hover, .student-icon-button:hover { transform: translateY(-1px); }
.student-modal-body { padding: 20px; overflow: auto; max-height: calc(90vh - 82px); }
.student-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 18px; }
.student-tab {
  border: 1px solid var(--border-color);
  border-radius: 999px;
  padding: 9px 14px;
  background: var(--bg-secondary);
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 12px;
  font-weight: 800;
}
.student-tab.active { background: var(--button-bg); color: var(--button-text); }
.student-panel { border-radius: 20px; padding: 18px; }
.student-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
.student-field {
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text);
  border-radius: 14px;
  min-height: 40px;
  padding: 0 12px;
  outline: none;
}
textarea.student-field { min-height: 96px; padding-top: 12px; resize: vertical; }
.student-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.student-form-wide { grid-column: 1 / -1; }
.student-form-actions { display: flex; justify-content: space-between; gap: 10px; margin-top: 14px; flex-wrap: wrap; }
.student-alert { border-radius: 16px; padding: 12px 14px; margin-bottom: 14px; background: var(--chip-bg); color: var(--accent-primary); font-weight: 800; font-size: 13px; }
.cert-shell { display: grid; gap: 18px; }
.cert-progress { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 18px; }
.cert-progress-step { border: 1px solid var(--border-color); border-radius: 16px; padding: 12px; background: var(--panel-bg); color: var(--text-muted); font-weight: 800; font-size: 12px; }
.cert-progress-step.active { background: var(--button-bg); color: var(--button-text); border-color: transparent; }
.cert-section { border: 1px solid var(--border-color); border-radius: 20px; padding: 18px; background: var(--card-bg); box-shadow: var(--shadow-soft); animation: cert-fade 280ms ease both; }
.cert-section-title { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 12px; margin-bottom: 16px; border-bottom: 1px solid var(--border-color); }
.cert-section-title h3 { margin: 0; font-size: 17px; }
.cert-floating { position: relative; }
.cert-floating input, .cert-floating select, .cert-floating textarea {
  width: 100%;
  min-height: 52px;
  border: 1px solid var(--border-color);
  border-radius: 16px;
  background: var(--bg-secondary);
  color: var(--text);
  padding: 20px 14px 8px;
  outline: none;
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.03);
  transition: border-color 260ms ease, box-shadow 260ms ease, background 260ms ease;
}
.cert-floating textarea { min-height: 112px; resize: vertical; }
.cert-floating label {
  position: absolute;
  left: 14px;
  top: 16px;
  color: var(--text-muted);
  font-size: 13px;
  pointer-events: none;
  transition: transform 220ms ease, font-size 220ms ease, color 220ms ease;
}
.cert-floating:focus-within label,
.cert-floating.has-value label {
  transform: translateY(-9px);
  font-size: 10px;
  color: #2563EB;
}
.cert-floating:focus-within input,
.cert-floating:focus-within select,
.cert-floating:focus-within textarea {
  border-color: #2563EB;
  box-shadow: 0 0 0 4px color-mix(in srgb, #2563EB 14%, transparent);
}
.cert-upload-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.cert-upload {
  min-height: 168px;
  border: 1.5px dashed var(--border-strong);
  border-radius: 20px;
  background: var(--panel-bg);
  display: grid;
  place-items: center;
  text-align: center;
  padding: 16px;
  cursor: pointer;
  transition: transform 180ms ease, border-color 220ms ease, box-shadow 220ms ease;
}
.cert-upload:hover { transform: translateY(-2px); border-color: #2563EB; box-shadow: var(--shadow-soft); }
.cert-upload input { display: none; }
.cert-file-preview { margin-top: 10px; border-radius: 14px; padding: 9px 10px; background: var(--card-bg); border: 1px solid var(--border-color); text-align: left; font-size: 12px; }
.cert-submit { min-height: 48px; min-width: 190px; border-radius: 999px; border: 0; background: linear-gradient(135deg, var(--button-bg), var(--accent-primary)); color: var(--button-text); font-weight: 900; cursor: pointer; box-shadow: var(--shadow-hover); transition: transform 180ms ease; }
.cert-submit:hover { transform: translateY(-2px); }
.cert-submit:active { transform: scale(0.98); }
@keyframes cert-fade { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.student-file-list, .student-list { display: grid; gap: 10px; }
.student-row {
  border-radius: 16px;
  padding: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}
.student-row-main { display: flex; align-items: center; gap: 12px; min-width: 0; }
.student-row-title { font-weight: 800; color: var(--text); }
.student-row-meta { color: var(--text-muted); font-size: 12px; margin-top: 3px; }
.student-actions { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
.student-detail-grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(280px, 0.9fr); gap: 18px; }
.student-stat-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 16px; }
.student-stat { border: 1px solid var(--border-color); border-radius: 16px; padding: 13px; background: var(--panel-bg); }
.student-stat span { display: block; color: var(--text-muted); font-size: 11px; }
.student-stat strong { display: block; margin-top: 8px; font-size: 22px; }
.student-chat-shell { border-radius: 20px; overflow: hidden; }
.student-chat-history { height: 380px; overflow: auto; padding: 16px; background: var(--panel-bg); }
.student-bubble { width: fit-content; max-width: 82%; padding: 11px 13px; border-radius: 17px; background: var(--card-bg); color: var(--text-secondary); font-size: 13px; line-height: 1.5; margin-bottom: 10px; border: 1px solid var(--border-color); }
.student-bubble.user { margin-left: auto; background: var(--button-bg); color: var(--button-text); border-color: transparent; }
.student-chat-input { display: flex; gap: 10px; padding: 12px; border-top: 1px solid var(--border-color); }
.student-chat-input input { flex: 1; }
.student-doctor-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.student-doctor-card { border-radius: 18px; padding: 16px; }
.student-status { border-radius: 999px; padding: 4px 9px; font-size: 11px; font-weight: 900; background: var(--chip-bg); color: var(--accent-primary); }
.student-status.approved { color: var(--color-success); }
.student-status.pending { color: var(--color-warning); }
.student-switch { width: 46px; height: 26px; border-radius: 999px; border: 0; padding: 3px; background: var(--border-strong); display: flex; justify-content: flex-start; }
.student-switch.on { justify-content: flex-end; background: var(--color-success); }
.student-switch span { width: 20px; height: 20px; border-radius: 50%; background: #fff; }
.student-pdf-frame { width: min(760px, 92vw); height: min(720px, 78vh); border: 0; border-radius: 18px; background: var(--bg-secondary); }
@media (max-width: 1180px) {
  .student-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .student-clean-hero { align-items: flex-start; flex-direction: column; }
  .student-clean-summary { width: 100%; }
}
@media (max-width: 760px) {
  .student-clean { padding: 18px; border-radius: 0; }
  .student-grid, .student-detail-grid, .student-stat-row, .student-doctor-grid, .student-form-grid, .cert-upload-grid, .cert-progress { grid-template-columns: 1fr; }
  .student-card { min-height: 226px; }
  .student-plus-button { width: 120px; }
  .student-read-more { opacity: 1; transform: translateX(0); }
  .student-row { align-items: flex-start; flex-direction: column; }
  .student-actions { justify-content: flex-start; }
}
`;

function ReadMoreButton() {
  return (
    <span className="student-plus-button" aria-hidden="true">
      <Plus className="student-plus-icon" size={16} />
      <span className="student-read-more">Read More</span>
    </span>
  );
}

function StudentCard({ item, onOpen }: { item: StudentModule; onOpen: (item: StudentModule) => void }) {
  const Icon = item.Icon;
  return (
    <motion.button className="student-card" style={{ '--tone': toneMap[item.tone] } as React.CSSProperties} onClick={() => onOpen(item)} whileTap={{ scale: 0.98 }}>
      <div className="student-icon-wrap"><Icon size={28} /></div>
      <h3>{item.title}</h3>
      <p>{item.description}</p>
      <div className="student-card-footer">
        <span className="student-card-metric">{item.metric}</span>
        <ReadMoreButton />
      </div>
    </motion.button>
  );
}

function Tabs({ tab, setTab }: { tab: Tab; setTab: (tab: Tab) => void }) {
  return (
    <div className="student-tabs">
      {(['Overview', 'Data', 'AI Insights'] as const).map((nextTab) => (
        <button key={nextTab} className={`student-tab ${tab === nextTab ? 'active' : ''}`} onClick={() => setTab(nextTab)}>
          {nextTab}
        </button>
      ))}
    </div>
  );
}

function FloatingField({
  label,
  value,
  onChange,
  type = 'text',
  options,
  textarea = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  options?: string[];
  textarea?: boolean;
}) {
  const hasValue = value.trim().length > 0;
  if (options) {
    return (
      <div className={`cert-floating ${hasValue ? 'has-value' : ''}`}>
        <select value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="" />
          {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        <label>{label}</label>
      </div>
    );
  }
  if (textarea) {
    return (
      <div className={`cert-floating ${hasValue ? 'has-value' : ''}`}>
        <textarea value={value} onChange={(event) => onChange(event.target.value)} />
        <label>{label}</label>
      </div>
    );
  }
  return (
    <div className={`cert-floating ${hasValue ? 'has-value' : ''}`}>
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} />
      <label>{label}</label>
    </div>
  );
}

function FileDrop({
  title,
  file,
  onChange,
  required,
}: {
  title: string;
  file: File | null;
  onChange: (file: File | null) => void;
  required?: boolean;
}) {
  return (
    <label className="cert-upload">
      <input type="file" accept=".pdf,image/*" onChange={(event) => onChange(event.target.files?.[0] || null)} />
      <div>
        <Upload size={26} color="var(--accent-primary)" />
        <div style={{ fontWeight: 900, marginTop: 10 }}>{title}</div>
        <div className="student-row-meta">Drag & drop prescription or click to upload{required ? ' *' : ''}</div>
        {file && (
          <div className="cert-file-preview">
            <strong>{file.name}</strong>
            <div className="student-row-meta">{Math.round(file.size / 1024)} KB</div>
            <button type="button" className="student-icon-button" style={{ marginTop: 8 }} onClick={(event) => { event.preventDefault(); onChange(null); }}>Remove</button>
          </div>
        )}
      </div>
    </label>
  );
}

function RecordsModule() {
  const [tab, setTab] = useState<Tab>('Overview');
  const [reports, setReports] = useState(reportsSeed);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All');
  const [preview, setPreview] = useState<Report | null>(null);
  const filtered = reports.filter((report) => {
    const matchesQuery = report.name.toLowerCase().includes(query.toLowerCase());
    const matchesType = type === 'All' || report.type === type;
    return matchesQuery && matchesType;
  });

  const uploadReport = () => {
    setReports((current) => [
      { id: `r${Date.now()}`, name: 'New Uploaded Report.pdf', type: 'Blood Test', date: '2026-04-26', size: '384 KB', url: '/ajayreport1.pdf' },
      ...current,
    ]);
  };

  return (
    <>
      <Tabs tab={tab} setTab={setTab} />
      {tab === 'Overview' && (
        <section className="student-panel">
          <div className="student-toolbar">
            <div className="student-row-main"><FileHeart size={22} /><div><div className="student-row-title">Medical Reports Library</div><div className="student-row-meta">Search, preview, download, and upload student health PDFs.</div></div></div>
            <button className="student-icon-button" onClick={uploadReport}><Upload size={16} /> Upload new report</button>
          </div>
          <div className="student-toolbar">
            <div className="student-row-main" style={{ flex: 1 }}>
              <Search size={16} color="var(--text-muted)" />
              <input className="student-field" style={{ flex: 1 }} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reports..." />
            </div>
            <div className="student-row-main">
              <Filter size={16} color="var(--text-muted)" />
              <select className="student-field" value={type} onChange={(event) => setType(event.target.value)}>
                {['All', 'Blood Test', 'X-Ray', 'Prescription', 'Fitness', 'Certificate'].map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
          </div>
          <div className="student-file-list">
            {filtered.map((report) => (
              <div className="student-row" key={report.id}>
                <div className="student-row-main">
                  <FileText size={26} color="var(--tone-blue)" />
                  <div>
                    <div className="student-row-title">{report.name}</div>
                    <div className="student-row-meta">{report.type} | Uploaded {report.date} | {report.size}</div>
                  </div>
                </div>
                <div className="student-actions">
                  <button className="student-icon-button" onClick={() => setPreview(report)}><Eye size={15} /> View PDF</button>
                  <a className="student-icon-button" href={report.url} download><Download size={15} /> Download</a>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      {tab === 'Data' && (
        <div className="student-detail-grid">
          <div className="student-panel">
            <div className="student-stat-row">
              <div className="student-stat"><span>Total PDFs</span><strong>{reports.length}</strong></div>
              <div className="student-stat"><span>Latest Upload</span><strong>Apr 26</strong></div>
              <div className="student-stat"><span>Storage</span><strong>2.7 MB</strong></div>
            </div>
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[{ type: 'Blood', count: 2 }, { type: 'X-Ray', count: 1 }, { type: 'Rx', count: 1 }, { type: 'Cert', count: 1 }]}>
                  <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="type" stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: 14 }} />
                  <Bar dataKey="count" fill="var(--accent-primary)" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="student-panel"><h3>Filters</h3><p className="student-muted">Reports can be filtered by file type and searched by report name. Date-based sorting is active with newest uploads first.</p></div>
        </div>
      )}
      {tab === 'AI Insights' && <div className="student-panel"><h3>Record Summary</h3><p className="student-muted">Latest CBC looks within normal range. Dermatology prescription is older than 30 days; schedule follow-up if symptoms persist. Fitness clearance is valid for sports participation.</p></div>}
      <AnimatePresence>
        {preview && (
          <motion.div className="student-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="student-modal" initial={{ scale: 0.96 }} animate={{ scale: 1 }} exit={{ scale: 0.96 }}>
              <div className="student-modal-head"><strong>{preview.name}</strong><button className="student-close" onClick={() => setPreview(null)}><X size={18} /></button></div>
              <div className="student-modal-body"><iframe className="student-pdf-frame" src={preview.url} title={preview.name} /></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function SymptomModule() {
  const [tab, setTab] = useState<Tab>('Overview');
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'ai', text: 'Hi. Tell me your symptoms, duration, temperature, and any medicine you have taken.' },
  ]);

  const send = () => {
    if (!input.trim()) return;
    const userText = input.trim();
    setMessages((current) => [...current, { role: 'user', text: userText }]);
    setInput('');
    setTyping(true);
    window.setTimeout(() => {
      const lower = userText.toLowerCase();
      const fever = lower.includes('fever') || lower.includes('temperature');
      const cough = lower.includes('cough') || lower.includes('throat');
      const response = fever
        ? 'Possible conditions: viral fever, flu, or seasonal infection. Suggestions: hydrate, rest, monitor temperature every 6 hours. Doctor recommendation: consult campus physician if fever is above 101°F, lasts more than 48 hours, or breathing becomes difficult.'
        : cough
          ? 'Possible conditions: throat irritation, common cold, allergy, or upper respiratory infection. Suggestions: warm fluids, avoid dust, track cough frequency. Doctor recommendation: consult if wheezing, chest pain, or symptoms persist beyond 3 days.'
          : 'Possible conditions depend on duration and severity. Suggestions: record symptoms, hydration, sleep, and triggers. Doctor recommendation: book a general physician if pain is severe, worsening, or affecting daily activity.';
      setMessages((current) => [...current, { role: 'ai', text: response }]);
      setTyping(false);
    }, 900);
  };

  return (
    <>
      <Tabs tab={tab} setTab={setTab} />
      {tab === 'Overview' && (
        <div className="student-chat-shell">
          <div className="student-chat-history">
            {messages.map((message, index) => <div key={index} className={`student-bubble ${message.role === 'user' ? 'user' : ''}`}>{message.text}</div>)}
            {typing && <div className="student-bubble">AI is typing...</div>}
          </div>
          <div className="student-chat-input">
            <input className="student-field" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && send()} placeholder="Type symptoms, e.g. fever and headache for 2 days..." />
            <button className="student-icon-button" onClick={send}><Send size={16} /> Send</button>
          </div>
        </div>
      )}
      {tab === 'Data' && <div className="student-panel"><h3>Previous Checks</h3><div className="student-list">{['Headache - low risk - hydration advised', 'Sore throat - moderate - clinic suggested', 'Stomach pain - watch symptoms'].map((item) => <div className="student-row" key={item}>{item}</div>)}</div></div>}
      {tab === 'AI Insights' && <div className="student-panel"><h3>Triage Rules</h3><p className="student-muted">AI suggests immediate medical help for chest pain, breathing difficulty, fainting, high fever, severe dehydration, or symptoms lasting more than 48-72 hours.</p></div>}
    </>
  );
}

function DoctorsModule() {
  const [tab, setTab] = useState<Tab>('Overview');
  const [booked, setBooked] = useState<string | null>(null);

  return (
    <>
      <Tabs tab={tab} setTab={setTab} />
      {tab === 'Overview' && (
        <div className="student-doctor-grid">
          {doctors.map((doctor) => (
            <div className="student-doctor-card" key={doctor.name}>
              <div className="student-row-main"><Stethoscope size={24} color="var(--color-success)" /><div><div className="student-row-title">{doctor.name}</div><div className="student-row-meta">{doctor.specialty} | Rating {doctor.rating}/5 | {doctor.time}</div></div></div>
              <div className="student-actions" style={{ marginTop: 14 }}>
                <button className="student-icon-button" onClick={() => setBooked(doctor.name)}><CalendarDays size={15} /> {booked === doctor.name ? 'Booked' : 'Book Appointment'}</button>
                <button className="student-icon-button"><MessageCircle size={15} /> Start Chat</button>
                <button className="student-icon-button"><Video size={15} /> Video Call</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === 'Data' && <div className="student-panel"><h3>Consultation History</h3><div className="student-list"><div className="student-row">Dr. Priya Sharma | Fever follow-up | 2026-04-12</div><div className="student-row">Dr. Arjun Mehta | Skin allergy | 2026-03-28</div></div></div>}
      {tab === 'AI Insights' && <div className="student-panel"><h3>Recommended Doctor</h3><p className="student-muted">Based on recent records, a general physician is recommended first. Dermatology follow-up is due only if the March allergy symptoms continue.</p></div>}
    </>
  );
}

function MedicinesModule() {
  const [tab, setTab] = useState<Tab>('Overview');
  const [reordered, setReordered] = useState<string | null>(null);

  return (
    <>
      <Tabs tab={tab} setTab={setTab} />
      {tab === 'Overview' && (
        <div className="student-list">
          {medicines.map((item) => (
            <div className="student-row" key={item.medicine}>
              <div className="student-row-main"><Pill size={24} color="var(--color-warning)" /><div><div className="student-row-title">{item.medicine}</div><div className="student-row-meta">{item.dose} | {item.doctor} | {item.date}</div></div></div>
              <div className="student-actions">
                <button className="student-icon-button" onClick={() => setReordered(item.medicine)}><Plus size={15} /> {reordered === item.medicine ? 'Reordered' : 'Reorder'}</button>
                <a className="student-icon-button" href={item.pdf} target="_blank"><Eye size={15} /> View PDF</a>
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === 'Data' && <div className="student-panel"><h3>Prescription History</h3><p className="student-muted">3 prescriptions found. One weekly supplement is active. No antibiotic course is currently active.</p></div>}
      {tab === 'AI Insights' && <div className="student-panel"><h3>Medicine Safety</h3><p className="student-muted">Cetirizine may cause drowsiness. Avoid taking it before driving or sports. Vitamin D3 should be taken after meals as prescribed.</p></div>}
    </>
  );
}

function RemindersModule() {
  const [tab, setTab] = useState<Tab>('Overview');
  const [reminders, setReminders] = useState<Reminder[]>([
    { id: 'm1', title: 'Vitamin D3 dose', kind: 'Medicine', date: '2026-04-28', time: '09:00', enabled: true },
    { id: 'm2', title: 'Dental checkup', kind: 'Checkup', date: '2026-05-02', time: '16:30', enabled: true },
    { id: 'm3', title: 'Hydration break', kind: 'Medicine', date: '2026-04-26', time: '14:00', enabled: false },
  ]);
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<Reminder['kind']>('Medicine');
  const [date, setDate] = useState('2026-04-26');
  const [time, setTime] = useState('09:00');

  const addReminder = () => {
    if (!title.trim()) return;
    setReminders((current) => [{ id: String(Date.now()), title, kind, date, time, enabled: true }, ...current]);
    setTitle('');
  };

  return (
    <>
      <Tabs tab={tab} setTab={setTab} />
      {tab === 'Overview' && (
        <div className="student-detail-grid">
          <section className="student-panel">
            <div className="student-toolbar">
              <input className="student-field" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Reminder title" />
              <select className="student-field" value={kind} onChange={(event) => setKind(event.target.value as Reminder['kind'])}><option>Medicine</option><option>Checkup</option></select>
              <input className="student-field" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
              <input className="student-field" type="time" value={time} onChange={(event) => setTime(event.target.value)} />
              <button className="student-icon-button" onClick={addReminder}><Plus size={15} /> Add reminder</button>
            </div>
            <div className="student-list">
              {reminders.map((reminder) => (
                <div className="student-row" key={reminder.id}>
                  <div className="student-row-main"><Clock size={22} color="var(--tone-blue)" /><div><div className="student-row-title">{reminder.title}</div><div className="student-row-meta">{reminder.kind} | {reminder.date} at {reminder.time}</div></div></div>
                  <button className={`student-switch ${reminder.enabled ? 'on' : ''}`} onClick={() => setReminders((current) => current.map((item) => item.id === reminder.id ? { ...item, enabled: !item.enabled } : item))}><span /></button>
                </div>
              ))}
            </div>
          </section>
          <aside className="student-panel"><h3>Today</h3><p className="student-muted">{reminders.filter((item) => item.enabled).length} reminders are active. Next alert is at {reminders.find((item) => item.enabled)?.time || 'not set'}.</p></aside>
        </div>
      )}
      {tab === 'Data' && <div className="student-panel"><h3>Reminder Types</h3><p className="student-muted">Medicine reminders: {reminders.filter((item) => item.kind === 'Medicine').length}. Checkup reminders: {reminders.filter((item) => item.kind === 'Checkup').length}.</p></div>}
      {tab === 'AI Insights' && <div className="student-panel"><h3>Smart Scheduling</h3><p className="student-muted">Your medicine reminders work best between breakfast and lunch. Checkup reminders should be set at least 24 hours before appointment time.</p></div>}
    </>
  );
}

function ActivityModule() {
  const [tab, setTab] = useState<Tab>('Overview');
  const [logs, setLogs] = useState<ActivityLog[]>([
    { id: 'a1', activity: 'Campus Walk', date: '2026-04-26', minutes: 42, calories: 240 },
    { id: 'a2', activity: 'Yoga', date: '2026-04-25', minutes: 25, calories: 96 },
    { id: 'a3', activity: 'Gym', date: '2026-04-24', minutes: 50, calories: 310 },
  ]);
  const [draft, setDraft] = useState({ activity: 'Walking', date: '2026-04-26', minutes: '30', calories: '150' });
  const [editing, setEditing] = useState<string | null>(null);

  const saveActivity = () => {
    const next = { id: editing || String(Date.now()), activity: draft.activity, date: draft.date, minutes: Number(draft.minutes), calories: Number(draft.calories) };
    setLogs((current) => editing ? current.map((item) => item.id === editing ? next : item) : [next, ...current]);
    setEditing(null);
  };

  const totalCalories = logs.reduce((sum, item) => sum + item.calories, 0);
  const totalMinutes = logs.reduce((sum, item) => sum + item.minutes, 0);

  return (
    <>
      <Tabs tab={tab} setTab={setTab} />
      {tab === 'Overview' && (
        <div className="student-detail-grid">
          <section className="student-panel">
            <div className="student-stat-row">
              <div className="student-stat"><span>Calories</span><strong>{totalCalories}</strong></div>
              <div className="student-stat"><span>Time spent</span><strong>{totalMinutes}m</strong></div>
              <div className="student-stat"><span>Logs</span><strong>{logs.length}</strong></div>
            </div>
            <div className="student-toolbar">
              <input className="student-field" value={draft.activity} onChange={(e) => setDraft({ ...draft, activity: e.target.value })} />
              <input className="student-field" type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
              <input className="student-field" type="number" value={draft.minutes} onChange={(e) => setDraft({ ...draft, minutes: e.target.value })} placeholder="Minutes" />
              <input className="student-field" type="number" value={draft.calories} onChange={(e) => setDraft({ ...draft, calories: e.target.value })} placeholder="Calories" />
              <button className="student-icon-button" onClick={saveActivity}><Save size={15} /> Save activity</button>
            </div>
            <div className="student-list">
              {logs.map((log) => (
                <div className="student-row" key={log.id}>
                  <div className="student-row-main"><Dumbbell size={22} color="var(--color-success)" /><div><div className="student-row-title">{log.activity}</div><div className="student-row-meta">{log.date} | {log.minutes} min | {log.calories} kcal</div></div></div>
                  <button className="student-icon-button" onClick={() => { setEditing(log.id); setDraft({ activity: log.activity, date: log.date, minutes: String(log.minutes), calories: String(log.calories) }); }}><Edit3 size={15} /> Edit</button>
                </div>
              ))}
            </div>
          </section>
          <aside className="student-panel">
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activityChart}>
                  <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="day" stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip contentStyle={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: 14 }} />
                  <Line type="monotone" dataKey="calories" stroke="var(--color-success)" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </aside>
        </div>
      )}
      {tab === 'Data' && <div className="student-panel"><h3>Activity History</h3><p className="student-muted">Most active day: Saturday. Average session: {Math.round(totalMinutes / logs.length)} minutes.</p></div>}
      {tab === 'AI Insights' && <div className="student-panel"><h3>Fitness Suggestion</h3><p className="student-muted">You are close to 150 weekly active minutes. Add one 25-minute walk to complete the recommended baseline.</p></div>}
    </>
  );
}

function CertificatesModule() {
  const [tab, setTab] = useState<Tab>('Overview');
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [requests, setRequests] = useState<CertificateRequest[]>([]);
  const [form, setForm] = useState({
    studentName: '',
    phone: '',
    email: '',
    course: '',
    department: '',
    collegeName: '',
    reason: '',
    startDate: '',
    endDate: '',
    doctorReg: '',
    teacherName: '',
    teacherEmail: '',
    teacherWhatsappNumber: '',
    emailSubject: '',
    emailMessage: '',
    whatsappMessage: '',
  });
  const [files, setFiles] = useState<Record<string, File | null>>({
    reports: null,
    prescriptions: null,
    medCertificate: null,
  });

  const loadRequests = async () => {
    const res = await fetch('/api/medical-certificate/requests');
    const data = await res.json();
    if (data.success) setRequests(data.requests);
  };

  React.useEffect(() => {
    loadRequests();
  }, []);

  const updateForm = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submitRequest = async () => {
    setSubmitting(true);
    setMessage('');
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => body.append(key, value));
      Object.entries(files).forEach(([key, file]) => {
        if (file) body.append(key, file);
      });

      const res = await fetch('/api/medical-certificate/submit', { method: 'POST', body });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setMessage(data.error || 'Submission failed.');
        return;
      }

      setMessage('Request sent to HOD successfully');
      setStep(1);
      setForm({
        studentName: '',
        phone: '',
        email: '',
        course: '',
        department: '',
        collegeName: '',
        reason: '',
        startDate: '',
        endDate: '',
        doctorReg: '',
        teacherName: '',
        teacherEmail: '',
        teacherWhatsappNumber: '',
        emailSubject: '',
        emailMessage: '',
        whatsappMessage: '',
      });
      setFiles({ reports: null, prescriptions: null, medCertificate: null });
      await loadRequests();
    } finally {
      setSubmitting(false);
    }
  };

  const decide = async (id: string, decision: 'Approved' | 'Rejected') => {
    const res = await fetch(`/api/medical-certificate/decision/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision }),
    });
    const data = await res.json();
    if (data.success) {
      setRequests((current) => current.map((item) => item.id === id ? data.request : item));
    }
  };

  const buildTemplates = () => {
    const subject = `Medical Certificate Request - ${form.studentName || 'Student'} (${form.department || 'Department'}, ${form.collegeName || 'College'})`;
    const emailMessage = `Dear Sir/Ma'am,\n\nA medical certificate request has been submitted through Amrit Sparsh.\n\nStudent: ${form.studentName}\nDepartment: ${form.department}\nCollege: ${form.collegeName}\nReason: ${form.reason}\nDates: ${form.startDate} to ${form.endDate}\n\nPlease review the attached medical documents and update the approval status in the Amrit Sparsh HOD dashboard.\n\nRegards,\nAmrit Sparsh Healthcare System`;
    const whatsappMessage = `New Medical Certificate Request\n\nStudent: ${form.studentName}\nDepartment: ${form.department}\nCollege: ${form.collegeName}\nReason: ${form.reason}\nDates: ${form.startDate} to ${form.endDate}\n\nPlease check your email for full details and uploaded documents.`;
    setForm((current) => ({
      ...current,
      emailSubject: current.emailSubject || subject,
      emailMessage: current.emailMessage || emailMessage,
      whatsappMessage: current.whatsappMessage || whatsappMessage,
    }));
  };

  return (
    <>
      <Tabs tab={tab} setTab={setTab} />
      {tab === 'Overview' && (
        <div className="student-detail-grid">
          <section className="student-panel">
            {message && <div className="student-alert">{message}</div>}
            <div className="cert-progress">
              {['Personal', 'Academic + Medical', 'Recipients + Uploads'].map((label, index) => (
                <div key={label} className={`cert-progress-step ${step === index + 1 ? 'active' : ''}`}>Step {index + 1} - {label}</div>
              ))}
            </div>

            {step === 1 ? (
              <div className="cert-shell">
                <section className="cert-section">
                  <div className="cert-section-title"><h3>Personal Details</h3><span className="student-status pending">Required</span></div>
                <div className="student-form-grid">
                  <FloatingField label="Full Name" value={form.studentName} onChange={(v) => updateForm('studentName', v)} />
                  <FloatingField label="Phone Number" value={form.phone} onChange={(v) => updateForm('phone', v)} />
                  <FloatingField label="Email ID" type="email" value={form.email} onChange={(v) => updateForm('email', v)} />
                  <FloatingField label="Course" value={form.course} onChange={(v) => updateForm('course', v)} options={['UG', 'PG', 'PhD']} />
                </div>
                </section>
                <div className="student-form-actions">
                  <span className="student-row-meta">HOD will be fetched dynamically from HOD_TABLE using college + department.</span>
                  <button className="student-icon-button" onClick={() => setStep(2)}>Next</button>
                </div>
              </div>
            ) : step === 2 ? (
              <div className="cert-shell">
                <section className="cert-section">
                  <div className="cert-section-title"><h3>Academic Details</h3><span className="student-status pending">Auto-routing</span></div>
                  <div className="student-form-grid">
                    <FloatingField label="Department / Branch, e.g. CSE" value={form.department} onChange={(v) => updateForm('department', v)} />
                    <FloatingField label="College Name, e.g. VITM" value={form.collegeName} onChange={(v) => updateForm('collegeName', v)} />
                  </div>
                </section>
                <section className="cert-section">
                  <div className="cert-section-title"><h3>Medical Details</h3><span className="student-status pending">Required</span></div>
                  <div className="student-form-grid">
                    <FloatingField label="Illness Start Date" type="date" value={form.startDate} onChange={(v) => updateForm('startDate', v)} />
                    <FloatingField label="Illness End Date" type="date" value={form.endDate} onChange={(v) => updateForm('endDate', v)} />
                    <div className="student-form-wide">
                      <FloatingField label="Reason / Illness" value={form.reason} onChange={(v) => updateForm('reason', v)} textarea />
                    </div>
                  </div>
                </section>
                <div className="student-form-actions">
                  <button className="student-icon-button" onClick={() => setStep(1)}>Back</button>
                  <button className="student-icon-button" onClick={() => { buildTemplates(); setStep(3); }}>Next</button>
                </div>
              </div>
            ) : (
              <div className="cert-shell">
                <section className="cert-section">
                  <div className="cert-section-title"><h3>Optional Teacher Recipient</h3><span className="student-status">Optional Step 3</span></div>
                  <div className="student-form-grid">
                    <FloatingField label="Teacher Name" value={form.teacherName} onChange={(v) => updateForm('teacherName', v)} />
                    <FloatingField label="Teacher WhatsApp Number" value={form.teacherWhatsappNumber} onChange={(v) => updateForm('teacherWhatsappNumber', v)} />
                    <div className="student-form-wide">
                      <FloatingField label="Teacher Email ID" type="email" value={form.teacherEmail} onChange={(v) => updateForm('teacherEmail', v)} />
                    </div>
                  </div>
                </section>
                <section className="cert-section">
                  <div className="cert-section-title"><h3>Customized Messages</h3><span className="student-status pending">Sent to HOD + Teacher</span></div>
                  <div className="student-form-grid">
                    <div className="student-form-wide"><FloatingField label="Email Subject" value={form.emailSubject} onChange={(v) => updateForm('emailSubject', v)} /></div>
                    <div className="student-form-wide"><FloatingField label="Email Message" value={form.emailMessage} onChange={(v) => updateForm('emailMessage', v)} textarea /></div>
                    <div className="student-form-wide"><FloatingField label="WhatsApp Message" value={form.whatsappMessage} onChange={(v) => updateForm('whatsappMessage', v)} textarea /></div>
                  </div>
                </section>
                <section className="cert-section">
                  <div className="cert-section-title"><h3>Upload Documents</h3><span className="student-status pending">PDF / Image</span></div>
                  <div className="cert-upload-grid">
                    <FileDrop title="Upload Medical Reports" required file={files.reports} onChange={(file) => setFiles((current) => ({ ...current, reports: file }))} />
                    <FileDrop title="Upload Prescriptions" required file={files.prescriptions} onChange={(file) => setFiles((current) => ({ ...current, prescriptions: file }))} />
                    <FileDrop title="Medical Certificate" file={files.medCertificate} onChange={(file) => setFiles((current) => ({ ...current, medCertificate: file }))} />
                  </div>
                  <div style={{ marginTop: 12 }}>
                    <FloatingField label="Doctor Registration Number" value={form.doctorReg} onChange={(v) => updateForm('doctorReg', v)} />
                  </div>
                </section>
                <div className="student-form-actions">
                  <button className="student-icon-button" onClick={() => setStep(2)}>Back</button>
                  <button className="cert-submit" onClick={submitRequest} disabled={submitting}>
                    {submitting ? 'Sending...' : 'Submit Request'}
                  </button>
                </div>
              </div>
            )}
          </section>

          <aside className="student-panel">
            <h3 style={{ marginTop: 0 }}>Request Status</h3>
            <div className="student-list">
              {requests.slice(0, 4).map((request) => (
                <div className="student-row" key={request.id}>
                  <div>
                    <div className="student-row-title">{request.studentName}</div>
                    <div className="student-row-meta">{request.certificateId} | {request.department} | HOD: {request.hodEmail}</div>
                  </div>
                  <span className={`student-status ${request.status.toLowerCase()}`}>{request.status}</span>
                </div>
              ))}
              {requests.length === 0 && <div className="student-row-meta">No certificate requests yet.</div>}
            </div>
          </aside>
        </div>
      )}
      {tab === 'Data' && (
        <section className="student-panel">
          <div className="student-toolbar">
            <h3 style={{ margin: 0 }}>HOD Dashboard</h3>
            <button className="student-icon-button" onClick={loadRequests}>Refresh</button>
          </div>
          <div className="student-list">
            {requests.map((request) => (
              <div className="student-row" key={request.id}>
                <div>
                  <div className="student-row-title">{request.studentName} - {request.reason}</div>
                  <div className="student-row-meta">{request.collegeName} / {request.department} | {request.startDate} to {request.endDate}</div>
                  <div className="student-actions" style={{ marginTop: 8, justifyContent: 'flex-start' }}>
                    {request.attachments.map((file) => (
                      <a key={file.url} className="student-icon-button" href={file.url} target="_blank"><Download size={15} /> {file.originalName}</a>
                    ))}
                  </div>
                </div>
                <div className="student-actions">
                  <span className={`student-status ${request.status.toLowerCase()}`}>{request.status}</span>
                  <button className="student-icon-button" onClick={() => decide(request.id, 'Approved')}>Approve</button>
                  <button className="student-icon-button" onClick={() => decide(request.id, 'Rejected')}>Reject</button>
                </div>
              </div>
            ))}
            {requests.length === 0 && <div className="student-row-meta">No requests available for HOD review.</div>}
          </div>
        </section>
      )}
      {tab === 'AI Insights' && (
        <div className="student-detail-grid">
          <div className="student-panel">
            <h3>Automation Pipeline</h3>
            <p className="student-muted">
              On submit, the backend validates inputs, stores files, maps college and department to HOD_TABLE, creates a Pending request, sends HOD email, and sends WhatsApp notification.
            </p>
          </div>
          <div className="student-panel">
            <h3>Routing Example</h3>
            <p className="student-muted">VITM + CSE routes to the mapped HOD email and WhatsApp number from the database mapping table, not from UI hardcoding.</p>
          </div>
        </div>
      )}
    </>
  );
}

function FeatureContent({ id }: { id: ModuleId }) {
  if (id === 'records') return <RecordsModule />;
  if (id === 'symptoms') return <SymptomModule />;
  if (id === 'doctor') return <DoctorsModule />;
  if (id === 'medicines') return <MedicinesModule />;
  if (id === 'reminders') return <RemindersModule />;
  if (id === 'activity') return <ActivityModule />;
  return <CertificatesModule />;
}

function DetailModal({ item, onClose }: { item: StudentModule; onClose: () => void }) {
  const Icon = item.Icon;
  return (
    <motion.div className="student-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="student-modal" initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 12 }} transition={{ duration: 0.24 }}>
        <div className="student-modal-head">
          <div className="student-modal-title">
            <div className="student-icon-wrap" style={{ margin: 0, '--tone': toneMap[item.tone] } as React.CSSProperties}><Icon size={26} /></div>
            <div><h2>{item.title}</h2><div className="student-row-meta">{item.description}</div></div>
          </div>
          <button className="student-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="student-modal-body"><FeatureContent id={item.id} /></div>
      </motion.div>
    </motion.div>
  );
}

export default function StudentHealthcareModule() {
  const [selected, setSelected] = useState<StudentModule | null>(null);
  const totalReports = useMemo(() => reportsSeed.length, []);

  return (
    <>
      <style>{styles}</style>
      <section className="student-clean">
        <div className="student-clean-hero">
          <div>
            <span className="student-clean-eyebrow"><FileHeart size={15} /> Student Healthcare</span>
            <h1 className="student-clean-title">Functional student healthcare workspace.</h1>
            <p className="student-clean-copy">
              Practical tools for records, AI symptom checks, doctor consultation, medicines, reminders, activity logs, and medical certificates.
            </p>
          </div>
          <div className="student-clean-summary">
            <div className="student-summary-card"><span>Reports</span><strong>{totalReports}</strong></div>
            <div className="student-summary-card"><span>Doctors</span><strong>{doctors.length}</strong></div>
            <div className="student-summary-card"><span>Features</span><strong>{modules.length}</strong></div>
          </div>
        </div>
        <div className="student-grid">
          {modules.map((item) => <StudentCard key={item.id} item={item} onOpen={setSelected} />)}
        </div>
      </section>
      <AnimatePresence>
        {selected && <DetailModal item={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </>
  );
}
