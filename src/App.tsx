import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Workspace } from './components/Workspace';
import { AITeamPanel } from './components/AITeamPanel';
import { WritersRoomModal } from './components/WritersRoomModal';
import { LetterInput, Agent, Draft } from './types';
import { INITIAL_AGENTS } from './lib/agents';
import { generateLetter, refineLetter } from './lib/gemini';
import { BotMessageSquare, Settings2, Menu, X } from 'lucide-react';

export default function App() {
  const [input, setInput] = useState<LetterInput>({
    type: 'Professional Email',
    tone: 'Friendly-Professional',
    recipient: '',
    purpose: '',
    keyPoints: '',
    constraints: '',
    roughDraft: '',
  });

  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSample, setIsSample] = useState(false);
  
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [systemInstructions, setSystemInstructions] = useState<string[]>([
    'Do not fabricate facts or exaggerate claims.',
    'Do not provide legal or medical advice.',
    'Avoid manipulation or harmful language.',
    'Preserve the user\'s intent above all else.',
    'If a request is unsafe, explain briefly and provide a safe alternative.',
  ]);
  const [showAITeam, setShowAITeam] = useState(false);
  const [showWritersRoom, setShowWritersRoom] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(true);

  const [history, setHistory] = useState<Draft[]>(() => {
    const saved = localStorage.getItem('lettersmith_history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('lettersmith_history', JSON.stringify(history));
  }, [history]);

  const saveToHistory = (newSubject: string, newBody: string) => {
    if (!newBody.trim()) return;
    const newDraft: Draft = {
      id: Date.now().toString(),
      subject: newSubject,
      body: newBody,
      createdAt: Date.now(),
    };
    setHistory(prev => [newDraft, ...prev].slice(0, 50)); // Keep last 50
  };

  // Simulate agent progress visually
  const runAgentSimulation = async () => {
    setAgents(INITIAL_AGENTS.map(a => ({ ...a, status: 'idle' })));
    setShowAITeam(true);
    
    for (let i = 0; i < agents.length; i++) {
      setAgents(prev => prev.map((a, index) => 
        index === i ? { ...a, status: 'running' } : a
      ));
      
      // Wait a bit to simulate work
      await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1000));
      
      setAgents(prev => prev.map((a, index) => 
        index === i ? { ...a, status: 'done' } : a
      ));
    }
    
    setTimeout(() => setShowAITeam(false), 2000);
  };

  const parseOutput = (text: string) => {
    const lines = text.split('\n');
    let newSubject = '';
    let newBody = '';
    let isBody = false;

    for (const line of lines) {
      if (line.toLowerCase().startsWith('subject:')) {
        newSubject = line.substring(8).trim();
      } else if (!isBody && line.trim() === '') {
        // skip empty lines before body
      } else {
        isBody = true;
        newBody += line + '\n';
      }
    }

    setSubject(newSubject);
    setBody(newBody.trim());
    return { newSubject, newBody: newBody.trim() };
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setIsSample(false);
    setSubject('');
    setBody('');
    
    if (window.innerWidth < 768) {
      setShowMobileSidebar(false);
    }
    
    // Start simulation in background
    runAgentSimulation();

    try {
      const fullText = await generateLetter(input, agents, systemInstructions, (chunk) => {
        parseOutput(chunk);
      });
      const { newSubject, newBody } = parseOutput(fullText);
      saveToHistory(newSubject, newBody);
    } catch (error) {
      console.error('Failed to generate letter:', error);
      // Show error state on agents
      setAgents(prev => prev.map(a => a.status === 'running' ? { ...a, status: 'error' } : a));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefine = async (action: string) => {
    if (!body) return;
    setIsGenerating(true);
    setIsSample(false);
    
    // Quick simulation for refinement
    setAgents(INITIAL_AGENTS.map(a => ({ ...a, status: 'idle' })));
    setShowAITeam(true);
    setAgents(prev => prev.map((a, i) => i === 2 || i === 4 ? { ...a, status: 'running' } : a)); // Stylist & Editor

    try {
      const currentText = `${subject ? `Subject: ${subject}\n\n` : ''}${body}`;
      const fullText = await refineLetter(currentText, action, agents, systemInstructions, (chunk) => {
        parseOutput(chunk);
      });
      const { newSubject, newBody } = parseOutput(fullText);
      saveToHistory(newSubject, newBody);
      setAgents(prev => prev.map((a, i) => i === 2 || i === 4 ? { ...a, status: 'done' } : a));
    } catch (error) {
      console.error('Failed to refine letter:', error);
      setAgents(prev => prev.map(a => a.status === 'running' ? { ...a, status: 'error' } : a));
    } finally {
      setIsGenerating(false);
      setTimeout(() => setShowAITeam(false), 2000);
    }
  };

  const handleBodyChange = (newBody: string) => {
    setBody(newBody);
    if (isSample) setIsSample(false);
  };

  const handleSubjectChange = (newSubject: string) => {
    setSubject(newSubject);
    if (isSample) setIsSample(false);
  };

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
      <div className="flex-1 relative z-0 min-w-0 h-full">
        <Workspace
          subject={subject}
          body={body}
          isGenerating={isGenerating}
          isSample={isSample}
          onBodyChange={handleBodyChange}
          onSubjectChange={handleSubjectChange}
          onRefine={handleRefine}
        />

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
      </div>

      <AITeamPanel
        agents={agents}
        isOpen={showAITeam}
        onClose={() => setShowAITeam(false)}
      />

      <WritersRoomModal
        isOpen={showWritersRoom}
        onClose={() => setShowWritersRoom(false)}
        agents={agents}
        onUpdateAgents={setAgents}
        systemInstructions={systemInstructions}
        onUpdateInstructions={setSystemInstructions}
      />
    </div>
  );
}
