import React from 'react';
import { Bell, Code2, Download, Monitor, Moon, Palette, RotateCcw, Sparkles, Sun, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AccentPreset, ThemeMode } from '../types';

const ToggleRow: React.FC<{
  title: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}> = ({ title, desc, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4 py-3 border-b last:border-b-0 border-violet-200/35 dark:border-white/8">
    <div>
      <p className="text-xs font-bold text-slate-900 dark:text-white">{title}</p>
      <p className="text-[11px] text-slate-500 dark:text-violet-300/75">{desc}</p>
    </div>
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? 'bg-gradient-to-r from-violet-600 to-blue-600' : 'bg-slate-300 dark:bg-white/15'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : ''
        }`}
      />
    </button>
  </div>
);

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, profile, stats, pushToast, resetAllData } = useApp();

  const themes: { id: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ];

  const accents: { id: AccentPreset; label: string; swatch: string }[] = [
    { id: 'violet', label: 'Violet Pulse', swatch: 'from-violet-600 to-blue-600' },
    { id: 'lavender', label: 'Lavender Mist', swatch: 'from-violet-400 to-indigo-500' },
    { id: 'blue', label: 'Cyber Blue', swatch: 'from-blue-600 to-violet-600' },
    { id: 'indigo', label: 'Indigo Aura', swatch: 'from-indigo-600 to-sky-500' },
  ];

  const exportProgress = () => {
    const blob = new Blob([JSON.stringify({ profile, stats, settings }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lumi-ai-progress.json';
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'Data Exported', message: 'Downloaded lumi-ai-progress.json.', tone: 'blue' });
  };

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in-up">
      {/* Appearance */}
      <section className="glass-card rounded-3xl p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
            <Palette className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Appearance &amp; Theme</h3>
            <p className="text-xs text-slate-500 dark:text-violet-300/75">Customize light/dark mode and gradient aura</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {themes.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => updateSettings({ theme: id })}
              className={`flex items-center justify-center gap-2 rounded-2xl p-3.5 text-xs font-bold border transition ${
                settings.theme === id
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white border-transparent shadow-glow'
                  : 'bg-white/60 dark:bg-white/5 border-violet-200/50 dark:border-white/10 text-slate-700 dark:text-violet-200'
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        <div>
          <p className="text-xs font-bold text-slate-800 dark:text-white mb-2.5">Accent Gradient Preset</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {accents.map((a) => (
              <button
                key={a.id}
                onClick={() => updateSettings({ accent: a.id })}
                className={`rounded-2xl p-3 border text-left transition ${
                  settings.accent === a.id
                    ? 'border-violet-500 bg-violet-500/10 shadow-sm'
                    : 'border-violet-200/50 dark:border-white/10 bg-white/50 dark:bg-white/5'
                }`}
              >
                <div className={`h-6 w-full rounded-lg bg-gradient-to-r ${a.swatch} mb-2`} />
                <span className="text-xs font-bold text-slate-800 dark:text-white">{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Nova Companion */}
      <section className="glass-card rounded-3xl p-6 space-y-2">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-300">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Lumi AI Companion</h3>
            <p className="text-xs text-slate-500 dark:text-violet-300/75">Expressions, floating widget &amp; voice speech</p>
          </div>
        </div>

        <ToggleRow
          title="Show Floating Lumi Dock"
          desc="Keep the interactive 3D robot assistant accessible from any page."
          checked={settings.companionVisible}
          onChange={(v) => updateSettings({ companionVisible: v })}
        />
        <ToggleRow
          title="Auto-React Expressions"
          desc="Switch Lumi’s mood automatically when you run code or answer questions."
          checked={settings.companionAutoReact}
          onChange={(v) => updateSettings({ companionAutoReact: v })}
        />
        <ToggleRow
          title="Spoken Interview Voice (TTS)"
          desc="Have Lumi read AI Interview Room prompts aloud via your browser speech engine."
          checked={settings.voiceEnabled}
          onChange={(v) => updateSettings({ voiceEnabled: v })}
        />
        <div className="pt-3 flex items-center justify-between gap-4">
          <span className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-violet-500" /> Voice Rate ({settings.speechRate.toFixed(1)}x)
          </span>
          <input
            type="range"
            min={0.8}
            max={1.3}
            step={0.1}
            value={settings.speechRate}
            onChange={(e) => updateSettings({ speechRate: parseFloat(e.target.value) })}
            className="w-44 accent-violet-600"
          />
        </div>
      </section>

      {/* Code Editor */}
      <section className="glass-card rounded-3xl p-6 space-y-3">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-300">
            <Code2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Coding Studio Preferences</h3>
            <p className="text-xs text-slate-500 dark:text-violet-300/75">Tune typography and indentation inside Learn Coding</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-violet-200 block mb-1.5">
              Editor Font Size: {settings.editorFontSize}px
            </label>
            <input
              type="range"
              min={12}
              max={18}
              value={settings.editorFontSize}
              onChange={(e) => updateSettings({ editorFontSize: Number(e.target.value) })}
              className="w-full accent-violet-600"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-violet-200 block mb-1.5">Tab Size</label>
            <div className="flex gap-2">
              {[2, 4].map((sz) => (
                <button
                  key={sz}
                  onClick={() => updateSettings({ editorTabSize: sz })}
                  className={`flex-1 rounded-xl py-2 text-xs font-bold border ${
                    settings.editorTabSize === sz
                      ? 'bg-violet-600 text-white border-transparent'
                      : 'bg-white/60 dark:bg-white/5 border-violet-200/50 dark:border-white/10'
                  }`}
                >
                  {sz} spaces
                </button>
              ))}
            </div>
          </div>
        </div>
        <ToggleRow
          title="Word Wrap"
          desc="Wrap long lines cleanly inside narrow screens."
          checked={settings.editorWordWrap}
          onChange={(v) => updateSettings({ editorWordWrap: v })}
        />
      </section>

      {/* Notifications */}
      <section className="glass-card rounded-3xl p-6 space-y-2">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
            <Bell className="w-4 h-4" />
          </div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Notifications</h3>
        </div>
        <ToggleRow
          title="Daily Streak Reminders"
          desc="Friendly nudge before your streak resets."
          checked={settings.notifications.dailyStreak}
          onChange={(v) => updateSettings({ notifications: { ...settings.notifications, dailyStreak: v } })}
        />
        <ToggleRow
          title="Interview Coaching Tips"
          desc="Short STAR and System Design prompts."
          checked={settings.notifications.interviewTips}
          onChange={(v) => updateSettings({ notifications: { ...settings.notifications, interviewTips: v } })}
        />
        <ToggleRow
          title="Achievement Popups"
          desc="Celebrate newly unlocked badges immediately."
          checked={settings.notifications.achievements}
          onChange={(v) => updateSettings({ notifications: { ...settings.notifications, achievements: v } })}
        />
      </section>

      {/* Data Controls */}
      <section className="glass-card rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Workspace Data</h3>
          <p className="text-xs text-slate-500 dark:text-violet-300/75">
            All settings and progress are saved securely in your browser.
          </p>
        </div>
        <div className="flex gap-2.5">
          <button onClick={exportProgress} className="btn-secondary !text-xs">
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>
          <button
            onClick={resetAllData}
            className="rounded-xl px-4 py-2 text-xs font-bold border border-rose-400/40 bg-rose-500/10 text-rose-600 dark:text-rose-300 hover:bg-rose-500/20 flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
          </button>
        </div>
      </section>
    </div>
  );
};
