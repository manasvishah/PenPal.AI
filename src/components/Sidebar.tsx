import React from 'react';
import { PenTool, FileText, Sparkles } from 'lucide-react';
import { LetterInput, LetterType, ToneType } from '../types';

const LETTER_TYPES: LetterType[] = [
  'Formal Letter',
  'Semi-formal',
  'Casual',
  'Professional Email',
];

const TONE_TYPES: ToneType[] = [
  'Friendly-Professional',
  'Formal',
  'Warm',
  'Direct',
  'Persuasive',
];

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
  },
  {
    label: 'Apology Letter',
    data: {
      type: 'Formal Letter' as LetterType,
      tone: 'Formal' as ToneType,
      recipient: 'Client',
      purpose: 'Apologize for a delayed shipment',
      keyPoints: 'Explain the delay (supply chain issue), offer a 15% discount on next order, assure it won\'t happen again',
      constraints: 'Be sincere and professional',
    }
  },
  {
    label: 'Quick Follow-up',
    data: {
      type: 'Professional Email' as LetterType,
      tone: 'Direct' as ToneType,
      recipient: 'Colleague',
      purpose: 'Follow up on the Q3 report',
      keyPoints: 'Need the report by Friday, offer help if they are stuck',
      constraints: 'Short and to the point',
    }
  },
  {
    label: 'Networking/Intro',
    data: {
      type: 'Professional Email' as LetterType,
      tone: 'Warm' as ToneType,
      recipient: 'Industry Peer',
      purpose: 'Introduce myself and ask for a virtual coffee',
      keyPoints: 'Admire their recent work on X, share a brief background about myself, ask for 15 mins of their time',
      constraints: 'Don\'t be pushy',
    }
  }
];

interface SidebarProps {
  input: LetterInput;
  onChange: (input: LetterInput) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export function Sidebar({ input, onChange, onGenerate, isGenerating }: SidebarProps) {
  const handleChange = (field: keyof LetterInput, value: string) => {
    onChange({ ...input, [field]: value });
  };

  const handleExampleClick = (exampleData: Partial<LetterInput>) => {
    onChange({ ...input, ...exampleData });
  };

  return (
    <div className="w-full h-full bg-[#0B0B0B] flex flex-col overflow-y-auto text-stone-300">
      {/* Branding */}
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

        {/* Examples */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-stone-400" />
            <span className="text-xs font-medium text-stone-400 uppercase tracking-wider">Example Prompts</span>
          </div>
          <div className="flex flex-wrap gap-2">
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

        {/* Inputs */}
        <div className="flex flex-col gap-6">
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

          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">Purpose</label>
            <textarea
              value={input.purpose}
              onChange={(e) => handleChange('purpose', e.target.value)}
              placeholder="What is the main goal of this letter?"
              className="w-full bg-transparent border-b border-stone-800 pb-2 text-white text-sm focus:outline-none focus:border-stone-500 transition-colors min-h-[40px] resize-y placeholder:text-stone-700"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">Key Points</label>
            <textarea
              value={input.keyPoints || ''}
              onChange={(e) => handleChange('keyPoints', e.target.value)}
              placeholder="Specific details to include"
              className="w-full bg-transparent border-b border-stone-800 pb-2 text-white text-sm focus:outline-none focus:border-stone-500 transition-colors min-h-[40px] resize-y placeholder:text-stone-700"
            />
          </div>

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

      {/* CTA */}
      <div className="p-8 mt-auto">
        <button
          onClick={onGenerate}
          disabled={!input.purpose.trim() || isGenerating}
          className="w-full py-3.5 bg-white text-black text-sm font-medium rounded-xl hover:bg-stone-200 transition-all disabled:bg-stone-800 disabled:text-stone-500 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-[0.98]"
        >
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
