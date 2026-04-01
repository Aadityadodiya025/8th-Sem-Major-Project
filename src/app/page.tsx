'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { useRef, useEffect, useState, useCallback } from 'react';
import {
  Brain,
  Sparkles,
  Network,
  Zap,
  BookOpen,
  BarChart3,
  ArrowRight,
  Play,
  Star,
  Lightbulb,
  Layers,
  Search,
  GitBranch,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';

// ===== ANIMATED BACKGROUND WITH PARTICLES =====
function AnimatedBackground() {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; delay: number; duration: number; size: number }>>([]);
  
  useEffect(() => {
    const p = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 15,
      duration: 12 + Math.random() * 18,
      size: 2 + Math.random() * 4,
    }));
    setParticles(p);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Gradient Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full opacity-20"
           style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)', animation: 'meshRotate 25s ease-in-out infinite' }} />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full opacity-15"
           style={{ background: 'radial-gradient(circle, #06b6d4 0%, transparent 70%)', animation: 'meshRotate 30s ease-in-out infinite reverse' }} />
      <div className="absolute top-[40%] left-[50%] w-[400px] h-[400px] rounded-full opacity-10"
           style={{ background: 'radial-gradient(circle, #ec4899 0%, transparent 70%)', animation: 'meshRotate 20s ease-in-out infinite' }} />
      
      {/* Particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: `${p.x}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            width: `${p.size}px`,
            height: `${p.size}px`,
          }}
        />
      ))}

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 opacity-[0.03]" 
           style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
    </div>
  );
}

// ===== MINI GRAPH PREVIEW =====
function GraphPreview() {
  const nodes = [
    { x: 200, y: 120, label: 'Neural Networks', size: 24, color: '#8b5cf6' },
    { x: 380, y: 80, label: 'Deep Learning', size: 20, color: '#06b6d4' },
    { x: 340, y: 220, label: 'Backpropagation', size: 16, color: '#10b981' },
    { x: 100, y: 220, label: 'Gradient Descent', size: 18, color: '#ec4899' },
    { x: 480, y: 180, label: 'CNN', size: 18, color: '#f59e0b' },
    { x: 150, y: 50, label: 'Supervised', size: 14, color: '#3b82f6' },
    { x: 440, y: 300, label: 'Transformers', size: 20, color: '#8b5cf6' },
    { x: 260, y: 310, label: 'Attention', size: 16, color: '#06b6d4' },
  ];

  const edges = [
    [0, 1], [0, 2], [0, 3], [1, 4], [1, 6], [2, 3], [3, 5], [6, 7], [4, 6], [0, 5],
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      viewport={{ once: true }}
      className="relative w-full max-w-[600px] h-[380px] mx-auto"
    >
      <div className="glass-strong absolute inset-0 overflow-hidden" style={{ borderRadius: 'var(--radius-xl)' }}>
        <svg className="w-full h-full" viewBox="0 0 580 380">
          {/* Edges */}
          {edges.map(([from, to], i) => (
            <motion.line
              key={`edge-${i}`}
              x1={nodes[from].x}
              y1={nodes[from].y}
              x2={nodes[to].x}
              y2={nodes[to].y}
              stroke="rgba(139, 92, 246, 0.2)"
              strokeWidth="1.5"
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.2, delay: 0.3 + i * 0.08 }}
              viewport={{ once: true }}
            />
          ))}
          
          {/* Nodes */}
          {nodes.map((node, i) => (
            <motion.g key={i}>
              {/* Glow */}
              <motion.circle
                cx={node.x}
                cy={node.y}
                r={node.size + 8}
                fill={node.color}
                opacity={0.1}
                initial={{ scale: 0 }}
                whileInView={{ scale: [0, 1.2, 1] }}
                transition={{ duration: 0.6, delay: 0.5 + i * 0.1 }}
                viewport={{ once: true }}
              />
              {/* Node */}
              <motion.circle
                cx={node.x}
                cy={node.y}
                r={node.size}
                fill={`${node.color}30`}
                stroke={node.color}
                strokeWidth="2"
                initial={{ scale: 0, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', bounce: 0.4, delay: 0.5 + i * 0.1 }}
                viewport={{ once: true }}
              />
              {/* Label */}
              <motion.text
                x={node.x}
                y={node.y + node.size + 16}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="10"
                fontFamily="Inter, sans-serif"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.8 + i * 0.1 }}
                viewport={{ once: true }}
              >
                {node.label}
              </motion.text>
            </motion.g>
          ))}
        </svg>
      </div>
    </motion.div>
  );
}

// ===== FEATURE CARD =====
function FeatureCard({ icon: Icon, title, description, color, delay }: {
  icon: React.ElementType;
  title: string;
  description: string;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      viewport={{ once: true }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="glass card-hover p-6 group"
      style={{ borderRadius: 'var(--radius-xl)' }}
    >
      <div 
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110"
        style={{ 
          background: `${color}15`,
          border: `1px solid ${color}30`,
          boxShadow: `0 0 20px ${color}10`
        }}
      >
        <Icon size={22} style={{ color }} />
      </div>
      <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
      <p className="text-sm text-slate-400 leading-relaxed">{description}</p>
    </motion.div>
  );
}

// ===== STAT COUNTER =====
function StatItem({ value, label, suffix = '' }: { value: string; label: string; suffix?: string }) {
  return (
    <div className="text-center">
      <div className="text-3xl md:text-4xl font-bold gradient-text">{value}{suffix}</div>
      <div className="text-sm text-slate-400 mt-1">{label}</div>
    </div>
  );
}

// ===== MAIN LANDING PAGE =====
export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  const features = [
    { icon: Brain, title: 'AI Concept Extraction', description: 'Automatically identify and extract key concepts from your notes using advanced NLP algorithms.', color: '#8b5cf6' },
    { icon: Network, title: 'Knowledge Graph', description: 'Visualize concept relationships as an interactive, explorable knowledge graph with smooth animations.', color: '#06b6d4' },
    { icon: GitBranch, title: 'Concept Linking', description: 'AI discovers connections between your concepts and explains why they are related.', color: '#10b981' },
    { icon: Lightbulb, title: 'Smart Flashcards', description: 'AI-generated flashcards with spaced repetition to reinforce weak areas automatically.', color: '#f59e0b' },
    { icon: Search, title: 'Concept Search', description: 'Search by concepts, not just keywords. Find related ideas across all your notes instantly.', color: '#3b82f6' },
    { icon: BarChart3, title: 'Learning Analytics', description: 'Track your mastery progress, identify knowledge gaps, and get personalized learning paths.', color: '#ec4899' },
  ];

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      <Navbar />

      {/* ===== HERO SECTION ===== */}
      <motion.section
        ref={heroRef}
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative z-10 pt-28 pb-16 px-4"
      >
        <div className="max-w-5xl mx-auto text-center">
          {/* AI Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-8"
            style={{
              background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(6,182,212,0.1))',
              border: '1px solid rgba(139,92,246,0.25)',
            }}
          >
            <Sparkles size={14} className="text-violet-400" />
            <span className="text-sm font-medium text-violet-300">Powered by Advanced AI</span>
          </motion.div>

          {/* Main Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-5xl sm:text-6xl md:text-7xl font-black leading-[1.1] tracking-tight mb-6"
          >
            <span className="text-white">Turn Your Notes Into a</span>
            <br />
            <span className="gradient-text">Living Knowledge Graph</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            AI extracts concepts from your notes, discovers hidden connections,
            and builds a beautiful interactive graph — so you can learn smarter, not harder.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/dashboard" className="btn-primary flex items-center gap-2 text-base !px-8 !py-3.5">
              Get Started Free
              <ArrowRight size={18} />
            </Link>
            <Link href="/graph" className="btn-ghost flex items-center gap-2 text-base !px-8 !py-3.5">
              <Play size={18} />
              View Demo Graph
            </Link>
          </motion.div>

          {/* Trust Row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="flex items-center justify-center gap-6 mt-10 text-sm text-slate-500"
          >
            <span className="flex items-center gap-1">
              <Star size={14} className="text-amber-400 fill-amber-400" />
              4.9/5 Rating
            </span>
            <span className="w-px h-4 bg-slate-700" />
            <span>10K+ Active Users</span>
            <span className="w-px h-4 bg-slate-700" />
            <span>Free Forever</span>
          </motion.div>
        </div>
      </motion.section>

      {/* ===== GRAPH PREVIEW SECTION ===== */}
      <section className="relative z-10 py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
              See Your Knowledge <span className="gradient-text">Come Alive</span>
            </h2>
            <p className="text-slate-400 max-w-lg mx-auto">
              Watch as AI connects concepts across your notes into a beautiful, interactive knowledge graph.
            </p>
          </motion.div>
          <GraphPreview />
        </div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section className="relative z-10 py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
              Everything You Need to <span className="gradient-text-cool">Learn Smarter</span>
            </h2>
            <p className="text-slate-400 max-w-lg mx-auto">
              Powerful AI features designed to transform how you understand and retain knowledge.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, i) => (
              <FeatureCard key={i} {...feature} delay={i * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section className="relative z-10 py-20 px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto glass-strong p-10"
          style={{ borderRadius: 'var(--radius-xl)' }}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatItem value="10K" suffix="+" label="Active Users" />
            <StatItem value="1M" suffix="+" label="Concepts Linked" />
            <StatItem value="500K" suffix="+" label="Notes Created" />
            <StatItem value="98" suffix="%" label="User Satisfaction" />
          </div>
        </motion.div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="relative z-10 py-20 px-4 mb-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center"
        >
          <div className="relative p-12 overflow-hidden" style={{ borderRadius: 'var(--radius-xl)' }}>
            <div className="absolute inset-0" style={{ background: 'var(--gradient-primary)', opacity: 0.12 }} />
            <div className="absolute inset-0 glass-strong" />
            <div className="relative z-10">
              <Sparkles size={32} className="text-violet-400 mx-auto mb-4" />
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Ready to Transform Your Learning?
              </h2>
              <p className="text-slate-400 max-w-md mx-auto mb-8">
                Start creating smart notes today. Your AI-powered knowledge graph awaits.
              </p>
              <Link href="/dashboard" className="btn-primary inline-flex items-center gap-2 text-base !px-10 !py-4">
                Get Started — It&apos;s Free
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="relative z-10 border-t border-white/5 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Brain size={20} className="text-violet-400" />
            <span className="font-semibold gradient-text">SmartNotes AI</span>
          </div>
          <p className="text-sm text-slate-500">© 2025 SmartNotes. Built with AI.</p>
        </div>
      </footer>
    </div>
  );
}
