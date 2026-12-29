import { useState, type FormEvent } from 'react';
import { Loader2, LogOut, ShieldCheck } from 'lucide-react';
import type { UserProfile } from '../../types/index.ts';
import { authFetch } from '../../lib/firebase.ts';

interface SettingsSectionProps {
  profile: UserProfile | null;
  onProfileUpdated: (profile: UserProfile) => void;
  onSignOut: () => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export function SettingsSection({
  profile,
  onProfileUpdated,
  onSignOut,
  onToast,
}: SettingsSectionProps) {
  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [targetRole, setTargetRole] = useState(profile?.targetRole ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!fullName.trim()) {
      onToast('error', 'Please enter your display name.');
      return;
    }
    setSaving(true);
    try {
      const res = await authFetch('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: fullName.trim(),
          targetRole: targetRole.trim(),
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || 'Could not update profile.');
      }
      onProfileUpdated(payload.profile);
      onToast('success', 'Profile preferences saved.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-5 animate-panel">
      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-[#14122D]">Settings</h2>
        <p className="text-sm text-[#4E4C6A]">
          Update your profile details and default target role for tailored analysis feedback.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-[28px] bg-white p-7 sm:p-8 space-y-5"
      >
        <div className="space-y-1.5">
          <label htmlFor="settings-email" className="block text-xs font-bold text-[#4E4C6A]">
            Account email
          </label>
          <input
            id="settings-email"
            type="email"
            value={profile?.email ?? ''}
            readOnly
            className="w-full rounded-[14px] bg-[#EEF0FC]/60 px-4 py-3 text-sm text-[#6E6C8A]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="settings-name" className="block text-xs font-bold text-[#4E4C6A]">
            Full name
          </label>
          <input
            id="settings-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            maxLength={120}
            required
            placeholder="Your full name"
            className="w-full rounded-[14px] bg-[#EEF0FC] px-4 py-3 text-sm text-[#14122D] focus:outline-none focus:ring-2 focus:ring-[#4834F5]/30"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="settings-role" className="block text-xs font-bold text-[#4E4C6A]">
            Default target role
          </label>
          <input
            id="settings-role"
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            maxLength={120}
            placeholder="e.g. Senior Backend Engineer"
            className="w-full rounded-[14px] bg-[#EEF0FC] px-4 py-3 text-sm text-[#14122D] placeholder:text-[#6E6C8A]/75 focus:outline-none focus:ring-2 focus:ring-[#4834F5]/30"
          />
          <p className="text-xs text-[#6E6C8A]">
            Pre-fills the role context when you upload or re-analyze resumes.
          </p>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-press inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#4834F5] rounded-full hover:bg-[#3A27DA] transition-colors disabled:opacity-60"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{saving ? 'Saving...' : 'Save changes'}</span>
          </button>
        </div>
      </form>

      <section className="rounded-[24px] bg-[#14122D] text-white p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#FCE997] mt-0.5 shrink-0" />
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold">Data privacy &amp; session</h3>
            <p className="text-xs text-white/75 leading-relaxed">
              Your resumes and analysis reports are tied privately to your Google account. Delete any file anytime from My Resumes.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="btn-press inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-[#14122D] bg-white rounded-full hover:bg-[#EEF0FC] whitespace-nowrap shrink-0"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </section>
    </div>
  );
}
