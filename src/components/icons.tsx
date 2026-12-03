import { starClassName } from "../game/feedback";

export function StarIcon({
  filled,
  large = false,
  pop = false,
  delay = 0,
}: {
  filled: boolean;
  large?: boolean;
  pop?: boolean;
  delay?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={[starClassName(filled, large), pop ? "pop" : ""].filter(Boolean).join(" ")}
      style={pop ? { animationDelay: `${delay}ms` } : undefined}
      aria-hidden="true"
    >
      <path d="M12 2.6l2.7 5.6 6.2.9-4.5 4.3 1.1 6.1L12 16.8 6.5 19.5l1.1-6.1L3.1 9.1l6.2-.9L12 2.6z" />
    </svg>
  );
}

export function Stars({
  count,
  of = 3,
  large = false,
  pop = false,
}: {
  count: number;
  of?: number;
  large?: boolean;
  pop?: boolean;
}) {
  return (
    <span className="stars" aria-label={`${count} 顆星`}>
      {Array.from({ length: of }, (_, index) => (
        <StarIcon key={index} filled={index < count} large={large} pop={pop && index < count} delay={index * 260} />
      ))}
    </span>
  );
}

export function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <rect x="6" y="11" width="12" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M8.5 11V8.5a3.5 3.5 0 0 1 7 0V11" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M9 4.5h6M5 7h14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M7.5 7l.7 12.2a1.5 1.5 0 0 0 1.5 1.3h4.6a1.5 1.5 0 0 0 1.5-1.3L16.5 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M10 11v5M14 11v5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function VolumeIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path d="M4 10h3l5-4v12l-5-4H4z" fill="currentColor" />
      {muted ? (
        <path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M16 9.5a4 4 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
}
