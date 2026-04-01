'use client';



import { motion } from 'framer-motion';
import {
  BarChart3,
  TrendingUp,
  Brain,
  Clock,
  Target,
  Sparkles,
  BookOpen,
  Zap,
  Award,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle,
  ChevronRight,
  Flame,
  Layers,
  FileText,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import { useAnimatedCounter } from '@/hooks/useAnimatedCounter';
import { mockConcepts, mockStats, mockLearningPath, CATEGORIES } from '@/lib/mock-data';
import { getCategoryColor, getMasteryLevel } from '@/lib/utils';

// ===== METRIC CARD =====
function MetricCard({ icon: Icon, label, value, change, changeType, color, delay, suffix = '' }: {
  icon: React.ElementType; label: string; value: number; change: string; changeType: 'up' | 'down';
  color: string; delay: number; suffix?: string;
}) {
  const { count } = useAnimatedCounter(value, 1500);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="glass p-5 group card-hover"
      style={{ borderRadius: 'var(--radius-xl)' }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
          <Icon size={18} style={{ color }} />
        </div>
        <div className={`flex items-center gap-1 text-xs font-medium ${changeType === 'up' ? 'text-emerald-400' : 'text-red-400'}`}>
          {changeType === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {change}
        </div>
      </div>
      <div className="text-2xl font-bold text-white">{count}{suffix}</div>
      <div className="text-sm text-slate-400">{label}</div>
    </motion.div>
  );
}

// ===== CIRCULAR PROGRESS =====
function CircularProgress({ value, size = 100, strokeWidth = 8, color, label }: {
  value: number; size?: number; strokeWidth?: number; color: string; label: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={strokeWidth} />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            style={{ filter: `drop-shadow(0 0 6px ${color}50)` }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold text-white">{value}%</span>
        </div>
      </div>
      <span className="text-xs text-slate-400 mt-2">{label}</span>
    </div>
  );
}

// ===== MASTERY GRID =====
function MasteryGrid() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="glass p-5"
      style={{ borderRadius: 'var(--radius-xl)' }}
    >
      <div className="flex items-center gap-2 mb-4">
        <Target size={18} className="text-cyan-400" />
        <h3 className="text-base font-semibold text-white">Concept Mastery</h3>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
        {mockConcepts.slice(0, 12).map((concept, i) => {
          const { label: level, color } = getMasteryLevel(concept.mastery);
          return (
            <motion.div
              key={concept.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + i * 0.04 }}
              className="glass-subtle p-3 text-center cursor-pointer hover:bg-white/5 transition-all group"
              style={{ borderRadius: 'var(--radius-md)' }}
            >
              <div
                className="w-8 h-8 rounded-lg mx-auto mb-2 flex items-center justify-center"
                style={{ background: `${color}15`, border: `1px solid ${color}30` }}
              >
                <span className="text-xs font-bold" style={{ color }}>{concept.mastery}</span>
              </div>
              <p className="text-xs font-medium text-slate-300 truncate group-hover:text-white transition-colors">{concept.name}</p>
              <p className="text-xs mt-0.5" style={{ color }}>{level}</p>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

// ===== BAR CHART (CSS) =====
function BarChart() {
  const data = [
    { label: 'Mon', value: 65 },
    { label: 'Tue', value: 80 },
    { label: 'Wed', value: 45 },
    { label: 'Thu', value: 90 },
    { label: 'Fri', value: 70 },
    { label: 'Sat', value: 55 },
    { label: 'Sun', value: 85 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glass p-5"
      style={{ borderRadius: 'var(--radius-xl)' }}
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <BarChart3 size={18} className="text-violet-400" />
          <h3 className="text-base font-semibold text-white">Weekly Activity</h3>
        </div>
        <span className="text-xs text-emerald-400 flex items-center gap-1">
          <TrendingUp size={12} /> +23%
        </span>
      </div>
      <div className="flex items-end justify-between gap-2 h-40">
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-2">
            <motion.div
              className="w-full rounded-lg"
              style={{
                background: d.value >= 80 ? 'var(--gradient-primary)' : d.value >= 60 ? 'rgba(139,92,246,0.3)' : 'rgba(139,92,246,0.15)',
                minHeight: '4px',
              }}
              initial={{ height: 0 }}
              animate={{ height: `${d.value}%` }}
              transition={{ duration: 0.8, delay: 0.5 + i * 0.08, ease: 'easeOut' }}
            />
            <span className="text-xs text-slate-500">{d.label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ===== LEARNING PATH =====
function LearningPath() {
  const statusStyles = {
    completed: { bg: 'rgba(16,185,129,0.12)', color: '#10b981', icon: CheckCircle },
    'in-progress': { bg: 'rgba(139,92,246,0.12)', color: '#8b5cf6', icon: Zap },
    upcoming: { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b', icon: Clock },
    locked: { bg: 'rgba(255,255,255,0.03)', color: '#475569', icon: Target },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="glass p-5"
      style={{ borderRadius: 'var(--radius-xl)' }}
    >
      <div className="flex items-center gap-2 mb-4">
        <BookOpen size={18} className="text-emerald-400" />
        <h3 className="text-base font-semibold text-white">Recommended Learning Path</h3>
      </div>
      <div className="space-y-1">
        {mockLearningPath.map((step, i) => {
          const style = statusStyles[step.status];
          const Icon = style.icon;
          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.08 }}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/3 transition-all group cursor-pointer"
            >
              <div className="flex flex-col items-center">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: style.bg }}
                >
                  <Icon size={14} style={{ color: style.color }} />
                </div>
                {i < mockLearningPath.length - 1 && (
                  <div className="w-px h-4 mt-1" style={{ background: 'rgba(255,255,255,0.05)' }} />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-medium ${step.status === 'locked' ? 'text-slate-600' : 'text-slate-300'}`}>
                    {step.name}
                  </span>
                  <span className="text-xs" style={{ color: style.color }}>
                    {step.mastery}%
                  </span>
                </div>
                <div className="h-1 rounded-full mt-1.5" style={{ background: 'rgba(255,255,255,0.05)' }}>
                  <div className="h-full rounded-full transition-all" style={{ width: `${step.mastery}%`, background: style.color }} />
                </div>
              </div>
              <ChevronRight size={14} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

// ===== CATEGORY BREAKDOWN =====
function CategoryBreakdown() {
  const categories = Object.entries(CATEGORIES).map(([key, val]) => {
    const conceptsInCat = mockConcepts.filter(c => c.category === key);
    const avgMastery = conceptsInCat.length > 0
      ? Math.round(conceptsInCat.reduce((s, c) => s + c.mastery, 0) / conceptsInCat.length)
      : 0;
    return { key, ...val, count: conceptsInCat.length, avgMastery };
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 }}
      className="glass p-5"
      style={{ borderRadius: 'var(--radius-xl)' }}
    >
      <div className="flex items-center gap-2 mb-4">
        <Award size={18} className="text-amber-400" />
        <h3 className="text-base font-semibold text-white">Category Breakdown</h3>
      </div>
      <div className="space-y-3">
        {categories.filter(c => c.count > 0).map((cat, i) => (
          <motion.div
            key={cat.key}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 + i * 0.08 }}
            className="flex items-center gap-3"
          >
            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: cat.color, boxShadow: `0 0 8px ${cat.color}40` }} />
            <span className="text-sm text-slate-300 flex-1">{cat.label}</span>
            <span className="text-xs text-slate-500">{cat.count} concepts</span>
            <div className="w-20 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
              <div className="h-full rounded-full" style={{ width: `${cat.avgMastery}%`, background: cat.color }} />
            </div>
            <span className="text-xs font-medium" style={{ color: cat.color }}>{cat.avgMastery}%</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ===== MAIN ANALYTICS PAGE =====
export default function AnalyticsPage() {
  const metrics = [
    { icon: FileText, label: 'Notes Created', value: mockStats.totalNotes, change: '+5 this week', changeType: 'up' as const, color: '#8b5cf6', suffix: '' },
    { icon: Brain, label: 'Concepts Linked', value: mockStats.conceptsLinked, change: '+28 this week', changeType: 'up' as const, color: '#06b6d4', suffix: '' },
    { icon: Layers, label: 'Cards Reviewed', value: mockStats.flashcardsReviewed, change: '+12 today', changeType: 'up' as const, color: '#f59e0b', suffix: '' },
    { icon: Flame, label: 'Avg Mastery', value: mockStats.avgMastery, change: '+3% vs last week', changeType: 'up' as const, color: '#10b981', suffix: '%' },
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
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <BarChart3 size={24} className="text-blue-400" />
              Analytics Dashboard
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">Track your learning progress and identify areas for improvement.</p>
          </motion.div>

          {/* Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {metrics.map((m, i) => (
              <MetricCard key={i} {...m} delay={0.1 + i * 0.1} />
            ))}
          </div>

          {/* Two columns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Left */}
            <div className="space-y-6">
              {/* Donut Charts */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="glass p-5"
                style={{ borderRadius: 'var(--radius-xl)' }}
              >
                <div className="flex items-center gap-2 mb-5">
                  <Sparkles size={18} className="text-violet-400" />
                  <h3 className="text-base font-semibold text-white">Learning Progress</h3>
                </div>
                <div className="flex items-center justify-around">
                  <CircularProgress value={76} color="#8b5cf6" label="Overall" size={110} />
                  <CircularProgress value={85} color="#06b6d4" label="ML Topics" size={110} />
                  <CircularProgress value={62} color="#ec4899" label="NLP Topics" size={110} />
                </div>
              </motion.div>

              <BarChart />
            </div>

            {/* Right */}
            <div className="space-y-6">
              <CategoryBreakdown />
              <LearningPath />
            </div>
          </div>

          {/* Mastery Grid - Full Width */}
          <MasteryGrid />
        </div>
      </main>
    </div>
  );
}

