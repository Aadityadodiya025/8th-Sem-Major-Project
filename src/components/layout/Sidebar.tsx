'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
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
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, color: '#8b5cf6' },
  { href: '/editor', label: 'Note Editor', icon: FileEdit, color: '#06b6d4' },
  { href: '/graph', label: 'Knowledge Graph', icon: Network, color: '#10b981' },
  { href: '/orbital', label: 'Orbital Map', icon: Orbit, color: '#ec4899' },
  { href: '/flashcards', label: 'Flashcards', icon: Layers, color: '#f59e0b' },
  { href: '/analytics', label: 'Analytics', icon: BarChart3, color: '#3b82f6' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { collapsed, setCollapsed } = useLayout();

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="hidden lg:flex fixed left-0 top-0 bottom-0 z-40 flex-col transition-all duration-300 w-[calc(var(--sidebar-w))]"
    >
      <div className="flex flex-col h-full m-3" style={{ borderRadius: 'var(--radius-xl)', background: 'rgba(10, 14, 30, 0.92)', backdropFilter: 'blur(24px) saturate(200%)', WebkitBackdropFilter: 'blur(24px) saturate(200%)', border: '1px solid rgba(255,255,255,0.08)' }}>
        {/* Logo */}
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} px-4 py-5 border-b border-white/5`}>
          <div className="relative flex-shrink-0">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                 style={{ background: 'var(--gradient-primary)' }}>
              <Brain size={22} className="text-white" />
            </div>
            <div className="absolute -top-1 -right-1">
              <Sparkles size={10} className="text-amber-400" />
            </div>
          </div>
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h1 className="text-base font-bold gradient-text leading-tight">SmartNotes</h1>
              <p className="text-xs text-slate-500">AI Knowledge</p>
            </motion.div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
          {sidebarLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`group relative flex items-center ${
                  collapsed ? 'justify-center' : 'gap-3'
                } px-3 py-2.5 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl"
                    style={{
                      background: `linear-gradient(135deg, ${link.color}15, ${link.color}08)`,
                      border: `1px solid ${link.color}30`,
                    }}
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <Icon
                  size={20}
                  className="relative z-10 flex-shrink-0"
                  style={{ color: isActive ? link.color : undefined }}
                />
                {!collapsed && (
                  <span className="relative z-10 text-sm font-medium">{link.label}</span>
                )}
                {/* Tooltip for collapsed */}
                {collapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-slate-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                    {link.label}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="px-2 pb-3 space-y-1 border-t border-white/5 pt-3">
          <Link
            href="#"
            className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} px-3 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all`}
          >
            <Settings size={20} className="flex-shrink-0" />
            {!collapsed && <span className="text-sm font-medium">Settings</span>}
          </Link>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} px-3 py-2.5 rounded-xl text-slate-500 hover:text-white hover:bg-white/5 transition-all w-full`}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            {!collapsed && <span className="text-sm">Collapse</span>}
          </button>
        </div>
      </div>
    </motion.aside>
  );
}


