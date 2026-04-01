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
  X
} from 'lucide-react';
import { useState } from 'react';
import { useLayout } from '@/context/LayoutContext';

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
  const isLanding = pathname === '/';
  const { collapsed } = useLayout();

  return (
    <motion.nav 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isLanding ? '' : 'lg:left-[var(--sidebar-w)]'
      }`}
    >
      <div className="mx-4 mt-3">
        <div className="glass-strong px-5 py-3 flex items-center justify-between" style={{ borderRadius: 'var(--radius-xl)' }}>
          {/* Logo - only on landing page, sidebar handles it on inner pages */}
          {isLanding && (
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative">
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
          )}

          {/* Desktop Nav Links */}
          {isLanding && (
            <div className="hidden md:flex items-center gap-1">
              {navLinks.slice(0, 5).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    pathname === link.href
                      ? 'text-white bg-white/10'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            {!isLanding && (
              <div className="hidden sm:flex items-center glass-subtle px-3 py-2 gap-2 cursor-pointer hover:bg-white/5 transition-colors" style={{ borderRadius: 'var(--radius-full)' }}>
                <Search size={15} className="text-slate-400" />
                <span className="text-sm text-slate-500">Search concepts...</span>
                <kbd className="text-xs text-slate-600 bg-white/5 px-1.5 py-0.5 rounded">⌘K</kbd>
              </div>
            )}
            
            <Link href="/editor"
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 hover:scale-105"
              style={{ background: 'var(--gradient-primary)' }}
            >
              <Plus size={15} />
              <span>New Note</span>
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
            className="glass-strong mt-2 p-3 md:hidden"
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
      </div>
    </motion.nav>
  );
}
