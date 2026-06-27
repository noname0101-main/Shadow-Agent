import type { ReactNode } from "react";

interface IconProps {
  size?: number;
  className?: string;
  strokeWidth?: number;
}

function base({
  size = 20,
  className,
  strokeWidth = 1.75,
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {children}
    </svg>
  );
}

export function IconTools(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
      </>
    ),
  });
}

export function IconBrain(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <path d="M12 5a3 3 0 100 6 3 3 0 000-6z" />
        <path d="M12 11v2" />
        <path d="M12 19a7 7 0 01-7-7c0-2.5 1.2-4.7 3-6a7 7 0 0114 0c1.8 1.3 3 3.5 3 6a7 7 0 01-7 7z" />
      </>
    ),
  });
}

export function IconLayers(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </>
    ),
  });
}

export function IconPaperclip(props: IconProps) {
  return base({
    ...props,
    children: (
      <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
    ),
  });
}

export function IconRefresh(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <path d="M21 12a9 9 0 11-3-6.7" />
        <path d="M21 3v6h-6" />
      </>
    ),
  });
}

export function IconGlobe(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20" />
        <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
      </>
    ),
  });
}

export function IconFile(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
        <path d="M14 2v6h6" />
      </>
    ),
  });
}

export function IconFolder(props: IconProps) {
  return base({
    ...props,
    children: <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />,
  });
}

export function IconCodebase(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </>
    ),
  });
}

export function IconUpload(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </>
    ),
  });
}

export function IconAgent(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <path d="M12 2a4 4 0 014 4v1h3a2 2 0 012 2v10a2 2 0 01-2 2H7a2 2 0 01-2-2V9a2 2 0 012-2h3V6a4 4 0 014-4z" />
        <circle cx="9" cy="13" r="1" fill="currentColor" stroke="none" />
        <circle cx="15" cy="13" r="1" fill="currentColor" stroke="none" />
      </>
    ),
  });
}

export function IconGear(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
      </>
    ),
  });
}

export function IconCheck(props: IconProps) {
  return base({
    ...props,
    children: <polyline points="20 6 9 17 4 12" />,
  });
}

export function IconChevronRight(props: IconProps) {
  return base({
    ...props,
    children: <polyline points="9 18 15 12 9 6" />,
  });
}

export function IconX(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </>
    ),
  });
}

export function IconAt(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M16 8v5a3 3 0 006 0v-1a10 10 0 10-3.92 7.94" />
      </>
    ),
  });
}

export function IconChat(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </>
    ),
  });
}

export function IconSearch(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <circle cx="11" cy="11" r="8" />
        <path d="M21 21l-4.35-4.35" />
      </>
    ),
  });
}

export function IconPlus(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
  });
}

export function IconCode(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </>
    ),
  });
}

export function IconGrid(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
  });
}

export function IconHome(props: IconProps) {
  return base({
    ...props,
    children: (
      <>
        <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1V9.5z" />
      </>
    ),
  });
}
