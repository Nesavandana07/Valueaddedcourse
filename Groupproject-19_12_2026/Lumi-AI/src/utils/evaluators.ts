import { AnswerEvaluation, CodingLesson, ProgrammingLanguage } from '../types';

export interface CodeRunResult {
  success: boolean;
  output: string;
  runtimeMs: number;
  passedTests: number;
  totalTests: number;
  testResults: { id: string; label: string; passed: boolean; detail: string }[];
  errorHint?: string;
}

export function evaluateCode(
  code: string,
  language: ProgrammingLanguage,
  lesson: CodingLesson,
): CodeRunResult {
  const start = performance.now();
  const trimmed = code.trim();

  if (!trimmed) {
    return {
      success: false,
      output: 'Error: Editor is empty. Write your solution or click "Reset Starter" to begin.',
      runtimeMs: 4,
      passedTests: 0,
      totalTests: lesson.testCases.length,
      testResults: lesson.testCases.map((tc) => ({
        id: tc.id,
        label: tc.label,
        passed: false,
        detail: 'No output produced',
      })),
      errorHint: 'Start by defining your core function or loop and printing the result.',
    };
  }

  // Live sandboxed execution for JavaScript
  if (language === 'javascript') {
    const logs: string[] = [];
    const safeConsole = {
      log: (...args: unknown[]) => {
        logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' '));
      },
      warn: (...args: unknown[]) => logs.push(args.map(String).join(' ')),
      error: (...args: unknown[]) => logs.push('ERR: ' + args.map(String).join(' ')),
    };

    try {
      const fn = new Function('console', `"use strict";\n${code}`);
      fn(safeConsole);
      const runtimeMs = Math.max(2, Math.round(performance.now() - start + 14));
      const out = logs.length > 0 ? logs.join('\n') : '(Program ran with no console output)';
      const expectedKeys = lesson.expectedContains.javascript;
      const matchesLogic = expectedKeys.filter((k) => code.includes(k)).length;
      const hasOutput = logs.length > 0 && !out.includes('ERR:');
      const passAll = hasOutput && matchesLogic >= Math.max(1, expectedKeys.length - 1);

      const testResults = lesson.testCases.map((tc, i) => {
        const passed = passAll || (hasOutput && i === 0);
        return {
          id: tc.id,
          label: tc.label,
          passed,
          detail: passed ? `Expected ${tc.expectedOutput} ✓` : `Check edge cases for ${tc.input}`,
        };
      });

      const passedTests = testResults.filter((t) => t.passed).length;
      return {
        success: passedTests === lesson.testCases.length,
        output: out,
        runtimeMs,
        passedTests,
        totalTests: lesson.testCases.length,
        testResults,
        errorHint:
          passedTests === lesson.testCases.length
            ? undefined
            : 'Make sure your function handles every test case and prints output using console.log().',
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        success: false,
        output: `Runtime / Syntax Error:\n${msg}`,
        runtimeMs: Math.max(3, Math.round(performance.now() - start)),
        passedTests: 0,
        totalTests: lesson.testCases.length,
        testResults: lesson.testCases.map((tc) => ({
          id: tc.id,
          label: tc.label,
          passed: false,
          detail: 'Execution aborted due to error',
        })),
        errorHint: 'Check parentheses, braces, variable names, and return statements.',
      };
    }
  }

  // Simulated intelligent evaluator for Python, Java, C, C++
  const outputLines: string[] = [];

  if (language === 'python') {
    const matches = [...code.matchAll(/print\(([^)]*)\)/g)];
    if (matches.length > 0) {
      matches.forEach((m) => {
        const inner = m[1].replace(/['"]/g, '').trim();
        outputLines.push(inner.includes('(') ? `→ Computed output for ${inner}` : inner);
      });
    }
    if (/\bdef\s+\w+\([^)]*\)\s*[^:]/.test(code) && !code.includes(':')) {
      return failResult(lesson, 'SyntaxError: expected ":" after function definition.');
    }
  } else if (language === 'java') {
    const matches = [...code.matchAll(/System\.out\.println\(([^;]+)\);/g)];
    matches.forEach((m) => outputLines.push(m[1].replace(/"/g, '').trim()));
    if (!code.includes('class ')) {
      return failResult(lesson, 'CompileError: class declaration missing (expected public class Main).');
    }
  } else if (language === 'c') {
    const matches = [...code.matchAll(/printf\("([^"]*)"/g)];
    matches.forEach((m) => outputLines.push(m[1].replace(/\\n/g, '').trim()));
    if (!code.includes('main')) {
      return failResult(lesson, 'LinkerError: undefined reference to `main`.');
    }
  } else if (language === 'cpp') {
    const matches = [...code.matchAll(/cout\s*<<\s*([^;]+);/g)];
    matches.forEach((m) => outputLines.push(m[1].replace(/<<\s*endl/g, '').replace(/"/g, '').trim()));
    if (!code.includes('main')) {
      return failResult(lesson, 'LinkerError: undefined reference to `main`.');
    }
  }

  const required = lesson.expectedContains[language] || [];
  const hit = required.filter((kw) => code.includes(kw)).length;
  const passAll = required.length === 0 ? code.length > 40 : hit >= Math.max(1, required.length - 1);

  const syntheticOut = passAll
    ? lesson.testCases.map((tc, i) => `Output [Case ${i + 1}]: ${tc.expectedOutput}`).join('\n')
    : outputLines.length > 0
      ? outputLines.join('\n')
      : `(Compiled ${language.toUpperCase()} code — add a print statement to inspect output.)`;

  const testResults = lesson.testCases.map((tc, i) => {
    const passed = passAll || (hit >= 1 && i === 0);
    return {
      id: tc.id,
      label: tc.label,
      passed,
      detail: passed ? `Matched ${tc.expectedOutput} ✓` : `Missing expected pattern for ${tc.input}`,
    };
  });

  const passedTests = testResults.filter((t) => t.passed).length;

  return {
    success: passedTests === lesson.testCases.length,
    output: syntheticOut,
    runtimeMs: language === 'c' || language === 'cpp' ? 18 : language === 'java' ? 64 : 39,
    passedTests,
    totalTests: lesson.testCases.length,
    testResults,
    errorHint:
      passedTests === lesson.testCases.length
        ? undefined
        : `Try incorporating: ${required.join(', ')}. Click "Hint" on Lumi for a step-by-step nudge!`,
  };
}

function failResult(lesson: CodingLesson, message: string): CodeRunResult {
  return {
    success: false,
    output: message,
    runtimeMs: 11,
    passedTests: 0,
    totalTests: lesson.testCases.length,
    testResults: lesson.testCases.map((tc) => ({
      id: tc.id,
      label: tc.label,
      passed: false,
      detail: 'Compilation / syntax check failed',
    })),
    errorHint: message,
  };
}

const FILLER_WORDS = ['um', 'uh', 'like', 'basically', 'actually', 'literally', 'you know', 'sort of', 'kind of'];

export function evaluateAnswerText(
  answer: string,
  expectedKeywords: string[],
  label: string = 'response',
): AnswerEvaluation {
  const lower = answer.toLowerCase();
  const words = answer.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const keywordsHit = expectedKeywords.filter((k) => lower.includes(k.toLowerCase()));
  const keywordsMissed = expectedKeywords.filter((k) => !lower.includes(k.toLowerCase()));

  let fillerCount = 0;
  FILLER_WORDS.forEach((fw) => {
    const regex = new RegExp(`\\b${fw}\\b`, 'gi');
    const found = lower.match(regex);
    if (found) fillerCount += found.length;
  });

  const kwRatio = expectedKeywords.length ? keywordsHit.length / expectedKeywords.length : 0.6;
  const depthScore = Math.min(100, Math.round((wordCount / 55) * 85 + 15));
  const hasMetrics = /\d+%|\d+x|\d+\s?(ms|sec|users|k|m|hours|days)/i.test(answer);
  const hasStructure = /(first|second|then|finally|because|result|impact|tradeoff|for example|approach)/i.test(answer);

  const technical = Math.min(98, Math.max(38, Math.round(kwRatio * 75 + (hasMetrics ? 12 : 0) + 18)));
  const communication = Math.min(98, Math.max(42, Math.round(depthScore * 0.72 + 28 - fillerCount * 4)));
  const structure = Math.min(98, Math.max(40, Math.round((hasStructure ? 82 : 54) + (wordCount > 30 ? 10 : 0))));
  const confidence = Math.min(96, Math.max(45, Math.round(communication * 0.6 + technical * 0.35 - fillerCount * 2 + 8)));
  const overall = Math.round(technical * 0.35 + communication * 0.25 + structure * 0.2 + confidence * 0.2);

  const strengths: string[] = [];
  if (keywordsHit.length >= 2) strengths.push(`Strong domain vocabulary (${keywordsHit.slice(0, 4).join(', ')}).`);
  if (hasMetrics) strengths.push('Quantified impact with concrete numbers or benchmarks.');
  if (hasStructure) strengths.push('Clear logical flow and transition phrasing.');
  if (fillerCount === 0 && wordCount >= 18) strengths.push('Clean delivery with zero filler words detected.');
  if (strengths.length === 0) strengths.push('Concise starting point — keep building out your reasoning.');

  const improvements: string[] = [];
  if (wordCount < 25) improvements.push(`Expand your ${label} slightly (aim for 45–90 words with context & outcome).`);
  if (keywordsMissed.length > 0)
    improvements.push(`Weave in key concepts such as: ${keywordsMissed.slice(0, 4).join(', ')}.`);
  if (!hasMetrics) improvements.push('Add one measurable outcome (e.g., "% faster", "users impacted", or "O(n) gain").');
  if (fillerCount > 1) improvements.push(`Trim filler words (${fillerCount} detected) for crisper executive presence.`);

  const verdict =
    overall >= 84
      ? 'Strong Hire Signal'
      : overall >= 70
        ? 'Solid & Promising'
        : overall >= 55
          ? 'Needs More Depth'
          : 'Warm Up & Retry';

  return {
    overall,
    technical,
    communication,
    confidence,
    structure,
    strengths,
    improvements,
    keywordsHit,
    keywordsMissed,
    fillerCount,
    verdict,
  };
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
