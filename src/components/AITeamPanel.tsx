import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, CheckCircle2, CircleDashed, Loader2, X } from 'lucide-react';
import { Agent } from '../types';

interface AITeamPanelProps {
  agents: Agent[];
  isOpen: boolean;
  onClose: () => void;
}

export function AITeamPanel({ agents, isOpen, onClose }: AITeamPanelProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
          className="fixed top-0 right-0 bottom-0 w-80 bg-stone-50 border-l border-stone-200 shadow-2xl z-50 flex flex-col"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-white">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-stone-700" />
              <h2 className="text-sm font-semibold text-stone-900">AI Team</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-stone-100 rounded-md transition-colors"
            >
              <X className="w-4 h-4 text-stone-500" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
            {agents.map((agent) => (
              <div
                key={agent.id}
                className="flex items-start gap-3 p-3 bg-white border border-stone-100 rounded-lg shadow-sm"
              >
                <div className="mt-0.5">
                  {agent.status === 'idle' && <CircleDashed className="w-4 h-4 text-stone-300" />}
                  {agent.status === 'running' && <Loader2 className="w-4 h-4 text-stone-600 animate-spin" />}
                  {agent.status === 'done' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  {agent.status === 'error' && <X className="w-4 h-4 text-red-500" />}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-stone-900">{agent.name}</span>
                  <span className="text-xs text-stone-500 leading-snug mt-0.5">{agent.role}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
