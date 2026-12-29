import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  FileText,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { AnalysisRecord, ResumeRecord } from '../../types/index.ts';
import { compareAnalyses, formatFileSize, formatShortDate } from '../../lib/resumeUtils.ts';
import { authFetch } from '../../lib/firebase.ts';

interface ResumesSectionProps {
  resumes: ResumeRecord[];
  analyses: AnalysisRecord[];
  searchQuery: string;
  onUploadNew: () => void;
  onViewReport: (analysis: AnalysisRecord) => void;
  onReanalyzed: (analysis: AnalysisRecord) => void;
  onDeleted: (resumeId: number) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export function ResumesSection({
  resumes,
  analyses,
  searchQuery,
  onUploadNew,
  onViewReport,
  onReanalyzed,
  onDeleted,
  onToast,
}: ResumesSectionProps) {
  const [reanalyzingId, setReanalyzingId] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ResumeRecord | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [compareIds, setCompareIds] = useState<[number | null, number | null]>([
    analyses[1]?.id ?? null,
    analyses[0]?.id ?? null,
  ]);
  const [showCompare, setShowCompare] = useState(false);

  const filteredResumes = useMemo(
    () =>
      resumes.filter((r) =>
        searchQuery.trim()
          ? r.fileName.toLowerCase().includes(searchQuery.trim().toLowerCase())
          : true,
      ),
    [resumes, searchQuery],
  );

  const latestAnalysisByResume = useMemo(() => {
    const map = new Map<number, AnalysisRecord>();
    for (const a of analyses) {
      if (!map.has(a.resumeId)) {
        map.set(a.resumeId, a);
      }
    }
    return map;
  }, [analyses]);

  const handleReanalyze = async (resume: ResumeRecord) => {
    setReanalyzingId(resume.id);
    try {
      const res = await authFetch(`/api/resumes/${resume.id}/reanalyze`, {
        method: 'POST',
        body: JSON.stringify({}),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || 'Could not re-analyze resume.');
      }
      onReanalyzed(payload.analysis);
      onToast('success', `Updated analysis saved for ${resume.fileName}.`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Re-analysis failed.');
    } finally {
      setReanalyzingId(null);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    setDeletingId(confirmDelete.id);
    try {
      const res = await authFetch(`/api/resumes/${confirmDelete.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload.error || 'Could not delete resume.');
      }
      onDeleted(confirmDelete.id);
      onToast('info', `${confirmDelete.fileName} and its reports were deleted.`);
      setConfirmDelete(null);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeletingId(null);
    }
  };

  const compareA = analyses.find((a) => a.id === compareIds[0]) ?? analyses[1] ?? null;
  const compareB = analyses.find((a) => a.id === compareIds[1]) ?? analyses[0] ?? null;
  const deltas = compareA && compareB ? compareAnalyses(compareA.analysisJson, compareB.analysisJson) : [];

  return (
    <div className="space-y-5 animate-panel">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-[#14122D]">My resumes</h2>
          <p className="text-sm text-[#4E4C6A]">
            Manage uploaded resumes, re-run analyses after editing, or compare two reports side by side.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {analyses.length >= 2 && (
            <button
              type="button"
              onClick={() => setShowCompare((v) => !v)}
              className="btn-press inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[#14122D] bg-white rounded-full hover:bg-[#C9C5FA] transition-colors whitespace-nowrap"
            >
              <ArrowUpDown className="w-4 h-4" />
              <span>{showCompare ? 'Hide compare' : 'Compare analyses'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onUploadNew}
            className="btn-press inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#4834F5] rounded-full hover:bg-[#3A27DA] transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>Upload resume</span>
          </button>
        </div>
      </div>

      {/* Side-by-side comparison */}
      {showCompare && analyses.length >= 2 && compareA && compareB && (
        <section className="rounded-[28px] bg-white p-7 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="compare-a" className="block text-xs font-bold text-[#6E6C8A]">
                Baseline report
              </label>
              <select
                id="compare-a"
                value={String(compareA.id)}
                onChange={(e) => setCompareIds([Number(e.target.value), compareB.id])}
                className="w-full rounded-[14px] bg-[#EEF0FC] px-3.5 py-2.5 text-sm text-[#14122D]"
              >
                {analyses.map((a) => (
                  <option key={a.id} value={String(a.id)}>
                    {a.fileName} — {a.atsScore}/100 ({formatShortDate(a.createdAt)})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="compare-b" className="block text-xs font-bold text-[#6E6C8A]">
                Comparison report
              </label>
              <select
                id="compare-b"
                value={String(compareB.id)}
                onChange={(e) => setCompareIds([compareA.id, Number(e.target.value)])}
                className="w-full rounded-[14px] bg-[#EEF0FC] px-3.5 py-2.5 text-sm text-[#14122D]"
              >
                {analyses.map((a) => (
                  <option key={a.id} value={String(a.id)}>
                    {a.fileName} — {a.atsScore}/100 ({formatShortDate(a.createdAt)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E4E5F5] text-xs font-bold text-[#6E6C8A]">
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 px-4 text-right">Baseline</th>
                  <th className="py-2.5 px-4 text-right">Comparison</th>
                  <th className="py-2.5 pl-4 text-right">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E5F5]">
                {deltas.map((row) => (
                  <tr key={row.key}>
                    <td className="py-3 pr-4 font-semibold text-[#14122D]">{row.label}</td>
                    <td className="py-3 px-4 text-right font-mono text-[#6E6C8A] tabular-nums">
                      {row.firstScore}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-[#14122D] tabular-nums">
                      {row.secondScore}
                    </td>
                    <td
                      className={`py-3 pl-4 text-right font-mono font-bold tabular-nums ${
                        row.delta > 0
                          ? 'text-emerald-700'
                          : row.delta < 0
                            ? 'text-red-700'
                            : 'text-[#6E6C8A]'
                      }`}
                    >
                      {row.delta > 0 ? `+${row.delta}` : row.delta}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Resumes List */}
      {resumes.length === 0 ? (
        <section className="rounded-[28px] bg-white px-6 py-16 text-center space-y-4">
          <div className="mx-auto w-14 h-14 rounded-[18px] bg-[#EEF0FC] flex items-center justify-center">
            <FileText className="w-6 h-6 text-[#4834F5]" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-base font-extrabold text-[#14122D]">No resumes uploaded yet</h3>
            <p className="text-sm text-[#6E6C8A]">
              Upload your resume to keep versions organized and revisit past ATS feedback whenever you apply.
            </p>
          </div>
          <button
            type="button"
            onClick={onUploadNew}
            className="btn-press inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#4834F5] rounded-full hover:bg-[#3A27DA] transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Upload first resume</span>
          </button>
        </section>
      ) : filteredResumes.length === 0 ? (
        <section className="rounded-[28px] bg-white px-6 py-12 text-center text-sm text-[#6E6C8A]">
          No resumes match &ldquo;{searchQuery}&rdquo;.
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredResumes.map((resume) => {
            const latest = latestAnalysisByResume.get(resume.id);
            const count = analyses.filter((a) => a.resumeId === resume.id).length;
            const busy = reanalyzingId === resume.id;

            return (
              <article
                key={resume.id}
                className="bento-card rounded-[26px] bg-white p-7 flex flex-col justify-between gap-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-base font-extrabold text-[#14122D] truncate">
                      {resume.fileName}
                    </h3>
                    <p className="text-xs text-[#6E6C8A] tabular-nums">
                      <span className="uppercase">{resume.fileType}</span> ·{' '}
                      {formatFileSize(resume.fileSizeBytes)} · Uploaded{' '}
                      {formatShortDate(resume.createdAt)} · {count} audit{count === 1 ? '' : 's'}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-display text-3xl font-extrabold text-[#4834F5] tabular-nums leading-none">
                      {resume.latestAtsScore ?? '—'}
                    </p>
                    <p className="text-[11px] font-medium text-[#6E6C8A] mt-1">ATS score</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[#E4E5F5]">
                  <div className="flex items-center gap-2">
                    {latest && (
                      <button
                        type="button"
                        onClick={() => onViewReport(latest)}
                        className="btn-press px-4 py-2 text-xs font-bold text-white bg-[#4834F5] rounded-full hover:bg-[#3A27DA] transition-colors"
                      >
                        Open report
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleReanalyze(resume)}
                      disabled={busy}
                      className="btn-press inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#14122D] bg-[#EEF0FC] rounded-full hover:bg-[#C9C5FA] disabled:opacity-60"
                    >
                      {busy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                      )}
                      <span>{busy ? 'Running...' : 'Re-analyze'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setConfirmDelete(resume)}
                    aria-label={`Delete ${resume.fileName}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#6E6C8A] hover:text-red-700 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14122D]/40 backdrop-blur-[3px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete resume"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="animate-modal w-full max-w-md rounded-[26px] bg-white p-7 shadow-[0_24px_56px_rgba(20,18,45,0.2)] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-lg font-extrabold text-[#14122D]">Delete resume?</h3>
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                aria-label="Cancel deletion"
                className="text-[#6E6C8A] hover:text-[#14122D]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#4E4C6A] leading-relaxed">
              This will permanently remove <span className="font-bold text-[#14122D]">{confirmDelete.fileName}</span> and all of its associated ATS analyses and job description matches.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="btn-press px-5 py-2.5 text-sm font-bold text-[#14122D] bg-[#EEF0FC] rounded-full hover:bg-[#C9C5FA]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirmed}
                disabled={deletingId === confirmDelete.id}
                className="btn-press px-5 py-2.5 text-sm font-bold text-white bg-red-600 rounded-full hover:bg-red-700 disabled:opacity-60"
              >
                {deletingId === confirmDelete.id ? 'Deleting...' : 'Delete permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
