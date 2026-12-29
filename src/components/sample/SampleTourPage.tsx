import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { BrandMark } from '../ui/BrandMark.tsx';
import { AnalysisReportView } from '../analysis/AnalysisReportView.tsx';
import { JobMatchView } from '../analysis/JobMatchView.tsx';
import { SAMPLE_ANALYSIS_RECORD, SAMPLE_JOB_MATCH } from '../../lib/sampleReport.ts';

interface SampleTourPageProps {
  onBack: () => void;
  onSignIn: () => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export function SampleTourPage({ onBack, onSignIn, onToast }: SampleTourPageProps) {
  const [tab, setTab] = useState<'analysis' | 'match'>('analysis');
  const [completedActionIds, setCompletedActionIds] = useState<string[]>(
    SAMPLE_ANALYSIS_RECORD.completedActionIds,
  );

  const toggleAction = (actionId: string) => {
    setCompletedActionIds((prev) =>
      prev.includes(actionId) ? prev.filter((id) => id !== actionId) : [...prev, actionId],
    );
  };

  return (
    <div className="min-h-screen bg-[#EEF0FC]">
      <header className="sticky top-0 z-30 bg-[#EEF0FC]/92 backdrop-blur-md no-print">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4E4C6A] hover:text-[#14122D] whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm font-extrabold text-[#14122D]">
              <BrandMark className="w-6 h-6" />
              <span>Joblio</span>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Sample views"
            className="flex items-center gap-1 p-1 bg-white rounded-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'analysis'}
              onClick={() => setTab('analysis')}
              className={`px-4 py-1.5 text-xs font-bold rounded-full transition-colors whitespace-nowrap ${
                tab === 'analysis' ? 'bg-[#4834F5] text-white' : 'text-[#4E4C6A] hover:text-[#14122D]'
              }`}
            >
              ATS report
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'match'}
              onClick={() => setTab('match')}
              className={`px-4 py-1.5 text-xs font-bold rounded-full transition-colors whitespace-nowrap ${
                tab === 'match' ? 'bg-[#4834F5] text-white' : 'text-[#4E4C6A] hover:text-[#14122D]'
              }`}
            >
              Job match
            </button>
          </div>

          <button
            type="button"
            onClick={onSignIn}
            className="btn-press px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-[#14122D] rounded-full hover:bg-[#4834F5] transition-colors whitespace-nowrap shrink-0"
          >
            Analyze my resume
          </button>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-2 pb-16 space-y-5">
        <div className="rounded-[22px] bg-[#C9C5FA] px-6 py-4 text-sm text-[#14122D] flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
          <span className="font-medium">
            You are viewing an illustrative sample report. Sign in to upload your own PDF or DOCX and save analyses to your account.
          </span>
          <button
            type="button"
            onClick={onSignIn}
            className="text-sm font-extrabold text-[#14122D] underline underline-offset-4 hover:text-[#4834F5] whitespace-nowrap text-left sm:text-right shrink-0"
          >
            Sign in with Google →
          </button>
        </div>

        {tab === 'analysis' ? (
          <AnalysisReportView
            record={{ ...SAMPLE_ANALYSIS_RECORD, completedActionIds }}
            isSample
            onToggleAction={toggleAction}
            onCopyKeyword={(kw) => onToast('info', `Copied "${kw}" to clipboard.`)}
            onSignInPrompt={onSignIn}
          />
        ) : (
          <JobMatchView
            resumes={[]}
            jobMatches={[SAMPLE_JOB_MATCH]}
            isSample
            onCreated={() => undefined}
            onDeleted={() => undefined}
            onToast={onToast}
          />
        )}
      </main>
    </div>
  );
}
