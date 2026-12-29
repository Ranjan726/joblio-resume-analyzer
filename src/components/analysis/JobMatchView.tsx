import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import { formatShortDate } from '../../lib/resumeUtils.ts';
import type { JobMatchRecord, ResumeRecord } from '../../types/index.ts';
import { CircularScoreRing } from '../ui/CircularScoreRing.tsx';
import { ProgressBar } from '../ui/ProgressBar.tsx';

interface JobMatchViewProps {
  resumes: ResumeRecord[];
  jobMatches: JobMatchRecord[];
  isSample?: boolean;
  onGoToUpload?: () => void;
  onCreated: (match: JobMatchRecord) => void;
  onDeleted: (matchId: number) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export function JobMatchView({
  resumes,
  jobMatches,
  isSample = false,
  onGoToUpload,
  onCreated,
  onDeleted,
  onToast,
}: JobMatchViewProps) {
  const [selectedResumeId, setSelectedResumeId] = useState<string>(
    resumes[0] ? String(resumes[0].id) : '',
  );
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeMatch, setActiveMatch] = useState<JobMatchRecord | null>(jobMatches[0] ?? null);

  const handleRunMatch = async () => {
    setError(null);
    const resumeId = Number(selectedResumeId || resumes[0]?.id);
    if (!resumeId || Number.isNaN(resumeId)) {
      setError('Please upload and select a resume first.');
      return;
    }
    if (jobDescription.trim().length < 50) {
      setError('Please paste at least 50 characters of the target job description.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authFetch('/api/job-match', {
        method: 'POST',
        body: JSON.stringify({
          resumeId,
          jobTitle: jobTitle.trim(),
          companyName: companyName.trim(),
          jobDescription: jobDescription.trim(),
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || 'Could not evaluate job description match.');
      }
      setActiveMatch(payload.jobMatch);
      onCreated(payload.jobMatch);
      setJobDescription('');
      setJobTitle('');
      setCompanyName('');
      onToast('success', 'Job description match report is ready.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Job match request failed.';
      setError(msg);
      onToast('error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (isSample) return;
    try {
      const res = await authFetch(`/api/job-matches/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload.error || 'Failed to delete match report.');
      }
      onDeleted(id);
      if (activeMatch?.id === id) {
        setActiveMatch(jobMatches.find((m) => m.id !== id) ?? null);
      }
      onToast('info', 'Job match report removed.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-5 animate-panel">
      <div className="space-y-1">
        <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-[#14122D]">
          Job description matcher
        </h2>
        <p className="text-sm text-[#4E4C6A]">
          Compare a saved resume against any job description to separate verified overlapping skills from genuine gaps.
        </p>
      </div>

      {/* Input form (hidden in pure public sample view) */}
      {!isSample && (
        <section className="rounded-[28px] bg-white p-7 sm:p-8 space-y-5">
          {resumes.length === 0 ? (
            <div className="text-center py-8 space-y-4">
              <p className="text-sm text-[#4E4C6A]">
                Upload at least one resume before running a job description comparison.
              </p>
              {onGoToUpload && (
                <button
                  type="button"
                  onClick={onGoToUpload}
                  className="btn-press inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#4834F5] rounded-full hover:bg-[#3A27DA] transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload a resume</span>
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="match-resume" className="block text-xs font-bold text-[#4E4C6A]">
                    Select resume
                  </label>
                  <select
                    id="match-resume"
                    value={selectedResumeId || String(resumes[0]?.id ?? '')}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                    disabled={submitting}
                    className="w-full rounded-[14px] bg-[#EEF0FC] px-3.5 py-2.5 text-sm text-[#14122D] focus:outline-none focus:ring-2 focus:ring-[#4834F5]/30"
                  >
                    {resumes.map((r) => (
                      <option key={r.id} value={String(r.id)}>
                        {r.fileName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="match-title" className="block text-xs font-bold text-[#4E4C6A]">
                    Job title <span className="font-normal text-[#6E6C8A]">(optional)</span>
                  </label>
                  <input
                    id="match-title"
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    maxLength={160}
                    disabled={submitting}
                    placeholder="e.g. Software Engineer II"
                    className="w-full rounded-[14px] bg-[#EEF0FC] px-3.5 py-2.5 text-sm text-[#14122D] placeholder:text-[#6E6C8A]/75 focus:outline-none focus:ring-2 focus:ring-[#4834F5]/30"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="match-company" className="block text-xs font-bold text-[#4E4C6A]">
                    Company <span className="font-normal text-[#6E6C8A]">(optional)</span>
                  </label>
                  <input
                    id="match-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    maxLength={160}
                    disabled={submitting}
                    placeholder="e.g. Stripe"
                    className="w-full rounded-[14px] bg-[#EEF0FC] px-3.5 py-2.5 text-sm text-[#14122D] placeholder:text-[#6E6C8A]/75 focus:outline-none focus:ring-2 focus:ring-[#4834F5]/30"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="match-jd" className="block text-xs font-bold text-[#4E4C6A]">
                  Paste job description
                </label>
                <textarea
                  id="match-jd"
                  rows={6}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  disabled={submitting}
                  placeholder="Paste the full responsibilities, qualifications, and preferred skills from the job posting..."
                  className="w-full rounded-[16px] bg-[#EEF0FC] px-4 py-3 text-sm text-[#14122D] placeholder:text-[#6E6C8A]/75 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#4834F5]/30"
                />
                <div className="flex justify-between text-xs text-[#6E6C8A] tabular-nums">
                  <span>Minimum 50 characters required</span>
                  <span>{jobDescription.trim().length} / 25,000</span>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-[14px] bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleRunMatch}
                  disabled={submitting}
                  className="btn-press inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#4834F5] rounded-full hover:bg-[#3A27DA] transition-colors disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Comparing resume...</span>
                    </>
                  ) : (
                    <span>Compare resume &amp; job</span>
                  )}
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {/* Active Match Result */}
      {activeMatch && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-5 rounded-[28px] bg-white p-8 flex flex-col items-center text-center justify-center space-y-4">
              <CircularScoreRing
                score={activeMatch.matchScore}
                size={156}
                strokeWidth={11}
                label="Job match score"
              />
              <div className="space-y-1.5 max-w-sm">
                <p className="text-xs font-bold text-[#6E6C8A]">
                  {activeMatch.jobTitle || 'Target Role'}
                  {activeMatch.companyName ? ` · ${activeMatch.companyName}` : ''}
                </p>
                <h3 className="text-lg font-extrabold text-[#14122D]">
                  {activeMatch.matchResult.verdict}
                </h3>
                <p className="text-sm text-[#4E4C6A] leading-relaxed">
                  {activeMatch.matchResult.summary}
                </p>
              </div>
            </section>

            <section className="lg:col-span-7 rounded-[28px] bg-white p-8 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-extrabold text-[#14122D]">Alignment breakdown</h3>
                  <p className="text-sm text-[#6E6C8A] mt-0.5">
                    Compared against {activeMatch.fileName}
                  </p>
                </div>
                {!isSample && (
                  <button
                    type="button"
                    onClick={() => handleDelete(activeMatch.id)}
                    aria-label={`Delete match for ${activeMatch.jobTitle || activeMatch.fileName}`}
                    className="p-2 text-[#6E6C8A] hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <ProgressBar label="Skills match" value={activeMatch.matchResult.categoryBreakdown.skillsMatch} />
                <ProgressBar label="Experience match" value={activeMatch.matchResult.categoryBreakdown.experienceMatch} />
                <ProgressBar label="Keyword match" value={activeMatch.matchResult.categoryBreakdown.keywordMatch} />
                <ProgressBar label="Education match" value={activeMatch.matchResult.categoryBreakdown.educationMatch} />
              </div>
            </section>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="rounded-[28px] bg-[#C9C5FA] p-8 space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#4834F5]" />
                <h3 className="text-lg font-extrabold text-[#14122D]">
                  Matching skills
                </h3>
              </div>
              {activeMatch.matchResult.matchingSkills.length === 0 ? (
                <p className="text-sm text-[#14122D]/75">No direct overlapping skills detected.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {activeMatch.matchResult.matchingSkills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3.5 py-1.5 text-xs font-bold text-[#14122D] bg-white rounded-full"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}

              {activeMatch.matchResult.experienceGaps.length > 0 && (
                <div className="pt-4 border-t border-[#14122D]/15 space-y-2">
                  <h4 className="text-xs font-bold text-[#14122D]/70">Experience gaps</h4>
                  <ul className="space-y-1.5 text-sm text-[#14122D]/90 leading-relaxed">
                    {activeMatch.matchResult.experienceGaps.map((gap) => (
                      <li key={gap}>• {gap}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            <section className="rounded-[28px] bg-white p-8 space-y-4">
              <h3 className="text-lg font-extrabold text-[#14122D]">
                Missing skills &amp; keywords
              </h3>
              <div className="divide-y divide-[#E4E5F5]">
                {activeMatch.matchResult.missingSkills.map((item) => (
                  <div key={item.skill} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#14122D]">{item.skill}</span>
                      <span
                        className={`text-xs font-bold capitalize ${
                          item.importance === 'essential' ? 'text-red-700' : 'text-amber-800'
                        }`}
                      >
                        {item.importance}
                      </span>
                    </div>
                    <p className="text-xs text-[#4E4C6A] leading-relaxed">{item.suggestion}</p>
                  </div>
                ))}
              </div>
              {activeMatch.matchResult.missingKeywords.length > 0 && (
                <div className="pt-3 border-t border-[#E4E5F5]">
                  <h4 className="text-xs font-bold text-[#6E6C8A] mb-2">Missing keywords</h4>
                  <p className="text-sm text-[#14122D] leading-relaxed">
                    {activeMatch.matchResult.missingKeywords.join(' · ')}
                  </p>
                </div>
              )}
            </section>
          </div>

          {activeMatch.matchResult.recommendations.length > 0 && (
            <section className="rounded-[28px] bg-white p-8 space-y-4">
              <h3 className="text-lg font-extrabold text-[#14122D]">Alignment recommendations</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeMatch.matchResult.recommendations.map((rec) => (
                  <div key={rec.title} className="rounded-[18px] bg-[#FCE997] p-5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-extrabold text-[#14122D]">{rec.title}</h4>
                      <span className="text-xs font-bold text-[#14122D]/70 capitalize shrink-0">
                        {rec.priority}
                      </span>
                    </div>
                    <p className="text-xs text-[#14122D]/85 leading-relaxed">{rec.action}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Previous matches list */}
      {!isSample && jobMatches.length > 1 && (
        <section className="rounded-[28px] bg-white overflow-hidden">
          <div className="px-7 py-5 border-b border-[#E4E5F5]">
            <h3 className="text-base font-extrabold text-[#14122D]">Saved job matches</h3>
          </div>
          <div className="divide-y divide-[#E4E5F5]">
            {jobMatches.map((m) => (
              <div
                key={m.id}
                className="px-7 py-4 flex items-center justify-between gap-4 hover:bg-[#EEF0FC]/50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#14122D] truncate">
                    {m.jobTitle || 'Untitled role'}
                    {m.companyName ? ` · ${m.companyName}` : ''}
                  </p>
                  <p className="text-xs text-[#6E6C8A] mt-0.5">
                    {m.fileName} · {formatShortDate(m.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-mono text-sm font-bold text-[#4834F5] tabular-nums">
                    {m.matchScore}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveMatch(m)}
                    className="text-xs font-bold text-[#14122D] underline underline-offset-4 hover:text-[#4834F5] whitespace-nowrap"
                  >
                    View match
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
