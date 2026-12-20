import React, { useState } from 'react';
import { Check, Copy, ArrowDownToLine } from 'lucide-react';

interface MentorMessageBodyProps {
  content: string;
  onLoadCode?: (code: string, lang?: string) => void;
}

type Segment =
  | { type: 'text'; value: string }
  | { type: 'code'; lang: string; value: string };

function splitCodeBlocks(text: string): Segment[] {
  const regex = /```([a-zA-Z0-9+#_-]*)\n?([\s\S]*?)```/g;
  const segments: Segment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    segments.push({
      type: 'code',
      lang: (match[1] || 'code').toLowerCase(),
      value: match[2].replace(/\n$/, ''),
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }
  return segments;
}

function renderInlineFormatting(line: string): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-slate-900 dark:text-white">
          {p.slice(2, -2)}
        </strong>
      );
    }
    if (p.startsWith('`') && p.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded-md bg-violet-500/12 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-violet-700 dark:text-violet-200"
        >
          {p.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{p}</React.Fragment>;
  });
}

const CodeBlockCard: React.FC<{
  lang: string;
  code: string;
  onLoadCode?: (code: string, lang?: string) => void;
}> = ({ lang, code, onLoadCode }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="my-2.5 overflow-hidden rounded-2xl border border-violet-400/25 bg-[#0e0a24] text-violet-50 shadow-sm">
      <div className="flex items-center justify-between gap-2 bg-white/5 px-3 py-1.5 border-b border-white/10">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-violet-300">
          {lang || 'code'}
        </span>
        <div className="flex items-center gap-1.5">
          {onLoadCode && (
            <button
              type="button"
              onClick={() => onLoadCode(code, lang)}
              className="inline-flex items-center gap-1 rounded-lg bg-violet-500/20 hover:bg-violet-500/35 px-2 py-0.5 text-[10px] font-bold text-violet-200 transition"
              title="Load into Coding Workspace"
            >
              <ArrowDownToLine className="w-3 h-3" /> Load
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2 py-0.5 text-[10px] font-bold text-slate-200 transition"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[12px] leading-relaxed text-violet-100">
        <code>{code}</code>
      </pre>
    </div>
  );
};

export const MentorMessageBody: React.FC<MentorMessageBodyProps> = ({ content, onLoadCode }) => {
  const segments = splitCodeBlocks(content);

  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed">
      {segments.map((seg, idx) => {
        if (seg.type === 'code') {
          return <CodeBlockCard key={idx} lang={seg.lang} code={seg.value} onLoadCode={onLoadCode} />;
        }
        const lines = seg.value.split('\n');
        return (
          <div key={idx} className="space-y-1">
            {lines.map((line, li) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={li} className="h-1" />;
              if (trimmed.startsWith('### ')) {
                return (
                  <p key={li} className="font-extrabold text-slate-900 dark:text-white pt-1">
                    {renderInlineFormatting(trimmed.slice(4))}
                  </p>
                );
              }
              if (/^[-*]\s+/.test(trimmed)) {
                return (
                  <p key={li} className="pl-3 relative">
                    <span className="absolute left-0 text-violet-500 font-bold">•</span>
                    {renderInlineFormatting(trimmed.replace(/^[-*]\s+/, ''))}
                  </p>
                );
              }
              if (/^\d+\.\s+/.test(trimmed)) {
                return (
                  <p key={li} className="pl-1">
                    {renderInlineFormatting(trimmed)}
                  </p>
                );
              }
              return <p key={li}>{renderInlineFormatting(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
};
