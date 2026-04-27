'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Bell,
  Check,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Globe,
  Info,
  Lock,
  LogOut,
  Palette,
  Shield,
  Smartphone,
  Sparkles,
  Trash2,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore, Theme } from '@/store/appStore';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

type SettingsTab = 'appearance' | 'account' | 'notifications' | 'privacy' | 'about';
type PresetId = 'focus' | 'balanced' | 'immersive';

const TABS: { id: SettingsTab; label: string; icon: LucideIcon }[] = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'account', label: 'Account', icon: User },
  { id: 'notifications', label: 'Alerts', icon: Bell },
  { id: 'privacy', label: 'Privacy', icon: Shield },
  { id: 'about', label: 'About', icon: Info },
];

const THEMES: { id: Theme; label: string; colors: string[] }[] = [
  { id: 'dark', label: 'Dark Matter', colors: ['#0A0A0A', '#5B5B5B', '#FFFFFF'] },
  { id: 'light', label: 'Pure Light', colors: ['#F8F6F2', '#D5C9B8', '#6B4F3A'] },
  { id: 'pink', label: 'Rose Gold', colors: ['#2B0B16', '#9B2447', '#F7B5CC'] },
  { id: 'brown', label: 'Amber Earth', colors: ['#1C130D', '#6B4F3A', '#D4A574'] },
];

function CoreShape({ accent }: { accent: string }) {
  const shape = React.useRef<THREE.Mesh | null>(null);
  const ringA = React.useRef<THREE.Mesh | null>(null);
  const ringB = React.useRef<THREE.Mesh | null>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (shape.current) {
      shape.current.rotation.x = Math.sin(t * 0.5) * 0.28;
      shape.current.rotation.y = t * 0.5;
    }
    if (ringA.current) ringA.current.rotation.z = t * 0.4;
    if (ringB.current) ringB.current.rotation.z = -t * 0.55;
  });

  return (
    <group>
      <ambientLight intensity={0.6} />
      <directionalLight intensity={1.2} position={[2.8, 2.6, 2]} />
      <pointLight intensity={0.8} color={accent} position={[-2.5, -1.2, 3]} />
      <Float speed={1.2} rotationIntensity={0.6} floatIntensity={0.75}>
        <mesh ref={shape}>
          <icosahedronGeometry args={[1.05, 2]} />
          <meshStandardMaterial
            color={accent}
            metalness={0.7}
            roughness={0.16}
            emissive={new THREE.Color(accent)}
            emissiveIntensity={0.18}
          />
        </mesh>
      </Float>
      <mesh ref={ringA} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.5, 0.03, 14, 180]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.28} />
      </mesh>
      <mesh ref={ringB} rotation={[Math.PI / 2, 0.24, 0]}>
        <torusGeometry args={[1.82, 0.012, 16, 220]} />
        <meshStandardMaterial color={accent} transparent opacity={0.4} />
      </mesh>
    </group>
  );
}

function HeroHologram({ accent }: { accent: string }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return null;
  return (
    <div aria-hidden="true" style={{ position: 'absolute', right: -60, top: -80, width: 360, height: 360, pointerEvents: 'none', opacity: 0.88 }}>
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 4.2], fov: 42 }} gl={{ antialias: true, alpha: true }}>
        <CoreShape accent={accent} />
      </Canvas>
    </div>
  );
}

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={on}
      style={{
        width: 54,
        height: 30,
        borderRadius: 999,
        background: on ? 'var(--accent-primary)' : 'rgba(127,127,127,0.28)',
        border: 'none',
        cursor: 'pointer',
        position: 'relative',
        padding: 0,
      }}
    >
      <motion.span
        animate={{ x: on ? 26 : 3 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        style={{ position: 'absolute', top: 3, width: 24, height: 24, borderRadius: '50%', background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.35)' }}
      />
    </button>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 16, borderRadius: 20, border: '1px solid rgba(255,255,255,0.08)', background: 'linear-gradient(155deg, rgba(255,255,255,0.04), rgba(255,255,255,0.015))', backdropFilter: 'blur(16px)', boxShadow: '0 14px 35px rgba(0,0,0,0.22)', overflow: 'hidden' }}>
      <div style={{ padding: '14px 18px', fontSize: 11, fontWeight: 900, color: 'var(--text-muted)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>{title}</div>
      <div style={{ padding: '0 18px 18px' }}>{children}</div>
    </section>
  );
}

function SettingRow({ icon: Icon, label, sub, children }: { icon: LucideIcon; label: string; sub?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '13px 0', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 38, height: 38, borderRadius: 11, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.03)', display: 'grid', placeItems: 'center' }}>
          <Icon size={18} color="var(--text-muted)" />
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{label}</div>
          {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
        </div>
      </div>
      <div>{children}</div>
    </div>
  );
}

export default function SettingsModule() {
  const { theme, setTheme, user, logout, setActiveModule } = useAppStore();
  const [tab, setTab] = useState<SettingsTab>('appearance');
  const [preset, setPreset] = useState<PresetId>('balanced');
  const [revealPhone, setRevealPhone] = useState(false);
  const [notif, setNotif] = useState({ push: true, updates: false, reminders: true, sound: true });
  const [privacy, setPrivacy] = useState({ analytics: true, shareData: false, location: true, biometric: false });

  const accent = useMemo(() => {
    if (theme === 'dark') return '#ffffff';
    if (theme === 'pink') return '#9B2447';
    if (theme === 'brown') return '#D4A574';
    return '#6B4F3A';
  }, [theme]);

  const profileScore = useMemo(() => {
    const enabledNotif = Object.values(notif).filter(Boolean).length;
    const enabledPrivacy = Object.values(privacy).filter(Boolean).length;
    return Math.min(100, 46 + enabledNotif * 7 + enabledPrivacy * 5);
  }, [notif, privacy]);

  const privacyLevel = privacy.biometric && !privacy.shareData ? 'Strong' : privacy.shareData ? 'Moderate' : 'Balanced';
  const maskedPhone = revealPhone ? user?.phone || '-' : `•••• ••• •${user?.phone?.slice(-3) || '•••'}`;

  const applyPreset = (id: PresetId) => {
    setPreset(id);
    if (id === 'focus') {
      setNotif({ push: true, updates: false, reminders: false, sound: false });
      setPrivacy((p) => ({ ...p, analytics: false, shareData: false }));
    } else if (id === 'immersive') {
      setNotif({ push: true, updates: true, reminders: true, sound: true });
      setPrivacy((p) => ({ ...p, analytics: true }));
    } else {
      setNotif({ push: true, updates: false, reminders: true, sound: true });
    }
    toast.success(`${id.toUpperCase()} preset active`);
  };

  return (
    <div style={{ maxWidth: 1080, margin: '0 auto', padding: '18px 12px 88px', fontFamily: 'Outfit, sans-serif' }}>
      <div style={{ position: 'relative', borderRadius: 24, border: '1px solid rgba(255,255,255,0.1)', background: 'var(--bg-card)', boxShadow: '0 24px 55px rgba(0,0,0,0.24)', overflow: 'hidden', padding: 22, marginBottom: 18 }}>
        <HeroHologram accent={accent} />
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'radial-gradient(900px 420px at 15% 10%, rgba(255,255,255,0.1), transparent 60%), radial-gradient(700px 360px at 80% 40%, color-mix(in srgb, var(--accent-primary) 18%, transparent), transparent 60%)' }} />
        <div style={{ position: 'relative' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 11, fontWeight: 900, color: 'var(--accent-primary)', letterSpacing: '0.16em', textTransform: 'uppercase' }}>
            <Sparkles size={14} /> Settings Command Center
          </div>
          <h1 style={{ margin: '6px 0 0', fontSize: 42, lineHeight: 1.05, letterSpacing: '-0.04em', color: 'var(--text-primary)' }}>Experience Control</h1>
          <p style={{ margin: '10px 0 0', maxWidth: 540, color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.55 }}>
            A rebuilt settings experience with premium motion, interactive presets, and high-signal controls.
          </p>
        </div>
      </div>

      <div style={{ marginBottom: 18, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
        {[
          { label: 'Personalization', value: `${profileScore}%` },
          { label: 'Privacy Level', value: privacyLevel },
          { label: 'Theme Engine', value: THEMES.find((t) => t.id === theme)?.label || 'Custom' },
          { label: 'Active Alerts', value: `${Object.values(notif).filter(Boolean).length}` },
        ].map((kpi) => (
          <motion.div key={kpi.label} whileHover={{ y: -2 }} style={{ borderRadius: 14, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', padding: '12px 14px' }}>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{kpi.label}</div>
            <div style={{ marginTop: 2, fontSize: 22, fontWeight: 900, color: 'var(--text-primary)' }}>{kpi.value}</div>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 16 }}>
        <aside className="desktop-only" style={{ position: 'sticky', top: 24, height: 'fit-content', borderRadius: 18, border: '1px solid rgba(255,255,255,0.1)', background: 'var(--bg-card)', boxShadow: '0 12px 30px rgba(0,0,0,0.2)', padding: 12 }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 900, letterSpacing: '0.1em', textTransform: 'uppercase', margin: '4px 6px 10px' }}>Navigation</div>
          {TABS.map((item) => {
            const active = tab === item.id;
            const Icon = item.icon;
            return (
              <motion.button key={item.id} onClick={() => setTab(item.id)} whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }} style={{ width: '100%', border: 'none', borderRadius: 12, background: active ? 'var(--accent-surface)' : 'transparent', color: active ? 'var(--accent-primary)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 10, padding: '12px 12px', marginBottom: 8, fontWeight: active ? 800 : 600, fontFamily: 'Outfit, sans-serif', cursor: 'pointer', boxShadow: active ? 'inset 0 0 0 1px var(--accent-primary)' : 'none' }}>
                <Icon size={17} />
                {item.label}
                {active && <ChevronRight size={15} style={{ marginLeft: 'auto' }} />}
              </motion.button>
            );
          })}
          <div style={{ marginTop: 12, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 12 }}>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 900, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Quick Presets</div>
            {([
              { id: 'focus', label: 'Focus', hint: 'Quiet, minimal interruptions' },
              { id: 'balanced', label: 'Balanced', hint: 'Smart defaults for daily use' },
              { id: 'immersive', label: 'Immersive', hint: 'Full experience with motion' },
            ] as { id: PresetId; label: string; hint: string }[]).map((p) => {
              const active = preset === p.id;
              return (
                <button key={p.id} type="button" onClick={() => applyPreset(p.id)} style={{ width: '100%', marginBottom: 8, borderRadius: 12, border: active ? '1px solid var(--accent-primary)' : '1px solid rgba(255,255,255,0.1)', background: active ? 'rgba(255,255,255,0.05)' : 'transparent', color: active ? 'var(--text-primary)' : 'var(--text-muted)', padding: '10px 11px', textAlign: 'left', cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>
                  <div style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{p.label}</div>
                  <div style={{ fontSize: 11, marginTop: 2 }}>{p.hint}</div>
                </button>
              );
            })}
          </div>
        </aside>

        <main>
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              {tab === 'appearance' && (
                <>
                  <SectionCard title="Theme Matrix">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10 }}>
                      {THEMES.map((t) => {
                        const active = t.id === theme;
                        return (
                          <motion.button key={t.id} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} onClick={() => { setTheme(t.id); toast.success(`${t.label} enabled`); }} style={{ borderRadius: 14, border: active ? '1px solid var(--accent-primary)' : '1px solid rgba(255,255,255,0.1)', background: active ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.03)', padding: 12, cursor: 'pointer', textAlign: 'left', position: 'relative', overflow: 'hidden' }}>
                            {active && <div style={{ position: 'absolute', right: 10, top: 10, width: 22, height: 22, borderRadius: 999, background: 'var(--accent-primary)', display: 'grid', placeItems: 'center' }}><Check size={13} color="#fff" /></div>}
                            <div style={{ display: 'flex', marginBottom: 10 }}>
                              {t.colors.map((c, i) => <span key={c} style={{ width: 23, height: 23, borderRadius: 999, background: c, border: '2px solid rgba(255,255,255,0.2)', marginLeft: i ? -7 : 0 }} />)}
                            </div>
                            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-primary)' }}>{t.label}</div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </SectionCard>
                  <SectionCard title="Interface Dynamics">
                    <SettingRow icon={Sparkles} label="Hologram Motion" sub="Adds depth and animation layers">
                      <Toggle on={preset === 'immersive'} onToggle={() => applyPreset(preset === 'immersive' ? 'balanced' : 'immersive')} />
                    </SettingRow>
                    <SettingRow icon={Globe} label="Language" sub="Regional language preference">
                      <select style={{ borderRadius: 10, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)', color: 'var(--text-primary)', padding: '8px 12px', fontFamily: 'Outfit, sans-serif' }} onChange={() => toast('Language change saved')}>
                        <option>English (US)</option>
                        <option>Hindi</option>
                        <option>Marathi</option>
                      </select>
                    </SettingRow>
                  </SectionCard>
                </>
              )}

              {tab === 'account' && (
                <>
                  <SectionCard title="Identity Profile">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, paddingBottom: 8 }}>
                      <div style={{ width: 72, height: 72, borderRadius: 20, background: user?.primaryColor || 'var(--gradient-primary)', display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 900, fontSize: 30 }}>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
                      <div>
                        <div style={{ fontSize: 22, fontWeight: 900, color: 'var(--text-primary)' }}>{user?.name || 'Premium User'}</div>
                        <div style={{ color: 'var(--accent-primary)', fontWeight: 800, fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{user?.role?.replace('_', ' ') || 'Verified member'}</div>
                      </div>
                    </div>
                    <SettingRow icon={Smartphone} label="Secure Phone" sub="Encrypted contact channel">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.08em' }}>{maskedPhone}</span>
                        <button type="button" onClick={() => setRevealPhone((p) => !p)} style={{ border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer' }}>
                          {revealPhone ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </SettingRow>
                  </SectionCard>
                  <SectionCard title="Session Security">
                    <SettingRow icon={LogOut} label="Log Out" sub="Sign out of this device">
                      <button type="button" onClick={() => { logout(); toast.success('Logged out'); setActiveModule('about'); }} style={{ borderRadius: 10, border: '1px solid rgba(239,68,68,0.5)', background: 'transparent', color: '#ef4444', padding: '8px 12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>Logout</button>
                    </SettingRow>
                  </SectionCard>
                </>
              )}

              {tab === 'notifications' && (
                <SectionCard title="Alert Channels">
                  <SettingRow icon={Bell} label="Push Notifications" sub="Critical and system alerts"><Toggle on={notif.push} onToggle={() => setNotif((n) => ({ ...n, push: !n.push }))} /></SettingRow>
                  <SettingRow icon={Sparkles} label="Feature Updates" sub="Product and capabilities updates"><Toggle on={notif.updates} onToggle={() => setNotif((n) => ({ ...n, updates: !n.updates }))} /></SettingRow>
                  <SettingRow icon={Info} label="Health Reminders" sub="Hydration, medication, routine cues"><Toggle on={notif.reminders} onToggle={() => setNotif((n) => ({ ...n, reminders: !n.reminders }))} /></SettingRow>
                  <SettingRow icon={notif.sound ? Volume2 : VolumeX} label="Sound Alerts" sub="Audio feedback for notifications"><Toggle on={notif.sound} onToggle={() => setNotif((n) => ({ ...n, sound: !n.sound }))} /></SettingRow>
                </SectionCard>
              )}

              {tab === 'privacy' && (
                <>
                  <SectionCard title="Data Protection">
                    <SettingRow icon={Shield} label="Analytics" sub="Improve product quality with usage data"><Toggle on={privacy.analytics} onToggle={() => setPrivacy((p) => ({ ...p, analytics: !p.analytics }))} /></SettingRow>
                    <SettingRow icon={Lock} label="Biometric Auth" sub="Fingerprint and face unlock"><Toggle on={privacy.biometric} onToggle={() => setPrivacy((p) => ({ ...p, biometric: !p.biometric }))} /></SettingRow>
                    <SettingRow icon={Globe} label="Location Access" sub="Needed for emergency routing"><Toggle on={privacy.location} onToggle={() => setPrivacy((p) => ({ ...p, location: !p.location }))} /></SettingRow>
                    <SettingRow icon={Info} label="Anonymous Research Data" sub="Contribute data for public health models"><Toggle on={privacy.shareData} onToggle={() => setPrivacy((p) => ({ ...p, shareData: !p.shareData }))} /></SettingRow>
                  </SectionCard>
                  <SectionCard title="Ownership Actions">
                    <SettingRow icon={Download} label="Export Data" sub="Download your profile and health archive"><button type="button" onClick={() => toast.success('Export started')} style={{ borderRadius: 10, border: '1px solid var(--accent-primary)', background: 'transparent', color: 'var(--accent-primary)', padding: '8px 12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>Export</button></SettingRow>
                    <SettingRow icon={Trash2} label="Delete Account" sub="Permanent account deletion"><button type="button" onClick={() => toast.error('Contact support to proceed')} style={{ borderRadius: 10, border: '1px solid rgba(239,68,68,0.55)', background: 'transparent', color: '#ef4444', padding: '8px 12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>Delete</button></SettingRow>
                  </SectionCard>
                </>
              )}

              {tab === 'about' && (
                <SectionCard title="System Build">
                  <div style={{ display: 'grid', gap: 9 }}>
                    {[{ k: 'Version', v: 'Nexus v3.0' }, { k: 'Stack', v: 'Next.js 16 + React 19 + WebGL' }, { k: 'Security', v: 'ABHA-ready compliance' }, { k: 'Status', v: 'Operational' }].map((row) => (
                      <div key={row.k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{row.k}</span>
                        <span style={{ color: 'var(--text-muted)', fontWeight: 700 }}>{row.v}</span>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

