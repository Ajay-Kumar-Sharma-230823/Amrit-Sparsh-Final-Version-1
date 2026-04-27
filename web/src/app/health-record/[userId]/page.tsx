'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import type { MedicalHistoryRecord } from '@/lib/healthRecordData';
import { generateHealthRecordPdf } from '@/lib/healthRecordPdf';

export default function HealthRecordPage() {
  const params = useParams<{ userId: string }>();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading');
  const [message, setMessage] = useState('Validating secure access...');
  const [history, setHistory] = useState<MedicalHistoryRecord | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string>('');

  const userId = useMemo(() => params.userId, [params.userId]);

  useEffect(() => {
    const run = async () => {
      try {
        const response = await fetch(`/api/health-record-access?token=${encodeURIComponent(token)}&userId=${encodeURIComponent(userId)}`);
        const json = await response.json();
        if (!json.success) {
          setStatus('error');
          setMessage(json.error || 'Access denied');
          return;
        }

        const record: MedicalHistoryRecord = json.history;
        setHistory(record);

        const blob = generateHealthRecordPdf(record);
        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
        setStatus('ready');
        setMessage('Full medical history PDF generated.');
      } catch (error) {
        console.error(error);
        setStatus('error');
        setMessage('Unable to generate medical history PDF.');
      }
    };

    if (!token || !userId) {
      setStatus('error');
      setMessage('Missing access token.');
      return;
    }

    void run();
  }, [token, userId]);

  useEffect(() => () => {
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
  }, [pdfUrl]);

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)', padding: 24 }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div className="glass-card" style={{ padding: 20, marginBottom: 14 }}>
          <h1 style={{ fontSize: 24, fontWeight: 900 }}>Secure Health Record Access</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 6 }}>{message}</p>
          {history && (
            <p style={{ marginTop: 8, fontSize: 13 }}>
              {history.name} · ABHA {history.abha} · Blood Group {history.bloodGroup}
            </p>
          )}
        </div>

        {status === 'loading' && <div className="shimmer" style={{ height: 480, borderRadius: 18 }} />}
        {status === 'error' && (
          <div className="glass-card" style={{ padding: 18, border: '1px solid rgba(239,68,68,0.35)', color: '#ef4444' }}>
            Access denied: {message}
          </div>
        )}
        {status === 'ready' && pdfUrl && (
          <div className="glass-card" style={{ padding: 14 }}>
            <iframe title="Medical History PDF" src={pdfUrl} style={{ width: '100%', height: '74vh', border: 'none', borderRadius: 12 }} />
          </div>
        )}
      </div>
    </main>
  );
}
