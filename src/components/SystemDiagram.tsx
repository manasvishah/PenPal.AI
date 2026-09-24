/**
 * @file SystemDiagram.tsx
 * @description Provides a detailed node-and-edge system diagram of the agentic letter-writing process.
 * This version accurately reflects the intended design vs. implementation mismatch, 
 * including role hierarchy, orchestration logic, and feedback loops.
 */

import React, { useMemo, useState } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap, 
  Node, 
  Edge, 
  MarkerType,
  Position,
  Handle,
  ConnectionLineType
} from 'reactflow';
import 'reactflow/dist/style.css';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Cpu, 
  FileText, 
  CheckCircle, 
  Info, 
  X as CloseIcon, 
  RefreshCw, 
  ShieldCheck,
  PenTool,
  Wand2,
  MessageSquare,
  AlertTriangle
} from 'lucide-react';
import { Agent } from '../types';

/**
 * Custom Node component for Agents
 */
const AgentNode = ({ data }: { data: { label: string; role: string; status: string; icon: any; isMerged?: boolean } }) => {
  const Icon = data.icon;
  const statusColors = {
    idle: 'bg-slate-100 border-slate-300 text-slate-500',
    running: 'bg-emerald-50 border-emerald-500 text-emerald-700 animate-pulse',
    done: 'bg-emerald-500 border-emerald-600 text-white',
    error: 'bg-rose-50 border-rose-500 text-rose-700',
  };

  return (
    <div className={`px-4 py-2 shadow-md rounded-lg border-2 min-w-[180px] transition-all duration-300 ${statusColors[data.status as keyof typeof statusColors] || statusColors.idle} ${data.isMerged ? 'border-dashed' : ''}`}>
      <Handle type="target" position={Position.Top} className="w-2 h-2 !bg-slate-400" />
      <div className="flex items-center gap-3">
        <div className={`p-1.5 rounded-md ${data.status === 'done' ? 'bg-white/20' : 'bg-slate-200'}`}>
          <Icon size={18} />
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider opacity-70">{data.role}</div>
          <div className="text-sm font-semibold">{data.label}</div>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 !bg-slate-400" />
      {/* Side handles for feedback loops */}
      <Handle type="source" position={Position.Left} id="left-out" className="!opacity-0" />
      <Handle type="target" position={Position.Left} id="left-in" className="!opacity-0" />
    </div>
  );
};

/**
 * Custom Node component for User/System entities
 */
const EntityNode = ({ data }: { data: { label: string; icon: any; type: 'input' | 'output' | 'coordinator' } }) => {
  const Icon = data.icon;
  const isInput = data.type === 'input';
  const isCoord = data.type === 'coordinator';

  const baseClass = isInput 
    ? 'bg-white border-indigo-500 text-indigo-700' 
    : isCoord 
      ? 'bg-indigo-600 border-indigo-700 text-white scale-110 shadow-indigo-500/20' 
      : 'bg-slate-800 border-slate-900 text-white';

  return (
    <div className={`px-5 py-3 shadow-xl rounded-2xl border-2 flex flex-col items-center gap-2 min-w-[160px] ${baseClass}`}>
      {!isInput && <Handle type="target" position={Position.Top} className="w-2 h-2" />}
      <div className={`p-2 rounded-full ${isInput ? 'bg-indigo-50' : 'bg-white/20'}`}>
        <Icon size={24} />
      </div>
      <div className="text-sm font-bold text-center">{data.label}</div>
      {isCoord && <div className="text-[10px] opacity-80 uppercase tracking-widest font-medium">Orchestrator</div>}
      {!isCoord && isInput && <Handle type="source" position={Position.Bottom} className="w-2 h-2" />}
      {isCoord && <Handle type="source" position={Position.Bottom} className="w-2 h-2" />}
      {/* Side handles for feedback loops */}
      <Handle type="target" position={Position.Right} id="right-in" className="!opacity-0" />
      <Handle type="source" position={Position.Right} id="right-out" className="!opacity-0" />
      <Handle type="target" position={Position.Left} id="left-in" className="!opacity-0" />
      <Handle type="source" position={Position.Left} id="left-out" className="!opacity-0" />
    </div>
  );
};

const nodeTypes = {
  agent: AgentNode,
  entity: EntityNode,
};

interface SystemDiagramProps {
  agents: Agent[];
  onSelectAgent: (id: string) => void;
}

export const SystemDiagram: React.FC<SystemDiagramProps> = ({ agents, onSelectAgent }) => {
  const [showDocs, setShowDocs] = useState(false);

  const getAgentStatus = (id: string) => {
    return agents.find(a => a.id === id)?.status || 'idle';
  };

  const nodes: Node[] = useMemo(() => [
    // --- SECTION 1: USER ---
    {
      id: 'user',
      type: 'entity',
      data: { label: 'User', icon: User, type: 'input' },
      position: { x: 350, y: 0 },
    },

    // --- SECTION 2: ORCHESTRATION ---
    {
      id: 'coordinator',
      type: 'entity',
      data: { label: 'Project Coordinator', icon: Cpu, type: 'coordinator' },
      position: { x: 350, y: 150 },
    },

    // --- SECTION 3: ROLE LAYERS ---
    
    // A. COMPOSITION ROLES
    {
      id: 'group-composition',
      data: { label: 'COMPOSITION ROLES' },
      position: { x: 0, y: 350 },
      className: 'bg-blue-50/30 border border-blue-200 rounded-2xl w-[860px] h-[160px] -z-10',
      style: { pointerEvents: 'none' }
    },
    {
      id: 'architect',
      type: 'agent',
      data: { label: 'Content Architect', role: 'Composition', status: getAgentStatus('architect'), icon: PenTool },
      position: { x: 40, y: 50 },
      parentNode: 'group-composition',
      extent: 'parent',
    },
    {
      id: 'ideator',
      type: 'agent',
      data: { label: 'Creative Ideation Partner', role: 'Composition', status: getAgentStatus('ideator'), icon: Wand2 },
      position: { x: 320, y: 50 },
      parentNode: 'group-composition',
      extent: 'parent',
    },
    {
      id: 'stylist',
      type: 'agent',
      data: { label: 'Voice & Tone Stylist', role: 'Composition', status: getAgentStatus('stylist'), icon: MessageSquare },
      position: { x: 600, y: 50 },
      parentNode: 'group-composition',
      extent: 'parent',
    },

    // B. REFINEMENT ROLES
    {
      id: 'group-refinement',
      data: { label: 'REFINEMENT ROLES' },
      position: { x: 140, y: 550 },
      className: 'bg-emerald-50/30 border border-emerald-200 rounded-2xl w-[580px] h-[160px] -z-10',
      style: { pointerEvents: 'none' }
    },
    {
      id: 'editor',
      type: 'agent',
      data: { label: 'Grammar & Clarity Editor', role: 'Refinement', status: getAgentStatus('editor'), icon: CheckCircle },
      position: { x: 40, y: 50 },
      parentNode: 'group-refinement',
      extent: 'parent',
    },
    {
      id: 'formatter',
      type: 'agent',
      data: { label: 'Document Formatter', role: 'Refinement', status: getAgentStatus('formatter'), icon: FileText },
      position: { x: 320, y: 50 },
      parentNode: 'group-refinement',
      extent: 'parent',
    },

    // C. GOVERNANCE ROLE
    {
      id: 'group-governance',
      data: { label: 'GOVERNANCE ROLE' },
      position: { x: 305, y: 750 },
      className: 'bg-rose-50/30 border border-rose-200 rounded-2xl w-[250px] h-[160px] -z-10',
      style: { pointerEvents: 'none' }
    },
    {
      id: 'guardian',
      type: 'agent',
      data: { label: 'Ethics & Safety Guardian', role: 'Governance', status: getAgentStatus('guardian'), icon: ShieldCheck },
      position: { x: 35, y: 50 },
      parentNode: 'group-governance',
      extent: 'parent',
    },

    // --- SECTION 4: OUTPUT ---
    {
      id: 'output',
      type: 'entity',
      data: { label: 'Final Letter', icon: FileText, type: 'output' },
      position: { x: 350, y: 950 },
    },
  ], [agents]);

  const edges: Edge[] = useMemo(() => [
    // 1. User -> Coordinator
    { 
      id: 'user-to-coord', source: 'user', target: 'coordinator', 
      label: 'Initial Input', markerEnd: { type: MarkerType.ArrowClosed },
      style: { stroke: '#6366f1', strokeWidth: 2 },
      animated: getAgentStatus('coordinator') === 'running'
    },

    // 2. Coordinator -> Composition Roles
    { 
      id: 'coord-to-arch', source: 'coordinator', target: 'architect', label: 'draft', markerEnd: { type: MarkerType.ArrowClosed },
      animated: getAgentStatus('architect') === 'running' || getAgentStatus('coordinator') === 'running'
    },
    { 
      id: 'coord-to-idea', source: 'coordinator', target: 'ideator', label: 'draft', markerEnd: { type: MarkerType.ArrowClosed },
      animated: getAgentStatus('ideator') === 'running' || getAgentStatus('coordinator') === 'running'
    },
    { 
      id: 'coord-to-styl', source: 'coordinator', target: 'stylist', label: 'draft', markerEnd: { type: MarkerType.ArrowClosed },
      animated: getAgentStatus('stylist') === 'running' || getAgentStatus('coordinator') === 'running'
    },

    // 3. Composition -> Refinement
    { 
      id: 'arch-to-edit', source: 'architect', target: 'editor', markerEnd: { type: MarkerType.ArrowClosed },
      animated: getAgentStatus('editor') === 'running' || getAgentStatus('architect') === 'running'
    },
    { 
      id: 'idea-to-edit', source: 'ideator', target: 'editor', markerEnd: { type: MarkerType.ArrowClosed },
      animated: getAgentStatus('editor') === 'running' || getAgentStatus('ideator') === 'running'
    },
    { 
      id: 'styl-to-edit', source: 'stylist', target: 'editor', markerEnd: { type: MarkerType.ArrowClosed },
      animated: getAgentStatus('editor') === 'running' || getAgentStatus('stylist') === 'running'
    },
    { 
      id: 'edit-to-form', source: 'editor', target: 'formatter', label: 'refined draft', markerEnd: { type: MarkerType.ArrowClosed },
      animated: getAgentStatus('formatter') === 'running' || getAgentStatus('editor') === 'running'
    },

    // 4. Refinement -> Governance
    { 
      id: 'form-to-guard', source: 'formatter', target: 'guardian', markerEnd: { type: MarkerType.ArrowClosed },
      animated: getAgentStatus('guardian') === 'running' || getAgentStatus('formatter') === 'running'
    },

    // 5. Governance -> Output
    { 
      id: 'guard-to-out', source: 'guardian', target: 'output', label: 'final output', markerEnd: { type: MarkerType.ArrowClosed }, 
      style: { stroke: '#10b981', strokeWidth: 2 },
      animated: getAgentStatus('guardian') === 'done'
    },

    // --- FEEDBACK LOOPS ---
    
    // Coordinator <-> User
    { 
      id: 'coord-to-user-feedback', source: 'coordinator', target: 'user', 
      sourceHandle: 'left-out', targetHandle: 'left-in',
      label: 'Feedback / Revisions', markerEnd: { type: MarkerType.ArrowClosed },
      style: { stroke: '#f59e0b', strokeWidth: 2, strokeDasharray: '5,5' },
      type: 'step'
    },

    // Governance -> Coordinator
    { 
      id: 'guard-to-coord-redo', source: 'guardian', target: 'coordinator', 
      sourceHandle: 'right-out', targetHandle: 'right-in',
      label: 'Safety Flag / Redo', markerEnd: { type: MarkerType.ArrowClosed },
      style: { stroke: '#ef4444', strokeWidth: 2, strokeDasharray: '5,5' },
      type: 'step'
    },
  ], [agents]);

  const onNodeClick = (_: any, node: Node) => {
    if (node.type === 'agent' || node.id === 'coordinator') {
      onSelectAgent(node.id);
    }
  };

  return (
    <div className="w-full h-full bg-slate-50 rounded-xl overflow-hidden border border-slate-200 shadow-inner relative">
      {/* Documentation Panel */}
      <AnimatePresence>
        {showDocs && (
          <motion.div
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            className="absolute top-4 right-4 bottom-4 w-96 bg-white border border-slate-200 shadow-2xl rounded-2xl z-20 flex flex-col overflow-hidden"
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Info size={18} className="text-indigo-600" />
                System Analysis
              </h4>
              <button 
                onClick={() => setShowDocs(false)}
                className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors text-slate-500"
              >
                <CloseIcon size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm text-slate-600 leading-relaxed">
              <section>
                <h5 className="font-bold text-slate-900 mb-2 text-xs uppercase tracking-wider flex items-center gap-2">
                  <RefreshCw size={14} className="text-amber-500" /> System Flow & Iteration
                </h5>
                <p>
                  The system follows a <strong>sequential-parallel hybrid</strong> flow.
                </p>
                <ol className="list-decimal pl-4 mt-2 space-y-1 text-xs">
                  <li><strong>Orchestration:</strong> Coordinator analyzes user intent and builds a structural plan.</li>
                  <li><strong>Composition:</strong> Specialized agents (Architect, Stylist, Coach) draft content in parallel based on the plan.</li>
                  <li><strong>Refinement:</strong> Editorial agents (Editor, Formatter, Ideator) polish the draft.</li>
                  <li><strong>Governance:</strong> Ethics Guardian performs a final safety check (merged into Refinement in practice).</li>
                </ol>
                <p className="mt-2">
                  <strong>Iteration:</strong> Feedback loops allow the user to request revisions, triggering the Coordinator to re-run the cycle.
                </p>
              </section>

              <section>
                <h5 className="font-bold text-slate-900 mb-2 text-xs uppercase tracking-wider flex items-center gap-2">
                  <AlertTriangle size={14} className="text-rose-500" /> Implementation Discrepancies
                </h5>
                <div className="space-y-3 bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                  <div>
                    <p className="font-bold text-slate-800">1. Misplaced Creative Partner</p>
                    <p><strong>Design:</strong> Intended as a Composition role to influence the core message.</p>
                    <p><strong>Reality:</strong> Implemented in the Refinement stage, meaning it adds "flair" to an existing draft rather than ideating the core structure.</p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">2. Merged Governance Gate</p>
                    <p><strong>Design:</strong> Intended as a final, independent blocking gate for safety.</p>
                    <p><strong>Reality:</strong> Merged into the "Refining" prompt. This reduces the Guardian's autonomy and makes safety checks part of the general polish rather than a strict audit.</p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">3. Pseudo-Agentic Execution</p>
                    <p><strong>Design:</strong> Independent agents communicating and negotiating.</p>
                    <p><strong>Reality:</strong> Sequential batch calls. Agents in the same "step" are actually part of a single large prompt, simulating collaboration rather than performing it.</p>
                  </div>
                </div>
              </section>

              <section>
                <h5 className="font-bold text-slate-900 mb-2 text-xs uppercase tracking-wider">Role Functions</h5>
                <ul className="list-disc pl-4 space-y-1 text-xs">
                  <li><strong>Composition:</strong> Focuses on the "What" (Structure, Tone, Empathy).</li>
                  <li><strong>Refinement:</strong> Focuses on the "How" (Clarity, Layout, Flair).</li>
                  <li><strong>Governance:</strong> Focuses on the "Should" (Safety, Ethics).</li>
                </ul>
              </section>

              <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100 text-xs text-indigo-700 italic">
                <strong>Critique:</strong> The current architecture is a "Chain of Thought" pipeline disguised as a multi-agent system. To achieve true agenticity, the Coordinator should be able to call agents dynamically based on need, rather than following a fixed 3-step script.
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.2}
        maxZoom={1.5}
        connectionLineType={ConnectionLineType.SmoothStep}
      >
        <Background color="#cbd5e1" gap={20} />
        <Controls />
        <MiniMap 
          nodeStrokeColor={(n) => {
            if (n.id === 'coordinator') return '#4f46e5';
            if (n.type === 'agent') return '#94a3b8';
            return '#cbd5e1';
          }}
          nodeColor={(n) => {
            if (n.id === 'coordinator') return '#e0e7ff';
            if (n.type === 'agent') return '#f1f5f9';
            return '#ffffff';
          }}
        />
      </ReactFlow>
    </div>
  );
};
