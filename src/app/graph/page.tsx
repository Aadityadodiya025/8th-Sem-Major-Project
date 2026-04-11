'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Network, Search, Filter, ZoomIn, X, Info, 
  ArrowRight, Brain, Sparkles, BookOpen, Activity,
  ChevronRight, ExternalLink
} from 'lucide-react';
import { API_ENDPOINTS } from '@/lib/api-config';

// Dynamically import Three.js components to avoid SSR issues
const ForceGraph3D = dynamic(() => import('react-force-graph-3d').then(mod => mod.default), { 
    ssr: false,
    loading: () => <div className="w-full h-full flex items-center justify-center text-slate-500 font-bold uppercase tracking-widest text-xs animate-pulse">Initializing 3D Engine...</div>
}) as any;

export default function GraphPage() {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [hoverNode, setHoverNode] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const fgRef = useRef<any>(null);

  useEffect(() => {
    const fetchGraph = async () => {
      try {
        const res = await fetch(API_ENDPOINTS.GRAPH.FULL);
        const data = await res.json();
        setGraphData(data);
      } catch (err) {
        console.error('Failed to fetch graph data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchGraph();
  }, []);

  const handleNodeClick = (node: any) => {
    // Aim camera at node
    const distance = 100;
    const distRatio = 1 + distance / Math.hypot(node.x, node.y, node.z);
    
    if (fgRef.current) {
        fgRef.current.cameraPosition(
            { x: node.x * distRatio, y: node.y * distRatio, z: node.z * distRatio }, // new pos
            node, // lookAt pos
            3000  // ms transition
        );
    }
    setSelectedNode(node);
  };

  return (
    <div className="relative w-full h-[calc(100vh-140px)] overflow-hidden rounded-3xl skeuo-panel" style={{ background: '#0a0a1a' }}>
      {/* Background Overlay */}
      <div className="absolute inset-0 pointer-events-none z-10" style={{ background: 'radial-gradient(ellipse at center, rgba(139,92,246,0.05) 0%, rgba(10,10,26,0.95) 70%, #0a0a1a 100%)' }} />

      {/* Header UI */}
      <div className="absolute top-6 left-6 z-20 flex flex-col gap-2">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-violet-500/10 border border-violet-500/20 backdrop-blur-md">
            <Network size={24} className="text-violet-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">Global Neural Map</h1>
            <p className="text-sm text-slate-400">Navigating {graphData.nodes.length} connected cognitive clusters.</p>
          </div>
        </motion.div>
      </div>

      {/* 3D Force Graph */}
      <div className="w-full h-full">
        {!isLoading && (
          <ForceGraph3D
            ref={fgRef}
            graphData={graphData}
            backgroundColor="#0a0a1a"
            nodeLabel="label"
            nodeRelSize={6}
            nodeVal={(node: any) => node.val || 1}
            nodeColor={(node: any) => 
                node === selectedNode ? '#00e5ff' : 
                node === hoverNode ? '#8b5cf6' : 
                'rgba(139, 92, 246, 0.6)'
            }
            nodeOpacity={0.9}
            linkColor={() => 'rgba(255,255,255,0.08)'}
            linkWidth={0.5}
            linkDirectionalParticles={2}
            linkDirectionalParticleSpeed={0.005}
            onNodeClick={handleNodeClick}
            onNodeHover={setHoverNode}
            showNavInfo={false}
          />
        )}
        
        {isLoading && (
          <div className="w-full h-full flex flex-col items-center justify-center gap-4">
             <div className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin" />
             <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Synthesizing Network...</p>
          </div>
        )}
      </div>

      {/* Node Inspector Drawer */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            className="absolute right-6 top-6 bottom-6 w-96 z-50 skeuo-panel p-0 flex flex-col overflow-hidden border-l-4 border-l-cyan-500"
          >
            <div className="p-6 bg-white/[0.03] border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-cyan-500/10 border border-cyan-500/20">
                  <Sparkles size={20} className="text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-white tracking-tight">{selectedNode.label}</h3>
              </div>
              <button 
                onClick={() => setSelectedNode(null)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-400"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Activity size={16} className="text-violet-400" />
                  <h4 className="text-xs font-black text-white uppercase tracking-widest">Neural Weight</h4>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-3 rounded-full bg-white/5 overflow-hidden border border-white/10">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(selectedNode.val * 20, 100)}%` }}
                      className="h-full bg-gradient-to-r from-violet-500 to-cyan-400"
                    />
                  </div>
                  <span className="text-sm font-bold text-cyan-400">{selectedNode.val} Points</span>
                </div>
              </section>

              <section>
                <div className="flex items-center gap-2 mb-4">
                   <BookOpen size={16} className="text-emerald-400" />
                   <h4 className="text-xs font-black text-white uppercase tracking-widest">Connected Source</h4>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 group cursor-pointer hover:border-cyan-500/30 transition-all">
                   <p className="text-xs text-slate-500 mb-1">Origin Note ID:</p>
                   <p className="text-sm font-bold text-slate-200 flex items-center justify-between">
                     {selectedNode.note_id}
                     <ExternalLink size={14} className="text-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                   </p>
                </div>
              </section>

              <section>
                <div className="flex items-center gap-2 mb-4">
                  <Info size={16} className="text-amber-400" />
                  <h4 className="text-xs font-black text-white uppercase tracking-widest">System Suggestion</h4>
                </div>
                <div className="text-sm text-slate-400 leading-relaxed italic">
                  "This concept is highly central to your vault. Consider creating more neural links to stabilize this semantic cluster."
                </div>
              </section>
            </div>

            <div className="p-6 bg-white/[0.02] border-t border-white/5">
                <button className="w-full skeuo-button btn-primary !py-3 font-bold flex items-center justify-center gap-2">
                    Open Linked Note <ArrowRight size={18} />
                </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legend / Overlay UI */}
      <div className="absolute bottom-6 left-6 z-20">
        <div className="flex items-center gap-6 px-6 py-3 skeuo-panel bg-slate-900/40 backdrop-blur-xl">
           <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#00e5ff]" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Selected Cluster</span>
           </div>
           <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-violet-400 shadow-[0_0_8px_#8b5cf6]" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Neural Pathway</span>
           </div>
           <div className="h-4 w-px bg-white/10" />
           <div className="text-[10px] font-medium text-slate-500 italic">
             Scroll to Zoom • Drag to Rotate • Click Node for Details
           </div>
        </div>
      </div>
    </div>
  );
}

