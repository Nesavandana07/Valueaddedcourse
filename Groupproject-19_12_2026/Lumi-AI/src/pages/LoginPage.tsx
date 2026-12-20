import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LumiLogo } from '../components/LumiLogo';
import { RobotCompanion } from '../components/RobotCompanion';

export const LoginPage: React.FC = () => {
  const { login, loginDemo, setAuthView, requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMsg, setResetMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    const res = await login({ email: email.trim(), password, rememberMe });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Could not log in. Please verify your credentials.');
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await requestPasswordReset(resetEmail || email);
    setResetMsg({ ok: res.ok, text: res.message });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-fade-in-up">
        {/* Left Brand Showcase */}
        <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#1d1246] via-[#271b68] to-[#172554] p-8 text-white flex-col justify-between shadow-glow border border-violet-400/20">
          <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-violet-500/35 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-blue-500/30 blur-3xl" />

          <div className="relative z-10">
            <LumiLogo size="lg" subtitle="Coding & Interview Studio" className="[&_span]:text-white [&_p]:text-violet-200" />
            <h2 className="mt-8 text-3xl font-extrabold leading-tight tracking-tight">
              Your AI mentor for <span className="text-sky-300">coding</span> &amp; <span className="text-violet-300">interviews</span>.
            </h2>
            <p className="mt-3 text-sm text-violet-100/80 leading-relaxed">
              Practice algorithms, simulate real mock interviews, and let Lumi turn weak areas into guided coding victories.
            </p>
          </div>

          <div className="relative z-10 flex flex-col items-center my-6">
            <RobotCompanion expression="greeting" size="lg" showBadge animated />
            <p className="mt-3 text-xs text-violet-200/85 text-center max-w-[240px]">
              “Welcome back! Ready to sharpen your skills and ace your next interview?”
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-2 text-[11px] font-medium text-violet-200/80">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            Salted password hashing • Zero frontend API keys
          </div>
        </div>

        {/* Right Login Form */}
        <div className="lg:col-span-7 glass-card rounded-[32px] p-6 sm:p-10 flex flex-col justify-center">
          <div className="lg:hidden mb-6 flex justify-center">
            <LumiLogo size="lg" subtitle="Coding & Interview Studio" />
          </div>

          <div className="mb-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/12 border border-violet-400/25 px-3 py-1 text-[11px] font-bold text-violet-700 dark:text-violet-200">
              <Sparkles className="w-3.5 h-3.5" /> Student Portal
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Welcome back
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-violet-200/80">
              Log in to continue your Lumi AI learning streak and mock interviews.
            </p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-xs font-medium text-rose-700 dark:text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!forgotOpen ? (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="text-xs font-bold text-slate-700 dark:text-violet-200">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@college.edu"
                    className="input-glass !pl-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-password" className="text-xs font-bold text-slate-700 dark:text-violet-200">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-glass !pl-10 !pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-violet-600 dark:hover:text-violet-300"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-violet-200/85 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-violet-300 text-violet-600 focus:ring-violet-500"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotOpen(true);
                    setResetEmail(email);
                    setResetMsg(null);
                  }}
                  className="text-xs font-bold text-violet-600 dark:text-violet-300 hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3 mt-2">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {submitting ? 'Signing in…' : 'Login to Lumi AI'}
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>

              <div className="relative py-2 flex items-center gap-3">
                <div className="flex-1 h-px bg-violet-200/70 dark:bg-white/10" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">or explore instantly</span>
                <div className="flex-1 h-px bg-violet-200/70 dark:bg-white/10" />
              </div>

              <button
                type="button"
                onClick={loginDemo}
                className="btn-secondary w-full py-2.5 text-xs"
              >
                <Sparkles className="w-4 h-4" /> Continue in Demo Login Mode (Prototype)
              </button>
              <p className="text-[11px] text-center text-slate-500 dark:text-violet-300/70">
                Demo mode uses a local prototype session with sample progress so you can explore without setting up credentials.
              </p>
            </form>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="rounded-2xl bg-violet-500/8 border border-violet-200/50 dark:border-white/10 p-4 text-xs text-slate-700 dark:text-violet-200">
                Enter your registered email address to request a password reset link.
              </div>
              <input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="you@college.edu"
                className="input-glass"
              />
              {resetMsg && (
                <div
                  className={`flex items-start gap-2 rounded-2xl p-3 text-xs ${
                    resetMsg.ok
                      ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-200'
                      : 'bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-200'
                  }`}
                >
                  {resetMsg.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{resetMsg.text}</span>
                </div>
              )}
              <div className="flex gap-2">
                <button type="button" onClick={() => setForgotOpen(false)} className="btn-secondary flex-1">
                  Back to Login
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Send Reset Link
                </button>
              </div>
            </form>
          )}

          <p className="mt-7 text-center text-xs text-slate-600 dark:text-violet-200/80">
            New to Lumi AI?{' '}
            <button
              type="button"
              onClick={() => setAuthView('signup')}
              className="font-bold text-violet-600 dark:text-violet-300 hover:underline"
            >
              Create an account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
