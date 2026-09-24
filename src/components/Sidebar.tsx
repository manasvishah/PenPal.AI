/**
 * @file Sidebar.tsx
 * @description A sidebar component that provides a form for users to input letter details (type, tone, recipient, etc.) and select pre-made examples.
 */

import React from 'react';
import { PenTool, FileText, Sparkles } from 'lucide-react';
import { LetterInput, LetterType, ToneType } from '../types';

/**
 * The options the user can choose from for the type of letter.
 */
const LETTER_TYPES: LetterType[] = [
  'Formal Letter',
  'Semi-formal',
  'Casual',
  'Professional Email',
];

/**
 * The options for how the letter should sound (its tone).
 */
const TONE_TYPES: ToneType[] = [
  'Friendly-Professional',
  'Formal',
  'Warm',
  'Direct',
  'Persuasive',
];

/**
 * Pre-made examples that users can click to quickly fill out the form.
 * This helps them understand how to use the tool without having to think of everything themselves.
 */
const EXAMPLES = [
  {
    label: 'Collaboration Request',
    data: {
      type: 'Professional Email' as LetterType,
      tone: 'Friendly-Professional' as ToneType,
      recipient: 'Potential Partner',
      purpose: 'Propose a collaboration on a new project',
      keyPoints: 'Mutual benefits, shared audience, past successful projects',
      constraints: 'Keep it under 150 words',
    }
  }
];

/**
 * Defines what information the Sidebar component needs to receive from its parent (App.tsx).
 * Think of these as the "settings" or "inputs" for this specific piece of the UI.
 */
interface SidebarProps {
  /** The current state of the form */
  input: LetterInput;
  /** A function to call when the user types something */
  onChange: (input: LetterInput) => void;
  /** A function to call when the user clicks the "Generate" button */
  onGenerate: () => void;
  /** A true/false flag to know if the AI is currently working */
  isGenerating: boolean;
}

/**
 * The Sidebar component that draws the left panel on the screen.
 * It contains the form for user input and example prompts.
 *
 * @param {SidebarProps} props - The props for the component
 * @returns {JSX.Element} The rendered Sidebar component
 */
export function Sidebar({ input, onChange, onGenerate, isGenerating }: SidebarProps) {
  
  // This helper function makes it easier to update just one specific field in the form.
  // For example, if the user types in the "Recipient" box, this function updates *only* the recipient part of the state.
  const handleChange = (field: keyof LetterInput, value: string) => {
    // We copy all the existing input data (...input), and then overwrite just the one field that changed.
    onChange({ ...input, [field]: value });
  };

  // This function runs when a user clicks one of the "Example Prompts" buttons.
  // It takes the pre-made data for that example and fills the form with it.
  const handleExampleClick = (exampleData: Partial<LetterInput>) => {
    onChange({ ...input, ...exampleData });
  };

  return (
    // The main container for the sidebar. It has a dark background and takes up the full height.
    <div className="w-full h-full bg-[#0B0B0B] flex flex-col overflow-y-auto text-stone-300">
      {/* --- BRANDING SECTION --- */}
      {/* This is the logo and title at the very top left. */}
      <div className="px-8 pt-8 pb-4 flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
            <PenTool className="w-4 h-4 text-black" />
          </div>
          <span className="font-medium text-white tracking-tight text-lg">PenPal.ai</span>
        </div>
        <p className="text-stone-500 text-xs">Write thoughtful letters with the support of an AI editorial team.</p>
      </div>

      <div className="px-8 py-6 border-t border-stone-800/50">
        <h2 className="text-white font-medium text-lg mb-1">What are we writing?</h2>
        <p className="text-stone-500 text-sm mb-6">Provide the context, and our AI team will draft it for you.</p>

        {/* --- EXAMPLES SECTION --- */}
        {/* These are the clickable chips that auto-fill the form. */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-stone-400" />
            <span className="text-xs font-medium text-stone-400 uppercase tracking-wider">Example Prompts</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {/* We loop through our EXAMPLES list and create a button for each one. */}
            {EXAMPLES.map((example) => (
              <button
                key={example.label}
                onClick={() => handleExampleClick(example.data)}
                className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs rounded-full transition-colors border border-stone-800"
              >
                {example.label}
              </button>
            ))}
          </div>
        </div>

        {/* --- INPUT FIELDS --- */}
        {/* This is the actual form where users type the details for their letter. */}
        <div className="flex flex-col gap-6">
          
          {/* Row 1: Letter Type and Tone (Dropdown menus) */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">Letter Type</label>
              <select
                value={input.type}
                onChange={(e) => handleChange('type', e.target.value as LetterType)}
                className="w-full bg-transparent border-b border-stone-800 pb-2 text-white text-sm focus:outline-none focus:border-stone-500 transition-colors appearance-none cursor-pointer"
              >
                {LETTER_TYPES.map((type) => (
                  <option key={type} value={type} className="bg-[#0B0B0B] text-white">
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">Tone</label>
              <select
                value={input.tone}
                onChange={(e) => handleChange('tone', e.target.value as ToneType)}
                className="w-full bg-transparent border-b border-stone-800 pb-2 text-white text-sm focus:outline-none focus:border-stone-500 transition-colors appearance-none cursor-pointer"
              >
                {TONE_TYPES.map((tone) => (
                  <option key={tone} value={tone} className="bg-[#0B0B0B] text-white">
                    {tone}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Recipient Input */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">Recipient</label>
            <input
              type="text"
              value={input.recipient || ''}
              onChange={(e) => handleChange('recipient', e.target.value)}
              placeholder="Who is this for?"
              className="w-full bg-transparent border-b border-stone-800 pb-2 text-white text-sm focus:outline-none focus:border-stone-500 transition-colors placeholder:text-stone-700"
            />
          </div>

          {/* Purpose Input (Textarea for longer text) */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">Purpose</label>
              <span className="text-[10px] text-stone-600 font-medium">REQUIRED</span>
            </div>
            <textarea
              value={input.purpose}
              onChange={(e) => handleChange('purpose', e.target.value)}
              placeholder="What is the main goal of this letter?"
              className="w-full bg-transparent border-b border-stone-800 pb-2 text-white text-sm focus:outline-none focus:border-stone-500 transition-colors min-h-[40px] resize-y placeholder:text-stone-700"
            />
          </div>

          {/* Key Points Input */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">Key Points</label>
            <textarea
              value={input.keyPoints || ''}
              onChange={(e) => handleChange('keyPoints', e.target.value)}
              placeholder="Specific details to include"
              className="w-full bg-transparent border-b border-stone-800 pb-2 text-white text-sm focus:outline-none focus:border-stone-500 transition-colors min-h-[40px] resize-y placeholder:text-stone-700"
            />
          </div>

          {/* Constraints Input */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">Constraints</label>
            <input
              type="text"
              value={input.constraints || ''}
              onChange={(e) => handleChange('constraints', e.target.value)}
              placeholder="e.g., Keep it under 200 words"
              className="w-full bg-transparent border-b border-stone-800 pb-2 text-white text-sm focus:outline-none focus:border-stone-500 transition-colors placeholder:text-stone-700"
            />
          </div>

          {/* Rough Draft Input */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">Rough Draft (Optional)</label>
            <textarea
              value={input.roughDraft || ''}
              onChange={(e) => handleChange('roughDraft', e.target.value)}
              placeholder="Paste any existing notes or a rough draft here"
              className="w-full bg-transparent border-b border-stone-800 pb-2 text-white text-sm focus:outline-none focus:border-stone-500 transition-colors min-h-[60px] resize-y placeholder:text-stone-700"
            />
          </div>
        </div>
      </div>

      {/* --- CALL TO ACTION (CTA) --- */}
      {/* This is the big "Generate" button at the bottom. */}
      <div className="p-8 mt-auto">
        <button
          onClick={onGenerate}
          // The button is disabled (unclickable) if the user hasn't typed a purpose yet, OR if the AI is currently generating.
          disabled={!input.purpose.trim() || isGenerating}
          className="w-full py-3.5 bg-white text-black text-sm font-medium rounded-xl hover:bg-stone-200 transition-all disabled:bg-stone-800 disabled:text-stone-500 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          {/* If the AI is working, show a spinning circle and "Drafting...". Otherwise, show "Generate Letter". */}
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
              Drafting...
            </>
          ) : (
            'Generate Letter'
          )}
        </button>
      </div>
    </div>
  );
}
