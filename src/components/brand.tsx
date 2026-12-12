import Link from "next/link";

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="35"
      height="32"
      viewBox="0 0 38 32"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M5 2h33l-3 7H2zm9 10h9l-8 18H6zM2 12h9l-3 7H0z" />
    </svg>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="wordmark" aria-label="Touchline home">
      <BrandMark />
      <span>Touchline</span>
      {compact ? null : <span className="sr-only"> football scores</span>}
    </Link>
  );
}
