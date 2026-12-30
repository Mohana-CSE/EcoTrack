interface BrandLogoProps {
  inverted?: boolean;
  onClick?: () => void;
  compact?: boolean;
}

export function BrandLogo({ inverted = false, onClick, compact = false }: BrandLogoProps) {
  const content = (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 group">
      <span
        className={`inline-flex items-center justify-center ${
          compact ? 'w-9 h-9' : 'w-10 h-10'
        } rounded-[12px] transition-transform duration-150 group-hover:scale-105 ${
          inverted ? 'bg-fresh-mint text-deep-forest' : 'bg-deep-forest text-fresh-mint'
        }`}
      >
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </svg>
      </span>
      <span
        className={`font-headline text-[18px] leading-[24px] font-semibold tracking-[-0.1px] ${
          inverted ? 'text-pure-white' : 'text-deep-forest dark:text-dark-on-surface'
        }`}
      >
        EcoTrack
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-[12px] cursor-pointer"
      >
        {content}
      </button>
    );
  }
  return content;
}
