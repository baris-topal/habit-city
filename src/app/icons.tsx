import type { ReactNode, SVGProps } from 'react';
import type { Season } from '../game';

const Icon = ({ children, ...props }: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    {children}
  </svg>
);

export const ListIcon = () => (
  <Icon width="26" height="26" strokeWidth="2">
    <path d="M4 6.5l1.6 1.6L8.5 5M4 12.5l1.6 1.6 2.9-3.1M4 18.5l1.6 1.6 2.9-3.1M11 7h9M11 13h9M11 19h9" />
  </Icon>
);

export const SoundIcon = ({ on }: { on: boolean }) => (
  <Icon width="24" height="24">
    <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" stroke="none" />
    <path d={on ? 'M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12' : 'M16 9l5 6M21 9l-5 6'} />
  </Icon>
);

export const RebuildIcon = () => (
  <Icon strokeWidth="2">
    <path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4" />
  </Icon>
);

export const PlayIcon = () => (
  <Icon>
    <path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />
  </Icon>
);

export const SEASON_ICONS: Record<Season, ReactNode> = {
  spring: <Icon><path d="M12 3c2 3 2 6 0 9-2-3-2-6 0-9zM12 12c3-2 6-2 9 0-3 2-6 2-9 0zM12 12c-3-2-6-2-9 0 3 2 6 2 9 0zM12 12v9" /></Icon>,
  summer: <Icon><circle cx="12" cy="12" r="4" fill="currentColor" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" /></Icon>,
  autumn: <Icon><path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8" /></Icon>,
  winter: <Icon><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2" /></Icon>,
};
