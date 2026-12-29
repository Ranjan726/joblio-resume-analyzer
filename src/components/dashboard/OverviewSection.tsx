import { ArrowRight, FileText, Upload } from 'lucide-react';
import type { AnalysisRecord, DashboardStats } from '../../types/index.ts';
import { formatShortDate, getScoreRating } from '../../lib/resumeUtils.ts';

interface OverviewSectionProps {
  stats: DashboardStats;
  analyses: AnalysisRecord[];
  searchQuery: string;
  userName?: string;
  onAnalyzeNew: () => void;
  onViewReport: (analysis: AnalysisRecord) => void;
  onGoToJobMatch: () => void;
}

export function OverviewSection({
  stats,
  analyses,
  searchQuery,
  userName,
  onAnalyzeNew,
  onViewReport,
  onGoToJobMatch,
}: OverviewSectionProps) {
  const recentAnalyses = analyses
    .filter((a) =>
      searchQuery.trim()
        ? a.fileName.toLowerCase().includes(searchQuery.trim().toLowerCase())
        : true,
    )
    .slice(0, 6);

  const latestScore = analyses[0]?.atsScore ?? null;
  const firstName = userName?.trim().split(/\s+/)[0];

  return (
    <div className="space-y-5 animate-panel">
      {/* Electric Violet Welcome Hero Banner */}
      <div className="rounded-[28px] bg-[#4834F5] text-white p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-[-0.025em] leading-tight">
            {firstName ? `Welcome back, ${firstName}!` : 'Welcome back!'}
          </h2>
          <p className="text-sm sm:text-[15px] text-white/85">
            Let&apos;s make your next career move smarter. Track ATS readiness and match job postings in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={onAnalyzeNew}
          className="btn-press inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-[#14122D] bg-white rounded-full hover:bg-[#F5F4FF] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <Upload className="w-4 h-4" />
          <span>Analyze resume</span>
        </button>
      </div>

      {/* 4-column Color-Blocked KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bento-card rounded-[24px] bg-white p-6 space-y-2">
          <p className="text-xs font-bold text-[#6E6C8A]">Total resumes analyzed</p>
          <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#14122D] tabular-nums leading-none">
            {stats.total}
          </p>
          <p className="text-xs text-[#6E6C8A] tabular-nums pt-1">
            {stats.resumeCount} file{stats.resumeCount === 1 ? '' : 's'} saved
          </p>
        </div>

        <div className="bento-card rounded-[24px] bg-white p-6 space-y-2">
          <p className="text-xs font-bold text-[#6E6C8A]">Average ATS score</p>
          <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#14122D] tabular-nums leading-none">
            {stats.total > 0 ? stats.average : '—'}
          </p>
          <p className="text-xs text-[#6E6C8A] pt-1">
            {stats.total > 0 ? 'Indicative average / 100' : 'Upload to calculate'}
          </p>
        </div>

        <div className="bento-card rounded-[24px] bg-[#C9C5FA] p-6 space-y-2">
          <p className="text-xs font-bold text-[#14122D]/70">Best ATS score</p>
          <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#14122D] tabular-nums leading-none">
            {stats.total > 0 ? stats.best : '—'}
          </p>
          <p className="text-xs text-[#14122D]/70 pt-1">
            {stats.total > 0 ? 'Highest scoring audit' : 'No audits yet'}
          </p>
        </div>

        <div className="bento-card rounded-[24px] bg-[#14122D] text-white p-6 space-y-2">
          <p className="text-xs font-bold text-white/70">Recent analysis</p>
          <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#FCE997] tabular-nums leading-none">
            {latestScore !== null ? latestScore : '—'}
          </p>
          <p className="text-xs text-white/70 truncate pt-1">
            {analyses[0] ? formatShortDate(analyses[0].createdAt) : 'Waiting for upload'}
          </p>
        </div>
      </div>

      {/* Recent Analyses Table or Honest Empty State */}
      <section className="rounded-[28px] bg-white overflow-hidden">
        <div className="px-7 py-5 border-b border-[#E4E5F5] flex items-center justify-between gap-4">
          <h3 className="text-lg font-extrabold text-[#14122D]">Recent analyses</h3>
          {analyses.length > 0 && (
            <button
              type="button"
              onClick={onGoToJobMatch}
              className="text-xs font-bold text-[#4834F5] hover:underline inline-flex items-center gap-1"
            >
              <span>Run job match</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {analyses.length === 0 ? (
          <div className="px-6 py-16 text-center space-y-4">
            <div className="mx-auto w-14 h-14 rounded-[18px] bg-[#EEF0FC] flex items-center justify-center">
              <FileText className="w-6 h-6 text-[#4834F5]" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h4 className="text-base font-extrabold text-[#14122D]">
                No resume analyses yet
              </h4>
              <p className="text-sm text-[#6E6C8A] leading-relaxed">
                Upload your first PDF, DOCX, or TXT resume to generate an indicative ATS compatibility score, skill gap notes, and prioritized fixes.
              </p>
            </div>
            <button
              type="button"
              onClick={onAnalyzeNew}
              className="btn-press inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#4834F5] rounded-full hover:bg-[#3A27DA] transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>Analyze your first resume</span>
            </button>
          </div>
        ) : recentAnalyses.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[#6E6C8A]">
            No analyses match &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E5F5] text-xs font-bold text-[#6E6C8A]">
                  <th className="py-3.5 px-7">Resume name</th>
                  <th className="py-3.5 px-4 text-right">ATS score</th>
                  <th className="py-3.5 px-4">Date analyzed</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-7 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E5F5] text-sm">
                {recentAnalyses.map((item) => {
                  const rating = getScoreRating(item.atsScore);
                  return (
                    <tr key={item.id} className="hover:bg-[#EEF0FC]/50 transition-colors">
                      <td className="py-4 px-7 font-semibold text-[#14122D] max-w-[280px] truncate">
                        {item.fileName}
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-bold text-[#14122D] tabular-nums">
                        {item.atsScore}
                        <span className="text-[#6E6C8A] font-normal">/100</span>
                      </td>
                      <td className="py-4 px-4 text-[#4E4C6A] tabular-nums whitespace-nowrap">
                        {formatShortDate(item.createdAt)}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className={`text-xs font-bold ${rating.textColor}`}>
                          {item.atsScore >= 70 ? 'Ready' : item.atsScore >= 50 ? 'Needs tuning' : 'Review'}
                        </span>
                      </td>
                      <td className="py-4 px-7 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onViewReport(item)}
                          className="text-xs font-bold text-[#4834F5] hover:underline"
                        >
                          View report
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
