import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface LumiLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  subtitle?: string;
  className?: string;
}

const ICON_SIZES = {
  sm: 'h-8 w-8 rounded-xl',
  md: 'h-10 w-10 rounded-2xl',
  lg: 'h-12 w-12 rounded-2xl',
  xl: 'h-16 w-16 rounded-3xl',
};

const TEXT_SIZES = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-xl',
  xl: 'text-2xl',
};

/**
 * Reusable Lumi AI Brand Logo component.
 * Automatically renders the user's official uploaded logo from `/logo.png`
 * while preserving original aspect ratio and colors.
 * Falls back gracefully to a minimal icon badge until `public/logo.png` is provided.
 */
export const LumiLogo: React.FC<LumiLogoProps> = ({
  size = 'md',
  showText = true,
  subtitle,
  className = '',
}) => {
  const [logoMissing, setLogoMissing] = useState(false);

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {!logoMissing ? (
        <div
          className={`flex shrink-0 items-center justify-center overflow-hidden ${ICON_SIZES[size]} bg-white/80 dark:bg-white/10 border border-violet-200/50 dark:border-white/15 shadow-sm`}
        >
          <img
            src="/logo.png"
            alt="Lumi AI Logo"
            draggable={false}
            onError={() => setLogoMissing(true)}
            className="h-full w-full object-contain p-0.5"
          />
        </div>
      ) : (
        <div
          className={`flex shrink-0 items-center justify-center ${ICON_SIZES[size]} bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 text-white shadow-glow`}
          title="Place your official Lumi AI logo at public/logo.png"
        >
          <Sparkles className={size === 'xl' ? 'h-8 w-8' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5'} />
        </div>
      )}

      {showText && (
        <div className="text-left leading-tight">
          <span className={`font-extrabold tracking-tight text-slate-900 dark:text-white ${TEXT_SIZES[size]}`}>
            Lumi <span className="gradient-text">AI</span>
          </span>
          {subtitle && (
            <p className="text-[10px] font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-300">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
