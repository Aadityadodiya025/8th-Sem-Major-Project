import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Wand2, AlignLeft, HelpCircle, BookOpen, Check, X, Loader2, ChevronRight } from 'lucide-react';
import { API_ENDPOINTS } from '@/lib/api-config';
import { marked } from 'marked';

// Configure marked for clean output
marked.setOptions({ breaks: true, gfm: true });

function mdToHtml(text: string): string {
  if (!text) return '';
  try {
    return marked.parse(text) as string;
  } catch {
    return `<p>${text}</p>`;
  }
}

interface AIEnhancerPanelProps {
  currentContent: string;
  onApply: (newContent: string) => void;
}

type AIAction = 'improve' | 'summarize' | 'questions' | 'explain';

export default function AIEnhancerPanel({ currentContent, onApply }: AIEnhancerPanelProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [activeAction, setActiveAction] = useState<AIAction | null>(null);
  const [enhancedResult, setEnhancedResult] = useState<{ raw: string; html: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cleanHTML = (html: string) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || '';
  };

  const handleAction = async (action: AIAction, endpoint: string) => {
    const textContext = cleanHTML(currentContent).trim();
    if (!textContext) {
      setError('Editor is empty. Add some notes first!');
      return;
    }

    setIsLoading(true);
    setActiveAction(action);
    setError(null);
    setEnhancedResult(null);

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: textContext, action })
      });

      if (!res.ok) throw new Error('AI Engine failed to respond.');

      const data = await res.json();
      const raw = data.enhanced ?? '';
      
      if (data.is_stub && raw.includes('[AI enhancement failed:')) {
        throw new Error('AI backend encountered an error: Capacity or rate limits reached. Please try again.');
      }
      
      setEnhancedResult({ raw, html: mdToHtml(raw) });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const actions = [
    { id: 'improve',   label: 'Improve Notes',   icon: Wand2,       endpoint: API_ENDPOINTS.NOTES.ENHANCE,    color: 'text-violet-400' },
    { id: 'summarize', label: 'Summarize',        icon: AlignLeft,   endpoint: API_ENDPOINTS.NOTES.SUMMARIZE,  color: 'text-cyan-400' },
    { id: 'questions', label: 'Generate Quiz',    icon: HelpCircle,  endpoint: API_ENDPOINTS.NOTES.QUESTIONS,  color: 'text-emerald-400' },
    { id: 'explain',   label: 'Explain Concept',  icon: BookOpen,    endpoint: API_ENDPOINTS.NOTES.EXPLAIN,    color: 'text-amber-400' },
  ] as const;

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-white/5 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-violet-400" />
          <h3 className="text-sm font-black text-white uppercase tracking-widest">AI Enhancer</h3>
        </div>
      </div>

      {/* Action buttons */}
      <div className="p-4 space-y-2 flex-shrink-0">
        {actions.map((act) => {
          const Icon = act.icon;
          const isActive = activeAction === act.id && (isLoading || enhancedResult);
          return (
            <button
              key={act.id}
              onClick={() => handleAction(act.id, act.endpoint)}
              disabled={isLoading}
              className={`w-full flex items-center justify-between p-3 rounded-xl transition-all border ${
                isActive
                  ? 'bg-white/10 border-white/20'
                  : 'bg-white/[0.02] border-white/5 hover:bg-white/5 hover:border-white/10'
              } disabled:opacity-50`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-white/5 ${act.color}`}>
                  <Icon size={16} />
                </div>
                <span className="text-sm font-semibold text-slate-300">{act.label}</span>
              </div>
              {isLoading && activeAction === act.id
                ? <Loader2 size={16} className={`animate-spin ${act.color}`} />
                : <ChevronRight size={16} className="text-slate-600" />
              }
            </button>
          );
        })}
      </div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 pb-2"
          >
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400">
              {error}
            </div>
          </motion.div>
        )}

        {/* Result Preview */}
        {enhancedResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="flex-1 flex flex-col min-h-0 border-t border-white/5 bg-slate-950/50"
          >
            {/* Result header */}
            <div className="p-3 border-b border-white/5 flex items-center justify-between bg-violet-500/10 flex-shrink-0">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-300">
                AI Result
              </span>
              <button
                onClick={() => setEnhancedResult(null)}
                className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                title="Discard"
              >
                <X size={14} />
              </button>
            </div>

            {/* Result content — scrollable */}
            <div className="flex-1 overflow-y-auto p-4 scrollbar-hide min-h-0">
              <div
                className="prose prose-invert prose-sm text-slate-300 max-w-none
                  prose-p:my-1 prose-li:my-0.5 prose-headings:text-white
                  prose-strong:text-white prose-code:text-cyan-300
                  prose-blockquote:border-l-violet-500 prose-blockquote:text-slate-400"
                dangerouslySetInnerHTML={{ __html: enhancedResult.html }}
              />
            </div>

            {/* Apply button */}
            <div className="p-4 border-t border-white/5 bg-slate-900 flex-shrink-0">
              <button
                onClick={() => {
                  // Apply the rendered HTML to the TipTap editor
                  onApply(enhancedResult.html);
                  setEnhancedResult(null);
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold transition-colors shadow-lg shadow-violet-500/20"
              >
                <Check size={18} />
                Apply to Editor
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
