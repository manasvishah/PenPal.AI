/**
 * @file App.tsx
 * @description The main application component for PenPal.ai. It manages the overall state, including user input, generated content, AI agents, and history. It also orchestrates the communication between the Sidebar, Workspace, and other UI components.
 */

import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Workspace } from './components/Workspace';
import { AITeamPanel } from './components/AITeamPanel';
import { WritersRoomModal } from './components/WritersRoomModal';
import { LetterInput, Agent, Draft } from './types';
import { INITIAL_AGENTS } from './lib/agents';
import { generateLetter, refineLetter } from './lib/gemini';
import { BotMessageSquare, Settings2, Menu, X, Cpu, Layout, Network } from 'lucide-react';
import { AgentInspectionModal } from './components/AgentInspectionModal';
import { SystemDiagram } from './components/SystemDiagram';

/**
 * The main application component for PenPal.ai.
 * It manages the overall state, including user input, generated content, AI agents, and history.
 * It also orchestrates the communication between the Sidebar, Workspace, and other UI components.
 *
 * @returns {JSX.Element} The rendered App component
 */
export default function App() {
  // --- STATE MANAGEMENT ---
  // Think of 'state' as the memory of our component. When state changes, React re-draws the screen to show the new data.

  // 'input' stores all the information the user types into the left sidebar (the form).
  // We use the 'LetterInput' type to make sure it always has the correct fields (like type, tone, recipient, etc.).
  const [input, setInput] = useState<LetterInput>({
    type: 'Professional Email',
    tone: 'Friendly-Professional',
    recipient: '',
    purpose: '',
    keyPoints: '',
    constraints: '',
    roughDraft: '',
  });

  // 'subject' and 'body' store the generated letter content that appears on the right side.
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  
  // 'isGenerating' is a true/false flag that tells us if the AI is currently thinking and writing.
  // We use this to show loading spinners and disable buttons so the user doesn't click twice.
  const [isGenerating, setIsGenerating] = useState(false);
  
  // 'isSample' tells us if the current text is just a placeholder example or something the user/AI actually wrote.
  const [isSample, setIsSample] = useState(false);
  
  // 'agents' stores the list of AI personas (like the Researcher, Writer, Editor) and their current status.
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  
  // 'systemInstructions' are the core rules we give to the AI so it knows how to behave generally.
  const [systemInstructions, setSystemInstructions] = useState<string[]>([
    'Do not fabricate facts or exaggerate claims.',
    'Do not provide legal or medical advice.',
    'Avoid manipulation or harmful language.',
    'Preserve the user\'s intent above all else.',
    'If a request is unsafe, explain briefly and provide a safe alternative.',
  ]);
  
  // These true/false flags control whether certain popups or sidebars are visible on the screen.
  const [showAITeam, setShowAITeam] = useState(false); // Shows the little AI status popup
  const [showWritersRoom, setShowWritersRoom] = useState(false); // Shows the big settings modal
  const [showAgentInspectionModal, setShowAgentInspectionModal] = useState(false); // Controls the inspection modal
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null); // Tracks which agent is selected for inspection
  const [showMobileSidebar, setShowMobileSidebar] = useState(true); // Controls the left panel on small screens
  const [activeTab, setActiveTab] = useState<'workspace' | 'diagram'>('workspace'); // Controls the main content view

  // 'history' stores a list of previously generated letters.
  // We initialize it by trying to read from the browser's 'localStorage' (like a small hard drive for websites).
  const [history, setHistory] = useState<Draft[]>(() => {
    const saved = localStorage.getItem('lettersmith_history');
    return saved ? JSON.parse(saved) : []; // If we found saved history, use it. Otherwise, start with an empty list [].
  });

  // --- EFFECTS ---
  // 'useEffect' lets us run some code automatically when certain things change.
  // Here, whenever the 'history' state changes, we save the new history back to the browser's localStorage.
  useEffect(() => {
    localStorage.setItem('lettersmith_history', JSON.stringify(history));
  }, [history]);

  // --- HELPER FUNCTIONS ---

  // This function is passed to the AI generation functions to receive real-time updates on agent statuses.
  const handleAgentUpdate = (updatedAgents: Agent[]) => {
    setAgents(updatedAgents);
  };

  // This function takes a new subject and body and adds it to our history list.
  const saveToHistory = (newSubject: string, newBody: string) => {
    if (!newBody.trim()) return; // Don't save empty drafts
    
    // Create a new draft object with a unique ID (based on the current time)
    const newDraft: Draft = {
      id: Date.now().toString(),
      subject: newSubject,
      body: newBody,
      createdAt: Date.now(),
    };
    
    // Add the new draft to the beginning of the list, and keep only the latest 50 items.
    setHistory(prev => [newDraft, ...prev].slice(0, 50));
  };

  // This function makes the AI team panel look like it's doing work by changing the status of each agent one by one.
  const runAgentSimulation = async () => {
    // First, set everyone to 'idle' (waiting)
    setAgents(INITIAL_AGENTS.map(a => ({ ...a, status: 'idle' })));
    setShowAITeam(true); // Show the panel
    
    // Loop through each agent
    for (let i = 0; i < agents.length; i++) {
      // Set the current agent to 'running'
      setAgents(prev => prev.map((a, index) => 
        index === i ? { ...a, status: 'running' } : a
      ));
      
      // Wait for a random amount of time (between 0.8 and 1.8 seconds) to simulate them "thinking"
      await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1000));
      
      // Set the current agent to 'done'
      setAgents(prev => prev.map((a, index) => 
        index === i ? { ...a, status: 'done' } : a
      ));
    }
    
    // Hide the panel after 2 seconds when everyone is done
    setTimeout(() => setShowAITeam(false), 2000);
  };

  // The AI gives us back one big chunk of text. This function splits it into the 'Subject' and the 'Body'.
  const parseOutput = (text: string) => {
    const lines = text.split('\n'); // Split the text into individual lines
    let newSubject = '';
    let newBody = '';
    let isBody = false;

    // Go through each line
    for (const line of lines) {
      // If the line starts with "Subject:", grab the rest of the line as the subject
      if (line.toLowerCase().startsWith('subject:')) {
        newSubject = line.substring(8).trim();
      } else if (!isBody && line.trim() === '') {
        // Skip empty lines before the actual body starts
      } else {
        // Everything else belongs to the body
        isBody = true;
        newBody += line + '\n';
      }
    }

    // Update our state with the new subject and body so it shows up on screen
    setSubject(newSubject);
    setBody(newBody.trim());
    return { newSubject, newBody: newBody.trim() };
  };

  // This function runs when the user clicks the "Generate" button.
  const handleGenerate = async () => {
    setIsGenerating(true); // Turn on the loading state
    setIsSample(false); // It's not a sample anymore
    setSubject('Generating...'); // Clear the old subject
    setBody(''); // Clear the old body
    
    // On small screens, hide the left sidebar so the user can see the generated text on the right
    if (window.innerWidth < 768) {
      setShowMobileSidebar(false);
    }
    
    // Set all agents to working status
    const workingAgents = agents.map(a => ({ ...a, status: 'working' as const }));
    setAgents(workingAgents);
    setShowAITeam(true);

    try {
      // Call our AI function (generateLetter) and pass it the user's input, our agents, and instructions.
      // The last argument is a callback function that runs every time the AI sends us a new chunk of text (streaming).
      const { fullText, updatedAgents } = await generateLetter(input, workingAgents, systemInstructions, (chunk) => {
        parseOutput(chunk); // Parse and display the text as it comes in
      }, handleAgentUpdate);
      
      // Update agents with runtime data
      setAgents(updatedAgents);

      // Once it's completely finished, parse the final text and save it to history
      const { newSubject, newBody } = parseOutput(fullText);
      saveToHistory(newSubject, newBody);
    } catch (error) {
      console.error('Failed to generate letter:', error);
      // If something goes wrong, show an error status on the agents
      setAgents(prev => prev.map(a => ({ ...a, status: 'idle' })));
    } finally {
      // Turn off the loading state whether it succeeded or failed
      setIsGenerating(false);
      setTimeout(() => setShowAITeam(false), 2000);
    }
  };

  // This function runs when the user clicks one of the quick action buttons (like "Shorten" or "Make more formal").
  const handleRefine = async (action: string) => {
    if (!body) return; // Don't do anything if there's no text to refine
    setIsGenerating(true);
    setIsSample(false);
    
    // Set agents to working
    const workingAgents = agents.map(a => ({ ...a, status: 'working' as const }));
    setAgents(workingAgents);
    setShowAITeam(true);

    try {
      // Combine the current subject and body so the AI knows what it's refining
      const currentText = `${subject ? `Subject: ${subject}\n\n` : ''}${body}`;
      
      // Call our AI refinement function
      const { fullText, updatedAgents } = await refineLetter(currentText, action, workingAgents, systemInstructions, (chunk) => {
        parseOutput(chunk);
      }, handleAgentUpdate);
      
      // Update agents with runtime data
      setAgents(updatedAgents);

      const { newSubject, newBody } = parseOutput(fullText);
      saveToHistory(newSubject, newBody);
      
    } catch (error) {
      console.error('Failed to refine letter:', error);
      setAgents(prev => prev.map(a => ({ ...a, status: 'idle' })));
    } finally {
      setIsGenerating(false);
      setTimeout(() => setShowAITeam(false), 2000);
    }
  };

  // Updates the body text when the user types directly into the right panel
  const handleBodyChange = (newBody: string) => {
    setBody(newBody);
    if (isSample) setIsSample(false);
  };

  // Updates the subject text when the user types directly into the right panel
  const handleSubjectChange = (newSubject: string) => {
    setSubject(newSubject);
    if (isSample) setIsSample(false);
  };

  // --- RENDER ---
  // This is what actually gets drawn on the screen. It uses HTML-like syntax called JSX.
  return (
    <div className="flex h-screen bg-white font-sans overflow-hidden relative">
      {/* Mobile Sidebar Toggle */}
      <button
        onClick={() => setShowMobileSidebar(!showMobileSidebar)}
        className="md:hidden absolute top-6 right-6 z-50 p-2 bg-stone-900 text-white rounded-full shadow-lg"
      >
        {showMobileSidebar ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Left Panel - Input (Black) */}
      <div className={`
        absolute md:relative z-40 h-full w-full md:w-[320px] lg:w-[400px] flex-shrink-0 border-r border-stone-800 transition-transform duration-300 ease-in-out
        ${showMobileSidebar ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <Sidebar
          input={input}
          onChange={setInput}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
        />
      </div>

      {/* Right Panel - Workspace (White) */}
      <div className="flex-1 relative z-0 min-w-0 h-full flex">
        <div className="flex-1 flex flex-col min-w-0 h-full border-r border-stone-100">
          {/* Tab Switcher */}
          <div className="h-14 border-b border-stone-100 flex items-center px-6 gap-6 bg-white shrink-0">
            <button
              onClick={() => setActiveTab('workspace')}
              className={`h-full flex items-center gap-2 text-sm font-medium border-b-2 transition-all ${
                activeTab === 'workspace' 
                  ? 'border-stone-900 text-stone-900' 
                  : 'border-transparent text-stone-400 hover:text-stone-600'
              }`}
            >
              <Layout className="w-4 h-4" />
              Workspace
            </button>
            <button
              onClick={() => setActiveTab('diagram')}
              className={`h-full flex items-center gap-2 text-sm font-medium border-b-2 transition-all ${
                activeTab === 'diagram' 
                  ? 'border-stone-900 text-stone-900' 
                  : 'border-transparent text-stone-400 hover:text-stone-600'
              }`}
            >
              <Network className="w-4 h-4" />
              System Diagram
            </button>
          </div>

          <div className="flex-1 relative overflow-hidden">
            {activeTab === 'workspace' ? (
              <Workspace
                subject={subject}
                body={body}
                isGenerating={isGenerating}
                isSample={isSample}
                onBodyChange={handleBodyChange}
                onSubjectChange={handleSubjectChange}
                onRefine={handleRefine}
              />
            ) : (
              <div className="p-6 h-full">
                <SystemDiagram 
                  agents={agents} 
                  onSelectAgent={(id) => {
                    setSelectedAgentId(id);
                    setShowAgentInspectionModal(true);
                  }} 
                />
              </div>
            )}
          </div>

          {/* AI Team Toggle Button */}
          <button
            onClick={() => setShowAITeam(!showAITeam)}
            className="absolute bottom-6 left-6 p-3 bg-white border border-stone-200 rounded-full shadow-lg hover:shadow-xl transition-all text-stone-600 hover:text-stone-900 z-20 group"
            title="View AI Team"
          >
            <BotMessageSquare className="w-5 h-5" />
            <span className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2 py-1 bg-stone-800 text-white text-xs font-medium rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              AI Team Status
            </span>
          </button>

          {/* Writers Room Toggle Button */}
          <button
            onClick={() => setShowWritersRoom(true)}
            className="absolute bottom-6 left-20 px-4 py-2.5 bg-white border border-stone-200 rounded-full shadow-lg hover:shadow-xl transition-all text-stone-600 hover:text-stone-900 text-sm font-medium z-20 flex items-center gap-2"
          >
            <Settings2 className="w-4 h-4" />
            <span className="hidden sm:inline">Agent Room</span>
          </button>

          {/* System Inspection Toggle Button */}
          <button
            onClick={() => setShowAgentInspectionModal(true)}
            className="absolute bottom-6 left-60 px-4 py-2.5 bg-white border border-stone-200 rounded-full shadow-lg hover:shadow-xl transition-all text-stone-600 hover:text-stone-900 text-sm font-medium z-20 flex items-center gap-2"
          >
            <Cpu className="w-4 h-4" />
            <span className="hidden sm:inline">Inspect Agents</span>
          </button>
        </div>

        {/* Persistent AI Team Panel on the right */}
        <div className={`hidden lg:block transition-all duration-300 ease-in-out ${showAITeam ? 'w-80' : 'w-0'} overflow-hidden bg-stone-50`}>
          <AITeamPanel
            agents={agents}
            isOpen={showAITeam}
            onClose={() => setShowAITeam(false)}
          />
        </div>
      </div>

      {/* Mobile/Overlay AI Team Panel */}
      <div className="lg:hidden">
        <AITeamPanel
          agents={agents}
          isOpen={showAITeam}
          onClose={() => setShowAITeam(false)}
        />
      </div>

      <WritersRoomModal
        isOpen={showWritersRoom}
        onClose={() => setShowWritersRoom(false)}
        agents={agents}
        onUpdateAgents={setAgents}
        systemInstructions={systemInstructions}
        onUpdateInstructions={setSystemInstructions}
      />

      <AgentInspectionModal
        isOpen={showAgentInspectionModal}
        onClose={() => {
          setShowAgentInspectionModal(false);
          setSelectedAgentId(null);
        }}
        agents={agents}
        initialSelectedAgentId={selectedAgentId}
        onViewDiagram={() => {
          setShowAgentInspectionModal(false);
          setActiveTab('diagram');
        }}
      />
    </div>
  );
}
