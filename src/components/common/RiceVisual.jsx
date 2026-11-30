import React from 'react';

const PALETTES = {
  premium: {
    bg: '#E9DCC5',
    sack: '#FAF9F3',
    accent: '#245C3A',
    ribbon: '#D6AE55',
    badge: 'PREMIUM GRADE',
  },
  'well-milled': {
    bg: '#E6EFE4',
    sack: '#FAF9F3',
    accent: '#4F8A55',
    ribbon: '#245C3A',
    badge: 'WELL-MILLED',
  },
  'regular-milled': {
    bg: '#EFE7D6',
    sack: '#F7F3EA',
    accent: '#6B7E65',
    ribbon: '#A8BFA0',
    badge: 'ECONOMY SACK',
  },
  sinandomeng: {
    bg: '#F2E8D2',
    sack: '#FAF9F3',
    accent: '#245C3A',
    ribbon: '#D6AE55',
    badge: 'SINANDOMENG',
  },
  jasmine: {
    bg: '#E4EDE2',
    sack: '#FFFFFF',
    accent: '#245C3A',
    ribbon: '#4F8A55',
    badge: 'FRAGRANT JASMINE',
  },
  dinorado: {
    bg: '#F4E5CE',
    sack: '#FAF9F3',
    accent: '#8D6620',
    ribbon: '#D6AE55',
    badge: 'DINORADO SPECIAL',
  },
};

export function RiceProductIllustration({ theme = 'premium', name = 'Rice', className = 'h-44 w-full' }) {
  const palette = PALETTES[theme] || PALETTES.premium;

  return (
    <div
      className={`relative overflow-hidden rounded-xl flex items-center justify-center ${className}`}
      style={{ backgroundColor: palette.bg }}
    >
      <svg viewBox="0 0 280 180" className="w-full h-full" fill="none" aria-label={name}>
        {/* Subtle rice field horizon */}
        <path
          d="M0 142 Q70 126 140 138 T280 132 L280 180 L0 180 Z"
          fill="#A8BFA0"
          fillOpacity="0.35"
        />
        <circle cx="232" cy="36" r="18" fill="#D6AE55" fillOpacity="0.35" />

        {/* Woven Rice Sack */}
        <path
          d="M95 44 C95 36 185 36 185 44 L196 144 C196 154 184 160 140 160 C96 160 84 154 84 144 Z"
          fill={palette.sack}
          stroke="#29352D"
          strokeOpacity="0.16"
          strokeWidth="2"
        />
        {/* Top folded tie */}
        <path
          d="M110 34 C118 26 162 26 170 34 L164 44 L116 44 Z"
          fill="#E9DCC5"
          stroke="#29352D"
          strokeOpacity="0.18"
          strokeWidth="1.5"
        />
        <rect x="112" y="42" width="56" height="6" rx="3" fill={palette.ribbon} />

        {/* Label band on sack */}
        <rect x="96" y="72" width="88" height="46" rx="8" fill={palette.accent} />
        <rect x="102" y="78" width="76" height="34" rx="5" stroke="#FAF9F3" strokeOpacity="0.45" strokeWidth="1" />

        {/* Rice stalk emblem inside label */}
        <path d="M140 104 V84" stroke="#D6AE55" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="135" cy="90" rx="3.5" ry="2" transform="rotate(-25 135 90)" fill="#FAF9F3" />
        <ellipse cx="145" cy="90" rx="3.5" ry="2" transform="rotate(25 145 90)" fill="#D6AE55" />
        <ellipse cx="135" cy="97" rx="3.5" ry="2" transform="rotate(-25 135 97)" fill="#D6AE55" />
        <ellipse cx="145" cy="97" rx="3.5" ry="2" transform="rotate(25 145 97)" fill="#FAF9F3" />

        {/* Wooden rice bowl with grains beside sack */}
        <path
          d="M178 134 C178 152 222 152 222 134 Z"
          fill="#8A633C"
        />
        <path
          d="M181 134 C188 122 212 122 219 134 Z"
          fill="#FFFFFF"
        />
        {/* Individual rice grains */}
        <ellipse cx="195" cy="130" rx="3" ry="1.4" transform="rotate(-15 195 130)" fill="#E9DCC5" />
        <ellipse cx="204" cy="129" rx="3" ry="1.4" transform="rotate(18 204 129)" fill="#E9DCC5" />
        <ellipse cx="200" cy="132" rx="3" ry="1.4" fill="#FAF9F3" />
      </svg>

      <span
        className="absolute bottom-2.5 left-3 text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#FAF9F3]/95 text-[#245C3A] border border-[#A8BFA0]/60 shadow-xs"
      >
        {palette.badge}
      </span>
    </div>
  );
}

export function HeroRiceFieldIllustration() {
  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#A8BFA0]/60 bg-[#E9DCC5]/60 shadow-sm">
      <svg viewBox="0 0 560 360" className="w-full h-auto block" fill="none" aria-label="Filipino rice harvest landscape">
        <rect width="560" height="360" fill="#FAF9F3" />
        {/* Sky glow */}
        <circle cx="440" cy="86" r="46" fill="#D6AE55" fillOpacity="0.32" />
        <circle cx="440" cy="86" r="28" fill="#D6AE55" fillOpacity="0.55" />

        {/* Distant hills */}
        <path d="M0 190 Q120 130 260 175 T560 160 L560 360 L0 360 Z" fill="#A8BFA0" fillOpacity="0.45" />
        <path d="M0 220 Q160 165 320 205 T560 190 L560 360 L0 360 Z" fill="#4F8A55" fillOpacity="0.35" />

        {/* Terraced rice paddies */}
        <path d="M0 245 Q180 215 360 245 T560 235 L560 360 L0 360 Z" fill="#4F8A55" fillOpacity="0.7" />
        <path d="M0 285 Q190 255 370 285 T560 275 L560 360 L0 360 Z" fill="#245C3A" />

        {/* Golden harvest stalks foreground */}
        {[58, 92, 126, 430, 464, 498].map((x, idx) => (
          <g key={x}>
            <path
              d={`M${x} 355 Q${x + (idx % 2 === 0 ? 12 : -10)} 275 ${x + (idx % 2 === 0 ? 22 : -18)} 218`}
              stroke="#D6AE55"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <ellipse
              cx={x + (idx % 2 === 0 ? 14 : -10)}
              cy="240"
              rx="6"
              ry="3"
              transform={`rotate(${idx % 2 === 0 ? 25 : -25} ${x + (idx % 2 === 0 ? 14 : -10)} 240)`}
              fill="#FAF9F3"
            />
            <ellipse
              cx={x + (idx % 2 === 0 ? 20 : -16)}
              cy="226"
              rx="6"
              ry="3"
              transform={`rotate(${idx % 2 === 0 ? 30 : -30} ${x + (idx % 2 === 0 ? 20 : -16)} 226)`}
              fill="#D6AE55"
            />
          </g>
        ))}

        {/* Clean Barn / Store Card Motif */}
        <rect x="190" y="168" width="180" height="118" rx="14" fill="#FAF9F3" stroke="#245C3A" strokeWidth="2.5" />
        <path d="M174 176 L280 124 L386 176" stroke="#245C3A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="#E9DCC5" />
        <rect x="242" y="218" width="76" height="68" rx="6" fill="#245C3A" />
        <rect x="210" y="192" width="140" height="18" rx="4" fill="#D6AE55" fillOpacity="0.3" />
        <text x="280" y="205" textAnchor="middle" fill="#245C3A" fontSize="11" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
          ARCR RICE STORE
        </text>
        {/* Rice sack icons outside */}
        <rect x="206" y="246" width="24" height="36" rx="6" fill="#E9DCC5" stroke="#245C3A" strokeWidth="1.5" />
        <rect x="330" y="246" width="24" height="36" rx="6" fill="#E9DCC5" stroke="#245C3A" strokeWidth="1.5" />
      </svg>
    </div>
  );
}
