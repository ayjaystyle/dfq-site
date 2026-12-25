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

export const X = ({ className }: Props) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className={className} fill="currentColor">
    <path d="M12.2 1.5h2.3L9.5 7.2l5.9 7.3h-4.6L7.2 10 3 14.5H.7l5.3-6.1L.4 1.5h4.7l3.3 4.2 3.8-4.2Zm-.8 11.6h1.3L4.5 2.8H3.1l8.3 10.3Z" />
  </svg>
);

export const Telegram = ({ className }: Props) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className={className} fill="currentColor">
    <path d="M14.6 2.1 1.2 7.3c-.6.2-.6 1 0 1.2l3.2 1.1 1.3 4c.1.5.7.6 1 .2l1.9-1.8 3.3 2.4c.5.3 1.1.1 1.2-.5l2.3-11c.1-.6-.4-1-.8-.8ZM6.6 10.3l-.3 2.3-.9-3 6.5-4.6-5.3 5.3Z" />
  </svg>
);

export const Mail = ({ className }: Props) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden className={className} {...line} strokeWidth={1.5}>
    <rect x="1.75" y="3" width="12.5" height="10" rx="2.25" />
    <path d="m2.5 5 5.5 4 5.5-4" />
  </svg>
);

export const Menu = ({ className }: Props) => (
  <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden className={className} {...line}>
    <path d="M2 5.5h12M2 10.5h12" />
  </svg>
);
