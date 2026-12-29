import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, MessageSquare, Star, X } from 'lucide-react';
import type { FeedbackCategory } from '../../lib/validations.ts';
import type { FeedbackRecord, FeedbackSummary } from '../../types/index.ts';

interface FeedbackWidgetProps {
  onSubmitted?: (items: FeedbackRecord[], summary: FeedbackSummary) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export function FeedbackWidget({ onSubmitted, onToast }: FeedbackWidgetProps) {
  const [open, setOpen] = useState(false);
  const [visitorName, setVisitorName] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [category, setCategory] = useState<FeedbackCategory>('overall');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const activeRating = hoverRating || rating;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (message.trim().length < 5) {
      setError('Please write at least 5 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorName: visitorName.trim(),
          rating,
          category,
          message: message.trim(),
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || 'Could not send feedback.');
      }
      onSubmitted?.(payload.items ?? [], payload.summary ?? { total: 0, average: 0 });
      setSent(true);
      setVisitorName('');
      setMessage('');
      setRating(5);
      onToast('success', 'Thanks for sharing your feedback!');
      window.setTimeout(() => {
        setSent(false);
        setOpen(false);
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="no-print">
      <button
        type="button"
        onClick={() => {
          setError(null);
          setSent(false);
          setOpen(true);
        }}
        aria-label="Share website feedback"
        className="btn-press hidden md:inline-flex fixed bottom-5 left-5 z-40 items-center gap-2 rounded-full bg-[#14122D] text-white px-4 py-2.5 text-xs font-bold shadow-[0_12px_28px_rgba(20,18,45,0.2)] hover:bg-[#4834F5]"
      >
        <MessageSquare className="w-3.5 h-3.5" />
        <span>Feedback</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14122D]/40 backdrop-blur-[3px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Share website feedback"
          onClick={() => setOpen(false)}
        >
          <div
            className="animate-modal w-full max-w-sm rounded-[26px] bg-white p-7 shadow-[0_24px_56px_rgba(20,18,45,0.2)] space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#14122D]">Share quick feedback</h3>
                <p className="text-xs text-[#6E6C8A] mt-0.5">
                  How is your experience with Joblio?
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close feedback form"
                className="p-1 text-[#6E6C8A] hover:text-[#14122D]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {sent ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-9 h-9 text-[#4834F5] mx-auto" />
                <p className="text-sm font-bold text-[#14122D]">Thank you for your note!</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={rating === value}
                      aria-label={`${value} star${value === 1 ? '' : 's'}`}
                      onMouseEnter={() => setHoverRating(value)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(value)}
                      className="btn-press p-1"
                    >
                      <Star
                        className={`w-5 h-5 transition-colors ${
                          value <= activeRating
                            ? 'fill-[#4834F5] text-[#4834F5]'
                            : 'text-[#C9C5FA]'
                        }`}
                      />
                    </button>
                  ))}
                  <select
                    aria-label="Feedback topic"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                    className="ml-auto rounded-[10px] bg-[#EEF0FC] px-3 py-1.5 text-xs font-semibold text-[#14122D] focus:outline-none focus:ring-2 focus:ring-[#4834F5]/30"
                  >
                    <option value="overall">Overall</option>
                    <option value="design">Design</option>
                    <option value="features">Features</option>
                    <option value="speed">Speed</option>
                  </select>
                </div>

                <input
                  type="text"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  maxLength={60}
                  placeholder="Your name (optional)"
                  aria-label="Your name"
                  className="w-full rounded-[14px] bg-[#EEF0FC] px-3.5 py-2.5 text-sm text-[#14122D] placeholder:text-[#6E6C8A]/75 focus:outline-none focus:ring-2 focus:ring-[#4834F5]/30"
                />

                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={600}
                  required
                  placeholder="Tell us what felt great or what we should improve..."
                  aria-label="Your feedback message"
                  className="w-full rounded-[14px] bg-[#EEF0FC] px-3.5 py-2.5 text-sm text-[#14122D] placeholder:text-[#6E6C8A]/75 focus:outline-none focus:ring-2 focus:ring-[#4834F5]/30"
                />

                {error && (
                  <p role="alert" className="text-xs text-red-700 font-semibold">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-press w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#4834F5] px-5 py-3 text-sm font-bold text-white hover:bg-[#3A27DA] disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <span>Send feedback</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
