'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Bold, Italic, Code, List, ListOrdered, Quote,
  Sparkles, Brain, ChevronRight, Save, Zap, Link2,
} from 'lucide-react';
import { mockNotes, mockConcepts } from '@/lib/mock-data';
import { getCategoryColor } from '@/lib/utils';

const mockContent = `Neural networks are computing systems inspired by biological neural networks. They consist of layers of interconnected nodes (neurons) that process information.

Key concepts include:

• Backpropagation — the primary algorithm for training neural networks
• Activation Functions — determine the output of each neuron (ReLU, Sigmoid, etc.)
• Gradient Descent — optimization algorithm used to minimize loss functions
• Loss Functions — measure the difference between predicted and actual outputs

The relationship between backpropagation and gradient descent is fundamental: backpropagation computes the gradients, while gradient descent uses those gradients to update the network weights.

Deep learning extends neural networks by stacking many hidden layers, enabling hierarchical feature learning. Convolutional Neural Networks (CNNs) are a specialized form designed for image data.`;

const detectedConcepts = [
  { name: 'Neural Networks', confidence: 85, color: '#10b981' },
  { name: 'Backpropagation', confidence: 72, color: '#00e5ff' },
  { name: 'Gradient Descent', confidence: 90, color: '#d946ef' },
  { name: 'Transformers', confidence: 65, color: '#3b82f6' },
  { name: 'CNN', confidence: 78, color: '#f43f5e' },
  { name: 'Supervised Learning', confidence: 92, color: '#a855f7' },
];

const relatedConcepts = [
  'Activation Functions', 'Loss Functions', 'Word Embeddings',
  'Data Preprocessing', 'Deep Learning', 'Attention Mechanism',
];

export default function EditorPage() {
  const [content, setContent] = useState(mockContent);
  const note = mockNotes[0];

  const highlightConcepts = (text: string) => {
    const concepts = ['Neural networks', 'neural networks', 'Backpropagation', 'backpropagation',
      'Activation Functions', 'Gradient Descent', 'gradient descent', 'Loss Functions', 'loss functions',
      'Deep learning', 'Neural Networks', 'CNNs', 'backpropagation'];
    let result = text;
    concepts.forEach((concept) => {
      result = result.replace(
        new RegExp(`(${concept})`, 'g'),
        `<span class="concept-highlight">$1</span>`
      );
    });
    return result;
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] flex items-center justify-center"
            style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.2)' }}>
            <FileText size={20} className="text-violet-400" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>Note Editor</h1>
            <p className="text-xs text-slate-500">Write notes and watch AI extract concepts in real-time.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
            style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <Sparkles size={13} className="text-emerald-400" />
            <span className="text-xs font-semibold text-emerald-400">{detectedConcepts.length} concepts found</span>
          </div>
          <button className="btn-primary !py-2.5 !px-5 !rounded-xl flex items-center gap-1.5 text-sm">
            <Save size={15} /> Save
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Editor */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="lg:col-span-3 page-card !p-0">
          <div className="absolute top-0 left-0 right-0 h-[2px] opacity-50"
            style={{ background: 'linear-gradient(135deg, #8b5cf6, #00e5ff)' }} />
          {/* Toolbar */}
          <div className="flex items-center gap-0.5 px-4 py-2.5 border-b" style={{ borderColor: 'rgba(139,92,246,0.1)' }}>
            {[
              { label: 'H1', icon: null }, { label: 'H2', icon: null }, { label: 'H3', icon: null },
              { label: null, icon: Bold }, { label: null, icon: Italic }, { label: null, icon: Code },
              { label: null, icon: List }, { label: null, icon: ListOrdered }, { label: null, icon: Quote },
            ].map((btn, i) => (
              <button key={i} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-white hover:bg-white/[0.05] transition-all text-xs font-semibold">
                {btn.icon ? <btn.icon size={15} /> : btn.label}
              </button>
            ))}
          </div>
          {/* Content */}
          <div className="tiptap-editor p-0">
            <div className="ProseMirror px-6 py-5">
              <h1>Introduction to Neural Networks</h1>
              <div dangerouslySetInnerHTML={{ __html: highlightConcepts(content).replace(/\n/g, '<br/>') }} />
            </div>
          </div>
        </motion.div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Detected Concepts */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="page-card">
            <div className="absolute top-0 left-0 right-0 h-[2px] opacity-50"
              style={{ background: 'linear-gradient(135deg, #a855f7, #d946ef)' }} />
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={15} className="text-violet-400" />
              <h3 className="text-sm font-bold text-white">Detected Concepts</h3>
              <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded-lg"
                style={{ background: 'rgba(139,92,246,0.12)', color: '#c084fc' }}>{detectedConcepts.length}</span>
            </div>
            <div className="space-y-2">
              {detectedConcepts.map((c, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/[0.03] cursor-pointer transition-colors group">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c.color, boxShadow: `0 0 6px ${c.color}50` }} />
                  <span className="text-sm text-slate-300 flex-1 group-hover:text-white transition-colors">{c.name}</span>
                  <span className="text-xs font-bold" style={{ color: c.color }}>{c.confidence}%</span>
                  <ChevronRight size={12} className="text-slate-700 group-hover:text-white transition-colors" />
                </div>
              ))}
            </div>
          </motion.div>

          {/* Related Concepts */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            className="page-card">
            <div className="absolute top-0 left-0 right-0 h-[2px] opacity-50"
              style={{ background: 'linear-gradient(135deg, #00e5ff, #10b981)' }} />
            <div className="flex items-center gap-2 mb-3">
              <Link2 size={15} className="text-cyan-400" />
              <h3 className="text-sm font-bold text-white">Related Concepts</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {relatedConcepts.map((concept, i) => {
                const colors = ['#a855f7', '#00e5ff', '#d946ef', '#f59e0b', '#10b981', '#3b82f6'];
                const c = colors[i % colors.length];
                return (
                  <span key={i} className="text-xs px-2.5 py-1 rounded-lg cursor-pointer transition-all hover:scale-105"
                    style={{ background: `${c}12`, color: c, border: `1px solid ${c}25` }}>
                    {concept}
                  </span>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
