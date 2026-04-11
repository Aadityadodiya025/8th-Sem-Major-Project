'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Brain, Sparkles, Mail, Lock, User, Eye, EyeOff, ArrowRight, Globe2, GitFork } from 'lucide-react';
import Link from 'next/link';

function FloatingOrb({ color, size, x, y, delay }: { color: string; size: number; x: string; y: string; delay: number }) {
  return (
    <motion.div
      className="absolute rounded-full opacity-20"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        left: x,
        top: y,
      }}
      animate={{
        y: [0, -20, 0, 20, 0],
        x: [0, 10, -10, 5, 0],
        scale: [1, 1.1, 0.95, 1.05, 1],
      }}
      transition={{ duration: 10 + delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; delay: number; duration: number }>>([]);

  useEffect(() => {
    setParticles(Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 10,
      duration: 15 + Math.random() * 15,
    })));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isLogin) {
        // Login Request (OAuth2 expects form data for username/password)
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);

        const res = await fetch('http://localhost:8000/api/v1/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formData.toString()
        });

        if (!res.ok) throw new Error('Invalid email or password');

        const data = await res.json();
        localStorage.setItem('token', data.access_token);
        window.location.href = '/dashboard';
      } else {
        // Signup Request
        const res = await fetch('http://localhost:8000/api/v1/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, full_name: name })
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.detail || 'Signup failed');
        }

        // Auto-login after signup
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);
        const loginRes = await fetch('http://localhost:8000/api/v1/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formData.toString()
        });
        
        if (loginRes.ok) {
          const loginData = await loginRes.json();
          localStorage.setItem('token', loginData.access_token);
          window.location.href = '/dashboard';
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 z-0">
        <FloatingOrb color="#8b5cf6" size={400} x="-5%" y="10%" delay={0} />
        <FloatingOrb color="#06b6d4" size={350} x="70%" y="60%" delay={3} />
        <FloatingOrb color="#ec4899" size={300} x="40%" y="-10%" delay={5} />
        {particles.map((p) => (
          <div key={p.id} className="particle" style={{ left: `${p.x}%`, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s` }} />
        ))}
        <div className="absolute inset-0 opacity-[0.02]"
             style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
        {/* Dark overlay to dim the 3D cinematic canvas */}
        <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px] pointer-events-none" />
      </div>

      {/* Auth Card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="skeuo-panel !p-8 sm:!p-10 shadow-2xl flex flex-col gap-6" style={{ borderRadius: 'var(--radius-xl)' }}>
          {/* Logo & Title */}
          <div className="text-center flex flex-col items-center gap-2">
            <motion.div
              className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-2"
              style={{ background: 'var(--gradient-primary)' }}
              whileHover={{ scale: 1.1, rotate: 5 }}
            >
              <Brain size={28} className="text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold text-white leading-tight">
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="text-sm text-slate-400">
              {isLogin ? 'Sign in to access your knowledge graph' : 'Start building your AI-powered notes'}
            </p>
          </div>

          {/* Social Login */}
          <div className="grid grid-cols-2 gap-4">
            <button className="skeuo-button flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium text-slate-300 hover:text-white transition-all rounded-xl">
              <Globe2 size={18} />
              Google
            </button>
            <button className="skeuo-button flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium text-slate-300 hover:text-white transition-all rounded-xl">
              <GitFork size={18} />
              GitHub
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">or continue with email</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm py-2 px-3 rounded-lg text-center font-medium">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="relative">
                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={name}
                      required={!isLogin}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-12 block bg-slate-900/60 border border-white/10 rounded-xl px-12 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-violet-500/50 transition-all shadow-inner"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                required
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-12 block bg-slate-900/60 border border-white/10 rounded-xl px-12 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-violet-500/50 transition-all shadow-inner"
              />
            </div>

            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                required
                minLength={6}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-12 block bg-slate-900/60 border border-white/10 rounded-xl px-12 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-violet-500/50 transition-all shadow-inner"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {isLogin && (
              <div className="flex justify-end mt-1">
                <button type="button" className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
                  Forgot Password?
                </button>
              </div>
            )}

            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: isLoading ? 1 : 1.02 }}
              whileTap={{ scale: isLoading ? 1 : 0.98 }}
              className={`w-full skeuo-button flex items-center justify-center gap-2 h-12 !rounded-xl text-base font-bold shadow-lg mt-2 relative overflow-hidden transition-all ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-cyan-500 opacity-20 pointer-events-none" />
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {isLogin ? 'Sign In' : 'Create Account'}
                  <ArrowRight size={18} />
                </>
              )}
            </motion.button>
          </form>

          {/* Toggle */}
          <p className="text-center text-sm text-slate-400 mt-2">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="text-violet-400 hover:text-violet-300 font-medium transition-colors"
            >
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>

        {/* Bottom text */}
        <p className="text-center text-xs text-slate-600 mt-4">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </motion.div>
    </div>
  );
}
