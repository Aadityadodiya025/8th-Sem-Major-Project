'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Brain,
  Search,
  Plus,
  Sparkles,
  Menu,
  X,
  Bell,
} from 'lucide-react';
import { useState } from 'react';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/editor', label: 'Editor' },
  { href: '/graph', label: 'Graph' },
  { href: '/orbital', label: 'Orbital' },
  { href: '/flashcards', label: 'Flashcards' },
  { href: '/analytics', label: 'Analytics' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLanding = pathname === '/' || pathname === '/auth';

  // For inner pages — a sleek top bar
  if (!isLanding) {
    return (
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="navbar-inner pointer-events-auto relative z-50"
      >
        <div className="navbar-inner-content">
          {/* Page title area */}
          <div className="navbar-breadcrumb">
            <span className="navbar-breadcrumb-app">SmartNotes</span>
            <span className="navbar-breadcrumb-sep">/</span>
            <span className="navbar-breadcrumb-page">
              {navLinks.find(l => l.href === pathname)?.label || 'Page'}
            </span>
          </div>

          {/* Right side */}
          <div className="navbar-actions">
            {/* Search */}
            <div className="navbar-search">
              <Search size={15} className="navbar-search-icon" />
              <span className="navbar-search-text">Search concepts...</span>
              <kbd className="navbar-search-kbd">⌘K</kbd>
            </div>

            {/* Notification */}
            <button className="navbar-icon-btn">
              <Bell size={18} />
              <span className="navbar-notification-dot" />
            </button>

            {/* New Note */}
            <Link href="/editor" className="navbar-new-note-btn">
              <Plus size={15} />
              <span>New Note</span>
            </Link>
          </div>
        </div>
      </motion.nav>
    );
  }

  // Landing page navbar
  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="navbar-landing pointer-events-auto relative z-50"
    >
      <div className="navbar-landing-content">
        {/* Logo */}
        <Link href="/" className="navbar-landing-logo group">
          <div className="navbar-landing-logo-icon">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                 style={{ background: 'var(--gradient-primary)' }}>
              <Brain size={20} className="text-white" />
            </div>
            <div className="absolute -top-1 -right-1">
              <Sparkles size={12} className="text-amber-400" />
            </div>
          </div>
          <span className="text-lg font-bold gradient-text hidden sm:block">
            SmartNotes
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-2">
          {navLinks.slice(0, 5).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                pathname === link.href
                  ? 'text-white bg-white/10'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-3">
          <Link href="/dashboard"
            className="btn-primary flex items-center gap-1.5 text-sm !px-5 !py-2.5 !rounded-xl"
          >
            Get Started
          </Link>

          <Link href="/auth"
            className="btn-ghost text-sm !py-2 !px-4 !rounded-xl"
          >
            Sign In
          </Link>

          {/* Mobile Menu */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-xl hover:bg-white/5 transition-colors text-slate-400"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong mt-2 mx-4 p-3 md:hidden"
          style={{ borderRadius: 'var(--radius-xl)' }}
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                pathname === link.href
                  ? 'text-white bg-white/10'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </motion.div>
      )}
    </motion.nav>
  );
}
