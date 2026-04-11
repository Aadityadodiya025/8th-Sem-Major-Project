'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Search, Compass, BookOpen, User, Hexagon, Maximize } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';

export default function LandingPage() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden text-white pointer-events-none">
      <div className="pointer-events-auto relative z-50">
        <Navbar />
      </div>

      {/* Floating HUD Container */}
      <div className="relative z-10 w-full h-screen pointer-events-none flex flex-col justify-between p-8 pt-28">
        
        {/* Top HUD Row */}
        <div className="flex justify-between items-start pointer-events-auto">
          {/* Main Search / Command Bar */}
          <motion.div 
            initial={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="skeuo-panel flex items-center p-2 rounded-xl w-[320px] backdrop-blur-2xl"
          >
            <div className="flex items-center justify-center w-8 h-8 opacity-50">
              <Search size={16} />
            </div>
            <input 
              type="text" 
              placeholder="Search knowledge space..."
              className="bg-transparent border-none outline-none text-sm w-full font-medium text-slate-200 placeholder:text-slate-500 font-sans"
            />
            <div className="px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/10 text-[10px] text-slate-400 font-mono">
              CTRL K
            </div>
          </motion.div>

          {/* User / Settings Controls */}
          <motion.div
            initial={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="skeuo-panel flex items-center gap-1 p-1 rounded-xl backdrop-blur-2xl shadow-lg"
          >
            <button className="skeuo-button w-10 h-10 flex items-center justify-center rounded-lg hover:text-cyan-400 group">
              <User size={16} className="transition-transform group-hover:scale-110" />
            </button>
            <div className="w-[1px] h-6 bg-white/10 mx-1"></div>
            <Link href="/dashboard" className="skeuo-button px-4 h-10 flex items-center justify-center rounded-lg text-sm text-cyan-300 font-semibold hover:text-cyan-200">
              Enter Workspace
            </Link>
          </motion.div>
        </div>

        {/* Middle Left Tools */}
        <motion.div 
          initial={{ opacity: 0, x: -30, filter: 'blur(10px)' }}
          animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-3 w-fit pointer-events-auto"
        >
          <button className="skeuo-panel w-12 h-12 rounded-xl flex items-center justify-center hover:bg-white/[0.05] transition-colors group cursor-pointer">
            <Compass size={20} className="text-slate-400 group-hover:text-blue-400" />
          </button>
          <button className="skeuo-panel w-12 h-12 rounded-xl flex items-center justify-center hover:bg-white/[0.05] transition-colors group cursor-pointer">
            <Hexagon size={20} className="text-slate-400 group-hover:text-violet-400" />
          </button>
          <button className="skeuo-panel w-12 h-12 rounded-xl flex items-center justify-center hover:bg-white/[0.05] transition-colors group cursor-pointer">
            <BookOpen size={20} className="text-slate-400 group-hover:text-amber-400" />
          </button>
        </motion.div>

        {/* Bottom HUD Row */}
        <div className="flex justify-between items-end pointer-events-auto">
          {/* Main Title/Logo HUD */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="skeuo-panel p-6 rounded-2xl w-[360px]"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 shadow-[0_0_20px_rgba(139,92,246,0.6)] flex items-center justify-center border border-white/20">
                <Hexagon size={20} className="text-white drop-shadow-md" />
              </div>
              <div>
                <h1 className="text-xl font-bold font-sans tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
                  SmartNotes AI
                </h1>
                <p className="text-[10px] text-cyan-400 font-mono tracking-widest uppercase opacity-80">
                  v3.1.4 / Core System
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed mb-6 font-medium">
              Initialize cognitive sequence. Autonomous concept mapping active.
              <br/><br/>
              Turn your unstructured thoughts into a navigable, living neural network.
            </p>
            <div className="flex gap-3">
              <Link href="/dashboard" className="skeuo-button flex-1 py-2 rounded-lg text-center text-sm font-bold text-white relative overflow-hidden group">
                <span className="relative z-10 flex items-center justify-center gap-2">
                  Initialize <Compass size={14} />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-cyan-600 opacity-60 group-hover:opacity-100 transition-opacity"></div>
              </Link>
            </div>
          </motion.div>

          {/* Additional info HUD */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex items-center gap-4 skeuo-panel px-4 py-3 rounded-xl"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,1)]"></div>
              <span className="text-xs text-slate-300 font-mono">SYSTEM ONLINE</span>
            </div>
            <div className="w-[1px] h-4 bg-white/10"></div>
            <button className="text-slate-400 hover:text-white transition-colors">
              <Maximize size={16} />
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}