import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Clock,
  CheckCircle2,
  Square,
  Lightbulb,
  User,
  Code2,
  AlertTriangle,
  Play,
  Loader2,
  Info,
} from 'lucide-react';
import { LIVE_ROOM_QUESTIONS } from '../data/interviewData';
import { AnswerEvaluation, Difficulty, RobotExpression, WeakTopicEntry } from '../types';
import { evaluateAnswerText, formatDuration } from '../utils/evaluators';
import { evaluateInterviewWithAI } from '../utils/interviewApi';
import { useSpeech } from '../utils/useSpeech';
import { useApp } from '../context/AppContext';
import { RobotCompanion } from '../components/RobotCompanion';
import { ProgressRing } from '../components/ProgressRing';

export const AIInterviewRoomPage: React.FC = () => {
  const {
    profile,
    settings,
    updateSettings,
    roomConfig,
    setRoomConfig,
    setActivePage,
    recordModuleScore,
    addWeakTopic,
    sendWeakTopicToMentor,
  } = useApp();

  const [sessionTrack, setSessionTrack] = useState(roomConfig.track);
  const [difficulty, setDifficulty] = useState<Difficulty>(roomConfig.difficulty);
  const [introDone, setIntroDone] = useState(false);

  const questions =
    sessionTrack === 'Mixed'
      ? LIVE_ROOM_QUESTIONS
      : LIVE_ROOM_QUESTIONS.filter((q) => q.track === sessionTrack);
  const activeQuestions = questions.length ? questions : LIVE_ROOM_QUESTIONS;

  const [qIndex, setQIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [autoListen, setAutoListen] = useState(false);
  const [conversationLog, setConversationLog] = useState<{ role: 'ai' | 'user'; text: string }[]>([]);
  const [robotExpr, setRobotExpr] = useState<RobotExpression>('interviewer');
  const [speechBubble, setSpeechBubble] = useState<string>(
    `Hello ${profile.name.split(' ')[0]}! I’m Lumi, your AI interviewer. Begin whenever you’re ready. Your camera and microphone stay off until you choose to enable them.`,
  );
  const [showTip, setShowTip] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluations, setEvaluations] = useState<Record<string, AnswerEvaluation>>({});
  const [detectedWeaks, setDetectedWeaks] = useState<WeakTopicEntry[]>([]);
  const [activeFollowUp, setActiveFollowUp] = useState<string | null>(null);
  const [sessionEnded, setSessionEnded] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const {
    sttSupported,
    isListening,
    isSpeaking,
    speechError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  } = useSpeech(settings.speechRate);

  const currentQ = activeQuestions[qIndex] || activeQuestions[0];
  const displayedPrompt = activeFollowUp || currentQ.question;
  const currentEval = evaluations[currentQ.id];
  const progressPct = Math.round(((qIndex + (currentEval ? 1 : 0)) / activeQuestions.length) * 100);

  // Live timer
  useEffect(() => {
    if (sessionEnded || !introDone) return;
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, [sessionEnded, introDone]);

  // Speak question and auto-activate microphone right after AI finishes speaking
  useEffect(() => {
    if (!introDone || sessionEnded) return;
    setShowTip(false);
    setConversationLog((prev) => {
      if (prev.length > 0 && prev[prev.length - 1].role === 'ai' && prev[prev.length - 1].text === displayedPrompt) {
        return prev;
      }
      return [...prev, { role: 'ai', text: displayedPrompt }];
    });
    if (settings.voiceEnabled) {
      setRobotExpr('talking');
      speak(displayedPrompt, () => {
        setRobotExpr('interviewer');
        if (autoListen && sttSupported && !sessionEnded) {
          startListening((transcript) => {
            setAnswer(transcript);
          });
        }
      });
    } else {
      setRobotExpr('interviewer');
    }
  }, [currentQ.id, activeFollowUp, introDone, sessionEnded]);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);

  const requestCameraPreview = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Webcam preview unavailable — continue with avatar & voice/text.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
      setCameraError('');
      requestAnimationFrame(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      });
    } catch {
      setCameraError('Camera permission was not granted. You can continue without a preview.');
    }
  };

  const toggleCamera = async () => {
    if (cameraOn) {
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
      setCameraOn(false);
      setCameraError('');
      return;
    }
    await requestCameraPreview();
  };

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
      setRobotExpr('interviewer');
      return;
    }
    const ok = startListening((transcript) => {
      setAnswer(transcript);
    });
    if (ok) {
      setRobotExpr('idle');
    }
  };

  const handleBegin = () => {
    setIntroDone(true);
    setConversationLog([]);
    setRobotExpr(settings.voiceEnabled ? 'talking' : 'interviewer');
    setSpeechBubble('Let’s begin! Camera and microphone remain off unless you enable them.');
  };

  const handleEvaluate = async () => {
    if (!answer.trim() || evaluating) return;
    if (isListening) stopListening();
    stopSpeaking();

    setEvaluating(true);
    setConversationLog((prev) => [...prev, { role: 'user', text: answer.trim() }]);
    setRobotExpr('thinking');
    setSpeechBubble('Analyzing your response for accuracy, depth, and clarity…');

    let ev: AnswerEvaluation;
    try {
      ev = await evaluateInterviewWithAI({
        track: currentQ.track,
        role: roomConfig.role,
        difficulty,
        topic: currentQ.topic,
        language: currentQ.language || 'python',
        question: displayedPrompt,
        answer,
      });
    } catch {
      const local = evaluateAnswerText(answer, currentQ.keywords, 'interview response');
      const needsWork = local.overall < 76;
      ev = {
        ...local,
        accuracy: Math.max(45, Math.min(96, local.technical + (local.keywordsHit.length * 2 - 4))),
        problemSolving: Math.max(48, Math.min(95, Math.round(local.technical * 0.6 + local.structure * 0.4))),
        interviewerReply: needsWork
          ? `Good start on ${currentQ.topic}! You covered ${local.keywordsHit.length} core concepts, and adding concrete examples will strengthen it.`
          : `Strong explanation on ${currentQ.topic}! Your structure and key concepts came through clearly.`,
        followUpQuestion: currentQ.followUp,
        nextDifficulty: local.overall >= 82 ? 'Advanced' : local.overall >= 65 ? 'Intermediate' : 'Beginner',
        scoreRationale: {
          technical: `Hit ${local.keywordsHit.length}/${currentQ.keywords.length} expected technical keywords for ${currentQ.topic}.`,
          accuracy: 'Estimated from concept coverage and clarity (configure backend/.env for full live AI grading).',
          communication: `Measured clarity, sentence completeness, and ${local.fillerCount} filler word(s).`,
          problemSolving: 'Evaluated from logical structure and tradeoff reasoning.',
        },
        detectedWeakTopic:
          needsWork && currentQ.track === 'Technical'
            ? {
                topic: currentQ.topic,
                language: currentQ.language || 'python',
                reason: `Incomplete coverage of ${currentQ.topic} (${local.keywordsHit.length}/${currentQ.keywords.length} key points mentioned).`,
                codeExample: currentQ.codeExample,
              }
            : null,
        aiEvaluated: false,
      };
    }

    setEvaluations((prev) => ({ ...prev, [activeFollowUp ? `${currentQ.id}-fu` : currentQ.id]: ev }));
    setEvaluating(false);

    if (ev.nextDifficulty) setDifficulty(ev.nextDifficulty);
    if (ev.interviewerReply) {
      setSpeechBubble(ev.interviewerReply);
      setConversationLog((prev) => [...prev, { role: 'ai', text: ev.interviewerReply! }]);
      if (settings.voiceEnabled) {
        const spokenTurn = ev.followUpQuestion
          ? `${ev.interviewerReply} Here is a follow-up question: ${ev.followUpQuestion}`
          : ev.interviewerReply;
        setRobotExpr('talking');
        speak(spokenTurn, () => {
          setRobotExpr(ev.detectedWeakTopic ? 'confused' : ev.overall >= 78 ? 'happy' : 'encouraging');
        });
      }
    }

    if (ev.detectedWeakTopic) {
      const entry = addWeakTopic({
        topic: ev.detectedWeakTopic.topic,
        language: ev.detectedWeakTopic.language,
        source: 'interview_room',
        severity: ev.overall < 60 ? 'high' : 'medium',
        reason: ev.detectedWeakTopic.reason,
        codeExample: ev.detectedWeakTopic.codeExample || currentQ.codeExample,
      });
      setDetectedWeaks((prev) => (prev.some((w) => w.topic === entry.topic) ? prev : [...prev, entry]));
      setRobotExpr('confused');
    } else if (ev.overall >= 82) {
      setRobotExpr('happy');
    } else if (ev.overall >= 68) {
      setRobotExpr('encouraging');
    } else {
      setRobotExpr('confused');
    }
  };

  const handleAskFollowUp = () => {
    const fu = currentEval?.followUpQuestion || currentQ.followUp;
    setActiveFollowUp(fu);
    setAnswer('');
    setSpeechBubble('Let’s dig a bit deeper based on your previous answer.');
  };

  const handleNextQuestion = () => {
    setActiveFollowUp(null);
    setAnswer('');
    if (qIndex < activeQuestions.length - 1) {
      setQIndex((i) => i + 1);
      setSpeechBubble('Great — moving to the next question.');
    } else {
      handleEndSession();
    }
  };

  const handleEndSession = () => {
    stopListening();
    stopSpeaking();
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setCameraOn(false);
    const evList = Object.values(evaluations);
    if (evList.length > 0) {
      const avg = Math.round(evList.reduce((a, b) => a + b.overall, 0) / evList.length);
      recordModuleScore(
        sessionTrack === 'Technical' ? 'technical' : sessionTrack === 'Behavioral' ? 'behavioral' : 'hr',
        avg,
        `Live AI Interview Room (${sessionTrack})`,
      );
      setRobotExpr(avg >= 78 ? 'celebrating' : 'farewell');
    } else {
      // Never record fake/artificial interview scores when no answers were submitted
      setRobotExpr('farewell');
    }
    setSessionEnded(true);
  };

  // ---------------- Performance Report View ----------------
  if (sessionEnded) {
    const evList = Object.values(evaluations);
    const hasAnswers = evList.length > 0;
    const avg = (pick: (e: AnswerEvaluation) => number) =>
      hasAnswers ? Math.round(evList.reduce((a, b) => a + pick(b), 0) / evList.length) : 0;

    const avgOverall = avg((e) => e.overall);
    const avgTech = avg((e) => e.technical);
    const avgAccuracy = avg((e) => e.accuracy ?? e.technical);
    const avgComm = avg((e) => e.communication);
    const avgPS = avg((e) => e.problemSolving ?? e.structure);

    const allStrengths = Array.from(new Set(evList.flatMap((e) => e.strengths))).slice(0, 4);
    const allImprovements = Array.from(new Set(evList.flatMap((e) => e.improvements))).slice(0, 4);

    return (
      <div className="max-w-4xl mx-auto glass-card rounded-[32px] p-6 sm:p-8 space-y-6 animate-fade-in-up">
        <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          <RobotCompanion expression={avgOverall >= 78 ? 'celebrating' : 'encouraging'} size="lg" showBadge />
          <div className="space-y-2 flex-1">
            <span className="rounded-full bg-violet-500/12 px-3 py-1 text-xs font-bold text-violet-700 dark:text-violet-300">
              Performance Report • {sessionTrack} • {formatDuration(elapsed)}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {hasAnswers ? `Session complete, ${profile.name.split(' ')[0]}!` : 'Session ended before any answer'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-violet-200/80">
              {hasAnswers
                ? `You completed ${evList.length} evaluated response(s). Final adaptive difficulty reached: `
                : 'No answers were submitted, so no score was saved to your profile. Difficulty level: '}
              <strong>{difficulty}</strong>.
            </p>
          </div>
          <ProgressRing value={avgOverall} size={108} strokeWidth={10} sublabel="Overall" />
        </div>

        {/* Detailed Metric Cards with Rationales */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              label: 'Technical Knowledge',
              score: avgTech,
              note: evList[0]?.scoreRationale?.technical || 'Based on depth of concepts and core terminology covered.',
            },
            {
              label: 'Answer Accuracy',
              score: avgAccuracy,
              note: evList[0]?.scoreRationale?.accuracy || 'Reflects factual alignment with benchmark expectations.',
            },
            {
              label: 'Communication Quality',
              score: avgComm,
              note: evList[0]?.scoreRationale?.communication || 'Based on clarity, structure, conciseness, and filler words.',
            },
            {
              label: 'Problem-Solving',
              score: avgPS,
              note: evList[0]?.scoreRationale?.problemSolving || 'Measures tradeoff reasoning and step-by-step logic.',
            },
          ].map((m) => (
            <div key={m.label} className="rounded-2xl bg-white/65 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 p-4 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-300/75">{m.label}</p>
              <p className="text-2xl font-extrabold gradient-text">{m.score}%</p>
              <p className="text-[11px] text-slate-600 dark:text-violet-200/80 leading-snug">{m.note}</p>
            </div>
          ))}
        </div>

        {/* Strengths & Improvements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-emerald-500/8 border border-emerald-500/25 p-4 space-y-2">
            <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Strong Areas
            </p>
            {(allStrengths.length ? allStrengths : ['Stayed composed and completed the mock interview session.']).map((s, i) => (
              <p key={i} className="text-xs text-slate-700 dark:text-emerald-100/90">• {s}</p>
            ))}
          </div>

          <div className="rounded-2xl bg-amber-500/8 border border-amber-500/25 p-4 space-y-2">
            <p className="text-xs font-extrabold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> Suggested Improvements
            </p>
            {(allImprovements.length ? allImprovements : ['Add concrete metrics and real-world code tradeoffs to strengthen future answers.']).map((s, i) => (
              <p key={i} className="text-xs text-slate-700 dark:text-amber-100/90">• {s}</p>
            ))}
          </div>
        </div>

        {/* Weak Topics Transfer to Coding Mentor */}
        {detectedWeaks.length > 0 && (
          <div className="rounded-2xl bg-violet-600/10 border border-violet-500/35 p-5 space-y-3">
            <p className="text-sm font-extrabold text-violet-800 dark:text-violet-200 flex items-center gap-2">
              <Code2 className="w-4 h-4" /> Recommended Learning Activities (Synced to Coding Mentor)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {detectedWeaks.map((wt) => (
                <div key={wt.id} className="rounded-xl bg-white/80 dark:bg-[#16112e] border border-violet-200/60 dark:border-white/10 p-3.5 flex flex-col justify-between gap-2.5">
                  <div>
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">{wt.topic} ({wt.language.toUpperCase()})</p>
                    <p className="text-[11px] text-slate-600 dark:text-violet-200/80 mt-0.5">{wt.reason}</p>
                  </div>
                  <button
                    onClick={() => sendWeakTopicToMentor(wt)}
                    className="btn-primary !py-1.5 !px-3 !text-xs w-full"
                  >
                    Practice with Coding Mentor <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Transparent Disclaimer */}
        <div className="rounded-2xl bg-slate-500/8 border border-slate-400/20 px-4 py-3 flex items-start gap-2.5 text-[11px] text-slate-600 dark:text-violet-200/75">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-violet-500" />
          <span>
            Note: These AI-generated and rubric scores are structured <strong>practice feedback</strong> designed to help you improve. They are not an objectively validated measure of employability or hiring readiness.
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => {
              setSessionEnded(false);
              setIntroDone(false);
              setQIndex(0);
              setActiveFollowUp(null);
              setAnswer('');
              setElapsed(0);
              setEvaluations({});
              setDetectedWeaks([]);
              setRobotExpr('interviewer');
            }}
            className="btn-secondary px-5 py-3"
          >
            Start New Session
          </button>
          <button onClick={() => setActivePage('progress')} className="btn-primary px-5 py-3">
            View Shared Skill Profile <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in-up">
      {/* Studio Top Bar */}
      <div className="glass-card rounded-3xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setActivePage('interviews')}
            className="rounded-xl p-2 bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:bg-violet-500/20"
            aria-label="Exit studio"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <p className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
              Live AI Interview Studio
              <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                {difficulty}
              </span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-violet-300/75">
              {introDone ? `Question ${qIndex + 1} of ${activeQuestions.length} • ${currentQ.topic}` : 'Interviewer Introduction'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 rounded-xl bg-white/60 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-violet-200 cursor-pointer">
            <input
              type="checkbox"
              checked={autoListen}
              onChange={(e) => setAutoListen(e.target.checked)}
              title="When enabled, voice recognition starts after Lumi asks a question. Your browser may request microphone permission."
              className="rounded border-violet-300 text-violet-600"
            />
            Auto-listen (mic)
          </label>
          {(['Mixed', 'Technical', 'Behavioral', 'HR'] as const).map((tr) => (
            <button
              key={tr}
              onClick={() => {
                setSessionTrack(tr);
                setRoomConfig({ ...roomConfig, track: tr });
                setQIndex(0);
                setActiveFollowUp(null);
                setAnswer('');
              }}
              className={`rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                sessionTrack === tr
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                  : 'bg-white/60 dark:bg-white/5 text-slate-600 dark:text-violet-200 border border-violet-200/50 dark:border-white/10'
              }`}
            >
              {tr}
            </button>
          ))}
          <div className="flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-3 py-1.5 text-xs font-mono font-bold">
            <Clock className="w-3.5 h-3.5 text-violet-300" /> {formatDuration(elapsed)}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full rounded-full bg-violet-200/60 dark:bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-600 via-indigo-500 to-blue-500 transition-all duration-500"
          style={{ width: `${introDone ? progressPct : 8}%` }}
        />
      </div>

      {/* Main Split Video Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* AI Robot Interviewer Stage */}
        <div className="lg:col-span-7 relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#19103c] via-[#13183b] to-[#0f172a] border border-violet-400/25 p-6 text-white flex flex-col justify-between min-h-[410px] shadow-glow">
          <div className="pointer-events-none absolute -top-20 -left-20 h-64 w-64 rounded-full bg-violet-600/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-blue-600/30 blur-3xl" />

          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-violet-300" /> Lumi • AI Interviewer
            </span>
            <div className="flex items-center gap-1.5 h-6">
              {(isSpeaking || robotExpr === 'talking' || evaluating) &&
                Array.from({ length: 7 }).map((_, i) => <span key={i} className="eq-bar" />)}
            </div>
          </div>

          <div className="relative z-10 my-4 flex flex-col items-center">
            <RobotCompanion
              expression={isSpeaking ? 'talking' : robotExpr}
              size="xl"
              speakingRing={isSpeaking || isListening}
              animated
              showBadge
            />
          </div>

          {/* Live Question or Intro Card */}
          <div className="relative z-10 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 p-4 space-y-2.5">
            {!introDone ? (
              <>
                <p className="text-[10px] font-bold uppercase tracking-wider text-sky-300">Interviewer Introduction</p>
                <p className="text-sm sm:text-base font-semibold leading-relaxed text-white">“{speechBubble}”</p>
                <button onClick={handleBegin} className="btn-primary !py-2 !px-4 !text-xs mt-1">
                  <Play className="w-3.5 h-3.5" /> Begin Interview (Q1 of {activeQuestions.length})
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-violet-200">
                  <span>{activeFollowUp ? 'Follow-Up Question' : `${currentQ.track} • ${currentQ.topic}`}</span>
                  <button
                    onClick={() => setShowTip((v) => !v)}
                    className="inline-flex items-center gap-1 text-sky-300 hover:text-white"
                  >
                    <Lightbulb className="w-3 h-3" /> {showTip ? 'Hide Tip' : 'Show Tip'}
                  </button>
                </div>
                <p className="text-sm sm:text-base font-semibold leading-relaxed text-white">“{displayedPrompt}”</p>
                {showTip && (
                  <p className="text-xs text-sky-200/95 border-t border-white/10 pt-2">Tip: {currentQ.tip}</p>
                )}
              </>
            )}
          </div>
        </div>

        {/* Student Preview & Answer Controls */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-violet-950 via-slate-900 to-indigo-950 border border-violet-300/25 min-h-[225px] flex items-center justify-center">
            {cameraOn ? (
              <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover scale-x-[-1]" />
            ) : (
              <div className="text-center p-6 space-y-2">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-violet-600/40 to-blue-600/40 border border-white/20 text-white">
                  <User className="w-8 h-8" />
                </div>
                <p className="text-sm font-bold text-white">{profile.name}</p>
                <p className="text-[11px] text-violet-200/75">{cameraError || 'Camera paused — optional preview'}</p>
              </div>
            )}

            <span className="absolute top-3 left-3 rounded-full bg-black/50 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white">
              {isListening ? '● Listening…' : isSpeaking ? '● Lumi Speaking' : 'Candidate Preview'}
            </span>

            <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-2.5">
              <button
                onClick={handleMicToggle}
                disabled={!introDone}
                className={`flex h-11 w-11 items-center justify-center rounded-full border transition shadow-lg disabled:opacity-45 ${
                  isListening
                    ? 'bg-rose-500 border-rose-300 text-white animate-pulse'
                    : 'bg-white/15 backdrop-blur-md border-white/20 text-white hover:bg-violet-600'
                }`}
                title={isListening ? 'Stop listening' : sttSupported ? 'Start voice input (your browser may ask permission)' : 'Voice unavailable — use text'}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              <button
                onClick={toggleCamera}
                className={`flex h-11 w-11 items-center justify-center rounded-full border transition shadow-lg ${
                  cameraOn ? 'bg-violet-600 border-violet-300 text-white' : 'bg-white/15 backdrop-blur-md border-white/20 text-white hover:bg-violet-600'
                }`}
                title="Toggle optional camera preview (your browser will ask permission)"
              >
                {cameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </button>
              <button
                onClick={() => {
                  if (isSpeaking) stopSpeaking();
                  updateSettings({ voiceEnabled: !settings.voiceEnabled });
                }}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white hover:bg-violet-600 transition shadow-lg"
                title="Toggle AI voice output"
              >
                {settings.voiceEnabled ? <Volume2 className="w-5 h-5 text-sky-300" /> : <VolumeX className="w-5 h-5" />}
              </button>
              <button
                onClick={handleEndSession}
                className="flex h-11 items-center gap-1.5 rounded-full bg-rose-600/90 hover:bg-rose-500 px-4 text-xs font-bold text-white shadow-lg transition"
              >
                <Square className="w-3.5 h-3.5 fill-current" /> End
              </button>
            </div>
          </div>

          {/* Student Answer Area */}
          <div className="glass-card rounded-3xl p-4 space-y-3 flex-1 flex flex-col">
            <label className="text-xs font-bold text-slate-800 dark:text-white flex items-center justify-between">
              <span>{isListening ? 'Recognized Speech (review before submitting)' : 'Your Answer'}</span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-violet-300/75">
                {answer.trim().split(/\s+/).filter(Boolean).length} words
              </span>
            </label>
            {speechError && (
              <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-500/10 rounded-xl px-2.5 py-1.5">
                {speechError}
              </p>
            )}
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={!introDone}
              rows={4}
              placeholder={introDone ? 'Tap the mic to speak, or type your response here…' : 'Click “Begin Interview” to start…'}
              className="input-glass text-xs leading-relaxed flex-1 disabled:opacity-60"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                {currentEval && !activeFollowUp && (
                  <button onClick={handleAskFollowUp} className="btn-secondary !py-2 !px-3 !text-xs">
                    Follow-Up Q
                  </button>
                )}
                <button
                  onClick={handleNextQuestion}
                  disabled={!introDone}
                  className="btn-secondary !py-2 !px-3 !text-xs disabled:opacity-40"
                >
                  {qIndex < activeQuestions.length - 1 ? 'Next Q' : 'Finish'}
                </button>
              </div>
              <button
                onClick={handleEvaluate}
                disabled={!introDone || evaluating || !answer.trim()}
                className="btn-primary !py-2 !px-4 !text-xs"
              >
                {evaluating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                {evaluating ? 'Evaluating…' : 'Submit Answer'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Inline Live Conversation Transcript */}
      {conversationLog.length > 0 && (
        <section className="glass-card rounded-3xl p-5 space-y-2.5">
          <p className="text-xs font-extrabold text-slate-900 dark:text-white">Live Conversation Transcript</p>
          <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
            {conversationLog.map((turn, i) => (
              <div
                key={i}
                className={`rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                  turn.role === 'user'
                    ? 'ml-8 bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                    : 'mr-8 bg-white/70 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 text-slate-700 dark:text-violet-100'
                }`}
              >
                <span className="font-bold mr-1.5">{turn.role === 'user' ? 'You:' : 'Lumi:'}</span>
                {turn.text}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Inline Instant Feedback Card */}
      {currentEval && (
        <section className="glass-card rounded-3xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center animate-fade-in-up border-violet-300/50 dark:border-violet-400/30">
          <div className="lg:col-span-3 flex items-center gap-4">
            <ProgressRing value={currentEval.overall} size={90} strokeWidth={8} sublabel="Score" />
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                {currentEval.aiEvaluated ? 'AI Feedback' : 'Rubric Feedback'}
              </span>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{currentEval.verdict}</h3>
              <p className="text-[11px] text-slate-500 dark:text-violet-300/80">Next level: {difficulty}</p>
            </div>
          </div>
          <div className="lg:col-span-5 space-y-1.5 text-xs">
            <p className="font-bold text-slate-800 dark:text-white">{currentEval.interviewerReply}</p>
            {currentEval.followUpQuestion && (
              <p className="text-indigo-700 dark:text-indigo-300">
                <strong>Suggested follow-up:</strong> {currentEval.followUpQuestion}
              </p>
            )}
          </div>
          <div className="lg:col-span-4 flex flex-col gap-2">
            {currentEval.detectedWeakTopic && (
              <button
                onClick={() => {
                  const found = detectedWeaks.find((w) => w.topic === currentEval.detectedWeakTopic?.topic);
                  if (found) sendWeakTopicToMentor(found);
                }}
                className="btn-primary !py-2 !text-xs w-full"
              >
                <Code2 className="w-3.5 h-3.5" /> Review “{currentEval.detectedWeakTopic.topic}” in Coding Mentor
              </button>
            )}
            <button onClick={handleNextQuestion} className="btn-secondary !py-2 !text-xs w-full">
              {qIndex < activeQuestions.length - 1 ? 'Continue to Next Question' : 'View Final Performance Report'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
