interface LogoProps {
  variant?: 'paper' | 'night';
  compact?: boolean;
}

export function NotelyMark({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      role="img"
      aria-label="Notely folded page mark"
    >
      <rect width="48" height="48" rx="12" fill="currentColor" />
      <path d="M13 10.5h17.2L37 17.3v20.2H13z" fill="#F4F0E7" />
      <path d="M30.2 10.5 37 17.3h-6.8z" fill="#C9FF4D" />
      <path d="M18 22.5h13.5M18 27.2h13.5M18 31.9h8.8" stroke="#335CFF" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M22.1 18.1v18.2" stroke="#E36B5D" strokeWidth="1.2" opacity=".6" />
    </svg>
  );
}

export default function Logo({ variant = 'paper', compact = false }: LogoProps) {
  return (
    <span className={`notely-logo notely-logo--${variant}${compact ? ' is-compact' : ''}`}>
      <NotelyMark className="notely-logo__mark" />
      {!compact && (
        <span className="notely-logo__word">
          notely<span className="notely-logo__period">.</span>
        </span>
      )}
    </span>
  );
}
