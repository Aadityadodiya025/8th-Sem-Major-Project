'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Sparkles, Brain, Zap, Link2,
  ArrowRight, MessageSquare, BookOpen, Activity,
  ChevronRight, AlertCircle, Loader2, CheckCircle2,
  UploadCloud, Search, Send, X, FileUp, Languages, Hash, ScanLine,
  ChevronDown, ChevronUp, FlipHorizontal
} from 'lucide-react';
import { API_ENDPOINTS } from '@/lib/api-config';
import TipTapEditor from '@/components/TipTapEditor';
import AIEnhancerPanel from '@/components/AIEnhancerPanel';
import { marked } from 'marked';

// Configure marked for clean, safe output
marked.setOptions({ breaks: true, gfm: true });

// ─── Progress steps shown during analysis of large files ─────────────────────
const PROGRESS_STEPS = [
  { id: 'parsing',   label: 'Parsing document…',      icon: FileText },
  { id: 'analyzing', label: 'Running neural analysis…', icon: Brain },
  { id: 'indexing',  label: 'Indexing to vault…',      icon: Search },
  { id: 'done',      label: 'Analysis complete!',      icon: CheckCircle2 },
];

// ─── Convert Markdown string to safe HTML ────────────────────────────────────
function mdToHtml(text: string): string {
  if (!text) return '';
  try {
    return marked.parse(text) as string;
  } catch {
    return `<p>${text}</p>`;
  }
}

// ─── Flashcard flip component ─────────────────────────────────────────────────
function FlashcardItem({ card, index }: { card: any; index: number }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="relative cursor-pointer select-none"
      style={{ perspective: '1000px' }}
      onClick={() => setFlipped(f => !f)}
    >
      <div
        className="relative transition-transform duration-500"
        style={{ transformStyle: 'preserve-3d', transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
      >
        {/* Front */}
        <div
          className="p-3 rounded-xl bg-white/5 border border-white/10 backface-hidden"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="flex items-start gap-2">
            <span className="text-emerald-400 font-black text-xs mt-0.5 shrink-0">Q{index + 1}</span>
            <span className="text-xs text-slate-300 leading-relaxed">{card.front}</span>
          </div>
          <div className="flex items-center gap-1 mt-2 text-[10px] text-slate-500">
            <FlipHorizontal size={10} />
            <span>Tap to reveal</span>
          </div>
        </div>
        {/* Back */}
        <div
          className="absolute inset-0 p-3 rounded-xl bg-emerald-900/20 border border-emerald-500/30"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <div className="flex items-start gap-2">
            <span className="text-cyan-400 font-black text-xs mt-0.5 shrink-0">A{index + 1}</span>
            <span className="text-xs text-emerald-200 leading-relaxed">{card.back}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Analysis progress indicator ──────────────────────────────────────────────
function ProgressIndicator({ step }: { step: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex items-center gap-4 p-4 rounded-xl bg-violet-500/10 border border-violet-500/20"
    >
      <div className="flex flex-col gap-1.5 flex-1">
        {PROGRESS_STEPS.map((s, i) => {
          const Icon = s.icon;
          const isActive = i === step;
          const isDone = i < step;
          return (
            <div key={s.id} className={`flex items-center gap-2 text-xs transition-all ${isActive ? 'text-violet-300' : isDone ? 'text-emerald-400' : 'text-slate-600'}`}>
              {isDone ? <CheckCircle2 size={12} /> : isActive ? <Loader2 size={12} className="animate-spin" /> : <div className="w-3 h-3 rounded-full border border-current opacity-30" />}
              <span className={`font-medium ${isActive ? 'font-bold' : ''}`}>{s.label}</span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

// ─── Main Editor Page ─────────────────────────────────────────────────────────
export default function EditorPage() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [analysis, setAnalysis] = useState<any>(null);
  const [parsedMetadata, setParsedMetadata] = useState<any>(null);

  // Restore state from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('smartnotes_editor_draft');
      if (saved) {
        const data = JSON.parse(saved);
        if (data.title) setTitle(data.title);
        if (data.content) setContent(data.content);
        if (data.analysis) setAnalysis(data.analysis);
        if (data.parsedMetadata) setParsedMetadata(data.parsedMetadata);
      }
    } catch (e) {
      console.warn('Failed to restore draft from localStorage:', e);
    }
  }, []);

  // Save state to localStorage immediately when it changes
  useEffect(() => {
    if (title || content || analysis || parsedMetadata) {
      localStorage.setItem('smartnotes_editor_draft', JSON.stringify({
        title, content, analysis, parsedMetadata
      }));
    }
  }, [title, content, analysis, parsedMetadata]);

  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progressStep, setProgressStep] = useState(-1);
  const [error, setError] = useState('');

  // Flashcard display state
  const [showAllCards, setShowAllCards] = useState(false);
  const [expandSummary, setExpandSummary] = useState(false);

  // RAG Chat State
  const [chatQuery, setChatQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'ai'; text: string }>>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // Simulate progress steps while loading
  useEffect(() => {
    if (!isLoading && !isUploading) {
      setProgressStep(-1);
      return;
    }
    setProgressStep(0);
    const t1 = setTimeout(() => setProgressStep(1), 1500);
    const t2 = setTimeout(() => setProgressStep(2), isLoading ? 4000 : 3000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [isLoading, isUploading]);

  const handleAnalyze = async (textToAnalyze = content) => {
    const strippedText = new DOMParser().parseFromString(textToAnalyze, 'text/html').body.textContent || '';
    if (!strippedText.trim()) {
      setError('Please enter some text or upload a file to analyze.');
      return;
    }

    setIsLoading(true);
    setError('');
    setAnalysis(null);

    try {
      const res = await fetch(API_ENDPOINTS.NOTES.ANALYZE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content: strippedText })
      });

      if (!res.ok) throw new Error('Analysis failed. Please check if the backend is running.');

      const data = await res.json();
      setProgressStep(3);
      setTimeout(() => {
        setAnalysis(data);
        if (data.reconstructed_content) {
          setContent(mdToHtml(data.reconstructed_content));
        }
      }, 500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setTimeout(() => setIsLoading(false), 600);
    }
  };

  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    setError('');
    setAnalysis(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(API_ENDPOINTS.NOTES.UPLOAD, {
        method: 'POST',
        body: formData
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.detail || `File upload failed with status ${res.status}.`);
      }

      const data = await res.json();
      setProgressStep(3);
      setTimeout(() => {
        setAnalysis(data);
        setTitle(data.title || file.name);

        if (data.reconstructed_content) {
          setContent(mdToHtml(data.reconstructed_content));
        } else if (data.content) {
          setContent(`<p>${data.content.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br/>')}</p>`);
        }

        if (data.parsed_metadata) {
          setParsedMetadata(data.parsed_metadata);
        }
      }, 500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setTimeout(() => setIsUploading(false), 600);
    }
  };

  const handleChat = async () => {
    if (!chatQuery.trim() || !analysis?.note_id) return;

    const userMsg = chatQuery;
    setChatQuery('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsChatLoading(true);

    try {
      const res = await fetch(API_ENDPOINTS.VAULT.QUERY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note_id: analysis.note_id, question: userMsg })
      });

      const data = await res.json();
      setChatHistory(prev => [...prev, { role: 'ai', text: data.answer }]);
    } catch {
      setChatHistory(prev => [...prev, { role: 'ai', text: 'Sorry, I lost connection to the Neural Vault.' }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = () => setIsDragging(false);
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };

  const isProcessing = isLoading || isUploading;
  const flashcards = analysis?.flashcards ?? [];
  const visibleCards = showAllCards ? flashcards : flashcards.slice(0, 3);

  return (
    <div className="max-w-[1400px] mx-auto pb-20 px-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center skeuo-panel bg-violet-500/10 border-violet-500/20">
            <Brain size={24} className="text-violet-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">Neural Workspace</h1>
            <p className="text-sm text-slate-400">Transform raw thoughts and documents into structured knowledge.</p>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          {parsedMetadata && (
            <div className="flex items-center gap-4 px-4 py-2 bg-white/5 border border-white/10 rounded-xl mr-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400" title="Detected Language">
                <Languages size={14} className="text-cyan-400" />
                {parsedMetadata.language?.toUpperCase() ?? 'EN'}
              </div>
              <div className="w-px h-4 bg-white/10" />
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400" title="Word Count">
                <Hash size={14} className="text-emerald-400" />
                {parsedMetadata.word_count?.toLocaleString() ?? 0} words
              </div>
              {parsedMetadata.is_ocr && (
                <>
                  <div className="w-px h-4 bg-white/10" />
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400" title="Extracted via OCR">
                    <ScanLine size={14} />
                    OCR
                  </div>
                </>
              )}
            </div>
          )}

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="skeuo-button !py-3 !px-5 !rounded-lg flex items-center gap-2 text-sm font-bold shadow-lg transition-all text-slate-300 hover:text-white disabled:opacity-50"
          >
            <UploadCloud size={18} />
            {isUploading ? 'Uploading…' : 'Upload Doc'}
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
            className="hidden"
          />
          <button
            onClick={() => handleAnalyze()}
            disabled={isProcessing}
            className="skeuo-button btn-primary !py-3 !px-6 !rounded-lg flex items-center gap-2 text-sm font-bold shadow-lg transition-all disabled:opacity-50"
          >
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />}
            {isLoading ? 'Analyzing…' : 'Neural Scan'}
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Editor */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-12 xl:col-span-8 flex flex-col gap-6"
        >
          {/* Editor Panel */}
          <div
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={`skeuo-panel flex flex-col min-h-[600px] relative transition-all duration-300 ${isDragging ? 'ring-2 ring-cyan-500/50 bg-cyan-500/5' : ''}`}
          >
            {isDragging && (
              <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm rounded-3xl border-2 border-dashed border-cyan-500/50 pointer-events-none">
                <FileUp size={64} className="text-cyan-400 mb-4 animate-bounce" />
                <h3 className="text-xl font-bold text-white">Drop to Inject Knowledge</h3>
                <p className="text-slate-400 text-sm">PDF, DOCX, PPTX, TXT, MD, or Image</p>
              </div>
            )}

            <div className="p-6 pb-4 border-b border-white/5 flex items-center gap-4 bg-white/[0.01]">
              <input
                type="text"
                placeholder="Note Title…"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-transparent border-none text-2xl font-bold text-white placeholder:text-slate-600 focus:outline-none w-full"
              />
            </div>

            <TipTapEditor content={content} onChange={setContent} />
          </div>

          {/* Progress indicator */}
          <AnimatePresence>
            {isProcessing && progressStep >= 0 && (
              <ProgressIndicator step={progressStep} />
            )}
          </AnimatePresence>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium"
            >
              <AlertCircle size={18} />
              {error}
            </motion.div>
          )}

          {/* Analysis Results */}
          <AnimatePresence>
            {analysis && (
              <div className="flex flex-col gap-6">
                {/* Summary Card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="skeuo-panel p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles size={16} className="text-cyan-400" />
                      <h3 className="text-xs font-black text-white uppercase tracking-widest">Document Summary</h3>
                    </div>
                    {analysis.summary?.length > 300 && (
                      <button
                        onClick={() => setExpandSummary(v => !v)}
                        className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-white transition-colors"
                      >
                        {expandSummary ? <><ChevronUp size={12} /> Collapse</> : <><ChevronDown size={12} /> Expand</>}
                      </button>
                    )}
                  </div>
                  <div className={`text-sm text-slate-300 leading-relaxed border-l-2 border-cyan-500/50 pl-3 ${!expandSummary && analysis.summary?.length > 300 ? 'line-clamp-4' : ''}`}>
                    {analysis.summary}
                  </div>
                </motion.div>

                {/* Graph Nodes + Flashcards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Orbital Entities */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="skeuo-panel p-5"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Activity size={16} className="text-violet-400" />
                      <h3 className="text-xs font-black text-white uppercase tracking-widest">
                        Orbital Entities ({analysis.graph?.nodes?.length ?? 0})
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.graph?.nodes?.map((node: any) => (
                        <div key={node.id} className="px-2 py-1 rounded-lg bg-violet-500/10 border border-white/5 text-violet-300 text-[10px] font-bold flex items-center gap-1.5">
                          <div className="w-1 h-1 rounded-full bg-violet-400" />
                          {node.label}
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  {/* Stats mini-card */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="skeuo-panel p-5 flex flex-col justify-between"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Link2 size={16} className="text-emerald-400" />
                      <h3 className="text-xs font-black text-white uppercase tracking-widest">Analysis Stats</h3>
                    </div>
                    <div className="space-y-2">
                      {[
                        { label: 'Concept Nodes', value: analysis.graph?.nodes?.length ?? 0, color: 'text-violet-400' },
                        { label: 'Semantic Links', value: analysis.graph?.edges?.length ?? 0, color: 'text-cyan-400' },
                        { label: 'Flashcards', value: flashcards.length, color: 'text-emerald-400' },
                      ].map((stat) => (
                        <div key={stat.label} className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">{stat.label}</span>
                          <span className={`font-black text-base ${stat.color}`}>{stat.value}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-white/5">
                      <p className="text-[10px] text-slate-500">Note ID: <span className="font-mono text-slate-400">{analysis.note_id}</span></p>
                    </div>
                  </motion.div>
                </div>

                {/* Flashcards Section */}
                {flashcards.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="skeuo-panel p-5"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <BookOpen size={16} className="text-emerald-400" />
                        <h3 className="text-xs font-black text-white uppercase tracking-widest">
                          Auto-Flashcards ({flashcards.length})
                        </h3>
                      </div>
                      <span className="text-[10px] text-slate-500 italic">Tap a card to reveal the answer</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {visibleCards.map((card: any, idx: number) => (
                        <FlashcardItem key={card.id ?? idx} card={card} index={idx} />
                      ))}
                    </div>
                    {flashcards.length > 3 && (
                      <button
                        onClick={() => setShowAllCards(v => !v)}
                        className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-white/5 border border-white/5 hover:border-white/10 transition-all"
                      >
                        {showAllCards
                          ? <><ChevronUp size={14} /> Show fewer</>
                          : <><ChevronDown size={14} /> Show all {flashcards.length} flashcards</>}
                      </button>
                    )}
                  </motion.div>
                )}
              </div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Right Side: AI Enhancer & Vault Chat */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-12 xl:col-span-4 flex flex-col gap-6 xl:sticky xl:top-24 h-[calc(100vh-8rem)]"
        >
          {/* AI Enhancer Panel */}
          <div className="skeuo-panel flex-shrink flex-grow-0 max-h-[50%] flex flex-col">
            <AIEnhancerPanel currentContent={content} onApply={setContent} />
          </div>

          {/* Neural Vault Chat */}
          <div className="skeuo-panel flex flex-col flex-1 overflow-hidden">
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-2">
                <Search size={18} className="text-cyan-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Neural Vault</h3>
              </div>
              {analysis && (
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-[10px] text-cyan-400 font-bold uppercase tracking-tighter">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  Indexed
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
              {!analysis ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 opacity-40">
                  <UploadCloud size={40} className="mb-4 text-slate-500" />
                  <p className="text-sm text-slate-400">Run a Neural Scan to unlock Chat.</p>
                </div>
              ) : chatHistory.length === 0 ? (
                <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-400 leading-relaxed">
                  <p className="font-bold text-white mb-2 flex items-center gap-2">
                    <Sparkles size={14} className="text-cyan-400" /> Suggestion:
                  </p>
                  "Summarize the main arguments of this document."
                </div>
              ) : (
                chatHistory.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] p-3 rounded-2xl text-sm prose prose-invert prose-sm ${msg.role === 'user'
                        ? 'bg-violet-600 text-white rounded-tr-none !prose-p:text-white'
                        : 'bg-white/5 border border-white/10 text-slate-300 rounded-tl-none'
                      }`}
                    >
                      {msg.role === 'ai'
                        ? <div dangerouslySetInnerHTML={{ __html: mdToHtml(msg.text) }} />
                        : <p>{msg.text}</p>
                      }
                    </div>
                  </div>
                ))
              )}
              {isChatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/10 p-3 rounded-2xl rounded-tl-none">
                    <Loader2 size={16} className="animate-spin text-cyan-400" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-3 bg-white/[0.02] border-t border-white/5">
              <div className="relative">
                <input
                  type="text"
                  placeholder={analysis ? 'Ask anything…' : 'Index first…'}
                  disabled={!analysis || isChatLoading}
                  value={chatQuery}
                  onChange={(e) => setChatQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleChat()}
                  className="w-full bg-slate-900 border border-white/10 rounded-lg py-2.5 pl-3 pr-10 text-sm text-white focus:outline-none focus:ring-1 focus:ring-cyan-500/50 disabled:opacity-50"
                />
                <button
                  onClick={handleChat}
                  disabled={!analysis || isChatLoading || !chatQuery.trim()}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500 hover:text-white transition-colors disabled:opacity-20"
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
