'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layers, ChevronLeft, ChevronRight, RotateCcw, Sparkles,
  Brain, CheckCircle, XCircle, Award, Calendar,
  Trophy, TrendingUp
} from 'lucide-react';
import { API_ENDPOINTS } from '@/lib/api-config';

export default function FlashcardsPage() {
  const [flashcards, setFlashcards] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [stats, setStats] = useState({ correct: 0, total: 0 });

  useEffect(() => {
    fetchDueCards();
  }, []);

  const fetchDueCards = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(API_ENDPOINTS.FLASHCARDS.DUE);
      const data = await res.json();
      setFlashcards(data);
      setStats({ correct: 0, total: data.length });
    } catch (err) {
      console.error('Failed to fetch due cards:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const submitReview = async (score: number) => {
    const card = flashcards[currentIndex];
    
    try {
      await fetch(API_ENDPOINTS.FLASHCARDS.REVIEW, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          card_id: card.id,
          note_id: card.note_id,
          score: score
        })
      });

      if (score >= 3) setStats(s => ({ ...s, correct: s.correct + 1 }));

      if (currentIndex < flashcards.length - 1) {
        setFlipped(false);
        setCurrentIndex(prev => prev + 1);
      } else {
        setSessionComplete(true);
      }
    } catch (err) {
      console.error('Review submission failed:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-amber-500/20 border-t-amber-400 rounded-full animate-spin" />
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Consulting Neural Vault...</p>
      </div>
    );
  }

  if (flashcards.length === 0 && !sessionComplete) {
    return (
      <div className="max-w-2xl mx-auto py-20 text-center">
        <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-emerald-400" />
        </div>
        <h2 className="text-3xl font-black text-white mb-4">Neural Deck Clear!</h2>
        <p className="text-slate-400 mb-8">All your current knowledge clusters are stable. No reviews due at this moment.</p>
        <button onClick={fetchDueCards} className="skeuo-button btn-primary px-8">Refresh Vault</button>
      </div>
    );
  }

  if (sessionComplete) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl mx-auto py-12 text-center">
        <div className="page-card !p-12 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-violet-500 via-cyan-400 to-emerald-400" />
          <Award size={64} className="text-amber-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(245,158,11,0.4)]" />
          <h2 className="text-4xl font-black text-white mb-2 tracking-tighter">Session Mastered</h2>
          <p className="text-slate-400 mb-10 italic">Your neural pathways have been significantly strengthened.</p>
          
          <div className="grid grid-cols-2 gap-4 mb-10">
            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
              <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">Knowledge Recalled</p>
              <p className="text-3xl font-black text-white">{stats.correct} / {stats.total}</p>
            </div>
            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/5">
              <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">Retention Gain</p>
              <p className="text-3xl font-black text-emerald-400">+{Math.round((stats.correct/stats.total) * 15)}%</p>
            </div>
          </div>

          <button onClick={fetchDueCards} className="w-full skeuo-button btn-primary !py-4 font-bold flex items-center justify-center gap-2">
            Finish Session <RotateCcw size={18} />
          </button>
        </div>
      </motion.div>
    );
  }

  const card = flashcards[currentIndex];

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
           <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-amber-500/10 border border-amber-500/20">
              <Calendar size={24} className="text-amber-400" />
           </div>
           <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Neural Review Session</h1>
              <p className="text-sm text-slate-400">Optimizing {flashcards.length - currentIndex} knowledge fragments.</p>
           </div>
        </div>
        <div className="hidden sm:flex items-center gap-6 px-6 py-3 rounded-2xl bg-white/[0.03] border border-white/5">
           <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-violet-400" />
              <span className="text-xs font-bold text-slate-300">SM-2 Algorithm Active</span>
           </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-10 px-2">
         <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Stability Progress</span>
            <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">{currentIndex} / {flashcards.length} Cards</span>
         </div>
         <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
            <motion.div 
               initial={{ width: 0 }}
               animate={{ width: `${(currentIndex / flashcards.length) * 100}%` }}
               className="h-full bg-gradient-to-r from-violet-500 to-cyan-400"
            />
         </div>
      </div>

      {/* Main Flashcard Container */}
      <div className="relative group perspective-1000 mb-12 flex justify-center">
        <motion.div
           key={currentIndex}
           initial={{ rotateY: -15, opacity: 0, x: 50 }}
           animate={{ rotateY: 0, opacity: 1, x: 0 }}
           transition={{ type: 'spring', damping: 15 }}
           className="w-full max-w-2xl h-[420px] relative preserve-3d transition-transform duration-700"
           style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)', transformStyle: 'preserve-3d' }}
           onClick={() => setFlipped(!flipped)}
        >
          {/* Front Side */}
          <div className="absolute inset-0 backface-hidden flex flex-col p-10 skeuo-panel-glow bg-slate-900 border-2 border-violet-500/20 rounded-[40px] shadow-2xl">
             <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20">
                   <Brain size={14} className="text-violet-400" />
                   <span className="text-[10px] font-black text-violet-300 uppercase tracking-widest">Cognitive Inquiry</span>
                </div>
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Source: {card.note_title}</div>
             </div>
             <div className="flex-1 flex items-center justify-center">
                <h3 className="text-3xl font-black text-white text-center leading-tight tracking-tight px-4">{card.front}</h3>
             </div>
             <div className="text-center mt-6">
                <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] animate-pulse">Touch to Decrypt Neural Data</span>
             </div>
          </div>

          {/* Back Side */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 flex flex-col p-10 skeuo-panel-glow bg-slate-900 border-2 border-emerald-500/20 rounded-[40px] shadow-2xl overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-10">
                <Sparkles size={120} className="text-emerald-500" />
             </div>
             <div className="flex items-center gap-2 mb-8 relative z-10">
                <div className="px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                   <CheckCircle size={14} className="text-emerald-400" />
                </div>
                <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Synthesized Intelligence</span>
             </div>
             <div className="flex-1 flex items-center justify-center relative z-10 px-4">
                <p className="text-xl font-medium text-slate-200 leading-relaxed text-center">{card.back}</p>
             </div>
             <div className="text-center mt-6 relative z-10">
                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">How well did you recall this?</span>
             </div>
          </div>
        </motion.div>
      </div>

      {/* Neural Rating Controls */}
      <div className="flex flex-col items-center gap-6">
         {!flipped ? (
            <button 
               onClick={() => setFlipped(true)}
               className="skeuo-button btn-primary px-12 !py-4 font-black uppercase tracking-widest text-sm flex items-center gap-3 group"
            >
               Reveal Neural Node <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
         ) : (
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-wrap items-center justify-center gap-3">
               {[
                 { score: 1, label: 'Forgot', color: 'rose' },
                 { score: 3, label: 'Hard', color: 'amber' },
                 { score: 4, label: 'Good', color: 'cyan' },
                 { score: 5, label: 'Perfect', color: 'emerald' },
               ].map((btn) => (
                  <button
                    key={btn.score}
                    onClick={() => submitReview(btn.score)}
                    className={`px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 border-b-4 border-black/20
                      ${btn.color === 'rose' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20' : ''}
                      ${btn.color === 'amber' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20' : ''}
                      ${btn.color === 'cyan' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/20' : ''}
                      ${btn.color === 'emerald' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20' : ''}
                    `}
                  >
                    {btn.label}
                  </button>
               ))}
            </motion.div>
         )}
         
         <div className="flex items-center gap-6 mt-4">
            <button 
               onClick={() => { if(currentIndex > 0) setCurrentIndex(c => c - 1); setFlipped(false); }}
               className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white transition-colors"
               disabled={currentIndex === 0}
            >
               Previous Node
            </button>
            <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
            <button 
               onClick={() => { if(currentIndex < flashcards.length - 1) setCurrentIndex(c => c + 1); setFlipped(false); }}
               className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white transition-colors"
               disabled={currentIndex === flashcards.length - 1}
            >
               Skip to Next
            </button>
         </div>
      </div>
    </div>
  );
}

