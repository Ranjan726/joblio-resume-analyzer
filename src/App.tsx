import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { auth, authFetch, logOut } from './lib/firebase.ts';
import { computeDashboardStats, formatShortDate } from './lib/resumeUtils.ts';
import type {
  AnalysisRecord,
  AppRoute,
  DashboardSection,
  FeedbackRecord,
  FeedbackSummary,
  JobMatchRecord,
  ResumeRecord,
  UserProfile,
} from './types/index.ts';
import { LandingPage } from './components/landing/LandingPage.tsx';
import { AuthPage } from './components/auth/AuthPage.tsx';
import { SampleTourPage } from './components/sample/SampleTourPage.tsx';
import { DashboardShell } from './components/layout/DashboardShell.tsx';
import { OverviewSection } from './components/dashboard/OverviewSection.tsx';
import { ResumeUploadView } from './components/resume/ResumeUploadView.tsx';
import { AnalysisReportView } from './components/analysis/AnalysisReportView.tsx';
import { JobMatchView } from './components/analysis/JobMatchView.tsx';
import { ResumesSection } from './components/dashboard/ResumesSection.tsx';
import { HistorySection } from './components/dashboard/HistorySection.tsx';
import { SettingsSection } from './components/dashboard/SettingsSection.tsx';
import { FeedbackWidget } from './components/feedback/FeedbackWidget.tsx';
import { ToastViewport, type ToastMessage } from './components/ui/Toast.tsx';

function routeFromPath(pathname: string): { route: AppRoute; section: DashboardSection } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/login') return { route: 'login', section: 'overview' };
  if (clean === '/signup') return { route: 'signup', section: 'overview' };
  if (clean === '/sample') return { route: 'sample', section: 'overview' };
  if (clean === '/dashboard' || clean === '/overview') return { route: 'dashboard', section: 'overview' };
  if (clean === '/analyze') return { route: 'dashboard', section: 'analyze' };
  if (clean === '/resumes') return { route: 'dashboard', section: 'resumes' };
  if (clean === '/job-match') return { route: 'dashboard', section: 'job-match' };
  if (clean === '/history') return { route: 'dashboard', section: 'history' };
  if (clean === '/settings') return { route: 'dashboard', section: 'settings' };
  return { route: 'landing', section: 'overview' };
}

function pathFor(route: AppRoute, section: DashboardSection): string {
  if (route === 'landing') return '/';
  if (route === 'login') return '/login';
  if (route === 'signup') return '/signup';
  if (route === 'sample') return '/sample';
  if (section === 'analyze') return '/analyze';
  if (section === 'resumes') return '/resumes';
  if (section === 'job-match') return '/job-match';
  if (section === 'history') return '/history';
  if (section === 'settings') return '/settings';
  return '/dashboard';
}

const SECTION_TITLES: Record<DashboardSection, string> = {
  overview: 'Overview',
  analyze: 'Analyze Resume',
  resumes: 'My Resumes',
  'job-match': 'Job Match',
  history: 'Analysis History',
  settings: 'Settings',
  report: 'Analysis Report',
};

export default function App() {
  const initial = useMemo(() => routeFromPath(window.location.pathname), []);
  const [route, setRoute] = useState<AppRoute>(initial.route);
  const [section, setSection] = useState<DashboardSection>(initial.section);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [jobMatches, setJobMatches] = useState<JobMatchRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [activeReportId, setActiveReportId] = useState<number | null>(null);
  const [previousSection, setPreviousSection] = useState<DashboardSection>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [reanalyzingReport, setReanalyzingReport] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef(1);

  const [feedbackItems, setFeedbackItems] = useState<FeedbackRecord[]>([]);
  const [feedbackSummary, setFeedbackSummary] = useState<FeedbackSummary>({
    total: 0,
    average: 0,
  });
  const [feedbackLoading, setFeedbackLoading] = useState(true);

  const loadFeedback = useCallback(async () => {
    setFeedbackLoading(true);
    try {
      const res = await fetch('/api/feedback');
      if (!res.ok) return;
      const payload = await res.json().catch(() => ({}));
      setFeedbackItems(Array.isArray(payload.items) ? payload.items : []);
      if (payload.summary) {
        setFeedbackSummary(payload.summary);
      }
    } finally {
      setFeedbackLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  const handleFeedbackUpdated = useCallback(
    (items: FeedbackRecord[], summary: FeedbackSummary) => {
      setFeedbackItems(items);
      setFeedbackSummary(summary);
    },
    [],
  );

  const pushToast = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, nextSection: DashboardSection = 'overview') => {
    setRoute(nextRoute);
    setSection(nextSection);
    const targetPath = pathFor(nextRoute, nextSection);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const next = routeFromPath(window.location.pathname);
      setRoute(next.route);
      setSection(next.section);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    try {
      const res = await authFetch('/api/dashboard');
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || 'Could not load your dashboard.');
      }
      setProfile(payload.profile ?? null);
      setResumes(Array.isArray(payload.resumes) ? payload.resumes : []);
      setAnalyses(Array.isArray(payload.analyses) ? payload.analyses : []);
      setJobMatches(Array.isArray(payload.jobMatches) ? payload.jobMatches : []);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load workspace data.';
      setDataError(msg);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        loadDashboard();
      } else {
        setProfile(null);
        setResumes([]);
        setAnalyses([]);
        setJobMatches([]);
        setActiveReportId(null);
      }
    });
    return unsubscribe;
  }, [loadDashboard]);

  // Protect dashboard route once auth resolves
  useEffect(() => {
    if (authReady && !firebaseUser && route === 'dashboard') {
      navigate('login');
    }
  }, [authReady, firebaseUser, route, navigate]);

  const stats = useMemo(() => {
    const base = computeDashboardStats(analyses.map((a) => a.atsScore));
    return {
      ...base,
      resumeCount: resumes.length,
      matchCount: jobMatches.length,
    };
  }, [analyses, resumes.length, jobMatches.length]);

  const activeReport = useMemo(
    () => analyses.find((a) => a.id === activeReportId) ?? null,
    [analyses, activeReportId],
  );

  const recentNotices = useMemo(
    () =>
      analyses.slice(0, 4).map((a) => ({
        id: String(a.id),
        title: `${a.fileName} — ${a.atsScore}/100`,
        subtitle: `Analyzed ${formatShortDate(a.createdAt)}`,
      })),
    [analyses],
  );

  const handleOpenReport = (analysis: AnalysisRecord) => {
    if (section !== 'report') {
      setPreviousSection(section);
    }
    setActiveReportId(analysis.id);
    setSection('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleAction = async (analysis: AnalysisRecord, actionId: string) => {
    const exists = analysis.completedActionIds.includes(actionId);
    const nextIds = exists
      ? analysis.completedActionIds.filter((id) => id !== actionId)
      : [...analysis.completedActionIds, actionId];

    // Optimistic update
    setAnalyses((prev) =>
      prev.map((item) =>
        item.id === analysis.id ? { ...item, completedActionIds: nextIds } : item,
      ),
    );

    try {
      const res = await authFetch(`/api/analyses/${analysis.id}/actions`, {
        method: 'PATCH',
        body: JSON.stringify({ completedActionIds: nextIds }),
      });
      if (!res.ok) {
        throw new Error('Could not save checklist progress.');
      }
    } catch (error) {
      // Revert on failure
      setAnalyses((prev) =>
        prev.map((item) =>
          item.id === analysis.id
            ? { ...item, completedActionIds: analysis.completedActionIds }
            : item,
        ),
      );
      pushToast('error', error instanceof Error ? error.message : 'Save failed.');
    }
  };

  const handleReanalyzeActiveReport = async () => {
    if (!activeReport) return;
    setReanalyzingReport(true);
    try {
      const res = await authFetch(`/api/resumes/${activeReport.resumeId}/reanalyze`, {
        method: 'POST',
        body: JSON.stringify({}),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || 'Could not re-analyze resume.');
      }
      const next: AnalysisRecord = payload.analysis;
      setAnalyses((prev) => [next, ...prev]);
      setResumes((prev) =>
        prev.map((r) => (r.id === next.resumeId ? { ...r, latestAtsScore: next.atsScore } : r)),
      );
      setActiveReportId(next.id);
      pushToast('success', 'Fresh analysis report saved.');
    } catch (error) {
      pushToast('error', error instanceof Error ? error.message : 'Re-analysis failed.');
    } finally {
      setReanalyzingReport(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logOut();
      navigate('landing');
      pushToast('info', 'Signed out cleanly.');
    } catch {
      pushToast('error', 'Could not sign out right now.');
    }
  };

  if (route === 'landing') {
    return (
      <>
        <LandingPage
          isAuthenticated={Boolean(firebaseUser)}
          onGetStarted={() => navigate(firebaseUser ? 'dashboard' : 'signup', 'analyze')}
          onSignIn={() => navigate('login')}
          onOpenSample={() => navigate('sample')}
          onGoToDashboard={() => navigate('dashboard', 'overview')}
          feedbackItems={feedbackItems}
          feedbackSummary={feedbackSummary}
          feedbackLoading={feedbackLoading}
          onFeedbackSubmitted={handleFeedbackUpdated}
          onToast={pushToast}
        />
        <FeedbackWidget onSubmitted={handleFeedbackUpdated} onToast={pushToast} />
        <ToastViewport toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (route === 'sample') {
    return (
      <>
        <SampleTourPage
          onBack={() => navigate('landing')}
          onSignIn={() => navigate(firebaseUser ? 'dashboard' : 'signup', 'analyze')}
          onToast={pushToast}
        />
        <FeedbackWidget onSubmitted={handleFeedbackUpdated} onToast={pushToast} />
        <ToastViewport toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (route === 'login' || route === 'signup') {
    return (
      <>
        <AuthPage
          mode={route}
          onSwitchMode={(m) => navigate(m)}
          onBack={() => navigate('landing')}
          onOpenSample={() => navigate('sample')}
          onSuccess={() => {
            navigate('dashboard', 'overview');
            pushToast('success', 'Welcome to Joblio.');
          }}
        />
        <FeedbackWidget onSubmitted={handleFeedbackUpdated} onToast={pushToast} />
        <ToastViewport toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (!authReady || (firebaseUser && loadingData && !profile)) {
    return (
      <div className="min-h-screen bg-[#EEF0FC] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-[#4E4C6A]">
          <Loader2 className="w-6 h-6 animate-spin text-[#4834F5]" />
          <p className="text-sm font-semibold">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <DashboardShell
        activeSection={section}
        onSelectSection={(next) => {
          setSection(next);
          window.history.pushState({}, '', pathFor('dashboard', next));
        }}
        pageTitle={SECTION_TITLES[section]}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        profile={profile}
        recentNoticeCount={recentNotices.length}
        recentNotices={recentNotices}
        onSignOut={handleSignOut}
        onGoHome={() => navigate('landing')}
      >
        {dataError && (
          <div
            role="alert"
            className="mb-6 rounded-[18px] bg-red-50 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm text-red-800"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{dataError}</span>
            </div>
            <button
              type="button"
              onClick={loadDashboard}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-red-800 hover:text-red-950"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {section === 'overview' && (
          <OverviewSection
            stats={stats}
            analyses={analyses}
            searchQuery={searchQuery}
            userName={profile?.fullName}
            onAnalyzeNew={() => navigate('dashboard', 'analyze')}
            onViewReport={handleOpenReport}
            onGoToJobMatch={() => navigate('dashboard', 'job-match')}
          />
        )}

        {section === 'analyze' && (
          <ResumeUploadView
            defaultTargetRole={profile?.targetRole}
            onAnalyzed={(newResume, newAnalysis) => {
              setResumes((prev) => [newResume, ...prev]);
              setAnalyses((prev) => [newAnalysis, ...prev]);
              setPreviousSection('overview');
              setActiveReportId(newAnalysis.id);
              setSection('report');
            }}
            onToast={pushToast}
          />
        )}

        {section === 'report' && activeReport && (
          <AnalysisReportView
            record={activeReport}
            onBack={() => navigate('dashboard', previousSection)}
            onReanalyze={handleReanalyzeActiveReport}
            reanalyzing={reanalyzingReport}
            onToggleAction={(actionId) => handleToggleAction(activeReport, actionId)}
            onCopyKeyword={(kw) => pushToast('info', `Copied "${kw}" to clipboard.`)}
          />
        )}

        {section === 'resumes' && (
          <ResumesSection
            resumes={resumes}
            analyses={analyses}
            searchQuery={searchQuery}
            onUploadNew={() => navigate('dashboard', 'analyze')}
            onViewReport={handleOpenReport}
            onReanalyzed={(newAnalysis) => {
              setAnalyses((prev) => [newAnalysis, ...prev]);
              setResumes((prev) =>
                prev.map((r) =>
                  r.id === newAnalysis.resumeId
                    ? { ...r, latestAtsScore: newAnalysis.atsScore }
                    : r,
                ),
              );
              handleOpenReport(newAnalysis);
            }}
            onDeleted={(resumeId) => {
              setResumes((prev) => prev.filter((r) => r.id !== resumeId));
              setAnalyses((prev) => prev.filter((a) => a.resumeId !== resumeId));
              setJobMatches((prev) => prev.filter((m) => m.resumeId !== resumeId));
              if (activeReport?.resumeId === resumeId) {
                setActiveReportId(null);
              }
            }}
            onToast={pushToast}
          />
        )}

        {section === 'job-match' && (
          <JobMatchView
            resumes={resumes}
            jobMatches={jobMatches}
            onGoToUpload={() => navigate('dashboard', 'analyze')}
            onCreated={(match) => setJobMatches((prev) => [match, ...prev])}
            onDeleted={(matchId) => setJobMatches((prev) => prev.filter((m) => m.id !== matchId))}
            onToast={pushToast}
          />
        )}

        {section === 'history' && (
          <HistorySection
            analyses={analyses}
            jobMatches={jobMatches}
            searchQuery={searchQuery}
            onViewReport={handleOpenReport}
            onOpenJobMatch={() => navigate('dashboard', 'job-match')}
          />
        )}

        {section === 'settings' && (
          <SettingsSection
            profile={profile}
            onProfileUpdated={(updated) => setProfile(updated)}
            onSignOut={handleSignOut}
            onToast={pushToast}
          />
        )}
      </DashboardShell>
      <FeedbackWidget onSubmitted={handleFeedbackUpdated} onToast={pushToast} />
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
