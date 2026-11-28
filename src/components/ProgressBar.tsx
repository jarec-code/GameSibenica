interface ProgressBarProps {
  value: number;
  max: number;
  label: string;
  className?: string;
}

export function ProgressBar({ value, max, label, className = '' }: ProgressBarProps) {
  const v = Math.max(0, Math.min(max, value));
  return (
    <div
      className={`progress ${className}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={v}
      aria-label={label}
    >
      <div className="progress__fill" style={{ width: `${(v / max) * 100}%` }} />
    </div>
  );
}
