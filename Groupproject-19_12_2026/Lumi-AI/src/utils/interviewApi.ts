import { AnswerEvaluation, Difficulty, ProgrammingLanguage } from '../types';

export interface ResumeParseResponse {
  filename: string;
  text: string;
  sections: {
    education: string[];
    skills: string[];
    projects: string[];
  };
  suggestedQuestions: string[];
}

export async function uploadAndParseResume(file: File): Promise<ResumeParseResponse> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch('/api/interview/resume-parse', {
    method: 'POST',
    body: form,
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { detail?: string } | null;
    throw new Error(data?.detail || `Resume upload failed (HTTP ${res.status}).`);
  }
  return (await res.json()) as ResumeParseResponse;
}

export interface InterviewEvalPayload {
  track: 'Technical' | 'Behavioral' | 'HR' | 'Mixed' | 'GD';
  role: string;
  difficulty: Difficulty;
  topic?: string;
  language?: string;
  question: string;
  answer: string;
}

export async function evaluateInterviewWithAI(payload: InterviewEvalPayload): Promise<AnswerEvaluation> {
  const res = await fetch('/api/interview/evaluate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { detail?: string } | null;
    throw new Error(data?.detail || `Evaluation failed (HTTP ${res.status}).`);
  }
  const parsed = (await res.json()) as Partial<AnswerEvaluation> & {
    detectedWeakTopic?: {
      topic?: string | null;
      language?: ProgrammingLanguage;
      reason?: string;
      codeExample?: string;
    } | null;
  };

  return {
    overall: Number(parsed.overall ?? 72),
    technical: Number(parsed.technical ?? 70),
    accuracy: Number(parsed.accuracy ?? parsed.technical ?? 70),
    communication: Number(parsed.communication ?? 75),
    problemSolving: Number(parsed.problemSolving ?? parsed.technical ?? 70),
    confidence: Number(parsed.confidence ?? 75),
    structure: Number(parsed.structure ?? 74),
    verdict: parsed.verdict || 'Good Effort',
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
    improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
    keywordsHit: [],
    keywordsMissed: [],
    fillerCount: 0,
    characterState: parsed.characterState,
    interviewerReply: parsed.interviewerReply,
    followUpQuestion: parsed.followUpQuestion,
    nextDifficulty: parsed.nextDifficulty,
    scoreRationale: parsed.scoreRationale,
    detectedWeakTopic:
      parsed.detectedWeakTopic && parsed.detectedWeakTopic.topic
        ? {
            topic: parsed.detectedWeakTopic.topic,
            language: parsed.detectedWeakTopic.language || 'python',
            reason: parsed.detectedWeakTopic.reason || 'Detected as an area for deeper review.',
            codeExample: parsed.detectedWeakTopic.codeExample,
          }
        : null,
    aiEvaluated: true,
    provider: parsed.provider,
  };
}

export async function generateGdPeerReply(
  topic: string,
  userMessage: string,
  history: { sender: string; text: string }[],
): Promise<{ sender: string; role: string; text: string }> {
  const res = await fetch('/api/interview/gd-turn', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, userMessage, history }),
  });
  if (!res.ok) {
    throw new Error(`GD turn failed (HTTP ${res.status})`);
  }
  return (await res.json()) as { sender: string; role: string; text: string };
}
