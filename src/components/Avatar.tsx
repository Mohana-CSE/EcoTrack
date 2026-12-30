import { useState } from 'react';

interface AvatarProps {
  name: string;
  src?: string;
  sizeClass?: string;
  ringClass?: string;
  className?: string;
}

const PALETTE = [
  'bg-deep-forest text-fresh-mint',
  'bg-emerald text-pure-white',
  'bg-light-tertiary text-light-lime',
  'bg-light-secondary-container text-deep-forest',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'EC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getTone(name: string): string {
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) sum += name.charCodeAt(i);
  return PALETTE[sum % PALETTE.length];
}

export function Avatar({
  name,
  src,
  sizeClass = 'w-10 h-10',
  ringClass = '',
  className = '',
}: AvatarProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${sizeClass} rounded-full object-cover shrink-0 ${ringClass} ${className}`}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={`${sizeClass} rounded-full inline-flex items-center justify-center shrink-0 font-headline font-bold text-xs tracking-wide ${getTone(name)} ${ringClass} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
