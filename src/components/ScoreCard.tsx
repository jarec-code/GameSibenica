import type { ReactNode } from 'react';

interface ScoreCardProps {
  tone: 'leaf' | 'sun' | 'sky';
  icon: ReactNode;
  value: ReactNode;
  label: string;
  detail?: ReactNode;
  className?: string;
}

/** Jedna štatistika na výsledkovej obrazovke. */
export function ScoreCard({ tone, icon, value, label, detail, className = '' }: ScoreCardProps) {
  return (
    <div className={`score-card score-card--${tone} ${className}`}>
      <span className="score-card__icon" aria-hidden="true">
        {icon}
      </span>
      <span className="score-card__text">
        <span className="score-card__value">{value}</span>
        <span className="score-card__label">{label}</span>
        {detail && <span className="score-card__detail">{detail}</span>}
      </span>
    </div>
  );
}
