"use client";

import React from "react";

/**
 * SINGGAH — Minimalist Sanctuary Logo System
 * Simbol: Gerbang Mihrab (tempat singgah) + Mushaf Terbuka (membaca)
 *       + Tanda Jeda / Pause (berhenti sejenak) + Titik Renungan (merenung).
 */
export function SinggahMark({
  className = "w-6 h-6",
  strokeColor = "currentColor",
  accentColor = "#D4B680",
  monochrome = false,
  ...props
}) {
  const diamondFill = monochrome ? strokeColor : accentColor;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {/* Sanctuary Mihrab Arch + Open Mushaf Base */}
      <path
        d="M12 48.5V31C12 20 21 13 32 8.5C43 13 52 20 52 31V48.5C46 45.5 37.5 46.5 32 53C26.5 46.5 18 45.5 12 48.5Z"
        stroke={strokeColor}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Secondary Lower Mushaf Page Edge */}
      <path
        d="M16.5 53C22.2 51 27.6 52.2 32 56.5C36.4 52.2 41.8 51 47.5 53"
        stroke={strokeColor}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={monochrome ? "0.85" : "0.55"}
      />
      {/* Reflection Point (Titik Singgah) */}
      <path
        d="M32 15.5L35.4 19.8L32 24.1L28.6 19.8L32 15.5Z"
        fill={diamondFill}
      />
      {/* Central Pause Pillars (Berhenti Sejenak) */}
      <rect x="24.5" y="28.5" width="4.4" height="14.5" rx="2.2" fill={strokeColor} />
      <rect x="35.1" y="28.5" width="4.4" height="14.5" rx="2.2" fill={strokeColor} />
    </svg>
  );
}

export default function SinggahLogo({
  variant = "lockup", // 'lockup' | 'tile' | 'mark'
  size = "md", // 'sm' | 'md' | 'lg'
  showTagline = true,
  tone = "default", // 'default' | 'light'
  className = "",
}) {
  const tileSizeClass =
    size === "sm"
      ? "w-8 h-8 rounded-lg"
      : size === "lg"
        ? "w-12 h-12 rounded-2xl"
        : "w-9 h-9 rounded-xl";

  const markSizeClass =
    size === "sm" ? "w-5 h-5" : size === "lg" ? "w-7 h-7" : "w-5 h-5";

  const titleSizeClass =
    size === "sm"
      ? "text-sm"
      : size === "lg"
        ? "text-xl"
        : "text-base sm:text-[17px]";

  const tile = (
    <div
      className={`${tileSizeClass} flex items-center justify-center border shrink-0 transition-colors`}
      style={{
        backgroundColor: tone === "light" ? "#FAF8F2" : "var(--brand-forest)",
        borderColor: tone === "light" ? "rgba(255,255,255,0.22)" : "var(--brand-forest)",
        color: tone === "light" ? "#1B4332" : "#FAF8F2",
      }}
      aria-hidden="true"
    >
      <SinggahMark
        className={markSizeClass}
        strokeColor="currentColor"
        accentColor={tone === "light" ? "#9A7B4F" : "#D4B680"}
      />
    </div>
  );

  if (variant === "tile") {
    return <span className={`inline-flex ${className}`}>{tile}</span>;
  }

  if (variant === "mark") {
    return (
      <SinggahMark
        className={`${markSizeClass} ${className}`}
        strokeColor="currentColor"
        accentColor={tone === "light" ? "#D4B680" : "#9A7B4F"}
      />
    );
  }

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 ${className}`}>
      {tile}
      <div className="leading-tight">
        <span
          className={`font-editorial font-semibold tracking-[0.14em] uppercase block ${titleSizeClass} ${
            tone === "light" ? "text-white" : "ink-primary"
          }`}
        >
          SINGGAH
        </span>
        {showTagline && (
          <span
            className={`text-[10.5px] hidden sm:block tracking-wide ${
              tone === "light" ? "text-stone-300" : "ink-muted"
            }`}
          >
            Membaca &amp; Merenung
          </span>
        )}
      </div>
    </div>
  );
}
