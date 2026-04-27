export type HealthMetricType =
  | 'heart-rate'
  | 'sleep'
  | 'blood-oxygen'
  | 'blood-pressure'
  | 'weight'
  | 'temperature';

export interface HistoryPoint {
  date: string;
  value: number;
}

export interface MetricRecord {
  type: HealthMetricType;
  label: string;
  unit: string;
  insight: string;
  trend: string;
  points: HistoryPoint[];
}

export interface MedicalHistoryRecord {
  userId: string;
  name: string;
  bloodGroup: string;
  abha: string;
  id: string;
  allergies: string[];
  vitals: Array<{ label: string; value: string }>;
  reports: Array<{ title: string; date: string; status: string; summary: string }>;
  prescriptions: Array<{ medicine: string; dosage: string; timing: string; startDate: string }>;
  doctorNotes: string[];
}

export const METRICS_DATA: MetricRecord[] = [
  {
    type: 'heart-rate',
    label: 'Heart Rate',
    unit: 'BPM',
    insight: 'Your resting heart rate is stable this week.',
    trend: 'Slightly improving recovery pattern.',
    points: [
      { date: '2026-04-19', value: 78 },
      { date: '2026-04-20', value: 76 },
      { date: '2026-04-21', value: 74 },
      { date: '2026-04-22', value: 75 },
      { date: '2026-04-23', value: 73 },
      { date: '2026-04-24', value: 72 },
      { date: '2026-04-25', value: 74 },
    ],
  },
  {
    type: 'sleep',
    label: 'Sleep',
    unit: 'Hours',
    insight: 'Sleep is below target and affecting your score.',
    trend: 'Sleep decreasing over the last 7 days.',
    points: [
      { date: '2026-04-19', value: 7.1 },
      { date: '2026-04-20', value: 6.8 },
      { date: '2026-04-21', value: 6.2 },
      { date: '2026-04-22', value: 5.9 },
      { date: '2026-04-23', value: 5.7 },
      { date: '2026-04-24', value: 5.2 },
      { date: '2026-04-25', value: 4.9 },
    ],
  },
  {
    type: 'blood-oxygen',
    label: 'Blood Oxygen',
    unit: '%',
    insight: 'Oxygen saturation remains in a healthy range.',
    trend: 'Stable trend.',
    points: [
      { date: '2026-04-19', value: 97 },
      { date: '2026-04-20', value: 98 },
      { date: '2026-04-21', value: 97 },
      { date: '2026-04-22', value: 98 },
      { date: '2026-04-23', value: 98 },
      { date: '2026-04-24', value: 97 },
      { date: '2026-04-25', value: 98 },
    ],
  },
  {
    type: 'blood-pressure',
    label: 'Blood Pressure',
    unit: 'mmHg (Sys)',
    insight: 'Systolic values are trending upward.',
    trend: 'BP rising trend detected by AI.',
    points: [
      { date: '2026-04-19', value: 122 },
      { date: '2026-04-20', value: 124 },
      { date: '2026-04-21', value: 125 },
      { date: '2026-04-22', value: 127 },
      { date: '2026-04-23', value: 128 },
      { date: '2026-04-24', value: 129 },
      { date: '2026-04-25', value: 130 },
    ],
  },
  {
    type: 'weight',
    label: 'Weight',
    unit: 'kg',
    insight: 'Weight is stable with a mild upward drift.',
    trend: 'Healthy range maintained.',
    points: [
      { date: '2026-04-19', value: 64.5 },
      { date: '2026-04-20', value: 64.6 },
      { date: '2026-04-21', value: 64.6 },
      { date: '2026-04-22', value: 64.7 },
      { date: '2026-04-23', value: 64.8 },
      { date: '2026-04-24', value: 64.9 },
      { date: '2026-04-25', value: 65.0 },
    ],
  },
  {
    type: 'temperature',
    label: 'Temperature',
    unit: '°C',
    insight: 'Body temperature is normal.',
    trend: 'No fever trend observed.',
    points: [
      { date: '2026-04-19', value: 36.7 },
      { date: '2026-04-20', value: 36.8 },
      { date: '2026-04-21', value: 36.7 },
      { date: '2026-04-22', value: 36.8 },
      { date: '2026-04-23', value: 36.9 },
      { date: '2026-04-24', value: 36.8 },
      { date: '2026-04-25', value: 36.8 },
    ],
  },
];

export function getMetricByType(type: string): MetricRecord | undefined {
  return METRICS_DATA.find((entry) => entry.type === type);
}

export function getMedicalHistory(userId: string): MedicalHistoryRecord {
  return {
    userId,
    name: 'Ajay Kumar Sharma',
    bloodGroup: 'O+',
    abha: '14-1234-5678-9012',
    id: `AS-${userId.toUpperCase()}`,
    allergies: ['Penicillin', 'Dust Allergy'],
    vitals: [
      { label: 'Heart Rate', value: '74 BPM' },
      { label: 'Blood Pressure', value: '128/82 mmHg' },
      { label: 'SpO2', value: '98%' },
      { label: 'Temperature', value: '36.8°C' },
    ],
    reports: [
      { title: 'Complete Blood Count', date: '2026-04-10', status: 'Normal', summary: 'All values within range.' },
      { title: 'Chest X-Ray', date: '2026-03-28', status: 'Review Needed', summary: 'Mild opacity, clinical correlation advised.' },
      { title: 'Lipid Profile', date: '2026-03-15', status: 'Borderline', summary: 'LDL mildly elevated.' },
    ],
    prescriptions: [
      { medicine: 'Amlodipine 5mg', dosage: '5mg', timing: 'Once daily', startDate: '2026-01-12' },
      { medicine: 'Vitamin D3', dosage: '1000 IU', timing: 'After breakfast', startDate: '2026-03-10' },
    ],
    doctorNotes: [
      'Reduce sodium intake and monitor BP daily.',
      'Improve sleep duration to at least 7 hours.',
      'Repeat lipid profile after 8 weeks.',
    ],
  };
}
