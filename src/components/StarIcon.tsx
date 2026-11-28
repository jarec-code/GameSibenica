interface StarIconProps {
  size?: number;
  filled?: boolean;
  /** „ink“ = tmavá hviezdička na žltom odznaku */
  variant?: 'gold' | 'ink';
  className?: string;
  style?: React.CSSProperties;
}

const STAR = 'M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z';

export function StarIcon({ size = 22, filled = true, variant = 'gold', className, style }: StarIconProps) {
  if (variant === 'ink') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} style={style}>
        <path d={STAR} fill="var(--ink)" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className} style={style}>
      <path
        d={STAR}
        fill={filled ? 'var(--sun)' : 'var(--surface-sunken)'}
        stroke={filled ? 'var(--sun-shade)' : '#c9b99a'}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
