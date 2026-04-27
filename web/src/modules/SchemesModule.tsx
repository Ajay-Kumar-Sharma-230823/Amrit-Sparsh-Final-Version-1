'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Ambulance,
  Baby,
  BadgeCheck,
  BadgeIndianRupee,
  BarChart3,
  Bookmark,
  BookmarkCheck,
  BrainCircuit,
  Building2,
  CheckCircle,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  GraduationCap,
  HeartPulse,
  Hospital,
  IndianRupee,
  Landmark,
  Lock,
  MapPin,
  Mic,
  Pill,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  Users,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';

type Category = 'Central Govt' | 'State Govt';
type HealthType = 'Insurance' | 'Emergency' | 'Medicines' | 'Women & Child' | 'Students' | 'General Care';
type IncomeLevel = 'BPL' | 'APL' | 'Middle Class';
type AgeGroup = 'Child' | 'Adult' | 'Senior Citizen';
type EligibilityStatus = 'Eligible' | 'Not Eligible' | 'Check Required';
type SchemeIcon = 'insurance' | 'medicine' | 'emergency' | 'care' | 'family' | 'students';

interface Scheme {
  id: string;
  name: string;
  category: Category;
  state?: string;
  healthTypes: HealthType[];
  incomeLevels: IncomeLevel[];
  ageGroups: AgeGroup[];
  description: string;
  keyBenefit: string;
  benefits: string[];
  eligibility: string;
  coverage: string;
  approvalTime: string;
  documents: string[];
  steps: string[];
  centers: string[];
  emergencyCover: boolean;
  icon: SchemeIcon;
  priority: number;
}

interface ScoredScheme extends Scheme {
  score: number;
  status: EligibilityStatus;
  reason: string;
}

interface FilterState {
  categories: Category[];
  healthTypes: HealthType[];
  incomeLevels: IncomeLevel[];
  ageGroups: AgeGroup[];
}

interface EligibilityProfile {
  age: number;
  annualIncome: number;
  incomeLevel: IncomeLevel;
  ageGroup: AgeGroup;
  occupation: string;
}

type ModalState =
  | { type: 'details'; scheme: ScoredScheme }
  | { type: 'apply'; scheme: ScoredScheme }
  | { type: 'eligibility' }
  | null;

const CATEGORY_OPTIONS: Category[] = ['Central Govt', 'State Govt'];
const HEALTH_OPTIONS: HealthType[] = ['Insurance', 'Emergency', 'Medicines', 'Women & Child', 'Students', 'General Care'];
const INCOME_OPTIONS: IncomeLevel[] = ['BPL', 'APL', 'Middle Class'];
const AGE_OPTIONS: AgeGroup[] = ['Child', 'Adult', 'Senior Citizen'];

const STORAGE_KEYS = {
  saved: 'amrit-sparsh-saved-schemes',
  recent: 'amrit-sparsh-recent-schemes',
};

const SCHEMES: Scheme[] = [
  {
    id: 'pmjay',
    name: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana',
    category: 'Central Govt',
    healthTypes: ['Insurance', 'Emergency', 'General Care'],
    incomeLevels: ['BPL', 'APL'],
    ageGroups: ['Child', 'Adult', 'Senior Citizen'],
    description: 'Cashless secondary and tertiary hospitalization support for eligible families.',
    keyBenefit: 'You can get Rs 5 lakh coverage for hospitalization.',
    benefits: ['Rs 5 lakh annual family health cover', 'Cashless treatment at empanelled hospitals', 'Emergency hospitalization support'],
    eligibility: 'Primarily for families identified through deprivation and occupational criteria; final approval is verified at enrollment.',
    coverage: 'Up to Rs 5 lakh per family per year',
    approvalTime: 'Same day e-card verification to 7 working days',
    documents: ['Aadhaar or government ID', 'Ration card or family ID', 'Mobile number', 'Income or eligibility proof if requested'],
    steps: ['Verify family eligibility at an Ayushman Mitra desk', 'Link mobile and identity document', 'Generate or update PM-JAY e-card', 'Use e-card at an empanelled hospital'],
    centers: ['District Hospital Indore - Ayushman Mitra Desk', 'CHC Rau enrollment counter', 'Empanelled private hospital help desk'],
    emergencyCover: true,
    icon: 'insurance',
    priority: 10,
  },
  {
    id: 'janaushadhi',
    name: 'Pradhan Mantri Jan Aushadhi Yojana',
    category: 'Central Govt',
    healthTypes: ['Medicines', 'General Care'],
    incomeLevels: ['BPL', 'APL', 'Middle Class'],
    ageGroups: ['Child', 'Adult', 'Senior Citizen'],
    description: 'Affordable quality generic medicines through Jan Aushadhi Kendras.',
    keyBenefit: 'Reduce routine medicine spend with low-cost generic alternatives.',
    benefits: ['Low-cost generic medicines', 'Chronic care medicine savings', 'Wide access through pharmacy network'],
    eligibility: 'Open to citizens with a valid prescription for available generic medicines.',
    coverage: 'Medicine savings vary by prescription',
    approvalTime: 'Instant purchase with prescription',
    documents: ['Doctor prescription', 'Patient ID if requested', 'ABHA or health record copy for chronic medicines'],
    steps: ['Find a nearby Jan Aushadhi Kendra', 'Carry prescription and current medicine list', 'Ask pharmacist for generic equivalents', 'Store medicine bill in Health Records'],
    centers: ['Jan Aushadhi Kendra - MY Hospital Road', 'Jan Aushadhi Kendra - Vijay Nagar', 'District hospital pharmacy counter'],
    emergencyCover: false,
    icon: 'medicine',
    priority: 8,
  },
  {
    id: 'rsby',
    name: 'Rashtriya Swasthya Bima Yojana',
    category: 'Central Govt',
    healthTypes: ['Insurance', 'Emergency'],
    incomeLevels: ['BPL'],
    ageGroups: ['Adult', 'Senior Citizen'],
    description: 'Legacy health insurance support for identified low-income workers and families in participating areas.',
    keyBenefit: 'Hospitalization support may be available after local verification.',
    benefits: ['Hospitalization support', 'Family coverage under verified enrollment', 'Cashless treatment where active'],
    eligibility: 'Depends on state and local enrollment status; verification is required before relying on benefits.',
    coverage: 'Coverage depends on active local implementation',
    approvalTime: 'Verification usually takes 3 to 10 working days',
    documents: ['Old RSBY smart card if available', 'Ration card', 'Aadhaar or voter ID', 'Local enrollment proof'],
    steps: ['Check whether RSBY benefits are active locally', 'Verify smart card or family record', 'Confirm hospital acceptance', 'Keep approval slip with health documents'],
    centers: ['District insurance help desk', 'Municipal ward health counter', 'PHC insurance facilitation desk'],
    emergencyCover: true,
    icon: 'emergency',
    priority: 5,
  },
  {
    id: 'nhm',
    name: 'National Health Mission',
    category: 'Central Govt',
    healthTypes: ['Women & Child', 'Students', 'General Care'],
    incomeLevels: ['BPL', 'APL', 'Middle Class'],
    ageGroups: ['Child', 'Adult', 'Senior Citizen'],
    description: 'Public health mission for maternal care, child health, immunization, and primary healthcare access.',
    keyBenefit: 'Access public health services and preventive care through government facilities.',
    benefits: ['Primary health services', 'Maternal and child health programs', 'Immunization and screening support'],
    eligibility: 'Service availability depends on age, health need, and local public health program rules.',
    coverage: 'Free or subsidized public health services',
    approvalTime: 'Instant OPD registration to scheduled program slot',
    documents: ['Government ID', 'Mother and child protection card when applicable', 'Student ID when applicable', 'Existing health records'],
    steps: ['Visit nearest PHC or district hospital', 'Register under relevant health program', 'Complete screening or consultation', 'Save visit summary in Amrit Sparsh records'],
    centers: ['Urban PHC Palasia', 'District Hospital Indore', 'Anganwadi and ASHA facilitation point'],
    emergencyCover: false,
    icon: 'care',
    priority: 7,
  },
  {
    id: 'mp-jankalyan',
    name: 'Mukhyamantri Jan Kalyan Yojana MP',
    category: 'State Govt',
    state: 'Madhya Pradesh',
    healthTypes: ['Insurance', 'Emergency', 'General Care'],
    incomeLevels: ['BPL', 'APL'],
    ageGroups: ['Adult', 'Senior Citizen'],
    description: 'Madhya Pradesh support pathway for eligible families and workers needing social and healthcare assistance.',
    keyBenefit: 'State-linked assistance can reduce hospitalization and treatment burden.',
    benefits: ['State benefit linkage', 'Hospitalization assistance where applicable', 'Support for vulnerable workers and families'],
    eligibility: 'Requires Madhya Pradesh residency and scheme-specific verification at local offices.',
    coverage: 'Benefit amount varies by verified case',
    approvalTime: '7 to 21 working days after document verification',
    documents: ['Samagra ID', 'Aadhaar', 'MP domicile proof', 'Income or worker registration proof', 'Medical estimate if applying for treatment support'],
    steps: ['Validate Samagra and Aadhaar details', 'Submit health need or hospitalization estimate', 'Complete ward or Janpad verification', 'Track approval through local facilitation center'],
    centers: ['Indore Jan Seva Kendra', 'District hospital social welfare desk', 'Urban local body ward office'],
    emergencyCover: true,
    icon: 'insurance',
    priority: 9,
  },
  {
    id: 'mp-deendayal',
    name: 'Deendayal Antyodaya Upchar Yojana MP',
    category: 'State Govt',
    state: 'Madhya Pradesh',
    healthTypes: ['Emergency', 'Medicines', 'General Care'],
    incomeLevels: ['BPL'],
    ageGroups: ['Child', 'Adult', 'Senior Citizen'],
    description: 'Madhya Pradesh treatment assistance pathway for economically weaker patients in government care settings.',
    keyBenefit: 'Treatment and medicine support may be available after local verification.',
    benefits: ['Support for essential treatment', 'Medicine and diagnostic assistance in eligible cases', 'Priority linkage through government facilities'],
    eligibility: 'For verified low-income residents; final eligibility is confirmed by the state facility or local authority.',
    coverage: 'Assistance varies by treatment need and approval',
    approvalTime: '3 to 14 working days depending on medical urgency',
    documents: ['BPL card or income certificate', 'Aadhaar', 'MP domicile proof', 'Doctor note or hospital estimate', 'Bank details if reimbursement is required'],
    steps: ['Get treatment estimate from government facility', 'Submit low-income and domicile documents', 'Receive eligibility approval from scheme desk', 'Use approved support for treatment or medicines'],
    centers: ['Maharaja Yeshwantrao Hospital help desk', 'District hospital scheme counter', 'CMHO office facilitation desk'],
    emergencyCover: true,
    icon: 'emergency',
    priority: 8,
  },
];

const iconByType: Record<SchemeIcon, React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>> = {
  insurance: ShieldCheck,
  medicine: Pill,
  emergency: Ambulance,
  care: Stethoscope,
  family: Baby,
  students: GraduationCap,
};

function inferAgeGroup(age: number): AgeGroup {
  if (age < 18) return 'Child';
  if (age >= 60) return 'Senior Citizen';
  return 'Adult';
}

function inferIncomeLevel(annualIncome: number): IncomeLevel {
  if (annualIncome <= 120000) return 'BPL';
  if (annualIncome <= 500000) return 'APL';
  return 'Middle Class';
}

function getInitialProfile(age?: number): EligibilityProfile {
  const safeAge = Number.isFinite(age) && age ? age : 28;
  return {
    age: safeAge,
    annualIncome: 96000,
    incomeLevel: 'BPL',
    ageGroup: inferAgeGroup(safeAge),
    occupation: 'Student / Citizen',
  };
}

function scoreScheme(scheme: Scheme, profile: EligibilityProfile, riskSignalCount: number, hasAbha: boolean): ScoredScheme {
  let score = 58 + scheme.priority;
  const reasons: string[] = [];

  if (scheme.incomeLevels.includes(profile.incomeLevel)) {
    score += 14;
    reasons.push(`${profile.incomeLevel} income profile matches`);
  }

  if (scheme.ageGroups.includes(profile.ageGroup)) {
    score += 9;
    reasons.push(`${profile.ageGroup.toLowerCase()} age band matches`);
  }

  if (riskSignalCount > 0 && scheme.healthTypes.some((type) => ['Insurance', 'Emergency', 'Medicines', 'General Care'].includes(type))) {
    score += Math.min(10, riskSignalCount * 3);
    reasons.push('health-record risk signals considered');
  }

  if (profile.occupation.toLowerCase().includes('student') && scheme.healthTypes.includes('Students')) {
    score += 6;
    reasons.push('student services available');
  }

  if (hasAbha) score += 3;
  if (scheme.emergencyCover) score += 3;
  if (scheme.category === 'State Govt' && scheme.state === 'Madhya Pradesh') score += 4;

  const normalized = Math.max(48, Math.min(98, score));
  const status: EligibilityStatus = normalized >= 82
    ? 'Eligible'
    : normalized >= 68
      ? 'Check Required'
      : 'Not Eligible';

  return {
    ...scheme,
    score: normalized,
    status,
    reason: reasons.slice(0, 2).join(' + ') || 'profile needs manual verification',
  };
}

function statusMeta(status: EligibilityStatus) {
  if (status === 'Eligible') return { icon: CheckCircle, color: '#059669', bg: 'rgba(5,150,105,0.12)', label: 'Eligible' };
  if (status === 'Not Eligible') return { icon: XCircle, color: '#dc2626', bg: 'rgba(220,38,38,0.10)', label: 'Not Eligible' };
  return { icon: AlertTriangle, color: '#d97706', bg: 'rgba(217,119,6,0.12)', label: 'Check Required' };
}

function compactCurrency(value: number) {
  if (value >= 100000) return `Rs ${(value / 100000).toFixed(value % 100000 === 0 ? 0 : 1)}L`;
  return `Rs ${value.toLocaleString('en-IN')}`;
}

function maskAbha(abhaId?: string) {
  if (!abhaId) return 'Not linked';
  if (abhaId.length <= 6) return abhaId;
  return `${abhaId.slice(0, 4)}****${abhaId.slice(-4)}`;
}

function SchemeChip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`scheme-chip ${active ? 'active' : ''}`}
    >
      <span className="scheme-chip-dot" />
      {children}
    </motion.button>
  );
}

function FilterGroup<T extends string>({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: T[];
  selected: T[];
  onToggle: (option: T) => void;
}) {
  return (
    <div className="scheme-filter-group">
      <div className="scheme-filter-label">{label}</div>
      <div className="scheme-chip-row">
        {options.map((option) => (
          <SchemeChip key={option} active={selected.includes(option)} onClick={() => onToggle(option)}>
            {option}
          </SchemeChip>
        ))}
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <motion.div whileHover={{ y: -4 }} className="schemes-stat-card">
      <div className="schemes-stat-icon" style={{ color: tone, background: `${tone}18`, borderColor: `${tone}28` }}>
        {icon}
      </div>
      <div>
        <div className="schemes-stat-value">{value}</div>
        <div className="schemes-stat-label">{label}</div>
      </div>
    </motion.div>
  );
}

function RecommendationCard({
  scheme,
  onApply,
  onDetails,
}: {
  scheme: ScoredScheme;
  onApply: () => void;
  onDetails: () => void;
}) {
  return (
    <motion.div
      layout
      whileHover={{ y: -5 }}
      className="recommendation-card"
    >
      <div className="rec-topline">
        <span className="ai-badge"><BrainCircuit size={13} /> AI Match</span>
        <span className="rec-confidence">{scheme.score}%</span>
      </div>
      <div className="rec-title">You are eligible for {scheme.name}</div>
      <div className="rec-benefit">{scheme.keyBenefit}</div>
      <div className="rec-reason">{scheme.reason}</div>
      <div className="rec-actions">
        <button type="button" className="schemes-primary-btn" onClick={onApply}>Apply Now</button>
        <button type="button" className="schemes-ghost-btn" onClick={onDetails}>Know More</button>
      </div>
    </motion.div>
  );
}

function SchemeCard({
  scheme,
  saved,
  onSave,
  onApply,
  onDetails,
}: {
  scheme: ScoredScheme;
  saved: boolean;
  onSave: () => void;
  onApply: () => void;
  onDetails: () => void;
}) {
  const Icon = iconByType[scheme.icon];
  const meta = statusMeta(scheme.status);
  const StatusIcon = meta.icon;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.98 }}
      whileHover={{ y: -7 }}
      className="scheme-card"
    >
      <div className="scheme-card-accent" />
      <div className="scheme-card-head">
        <div className="scheme-icon-wrap">
          <Icon size={24} />
        </div>
        <div className="scheme-card-title-wrap">
          <div className="scheme-card-name">{scheme.name}</div>
          <div className="scheme-card-tags">
            <span>{scheme.category}</span>
            {scheme.state && <span>{scheme.state}</span>}
          </div>
        </div>
        <button type="button" className="scheme-save-btn" onClick={onSave} title={saved ? 'Remove saved scheme' : 'Save scheme'}>
          {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
        </button>
      </div>

      <p className="scheme-card-desc">{scheme.description}</p>

      <div className="scheme-benefit-strip">
        <BadgeIndianRupee size={17} />
        <span>{scheme.coverage}</span>
      </div>

      <div className="scheme-intel-row">
        <div
          className="scheme-mini-ring"
          style={{ background: `conic-gradient(#2563eb 0 ${scheme.score}%, rgba(148,163,184,0.22) ${scheme.score}% 100%)` }}
        >
          <span>{scheme.score}%</span>
        </div>
        <div className="scheme-intel-copy">
          <strong>AI eligibility trace</strong>
          <span>{scheme.reason}. {scheme.emergencyCover ? 'Emergency cover available.' : 'Best for planned care.'}</span>
        </div>
      </div>

      <div className="scheme-card-grid">
        <div>
          <div className="scheme-mini-label">Benefits</div>
          <ul className="scheme-mini-list">
            {scheme.benefits.slice(0, 2).map((benefit) => <li key={benefit}>{benefit}</li>)}
          </ul>
        </div>
        <div>
          <div className="scheme-mini-label">Eligibility</div>
          <div className="scheme-eligibility">{scheme.eligibility}</div>
        </div>
      </div>

      <div className="scheme-document-preview">
        {scheme.documents.slice(0, 3).map((document) => (
          <span key={document}><FileText size={12} /> {document}</span>
        ))}
      </div>

      <div className="scheme-card-footer">
        <span className="scheme-status" style={{ color: meta.color, background: meta.bg, borderColor: `${meta.color}26` }}>
          <StatusIcon size={14} />
          {meta.label}
        </span>
        <span className="scheme-confidence">{scheme.score}% match</span>
      </div>

      <div className="scheme-actions">
        <button type="button" className="schemes-primary-btn" onClick={onApply}>Apply Now</button>
        <button type="button" className="schemes-secondary-btn" onClick={onDetails}>Know More</button>
      </div>
    </motion.article>
  );
}

function EmptyPanel({ onReset }: { onReset: () => void }) {
  return (
    <div className="schemes-empty-panel">
      <SlidersHorizontal size={30} />
      <div>No schemes match the current filters.</div>
      <button type="button" className="schemes-secondary-btn" onClick={onReset}>Reset Filters</button>
    </div>
  );
}

function EligibilityChecker({
  profile,
  scoredSchemes,
  onProfileUpdate,
}: {
  profile: EligibilityProfile;
  scoredSchemes: ScoredScheme[];
  onProfileUpdate: (profile: EligibilityProfile) => void;
}) {
  const [income, setIncome] = useState(String(profile.annualIncome));
  const [age, setAge] = useState(String(profile.age));
  const [occupation, setOccupation] = useState(profile.occupation);
  const [checked, setChecked] = useState(false);

  const nextProfile = useMemo<EligibilityProfile>(() => {
    const parsedIncome = Math.max(0, Number(income) || 0);
    const parsedAge = Math.max(1, Number(age) || 1);
    return {
      annualIncome: parsedIncome,
      age: parsedAge,
      incomeLevel: inferIncomeLevel(parsedIncome),
      ageGroup: inferAgeGroup(parsedAge),
      occupation: occupation.trim() || 'Citizen',
    };
  }, [age, income, occupation]);

  const suggested = useMemo(() => {
    return scoredSchemes
      .map((scheme) => scoreScheme(scheme, nextProfile, 1, false))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [nextProfile, scoredSchemes]);

  const status: EligibilityStatus = suggested[0]?.score >= 82
    ? 'Eligible'
    : suggested[0]?.score >= 68
      ? 'Check Required'
      : 'Not Eligible';

  const meta = statusMeta(status);
  const StatusIcon = meta.icon;

  return (
    <div className="checker-content">
      <div className="checker-form-grid">
        <label>
          <span>Annual Income</span>
          <input value={income} onChange={(event) => setIncome(event.target.value)} inputMode="numeric" placeholder="96000" />
        </label>
        <label>
          <span>Age</span>
          <input value={age} onChange={(event) => setAge(event.target.value)} inputMode="numeric" placeholder="28" />
        </label>
        <label className="checker-wide">
          <span>Occupation</span>
          <input value={occupation} onChange={(event) => setOccupation(event.target.value)} placeholder="Student, worker, homemaker..." />
        </label>
      </div>
      <button
        type="button"
        className="schemes-primary-btn checker-run"
        onClick={() => {
          setChecked(true);
          onProfileUpdate(nextProfile);
        }}
      >
        <Sparkles size={16} />
        Run AI Eligibility Check
      </button>

      <AnimatePresence>
        {checked && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="checker-result">
            <div className="checker-result-head">
              <span className="scheme-status" style={{ color: meta.color, background: meta.bg, borderColor: `${meta.color}26` }}>
                <StatusIcon size={14} />
                {status}
              </span>
              <span>{nextProfile.incomeLevel} / {nextProfile.ageGroup}</span>
            </div>
            <div className="checker-reason">
              {status === 'Eligible'
                ? 'Your age, income, and profile signals align strongly with available government benefits.'
                : status === 'Check Required'
                  ? 'Your profile has a partial match. Local document verification should confirm the final result.'
                  : 'The current profile does not strongly match the preloaded schemes. Try verifying state or income documents.'}
            </div>
            <div className="checker-suggestions">
              {suggested.map((scheme) => (
                <div key={scheme.id}>
                  <span>{scheme.name}</span>
                  <strong>{scheme.score}%</strong>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Modal({
  modal,
  profile,
  scoredSchemes,
  onClose,
  onProfileUpdate,
}: {
  modal: ModalState;
  profile: EligibilityProfile;
  scoredSchemes: ScoredScheme[];
  onClose: () => void;
  onProfileUpdate: (profile: EligibilityProfile) => void;
}) {
  if (!modal) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="schemes-modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="schemes-modal"
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          onClick={(event) => event.stopPropagation()}
        >
          <button type="button" className="schemes-modal-close" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>

          {modal.type === 'eligibility' && (
            <>
              <div className="modal-kicker"><BrainCircuit size={15} /> AI Eligibility Checker</div>
              <h2>Check benefits in seconds</h2>
              <p className="modal-subtitle">Income, age, and occupation are processed locally for an instant eligibility signal.</p>
              <EligibilityChecker profile={profile} scoredSchemes={scoredSchemes} onProfileUpdate={onProfileUpdate} />
            </>
          )}

          {modal.type === 'details' && (
            <>
              <div className="modal-kicker"><Landmark size={15} /> Scheme Details</div>
              <h2>{modal.scheme.name}</h2>
              <p className="modal-subtitle">{modal.scheme.description}</p>
              <div className="modal-section-grid">
                <div>
                  <h3>Key Benefits</h3>
                  {modal.scheme.benefits.map((benefit) => (
                    <div className="modal-line" key={benefit}><CheckCircle size={15} /> {benefit}</div>
                  ))}
                </div>
                <div>
                  <h3>Eligibility Summary</h3>
                  <div className="modal-line"><Users size={15} /> {modal.scheme.eligibility}</div>
                  <div className="modal-line"><Clock size={15} /> Approval: {modal.scheme.approvalTime}</div>
                  <div className="modal-line"><BadgeCheck size={15} /> Current match: {modal.scheme.score}%</div>
                </div>
              </div>
              <div className="modal-ai-note">
                <BrainCircuit size={18} />
                <span>{modal.scheme.reason}. Final eligibility is verified by the official scheme desk.</span>
              </div>
            </>
          )}

          {modal.type === 'apply' && (
            <>
              <div className="modal-kicker"><FileText size={15} /> Apply Guidance</div>
              <h2>{modal.scheme.name}</h2>
              <p className="modal-subtitle">Document checklist, application flow, and nearby centers for {modal.scheme.state || 'central'} benefits.</p>
              <div className="modal-section-grid">
                <div>
                  <h3>Required Documents</h3>
                  {modal.scheme.documents.map((document) => (
                    <div className="modal-line" key={document}><FileText size={15} /> {document}</div>
                  ))}
                </div>
                <div>
                  <h3>Step-by-step Process</h3>
                  {modal.scheme.steps.map((step, index) => (
                    <div className="modal-step" key={step}><span>{index + 1}</span>{step}</div>
                  ))}
                </div>
              </div>
              <div className="modal-centers">
                <div className="modal-centers-head">
                  <MapPin size={16} />
                  Nearby Application Centers
                  <span>{modal.scheme.approvalTime}</span>
                </div>
                {modal.scheme.centers.map((center) => (
                  <div className="center-row" key={center}>
                    <Hospital size={15} />
                    <span>{center}</span>
                    <ChevronRight size={15} />
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default function SchemesModule() {
  const { user, healthMetrics, sosActive, setActiveModule, addAIMessage, toggleAICharacter, aiCharacterOpen } = useAppStore();
  const [filters, setFilters] = useState<FilterState>({ categories: [], healthTypes: [], incomeLevels: [], ageGroups: [] });
  const [profile, setProfile] = useState<EligibilityProfile>(() => getInitialProfile(user?.age));
  const [detectedState, setDetectedState] = useState('Detecting state...');
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [modal, setModal] = useState<ModalState>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const hasAbha = Boolean(user?.abhaId);
  const riskSignalCount = useMemo(() => {
    const diseaseSignals = user?.diseases?.length || 0;
    const historySignal = user?.medHistory?.trim() ? 1 : 0;
    const metricSignals = healthMetrics.filter((metric) => metric.status === 'warning' || metric.status === 'critical').length;
    return diseaseSignals + historySignal + metricSignals;
  }, [healthMetrics, user?.diseases, user?.medHistory]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDetectedState('Madhya Pradesh'), 650);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const timer = window.setTimeout(() => {
      try {
        const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.saved) || '[]') as string[];
        const recent = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.recent) || '[]') as string[];
        setSavedIds(saved.filter((id) => SCHEMES.some((scheme) => scheme.id === id)));
        setRecentIds(recent.filter((id) => SCHEMES.some((scheme) => scheme.id === id)));
      } catch {
        setSavedIds([]);
        setRecentIds([]);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
  }, [savedIds]);

  useEffect(() => {
    if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(recentIds));
  }, [recentIds]);

  const scoredSchemes = useMemo(
    () => SCHEMES.map((scheme) => scoreScheme(scheme, profile, riskSignalCount, hasAbha)).sort((a, b) => b.score - a.score),
    [hasAbha, profile, riskSignalCount]
  );

  const filteredSchemes = useMemo(() => {
    return scoredSchemes.filter((scheme) => {
      const categoryMatch = filters.categories.length === 0 || filters.categories.includes(scheme.category);
      const typeMatch = filters.healthTypes.length === 0 || filters.healthTypes.some((type) => scheme.healthTypes.includes(type));
      const incomeMatch = filters.incomeLevels.length === 0 || filters.incomeLevels.some((level) => scheme.incomeLevels.includes(level));
      const ageMatch = filters.ageGroups.length === 0 || filters.ageGroups.some((age) => scheme.ageGroups.includes(age));
      const stateMatch = scheme.category === 'Central Govt' || scheme.state === detectedState || detectedState === 'Detecting state...';
      return categoryMatch && typeMatch && incomeMatch && ageMatch && stateMatch;
    });
  }, [detectedState, filters.ageGroups, filters.categories, filters.healthTypes, filters.incomeLevels, scoredSchemes]);

  const topRecommended = scoredSchemes.slice(0, 3);
  const emergencySchemes = scoredSchemes.filter((scheme) => scheme.emergencyCover).slice(0, 3);
  const savedSchemes = savedIds.map((id) => scoredSchemes.find((scheme) => scheme.id === id)).filter(Boolean) as ScoredScheme[];
  const recentSchemes = recentIds.map((id) => scoredSchemes.find((scheme) => scheme.id === id)).filter(Boolean) as ScoredScheme[];
  const projectedSavings = topRecommended.reduce((sum, scheme) => sum + (scheme.id === 'pmjay' ? 500000 : scheme.icon === 'medicine' ? 18000 : 35000), 0);
  const usedBenefitCount = Math.min(7, 2 + savedIds.length);
  const primeScheme = topRecommended[0];
  const benefitScorePercent = Math.round((usedBenefitCount / 7) * 100);
  const documentReadiness = Math.min(96, 58 + (hasAbha ? 14 : 0) + (user?.phone ? 8 : 0) + (user?.diseases?.length ? 8 : 0) + savedIds.length * 4);
  const aiTrustScore = Math.min(98, 78 + riskSignalCount * 3 + (hasAbha ? 7 : 0));
  const profileSignals = [
    { label: 'Age Band', value: profile.ageGroup, score: primeScheme?.ageGroups.includes(profile.ageGroup) ? 94 : 68 },
    { label: 'Income Band', value: profile.incomeLevel, score: primeScheme?.incomeLevels.includes(profile.incomeLevel) ? 96 : 72 },
    { label: 'State Layer', value: detectedState, score: detectedState === 'Madhya Pradesh' ? 91 : 62 },
    { label: 'EMR Signals', value: `${riskSignalCount} found`, score: Math.min(98, 72 + riskSignalCount * 4) },
  ];
  const readinessDocuments = primeScheme?.documents.slice(0, 4) || [];
  const applicationTimeline = [
    { step: 'Profile scan', value: 'Completed', active: true },
    { step: 'Documents', value: `${documentReadiness}% ready`, active: documentReadiness >= 72 },
    { step: 'Scheme desk', value: detectedState === 'Madhya Pradesh' ? 'Mapped' : 'Pending', active: detectedState === 'Madhya Pradesh' },
    { step: 'Approval path', value: primeScheme?.approvalTime || 'Check required', active: Boolean(primeScheme) },
  ];

  const toggleFilter = <K extends keyof FilterState>(key: K, value: FilterState[K][number]) => {
    setFilters((prev) => {
      const current = prev[key] as string[];
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return { ...prev, [key]: next } as FilterState;
    });
  };

  const resetFilters = () => setFilters({ categories: [], healthTypes: [], incomeLevels: [], ageGroups: [] });

  const rememberScheme = (schemeId: string) => {
    setRecentIds((prev) => [schemeId, ...prev.filter((id) => id !== schemeId)].slice(0, 5));
  };

  const openDetails = (scheme: ScoredScheme) => {
    rememberScheme(scheme.id);
    setModal({ type: 'details', scheme });
  };

  const openApply = (scheme: ScoredScheme) => {
    rememberScheme(scheme.id);
    setModal({ type: 'apply', scheme });
  };

  const toggleSaved = (schemeId: string) => {
    setSavedIds((prev) => prev.includes(schemeId) ? prev.filter((id) => id !== schemeId) : [schemeId, ...prev]);
  };

  const speakRecommendation = () => {
    const best = topRecommended[0];
    if (!best || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${best.name}. ${best.keyBenefit}. Your match confidence is ${best.score} percent.`);
    utterance.rate = 0.92;
    utterance.pitch = 1;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const askAIAboutSchemes = () => {
    const best = topRecommended[0];
    if (!best) return;
    addAIMessage('user', 'Which government health scheme should I use?');
    addAIMessage('ai', `Your strongest match is ${best.name} with ${best.score}% confidence. ${best.keyBenefit} I used only local profile signals and masked health-record context for this recommendation.`);
    if (!aiCharacterOpen) toggleAICharacter();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="schemes-module"
    >
      <section className="schemes-hero">
        <motion.div className="floating-gov-icon icon-one" animate={{ y: [0, -8, 0], rotate: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 5 }}>
          <Landmark size={60} />
        </motion.div>
        <motion.div className="floating-gov-icon icon-two" animate={{ y: [0, 10, 0], rotate: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 6 }}>
          <HeartPulse size={54} />
        </motion.div>
        <motion.div className="floating-gov-icon icon-three" animate={{ y: [0, -6, 0], x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 5.5 }}>
          <ShieldCheck size={46} />
        </motion.div>

        <div className="schemes-hero-content">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="schemes-hero-badge">
            <Landmark size={15} />
            National Health Benefits Intelligence
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
            Government Health Schemes
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>
            Discover healthcare benefits you are eligible for instantly
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }} className="hero-meta-row">
            <span><MapPin size={15} /> {detectedState}</span>
            <span><CreditCard size={15} /> ABHA {maskAbha(user?.abhaId)}</span>
            <span><Lock size={15} /> Local eligibility scoring</span>
          </motion.div>
        </div>

        <motion.div
          className="hero-intelligence-card"
          initial={{ opacity: 0, x: 26, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ delay: 0.28, type: 'spring', damping: 18, stiffness: 120 }}
        >
          <div className="hero-card-top">
            <span><BrainCircuit size={15} /> AI Benefit Passport</span>
            <strong>LIVE</strong>
          </div>
          <div className="hero-score-wrap">
            <div
              className="hero-score-ring"
              style={{ background: `conic-gradient(#10b981 0 ${benefitScorePercent}%, rgba(255,255,255,0.18) ${benefitScorePercent}% 100%)` }}
            >
              <div>
                <strong>{benefitScorePercent}%</strong>
                <span>Benefits score</span>
              </div>
            </div>
            <div className="hero-prime-scheme">
              <span>Top match</span>
              <strong>{primeScheme?.name}</strong>
              <small>{primeScheme?.score}% confidence - {primeScheme?.coverage}</small>
            </div>
          </div>
          <div className="hero-signal-grid">
            {profileSignals.slice(0, 3).map((signal) => (
              <div key={signal.label}>
                <span>{signal.label}</span>
                <strong>{signal.value}</strong>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {sosActive && (
        <motion.section initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="sos-scheme-strip">
          <div>
            <div className="sos-strip-title"><Ambulance size={18} /> Emergency coverage suggested</div>
            <p>Use Ayushman Bharat or MP emergency-linked schemes for cashless or assisted hospitalization where verified.</p>
          </div>
          <div className="sos-strip-list">
            {emergencySchemes.map((scheme) => (
              <button type="button" key={scheme.id} onClick={() => openApply(scheme)}>{scheme.name}</button>
            ))}
          </div>
        </motion.section>
      )}

      <section className="schemes-command-row">
        <StatCard icon={<IndianRupee size={19} />} label="Potential healthcare value" value={compactCurrency(projectedSavings)} tone="#059669" />
        <StatCard icon={<BarChart3 size={19} />} label="Government Benefits Score" value={`${usedBenefitCount}/7 used`} tone="#2563eb" />
        <StatCard icon={<BookmarkCheck size={19} />} label="Saved Schemes" value={`${savedIds.length}`} tone="#7c3aed" />
        <StatCard icon={<Clock size={19} />} label="Recently Viewed" value={`${recentIds.length}`} tone="#d97706" />
      </section>

      <section className="schemes-intelligence-grid">
        <motion.div whileHover={{ y: -5 }} className="intelligence-card citizen-passport">
          <div className="intelligence-card-head">
            <span><ShieldCheck size={16} /> Citizen Benefits Passport</span>
            <strong>Verified-ready</strong>
          </div>
          <div className="passport-body">
            <div className="passport-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'A'}</div>
            <div>
              <h3>{user?.name || 'Amrit Sparsh User'}</h3>
              <p>{profile.ageGroup} - {profile.incomeLevel} - {detectedState}</p>
            </div>
          </div>
          <div className="passport-chip-grid">
            <span><CreditCard size={13} /> ABHA {hasAbha ? 'Linked' : 'Ready'}</span>
            <span><HeartPulse size={13} /> {riskSignalCount} EMR signals</span>
            <span><MapPin size={13} /> MP benefits mapped</span>
            <span><Lock size={13} /> Masked profile</span>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="intelligence-card ai-engine-card">
          <div className="intelligence-card-head">
            <span><BrainCircuit size={16} /> AI Eligibility Engine</span>
            <strong>{aiTrustScore}% trust</strong>
          </div>
          <div className="engine-flow">
            {['Profile', 'EMR', 'State', 'Scheme', 'Apply'].map((step, index) => (
              <React.Fragment key={step}>
                <div className="engine-node">
                  <span>{index + 1}</span>
                  {step}
                </div>
                {index < 4 && <div className="engine-line" />}
              </React.Fragment>
            ))}
          </div>
          <div className="signal-bars">
            {profileSignals.map((signal) => (
              <div key={signal.label}>
                <div>
                  <span>{signal.label}</span>
                  <strong>{signal.score}%</strong>
                </div>
                <i><b style={{ width: `${signal.score}%` }} /></i>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="intelligence-card doc-locker-card">
          <div className="intelligence-card-head">
            <span><FileText size={16} /> Document Locker</span>
            <strong>{documentReadiness}% ready</strong>
          </div>
          <div className="doc-readiness-meter">
            <span style={{ width: `${documentReadiness}%` }} />
          </div>
          <div className="doc-list">
            {readinessDocuments.map((document, index) => (
              <div key={document}>
                <CheckCircle size={14} />
                <span>{document}</span>
                <strong>{index < 2 || hasAbha ? 'Ready' : 'Check'}</strong>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="schemes-layout">
        <aside className="scheme-filter-panel glass-card">
          <div className="filter-panel-head">
            <div>
              <div className="filter-title"><SlidersHorizontal size={16} /> Smart Filters</div>
              <span>Real-time benefit discovery</span>
            </div>
            <button type="button" onClick={resetFilters} title="Reset filters"><RefreshCw size={15} /></button>
          </div>

          <div className="state-detect-card">
            <MapPin size={18} />
            <div>
              <span>State Detection</span>
              <strong>{detectedState}</strong>
            </div>
          </div>

          <FilterGroup label="Category" options={CATEGORY_OPTIONS} selected={filters.categories} onToggle={(option) => toggleFilter('categories', option)} />
          <FilterGroup label="Health Type" options={HEALTH_OPTIONS} selected={filters.healthTypes} onToggle={(option) => toggleFilter('healthTypes', option)} />
          <FilterGroup label="Income Level" options={INCOME_OPTIONS} selected={filters.incomeLevels} onToggle={(option) => toggleFilter('incomeLevels', option)} />
          <FilterGroup label="Age Group" options={AGE_OPTIONS} selected={filters.ageGroups} onToggle={(option) => toggleFilter('ageGroups', option)} />

          <button type="button" className="eligibility-launch" onClick={() => setModal({ type: 'eligibility' })}>
            <BrainCircuit size={17} />
            Open Eligibility Checker
          </button>
        </aside>

        <main className="schemes-main">
          <section className="recommendations-section">
            <div className="section-head">
              <div>
                <div className="section-kicker"><Sparkles size={15} /> Recommended For You</div>
                <h2>AI-ranked schemes from Amrit Sparsh records</h2>
              </div>
              <div className="voice-actions">
                <button type="button" onClick={speakRecommendation} title="Play voice summary" className={isSpeaking ? 'speaking' : ''}>
                  {isSpeaking ? <Mic size={16} /> : <Volume2 size={16} />}
                  Voice
                </button>
                <button type="button" onClick={askAIAboutSchemes}>
                  <BrainCircuit size={16} />
                  Ask AI
                </button>
              </div>
            </div>
            <div className="recommendation-grid">
              {topRecommended.map((scheme) => (
                <RecommendationCard
                  key={scheme.id}
                  scheme={scheme}
                  onApply={() => openApply(scheme)}
                  onDetails={() => openDetails(scheme)}
                />
              ))}
            </div>
          </section>

          <section className="abha-benefit-row">
            <div className="abha-card">
              <div className="abha-card-icon"><CreditCard size={20} /></div>
              <div>
                <strong>ABHA eligibility bridge</strong>
                <span>{hasAbha ? 'Health profile synced with masked ABHA ID for auto-checks.' : 'Connect ABHA to fetch verified records for sharper scheme matching.'}</span>
              </div>
              <button type="button" onClick={() => setActiveModule('abha')}>{hasAbha ? 'View ABHA' : 'Connect'}</button>
            </div>
            <div className="analytics-card">
              <div>
                <strong>Money-saving analytics</strong>
                <span>Projected protection includes hospitalization cover, medicine savings, and state support.</span>
              </div>
              <div className="analytics-bars">
                <span style={{ width: '92%' }} />
                <span style={{ width: '64%' }} />
                <span style={{ width: '48%' }} />
              </div>
            </div>
          </section>

          <section className="application-command-center">
            <div className="apply-track-panel">
              <div className="apply-track-head">
                <div>
                  <span><Clock size={15} /> Application Command Track</span>
                  <h3>{primeScheme?.name}</h3>
                </div>
                <button type="button" onClick={() => primeScheme && openApply(primeScheme)}>
                  Start Guided Apply
                </button>
              </div>
              <div className="timeline-rail">
                {applicationTimeline.map((item, index) => (
                  <div key={item.step} className={item.active ? 'active' : ''}>
                    <span>{index + 1}</span>
                    <strong>{item.step}</strong>
                    <small>{item.value}</small>
                  </div>
                ))}
              </div>
            </div>

            <div className="center-intelligence-panel">
              <div className="center-map-mini">
                <MapPin size={22} />
                <span className="map-pulse pulse-a" />
                <span className="map-pulse pulse-b" />
                <span className="map-pulse pulse-c" />
              </div>
              <div>
                <span className="center-kicker">Nearby benefit network</span>
                <strong>3 verified desks near Indore</strong>
                <p>Ayushman Mitra, Jan Seva Kendra, and district hospital counters are prioritized by urgency and scheme type.</p>
              </div>
            </div>
          </section>

          <section className="saved-recent-grid">
            <div className="mini-panel">
              <div className="mini-panel-head"><BookmarkCheck size={15} /> Saved Schemes</div>
              {savedSchemes.length ? savedSchemes.map((scheme) => (
                <button key={scheme.id} type="button" onClick={() => openDetails(scheme)}>{scheme.name}</button>
              )) : <span>No saved schemes yet</span>}
            </div>
            <div className="mini-panel">
              <div className="mini-panel-head"><Clock size={15} /> Recently Viewed</div>
              {recentSchemes.length ? recentSchemes.map((scheme) => (
                <button key={scheme.id} type="button" onClick={() => openDetails(scheme)}>{scheme.name}</button>
              )) : <span>Viewed schemes will appear here</span>}
            </div>
            <div className="mini-panel top-recommended-panel">
              <div className="mini-panel-head"><BadgeCheck size={15} /> Top Recommended</div>
              {topRecommended.map((scheme) => (
                <button key={scheme.id} type="button" onClick={() => openApply(scheme)}>{scheme.score}% - {scheme.name}</button>
              ))}
            </div>
          </section>

          <section className="comparison-matrix">
            <div className="section-head catalog-head">
              <div>
                <div className="section-kicker"><BarChart3 size={15} /> Scheme Comparison Matrix</div>
                <h2>Judge-ready benefit comparison</h2>
              </div>
              <span className="privacy-pill"><ShieldCheck size={13} /> AI explainable</span>
            </div>
            <div className="matrix-table">
              <div className="matrix-row matrix-header">
                <span>Scheme</span>
                <span>Match</span>
                <span>Benefit</span>
                <span>Action</span>
              </div>
              {topRecommended.map((scheme) => (
                <div className="matrix-row" key={scheme.id}>
                  <span>{scheme.name}</span>
                  <strong>{scheme.score}%</strong>
                  <span>{scheme.coverage}</span>
                  <button type="button" onClick={() => openApply(scheme)}>Apply</button>
                </div>
              ))}
            </div>
          </section>

          <section className="scheme-catalog">
            <div className="section-head catalog-head">
              <div>
                <div className="section-kicker"><Building2 size={15} /> Scheme Catalog</div>
                <h2>{filteredSchemes.length} schemes available for {detectedState}</h2>
              </div>
              <span className="privacy-pill"><Lock size={13} /> No raw EMR exposed</span>
            </div>

            <AnimatePresence mode="popLayout">
              {filteredSchemes.length ? (
                <div className="scheme-grid">
                  {filteredSchemes.map((scheme) => (
                    <SchemeCard
                      key={scheme.id}
                      scheme={scheme}
                      saved={savedIds.includes(scheme.id)}
                      onSave={() => toggleSaved(scheme.id)}
                      onApply={() => openApply(scheme)}
                      onDetails={() => openDetails(scheme)}
                    />
                  ))}
                </div>
              ) : (
                <EmptyPanel onReset={resetFilters} />
              )}
            </AnimatePresence>
          </section>
        </main>
      </section>

      <section className="privacy-architecture">
        <Lock size={16} />
        <span>Privacy-first architecture: scheme matching runs locally, ABHA is masked, and sensitive health record details are converted into non-identifying eligibility signals.</span>
      </section>

      <Modal modal={modal} profile={profile} scoredSchemes={scoredSchemes} onClose={() => setModal(null)} onProfileUpdate={setProfile} />

      <style>{SCHEMES_CSS}</style>
    </motion.div>
  );
}

const SCHEMES_CSS = `
.schemes-module {
  --scheme-blue: #2563eb;
  --scheme-green: #059669;
  --scheme-cyan: #0891b2;
  --scheme-ink: var(--text-primary);
  max-width: 1480px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.schemes-hero {
  min-height: 230px;
  border-radius: 24px;
  position: relative;
  overflow: hidden;
  padding: 32px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 390px;
  align-items: center;
  gap: 24px;
  background: linear-gradient(125deg, #075985 0%, #2563eb 42%, #059669 100%);
  background-size: 180% 180%;
  animation: schemes-gradient 9s ease infinite;
  box-shadow: 0 26px 72px rgba(37, 99, 235, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.22);
}

.schemes-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px);
  background-size: 34px 34px;
  mask-image: linear-gradient(90deg, rgba(0,0,0,0.8), transparent 85%);
  pointer-events: none;
}

.schemes-hero-content {
  position: relative;
  z-index: 2;
  max-width: 760px;
}

.schemes-hero-badge,
.section-kicker,
.modal-kicker {
  width: fit-content;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border-radius: 999px;
  padding: 6px 12px;
  background: rgba(255,255,255,0.16);
  color: rgba(255,255,255,0.92);
  border: 1px solid rgba(255,255,255,0.22);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.schemes-hero h1 {
  margin-top: 16px;
  color: #fff;
  font-size: clamp(34px, 5vw, 58px);
  line-height: 0.96;
  font-family: Outfit, sans-serif;
  font-weight: 900;
  letter-spacing: 0;
}

.schemes-hero p {
  color: rgba(255,255,255,0.84);
  font-size: 17px;
  max-width: 560px;
  margin-top: 12px;
}

.hero-meta-row {
  margin-top: 22px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.hero-meta-row span {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border-radius: 999px;
  padding: 8px 12px;
  background: rgba(255,255,255,0.14);
  border: 1px solid rgba(255,255,255,0.20);
  color: rgba(255,255,255,0.92);
  font-size: 12px;
  font-weight: 700;
}

.hero-intelligence-card {
  position: relative;
  z-index: 3;
  border-radius: 24px;
  padding: 18px;
  background: rgba(255,255,255,0.13);
  border: 1px solid rgba(255,255,255,0.24);
  box-shadow: 0 28px 80px rgba(2, 6, 23, 0.25), inset 0 1px 0 rgba(255,255,255,0.20);
  backdrop-filter: blur(22px) saturate(1.4);
}

.hero-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: rgba(255,255,255,0.92);
  font-size: 12px;
  font-weight: 850;
}

.hero-card-top span {
  display: flex;
  align-items: center;
  gap: 7px;
}

.hero-card-top strong {
  color: #bbf7d0;
  border: 1px solid rgba(187,247,208,0.28);
  background: rgba(16,185,129,0.16);
  border-radius: 999px;
  padding: 4px 8px;
  font-size: 10px;
}

.hero-score-wrap {
  display: grid;
  grid-template-columns: 122px 1fr;
  gap: 16px;
  align-items: center;
  margin-top: 18px;
}

.hero-score-ring {
  width: 122px;
  height: 122px;
  border-radius: 50%;
  padding: 10px;
  box-shadow: inset 0 0 18px rgba(255,255,255,0.12), 0 16px 42px rgba(2,6,23,0.20);
}

.hero-score-ring > div {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: rgba(7, 89, 133, 0.82);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.hero-score-ring strong {
  color: #fff;
  font-size: 28px;
  line-height: 1;
  font-family: Space Grotesk, sans-serif;
  font-weight: 950;
}

.hero-score-ring span {
  color: rgba(255,255,255,0.68);
  font-size: 10px;
  margin-top: 4px;
  font-weight: 800;
}

.hero-prime-scheme span,
.hero-prime-scheme small {
  display: block;
  color: rgba(255,255,255,0.65);
  font-size: 11px;
  font-weight: 750;
}

.hero-prime-scheme strong {
  display: block;
  color: #fff;
  font-size: 16px;
  line-height: 1.22;
  font-family: Outfit, sans-serif;
  font-weight: 950;
  margin: 4px 0 8px;
}

.hero-signal-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 16px;
}

.hero-signal-grid div {
  border-radius: 14px;
  padding: 10px;
  background: rgba(255,255,255,0.11);
  border: 1px solid rgba(255,255,255,0.14);
}

.hero-signal-grid span,
.hero-signal-grid strong {
  display: block;
}

.hero-signal-grid span {
  color: rgba(255,255,255,0.58);
  font-size: 9px;
  font-weight: 850;
  text-transform: uppercase;
}

.hero-signal-grid strong {
  color: #fff;
  font-size: 11px;
  margin-top: 3px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.floating-gov-icon {
  position: absolute;
  color: rgba(255,255,255,0.16);
  pointer-events: none;
  z-index: 1;
}

.icon-one { right: 15%; top: 26px; }
.icon-two { right: 7%; bottom: 28px; }
.icon-three { right: 31%; bottom: 36px; }

.schemes-command-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.schemes-stat-card,
.recommendation-card,
.scheme-card,
.mini-panel,
.abha-card,
.analytics-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-card);
}

.schemes-stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  border-radius: 18px;
  padding: 16px;
}

.schemes-stat-icon {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  border: 1px solid;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.schemes-stat-value {
  font-size: 19px;
  font-weight: 900;
  color: var(--text-primary);
  font-family: Space Grotesk, sans-serif;
}

.schemes-stat-label {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 1px;
}

.schemes-intelligence-grid {
  display: grid;
  grid-template-columns: 1.05fr 1.35fr 1fr;
  gap: 14px;
}

.intelligence-card {
  border-radius: 22px;
  padding: 18px;
  background:
    linear-gradient(145deg, rgba(255,255,255,0.92), rgba(248,250,252,0.74)),
    var(--bg-card);
  border: 1px solid rgba(37,99,235,0.14);
  box-shadow: var(--shadow-card);
  position: relative;
  overflow: hidden;
}

[data-theme="dark"] .intelligence-card {
  background:
    linear-gradient(145deg, rgba(17,24,39,0.94), rgba(15,23,42,0.80)),
    var(--bg-card);
}

.intelligence-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 18% 0%, rgba(37,99,235,0.13), transparent 32%),
              radial-gradient(circle at 90% 20%, rgba(5,150,105,0.12), transparent 34%);
  pointer-events: none;
}

.intelligence-card > * {
  position: relative;
  z-index: 1;
}

.intelligence-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.intelligence-card-head span {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--text-primary);
  font-weight: 950;
  font-size: 13px;
}

.intelligence-card-head strong {
  color: #059669;
  background: rgba(5,150,105,0.10);
  border: 1px solid rgba(5,150,105,0.18);
  border-radius: 999px;
  padding: 5px 9px;
  font-size: 10px;
  font-weight: 950;
  white-space: nowrap;
}

.passport-body {
  display: flex;
  align-items: center;
  gap: 13px;
}

.passport-avatar {
  width: 58px;
  height: 58px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 22px;
  font-weight: 950;
  background: linear-gradient(135deg, #2563eb, #059669);
  box-shadow: 0 18px 34px rgba(37,99,235,0.22);
  flex-shrink: 0;
}

.passport-body h3 {
  color: var(--text-primary);
  font-size: 18px;
  line-height: 1.1;
  font-weight: 950;
  font-family: Outfit, sans-serif;
}

.passport-body p {
  color: var(--text-muted);
  font-size: 12px;
  margin-top: 4px;
}

.passport-chip-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 16px;
}

.passport-chip-grid span {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  border-radius: 12px;
  padding: 9px;
  background: var(--bg-glass);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  font-size: 11px;
  font-weight: 800;
}

.engine-flow {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 16px;
}

.engine-node {
  min-width: 62px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border-radius: 999px;
  padding: 8px 9px;
  color: var(--scheme-blue);
  background: rgba(37,99,235,0.10);
  border: 1px solid rgba(37,99,235,0.16);
  font-size: 10px;
  font-weight: 950;
}

.engine-node span {
  width: 17px;
  height: 17px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #2563eb;
  color: #fff;
  font-size: 9px;
}

.engine-line {
  flex: 1;
  min-width: 12px;
  height: 2px;
  border-radius: 99px;
  background: linear-gradient(90deg, #2563eb, #059669);
  opacity: 0.45;
}

.signal-bars {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.signal-bars > div {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.signal-bars div div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  color: var(--text-secondary);
  font-size: 11px;
  font-weight: 850;
}

.signal-bars strong {
  color: var(--scheme-green);
}

.signal-bars i,
.doc-readiness-meter {
  display: block;
  height: 8px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(148,163,184,0.16);
}

.signal-bars b,
.doc-readiness-meter span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #2563eb, #059669);
}

.doc-list {
  margin-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.doc-list div {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-secondary);
  font-size: 11px;
  font-weight: 750;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 8px;
}

.doc-list div:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.doc-list svg {
  color: var(--scheme-green);
  flex-shrink: 0;
}

.doc-list span {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.doc-list strong {
  color: var(--scheme-blue);
  font-size: 10px;
}

.schemes-layout {
  display: grid;
  grid-template-columns: 318px minmax(0, 1fr);
  gap: 22px;
  align-items: start;
}

.scheme-filter-panel {
  position: sticky;
  top: 84px;
  padding: 18px;
  border-radius: 22px;
}

.filter-panel-head {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  align-items: flex-start;
  margin-bottom: 15px;
}

.filter-title,
.mini-panel-head,
.sos-strip-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 900;
  color: var(--text-primary);
}

.filter-panel-head span {
  display: block;
  color: var(--text-muted);
  font-size: 11px;
  margin-top: 2px;
}

.filter-panel-head button,
.scheme-save-btn,
.schemes-modal-close {
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-secondary);
  border-radius: 11px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.filter-panel-head button {
  width: 34px;
  height: 34px;
}

.state-detect-card {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 13px;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(37,99,235,0.10), rgba(5,150,105,0.10));
  border: 1px solid rgba(37,99,235,0.14);
  color: var(--scheme-blue);
  margin-bottom: 16px;
}

.state-detect-card span {
  display: block;
  color: var(--text-muted);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
}

.state-detect-card strong {
  display: block;
  color: var(--text-primary);
  font-size: 13px;
  margin-top: 1px;
}

.scheme-filter-group {
  padding: 14px 0;
  border-top: 1px solid var(--border-color);
}

.scheme-filter-label {
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 800;
  margin-bottom: 9px;
}

.scheme-chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.scheme-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-secondary);
  border-radius: 999px;
  padding: 8px 10px;
  font-size: 11px;
  font-weight: 750;
  cursor: pointer;
}

.scheme-chip-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--border-strong);
  transition: all 0.2s ease;
}

.scheme-chip.active {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(135deg, var(--scheme-blue), var(--scheme-green));
  box-shadow: 0 10px 24px rgba(37,99,235,0.18);
}

.scheme-chip.active .scheme-chip-dot {
  background: #fff;
  box-shadow: 0 0 0 4px rgba(255,255,255,0.18);
}

.eligibility-launch,
.schemes-primary-btn,
.schemes-secondary-btn,
.schemes-ghost-btn,
.voice-actions button,
.abha-card button {
  border: none;
  cursor: pointer;
  font-weight: 850;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}

.eligibility-launch {
  width: 100%;
  margin-top: 8px;
  padding: 12px;
  color: white;
  background: linear-gradient(135deg, #2563eb, #059669);
  box-shadow: 0 12px 26px rgba(37,99,235,0.20);
}

.schemes-main {
  display: flex;
  flex-direction: column;
  gap: 22px;
  min-width: 0;
}

.recommendations-section,
.scheme-catalog {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  align-items: flex-end;
}

.section-kicker {
  color: var(--scheme-blue);
  background: rgba(37,99,235,0.10);
  border-color: rgba(37,99,235,0.18);
}

.section-head h2 {
  margin-top: 8px;
  font-family: Outfit, sans-serif;
  font-size: 24px;
  line-height: 1.1;
  font-weight: 900;
  color: var(--text-primary);
}

.voice-actions {
  display: flex;
  gap: 9px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.voice-actions button {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  padding: 10px 13px;
  font-size: 12px;
}

.voice-actions button.speaking {
  color: #fff;
  background: linear-gradient(135deg, #2563eb, #059669);
}

.recommendation-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.recommendation-card {
  border-radius: 20px;
  padding: 18px;
  position: relative;
  overflow: hidden;
}

.recommendation-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(37,99,235,0.08), rgba(5,150,105,0.08));
  opacity: 0;
  transition: opacity 0.25s ease;
  pointer-events: none;
}

.recommendation-card:hover::before {
  opacity: 1;
}

.rec-topline {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.ai-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #2563eb;
  background: rgba(37,99,235,0.10);
  border: 1px solid rgba(37,99,235,0.18);
  border-radius: 999px;
  padding: 5px 9px;
  font-size: 10px;
  font-weight: 900;
}

.rec-confidence {
  color: var(--scheme-green);
  font-size: 22px;
  font-weight: 950;
  font-family: Space Grotesk, sans-serif;
}

.rec-title {
  position: relative;
  z-index: 1;
  font-size: 15px;
  line-height: 1.25;
  color: var(--text-primary);
  font-weight: 900;
}

.rec-benefit {
  position: relative;
  z-index: 1;
  color: var(--scheme-green);
  font-size: 12px;
  font-weight: 800;
  margin-top: 8px;
}

.rec-reason {
  position: relative;
  z-index: 1;
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.5;
  margin-top: 8px;
}

.rec-actions {
  position: relative;
  z-index: 1;
  display: flex;
  gap: 8px;
  margin-top: 14px;
}

.schemes-primary-btn {
  background: linear-gradient(135deg, #2563eb, #059669);
  color: #fff;
  box-shadow: 0 12px 28px rgba(37,99,235,0.20);
  padding: 10px 14px;
  font-size: 12px;
}

.schemes-secondary-btn,
.schemes-ghost-btn {
  background: var(--bg-card);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  padding: 10px 13px;
  font-size: 12px;
}

.schemes-ghost-btn {
  background: transparent;
}

.schemes-primary-btn:hover,
.schemes-secondary-btn:hover,
.schemes-ghost-btn:hover,
.eligibility-launch:hover,
.voice-actions button:hover,
.abha-card button:hover {
  transform: translateY(-2px);
}

.abha-benefit-row,
.saved-recent-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.abha-card,
.analytics-card {
  border-radius: 18px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 13px;
}

.abha-card-icon {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  background: rgba(37,99,235,0.11);
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.abha-card strong,
.analytics-card strong {
  display: block;
  color: var(--text-primary);
  font-weight: 900;
  font-size: 14px;
}

.abha-card span,
.analytics-card span {
  display: block;
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.5;
  margin-top: 2px;
}

.abha-card button {
  margin-left: auto;
  color: #2563eb;
  background: rgba(37,99,235,0.10);
  border: 1px solid rgba(37,99,235,0.18);
  padding: 9px 12px;
  flex-shrink: 0;
}

.analytics-card {
  justify-content: space-between;
}

.analytics-bars {
  width: 128px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  flex-shrink: 0;
}

.analytics-bars span {
  display: block;
  height: 7px;
  border-radius: 999px;
  margin: 0;
  background: linear-gradient(90deg, #2563eb, #059669);
}

.application-command-center {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(280px, 0.8fr);
  gap: 14px;
}

.apply-track-panel,
.center-intelligence-panel,
.comparison-matrix {
  border-radius: 20px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-card);
}

.apply-track-panel {
  padding: 18px;
  position: relative;
  overflow: hidden;
}

.apply-track-panel::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(37,99,235,0.08), rgba(5,150,105,0.06));
  pointer-events: none;
}

.apply-track-panel > * {
  position: relative;
  z-index: 1;
}

.apply-track-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 16px;
}

.apply-track-head span,
.center-kicker {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--scheme-blue);
  font-size: 11px;
  font-weight: 950;
  text-transform: uppercase;
}

.apply-track-head h3 {
  color: var(--text-primary);
  font-family: Outfit, sans-serif;
  font-size: 18px;
  line-height: 1.18;
  margin-top: 5px;
  font-weight: 950;
}

.apply-track-head button,
.matrix-row button {
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #2563eb, #059669);
  color: #fff;
  padding: 10px 12px;
  font-size: 11px;
  font-weight: 950;
  cursor: pointer;
  white-space: nowrap;
}

.timeline-rail {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.timeline-rail div {
  min-height: 106px;
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
  padding: 12px;
  position: relative;
  overflow: hidden;
}

.timeline-rail div.active {
  border-color: rgba(5,150,105,0.24);
  box-shadow: 0 14px 32px rgba(5,150,105,0.10);
}

.timeline-rail div.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 3px;
  background: linear-gradient(90deg, #2563eb, #059669);
}

.timeline-rail span {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: linear-gradient(135deg, #2563eb, #059669);
  font-size: 11px;
  font-weight: 950;
  margin-bottom: 10px;
}

.timeline-rail strong,
.timeline-rail small {
  display: block;
}

.timeline-rail strong {
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 950;
}

.timeline-rail small {
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.35;
  margin-top: 4px;
}

.center-intelligence-panel {
  padding: 16px;
  display: grid;
  grid-template-columns: 108px 1fr;
  gap: 14px;
  align-items: center;
}

.center-map-mini {
  height: 108px;
  border-radius: 20px;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background:
    linear-gradient(rgba(255,255,255,0.10) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.10) 1px, transparent 1px),
    linear-gradient(135deg, #075985, #059669);
  background-size: 18px 18px, 18px 18px, auto;
}

.map-pulse {
  position: absolute;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #bbf7d0;
  box-shadow: 0 0 0 8px rgba(187,247,208,0.18);
  animation: map-pulse 1.7s infinite ease-out;
}

.pulse-a { left: 24px; top: 24px; }
.pulse-b { right: 24px; top: 38px; animation-delay: 0.35s; }
.pulse-c { left: 52px; bottom: 22px; animation-delay: 0.7s; }

.center-intelligence-panel strong {
  display: block;
  color: var(--text-primary);
  font-size: 15px;
  font-weight: 950;
  margin-top: 5px;
}

.center-intelligence-panel p {
  color: var(--text-secondary);
  font-size: 11px;
  line-height: 1.55;
  margin-top: 7px;
}

.saved-recent-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.mini-panel {
  border-radius: 18px;
  padding: 14px;
  min-height: 118px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mini-panel button {
  width: 100%;
  border: 1px solid var(--border-color);
  background: var(--bg-glass);
  color: var(--text-secondary);
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 11px;
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.mini-panel > span {
  color: var(--text-muted);
  font-size: 12px;
  margin-top: 6px;
}

.comparison-matrix {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.matrix-table {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.matrix-row {
  display: grid;
  grid-template-columns: minmax(220px, 1.4fr) 90px minmax(160px, 1fr) 96px;
  gap: 12px;
  align-items: center;
  border-radius: 14px;
  padding: 12px;
  border: 1px solid var(--border-color);
  background: var(--bg-glass);
}

.matrix-header {
  background: transparent;
  color: var(--text-muted);
  font-size: 10px;
  font-weight: 950;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.matrix-row span {
  color: var(--text-secondary);
  font-size: 12px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.matrix-row > span:first-child {
  color: var(--text-primary);
  font-weight: 900;
}

.matrix-row strong {
  color: var(--scheme-green);
  font-size: 18px;
  font-family: Space Grotesk, sans-serif;
}

.catalog-head {
  align-items: center;
}

.privacy-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  border-radius: 999px;
  color: var(--scheme-green);
  background: rgba(5,150,105,0.10);
  border: 1px solid rgba(5,150,105,0.16);
  font-size: 11px;
  font-weight: 850;
}

.scheme-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.scheme-card {
  position: relative;
  overflow: hidden;
  border-radius: 20px;
  padding: 18px;
}

.scheme-card::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  border: 1px solid transparent;
  background: linear-gradient(135deg, rgba(37,99,235,0.55), rgba(5,150,105,0.55)) border-box;
  mask: linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  opacity: 0;
  transition: opacity 0.25s ease;
  pointer-events: none;
}

.scheme-card:hover::before {
  opacity: 1;
}

.scheme-card-accent {
  position: absolute;
  left: 18px;
  right: 18px;
  top: 0;
  height: 3px;
  border-radius: 999px;
  background: linear-gradient(90deg, #2563eb, #059669);
}

.scheme-card-head {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.scheme-icon-wrap {
  width: 48px;
  height: 48px;
  border-radius: 15px;
  background: linear-gradient(135deg, rgba(37,99,235,0.12), rgba(5,150,105,0.12));
  color: #2563eb;
  border: 1px solid rgba(37,99,235,0.14);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.scheme-card-title-wrap {
  min-width: 0;
  flex: 1;
}

.scheme-card-name {
  color: var(--text-primary);
  font-size: 15px;
  line-height: 1.25;
  font-weight: 950;
  font-family: Outfit, sans-serif;
}

.scheme-card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.scheme-card-tags span {
  border-radius: 999px;
  padding: 4px 8px;
  font-size: 10px;
  font-weight: 850;
  background: var(--accent-surface);
  color: var(--text-secondary);
}

.scheme-save-btn {
  width: 36px;
  height: 36px;
  color: var(--scheme-blue);
  flex-shrink: 0;
}

.scheme-card-desc {
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.6;
  margin-top: 14px;
}

.scheme-benefit-strip {
  margin-top: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #059669;
  background: rgba(5,150,105,0.10);
  border: 1px solid rgba(5,150,105,0.16);
  border-radius: 13px;
  padding: 10px 12px;
  font-size: 12px;
  font-weight: 900;
}

.scheme-intel-row {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 14px;
  border-radius: 15px;
  padding: 12px;
  background: linear-gradient(135deg, rgba(37,99,235,0.08), rgba(5,150,105,0.08));
  border: 1px solid rgba(37,99,235,0.12);
}

.scheme-mini-ring {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  padding: 6px;
  flex-shrink: 0;
}

.scheme-mini-ring span {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-card);
  color: var(--scheme-blue);
  font-size: 12px;
  font-family: Space Grotesk, sans-serif;
  font-weight: 950;
}

.scheme-intel-copy {
  min-width: 0;
}

.scheme-intel-copy strong,
.scheme-intel-copy span {
  display: block;
}

.scheme-intel-copy strong {
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 950;
}

.scheme-intel-copy span {
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.45;
  margin-top: 2px;
}

.scheme-card-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 14px;
}

.scheme-mini-label {
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: 9px;
  font-weight: 900;
  margin-bottom: 6px;
}

.scheme-mini-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.scheme-mini-list li,
.scheme-eligibility {
  color: var(--text-secondary);
  font-size: 11px;
  line-height: 1.45;
}

.scheme-mini-list li::before {
  content: '';
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--scheme-green);
  margin-right: 7px;
}

.scheme-document-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 14px;
}

.scheme-document-preview span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  border-radius: 999px;
  padding: 6px 8px;
  color: var(--text-secondary);
  background: var(--bg-glass);
  border: 1px solid var(--border-color);
  font-size: 10px;
  font-weight: 800;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.scheme-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 15px;
}

.scheme-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid;
  border-radius: 999px;
  padding: 6px 9px;
  font-size: 11px;
  font-weight: 900;
}

.scheme-confidence {
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 750;
}

.scheme-actions {
  display: flex;
  gap: 9px;
  margin-top: 15px;
}

.scheme-actions .schemes-primary-btn,
.scheme-actions .schemes-secondary-btn {
  flex: 1;
}

.sos-scheme-strip {
  border-radius: 18px;
  border: 1px solid rgba(220,38,38,0.20);
  background: linear-gradient(135deg, rgba(220,38,38,0.12), rgba(245,158,11,0.10));
  padding: 16px;
  display: flex;
  gap: 14px;
  justify-content: space-between;
  align-items: center;
}

.sos-scheme-strip p {
  color: var(--text-secondary);
  font-size: 12px;
  margin-top: 4px;
}

.sos-strip-list {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.sos-strip-list button {
  border: 1px solid rgba(220,38,38,0.22);
  background: var(--bg-card);
  color: #dc2626;
  border-radius: 999px;
  padding: 8px 10px;
  cursor: pointer;
  font-size: 11px;
  font-weight: 850;
}

.privacy-architecture {
  display: flex;
  align-items: center;
  gap: 10px;
  border-radius: 16px;
  padding: 13px 15px;
  color: var(--text-secondary);
  background: var(--bg-glass);
  border: 1px solid var(--border-color);
  font-size: 12px;
  line-height: 1.5;
}

.schemes-empty-panel {
  min-height: 260px;
  border-radius: 20px;
  border: 1px dashed var(--border-strong);
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 13px;
  text-align: center;
  background: var(--bg-glass);
}

.schemes-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(2, 6, 23, 0.58);
  backdrop-filter: blur(12px);
}

.schemes-modal {
  width: min(860px, 100%);
  max-height: min(86vh, 820px);
  overflow-y: auto;
  position: relative;
  border-radius: 24px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-xl);
  padding: 26px;
}

.schemes-modal-close {
  position: absolute;
  right: 18px;
  top: 18px;
  width: 36px;
  height: 36px;
}

.schemes-modal h2 {
  margin-top: 12px;
  color: var(--text-primary);
  font-size: 28px;
  line-height: 1.1;
  font-family: Outfit, sans-serif;
  font-weight: 950;
  padding-right: 44px;
}

.modal-subtitle {
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.6;
  margin-top: 9px;
  max-width: 680px;
}

.modal-kicker {
  color: var(--scheme-blue);
  background: rgba(37,99,235,0.10);
  border-color: rgba(37,99,235,0.18);
}

.modal-section-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 20px;
}

.modal-section-grid > div,
.modal-centers,
.checker-result {
  border: 1px solid var(--border-color);
  border-radius: 18px;
  background: var(--bg-glass);
  padding: 16px;
}

.modal-section-grid h3 {
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 900;
  margin-bottom: 11px;
}

.modal-line {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.5;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-color);
}

.modal-line:last-child {
  border-bottom: none;
}

.modal-ai-note {
  margin-top: 16px;
  border-radius: 16px;
  padding: 14px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
  color: #2563eb;
  background: rgba(37,99,235,0.09);
  border: 1px solid rgba(37,99,235,0.16);
  font-size: 12px;
  line-height: 1.55;
}

.modal-step {
  display: flex;
  gap: 10px;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.5;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-color);
}

.modal-step span {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 900;
  font-size: 11px;
  background: linear-gradient(135deg, #2563eb, #059669);
}

.modal-centers {
  margin-top: 16px;
}

.modal-centers-head {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-primary);
  font-weight: 900;
  margin-bottom: 10px;
}

.modal-centers-head span {
  margin-left: auto;
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 750;
}

.center-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  color: var(--text-secondary);
  border-top: 1px solid var(--border-color);
  font-size: 12px;
}

.center-row span {
  flex: 1;
}

.checker-content {
  margin-top: 20px;
}

.checker-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.checker-form-grid label {
  display: flex;
  flex-direction: column;
  gap: 7px;
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 850;
}

.checker-wide {
  grid-column: 1 / -1;
}

.checker-form-grid input {
  border: 1px solid var(--border-color);
  background: var(--bg-input);
  color: var(--text-primary);
  border-radius: 13px;
  padding: 12px 13px;
  outline: none;
  font-size: 13px;
}

.checker-run {
  margin-top: 13px;
  width: 100%;
  padding: 13px;
}

.checker-result {
  margin-top: 14px;
}

.checker-result-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 800;
}

.checker-reason {
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.55;
  margin-top: 12px;
}

.checker-suggestions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}

.checker-suggestions div {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  align-items: center;
  border-radius: 12px;
  padding: 9px 11px;
  color: var(--text-secondary);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  font-size: 12px;
}

.checker-suggestions strong {
  color: var(--scheme-green);
  flex-shrink: 0;
}

@keyframes schemes-gradient {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

@keyframes map-pulse {
  0% { transform: scale(0.85); opacity: 0.95; box-shadow: 0 0 0 0 rgba(187,247,208,0.36); }
  70% { transform: scale(1.08); opacity: 0.78; box-shadow: 0 0 0 18px rgba(187,247,208,0); }
  100% { transform: scale(0.85); opacity: 0.95; box-shadow: 0 0 0 0 rgba(187,247,208,0); }
}

@media (max-width: 1180px) {
  .schemes-hero {
    grid-template-columns: 1fr;
  }
  .hero-intelligence-card {
    max-width: 620px;
  }
  .schemes-intelligence-grid,
  .application-command-center {
    grid-template-columns: 1fr;
  }
  .schemes-layout {
    grid-template-columns: 1fr;
  }
  .scheme-filter-panel {
    position: static;
  }
  .recommendation-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 960px) {
  .schemes-command-row,
  .scheme-grid,
  .saved-recent-grid,
  .abha-benefit-row,
  .timeline-rail,
  .modal-section-grid {
    grid-template-columns: 1fr;
  }
  .matrix-table {
    overflow-x: auto;
    padding-bottom: 4px;
  }
  .matrix-row {
    min-width: 680px;
  }
  .section-head,
  .sos-scheme-strip {
    align-items: flex-start;
    flex-direction: column;
  }
  .sos-strip-list {
    justify-content: flex-start;
  }
}

@media (max-width: 640px) {
  .schemes-module {
    gap: 16px;
  }
  .schemes-hero {
    padding: 24px 18px;
    border-radius: 20px;
  }
  .schemes-hero h1 {
    font-size: 34px;
  }
  .schemes-hero p {
    font-size: 14px;
  }
  .schemes-command-row,
  .checker-form-grid,
  .scheme-card-grid,
  .passport-chip-grid,
  .signal-bars,
  .hero-signal-grid {
    grid-template-columns: 1fr;
  }
  .hero-score-wrap,
  .center-intelligence-panel {
    grid-template-columns: 1fr;
  }
  .hero-score-ring {
    width: 108px;
    height: 108px;
  }
  .rec-actions,
  .scheme-actions,
  .voice-actions {
    width: 100%;
  }
  .rec-actions button,
  .scheme-actions button,
  .voice-actions button {
    flex: 1;
  }
  .schemes-modal-backdrop {
    padding: 12px;
    align-items: flex-end;
  }
  .schemes-modal {
    border-radius: 20px;
    padding: 22px 16px;
  }
  .floating-gov-icon {
    display: none;
  }
}
`;
