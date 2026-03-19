import { GoogleGenAI } from '@google/genai';
import { LetterInput, Agent } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateLetter(
  input: LetterInput, 
  agents: Agent[],
  systemInstructions: string[],
  onProgress: (chunk: string) => void
): Promise<string> {
  const agentDescriptions = agents.map(a => `- ${a.name}: ${a.role}`).join('\n');
  const customInstructions = systemInstructions.map((i, idx) => `${idx + 1}. ${i}`).join('\n');

  const prompt = `
You are PenPal.ai, a premium multi-agent AI writing assistant for professional and personal letters.
Your goal is to write a thoughtful, clear, and calm letter based on the following parameters.

Letter Type: ${input.type}
Tone: ${input.tone}
Recipient: ${input.recipient}
Purpose: ${input.purpose}
Key Points to Include:
${input.keyPoints}
Constraints/Deadline: ${input.constraints}
${input.roughDraft ? `Rough Draft / Notes:\n${input.roughDraft}` : ''}

Your virtual editorial team consists of:
${agentDescriptions}

Custom System Instructions:
${customInstructions}

Formatting Instructions:
- Provide a clear Subject line at the very beginning, formatted exactly as "Subject: [Your Subject Here]".
- Followed by a blank line, then the body of the letter.
- The letter should be highly readable, well-structured, and ready to send.
- Do not include any meta-commentary or explanations. Just output the subject and the letter.
`;

  const response = await ai.models.generateContentStream({
    model: 'gemini-3.1-pro-preview',
    contents: prompt,
    config: {
      systemInstruction: 'You are an expert editorial team crafting a perfect letter. Focus on clarity, empathy, and professionalism.',
      temperature: 0.7,
    },
  });

  let fullText = '';
  for await (const chunk of response) {
    if (chunk.text) {
      fullText += chunk.text;
      onProgress(fullText);
    }
  }

  return fullText;
}

export async function refineLetter(
  currentText: string, 
  action: string, 
  agents: Agent[],
  systemInstructions: string[],
  onProgress: (chunk: string) => void
): Promise<string> {
  const agentDescriptions = agents.map(a => `- ${a.name}: ${a.role}`).join('\n');
  const customInstructions = systemInstructions.map((i, idx) => `${idx + 1}. ${i}`).join('\n');

  const prompt = `
You are PenPal.ai, an expert editorial team.
Refine the following letter based on this instruction: "${action}".

Current Letter:
${currentText}

Your virtual editorial team consists of:
${agentDescriptions}

Custom System Instructions:
${customInstructions}

Formatting Instructions:
- Apply the refinement requested.
- Keep the Subject line if it exists, formatted as "Subject: [Your Subject Here]".
- Output only the revised letter (including subject). No meta-commentary.
`;

  const response = await ai.models.generateContentStream({
    model: 'gemini-3.1-pro-preview',
    contents: prompt,
    config: {
      systemInstruction: 'You are an expert editor refining a letter.',
      temperature: 0.7,
    },
  });

  let fullText = '';
  for await (const chunk of response) {
    if (chunk.text) {
      fullText += chunk.text;
      onProgress(fullText);
    }
  }

  return fullText;
}
