'use client';

import { useEffect } from 'react';
import AuthPage from './AuthPage';
import AppLayout from './AppLayout';
import { useAppStore, User, UserRole, Gender } from '@/store/appStore';
import { normalizeMobile, saveStoredUserProfile } from '@/lib/userProfileStorage';

/** Shape of the form data passed from AuthPage — mirrors AuthPage's internal FormData */
interface AuthProfile {
  name: string; institute: string; role: string; gender: string;
  mobile: string; email: string; password: string; identifier: string;
  diseases: string[]; medHistory: string; primaryColor: string; avatar: string;
}

export default function Home() {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const hasHydrated = useAppStore((s) => s.hasHydrated);
  const initializeAuth = useAppStore((s) => s.initializeAuth);
  const refreshSession = useAppStore((s) => s.refreshSession);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const setUser = useAppStore((s) => s.setUser);

  useEffect(() => {
    initializeAuth();
    refreshSession();
  }, [initializeAuth, refreshSession]);

  /**
   * Called by AuthPage when login/register + video ends.
   * `profile` carries whatever the user filled in the registration form.
   * For login (password mode), only identifier/mobile is available.
   */
  const handleComplete = (profile: AuthProfile) => {
    const mobile = normalizeMobile(profile.mobile || profile.identifier);
    const user: User = {
      id:           `user-${Date.now()}`,
      name:         profile.name         || profile.identifier || 'Amrit Sparsh User',
      role:         (profile.role as UserRole) || 'patient',
      gender:       (profile.gender as Gender) || '',
      institute:    profile.institute    || '',
      phone:        mobile || profile.mobile || profile.identifier || '',
      email:        profile.email        || (profile.identifier?.includes('@') ? profile.identifier : ''),
      avatar:       profile.avatar       || '',
      primaryColor: profile.primaryColor || '#8B5E34',
      diseases:     profile.diseases     || [],
      medHistory:   profile.medHistory   || '',
      character:    'guardian',
    };
    saveStoredUserProfile({
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role,
      gender: user.gender,
      institute: user.institute,
      avatar: user.avatar,
      primaryColor: user.primaryColor,
      diseases: user.diseases,
      medHistory: user.medHistory,
    });
    setUser(user);            // ← persisted in Zustand + localStorage
    setActiveModule('about'); // ← always land on About Us after auth
  };

  if (!hasHydrated) return null;

  return isAuthenticated ? <AppLayout /> : <AuthPage onComplete={handleComplete} />;
}
