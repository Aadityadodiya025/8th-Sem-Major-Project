'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  FileText,
  Brain,
  AlertTriangle,
  Plus,
  Upload,
  Network,
  TrendingUp,
  Clock,
  Sparkles,
  ArrowRight,
  BookOpen,
  Zap,
  Flame,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import { useAnimatedCounter } from '@/hooks/useAnimatedCounter';
import { mockNotes, mockStats, mockWeakTopics, CATEGORIES } from '@/lib/mock-data';
import { getCategoryColor, formatDate, truncate } from '@/lib/utils';

// ===== STAT CARD =====
function StatCard({ icon: Icon, label, value, color, suffix = '', delay }: {
  icon: React.ElementType; label: string; value: number; color: string; suffix?: string; delay: number;
}) {
  const { count } = useAnimatedCounter(value, 1800);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="glass card-hover p-5 group"
      style={{ borderRadius: 'var(--radius-xl)' }}
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
          style={{ background: `${color}15`, border: `1px solid ${color}30` }}
        >
          <Icon size={20} style={{ color }} />
        </div>
        <div className="flex items-center gap-1 text-xs px-2 py-1 rounded-full" style={{ background: `${color}15`, color }}>
          <TrendingUp size={12} />
          +12%
        </div>
      </div>
      <div className="text-3xl font-bold text-white mb-0.5">{count}{suffix}</div>
      <div className="text-sm text-slate-400">{label}</div>
    </motion.div>
  );
}

// ===== QUICK ACTION CARD =====
function QuickAction({ icon: Icon, label, description, href, color, delay }: {
  icon: React.ElementType; label: string; description: string; href: string; color: string; delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
    >
      <Link href={href} className="block">
        <div
          className="glass card-hover p-5 group relative overflow-hidden"
          style={{ borderRadius: 'var(--radius-xl)' }}
        >
          <div className="absolute top-0 right-0 w-24 h-24 opacity-5 transition-opacity group-hover:opacity-10"
               style={{ background: `radial-gradient(circle, ${color}, transparent)` }} />
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                 style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
              <Icon size={22} style={{ color }} />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-white mb-0.5">{label}</h3>
              <p className="text-xs text-slate-400">{description}</p>
            </div>
            <ArrowRight size={18} className="text-slate-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// ===== RECENT NOTE CARD =====
function RecentNoteCard({ note, delay }: { note: typeof mockNotes[0]; delay: number }) {
  const categoryColor = getCategoryColor(note.category);
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ x: 4, transition: { duration: 0.2 } }}
      className="glass-subtle p-4 cursor-pointer group"
      style={{ borderRadius: 'var(--radius-md)' }}
    >
      <div className="flex items-start gap-3">
        <div className="w-1 h-10 rounded-full flex-shrink-0 mt-1" style={{ background: categoryColor }} />
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-white mb-1 group-hover:text-violet-300 transition-colors">{note.title}</h4>
          <p className="text-xs text-slate-500 mb-2">{truncate(note.content, 80)}</p>
          <div className="flex items-center gap-2 flex-wrap">
            {note.concepts.slice(0, 3).map((c, i) => (
              <span key={i} className="concept-highlight text-xs px-2 py-0.5">{c}</span>
            ))}
            <span className="text-xs text-slate-600 ml-auto">{formatDate(note.updatedAt)}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ===== MAIN DASHBOARD =====
export default function DashboardPage() {
  const stats = [
    { icon: FileText, label: 'Total Notes', value: mockStats.totalNotes, color: '#8b5cf6', suffix: '' },
    { icon: Brain, label: 'Concepts', value: mockStats.totalConcepts, color: '#06b6d4', suffix: '' },
    { icon: AlertTriangle, label: 'Weak Topics', value: mockStats.weakTopics, color: '#f59e0b', suffix: '' },
    { icon: Flame, label: 'Study Streak', value: mockStats.studyStreak, color: '#ef4444', suffix: ' days' },
  ];

  const quickActions = [
    { icon: Plus, label: 'Create Note', description: 'Start a new AI-powered note', href: '/editor', color: '#8b5cf6' },
    { icon: Upload, label: 'Upload Note', description: 'Import from file or URL', href: '/editor', color: '#06b6d4' },
    { icon: Network, label: 'View Graph', description: 'Explore your knowledge graph', href: '/graph', color: '#10b981' },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <Sidebar />

      <main className="lg:ml-[var(--sidebar-w)] transition-all duration-300 pt-20 px-4 sm:px-6 pb-10">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">Good Evening, Scholar</h1>
              <motion.div animate={{ rotate: [0, 14, -8, 14, -4, 10, 0] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}>
                <span className="text-2xl">👋</span>
              </motion.div>
            </div>
            <p className="text-slate-400">Here&apos;s your learning progress at a glance.</p>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((stat, i) => (
              <StatCard key={i} {...stat} delay={0.1 + i * 0.1} />
            ))}
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Quick Actions + Recent Notes */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quick Actions */}
              <div>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Zap size={18} className="text-violet-400" />
                  Quick Actions
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {quickActions.map((action, i) => (
                    <QuickAction key={i} {...action} delay={0.3 + i * 0.1} />
                  ))}
                </div>
              </div>

              {/* Recent Notes */}
              <div>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Clock size={18} className="text-cyan-400" />
                  Recent Notes
                </h2>
                <div className="space-y-2">
                  {mockNotes.slice(0, 4).map((note, i) => (
                    <RecentNoteCard key={note.id} note={note} delay={0.4 + i * 0.1} />
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: AI Insights + Weak Topics */}
            <div className="space-y-6">
              {/* AI Insights */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="glass p-5 relative overflow-hidden"
                style={{ borderRadius: 'var(--radius-xl)' }}
              >
                <div className="absolute top-0 right-0 w-32 h-32"
                     style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.1), transparent)', opacity: 0.5 }} />
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles size={18} className="text-violet-400" />
                  <h3 className="text-base font-semibold text-white">AI Insights</h3>
                </div>
                <div className="space-y-3">
                  <div className="glass-subtle p-3" style={{ borderRadius: 'var(--radius-md)' }}>
                    <p className="text-xs text-slate-400 mb-1">Suggested Connection</p>
                    <p className="text-sm text-white">&quot;Backpropagation&quot; → &quot;Gradient Descent&quot;</p>
                    <p className="text-xs text-violet-400 mt-1">Both share optimization principles</p>
                  </div>
                  <div className="glass-subtle p-3" style={{ borderRadius: 'var(--radius-md)' }}>
                    <p className="text-xs text-slate-400 mb-1">Knowledge Gap Detected</p>
                    <p className="text-sm text-white">You haven&apos;t explored &quot;Regularization&quot; yet</p>
                    <p className="text-xs text-amber-400 mt-1">Related to 4 existing concepts</p>
                  </div>
                  <div className="glass-subtle p-3" style={{ borderRadius: 'var(--radius-md)' }}>
                    <div className="flex items-center gap-2">
                      <div className="ai-thinking">
                        <span /><span /><span />
                      </div>
                      <span className="text-xs text-slate-400">AI is analyzing your latest notes...</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Weak Topics */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="glass p-5"
                style={{ borderRadius: 'var(--radius-xl)' }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle size={18} className="text-amber-400" />
                  <h3 className="text-base font-semibold text-white">Weak Topics</h3>
                </div>
                <div className="space-y-3">
                  {mockWeakTopics.map((topic, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-white font-medium">{topic.name}</span>
                        <span className="text-xs text-slate-400">{topic.mastery}%</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${topic.mastery}%` }}
                          transition={{ duration: 1, delay: 0.8 + i * 0.15 }}
                          className="h-full rounded-full"
                          style={{
                            background: topic.mastery >= 60 ? 'var(--gradient-primary)' : 'linear-gradient(135deg, #f59e0b, #ef4444)',
                          }}
                        />
                      </div>
                      <p className="text-xs text-slate-500">{topic.suggestion}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
