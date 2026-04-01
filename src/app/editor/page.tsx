'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  Sparkles,
  Brain,
  Link2,
  Eye,
  FileText,
  ChevronRight,
  Zap,
  Save,
  MoreVertical,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import { mockConcepts } from '@/lib/mock-data';
import { getCategoryColor } from '@/lib/utils';

// ===== TOOLBAR BUTTON =====
function ToolbarBtn({ icon: Icon, label, active = false, onClick }: {
  icon: React.ElementType; label: string; active?: boolean; onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={`p-2 rounded-lg transition-all ${
        active ? 'bg-violet-500/20 text-violet-400' : 'text-slate-400 hover:bg-white/5 hover:text-white'
      }`}
    >
      <Icon size={16} />
    </button>
  );
}

// ===== AI STATUS INDICATOR =====
function AIStatusIndicator({ status }: { status: 'idle' | 'analyzing' | 'done' }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-center gap-2 px-3 py-1.5 rounded-full"
      style={{
        background: status === 'analyzing' ? 'rgba(139,92,246,0.1)' : status === 'done' ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.03)',
        border: `1px solid ${status === 'analyzing' ? 'rgba(139,92,246,0.2)' : status === 'done' ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.05)'}`,
      }}
    >
      {status === 'analyzing' ? (
        <>
          <div className="ai-thinking"><span /><span /><span /></div>
          <span className="text-xs text-violet-400">AI analyzing...</span>
        </>
      ) : status === 'done' ? (
        <>
          <Sparkles size={12} className="text-emerald-400" />
          <span className="text-xs text-emerald-400">5 concepts found</span>
        </>
      ) : (
        <>
          <Brain size={12} className="text-slate-500" />
          <span className="text-xs text-slate-500">AI Ready</span>
        </>
      )}
    </motion.div>
  );
}

// ===== CONCEPT SIDEBAR =====
function ConceptSidebar({ concepts, aiStatus }: { concepts: typeof mockConcepts; aiStatus: string }) {
  const [showRelated, setShowRelated] = useState<string | null>(null);
  const detected = concepts.slice(0, 6);
  const related = concepts.slice(6, 12);

  return (
    <div className="w-full lg:w-80 space-y-4">
      {/* Detected Concepts */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        className="glass p-4"
        style={{ borderRadius: 'var(--radius-xl)' }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-violet-400" />
            <h3 className="text-sm font-semibold text-white">Detected Concepts</h3>
          </div>
          <span className="text-xs text-slate-500 px-2 py-0.5 rounded-full bg-white/5">{detected.length}</span>
        </div>
        
        <AnimatePresence>
          <div className="space-y-1.5">
            {detected.map((concept, i) => (
              <motion.div
                key={concept.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.08 }}
                className="group"
              >
                <button
                  onClick={() => setShowRelated(showRelated === concept.id ? null : concept.id)}
                  className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/5 transition-all text-left"
                >
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: getCategoryColor(concept.category), boxShadow: `0 0 6px ${getCategoryColor(concept.category)}50` }} />
                  <span className="text-sm text-slate-300 group-hover:text-white transition-colors flex-1">{concept.name}</span>
                  <span className="text-xs text-slate-600">{concept.mastery}%</span>
                  <ChevronRight size={12} className={`text-slate-600 transition-transform ${showRelated === concept.id ? 'rotate-90' : ''}`} />
                </button>
                
                {showRelated === concept.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="ml-6 pl-3 border-l border-white/5 text-xs text-slate-500 space-y-1 py-1"
                  >
                    {concept.relatedConcepts.map((r, j) => (
                      <div key={j} className="flex items-center gap-1.5 py-0.5">
                        <Link2 size={10} className="text-violet-400" />
                        <span>{r}</span>
                      </div>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      </motion.div>

      {/* Related Concepts */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5 }}
        className="glass p-4"
        style={{ borderRadius: 'var(--radius-xl)' }}
      >
        <div className="flex items-center gap-2 mb-3">
          <Brain size={16} className="text-cyan-400" />
          <h3 className="text-sm font-semibold text-white">Related Concepts</h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {related.map((concept, i) => (
            <motion.span
              key={concept.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + i * 0.05 }}
              className="concept-highlight text-xs px-2 py-1 cursor-pointer"
            >
              {concept.name}
            </motion.span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// ===== MAIN EDITOR PAGE =====
export default function EditorPage() {
  const [content, setContent] = useState('');
  const [aiStatus, setAiStatus] = useState<'idle' | 'analyzing' | 'done'>('idle');
  const [noteTitle, setNoteTitle] = useState('');

  // Simulated AI analysis
  useEffect(() => {
    if (content.length > 20) {
      setAiStatus('analyzing');
      const timer = setTimeout(() => setAiStatus('done'), 2000);
      return () => clearTimeout(timer);
    } else {
      setAiStatus('idle');
    }
  }, [content]);

  // Sample content with concept highlights
  const sampleContent = `Neural networks are computing systems inspired by biological neural networks. They consist of layers of interconnected nodes (neurons) that process information.

Key concepts include:

• Backpropagation — the primary algorithm for training neural networks
• Activation Functions — determine the output of each neuron (ReLU, Sigmoid, etc.)
• Gradient Descent — optimization algorithm used to minimize loss functions
• Loss Functions — measure the difference between predicted and actual outputs

The relationship between backpropagation and gradient descent is fundamental: backpropagation computes the gradients, while gradient descent uses those gradients to update the network weights.

Deep learning extends neural networks by stacking many hidden layers, enabling hierarchical feature learning. Convolutional Neural Networks (CNNs) are a specialized form designed for image data.`;

  useEffect(() => {
    // Auto-fill sample content after mount
    const timer = setTimeout(() => {
      setNoteTitle('Introduction to Neural Networks');
      setContent(sampleContent);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // Render content with concept highlighting
  function renderHighlightedContent(text: string) {
    const concepts = ['Neural networks', 'neural networks', 'Backpropagation', 'backpropagation', 'Activation Functions', 'activation functions', 'Gradient Descent', 'gradient descent', 'Loss Functions', 'loss functions', 'Deep learning', 'deep learning', 'CNNs', 'Convolutional Neural Networks'];
    let parts: (string | { text: string; isConcept: boolean })[] = [text];

    concepts.forEach((concept) => {
      const newParts: (string | { text: string; isConcept: boolean })[] = [];
      parts.forEach((part) => {
        if (typeof part !== 'string') {
          newParts.push(part);
          return;
        }
        const regex = new RegExp(`(${concept.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        const splits = part.split(regex);
        splits.forEach((s) => {
          if (s.toLowerCase() === concept.toLowerCase()) {
            newParts.push({ text: s, isConcept: true });
          } else if (s) {
            newParts.push(s);
          }
        });
      });
      parts = newParts;
    });

    return parts.map((part, i) => {
      if (typeof part === 'string') return <span key={i}>{part}</span>;
      return <span key={i} className="concept-highlight">{part.text}</span>;
    });
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <Sidebar />

      <main className="lg:ml-[var(--sidebar-w)] transition-all duration-300 pt-20 px-4 sm:px-6 pb-10">
        <div className="max-w-full mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5"
          >
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <FileText size={24} className="text-cyan-400" />
                Note Editor
              </h1>
              <p className="text-sm text-slate-400 mt-0.5">Write notes and watch AI extract concepts in real-time.</p>
            </div>
            <div className="flex items-center gap-3">
              <AIStatusIndicator status={aiStatus} />
              <button className="btn-primary !py-2 !px-4 !rounded-xl text-sm flex items-center gap-1.5">
                <Save size={14} />
                Save
              </button>
            </div>
          </motion.div>

          {/* Editor + Sidebar */}
          <div className="flex flex-col lg:flex-row gap-5">
            {/* Editor Area */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex-1"
            >
              <div className="glass overflow-hidden" style={{ borderRadius: 'var(--radius-xl)' }}>
                {/* Toolbar */}
                <div className="flex items-center gap-0.5 p-2 border-b border-white/5 flex-wrap">
                  <ToolbarBtn icon={Heading1} label="Heading 1" />
                  <ToolbarBtn icon={Heading2} label="Heading 2" />
                  <ToolbarBtn icon={Heading3} label="Heading 3" />
                  <div className="w-px h-5 bg-white/10 mx-1" />
                  <ToolbarBtn icon={Bold} label="Bold" />
                  <ToolbarBtn icon={Italic} label="Italic" />
                  <ToolbarBtn icon={Code} label="Code" />
                  <div className="w-px h-5 bg-white/10 mx-1" />
                  <ToolbarBtn icon={List} label="Bullet List" />
                  <ToolbarBtn icon={ListOrdered} label="Ordered List" />
                  <ToolbarBtn icon={Quote} label="Blockquote" />
                  <div className="flex-1" />
                  <button className="p-2 rounded-lg text-slate-400 hover:bg-white/5 hover:text-white transition-all">
                    <MoreVertical size={16} />
                  </button>
                </div>

                {/* Title */}
                <div className="px-6 pt-5">
                  <input
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder="Untitled Note"
                    className="w-full text-3xl font-bold text-white bg-transparent border-none outline-none placeholder:text-slate-700"
                  />
                </div>

                {/* Content with highlights */}
                <div className="tiptap-editor">
                  <div className="ProseMirror px-6 pb-6 pt-4 min-h-[500px]">
                    <div className="text-base leading-[1.8] text-slate-300 whitespace-pre-wrap">
                      {content ? renderHighlightedContent(content) : (
                        <span className="text-slate-600">Start typing your notes... AI will automatically detect concepts.</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Concept Sidebar */}
            <ConceptSidebar concepts={mockConcepts} aiStatus={aiStatus} />
          </div>
        </div>
      </main>
    </div>
  );
}
