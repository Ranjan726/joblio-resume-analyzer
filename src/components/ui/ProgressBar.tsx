import { getScoreRating } from '../../lib/resumeUtils.ts';

interface ProgressBarProps {
  label: string;
  value: number;
  helperText?: string;
  variant?: 'default' | 'inline';
  showOutOf?: boolean;
}

export function ProgressBar({
  label,
  value,
  helperText,
  variant = 'default',
  showOutOf = true,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const rating = getScoreRating(clamped);

  if (variant === 'inline') {
    return (
      <div className="grid grid-cols-[minmax(120px,160px)_1fr_auto] items-center gap-4">
        <span className="text-sm font-medium text-[#14122D] truncate">{label}</span>
        <div
          className="h-2.5 w-full rounded-full bg-[#E4E5F5] overflow-hidden"
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label}
        >
          <div
            className="animate-bar-fill h-full rounded-full bg-[#4834F5]"
            style={{ width: `${clamped}%` }}
          />
        </div>
        <span className="font-mono text-sm font-bold text-[#14122D] tabular-nums w-8 text-right">
          {clamped}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-sm font-medium text-[#14122D]">{label}</span>
        <div className="flex items-baseline gap-2 shrink-0">
          {helperText && <span className="text-xs text-[#6E6C8A]">{helperText}</span>}
          <span className="font-mono text-sm font-bold text-[#14122D] tabular-nums">
            {clamped}
            {showOutOf && <span className="text-[#6E6C8A] font-normal">/100</span>}
          </span>
        </div>
      </div>
      <div
        className="h-2.5 w-full rounded-full bg-[#E4E5F5] overflow-hidden"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${rating.barColor}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
