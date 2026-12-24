type Props = { className?: string };

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export const ArrowOut = ({ className }: Props) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className={className} {...line}>
    <path d="M4 12 12 4M5.5 4H12v6.5" />
  </svg>
);

export const ArrowRight = ({ className }: Props) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className={className} {...line}>
    <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
  </svg>
);

export const ArrowUp = ({ className }: Props) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className={className} {...line}>
    <path d="M8 13.5v-11M3.5 7 8 2.5 12.5 7" />
  </svg>
);

export const Play = ({ className }: Props) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className={className} fill="currentColor">
    <path d="M4.5 2.6v10.8a.6.6 0 0 0 .92.5l8.4-5.4a.6.6 0 0 0 0-1L5.42 2.1a.6.6 0 0 0-.92.5Z" />
  </svg>
);

export const Close = ({ className }: Props) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className={className} {...line}>
    <path d="m3.5 3.5 9 9m0-9-9 9" />
  </svg>
);

export const Copy = ({ className }: Props) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className={className} {...line}>
    <rect x="5.5" y="5.5" width="8" height="8" rx="2" />
    <path d="M10.5 5.5v-1a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h1" />
  </svg>
);

export const Check = ({ className }: Props) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className={className} {...line}>
    <path d="m3 8.5 3.2 3.2L13 4.8" />
  </svg>
);

export const Chevron = ({ className }: Props) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className={className} {...line}>
    <path d="m3.5 6 4.5 4.5L12.5 6" />
  </svg>
);
