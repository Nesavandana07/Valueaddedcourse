export interface MentorHealth {
  status: string;
  configured: boolean;
  provider: string;
  model: string;
  message: string;
}

export interface MentorChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export type MentorMode =
  | 'chat'
  | 'explain'
  | 'example'
  | 'line_by_line'
  | 'debug'
  | 'hint'
  | 'practice'
  | 'simpler'
  | 'check_answer';

export interface MentorChatPayload {
  message: string;
  language: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  topic: string;
  code?: string;
  mode: MentorMode;
  history: MentorChatTurn[];
  practiceQuestion?: string;
}

export interface MentorChatResponse {
  reply: string;
  provider: string;
  model: string;
  suggestedState: 'idle' | 'thinking' | 'explaining' | 'happy' | 'encouraging';
  verdict?: 'correct' | 'incorrect' | null;
}

export async function fetchMentorHealth(): Promise<MentorHealth | null> {
  try {
    const res = await fetch('/api/health', { method: 'GET' });
    if (!res.ok) return null;
    return (await res.json()) as MentorHealth;
  } catch {
    return null;
  }
}

export async function sendMentorChat(payload: MentorChatPayload): Promise<MentorChatResponse> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let errText = `Server returned HTTP ${res.status}.`;
    try {
      const data = await res.json();
      if (data?.detail) errText = String(data.detail);
    } catch {
      // Keep status message
    }
    throw new Error(errText);
  }

  return (await res.json()) as MentorChatResponse;
}
