import React from 'react';
import type { VisualMotif } from '../data/portfolioData';

interface ProjectArtworkProps {
  motif: VisualMotif;
  accentHex: string;
  title: string;
  large?: boolean;
}

export const ProjectArtwork: React.FC<ProjectArtworkProps> = ({
  motif,
  accentHex,
  title,
  large = false,
}) => {
  return (
    <div
      className={`relative w-full overflow-hidden bg-[#0a0c10] ${
        large ? 'h-64 sm:h-72 lg:h-80' : 'h-48'
      }`}
      aria-label={`${title} visual artwork`}
    >
      {/* Subtle radial spotlight */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 74% 28%, ${accentHex}2a 0%, rgba(10,12,16,0) 62%)`,
        }}
      />

      {/* Precision SVG architectural artwork */}
      <svg
        viewBox="0 0 600 360"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`grid-${motif}-${accentHex.slice(1)}`} width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="600" height="360" fill={`url(#grid-${motif}-${accentHex.slice(1)})`} />

        {motif === 'signal' && (
          <g fill="none" stroke={accentHex}>
            <path d="M 40 245 Q 130 140 220 205 T 400 130 T 560 95" strokeWidth="2.2" opacity="0.9" />
            <path d="M 40 275 Q 150 200 250 235 T 440 165 T 560 145" strokeWidth="1.4" opacity="0.42" />
            <path d="M 40 300 Q 170 250 290 255 T 560 200" strokeWidth="1" opacity="0.22" />
            <circle cx="220" cy="205" r="5" fill={accentHex} />
            <circle cx="400" cy="130" r="6" fill={accentHex} />
            <circle cx="400" cy="130" r="16" strokeWidth="1" opacity="0.4" />
            <circle cx="560" cy="95" r="4" fill="#F4F4F5" stroke="none" />
          </g>
        )}

        {motif === 'lattice' && (
          <g fill="none" stroke={accentHex}>
            {Array.from({ length: 5 }, (_, r) =>
              Array.from({ length: 7 }, (_, c) => {
                const x = 96 + c * 68;
                const y = 70 + r * 54;
                const active = (r + c) % 3 === 0;
                return (
                  <g key={`${r}-${c}`}>
                    <rect
                      x={x - 18}
                      y={y - 14}
                      width="36"
                      height="28"
                      rx="6"
                      strokeOpacity={active ? 0.85 : 0.22}
                      fill={active ? `${accentHex}22` : 'none'}
                      strokeWidth="1.4"
                    />
                  </g>
                );
              }),
            )}
          </g>
        )}

        {motif === 'orbit' && (
          <g transform="translate(300 180)" fill="none">
            <ellipse rx="190" ry="64" stroke={accentHex} strokeWidth="1.6" strokeOpacity="0.6" transform="rotate(-18)" />
            <ellipse rx="145" ry="145" stroke="rgba(255,255,255,0.16)" strokeWidth="1" strokeDasharray="4 6" />
            <ellipse rx="108" ry="44" stroke="#E4E4E7" strokeWidth="1.2" strokeOpacity="0.55" transform="rotate(28)" />
            <circle r="28" fill={`${accentHex}33`} stroke={accentHex} strokeWidth="2" />
            <circle cx="152" cy="-54" r="6" fill="#F4F4F5" />
            <circle cx="-112" cy="40" r="5" fill={accentHex} />
          </g>
        )}

        {motif === 'waves' && (
          <g fill="none" stroke={accentHex}>
            {Array.from({ length: 9 }, (_, i) => (
              <path
                key={i}
                d={`M 0 ${110 + i * 20} C 150 ${60 + i * 18}, 300 ${210 + i * 12}, 600 ${90 + i * 19}`}
                strokeWidth={i === 3 ? 2.2 : 1.1}
                opacity={0.18 + (i % 4) * 0.16}
              />
            ))}
          </g>
        )}

        {motif === 'prism' && (
          <g transform="translate(300 180)" fill="none">
            <polygon points="0,-112 110,82 -110,82" stroke={accentHex} strokeWidth="2" opacity="0.85" />
            <polygon points="0,-72 72,58 -72,58" stroke="#F4F4F5" strokeWidth="1.2" opacity="0.35" />
            <line x1="-220" y1="20" x2="0" y2="-10" stroke="rgba(255,255,255,0.55)" strokeWidth="1.4" />
            <line x1="0" y1="-10" x2="220" y2="-56" stroke={accentHex} strokeWidth="1.8" opacity="0.9" />
            <line x1="0" y1="-10" x2="220" y2="12" stroke="#E4E4E7" strokeWidth="1.1" opacity="0.45" />
          </g>
        )}

        {motif === 'terminal' && (
          <g transform="translate(110 74)" fill="none">
            <rect width="380" height="212" rx="14" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4" fill="rgba(255,255,255,0.02)" />
            <line x1="0" y1="36" x2="380" y2="36" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
            <circle cx="24" cy="18" r="4" fill="rgba(255,255,255,0.3)" />
            <circle cx="40" cy="18" r="4" fill="rgba(255,255,255,0.2)" />
            <circle cx="56" cy="18" r="4" fill={accentHex} />
            <rect x="28" y="64" width="160" height="8" rx="4" fill={accentHex} opacity="0.85" />
            <rect x="28" y="88" width="240" height="6" rx="3" fill="rgba(255,255,255,0.28)" />
            <rect x="28" y="108" width="195" height="6" rx="3" fill="rgba(255,255,255,0.18)" />
            <rect x="28" y="136" width="290" height="6" rx="3" fill="rgba(255,255,255,0.22)" />
            <rect x="28" y="156" width="130" height="6" rx="3" fill={accentHex} opacity="0.45" />
          </g>
        )}
      </svg>

      {/* Bottom edge blend */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0d0f14] to-transparent" />
    </div>
  );
};
