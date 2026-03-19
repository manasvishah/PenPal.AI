import { Agent } from '../types';

export const INITIAL_AGENTS: Agent[] = [
  { id: '1', name: 'Project Coordinator', role: 'Analyzes intent and plans structure', status: 'idle' },
  { id: '2', name: 'Content Architect', role: 'Drafts the core narrative arc', status: 'idle' },
  { id: '3', name: 'Voice & Tone Stylist', role: 'Adjusts phrasing to match desired tone', status: 'idle' },
  { id: '4', name: 'Empathy Coach', role: 'Ensures emotional resonance and tact', status: 'idle' },
  { id: '5', name: 'Grammar & Clarity Editor', role: 'Refines syntax and removes ambiguity', status: 'idle' },
  { id: '6', name: 'Creative Ideation Partner', role: 'Adds compelling hooks or closing thoughts', status: 'idle' },
  { id: '7', name: 'Document Formatter', role: 'Structures paragraphs and salutations', status: 'idle' },
  { id: '8', name: 'Ethics & Safety Guardian', role: 'Checks for harmful language or exaggeration', status: 'idle' },
];
