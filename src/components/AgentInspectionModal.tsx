import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Search, 
  Cpu, 
  Terminal, 
  Settings, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Copy, 
  ChevronRight, 
  ChevronDown,
  Database,
  Code,
  Network
} from 'lucide-react';
import { Agent } from '../types';

interface AgentInspectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  agents: Agent[];
  initialSelectedAgentId?: string | null;
  onViewDiagram?: () => void;
}

/**
 * AgentInspectionModal
 * A debugging and transparency tool that allows users to inspect the internal workings
 * of the AI agent system, including their definitions, configurations, inputs, and outputs.
 */
export const AgentInspectionModal: React.FC<AgentInspectionModalProps> = ({ 
  isOpen, 
  onClose, 
  agents,
  initialSelectedAgentId,
  onViewDiagram
}) => {
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(initialSelectedAgentId || agents[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');

  // Update selected agent if initialSelectedAgentId changes
  React.useEffect(() => {
    if (initialSelectedAgentId) {
      setSelectedAgentId(initialSelectedAgentId);
    }
  }, [initialSelectedAgentId]);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    overview: true,
    config: true,
    instructions: true,
    input: true,
    output: true
  });

  const selectedAgent = agents.find(a => a.id === selectedAgentId);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // In a real app, we'd show a toast here
  };

  const filteredAgents = agents.filter(a => 
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-zinc-900 border border-zinc-800 w-full max-w-6xl h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/10 rounded-lg">
                <Cpu className="w-5 h-5 text-emerald-500" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">System Inspection</h2>
                <p className="text-xs text-zinc-500">Debug and verify AI agent internal states</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {onViewDiagram && (
                <button
                  onClick={onViewDiagram}
                  className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-lg text-xs font-medium transition-all border border-zinc-700"
                >
                  <Network className="w-3.5 h-3.5" />
                  View System Diagram
                </button>
              )}
              <button 
                onClick={onClose}
                className="p-2 hover:bg-zinc-800 rounded-full transition-colors text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 flex overflow-hidden">
            {/* Left Panel: Agent List */}
            <div className="w-80 border-r border-zinc-800 flex flex-col bg-zinc-950/30">
              <div className="p-4 border-b border-zinc-800">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input 
                    type="text"
                    placeholder="Search agents..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {filteredAgents.map(agent => (
                  <button
                    key={agent.id}
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left ${
                      selectedAgentId === agent.id 
                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-white' 
                        : 'hover:bg-zinc-800/50 text-zinc-400 border border-transparent'
                    }`}
                  >
                    <div className={`w-2 h-2 rounded-full ${
                      agent.status === 'done' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 
                      agent.status === 'running' ? 'bg-amber-500 animate-pulse' : 'bg-zinc-700'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{agent.name}</div>
                      <div className="text-[10px] opacity-60 truncate uppercase tracking-wider">{agent.role}</div>
                    </div>
                    {selectedAgentId === agent.id && <ChevronRight className="w-4 h-4 text-emerald-500" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Panel: Agent Details */}
            <div className="flex-1 overflow-y-auto bg-zinc-900/20">
              {selectedAgent ? (
                <div className="p-8 space-y-8 max-w-4xl mx-auto">
                  {/* Overview Section */}
                  <section className="space-y-4">
                    <div 
                      className="flex items-center justify-between cursor-pointer group"
                      onClick={() => toggleSection('overview')}
                    >
                      <div className="flex items-center gap-2">
                        {expandedSections.overview ? <ChevronDown className="w-4 h-4 text-zinc-500" /> : <ChevronRight className="w-4 h-4 text-zinc-500" />}
                        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                          <FileText className="w-4 h-4" /> Overview
                        </h3>
                      </div>
                      <div className="h-px flex-1 bg-zinc-800 mx-4" />
                    </div>
                    
                    {expandedSections.overview && (
                      <div className="grid grid-cols-2 gap-6 bg-zinc-800/30 p-6 rounded-2xl border border-zinc-800/50">
                        <div>
                          <label className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">Agent Name</label>
                          <div className="text-white font-medium">{selectedAgent.name}</div>
                        </div>
                        <div>
                          <label className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">Status</label>
                          <div className="flex items-center gap-2">
                            {selectedAgent.status === 'done' ? (
                              <span className="flex items-center gap-1.5 text-emerald-400 text-sm">
                                <CheckCircle2 className="w-4 h-4" /> Success
                              </span>
                            ) : selectedAgent.status === 'running' ? (
                              <span className="flex items-center gap-1.5 text-amber-400 text-sm">
                                <Clock className="w-4 h-4 animate-spin" /> Processing
                              </span>
                            ) : (
                              <span className="flex items-center gap-1.5 text-zinc-500 text-sm">
                                <AlertCircle className="w-4 h-4" /> Idle
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="col-span-2">
                          <label className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">Role & Purpose</label>
                          <div className="text-zinc-300 text-sm leading-relaxed">{selectedAgent.role}</div>
                        </div>
                      </div>
                    )}
                  </section>

                  {/* Configuration Section */}
                  <section className="space-y-4">
                    <div 
                      className="flex items-center justify-between cursor-pointer group"
                      onClick={() => toggleSection('config')}
                    >
                      <div className="flex items-center gap-2">
                        {expandedSections.config ? <ChevronDown className="w-4 h-4 text-zinc-500" /> : <ChevronRight className="w-4 h-4 text-zinc-500" />}
                        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                          <Settings className="w-4 h-4" /> Configuration
                        </h3>
                      </div>
                      <div className="h-px flex-1 bg-zinc-800 mx-4" />
                    </div>

                    {expandedSections.config && (
                      <div className="grid grid-cols-3 gap-6 bg-zinc-800/30 p-6 rounded-2xl border border-zinc-800/50">
                        <div>
                          <label className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">Model</label>
                          <div className="text-white text-sm font-mono">{selectedAgent.model || 'gemini-3.1-pro-preview'}</div>
                        </div>
                        <div>
                          <label className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">Temperature</label>
                          <div className="text-white text-sm font-mono">{selectedAgent.temperature ?? '0.7'}</div>
                        </div>
                        <div>
                          <label className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1">Execution Order</label>
                          <div className="text-white text-sm font-mono">#{selectedAgent.executionOrder || 'N/A'}</div>
                        </div>
                        <div className="col-span-3">
                          <label className="text-[10px] text-zinc-500 uppercase tracking-wider block mb-1 flex items-center gap-1.5">
                            <Database className="w-3 h-3" /> Knowledge Base / Context Source
                          </label>
                          <div className="text-zinc-400 text-xs italic">{selectedAgent.knowledgeBase || 'General LLM knowledge base'}</div>
                        </div>
                      </div>
                    )}
                  </section>

                  {/* System Instructions Section */}
                  <section className="space-y-4">
                    <div 
                      className="flex items-center justify-between cursor-pointer group"
                      onClick={() => toggleSection('instructions')}
                    >
                      <div className="flex items-center gap-2">
                        {expandedSections.instructions ? <ChevronDown className="w-4 h-4 text-zinc-500" /> : <ChevronRight className="w-4 h-4 text-zinc-500" />}
                        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                          <Terminal className="w-4 h-4" /> System Instructions
                        </h3>
                      </div>
                      <div className="h-px flex-1 bg-zinc-800 mx-4" />
                      <button 
                        onClick={(e) => { e.stopPropagation(); copyToClipboard(selectedAgent.systemPrompt || ''); }}
                        className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500 hover:text-white"
                        title="Copy instructions"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>

                    {expandedSections.instructions && (
                      <div className="bg-black/40 p-6 rounded-2xl border border-zinc-800/50 font-mono text-xs leading-relaxed text-emerald-500/90 whitespace-pre-wrap max-h-60 overflow-y-auto custom-scrollbar">
                        {selectedAgent.systemPrompt || 'No specific instructions captured for this run.'}
                      </div>
                    )}
                  </section>

                  {/* Input Section */}
                  <section className="space-y-4">
                    <div 
                      className="flex items-center justify-between cursor-pointer group"
                      onClick={() => toggleSection('input')}
                    >
                      <div className="flex items-center gap-2">
                        {expandedSections.input ? <ChevronDown className="w-4 h-4 text-zinc-500" /> : <ChevronRight className="w-4 h-4 text-zinc-500" />}
                        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                          <Code className="w-4 h-4" /> Input Data
                        </h3>
                      </div>
                      <div className="h-px flex-1 bg-zinc-800 mx-4" />
                      <button 
                        onClick={(e) => { e.stopPropagation(); copyToClipboard(selectedAgent.lastInput || ''); }}
                        className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500 hover:text-white"
                        title="Copy input"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>

                    {expandedSections.input && (
                      <div className="bg-black/40 p-6 rounded-2xl border border-zinc-800/50 font-mono text-xs leading-relaxed text-zinc-400 whitespace-pre-wrap max-h-60 overflow-y-auto custom-scrollbar">
                        {selectedAgent.lastInput || 'Not available. Run generation to capture data.'}
                      </div>
                    )}
                  </section>

                  {/* Output Section */}
                  <section className="space-y-4">
                    <div 
                      className="flex items-center justify-between cursor-pointer group"
                      onClick={() => toggleSection('output')}
                    >
                      <div className="flex items-center gap-2">
                        {expandedSections.output ? <ChevronDown className="w-4 h-4 text-zinc-500" /> : <ChevronRight className="w-4 h-4 text-zinc-500" />}
                        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> Agent Output
                        </h3>
                      </div>
                      <div className="h-px flex-1 bg-zinc-800 mx-4" />
                      <button 
                        onClick={(e) => { e.stopPropagation(); copyToClipboard(selectedAgent.lastOutput || ''); }}
                        className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500 hover:text-white"
                        title="Copy output"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>

                    {expandedSections.output && (
                      <div className="bg-black/40 p-6 rounded-2xl border border-zinc-800/50 font-mono text-xs leading-relaxed text-zinc-300 whitespace-pre-wrap max-h-96 overflow-y-auto custom-scrollbar">
                        {selectedAgent.lastOutput || 'No output yet. Run generation to see results.'}
                      </div>
                    )}
                  </section>

                  {/* Footer Info */}
                  <div className="pt-8 border-t border-zinc-800 flex items-center justify-between text-[10px] text-zinc-600 uppercase tracking-widest">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3 h-3" /> Last Run: {selectedAgent.lastRunTimestamp ? new Date(selectedAgent.lastRunTimestamp).toLocaleString() : 'Never'}
                    </div>
                    <div>
                      Agent ID: {selectedAgent.id}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-zinc-600 p-8 text-center">
                  <Cpu className="w-12 h-12 mb-4 opacity-20" />
                  <p className="text-lg font-medium">No agent selected</p>
                  <p className="text-sm max-w-xs">Select an agent from the left panel to inspect its internal state and execution data.</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
