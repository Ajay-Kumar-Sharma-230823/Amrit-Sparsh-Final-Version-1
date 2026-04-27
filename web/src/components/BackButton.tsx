'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAppStore } from '@/store/appStore';

interface BackButtonProps {
  label?: string;
}

export default function BackButton({ label = 'Back' }: BackButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const setActiveModule = useAppStore((s) => s.setActiveModule);

  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
      return;
    }

    if (pathname === '/') {
      setActiveModule('dashboard');
      return;
    }

    router.push('/');
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        borderRadius: 10,
        border: '1px solid var(--border-color)',
        background: 'var(--bg-input)',
        color: 'var(--text-secondary)',
        fontSize: 12,
        fontWeight: 700,
        padding: '8px 12px',
        cursor: 'pointer',
      }}
    >
      <span aria-hidden>←</span>
      {label}
    </button>
  );
}
