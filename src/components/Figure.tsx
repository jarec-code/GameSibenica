import type { ReactNode } from 'react';
import type { ThemeId } from '../logic/types';
import './Figure.css';

export type Mood = 'idle' | 'won' | 'lost';

interface FigureProps {
  theme: ThemeId;
  /** koľko zo 6 častí ešte stojí */
  parts?: number;
  mood?: Mood;
  /** inkrementuj → postavička sa raz zatrasie (chyba) */
  shake?: number;
  /** inkrementuj → postavička raz poskočí (správne písmeno / ťuknutie) */
  hop?: number;
  className?: string;
  /** keď je postavička samostatný obrázok (nie vnútri tlačidla) */
  label?: string;
}

const INK = '#2a2350';
const LINE = '#8a7fab';

/** Jedna časť postavičky – pri chybe odpadne (CSS animácia). */
function Part({ i, left, children }: { i: number; left: number; children: ReactNode }) {
  return <g className={`fig-part fig-part--${i}${i < left ? '' : ' is-gone'}`}>{children}</g>;
}

function Snowman({ left }: { left: number }) {
  return (
    <>
      {/* 4 – ruky a šál (za telom) */}
      <Part i={4} left={left}>
        <path d="M86 138 L46 112 M58 120 L50 102 M154 138 L194 112 M182 120 L192 104" stroke="#8a5a3c" strokeWidth="6" strokeLinecap="round" fill="none" />
      </Part>
      <Part i={0} left={left}>
        <circle cx="120" cy="214" r="54" fill="#ffffff" stroke="#cfe3f0" strokeWidth="4" />
        <path d="M78 236 Q120 262 162 236" stroke="#e1eef7" strokeWidth="6" fill="none" strokeLinecap="round" />
      </Part>
      <Part i={1} left={left}>
        <circle cx="120" cy="140" r="38" fill="#ffffff" stroke="#cfe3f0" strokeWidth="4" />
        <circle cx="120" cy="128" r="4" fill={INK} />
        <circle cx="120" cy="144" r="4" fill={INK} />
        <circle cx="120" cy="160" r="4" fill={INK} />
      </Part>
      <Part i={2} left={left}>
        <circle cx="120" cy="80" r="28" fill="#ffffff" stroke="#cfe3f0" strokeWidth="4" />
      </Part>
      <Part i={3} left={left}>
        <circle cx="110" cy="74" r="4" fill={INK} />
        <circle cx="130" cy="74" r="4" fill={INK} />
        <path d="M120 82 L148 88 L120 91 Z" fill="#ff7a6b" />
        <path d="M108 96 Q120 103 132 96" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      </Part>
      <Part i={4} left={left}>
        <path d="M92 106 Q120 118 148 106 L148 114 Q120 126 92 114 Z" fill="#6c4fe0" />
        <path d="M134 112 L144 140 L132 142 L126 116 Z" fill="#4a33a8" />
      </Part>
      <Part i={5} left={left}>
        <rect x="98" y="26" width="44" height="32" rx="5" fill={INK} />
        <rect x="98" y="46" width="44" height="7" fill="#ff7a6b" />
        <rect x="86" y="55" width="68" height="8" rx="4" fill={INK} />
      </Part>
    </>
  );
}

function Robot({ left }: { left: number }) {
  return (
    <>
      <Part i={0} left={left}>
        <rect x="94" y="200" width="18" height="44" rx="6" fill={LINE} />
        <rect x="128" y="200" width="18" height="44" rx="6" fill={LINE} />
        <rect x="84" y="240" width="34" height="16" rx="8" fill={INK} />
        <rect x="122" y="240" width="34" height="16" rx="8" fill={INK} />
      </Part>
      <Part i={4} left={left}>
        <g className="fig-robot-arm fig-robot-arm--l">
          <rect x="50" y="128" width="20" height="62" rx="10" fill="#4cb8f0" />
          <circle cx="60" cy="196" r="12" fill={LINE} />
        </g>
        <g className="fig-robot-arm fig-robot-arm--r">
          <rect x="170" y="128" width="20" height="62" rx="10" fill="#4cb8f0" />
          <circle cx="180" cy="196" r="12" fill={LINE} />
        </g>
      </Part>
      <Part i={1} left={left}>
        <rect x="72" y="118" width="96" height="88" rx="18" fill="#4cb8f0" />
        <rect x="92" y="136" width="56" height="34" rx="8" fill="#e6f6fe" />
        <circle cx="106" cy="153" r="6" fill="#ffc93c" />
        <circle cx="120" cy="153" r="6" fill="#ff7a6b" />
        <circle cx="134" cy="153" r="6" fill="#1a7f53" />
        <rect x="96" y="182" width="48" height="8" rx="4" fill="#2b8fc6" />
      </Part>
      <Part i={2} left={left}>
        <rect x="110" y="106" width="20" height="16" fill={LINE} />
        <rect x="80" y="50" width="80" height="62" rx="18" fill="#ece6ff" stroke="#6c4fe0" strokeWidth="5" />
        <rect x="72" y="70" width="10" height="22" rx="5" fill="#6c4fe0" />
        <rect x="158" y="70" width="10" height="22" rx="5" fill="#6c4fe0" />
      </Part>
      <Part i={3} left={left}>
        <g className="fig-robot-eyes">
          <circle cx="104" cy="76" r="10" fill="#ffffff" stroke={INK} strokeWidth="3" />
          <circle cx="136" cy="76" r="10" fill="#ffffff" stroke={INK} strokeWidth="3" />
          <circle cx="106" cy="77" r="4.5" fill={INK} />
          <circle cx="138" cy="77" r="4.5" fill={INK} />
        </g>
        <rect x="104" y="94" width="32" height="7" rx="3.5" fill={INK} />
      </Part>
      <Part i={5} left={left}>
        <path d="M120 50 L120 26" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <circle className="fig-robot-bulb" cx="120" cy="22" r="8" fill="#ff7a6b" />
      </Part>
    </>
  );
}

function Rocket({ left }: { left: number }) {
  return (
    <>
      <Part i={5} left={left}>
        <g className="fig-rocket-flame">
          <path d="M104 224 Q120 280 136 224 Z" fill="#ffc93c" />
          <path d="M112 224 Q120 256 128 224 Z" fill="#ff7a6b" />
        </g>
      </Part>
      <Part i={2} left={left}>
        <path d="M90 158 L58 214 L90 206 Z" fill="#6c4fe0" />
        <path d="M150 158 L182 214 L150 206 Z" fill="#6c4fe0" />
      </Part>
      <Part i={4} left={left}>
        <rect x="102" y="206" width="36" height="18" rx="4" fill={LINE} />
      </Part>
      <Part i={0} left={left}>
        <rect x="90" y="92" width="60" height="118" rx="10" fill="#ffffff" stroke={LINE} strokeWidth="4" />
        <rect x="90" y="184" width="60" height="10" fill="#ece6ff" />
      </Part>
      <Part i={3} left={left}>
        <path d="M90 100 Q92 56 120 28 Q148 56 150 100 Z" fill="#ff7a6b" stroke="#e0604f" strokeWidth="4" strokeLinejoin="round" />
      </Part>
      <Part i={1} left={left}>
        <circle cx="120" cy="134" r="18" fill="#4cb8f0" stroke="#6c4fe0" strokeWidth="6" />
        <circle cx="113" cy="128" r="5" fill="#ffffff" opacity="0.7" />
      </Part>
    </>
  );
}

const FIGURES: Record<ThemeId, (p: { left: number }) => ReactNode> = { snowman: Snowman, robot: Robot, rocket: Rocket };

/** Hlavná postavička hry. Každá chyba uberie jednu zo 6 častí. */
export function Figure({ theme, parts = 6, mood = 'idle', shake = 0, hop = 0, className = '', label }: FigureProps) {
  const Draw = FIGURES[theme];
  return (
    <svg
      // striedanie dvoch tried (…-0 / …-1) reštartuje jednorazovú animáciu bez prekreslenia SVG
      className={`figure figure--${theme} figure--${mood}${shake ? ` shake-${shake % 2}` : ''}${hop ? ` hop-${hop % 2}` : ''} ${className}`}
      viewBox="0 0 240 280"
      width="100%"
      height="100%"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <Draw left={parts} />
    </svg>
  );
}
