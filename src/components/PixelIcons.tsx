import type { DomainId } from '../types/game';

interface IconProps {
  className?: string;
}

export function FunnelMarkIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <rect x="1" y="2" width="14" height="2" />
      <rect x="3" y="6" width="10" height="2" />
      <rect x="5" y="10" width="6" height="2" />
      <rect x="7" y="13" width="2" height="2" />
    </svg>
  );
}

export function HelpIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      className={className}
      aria-hidden="true"
    >
      <path d="M5.5 5.5C5.5 4 6.6 3 8.1 3C9.6 3 10.6 3.9 10.6 5.2C10.6 6.4 9.7 7 8.7 7.6C8.2 7.9 8 8.3 8 9V9.5" />
      <rect x="7.25" y="12" width="1.5" height="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SpeakerOnIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 6H5.2L8.5 3.2V12.8L5.2 10H2.5V6Z" />
      <path d="M11 5.5C12 6.5 12 9.5 11 10.5" />
      <path d="M13 3.8C14.6 5.7 14.6 10.3 13 12.2" />
    </svg>
  );
}

export function SpeakerOffIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 6H5.2L8.5 3.2V12.8L5.2 10H2.5V6Z" />
      <path d="M11 6L14 10" />
      <path d="M14 6L11 10" />
    </svg>
  );
}

export function CloseIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 4L12 12" />
      <path d="M12 4L4 12" />
    </svg>
  );
}

export function CheckIcon({ className = 'w-3.5 h-3.5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 8.5L6.5 12L13 4.5" />
    </svg>
  );
}

export function CrossIcon({ className = 'w-3.5 h-3.5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 4L12 12" />
      <path d="M12 4L4 12" />
    </svg>
  );
}

export function ChevronIcon({
  className = 'w-4 h-4',
  rotated = false,
}: IconProps & { rotated?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      className={`${className} transition-transform duration-100 ${rotated ? 'rotate-180' : ''}`}
      aria-hidden="true"
    >
      <path d="M4 6L8 10L12 6" />
    </svg>
  );
}

export function ShareIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 2.5V10" />
      <path d="M5 5.5L8 2.5L11 5.5" />
      <path d="M3 9.5V13.5H13V9.5" />
    </svg>
  );
}

export function DomainPixelIcon({
  domain,
  className = 'w-4 h-4',
}: IconProps & { domain: DomainId }) {
  if (domain === 'countries') {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className={className}
        aria-hidden="true"
      >
        <rect x="2" y="2" width="12" height="12" />
        <line x1="2" y1="8" x2="14" y2="8" />
        <line x1="8" y1="2" x2="8" y2="14" />
      </svg>
    );
  }
  if (domain === 'cinema') {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className={className}
        aria-hidden="true"
      >
        <rect x="2" y="3" width="12" height="10" />
        <line x1="2" y1="6.5" x2="14" y2="6.5" />
        <line x1="5.5" y1="3" x2="4.5" y2="6.5" />
        <line x1="9.5" y1="3" x2="8.5" y2="6.5" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="10" height="10" />
      <rect x="6.5" y="6.5" width="3" height="3" fill="currentColor" stroke="none" />
    </svg>
  );
}
