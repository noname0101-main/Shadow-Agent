"use client";

import { useId } from "react";

interface ShadowLogoProps {
  size?: number;
  className?: string;
}

export function ShadowLogo({ size = 28, className }: ShadowLogoProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `shadow-logo-grad-${uid}`;
  const shineId = `shadow-logo-shine-${uid}`;
  const glowId = `shadow-logo-glow-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient id={gradId} x1="6" y1="4" x2="26" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366f1" />
          <stop offset="0.55" stopColor="#7c3aed" />
          <stop offset="1" stopColor="#a855f7" />
        </linearGradient>
        <linearGradient id={shineId} x1="10" y1="8" x2="22" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ddd6fe" stopOpacity="0.75" />
        </linearGradient>
        <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${gradId})`} />
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="0.75"
      />
      <path
        d="M11 10.5c0-1.2 1-2.2 2.2-2.2h5.6c3.1 0 5.6 2.5 5.6 5.6 0 2.4-1.5 4.5-3.7 5.3 2.4 0.8 4.1 3 4.1 5.6 0 3.3-2.7 6-6 6h-5.8c-1.2 0-2.2-1-2.2-2.2V10.5Z"
        fill="rgba(0,0,0,0.22)"
        transform="translate(0.6 0.8)"
      />
      <path
        d="M10.5 10c0-1.2 1-2.2 2.2-2.2h5.6c3.1 0 5.6 2.5 5.6 5.6 0 2.4-1.5 4.5-3.7 5.3 2.4 0.8 4.1 3 4.1 5.6 0 3.3-2.7 6-6 6h-5.8c-1.2 0-2.2-1-2.2-2.2V10Z"
        fill={`url(#${shineId})`}
        filter={`url(#${glowId})`}
      />
      <path
        d="M13.2 12.4h4.1c1.5 0 2.7 1.2 2.7 2.7s-1.2 2.7-2.7 2.7h-4.1V12.4Z"
        fill="rgba(255,255,255,0.18)"
      />
    </svg>
  );
}
