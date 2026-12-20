import React from 'react';
import { RobotExpression } from '../types';

export const ROBOT_META: Record<
  RobotExpression,
  { src: string; label: string; badgeClass: string; glow: string; animClass: string }
> = {
  idle: {
    src: '/robot/idle.png',
    label: 'Ready',
    badgeClass: 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/25',
    glow: 'from-blue-400/30 to-violet-400/30',
    animClass: 'animate-float',
  },
  talking: {
    src: '/robot/talking.png',
    label: 'Speaking',
    badgeClass: 'bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300 border-fuchsia-500/25',
    glow: 'from-fuchsia-400/35 to-violet-400/35',
    animClass: 'animate-lumi-talk',
  },
  greeting: {
    src: '/robot/greeting.png',
    label: 'Hello!',
    badgeClass: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/25',
    glow: 'from-sky-400/35 to-blue-400/30',
    animClass: 'animate-float',
  },
  thinking: {
    src: '/robot/thinking.png',
    label: 'Thinking…',
    badgeClass: 'bg-purple-500/15 text-purple-600 dark:text-purple-300 border-purple-500/25',
    glow: 'from-purple-400/35 to-indigo-400/30',
    animClass: 'animate-lumi-think',
  },
  explaining: {
    src: '/robot/talking.png',
    label: 'Explaining',
    badgeClass: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/25',
    glow: 'from-indigo-400/35 to-sky-400/30',
    animClass: 'animate-lumi-explain',
  },
  happy: {
    src: '/robot/happy.png',
    label: 'Happy!',
    badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/25',
    glow: 'from-emerald-400/30 to-sky-400/30',
    animClass: 'animate-lumi-happy',
  },
  confused: {
    src: '/robot/confused.png',
    label: 'Hmm?',
    badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/25',
    glow: 'from-amber-400/30 to-violet-400/25',
    animClass: 'animate-lumi-confused',
  },
  encouraging: {
    src: '/robot/correct.png',
    label: 'Encouraging',
    badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/25',
    glow: 'from-emerald-400/35 to-blue-400/25',
    animClass: 'animate-lumi-encourage',
  },
  tryagain: {
    src: '/robot/tryagain.png',
    label: 'Try Again',
    badgeClass: 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/25',
    glow: 'from-violet-400/30 to-indigo-400/30',
    animClass: 'animate-lumi-confused',
  },
  interviewer: {
    src: '/robot/idle.png',
    label: 'Interviewer',
    badgeClass: 'bg-slate-800/85 text-sky-200 border-sky-400/35',
    glow: 'from-blue-500/35 via-indigo-500/30 to-violet-500/35',
    animClass: 'animate-lumi-interviewer',
  },
  celebrating: {
    src: '/robot/celebration.png',
    label: 'Celebrating!',
    badgeClass: 'bg-pink-500/15 text-pink-600 dark:text-pink-300 border-pink-500/25',
    glow: 'from-pink-400/35 via-violet-400/30 to-blue-400/30',
    animClass: 'animate-lumi-happy',
  },
  farewell: {
    src: '/robot/farewell.png',
    label: 'See You Soon!',
    badgeClass: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/25',
    glow: 'from-indigo-400/30 to-sky-400/30',
    animClass: 'animate-float',
  },
};

interface RobotCompanionProps {
  expression: RobotExpression;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showBadge?: boolean;
  animated?: boolean;
  speakingRing?: boolean;
  speechText?: string;
  className?: string;
  onClick?: () => void;
}

const SIZE_MAP = {
  xs: 'w-11 h-11 rounded-2xl',
  sm: 'w-16 h-16 rounded-2xl',
  md: 'w-28 h-28 rounded-3xl',
  lg: 'w-40 h-40 rounded-[28px]',
  xl: 'w-56 h-56 sm:w-64 sm:h-64 rounded-[32px]',
};

/**
 * Reusable interactive Lumi AI Robot Companion.
 * Preserves the exact uploaded character pose PNGs from `public/robot/`
 * and applies state-driven CSS motion and UI indicators (no fake 3D rig claims).
 */
export const RobotCompanion: React.FC<RobotCompanionProps> = ({
  expression,
  size = 'md',
  showBadge = false,
  animated = true,
  speakingRing = false,
  speechText,
  className = '',
  onClick,
}) => {
  const meta = ROBOT_META[expression] || ROBOT_META.idle;
  const isSpeaking = expression === 'talking' || speakingRing;
  const isThinking = expression === 'thinking';
  const isInterviewer = expression === 'interviewer';

  return (
    <div
      className={`relative inline-flex flex-col items-center select-none ${onClick ? 'cursor-pointer group' : ''} ${className}`}
      onClick={onClick}
    >
      {/* Synchronized speech bubble for explaining / speaking when requested */}
      {speechText && (
        <div className="mb-2 max-w-[240px] rounded-2xl bg-white/95 dark:bg-[#191233]/95 border border-violet-300/60 dark:border-violet-400/30 px-3 py-2 text-[11px] leading-snug text-slate-700 dark:text-violet-100 shadow-lg animate-scale-in text-center">
          {speechText}
        </div>
      )}

      {/* Ambient pulsing aura when speaking or interviewer listening */}
      {isSpeaking && (
        <span
          className={`absolute inset-0 -m-2 rounded-[36px] bg-gradient-to-tr ${meta.glow} animate-pulse-ring pointer-events-none`}
        />
      )}

      {/* Pose Frame */}
      <div
        className={`relative flex items-center justify-center overflow-hidden shadow-lg transition-all duration-300 ${SIZE_MAP[size]} ${
          isInterviewer
            ? 'border-2 border-sky-400/60 ring-4 ring-blue-500/15'
            : 'border border-white/60 dark:border-white/15'
        } ${onClick ? 'group-hover:scale-105' : ''} ${animated ? meta.animClass : ''}`}
        style={{
          background: isInterviewer
            ? 'linear-gradient(145deg, rgba(226,232,255,0.96), rgba(219,234,254,0.92))'
            : 'linear-gradient(145deg, rgba(255,255,255,0.92), rgba(237,233,254,0.88))',
        }}
      >
        <div className={`absolute inset-0 bg-gradient-to-br ${meta.glow} opacity-60 pointer-events-none`} />
        <img
          key={expression}
          src={meta.src}
          alt={`Lumi AI robot - ${meta.label}`}
          draggable={false}
          className="relative z-10 w-[94%] h-[94%] object-contain animate-scale-in drop-shadow-sm"
        />

        {/* Thinking animated dots overlay */}
        {isThinking && size !== 'xs' && (
          <div className="absolute top-2 right-2 z-20 flex items-center gap-0.5 rounded-full bg-purple-600/90 px-2 py-1 shadow">
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        )}

        {/* Speaking micro equalizer indicator */}
        {isSpeaking && size !== 'xs' && size !== 'sm' && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-end gap-1 rounded-full bg-slate-900/65 backdrop-blur-md px-2.5 py-1 h-5">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="w-1 rounded-full bg-sky-300 animate-pulse"
                style={{
                  height: `${6 + ((i * 5) % 9)}px`,
                  animationDelay: `${i * 110}ms`,
                }}
              />
            ))}
          </div>
        )}

        {/* Confused indicator badge */}
        {expression === 'confused' && size !== 'xs' && (
          <span className="absolute top-2 right-2 z-20 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[11px] font-black text-white shadow">
            ?
          </span>
        )}
      </div>

      {showBadge && (
        <span
          className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md transition-colors ${meta.badgeClass}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
          {meta.label}
        </span>
      )}
    </div>
  );
};
