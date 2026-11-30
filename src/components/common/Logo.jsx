import React from 'react';

export function Logo({ size = 'md', showTagline = false, light = false }) {
  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconSizes[size]} rounded-xl bg-[#245C3A] flex items-center justify-center shadow-sm border border-[#D6AE55]/60 shrink-0`}
      >
        <svg viewBox="0 0 48 48" className="w-7 h-7" fill="none" aria-hidden="true">
          {/* Stylized rice stalks and golden grains */}
          <path
            d="M24 39V14"
            stroke="#FAF9F3"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M24 14C20 11 18 7 20 5C23 6 25 10 24 14Z"
            fill="#D6AE55"
          />
          <path
            d="M24 20C18 18 14 14 15 11C19 11 23 15 24 20Z"
            fill="#D6AE55"
          />
          <path
            d="M24 20C30 18 34 14 33 11C29 11 25 15 24 20Z"
            fill="#FAF9F3"
          />
          <path
            d="M24 27C17 25 13 21 14 18C18 18 22 22 24 27Z"
            fill="#FAF9F3"
          />
          <path
            d="M24 27C31 25 35 21 34 18C30 18 26 22 24 27Z"
            fill="#D6AE55"
          />
          <path
            d="M24 34C18 32 15 29 16 26C19 26 23 29 24 34Z"
            fill="#D6AE55"
          />
          <path
            d="M24 34C30 32 33 29 32 26C29 26 25 29 24 34Z"
            fill="#FAF9F3"
          />
          <path
            d="M12 40C17 37.5 31 37.5 36 40"
            stroke="#A8BFA0"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-bold tracking-tight ${
              size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-base' : 'text-lg'
            } ${light ? 'text-[#FAF9F3]' : 'text-[#245C3A]'}`}
          >
            ARCR RICE
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#D6AE55]/25 text-[#245C3A] border border-[#D6AE55]/50">
            Store
          </span>
        </div>
        {showTagline && (
          <p className={`text-xs ${light ? 'text-[#E9DCC5]' : 'text-[#4F8A55]'} font-medium`}>
            ERP Management System
          </p>
        )}
      </div>
    </div>
  );
}
