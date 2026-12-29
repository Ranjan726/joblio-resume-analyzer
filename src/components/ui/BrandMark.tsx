interface BrandMarkProps {
  className?: string;
  tone?: 'brand' | 'inverse' | 'dark';
}

export function BrandMark({ className = 'w-7 h-7', tone = 'brand' }: BrandMarkProps) {
  const bgFill =
    tone === 'inverse' ? '#FFFFFF' : tone === 'dark' ? '#14122D' : '#4834F5';
  const strokeColor = tone === 'inverse' ? '#4834F5' : '#FFFFFF';
  const dotFill = tone === 'inverse' ? '#F8D448' : '#FCE997';

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="10" fill={bgFill} />
      <path
        d="M19.5 14V19.2C19.5 22.1 17.55 24 14.7 24C12.75 24 11.2 23.15 10.5 21.8"
        stroke={strokeColor}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="19.5" cy="9.2" r="2.35" fill={dotFill} />
    </svg>
  );
}
