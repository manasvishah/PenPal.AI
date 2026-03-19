import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, BookOpen, Users, Settings, Edit2, Check, Plus, Trash2 } from 'lucide-react';
import { Agent } from '../types';

interface WritersRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  agents: Agent[];
  onUpdateAgents: (agents: Agent[]) => void;
  systemInstructions: string[];
  onUpdateInstructions: (instructions: string[]) => void;
}

export function WritersRoomModal({ isOpen, onClose, agents, onUpdateAgents, systemInstructions, onUpdateInstructions }: WritersRoomModalProps) {
  const [isEditingInstructions, setIsEditingInstructions] = useState(false);
  const [tempInstructions, setTempInstructions] = useState<string[]>([]);
  
  const [editingAgentId, setEditingAgentId] = useState<string | null>(null);
  const [tempAgentName, setTempAgentName] = useState('');
  const [tempAgentRole, setTempAgentRole] = useState('');

  // Initialize temp state when opening edit mode
  const startEditingInstructions = () => {
    setTempInstructions([...systemInstructions]);
    setIsEditingInstructions(true);
  };

  const saveInstructions = () => {
    onUpdateInstructions(tempInstructions.filter(i => i.trim() !== ''));
    setIsEditingInstructions(false);
  };

  const addInstruction = () => {
    setTempInstructions([...tempInstructions, '']);
  };

  const updateInstruction = (index: number, value: string) => {
    const newInst = [...tempInstructions];
    newInst[index] = value;
    setTempInstructions(newInst);
  };

  const removeInstruction = (index: number) => {
    const newInst = [...tempInstructions];
    newInst.splice(index, 1);
    setTempInstructions(newInst);
  };

  const startEditingAgent = (agent: Agent) => {
    setEditingAgentId(agent.id);
    setTempAgentName(agent.name);
    setTempAgentRole(agent.role);
  };

  const saveAgent = () => {
    if (!editingAgentId) return;
    const updatedAgents = agents.map(a => 
      a.id === editingAgentId 
        ? { ...a, name: tempAgentName, role: tempAgentRole } 
        : a
    );
    onUpdateAgents(updatedAgents);
    setEditingAgentId(null);
  };

  const addAgent = () => {
    const newAgent: Agent = {
      id: Date.now().toString(),
      name: 'New Agent',
      role: 'Describe the agent\'s role here',
      status: 'idle'
    };
    onUpdateAgents([...agents, newAgent]);
    startEditingAgent(newAgent);
  };

  const removeAgent = (id: string) => {
    onUpdateAgents(agents.filter(a => a.id !== id));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-12">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
            className="relative w-full max-w-4xl max-h-full bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-8 py-6 border-b border-stone-100">
              <h2 className="text-xl font-semibold text-stone-900">Agent Room</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-stone-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-stone-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-12">
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <BookOpen className="w-5 h-5 text-stone-700" />
                  <h3 className="text-lg font-medium text-stone-900">Overview</h3>
                </div>
                <p className="text-stone-600 leading-relaxed max-w-2xl">
                  PenPal.ai uses a coordinated multi-agent writing system. Instead of a single AI model generating text all at once, your letter is passed through a virtual editorial team. Each agent specializes in a specific aspect of writing, ensuring clarity, empathy, and professionalism.
                </p>
              </section>

              <section>
                <div className="flex items-center justify-between mb-4 max-w-2xl">
                  <div className="flex items-center gap-3">
                    <Settings className="w-5 h-5 text-stone-700" />
                    <h3 className="text-lg font-medium text-stone-900">System Instructions</h3>
                  </div>
                  {!isEditingInstructions ? (
                    <button 
                      onClick={startEditingInstructions}
                      className="p-1.5 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-md transition-colors"
                      title="Edit Instructions"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <button 
                      onClick={saveInstructions}
                      className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors flex items-center gap-1 text-sm font-medium"
                    >
                      <Check className="w-4 h-4" /> Save
                    </button>
                  )}
                </div>
                
                {!isEditingInstructions ? (
                  <ul className="list-disc list-inside text-stone-600 leading-relaxed space-y-2 max-w-2xl">
                    {systemInstructions.map((instruction, idx) => (
                      <li key={idx}>{instruction}</li>
                    ))}
                  </ul>
                ) : (
                  <div className="space-y-3 max-w-2xl">
                    {tempInstructions.map((instruction, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="mt-2 text-stone-400">•</span>
                        <input
                          type="text"
                          value={instruction}
                          onChange={(e) => updateInstruction(idx, e.target.value)}
                          className="flex-1 bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-400 transition-all"
                          placeholder="Enter instruction..."
                        />
                        <button
                          onClick={() => removeInstruction(idx)}
                          className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors mt-0.5"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={addInstruction}
                      className="flex items-center gap-1.5 text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors mt-2 ml-4"
                    >
                      <Plus className="w-4 h-4" /> Add Instruction
                    </button>
                  </div>
                )}
              </section>

              <section>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-stone-700" />
                    <h3 className="text-lg font-medium text-stone-900">The Agents</h3>
                  </div>
                  <button
                    onClick={addAgent}
                    className="flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Add Agent
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {agents.map((agent) => (
                    <div key={agent.id} className="p-4 rounded-xl bg-stone-50 border border-stone-100 group relative">
                      {editingAgentId === agent.id ? (
                        <div className="flex flex-col gap-2">
                          <input
                            type="text"
                            value={tempAgentName}
                            onChange={(e) => setTempAgentName(e.target.value)}
                            className="font-medium text-stone-900 bg-white border border-stone-200 rounded px-2 py-1 text-sm focus:outline-none focus:border-stone-400"
                            placeholder="Agent Name"
                          />
                          <textarea
                            value={tempAgentRole}
                            onChange={(e) => setTempAgentRole(e.target.value)}
                            className="text-sm text-stone-600 bg-white border border-stone-200 rounded px-2 py-1 focus:outline-none focus:border-stone-400 resize-none h-16"
                            placeholder="Agent Role"
                          />
                          <div className="flex justify-end gap-2 mt-1">
                            <button
                              onClick={saveAgent}
                              className="text-xs font-medium text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-2 py-1 rounded"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                            <button
                              onClick={() => startEditingAgent(agent)}
                              className="p-1.5 text-stone-400 hover:text-stone-900 hover:bg-stone-200 rounded transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => removeAgent(agent.id)}
                              className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <h4 className="font-medium text-stone-900 mb-1 pr-12">{agent.name}</h4>
                          <p className="text-sm text-stone-500 leading-relaxed">{agent.role}</p>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
