/**
 * @file WritersRoomModal.tsx
 * @description A modal component that allows the user to customize the AI team and system instructions, providing an interface to edit agent roles, names, and overall guidelines.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, BookOpen, Users, Settings, Edit2, Check, Plus, Trash2 } from 'lucide-react';
import { Agent } from '../types';

/**
 * Properties required by the WritersRoomModal component.
 */
interface WritersRoomModalProps {
  /** Determines if the modal should be visible */
  isOpen: boolean;
  /** Callback function triggered when the user wants to close the modal */
  onClose: () => void;
  /** The current list of AI agents */
  agents: Agent[];
  /** Callback function to save changes to the agents list */
  onUpdateAgents: (agents: Agent[]) => void;
  /** The current list of system instructions for the AI */
  systemInstructions: string[];
  /** Callback function to save changes to the system instructions */
  onUpdateInstructions: (instructions: string[]) => void;
}

/**
 * A modal component that allows the user to customize the AI team and system instructions.
 * It provides an interface to edit agent roles, names, and the overall guidelines for the AI.
 *
 * @param {WritersRoomModalProps} props - The props for the component
 * @returns {JSX.Element} The rendered WritersRoomModal component
 */
export function WritersRoomModal({ isOpen, onClose, agents, onUpdateAgents, systemInstructions, onUpdateInstructions }: WritersRoomModalProps) {
  // --- STATE FOR INSTRUCTIONS ---
  // isEditingInstructions keeps track of whether the user is currently editing the instructions list.
  const [isEditingInstructions, setIsEditingInstructions] = useState(false);
  // tempInstructions holds the instructions while they are being edited, before they are saved.
  const [tempInstructions, setTempInstructions] = useState<string[]>([]);
  
  // --- STATE FOR AGENTS ---
  // editingAgentId keeps track of which specific agent is currently being edited (if any).
  const [editingAgentId, setEditingAgentId] = useState<string | null>(null);
  // tempAgentName holds the name of the agent being edited.
  const [tempAgentName, setTempAgentName] = useState('');
  // tempAgentRole holds the role description of the agent being edited.
  const [tempAgentRole, setTempAgentRole] = useState('');

  // --- INSTRUCTION FUNCTIONS ---

  // This function is called when the user clicks the "Edit" button for instructions.
  const startEditingInstructions = () => {
    // We copy the current instructions into our temporary state so the user can modify them.
    setTempInstructions([...systemInstructions]);
    setIsEditingInstructions(true); // Switch to edit mode
  };

  // This function is called when the user clicks "Save" for instructions.
  const saveInstructions = () => {
    // We filter out any empty instructions before saving.
    onUpdateInstructions(tempInstructions.filter(i => i.trim() !== ''));
    setIsEditingInstructions(false); // Turn off edit mode
  };

  // This function adds a new, empty instruction to the list.
  const addInstruction = () => {
    setTempInstructions([...tempInstructions, '']);
  };

  // This function updates a specific instruction when the user types in the input field.
  const updateInstruction = (index: number, value: string) => {
    const newInst = [...tempInstructions]; // Make a copy of the array
    newInst[index] = value; // Update the specific item
    setTempInstructions(newInst); // Save the updated array back to state
  };

  // This function removes a specific instruction from the list.
  const removeInstruction = (index: number) => {
    const newInst = [...tempInstructions]; // Make a copy of the array
    newInst.splice(index, 1); // Remove 1 item at the given index
    setTempInstructions(newInst); // Save the updated array back to state
  };

  // --- AGENT FUNCTIONS ---

  // This function is called when the user clicks the "Edit" button on a specific agent.
  const startEditingAgent = (agent: Agent) => {
    setEditingAgentId(agent.id); // Remember which agent we are editing
    setTempAgentName(agent.name); // Put the agent's current name into the temporary state
    setTempAgentRole(agent.role); // Put the agent's current role into the temporary state
  };

  // This function is called when the user clicks "Save" while editing an agent.
  const saveAgent = () => {
    if (!editingAgentId) return; // If we aren't editing anyone, do nothing
    
    // Create a new list of agents. If the agent's ID matches the one we are editing,
    // update its name and role. Otherwise, keep it the same.
    const updatedAgents = agents.map(a => 
      a.id === editingAgentId 
        ? { ...a, name: tempAgentName, role: tempAgentRole } 
        : a
    );
    onUpdateAgents(updatedAgents); // Save the new list
    setEditingAgentId(null); // Stop editing
  };

  // This function adds a new, default agent to the list.
  const addAgent = () => {
    const newAgent: Agent = {
      id: Date.now().toString(), // Create a unique ID based on the current time
      name: 'New Agent',
      role: 'Describe the agent\'s role here',
      status: 'idle'
    };
    // Add the new agent to the list and immediately start editing it
    onUpdateAgents([...agents, newAgent]);
    startEditingAgent(newAgent);
  };

  // This function removes a specific agent from the list.
  const removeAgent = (id: string) => {
    // Filter out the agent with the matching ID
    onUpdateAgents(agents.filter(a => a.id !== id));
  };

  return (
    // AnimatePresence handles animating the modal when it opens and closes
    <AnimatePresence>
      {/* Only show the modal if isOpen is true */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-12">
          {/* --- BACKDROP --- */}
          {/* This is the dark, blurry background behind the modal */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
            onClick={onClose} // Clicking the backdrop closes the modal
          />
          
          {/* --- MODAL CONTENT --- */}
          {/* This is the actual white box containing the settings */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
            className="relative w-full max-w-4xl max-h-full bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* --- MODAL HEADER --- */}
            <div className="flex items-center justify-between px-8 py-6 border-b border-stone-100">
              <h2 className="text-xl font-semibold text-stone-900">Agent Room</h2>
              {/* Close button */}
              <button
                onClick={onClose}
                className="p-2 hover:bg-stone-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-stone-500" />
              </button>
            </div>

            {/* --- MODAL BODY --- */}
            <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-12">
              
              {/* --- SECTION: OVERVIEW --- */}
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <BookOpen className="w-5 h-5 text-stone-700" />
                  <h3 className="text-lg font-medium text-stone-900">Overview</h3>
                </div>
                <p className="text-stone-600 leading-relaxed max-w-2xl">
                  PenPal.ai uses a coordinated multi-agent writing system. Instead of a single AI model generating text all at once, your letter is passed through a virtual editorial team. Each agent specializes in a specific aspect of writing, ensuring clarity, empathy, and professionalism.
                </p>
              </section>

              {/* --- SECTION: SYSTEM INSTRUCTIONS --- */}
              <section>
                <div className="flex items-center justify-between mb-4 max-w-2xl">
                  <div className="flex items-center gap-3">
                    <Settings className="w-5 h-5 text-stone-700" />
                    <h3 className="text-lg font-medium text-stone-900">System Instructions</h3>
                  </div>
                  {/* Show Edit button if NOT editing, show Save button if editing */}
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
                
                {/* If NOT editing, show the instructions as a simple list */}
                {!isEditingInstructions ? (
                  <ul className="list-disc list-inside text-stone-600 leading-relaxed space-y-2 max-w-2xl">
                    {systemInstructions.map((instruction, idx) => (
                      <li key={idx}>{instruction}</li>
                    ))}
                  </ul>
                ) : (
                  // If editing, show input fields for each instruction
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
                        {/* Button to delete this specific instruction */}
                        <button
                          onClick={() => removeInstruction(idx)}
                          className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors mt-0.5"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    {/* Button to add a new instruction */}
                    <button
                      onClick={addInstruction}
                      className="flex items-center gap-1.5 text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors mt-2 ml-4"
                    >
                      <Plus className="w-4 h-4" /> Add Instruction
                    </button>
                  </div>
                )}
              </section>

              {/* --- SECTION: THE AGENTS --- */}
              <section>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-stone-700" />
                    <h3 className="text-lg font-medium text-stone-900">The Agents</h3>
                  </div>
                  {/* Button to add a new agent */}
                  <button
                    onClick={addAgent}
                    className="flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Add Agent
                  </button>
                </div>
                
                {/* Grid layout for the agent cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Loop through each agent and create a card for them */}
                  {agents.map((agent) => (
                    <div key={agent.id} className="p-4 rounded-xl bg-stone-50 border border-stone-100 group relative">
                      {/* If this is the agent we are currently editing, show input fields */}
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
                        // If we are NOT editing this agent, just show their info
                        <>
                          {/* Edit and Delete buttons (hidden until you hover over the card) */}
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
