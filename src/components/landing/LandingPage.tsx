import { useState } from 'react';
import {
  ArrowRight,
  Check,
  FileSearch,
  Layers,
  ListChecks,
  Menu,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import { BrandMark } from '../ui/BrandMark.tsx';
import { ProgressBar } from '../ui/ProgressBar.tsx';
import { FeedbackSection } from '../feedback/FeedbackSection.tsx';
import { useReveal } from '../../hooks/useReveal.ts';
import { SAMPLE_ANALYSIS_RECORD } from '../../lib/sampleReport.ts';
import type { FeedbackRecord, FeedbackSummary } from '../../types/index.ts';

interface LandingPageProps {
  isAuthenticated: boolean;
  onGetStarted: () => void;
  onSignIn: () => void;
  onOpenSample: () => void;
  onGoToDashboard: () => void;
  feedbackItems: FeedbackRecord[];
  feedbackSummary: FeedbackSummary;
  feedbackLoading: boolean;
  onFeedbackSubmitted: (items: FeedbackRecord[], summary: FeedbackSummary) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export function LandingPage({
  isAuthenticated,
  onGetStarted,
  onSignIn,
  onOpenSample,
  onGoToDashboard,
  feedbackItems,
  feedbackSummary,
  feedbackLoading,
  onFeedbackSubmitted,
  onToast,
}: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<null | 'about' | 'privacy' | 'terms' | 'contact'>(null);
  const [activeEditHint, setActiveEditHint] = useState<0 | 1>(0);
  const featuresReveal = useReveal<HTMLElement>();
  const stepsReveal = useReveal<HTMLElement>();
  const pricingReveal = useReveal<HTMLElement>();

  const sample = SAMPLE_ANALYSIS_RECORD.analysisJson;

  return (
    <div className="min-h-screen bg-[#EEF0FC] text-[#14122D]">
      {/* Seamless airy header matching the bento canvas */}
      <header className="sticky top-0 z-40 bg-[#EEF0FC]/92 backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-6">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-[18px] font-extrabold tracking-[-0.02em] text-[#14122D] whitespace-nowrap shrink-0"
          >
            <BrandMark className="w-7 h-7" />
            <span>Joblio</span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#14122D]/85"
          >
            <a href="#features" className="hover:text-[#4834F5] transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#4834F5] transition-colors whitespace-nowrap shrink-0">
              How it works
            </a>
            <a href="#pricing" className="hover:text-[#4834F5] transition-colors whitespace-nowrap shrink-0">
              Pricing
            </a>
            <button
              type="button"
              onClick={onOpenSample}
              className="hover:text-[#4834F5] transition-colors whitespace-nowrap shrink-0"
            >
              Sample report
            </button>
            {isAuthenticated ? (
              <button
                type="button"
                onClick={onGoToDashboard}
                className="hover:text-[#4834F5] transition-colors whitespace-nowrap shrink-0 font-semibold"
              >
                Open dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="hover:text-[#4834F5] transition-colors whitespace-nowrap shrink-0 font-semibold"
              >
                Sign in
              </button>
            )}
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 -mr-2 text-[#14122D] hover:text-[#4834F5]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden mx-4 mb-3 rounded-[22px] bg-white px-5 py-4 space-y-2 shadow-[0_14px_32px_rgba(20,18,45,0.08)] animate-panel">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-[#14122D]"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-[#14122D]"
            >
              How it works
            </a>
            <a
              href="#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-[#14122D]"
            >
              Pricing
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSample();
              }}
              className="block py-2 text-sm font-medium text-[#14122D] text-left w-full"
            >
              Sample report
            </button>
            <div className="pt-3 mt-1 border-t border-[#E4E5F5] flex flex-col gap-2">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onGoToDashboard();
                  }}
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#4834F5] rounded-full"
                >
                  Open dashboard
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSignIn();
                    }}
                    className="w-full py-2.5 text-sm font-semibold text-[#14122D] bg-[#EEF0FC] rounded-full"
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onGetStarted();
                    }}
                    className="w-full py-2.5 text-sm font-semibold text-white bg-[#4834F5] rounded-full"
                  >
                    Analyze my resume
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main id="top" className="pb-10">
        {/* Hero Bento Composition */}
        <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-2 pb-12 sm:pt-3 sm:pb-16 space-y-4">
          {/* Row 1: Electric Violet Hero Block + White Resume Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Hero Block */}
            <div className="animate-bento-1 lg:col-span-7 rounded-[28px] bg-[#4834F5] text-white p-7 sm:p-9 lg:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4 max-w-[520px]">
                <h1 className="text-[clamp(2.15rem,4vw,3.35rem)] font-extrabold leading-[1.04] tracking-[-0.03em] text-white [text-wrap:balance]">
                  Your resume deserves more than just a quick look.
                </h1>
                <p className="text-[15px] sm:text-[16px] leading-[1.52] text-white/90 max-w-[46ch]">
                  Get instant AI-powered resume insights, ATS compatibility analysis and personalized career recommendations, grounded strictly in what you wrote.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={isAuthenticated ? onGoToDashboard : onGetStarted}
                  className="btn-press inline-flex items-center justify-center rounded-full bg-white px-7 py-3 text-[14px] font-bold text-[#14122D] hover:bg-[#F5F4FF] whitespace-nowrap"
                >
                  Analyze my resume
                </button>
                <a
                  href="#features"
                  className="text-[14px] font-semibold text-white underline underline-offset-4 decoration-white/75 hover:decoration-white transition-colors whitespace-nowrap"
                >
                  Explore features
                </a>
              </div>
            </div>

            {/* White Candidate Preview Card */}
            <div className="animate-bento-2 bento-card lg:col-span-5 rounded-[28px] bg-white p-7 sm:p-8 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-[22px] sm:text-[24px] font-extrabold text-[#14122D] leading-tight">
                      Maya Patel
                    </h2>
                    <p className="text-sm text-[#4E4C6A] mt-1.5">
                      Product Engineer, illustrative example
                    </p>
                  </div>
                  <span
                    className="font-display text-[36px] sm:text-[40px] font-extrabold leading-none text-[#4834F5] tabular-nums shrink-0"
                    aria-label={`Sample ATS score ${sample.atsScore}`}
                  >
                    {sample.atsScore}
                  </span>
                </div>

                {/* Stylized resume scan lines echoing the reference */}
                <div className="space-y-2.5 pt-1" aria-hidden="true">
                  <div className="h-2.5 w-full rounded-full bg-[#E4E5F5]" />
                  <div className="h-2.5 w-[82%] rounded-full bg-[#E4E5F5]" />
                  <div
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      activeEditHint === 0
                        ? 'w-[70%] bg-[#F8D448] animate-highlight-pulse'
                        : 'w-[62%] bg-[#F8D448] animate-highlight-pulse'
                    }`}
                  />
                  <div className="h-2.5 w-[91%] rounded-full bg-[#E4E5F5]" />
                </div>
              </div>

              {/* Warm butter-yellow priority edit strips */}
              <div className="space-y-2.5 pt-1">
                {(
                  [
                    'Add quantified outcomes',
                    'Mention testing tools',
                  ] as const
                ).map((label, idx) => {
                  const selected = activeEditHint === idx;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setActiveEditHint(idx as 0 | 1)}
                      className={`btn-press w-full text-left px-4 py-2.5 text-sm font-bold text-[#14122D] transition-colors rounded-[10px] ${
                        selected
                          ? 'bg-[#FCE997]'
                          : 'bg-[#FEF3BC] hover:bg-[#FCE997]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 2: Score Breakdown + Next Edits Lavender Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="animate-bento-3 bento-card lg:col-span-7 rounded-[28px] bg-white px-7 py-6 sm:px-8 sm:py-7 space-y-4">
              <h2 className="text-[19px] sm:text-[21px] font-extrabold text-[#14122D]">
                Score breakdown
              </h2>

              <div className="space-y-3">
                <ProgressBar
                  variant="inline"
                  label="Formatting & structure"
                  value={sample.scoreBreakdown.formatting}
                />
                <ProgressBar
                  variant="inline"
                  label="Skills relevance"
                  value={sample.scoreBreakdown.skillsRelevance}
                />
                <ProgressBar
                  variant="inline"
                  label="Experience impact"
                  value={sample.scoreBreakdown.experience}
                />
                <ProgressBar
                  variant="inline"
                  label="Keyword coverage"
                  value={sample.scoreBreakdown.keywords}
                />
              </div>

              <div>
                <button
                  type="button"
                  onClick={onOpenSample}
                  className="text-[14px] font-bold text-[#14122D] underline underline-offset-4 decoration-[#14122D]/60 hover:text-[#4834F5] hover:decoration-[#4834F5] transition-colors"
                >
                  Open full preview
                </button>
              </div>
            </div>

            <div className="animate-bento-4 bento-card lg:col-span-5 rounded-[28px] bg-[#C9C5FA] px-7 py-6 sm:px-8 sm:py-7 flex flex-col justify-center gap-3">
              <h2 className="text-[26px] sm:text-[30px] font-extrabold leading-tight text-[#14122D]">
                Next edits
              </h2>
              <p className="text-[15px] font-medium text-[#14122D]/90 leading-relaxed">
                {activeEditHint === 0
                  ? 'Add quantified outcomes and testing tools.'
                  : 'Highlight Playwright E2E and measurable test coverage.'}
              </p>
              <p className="text-[14px] text-[#14122D]/75 tabular-nums">
                4 strengths, 3 skill gaps, 4 prioritized edits
              </p>
            </div>
          </div>

          {/* Row 3: Deep Midnight File Strip */}
          <div className="animate-bento-5 rounded-[28px] bg-[#14122D] text-white px-7 py-6 sm:px-9 sm:py-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <h2 className="text-[22px] sm:text-[24px] font-extrabold text-white">Your file</h2>
              <p className="text-[14px] text-white/90">PDF, DOCX or TXT up to 5 MB.</p>
              <p className="text-[14px] text-white/75">
                Indicative heuristic scoring. Never fabricates experience.
              </p>
            </div>

            <button
              type="button"
              onClick={isAuthenticated ? onGoToDashboard : onGetStarted}
              className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#14122D] hover:bg-[#EEF0FC] whitespace-nowrap shrink-0 self-start md:self-center"
            >
              <span>Upload your resume</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section
          id="features"
          ref={featuresReveal.ref}
          className={`max-w-[1200px] mx-auto px-5 sm:px-8 py-14 lg:py-20 reveal-section ${featuresReveal.visible ? 'is-visible' : ''}`}
        >
          <div className="max-w-2xl space-y-3 mb-10">
            <p className="text-sm font-bold text-[#4834F5]">Features</p>
            <h2 className="text-[clamp(1.85rem,3.3vw,2.65rem)] font-extrabold leading-[1.1] text-[#14122D] [text-wrap:balance]">
              Precision analysis built for every stage of your job search.
            </h2>
            <p className="text-base text-[#4E4C6A] leading-relaxed">
              Every insight maps directly back to the text inside your uploaded document, separating present strengths from recommended growth areas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* 01 wide white */}
            <article className="bento-card lg:col-span-2 rounded-[28px] bg-white p-8 flex flex-col justify-between gap-7">
              <div className="space-y-3 max-w-xl">
                <div className="flex items-center gap-2 text-[#4834F5]">
                  <FileSearch className="w-5 h-5" />
                  <span className="font-mono text-xs font-semibold text-[#6E6C8A]">01</span>
                </div>
                <h3 className="text-xl font-bold text-[#14122D]">ATS Score Analysis</h3>
                <p className="text-[15px] leading-relaxed text-[#4E4C6A]">
                  Evaluate formatting clarity, skills relevance, experience phrasing, education structure, keyword coverage, and readability with an honest heuristic score out of 100.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-[#E4E5F5]">
                <div>
                  <p className="text-xs font-medium text-[#6E6C8A]">Formatting</p>
                  <p className="font-mono text-lg font-bold text-[#14122D] tabular-nums mt-0.5">0–100</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#6E6C8A]">Keyword coverage</p>
                  <p className="font-mono text-lg font-bold text-[#4834F5] tabular-nums mt-0.5">Role-aware</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#6E6C8A]">Readability</p>
                  <p className="font-mono text-lg font-bold text-[#14122D] tabular-nums mt-0.5">Plain text</p>
                </div>
              </div>
            </article>

            {/* 02 lavender */}
            <article className="bento-card rounded-[28px] bg-[#C9C5FA] p-8 space-y-3.5">
              <div className="flex items-center gap-2 text-[#14122D]">
                <Layers className="w-5 h-5" />
                <span className="font-mono text-xs font-semibold text-[#14122D]/65">02</span>
              </div>
              <h3 className="text-xl font-bold text-[#14122D]">Missing Skills Detection</h3>
              <p className="text-[15px] leading-relaxed text-[#14122D]/80">
                Spot relevant tools, methods, and competencies absent from your resume — paired with why each matters and a concrete learning step.
              </p>
            </article>

            {/* 03 butter highlight */}
            <article className="bento-card rounded-[28px] bg-[#FCE997] p-8 space-y-3.5">
              <div className="flex items-center gap-2 text-[#14122D]">
                <ListChecks className="w-5 h-5" />
                <span className="font-mono text-xs font-semibold text-[#14122D]/65">03</span>
              </div>
              <h3 className="text-xl font-bold text-[#14122D]">Improvement Suggestions</h3>
              <p className="text-[15px] leading-relaxed text-[#14122D]/80">
                Receive edits prioritized as Critical, Important, or Optional. Every suggestion explains what is wrong, why it matters, and shows a rewritten example.
              </p>
            </article>

            {/* 04 wide white */}
            <article className="bento-card lg:col-span-2 rounded-[28px] bg-white p-8 flex flex-col justify-between gap-7">
              <div className="space-y-3 max-w-xl">
                <div className="flex items-center gap-2 text-[#4834F5]">
                  <Target className="w-5 h-5" />
                  <span className="font-mono text-xs font-semibold text-[#6E6C8A]">04</span>
                </div>
                <h3 className="text-xl font-bold text-[#14122D]">Job Description Matching</h3>
                <p className="text-[15px] leading-relaxed text-[#4E4C6A]">
                  Paste any target role description to compare against your saved resume. Instantly separate verified matching skills from missing keywords and genuine experience gaps.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="rounded-[14px] bg-[#EEF0FC] px-4 py-3.5 space-y-1">
                  <p className="text-xs font-bold text-[#4834F5]">Present in resume</p>
                  <p className="text-[#14122D] font-medium">TypeScript · React · PostgreSQL · REST APIs</p>
                </div>
                <div className="rounded-[14px] bg-[#FCE997] px-4 py-3.5 space-y-1">
                  <p className="text-xs font-bold text-[#14122D]">Suggested to address</p>
                  <p className="text-[#14122D] font-medium">Playwright E2E · OpenTelemetry · WCAG AA</p>
                </div>
              </div>
            </article>

            {/* 05 white */}
            <article className="bento-card rounded-[28px] bg-white p-8 space-y-3.5">
              <div className="flex items-center gap-2 text-[#4834F5]">
                <Sparkles className="w-5 h-5" />
                <span className="font-mono text-xs font-semibold text-[#6E6C8A]">05</span>
              </div>
              <h3 className="text-xl font-bold text-[#14122D]">Quality Assessment</h3>
              <p className="text-[15px] leading-relaxed text-[#4E4C6A]">
                Deep section-by-section critique covering technical depth, soft skills, experience clarity, education presentation, and potential parsing pitfalls.
              </p>
            </article>

            {/* 06 wide electric violet */}
            <article className="bento-card lg:col-span-2 rounded-[28px] bg-[#4834F5] text-white p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-3 max-w-xl">
                <div className="flex items-center gap-2 text-white">
                  <TrendingUp className="w-5 h-5" />
                  <span className="font-mono text-xs font-semibold text-white/75">06</span>
                </div>
                <h3 className="text-xl font-bold text-white">Career Recommendations</h3>
                <p className="text-[15px] leading-relaxed text-white/85">
                  Get grounded next-step guidance tailored to your actual trajectory — plus an interactive action plan checklist saved to your account.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenSample}
                className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#14122D] hover:bg-[#F5F4FF] whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                <span>Inspect sample</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </article>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          ref={stepsReveal.ref}
          className={`max-w-[1200px] mx-auto px-5 sm:px-8 py-14 lg:py-20 reveal-section ${stepsReveal.visible ? 'is-visible' : ''}`}
        >
          <div className="max-w-xl space-y-2.5 mb-10">
            <p className="text-sm font-bold text-[#4834F5]">How it works</p>
            <h2 className="text-[clamp(1.85rem,3.3vw,2.55rem)] font-extrabold leading-[1.1] text-[#14122D]">
              From raw draft to interview-ready in four steps.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: '01',
                title: 'Upload your resume',
                body: 'Drag and drop a PDF, DOCX, or TXT file up to 5 MB. Text is extracted cleanly on the server.',
                cardClass: 'bg-white text-[#14122D]',
                stepClass: 'text-[#4834F5]',
                bodyClass: 'text-[#4E4C6A]',
              },
              {
                step: '02',
                title: 'AI analyzes your text',
                body: 'Structured review evaluates clarity, impact, keywords, skills, and formatting with schema validation.',
                cardClass: 'bg-white text-[#14122D]',
                stepClass: 'text-[#4834F5]',
                bodyClass: 'text-[#4E4C6A]',
              },
              {
                step: '03',
                title: 'Get your ATS report',
                body: 'Review your indicative score, section breakdown, missing skills, and prioritized improvement notes.',
                cardClass: 'bg-[#C9C5FA] text-[#14122D]',
                stepClass: 'text-[#14122D]/70',
                bodyClass: 'text-[#14122D]/80',
              },
              {
                step: '04',
                title: 'Improve & export',
                body: 'Work through your checklist, match against job postings, re-analyze revisions, and print your report.',
                cardClass: 'bg-[#14122D] text-white',
                stepClass: 'text-[#C9C5FA]',
                bodyClass: 'text-white/75',
              },
            ].map((item) => (
              <div
                key={item.step}
                className={`bento-card rounded-[26px] p-7 space-y-3 ${item.cardClass}`}
              >
                <p className={`font-mono text-xs font-bold ${item.stepClass}`}>Step {item.step}</p>
                <h3 className="text-lg font-bold leading-snug">{item.title}</h3>
                <p className={`text-sm leading-relaxed ${item.bodyClass}`}>{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section
          id="pricing"
          ref={pricingReveal.ref}
          className={`max-w-[1200px] mx-auto px-5 sm:px-8 py-14 lg:py-20 reveal-section ${pricingReveal.visible ? 'is-visible' : ''}`}
        >
          <div className="max-w-xl space-y-2.5 mb-10">
            <p className="text-sm font-bold text-[#4834F5]">Pricing</p>
            <h2 className="text-[clamp(1.85rem,3.3vw,2.55rem)] font-extrabold leading-[1.1] text-[#14122D]">
              Simple plans for focused job searches.
            </h2>
            <p className="text-base text-[#4E4C6A]">
              Start free with full structured ATS reporting and saved history.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl">
            <div className="bento-card rounded-[28px] bg-white p-8 sm:p-9 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <div>
                  <p className="text-sm font-medium text-[#6E6C8A]">For students &amp; freshers</p>
                  <h3 className="text-2xl font-extrabold text-[#14122D] mt-1">Starter</h3>
                  <div className="flex items-baseline gap-1 mt-3">
                    <span className="font-mono text-4xl font-bold text-[#14122D] tabular-nums">$0</span>
                    <span className="text-sm text-[#6E6C8A]">/ month</span>
                  </div>
                </div>
                <ul className="space-y-3 text-sm text-[#14122D]/85">
                  {[
                    'PDF, DOCX & TXT resume parsing (up to 5 MB)',
                    'Indicative ATS score & 6-category breakdown',
                    'Missing skills & prioritized improvement edits',
                    'Saved resume library & persistent action checklist',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#4834F5] mt-0.5 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={isAuthenticated ? onGoToDashboard : onGetStarted}
                className="btn-press w-full py-3 text-sm font-bold text-[#14122D] bg-[#EEF0FC] rounded-full hover:bg-[#C9C5FA] transition-colors"
              >
                Start for free
              </button>
            </div>

            <div className="bento-card rounded-[28px] bg-[#4834F5] text-white p-8 sm:p-9 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <div>
                  <p className="text-sm font-medium text-white/80">For active career transitions</p>
                  <h3 className="text-2xl font-extrabold text-white mt-1">Pro Workspace</h3>
                  <div className="flex items-baseline gap-1 mt-3">
                    <span className="font-mono text-4xl font-bold text-white tabular-nums">$12</span>
                    <span className="text-sm text-white/75">/ month</span>
                  </div>
                </div>
                <ul className="space-y-3 text-sm text-white/95">
                  {[
                    'Everything included in Starter',
                    'Side-by-side analysis comparison across versions',
                    'Unlimited job description alignment checks',
                    'Printable executive PDF audit reports',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#FCE997] mt-0.5 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={isAuthenticated ? onGoToDashboard : onGetStarted}
                className="btn-press w-full py-3 text-sm font-bold text-[#14122D] bg-white rounded-full hover:bg-[#F5F4FF] transition-colors"
              >
                Get started now
              </button>
            </div>
          </div>
        </section>

        {/* Visitor Feedback Section */}
        <FeedbackSection
          items={feedbackItems}
          summary={feedbackSummary}
          loading={feedbackLoading}
          onSubmitted={onFeedbackSubmitted}
          onToast={onToast}
        />

        {/* Bottom CTA */}
        <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 pb-8">
          <div className="rounded-[28px] bg-[#14122D] text-white px-8 py-12 sm:px-12 sm:py-14 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-2.5 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.025em]">
                Ready to see your resume the way recruiters do?
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                Upload your current PDF or DOCX and get a structured improvement plan in under a minute.
              </p>
            </div>
            <button
              type="button"
              onClick={isAuthenticated ? onGoToDashboard : onGetStarted}
              className="btn-press inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-bold text-[#14122D] bg-[#FCE997] rounded-full hover:bg-[#F8D448] whitespace-nowrap shrink-0"
            >
              <span>Analyze my resume</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </main>

      {/* Footer seamless on #EEF0FC canvas */}
      <footer className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#14122D]">
            <BrandMark className="w-6 h-6" />
            <span>Joblio</span>
          </div>
          <p className="text-xs text-[#6E6C8A]">Your resume. Smarter. Stronger. Career-ready.</p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-[#4E4C6A]">
          <button type="button" onClick={() => setInfoModal('about')} className="hover:text-[#4834F5]">
            About
          </button>
          <a href="#features" className="hover:text-[#4834F5]">
            Features
          </a>
          <a href="#feedback" className="hover:text-[#4834F5]">
            Feedback
          </a>
          <button type="button" onClick={() => setInfoModal('privacy')} className="hover:text-[#4834F5]">
            Privacy Policy
          </button>
          <button type="button" onClick={() => setInfoModal('terms')} className="hover:text-[#4834F5]">
            Terms
          </button>
          <button type="button" onClick={() => setInfoModal('contact')} className="hover:text-[#4834F5]">
            Contact
          </button>
        </div>

        <p className="text-xs text-[#6E6C8A]">© {new Date().getFullYear()} Joblio</p>
      </footer>

      {/* Footer Info Modal */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14122D]/40 backdrop-blur-[3px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${infoModal} information`}
          onClick={() => setInfoModal(null)}
        >
          <div
            className="animate-modal w-full max-w-md rounded-[26px] bg-white p-7 shadow-[0_24px_56px_rgba(20,18,45,0.18)] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#14122D] capitalize">
                {infoModal === 'privacy'
                  ? 'Privacy Policy'
                  : infoModal === 'terms'
                    ? 'Terms of Service'
                    : infoModal}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label="Close dialog"
                className="p-1 text-[#6E6C8A] hover:text-[#14122D]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-sm text-[#4E4C6A] leading-relaxed space-y-2">
              {infoModal === 'about' && (
                <p>
                  Joblio helps students, freshers, and professionals evaluate their resumes clearly using structured AI feedback, honest ATS heuristic scoring, and job description comparisons.
                </p>
              )}
              {infoModal === 'privacy' && (
                <p>
                  Uploaded resumes are parsed on the server, scoped strictly to your authenticated account, and never shared with third parties. You can permanently delete any resume and its analysis history at any time from My Resumes.
                </p>
              )}
              {infoModal === 'terms' && (
                <p>
                  ATS compatibility scores are indicative heuristics intended to improve clarity and structure, not guaranteed employer hiring or automated screening outcomes. Always review AI suggestions for factual accuracy before applying.
                </p>
              )}
              {infoModal === 'contact' && (
                <p>
                  Questions or feedback about Joblio? Reach the team at support@joblio.example and include your account email for faster help.
                </p>
              )}
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="btn-press px-5 py-2.5 text-sm font-bold text-white bg-[#4834F5] rounded-full hover:bg-[#3A27DA]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
