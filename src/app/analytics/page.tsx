'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, TrendingUp, Brain, Target, BookOpen,
  Sparkles, ArrowRight, CheckCircle2, GitBranch, Zap,
} from 'lucide-react';
import { mockConcepts, mockWeakTopics, CATEGORIES } from '@/lib/mock-data';
import { getCategoryColor, getMasteryLevel } from '@/lib/utils';
import { useAnimatedCounter } from '@/hooks/useAnimatedCounter';

function CircularProgress({ value, size = 100, strokeWidth = 8, color, label }: {
  value: number; size?: number; strokeWidth?: number; color: string; label: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={strokeWidth} />
          <motion.circle
            cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color}
            strokeWidth={strokeWidth} strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }} animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
            strokeDasharray={circumference}
            style={{ filter: `drop-shadow(0 0 6px ${color}60)` }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-black text-white">{value}%</span>
        </div>
      </div>
      <span className="text-xs text-slate-400 font-medium">{label}</span>
    </div>
  );
}

export default function AnalyticsPage() {
  const { count: animatedNotes } = useAnimatedCounter(24);
  const { count: animatedConcepts } = useAnimatedCounter(142);
  const { count: animatedCards } = useAnimatedCounter(38);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-2xl font-black text-white flex items-center gap-3" style={{ fontFamily: 'Outfit, sans-serif' }}>
          <div className="w-10 h-10 rounded-[14px] flex items-center justify-center"
            style={{ background: 'rgba(0,229,255,0.12)', border: '1px solid rgba(0,229,255,0.2)' }}>
            <BarChart3 size={20} style={{ color: '#00e5ff' }} />
          </div>
          Analytics Dashboard
        </h1>
        <p className="text-sm text-slate-400 mt-0.5 ml-[52px]">Track your learning progress and identify areas for improvement.</p>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Notes Created', value: String(animatedNotes), change: '+5 this week', color: '#a855f7', gradient: 'linear-gradient(135deg,#8b5cf6,#a855f7)' },
          { label: 'Concepts Linked', value: String(animatedConcepts), change: '+28 this week', color: '#00e5ff', gradient: 'linear-gradient(135deg,#06b6d4,#00e5ff)' },
          { label: 'Cards Reviewed', value: String(animatedCards), change: '+12 today', color: '#d946ef', gradient: 'linear-gradient(135deg,#a21caf,#d946ef)' },
          { label: 'Avg Mastery', value: '76%', change: '+3% vs last week', color: '#10b981', gradient: 'linear-gradient(135deg,#059669,#34d399)' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}
            className="metric-card group" style={{ ['--card-accent' as string]: stat.gradient, ['--card-glow' as string]: `${stat.color}30` }}>
            <div className="card-accent" style={{ background: stat.color }} />
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-[14px] flex items-center justify-center"
                style={{ background: `${stat.color}14`, border: `1px solid ${stat.color}25` }}>
                <BookOpen size={18} style={{ color: stat.color }} />
              </div>
              <span className="text-xs font-semibold flex items-center gap-1" style={{ color: stat.color }}>
                <TrendingUp size={12} /> {stat.change}
              </span>
            </div>
            <div className="text-3xl font-black text-white">{stat.value}</div>
            <div className="text-sm text-slate-500 mt-0.5">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Learning Progress */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="page-card">
          <div className="absolute top-0 left-0 right-0 h-[2px] opacity-60"
            style={{ background: 'linear-gradient(135deg, #8b5cf6, #00e5ff)' }} />
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.2)' }}>
              <Target size={15} className="text-violet-400" />
            </div>
            <h3 className="text-base font-bold text-white">Learning Progress</h3>
          </div>
          <div className="flex justify-around">
            <CircularProgress value={76} color="#a855f7" label="Overall" />
            <CircularProgress value={85} color="#00e5ff" label="ML Topics" />
            <CircularProgress value={62} color="#d946ef" label="NLP Topics" />
          </div>
        </motion.div>

        {/* Category Breakdown */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="page-card">
          <div className="absolute top-0 left-0 right-0 h-[2px] opacity-60"
            style={{ background: 'linear-gradient(135deg, #d946ef, #f59e0b)' }} />
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(217,70,239,0.12)', border: '1px solid rgba(217,70,239,0.2)' }}>
              <GitBranch size={15} className="text-fuchsia-400" />
            </div>
            <h3 className="text-base font-bold text-white">Category Breakdown</h3>
          </div>
          <div className="space-y-3">
            {Object.entries(CATEGORIES).map(([key, val]) => {
              const count = mockConcepts.filter((c) => c.category === key).length;
              const mastery = Math.round(mockConcepts.filter((c) => c.category === key).reduce((a, c) => a + c.mastery, 0) / Math.max(count, 1));
              return (
                <div key={key} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ background: val.color, boxShadow: `0 0 8px ${val.color}50` }} />
                  <span className="text-sm text-slate-300 w-32 truncate">{val.label}</span>
                  <span className="text-xs text-slate-500 w-20">{count} concepts</span>
                  <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${mastery}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      style={{ background: val.color, boxShadow: `0 0 6px ${val.color}40` }} />
                  </div>
                  <span className="text-xs font-bold w-10 text-right" style={{ color: val.color }}>{mastery}%</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Activity */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="page-card">
          <div className="absolute top-0 left-0 right-0 h-[2px] opacity-60"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #00e5ff)' }} />
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.2)' }}>
                <BarChart3 size={15} className="text-blue-400" />
              </div>
              <h3 className="text-base font-bold text-white">Weekly Activity</h3>
            </div>
            <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
              <TrendingUp size={12} /> +23%
            </span>
          </div>
          <div className="flex items-end justify-between gap-2 h-40 px-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
              const heights = [45, 72, 58, 85, 40, 65, 50];
              const colors = ['#a855f7', '#00e5ff', '#d946ef', '#10b981', '#f59e0b', '#3b82f6', '#f43f5e'];
              return (
                <div key={day} className="flex flex-col items-center gap-2 flex-1">
                  <motion.div
                    initial={{ height: 0 }} animate={{ height: `${heights[i]}%` }}
                    transition={{ duration: 0.8, delay: 0.6 + i * 0.08, ease: 'easeOut' }}
                    className="w-full rounded-lg relative overflow-hidden group cursor-pointer"
                    style={{ background: `${colors[i]}18`, border: `1px solid ${colors[i]}25` }}
                  >
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background: `linear-gradient(180deg, ${colors[i]}30, ${colors[i]}08)` }} />
                  </motion.div>
                  <span className="text-[10px] text-slate-600">{day}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Recommended Path */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="page-card">
          <div className="absolute top-0 left-0 right-0 h-[2px] opacity-60"
            style={{ background: 'linear-gradient(135deg, #10b981, #34d399)' }} />
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.2)' }}>
              <Sparkles size={15} className="text-emerald-400" />
            </div>
            <h3 className="text-base font-bold text-white">Recommended Learning Path</h3>
          </div>
          <div className="space-y-3">
            {mockConcepts.filter((c) => c.mastery >= 85).slice(0, 5).map((concept, i) => {
              const colors = ['#10b981', '#00e5ff', '#a855f7', '#d946ef', '#f59e0b'];
              const c = colors[i % colors.length];
              return (
                <div key={concept.id} className="flex items-center gap-3 group cursor-pointer p-2 rounded-xl hover:bg-white/[0.02] transition-colors">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: `${c}14`, border: `1px solid ${c}25` }}>
                    <CheckCircle2 size={14} style={{ color: c }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-semibold text-white">{concept.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
                      <div className="h-full rounded-full" style={{ width: `${concept.mastery}%`, background: c }} />
                    </div>
                    <span className="text-xs font-bold" style={{ color: c }}>{concept.mastery}%</span>
                  </div>
                  <ArrowRight size={14} className="text-slate-700 group-hover:text-white transition-colors shrink-0" />
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
