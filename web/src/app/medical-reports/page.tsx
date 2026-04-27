'use client';

import { useMemo, useState } from 'react';

type Severity = 'Low' | 'Medium' | 'High';

interface ReportItem {
  id: string;
  title: string;
  type: string;
  date: string;
  preview: string;
  summary: string;
  findings: string[];
  severity: Severity;
  suggestions: string[];
}

const REPORTS: ReportItem[] = [
  {
    id: 'r1',
    title: 'Blood Test',
    type: 'Pathology',
    date: '2026-04-10',
    preview: 'Hemoglobin, WBC, RBC, platelets within acceptable limits.',
    summary: 'Blood profile is mostly normal with mild LDL elevation.',
    findings: ['LDL borderline high', 'Triglycerides mildly elevated'],
    severity: 'Medium',
    suggestions: ['Increase hydration', 'Reduce processed fats', 'Repeat in 8 weeks'],
  },
  {
    id: 'r2',
    title: 'Chest X-Ray',
    type: 'Radiology',
    date: '2026-03-28',
    preview: 'Mild linear opacity in right lower zone.',
    summary: 'No acute emergency finding, but radiology follow-up advised.',
    findings: ['Mild opacity marked abnormal'],
    severity: 'High',
    suggestions: ['Consult pulmonologist', 'Clinical correlation with symptoms'],
  },
  {
    id: 'r3',
    title: 'Prescription',
    type: 'Medication',
    date: '2026-03-22',
    preview: 'Amlodipine 5mg OD, Vitamin D3.',
    summary: 'Current medicines are aligned with BP and deficiency management.',
    findings: ['No interaction alert'],
    severity: 'Low',
    suggestions: ['Take medicine at fixed time', 'Track BP daily'],
  },
];

function severityColor(severity: Severity): string {
  if (severity === 'High') return '#ef4444';
  if (severity === 'Medium') return '#f59e0b';
  return '#10b981';
}

export default function MedicalReportsPage() {
  const [selectedId, setSelectedId] = useState(REPORTS[0].id);
  const selected = useMemo(
    () => REPORTS.find((report) => report.id === selectedId) ?? REPORTS[0],
    [selectedId],
  );

  const handleDownload = () => {
    const content = [
      `Report: ${selected.title}`,
      `Type: ${selected.type}`,
      `Date: ${selected.date}`,
      '',
      `Summary: ${selected.summary}`,
      `Findings: ${selected.findings.join(', ')}`,
      `Suggestions: ${selected.suggestions.join(', ')}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selected.title.toLowerCase().replace(/\s+/g, '-')}-analysis.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const text = `AI Analysis for ${selected.title}: ${selected.summary}`;
    if (navigator.share) {
      await navigator.share({ title: 'Medical Report Analysis', text });
      return;
    }
    await navigator.clipboard.writeText(text);
  };

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)', padding: 24 }}>
      <div style={{ maxWidth: 1240, margin: '0 auto' }}>
        <div className="glass-card" style={{ padding: 22, marginBottom: 16 }}>
          <h1 style={{ fontSize: 28, fontWeight: 900 }}>Medical Reports Workspace</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>
            Select a report to preview and get AI-powered analysis.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 14 }}>
          <section className="glass-card" style={{ padding: 14 }}>
            {REPORTS.map((report) => (
              <button
                key={report.id}
                onClick={() => setSelectedId(report.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  marginBottom: 10,
                  borderRadius: 14,
                  border: '1px solid var(--border-color)',
                  background: selectedId === report.id ? 'var(--accent-surface)' : 'var(--bg-card)',
                  padding: 12,
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontWeight: 800 }}>{report.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  {report.type} · {report.date}
                </div>
              </button>
            ))}
          </section>

          <section style={{ display: 'grid', gap: 14 }}>
            <div className="glass-card" style={{ padding: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 800 }}>Selected Report Preview</div>
              <p style={{ marginTop: 10, color: 'var(--text-secondary)' }}>{selected.preview}</p>
            </div>
            <div className="glass-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 800 }}>AI Analysis Panel</div>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 800,
                    color: severityColor(selected.severity),
                    border: `1px solid ${severityColor(selected.severity)}40`,
                    borderRadius: 999,
                    padding: '5px 10px',
                  }}
                >
                  Severity: {selected.severity}
                </span>
              </div>
              <p style={{ marginTop: 10 }}>{selected.summary}</p>
              <div style={{ marginTop: 12, fontSize: 13 }}>
                <strong>Problems detected:</strong> {selected.findings.join(', ')}
              </div>
              <div style={{ marginTop: 10, fontSize: 13 }}>
                <strong>Suggestions:</strong> {selected.suggestions.join(' | ')}
              </div>
              <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
                <button className="btn-secondary" onClick={handleDownload}>Download analyzed report</button>
                <button className="btn-primary" onClick={handleShare}>Share</button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
