import { useState } from 'react';
import { ArrowLeft, AlertCircle, FileCheck2, Lock, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../ui/BrandMark.tsx';
import { signInWithGoogle } from '../../lib/firebase.ts';

interface AuthPageProps {
  mode: 'login' | 'signup';
  onSwitchMode: (mode: 'login' | 'signup') => void;
  onBack: () => void;
  onOpenSample: () => void;
  onSuccess: () => void;
}

export function AuthPage({
  mode,
  onSwitchMode,
  onBack,
  onOpenSample,
  onSuccess,
}: AuthPageProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  const handleGoogleAuth = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      onSuccess();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setError('Sign-in was cancelled before finishing. Click below whenever you are ready.');
      } else if (code === 'auth/popup-blocked') {
        setError('Your browser blocked the sign-in window. Please allow pop-ups and try again.');
      } else {
        setError('We could not complete Google sign-in right now. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EEF0FC] p-4 sm:p-6 flex items-stretch">
      <div className="w-full max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Electric Violet + Custom 3D Frosted Folio Panel */}
        <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden rounded-[28px] bg-[#1B1650] p-10 flex-col justify-between text-white">
          {!imageError ? (
            <>
              <img
                src="/src/assets/images/joblio_auth_bg_1798220619136.jpg"
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#14122D]/85 via-[#14122D]/20 to-[#4834F5]/15 pointer-events-none"
              />
            </>
          ) : (
            <FileCheck2 className="absolute -bottom-8 -right-8 w-44 h-44 text-white/10 pointer-events-none" />
          )}

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2.5 text-white font-extrabold tracking-[-0.02em] w-fit relative z-10"
          >
            <BrandMark className="w-7 h-7" tone="inverse" />
            <span>Joblio</span>
          </button>

          <div className="relative z-10 space-y-6">
            <div className="rounded-[22px] bg-white/95 backdrop-blur-md p-6 text-[#14122D] space-y-4 max-w-sm shadow-[0_24px_48px_rgba(20,18,45,0.28)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-base font-extrabold">Resume audit</p>
                  <p className="text-xs text-[#6E6C8A] mt-0.5">Instant structured insights</p>
                </div>
                <span className="font-display text-3xl font-extrabold text-[#4834F5] tabular-nums">
                  84
                </span>
              </div>
              <div className="space-y-2" aria-hidden="true">
                <div className="h-2 w-full rounded-full bg-[#E4E5F5]" />
                <div className="h-2 w-[78%] rounded-full bg-[#F8D448]" />
                <div className="h-2 w-[88%] rounded-full bg-[#E4E5F5]" />
              </div>
              <div className="rounded-[10px] bg-[#FCE997] px-3.5 py-2 text-xs font-bold text-[#14122D]">
                Add quantified outcomes
              </div>
            </div>

            <p className="text-[28px] font-extrabold leading-[1.15] tracking-[-0.025em] max-w-md drop-shadow-sm">
              Clarity wins interviews. Know what stands between your resume and the shortlist.
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-white/90">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#FCE997]" />
                Private per-user storage
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-[#FCE997]" />
                Secure server-side AI analysis
              </span>
            </div>
          </div>
        </div>

        {/* Right Bento Auth Card */}
        <div className="lg:col-span-6 rounded-[28px] bg-white p-7 sm:p-10 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#4E4C6A] hover:text-[#14122D] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to home</span>
            </button>
            <div className="lg:hidden flex items-center gap-2 text-sm font-extrabold text-[#14122D]">
              <BrandMark className="w-6 h-6" />
              <span>Joblio</span>
            </div>
          </div>

          <div className="w-full max-w-[400px] mx-auto py-12 space-y-7">
            <div className="space-y-2">
              <h1 className="text-[30px] font-extrabold leading-tight tracking-[-0.025em] text-[#14122D]">
                {mode === 'login' ? 'Sign in to Joblio' : 'Create your workspace'}
              </h1>
              <p className="text-sm text-[#4E4C6A] leading-relaxed">
                {mode === 'login'
                  ? 'Access your saved resumes, ATS score history, and job description matches.'
                  : 'Start analyzing resumes with structured AI feedback and private cloud history.'}
              </p>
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

            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={loading}
              className="btn-press w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 text-sm font-bold text-[#14122D] bg-[#EEF0FC] rounded-full hover:bg-[#C9C5FA] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>
                {loading
                  ? 'Connecting to Google...'
                  : mode === 'login'
                    ? 'Continue with Google'
                    : 'Sign up with Google'}
              </span>
            </button>

            <p className="text-xs text-[#6E6C8A] leading-relaxed text-center">
              Authentication is secured through Google Sign-In. Your resumes and reports stay private to your account.
            </p>

            <div className="pt-4 border-t border-[#E4E5F5] flex items-center justify-between text-xs text-[#4E4C6A]">
              <span>
                {mode === 'login' ? 'New to Joblio?' : 'Already have an account?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  onSwitchMode(mode === 'login' ? 'signup' : 'login');
                }}
                className="font-bold text-[#4834F5] hover:underline"
              >
                {mode === 'login' ? 'Create account' : 'Sign in instead'}
              </button>
            </div>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={onOpenSample}
              className="text-sm font-semibold text-[#4E4C6A] hover:text-[#4834F5] underline underline-offset-4 transition-colors"
            >
              Explore an interactive sample report first
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
