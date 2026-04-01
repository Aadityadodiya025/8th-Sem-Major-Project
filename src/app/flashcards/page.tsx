'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layers, ChevronLeft, ChevronRight, RotateCcw, Sparkles,
  Brain, CheckCircle, XCircle,
} from 'lucide-react';
import { mockFlashcards } from '@/lib/mock-data';

function DifficultyBadge({ difficulty }: { difficulty: 'easy' | 'medium' | 'hard' }) {
  const styles = {
    easy:   { bg: 'rgba(16,185,129,0.12)', color: '#34d399', border: 'rgba(16,185,129,0.25)' },
    medium: { bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
    hard:   { bg: 'rgba(244,63,94,0.12)',  color: '#fb7185', border: 'rgba(244,63,94,0.25)' },
  };
  const s = styles[difficulty];
  return (
    <span className="text-xs px-2.5 py-1 rounded-full font-bold capitalize"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
      {difficulty}
    </span>
  );
}

export default function FlashcardsPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [direction, setDirection] = useState(0);
  const [results, setResults] = useState<Record<string, 'correct' | 'incorrect'>>({});

  const card = mockFlashcards[currentIndex];
  const total = mockFlashcards.length;

  const navigate = (dir: 'prev' | 'next') => {
    setFlipped(false);
    setDirection(dir === 'next' ? 1 : -1);
    setTimeout(() => {
      if (dir === 'next') setCurrentIndex((i) => (i + 1) % total);
      else setCurrentIndex((i) => (i - 1 + total) % total);
    }, 150);
  };

  const markResult = (result: 'correct' | 'incorrect') => {
    setResults((prev) => ({ ...prev, [card.id]: result }));
    navigate('next');
  };

  const correctCount = Object.values(results).filter((r) => r === 'correct').length;
  const incorrectCount = Object.values(results).filter((r) => r === 'incorrect').length;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-3" style={{ fontFamily: 'Outfit, sans-serif' }}>
            <div className="w-10 h-10 rounded-[14px] flex items-center justify-center"
              style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.2)' }}>
              <Layers size={20} className="text-amber-400" />
            </div>
            AI Flashcards
          </h1>
          <p className="text-sm text-slate-400 mt-0.5 ml-[52px]">AI-generated flashcards from your notes. Flip to reveal answers.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-sm">
            <Sparkles size={14} className="text-violet-400" />
            <span className="text-slate-400">AI Generated</span>
          </div>
          <button onClick={() => { setCurrentIndex(0); setFlipped(false); setResults({}); }}
            className="btn-ghost !py-2 !px-3 !rounded-xl text-sm flex items-center gap-1.5">
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </motion.div>

      {/* Progress */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-400">Card {currentIndex + 1} of {total}</span>
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1 text-emerald-400"><CheckCircle size={14} /> {correctCount}</span>
            <span className="flex items-center gap-1 text-rose-400"><XCircle size={14} /> {incorrectCount}</span>
          </div>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
          <div className="flex h-full gap-0.5">
            {mockFlashcards.map((f, i) => (
              <div key={f.id} className="h-full transition-all duration-300"
                style={{
                  width: `${100 / total}%`, borderRadius: '3px',
                  background: results[f.id] === 'correct' ? '#10b981'
                    : results[f.id] === 'incorrect' ? '#f43f5e'
                    : i === currentIndex ? 'linear-gradient(135deg, #8b5cf6, #00e5ff)' : 'rgba(255,255,255,0.05)',
                }} />
            ))}
          </div>
        </div>
      </motion.div>

      {/* Flashcard */}
      <div className="flex justify-center mb-8">
        <AnimatePresence mode="wait">
          <motion.div key={currentIndex} initial={{ opacity: 0, x: direction * 60 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * 60 }} transition={{ duration: 0.3 }} className="w-full max-w-2xl">
            <div className="flashcard-container cursor-pointer" onClick={() => setFlipped(!flipped)} style={{ height: '380px' }}>
              <div className={`flashcard-inner ${flipped ? 'flipped' : ''}`}>
                {/* Front */}
                <div className="flashcard-front page-card !p-8 flex flex-col" style={{ borderRadius: 'var(--r-xl)' }}>
                  <div className="absolute top-0 left-0 right-0 h-[2px] opacity-60"
                    style={{ background: 'linear-gradient(135deg, #8b5cf6, #00e5ff)' }} />
                  <div className="flex items-center justify-between mb-6 relative z-10">
                    <div className="flex items-center gap-2">
                      <Brain size={18} className="text-violet-400" />
                      <span className="text-sm text-slate-400 font-medium">{card.concept}</span>
                    </div>
                    <DifficultyBadge difficulty={card.difficulty} />
                  </div>
                  <div className="flex-1 flex items-center justify-center relative z-10">
                    <p className="text-xl sm:text-2xl font-bold text-white text-center leading-relaxed">{card.question}</p>
                  </div>
                  <div className="text-center relative z-10">
                    <span className="text-xs text-slate-600">Click to reveal answer</span>
                  </div>
                </div>
                {/* Back */}
                <div className="flashcard-back page-card !p-8 flex flex-col" style={{ borderRadius: 'var(--r-xl)' }}>
                  <div className="absolute top-0 left-0 right-0 h-[2px] opacity-60"
                    style={{ background: 'linear-gradient(135deg, #10b981, #34d399)' }} />
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="flex items-center gap-2">
                      <Sparkles size={18} className="text-emerald-400" />
                      <span className="text-sm text-emerald-400 font-medium">Answer</span>
                    </div>
                    <DifficultyBadge difficulty={card.difficulty} />
                  </div>
                  <div className="flex-1 flex items-center relative z-10">
                    <p className="text-base text-slate-300 leading-relaxed">{card.answer}</p>
                  </div>
                  <div className="text-center relative z-10"><span className="text-xs text-slate-600">Click to see question</span></div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <button onClick={() => navigate('prev')} className="btn-ghost !py-3 !px-6 !rounded-xl text-sm flex items-center gap-2">
          <ChevronLeft size={18} /> Previous
        </button>
        {flipped && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-3">
            <button onClick={() => markResult('incorrect')}
              className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all hover:scale-105"
              style={{ background: 'rgba(244,63,94,0.12)', color: '#fb7185', border: '1px solid rgba(244,63,94,0.25)' }}>
              <XCircle size={16} /> Didn&apos;t Know
            </button>
            <button onClick={() => markResult('correct')}
              className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all hover:scale-105"
              style={{ background: 'rgba(16,185,129,0.12)', color: '#34d399', border: '1px solid rgba(16,185,129,0.25)' }}>
              <CheckCircle size={16} /> Got It!
            </button>
          </motion.div>
        )}
        <button onClick={() => navigate('next')} className="btn-ghost !py-3 !px-6 !rounded-xl text-sm flex items-center gap-2">
          Next <ChevronRight size={18} />
        </button>
      </motion.div>
    </div>
  );
}
