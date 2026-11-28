import { Check } from 'lucide-react';
import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import type { Tone } from '../logic/types';

export interface Choice<T extends string> {
  id: T;
  tone: Tone;
  content: ReactNode;
}

interface ChoiceCardsProps<T extends string> {
  label: string;
  choices: Choice<T>[];
  value: T;
  onChange: (id: T) => void;
  onConfirm?: () => void;
  className?: string;
}

/** Karty na výber (téma, náročnosť) – skupina prepínačov ovládateľná aj šípkami a Enterom. */
export function ChoiceCards<T extends string>({ label, choices, value, onChange, onConfirm, className = '' }: ChoiceCardsProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % choices.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + choices.length) % choices.length;
    if (n >= 0) {
      e.preventDefault();
      onChange(choices[n].id);
      refs.current[n]?.focus();
    }
    if (e.key === 'Enter' && onConfirm && choices[i].id === value) {
      e.preventDefault();
      onConfirm();
    }
  };

  return (
    <div className={`choices ${className}`} role="radiogroup" aria-label={label}>
      {choices.map((c, i) => {
        const selected = c.id === value;
        return (
          <button
            key={c.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            className={`choice-card choice-card--${c.tone}${selected ? ' is-selected' : ''}`}
            onClick={() => onChange(c.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {c.content}
            {selected && (
              <span className="choice-card__check" aria-hidden="true">
                <Check strokeWidth={3.4} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
