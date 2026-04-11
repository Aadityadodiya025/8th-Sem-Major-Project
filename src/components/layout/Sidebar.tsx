'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  FileEdit,
  Network,
  Orbit,
  Layers,
  BarChart3,
  Settings,
  Brain,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useLayout } from '@/context/LayoutContext';

const sidebarLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, color: '#a78bfa', gradient: 'linear-gradient(135deg, #7c3aed, #a78bfa)' },
  { href: '/editor', label: 'Note Editor', icon: FileEdit, color: '#22d3ee', gradient: 'linear-gradient(135deg, #06b6d4, #22d3ee)' },
  { href: '/graph', label: 'Knowledge Graph', icon: Network, color: '#34d399', gradient: 'linear-gradient(135deg, #10b981, #34d399)' },
  { href: '/orbital', label: 'Orbital Map', icon: Orbit, color: '#f472b6', gradient: 'linear-gradient(135deg, #ec4899, #f472b6)' },
  { href: '/flashcards', label: 'Flashcards', icon: Layers, color: '#fbbf24', gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
  { href: '/analytics', label: 'Analytics', icon: BarChart3, color: '#60a5fa', gradient: 'linear-gradient(135deg, #3b82f6, #60a5fa)' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { collapsed, setCollapsed } = useLayout();

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className="sidebar-container"
      style={{ width: collapsed ? '78px' : '260px' }}
    >
      {/* Aurora shimmer background */}
      <div className="sidebar-aurora" />
      
      <div className="sidebar-inner">
        {/* Logo */}
        <Link href="/" className={`sidebar-logo block hover:opacity-80 transition-opacity ${collapsed ? 'sidebar-logo--collapsed' : ''}`}>
          <div className="sidebar-logo-icon">
            <div className="sidebar-logo-icon-bg">
              <Brain size={22} className="text-white" />
            </div>
            <motion.div
              className="sidebar-logo-sparkle"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            >
              <Sparkles size={10} className="text-amber-400" />
            </motion.div>
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <h1 className="sidebar-brand-name">SmartNotes</h1>
                <p className="sidebar-brand-sub">AI Knowledge</p>
              </motion.div>
            )}
          </AnimatePresence>
        </Link>

        {/* Navigation Links */}
        <nav className="sidebar-nav">
          {sidebarLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`sidebar-link ${isActive ? 'sidebar-link--active' : ''} ${collapsed ? 'sidebar-link--collapsed' : ''}`}
              >
                {/* Active background glow */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active-bg"
                    className="sidebar-link-active-bg"
                    style={{
                      background: `linear-gradient(135deg, ${link.color}18, ${link.color}08)`,
                      border: `1px solid ${link.color}35`,
                    }}
                    transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
                  />
                )}
                
                {/* Active side indicator */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-indicator"
                    className="sidebar-link-indicator"
                    style={{ background: link.gradient, boxShadow: `0 0 12px ${link.color}60` }}
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                  />
                )}

                <div
                  className="sidebar-link-icon"
                  style={{
                    color: isActive ? link.color : undefined,
                    filter: isActive ? `drop-shadow(0 0 6px ${link.color}50)` : undefined,
                  }}
                >
                  <Icon size={20} />
                </div>
                
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.15 }}
                      className="sidebar-link-label"
                      style={{ color: isActive ? '#fff' : undefined }}
                    >
                      {link.label}
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* Tooltip for collapsed */}
                {collapsed && (
                  <div className="sidebar-tooltip">
                    <span>{link.label}</span>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="sidebar-bottom">
          <Link
            href="#"
            className={`sidebar-link ${collapsed ? 'sidebar-link--collapsed' : ''}`}
          >
            <div className="sidebar-link-icon">
              <Settings size={20} />
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="sidebar-link-label"
                >
                  Settings
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`sidebar-collapse-btn ${collapsed ? 'sidebar-link--collapsed' : ''}`}
          >
            <motion.div
              animate={{ rotate: collapsed ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              <ChevronLeft size={18} />
            </motion.div>
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="sidebar-link-label"
                >
                  Collapse
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>
    </motion.aside>
  );
}
