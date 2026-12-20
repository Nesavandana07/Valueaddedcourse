import React, { useState } from 'react';
import { Award, Check, Flame, Globe, Mail, Plus, Save, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProgrammingLanguage } from '../types';
import { LANGUAGE_META } from '../data/codingData';

export const ProfilePage: React.FC = () => {
  const { profile, updateProfile, stats, achievements } = useApp();
  const [form, setForm] = useState(profile);
  const [newCompany, setNewCompany] = useState('');

  const initials = form.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const unlockedBadges = achievements.filter((a) => a.unlocked);

  const addCompany = () => {
    const val = newCompany.trim();
    if (!val || form.targetCompanies.includes(val)) return;
    setForm((prev) => ({ ...prev, targetCompanies: [...prev.targetCompanies, val] }));
    setNewCompany('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(form);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in-up">
      {/* Left Identity Card */}
      <div className="lg:col-span-4 space-y-5">
        <div className="glass-card rounded-3xl p-6 text-center space-y-4">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[28px] bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 text-3xl font-extrabold text-white shadow-glow">
            {initials || 'SF'}
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{form.name}</h2>
            <p className="text-xs font-semibold text-violet-600 dark:text-violet-300 mt-0.5">{form.roleGoal}</p>
            <p className="text-xs text-slate-500 dark:text-violet-200/70 mt-1">{form.university}</p>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-violet-200/40 dark:border-white/10">
            <div>
              <p className="text-base font-extrabold gradient-text">{stats.xp}</p>
              <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-violet-300/70">XP</p>
            </div>
            <div>
              <p className="text-base font-extrabold text-amber-600 dark:text-amber-300 flex items-center justify-center gap-0.5">
                <Flame className="w-3.5 h-3.5" /> {stats.streak}
              </p>
              <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-violet-300/70">Streak</p>
            </div>
            <div>
              <p className="text-base font-extrabold text-slate-900 dark:text-white">{unlockedBadges.length}</p>
              <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-violet-300/70">Badges</p>
            </div>
          </div>

          <div className="space-y-2 text-left pt-2">
            <p className="text-[11px] text-slate-600 dark:text-violet-200/80 flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-violet-500" /> {form.email}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-violet-200/80 flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-blue-500" /> {form.github}
            </p>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" /> Unlocked Highlights
          </h3>
          <div className="space-y-2">
            {unlockedBadges.slice(0, 4).map((b) => (
              <div key={b.id} className="rounded-xl bg-violet-500/8 dark:bg-white/5 px-3 py-2 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 dark:text-white">{b.title}</span>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-300 flex items-center gap-1">
                  <Check className="w-3 h-3" /> {b.rarity}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Edit Form */}
      <form onSubmit={handleSave} className="lg:col-span-8 glass-card rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-500" /> Edit Student Profile
            </h3>
            <p className="text-xs text-slate-500 dark:text-violet-300/75">
              Changes immediately personalize your dashboard greeting and AI prompts.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-violet-200 block mb-1.5">Full Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-glass"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-violet-200 block mb-1.5">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-glass"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-violet-200 block mb-1.5">Target Role</label>
            <input
              value={form.roleGoal}
              onChange={(e) => setForm({ ...form, roleGoal: e.target.value })}
              className="input-glass"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-violet-200 block mb-1.5">University / Org</label>
            <input
              value={form.university}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
              className="input-glass"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-violet-200 block mb-1.5">Primary Language</label>
            <select
              value={form.primaryLanguage}
              onChange={(e) => setForm({ ...form, primaryLanguage: e.target.value as ProgrammingLanguage })}
              className="input-glass"
            >
              {(Object.keys(LANGUAGE_META) as ProgrammingLanguage[]).map((k) => (
                <option key={k} value={k}>
                  {LANGUAGE_META[k].name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-violet-200 block mb-1.5">
              Daily Goal (minutes)
            </label>
            <input
              type="number"
              min={15}
              max={240}
              value={form.dailyGoalMinutes}
              onChange={(e) => setForm({ ...form, dailyGoalMinutes: Number(e.target.value) })}
              className="input-glass"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 dark:text-violet-200 block mb-1.5">Bio</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="input-glass"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 dark:text-violet-200 block mb-2">Target Companies</label>
          <div className="flex flex-wrap gap-2 mb-2.5">
            {form.targetCompanies.map((c) => (
              <span
                key={c}
                className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/12 border border-violet-400/25 px-3 py-1 text-xs font-bold text-violet-700 dark:text-violet-200"
              >
                {c}
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      targetCompanies: prev.targetCompanies.filter((item) => item !== c),
                    }))
                  }
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-xs">
            <input
              value={newCompany}
              onChange={(e) => setNewCompany(e.target.value)}
              placeholder="Add company…"
              className="input-glass !py-2 text-xs"
            />
            <button type="button" onClick={addCompany} className="btn-secondary !py-2 !px-3">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-violet-200 block mb-1.5">GitHub</label>
            <input
              value={form.github}
              onChange={(e) => setForm({ ...form, github: e.target.value })}
              className="input-glass"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-violet-200 block mb-1.5">LinkedIn</label>
            <input
              value={form.linkedin}
              onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              className="input-glass"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-violet-200/40 dark:border-white/10">
          <button type="submit" className="btn-primary px-6 py-2.5">
            <Save className="w-4 h-4" /> Save Profile Changes
          </button>
        </div>
      </form>
    </div>
  );
};
