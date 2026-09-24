/**
 * @file Workspace.tsx
 * @description The main editing area where the generated letter is displayed and can be modified. It includes tools for refining, copying, and exporting the content.
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Copy, Download, Mail, Check } from 'lucide-react';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { saveAs } from 'file-saver';

/**
 * Properties required by the Workspace component.
 */
interface WorkspaceProps {
  /** The current subject line of the letter */
  subject: string;
  /** The main text of the letter */
  body: string;
  /** Indicates if the AI is currently generating content */
  isGenerating: boolean;
  /** Indicates if the current content is a placeholder example */
  isSample: boolean;
  /** Callback function triggered when the user edits the body text */
  onBodyChange: (body: string) => void;
  /** Callback function triggered when the user edits the subject line */
  onSubjectChange: (subject: string) => void;
  /** Callback function triggered when a quick action (e.g., "Shorten") is clicked */
  onRefine: (action: string) => void;
}

/**
 * Quick action buttons that appear above the text editor for refining the content.
 */
const REFINE_ACTIONS = [
  { id: 'shorten', label: 'Shorten' },
  { id: 'expand', label: 'Expand' },
  { id: 'formal', label: 'Make more formal' },
  { id: 'friendly', label: 'Make more friendly' },
  { id: 'rewrite', label: 'Rewrite' },
];

/**
 * The Workspace component is the main editing area where the generated letter is displayed and can be modified.
 * It includes tools for refining, copying, and exporting the content.
 *
 * @param {WorkspaceProps} props - The props for the component
 * @returns {JSX.Element} The rendered Workspace component
 */
export function Workspace({ subject, body, isGenerating, isSample, onBodyChange, onSubjectChange, onRefine }: WorkspaceProps) {
  // A 'ref' is a way to directly access an HTML element. We need this to automatically resize the text box.
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // This state keeps track of whether the user just clicked the "Copy" button, so we can show a checkmark.
  const [copied, setCopied] = useState(false);

  // --- EFFECTS ---
  // This effect runs every time the 'body' text changes.
  // It automatically adjusts the height of the textarea so it grows as you type, instead of showing a scrollbar.
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'; // Reset height
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`; // Set to the actual content height
    }
  }, [body]);

  // --- HELPER FUNCTIONS ---

  // Copies the subject and body to the user's clipboard.
  const handleCopy = async () => {
    const text = `${subject ? `Subject: ${subject}\n\n` : ''}${body}`;
    await navigator.clipboard.writeText(text);
    setCopied(true); // Show the checkmark
    setTimeout(() => setCopied(false), 2000); // Hide the checkmark after 2 seconds
  };

  // Opens a new window with the letter formatted nicely, and triggers the browser's print/save as PDF dialog.
  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${subject || 'Letter'}</title>
            <style>
              body { font-family: serif; line-height: 1.8; padding: 40px; max-width: 800px; margin: 0 auto; color: #1a1a1a; }
              h1 { font-family: sans-serif; font-size: 14pt; margin-bottom: 24px; font-weight: normal; color: #666; }
              p { margin-bottom: 16px; white-space: pre-wrap; }
            </style>
          </head>
          <body>
            ${subject ? `<h1>Subject: ${subject}</h1>` : ''}
            <p>${body.replace(/\n/g, '<br/>')}</p>
            <script>
              window.onload = () => { window.print(); window.close(); }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  // Opens the user's default email client (like Outlook or Apple Mail) with the subject and body pre-filled.
  const handleEmail = () => {
    const mailto = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  };

  return (
    <div className="flex-1 bg-[#FAFAFA] h-full overflow-y-auto flex flex-col items-center relative w-full">
      {/* --- HEADER --- */}
      {/* This top bar stays sticky at the top and contains the title and export buttons. */}
      <div className="w-full max-w-[800px] px-6 md:px-10 py-6 md:py-8 flex items-center justify-between sticky top-0 bg-[#FAFAFA]/90 backdrop-blur-sm z-10">
        <div className="flex flex-col pr-12 md:pr-0">
          <h1 className="text-xl font-medium text-stone-900 tracking-tight">Workspace</h1>
          <span className="text-sm text-stone-500 truncate max-w-[200px] md:max-w-[400px]">
            Draft: {subject ? subject : 'Untitled'}
          </span>
        </div>
        
        {/* Export Action Buttons */}
        <div className="flex items-center gap-1 md:gap-2">
          <button
            onClick={handleCopy}
            disabled={!body} // Can't copy if there's no text
            className="p-2 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors disabled:opacity-50"
            title="Copy to clipboard"
          >
            {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
          </button>
          <button
            onClick={handleExportPDF}
            disabled={!body}
            className="p-2 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors disabled:opacity-50"
            title="Export as PDF"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={handleEmail}
            disabled={!body}
            className="p-2 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors disabled:opacity-50"
            title="Send via Email"
          >
            <Mail className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* --- MAIN EDITOR AREA --- */}
      <div className="w-full max-w-[800px] px-4 md:px-10 pb-32 flex-1 flex flex-col">
        
        {/* --- INLINE AI ACTIONS --- */}
        {/* These are the quick buttons like "Shorten" that appear right above the text. */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <div className="flex items-center gap-2 mr-2 w-full md:w-auto mb-2 md:mb-0">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <span className="text-xs font-medium text-stone-500 uppercase tracking-wider">AI Actions</span>
          </div>
          {REFINE_ACTIONS.map((action) => (
            <button
              key={action.id}
              onClick={() => onRefine(action.label)}
              disabled={isGenerating || !body} // Can't refine if AI is already working or if there's no text
              className="px-3 py-1.5 bg-white border border-stone-200 hover:border-stone-300 hover:bg-stone-50 text-stone-600 text-xs font-medium rounded-full transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm whitespace-nowrap"
            >
              {action.label}
            </button>
          ))}
        </div>

        {/* --- THE DOCUMENT ITSELF --- */}
        {/* This card looks like a piece of paper where the user can type. */}
        <div className="bg-white rounded-2xl shadow-sm border border-stone-200/60 overflow-hidden flex flex-col animate-in fade-in duration-500">
          
          {/* Document Header (shows "Current Draft" or "Sample") */}
          <div className="px-6 md:px-8 py-4 border-b border-stone-100 bg-stone-50/50 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-stone-900">Current Draft</span>
              <span className="text-xs text-stone-500 hidden md:inline">Click anywhere to edit directly</span>
            </div>
            {isSample && (
              <span className="text-[10px] font-medium text-stone-500 uppercase tracking-wider bg-stone-200 px-2 py-1 rounded-full">
                Sample
              </span>
            )}
          </div>
          
          {/* Document Body (The actual text inputs) */}
          <div className="p-6 md:p-8 flex flex-col gap-6">
            {/* Subject Line Input */}
            <input
              type="text"
              value={subject}
              onChange={(e) => onSubjectChange(e.target.value)}
              placeholder="Subject line..."
              className="w-full text-lg font-medium text-stone-900 bg-transparent border-none focus:outline-none focus:ring-0 placeholder:text-stone-300"
            />
            {/* Main Body Textarea */}
            <textarea
              ref={textareaRef}
              value={body}
              onChange={(e) => onBodyChange(e.target.value)}
              placeholder="Your letter will appear here..."
              className="w-full text-base leading-relaxed text-stone-800 bg-transparent border-none focus:outline-none focus:ring-0 resize-none overflow-hidden min-h-[400px]"
              style={{ lineHeight: '1.8' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
