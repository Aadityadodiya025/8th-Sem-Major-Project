'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { useRef, useEffect, useState } from 'react';
import {
  Brain, Sparkles, Network, Zap, BookOpen, BarChart3,
  ArrowRight, GitBranch, Lightbulb, Search, Star, Play,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';

/* ================================================================
   INTERACTIVE NEURAL NETWORK CANVAS
================================================================ */
interface NNNode {
  x: number; y: number;
  baseX: number; baseY: number;
  vx: number; vy: number;
  activation: number;
  targetActivation: number;
  layer: number;
  idx: number;
  size: number;
  hue: number;
}

interface Pulse {
  fromIdx: number; toIdx: number;
  t: number; speed: number; opacity: number; color: string;
}

function NeuralNetworkCard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const nodesRef = useRef<NNNode[]>([]);
  const edgesRef = useRef<[number, number][]>([]);
  const pulsesRef = useRef<Pulse[]>([]);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d')!;

    const resize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    resize();
    const W = canvas.width;
    const H = canvas.height;

    const layerSizes = [3, 5, 7, 5, 3];
    const nodes: NNNode[] = [];
    const layerHues = [270, 240, 200, 195, 185];
    layerSizes.forEach((count, li) => {
      const lx = (W / (layerSizes.length + 1)) * (li + 1);
      for (let i = 0; i < count; i++) {
        const ly = (H / (count + 1)) * (i + 1);
        nodes.push({
          x: lx, y: ly, baseX: lx, baseY: ly, vx: 0, vy: 0,
          activation: Math.random() * 0.3, targetActivation: 0.2,
          layer: li, idx: i,
          size: 7 + (count === 7 ? 0 : count === 5 ? 2 : 4),
          hue: layerHues[li],
        });
      }
    });

    const edges: [number, number][] = [];
    for (let a = 0; a < nodes.length; a++)
      for (let b = 0; b < nodes.length; b++)
        if (nodes[b].layer === nodes[a].layer + 1) edges.push([a, b]);

    nodesRef.current = nodes;
    edgesRef.current = edges;
    let lastPulseTime = 0;

    const animate = (ts: number) => {
      const t = ts * 0.001;
      ctx.clearRect(0, 0, W, H);
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      nodes.forEach((n) => {
        const dx = n.baseX - mx, dy = n.baseY - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130 && dist > 0.1) {
          const force = ((130 - dist) / 130) * 3.5;
          n.vx += (dx / dist) * force;
          n.vy += (dy / dist) * force;
        }
        n.vx += (n.baseX - n.x) * 0.1;
        n.vy += (n.baseY - n.y) * 0.1;
        n.vx *= 0.85; n.vy *= 0.85;
        n.x += n.vx; n.y += n.vy;
        const proximity = Math.max(0, 1 - dist / 130);
        const wave = 0.18 + 0.15 * Math.sin(t * 1.8 + n.layer * 1.2 + n.idx * 0.7);
        n.targetActivation = Math.max(wave, proximity * 0.9);
        n.activation += (n.targetActivation - n.activation) * 0.08;
      });

      if (t - lastPulseTime > 0.4 && edges.length > 0) {
        const ei = Math.floor(Math.random() * edges.length);
        const [fi, ti] = edges[ei];
        pulsesRef.current.push({
          fromIdx: fi, toIdx: ti, t: 0,
          speed: 0.6 + Math.random() * 0.5,
          opacity: 0.9 + Math.random() * 0.1,
          color: Math.random() > 0.5 ? '139,92,246' : '0,229,255',
        });
        lastPulseTime = t;
        if (pulsesRef.current.length > 18) pulsesRef.current.shift();
      }

      edges.forEach(([ai, bi]) => {
        const na = nodes[ai], nb = nodes[bi];
        const avgA = (na.activation + nb.activation) / 2;
        const grad = ctx.createLinearGradient(na.x, na.y, nb.x, nb.y);
        const alpha = 0.04 + avgA * 0.35;
        grad.addColorStop(0, `rgba(139,92,246,${alpha})`);
        grad.addColorStop(0.5, `rgba(100,160,255,${alpha * 0.8})`);
        grad.addColorStop(1, `rgba(0,229,255,${alpha})`);
        ctx.beginPath(); ctx.moveTo(na.x, na.y); ctx.lineTo(nb.x, nb.y);
        ctx.strokeStyle = grad; ctx.lineWidth = 0.8 + avgA * 1.8; ctx.stroke();
      });

      pulsesRef.current = pulsesRef.current.filter((p) => p.t <= 1);
      pulsesRef.current.forEach((p) => {
        p.t += p.speed * 0.016;
        const na = nodes[p.fromIdx], nb = nodes[p.toIdx];
        if (!na || !nb) return;
        const px = na.x + (nb.x - na.x) * p.t;
        const py = na.y + (nb.y - na.y) * p.t;
        const fade = p.t < 0.1 ? p.t * 10 : p.t > 0.85 ? (1 - p.t) / 0.15 : 1;
        const pGrad = ctx.createRadialGradient(px, py, 0, px, py, 10);
        pGrad.addColorStop(0, `rgba(${p.color},${0.9 * fade * p.opacity})`);
        pGrad.addColorStop(0.4, `rgba(${p.color},${0.4 * fade * p.opacity})`);
        pGrad.addColorStop(1, 'transparent');
        ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fillStyle = pGrad; ctx.fill();
        ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color},${fade * p.opacity})`; ctx.fill();
      });

      nodes.forEach((n) => {
        const a = n.activation;
        const r = n.size + a * 6;
        const halo = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 4);
        halo.addColorStop(0, `hsla(${n.hue},100%,70%,${a * 0.22})`);
        halo.addColorStop(1, 'transparent');
        ctx.beginPath(); ctx.arc(n.x, n.y, r * 4, 0, Math.PI * 2);
        ctx.fillStyle = halo; ctx.fill();
        const nodeGrad = ctx.createRadialGradient(n.x - r * 0.35, n.y - r * 0.35, 0, n.x, n.y, r);
        nodeGrad.addColorStop(0, `hsla(${n.hue - 20},100%,85%,${0.5 + a * 0.5})`);
        nodeGrad.addColorStop(0.6, `hsla(${n.hue},90%,55%,${0.35 + a * 0.4})`);
        nodeGrad.addColorStop(1, `hsla(${n.hue + 20},80%,35%,${0.2 + a * 0.3})`);
        ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fillStyle = nodeGrad; ctx.fill();
        ctx.strokeStyle = `hsla(${n.hue},100%,75%,${0.3 + a * 0.7})`;
        ctx.lineWidth = 1.5 + a; ctx.stroke();
        if (a > 0.5) {
          ctx.beginPath(); ctx.arc(n.x, n.y, 2, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${n.hue - 10},100%,95%,${(a - 0.5) * 2})`; ctx.fill();
        }
      });

      frameRef.current = requestAnimationFrame(animate);
    };

    frameRef.current = requestAnimationFrame(animate);

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onLeave = () => { mouseRef.current = { x: -1000, y: -1000 }; };
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseleave', onLeave);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frameRef.current);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div ref={containerRef} className="neural-card w-full h-full" style={{ minHeight: 440 }}>
      <div className="neural-card-header">
        <Brain size={14} className="text-violet-400" />
        <span>Live Neural Network</span>
        <div className="neural-status-dot" />
      </div>
      <canvas ref={canvasRef} className="neural-canvas" />
      <div className="neural-info-tag">
        <Zap size={11} className="text-cyan-400" />
        <span>Hover to interact</span>
      </div>
      <div className="absolute bottom-5 left-5 flex gap-3 z-10">
        {['Input', 'Hidden', 'Deep', 'Hidden', 'Output'].map((l, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <div className="h-px w-6" style={{ background: `hsl(${270 - i * 20},90%,65%)` }} />
            <span className="text-[9px] text-slate-600 font-mono">{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================
   ANIMATED BACKGROUND
================================================================ */
function Background() {
  const [dots, setDots] = useState<Array<{ id: number; x: number; delay: number; dur: number }>>([]);
  useEffect(() => {
    setDots(Array.from({ length: 50 }, (_, i) => ({
      id: i, x: Math.random() * 100, delay: Math.random() * 20, dur: 14 + Math.random() * 18,
    })));
  }, []);
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <div className="absolute -top-[30%] -left-[10%] w-[700px] h-[700px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.14) 0%, transparent 70%)', animation: 'meshRotate 28s ease-in-out infinite', filter: 'blur(40px)' }} />
      <div className="absolute -bottom-[20%] -right-[10%] w-[600px] h-[600px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(0,229,255,0.1) 0%, transparent 70%)', animation: 'meshRotate 34s ease-in-out infinite reverse', filter: 'blur(40px)' }} />
      <div className="absolute top-[30%] left-[40%] w-[500px] h-[500px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(217,70,239,0.06) 0%, transparent 70%)', animation: 'meshRotate 22s ease-in-out infinite', filter: 'blur(40px)' }} />
      {dots.map((d) => (
        <div key={d.id} className="particle"
          style={{ left: `${d.x}%`, animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s` }} />
      ))}
      <div className="grid-overlay" />
      <div className="stars-layer" />
    </div>
  );
}

/* ================================================================
   FEATURE CARD
================================================================ */
function FeatureCard({ icon: Icon, title, description, color, gradient, delay }: {
  icon: React.ElementType; title: string; description: string;
  color: string; gradient: string; delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay }}
      viewport={{ once: true }}
      className="feature-card group"
    >
      <div className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-80 transition-opacity duration-500"
        style={{ background: gradient }} />
      <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: `radial-gradient(circle, ${color}, transparent)`, filter: 'blur(40px)' }} />
      <div className="feature-icon-wrap" style={{ background: `${color}12`, border: `1px solid ${color}28` }}>
        <Icon size={24} style={{ color }} />
        <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
      </div>
      <h3 className="text-[17px] font-bold text-white mb-2 group-hover:text-violet-200 transition-colors">{title}</h3>
      <p className="text-sm text-slate-400 leading-relaxed">{description}</p>
    </motion.div>
  );
}

/* ================================================================
   STAT ITEM
================================================================ */
function StatItem({ value, suffix = '', label }: { value: string; suffix?: string; label: string }) {
  return (
    <div className="text-center group">
      <div className="flex items-end justify-center gap-0.5 mb-2">
        <span className="stat-number">{value}</span>
        <span className="stat-suffix">{suffix}</span>
      </div>
      <p className="text-sm font-medium text-slate-400 group-hover:text-slate-300 transition-colors">{label}</p>
    </div>
  );
}

/* ================================================================
   MAIN PAGE
================================================================ */
export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -60]);

  const features = [
    { icon: Brain, title: 'AI Concept Extraction', description: 'Upload any note and watch AI pull out every key concept, tagged by domain.', color: '#a855f7', gradient: 'linear-gradient(135deg,#7c3aed,#a855f7)' },
    { icon: Network, title: 'Knowledge Graph', description: 'See your ideas mapped as a living, interactive graph. Click any node to explore.', color: '#06b6d4', gradient: 'linear-gradient(135deg,#0891b2,#00e5ff)' },
    { icon: GitBranch, title: 'Semantic Linking', description: 'AI discovers why concepts are related and generates natural-language explanations.', color: '#10b981', gradient: 'linear-gradient(135deg,#059669,#34d399)' },
    { icon: Lightbulb, title: 'Smart Flashcards', description: 'AI-generated flashcards with spaced repetition that target your weakest areas.', color: '#f59e0b', gradient: 'linear-gradient(135deg,#d97706,#fbbf24)' },
    { icon: Search, title: 'Concept Search', description: 'Search by meaning, not just keywords. Find related ideas across every note.', color: '#3b82f6', gradient: 'linear-gradient(135deg,#2563eb,#60a5fa)' },
    { icon: BarChart3, title: 'Learning Analytics', description: 'Track mastery progress, spot knowledge gaps, and get AI learning paths.', color: '#d946ef', gradient: 'linear-gradient(135deg,#a21caf,#e879f9)' },
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <Background />
      <Navbar />

      {/* ===== HERO ===== */}
      <motion.section
        ref={heroRef}
        style={{ opacity: heroOpacity, y: heroY }}
        className="relative z-10 pt-28 pb-10 px-6 sm:px-10 lg:px-16 min-h-[100svh] flex items-center"
      >
        <div style={{ maxWidth: '1280px', marginLeft: 'auto', marginRight: 'auto', width: '100%' }}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            {/* LEFT */}
            <div className="text-center lg:text-left">
              <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }}
                className="hero-badge mb-8 w-fit mx-auto lg:mx-0">
                <Sparkles size={14} className="text-violet-400" />
                <span className="text-sm font-semibold gradient-text">Powered by Advanced AI</span>
                <Star size={12} className="text-amber-400 fill-amber-400" />
              </motion.div>

              <motion.h1 initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.25 }}
                className="text-5xl sm:text-6xl xl:text-7xl font-black leading-[1.05] tracking-tight mb-6"
                style={{ fontFamily: 'Outfit, sans-serif' }}>
                <span className="text-white">Turn Notes Into a</span><br />
                <span className="gradient-text">Living Knowledge</span><br />
                <span className="gradient-text-aurora">Graph</span>
              </motion.h1>

              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}
                className="text-lg text-slate-400 max-w-lg mx-auto lg:mx-0 mb-10 leading-relaxed">
                AI extracts concepts, finds hidden connections, and builds a beautiful
                interactive graph — so you learn smarter, not harder.
              </motion.p>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.55 }}
                className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-10">
                <Link href="/dashboard" className="btn-primary flex items-center gap-2.5 text-[15px] !px-8 !py-4 !rounded-2xl">
                  Get Started Free <ArrowRight size={18} />
                </Link>
                <Link href="/graph" className="btn-neon flex items-center gap-2.5 text-[15px] !px-8 !py-4 !rounded-2xl">
                  <Play size={16} className="fill-current" /> Live Demo
                </Link>
              </motion.div>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
                className="flex flex-wrap items-center justify-center lg:justify-start gap-5 text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Star size={13} className="text-amber-400 fill-amber-400" /> 4.9 / 5 Rating
                </span>
                <span className="w-px h-4 bg-slate-800" />
                <span>10 K+ Active Learners</span>
                <span className="w-px h-4 bg-slate-800" />
                <span className="text-emerald-500 font-medium">Free Forever</span>
              </motion.div>
            </div>

            {/* RIGHT — Neural Network */}
            <motion.div initial={{ opacity: 0, x: 40, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
              className="w-full" style={{ height: 460 }}>
              <NeuralNetworkCard />
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* ===== FEATURES ===== */}
      <section className="relative z-10 py-24 px-6 sm:px-10 lg:px-16">
        <div style={{ maxWidth: '1152px', marginLeft: 'auto', marginRight: 'auto' }}>
          <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} viewport={{ once: true }}
            className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-5 text-xs font-semibold uppercase tracking-widest"
              style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.25)', color: '#c084fc' }}>
              <Sparkles size={12} /> Everything you need
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4 leading-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Learn Smarter with <span className="gradient-text-cool">AI-Powered</span> Tools
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto text-lg">
              Every feature designed to transform how you understand and retain knowledge.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => <FeatureCard key={i} {...f} delay={i * 0.08} />)}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="relative z-10 py-24 px-6 sm:px-10 lg:px-16">
        <div style={{ maxWidth: '1024px', marginLeft: 'auto', marginRight: 'auto' }}>
          <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} viewport={{ once: true }}
            className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Three Steps to <span className="gradient-text-warm">Genius</span>
            </h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            <div className="hidden md:block absolute top-12 left-[16.5%] right-[16.5%] h-px"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.4), rgba(0,229,255,0.4), transparent)' }} />
            {[
              { step: '01', icon: BookOpen, title: 'Upload Your Notes', desc: 'Paste text, upload PDF, or write directly in the editor.', color: '#a855f7' },
              { step: '02', icon: Brain, title: 'AI Extracts Concepts', desc: 'Watch as AI identifies every key concept in real time.', color: '#00e5ff' },
              { step: '03', icon: Network, title: 'Explore Your Graph', desc: 'Navigate an interactive knowledge graph that grows with you.', color: '#d946ef' },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: i * 0.15 }} viewport={{ once: true }}
                className="page-card text-center group">
                <div className="absolute top-0 left-0 right-0 h-[2px] opacity-50"
                  style={{ background: `linear-gradient(90deg,transparent,${s.color},transparent)` }} />
                <div className="relative w-16 h-16 mx-auto mb-5">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto"
                    style={{ background: `${s.color}14`, border: `1px solid ${s.color}28` }}>
                    <s.icon size={26} style={{ color: s.color }} />
                  </div>
                  <span className="absolute -top-2 -right-2 text-xs font-black px-2 py-0.5 rounded-full"
                    style={{ background: `${s.color}20`, color: s.color, border: `1px solid ${s.color}40` }}>
                    {s.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{s.title}</h3>
                <p className="text-sm text-slate-400">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="relative z-10 py-20 px-6 sm:px-10 lg:px-16">
        <div style={{ maxWidth: '896px', marginLeft: 'auto', marginRight: 'auto' }}>
          <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} viewport={{ once: true }}
            className="glass-strong p-12 relative" style={{ borderRadius: 'var(--r-xl)' }}>
            <div className="absolute top-0 left-0 right-0 h-[2px]"
              style={{ background: 'linear-gradient(90deg,transparent,#8b5cf6,#00e5ff,#d946ef,transparent)', borderRadius: '24px 24px 0 0' }} />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
              <StatItem value="10K" suffix="+" label="Active Learners" />
              <StatItem value="1M" suffix="+" label="Concepts Linked" />
              <StatItem value="500K" suffix="+" label="Notes Created" />
              <StatItem value="98" suffix="%" label="Satisfaction" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="relative z-10 py-20 px-6 sm:px-10 lg:px-16 mb-10">
        <motion.div initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65 }} viewport={{ once: true }} style={{ maxWidth: '768px', marginLeft: 'auto', marginRight: 'auto' }}>
          <div className="cta-card p-2">
            <div className="cta-card-inner text-center px-8 py-14">
              <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                className="w-14 h-14 mx-auto mb-6 rounded-2xl flex items-center justify-center"
                style={{ background: 'var(--grad-primary)', boxShadow: '0 0 32px rgba(139,92,246,0.4), 0 0 64px rgba(0,229,255,0.15)' }}>
                <Sparkles size={26} className="text-white" />
              </motion.div>
              <h2 className="text-4xl md:text-5xl font-black text-white mb-4 leading-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
                Ready to Learn at <span className="gradient-text">Warp Speed?</span>
              </h2>
              <p className="text-slate-400 max-w-md mx-auto mb-9 text-lg">
                Your AI-powered knowledge graph is waiting. Start for free today.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/dashboard" className="btn-primary inline-flex items-center gap-2.5 text-[15px] !px-10 !py-4 !rounded-2xl">
                  Get Started — It&apos;s Free <ArrowRight size={18} />
                </Link>
                <Link href="/auth" className="btn-ghost inline-flex items-center gap-2 text-[15px] !px-8 !py-4 !rounded-2xl">Sign In</Link>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="relative z-10 border-t border-white/[0.04] py-10 px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4" style={{ maxWidth: '1152px', marginLeft: 'auto', marginRight: 'auto' }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--grad-primary)', boxShadow: '0 0 16px rgba(139,92,246,0.3)' }}>
              <Brain size={16} className="text-white" />
            </div>
            <span className="font-bold gradient-text text-[15px]">SmartNotes AI</span>
          </div>
          <div className="flex items-center gap-8 text-sm text-slate-500">
            <Link href="/auth" className="hover:text-slate-300 transition-colors">Sign In</Link>
            <Link href="/dashboard" className="hover:text-slate-300 transition-colors">Dashboard</Link>
            <Link href="/graph" className="hover:text-slate-300 transition-colors">Graph</Link>
          </div>
          <p className="text-sm text-slate-600">© 2025 SmartNotes AI</p>
        </div>
      </footer>
    </div>
  );
}