'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  FileText, GitBranch, AlertTriangle, Target, Plus, Network,
  Sparkles, TrendingUp, Brain, BarChart3, Activity, Layers, Clock
} from 'lucide-react';
import {
  mockNotes, mockConcepts, mockWeakTopics, mockStats,
  mockWeeklyActivity, mockMasteryHistory, mockSparklines,
  mockStudyHeatmap, mockCategoryDistribution, CATEGORIES,
} from '@/lib/mock-data';
import { useAnimatedCounter } from '@/hooks/useAnimatedCounter';
import { API_ENDPOINTS } from '@/lib/api-config';

// Chart.js
import '@/lib/chartjs-setup';
import { createProgressiveAnimation } from '@/lib/chartjs-setup';
import { Line, Bar, Doughnut, Radar } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';

/* ================================================================
   COLOR PALETTE CONFIG FOR CHARTS
   Restricted to Violet, Cyan, White, Deep Slate
================================================================ */
const COLORS = {
  violet: '#8b5cf6',
  cyan: '#00e5ff',
  white: '#ffffff',
  slate: '#1e293b',
  slateDark: '#0f172a',
};

/* ================================================================
   SPARKLINE — tiny line chart inside stat cards
================================================================ */
function Sparkline({ data, color }: { data: number[]; color: string }) {
  return (
    <div className="sparkline-wrap h-10 w-full mt-2 opacity-60">
      <Line
        data={{
          labels: data.map((_, i) => i),
          datasets: [{
            data: data as any,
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
  icon: any; label: string; value: string; change: string;
  color: string; gradient: string; delay: number; sparkData: number[];
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="skeuo-panel p-6 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/5"
          style={{ background: 'rgba(255,255,255,0.03)' }}>
          <Icon size={24} style={{ color }} />
        </div>
        <span className="text-sm font-semibold flex items-center gap-1" style={{ color }}>
          <TrendingUp size={14} /> {change}
        </span>
      </div>
      <div>
        <div className="text-4xl font-black text-white tracking-tight">{value}</div>
        <div className="text-sm text-slate-400 mt-1">{label}</div>
      </div>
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
    'rgba(139,92,246,0.05)',
    'rgba(139,92,246,0.2)',
    'rgba(139,92,246,0.5)',
    'rgba(0,229,255,0.7)',
    'rgba(0,229,255,1)',
  ];

  return (
    <div className="w-full">
      <div className="flex gap-2 mb-3 pl-8">
        {days.map((d, i) => (
          <div key={i} className="flex-1 text-center text-xs text-slate-500 font-medium">{d}</div>
        ))}
      </div>
      {[0, 1, 2, 3].map((week) => (
        <div key={week} className="flex gap-2 mb-2 items-center">
          <span className="text-xs text-slate-500 w-6 text-right font-mono">W{week + 1}</span>
          {mockStudyHeatmap.slice(week * 7, (week + 1) * 7).map((intensity, day) => (
            <motion.div
              key={day}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5 + (week * 7 + day) * 0.03, duration: 0.3 }}
              className="flex-1 aspect-square rounded-md cursor-pointer transition-all hover:scale-110 hover:ring-1 hover:ring-cyan-400/40"
              style={{ background: intensityColors[intensity] }}
              title={`Week ${week + 1}, ${days[day]}: ${intensity} sessions`}
            />
          ))}
        </div>
      ))}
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
  const [user, setUser] = useState<{ full_name?: string; email: string } | null>(null);

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening');

    // Fetch user profile
    const fetchUser = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const res = await fetch(API_ENDPOINTS.AUTH.ME, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const userData = await res.json();
          setUser(userData);
        }
      } catch (err) {
        console.error('Failed to fetch user:', err);
      }
    };

    fetchUser();
  }, []);

  // Use only the 4 colors for charts.
  const chartPalette = [COLORS.violet, COLORS.cyan, '#c084fc', '#22d3ee', '#4f46e5'];

  // ——— Mastery Progression (Line Chart) ———
  const progressiveAnimation = createProgressiveAnimation(mockMasteryHistory.labels.length, 2000);
  const lineChartData = {
    labels: mockMasteryHistory.labels,
    datasets: [
      {
        label: 'Overall Mastery',
        data: mockMasteryHistory.overall,
        borderColor: COLORS.violet,
        backgroundColor: 'rgba(139,92,246,0.1)',
        borderWidth: 3,
        pointRadius: 4,
        pointBackgroundColor: COLORS.violet,
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Core ML Concepts',
        data: mockMasteryHistory.ml,
        borderColor: COLORS.cyan,
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderDash: [5, 5],
        pointRadius: 3,
        pointBackgroundColor: COLORS.cyan,
        tension: 0.4,
        fill: false,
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
        labels: { color: COLORS.white, font: { family: "'Outfit', sans-serif" } }
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: COLORS.slate } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: COLORS.white, callback: (val) => `${val}%` }, min: 20, max: 100 },
    },
  };

  // ——— Weekly Activity (Bar Chart) ———
  const barChartData = {
    labels: mockWeeklyActivity.labels,
    datasets: [
      {
        label: 'Notes Created',
        data: mockWeeklyActivity.notes,
        backgroundColor: 'rgba(139,92,246,0.8)',
        hoverBackgroundColor: COLORS.violet,
        borderRadius: 8,
      },
      {
        label: 'Concepts Linked',
        data: mockWeeklyActivity.concepts,
        backgroundColor: 'rgba(0,229,255,0.8)',
        hoverBackgroundColor: COLORS.cyan,
        borderRadius: 8,
      },
    ],
  };
  const barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: COLORS.white } }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: COLORS.white } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: COLORS.white } },
    },
  };

  // ——— Mastery Radar ———
  const categoryMastery = Object.entries(CATEGORIES).map(([key, val], idx) => {
    const concepts = mockConcepts.filter(c => c.category === key);
    return {
      label: val.label,
      mastery: concepts.length > 0
        ? Math.round(concepts.reduce((a, c) => a + c.mastery, 0) / concepts.length)
        : 0,
      color: chartPalette[idx % chartPalette.length],
    };
  });
  const radarChartData = {
    labels: categoryMastery.map(c => c.label),
    datasets: [{
      label: 'Mastery',
      data: categoryMastery.map(c => c.mastery),
      borderColor: COLORS.cyan,
      backgroundColor: 'rgba(0,229,255,0.1)',
      borderWidth: 2,
      pointBackgroundColor: COLORS.violet,
    }],
  };
  const radarChartOptions: ChartOptions<'radar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      r: {
        angleLines: { color: 'rgba(255,255,255,0.1)' },
        grid: { color: 'rgba(255,255,255,0.05)' },
        pointLabels: { color: COLORS.white },
        ticks: { display: false },
        suggestedMin: 0, suggestedMax: 100,
      },
    },
  };

  // ——— Doughnut Chart ———
  const doughnutData = {
    labels: mockCategoryDistribution.map(c => c.label),
    datasets: [{
      data: mockCategoryDistribution.map(c => c.count),
      backgroundColor: mockCategoryDistribution.map((_, i) => chartPalette[i % chartPalette.length]),
      borderColor: 'rgba(0,0,0,0.5)',
      borderWidth: 2,
    }],
  };
  const doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true, maintainAspectRatio: false, cutout: '75%',
    plugins: { legend: { display: false } },
  };


  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 pb-20 relative z-10">
      
      {/* ===== HEADER ===== */}
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="mb-12 mt-8 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-cyan-300">
            {greeting}, <span className="text-cyan-400">{user?.full_name || user?.email?.split('@')[0] || 'Scholar'}</span>
          </h1>
          <p className="text-slate-400 mt-2 text-lg">System analytics online. Visualizing cognitive clusters.</p>
        </div>
        <div className="flex gap-4">
          <Link href="/editor" className="skeuo-button px-6 py-3 flex items-center gap-2 font-bold !rounded-xl">
            <Plus size={18} className="text-cyan-400" /> New Memory Node
          </Link>
          <Link href="/graph" className="skeuo-panel border border-violet-500/30 hover:border-violet-400/50 transition-colors px-6 py-3 flex items-center gap-2 font-bold rounded-xl text-white">
            <Network size={18} className="text-violet-400" /> Neural Nav
          </Link>
        </div>
      </motion.div>

      {/* ===== ROW 1: STAT CARDS (Keep row, but spacious) ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
        <StatCard icon={FileText} label="Total Extracted Nodes" value={String(noteCount)} change="+12"
          color={COLORS.cyan} gradient="" delay={0.1} sparkData={mockSparklines.notes} />
        <StatCard icon={Network} label="Neural Links" value={String(conceptCount)} change="+45"
          color={COLORS.violet} gradient="" delay={0.2} sparkData={mockSparklines.concepts} />
        <StatCard icon={Target} label="Cognitive Mastery" value={`${masteryCount}%`} change="+4%"
          color={COLORS.cyan} gradient="" delay={0.3} sparkData={mockSparklines.mastery} />
        <StatCard icon={Activity} label="Uptime Streak" value="12 Cycles" change="Best: 15"
          color={COLORS.violet} gradient="" delay={0.4} sparkData={mockSparklines.streak} />
      </div>

      {/* ===== ROW 2: CORE STUDY LOOP (THE 3 STEPS) ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
        {[
          { step: '01', title: 'Ingest & Analyze', desc: 'Upload PDFs, Word docs, or Images. Our AI extracts concepts and creates summaries.', icon: FileUp, color: '#00e5ff', link: '/editor' },
          { step: '02', title: 'Visualize Network', desc: 'Explore the 3D Knowledge Graph to see how your notes connect semantically.', icon: Network, color: '#8b5cf6', link: '/graph' },
          { step: '03', title: 'Master Concepts', desc: 'Study AI-generated flashcards using our scientific Spaced Repetition system.', icon: Layers, color: '#fbbf24', link: '/flashcards' },
        ].map((item, i) => (
          <Link href={item.link} key={i}>
            <motion.div 
              whileHover={{ y: -8, scale: 1.02 }}
              className="skeuo-panel p-8 h-full flex flex-col group cursor-pointer border border-white/5 hover:border-white/20 transition-all"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="text-4xl font-black opacity-20 group-hover:opacity-40 transition-opacity" style={{ color: item.color }}>{item.step}</span>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-white/5 border border-white/10 group-hover:border-white/20">
                  <item.icon size={24} style={{ color: item.color }} />
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
              <div className="mt-auto pt-6 flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: item.color }}>
                Initialize <ChevronRight size={14} />
              </div>
            </motion.div>
          </Link>
        ))}
      </div>

      {/* ===== ROW 3: RECENT RESEARCH & INSIGHTS ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
        {/* Recent Notes */}
        <motion.div 
           initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }}
           className="skeuo-panel p-8"
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-cyan-500/10 border border-cyan-500/20">
                <Clock size={20} className="text-cyan-400" />
              </div>
              <h2 className="text-xl font-black text-white uppercase tracking-widest">Recent Research</h2>
            </div>
            <Link href="/editor" className="text-xs font-bold text-slate-500 hover:text-cyan-400 transition-colors uppercase tracking-widest">View All</Link>
          </div>
          
          <div className="space-y-4">
            {mockNotes.slice(0, 4).map((note, i) => (
              <div key={i} className="p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all flex items-center justify-between group">
                 <div className="flex items-center gap-4">
                   <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400">
                     <FileText size={16} />
                   </div>
                   <div>
                     <div className="text-sm font-bold text-slate-200">{note.title}</div>
                     <div className="text-[10px] text-slate-500 uppercase tracking-tighter">{note.date} • {note.category}</div>
                   </div>
                 </div>
                 <ChevronRight size={14} className="text-slate-600 group-hover:text-cyan-400 transition-colors" />
              </div>
            ))}
          </div>
        </motion.div>

        {/* AI Insight Terminal */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }}
          className="skeuo-panel p-8 relative overflow-hidden flex flex-col"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent pointer-events-none" />
          <div className="flex items-center gap-3 mb-8 relative z-10">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-violet-500/10 border border-violet-500/20">
              <Sparkles size={20} className="text-violet-400" />
            </div>
            <h2 className="text-xl font-black text-white uppercase tracking-widest">System Intelligence</h2>
          </div>

          <div className="space-y-4 relative z-10 flex-1">
            <div className="bg-slate-900/60 border border-white/5 p-5 rounded-2xl shadow-inner hover:border-violet-500/30 transition-colors group">
              <div className="flex items-center gap-2 mb-2">
                <GitBranch size={14} className="text-cyan-400" />
                <span className="text-[10px] text-slate-400 tracking-widest font-bold uppercase">Neural Link Recommendation</span>
              </div>
              <p className="text-md text-slate-200 font-medium group-hover:text-white transition-colors">&quot;Backpropagation&quot; ⇄ &quot;Gradient Descent&quot;</p>
              <p className="text-[10px] text-cyan-500 mt-2 font-mono uppercase">Correlation probability: 98.4%</p>
            </div>

            <div className="bg-slate-900/60 border border-white/5 p-5 rounded-2xl shadow-inner hover:border-violet-500/30 transition-colors group">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={14} className="text-violet-400" />
                <span className="text-[10px] text-slate-400 tracking-widest font-bold uppercase">Cognitive Decay Warning</span>
              </div>
              <p className="text-md text-slate-200 font-medium group-hover:text-white transition-colors">Semantic integrity of &quot;CNN Architecture&quot; degrading.</p>
              <p className="text-[10px] text-violet-400 mt-2 font-mono uppercase">Last accessed 14 cycles ago.</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
