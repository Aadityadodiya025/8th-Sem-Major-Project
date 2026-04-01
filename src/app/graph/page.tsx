'use client';

import { useCallback, useState, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeTypes,
  type EdgeTypes,
  Position,
  Handle,
  BaseEdge,
  getStraightPath,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Info, Sparkles, Lightbulb, ArrowRight, ZoomIn, Filter, Search, Network } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import { mockGraphNodes, mockGraphEdges, CATEGORIES } from '@/lib/mock-data';
import { getCategoryColor } from '@/lib/utils';

// ===== CUSTOM NODE =====
function ConceptNode({ data, selected }: { data: { label: string; category: string; size: number; highlighted: boolean; dimmed: boolean }; selected: boolean }) {
  const color = getCategoryColor(data.category);
  const size = data.size || 40;
  const isHighlighted = data.highlighted;
  const isDimmed = data.dimmed;

  return (
    <div className="relative group" style={{ opacity: isDimmed ? 0.2 : 1, transition: 'opacity 0.4s ease' }}>
      <Handle type="target" position={Position.Top} className="!bg-transparent !border-0 !w-3 !h-3" />
      <Handle type="source" position={Position.Bottom} className="!bg-transparent !border-0 !w-3 !h-3" />

      {/* Outer glow */}
      {(isHighlighted || selected) && (
        <motion.div
          className="absolute rounded-full"
          style={{
            width: size + 24,
            height: size + 24,
            left: -(12),
            top: -(12),
            background: color,
            opacity: 0.15,
            filter: 'blur(12px)',
          }}
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
      )}

      {/* Node circle */}
      <motion.div
        className="rounded-full flex items-center justify-center cursor-pointer transition-transform"
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle at 30% 30%, ${color}40, ${color}18)`,
          border: `2px solid ${color}${isHighlighted || selected ? 'cc' : '55'}`,
          boxShadow: isHighlighted || selected ? `0 0 20px ${color}50, 0 0 40px ${color}20` : `0 0 10px ${color}15`,
        }}
        whileHover={{ scale: 1.15 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', bounce: 0.5 }}
      >
        <div
          className="w-2 h-2 rounded-full"
          style={{ background: color, boxShadow: `0 0 6px ${color}` }}
        />
      </motion.div>

      {/* Label */}
      <div
        className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-center mt-2 pointer-events-none"
        style={{ top: size }}
      >
        <span
          className="text-xs font-medium px-2 py-0.5 rounded-full"
          style={{
            color: isHighlighted || selected ? '#fff' : '#94a3b8',
            background: isHighlighted || selected ? `${color}20` : 'transparent',
          }}
        >
          {data.label}
        </span>
      </div>
    </div>
  );
}

// ===== CUSTOM EDGE =====
function ConceptEdge({ id, sourceX, sourceY, targetX, targetY, data, style }: {
  id: string; sourceX: number; sourceY: number; targetX: number; targetY: number;
  data?: { label?: string; explanation?: string; highlighted?: boolean; strength?: number };
  style?: React.CSSProperties;
}) {
  const [edgePath] = getStraightPath({ sourceX, sourceY, targetX, targetY });
  const isHighlighted = data?.highlighted;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          ...style,
          stroke: isHighlighted ? '#8b5cf6' : 'rgba(139, 92, 246, 0.15)',
          strokeWidth: isHighlighted ? 2.5 : 1,
          filter: isHighlighted ? 'drop-shadow(0 0 4px rgba(139,92,246,0.5))' : undefined,
          transition: 'stroke 0.4s, stroke-width 0.4s, filter 0.4s',
        }}
      />
      {isHighlighted && data?.label && (
        <text>
          <textPath
            href={`#${id}`}
            startOffset="50%"
            textAnchor="middle"
            style={{ fontSize: '10px', fill: '#a78bfa', fontFamily: 'Inter, sans-serif' }}
          >
            {data.label}
          </textPath>
        </text>
      )}
    </>
  );
}

const nodeTypes: NodeTypes = { concept: ConceptNode };
const edgeTypes: EdgeTypes = { concept: ConceptEdge };

// ===== EXPLANATION MODAL =====
function EdgeModal({ edge, onClose }: { edge: typeof mockGraphEdges[0] | null; onClose: () => void }) {
  if (!edge) return null;
  const sourceNode = mockGraphNodes.find(n => n.id === edge.source);
  const targetNode = mockGraphNodes.find(n => n.id === edge.target);
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="glass-strong relative z-10 w-full max-w-md p-6"
          style={{ borderRadius: 'var(--radius-xl)' }}
          onClick={(e) => e.stopPropagation()}
        >
          <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors">
            <X size={18} />
          </button>
          
          <div className="flex items-center gap-2 mb-4">
            <Info size={18} className="text-violet-400" />
            <h3 className="text-lg font-bold text-white">Why These Are Related</h3>
          </div>

          <div className="flex items-center gap-3 mb-4 p-3 glass-subtle" style={{ borderRadius: 'var(--radius-md)' }}>
            <div className="px-3 py-1.5 rounded-lg text-sm font-medium"
                 style={{ background: getCategoryColor(sourceNode?.category || '') + '20', color: getCategoryColor(sourceNode?.category || '') }}>
              {sourceNode?.label}
            </div>
            <ArrowRight size={16} className="text-slate-500" />
            <div className="px-3 py-1.5 rounded-lg text-sm font-medium"
                 style={{ background: getCategoryColor(targetNode?.category || '') + '20', color: getCategoryColor(targetNode?.category || '') }}>
              {targetNode?.label}
            </div>
          </div>

          <div className="mb-4">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Relationship</span>
            <span className="ml-2 text-sm text-violet-300 font-medium">{edge.label}</span>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed mb-4">{edge.explanation}</p>

          <div className="flex items-center gap-2">
            <div className="text-xs text-slate-500">Connection Strength:</div>
            <div className="flex-1 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
              <div className="h-full rounded-full" style={{ width: `${edge.strength * 100}%`, background: 'var(--gradient-primary)' }} />
            </div>
            <span className="text-xs text-violet-400 font-medium">{Math.round(edge.strength * 100)}%</span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ===== CONCEPT GAP PANEL =====
function ConceptGapPanel() {
  const gaps = [
    { name: 'Regularization', related: ['Neural Networks', 'Loss Functions'], reason: 'Prevents overfitting in your ML models' },
    { name: 'RNN', related: ['Neural Networks', 'Deep Learning'], reason: 'Sequential data processing architecture' },
    { name: 'GANs', related: ['Neural Networks', 'Deep Learning'], reason: 'Generative modeling technique' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="glass p-4"
      style={{ borderRadius: 'var(--radius-xl)' }}
    >
      <div className="flex items-center gap-2 mb-3">
        <Lightbulb size={16} className="text-amber-400" />
        <h3 className="text-sm font-semibold text-white">Suggested Concepts</h3>
      </div>
      <div className="space-y-2.5">
        {gaps.map((gap, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }}
            className="glass-subtle p-3 cursor-pointer hover:bg-white/5 transition-colors"
            style={{ borderRadius: 'var(--radius-md)' }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={12} className="text-violet-400" />
              <span className="text-sm font-medium text-white">{gap.name}</span>
            </div>
            <p className="text-xs text-slate-500 mb-1.5">{gap.reason}</p>
            <div className="flex gap-1 flex-wrap">
              {gap.related.map((r, j) => (
                <span key={j} className="text-xs px-1.5 py-0.5 rounded-md" style={{ background: 'rgba(139,92,246,0.1)', color: '#a78bfa' }}>
                  {r}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ===== GRAPH LEGEND =====
function GraphLegend() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="glass-subtle p-3 flex flex-wrap gap-3"
      style={{ borderRadius: 'var(--radius-md)' }}
    >
      {Object.entries(CATEGORIES).map(([key, val]) => (
        <div key={key} className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: val.color, boxShadow: `0 0 6px ${val.color}50` }} />
          <span className="text-xs text-slate-400">{val.label}</span>
        </div>
      ))}
    </motion.div>
  );
}

// ===== MAIN KNOWLEDGE GRAPH PAGE =====
export default function GraphPage() {
  const [selectedEdge, setSelectedEdge] = useState<typeof mockGraphEdges[0] | null>(null);
  const [activeNode, setActiveNode] = useState<string | null>(null);

  // Build React Flow nodes
  const initialNodes: Node[] = useMemo(() => {
    const centerX = 500;
    const centerY = 350;
    const rings = [
      { radius: 0, count: 1, items: ['gn1'] },
      { radius: 180, count: 5, items: ['gn2', 'gn3', 'gn6', 'gn11', 'gn7'] },
      { radius: 340, count: 5, items: ['gn4', 'gn5', 'gn8', 'gn9', 'gn10'] },
      { radius: 480, count: 5, items: ['gn12', 'gn13', 'gn14', 'gn15', 'gn16'] },
    ];

    const posMap: Record<string, { x: number; y: number }> = {};
    rings.forEach((ring) => {
      ring.items.forEach((id, i) => {
        if (ring.radius === 0) {
          posMap[id] = { x: centerX, y: centerY };
        } else {
          const angle = (2 * Math.PI * i) / ring.items.length - Math.PI / 2;
          posMap[id] = {
            x: centerX + ring.radius * Math.cos(angle),
            y: centerY + ring.radius * Math.sin(angle),
          };
        }
      });
    });

    return mockGraphNodes.map((n) => ({
      id: n.id,
      type: 'concept',
      position: posMap[n.id] || { x: Math.random() * 800, y: Math.random() * 600 },
      data: {
        label: n.label,
        category: n.category,
        size: n.size,
        highlighted: false,
        dimmed: false,
      },
    }));
  }, []);

  const initialEdges: Edge[] = useMemo(() => mockGraphEdges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    type: 'concept',
    data: { label: e.label, explanation: e.explanation, highlighted: false, strength: e.strength },
  })), []);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Handle node click — highlight connected subgraph
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    const nodeId = node.id;
    if (activeNode === nodeId) {
      // Deselect
      setActiveNode(null);
      setNodes((nds) => nds.map((n) => ({ ...n, data: { ...n.data, highlighted: false, dimmed: false } })));
      setEdges((eds) => eds.map((e) => ({ ...e, data: { ...e.data, highlighted: false } })));
      return;
    }

    setActiveNode(nodeId);
    const connectedEdges = mockGraphEdges.filter((e) => e.source === nodeId || e.target === nodeId);
    const connectedNodeIds = new Set<string>([nodeId]);
    connectedEdges.forEach((e) => { connectedNodeIds.add(e.source); connectedNodeIds.add(e.target); });
    const connectedEdgeIds = new Set(connectedEdges.map((e) => e.id));

    setNodes((nds) => nds.map((n) => ({
      ...n,
      data: {
        ...n.data,
        highlighted: connectedNodeIds.has(n.id),
        dimmed: !connectedNodeIds.has(n.id),
      },
    })));
    setEdges((eds) => eds.map((e) => ({
      ...e,
      data: { ...e.data, highlighted: connectedEdgeIds.has(e.id) },
    })));
  }, [activeNode, setNodes, setEdges]);

  // Handle edge click — show explanation modal
  const onEdgeClick = useCallback((_: React.MouseEvent, edge: Edge) => {
    const edgeData = mockGraphEdges.find((e) => e.id === edge.id);
    if (edgeData) setSelectedEdge(edgeData);
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />
      <Sidebar />

      <main className="lg:ml-[var(--sidebar-w)] transition-all duration-300 pt-20 pb-6 px-4">
        <div className="max-w-full mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4"
          >
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Network size={24} className="text-violet-400" />
                Knowledge Graph
              </h1>
              <p className="text-sm text-slate-400 mt-0.5">Click nodes to explore connections. Click edges to see explanations.</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="btn-ghost !py-2 !px-3 !rounded-xl text-sm flex items-center gap-1.5">
                <Filter size={14} />
                Filter
              </button>
              <button className="btn-ghost !py-2 !px-3 !rounded-xl text-sm flex items-center gap-1.5">
                <ZoomIn size={14} />
                Fit View
              </button>
            </div>
          </motion.div>

          {/* Graph + Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {/* Graph */}
            <div className="lg:col-span-3">
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="glass overflow-hidden w-full"
                style={{ borderRadius: 'var(--radius-xl)', height: 'calc(100vh - 180px)', minHeight: '500px' }}
              >
                <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onNodeClick={onNodeClick}
                  onEdgeClick={onEdgeClick}
                  nodeTypes={nodeTypes}
                  edgeTypes={edgeTypes}
                  fitView
                  minZoom={0.3}
                  maxZoom={2}
                  proOptions={{ hideAttribution: true }}
                >
                  <Background color="rgba(139, 92, 246, 0.05)" gap={30} size={1} />
                  <Controls />
                  <MiniMap
                    nodeColor={(node) => getCategoryColor(node.data?.category as string || '')}
                    maskColor="rgba(6, 8, 15, 0.8)"
                  />
                </ReactFlow>
              </motion.div>
              <div className="mt-3">
                <GraphLegend />
              </div>
            </div>

            {/* Right sidebar */}
            <div className="space-y-4">
              <ConceptGapPanel />
              
              {/* Active node info */}
              {activeNode && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass p-4"
                  style={{ borderRadius: 'var(--radius-xl)' }}
                >
                  <h3 className="text-sm font-semibold text-white mb-2">Selected Node</h3>
                  <div className="text-lg font-bold gradient-text mb-1">
                    {mockGraphNodes.find(n => n.id === activeNode)?.label}
                  </div>
                  <p className="text-xs text-slate-400">
                    {mockGraphEdges.filter(e => e.source === activeNode || e.target === activeNode).length} connections
                  </p>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Edge Explanation Modal */}
      {selectedEdge && <EdgeModal edge={selectedEdge} onClose={() => setSelectedEdge(null)} />}
    </div>
  );
}
