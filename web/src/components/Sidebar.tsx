'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/appStore';
import {
  Info, LayoutDashboard, Heart, Activity, Shield, MapPin, AlertTriangle,
  CreditCard, Users, Settings, PanelLeftClose, Stethoscope, Brain, BrainCircuit,
  Landmark, CalendarHeart,
} from 'lucide-react';

export const navItems = [
  { id: 'about', label: 'About Us', icon: Info },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'health', label: 'My Health', icon: Heart },
  { id: 'student-healthcare', label: 'Student Healthcare', icon: BrainCircuit },
  { id: 'physical-activity', label: 'Physical Activity', icon: Activity },
  { id: 'emergency', label: 'Emergency SOS', icon: AlertTriangle, badge: 'SOS' },
  { id: 'mdr', label: 'MDR Command', icon: Shield },
  { id: 'mahakumbh', label: 'MahaKumbh Version', icon: MapPin },
  { id: 'medical', label: 'Medical Services', icon: Stethoscope },
  { id: 'period-care', label: 'Period Care & Wellness', icon: CalendarHeart },
  { id: 'abha', label: 'ABHA', icon: CreditCard },
  { id: 'asha', label: 'ASHA', icon: Users },
  { id: 'schemes', label: 'Schemes', icon: Landmark },
  { id: 'explain', label: 'Explain Amrit Sparsh', icon: Brain, badge: 'NEW' },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const { activeModule, setActiveModule, sidebarCollapsed, toggleSidebar, user } = useAppStore();

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 72 : 264 }}
      transition={{ type: 'spring', damping: 22, stiffness: 200 }}
      style={{
        background: 'linear-gradient(180deg, color-mix(in srgb, var(--sidebar-bg) 92%, white 8%) 0%, var(--sidebar-bg) 100%)',
        height: '100vh',
        position: 'fixed',
        left: 0, top: 0,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 100,
        overflow: 'hidden',
        borderRight: '1px solid var(--border-color)',
        boxShadow: '18px 0 46px rgba(15, 23, 42, 0.08)',
      }}
    >
      {/* ── Header: Text Brand + Collapse Button ── */}
      <div style={{
        padding: '14px 12px',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        justifyContent: sidebarCollapsed ? 'center' : 'space-between',
        minHeight: 68,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', overflow: 'hidden', flex: 1 }}>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.18 }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{
                  fontFamily: 'Outfit, sans-serif',
                  fontWeight: 800,
                  fontSize: 22,
                  letterSpacing: '-0.02em',
                  color: 'var(--text-primary)',
                  lineHeight: 1.1,
                  whiteSpace: 'nowrap',
                }}>
                  Amrit Sparsh
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Collapse / Expand Button ── */}
        <motion.button
          whileHover={{ scale: 1.1, backgroundColor: 'var(--accent-surface)' }}
          whileTap={{ scale: 0.9 }}
          onClick={toggleSidebar}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          style={{
            flexShrink: 0,
            width: 32, height: 32,
            borderRadius: 9,
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--text-muted)',
          }}
        >
          <motion.div
            animate={{ rotate: sidebarCollapsed ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <PanelLeftClose size={16} />
          </motion.div>
        </motion.button>
      </div>

      {/* ── Nav Items ── */}
      <nav style={{
        flex: 1, padding: '14px 10px',
        overflowY: 'auto',
        display: 'flex', flexDirection: 'column', gap: 5,
      }}>
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.04, type: 'spring', damping: 20 }}
            >
              <motion.button
                whileHover={{ scale: sidebarCollapsed ? 1.05 : 1.02, x: sidebarCollapsed ? 0 : 4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveModule(item.id)}
                className={`nav-box ${isActive ? 'active' : ''} ${item.id === 'student-healthcare' ? 'student-health-nav' : ''} ${item.id === 'schemes' ? 'schemes-nav' : ''} ${item.id === 'period-care' ? 'period-care-nav' : ''}`}
                style={{
                  justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                  minHeight: 42,
                  padding: sidebarCollapsed ? '11px 0' : '10px 12px',
                  borderRadius: 12,
                  gap: 11,
                  borderColor: isActive ? 'color-mix(in srgb, var(--accent-primary) 32%, transparent)' : 'transparent',
                  background: isActive
                    ? 'linear-gradient(135deg, color-mix(in srgb, var(--accent-primary) 14%, transparent), color-mix(in srgb, var(--bg-card) 84%, transparent))'
                    : 'transparent',
                  boxShadow: isActive ? '0 10px 24px rgba(15, 23, 42, 0.10)' : 'none',
                }}
              >
                <motion.span
                  animate={isActive && (item.id === 'student-healthcare' || item.id === 'schemes') ? { scale: 1.06 } : { scale: 1 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  style={{
                    display: 'flex',
                    flexShrink: 0,
                    width: 28,
                    height: 28,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 10,
                    background: isActive ? 'color-mix(in srgb, var(--accent-primary) 14%, transparent)' : 'color-mix(in srgb, var(--bg-card) 58%, transparent)',
                    color: isActive ? 'var(--accent-primary)' : 'inherit',
                  }}
                >
                  <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                </motion.span>

                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      style={{
                        overflow: 'hidden', whiteSpace: 'nowrap',
                        fontSize: 13.5, fontWeight: isActive ? 700 : 550,
                        letterSpacing: '0',
                      }}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>

                {item.badge && !sidebarCollapsed && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                    style={{
                      marginLeft: 'auto',
                      background: item.badge === 'SOS'
                        ? 'linear-gradient(135deg, #ef4444, #b91c1c)'
                        : 'linear-gradient(135deg, #10b981, #06b6d4)',
                      color: '#fff',
                      borderRadius: 999,
                      padding: '2px 7px',
                      fontSize: 8,
                      fontWeight: 900,
                      letterSpacing: '0.05em',
                      lineHeight: 1.4,
                      boxShadow: item.badge === 'SOS'
                        ? '0 6px 14px rgba(239, 68, 68, 0.24)'
                        : '0 6px 14px rgba(16, 185, 129, 0.20)',
                    }}
                  >
                    {item.badge}
                  </motion.span>
                )}
              </motion.button>
            </motion.div>
          );
        })}
      </nav>

      {/* ── User Profile Footer ── */}
      <AnimatePresence>
        {!sidebarCollapsed && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ padding: '12px 14px', borderTop: '1px solid var(--border-color)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                background: user?.primaryColor || 'var(--gradient-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontWeight: 800, fontSize: 13,
              }}>
                {user?.name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <div style={{ overflow: 'hidden', flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.name || 'User'}
                  {user?.gender === 'female' ? ' ♀' : user?.gender === 'male' ? ' ♂' : ''}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                  {user?.role || 'Healthcare User'}{user?.institute ? ` · ${user.institute}` : ''}
                </div>
              </div>
            </div>
            <div style={{ fontSize: 9.5, color: 'var(--text-muted)', textAlign: 'center', marginTop: 8, opacity: 0.5 }}>
              Amrit Sparsh v1.0 • 2025
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );
}
