/**
 * @file gemini.ts
 * @description Provides functions to interact with the Google Gemini AI API, handling the generation and refinement of letters using a multi-agent sequential process.
 */

import { GoogleGenAI } from '@google/genai';
import { LetterInput, Agent } from '../types';

// Initialize the Google Gemini AI client using our secret API key.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/**
 * Generates a new letter based on user input, using a multi-step agentic process.
 * Captures runtime data for each agent to support the Inspection Modal.
 *
 * @param {LetterInput} input - The details the user typed in
 * @param {Agent[]} agents - The list of AI personas
 * @param {string[]} systemInstructions - The custom rules
 * @param {(chunk: string) => void} onProgress - Callback for streaming the draft
 * @param {(agents: Agent[]) => void} onAgentUpdate - Callback for real-time agent status updates
 * @returns {Promise<{ fullText: string; updatedAgents: Agent[] }>} The final letter and updated agent data
 */
export async function generateLetter(
  input: LetterInput,
  agents: Agent[],
  systemInstructions: string[],
  onProgress: (chunk: string) => void,
  onAgentUpdate?: (agents: Agent[]) => void
): Promise<{ fullText: string; updatedAgents: Agent[] }> {
  
  const updatedAgents = [...agents];
  let executionOrder = 1;

  // Helper to update agent runtime data
  const updateAgent = (id: string, data: Partial<Agent>) => {
    const index = updatedAgents.findIndex(a => a.id === id);
    if (index !== -1) {
      updatedAgents[index] = {
        ...updatedAgents[index],
        ...data,
        lastRunTimestamp: Date.now(),
        executionOrder: executionOrder++,
        success: true,
      };
      // Notify caller of the update
      if (onAgentUpdate) {
        onAgentUpdate([...updatedAgents]);
      }
    }
  };

  try {
    // --- STEP 1: PLANNING (Project Coordinator) ---
    updateAgent('coordinator', { status: 'running' });
    const coordinator = updatedAgents.find(a => a.id === 'coordinator');
    const planPrompt = `
      You are the Project Coordinator. Analyze this request and create a structural plan for a letter.
      
      Type: ${input.type}
      Tone: ${input.tone}
      Recipient: ${input.recipient}
      Purpose: ${input.purpose}
      Key Points: ${input.keyPoints}
      Constraints: ${input.constraints}
      ${input.roughDraft ? `Notes: ${input.roughDraft}` : ''}
      
      Custom Instructions:
      ${systemInstructions.join('\n')}
      
      Output ONLY the structural plan (e.g., Paragraph 1: Intro, Paragraph 2: Details...).
    `;

    const planResponse = await ai.models.generateContent({
      model: coordinator?.model || 'gemini-3.1-pro-preview',
      contents: planPrompt,
      config: { temperature: coordinator?.temperature || 0.7 }
    });

    const plan = planResponse.text || "Plan generated.";
    updateAgent('coordinator', {
      systemPrompt: "You are the Project Coordinator. Analyze intent and plan structure.",
      lastInput: JSON.stringify(input, null, 2),
      lastOutput: plan,
      status: 'done'
    });

    // --- STEP 2: DRAFTING (Architect, Stylist, Coach) ---
    const draftingAgents = updatedAgents.filter(a => ['architect', 'stylist', 'coach'].includes(a.id));
    draftingAgents.forEach(a => updateAgent(a.id, { status: 'running' }));
    
    const draftingPrompt = `
      You are an expert writing team (Content Architect, Voice & Tone Stylist, Empathy Coach).
      Write a full draft of a letter based on this plan:
      
      PLAN:
      ${plan}
      
      ORIGINAL REQUEST:
      Type: ${input.type}
      Tone: ${input.tone}
      Recipient: ${input.recipient}
      
      Custom Instructions:
      ${systemInstructions.join('\n')}
      
      Formatting:
      - Start with "Subject: [Subject]"
      - Then the full letter.
    `;

    const draftingResponse = await ai.models.generateContentStream({
      model: 'gemini-3.1-pro-preview',
      contents: draftingPrompt,
      config: { temperature: 0.8 }
    });

    let draftText = '';
    for await (const chunk of draftingResponse) {
      if (chunk.text) {
        draftText += chunk.text;
        onProgress(draftText);
      }
    }

    draftingAgents.forEach(a => {
      updateAgent(a.id, {
        systemPrompt: `You are the ${a.name}. ${a.role}`,
        lastInput: plan,
        lastOutput: draftText,
        status: 'done'
      });
    });

    // --- STEP 3: REFINING (Editor, Ideator, Formatter, Guardian) ---
    const refiningAgents = updatedAgents.filter(a => ['editor', 'ideator', 'formatter', 'guardian'].includes(a.id));
    refiningAgents.forEach(a => updateAgent(a.id, { status: 'running' }));

    const refiningPrompt = `
      You are an expert editorial team (Grammar Editor, Creative Partner, Formatter, Ethics Guardian).
      Refine and polish this draft into a final, professional letter.
      
      DRAFT:
      ${draftText}
      
      Instructions:
      - Fix grammar and clarity.
      - Add a compelling hook or closing if needed.
      - Ensure standard letter formatting.
      - Check for bias or inappropriate language.
      
      Output ONLY the final polished letter.
    `;

    const refiningResponse = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: refiningPrompt,
      config: { temperature: 0.3 }
    });

    const finalLetter = refiningResponse.text || draftText;
    onProgress(finalLetter); // Update UI with final version

    refiningAgents.forEach(a => {
      updateAgent(a.id, {
        systemPrompt: `You are the ${a.name}. ${a.role}`,
        lastInput: draftText,
        lastOutput: finalLetter,
        status: 'done'
      });
    });

    return { fullText: finalLetter, updatedAgents };

  } catch (error) {
    console.error("Error in agentic generation:", error);
    return { fullText: "An error occurred.", updatedAgents };
  }
}

/**
 * Refines an existing letter based on a specific user instruction.
 *
 * @param {string} currentText - The letter as it is right now
 * @param {string} action - What the user wants to change
 * @param {Agent[]} agents - The list of AI personas
 * @param {string[]} systemInstructions - The custom rules
 * @param {(chunk: string) => void} onProgress - Callback for streaming
 * @param {(agents: Agent[]) => void} onAgentUpdate - Callback for real-time agent status updates
 * @returns {Promise<{ fullText: string; updatedAgents: Agent[] }>} The refined letter and updated agent data
 */
export async function refineLetter(
  currentText: string,
  action: string,
  agents: Agent[],
  systemInstructions: string[],
  onProgress: (chunk: string) => void,
  onAgentUpdate?: (agents: Agent[]) => void
): Promise<{ fullText: string; updatedAgents: Agent[] }> {
  
  const updatedAgents = [...agents];
  let executionOrder = 1;

  const updateAgent = (id: string, data: Partial<Agent>) => {
    const index = updatedAgents.findIndex(a => a.id === id);
    if (index !== -1) {
      updatedAgents[index] = {
        ...updatedAgents[index],
        ...data,
        lastRunTimestamp: Date.now(),
        executionOrder: executionOrder++,
        success: true,
      };
      if (onAgentUpdate) {
        onAgentUpdate([...updatedAgents]);
      }
    }
  };

  try {
    // Set all to running for refinement as it's a batch process
    updatedAgents.forEach(a => updateAgent(a.id, { status: 'running' }));

    const prompt = `
      You are an expert editorial team. Refine this letter based on the instruction: "${action}".
      
      CURRENT LETTER:
      ${currentText}
      
      Custom Instructions:
      ${systemInstructions.join('\n')}
      
      Output ONLY the revised letter.
    `;

    const response = await ai.models.generateContentStream({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
      config: { temperature: 0.7 }
    });

    let refinedText = '';
    for await (const chunk of response) {
      if (chunk.text) {
        refinedText += chunk.text;
        onProgress(refinedText);
      }
    }

    // All agents are considered "triggered" for a refinement
    updatedAgents.forEach(a => {
      updateAgent(a.id, {
        systemPrompt: `You are the ${a.name}. Refine the letter based on: ${action}`,
        lastInput: `Letter: ${currentText.substring(0, 50)}...\nAction: ${action}`,
        lastOutput: refinedText,
        status: 'done'
      });
    });

    return { fullText: refinedText, updatedAgents };

  } catch (error) {
    console.error("Error in agentic refinement:", error);
    return { fullText: currentText, updatedAgents };
  }
}

