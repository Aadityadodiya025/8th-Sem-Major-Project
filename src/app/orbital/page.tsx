'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Orbit, Brain, ChevronLeft, ChevronRight, Sparkles, Info, Zap } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import { mockConcepts } from '@/lib/mock-data';
import { getCategoryColor, getMasteryLevel } from '@/lib/utils';

interface OrbitalConcept {
  id: string;
  name: string;
  category: string;
  mastery: number;
  orbitRadius: number;
  orbitSpeed: number;
  startAngle: number;
  size: number;
}

export default function OrbitalPage() {
  const [centralConcept, setCentralConcept] = useState(mockConcepts[0]);
  const [orbitalConcepts, setOrbitalConcepts] = useState<OrbitalConcept[]>([]);
  const [selectedOrbital, setSelectedOrbital] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const related = mockConcepts.filter(c => c.id !== centralConcept.id);
    const orbitals: OrbitalConcept[] = related.slice(0, 12).map((concept, i) => {
      const ring = i < 4 ? 0 : i < 8 ? 1 : 2;
      const radiusBase = [140, 230, 310];
      const speedBase = [28, 38, 50];
      const itemsInRing = ring === 0 ? 4 : 4;
      const posInRing = ring === 0 ? i : ring === 1 ? i - 4 : i - 8;
      return {
        id: concept.id,
        name: concept.name,
        category: concept.category,
        mastery: concept.mastery,
        orbitRadius: radiusBase[ring] + (Math.random() * 20 - 10),
        orbitSpeed: speedBase[ring] + (Math.random() * 10 - 5),
        startAngle: (360 / itemsInRing) * posInRing + (Math.random() * 15),
        size: 40 + concept.mastery * 0.2,
      };
    });
    setOrbitalConcepts(orbitals);
  }, [centralConcept]);

  const handleOrbitalClick = (concept: OrbitalConcept) => {
    if (selectedOrbital === concept.id) {
      // Make it the center
      const newCenter = mockConcepts.find(c => c.id === concept.id);
      if (newCenter) {
        setCentralConcept(newCenter);
        setSelectedOrbital(null);
      }
    } else {
      setSelectedOrbital(concept.id);
    }
  };

  const conceptList = mockConcepts.slice(0, 8);
  const currentIndex = conceptList.findIndex(c => c.id === centralConcept.id);

  const navigate = (dir: 'prev' | 'next') => {
    const newIndex = dir === 'prev'
      ? (currentIndex - 1 + conceptList.length) % conceptList.length
      : (currentIndex + 1) % conceptList.length;
    setCentralConcept(conceptList[newIndex]);
    setSelectedOrbital(null);
  };

  const selectedConceptData = selectedOrbital ? mockConcepts.find(c => c.id === selectedOrbital) : null;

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
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6"
          >
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Orbit size={24} className="text-pink-400" />
                Orbital Concept Map
              </h1>
              <p className="text-sm text-slate-400 mt-0.5">Explore concepts orbiting around a central idea. Click to re-center.</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('prev')} className="btn-ghost !py-2 !px-3 !rounded-xl">
                <ChevronLeft size={18} />
              </button>
              <button onClick={() => navigate('next')} className="btn-ghost !py-2 !px-3 !rounded-xl">
                <ChevronRight size={18} />
              </button>
              <button
                onClick={() => setIsPaused(!isPaused)}
                className={`btn-ghost !py-2 !px-4 !rounded-xl text-sm ${isPaused ? 'text-amber-400 border-amber-400/30' : ''}`}
              >
                {isPaused ? 'Resume' : 'Pause'}
              </button>
            </div>
          </motion.div>

          {/* Orbital Canvas */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass relative overflow-hidden flex items-center justify-center"
                style={{ borderRadius: 'var(--radius-xl)', height: 'calc(100vh - 200px)', minHeight: '500px' }}
              >
                {/* Orbit Rings */}
                {[140, 230, 310].map((radius, i) => (
                  <div
                    key={i}
                    className="absolute rounded-full"
                    style={{
                      width: radius * 2,
                      height: radius * 2,
                      border: `1px solid rgba(139, 92, 246, ${0.08 - i * 0.015})`,
                    }}
                  />
                ))}

                {/* Central Node */}
                <motion.div
                  key={centralConcept.id}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', bounce: 0.4 }}
                  className="absolute z-20 flex flex-col items-center cursor-pointer"
                  onClick={() => setSelectedOrbital(null)}
                >
                  <div
                    className="rounded-full flex items-center justify-center"
                    style={{
                      width: 80,
                      height: 80,
                      background: `radial-gradient(circle at 30% 30%, ${getCategoryColor(centralConcept.category)}50, ${getCategoryColor(centralConcept.category)}20)`,
                      border: `3px solid ${getCategoryColor(centralConcept.category)}`,
                      boxShadow: `0 0 30px ${getCategoryColor(centralConcept.category)}40, 0 0 60px ${getCategoryColor(centralConcept.category)}15`,
                    }}
                  >
                    <Brain size={28} style={{ color: getCategoryColor(centralConcept.category) }} />
                  </div>
                  <span className="mt-2 text-sm font-semibold text-white text-center max-w-[120px]">{centralConcept.name}</span>
                  <span className="text-xs text-slate-500">{centralConcept.mastery}% mastery</span>
                </motion.div>

                {/* Orbital Nodes */}
                {orbitalConcepts.map((concept, i) => {
                  const color = getCategoryColor(concept.category);
                  const isSelected = selectedOrbital === concept.id;
                  return (
                    <motion.div
                      key={concept.id}
                      className="absolute z-10 flex flex-col items-center cursor-pointer"
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 + i * 0.06, type: 'spring' }}
                      style={{
                        animation: isPaused ? 'none' : `orbit ${concept.orbitSpeed}s linear infinite`,
                        ['--orbit-radius' as string]: `${concept.orbitRadius}px`,
                        animationDelay: `${-(concept.startAngle / 360) * concept.orbitSpeed}s`,
                      }}
                      onClick={() => handleOrbitalClick(concept)}
                    >
                      <motion.div
                        className="rounded-full flex items-center justify-center transition-all"
                        whileHover={{ scale: 1.3 }}
                        style={{
                          width: concept.size,
                          height: concept.size,
                          background: `radial-gradient(circle at 30% 30%, ${color}40, ${color}15)`,
                          border: `2px solid ${color}${isSelected ? 'cc' : '55'}`,
                          boxShadow: isSelected ? `0 0 25px ${color}50` : `0 0 10px ${color}15`,
                        }}
                      >
                        <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                      </motion.div>
                      <span className={`mt-1 text-xs text-center max-w-[80px] leading-tight ${isSelected ? 'text-white font-medium' : 'text-slate-500'}`}>
                        {concept.name}
                      </span>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>

            {/* Info Sidebar */}
            <div className="space-y-4">
              {/* Central Info */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass p-4"
                style={{ borderRadius: 'var(--radius-xl)' }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <Zap size={16} className="text-violet-400" />
                  <h3 className="text-sm font-semibold text-white">Central Concept</h3>
                </div>
                <div className="text-lg font-bold gradient-text mb-1">{centralConcept.name}</div>
                <p className="text-xs text-slate-400 mb-3">{centralConcept.description}</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Mastery</span>
                    <span style={{ color: getMasteryLevel(centralConcept.mastery).color }}>{centralConcept.mastery}%</span>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <div className="h-full rounded-full" style={{ width: `${centralConcept.mastery}%`, background: 'var(--gradient-primary)' }} />
                  </div>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>{centralConcept.noteCount} notes</span>
                    <span>{centralConcept.relatedConcepts.length} connections</span>
                  </div>
                </div>
              </motion.div>

              {/* Selected Orbital Info */}
              <AnimatePresence>
                {selectedConceptData && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="glass p-4"
                    style={{ borderRadius: 'var(--radius-xl)' }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Info size={16} className="text-cyan-400" />
                      <h3 className="text-sm font-semibold text-white">Selected</h3>
                    </div>
                    <div className="text-base font-bold text-white mb-1">{selectedConceptData.name}</div>
                    <p className="text-xs text-slate-400 mb-3">{selectedConceptData.description}</p>
                    <button
                      onClick={() => {
                        setCentralConcept(selectedConceptData);
                        setSelectedOrbital(null);
                      }}
                      className="btn-primary w-full !py-2 text-sm !rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <Orbit size={14} />
                      Make Center
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Quick Select */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="glass p-4"
                style={{ borderRadius: 'var(--radius-xl)' }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles size={16} className="text-amber-400" />
                  <h3 className="text-sm font-semibold text-white">Quick Select</h3>
                </div>
                <div className="space-y-1">
                  {conceptList.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => { setCentralConcept(c); setSelectedOrbital(null); }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                        c.id === centralConcept.id
                          ? 'bg-violet-500/15 text-white'
                          : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: getCategoryColor(c.category) }} />
                        {c.name}
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
