import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  FileWarning,
  Printer,
  RefreshCw,
  Square,
  CheckSquare,
} from 'lucide-react';
import type { AnalysisRecord } from '../../types/index.ts';
import {
  calculateActionProgress,
  formatShortDate,
  getScoreRating,
  sortImprovementsByPriority,
} from '../../lib/resumeUtils.ts';
import { CircularScoreRing } from '../ui/CircularScoreRing.tsx';
import { ProgressBar } from '../ui/ProgressBar.tsx';

interface AnalysisReportViewProps {
  record: AnalysisRecord;
  isSample?: boolean;
  onBack?: () => void;
  onReanalyze?: () => void;
  reanalyzing?: boolean;
  onToggleAction: (actionId: string) => void;
  onCopyKeyword?: (keyword: string) => void;
  onSignInPrompt?: () => void;
}

type PriorityFilter = 'all' | 'critical' | 'important' | 'optional';

export function AnalysisReportView({
  record,
  isSample = false,
  onBack,
  onReanalyze,
  reanalyzing = false,
  onToggleAction,
  onCopyKeyword,
  onSignInPrompt,
}: AnalysisReportViewProps) {
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);

  const data = record.analysisJson;
  const rating = getScoreRating(record.atsScore);

  const sortedImprovements = useMemo(
    () => sortImprovementsByPriority(data.improvements),
    [data.improvements],
  );

  const filteredImprovements = useMemo(() => {
    if (priorityFilter === 'all') return sortedImprovements;
    return sortedImprovements.filter((i) => i.priority === priorityFilter);
  }, [priorityFilter, sortedImprovements]);

  const priorityCounts = useMemo(
    () => ({
      all: data.improvements.length,
      critical: data.improvements.filter((i) => i.priority === 'critical').length,
      important: data.improvements.filter((i) => i.priority === 'important').length,
      optional: data.improvements.filter((i) => i.priority === 'optional').length,
    }),
    [data.improvements],
  );

  const completedSet = useMemo(() => new Set(record.completedActionIds), [record.completedActionIds]);
  const actionProgress = calculateActionProgress(data.actionPlan.length, record.completedActionIds);

  const handleKeywordClick = (kw: string) => {
    setSelectedKeywords((prev) =>
      prev.includes(kw) ? prev.filter((item) => item !== kw) : [...prev, kw],
    );
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(kw).catch(() => undefined);
    }
    onCopyKeyword?.(kw);
  };

  return (
    <div className="space-y-5 animate-panel">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="btn-press inline-flex items-center justify-center w-10 h-10 rounded-full bg-white text-[#14122D] hover:bg-[#C9C5FA] transition-colors shrink-0"
              aria-label="Back to previous screen"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold text-[#14122D] truncate">{record.fileName}</h2>
            <p className="text-xs text-[#6E6C8A] mt-0.5">
              {isSample ? 'Illustrative sample report' : `Analyzed ${formatShortDate(record.createdAt)}`} ·{' '}
              <span className="uppercase">{record.fileType}</span> · Indicative heuristic score
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {onReanalyze && !isSample && (
            <button
              type="button"
              onClick={onReanalyze}
              disabled={reanalyzing}
              className="btn-press inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[#14122D] bg-white rounded-full hover:bg-[#C9C5FA] transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw className={`w-4 h-4 ${reanalyzing ? 'animate-spin' : ''}`} />
              <span>{reanalyzing ? 'Re-analyzing...' : 'Re-analyze'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-press inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[#14122D] bg-white rounded-full hover:bg-[#C9C5FA] transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Print report</span>
          </button>
          {isSample && onSignInPrompt && (
            <button
              type="button"
              onClick={onSignInPrompt}
              className="btn-press inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#4834F5] rounded-full hover:bg-[#3A27DA] transition-colors whitespace-nowrap"
            >
              <span>Analyze my resume</span>
            </button>
          )}
        </div>
      </div>

      {/* Hero ATS Score + 6-Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 rounded-[28px] bg-white p-8 flex flex-col items-center justify-center text-center space-y-5">
          <CircularScoreRing score={record.atsScore} size={172} strokeWidth={12} label="Overall ATS score" />
          <div className="space-y-2 max-w-sm">
            <h3 className={`text-lg font-extrabold ${rating.textColor}`}>{data.scoreLabel || rating.label}</h3>
            <p className="text-sm text-[#4E4C6A] leading-relaxed">{data.scoreExplanation}</p>
            <p className="text-xs text-[#6E6C8A] pt-1">
              Heuristic indicator based solely on resume text — not a guaranteed employer ATS outcome.
            </p>
          </div>
        </section>

        <section className="lg:col-span-7 rounded-[28px] bg-white p-8 space-y-6">
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-[#14122D]">Score breakdown</h3>
            <p className="text-sm text-[#6E6C8A]">
              Individual readiness scores across structure, content, and relevance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
            <ProgressBar label="Formatting" value={data.scoreBreakdown.formatting} />
            <ProgressBar label="Skills relevance" value={data.scoreBreakdown.skillsRelevance} />
            <ProgressBar label="Experience" value={data.scoreBreakdown.experience} />
            <ProgressBar label="Education" value={data.scoreBreakdown.education} />
            <ProgressBar label="Keywords" value={data.scoreBreakdown.keywords} />
            <ProgressBar label="Readability" value={data.scoreBreakdown.readability} />
          </div>

          <div className="pt-4 border-t border-[#E4E5F5] space-y-1.5">
            <h4 className="text-xs font-bold text-[#6E6C8A]">Executive summary</h4>
            <p className="text-sm text-[#14122D]/90 leading-relaxed">{data.summary}</p>
          </div>
        </section>
      </div>

      {/* Strengths & Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 rounded-[28px] bg-[#C9C5FA] p-8 space-y-5">
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-[#14122D]">Key strengths</h3>
            <p className="text-sm text-[#14122D]/75">Positive signals already working in your favor.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.strengths.map((item) => (
              <div
                key={item.title}
                className="rounded-[18px] bg-white p-4 space-y-1.5"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#4834F5] mt-0.5 shrink-0" />
                  <h4 className="text-sm font-bold text-[#14122D] leading-snug">{item.title}</h4>
                </div>
                <p className="text-xs text-[#4E4C6A] leading-relaxed pl-6">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-[28px] bg-white p-8 space-y-5">
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-[#14122D]">Detected skills &amp; formatting</h3>
            <p className="text-sm text-[#6E6C8A]">Extracted directly from your uploaded text.</p>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-bold text-[#6E6C8A] mb-2">Technical skills</h4>
              <p className="text-sm text-[#14122D] leading-relaxed">
                {data.technicalSkills.length > 0
                  ? data.technicalSkills.join(' · ')
                  : 'No technical tools explicitly detected.'}
              </p>
            </div>
            <div className="pt-3 border-t border-[#E4E5F5]">
              <h4 className="text-xs font-bold text-[#6E6C8A] mb-2">Soft skills</h4>
              <p className="text-sm text-[#14122D] leading-relaxed">
                {data.softSkills.length > 0
                  ? data.softSkills.join(' · ')
                  : 'No soft skills explicitly listed.'}
              </p>
            </div>
            {data.formattingIssues.length > 0 && (
              <div className="pt-3 border-t border-[#E4E5F5] space-y-2">
                <h4 className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                  <FileWarning className="w-3.5 h-3.5" />
                  <span>Formatting notes</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-[#4E4C6A] leading-relaxed">
                  {data.formattingIssues.map((issue) => (
                    <li key={issue}>• {issue}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Improvement Suggestions with Priority Filter */}
      <section className="rounded-[28px] bg-white p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-[#14122D]">Improvement suggestions</h3>
            <p className="text-sm text-[#6E6C8A]">
              Ordered by impact so you can tackle the highest-value edits first.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter suggestions by priority"
            className="flex items-center gap-1 p-1 bg-[#EEF0FC] rounded-full w-fit overflow-x-auto no-print"
          >
            {(['all', 'critical', 'important', 'optional'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                role="tab"
                aria-selected={priorityFilter === tier}
                onClick={() => setPriorityFilter(tier)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-full capitalize transition-colors whitespace-nowrap ${
                  priorityFilter === tier
                    ? 'bg-[#4834F5] text-white'
                    : 'text-[#4E4C6A] hover:text-[#14122D]'
                }`}
              >
                {tier} ({priorityCounts[tier]})
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[#E4E5F5]">
          {filteredImprovements.length === 0 ? (
            <p className="text-sm text-[#6E6C8A] py-6 text-center">
              No suggestions in this priority tier.
            </p>
          ) : (
            filteredImprovements.map((item, idx) => (
              <div key={`${item.title}-${idx}`} className="py-5 first:pt-1 last:pb-1 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-[15px] font-bold text-[#14122D]">{item.title}</h4>
                  <span
                    className={`text-xs font-bold capitalize ${
                      item.priority === 'critical'
                        ? 'text-red-700'
                        : item.priority === 'important'
                          ? 'text-amber-800'
                          : 'text-[#6E6C8A]'
                    }`}
                  >
                    {item.priority} priority
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-xs font-bold text-[#6E6C8A] mb-1">What to fix</p>
                    <p className="text-[#14122D]/85 leading-relaxed">{item.whatsWrong}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#6E6C8A] mb-1">Why it matters</p>
                    <p className="text-[#14122D]/85 leading-relaxed">{item.whyItMatters}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#6E6C8A] mb-1">How to improve</p>
                    <p className="text-[#14122D]/85 leading-relaxed">{item.howToFix}</p>
                  </div>
                </div>

                {item.example && item.example.trim().length > 0 && (
                  <div className="rounded-[12px] bg-[#FCE997] px-4 py-3 text-xs font-medium text-[#14122D] leading-relaxed">
                    <span className="font-extrabold">Example: </span>
                    {item.example}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Missing Skills + Action Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 rounded-[28px] bg-white p-8 space-y-5">
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-[#14122D]">Missing skills</h3>
            <p className="text-sm text-[#6E6C8A]">
              Skills commonly expected for similar roles that were not found in your text.
            </p>
          </div>
          <div className="divide-y divide-[#E4E5F5]">
            {data.missingSkills.map((item) => (
              <div key={item.skill} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                <h4 className="text-sm font-bold text-[#14122D]">{item.skill}</h4>
                <p className="text-xs text-[#4E4C6A] leading-relaxed">
                  <span className="font-bold text-[#14122D]">Why it matters:</span> {item.whyItMatters}
                </p>
                <p className="text-xs text-[#4834F5] font-medium leading-relaxed">
                  <span className="font-bold">Recommended step:</span> {item.learningAction}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-6 rounded-[28px] bg-white p-8 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-[#14122D]">Action plan checklist</h3>
              <p className="text-sm text-[#6E6C8A]">
                Track each revision as you update your resume.
              </p>
            </div>
            <span className="font-mono text-sm font-bold text-[#4834F5] tabular-nums shrink-0">
              {actionProgress}%
            </span>
          </div>

          <div className="h-2.5 w-full rounded-full bg-[#E4E5F5] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#4834F5] transition-all duration-300"
              style={{ width: `${actionProgress}%` }}
            />
          </div>

          <div className="divide-y divide-[#E4E5F5]">
            {data.actionPlan.map((step) => {
              const checked = completedSet.has(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onToggleAction(step.id)}
                  className="w-full py-3.5 first:pt-1 last:pb-0 flex items-start gap-3 text-left hover:bg-[#EEF0FC]/60 rounded-[12px] px-2 -mx-2 transition-colors"
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-[#4834F5] mt-0.5 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-[#C9C5FA] mt-0.5 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm leading-snug ${
                        checked ? 'line-through text-[#6E6C8A]' : 'text-[#14122D] font-medium'
                      }`}
                    >
                      {step.task}
                    </p>
                    <p className="text-xs text-[#6E6C8A] mt-1 capitalize">
                      {step.impact} impact · {step.timeframe}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recommended Keywords + Career Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 rounded-[28px] bg-white p-8 space-y-4">
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-[#14122D]">Recommended keywords</h3>
            <p className="text-sm text-[#6E6C8A]">
              Click any keyword to copy it and mark it as reviewed. Include only accurate terms.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.recommendedKeywords.map((kw) => {
              const selected = selectedKeywords.includes(kw);
              return (
                <button
                  key={kw}
                  type="button"
                  onClick={() => handleKeywordClick(kw)}
                  className={`btn-press inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-full transition-colors ${
                    selected
                      ? 'bg-[#4834F5] text-white'
                      : 'bg-[#EEF0FC] text-[#14122D] hover:bg-[#C9C5FA]'
                  }`}
                >
                  {selected ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3 opacity-60" />}
                  <span>{kw}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-6 rounded-[28px] bg-[#14122D] text-white p-8 space-y-4">
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-white">Career &amp; section insights</h3>
            <p className="text-sm text-white/70">
              Observations across experience, education, and positioning.
            </p>
          </div>
          <ul className="space-y-2.5 text-sm text-white/90 leading-relaxed">
            {data.careerRecommendations.map((rec) => (
              <li key={rec} className="flex items-start gap-2.5">
                <span className="text-[#FCE997] font-bold mt-0.5">→</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
          {(data.experienceAnalysis.length > 0 || data.educationAnalysis.length > 0) && (
            <div className="pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-white/75">
              <div>
                <p className="font-bold text-white mb-1.5">Experience notes</p>
                <ul className="space-y-1">
                  {data.experienceAnalysis.slice(0, 2).map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-bold text-white mb-1.5">Education notes</p>
                <ul className="space-y-1">
                  {data.educationAnalysis.slice(0, 2).map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
