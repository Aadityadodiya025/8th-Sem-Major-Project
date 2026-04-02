'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  FileText, GitBranch, AlertTriangle, Flame, Plus, Upload, Network,
  ArrowRight, Sparkles, Clock, TrendingUp, Brain, BarChart3, Zap,
  BookOpen, Lightbulb, Target, Activity, Layers,
} from 'lucide-react';
import {
  mockNotes, mockConcepts, mockWeakTopics, mockStats,
  mockWeeklyActivity, mockMasteryHistory, mockSparklines,
  mockStudyHeatmap, mockCategoryDistribution, CATEGORIES,
} from '@/lib/mock-data';
import { useAnimatedCounter } from '@/hooks/useAnimatedCounter';

// Chart.js
import '@/lib/chartjs-setup';
import { createProgressiveAnimation } from '@/lib/chartjs-setup';
import { Line, Bar, Doughnut, Radar } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';

/* ================================================================
   SPARKLINE — tiny line chart inside stat cards
================================================================ */
function Sparkline({ data, color }: { data: number[]; color: string }) {
  return (
    <div className="sparkline-wrap">
      <Line
        data={{
          labels: data.map((_, i) => i),
          datasets: [{
            data,
            borderColor: color,
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 0,
            tension: 0.4,
            fill: true,
            backgroundColor: `${color}15`,
          }],
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          scales: {
            x: { display: false },
            y: { display: false },
          },
          elements: { line: { borderCapStyle: 'round' } },
          animation: { duration: 1200, easing: 'easeOutQuart' },
        }}
      />
    </div>
  );
}

/* ================================================================
   STAT CARD — with sparkline
================================================================ */
function StatCard({ icon: Icon, label, value, change, color, gradient, delay, sparkData }: {
  icon: React.ElementType; label: string; value: string; change: string;
  color: string; gradient: string; delay: number; sparkData: number[];
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="stat-card-enhanced group"
      style={{ ['--card-accent' as string]: gradient, ['--card-glow' as string]: `${color}30` }}
    >
      <div className="absolute top-0 left-0 right-0 h-[2px] opacity-70" style={{ background: gradient }} />
      <div className="card-accent" style={{ background: color }} />
      <div className="flex items-center justify-between mb-3">
        <div className="w-11 h-11 rounded-[14px] flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-[-3deg]"
          style={{ background: `${color}14`, border: `1px solid ${color}25` }}>
          <Icon size={20} style={{ color }} />
        </div>
        <span className="text-xs font-semibold flex items-center gap-1" style={{ color }}>
          <TrendingUp size={12} /> {change}
        </span>
      </div>
      <div className="text-3xl font-black text-white mb-0.5 tracking-tight">{value}</div>
      <div className="text-sm text-slate-500 mb-3">{label}</div>
      <Sparkline data={sparkData} color={color} />
    </motion.div>
  );
}

/* ================================================================
   STUDY HEATMAP
================================================================ */
function StudyHeatmap() {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const intensityColors = [
    'rgba(139,92,246,0.04)',
    'rgba(139,92,246,0.15)',
    'rgba(139,92,246,0.35)',
    'rgba(139,92,246,0.55)',
    'rgba(139,92,246,0.8)',
  ];

  return (
    <div>
      <div className="flex gap-1 mb-2 pl-6">
        {days.map((d, i) => (
          <div key={i} className="flex-1 text-center text-[10px] text-slate-600 font-medium">{d}</div>
        ))}
      </div>
      {[0, 1, 2, 3].map((week) => (
        <div key={week} className="flex gap-1 mb-1 items-center">
          <span className="text-[10px] text-slate-600 w-5 text-right font-mono">W{week + 1}</span>
          {mockStudyHeatmap.slice(week * 7, (week + 1) * 7).map((intensity, day) => (
            <motion.div
              key={day}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5 + (week * 7 + day) * 0.03, duration: 0.3 }}
              className="heatmap-cell flex-1 aspect-square rounded-[4px] cursor-pointer transition-all hover:scale-110 hover:ring-1 hover:ring-violet-400/40"
              style={{ background: intensityColors[intensity] }}
              title={`Week ${week + 1}, ${days[day]}: ${intensity} sessions`}
            />
          ))}
        </div>
      ))}
      <div className="flex items-center justify-end gap-1 mt-2">
        <span className="text-[10px] text-slate-600">Less</span>
        {intensityColors.map((c, i) => (
          <div key={i} className="w-3 h-3 rounded-[2px]" style={{ background: c }} />
        ))}
        <span className="text-[10px] text-slate-600">More</span>
      </div>
    </div>
  );
}

/* ================================================================
   MAIN PAGE
================================================================ */
export default function DashboardPage() {
  const { count: noteCount } = useAnimatedCounter(mockStats.totalNotes);
  const { count: conceptCount } = useAnimatedCounter(mockStats.conceptsLinked);
  const { count: masteryCount } = useAnimatedCounter(mockStats.avgMastery);
  const barChartRef = useRef(null);

  const [greeting, setGreeting] = useState('Good Evening');
  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening');
  }, []);

  // Mastery by category for the radar chart
  const categoryMastery = Object.entries(CATEGORIES).map(([key, val]) => {
    const concepts = mockConcepts.filter(c => c.category === key);
    return {
      label: val.label,
      mastery: concepts.length > 0
        ? Math.round(concepts.reduce((a, c) => a + c.mastery, 0) / concepts.length)
        : 0,
      color: val.color,
    };
  });

  // ——— Weekly Activity Bar Chart ———
  const barChartData = {
    labels: mockWeeklyActivity.labels,
    datasets: [
      {
        label: 'Notes',
        data: mockWeeklyActivity.notes,
        backgroundColor: 'rgba(139,92,246,0.6)',
        hoverBackgroundColor: 'rgba(139,92,246,0.85)',
        borderRadius: 8,
        borderSkipped: false,
        barPercentage: 0.6,
        categoryPercentage: 0.7,
      },
      {
        label: 'Concepts',
        data: mockWeeklyActivity.concepts,
        backgroundColor: 'rgba(0,229,255,0.5)',
        hoverBackgroundColor: 'rgba(0,229,255,0.8)',
        borderRadius: 8,
        borderSkipped: false,
        barPercentage: 0.6,
        categoryPercentage: 0.7,
      },
    ],
  };
  const barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        align: 'end' as const,
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 6,
          padding: 16,
          font: { size: 11, family: "'Outfit', sans-serif" },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 } },
      },
      y: {
        grid: { color: 'rgba(139,92,246,0.06)' },
        ticks: { font: { size: 11 }, stepSize: 5 },
        border: { display: false },
      },
    },
    animation: {
      duration: 1000,
      easing: 'easeOutQuart',
    },
  };

  // ——— Radar Chart ———
  const radarChartData = {
    labels: categoryMastery.map(c => c.label),
    datasets: [{
      label: 'Mastery',
      data: categoryMastery.map(c => c.mastery),
      borderColor: 'rgba(139,92,246,0.8)',
      backgroundColor: 'rgba(139,92,246,0.15)',
      borderWidth: 2,
      pointBackgroundColor: categoryMastery.map(c => c.color),
      pointBorderColor: categoryMastery.map(c => c.color),
      pointRadius: 5,
      pointHoverRadius: 8,
    }],
  };
  const radarChartOptions: ChartOptions<'radar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      r: {
        angleLines: { color: 'rgba(139,92,246,0.1)' },
        grid: { color: 'rgba(139,92,246,0.08)' },
        pointLabels: {
          font: { size: 11, family: "'Outfit', sans-serif" },
          color: '#7b8caa',
        },
        ticks: {
          display: false,
          stepSize: 25,
        },
        suggestedMin: 0,
        suggestedMax: 100,
      },
    },
    animation: {
      duration: 1200,
      easing: 'easeOutQuart',
    },
  };

  // ——— Doughnut Chart ———
  const doughnutData = {
    labels: mockCategoryDistribution.map(c => c.label),
    datasets: [{
      data: mockCategoryDistribution.map(c => c.count),
      backgroundColor: mockCategoryDistribution.map(c => `${c.color}cc`),
      hoverBackgroundColor: mockCategoryDistribution.map(c => c.color),
      borderColor: 'rgba(6,9,22,0.9)',
      borderWidth: 3,
      borderRadius: 4,
    }],
  };
  const doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: { display: false },
    },
    animation: {
      duration: 1400,
      easing: 'easeOutQuart',
    },
  };

  // ——— Progressive Line Chart ———
  const progressiveAnimation = createProgressiveAnimation(mockMasteryHistory.labels.length, 2000);
  const lineChartData = {
    labels: mockMasteryHistory.labels,
    datasets: [
      {
        label: 'Overall',
        data: mockMasteryHistory.overall,
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139,92,246,0.08)',
        borderWidth: 2.5,
        pointRadius: 0,
        tension: 0.4,
        fill: true,
      },
      {
        label: 'ML Topics',
        data: mockMasteryHistory.ml,
        borderColor: '#00e5ff',
        backgroundColor: 'rgba(0,229,255,0.06)',
        borderWidth: 2,
        pointRadius: 0,
        tension: 0.4,
        fill: true,
      },
      {
        label: 'NLP Topics',
        data: mockMasteryHistory.nlp,
        borderColor: '#d946ef',
        backgroundColor: 'rgba(217,70,239,0.06)',
        borderWidth: 2,
        pointRadius: 0,
        tension: 0.4,
        fill: true,
      },
    ],
  };
  const lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: progressiveAnimation as ChartOptions<'line'>['animation'],
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        align: 'end' as const,
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 6,
          padding: 16,
          font: { size: 11, family: "'Outfit', sans-serif" },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 10 } },
      },
      y: {
        grid: { color: 'rgba(139,92,246,0.06)' },
        ticks: { font: { size: 11 }, callback: (val) => `${val}%` },
        border: { display: false },
        min: 20,
        max: 100,
      },
    },
  };

  return (
    <div style={{ maxWidth: '1280px', marginLeft: 'auto', marginRight: 'auto' }}>
      {/* ===== HEADER ===== */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-black text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
              {greeting}, Scholar 👋
            </h1>
            <p className="text-slate-400 mt-1">Here&apos;s your learning progress at a glance.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/editor" className="btn-primary flex items-center gap-2 text-sm !px-5 !py-2.5 !rounded-xl">
              <Plus size={16} /> New Note
            </Link>
            <Link href="/graph" className="btn-neon flex items-center gap-2 text-sm !px-5 !py-2.5 !rounded-xl">
              <Network size={16} /> View Graph
            </Link>
          </div>
        </div>
      </motion.div>

      {/* ===== ROW 1: STAT CARDS WITH SPARKLINES ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={FileText} label="Total Notes" value={String(noteCount)} change="+5 this week"
          color="#a855f7" gradient="linear-gradient(135deg,#8b5cf6,#a855f7)" delay={0.1} sparkData={mockSparklines.notes} />
        <StatCard icon={GitBranch} label="Concepts Linked" value={String(conceptCount)} change="+28 linked"
          color="#00e5ff" gradient="linear-gradient(135deg,#06b6d4,#00e5ff)" delay={0.15} sparkData={mockSparklines.concepts} />
        <StatCard icon={Target} label="Avg Mastery" value={`${masteryCount}%`} change="+3% vs last week"
          color="#10b981" gradient="linear-gradient(135deg,#059669,#34d399)" delay={0.2} sparkData={mockSparklines.mastery} />
        <StatCard icon={Flame} label="Study Streak" value="12 days" change="Best: 15 days"
          color="#d946ef" gradient="linear-gradient(135deg,#a21caf,#d946ef)" delay={0.25} sparkData={mockSparklines.streak} />
      </div>

      {/* ===== ROW 2: WEEKLY ACTIVITY + MASTERY RADAR ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Weekly Activity Bar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="dashboard-chart-card">
          <div className="absolute top-0 left-0 right-0 h-[2px] opacity-70"
            style={{ background: 'linear-gradient(135deg, #8b5cf6, #00e5ff)' }} />
          <div className="flex items-center gap-2 mb-5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.2)' }}>
              <BarChart3 size={16} className="text-violet-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Weekly Activity</h3>
              <p className="text-[11px] text-slate-500">Notes & concepts this week</p>
            </div>
          </div>
          <div style={{ height: 240 }}>
            <Bar ref={barChartRef} data={barChartData} options={barChartOptions} />
          </div>
        </motion.div>

        {/* Mastery Radar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="dashboard-chart-card">
          <div className="absolute top-0 left-0 right-0 h-[2px] opacity-70"
            style={{ background: 'linear-gradient(135deg, #d946ef, #00e5ff)' }} />
          <div className="flex items-center gap-2 mb-5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(217,70,239,0.12)', border: '1px solid rgba(217,70,239,0.2)' }}>
              <Brain size={16} className="text-fuchsia-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Mastery by Category</h3>
              <p className="text-[11px] text-slate-500">Skill levels across domains</p>
            </div>
          </div>
          <div style={{ height: 240 }}>
            <Radar data={radarChartData} options={radarChartOptions} />
          </div>
        </motion.div>
      </div>

      {/* ===== ROW 3: DOUGHNUT + HEATMAP + PROGRESSIVE LINE ===== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {/* Concept Distribution Doughnut */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="dashboard-chart-card">
          <div className="absolute top-0 left-0 right-0 h-[2px] opacity-70"
            style={{ background: 'linear-gradient(135deg, #a855f7, #d946ef)' }} />
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.2)' }}>
              <Layers size={16} className="text-violet-400" />
            </div>
            <h3 className="text-sm font-bold text-white">Concept Distribution</h3>
          </div>
          <div className="relative" style={{ height: 180 }}>
            <Doughnut data={doughnutData} options={doughnutOptions} />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <div className="text-2xl font-black text-white">{mockStats.totalConcepts}</div>
                <div className="text-[10px] text-slate-500 font-medium">Total</div>
              </div>
            </div>
          </div>
          {/* Legend */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-4">
            {mockCategoryDistribution.map((c) => (
              <div key={c.category} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: c.color }} />
                <span className="text-[10px] text-slate-400 truncate">{c.label}</span>
                <span className="text-[10px] font-bold ml-auto" style={{ color: c.color }}>{c.count}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Study Heatmap */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="dashboard-chart-card">
          <div className="absolute top-0 left-0 right-0 h-[2px] opacity-70"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #00e5ff)' }} />
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.2)' }}>
              <Activity size={16} className="text-blue-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Study Activity</h3>
              <p className="text-[11px] text-slate-500">Sessions across 4 weeks</p>
            </div>
          </div>
          <StudyHeatmap />
        </motion.div>

        {/* Learning Progress — Progressive Line */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="dashboard-chart-card">
          <div className="absolute top-0 left-0 right-0 h-[2px] opacity-70"
            style={{ background: 'linear-gradient(135deg, #10b981, #00e5ff)' }} />
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.2)' }}>
              <TrendingUp size={16} className="text-emerald-400" />
            </div>
            <h3 className="text-sm font-bold text-white">Mastery Progression</h3>
          </div>
          <div style={{ height: 200 }}>
            <Line data={lineChartData} options={lineChartOptions} />
          </div>
        </motion.div>
      </div>

      {/* ===== ROW 4: RECENT NOTES + AI INSIGHTS + WEAK TOPICS ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Notes */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
          className="dashboard-chart-card lg:col-span-1">
          <div className="absolute top-0 left-0 right-0 h-[2px] opacity-70"
            style={{ background: 'linear-gradient(135deg, #8b5cf6, #a855f7)' }} />
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.2)' }}>
                <Clock size={16} className="text-violet-400" />
              </div>
              <h3 className="text-sm font-bold text-white">Recent Notes</h3>
            </div>
            <Link href="/editor" className="text-xs text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-2.5">
            {mockNotes.slice(0, 5).map((note, i) => {
              const catColor = (CATEGORIES as Record<string, { color: string }>)[note.category]?.color || '#8b5cf6';
              return (
                <motion.div key={note.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.06 }}
                  className="flex items-center gap-3 p-2.5 rounded-xl cursor-pointer group hover:bg-white/[0.03] transition-colors">
                  <div className="w-1 h-8 rounded-full shrink-0" style={{ background: catColor }} />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-[13px] font-semibold text-white truncate group-hover:text-violet-200 transition-colors">{note.title}</h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md"
                        style={{ background: `${catColor}12`, color: catColor, border: `1px solid ${catColor}25` }}>
                        {(CATEGORIES as Record<string, { label: string }>)[note.category]?.label}
                      </span>
                      <span className="text-[10px] text-slate-600">
                        {new Date(note.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                  <ArrowRight size={14} className="text-slate-700 group-hover:text-white transition-colors shrink-0" />
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* AI Insights */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="dashboard-chart-card">
          <div className="absolute top-0 left-0 right-0 h-[2px] opacity-70"
            style={{ background: 'linear-gradient(135deg, #8b5cf6, #00e5ff)' }} />
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.2)' }}>
              <Sparkles size={16} className="text-violet-400" />
            </div>
            <h3 className="text-sm font-bold text-white">AI Insights</h3>
          </div>
          <div className="space-y-3">
            <div className="glass-subtle p-3" style={{ borderRadius: 'var(--r-md)' }}>
              <div className="flex items-center gap-1.5 mb-1">
                <GitBranch size={11} className="text-cyan-400" />
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Suggested Connection</span>
              </div>
              <p className="text-sm text-white font-medium">&quot;Backpropagation&quot; → &quot;Gradient Descent&quot;</p>
              <p className="text-xs text-emerald-400 mt-1">Both share optimization principles</p>
            </div>
            <div className="glass-subtle p-3" style={{ borderRadius: 'var(--r-md)' }}>
              <div className="flex items-center gap-1.5 mb-1">
                <AlertTriangle size={11} className="text-amber-400" />
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Knowledge Gap</span>
              </div>
              <p className="text-sm text-white font-medium">You haven&apos;t explored &quot;Regularization&quot; yet</p>
              <p className="text-xs text-amber-400 mt-1">Related to 4 existing concepts</p>
            </div>
            <div className="glass-subtle p-3" style={{ borderRadius: 'var(--r-md)' }}>
              <div className="flex items-center gap-1.5 mb-1">
                <Lightbulb size={11} className="text-yellow-400" />
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Study Tip</span>
              </div>
              <p className="text-sm text-white font-medium">Review NLP concepts this week</p>
              <p className="text-xs text-cyan-400 mt-1">Your weakest area at 62% mastery</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
              <div className="ai-thinking"><span /><span /><span /></div>
              AI is analyzing your latest notes...
            </div>
          </div>
        </motion.div>

        {/* Weak Topics */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}
          className="dashboard-chart-card">
          <div className="absolute top-0 left-0 right-0 h-[2px] opacity-70"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #f43f5e)' }} />
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.2)' }}>
                <Target size={16} className="text-amber-400" />
              </div>
              <h3 className="text-sm font-bold text-white">Weak Topics</h3>
            </div>
            <Link href="/flashcards" className="text-xs text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1">
              Practice <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-4">
            {mockWeakTopics.map((topic, i) => {
              const barColors = ['#f43f5e', '#f59e0b', '#a855f7', '#00e5ff'];
              const c = barColors[i % 4];
              return (
                <motion.div key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + i * 0.06 }}>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-sm font-semibold text-white">{topic.name}</span>
                    <span className="text-xs font-black" style={{ color: c }}>{topic.mastery}%</span>
                  </div>
                  <div className="h-2 rounded-full mb-1" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <motion.div
                      className="h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${topic.mastery}%` }}
                      transition={{ duration: 1, delay: 0.8 + i * 0.1, ease: 'easeOut' }}
                      style={{ background: c, boxShadow: `0 0 8px ${c}40` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-600">{topic.suggestion}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
