export type LetterType =
  | 'Formal Letter'
  | 'Semi-formal'
  | 'Casual'
  | 'Professional Email';

export type ToneType =
  | 'Friendly-Professional'
  | 'Formal'
  | 'Warm'
  | 'Direct'
  | 'Persuasive';

export interface LetterInput {
  type: LetterType;
  tone: ToneType | string;
  recipient: string;
  purpose: string;
  keyPoints: string;
  constraints: string;
  roughDraft?: string;
}

export interface Draft {
  id: string;
  subject: string;
  body: string;
  createdAt: number;
}

export type AgentStatus = 'idle' | 'running' | 'done' | 'error';

export interface Agent {
  id: string;
  name: string;
  role: string;
  status: AgentStatus;
}

