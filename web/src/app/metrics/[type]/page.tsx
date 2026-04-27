'use client';

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getMetricByType } from '@/lib/healthRecordData';

const FILTERS = [
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
  { id: '90d', label: '3 months' },
] as const;

export default function MetricDetailsPage() {
  const params = useParams<{ type: string }>();
  const metric = getMetricByType(params.type);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('7d');

  const points = useMemo(() => {
    if (!metric) return [];
    if (filter === '30d') return [...metric.points, ...metric.points, ...metric.points].slice(0, 30);
    if (filter === '90d') return Array.from({ length: 90 }, (_, i) => metric.points[i % metric.points.length]);
    return metric.points;
  }, [filter, metric]);

  if (!metric) {
    return <div style={{ color: 'var(--text-primary)', padding: 24 }}>Metric not found.</div>;
  }

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)', padding: 24 }}>
      <div className="glass-card" style={{ maxWidth: 1100, margin: '0 auto', padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 900 }}>{metric.label} History</h1>
            <p style={{ color: 'var(--text-muted)', marginTop: 6 }}>
              Date-wise trends with AI insights and quick filters.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                style={{
                  borderRadius: 999,
                  border: '1px solid var(--border-color)',
                  padding: '8px 14px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: filter === f.id ? 'var(--accent-surface)' : 'transparent',
                  color: filter === f.id ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ height: 340, borderRadius: 16, background: 'var(--bg-card)', border: '1px solid var(--border-color)', padding: 16 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={points}>
              <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#06b6d4" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 16 }}>
          <div className="glass-card" style={{ padding: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>AI Insight</div>
            <div style={{ marginTop: 8, fontWeight: 700 }}>{metric.insight}</div>
          </div>
          <div className="glass-card" style={{ padding: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Trend Summary</div>
            <div style={{ marginTop: 8, fontWeight: 700 }}>{metric.trend}</div>
          </div>
        </div>
      </div>
    </main>
  );
}
