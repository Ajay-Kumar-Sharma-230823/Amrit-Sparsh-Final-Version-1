'use client';

import React, { useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAppStore } from '@/store/appStore';
import BackButton from '@/components/BackButton';

const BODY_PART_COPY: Record<string, { title: string; description: string }> = {
  chest: {
    title: 'Chest muscle details',
    description: 'Last activity: normal. Cardio and breathing trends are stable today.',
  },
  arms: {
    title: 'Arms details',
    description: 'Last activity: normal. Strength and mobility activity are within range.',
  },
  legs: {
    title: 'Legs details',
    description: 'Last activity: normal. Gait, balance, and endurance metrics look stable.',
  },
  head: {
    title: 'Head details',
    description: 'Last activity: normal. Cognitive and headache risk indicators are controlled.',
  },
  back: {
    title: 'Back muscles details',
    description: 'Last activity: normal. Posture and back-load indicators are in healthy range.',
  },
};

export default function BodyPartPage() {
  const router = useRouter();
  const params = useParams<{ part: string }>();
  const initializeAuth = useAppStore((s) => s.initializeAuth);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const hasHydrated = useAppStore((s) => s.hasHydrated);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    if (!hasHydrated) return;
    if (!isAuthenticated) {
      router.replace('/');
    }
  }, [hasHydrated, isAuthenticated, router]);

  const part = useMemo(() => (params?.part || '').toLowerCase(), [params]);
  const copy = BODY_PART_COPY[part] || {
    title: 'Body part details',
    description: 'Last activity: normal.',
  };

  if (!hasHydrated || !isAuthenticated) return null;

  return (
    <main
      style={{
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        padding: '24px',
      }}
    >
      <div style={{ maxWidth: 960, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <BackButton />
        <section
          style={{
            borderRadius: 16,
            border: '1px solid var(--border-color)',
            background: 'var(--bg-card)',
            padding: 20,
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <h1 style={{ margin: 0, fontSize: 26 }}>{copy.title}</h1>
          <p style={{ marginTop: 10, color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.65 }}>{copy.description}</p>
        </section>
      </div>
    </main>
  );
}
