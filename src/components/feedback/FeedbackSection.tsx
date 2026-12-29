import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, MessageSquareText, Star } from 'lucide-react';
import type { FeedbackRecord, FeedbackSummary } from '../../types/index.ts';
import type { FeedbackCategory } from '../../lib/validations.ts';
import { formatShortDate } from '../../lib/resumeUtils.ts';
import { useReveal } from '../../hooks/useReveal.ts';

interface FeedbackSectionProps {
  items: FeedbackRecord[];
  summary: FeedbackSummary;
  loading: boolean;
  onSubmitted: (items: FeedbackRecord[], summary: FeedbackSummary) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

const CATEGORIES: Array<{ id: FeedbackCategory; label: string }> = [
  { id: 'overall', label: 'Overall' },
  { id: 'design', label: 'Design & UI' },
  { id: 'features', label: 'Features' },
  { id: 'speed', label: 'Speed' },
];

export function FeedbackSection({
  items,
  summary,
  loading,
  onSubmitted,
  onToast,
}: FeedbackSectionProps) {
  const { ref, visible } = useReveal<HTMLElement>();
  const [visitorName, setVisitorName] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [category, setCategory] = useState<FeedbackCategory>('overall');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState(false);

  const activeRating = hoverRating || rating;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (rating < 1 || rating > 5) {
      setError('Please choose a star rating.');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please write a brief comment (at least 5 characters).');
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
        throw new Error(payload.error || 'Could not submit feedback. Please try again.');
      }
      onSubmitted(payload.items ?? [], payload.summary ?? { total: 0, average: 0 });
      setVisitorName('');
      setMessage('');
      setRating(5);
      setCategory('overall');
      setJustSubmitted(true);
      onToast('success', 'Thank you! Your feedback has been posted.');
      window.setTimeout(() => setJustSubmitted(false), 4500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong.';
      setError(msg);
      onToast('error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="feedback"
      ref={ref}
      className={`max-w-[1200px] mx-auto px-5 sm:px-8 py-14 lg:py-20 space-y-10 reveal-section ${visible ? 'is-visible' : ''}`}
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-xl space-y-2.5">
          <p className="text-sm font-bold text-[#4834F5]">Visitor feedback</p>
          <h2 className="text-[clamp(1.85rem,3.3vw,2.55rem)] font-extrabold leading-[1.1] text-[#14122D]">
            How did Joblio feel to you?
          </h2>
          <p className="text-sm sm:text-base text-[#4E4C6A] leading-relaxed">
            Share a quick thought about the interface, clarity, or anything you would like us to improve.
          </p>
        </div>

        {summary.total > 0 && (
          <div className="rounded-[20px] bg-[#FCE997] px-5 py-3.5 shrink-0">
            <p className="font-mono text-2xl font-bold text-[#14122D] tabular-nums leading-none">
              {summary.average.toFixed(1)}
              <span className="text-sm font-medium text-[#14122D]/65"> / 5</span>
            </p>
            <p className="text-xs font-medium text-[#14122D]/75 mt-1 tabular-nums">
              {summary.total} visitor review{summary.total === 1 ? '' : 's'}
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Feedback Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-[28px] bg-white p-7 sm:p-8 space-y-5"
        >
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#4E4C6A]">Your rating</label>
            <div
              className="flex items-center gap-1.5"
              role="radiogroup"
              aria-label="Rate Joblio from 1 to 5 stars"
            >
              {[1, 2, 3, 4, 5].map((value) => {
                const filled = value <= activeRating;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} star${value === 1 ? '' : 's'}`}
                    onMouseEnter={() => setHoverRating(value)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(value)}
                    className="btn-press p-1 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4834F5]"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        filled
                          ? 'fill-[#4834F5] text-[#4834F5]'
                          : 'fill-transparent text-[#C9C5FA] hover:text-[#4834F5]'
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-xs font-bold text-[#14122D] tabular-nums">
                {activeRating}/5
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-bold text-[#4E4C6A]">Topic</span>
            <div className="flex flex-wrap gap-1.5 p-1.5 rounded-[14px] bg-[#EEF0FC]">
              {CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  className={`flex-1 min-w-[70px] px-2.5 py-2 text-xs font-bold rounded-[10px] transition-colors whitespace-nowrap ${
                    category === item.id
                      ? 'bg-[#4834F5] text-white'
                      : 'text-[#4E4C6A] hover:text-[#14122D]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="feedback-name" className="block text-xs font-bold text-[#4E4C6A]">
              Name <span className="font-normal text-[#6E6C8A]">(optional)</span>
            </label>
            <input
              id="feedback-name"
              type="text"
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              maxLength={60}
              disabled={submitting}
              placeholder="e.g. Rohan"
              className="w-full rounded-[14px] bg-[#EEF0FC] px-4 py-3 text-sm text-[#14122D] placeholder:text-[#6E6C8A]/75 focus:outline-none focus:ring-2 focus:ring-[#4834F5]/30"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="feedback-message" className="block text-xs font-bold text-[#4E4C6A]">
              Your feedback
            </label>
            <textarea
              id="feedback-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={600}
              disabled={submitting}
              required
              placeholder="Tell us what you liked or what could be cleaner..."
              className="w-full rounded-[14px] bg-[#EEF0FC] px-4 py-3 text-sm text-[#14122D] placeholder:text-[#6E6C8A]/75 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#4834F5]/30"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-700 font-semibold">
              {error}
            </p>
          )}

          {justSubmitted && (
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Thanks for sharing your experience!</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-press w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#4834F5] rounded-full hover:bg-[#3A27DA] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <span>Post feedback</span>
            )}
          </button>
        </form>

        {/* Recent Feedback Feed */}
        <div className="lg:col-span-7 flex flex-col">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-36 rounded-[24px] bg-white/70 animate-pulse"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex-1 rounded-[28px] bg-[#C9C5FA] px-8 py-14 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-12 h-12 rounded-[16px] bg-white flex items-center justify-center">
                <MessageSquareText className="w-5 h-5 text-[#4834F5]" />
              </div>
              <div className="space-y-1.5 max-w-sm">
                <h3 className="text-lg font-extrabold text-[#14122D]">
                  Be the first to share a note
                </h3>
                <p className="text-sm text-[#14122D]/75 leading-relaxed">
                  Your honest feedback helps make Joblio cleaner and more useful for every visitor.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              {items.slice(0, 6).map((item, idx) => (
                <article
                  key={item.id}
                  className={`bento-card rounded-[24px] p-6 flex flex-col justify-between gap-4 ${
                    idx === 0 ? 'bg-[#C9C5FA]' : 'bg-white'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-0.5" aria-label={`${item.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= item.rating
                                ? 'fill-[#4834F5] text-[#4834F5]'
                                : idx === 0
                                  ? 'fill-transparent text-[#14122D]/20'
                                  : 'fill-transparent text-[#E4E5F5]'
                            }`}
                          />
                        ))}
                      </div>
                      <span
                        className={`text-[11px] font-bold capitalize ${
                          idx === 0 ? 'text-[#14122D]/70' : 'text-[#6E6C8A]'
                        }`}
                      >
                        {item.category}
                      </span>
                    </div>
                    <p className="text-sm text-[#14122D] leading-relaxed break-words">
                      &ldquo;{item.message}&rdquo;
                    </p>
                  </div>
                  <p
                    className={`text-xs pt-2 border-t ${
                      idx === 0
                        ? 'border-[#14122D]/10 text-[#14122D]/70'
                        : 'border-[#E4E5F5] text-[#6E6C8A]'
                    }`}
                  >
                    <span className="font-bold text-[#14122D]">
                      {item.visitorName || 'Anonymous visitor'}
                    </span>{' '}
                    · {formatShortDate(item.createdAt)}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
