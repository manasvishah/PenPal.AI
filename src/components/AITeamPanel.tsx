/**
 * @file AITeamPanel.tsx
 * @description A sliding panel component that displays the list of AI agents and their current status during the letter generation process.
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, CheckCircle2, CircleDashed, Loader2, X } from 'lucide-react';
import { Agent } from '../types';

/**
 * Properties required by the AITeamPanel component.
 */
interface AITeamPanelProps {
  /** The list of AI agents and their current status */
  agents: Agent[];
  /** Determines if the panel should be visible */
  isOpen: boolean;
  /** Callback function triggered when the user clicks the close button */
  onClose: () => void;
}

/**
 * A sliding panel component that displays the list of AI agents and their current status.
 * It appears on the right side of the screen when activated.
 *
 * @param {AITeamPanelProps} props - The props for the component
 * @returns {JSX.Element} The rendered AITeamPanel component
 */
export function AITeamPanel({ agents, isOpen, onClose }: AITeamPanelProps) {
  return (
    // AnimatePresence is a special tool from Framer Motion. 
    // It allows us to animate things *as they are being removed* from the screen.
    <AnimatePresence>
      {/* Only show the panel if isOpen is true */}
      {isOpen && (
        // motion.div is like a regular <div>, but we can give it animation instructions.
        <motion.div
          // Start off-screen to the right (x: '100%') and invisible (opacity: 0)
          initial={{ x: '100%', opacity: 0 }}
          // Animate to its normal position (x: 0) and fully visible (opacity: 1)
          animate={{ x: 0, opacity: 1 }}
          // When it's removed, slide it back off-screen to the right
          exit={{ x: '100%', opacity: 0 }}
          // Make the animation smooth and springy
          transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
          // These classes make it a fixed panel on the right side of the screen on mobile,
          // but a relative part of the layout on larger screens.
          className="fixed lg:relative top-0 right-0 bottom-0 lg:inset-auto w-80 bg-stone-50 border-l border-stone-200 shadow-2xl lg:shadow-none z-50 lg:z-0 flex flex-col h-full"
        >
          {/* --- HEADER --- */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-white">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-stone-700" />
              <h2 className="text-sm font-semibold text-stone-900">AI Team</h2>
            </div>
            {/* Close button */}
            <button
              onClick={onClose}
              className="p-1 hover:bg-stone-100 rounded-md transition-colors"
            >
              <X className="w-4 h-4 text-stone-500" />
            </button>
          </div>

          {/* --- LIST OF AGENTS --- */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
            {/* Loop through each agent in our list and create a little card for them */}
            {agents.map((agent) => (
              <div
                key={agent.id}
                className="flex items-start gap-3 p-3 bg-white border border-stone-100 rounded-lg shadow-sm"
              >
                {/* --- STATUS ICON --- */}
                <div className="mt-0.5">
                  {/* Show a different icon depending on what the agent is currently doing */}
                  {agent.status === 'idle' && <CircleDashed className="w-4 h-4 text-stone-300" />}
                  {agent.status === 'running' && <Loader2 className="w-4 h-4 text-stone-600 animate-spin" />}
                  {agent.status === 'done' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  {agent.status === 'error' && <X className="w-4 h-4 text-red-500" />}
                </div>
                
                {/* --- AGENT INFO --- */}
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-medium text-stone-900 truncate">{agent.name}</span>
                  <span className="text-xs text-stone-500 line-clamp-1 mt-0.5" title={agent.role}>
                    {agent.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
