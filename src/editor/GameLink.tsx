import { Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { gamePath } from '../shared/api';

export const gameUrl = (id: string) => `${window.location.origin}${gamePath(id)}`;

/** Odkaz na hru s tlačidlom na skopírovanie. */
export function GameLink({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  const url = gameUrl(id);
  return (
    <div className="link">
      <input className="link__url" readOnly value={url} aria-label="Odkaz na hru pre žiakov" onFocus={(e) => e.currentTarget.select()} />
      <button
        type="button"
        className="btn btn--secondary link__btn"
        onClick={() => {
          void navigator.clipboard?.writeText(url).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          });
        }}
      >
        <Copy size={18} strokeWidth={2.6} aria-hidden="true" />
        {copied ? 'Skopírované' : 'Kopírovať'}
      </button>
      <a className="btn btn--secondary link__btn" href={gamePath(id)} target="_blank" rel="noopener">
        <ExternalLink size={18} strokeWidth={2.6} aria-hidden="true" />
        Otvoriť
      </a>
    </div>
  );
}
