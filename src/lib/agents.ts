/**
 * @file agents.ts
 * @description Contains the initial, default list of AI agents used by the application, defining their names, roles, and initial statuses.
 */

import { Agent } from '../types';

// This file contains the starting list of AI agents that the app uses by default.
// Think of this as the "default settings" for the AI team.

/**
 * The initial, default list of AI agents used by the application.
 * Each object represents one virtual team member with a specific job.
 * 
 * @constant
 * @type {Agent[]}
 */
export const INITIAL_AGENTS: Agent[] = [
  {
    id: "coordinator",
    name: "Project Coordinator",
    role: "Analyzes the user's input and plans the structure of the letter.",
    status: "idle",
    model: "gemini-3-flash-preview",
    temperature: 0.7,
    knowledgeBase: "Standard business communication protocols and letter structures.",
  },
  {
    id: "architect",
    name: "Content Architect",
    role: "Drafts the core content and logical flow of the letter.",
    status: "idle",
    model: "gemini-3-flash-preview",
    temperature: 0.8,
    knowledgeBase: "Rhetorical strategies and logical argumentation frameworks.",
  },
  {
    id: "stylist",
    name: "Voice & Tone Stylist",
    role: "Refines the language to match the requested persona and tone.",
    status: "idle",
    model: "gemini-3-flash-preview",
    temperature: 0.9,
    knowledgeBase: "Linguistic style guides and tone-of-voice dictionaries.",
  },
  {
    id: "coach",
    name: "Empathy Coach",
    role: "Ensures the letter is respectful, empathetic, and appropriate for the recipient.",
    status: "idle",
    model: "gemini-3-flash-preview",
    temperature: 0.7,
    knowledgeBase: "Emotional intelligence principles and cross-cultural communication norms.",
  },
  {
    id: "editor",
    name: "Grammar & Clarity Editor",
    role: "Polishes the grammar, spelling, and sentence structure.",
    status: "idle",
    model: "gemini-3-flash-preview",
    temperature: 0.2,
    knowledgeBase: "Modern English grammar rules and clarity principles.",
  },
  {
    id: "ideator",
    name: "Creative Ideation Partner",
    role: "Suggests unique angles or creative ways to express the core message.",
    status: "idle",
    model: "gemini-3-flash-preview",
    temperature: 1.0,
    knowledgeBase: "Creative writing techniques and brainstorming frameworks.",
  },
  {
    id: "formatter",
    name: "Document Formatter",
    role: "Ensures the final output follows standard letter formatting conventions.",
    status: "idle",
    model: "gemini-3-flash-preview",
    temperature: 0.1,
    knowledgeBase: "Standard business letter templates and formatting guides.",
  },
  {
    id: "guardian",
    name: "Ethics & Safety Guardian",
    role: "Checks the content for bias, harmful language, or inappropriate requests.",
    status: "idle",
    model: "gemini-3-flash-preview",
    temperature: 0.0,
    knowledgeBase: "Safety guidelines and ethical communication standards.",
  },
];
