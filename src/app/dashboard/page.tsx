'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  FileText, GitBranch, AlertTriangle, Flame, Plus, Upload, Network,
  ArrowRight, Sparkles, Clock, TrendingUp, Brain, BarChart3, Zap,
  BookOpen, Lightbulb, Target,
} from 'lucide-react';
import { mockNotes, mockConcepts, mockWeakTopics } from '@/lib/mock-data';
import { useAnimatedCounter } from '@/hooks/useAnimatedCounter';

function StatCard({ icon: Icon, label, value, change, color, gradient, delay }: {
  icon: React.ElementType; label: string; value: string; change: string;
  color: string; gradient: string; delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="metric-card group"
      style={{ ['--card-accent' as string]: gradient, ['--card-glow' as string]: `${color}30` }}
    >
      <div className="card-accent" style={{ background: color }} />
      <div className="flex items-center justify-between mb-4">
        <div className="w-11 h-11 rounded-[14px] flex items-center justify-center transition-transform group-hover:scale-110"
          style={{ background: `${color}14`, border: `1px solid ${color}25` }}>
          <Icon size={20} style={{ color }} />
        </div>
        <span className="text-xs font-semibold flex items-center gap-1" style={{ color }}>
          <TrendingUp size={12} /> {change}
        </span>
      </div>
      <div className="text-3xl font-black text-white mb-1">{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const { count: noteCount } = useAnimatedCounter(mockNotes.length);
  const { count: conceptCount } = useAnimatedCounter(67);
  const { count: weakCount } = useAnimatedCounter(mockWeakTopics.length);

  const [greeting, setGreeting] = useState('Good Evening');
  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening');
  }, []);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-black text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
          {greeting}, Scholar 👋
        </h1>
        <p className="text-slate-400 mt-1">Here&apos;s your learning progress at a glance.</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={FileText} label="Total Notes" value={String(noteCount)} change="+12%" color="#a855f7" gradient="linear-gradient(135deg,#8b5cf6,#a855f7)" delay={0.1} />
        <StatCard icon={GitBranch} label="Concepts" value={String(conceptCount)} change="+12%" color="#00e5ff" gradient="linear-gradient(135deg,#06b6d4,#00e5ff)" delay={0.15} />
        <StatCard icon={AlertTriangle} label="Weak Topics" value={String(weakCount)} change="+12 today" color="#f59e0b" gradient="linear-gradient(135deg,#d97706,#f59e0b)" delay={0.2} />
        <StatCard icon={Flame} label="Study Streak" value="12 days" change="+12%" color="#d946ef" gradient="linear-gradient(135deg,#a21caf,#d946ef)" delay={0.25} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="section-header mb-4">
              <div className="section-header-icon" style={{ background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.2)' }}>
                <Zap size={16} style={{ color: '#00e5ff' }} />
              </div>
              <h2 className="text-base font-bold text-white">Quick Actions</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { icon: Plus, label: 'Create Note', desc: 'Start a new AI-powered note', color: '#a855f7', href: '/editor' },
                { icon: Upload, label: 'Upload Note', desc: 'Import from file or URL', color: '#00e5ff', href: '/editor' },
                { icon: Network, label: 'View Graph', desc: 'Explore your knowledge graph', color: '#d946ef', href: '/graph' },
              ].map((action, i) => (
                <Link key={i} href={action.href} className="page-card group !p-5 flex items-center gap-4 hover:!border-opacity-40 no-underline">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
                    style={{ background: `${action.color}12`, border: `1px solid ${action.color}25` }}>
                    <action.icon size={22} style={{ color: action.color }} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white">{action.label}</h3>
                    <p className="text-xs text-slate-500 truncate">{action.desc}</p>
                  </div>
                  <ArrowRight size={16} className="text-slate-600 ml-auto group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Recent Notes */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <div className="section-header mb-4">
              <div className="section-header-icon" style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)' }}>
                <Clock size={16} className="text-violet-400" />
              </div>
              <h2 className="text-base font-bold text-white">Recent Notes</h2>
            </div>
            <div className="space-y-3">
              {mockNotes.slice(0, 4).map((note, i) => {
                const colors = ['#a855f7', '#00e5ff', '#d946ef', '#f59e0b'];
                const c = colors[i % colors.length];
                return (
                  <motion.div key={note.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.08 }}
                    className="page-card group !p-4 flex items-start gap-3 cursor-pointer">
                    <div className="w-1 h-12 rounded-full shrink-0 mt-0.5" style={{ background: c }} />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold text-white truncate group-hover:text-violet-200 transition-colors">{note.title}</h3>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{note.content.slice(0, 80)}...</p>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        {note.concepts.slice(0, 3).map((concept, j) => (
                          <span key={j} className="text-xs px-2 py-0.5 rounded-md"
                            style={{ background: `${c}12`, color: `${c}`, border: `1px solid ${c}25` }}>
                            {concept}
                          </span>
                        ))}
                        <span className="text-xs text-slate-600 ml-auto">{new Date(note.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* AI Insights */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}
            className="page-card">
            <div className="absolute top-0 left-0 right-0 h-[2px] opacity-60"
              style={{ background: 'linear-gradient(135deg, #8b5cf6, #00e5ff)' }} />
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.2)' }}>
                <Sparkles size={15} className="text-violet-400" />
              </div>
              <h3 className="text-sm font-bold text-white">AI Insights</h3>
            </div>
            <div className="space-y-4">
              <div className="glass-subtle p-3" style={{ borderRadius: 'var(--r-md)' }}>
                <div className="text-xs text-slate-500 mb-1">Suggested Connection</div>
                <p className="text-sm text-white font-medium">&quot;Backpropagation&quot; → &quot;Gradient Descent&quot;</p>
                <p className="text-xs text-emerald-400 mt-1">Both share optimization principles</p>
              </div>
              <div className="glass-subtle p-3" style={{ borderRadius: 'var(--r-md)' }}>
                <div className="text-xs text-slate-500 mb-1">Knowledge Gap Detected</div>
                <p className="text-sm text-white font-medium">You haven&apos;t explored &quot;Regularization&quot; yet</p>
                <p className="text-xs text-amber-400 mt-1">Related to 4 existing concepts</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-2">
                <div className="ai-thinking"><span /><span /><span /></div>
                AI is analyzing your latest notes...
              </div>
            </div>
          </motion.div>

          {/* Weak Topics */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 }}
            className="page-card">
            <div className="absolute top-0 left-0 right-0 h-[2px] opacity-60"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #f43f5e)' }} />
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.2)' }}>
                <Target size={15} className="text-amber-400" />
              </div>
              <h3 className="text-sm font-bold text-white">Weak Topics</h3>
            </div>
            <div className="space-y-3">
              {mockWeakTopics.slice(0, 4).map((topic, i) => {
                const barColors = ['#f43f5e', '#f59e0b', '#a855f7', '#00e5ff'];
                return (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-semibold text-white">{topic.name}</span>
                      <span style={{ color: barColors[i % 4] }}>{topic.mastery}%</span>
                    </div>
                    <div className="h-1.5 rounded-full mb-1" style={{ background: 'rgba(255,255,255,0.04)' }}>
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${topic.mastery}%`, background: barColors[i % 4] }} />
                    </div>
                    <p className="text-xs text-slate-600">{topic.suggestion}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
