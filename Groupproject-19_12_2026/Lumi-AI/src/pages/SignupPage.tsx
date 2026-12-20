import React, { useState } from 'react';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  GraduationCap,
  Code2,
  ArrowRight,
  AlertCircle,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Difficulty } from '../types';
import { LumiLogo } from '../components/LumiLogo';
import { RobotCompanion } from '../components/RobotCompanion';

export const SignupPage: React.FC = () => {
  const { signup, setAuthView } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [college, setCollege] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<Difficulty>('Beginner');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const res = await signup({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      college: college.trim(),
      experienceLevel,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Could not create your account. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-fade-in-up">
        {/* Left Showcase */}
        <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#1d1246] via-[#271b68] to-[#172554] p-8 text-white flex-col justify-between shadow-glow border border-violet-400/20">
          <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-blue-500/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-violet-500/35 blur-3xl" />

          <div className="relative z-10">
            <LumiLogo size="lg" subtitle="Coding & Interview Studio" className="[&_span]:text-white [&_p]:text-violet-200" />
            <h2 className="mt-8 text-3xl font-extrabold leading-tight tracking-tight">
              Launch your personalized <span className="text-sky-300">career studio</span>.
            </h2>
            <p className="mt-3 text-sm text-violet-100/80 leading-relaxed">
              Learn programming step by step, practice all 6 placement interview stages, and build a shared skill profile tailored to your level.
            </p>
          </div>

          <div className="relative z-10 flex flex-col items-center my-6">
            <RobotCompanion expression="happy" size="lg" showBadge animated />
            <p className="mt-3 text-xs text-violet-200/85 text-center max-w-[240px]">
              “Hi! I’m Lumi. Tell me your experience level and I’ll adapt every explanation and mock interview for you!”
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
            <div className="rounded-xl bg-white/10 border border-white/15 py-2">6 Interview Labs</div>
            <div className="rounded-xl bg-white/10 border border-white/15 py-2">5 Languages</div>
            <div className="rounded-xl bg-white/10 border border-white/15 py-2">AI Robot Coach</div>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-7 glass-card rounded-[32px] p-6 sm:p-10 flex flex-col justify-center">
          <div className="lg:hidden mb-6 flex justify-center">
            <LumiLogo size="lg" subtitle="Coding & Interview Studio" />
          </div>

          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/12 border border-violet-400/25 px-3 py-1 text-[11px] font-bold text-violet-700 dark:text-violet-200">
              <Sparkles className="w-3.5 h-3.5" /> Free Student Account
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-violet-200/80">
              Join Lumi AI to track your coding mastery and interview readiness.
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-xs font-medium text-rose-700 dark:text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label htmlFor="signup-name" className="text-xs font-bold text-slate-700 dark:text-violet-200">
                  Full name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="signup-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Priya Nair"
                    className="input-glass !pl-10"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="signup-email" className="text-xs font-bold text-slate-700 dark:text-violet-200">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="signup-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@college.edu"
                    className="input-glass !pl-10"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label htmlFor="signup-password" className="text-xs font-bold text-slate-700 dark:text-violet-200">
                  Password (8+ chars)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="input-glass !pl-10 !pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-violet-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="signup-confirm" className="text-xs font-bold text-slate-700 dark:text-violet-200">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="signup-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="input-glass !pl-10"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label htmlFor="signup-college" className="text-xs font-bold text-slate-700 dark:text-violet-200">
                  College / institution <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="signup-college"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="e.g., NIT Trichy"
                    className="input-glass !pl-10"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="signup-level" className="text-xs font-bold text-slate-700 dark:text-violet-200">
                  Programming experience
                </label>
                <div className="relative">
                  <Code2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    id="signup-level"
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value as Difficulty)}
                    className="input-glass !pl-10"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3 mt-2">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {submitting ? 'Creating account…' : 'Create Account'}
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-600 dark:text-violet-200/80">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => setAuthView('login')}
              className="font-bold text-violet-600 dark:text-violet-300 hover:underline"
            >
              Log in here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
